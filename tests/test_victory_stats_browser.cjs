/* Real-browser check of the victory screen statistics (two real players, new look, local relay on 8112, page on 8107).
 * Dad plays a creature, an artifact, a land and an instant, discards a creature and casts his commander; Son has taken commander damage
 * from Dad. Son then concedes. Both screens must show the winner's commander picture and name, how many turns the game lasted,
 * and for each player the commander damage dealt and the cards played by type. A discard and a card put onto the battlefield from the
 * graveyard must NOT count. Undo takes a play back. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const TYPES = ['Creature — Elf', 'Artifact — Equipment', 'Basic Land — Forest', 'Instant'];
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature — Elf', cmc: 4, ci: [], img: 'https://cards.scryfall.io/art_crop/front/x/cmd.jpg' }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} ${TYPES[i % 4]} ${i}`, type: TYPES[i % 4], cmc: 1, img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    async function player(name) {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const page = await ctx.newPage(); page.setDefaultTimeout(30000);
      page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
      await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
      await page.addInitScript(({ deck, name }) => { if (localStorage.getItem('ct.name')) return; localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
        localStorage.setItem('ct.lookNotice', '1'); localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true })); }, { deck: mkDeck(name), name });
      await page.goto(BASE);
      return page;
    }
    const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
    const dad = await player('Dad');
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son');
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    for (const p of [dad, son]) { await p.locator('#openHand [data-a="keep"]').click(); await p.locator('#openHand').waitFor({ state: 'detached' }); }
    await dad.locator('#startPrompt button.start-big').click();
    await dad.locator('.versus-overlay').waitFor(); await dad.keyboard.press('Space');
    for (const p of [dad, son]) await p.locator('.first-roll-overlay').waitFor({ state: 'detached', timeout: 30000 });
    const dadPid = await dad.evaluate(() => CT.S.pid);

    // Dad's plays. Each card is found by type in his hand, then moved by the game's own move function.
    const play = (type, to) => dad.evaluate(({ type, to }) => { const has = c => new RegExp(type).test(CT.S.me.defs[c.id].type); let c = CT.S.me.zones.hand.find(has); if (!c) { c = CT.S.me.zones.library.find(has); CT.doMove(c.iid, 'hand'); } CT.doMove(c.iid, to); return c.iid; }, { type, to });
    const played = () => dad.evaluate(() => JSON.stringify(CT.S.me.played));
    await play('Creature', 'battlefield'); await play('Artifact', 'battlefield'); await play('Land', 'battlefield'); await play('Instant', 'graveyard');
    let p = JSON.parse(await played());
    assert.deepEqual([p.creature, p.artifact, p.land, p.instant, p.total], [1, 1, 1, 1, 4], 'four plays counted by type');
    const discardedIid = await play('Creature', 'graveyard');
    assert.equal(JSON.parse(await played()).total, 4, 'discarding a creature is not a play');
    await dad.evaluate(iid => CT.doMove(iid, 'battlefield'), discardedIid);
    assert.equal(JSON.parse(await played()).total, 4, 'a card put onto the battlefield from the graveyard is not a play');
    await dad.evaluate(() => { const c = CT.S.me.zones.command[0]; CT.doMove(c.iid, 'battlefield'); });
    p = JSON.parse(await played()); assert.deepEqual([p.creature, p.total], [2, 5], 'casting the commander counts as a creature');
    // Undo takes the last play back
    await dad.keyboard.press('Control+z');
    await dad.waitForFunction(() => CT.S.me.played.total === 4);
    await dad.evaluate(() => { const c = CT.S.me.zones.command[0]; CT.doMove(c.iid, 'battlefield'); });
    await dad.waitForFunction(() => CT.S.me.played.total === 5);
    // The other player sees it (it is part of the public view)
    await son.waitForFunction(pid => (CT.S.players[pid].played || {}).total === 5, dadPid);
    // Son has taken 7 commander damage from Dad's commander
    const cmdIid = await dad.evaluate(() => CT.S.me.cmdrs[0].iid);
    await son.evaluate(({ key }) => CT.act(() => { CT.S.me.cmdDmg[key] = 7; }), { key: dadPid + ':' + cmdIid });
    await dad.waitForFunction(() => Object.values(CT.S.players).some(pl => Object.keys(pl.cmdDmg || {}).length));

    await son.locator('#topbar [data-a="menu"]').click();
    await son.locator('.w-menu-item', { hasText: 'Concede game' }).first().click();
    const box = son.locator('.w-concede-dialog'); await box.waitFor(); await box.locator('[data-concede="yes"]').click();
    for (const pg of [dad, son]) await pg.locator('#victoryOverlay').waitFor();
    for (const [name, pg] of [['Dad', dad], ['Son', son]]) {
      const o = pg.locator('#victoryOverlay');
      assert.equal(await o.locator('.victory-portrait').isVisible(), true, name + ': the winner\'s commander picture is shown');
      assert.match(await o.locator('.victory-commander').innerText(), /Dad Commander/, name + ': the commander is named');
      assert.match(await o.locator('.victory-rounds').innerText(), /The game lasted \d+ turns?/);
      const rows = await o.locator('.victory-row').allInnerTexts();
      assert.equal(rows.length, 2, name + ': a row for each player');
      assert.match(rows[0], /Dad[\s\S]*Commander damage dealt: 7[\s\S]*Cards played: 5 \(.*2 creatures.*1 artifacts.*1 instants.*1 lands/, name + ': winner row first, with damage and plays: ' + rows[0]);
      assert.match(rows[1], /Son[\s\S]*Commander damage dealt: 0[\s\S]*Cards played: none counted/, name + ': ' + rows[1]);
      const fits = await o.locator('.victory-panel').evaluate(el => el.scrollHeight <= el.clientHeight + 1 && el.getBoundingClientRect().bottom <= window.innerHeight + 1);
      assert.equal(fits, true, name + ': the whole panel fits the screen without scrolling');
    }
    if (process.env.CT_SHOTS) await dad.screenshot({ path: process.env.CT_SHOTS + '/victory-stats.png' });
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS victory stats (two real browsers): commander picture and name, turns, commander damage, cards played by type; discards and graveyard returns not counted; undo reverses a play');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
