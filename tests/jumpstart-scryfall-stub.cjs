/* A stand-in for Scryfall's card lookup, so browser tests that build a deck need no internet. Every name comes back as a creature that costs
 * 1 to 4 (the same every time for a name), except the lands in the packs and starter decks. Usage: installScryfallStub(browserContext, counter). */
'use strict';
const LANDS = /^(Plains|Island|Swamp|Mountain|Forest|Secluded Steppe|Thriving Heath|Thriving Grove)$/;
const cmcOf = name => 1 + ([...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 4);
async function installScryfallStub(ctx, counter = { lookups: 0 }) {
  await ctx.route('https://api.scryfall.com/**', route => {
    const req = route.request();
    const json = body => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (req.method() === 'POST' && /cards\/collection/.test(req.url())) {
      counter.lookups++;
      const ids = JSON.parse(req.postData()).identifiers;
      return json({ object: 'list', not_found: [], data: ids.map(x => ({ id: 'id-' + x.name.replace(/\W/g, '_'), name: x.name,
        type_line: LANDS.test(x.name) ? (/^(Plains|Island|Swamp|Mountain|Forest)$/.test(x.name) ? 'Basic Land — ' + x.name : 'Land') : 'Creature — Test', cmc: LANDS.test(x.name) ? 0 : cmcOf(x.name),
        ...(LANDS.test(x.name) ? {} : { mana_cost: '{' + cmcOf(x.name) + '}', power: '1', toughness: '1' }),
        oracle_text: '', colors: [], color_identity: [], image_uris: { normal: 'https://cards.scryfall.io/normal/x.jpg' } })) });
    }
    return json({ object: 'list', data: [], has_more: false, total_cards: 0 });
  });
  return counter;
}
module.exports = { installScryfallStub };
