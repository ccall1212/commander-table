/* Real-browser check of a Jumpstart-format deck (Practice solo; page on 8107): it shows "Jumpstart · 40 cards" on its deck tile, starts the player at
 * 20 life (a Commander deck still starts at 40), deals 7 cards with no commander, keeps 20 life on a new game, and the page has no errors. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
const spells = (who, n) => Array.from({ length: n }, (_, i) => ({ def: { id: who + '-s' + i, name: 'Spell ' + i, type: 'Creature — Elf', cmc: 1, oracle: '', img: null }, qty: 1 }));
const jump = { id: 'deck-jump', name: 'Angels + Elves', tokens: [], createdAt: '2026-12-02', source: '', format: 'jumpstart', commanders: [], cards: spells('J', 40) };
const cmdr = { id: 'deck-cmd', name: 'Alpha deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: 'A-cmd', name: 'Alpha Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }], cards: spells('A', 99) };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    for (const which of ['jump', 'cmd']) {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const page = await ctx.newPage(); page.setDefaultTimeout(30000);
      page.on('pageerror', e => errors.push(e.message));
      const sel = which === 'jump' ? jump : cmdr;
      await page.addInitScript(({ decks, sel }) => {
        localStorage.setItem('ct.decks.v1', JSON.stringify(decks)); localStorage.setItem('ct.name', JSON.stringify('Dad'));
        localStorage.setItem('ct.selDeck', JSON.stringify(sel));
        localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true }));
      }, { decks: [jump, cmdr], sel: sel.id });
      await page.goto(BASE);
      assert.equal(await page.locator('.deck-tile[data-deck="deck-jump"]').count(), 0);
      if (which === 'jump') {
        await page.locator('[data-hub-tab="jumpstart"]').click();
        assert.equal(await page.locator('#hubDeckBanner .dct').innerText(), 'Jumpstart · 40 cards');
      }
      await page.locator('#soloBtn').click();
      await page.waitForFunction(() => CT.S.me && CT.S.me.zones.hand.length === 7);
      const life = () => page.evaluate(() => CT.S.me.life);
      assert.equal(await life(), which === 'jump' ? 20 : 40, which + ': starting life');
      assert.equal(await page.evaluate(() => CT.S.me.cmdrs.length), which === 'jump' ? 0 : 1, which + ': commanders');
      assert.equal(await page.evaluate(() => CT.S.me.zones.library.length), which === 'jump' ? 33 : 92, which + ': library after the opening hand');
      // Losing some life and starting a new game puts the deck's own starting life back.
      await page.evaluate(() => { CT.S.me.life = 7; CT.S.table.started = true; });
      await page.evaluate(() => { CT.hostRecv({ t: 'op', op: { k: 'newgame' } }, CT.S.pid); });
      await page.waitForFunction(() => CT.S.me.life !== 7);
      assert.equal(await life(), which === 'jump' ? 20 : 40, which + ': life after a new game');
      await ctx.close();
    }
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS jumpstart deck: tile subtitle, 20 life vs 40, no commander, new game restores the deck\'s life');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
