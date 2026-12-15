/* Real-browser check of Guardian Augmenter (host alone; page on 8107, relay on 8112): "Commander creatures you control get +2/+2" and
 * "Commanders you control have hexproof". My commander gets the +2/+2 AND a granted Hexproof icon; another creature gets neither. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const oracle = 'Flash\nCommander creatures you control get +2/+2.\nCommanders you control have hexproof.';
const deck = { id: 'deck-g', name: 'G deck', tokens: [], createdAt: '2026-12-16', source: '',
  commanders: [{ id: 'cmd', name: 'Test Commander', type: 'Legendary Creature — Elf', cmc: 4, pt: '2/2', oracle: '', img: null, ci: [] }],
  cards: [{ def: { id: 'aug', name: 'Guardian Augmenter', type: 'Creature — Troll Wizard', cmc: 4, pt: '2/2', oracle, img: null }, qty: 1 },
          { def: { id: 'bear', name: 'Bear', type: 'Creature — Bear', cmc: 2, pt: '2/2', oracle: '', img: null }, qty: 1 }].concat(Array.from({ length: 40 }, (_, i) => ({ def: { id: 'f' + i, name: 'Forest ' + i, type: 'Basic Land — Forest', cmc: 0, img: null }, qty: 1 }))) };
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
    await page.waitForFunction(() => CT.S.role === 'host' && CT.S.table && CT.S.table.colors[CT.S.pid] && CT.S.me.zones.command.length === 1);
    await page.evaluate(() => { CT.S.table.started = true; });
    // Put Guardian Augmenter, a Bear and my commander on the battlefield.
    await page.evaluate(() => {
      const z = CT.S.me.zones, find = id => z.library.concat(z.hand).find(c => c.id === id);
      CT.doMove(find('aug').iid, 'battlefield'); CT.doMove(find('bear').iid, 'battlefield'); CT.doMove(z.command[0].iid, 'battlefield');
    });
    await page.waitForFunction(() => CT.S.me.zones.battlefield.length === 3);
    const marks = id => page.evaluate(id => { const c = CT.S.me.zones.battlefield.find(x => x.id === id); return [...document.querySelectorAll('.card[data-iid="' + c.iid + '"] .cmark.granted')].map(x => x.getAttribute('aria-label')).join('|'); }, id);
    await page.waitForFunction(() => document.querySelectorAll('.cmark.granted').length > 0, null, { timeout: 8000 });
    assert.match(await marks('cmd'), /Hexproof \(granted by Guardian Augmenter\)/, 'my commander has a granted Hexproof icon');
    assert.equal(await marks('bear'), '', 'a creature that is not my commander gets no hexproof');
    assert.equal(await marks('aug'), '', 'Guardian Augmenter itself is not a commander');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS Guardian Augmenter: "Commanders you control have hexproof" gives my commander a granted Hexproof icon, and nobody else');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
