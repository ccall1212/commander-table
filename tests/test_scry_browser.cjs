/* Real-browser check of "Scry X…" and the Quick grab basic land no-shuffle choices (host alone; page on 8107, relay on 8112).
 *  - Scry 3: marking one card for the bottom and moving another sends exactly that card to the bottom, keeps the order shown on top, and
 *    leaves every other library card where it was; closing the window without Done changes nothing; the log never names the cards.
 *  - Quick grab with "no shuffle" puts a Forest on the battlefield and leaves the rest of the library in its old order. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const deck = { id: 'deck-t', name: 'T deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: 'cmd', name: 'Test Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }],
  cards: [{ def: { id: 'forest', name: 'Forest', type: 'Basic Land — Forest', cmc: 0, img: null }, qty: 20 }].concat(Array.from({ length: 40 }, (_, i) => ({ def: { id: 's' + i, name: 'Spell ' + i, type: 'Creature — Elf', cmc: 1, oracle: '', img: null }, qty: 1 }))) };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(d => { localStorage.setItem('ct.decks.v1', JSON.stringify([d])); localStorage.setItem('ct.name', JSON.stringify('Dad')); localStorage.setItem('ct.selDeck', JSON.stringify(d.id)); localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true })); }, deck);
    await page.goto(BASE);
    await page.locator('#hostBtn').click(); await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.locator('.ct-player-color-option[data-color="gold"]').click();
    await page.waitForFunction(() => CT.S.role === 'host' && CT.S.table && CT.S.table.colors[CT.S.pid] && CT.S.me.zones.hand.length === 7);
    const lib = () => page.evaluate(() => CT.S.me.zones.library.map(c => c.iid));
    const before = await lib();
    // Scry 3, then close without Done: nothing changes.
    await page.evaluate(() => CT.scryTop(3));
    assert.equal(await page.locator('.w-scry .scry-card').count(), 3, 'three cards are shown');
    await page.keyboard.press('Escape');
    assert.deepEqual(await lib(), before, 'closing without Done changes nothing');
    // Scry 3: send the first card to the bottom, swap the other two.
    await page.evaluate(() => CT.scryTop(3));
    await page.locator('[data-group="top"] .scry-card').nth(0).locator('[data-a="scry-toggle"]').click();
    assert.equal(await page.locator('[data-group="bottom"] .scry-card').count(), 1, 'the clicked card moved to the bottom group');
    assert.equal(await page.locator('[data-group="top"] .scry-card').count(), 2, 'the other two stay in the top group');
    await page.locator('[data-group="top"] .scry-card').nth(0).locator('[data-a="scry-right"]').click();
    await page.locator('[data-a="scry-done"]').click();
    const after = await lib();
    assert.deepEqual(after.slice(0, 2), [before[2], before[1]], 'the others stay on top in the order shown');
    assert.deepEqual(after.slice(2, -1), before.slice(3), 'the rest of the library is untouched');
    assert.equal(after[after.length - 1], before[0], 'the marked card is now on the bottom');
    assert.equal(after.length, before.length, 'no card was lost');
    const logged = await page.evaluate(() => CT.S.log.map(l => JSON.stringify(l)).filter(t => /scried/.test(t)).pop());
    assert.match(logged, /scried 3: 1 card to the bottom/); assert.doesNotMatch(logged, /Spell|Forest/);
    // Surveil 3: one to the graveyard (named in the log), one to the bottom, one stays on top.
    const lb = await lib(), gyBefore = await page.evaluate(() => CT.S.me.zones.graveyard.length);
    await page.evaluate(() => CT.scryTop(3, true));
    await page.locator('.scry-group:not(.bottom):not(.grave) .scry-card').nth(0).locator('[data-a="scry-grave"]').click();
    await page.locator('.scry-group:not(.bottom):not(.grave) .scry-card').nth(0).locator('[data-a="scry-toggle"]').click();
    assert.equal(await page.locator('.scry-group.grave .scry-card').count(), 1, 'one card is in the graveyard group');
    assert.equal(await page.locator('.scry-group.bottom .scry-card').count(), 1, 'one card is in the bottom group');
    await page.locator('[data-a="scry-done"]').click();
    const la = await lib();
    assert.equal(await page.evaluate(() => CT.S.me.zones.graveyard.length), gyBefore + 1, 'the card is in the graveyard');
    assert.equal(la[0], lb[2], 'the third card stayed on top'); assert.equal(la[la.length - 1], lb[1], 'the second card is on the bottom');
    assert.equal(la.length, lb.length - 1, 'one card left the library');
    assert.match(await page.evaluate(() => JSON.stringify(CT.S.log[CT.S.log.length - 1])), /surveilled 3: 1 to the graveyard/);
    // Quick grab, no shuffle.
    await page.evaluate(() => { CT.S.table.started = true; });
    const snapshot = await lib();
    await page.evaluate(() => CT.quickGrabBasicLand('Forest', false, CT.S.me, false));
    const rest = await lib();
    const grabbed = snapshot.filter(i => !rest.includes(i));
    assert.equal(grabbed.length, 1, 'one card left the library');
    assert.deepEqual(rest, snapshot.filter(i => i !== grabbed[0]), 'without shuffling the others keep their order');
    assert.equal(await page.evaluate(i => CT.S.me.zones.battlefield.some(c => c.iid === i && /Forest/.test(CT.S.me.defs[c.id].name)), grabbed[0]), true, 'a Forest is on the battlefield');
    // Quick grab into the hand, no shuffle: the card ends up in my hand and the log does not name it.
    const handBefore = await page.evaluate(() => CT.S.me.zones.hand.length), libNow = await lib();
    await page.evaluate(() => CT.quickGrabBasicLand('Forest', false, CT.S.me, false, 'hand'));
    const libAfter = await lib(), got = libNow.filter(i => !libAfter.includes(i));
    assert.equal(got.length, 1); assert.deepEqual(libAfter, libNow.filter(i => i !== got[0]), 'no shuffle keeps the order');
    assert.equal(await page.evaluate(() => CT.S.me.zones.hand.length), handBefore + 1, 'the land is in my hand');
    assert.equal(await page.evaluate(i => CT.S.me.zones.hand.some(c => c.iid === i), got[0]), true);
    assert.doesNotMatch(await page.evaluate(() => JSON.stringify(CT.S.log[CT.S.log.length - 1])), /Forest/, 'the log does not name the land');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS scry X (bottom choice, order, cancel) and quick grab without shuffle / into the hand');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
