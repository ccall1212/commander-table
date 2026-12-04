/* Real-browser check that changing MY view (Sidebar / Grid / Stage) never changes what the OTHER players see of my board
 * (two real players, local relay on 8112, page on 8107). The board height and the position of my zones and cards are published to
 * everyone, so they must not move just because my own screen is laid out differently. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '', commanders: [],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: i % 2 ? 'Basic Land — Forest' : 'Creature — Elf', cmc: 1, img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    async function player(name, vp) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage(); page.setDefaultTimeout(30000);
      page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
      await page.addInitScript(({ deck, name }) => { if (localStorage.getItem('ct.name')) return; localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
        localStorage.setItem('ct.lookNotice', '1'); localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true })); }, { deck: mkDeck(name), name });
      await page.goto(BASE);
      return page;
    }
    const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
    const dad = await player('Dad', { width: 1366, height: 700 });
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son', { width: 1600, height: 900 });
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    for (const p of [dad, son]) { await p.locator('#openHand [data-a="keep"]').click(); await p.locator('#openHand').waitFor({ state: 'detached' }); }
    await dad.locator('#startPrompt button.start-big').click();
    await dad.locator('.versus-overlay').waitFor(); await dad.keyboard.press('Space');
    for (const p of [dad, son]) await p.waitForFunction(() => !document.querySelector('.first-roll-overlay'), null, { timeout: 40000 });
    const dadPid = await dad.evaluate(() => CT.S.pid);
    await dad.evaluate(() => { for (let i = 0; i < 3; i++) { const c = CT.S.me.zones.hand[0]; CT.doMove(c.iid, 'battlefield', { x: 100 + i * 120, y: 200 }); } });
    await dad.evaluate(() => { CT.S.view = 'side'; CT.render(); });
    await dad.waitForTimeout(1500);
    // What Son sees of Dad's board: height, zone rows and card positions
    const seen = () => son.evaluate(pid => { const p = CT.S.players[pid]; return JSON.stringify({ bh: p.bh, layout: p.layout, cards: p.zones.battlefield.map(c => [c.iid, c.x, c.y]) }); }, dadPid);
    const before = await seen();
    assert.ok(JSON.parse(before).cards.length === 3, 'Son sees the three cards');
    for (const view of ['stage', 'grid', 'side', 'stage', 'side']) {
      await dad.evaluate(v => { CT.S.view = v; CT.render(); }, view);
      await dad.waitForTimeout(1500);
      assert.equal(await seen(), before, `switching to the ${view} view changed what the other player sees of my board`);
    }
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS changing my view does not change my board for other players (Sidebar, Stage, Grid, back)');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
