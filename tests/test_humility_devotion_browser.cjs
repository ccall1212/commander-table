/* Real-browser check of Humility, Urborg ("each land is a Swamp"), Lord of Atlantis (+1/+1 only) and the manual Count devotion… dialog (two real players and a local relay). Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name }) => { localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name)); }, { deck: mkDeck(name), name });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  try {
    const dad = await player('Dad');
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son');
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click();
    await son.getByRole('button', { name: 'Join game', exact: true }).click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    await dad.waitForFunction(() => CT.S.table.seats.length === 2);
    for (const pg of [dad, son]) await pg.locator('button[data-a="keep"]').click().catch(() => {});
    await dad.locator('button[data-a="start"]:not([disabled])').click();
    await son.waitForFunction(() => CT.S.table && CT.S.table.started, null, { timeout: 60000 });
    for (const pg of [dad, son]) await pg.evaluate(() => { const o = document.querySelector('#firstRollOverlay'); if (o) o.remove(); });
    const [dadPid, sonPid] = await Promise.all([dad, son].map(p => p.evaluate(() => CT.S.pid)));
    const mk = (pg, list) => pg.evaluate(d => { const m = CT.S.me; CT.act(() => { d.forEach(([id, type, name, oracle, pt, mana, st]) => { m.defs[id] = { id, name, face: name, type, oracle, pt, mana, img: '', tokens: [], ci: [] }; m.zones.hand.push({ iid: CT.S.pid + '_g' + id, id, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {}, st: st || [] }); }); }); d.forEach(([id]) => CT.doMove(CT.S.pid + '_g' + id, 'battlefield')); }, list);
    const stat = (pg, pid, id) => pg.evaluate(([pid, id]) => { const el = [...document.querySelectorAll('.card[data-iid="' + pid + '_g' + id + '"]')].find(x => x.getBoundingClientRect().width > 4); const b = el && el.querySelector('.badges .pt'); return b ? [...b.querySelectorAll('.pt-stat')].map(x => x.textContent.trim()).join('/') : ''; }, [pid, id]);
    const marks = (pg, pid, id) => pg.evaluate(([pid, id]) => { const el = [...document.querySelectorAll('.card[data-iid="' + pid + '_g' + id + '"]')].find(x => x.getBoundingClientRect().width > 4); return el ? [...el.querySelectorAll('.cmark, .ctypes span')].map(x => (x.getAttribute('aria-label') || x.title || x.textContent || '').replace(/ \(granted by.*$/, '').split(' — ')[0].trim()).filter(Boolean).join('|') : '?'; }, [pid, id]);
    const wait = async (fn, want, why) => { for (const pg of [dad, son]) { const t0 = Date.now(); let got; while ((got = await fn(pg)) !== want) { if (Date.now() - t0 > 12000) throw new Error(why + ' expected "' + want + '" got "' + got + '"'); await pg.waitForTimeout(100); } } };

    // ---- Lord of Atlantis: +1/+1 only, to every Merfolk (also the other player's), not itself ----
    await mk(dad, [['lord', 'Creature — Merfolk', 'Lord of Atlantis', 'Other Merfolk get +1/+1 and have islandwalk.', '2/2'], ['mer', 'Creature — Merfolk Wizard', 'Merfolk Wizard', '', '1/1', ''], ['bear', 'Creature — Bear', 'Bear', '', '2/2']]);
    await mk(son, [['mer2', 'Creature — Merfolk Rogue', 'Merfolk Rogue', '', '1/1']]);
    await wait(pg => stat(pg, dadPid, 'mer'), '2/2', 'your Merfolk gets +1/+1'); await wait(pg => stat(pg, sonPid, 'mer2'), '2/2', "the other player's Merfolk too");
    assert.equal(await stat(dad, dadPid, 'lord'), '2/2', 'Lord of Atlantis is "other" Merfolk: not itself'); assert.equal(await stat(dad, dadPid, 'bear'), '2/2', 'a Bear is unchanged');

    // ---- Humility: everyone is a 1/1 with no abilities (printed abilities are hidden) ----
    await mk(dad, [['dragon', 'Creature — Dragon', 'Dragon', 'Flying', '5/5', '', ['flying']]]);
    await wait(pg => stat(pg, dadPid, 'dragon'), '5/5', 'a Dragon before Humility'); assert.match(await marks(dad, dadPid, 'dragon'), /Flying/, 'with its Flying icon');
    await mk(dad, [['hum', 'Enchantment', 'Humility', 'All creatures lose all abilities and have base power and toughness 1/1.', undefined, '{2}{W}{W}']]);
    await wait(pg => stat(pg, dadPid, 'dragon'), '1/1', 'the Dragon under Humility'); await wait(pg => stat(pg, sonPid, 'mer2'), '2/2', "the other player's Merfolk is 1/1 base +1/+1 from the Lord (a base of 1/1, the +1/+1 still applies)");
    for (const pg of [dad, son]) { const t0 = Date.now(); while (/Flying/.test(await marks(pg, dadPid, 'dragon'))) { if (Date.now() - t0 > 8000) throw new Error('the Dragon should lose its Flying icon under Humility'); await pg.waitForTimeout(100); } }
    await dad.evaluate(() => CT.doMove(CT.S.pid + '_ghum', 'graveyard'));
    await wait(pg => stat(pg, dadPid, 'dragon'), '5/5', 'Humility left: the Dragon is a 5/5 again');

    // ---- Urborg: every land is a Swamp (also the other player's) ----
    await mk(dad, [['urb', 'Legendary Land', 'Urborg, Tomb of Yawgmoth', 'Each land is a Swamp in addition to its other land types.', undefined, ''], ['forest', 'Basic Land — Forest', 'Forest', '({T}: Add {G}.)', undefined, '']]);
    await mk(son, [['island', 'Basic Land — Island', 'Island', '({T}: Add {U}.)', undefined, '']]);
    await wait(pg => marks(pg, dadPid, 'forest').then(x => /Swamp/.test(x) ? 'swamp' : x), 'swamp', 'your Forest is also a Swamp');
    await wait(pg => marks(pg, sonPid, 'island').then(x => /Swamp/.test(x) ? 'swamp' : x), 'swamp', "the other player's Island is also a Swamp");

    // ---- Count devotion… (manual) ----
    await mk(dad, [['dev1', 'Creature — Zombie', 'Cryptbreaker', '', '1/1', '{1}{B}'], ['dev2', 'Creature — Demon', 'Black Demon', '', '5/5', '{2}{B}{B}'], ['dev3', 'Creature — Elf', 'Hybrid Elf', '', '1/1', '{1}{B/R}'], ['dev4', 'Creature — Phyrexian', 'Phyrexian Guy', '', '1/1', '{W/P}{2/G}']]);
    await dad.locator('#topbar [data-a="menu"]').click();
    await dad.getByRole('menuitem', { name: 'Count devotion…' }).click();
    const cell = k => dad.locator(`[data-devotion="${k}"]`).textContent().then(x => x.trim());
    // Urborg-style card, Humility enchantment (gone) and the rest: Black: Cryptbreaker 1 + Demon 2 + Hybrid 1 = 4, Red: Hybrid 1, White: Phyrexian 1, Green: {2/G} 1
    assert.deepEqual(await Promise.all(['W', 'U', 'B', 'R', 'G'].map(cell)), ['1', '0', '4', '1', '1'], 'devotion counts the colored symbols of my permanents (hybrid for both colors, Phyrexian and {2/G} for their color)');
    // a permanent leaves: count again
    await dad.evaluate(() => CT.doMove(CT.S.pid + '_gdev2', 'graveyard'));
    await dad.getByRole('button', { name: 'Count again' }).click();
    assert.equal(await cell('B'), '2', 'after the Demon left, Count again shows 2 black');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS humility, urborg, lord of atlantis, devotion (two real browsers): Lord gives +1/+1 only, Humility makes every creature a 1/1 without abilities and lifts when it leaves, every land is also a Swamp, Count devotion… counts mana symbols by color');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
