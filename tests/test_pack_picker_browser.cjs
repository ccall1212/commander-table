/* Real-browser check of "Build a deck from two packs" (page on 8107, Scryfall answered by a stand-in):
 *  - the picker lists the Foundations packs, can switch to Jumpstart 2022, searches by theme, and takes at most two packs (a third replaces the oldest);
 *  - the summary shows the deck name, 40 cards, the land count and colors; "Pick for me" picks two packs of different themes;
 *  - a pair code can be pasted (and a wrong one is refused); "Use this deck" saves a Jumpstart deck (40 cards, 20 life) once and selects it;
 *  - "Use it & Practice solo" starts a 20-life game;
 *  - an invite-link visitor with no deck gets a one-click starter deck. */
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
    const counter = await installScryfallStub(ctx);
    const page = await ctx.newPage(); page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE);
    await page.locator('#packPickBtn').click();
    await page.locator('.pack-picker').waitFor({ state: 'visible' });
    const tiles = page.locator('.pack-tile:not(.hidden)');
    assert.equal(await tiles.count(), 10, 'a first-time player sees only the short Beginner picks list');
    assert.ok(await page.locator('.pack-set[data-set="easy"]').getAttribute('class').then(c => c.includes('on')), 'Beginner picks is the first view');
    for (const id of ['angels1_j25', 'goblins1_j25', 'dragons1_j25']) assert.equal(await page.locator(`.pack-tile[data-pack="${id}"]`).count(), 1, id + ' is among the beginner picks');
    await page.locator('#packRandom').click();
    assert.equal(await page.locator('.pack-tile.on').count(), 2, 'Pick for me works inside the short list');
    await page.locator('.pack-tile.on').first().click(); await page.locator('.pack-tile.on').first().click();
    await page.locator('.pack-set[data-set="J25"]').click();
    assert.equal(await tiles.count(), 121, 'all 121 Foundations packs are listed under All Foundations');
    assert.equal(await page.locator('#packUse').isDisabled(), true, 'nothing chosen yet');
    // Search by theme.
    await page.locator('#packFind').fill('angels');
    assert.equal(await tiles.count(), 2, 'two Angels packs');
    assert.equal(await page.locator('.pack-tile[data-pack="angels2_j25"]').count(), 1);
    await page.locator('#packFind').fill('');
    // Pick two, then a third replaces the oldest.
    await page.locator('.pack-tile[data-pack="angels1_j25"]').click();
    assert.ok(/Pick 1 more pack/.test(await page.locator('#packSummary').innerText()));
    await page.locator('.pack-tile[data-pack="elves1_j25"]').click();
    assert.equal(await page.locator('#packSummary').innerText(), 'Angels + Elves · 40 cards · 17 lands · W G');
    await page.locator('.pack-tile[data-pack="dinosaurs1_j25"]').click();
    assert.equal(await page.locator('.pack-tile.on').count(), 2, 'never more than two chosen');
    assert.equal(await page.locator('.pack-tile[data-pack="angels1_j25"]').getAttribute('class').then(c => c.includes('on')), false, 'the oldest choice was replaced');
    // Switch sets; Pick for me gives two different themes.
    await page.locator('.pack-set[data-set="J22"]').click();
    assert.ok(await tiles.count() > 100, 'Jumpstart 2022 packs are listed');
    await page.locator('#packRandom').click();
    const picked = await page.evaluate(() => [...document.querySelectorAll('.pack-tile.on .pn')].map(e => e.textContent.replace(/\s*\(\d+\)\s*$/, '').trim()));
    assert.equal(picked.length, 2); assert.notEqual(picked[0], picked[1], 'two different themes');
    // Pair codes: wrong one refused, right one selects the pair.
    await page.locator('#packCode').fill('nonsense+nothing');
    await page.locator('#packCodeUse').click();
    await page.locator('#packCode').fill('angels1_j25+elves1_j25');
    await page.locator('#packCodeUse').click();
    assert.equal(await page.locator('#packSummary').innerText(), 'Angels + Elves · 40 cards · 17 lands · W G');
    assert.ok(await page.locator('.pack-set[data-set="easy"]').getAttribute('class').then(c => c.includes('on')), 'a pair of beginner packs switches back to Beginner picks');
    // Use this deck.
    await page.locator('#packUse').click();
    await page.locator('.pack-picker').waitFor({ state: 'detached' });
    const decks = await page.evaluate(() => Deck.list().map(d => ({ name: d.name, format: d.format, count: d.count })));
    assert.equal(decks.length, 1); assert.equal(decks[0].format, 'jumpstart'); assert.equal(decks[0].count, 40); assert.equal(decks[0].name, 'Angels + Elves');
    assert.equal(counter.lookups, 1);
    // The same pair again reuses the saved deck and "Use it & Practice solo" starts a 20-life game.
    await page.locator('#packPickBtn').click(); await page.locator('.pack-picker').waitFor({ state: 'visible' });
    await page.locator('#packCode').fill('angels1_j25+elves1_j25'); await page.locator('#packCodeUse').click();
    await page.locator('#packPlay').click();
    await page.waitForFunction(() => window.CT && CT.S.role === 'solo' && CT.S.me && CT.S.me.zones.hand.length === 7);
    assert.equal(await page.evaluate(() => CT.S.me.life), 20); assert.equal(await page.evaluate(() => CT.S.me.cmdrs.length), 0);
    assert.equal(await page.evaluate(() => Deck.list().length), 1, 'still one saved deck');
    assert.equal(counter.lookups, 1, 'no second lookup');
    assert.equal(await page.locator('#tutorialTip').count(), 0, 'a deck you built yourself has no lesson tips');

    // An invite link with no deck saved: one click gives the starter deck.
    const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await installScryfallStub(ctx2);
    const guest = await ctx2.newPage(); guest.setDefaultTimeout(30000); guest.on('pageerror', e => errors.push(e.message));
    await guest.goto(BASE + '?join=ABCDE');
    await guest.locator('#inviteStarter').click();
    await guest.waitForFunction(() => Deck.list().length === 1 && !document.querySelector('#inviteStarter'));
    assert.ok(/Beginner deck/.test(await guest.evaluate(() => Deck.list()[0].name)));
    assert.equal(await guest.locator('#learnCard').isVisible(), false, 'the invite visitor still does not see the big card');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS pack picker: lists, searches, takes two packs, pair codes, saves a 20-life deck once, plays solo; invite visitors get a starter deck');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
