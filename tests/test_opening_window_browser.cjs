/* Real-browser check of the Beta opening-hand window and versus intro (two real players and a local relay).
 * Needs the page on 8107 and the relay on 8112. Dad uses the Beta look; Son uses the normal look.
 *  - Dad sees the opening-hand window (7 large cards) instead of the small bar; Son sees only the small bar as before.
 *  - Hand check is always shown (facts and an opinion); the reminders panel stays away while the window is open.
 *  - Dragging a card to the far right moves it to the end of the hand (the real hand order changes).
 *  - Look at the table puts the window away (small bar with "Open hand window"); it can be reopened.
 *  - Mulligan deals a new hand in the window; Keep closes it.
 *  - On Start, Dad sees the versus intro with both players, a key press skips to the roll and does not pass the turn;
 *    Son (normal look) goes straight to the roll. With Animations Off the intro is not used. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: i % 2 ? { id: who + '-l' + i, name: 'Forest ' + i, type: 'Basic Land — Forest', cmc: 0, img: null }
    : { id: who + '-s' + i, name: 'Spell ' + i, type: 'Creature — Elf', cmc: 1 + (i % 6), oracle: '', img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name, beta) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name, beta }) => {
      localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
      localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true }));
      if (beta) localStorage.setItem('ct.betaLook', 'true');
    }, { deck: mkDeck(name), name, beta });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  const handIds = p => p.evaluate(() => CT.S.me.zones.hand.map(c => c.iid));
  try {
    const dad = await player('Dad', true);
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    // Mark Dad's first card before anyone else arrives: the same card elements must still be there after Son joins (the hand is not dealt in again)
    await dad.locator('#openHand .oh-card').first().waitFor();
    await dad.evaluate(() => { document.querySelectorAll('#openHand .oh-card').forEach(c => { c.dataset.mark = 'same'; }); });
    const son = await player('Son', false);
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    await dad.waitForFunction(() => CT.S.table.seats.length === 2);

    // The window (Beta) and the small bar (normal look)
    const win = dad.locator('#openHand');
    await win.waitFor();
    assert.equal(await win.locator('.oh-card').count(), 7, 'seven large cards');
    assert.equal(await dad.locator('#mullBar').isVisible(), false, 'the small bar is hidden while the window is open');
    assert.equal(await son.locator('#openHand').count(), 0, 'the normal look has no window');
    assert.equal(await son.locator('#mullBar').isVisible(), true, 'the normal look keeps the small bar');
    await dad.waitForFunction(() => /of 2 players ready/.test(((document.querySelector('#openHand .oh-roster')) || {}).textContent || ''));
    assert.equal(await dad.locator('#openHand .oh-card[data-mark="same"]').count(), 7, 'another player joining does not redraw or re-deal my hand; only the players-ready line changes');
    await dad.waitForFunction(() => /1 of 2|0 of 2/.test(((document.querySelector('#openHand .oh-roster')) || {}).textContent || ''));

    // Hand check: always shown, facts + opinion; no switch to hide it
    assert.equal(await win.locator('[data-a="ohcheck"]').count(), 0, 'no button to hide the hand check');
    await win.locator('.oh-check-text').waitFor();
    const lands = await dad.evaluate(() => CT.S.me.zones.hand.filter(c => /Land/.test(CT.S.me.defs[c.id].type)).length);
    const hint = (await win.locator('.oh-check-text').innerText()).replace(/\s+/g, ' ');
    assert.match(hint, new RegExp(`\\b${lands} lands?\\b`), 'the hint counts the lands in the hand: ' + hint);
    assert.match(hint, /A hint only/);
    // The trigger reminders panel is not drawn on top of the opening-hand window
    assert.equal(await dad.locator('#remPanel').isVisible(), false, 'no reminders panel over the opening hand');
    assert.equal(await dad.locator('#remTab').isVisible(), false, 'no reminders tab over the opening hand');
    const verdicts = await dad.evaluate(() => {
      const defs = { l: { type: 'Basic Land — Forest', cmc: 0 }, s: { type: 'Creature', cmc: 2 }, b: { type: 'Creature', cmc: 6 }, r: { type: 'Artifact', cmc: 2, oracle: '{T}: Add {C}{C}.' } };
      const hand = ids => ids.split('').map(id => ({ id }));
      return ['lssssss', 'llsrbbb', 'lllssbb', 'llllllb', 'lllbbbb', 'lls'].map(h => CT.handCheck(hand(h), defs)).map(x => x.tone + ': ' + x.verdict);
    });
    assert.match(verdicts[0], /^bad: .*very few lands/); assert.match(verdicts[1], /^warn: Only 2 lands, but cheap plays help/);
    assert.match(verdicts[2], /^ok: Looks healthy/); assert.match(verdicts[3], /^bad: .*almost all lands/);
    assert.match(verdicts[4], /^warn: .*nothing cheap/); assert.match(verdicts[5], /^info: /);

    // Drag the first card to the far right: it becomes the last card of the real hand
    const before = await handIds(dad);
    const first = await win.locator('.oh-card').first().boundingBox(), last = await win.locator('.oh-card').last().boundingBox();
    await dad.mouse.move(first.x + first.width / 2, first.y + first.height / 2);
    await dad.mouse.down();
    await dad.mouse.move(first.x + first.width / 2 + 40, first.y + first.height / 2, { steps: 4 });
    await dad.mouse.move(last.x + last.width + 30, last.y + last.height / 2, { steps: 12 });
    // While it is being dragged the card itself follows the pointer (it must be seen moving, not only land in the new place)
    const mid = await win.locator('.oh-card.dragging').boundingBox();
    assert.ok(mid && mid.x > first.x + 200, `the dragged card is drawn under the pointer while dragging (${Math.round(first.x)} -> ${mid && Math.round(mid.x)})`);
    assert.equal(await win.locator('.oh-card.gap-after, .oh-card.gap-before').count(), 1, 'a gap shows where it will land');
    await dad.mouse.up();
    await dad.waitForFunction(id => CT.S.me.zones.hand[CT.S.me.zones.hand.length - 1].iid === id, before[0]);
    assert.deepEqual(await handIds(dad), [...before.slice(1), before[0]], 'the hand is in the new order');
    await dad.waitForFunction(id => { const c = document.querySelectorAll('#openHand .oh-card'); return c.length === 7 && c[6].dataset.ohIid === id && !c[6].classList.contains('dragging'); }, before[0]);
    assert.deepEqual(await win.locator('.oh-card').evaluateAll(els => els.map(e => e.dataset.ohIid)), [...before.slice(1), before[0]], 'the window shows the new order');
    assert.equal(await dad.locator('#openHand .oh-cards.deal').count(), 0, 'moving a card does not replay the deal animation');
    assert.equal(await son.evaluate(() => Object.values(CT.S.players).find(p => p.name === 'Dad').hand), 7, 'the other player still only sees a hand of 7');

    // Look at the table, then reopen
    await win.locator('[data-a="ohmin"]').click();
    await win.waitFor({ state: 'detached' }); // the window is put away
    assert.equal(await dad.locator('#mullBar').isVisible(), true, 'the small bar is back');
    await dad.locator('#mullBar [data-a="ohopen"]').click();
    await win.waitFor();

    // Mulligan deals a new hand in the window; Keep closes it
    await win.locator('[data-a="mull"]').click();
    await dad.waitForFunction(() => CT.S.me.mull === 1);
    await dad.locator('#openHand .oh-cards.deal').waitFor(); // a mulligan is a new hand, so it is dealt in
    await dad.waitForFunction(() => /Mulligan \(1\/7\)/.test(document.querySelector('#openHand [data-a="mull"]').textContent));
    assert.equal(await win.locator('.oh-card').count(), 7);
    await win.locator('[data-a="keep"]').click();
    await dad.waitForFunction(() => CT.S.me.kept);
    await win.waitFor({ state: 'detached' }); // keeping closes the window
    await son.locator('#mullBar [data-a="keep"]').click();

    // Versus intro on Start (Beta), straight to the roll in the normal look
    assert.equal((await dad.evaluate(() => { CTPrefs.set('animations', 'off'); const off = CT.versusIntroWanted([1, 2]); CTPrefs.set('animations', 'full'); return [off, CT.versusIntroWanted([1, 2]), CT.versusIntroWanted([1])]; })).join(), 'false,true,false', 'no intro with Animations Off or a single player');
    await dad.locator('#startPrompt button.start-big').click();
    const versus = dad.locator('.versus-overlay');
    await versus.waitFor();
    assert.equal(await versus.locator('.versus-tile').count(), 2);
    assert.deepEqual((await versus.locator('.versus-text b').allInnerTexts()).sort(), ['Dad', 'Son']);
    assert.match((await versus.locator('.versus-text small').allInnerTexts()).join('|'), /Dad Commander/, 'each tile names the commander');
    await son.locator('.first-roll-panel').waitFor();
    assert.equal(await son.locator('.versus-overlay').count(), 0, 'the normal look goes straight to the roll');
    await dad.waitForTimeout(3000);
    assert.equal(await versus.count(), 1, 'the intro stays up for more than three seconds when nobody skips it');
    assert.equal(await dad.evaluate(() => typeof CT.playVersusSound + typeof CTPrefs.get().introSound), 'undefinedundefined', 'the versus intro has no sound');
    await dad.keyboard.press('Space'); // skips the intro; must not also pass the turn
    // The portraits slide together into the dice tiles (same screen), and the dice only start rolling once they have arrived
    await dad.locator('.versus-overlay.merging').waitFor();
    assert.equal(await dad.locator('#firstRollOverlay').count(), 1, 'only the roll has the roll id while the portraits are moving');
    assert.equal(await dad.locator('.first-roll-tile.rolling').count(), 0, 'the dice wait for the portraits to arrive');
    if (process.env.CT_SHOTS) { await dad.waitForTimeout(250); await dad.screenshot({ path: process.env.CT_SHOTS + '/merge-1.png' }); await dad.waitForTimeout(250); await dad.screenshot({ path: process.env.CT_SHOTS + '/merge-2.png' }); await dad.waitForTimeout(200); } else await dad.waitForTimeout(700);
    const moved = await dad.evaluate(() => { const v = [...document.querySelectorAll('.versus-overlay .versus-tile')].map(t => t.getBoundingClientRect()), r = [...document.querySelectorAll('.first-roll-tile')].map(t => t.getBoundingClientRect()); return { v, r }; });
    const near = (x, y, tol) => Math.abs(x - y) <= tol;
    assert.ok(moved.v.every((v, i) => near(v.left + v.width / 2, moved.r[i].left + moved.r[i].width / 2, 40) && near(v.width, moved.r[i].width, 40)), 'each portrait has almost reached its dice tile: ' + JSON.stringify(moved));
    await dad.locator('.versus-overlay').waitFor({ state: 'detached', timeout: 5000 });
    await dad.locator('.first-roll-tile.rolling, .first-roll-tile.revealed').first().waitFor();
    assert.equal(await dad.locator('.first-roll-panel').count(), 1, 'one roll panel after the move');
    await dad.waitForTimeout(600);
    assert.equal(await dad.evaluate(() => CT.S.table.turnSeq), 1, 'skipping with Space did not pass the turn');

    // The Beta roll: dice land one after another, then the winner is named in the title; the normal look keeps the old roll
    assert.equal(await dad.locator('.first-roll-overlay.roll-beta .first-roll-facets').count(), 2, 'twenty-sided dice for both players');
    assert.equal(await son.locator('.roll-beta').count(), 0);
    await dad.waitForFunction(() => document.querySelector('.first-roll-overlay.decided .first-roll-tile.winner'));
    const goesFirst = await dad.evaluate(() => CT.S.players[CT.S.table.order[0]].name);
    assert.equal((await dad.locator('.first-roll-title').innerText()).trim(), `${goesFirst} goes first!`);
    assert.equal(await dad.locator('.first-roll-tile.winner .first-roll-name').innerText(), goesFirst, 'the highlighted die belongs to the player who goes first');
    await dad.locator('.first-roll-overlay').waitFor({ state: 'detached', timeout: 15000 });

    // Notices: at the top of the screen (never on the hand), and closable
    await dad.evaluate(() => UI.toast('A long notice about a land that may enter tapped unless you reveal a card.', { ms: 0 }));
    const note = dad.locator('.w-toast').last();
    const nb = await note.boundingBox(), hb = await dad.locator('#myRow').boundingBox();
    assert.ok(nb.y + nb.height < hb.y, `the notice is above the hand and piles (${Math.round(nb.y + nb.height)} < ${Math.round(hb.y)})`);
    assert.ok(nb.y < 140, 'the notice sits just under the top bar');
    await note.locator('.w-toast-x').click();
    await note.waitFor({ state: 'detached' });

    // In-game Beta look: a calmer top bar. Nothing is removed from the game: the same buttons work, as icons; the Auto switches are in the menu.
    assert.equal(await dad.locator('#topbar .turn-actions .tgl').first().isVisible(), false, 'Beta: the Auto switches are not in the top bar');
    // On a screen up to 1550px wide (this test uses 1366) the compact top bar moves the Auto switches into the menu in both looks, so the bar never overflows.
    assert.equal(await son.locator('#topbar .turn-actions .tgl').first().isVisible(), false, 'normal look: on a compact screen the Auto switches move into the menu');
    const pill = await dad.locator('#netPill').boundingBox();
    assert.ok(pill.width <= 12 && pill.height <= 12, 'Beta: "Connected" is a small dot');
    for (const sel of ['#sideBtn', '#chatBtn', '#topbar [data-a="dice"]', '#topbar [data-a="undo"]']) {
      const b = await dad.locator(sel).boundingBox();
      assert.ok(b.width >= 30 && b.width <= 40 && b.height >= 28, `Beta: ${sel} is an icon button (${Math.round(b.width)}x${Math.round(b.height)})`);
      assert.ok(await dad.locator(sel).getAttribute('title'), `${sel} keeps its tooltip`);
      assert.match(await dad.locator(sel).evaluate(e => getComputedStyle(e).backgroundImage), /^url\(/, `${sel} shows its icon`);
    }
    await dad.locator('#sideBtn').click();
    await dad.waitForFunction(() => document.body.classList.contains('side-open'));
    await dad.locator('#sideBtn').click();
    await dad.locator('#topbar [data-a="menu"]').click();
    await dad.getByText('On my turn').first().hover();
    await dad.getByText('Auto-draw on my turn').first().click();
    await dad.waitForFunction(() => CT.S.me.autoDraw === true); // the switch that left the top bar still works from the menu
    assert.equal(await dad.locator('#topbar [data-a="pass"]').isVisible(), true);
    assert.equal(await dad.locator('#topbar [data-a="untapall"]').isVisible(), true);

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS Beta opening-hand window (cards, Hand check, drag to reorder, put away / reopen, mulligan, keep) and versus intro (shown, skippable, not in the normal look)');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
