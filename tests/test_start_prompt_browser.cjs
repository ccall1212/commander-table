/* Real-browser check of the big Start button (two real players and a local relay): nothing shows until every player has kept an opening hand; then the host sees a large
 * Start button in the middle of the screen (bigger than the small one in the top bar) and the other player sees that the host can start; clicking it starts the game
 * and the prompt goes away for both. Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name, size) {
    const ctx = await browser.newContext({ viewport: size });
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
    for (const size of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
      const dad = await player('Dad', size);
      await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
      await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
      const son = await player('Son', size);
      await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click();
      await son.getByRole('button', { name: 'Join game', exact: true }).click(); await pick(son, 'red');
      await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
      await dad.waitForFunction(() => CT.S.table.seats.length === 2);
      const tag = `${size.width}x${size.height}`;
      assert.equal(await dad.locator('#startPrompt').count(), 0, tag + ': no big Start before anyone has kept a hand');
      await dad.locator('button[data-a="keep"]').click();
      await dad.waitForTimeout(600);
      assert.equal(await dad.locator('#startPrompt').count(), 0, tag + ': still no big Start while Son has not kept his hand');
      const small = await dad.locator('#turnBox button[data-a="start"]').boundingBox(); // the small one in the top bar (disabled until everyone is ready)
      await son.locator('button[data-a="keep"]').click();
      await dad.locator('#startPrompt button.start-big').waitFor();
      assert.equal(await dad.locator('button[data-a="start"]').count(), 1, tag + ': only one Start button once everyone is ready');
      const box = await dad.locator('#startPrompt button.start-big').boundingBox();
      const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
      assert.ok(Math.abs(cx - size.width / 2) < 40, `${tag}: horizontally centered (${Math.round(cx)} vs ${size.width / 2})`);
      assert.ok(Math.abs(cy - size.height / 2) < size.height * 0.2, `${tag}: near the vertical middle (${Math.round(cy)} vs ${size.height / 2})`);
      assert.ok(box.width > small.width * 2 && box.height > small.height * 1.8, `${tag}: much bigger than the small button (${Math.round(box.width)}x${Math.round(box.height)} vs ${Math.round(small.width)}x${Math.round(small.height)})`);
      await son.locator('#startPrompt .start-prompt-wait').waitFor();
      assert.equal(await son.locator('#startPrompt button').count(), 0, tag + ': the other player has no Start button');
      await dad.locator('#startPrompt button.start-big').click();
      await son.waitForFunction(() => CT.S.table && CT.S.table.started, null, { timeout: 60000 });
      for (const pg of [dad, son]) await pg.waitForFunction(() => !document.querySelector('#startPrompt'));
      await dad.context().close(); await son.context().close();
    }
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS big Start button (two real browsers): shows only when everyone has kept a hand, large and centered for the host (1366x768 and 1920x1080), the other player sees a waiting note, clicking starts the game and removes it, no page errors');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
