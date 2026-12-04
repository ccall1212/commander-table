/* Real-browser check that the new look is the default for everyone, with the Legacy view one switch away.
 * Needs the page on 8107 and the relay on 8112. This test does NOT load legacy-look.cjs on purpose: it tests the default.
 *  - A fresh browser gets the new look, and the class is on the page before the rest of the scripts have even loaded (no flash of the old look).
 *  - Only a saved "false" keeps the Legacy view, and that also has no flash.
 *  - A returning player who never chose a look sees a one-time notice with a button to the Legacy view; it never comes back, and a brand-new
 *    visitor or someone who already chose never sees it.
 *  - Two players in the default look play through: join, opening-hand window, keep, versus screen, roll, a land onto the battlefield, pass turn.
 *  - Switching to the Legacy view in the middle of a game changes the look without losing anything on the table, and switching back works. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, ci: [], img: null }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: i % 2 ? 'Basic Land — Forest' : 'Creature — Elf', cmc: i % 2 ? 0 : 2, img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  const cls = p => p.evaluate(() => document.documentElement.className);
  try {
    // ---- the class is there before prefs.js has loaded (prefs.js is held back for 2.5 seconds) ----
    for (const [saved, expected, why] of [[null, true, 'a fresh browser'], ['true', true, 'a saved true'], ['"yes"', true, 'a garbled saved value'], ['false', false, 'a saved false (Legacy view)']]) {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
      const page = await ctx.newPage();
      page.on('pageerror', e => errors.push(e.message));
      if (saved !== null) await page.addInitScript(v => localStorage.setItem('ct.betaLook', v), saved);
      await page.route('**/js/prefs.js*', async route => { await new Promise(r => setTimeout(r, 2500)); route.continue(); });
      await page.goto(BASE, { waitUntil: 'commit' });
      await page.waitForFunction(() => document.documentElement && document.head && document.querySelector('#lobby'), null, { timeout: 5000 });
      const early = await page.evaluate(() => ({ hasPrefs: typeof CTPrefs !== 'undefined', beta: document.documentElement.classList.contains('look-beta') }));
      assert.equal(early.hasPrefs, false, why + ': (the preferences script has not loaded yet at this moment)');
      assert.equal(early.beta, expected, why + ': the look is already right before the preferences script loads');
      await ctx.close();
    }

    // ---- the one-time notice ----
    const notice = async (setup) => {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
      const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
      if (setup) await page.addInitScript(setup);
      await page.goto(BASE); await page.waitForTimeout(1800);
      return { ctx, page, toast: await page.locator('.w-toast', { hasText: 'new look' }).count() };
    };
    const brandNew = await notice(null);
    assert.equal(brandNew.toast, 0, 'a brand-new visitor sees no notice');
    assert.equal(await brandNew.page.evaluate(() => localStorage.getItem('ct.lookNotice')), '1', 'and never will (it is marked as seen)');
    await brandNew.page.evaluate(() => localStorage.setItem('ct.name', '"Later"')); await brandNew.page.reload(); await brandNew.page.waitForTimeout(1800);
    assert.equal(await brandNew.page.locator('.w-toast', { hasText: 'new look' }).count(), 0, 'even after they have a name and decks');
    await brandNew.ctx.close();
    const chose = await notice(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('ct.name', '"Old"'); localStorage.setItem('ct.betaLook', 'true'); } });
    assert.equal(chose.toast, 0, 'someone who already chose a look is left alone'); await chose.ctx.close();
    const returning = await notice(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('ct.name', '"Old"'); localStorage.setItem('ct.decks.v1', '[]'); } });
    assert.equal(returning.toast, 1, 'a returning player who never chose a look sees the notice once');
    assert.equal(await cls(returning.page), 'look-beta', 'and they have the new look');
    await returning.page.locator('.w-toast', { hasText: 'new look' }).getByRole('button', { name: 'Use Legacy view' }).click();
    assert.doesNotMatch(await cls(returning.page), /look-beta/, 'the notice button switches to the Legacy view');
    assert.equal(await returning.page.evaluate(() => localStorage.getItem('ct.betaLook')), 'false');
    await returning.page.reload(); await returning.page.waitForTimeout(1800);
    assert.equal(await returning.page.locator('.w-toast', { hasText: 'new look' }).count(), 0, 'the notice never comes back');
    await returning.ctx.close();

    // ---- two players in the default look play through ----
    async function player(name) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 860 } });
      const page = await ctx.newPage(); page.setDefaultTimeout(30000);
      page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
      await page.addInitScript(({ deck, name }) => { if (localStorage.getItem('ct.name')) return; localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
        localStorage.setItem('ct.lookNotice', '1'); localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true })); }, { deck: mkDeck(name), name });
      await page.goto(BASE);
      return page;
    }
    const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
    const dad = await player('Dad');
    assert.match(await cls(dad), /look-beta/); await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son');
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    for (const p of [dad, son]) { await p.locator('#openHand [data-a="keep"]').click(); await p.locator('#openHand').waitFor({ state: 'detached' }); }
    await dad.locator('#startPrompt button.start-big').click();
    await dad.locator('.versus-overlay').waitFor(); await dad.keyboard.press('Space');
    for (const p of [dad, son]) await p.waitForFunction(() => !document.querySelector('.first-roll-overlay'), null, { timeout: 40000 });
    const first = await dad.evaluate(() => CT.S.table.active), mine = await dad.evaluate(() => CT.S.pid);
    const actor = first === mine ? dad : son, other = actor === dad ? son : dad;
    await actor.evaluate(() => { const land = CT.S.me.zones.hand.find(c => /Land/.test(CT.S.me.defs[c.id].type)); CT.doMove(land.iid, 'battlefield'); });
    await actor.waitForFunction(() => CT.S.me.zones.battlefield.length === 1);
    await actor.locator('#topbar [data-a="pass"]').first().click();
    await other.waitForFunction(() => CT.S.table.active === CT.S.pid);

    // ---- Legacy view in the middle of the game, and back ----
    await actor.locator('#topbar [data-a="menu"]').click(); await actor.getByText('Display & layout').first().hover(); await actor.getByText('Preferences…').first().click();
    await actor.locator('#ctPrefLegacy').check({ force: true }); await actor.keyboard.press('Escape');
    assert.doesNotMatch(await cls(actor), /look-beta/, 'switching to the Legacy view mid-game changes the look at once');
    assert.equal(await actor.evaluate(() => CT.S.me.zones.battlefield.length), 1, 'nothing on the table is lost');
    assert.equal(await actor.locator('#myBf .card').count() >= 1, true, 'and the card is still drawn');
    assert.equal(await actor.locator('#topbar [data-a="untapall"]').isVisible(), true, 'the original top bar is back');
    await actor.locator('#topbar [data-a="menu"]').click(); await actor.getByText('Display & layout').first().hover(); await actor.getByText('Preferences…').first().click();
    await actor.locator('#ctPrefLegacy').uncheck({ force: true }); await actor.keyboard.press('Escape');
    assert.match(await cls(actor), /look-beta/, 'and back to the new look');
    assert.equal(await actor.locator('#myBf .card').count() >= 1, true);

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS new look is the default: no flash, Legacy view only when saved, one-time notice, two players play through, Legacy view switch mid-game');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
