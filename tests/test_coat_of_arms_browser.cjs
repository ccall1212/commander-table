/* Real-browser check of Coat of Arms (two real players and a local relay): every creature on the table gets +1/+1 for each other creature that shares a creature type
 * with it, counted over both players' creatures, live as creatures come and go, on both screens. Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
const COAT = 'Each creature gets +1/+1 for each other creature on the battlefield that shares at least one creature type with it.';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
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
    const mk = (pg, list) => pg.evaluate(d => { const m = CT.S.me; CT.act(() => { d.forEach(([id, type, name, oracle, pt]) => { m.defs[id] = { id, name, face: name, type, oracle, pt, img: '', tokens: [], ci: [] }; m.zones.hand.push({ iid: CT.S.pid + '_g' + id, id, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} }); }); }); d.forEach(([id]) => CT.doMove(CT.S.pid + '_g' + id, 'battlefield')); }, list);
    await mk(dad, [['elfW', 'Creature — Elf Warrior', 'Elf Warrior', '', '1/1'], ['elfD', 'Creature — Elf Druid', 'Elf Druid', '', '1/1'], ['hum', 'Creature — Human Wizard', 'Human Wizard', '', '2/2']]);
    await mk(son, [['gobW', 'Creature — Goblin Warrior', 'Goblin Warrior', '', '2/1']]);
    const stat = (pg, pid, id) => pg.evaluate(([pid, id]) => { const el = document.querySelector('.card[data-iid="' + pid + '_g' + id + '"] .badges .pt'); return el ? [...el.querySelectorAll('.pt-stat')].map(x => x.textContent.trim()).join('/') : ''; }, [pid, id]);
    const wait = async (pid, id, want, why) => { for (const pg of [dad, son]) { const t0 = Date.now(); while ((await stat(pg, pid, id)) !== want) { if (Date.now() - t0 > 12000) throw new Error(why + ' (' + pg.url().slice(0, 5) + ') expected ' + want + ' got ' + (await stat(pg, pid, id))); await pg.waitForTimeout(100); } } };
    // 1. without the Coat nothing changes
    await wait(dadPid, 'elfW', '1/1', 'no Coat yet'); await wait(sonPid, 'gobW', '2/1', 'no Coat yet');
    // 2. Dad plays Coat of Arms
    await mk(dad, [['coat', 'Artifact', 'Coat of Arms', COAT, undefined]]);
    await wait(dadPid, 'elfW', '3/3', 'Elf Warrior shares Elf with the Druid and Warrior with the Goblin');
    await wait(dadPid, 'elfD', '2/2', 'Elf Druid shares Elf with the Elf Warrior');
    await wait(sonPid, 'gobW', '3/2', "Son's Goblin Warrior shares Warrior with the Elf Warrior");
    assert.equal(await stat(dad, dadPid, 'hum'), '2/2', 'the Human Wizard shares no type, so it is unchanged');
    // 3. a creature leaves: the counts follow
    await dad.evaluate(() => CT.doMove(CT.S.pid + '_gelfD', 'graveyard'));
    await wait(dadPid, 'elfW', '2/2', 'the Elf Druid left'); await wait(sonPid, 'gobW', '3/2', 'the Goblin still shares Warrior');
    // 4. a Shapeshifter that shares with everyone with a type
    await mk(son, [['ch', 'Creature — Shapeshifter', 'Mirror', '', '1/1']]);
    await dad.evaluate(() => { });
    await son.evaluate(() => { const c = CT.S.me.zones.battlefield.find(x => x.id === 'ch'); CT.act(() => { c.tys = ['All types']; }); });
    await wait(sonPid, 'ch', '4/4', 'the Changeling shares with the Elf Warrior, Goblin Warrior and Human Wizard');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS coat of arms (two real browsers): each creature gets +1/+1 per other creature sharing a type, over both players, live, with a Changeling');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
