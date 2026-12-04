/* Real-browser check of collapsing defeated players (three real players and a local relay).
 * Needs the page on 8107 and the relay on 8112. Dad (host), Mum and Son play; Son concedes.
 *  - Before anyone is out there are no ☠ chips and both opponents have a tile.
 *  - After Son concedes, Dad and Mum each see one opponent tile (the other player, now bigger) and a ☠ chip for Son in the top bar.
 *  - Clicking the chip shows Son's board large; clicking it again goes back and Son's tile is put away again.
 *  - Preferences → Hide defeated players off: Son's tile is back (grayed out, as before) and the chip is gone; on again: collapsed.
 *  - "Restore to game" brings Son back as a normal tile for everyone.
 *  - Checked in Sidebar, Grid and Stage. The backup accepts the setting. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, ci: [], img: null }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: i % 2 ? 'Basic Land — Forest' : 'Creature — Elf', cmc: i % 2 ? 0 : 2, img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 860 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name }) => {
      if (localStorage.getItem('ct.name')) return;
      localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
      localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true }));
    }, { deck: mkDeck(name), name });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  const tiles = p => p.locator('#opps .opp.tile:not(.youtile):not(.mytile)');
  const tileNames = p => tiles(p).locator('.ohead .pname').allInnerTexts().then(a => a.map(x => x.trim()).sort());
  const view = async (p, v) => { await p.locator(`#topbar [data-a="view"][data-v="${v}"]`).click(); await p.waitForTimeout(400); };
  try {
    const dad = await player('Dad');
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const room = await dad.evaluate(() => CT.S.room);
    const mum = await player('Mum'), son = await player('Son');
    for (const [p, c] of [[mum, 'green'], [son, 'red']]) {
      await p.locator('#joinIn').fill(room); await p.locator('#joinBtn').click(); await pick(p, c);
      await p.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    }
    for (const p of [dad, mum, son]) await p.locator('#mullBar [data-a="keep"]').click();
    await dad.locator('#startPrompt button.start-big').click();
    for (const p of [dad, mum, son]) { await p.waitForFunction(() => CT.S.table.started); await p.locator('.first-roll-overlay').waitFor({ state: 'detached', timeout: 20000 }); }

    assert.deepEqual(await tileNames(dad), ['Mum', 'Son'], 'before anyone is out: both opponents have a tile');
    assert.equal(await dad.locator('.outchip').count(), 0, 'and there are no ☠ chips');
    const before = await tiles(dad).first().boundingBox();

    // Son concedes
    await son.locator('#topbar [data-a="menu"]').click();
    await son.locator('.w-menu-item', { hasText: 'Concede game' }).first().click();
    await son.locator('.w-concede-dialog [data-concede="yes"]').click();
    for (const p of [dad, mum]) await p.waitForFunction(() => Object.keys(CT.S.table.out || {}).length === 1);

    for (const [p, who, other] of [[dad, 'Dad', 'Mum'], [mum, 'Mum', 'Dad']]) {
      for (const v of ['side', 'grid', 'stage']) {
        await view(p, v);
        await p.locator('.outchip').waitFor();
        assert.deepEqual(await tileNames(p), [other], `${who} ${v}: only the player still in the game has a tile`);
        assert.equal((await p.locator('.outchip .pname').innerText()).trim(), 'Son', `${who} ${v}: Son is a ☠ chip in the top bar`);
      }
      await view(p, 'side');
    }
    const after = await tiles(dad).first().boundingBox();
    assert.ok(after.height > before.height * 1.5, `the remaining opponent's tile is much taller (${Math.round(before.height)} -> ${Math.round(after.height)})`);

    // Peek at the defeated player's board and come back
    await dad.locator('.outchip').click();
    await dad.waitForFunction(() => document.querySelector('#table').classList.contains('has-focus'));
    assert.equal(await dad.locator('#opps .opp.focus .pname').first().innerText().then(t => t.trim()), 'Son', 'clicking the chip shows that player\'s board large');
    await dad.locator('.outchip').click();
    await dad.waitForFunction(() => !document.querySelector('#table').classList.contains('has-focus'));
    assert.deepEqual(await tileNames(dad), ['Mum'], 'and their tile is put away again afterwards');

    // The Preferences switch
    await dad.locator('#topbar [data-a="menu"]').click();
    await dad.getByText('Display & layout').first().hover();
    await dad.getByText('Preferences…').first().click();
    await dad.locator('#ctPrefHideOut').uncheck({ force: true });
    await dad.keyboard.press('Escape');
    await dad.waitForFunction(() => document.querySelectorAll('#opps .opp.tile:not(.youtile):not(.mytile)').length === 2);
    assert.equal(await dad.locator('.outchip').count(), 0, 'switch off: the defeated player keeps a (grayed out) tile and there is no chip');
    assert.equal(await dad.locator('#opps .opp.out').count(), 1);
    assert.deepEqual(await dad.evaluate(() => [localStorage.getItem('ct.hideOut'), CTBackup.create(localStorage).preferences['ct.hideOut']]), ['false', false], 'the choice is saved and included in the backup');
    await dad.evaluate(() => CTPrefs.set('hideOut', true));
    await dad.locator('.outchip').waitFor();

    // Restore to game: a normal tile again for everyone
    await dad.locator('.outchip .pname').click({ button: 'right' });
    await dad.locator('.w-menu-item', { hasText: 'Restore to game' }).click();
    for (const p of [dad, mum]) {
      await p.waitForFunction(() => !Object.keys(CT.S.table.out || {}).length);
      await p.locator('.outchip').waitFor({ state: 'detached' });
    }
    assert.deepEqual(await tileNames(dad), ['Mum', 'Son']);

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS defeated players collapse (three real browsers): tile put away and ☠ chip in Sidebar, Grid and Stage, bigger remaining tile, peek and return, Preferences switch, Restore to game');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
