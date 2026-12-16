#!/usr/bin/env python3
"""Build js/jumpstart.js: the 20-card Jumpstart packs for the beginner "pick two packs" decks.

    python tools/build-jumpstart.py                  # rebuild from MTGJSON (needs internet)
    python tools/build-jumpstart.py --sets JMP J22   # which sets to include (default: JMP J22 J25)
    python tools/build-jumpstart.py --cache DIR      # where downloaded pack files are kept between runs

Run it when a new Jumpstart product comes out. Only Python 3 is needed (no packages).

What it does
  1. Downloads MTGJSON's deck list (https://mtgjson.com, MIT license) and every "Jumpstart" pack of the chosen sets. Each pack
     is its own small file. Only the card NAMES, counts and a few facts are kept (in the cache).
  2. Checks every pack really has 20 cards, then writes js/jumpstart.js: a compact list of packs. Each pack has an id, a theme
     name, the set, its color letters, how many of its 20 cards are lands, and its cards as [count, name].
  3. Pictures are NOT stored. The game loads card pictures live from Scryfall by card name, as it does for every other deck.

Universes Beyond products (Avatar: The Last Airbender, Marvel) are left out on purpose; see GPT-CHANGES/OBJECTIVES.md.
This does not use any Wizards logo or pack artwork, only plain card names.
"""
import argparse
import collections
import json
import re
import sys
import tempfile
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = 'https://mtgjson.com/api/v5/'
HEADERS = {'User-Agent': 'CommanderTable-jumpstart-builder/1.0', 'Accept': 'application/json'}
DEFAULT_SETS = ['JMP', 'J22', 'J25']

# Same MIT notice that js/precons.js carries (the data comes from the same place).
LICENSE_NOTICE = """MTGJSON (https://mtgjson.com) deck lists are used under the MIT License.
Copyright (c) 2018 - Present, Zach Halpern

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions: the above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."""


def fetch_json(url: str, tries: int = 4):
    """Download and parse JSON, trying a few times because a network hiccup is normal."""
    last = None
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except Exception as e:
            last = e
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f'could not download {url}: {last}')


def pack_summary(cache: Path, meta: dict) -> dict:
    """The compact record of one pack: name, set, cards, colors and land count. Downloaded once, then cached."""
    path = cache / (meta['fileName'] + '.v1.json')
    if path.exists():
        return json.loads(path.read_text(encoding='utf-8'))
    data = fetch_json(BASE + 'decks/' + meta['fileName'] + '.json')['data']
    counts = collections.Counter()
    colors = set()
    lands = 0
    for card in data.get('mainBoard', []):
        n = card.get('count', 1)
        counts[card['name']] += n
        if 'Land' in card.get('types', []):
            lands += n
        else:
            colors.update(card.get('colorIdentity', []))  # a land's color identity is not the pack's theme color
    rec = {
        'file': meta['fileName'], 'name': data['name'], 'code': data['code'], 'date': data['releaseDate'],
        'colors': ''.join(k for k in 'WUBRG' if k in colors), 'lands': lands,
        'cards': sorted(counts.items()),
    }
    path.write_text(json.dumps(rec, ensure_ascii=False), encoding='utf-8')
    return rec


def theme_of(name: str) -> str:
    """'Angels (1)' -> 'Angels'. Most themes come in several variants with different cards; the number goes in 'variant'."""
    return re.sub(r'\s*\(\d+\)\s*$', '', name).strip()


def variant_of(name: str):
    m = re.search(r'\((\d+)\)\s*$', name)
    return int(m.group(1)) if m else 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--sets', nargs='+', default=DEFAULT_SETS)
    ap.add_argument('--cache', type=Path, default=Path(tempfile.gettempdir()) / 'commander-table-jumpstart-cache')
    ap.add_argument('--out', type=Path, default=ROOT / 'js' / 'jumpstart.js')
    args = ap.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    wanted = set(args.sets)

    print('Downloading the deck list...')
    metas = [d for d in fetch_json(BASE + 'DeckList.json')['data'] if d['type'] == 'Jumpstart' and d['code'] in wanted]
    print(f'{len(metas)} packs listed for {", ".join(args.sets)}; fetching any that are not cached yet...')
    with ThreadPoolExecutor(max_workers=6) as pool:
        packs = list(pool.map(lambda m: pack_summary(args.cache, m), metas))

    bad = [p['name'] + ' (' + p['code'] + ')' for p in packs if sum(n for _, n in p['cards']) != 20]
    if bad:
        print('WARNING: not exactly 20 cards:', bad, file=sys.stderr)

    # Newest set first, then by theme name and variant number.
    packs.sort(key=lambda p: (-int(p['date'][:4]), p['code'], theme_of(p['name']).lower(), variant_of(p['name'])))
    for bad_char in ('`', '${', '\\'):
        assert not any(bad_char in name for p in packs for name, _ in p['cards']), bad_char

    lines = ['/* jumpstart.js - the 20-card Jumpstart packs for the beginner "pick two packs" decks.',
             ' * GENERATED by tools/build-jumpstart.py from MTGJSON deck lists. Do not edit by hand: run the tool again instead.',
             ' * Only plain card names are stored (no logos or pack artwork); card pictures load from Scryfall by name like any other deck.',
             ' *']
    lines += [' * ' + l if l else ' *' for l in LICENSE_NOTICE.split('\n')]
    lines += [' *', ' * Each pack: id, theme, variant (a theme has several different packs), set code and year, color letters (WUBRG),',
              ' * how many of its 20 cards are lands, and its cards as [count, name].', ' */', 'window.CTJumpstart = [']
    for i, p in enumerate(packs):
        entry = {'id': p['file'].lower(), 'theme': theme_of(p['name']), 'variant': variant_of(p['name']), 'set': p['code'],
                 'year': int(p['date'][:4]), 'colors': p['colors'], 'lands': p['lands'],
                 'cards': [[n, name] for name, n in p['cards']]}  # the file reads [count, name]
        body = ', '.join(f'{k}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in entry.items())
        lines.append('  { ' + body + ' }' + (',' if i < len(packs) - 1 else ''))
    lines.append('];')
    args.out.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'Wrote {args.out} ({args.out.stat().st_size // 1024} KB, {len(packs)} packs).')
    return 0


if __name__ == '__main__':
    sys.exit(main())
