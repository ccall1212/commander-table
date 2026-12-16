/* Real-browser check (host alone; page on 8107): attached cards (Equipment, Auras) under a creature.
 *  - Pointing at one keeps it in its place (it does not jump in front of the cards next to it or of its host) and gives it a dotted yellow outline.
 *  - The enlarged card still shows.
 *  - Pressing it brings it to the front (so it can be picked up). */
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

    await page.evaluate(() => {
      const z = CT.S.me.zones, ids = z.library.slice(0, 4).map(c => c.iid);
      ids.forEach(i => CT.doMove(i, 'battlefield'));
      const bf = z.battlefield.filter(c => ids.includes(c.iid));
      bf.slice(1).forEach(c => { c.att = { p: CT.S.pid, i: bf[0].iid }; });
      CT.render();
    });
    await page.waitForFunction(() => document.querySelectorAll('#myBf .card.att').length === 3);
    const info = () => page.evaluate(() => [...document.querySelectorAll('#myBf .card.att')].map(c => { const cs = getComputedStyle(c); return { iid: c.dataset.iid, z: cs.zIndex, outline: cs.outlineStyle, inline: c.style.zIndex }; }));
    await page.waitForTimeout(900); // let the cards settle in place before aiming at one
    const before = await info();
    const mid = page.locator('#myBf .card.att').nth(1), box = await mid.boundingBox();
    // The table redraws often and a redraw can drop the hover until the pointer moves again, so wiggle the pointer until the card is hovered.
    for (let i = 0; i < 6; i++) {
      await page.mouse.move(box.x + box.width / 2 + (i % 2 ? 3 : -3), box.y + box.height - 8); await page.waitForTimeout(200);
      if ((await info())[1].outline === 'dashed') break;
    }
    const hov = await info(), hovered = hov[1];
    assert.equal(hovered.z, before[1].z, 'pointing at an attached card keeps its place in the stack (z-index ' + before[1].z + ' -> ' + hovered.z + ')');
    assert.equal(hovered.outline, 'dashed', 'the pointed-at attached card gets a dashed outline');
    assert.ok(hov.filter((c, i) => i !== 1).every(c => c.outline !== 'dashed'), 'only the pointed-at card is outlined');
    assert.ok(await page.evaluate(() => { const p = document.getElementById('pv'); return !!p && !p.classList.contains('hidden'); }), 'the enlarged card still shows');
    await page.mouse.move(5, 5); await page.waitForTimeout(200);
    assert.notEqual((await info())[1].outline, 'dashed', 'the outline goes away when the pointer leaves');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height - 8); await page.mouse.down(); await page.waitForTimeout(150);
    assert.equal((await info())[1].z, '900', 'pressing an attached card brings it to the front');
    await page.mouse.up();
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS attached cards: pointing keeps the card in its place with a dashed outline, the enlarged card shows, pressing brings it to the front');
    process.exit(0);
  } catch (e) { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); }
})();
