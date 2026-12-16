/* Real-browser check of the Stage view (the third layout) and the Beta commander portraits (two real players and a local relay).
 * Needs the page on 8107 and the relay on 8112. Dad uses the Beta look, Son the normal look; both try the Stage view.
 *  - The layout switch has three buttons; choosing Stage puts the opponent in a row above my board, keeps the log open in a
 *    column on the right, and puts my Library / Graveyard / Exile / Command piles in a row under the log. Nothing overlaps.
 *  - A card dragged from the hand onto the docked Graveyard pile goes to the graveyard (the piles are the same elements).
 *  - Clicking the opponent's tile shows their board big and a YOU tile to come back.
 *  - Sidebar and Grid still work afterwards, the choice is remembered, and the backup accepts it.
 *  - Beta look: a commander portrait beside each name; the normal look has none. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, ci: [], img: `https://cards.scryfall.io/normal/front/a/b/${who.toLowerCase()}0000-0000-4000-8000-000000000001.jpg` }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: i % 2 ? 'Basic Land — Forest' : 'Creature — Elf', cmc: i % 2 ? 0 : 2, img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name, beta) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 860 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"/>' }));
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name, beta }) => {
      localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
      localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true }));
      if (beta) { localStorage.setItem('ct.betaLook', 'true'); localStorage.setItem('ct.animations', '"off"'); }
    }, { deck: mkDeck(name), name, beta });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  const box = async (p, sel) => { await p.locator(sel).first().waitFor(); return p.locator(sel).first().boundingBox(); };
  try {
    const dad = await player('Dad', true);
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son', false);
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    await dad.locator('#openHand [data-a="keep"]').click();
    await son.locator('#mullBar [data-a="keep"]').click();
    await dad.locator('#startPrompt button.start-big').click();
    for (const p of [dad, son]) { await p.waitForFunction(() => CT.S.table.started); await p.locator('.first-roll-overlay').waitFor({ state: 'detached', timeout: 20000 }); }

    for (const [p, who] of [[dad, 'Beta'], [son, 'normal look']]) {
      assert.equal(await p.locator('#topbar .viewsw [data-a="view"]').count(), 3, who + ': three layouts to choose from');
      for (const view of ['side', 'grid', 'stage']) {
        await p.locator('#topbar [data-a="view"][data-v="' + view + '"]').click();
        const hand = p.locator('#myHand .card:visible,.thand.mine .card:visible');
        const fold = p.locator('.ct-hand-fold:visible').first();
        await hand.first().waitFor();
        await p.waitForTimeout(600); // let the new layout settle before measuring where the cards sit
        const count = await hand.count();
        const before = await hand.first().boundingBox();
        await fold.click();
        // A folded hand slides DOWN (it is not removed): the first card ends up clearly lower than it was.
        await p.waitForFunction(y => { const c = document.querySelector('#myHand .card, .thand.mine .card'); return c && c.getBoundingClientRect().y > y + 25; }, before.y);
        assert.equal(await hand.count(), count, who + ' keeps every card in the hand while it is folded in ' + view);
        await fold.click();
        await p.waitForFunction(y => { const c = document.querySelector('#myHand .card, .thand.mine .card'); return c && Math.abs(c.getBoundingClientRect().y - y) < 12; }, before.y);
        assert.equal(await hand.count(), count, who + ' restores the hand in ' + view);
      }
      await p.waitForFunction(() => document.body.classList.contains('view-stage') && document.querySelector('#table').classList.contains('view-side'));
      await p.waitForTimeout(500);
      const opp = await box(p, '#opps .opp:not(.youtile)'), mine = await box(p, '#mine'), log = await box(p, '#side'), piles = await box(p, '#myZones');
      assert.ok(opp.y + opp.height <= mine.y + 2, `${who}: the opponent sits above my board`);
      assert.ok(mine.height > opp.height * 1.6, `${who}: my board gets most of the height (${Math.round(mine.height)} vs ${Math.round(opp.height)})`);
      assert.equal(await p.locator('#side').isVisible(), true, who + ': the log is open without pressing anything');
      assert.ok(log.x >= mine.x + mine.width - 2 && Math.abs(log.x + log.width - 1440) <= 1, `${who}: the log is a column on the right, beside my board`);
      assert.ok(piles.y >= log.y + log.height - 2 && piles.x >= log.x - 1, `${who}: my piles are under the log`);
      assert.ok(Math.abs(piles.y + piles.height - 860) <= 1, who + ': the piles reach the bottom of the screen');
      // Dragging the edge of the log column makes it narrower, and the opponents' row gets wider by the same amount.
      const handle = await box(p, '#stageResize'), boardBefore = await box(p, '#mine');
      await p.mouse.move(handle.x + handle.width / 2, handle.y + 200); await p.mouse.down(); await p.mouse.move(handle.x + handle.width / 2 + 110, handle.y + 200, { steps: 6 }); await p.mouse.up();
      const logNarrow = await box(p, '#side'), boardAfter = await box(p, '#mine');
      assert.ok(logNarrow.width < log.width - 80, `${who}: dragging the handle makes the log narrower (${Math.round(log.width)} to ${Math.round(logNarrow.width)})`);
      assert.ok(boardAfter.width > boardBefore.width + 80, `${who}: the boards get wider when the log is narrower`);
      await p.locator('#stageResize').dblclick();
      assert.ok(Math.abs((await box(p, '#side')).width - log.width) <= 2, `${who}: double-clicking the handle puts the log back`);
      for (const k of ['library', 'graveyard', 'exile']) {
        const z = await box(p, `#myZones [data-pile="${k}"]`);
        assert.ok(z.x >= piles.x - 1 && z.x + z.width <= piles.x + piles.width + 1, `${who}: the ${k} pile fits inside the column`);
      }
      const cmd = await box(p, '#myZones .cmdbox'), exile = await box(p, '#myZones [data-pile="exile"]');
      assert.ok(cmd.x > exile.x && cmd.x + cmd.width <= 1441, who + ': the Command zone is the last pile on the right');
      assert.equal(await p.locator('#sideBtn').isVisible(), false, who + ': no Log button needed in this view');
      assert.equal(await p.evaluate(() => localStorage.getItem('ct.view')), '"stage"', who + ': the choice is remembered');

      // The opponent's hand count and piles are in their name bar, and their tile is all battlefield (no strip under it)
      const head = p.locator('#opps .opp.tile:not(.youtile) .ohead');
      const labels = await head.locator('.hzones .oz').evaluateAll(els => els.map(e => e.getAttribute('aria-label')));
      assert.match(labels.join(' | '), /^Hand \d+ \| Library \d+ \| Graveyard \d+ \| Exile 0 \| Command zone$/, who + ': hand, Library, Graveyard, Exile and Command in the name bar: ' + labels.join(' | '));
      assert.equal(await head.locator('.hzones .zic').evaluateAll(els => els.every(e => /^url\(/.test(getComputedStyle(e).backgroundImage))), true, who + ': each number has its small picture');
      const bar = await head.boundingBox();
      assert.ok(bar.height <= 76, `${who}: the opponent's name bar is two tidy rows (${Math.round(bar.height)}px tall)`);
      // My own name and life are out of the battlefield: in the right-hand column between the log and the piles
      const me = await box(p, '#myBar');
      assert.ok(me.x >= log.x - 1 && me.y >= log.y + log.height - 2 && me.y + me.height <= piles.y + 2, `${who}: my name and life sit between the log and my piles`);
      assert.ok(me.x >= mine.x + mine.width - 2, who + ': nothing of my name bar covers my battlefield');
      assert.equal(await p.locator('#opps .opp.tile:not(.youtile) .tstrip').isVisible(), false, who + ': no hand / pile strip under the opponent\'s board');
      assert.equal(await head.locator('.hzones .ocmd .card').count(), 1, who + ': their commander is shown in the bar');
      await head.locator('.hzones [data-pile="graveyard"]').click();
      await p.locator('.w-dialog').waitFor(); // clicking the Graveyard chip opens that graveyard
      await p.keyboard.press('Escape');
      await p.locator('.w-dialog').waitFor({ state: 'detached' });
      assert.equal(await p.evaluate(() => CT.S.focus), null, who + ': clicking a pile chip does not switch to that player\'s board');

      // A revealed Library top card shows as a small card in the bar; hidden again when it is no longer revealed
      const other = p === dad ? son : dad;
      assert.equal(await head.locator('[data-pile="library"] .ztop').count(), 0, who + ': no card shown while the opponent\'s Library top is hidden');
      await other.evaluate(() => CT.act(() => { CT.S.me.revealTop = true; }));
      await head.locator('[data-pile="library"] .ztop.revealed').waitFor();
      assert.match(await head.locator('[data-pile="library"]').getAttribute('aria-label'), /top card revealed/);
      const topName = await other.evaluate(() => CT.S.me.defs[CT.S.me.zones.library[0].id].name);
      assert.equal((await head.locator('[data-pile="library"] .ztop .ph').evaluate(e => e.textContent)).trim(), topName, who + ': it is the real top card');
      await other.evaluate(() => CT.act(() => { CT.S.me.revealTop = false; }));
      await head.locator('[data-pile="library"] .ztop').waitFor({ state: 'detached' });

      // A hand that is being shown lights up and opens the shown cards when clicked (like the Graveyard and Exile); otherwise it is not a button
      assert.equal(await head.locator('.ohhand.revealed').count(), 0);
      assert.equal(await head.locator('.ohhand').getAttribute('data-a'), null, who + ': a hidden hand is not clickable');
      await other.evaluate(() => CT.act(() => { CT.S.me.revealHand = true; }));
      await head.locator('.ohhand.revealed').waitFor();
      assert.match(await head.locator('.ohhand').getAttribute('aria-label'), /revealed/);
      assert.equal(await head.locator('.ohhand.revealed').evaluate(e => (e.innerText + getComputedStyle(e.querySelector('.ohn'), '::after').content).replace(/\s+/g, ' ').trim()), `${await other.evaluate(() => CT.S.me.zones.hand.length)}none`, who + ': the chip shows only the count (the gold highlight says it is being shown)');
      const strip = await head.locator('.hzones').boundingBox(), barBox = await head.boundingBox();
      assert.ok(strip.x + strip.width <= barBox.x + barBox.width + 1, who + ': every number still fits inside the bar while a hand is shown');
      const handSize = await other.evaluate(() => CT.S.me.zones.hand.length);
      await head.locator('.ohhand.revealed').click();
      const viewer = p.locator('.w-dialog').last();
      await viewer.waitFor();
      assert.match(await viewer.locator('.w-modal-title').innerText(), /hand \(revealed\)/i);
      await p.waitForFunction(n => document.querySelectorAll('.w-dialog [data-iid]').length === n, handSize); // every card of the revealed hand is in the window
      await p.keyboard.press('Escape');
      await viewer.waitFor({ state: 'detached' });
      assert.equal(await p.evaluate(() => CT.S.focus), null, who + ': opening the hand does not switch boards');
      assert.equal(await p.locator('#opps .opp.tile:not(.youtile) .tstrip').isVisible(), false, who + ': still no strip under their board');
      assert.ok((await head.boundingBox()).height <= 76, who + ': the bar is still two rows while a hand is shown');
      await other.evaluate(() => CT.act(() => { CT.S.me.revealHand = false; }));
      await head.locator('.ohhand.revealed').waitFor({ state: 'detached' });

      // Drag a hand card onto the docked Graveyard pile
      const card = await box(p, '#myHand .card'), gy = await box(p, '#myZones [data-pile="graveyard"]');
      await p.mouse.move(card.x + card.width / 2, card.y + 20);
      await p.mouse.down();
      await p.mouse.move(card.x + card.width / 2 + 30, card.y - 40, { steps: 5 });
      await p.mouse.move(gy.x + gy.width / 2, gy.y + gy.height / 2, { steps: 15 });
      await p.mouse.up();
      await p.waitForFunction(() => CT.S.me.zones.graveyard.length === 1);
      await p.waitForTimeout(400); // the game ignores a click in the quarter second after a drag ends (it belongs to the drag)

      // View the opponent big, then come back with the YOU tile
      assert.equal(await p.locator('#opps .opp.youtile').isVisible(), false);
      await p.locator('#opps .opp:not(.youtile) .obody').click();
      await p.waitForFunction(() => document.querySelector('#table').classList.contains('has-focus'));
      await p.locator('#opps .opp.youtile').waitFor(); await p.locator('#opps .opp.focus').waitFor(); // the page redraws a moment after the click
      const big = await box(p, '#opps .opp.focus'), you = await box(p, '#opps .opp.youtile');
      assert.ok(big.y > you.y + you.height - 2 && big.height > you.height * 1.6, `${who}: the viewed board is big, with a YOU tile above it`);
      await p.locator('#opps .opp.youtile .obody').click();
      await p.waitForFunction(() => !document.querySelector('#table').classList.contains('has-focus'));

      // The other two layouts still work
      await p.locator('#topbar [data-a="view"][data-v="grid"]').click();
      await p.waitForFunction(() => !document.body.classList.contains('view-stage') && document.querySelector('#table').classList.contains('view-grid'));
      assert.equal(await p.locator('#side').isVisible(), false, who + ': the log closes again outside Stage');
      await p.locator('#topbar [data-a="view"][data-v="side"]').click();
      await p.waitForFunction(() => document.querySelector('#table').classList.contains('view-side') && !document.querySelector('#table').classList.contains('view-stage'));
      assert.equal(await p.locator('#opps .opp.tile:not(.youtile) .hzones').count(), 0, who + ': in Sidebar the opponent\'s strip is back under their board');
      assert.equal(await p.locator('#opps .opp.tile:not(.youtile) .tstrip').isVisible(), true);
      const back = await box(p, '#myZones'), mine2 = await box(p, '#mine');
      assert.ok(back.x + back.width <= mine2.x + mine2.width + 2, who + ': in Sidebar the piles are back beside the hand');
    }

    // Commander damage: Beta shows one portrait chip per commander with its amount; the normal look keeps the single highest number
    for (const p of [dad, son]) await p.evaluate(() => CT.act(() => { const pid = Object.keys(CT.S.players).find(x => x !== CT.S.pid); CT.S.me.cmdDmg[pid + ':' + CT.S.players[pid].cmdrs[0].iid] = 7; }));
    await dad.locator('#myBar .cdface').waitFor();
    assert.equal((await dad.locator('#myBar .cdface').innerText()).trim(), '7');
    assert.match(await dad.locator('#myBar .cdface').getAttribute('title'), /7 commander damage from Son Commander \(Son\)/);
    assert.match(await dad.locator('#myBar .cdface i').evaluate(e => e.style.backgroundImage), /art_crop/, 'the chip carries that commander\'s portrait');
    await son.locator('#myBar .cdbadge').waitFor();
    assert.equal(await son.locator('#myBar .cdface').count(), 0);

    // Portraits: Beta only
    assert.ok(await dad.locator('.pface').count() >= 2, 'Beta: a commander portrait beside my name and the opponent\'s');
    assert.match(await dad.locator('#myBar .pface').evaluate(e => e.style.backgroundImage), /art_crop/);
    assert.equal(await son.locator('.pface').count(), 0, 'normal look: no portraits');
    assert.equal(await dad.evaluate(() => CTBackup.parse(JSON.stringify({ ...CTBackup.create(localStorage), preferences: { 'ct.view': 'stage' } })).preferences['ct.view']), 'stage', 'the backup accepts the Stage view');

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS Stage view (opponents on top, log and piles docked on the right, drag onto a docked pile, viewing a player, back to Sidebar / Grid) and Beta commander portraits');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
