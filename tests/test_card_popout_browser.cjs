/* Real-browser check of the enlarged-card pop-out (host alone; page on 8107, relay on 8112).
 *  - Pointing at a picture in a Scry, a Surveil and a Cascade window shows the enlarged card (#pv), and it goes away when the window closes.
 *  - The magnifier (hold V) works over a picture in those windows too.
 *  - The enlarged copy of a creature on the battlefield has a "Current P/T" badge: the printed 2/2 plus a +1/+1 counter reads 3/3 (marked as
 *    changed); an unchanged creature shows its printed value; a card in the hand has no badge. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const spell = i => ({ def: { id: 's' + i, name: 'Spell ' + i, type: 'Creature — Elf', cmc: 1 + (i % 5), pt: '2/2', img: null }, qty: 1 });
const deck = { id: 'deck-t', name: 'T deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: 'cmd', name: 'Test Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }],
  cards: [{ def: { id: 'forest', name: 'Forest', type: 'Basic Land — Forest', cmc: 0, img: null }, qty: 20 }].concat(Array.from({ length: 40 }, (_, i) => spell(i))) };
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
    await page.evaluate(() => { CT.S.table.started = true; });
    const pvText = () => page.evaluate(() => { const p = document.getElementById('pv'); return p && !p.classList.contains('hidden') ? p.textContent : null; });

    // ---- Scry and Surveil windows
    for (const word of ['scry', 'surveil']) {
      await page.evaluate(w => CT.scryTop(3, w === 'surveil'), word);
      const pic = page.locator('.w-scry .scry-pic').first();
      await pic.hover();
      assert.match(await pvText() || '', /Spell \d+/, word + ': pointing at a card shows the enlarged card');
      await page.mouse.move(5, 5);
      assert.equal(await pvText(), null, word + ': the enlarged card goes away when the pointer leaves');
      await pic.hover();
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('.w-scry'));
      assert.equal(await pvText(), null, word + ': closing the window does not leave the enlarged card behind');
    }
    // ---- the magnifier works over a picture in the window (the card has no image here, so only check it is allowed to start)
    await page.evaluate(() => CT.scryTop(3));
    await page.locator('.w-scry .scry-pic').first().hover();
    await page.keyboard.down('v'); await page.waitForTimeout(250);
    const lensAllowed = await page.evaluate(() => document.body.classList.contains('lens-on') || !!document.querySelector('.lens-circle'));
    await page.keyboard.up('v');
    assert.ok(lensAllowed, 'the magnifier (hold V) starts while the Scry window is open');
    await page.keyboard.press('Escape');

    // ---- Cascade window
    await page.evaluate(() => { const z = CT.S.me.zones; z.hand = []; CT.render(); });
    await page.evaluate(() => CT.cascadeFlow(9));
    await page.locator('.w-scry .scry-pic').first().hover();
    assert.match(await pvText() || '', /Spell \d+/, 'cascade: pointing at a card shows the enlarged card');
    await page.locator('[data-a="cas-skip"]').first().click();
    await page.waitForFunction(() => !document.querySelector('.w-scry'));
    assert.equal(await pvText(), null, 'cascade: nothing is left showing after the window closes');

    // ---- Current P/T on the enlarged copy of a battlefield creature
    const ids = await page.evaluate(() => {
      const z = CT.S.me.zones, a = z.library.find(c => /Spell/.test(c.name || '') || c.id && /^s\d+$/.test(c.id)), b = z.library.find(c => c !== a && c.id && /^s\d+$/.test(c.id));
      return [a.iid, b.iid];
    });
    await page.evaluate(([a, b]) => { CT.doMove(a, 'battlefield'); CT.doMove(b, 'battlefield'); }, ids);
    await page.evaluate(iid => { const f = CT.S.me.zones.battlefield.find(c => c.iid === iid); f.c = { '+1/+1': 1 }; CT.render(); }, ids[0]);
    await page.waitForFunction(i => document.querySelectorAll('#myBf .card[data-iid]').length >= 2, ids);
    await page.locator(`#myBf .card[data-iid="${ids[0]}"]`).hover();
    const now = page.locator('#pv .pv-now');
    await now.waitFor();
    assert.match(await now.textContent(), /Current P\/T\s*3\/3/, 'a 2/2 with a +1/+1 counter reads 3/3');
    assert.ok(await now.evaluate(e => e.classList.contains('mod')), 'a changed value is marked');
    assert.match(await page.locator('#pv .pv-why').textContent(), /1 \+1\/\+1 counter/, 'the "why" line says the counter did it');
    await page.evaluate(iid => { const f = CT.S.me.zones.battlefield.find(c => c.iid === iid); f.c = { '+1/+1': 3 }; f.dp = 1; f.dt = 1; f.tp = 2; f.tt = 2; f.pb = '1/1'; CT.render(); }, ids[0]);
    await page.mouse.move(5, 5); await page.locator(`#myBf .card[data-iid="${ids[0]}"]`).hover(); await page.waitForTimeout(200);
    assert.equal(await page.locator('#pv .pv-why span').count(), 4, 'every reason is listed (no "+N more" cut-off), however many things changed the card');
    assert.equal(await page.locator('#pv .pv-why .more').count(), 0);
    const box = await page.locator('#pv').boundingBox(), vh = page.viewportSize().height;
    assert.ok(box.y >= 0 && box.y + box.height <= vh + 1, 'the whole enlarged card, reasons included, stays on screen');
    await page.screenshot({ path: process.env.CT_SHOT || '/tmp/ct-why.png' });
    await page.evaluate(iid => { const f = CT.S.me.zones.battlefield.find(c => c.iid === iid); f.c = { '+1/+1': 1 }; f.dp = 0; f.dt = 0; f.tp = 0; f.tt = 0; f.pb = undefined; CT.render(); }, ids[0]);
    await page.mouse.move(5, 5); await page.locator(`#myBf .card[data-iid="${ids[0]}"]`).hover(); await page.waitForTimeout(200);
    await page.mouse.move(5, 5);
    await page.locator(`#myBf .card[data-iid="${ids[1]}"]`).hover();
    await page.locator('#pv .pv-now').waitFor();
    assert.match(await page.locator('#pv .pv-now').textContent(), /Current P\/T\s*2\/2/, 'an unchanged creature shows its printed value');
    assert.equal(await page.locator('#pv .pv-now.mod').count(), 0, 'and is not marked as changed');
    await page.mouse.move(5, 5);
    await page.evaluate(() => { const z = CT.S.me.zones; z.hand.push(z.library.shift()); CT.render(); });
    await page.locator('#myHand .card').first().hover();
    await page.waitForTimeout(150);
    assert.equal(await page.locator('#pv .pv-now').count(), 0, 'a card in the hand has no current-P/T badge');
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS card pop-out: Scry, Surveil and Cascade windows show the enlarged card and clean up, the magnifier starts there, and the enlarged battlefield card shows its current P/T');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
