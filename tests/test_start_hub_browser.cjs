/* Real-browser check of the Beta start screen hub (one player, no relay). Needs the page on 8107.
 * Normal look: all four sections show, no tab bar. Beta look: a tab bar with Play / Your look / Preferences; Play shows the deck tiles and the Play panel (with the name box),
 * Your look shows the card backs and backgrounds; the choice survives a reload; arrow keys move between tabs; Preferences opens the panel;
 * and Practice solo still starts a game from the hub. Checked at desktop and phone width with no horizontal scrolling. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
const deck = { id: 'd1', name: 'Hub deck', commanders: [
  { id: 'k1', name: 'Partner One', type: 'Legendary Creature', img: 'https://cards.scryfall.io/normal/front/a/1/a1000000-0000-4000-8000-000000000001.jpg', ci: [] },
  { id: 'k2', name: 'Partner Two', type: 'Legendary Creature', img: 'https://cards.scryfall.io/normal/front/b/2/b2000000-0000-4000-8000-000000000002.jpg', ci: [] }], tokens: [], createdAt: '2026-11-02', source: '',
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
      await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"/>' }));
      await page.addInitScript(d => { if (!localStorage.getItem('ct.decks.v1')) { localStorage.setItem('ct.decks.v1', JSON.stringify([d, { ...d, id: 'd2', name: 'Second deck', commanders: [], createdAt: '2026-11-01' }])); localStorage.setItem('ct.name', JSON.stringify('Hub tester')); } }, deck);
      const shown = id => page.locator('#' + id).isVisible();
      await page.goto(BASE);

      // Normal look: nothing hidden, no tab bar, the plain Preferences button is there
      for (const id of ['secName', 'secDeck', 'secPlay', 'secLook']) assert.equal(await shown(id), true, `${tag} normal look shows ${id}`);
      assert.equal(await shown('lobNav'), false, tag + ': no tab bar in the normal look');
      assert.equal(await page.locator('#prefsBtn').isVisible(), true);
      assert.equal(await page.locator('.deck-row [data-rename]').first().isVisible(), true, tag + ': the normal look has a rename button on each deck too');

      // Beta look: tabs
      await page.evaluate(() => CTPrefs.set('beta', true));
      assert.equal(await shown('lobNav'), true, tag + ': tab bar appears with the Beta look');
      assert.equal(await page.locator('#prefsBtn').isVisible(), false, tag + ': the corner button gives way to the tab bar');
      for (const id of ['secDeck', 'secPlay']) assert.equal(await shown(id), true, `${tag} Play tab shows ${id}`);
      assert.equal(await shown('secLook'), false, tag + ': Play tab hides Your look');
      assert.equal(await page.locator('[data-hub-tab="play"]').getAttribute('aria-selected'), 'true');

      await page.locator('[data-hub-tab="look"]').click();
      assert.equal(await shown('secLook'), true, tag + ': Your look tab shows the pickers');
      for (const id of ['secDeck', 'secPlay']) assert.equal(await shown(id), false, `${tag} Your look tab hides ${id}`);
      assert.ok(await page.locator('#cardBackPicker .appearance-choice').count() >= 12, 'card backs are listed');
      await page.reload();
      assert.equal(await shown('secLook'), true, tag + ': the tab is remembered after a reload');

      // Arrow keys
      await page.locator('[data-hub-tab="look"]').focus();
      await page.keyboard.press('ArrowLeft');
      assert.equal(await shown('secJump'), true);
      await page.keyboard.press('ArrowLeft');
      assert.equal(await shown('secPlay'), true, tag + ': ArrowLeft goes back to Play');
      assert.equal(await page.locator('[data-hub-tab="play"]').getAttribute('aria-selected'), 'true');

      // Name box moves into the Play panel with the Beta look; its value is saved as you type (no blur needed); everything moves back when Beta is off
      assert.equal(await page.evaluate(() => document.getElementById('nameIn').closest('#secPlay') !== null), true, tag + ': the name box is inside the Play panel');
      assert.equal(await shown('secName'), false, tag + ': the separate name panel is gone');
      assert.equal(await page.locator('#secDeck .step').textContent(), '1'); assert.equal(await page.locator('#secPlay .step').textContent(), '2');
      await page.locator('#nameIn').fill('Typed Name');
      assert.equal(await page.evaluate(() => localStorage.getItem('ct.name')), '"Typed Name"', tag + ': the name is saved as it is typed');
      await page.reload();
      assert.equal(await page.locator('#nameIn').inputValue(), 'Typed Name', tag + ': the name is still there after a reload');

      // Deck tiles show the commander artwork (Scryfall's cropped art, built from the saved card picture)
      const tile = await page.evaluate(() => { const t = document.querySelector('.deck-tile'); return t && { art: [...t.querySelectorAll('.dart i')].map(i => i.style.backgroundImage), sel: t.classList.contains('sel') }; });
      assert.ok(tile && tile.art.length === 2 && tile.art.every(a => a.includes('/art_crop/')), tag + ': partner commanders show two cropped artworks: ' + JSON.stringify(tile));
      assert.equal(await page.locator('.deck-tile.sel').count(), 1, tag + ': one deck is marked as the one you will play');
      await page.locator('.deck-tile').nth(1).click();
      assert.equal(await page.evaluate(() => CT.S && document.querySelector('.deck-tile.sel').dataset.deck), await page.evaluate(() => localStorage.getItem('ct.selDeck').replace(/"/g, '')), tag + ': clicking a tile selects that deck');

      // A deck still named after its commanders does not repeat their names under the title; the Play panel shows the deck you will play
      await page.evaluate(() => { const all = JSON.parse(localStorage.getItem('ct.decks.v1')); all[0].name = 'Partner One + Partner Two'; localStorage.setItem('ct.decks.v1', JSON.stringify(all)); localStorage.setItem('ct.selDeck', '"d1"'); });
      await page.reload();
      const first = page.locator('.deck-tile[data-deck="d1"]');
      assert.equal((await first.locator('.dn').textContent()).trim(), 'Partner One + Partner Two');
      assert.equal((await first.locator('.dct').textContent()).trim(), '42 cards', tag + ': the commander names are not shown a second time');
      assert.equal(await first.locator('.ci-gem').count(), 1, tag + ': a colorless commander pair shows one gray gem');
      assert.equal((await page.locator('#hubDeckBanner b').textContent()).trim(), 'Partner One + Partner Two', tag + ': the Play panel names the deck you will play');

      // Rename from the tile: the new name is saved and now the commanders are listed under it
      await first.hover();
      await first.locator('[data-rename]').click({ force: true });
      const box = page.locator('.w-dialog input').last();
      await box.fill('  My   Partner Pile  ');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => { const t = document.querySelector('.deck-tile[data-deck="d1"] .dn'); return t && t.textContent.trim() === 'My Partner Pile'; });
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('ct.decks.v1')).find(d => d.id === 'd1').name), 'My Partner Pile', tag + ': the new deck name is saved');
      assert.equal((await first.locator('.dct').textContent()).trim(), 'Partner One + Partner Two · 42 cards', tag + ': a renamed deck lists its commanders under the name');
      assert.equal((await page.locator('#hubDeckBanner b').textContent()).trim(), 'My Partner Pile');

      // Pre-con gallery: every deck as a picture tile grouped by set, searchable; the plain dropdown is only for the normal look
      assert.equal(await page.locator('#readyDeckSelect').isVisible(), false, tag + ': the dropdown gives way to the gallery button');
      await page.locator('#readyBrowse').click();
      const gallery = page.locator('.w-precon-dialog');
      await gallery.waitFor();
      const total = await page.evaluate(() => CTPrecons.length);
      assert.equal(await gallery.locator('.precon-tile').count(), total, tag + ': one tile per pre-con deck');
      assert.ok(await gallery.locator('.precon-tile img[loading="lazy"][src*="/art_crop/front/"]').count() >= total, tag + ': tiles use lazily loaded commander artwork');
      if (size.width > 800) { // pointing at a deck shows its commander card full size (a mouse is needed, so desktop only)
        await gallery.locator('.precon-tile').first().hover();
        await page.locator('#pv:not(.hidden) img[src*="/normal/front/"]').waitFor();
        const pv = await page.locator('#pv').boundingBox();
        assert.ok(pv.width > 200 && pv.x >= 0 && pv.y >= 0 && pv.x + pv.width <= size.width + 1, tag + ': the commander card preview is on screen: ' + JSON.stringify(pv));
        await page.mouse.move(5, 5);
        await page.locator('#pv.hidden').waitFor({ state: 'attached' });
      }
      await gallery.locator('#preconFind').fill('final fantasy');
      assert.equal(await gallery.locator('.precon-tile:not(.hidden)').count(), 4, tag + ': searching a set name narrows the list');
      assert.equal(await gallery.locator('.precon-group:not(.hidden)').count(), 1);
      await gallery.locator('#preconFind').fill('zzzz no such deck');
      assert.equal(await gallery.locator('.precon-none').isVisible(), true, tag + ': an empty search says so');
      await page.keyboard.press('Escape');
      await gallery.waitFor({ state: 'detached' });

      if (size.width > 800) { // the same for your own deck tiles
        await page.locator('.deck-tile[data-deck="d1"]').hover({ position: { x: 30, y: 100 } });
        assert.equal(await page.locator('#pv:not(.hidden) img').count(), 2, tag + ': a two-commander deck shows both commander cards');
        await page.mouse.move(5, 5);
      }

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
      await page.locator('#openHand [data-a="keep"]').waitFor(); // with the Beta look the opening hand is shown in its window
      assert.equal(await shown('game'), true, tag + ': a practice game starts from the hub');
      await ctx.close();
    }
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS Beta start screen hub (tabs, remembered, keyboard, Preferences, solo game; desktop and phone)');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
