/* Real-browser check of the Beta start screen hub (one player, no relay). Needs the page on 8107.
 * Normal look: all four sections show, no tab bar. Beta look: a tab bar with Play / Your look / Preferences; Play shows the name, deck and play buttons,
 * Your look shows the card backs and backgrounds; the choice survives a reload; arrow keys move between tabs; Preferences opens the panel;
 * and Practice solo still starts a game from the hub. Checked at desktop and phone width with no horizontal scrolling. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
const deck = { id: 'd1', name: 'Hub deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '',
  cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: 'c' + i, name: 'Island ' + i, type: 'Basic Land — Island', img: null }, qty: 1 })) };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    for (const size of [{ width: 1366, height: 768 }, { width: 390, height: 800 }]) {
      const tag = `${size.width}x${size.height}`;
      const ctx = await browser.newContext({ viewport: size });
      const page = await ctx.newPage();
      page.setDefaultTimeout(20000);
      page.on('pageerror', e => errors.push(`${tag}: ${e.message}`));
      await page.addInitScript(d => { if (!localStorage.getItem('ct.decks.v1')) { localStorage.setItem('ct.decks.v1', JSON.stringify([d])); localStorage.setItem('ct.name', JSON.stringify('Hub tester')); } }, deck);
      const shown = id => page.locator('#' + id).isVisible();
      await page.goto(BASE);

      // Normal look: nothing hidden, no tab bar, the plain Preferences button is there
      for (const id of ['secName', 'secDeck', 'secPlay', 'secLook']) assert.equal(await shown(id), true, `${tag} normal look shows ${id}`);
      assert.equal(await shown('lobNav'), false, tag + ': no tab bar in the normal look');
      assert.equal(await page.locator('#prefsBtn').isVisible(), true);

      // Beta look: tabs
      await page.evaluate(() => CTPrefs.set('beta', true));
      assert.equal(await shown('lobNav'), true, tag + ': tab bar appears with the Beta look');
      assert.equal(await page.locator('#prefsBtn').isVisible(), false, tag + ': the corner button gives way to the tab bar');
      for (const id of ['secName', 'secDeck', 'secPlay']) assert.equal(await shown(id), true, `${tag} Play tab shows ${id}`);
      assert.equal(await shown('secLook'), false, tag + ': Play tab hides Your look');
      assert.equal(await page.locator('[data-hub-tab="play"]').getAttribute('aria-selected'), 'true');

      await page.locator('[data-hub-tab="look"]').click();
      assert.equal(await shown('secLook'), true, tag + ': Your look tab shows the pickers');
      for (const id of ['secName', 'secDeck', 'secPlay']) assert.equal(await shown(id), false, `${tag} Your look tab hides ${id}`);
      assert.ok(await page.locator('#cardBackPicker .appearance-choice').count() >= 12, 'card backs are listed');
      await page.reload();
      assert.equal(await shown('secLook'), true, tag + ': the tab is remembered after a reload');

      // Arrow keys
      await page.locator('[data-hub-tab="look"]').focus();
      await page.keyboard.press('ArrowLeft');
      assert.equal(await shown('secPlay'), true, tag + ': ArrowLeft goes back to Play');
      assert.equal(await page.locator('[data-hub-tab="play"]').getAttribute('aria-selected'), 'true');

      // Nothing sideways on a phone
      const overflow = await page.evaluate(() => { const l = document.getElementById('lobby'); return l.scrollWidth - l.clientWidth; });
      assert.ok(overflow <= 1, `${tag}: start screen does not scroll sideways (${overflow}px)`);

      // Preferences from the tab bar
      await page.locator('.hub-prefs').click();
      await page.locator('.w-prefs-dialog').waitFor();
      await page.keyboard.press('Escape');
      await page.locator('.w-prefs-dialog').waitFor({ state: 'detached' });

      // Practice solo from the hub
      await page.locator('#soloBtn').click();
      await page.locator('[data-a="keep"]').waitFor();
      assert.equal(await shown('game'), true, tag + ': a practice game starts from the hub');
      await ctx.close();
    }
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS Beta start screen hub (tabs, remembered, keyboard, Preferences, solo game; desktop and phone)');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
