/* Real-browser check of remembered auto-actions and "Don't ask again" (two real players and a local relay).
 * Needs the page on 8107 and the relay on 8112.
 *  - The Host window starts with the boxes off; choosing Auto-Draw and Don't ask again is saved and applied in the game.
 *  - Hosting again shows only the opening-hand rules plus a one-line summary; Change… brings the question back with the saved boxes ticked.
 *  - A player who has Don't ask again on joins straight into the game (no setup window) with the remembered choices.
 *  - Preferences shows the same three switches and turning "Don't ask each time" off brings the question back. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '',
  cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name, extra) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name, extra }) => {
      if (localStorage.getItem('ct.name')) return; // keep what the page saved across reloads
      localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
      for (const [k, v] of Object.entries(extra || {})) localStorage.setItem(k, JSON.stringify(v));
    }, { deck: mkDeck(name), name, extra });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  try {
    const dad = await player('Dad');
    await dad.locator('#hostBtn').click();
    const form = dad.locator('.ct-host-opening-form');
    await form.waitFor();
    assert.equal(await form.locator('[name="entry-auto-draw"]').isChecked(), false, 'first time: Auto-Draw starts off');
    assert.equal(await form.locator('[name="entry-auto-untap"]').isChecked(), false);
    await form.locator('[name="entry-auto-draw"]').check();
    await form.locator('[name="entry-skip"]').check();
    await dad.getByRole('button', { name: 'Continue', exact: true }).click();
    await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    assert.deepEqual(await dad.evaluate(() => [CT.S.me.autoDraw, CT.S.me.autoUntap]), [true, false], 'the choice is applied in the game');
    assert.deepEqual(await dad.evaluate(() => JSON.parse(localStorage.getItem('ct.entryAuto'))), { autoDraw: true, autoUntap: false, skip: true }, 'and remembered');
    const room = await dad.evaluate(() => CT.S.room);

    // A second player who already said "Don't ask again" (Auto Untap on) joins straight in
    const son = await player('Son', { 'ct.entryAuto': { autoDraw: false, autoUntap: true, skip: true } });
    await son.locator('#joinIn').fill(room); await son.locator('#joinBtn').click();
    await son.locator('.ct-player-color-option[data-color="red"]').waitFor(); // the color picker is the first thing shown: no setup window
    assert.equal(await son.locator('.ct-host-opening-form').count(), 0, 'joining skipped the setup window');
    await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    assert.deepEqual(await son.evaluate(() => [CT.S.me.autoDraw, CT.S.me.autoUntap]), [false, true], 'joined with the remembered choices');

    // Hosting again: only the opening-hand rules and a summary line; Change… brings the question back
    const again = await player('Mum', { 'ct.entryAuto': { autoDraw: true, autoUntap: false, skip: true } });
    await again.locator('#hostBtn').click();
    const form2 = again.locator('.ct-host-opening-form');
    await form2.waitFor();
    assert.equal(await form2.locator('input[name="host-opening-mode"]').count(), 3, 'the opening-hand rules are still asked');
    assert.equal(await form2.locator('[name="entry-auto-draw"]').count(), 0, 'the auto-action question is not asked');
    assert.match((await form2.locator('[data-entry-auto-summary]').innerText()).replace(/\s+/g, ' '), /Auto-Draw On · Auto Untap All Off/);
    await form2.locator('[data-entry-ask]').click();
    assert.equal(await form2.locator('[name="entry-auto-draw"]').isChecked(), true, 'Change… shows the question with the saved choice ticked');
    await form2.locator('[name="entry-auto-untap"]').check(); // leave "Don't ask again" unticked this time
    await again.getByRole('button', { name: 'Continue', exact: true }).click();
    await pick(again, 'gold');
    await again.waitForFunction(() => CT.S.role === 'host' && CT.S.table && CT.S.table.colors[CT.S.pid]);
    assert.deepEqual(await again.evaluate(() => [CT.S.me.autoDraw, CT.S.me.autoUntap]), [true, true]);
    assert.deepEqual(await again.evaluate(() => JSON.parse(localStorage.getItem('ct.entryAuto'))), { autoDraw: true, autoUntap: true, skip: false }, 'asking is back on');

    // Preferences: the same three switches
    const prefs = await player('Pat', { 'ct.entryAuto': { autoDraw: true, autoUntap: false, skip: true } });
    await prefs.locator('#prefsBtn').click();
    const dialog = prefs.locator('.w-prefs-dialog');
    await dialog.waitFor();
    assert.equal(await dialog.locator('[data-pref-entry="autoDraw"]').isChecked(), true);
    assert.equal(await dialog.locator('[data-pref-entry="skip"]').isChecked(), true);
    await dialog.locator('[data-pref-entry="skip"]').uncheck({ force: true });
    await dialog.locator('[data-pref-entry="autoUntap"]').check({ force: true });
    await prefs.keyboard.press('Escape');
    await prefs.locator('#joinIn').fill(room); await prefs.locator('#joinBtn').click();
    const form3 = prefs.locator('.ct-host-opening-form');
    await form3.waitFor(); // the question is asked again, with both boxes as set in Preferences
    assert.equal(await form3.locator('[name="entry-auto-draw"]').isChecked(), true);
    assert.equal(await form3.locator('[name="entry-auto-untap"]').isChecked(), true);

    // Backup accepts the setting and refuses a bad one
    const backup = await prefs.evaluate(() => {
      const made = CTBackup.create(localStorage);
      let rejected = false;
      try { const bad = JSON.parse(JSON.stringify(made)); bad.preferences['ct.entryAuto'] = { autoDraw: 'yes' }; CTBackup.parse(JSON.stringify(bad)); } catch (_) { rejected = true; }
      return { saved: made.preferences['ct.entryAuto'], rejected };
    });
    assert.deepEqual(backup.saved, { autoDraw: true, autoUntap: true, skip: false });
    assert.equal(backup.rejected, true);

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log("PASS remembered auto-actions and Don't ask again (host, join straight in, Change…, Preferences, backup)");
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
