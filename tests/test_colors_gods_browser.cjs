/* Real-browser check of color anthems and the Gods (two real players and a local relay): Crusade-style "white creatures get +1/+1" uses each card's real colors (other player's
 * creatures too; a Devoid creature that costs white mana is colorless), an old deck's card without saved colors fetches them once (pretend Scryfall); Iroas, God of Victory is not a
 * creature (no power/toughness) until its controller's devotion to red and white is seven, on both screens. Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
const OLD = '11111111-2222-3333-4444-555555555555';
const IROAS = "Indestructible\nAs long as your devotion to red and white is less than seven, Iroas isn't a creature.\nCreatures you control have menace.";
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
    await page.route('https://api.scryfall.com/cards/' + OLD, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ id: OLD, name: 'Old Angel', layout: 'normal', type_line: 'Creature — Angel', oracle_text: '', power: '2', toughness: '2', mana_cost: '{2}', cmc: 2, colors: ['W'], color_identity: ['W'] }) }));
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
    const mk = (pg, list) => pg.evaluate(d => { const m = CT.S.me; CT.act(() => { d.forEach(([id, type, name, oracle, pt, mana, colors]) => { m.defs[id] = { id, name, face: name, type, oracle, pt, mana, img: '', tokens: [], ci: [] }; if (colors) m.defs[id].colors = colors; m.zones.hand.push({ iid: CT.S.pid + '_g' + (id.length > 20 ? 'old' : id), id, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} }); }); }); d.forEach(([id]) => CT.doMove(CT.S.pid + '_g' + (id.length > 20 ? 'old' : id), 'battlefield')); }, list);
    const stat = (pg, pid, id) => pg.evaluate(([pid, id]) => { const el = [...document.querySelectorAll('.card[data-iid="' + pid + '_g' + id + '"]')].find(x => x.getBoundingClientRect().width > 4); const b = el && el.querySelector('.badges .pt'); return b ? [...b.querySelectorAll('.pt-stat')].map(x => x.textContent.trim()).join('/') : ''; }, [pid, id]);
    const wait = async (fn, want, why) => { for (const pg of [dad, son]) { const t0 = Date.now(); let got; while ((got = await fn(pg)) !== want) { if (Date.now() - t0 > 12000) throw new Error(why + ' expected "' + want + '" got "' + got + '"'); await pg.waitForTimeout(100); } } };

    // ---- Iroas, God of Victory: a creature only at devotion 7 (counting only its controller's permanents) ----
    await mk(dad, [['iroas', 'Legendary Enchantment Creature — God', 'Iroas, God of Victory', IROAS, '7/4', '{2}{R}{W}', ['R', 'W']]]);
    await wait(pg => stat(pg, dadPid, 'iroas'), '', 'Iroas is not a creature at devotion 2 (itself), so it shows no power/toughness');
    await mk(dad, [['x1', 'Creature — Goblin', 'Red Goblin', '', '1/1', '{1}{R}{R}', ['R']], ['x2', 'Creature — Soldier', 'White Soldier', '', '1/1', '{W}{W}', ['W']]]);
    await mk(son, [['sr', 'Creature — Goblin', 'Son Red', '', '1/1', '{R}{R}{R}{R}', ['R']]]);
    await dad.waitForTimeout(600);
    assert.equal(await stat(dad, dadPid, 'iroas'), '', "devotion 6: still not a creature, and the other player's red does not count");
    // "Count as a creature (devotion met)": the owner can say the devotion is enough (it shows what the game counts)
    await dad.locator(`.card[data-iid="${dadPid}_giroas"]`).first().click({ button: 'right' });
    const item = dad.getByRole('menuitem', { name: /Count as a creature \(devotion met\)/ });
    assert.match(await item.textContent(), /6 of seven/, 'the menu shows the count the game made: ' + await item.textContent());
    await item.click();
    await wait(pg => stat(pg, dadPid, 'iroas'), '7/4', 'counted as a creature by hand, on both screens');
    await dad.locator(`.card[data-iid="${dadPid}_giroas"]`).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Count as a creature \(devotion met\)/ }).click();
    await wait(pg => stat(pg, dadPid, 'iroas'), '', 'back to counting the devotion');
    await mk(dad, [['x3', 'Creature — Human', 'Hybrid Human', '', '1/1', '{R/W}', ['R', 'W']]]);
    await wait(pg => stat(pg, dadPid, 'iroas'), '7/4', 'devotion 7 (a hybrid symbol counts once): Iroas is a creature');
    await dad.evaluate(() => CT.doMove(CT.S.pid + '_gx3', 'graveyard'));
    await wait(pg => stat(pg, dadPid, 'iroas'), '', 'devotion back to 6: not a creature again');

    // ---- Color anthem: Crusade ----
    await mk(dad, [['sold', 'Creature — Soldier', 'Soldier', '', '1/1', '{W}', ['W']], ['zomb', 'Creature — Zombie', 'Zombie', '', '2/2', '{1}{B}', ['B']], ['devoid', 'Creature — Eldrazi', 'Devoid Thing', '', '2/2', '{1}{W}', []]]);
    await mk(son, [['angel', 'Creature — Angel', 'Angel', '', '3/3', '{2}{W}{W}', ['W']]]);
    await wait(pg => stat(pg, dadPid, 'sold'), '1/1', 'before Crusade');
    await mk(dad, [['crusade', 'Enchantment', 'Crusade', 'White creatures get +1/+1.', undefined, '{W}{W}', ['W']]]);
    await wait(pg => stat(pg, dadPid, 'sold'), '2/2', 'your white creature'); await wait(pg => stat(pg, sonPid, 'angel'), '4/4', "the other player's white creature");
    assert.equal(await stat(dad, dadPid, 'zomb'), '2/2', 'a black creature is unchanged'); assert.equal(await stat(dad, dadPid, 'devoid'), '2/2', 'a Devoid creature is colorless although it costs white mana');
    // an old deck's card has no saved colors and costs {2}: it asks Scryfall once and turns out white
    await mk(dad, [[OLD, 'Creature — Angel', 'Old Angel', '', '2/2', '{2}', undefined]]);
    for (const pg of [dad, son]) { const t0 = Date.now(); let got; while ((got = await stat(pg, dadPid, 'old')) !== '3/3') { if (Date.now() - t0 > 15000) throw new Error('the old card should fetch its colors and become a white 3/3: got ' + got); await pg.waitForTimeout(150); } }
    await dad.evaluate(() => CT.doMove(CT.S.pid + '_gcrusade', 'graveyard'));
    await wait(pg => stat(pg, dadPid, 'sold'), '1/1', 'Crusade left');
    // a player on an older version publishes no mana costs: the other player cannot know that God's devotion, so it is not hidden as "not a creature" on their screen
    await son.evaluate(() => { const orig = Deck.slimDef; Deck.slimDef = d => { const o = orig(d); delete o.mana; return o; }; });
    await son.evaluate(() => { ['sr', 'angel'].forEach(id => CT.doMove(CT.S.pid + '_g' + id, 'graveyard')); }); // Son's earlier red and white permanents leave: his devotion is just the God itself
    await mk(son, [['iroas2', 'Legendary Enchantment Creature — God', 'Iroas Two', IROAS.replace(/Iroas/g, 'Iroas Two'), '7/4', '{2}{R}{W}', ['R', 'W']]]);
    await son.waitForTimeout(800);
    assert.equal(await stat(son, sonPid, 'iroas2'), '', "on Son's own screen his devotion is known (2), so Iroas Two is not a creature");
    const t0 = Date.now(); let seen; while ((seen = await stat(dad, sonPid, 'iroas2')) !== '7/4') { if (Date.now() - t0 > 12000) throw new Error("Dad cannot know Son's devotion (no mana costs published), so Iroas Two must stay a creature on Dad's screen: got '" + seen + "'"); await dad.waitForTimeout(150); }
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS colors and gods (two real browsers): Crusade by real colors (Devoid is colorless, an old card fetches its colors), Iroas is a creature only at devotion 7 counting only its controller, on both screens');
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
