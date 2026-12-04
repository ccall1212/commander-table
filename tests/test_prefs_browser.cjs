/* Real-browser check of the Preferences panel (Legacy view switch, Animations, Full screen).
 * One player, no relay needed. Needs the page on 8107 (python3 -m http.server 8107 from the project folder).
 * Checks, in the lobby and again inside a practice game:
 *  - the panel opens from the lobby button and from the in-game menu
 *  - the new look is the default (class look-beta on <html>); the Legacy view switch turns it off, is remembered after a reload, and turns it on again
 *  - Animations Minimal / Off set their classes, are remembered, and Off removes the confetti and transitions
 *  - an invalid saved value is ignored (falls back to Full)
 *  - the backup file accepts the two new settings and rejects bad values */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', e => errors.push(e.message));
  const classes = () => page.evaluate(() => document.documentElement.className);
  try {
    await page.goto(BASE);
    assert.equal(await classes(), 'look-beta', 'a fresh browser starts with the new look and full animations');
    assert.equal(await page.evaluate(() => localStorage.getItem('ct.betaLook')), null, 'nothing is saved until the player chooses');

    // --- Lobby: open the panel (in the new look the button is in the tab bar) ---
    await page.locator('.hub-prefs').click();
    const dialog = page.locator('.w-prefs-dialog');
    await dialog.waitFor();
    assert.ok(await dialog.getByText('Legacy view').count() > 0 && await dialog.getByText('Beta look').count() === 0, 'panel offers the Legacy view (and no longer calls anything Beta)');
    assert.equal(await dialog.locator('#ctPrefLegacy').isChecked(), false, 'Legacy view is off by default');
    assert.equal(await dialog.locator('input[name="ctAnim"][value="full"]').isChecked(), true, 'Full is selected by default');

    // Legacy view on: the new look goes away at once
    await dialog.locator('#ctPrefLegacy').check({ force: true });
    assert.doesNotMatch(await classes(), /look-beta/, 'the Legacy view removes the new look at once');
    assert.equal(await page.evaluate(() => localStorage.getItem('ct.betaLook')), 'false', 'and the choice is saved');
    assert.equal(await page.locator('#lobNav').isVisible(), false, 'the start screen is the original single page');
    await dialog.locator('#ctPrefLegacy').uncheck({ force: true });
    assert.match(await classes(), /look-beta/, 'turning the Legacy view off brings the new look back');
    await dialog.locator('#ctPrefLegacy').check({ force: true });
    // Animations: Minimal, then Off
    await dialog.locator('input[name="ctAnim"][value="minimal"]').check();
    assert.match(await classes(), /anim-minimal/);
    assert.equal(await page.evaluate(() => CTPrefs.motionReduced()), true, 'Minimal makes moving effects skip');
    await dialog.locator('input[name="ctAnim"][value="off"]').check();
    assert.match(await classes(), /anim-off/);
    assert.doesNotMatch(await classes(), /anim-minimal/, 'only one animation class at a time');
    const stored = await page.evaluate(() => [localStorage.getItem('ct.betaLook'), localStorage.getItem('ct.animations')]);
    assert.deepEqual(stored, ['false', '"off"'], 'choices are saved in this browser');

    // Full screen button exists and says something sensible (headless may or may not allow it)
    const fsText = (await dialog.locator('#ctPrefFs').textContent()).trim();
    assert.ok(/full screen|Not available/i.test(fsText), 'full screen button text: ' + fsText);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached' });

    // --- Reload: remembered ---
    await page.reload();
    const after = await classes();
    assert.doesNotMatch(after, /look-beta/, 'the Legacy view is remembered after a reload (and there is no flash of the new look: the class is simply absent)'); assert.match(after, /anim-off/);

    // Off really removes transitions and confetti
    const probe = await page.evaluate(() => {
      const el = document.createElement('div'); el.className = 'victory-confetti'; document.body.appendChild(el);
      const b = document.querySelector('button'); const tr = getComputedStyle(b).transitionDuration;
      const hidden = getComputedStyle(el).display; el.remove();
      return { tr, hidden };
    });
    assert.equal(probe.hidden, 'none', 'confetti is hidden when animations are Off');
    assert.match(probe.tr, /^0s(, 0s)*$/, 'transitions are removed when animations are Off: ' + probe.tr);

    // The Legacy view is only a look: switch the new look back on from the panel
    await page.locator('#prefsBtn').click(); // in the Legacy view the Preferences button is the one in the corner
    await dialog.waitFor();
    assert.equal(await dialog.locator('#ctPrefLegacy').isChecked(), true, 'panel shows the saved Legacy setting');
    assert.equal(await dialog.locator('input[name="ctAnim"][value="off"]').isChecked(), true, 'panel shows the saved Animations setting');
    await dialog.locator('#ctPrefLegacy').uncheck({ force: true });
    await dialog.locator('input[name="ctAnim"][value="full"]').check();
    assert.equal(await classes(), 'look-beta', 'back to the new look');
    await page.keyboard.press('Escape');

    // --- A bad saved value is ignored ---
    await page.evaluate(() => { localStorage.setItem('ct.animations', '"sideways"'); localStorage.setItem('ct.betaLook', '"yes"'); });
    await page.reload();
    assert.equal(await classes(), 'look-beta', 'bad saved values fall back to the new look and Full animations');

    // --- Inside a practice game: menu entry opens the same panel, with a link to Display settings ---
    await page.evaluate(() => { localStorage.setItem('ct.name', JSON.stringify('Prefs tester')); localStorage.setItem('ct.decks.v1', JSON.stringify([{ id: 'd1', name: 'Test deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '',
      cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: 'c' + i, name: 'Island ' + i, type: 'Basic Land — Island', img: null }, qty: 1 })) }])); });
    await page.reload();
    await page.locator('#soloBtn').click();
    await page.locator('#openHand [data-a="keep"]').waitFor(); // the new look shows the opening hand in its window
    await page.locator('#topbar [data-a="menu"]').click();
    await page.getByText('Display & layout').first().hover();
    await page.getByText('Preferences…').first().click();
    await dialog.waitFor();
    assert.ok(await dialog.getByText('Display settings…').count() > 0, 'in a game the panel links to Display settings');
    await dialog.getByText('Display settings…').click();
    await page.locator('.w-display-dialog').waitFor();

    // --- Backup file accepts the new settings and rejects bad ones ---
    const backup = await page.evaluate(() => {
      const store = new Map([['ct.betaLook', 'false'], ['ct.animations', '"minimal"']]);
      const fake = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) };
      const made = CTBackup.create(fake);
      let rejected = false;
      try { const bad = JSON.parse(JSON.stringify(made)); bad.preferences['ct.animations'] = 'sideways'; CTBackup.parse(JSON.stringify(bad)); } catch (_) { rejected = true; }
      return { prefs: made.preferences, rejected };
    });
    assert.equal(backup.prefs['ct.betaLook'], false); assert.equal(backup.prefs['ct.animations'], 'minimal');
    assert.equal(backup.rejected, true, 'a backup with a bad Animations value is refused');

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS preferences panel (new look by default, Legacy view switch remembered, Animations, in-game entry, backup)');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
