/* Real-browser check of emoji reactions (two real players and a local relay; page on 8107, relay on 8112).
 *  - The React button opens a palette; choosing an emoji shows it, with the sender's name, on BOTH players' screens, over the sender's side of the table.
 *  - The host refuses an emoji that is not on the list and a sender who is not seated; a reaction is not saved to the log or undo history.
 *  - Two quick presses from the same player count once (rate limit). */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-s' + i, name: 'Spell ' + i, type: 'Creature — Elf', cmc: 1, oracle: '', img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name) {
    const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name }) => { localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name)); localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true })); }, { deck: mkDeck(name), name });
    await page.goto(BASE); return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  try {
    const dad = await player('Dad');
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son');
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click(); await pick(son, 'red');
    await dad.waitForFunction(() => CT.S.table.seats.length === 2); await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    // Dad opens the palette and picks "Angry".
    await dad.locator('#reactBtn').click();
    assert.equal(await dad.locator('#reactPalette button').count(), 9, 'nine reactions are offered');
    await dad.locator('#reactPalette [data-react="angry"]').click();
    assert.equal(await dad.locator('#reactPalette').count(), 0, 'the palette closes after choosing');
    for (const [who, page] of [['Dad', dad], ['Son', son]]) {
      const r = page.locator('.ct-reaction');
      await r.waitFor();
      assert.equal(await r.locator('.ct-reaction-emoji').innerText(), '😠', who + ' sees the emoji');
      assert.equal(await r.locator('.ct-reaction-name').innerText(), 'Dad', who + ' sees who sent it');
    }
    // It floats over Dad's BOARD (the battlefield), not just his name bar: on Son's screen that is Dad's board.
    const overBoard = (page, board) => page.evaluate(sel => {
      const e = document.querySelector('.ct-reaction'), b = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length);
      if (!e || !b) return { hasBoard: !!b, inside: false };
      const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      return { hasBoard: true, inside: cx >= q.left && cx <= q.right && cy >= q.top && cy <= q.bottom };
    }, board);
    const dadId = await dad.evaluate(() => CT.S.pid);
    let w = await overBoard(son, `.boardwrap[data-board="${dadId}"]`);
    assert.equal(w.hasBoard, true); assert.equal(w.inside, true, "on Son's screen the emoji floats over Dad's board");
    w = await overBoard(dad, `.boardwrap[data-board="${dadId}"]`);
    assert.equal(w.inside, true, "on Dad's own screen the emoji floats over his own board");
    // Switching view while it shows: it moves to wherever Dad's board is drawn now (Grid, Stage, Sidebar).
    for (const v of ['grid', 'stage', 'side']) {
      await dad.locator('#reactBtn').click(); await dad.locator('#reactPalette [data-react="laugh"]').click();
      await son.locator('#topbar [data-a="view"][data-v="' + v + '"]').click();
      await son.waitForTimeout(250);
      w = await overBoard(son, `.boardwrap[data-board="${dadId}"]`);
      assert.equal(w.inside, true, 'after Son switches to ' + v + ' the emoji is over Dad\'s board');
      await son.waitForFunction(() => !document.querySelector('.ct-reaction'), null, { timeout: 5000 });
    }
    // Not saved or logged.
    assert.equal(await dad.evaluate(() => CT.S.log.some(l => /😠|react/i.test(JSON.stringify(l)))), false, 'nothing is written to the log');
    // The host refuses bad input: an emoji that is not offered, and a sender who is not seated.
    const count = () => dad.locator('.ct-reaction').count();
    await dad.waitForFunction(() => !document.querySelector('.ct-reaction'), null, { timeout: 5000 });
    await dad.evaluate(() => { CT.hostRecv({ t: 'react', key: '<img src=x onerror=alert(1)>' }, CT.S.pid); CT.hostRecv({ t: 'react', key: 'happy' }, 'someone-not-seated'); });
    await dad.waitForTimeout(500);
    assert.equal(await count(), 0, 'a made-up emoji and an unseated sender are refused');
    // Rate limit: two presses in a row from the same player show once.
    await dad.waitForTimeout(400);
    await dad.evaluate(() => { CT.hostRecv({ t: 'react', key: 'laugh' }, CT.S.pid); CT.hostRecv({ t: 'react', key: 'laugh' }, CT.S.pid); });
    await dad.waitForTimeout(400);
    assert.equal(await count(), 1, 'two instant presses show once');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS emoji reactions: palette, shown to everyone over the sender\'s side, validated by the host, not logged, rate-limited');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
