/* Real-browser check of card statuses and abilities: icons hang beside the card (outside it, top-right), everyone sees
 * them, they follow a tapped card, clear when the card leaves the battlefield (two real players). Needs the page and the relay running first,
 * like the other *_browser tests:
 *   python3 -m http.server 8107 --bind 127.0.0.1                    (from the project folder)
 *   node <a script that starts relay/worker.js with Miniflare on 127.0.0.1:8112>
 * Then run:  NODE_PATH=<folder with playwright> node tests/test_card_marks_browser.cjs
 * Set CT_CHROMIUM if Chromium is not at /usr/bin/chromium. Never touches Cloudflare. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves

const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({
  id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '',
  cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${String(i).padStart(2, '0')}`, type: 'Creature', ci: ['U'], tokens: [] }, qty: 1 }))
});

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];

  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    const frames = [];
    page.on('websocket', ws => ws.on('framereceived', f => frames.push(typeof f.payload === 'string' ? f.payload : '')));
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name }) => {
      localStorage.setItem('ct.decks.v1', JSON.stringify([deck]));
      localStorage.setItem('ct.name', JSON.stringify(name));
    }, { deck: mkDeck(name), name });
    await page.goto(BASE);
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
    return Object.assign(page, { frames, playerName: name });
  }
  const pickColor = async (page, color) => { await page.locator(`.ct-player-color-option[data-color="${color}"]`).click(); };
  async function hostGame(name, color) {
    const page = await player(name);
    await page.locator('#hostBtn').click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await pickColor(page, color);
    await page.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    return page;
  }
  const pidOf = page => page.evaluate(() => CT.S.pid);
  async function joinGame(name, room, color) {
    const page = await player(name);
    await page.locator('#joinIn').fill(room);
    await page.locator('#joinBtn').click();
    await page.getByRole('button', { name: 'Join game', exact: true }).click();
    await pickColor(page, color);
    await page.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    return page;
  }

  try {
    const dad = await hostGame('Dad', 'gold');
    const room = await dad.evaluate(() => CT.S.room);
    const son = await joinGame('Son', room, 'red');
    await dad.waitForFunction(() => CT.S.table.seats.length === 2);
    const dadPid = await pidOf(dad);
    for (const pg of [dad, son]) await pg.locator('button[data-a="keep"]').click().catch(() => {});
    await dad.locator('button[data-a="start"]:not([disabled])').click();
    await son.waitForFunction(() => CT.S.table && CT.S.table.started, null, { timeout: 60000 });
    const card = dad.locator('#myHand .card').first();
    await card.hover(); await dad.keyboard.press('b');
    await dad.waitForFunction(() => CT.S.me.zones.battlefield.length === 1);
    await dad.evaluate(() => { CT.act(() => { CT.S.me.zones.battlefield.forEach(c => { c.st = (c.st || []).filter(x => x !== 'sick'); }); }, { noUndo: true }); });
    await dad.evaluate(() => { CT.S.view = 'side'; CT.render(); });
    const bf = dad.locator('#myBf .card[data-zone="battlefield"]').first();
    const ctxMenu = () => bf.dispatchEvent('contextmenu', { button: 2, clientX: 400, clientY: 300, bubbles: true });

    await ctxMenu();
    await dad.locator('.w-menu-item .w-menu-label', { hasText: /^Statuses & abilities/ }).first().click();
    const dlg = dad.locator('.w-marks-dialog');
    await dlg.waitFor();
    await dlg.locator('label.mark-row', { hasText: 'Flying' }).locator('input').check();
    await dlg.locator('label.mark-row', { hasText: 'Goaded' }).locator('input').check();
    await dlg.locator('.mark-custom-input').fill('Cursed');
    await dlg.locator('.mark-custom-add').click();
    await dad.waitForFunction(() => CT.S.me.zones.battlefield[0].st.length === 3);
    assert.deepEqual(await dad.evaluate(() => CT.S.me.zones.battlefield[0].st), ['goaded', 'flying', 'x:Cursed'], 'known markers first, in list order, then custom');
    await dlg.locator('input[data-mark="flying"]').uncheck();
    await dlg.locator('input[data-mark="flying"]').check();
    await dlg.locator('.mark-custom-input').fill('<b>x</b>'); await dlg.locator('.mark-custom-add').click();
    assert.ok((await dad.evaluate(() => CT.S.me.zones.battlefield[0].st)).includes('x:bx/b'), 'angle brackets are stripped from custom names');
    await dlg.locator('[data-remove-mark="x:bx/b"]').click();
    await dad.keyboard.press('Escape');

    // The icons are drawn beside the card, outside it, starting at its top, for the owner and for the other player.
    const geom = page => page.evaluate(iid => {
      const c = [...document.querySelectorAll('.card[data-zone="battlefield"]')].find(x => x.querySelector('.cstat'));
      if (!c) return null;
      const r = c.getBoundingClientRect(), icons = [...c.querySelectorAll('.cstat .cmark')].map(i => i.getBoundingClientRect());
      const w = c.querySelector('.cwords .cmark'), wr = w && w.getBoundingClientRect();
      return { wordInside: !!wr && wr.left >= r.left - 1 && wr.right <= r.right + 1 && Math.abs((wr.top + wr.bottom) / 2 - (r.top + r.bottom) / 2) < r.height * .2, n: icons.length, outside: icons.every(i => i.left >= r.right - 1 || i.right <= r.left + 1), topAligned: Math.abs(icons[0].top - r.top) < 3, stacked: icons.every((i, k) => k === 0 || i.top > icons[k - 1].top), w: icons[0].width, cardW: r.width };
    });
    for (const pg of [dad, son]) {
      await pg.waitForFunction(() => document.querySelectorAll('.card .cmark').length === 3, null, { timeout: 10000 });
      const g = await geom(pg);
      assert.equal(g.n, 2, 'two icons beside the card'); assert.ok(g.wordInside, 'the word tag sits in the middle of the card'); assert.ok(g.outside, 'icons are outside the card'); assert.ok(g.topAligned, 'icons start at the top of the card'); assert.ok(g.stacked, 'icons stack downwards');
      assert.ok(g.w >= 9, 'icons are big enough to read (' + g.w + 'px)');
    }
    assert.deepEqual(await son.evaluate(p => CT.S.players[p].zones.battlefield[0].st, dadPid), ['goaded', 'flying', 'x:Cursed'], 'the other player received them');
    const names = await son.evaluate(() => [...document.querySelectorAll('.card .cmark')].map(i => i.title));
    assert.equal(names.length, 3);
    assert.ok(names.some(n => /^Goaded — .*attack/.test(n)) && names.some(n => /^Flying — .*flying or reach/.test(n)) && names.some(n => /^Cursed \(/.test(n)), 'hovering shows what each marker means: ' + names.join(' | '));
    // Long word tags (Unblockable, Monstrous) are shown in full inside the card, for both players, not cut off at the sides.
    const setSt = st => dad.evaluate(v => { const f = CT.S.me.zones.battlefield[0]; CT.act(() => { f.st = v; }); }, st);
    await setSt(['unblockable', 'monstrous', 'renowned']);
    for (const pg of [dad, son]) {
      await pg.waitForFunction(() => document.querySelectorAll('.card .cwords .mark-word').length === 3, null, { timeout: 10000 });
      const clip = await pg.evaluate(() => [...document.querySelectorAll('.card .cwords .mark-word')].map(w => { const m = w.closest('.cmark'), c = w.closest('.card'), r = m.getBoundingClientRect(), cr = c.getBoundingClientRect(); return { text: w.textContent, cut: m.scrollWidth > m.clientWidth + 1 || w.scrollWidth > w.clientWidth + 1, inside: r.left >= cr.left - 1 && r.right <= cr.right + 1 }; }));
      assert.ok(clip.every(x => !x.cut && x.inside), 'word tags are whole and inside the card: ' + JSON.stringify(clip));
    }
    await setSt(['goaded', 'flying', 'x:Cursed']);
    for (const pg of [dad, son]) await pg.waitForFunction(() => document.querySelectorAll('.card .cmark').length === 3, null, { timeout: 10000 });
    // Hovering the card shows the big preview with the markers enlarged beside it, entirely off the card image.
    for (const [pg, sel] of [[son, `.opp.tile[data-opp="${dadPid}"] .card[data-zone="battlefield"]`], [dad, '#myBf .card[data-zone="battlefield"]']]) {
      await pg.locator(sel).first().hover();
      await pg.waitForFunction(() => document.querySelectorAll('#pv:not(.hidden) .pv-marks .cmark').length === 3);
      const pvg = await pg.evaluate(() => { const img = document.querySelector('#pv .pv-imgs, #pv .pv-txt').getBoundingClientRect(), m = [...document.querySelectorAll('#pv .pv-marks .cmark')].map(x => x.getBoundingClientRect()), pv = document.querySelector('#pv').getBoundingClientRect();
        return { off: m.every(r => r.left >= img.right - 1 || r.right <= img.left + 1), onScreen: m.every(r => r.right <= innerWidth && r.left >= 0), big: Math.min(...m.map(r => r.height)), pvw: pv.width }; });
      assert.ok(pvg.off, 'every marker beside the preview is off the card image'); assert.ok(pvg.onScreen, 'and on screen'); assert.ok(pvg.big >= 30, 'and enlarged (' + pvg.big + 'px)');
      if (process.env.CT_SHOTS) await pg.screenshot({ path: process.env.CT_SHOTS + '/marks-pv.png' });
    }
    await dad.mouse.move(5, 300);
    await dad.evaluate(() => { const o = document.querySelector('#firstRollOverlay'); if (o) o.remove(); const f = CT.S.me.zones.battlefield[0]; CT.act(() => { f.x = 300; f.y = 150; }); });
    await dad.waitForTimeout(400);
    if (process.env.CT_SHOTS) await dad.screenshot({ path: process.env.CT_SHOTS + '/marks.png' });

    // Six icons fit in one column down the side of the card (like the reference picture); twelve make a second column.
    await dad.evaluate(() => { const f = CT.S.me.zones.battlefield[0]; CT.act(() => { f.st = ['deathtouch', 'first strike', 'flying', 'lifelink', 'reach', 'vigilance']; }); });
    await dad.waitForFunction(() => document.querySelectorAll('#myBf .card .cstat .cmark').length === 6);
    const six = await dad.evaluate(() => { const c = document.querySelector('#myBf .card[data-zone="battlefield"]'), r = c.getBoundingClientRect(), i = [...c.querySelectorAll('.cmark')].map(x => x.getBoundingClientRect()); return { fits: i.every(x => x.bottom <= r.bottom + 1), lefts: new Set(i.map(x => Math.round(x.left))).size }; });
    assert.equal(six.lefts, 1, 'six icons make one column'); assert.ok(six.fits, 'all six fit within the card height');
    if (process.env.CT_SHOTS) await dad.screenshot({ path: process.env.CT_SHOTS + '/marks6.png' });
    await dad.evaluate(() => { const f = CT.S.me.zones.battlefield[0]; CT.act(() => { f.st = ['goaded', 'deathtouch', 'defender', 'double strike', 'first strike', 'flying', 'haste', 'hexproof', 'indestructible', 'lifelink', 'menace', 'reach']; }); });
    await dad.waitForFunction(() => document.querySelectorAll('#myBf .card .cstat .cmark').length === 12);
    if (process.env.CT_SHOTS) await dad.screenshot({ path: process.env.CT_SHOTS + '/marks12.png' });
    await dad.evaluate(() => { const f = CT.S.me.zones.battlefield[0]; CT.act(() => { f.st = ['goaded', 'prepared', 'suspected', 'monstrous', 'renowned', 'exerted', 'saddled', 'unblockable', 'shield', 'x:Cursed']; }); });
    await dad.waitForFunction(() => document.querySelectorAll('#myBf .card .cmark').length === 10);
    if (process.env.CT_SHOTS) await dad.screenshot({ path: process.env.CT_SHOTS + '/marksS.png', clip: { x: 280, y: 120, width: 240, height: 200 } });
    await dad.evaluate(() => { const f = CT.S.me.zones.battlefield[0]; CT.act(() => { f.st = ['goaded', 'flying', 'x:Cursed']; }); });

    // Tapped card: the icons stay readable and next to the card.
    await dad.evaluate(() => { const f = CT.S.me.zones.battlefield[0]; CT.act(() => { f.t = 1; }); });
    await dad.waitForFunction(() => document.querySelector('#myBf .card.tapped .cstat'));
    if (process.env.CT_SHOTS) await dad.screenshot({ path: process.env.CT_SHOTS + '/marks-tapped.png' });

    // The card leaves the battlefield: markers are forgotten.
    await dad.evaluate(() => { const f = CT.S.me.zones.battlefield[0]; CT.act(() => { CT.S.me.zones.graveyard.push(CT.S.me.zones.battlefield.splice(0, 1)[0]); }); });
    await dad.waitForFunction(() => document.querySelectorAll('.card .cmark').length === 0);
    assert.deepEqual(errors, [], 'no page errors in any browser');
    console.log('PASS statuses & abilities (two real browsers): checklist and custom status, icons hang outside the card from its top for both players, bad names cleaned, tapped card, removal');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
