/* Real-browser check of cards that change hands (two real players and a local relay): a Spacecraft Dad gives to Son keeps its rules text, so Son sees its parts and the
 * Station menu, and its Charge counters switch its effects on; a card that reached Son without its rules text (an older version, a saved game) asks Scryfall once
 * (pretend Scryfall here) and gets it back. Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
const ID = '46900ec7-eb18-45c4-8e90-a48b665cfdee';
const ORACLE = "Station (Tap another creature you control: Put charge counters equal to its power on this Spacecraft. Station only as a sorcery. It's an artifact creature at 8+.)\n1+ | At the beginning of combat on your turn, put your choice of a +1/+1 counter or two charge counters on up to one other target artifact.\n8+ | Flying\nOther artifacts you control have hexproof and indestructible.";
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
    await page.route('https://api.scryfall.com/cards/' + ID, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ id: ID, name: 'Inspirit, Flagship Vessel', layout: 'normal', type_line: 'Legendary Artifact — Spacecraft', oracle_text: ORACLE, power: '5', toughness: '5', mana_cost: '{2}{U}{R}', cmc: 4, color_identity: ['U', 'R'] }) }));
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name }) => { localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name)); }, { deck: mkDeck(name), name });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  try {
    const dad = await player('Dad');
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son');
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click();
    await son.getByRole('button', { name: 'Join game', exact: true }).click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    await dad.waitForFunction(() => CT.S.table.seats.length === 2);
    for (const pg of [dad, son]) await pg.locator('button[data-a="keep"]').click().catch(() => {});
    await dad.locator('button[data-a="start"]:not([disabled])').click();
    await son.waitForFunction(() => CT.S.table && CT.S.table.started, null, { timeout: 60000 });
    for (const pg of [dad, son]) await pg.evaluate(() => { const o = document.querySelector('#firstRollOverlay'); if (o) o.remove(); });
    const [dadPid, sonPid] = await Promise.all([dad, son].map(p => p.evaluate(() => CT.S.pid)));
    await dad.evaluate(([id, oracle]) => {
      const m = CT.S.me;
      m.defs[id] = { id, name: 'Inspirit, Flagship Vessel', face: 'Inspirit, Flagship Vessel', type: 'Legendary Artifact — Spacecraft', oracle, pt: '5/5', mana: '{2}{U}{R}', tokens: [], ci: ['U', 'R'], img: '' };
      m.defs.rock = { id: 'rock', name: 'Plain Rock', face: 'Plain Rock', type: 'Artifact', oracle: '', tokens: [], ci: [], img: '' };
      CT.act(() => { [[id, 'ins'], ['rock', 'rock']].forEach(([k, n]) => m.zones.hand.push({ iid: CT.S.pid + '_g' + n, id: k, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} })); });
      CT.doMove(CT.S.pid + '_gins', 'battlefield'); CT.doMove(CT.S.pid + '_grock', 'battlefield');
    }, [ID, ORACLE]);
    // Son has an artifact of his own and a creature to station with
    await son.evaluate(() => {
      const m = CT.S.me;
      m.defs.srock = { id: 'srock', name: 'Son Rock', face: 'Son Rock', type: 'Artifact', oracle: '', tokens: [], ci: [], img: '' };
      m.defs.sbear = { id: 'sbear', name: 'Son Bear', face: 'Son Bear', type: 'Creature — Bear', oracle: '', pt: '3/3', tokens: [], ci: [], img: '' };
      CT.act(() => { ['srock', 'sbear'].forEach(k => m.zones.hand.push({ iid: CT.S.pid + '_g' + k, id: k, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} })); });
      CT.doMove(CT.S.pid + '_gsrock', 'battlefield'); CT.doMove(CT.S.pid + '_gsbear', 'battlefield');
    });
    await dad.waitForTimeout(500);
    // 1. Dad gives the Spacecraft to Son
    await dad.evaluate(sp => CT.giveControl(CT.S.pid + '_gins', sp), sonPid);
    const insSel = `.card[data-iid="${dadPid}_gins"]`;
    await son.waitForFunction(i => CT.S.me.zones.battlefield.some(c => c.iid === i), dadPid + '_gins', { timeout: 15000 });
    assert.equal(await son.evaluate(id => typeof CT.S.me.defs[id].oracle, ID), 'string', 'the card arrives with its rules text');
    await son.waitForFunction(s => { const t = document.querySelector(s + ' .ctrack.station'); return t && [...t.querySelectorAll('.tstep')].map(x => x.textContent).join(' ') === '1+ 8+'; }, insSel, { timeout: 10000 });
    await son.locator(insSel).first().click({ button: 'right' });
    assert.ok(await son.getByRole('menuitem', { name: /Station: tap a creature/ }).isVisible(), 'Son gets the Station menu item on a card he was given');
    await son.getByRole('menuitem', { name: /Station: tap a creature/ }).click();
    await son.getByRole('menuitem', { name: /Son Bear — power 3/ }).click();
    const marks = (pg, id) => pg.evaluate(s => [...document.querySelectorAll(s + ' .cmark')].map(x => (x.getAttribute('aria-label') || x.title || '').replace(/ \(granted by.*$/, '').split(' — ')[0]).filter(Boolean).sort().join('|'), `.card[data-iid="${sonPid}_g${id}"]`);
    await son.evaluate(i => { const c = CT.S.me.zones.battlefield.find(x => x.iid === i); CT.act(() => { c.c.Charge = 8; }); }, dadPid + '_gins');
    await son.waitForFunction(() => [...document.querySelectorAll('.card[data-iid$="_gsrock"] .cmark')].map(x => (x.getAttribute('aria-label') || '')).join('|').includes('Hexproof'), null, { timeout: 10000 });
    assert.equal(await marks(son, 'srock'), 'Hexproof|Indestructible', 'at 8 Charge counters Son\'s own artifact is hexproof and indestructible');

    // 2. a card that reached Son without its rules text asks Scryfall once and gets it back
    await son.evaluate(i => { const d = CT.S.me.defs[i]; delete d.oracle; delete d.mana; CT.render(); }, ID);
    await son.waitForFunction(id => typeof CT.S.me.defs[id].oracle === 'string' && CT.S.me.defs[id].oracle.includes('Station'), ID, { timeout: 15000 });
    await son.waitForFunction(s => !!document.querySelector(s + ' .ctrack.station'), insSel, { timeout: 10000 });
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS cards that change hands (two real browsers): a given Spacecraft keeps its rules text so the new controller gets the parts, the Station menu and the 8+ effects; a card without its text fetches it once and recovers');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
