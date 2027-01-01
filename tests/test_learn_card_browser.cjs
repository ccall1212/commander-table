/* Real-browser check of the "New to Magic?" card (new look; page on 8107, Scryfall answered by a stand-in so no internet is needed):
 *  - it shows at the top of the Play tab, not on the Your look tab, and not for someone who opened an invite link;
 *  - "Play Jumpstart" opens the dedicated lobby, where "Learn the game" offers five one-color decks. Picking White with no name typed starts a
 *    Practice solo game against a stand-in opponent: 20 life, 7 cards, 23 in the library, no commander, a hidden deck;
 *  - picking it again reuses the hidden deck (no second lookup);
 *  - "Ignore, don't show this again" hides the card for good (also after a reload), a quiet line takes over, and its link brings the card back. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { installScryfallStub } = require('./jumpstart-scryfall-stub.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const counter = await installScryfallStub(ctx);
    const open = async url => { const page = await ctx.newPage(); page.setDefaultTimeout(30000); page.on('pageerror', e => errors.push(e.message)); await page.goto(url); return page; };

    // 1. Where the card shows.
    let page = await open(BASE);
    const card = page.locator('#learnCard');
    await card.waitFor({ state: 'visible' });
    const jumpUrl = new URL('jumpstart.html', BASE).href;
    const jumpLink = () => page.getByRole('link', { name: 'Play Jumpstart', exact: true });
    assert.equal(await jumpLink().getAttribute('href'), 'jumpstart.html');
    assert.equal(await page.locator('#learnLine').isVisible(), false, 'the quiet line is hidden while the card shows');
    await page.locator('[data-hub-tab="look"]').click();
    assert.equal(await card.isVisible(), false, 'not on the Your look tab');
    await page.locator('[data-hub-tab="play"]').click();
    assert.equal(await card.isVisible(), true, 'back on the Play tab');
    const invited = await open(BASE + '?join=ABCDE');
    await invited.locator('#inviteBox').waitFor({ state: 'visible' });
    assert.equal(await invited.locator('#learnCard').isVisible(), false, 'not for someone who opened an invite link');
    await invited.close();

    // 2. Follow the homepage link and start the White lesson in Jumpstart.
    await jumpLink().click();
    await page.waitForURL(jumpUrl);
    await page.locator('#jumpBtn').waitFor();
    assert.equal(await page.locator('.learn-area').count(), 0, 'the lobby opens without a modal');
    await page.locator('#learnBtn').click();
    await page.locator('.learn-area').waitFor({ state: 'visible' });
    assert.equal(await page.locator('.learn-deck').count(), 5, 'five one-color starter decks');
    assert.equal(await page.locator('#learnJump').count(), 1, 'a way on to the Jumpstart game');
    await page.locator('.learn-deck[data-starter="white"]').click();
    await page.waitForFunction(() => window.CT && CT.S.role === 'solo' && CT.S.me && CT.S.me.zones.hand.length === 7);
    const info = await page.evaluate(() => ({ life: CT.S.me.life, lib: CT.S.me.zones.library.length, cmdrs: CT.S.me.cmdrs.length, name: CT.S.me.name,
      saved: Deck.list().length, all: Deck.list({ all: true }).map(d => ({ name: d.name, format: d.format, count: d.count })) }));
    assert.equal(info.life, 20); assert.equal(info.lib, 23); assert.equal(info.cmdrs, 0); assert.equal(info.name, 'Guest');
    assert.equal(info.saved, 0, 'the lesson deck is NOT in Saved decks');
    assert.equal(info.all.length, 1); assert.equal(info.all[0].format, 'jumpstart'); assert.equal(info.all[0].count, 30);
    assert.ok(/White/.test(info.all[0].name), info.all[0].name);
    assert.equal(counter.lookups, 1, 'one card lookup for the 30 cards');
    // The learning game keeps the hand for the player, seats the stand-in opponent and starts the table by itself; the first tip shows.
    await page.waitForFunction(() => CT.S.table.started, null, { timeout: 15000 });
    assert.equal(await page.evaluate(() => CT.S.me.kept), true, 'the opening hand was kept for the player');
    assert.equal(await page.evaluate(() => CT.S.table.seats.length), 2, 'me and the stand-in opponent');
    assert.equal(await page.evaluate(() => CT.S.players.standin && CT.S.players.standin.life), 20, 'the stand-in has 20 life');
    await page.locator('#tutorialTip').waitFor({ state: 'visible' });
    assert.ok(/Welcome to Magic/.test(await page.locator('#tutorialTip .tut-title').innerText()), 'the first tip shows');
    assert.equal(await page.locator('#tutorialTip .tut-phase').count(), 7, 'the seven steps of a turn are shown');
    // Every learning hand has at least 3 lands and a creature that costs 2 or less, however many times the game is restarted.
    for (let i = 0; i < 25; i++) {
      const hand = await page.evaluate(() => { const me = CT.S.me; return me.zones.hand.map(c => me.defs[c.id]); });
      const lands = hand.filter(d => /\bLand\b/.test(d.type)).length, cheap = hand.filter(d => /Creature/.test(d.type) && d.cmc <= 2).length;
      assert.ok(lands >= 3 && cheap >= 1 && hand.length === 7, `game ${i}: ${lands} lands, ${cheap} cheap creatures, ${hand.length} cards`);
      await page.evaluate(() => { CT.hostRecv({ t: 'op', op: { k: 'newgame', guided: true } }, CT.S.pid); });
      await page.waitForFunction(() => CT.S.me.openingDeal && CT.S.me.zones.hand.length === 7, null);
    }

    // 3. Again: the hidden deck is reused.
    await page.close();
    page = await open(BASE);
    await jumpLink().click();
    await page.waitForURL(jumpUrl);
    await page.locator('#learnBtn').click();
    await page.locator('.learn-deck[data-starter="white"]').click();
    await page.waitForFunction(() => window.CT && CT.S.role === 'solo' && CT.S.me && CT.S.me.zones.hand.length === 7);
    assert.equal(await page.evaluate(() => Deck.list({ all: true }).length), 1, 'still one stored deck');
    assert.equal(await page.evaluate(() => Deck.list().length), 0, 'and none in Saved decks');
    assert.equal(counter.lookups, 1, 'no second lookup');
    await page.close();

    // 4. Dismiss for good, and bring it back.
    page = await open(BASE);
    await page.locator('#learnHide').click();
    assert.equal(await page.locator('#learnCard').isVisible(), false, 'the card is gone after dismissing');
    assert.equal(await page.locator('#learnLine').isVisible(), true, 'the quiet line takes over');
    await page.reload();
    await page.locator('#learnLine').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#learnCard').isVisible(), false, 'still gone after a reload');
    await jumpLink().press('Enter');
    await page.waitForURL(jumpUrl);
    await page.locator('#jumpBtn').waitFor();
    await page.locator('footer a[href="index.html"]').click();
    await page.locator('#learnLine').waitFor({ state: 'visible' });
    await page.locator('#learnShow').click();
    assert.equal(await page.locator('#learnCard').isVisible(), true, 'the link brings the card back');
    assert.equal(await page.locator('#learnLine').isVisible(), false);
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS Play card and dismissed link open Jumpstart, White lesson, deck reuse, dismissal and restore');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
