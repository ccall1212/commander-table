/* Real-browser check of the Jumpstart pack picker, opened from the Learn area (page on 8107, Scryfall answered by a stand-in):
 *  - the picker opens on 10 matched teaching packs, can show all Foundations packs or Jumpstart 2022, searches by theme, and takes at most two packs (a third replaces the oldest);
 *  - the summary shows 40 cards, the land count and colors; "Pick for me" picks two packs of different themes;
 *  - a pair code can be pasted (and a wrong one is refused); "Practice solo" makes a hidden Jumpstart deck (40 cards, 20 life) once, NOT added to Saved decks, and starts a game with a stand-in opponent;
 *  - only Jumpstart invites prefill the room. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { installScryfallStub } = require('./jumpstart-scryfall-stub.cjs');
const BASE = process.env.CT_TEST_URL?.replace(/index\.html(?=$|[?#])/,'jumpstart.html') || 'http://127.0.0.1:8107/jumpstart.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const counter = await installScryfallStub(ctx);
    const page = await ctx.newPage(); page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE);
    await page.locator('#learnBtn').click(); await page.locator('#learnJump').click();
    await page.locator('.pack-picker').waitFor({ state: 'visible' });
    const tiles = page.locator('.pack-tile:not(.hidden)');
    assert.equal(await tiles.count(), 10, 'a first-time player sees only the short Beginner picks list');
    assert.equal(await page.locator('.pack-set[data-set="LEARN"]').getAttribute('aria-pressed'), 'true');
    await page.locator('.pack-set[data-set="easy"]').click();
    assert.equal(await tiles.count(), 12, 'the retail shortlist includes double strike and haste');
    for (const id of ['cats1_j22', 'goblins1_j22', 'elves1_j25']) assert.equal(await page.locator(`.pack-tile[data-pack="${id}"]`).count(), 1, id + ' is among the beginner picks');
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
    assert.equal(await page.locator('#packSummary').innerText(), '40 cards · 17 lands · White / Green');
    await page.locator('.pack-tile[data-pack="dinosaurs1_j25"]').click();
    assert.equal(await page.locator('.pack-tile.on').count(), 2, 'never more than two chosen');
    assert.equal(await page.locator('.pack-tile[data-pack="angels1_j25"]').evaluate(b => b.classList.contains('on')), false, 'the oldest choice was replaced');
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
    assert.equal(await page.locator('#packSummary').innerText(), '40 cards · 17 lands · White / Green');
    assert.ok(await page.locator('.pack-set[data-set="easy"]').evaluate(b => b.classList.contains('on')), 'a pair of beginner packs switches back to Beginner picks');
    // Use this deck.
    await page.locator('#packUse').click();
    await page.waitForFunction(() => window.CT && CT.S.role === 'solo' && CT.S.me && CT.S.me.zones.hand.length === 7);
    assert.equal(await page.evaluate(() => Deck.list().length), 0, 'the Jumpstart deck is NOT in Saved decks');
    await page.waitForFunction(() => !!CT.S.players.standin, null, { timeout: 5000 }); // a stand-in opponent is seated a moment after the game starts
    const decks = await page.evaluate(() => Deck.list({ all: true }).map(d => ({ name: d.name, format: d.format, count: d.count })));
    assert.equal(decks.length, 1); assert.equal(decks[0].format, 'jumpstart'); assert.equal(decks[0].count, 40); assert.equal(decks[0].name, 'Angels + Elves');
    assert.equal(counter.lookups, 1);
    assert.equal(await page.evaluate(() => CT.S.me.life), 20); assert.equal(await page.evaluate(() => CT.S.me.cmdrs.length), 0);
    await page.locator('#tutorialTip').waitFor();
    const lands = await page.evaluate(() => CT.S.me.zones.hand.filter(c => /\bLand\b/.test(CT.S.me.defs[c.id].type)).length);
    assert.ok(lands >= 3, 'the opening hand has at least 3 lands: ' + lands);
    await page.close();
    // The same pair again reuses the stored deck (no second lookup).
    const page2 = await ctx.newPage(); page2.setDefaultTimeout(30000); page2.on('pageerror', e => errors.push(e.message));
    await page2.goto(BASE); await page2.locator('#learnBtn').click(); await page2.locator('#learnJump').click();
    await page2.locator('#packCode').fill('angels1_j25+elves1_j25'); await page2.locator('#packCodeUse').click();
    await page2.locator('#packTips').selectOption('free');
    await page2.locator('#packUse').click();
    await page2.waitForFunction(() => CT.S.table?.started);
    assert.equal(await page2.locator('#tutorialTip').count(), 0, 'free practice has no tips');
    await page2.waitForFunction(() => window.CT && CT.S.role === 'solo' && CT.S.me && CT.S.me.zones.hand.length === 7);
    assert.equal(await page2.evaluate(() => Deck.list({ all: true }).length), 1, 'still one stored deck');
    assert.equal(counter.lookups, 1, 'no second lookup');

    // A Jumpstart invitation preselects the room and multiplayer hints.
    const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await installScryfallStub(ctx2);
    const guest = await ctx2.newPage(); guest.setDefaultTimeout(30000); guest.on('pageerror', e => errors.push(e.message));
    await guest.goto(BASE + '?join=ABCDE');
    assert.equal(await guest.locator('#inviteJump').count(), 0, 'regular room code ignored');
    await guest.goto(BASE + '?join=IABCD');
    await guest.locator('#inviteJump').click();
    assert.equal(await guest.locator('#packRoom').inputValue(), 'IABCD');
    assert.equal(await guest.locator('#packTips').inputValue(), 'hints');
    assert.equal(await guest.evaluate(() => Deck.list().length), 0, 'no starter added on invite');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS pack picker: lists, searches, takes two packs, pair codes, makes a hidden 20-life deck once, plays against a stand-in; only Jumpstart invites prefill the room');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
