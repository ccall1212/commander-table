/* Real-browser check of the "New to Magic?" card (new look; page on 8107, Scryfall answered by a stand-in so no internet is needed):
 *  - it shows at the top of the Play tab, not on the Your look tab, and not for someone who opened an invite link;
 *  - "Learn the game" with no name typed builds the two-pack starter deck, saves it once and starts a Practice solo game: 20 life, 7 cards, 33 in the library, no commander;
 *  - pressing it again reuses the saved deck (no second lookup);
 *  - "Ignore, don't show this again" hides the card for good (also after a reload), a quiet line takes over, and its link brings the card back. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  let lookups = 0;
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.route('https://api.scryfall.com/**', route => {
      const req = route.request();
      const json = body => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
      if (req.method() === 'POST' && /cards\/collection/.test(req.url())) {
        lookups++;
        const ids = JSON.parse(req.postData()).identifiers;
        return json({ object: 'list', not_found: [], data: ids.map((x, i) => ({ id: 'id-' + x.name.replace(/\W/g, '_'), name: x.name, type_line: /^(Plains|Forest)$/.test(x.name) ? 'Basic Land — ' + x.name : 'Creature — Test',
          cmc: /^(Plains|Forest)$/.test(x.name) ? 0 : 2, oracle_text: '', colors: [], color_identity: [], image_uris: { normal: 'https://cards.scryfall.io/normal/x.jpg' } })) });
      }
      return json({ object: 'list', data: [], has_more: false, total_cards: 0 });
    });
    const open = async url => { const page = await ctx.newPage(); page.setDefaultTimeout(30000); page.on('pageerror', e => errors.push(e.message)); await page.goto(url); return page; };

    // 1. Where the card shows.
    let page = await open(BASE);
    const card = page.locator('#learnCard');
    await card.waitFor({ state: 'visible' });
    assert.ok(/Learn the game/.test(await page.locator('#learnBtn').innerText()));
    assert.equal(await page.locator('#learnLine').isVisible(), false, 'the quiet line is hidden while the card shows');
    await page.locator('[data-hub-tab="look"]').click();
    assert.equal(await card.isVisible(), false, 'not on the Your look tab');
    await page.locator('[data-hub-tab="play"]').click();
    assert.equal(await card.isVisible(), true, 'back on the Play tab');
    const invited = await open(BASE + '?join=ABCDE');
    await invited.locator('#inviteBox').waitFor({ state: 'visible' });
    assert.equal(await invited.locator('#learnCard').isVisible(), false, 'not for someone who opened an invite link');
    await invited.close();

    // 2. Start learning with nothing set up.
    await page.locator('#learnBtn').click();
    await page.waitForFunction(() => window.CT && CT.S.role === 'solo' && CT.S.me && CT.S.me.zones.hand.length === 7);
    const info = await page.evaluate(() => ({ life: CT.S.me.life, lib: CT.S.me.zones.library.length, cmdrs: CT.S.me.cmdrs.length, name: CT.S.me.name,
      decks: Deck.list().map(d => ({ name: d.name, format: d.format, count: d.count })) }));
    assert.equal(info.life, 20); assert.equal(info.lib, 33); assert.equal(info.cmdrs, 0); assert.equal(info.name, 'Guest');
    assert.equal(info.decks.length, 1); assert.equal(info.decks[0].format, 'jumpstart'); assert.equal(info.decks[0].count, 40);
    assert.ok(/Angels \+ Dinosaurs/.test(info.decks[0].name), info.decks[0].name);
    assert.equal(lookups, 1, 'one card lookup for the 40 cards');

    // 3. Again: the saved deck is reused.
    await page.close();
    page = await open(BASE);
    await page.locator('#learnBtn').click();
    await page.waitForFunction(() => window.CT && CT.S.role === 'solo' && CT.S.me && CT.S.me.zones.hand.length === 7);
    assert.equal(await page.evaluate(() => Deck.list().length), 1, 'still one saved deck');
    assert.equal(lookups, 1, 'no second lookup');
    await page.close();

    // 4. Dismiss for good, and bring it back.
    page = await open(BASE);
    await page.locator('#learnHide').click();
    assert.equal(await page.locator('#learnCard').isVisible(), false, 'the card is gone after dismissing');
    assert.equal(await page.locator('#learnLine').isVisible(), true, 'the quiet line takes over');
    await page.reload();
    await page.locator('#learnLine').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#learnCard').isVisible(), false, 'still gone after a reload');
    await page.locator('#learnShow').click();
    assert.equal(await page.locator('#learnCard').isVisible(), true, 'the link brings the card back');
    assert.equal(await page.locator('#learnLine').isVisible(), false);
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS learn card: shows where it should, starts a 20-life starter game, reuses the saved deck, can be dismissed and brought back');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
