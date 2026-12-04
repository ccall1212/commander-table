/* Real-browser check of With Great Power... (two real players and a local relay): the enchanted creature gets +2/+2 for each Aura and Equipment attached to it (the Aura itself
 * included), live as Equipment is attached and removed, on both screens. Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
const WGP = "Enchant creature you control\nEnchanted creature gets +2/+2 for each Aura and Equipment attached to it.\nAll damage that would be dealt to you is dealt to enchanted creature instead.";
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
    const dadPid = await dad.evaluate(() => CT.S.pid);
    await dad.evaluate(w => {
      const m = CT.S.me, defs = [['odric', 'Legendary Creature — Human Soldier', 'Odric', '', '3/3'], ['wgp', 'Enchantment — Aura', 'With Great Power...', w, undefined], ['greaves', 'Artifact — Equipment', 'Lightning Greaves', 'Equipped creature has haste and shroud.\nEquip {0}', undefined], ['aura2', 'Enchantment — Aura', 'Another Aura', 'Enchanted creature gets +0/+1.', undefined]];
      CT.act(() => { defs.forEach(([id, type, name, oracle, pt]) => { m.defs[id] = { id, name, face: name, type, oracle, pt, img: '', tokens: [], ci: [] }; m.zones.hand.push({ iid: CT.S.pid + '_g' + id, id, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} }); }); });
      defs.forEach(([id]) => CT.doMove(CT.S.pid + '_g' + id, 'battlefield'));
    }, WGP);
    const stat = pg => pg.evaluate(pid => { const el = [...document.querySelectorAll('.card[data-iid="' + pid + '_godric"]')].find(x => x.getBoundingClientRect().width > 4); const b = el && el.querySelector('.badges .pt'); return b ? [...b.querySelectorAll('.pt-stat')].map(x => x.textContent.trim()).join('/') : ''; }, dadPid);
    const wait = async (want, why) => { for (const pg of [dad, son]) { const t0 = Date.now(); let got; while ((got = await stat(pg)) !== want) { if (Date.now() - t0 > 12000) throw new Error(why + ' expected "' + want + '" got "' + got + '"'); await pg.waitForTimeout(100); } } };
    const attach = id => dad.evaluate(([id, pid]) => { const c = CT.S.me.zones.battlefield.find(x => x.id === id); CT.act(() => { c.att = { p: pid, i: pid + '_godric' }; }); }, [id, dadPid]);
    await wait('3/3', 'nothing attached');
    await attach('wgp');            await wait('5/5', 'the Aura itself is attached: +2/+2');
    await attach('greaves');        await wait('7/7', 'with Lightning Greaves too: +4/+4 on top of the 3/3');
    await attach('aura2');          await wait('9/10', 'a second Aura: three things attached = +6/+6, and the other Aura adds its own +0/+1 (3+6 / 3+6+1)');
    await dad.evaluate(pid => { const c = CT.S.me.zones.battlefield.find(x => x.id === 'greaves'); CT.act(() => { c.att = null; }); }, dadPid);
    await wait('7/8', 'Lightning Greaves comes off: two attached = +4/+4 (and the +0/+1)');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS with great power (two real browsers): +2/+2 for each Aura and Equipment attached to the enchanted creature, live as things are attached and removed, on both screens');
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
