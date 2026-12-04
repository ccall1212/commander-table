/* Real-browser check of short connection drops (three real players and a local relay). A socket is closed on purpose, the way a network that cuts a connection for
 * about a second would: (1) a blip under 3 seconds never shows "Reconnecting…" or a banner on the player's own screen, and never greys the player on the others'
 * screens; (2) a drop that lasts longer IS shown, and goes away when the player is back; (3) nothing is lost: an action made during the drop reaches the table
 * (the guest's Pass turn is queued and delivered), a change by someone else shows up for the player once back, and all three screens end up agreeing.
 * Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves

const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name }) => {
      localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
      // keep every WebSocket so the test can cut them, and let the test refuse new ones for a while
      const Real = window.WebSocket; window.__sockets = []; window.__refuse = false;
      window.WebSocket = function (url, protocols) { const ws = window.__refuse ? new Real('ws://127.0.0.1:1/') : new Real(url, protocols); window.__sockets.push(ws); return ws; };
      window.WebSocket.prototype = Real.prototype; ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach((k, i) => { window.WebSocket[k] = i; });
    }, { deck: mkDeck(name), name });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  const cut = page => page.evaluate(() => { const ws = window.__sockets.filter(w => w.readyState === 1); ws.forEach(w => w.close()); return ws.length; });
  // what a player sees right now: the status pill, whether the top banner is showing, and which opponent tiles are greyed
  const look = page => page.evaluate(() => ({ pill: document.querySelector('#netPill').textContent, banner: !document.querySelector('#banner').classList.contains('hidden'), greyed: [...document.querySelectorAll('.opp.offline')].length, net: CT.S.net.state }));
  try {
    const dad = await player('Dad');
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const room = await dad.evaluate(() => CT.S.room), guests = [];
    for (const [n, c] of [['Son', 'red'], ['Mom', 'blue']]) {
      const g = await player(n); await g.locator('#joinIn').fill(room); await g.locator('#joinBtn').click();
      await g.getByRole('button', { name: 'Join game', exact: true }).click(); await pick(g, c);
      await g.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid)); guests.push(g);
    }
    const [son, mom] = guests, all = [dad, son, mom];
    await dad.waitForFunction(() => CT.S.table.seats.length === 3);
    for (const pg of all) await pg.locator('button[data-a="keep"]').click().catch(() => {});
    await dad.locator('button[data-a="start"]:not([disabled])').click();
    await son.waitForFunction(() => CT.S.table && CT.S.table.started, null, { timeout: 60000 });
    for (const pg of all) await pg.evaluate(() => { const o = document.querySelector('#firstRollOverlay'); if (o) o.remove(); });
    const pids = await Promise.all(all.map(p => p.evaluate(() => CT.S.pid)));
    const lifeOf = (pg, pid) => pg.evaluate(p => (p === CT.S.pid ? CT.S.me.life : (CT.S.players[p] || {}).life), pid);

    // ---- 1. A short blip is invisible, for the player who dropped and for the others ----
    for (const [who, pg, others] of [['guest Son', son, [dad, mom]], ['host Dad', dad, [son, mom]]]) {
      const seen = [];
      const sampler = (async () => { for (let i = 0; i < 40; i++) { seen.push(await Promise.all([pg, ...others].map(look))); await pg.waitForTimeout(50); } })();
      await pg.waitForTimeout(100);
      assert.ok(await cut(pg) >= 1, 'a socket was cut');
      await sampler;
      const flat = seen.flat();
      assert.ok(flat.every(s => s.pill === 'Connected' && !s.banner && s.greyed === 0), `${who}: a short blip shows nothing on any screen: ` + JSON.stringify(flat.find(s => s.pill !== 'Connected' || s.banner || s.greyed)));
      await pg.waitForFunction(() => CT.S.net.state === 'online');
    }

    // ---- 2. A drop that lasts longer is shown, and clears when the player is back ----
    await son.evaluate(() => { window.__refuse = true; }); await cut(son);
    await son.waitForFunction(() => document.querySelector('#netPill').textContent === 'Reconnecting…', null, { timeout: 8000 });
    assert.equal((await look(son)).banner, true, 'a real outage shows the banner');
    await dad.waitForFunction(() => document.querySelectorAll('.opp.offline').length === 1, null, { timeout: 8000 });
    await son.evaluate(() => { window.__refuse = false; });
    await son.waitForFunction(() => document.querySelector('#netPill').textContent === 'Connected', null, { timeout: 30000 });
    await dad.waitForFunction(() => document.querySelectorAll('.opp.offline').length === 0, null, { timeout: 15000 });

    // ---- 3. Nothing is lost during a drop ----
    // 3a. a change by someone else while Son is down shows up for Son once back
    await son.evaluate(() => { window.__refuse = true; }); await cut(son);
    await son.waitForFunction(() => CT.S.net.state !== 'online');
    await dad.evaluate(() => { CT.act(() => { CT.S.me.life = 33; }); });
    await mom.evaluate(() => { CT.act(() => { CT.S.me.life = 27; }); });
    await son.evaluate(() => { CT.act(() => { CT.S.me.life = 11; }); });   // and Son changes his own life while down
    await son.evaluate(() => { window.__refuse = false; });
    await son.waitForFunction(() => CT.S.net.state === 'online', null, { timeout: 30000 });
    for (const pg of all) {
      await pg.waitForFunction(([a, b, c, pa, pb, pc]) => { const l = p => (p === CT.S.pid ? CT.S.me.life : (CT.S.players[p] || {}).life); return l(pa) === a && l(pb) === b && l(pc) === c; }, [33, 11, 27, pids[0], pids[1], pids[2]], { timeout: 20000 })
        .catch(async () => { throw new Error('all three screens agree on 33 / 11 / 27 after the drop; ' + pg.url() + ' has ' + JSON.stringify(await Promise.all(pids.map(p => lifeOf(pg, p))))); });
    }
    // 3b. Son passes the turn while he is down: the action is queued and delivered when he is back
    const active = await dad.evaluate(() => CT.S.table.active);
    if (active !== pids[1]) { // make it Son's turn first
      await dad.locator('button[data-a="pass"]').first().click().catch(() => {});
      await dad.getByRole('button', { name: /Pass their turn/ }).click().catch(() => {});
      await dad.waitForFunction(p => CT.S.table.active === p, pids[1], { timeout: 4000 }).catch(async () => { /* the order may differ: pass until it is Son's */
        for (let i = 0; i < 3 && (await dad.evaluate(() => CT.S.table.active)) !== pids[1]; i++) { await dad.locator('button[data-a="pass"]').first().click(); await dad.getByRole('button', { name: /Pass their turn/ }).click().catch(() => {}); await dad.waitForTimeout(500); } });
    }
    await son.waitForFunction(p => CT.S.table.active === p, pids[1], { timeout: 10000 });
    await son.evaluate(() => { window.__refuse = true; }); await cut(son);
    await son.waitForFunction(() => CT.S.net.state !== 'online');
    await son.locator('button[data-a="pass"]').first().click();
    await son.waitForTimeout(500);
    await son.evaluate(() => { window.__refuse = false; });
    await dad.waitForFunction(p => CT.S.table.active !== p, pids[1], { timeout: 30000 }).catch(() => { throw new Error("Son's Pass turn made while he was disconnected was lost"); });
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS reconnect blips (three real browsers): a short drop shows nothing on any screen (guest and host), a long one is shown and clears, changes made during a drop reach everyone and a queued Pass turn is delivered');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
