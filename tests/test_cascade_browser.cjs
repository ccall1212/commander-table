/* Real-browser check of "Cascade…" in the Library menu (host alone; page on 8107, relay on 8112).
 *  - Cascade 4 over [Forest, Big (MV 6), Mid (MV 3), ...]: the window shows the three exiled cards, Mid is the found card; casting it puts Mid on the
 *    battlefield, the other two go to the bottom, and every other library card stays where it was.
 *  - An Instant that is found and cast goes to the graveyard; "Don't cast it" sends the found card to the bottom too and casts nothing.
 *  - With nothing below the mana value, every card goes to the bottom (none is lost).
 *  - "Cascade again afterward" opens the next cascade with the same mana value (a Sliver or a card with several cascades). */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const card = (id, name, type, cmc, qty) => ({ def: { id, name, type, cmc, oracle: '', img: null }, qty });
const deck = { id: 'deck-c', name: 'C deck', tokens: [], createdAt: '2026-12-16', source: '',
  commanders: [{ id: 'cmd', name: 'Test Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }],
  cards: [card('forest', 'Forest', 'Basic Land — Forest', 0, 20), card('big', 'Big', 'Creature — Giant', 6, 5), card('mid', 'Mid', 'Creature — Elf', 3, 10), card('bolt', 'Bolt', 'Instant', 1, 5)] };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(d => { localStorage.setItem('ct.decks.v1', JSON.stringify([d])); localStorage.setItem('ct.name', JSON.stringify('Dad')); localStorage.setItem('ct.selDeck', JSON.stringify(d.id)); localStorage.setItem('ct.entryAuto', JSON.stringify(false)); }, deck);
    await page.goto(BASE);
    await page.locator('#hostBtn').click(); await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.locator('.ct-player-color-option[data-color="gold"]').click();
    await page.waitForFunction(() => CT.S.role === 'host' && CT.S.table && CT.S.table.colors[CT.S.pid] && CT.S.me.zones.hand.length === 7);
    await page.evaluate(() => { CT.S.table.started = true; });
    // Put the library in a known order: the named card ids first, then everything else.
    const arrange = ids => page.evaluate(want => {
      const z = CT.S.me.zones, pool = z.library.concat(z.hand);
      const first = want.map(id => { const i = pool.findIndex(c => c.id === id); return pool.splice(i, 1)[0]; });
      z.hand = []; z.library = first.concat(pool); CT.render();
      return z.library.map(c => c.iid);
    }, ids);
    const lib = () => page.evaluate(() => CT.S.me.zones.library.map(c => c.iid));
    const zone = z => page.evaluate(n => CT.S.me.zones[n].map(c => c.id), z);

    // 1. Cascade 4: Forest, Big (too high) are passed; Mid is found and cast.
    let before = await arrange(['forest', 'big', 'mid', 'mid', 'bolt']);
    await page.evaluate(() => CT.cascadeFlow(4));
    assert.equal(await page.locator('.w-scry .cas-skip').count(), 2, 'two cards were passed over');
    assert.equal(await page.locator('.w-scry .cas-hit').count(), 1, 'one card is found');
    assert.match(await page.locator('.w-scry .cas-hit').getAttribute('title'), /Mid/, 'the found card is a Mid');
    await page.locator('[data-a="cas-cast"]').click();
    assert.deepEqual(await zone('battlefield'), ['mid'], 'Mid is on the battlefield');
    let after = await lib();
    assert.equal(after.length, before.length - 1, 'only the cast card left the library (the two passed cards went to the bottom)');
    assert.deepEqual(after.slice(0, after.length - 2), before.slice(3), 'the rest of the library is untouched and in order');
    assert.deepEqual(after.slice(-2).sort(), [before[0], before[1]].sort(), 'the two passed cards are on the bottom');
    const logged = await page.evaluate(() => JSON.stringify(CT.S.log[CT.S.log.length - 1]));
    assert.match(logged, /cascaded \(mana value 4\)/); assert.match(logged, /for free/);

    // 2. An Instant that is found goes to the graveyard when cast.
    before = await arrange(['big', 'bolt', 'mid']);
    await page.evaluate(() => CT.cascadeFlow(3));
    assert.match(await page.locator('[data-a="cas-cast"]').innerText(), /to graveyard/);
    await page.locator('[data-a="cas-cast"]').click();
    assert.deepEqual(await zone('graveyard'), ['bolt'], 'the Instant is in the graveyard');
    assert.equal((await zone('battlefield')).length, 1, 'nothing new on the battlefield');

    // 3. "Don't cast it" sends the found card to the bottom as well.
    before = await arrange(['forest', 'mid', 'mid']);
    await page.evaluate(() => CT.cascadeFlow(4));
    await page.locator('[data-a="cas-skip"]').click();
    after = await lib();
    assert.equal(after.length, before.length, 'nothing left the library');
    assert.deepEqual(after.slice(-2).concat(after.slice(0, 1)).length, 3);
    assert.deepEqual(after.slice(0, after.length - 2), before.slice(2), 'the untouched cards are in order');
    assert.equal((await zone('battlefield')).length, 1, 'nothing was cast');

    // 4. Nothing below the mana value: everything goes to the bottom and no card is lost.
    before = await lib();
    await page.evaluate(() => CT.cascadeFlow(0));
    assert.equal(await page.locator('.w-scry .cas-hit').count(), 0, 'nothing is found');
    await page.locator('[data-a="cas-skip"]').click();
    after = await lib();
    assert.equal(after.length, before.length); assert.deepEqual([...after].sort(), [...before].sort(), 'every card is still in the library');

    // 5. Cascade again afterward: the next cascade opens with the same mana value.
    await arrange(['mid', 'mid', 'bolt']);
    const bfBefore = (await zone('battlefield')).length;
    await page.evaluate(() => CT.cascadeFlow(4));
    await page.locator('[data-r="again"]').check();
    await page.locator('[data-a="cas-cast"]').click();
    await page.locator('.w-scry .cas-hit').waitFor();
    assert.match(await page.locator('.w-scry h2, .w-scry .modal-title, .w-scry').first().innerText(), /Cascade 4/, 'the second cascade uses the same mana value');
    await page.locator('[data-a="cas-cast"]').click();
    assert.equal((await zone('battlefield')).length, bfBefore + 2, 'two Mids were cast, one per cascade');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS Cascade: finds the first lower nonland card, cast or not, rest to the bottom, instants to the graveyard, cascade again');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
