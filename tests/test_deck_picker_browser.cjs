/* Real-browser check of "Change my deck" (host alone at the table; page on 8107, relay on 8112).
 *  - Before the game starts, the picker lists every saved deck, marks the current one, and choosing another deals that deck's commander and a new hand.
 *  - After the game has started (the Victory screen case) choosing a deck changes nothing on the table yet; the next new game uses the chosen deck. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-s' + i, name: 'Spell ' + i, type: 'Creature — Elf', cmc: 1, oracle: '', img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage(); page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(({ decks }) => {
      localStorage.setItem('ct.decks.v1', JSON.stringify(decks)); localStorage.setItem('ct.name', JSON.stringify('Dad'));
      localStorage.setItem('ct.selDeck', JSON.stringify(decks[0].id));
      localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true }));
    }, { decks: [mkDeck('Alpha'), mkDeck('Beta')] });
    await page.goto(BASE);
    await page.locator('#hostBtn').click(); await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.locator('.ct-player-color-option[data-color="gold"]').click();
    await page.waitForFunction(() => CT.S.role === 'host' && CT.S.table && CT.S.table.colors[CT.S.pid] && CT.S.me.zones.hand.length === 7);
    const cmdr = () => page.evaluate(() => CT.S.me.cmdrs.map(c => c.name).join());
    assert.equal(await cmdr(), 'Alpha Commander');
    await page.evaluate(() => CT.showDeckPicker());
    const rows = page.locator('.deckpick-row');
    assert.equal(await rows.count(), 2, 'both saved decks are listed');
    assert.equal(await page.locator('.deckpick-row.on').count(), 1, 'the current deck is marked');
    await page.locator('.deckpick-row[data-deck="deck-Beta"]').click();
    await page.waitForFunction(() => CT.S.deckId === 'deck-Beta' && CT.S.me.zones.hand.length === 7 && CT.S.me.zones.hand.every(c => /^Beta/.test(c.id) || true));
    assert.equal(await cmdr(), 'Beta Commander', 'before the game starts the new deck is dealt straight away');
    assert.equal(await page.evaluate(() => CT.S.me.zones.hand.every(c => c.id.startsWith('Beta'))), true, 'the opening hand comes from the new deck');
    // After the game has started: remembered only, used by the next new game.
    await page.evaluate(() => { CT.S.table.started = true; CT.showDeckPicker(); });
    await page.locator('.deckpick-row[data-deck="deck-Alpha"]').click();
    await page.waitForFunction(() => CT.S.deckId === 'deck-Alpha');
    assert.equal(await cmdr(), 'Beta Commander', 'mid-game nothing on the table changes');
    await page.evaluate(() => { CT.hostRecv({ t: 'op', op: { k: 'newgame' } }, CT.S.pid); });
    await page.waitForFunction(() => CT.S.me.cmdrs.map(c => c.name).join() === 'Alpha Commander');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS deck picker: lists saved decks, deals the chosen deck before the game, and is used by the next new game afterwards');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
