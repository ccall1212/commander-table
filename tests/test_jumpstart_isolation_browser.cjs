// One real Commander game, the Jumpstart table and a duel, in the same tab.
// Run on file:// by default or set CT_TEST_URL to a local index.html.
'use strict';
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const { installScryfallStub } = require('./jumpstart-scryfall-stub.cjs');
const base = process.env.CT_TEST_URL || pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const pageUrl = name => new URL(name + '.html', base).href;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CT_CHROMIUM, headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(10000);
    const errors = [], loaded = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('request', r => loaded.push(new URL(r.url()).pathname));
    await installScryfallStub(p.context());
    await p.route('https://cards.scryfall.io/**', r => r.abort());
    // Save a reference to the actual browser stores before any app scripts run.
    await p.addInitScript(() => {
      window.actualStores = [localStorage, sessionStorage];
      if (!location.pathname.endsWith('/index.html') || localStorage.getItem('ct.decks.v1')) return;
      const deck = { id: 'original', name: 'Original deck', tokens: [], createdAt: '2026-12-02', source: '',
        commanders: [{ id: 'chief', name: 'Chief', type: 'Legendary Creature', cmc: 4, ci: [], img: null }],
        cards: Array.from({ length: 99 }, (_, i) => ({ qty: 1, def: { id: 'c' + i, name: 'Card ' + i, type: 'Creature — Elf', cmc: 1, img: null } })) };
      for (const [key, value] of Object.entries({
        'ct.decks.v1': [deck], 'ct.name': 'Existing player', 'ct.selDeck': deck.id,
        'ct.entryAuto': { skip: true, autoDraw: false, autoUntap: false },
        'ct.animations': 'minimal', 'ct.view': 'grid', 'ct.appearance': { background: 'arcane-study' }
      })) localStorage.setItem(key, JSON.stringify(value));
    });
    const snapshot = () => p.evaluate(() => window.actualStores.map(area =>
      Object.fromEntries(Object.entries(area).filter(([key]) =>
        !key.startsWith('jumpstart.') && !/^ct\.(duel\.|offline\.duel\.)/.test(key)))));
    const commander = async () => {
      loaded.length = 0;
      await p.goto(pageUrl('index'));
      if (await p.locator('#soloBtn').isVisible()) await p.click('#soloBtn');
      // Session data is restored synchronously. Commander reads its saved
      // layout later, in renderNow() on the first animation frame.
      await p.waitForFunction(() => window.CT?.S.me?.zones.hand.length === 7 &&
        CT.S.view === 'grid' && !document.querySelector('#game').classList.contains('hidden'));
      assert.deepEqual(loaded.filter(url => /\/(?:jumpstart[-.]|duel[-.]|teaching-packs|learn-hand)/.test(url)), []);
      return p.evaluate(() => [CT.S.pid,CT.S.me.life,CT.S.me.cmdrs.length,CT.S.me.zones.hand.map(c => c.iid),
        CT.S.me.zones.library.length, CT.S.view, CTPrefs.get().animations, window.jumpstartStorageReady]);
    };
    const before = await commander();
    assert.deepEqual([before[1], before[2], before[4], before[7]], [40, 1, 92, undefined]);
    // The session write on leaving Commander must finish before we compare bytes.
    loaded.length = 0;
    await p.goto(pageUrl('jumpstart'));
    assert.ok(!loaded.some(url => /\/(?:app|sync|backup|deck-editor|start-hub)\.js$/.test(url)));
    const original = await snapshot();
    assert.ok(original[0]['ct.sess.' + before[0]]);
    assert.equal(original[1]['ct.pid'], JSON.stringify(before[0]));
    assert.equal(await p.inputValue('#nameIn'), '');
    assert.equal(await p.evaluate(() => Deck.list({ all: true }).length), 0);
    if (process.env.CT_LANDING_SHOT) await p.screenshot({ path: process.env.CT_LANDING_SHOT, quality: 92 });
    await p.fill('#nameIn', 'Learning');
    await p.click('#jumpBtn');
    await p.click('#packMatch');
    await p.click('[data-pair="0"]');
    await p.fill('#packRoom', 'ABCDE');
    await p.click('#packJoin');
    assert.ok(await p.locator('#packRoom').isVisible(), 'ordinary room rejected before connecting');
    await p.selectOption('#packTips', 'hints');
    await p.click('#packUse');
    await p.waitForSelector('#game.jump-table');
    await p.waitForFunction(() => CT.S.table.started);
    const seat = await p.evaluate(() => {
      CTPrefs.set('animations', 'off');
      return [CT.S.pid, CT.S.me.life, CT.S.me.name, CT.S.me.zones.hand.map(c => c.iid)];
    });
    assert.notEqual(seat[0], before[0]);
    assert.deepEqual(seat.slice(1,3), [20, 'Learning']);
    assert.deepEqual(await snapshot(), original);
    await p.reload();
    await p.waitForSelector('#game.jump-table');
    assert.deepEqual(await p.evaluate(() => [CT.S.pid, CT.S.me.life, CT.S.me.name,
      CT.S.me.zones.hand.map(c => c.iid)]), seat);
    await p.click('[data-a="menu"]');
    await p.getByText('Leave game', { exact: true }).click();
    await p.getByRole('button', { name: 'Leave', exact: true }).click();
    await p.waitForSelector('#lobby');
    assert.deepEqual(await snapshot(), original);
    await p.click('.js-paths a[href="duel.html"]');
    await p.click('#startDuel');
    await p.waitForFunction(() => !!localStorage.getItem('ct.offline.duel.1'));
    assert.deepEqual(await snapshot(), original);
    assert.deepEqual(await commander(), before, 'Commander resumes the same game and hand');
    assert.deepEqual(errors, []);
    console.log('PASS same-tab isolation • Commander at 40, Jumpstart at 20, reload, leave, duel, original Commander hand restored');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
