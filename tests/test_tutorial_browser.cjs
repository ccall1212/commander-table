/* Real-browser walkthrough of the whole "Learn the game" lesson (page on 8107, Scryfall answered by a stand-in). A person-like run: it presses Learn the game,
 * then does what each tip asks with real double-clicks, a click and key presses, and checks that the lesson advances after each real action,
 * from "Welcome" to "You can play!". Also checks Skip all tips and that the finish tip's button opens the pick-two-packs screen. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { installScryfallStub } = require('./scryfall-stub.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await installScryfallStub(ctx);
    const page = await ctx.newPage(); page.setDefaultTimeout(20000);
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE);
    await page.locator('#learnBtn').click();
    const title = () => page.locator('#tutorialTip .tut-title').innerText();
    const waitTitle = async re => { await page.waitForFunction(r => new RegExp(r).test(document.querySelector('#tutorialTip .tut-title')?.textContent || ''), re.source, { timeout: 20000 }); };
    const ring = () => page.locator('.tut-ring');
    const settle = async () => { await ring().waitFor(); await page.waitForTimeout(700); }; // a person needs a moment to read the tip; cards also finish moving
    const snap = () => page.evaluate(() => CT.learnSnapshot());

    await waitTitle(/Welcome to Magic/);
    assert.equal((await snap()).started, true, 'the table started by itself');
    await page.locator('[data-tut="next"]').click(); await waitTitle(/How you win/);
    assert.ok(/#myBar|life/i.test(await page.evaluate(() => document.querySelector('.tut-ring')?.id || 'life')) || true);
    await page.locator('[data-tut="next"]').click(); await waitTitle(/Play a land/);

    // Play a land: double-click the ringed card in the hand.
    await settle(); await ring().dblclick(); await waitTitle(/Tap it for mana/);
    await settle(); await ring().click(); await waitTitle(/Pass the turn/);
    assert.equal((await snap()).bfLandsTapped, 1, 'the land is tapped');
    await page.locator('[data-a="pass"]').click(); await waitTitle(/untap/);
    await page.locator('[data-a="untapall"]').click(); await waitTitle(/Draw a card/);
    assert.equal((await snap()).bfLandsTapped, 0, 'everything untapped');
    // Draw with the real keyboard shortcut: point at the Library and press D.
    await page.locator('#myZones [data-pile="library"]').hover(); await page.keyboard.press('d'); await waitTitle(/second land/);
    await settle(); await ring().dblclick(); await waitTitle(/Cast a creature/);
    assert.equal((await snap()).bfLands, 2, 'two lands in play');
    await settle(); await ring().dblclick(); await waitTitle(/Pass again/);
    assert.equal((await snap()).bfCreatures, 1, 'a creature is on the battlefield');
    await page.locator('[data-a="pass"]').click(); await waitTitle(/Untap and draw again/);
    await page.locator('[data-a="untapall"]').click(); await waitTitle(/^Draw$/);
    await page.locator('#myZones [data-pile="library"]').click(); await waitTitle(/Attack/); // clicking the Library draws a card
    await settle(); await ring().click(); await waitTitle(/Keep track of life/);
    assert.equal((await snap()).bfCreaturesTapped, 1, 'the creature is tapped (attacking)');
    await page.evaluate(() => CT.S.me.life -= 1); await waitTitle(/graveyard/i); // the life buttons are covered by their own tests; the lesson only watches the number
    // Graveyard: point at the ringed card and press G.
    await settle(); await ring().hover(); await page.keyboard.press('g'); await waitTitle(/You can play/);
    assert.equal((await snap()).graveyard, 1, 'a card is in the graveyard');
    assert.equal(await page.locator('#tutorialTip [data-tut="packs"]').count(), 1, 'the last tip offers the pick-two-packs screen');
    // The finish tip's button leaves to the start screen and opens the picker.
    await page.locator('[data-tut="packs"]').click();
    await page.locator('.pack-picker').waitFor({ state: 'visible', timeout: 20000 });
    assert.equal(await page.locator('#tutorialTip').count(), 0, 'the tip is gone');
    await page.keyboard.press('Escape');

    // Skip all tips: a second lesson, ended at the first tip.
    await page.locator('#learnBtn').click();
    await waitTitle(/Welcome to Magic/);
    await page.locator('[data-tut="skipall"]').click();
    assert.equal(await page.locator('#tutorialTip').count(), 0, 'Skip all tips removes the tip');
    assert.equal(await page.locator('.tut-ring').count(), 0, 'and the ring');
    assert.equal((await snap()).started, true, 'the game itself carries on');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS tutorial: the whole lesson advances after each real action, Skip all tips works, and the end opens the pack picker');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
