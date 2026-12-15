/* Real-browser check that in the Stage layout an opponent's Exile and Command chips are never pushed out of sight by commander damage.
 * Four players (Dad hosts and watches in Stage; one opponent has taken commander damage), at two window widths. For every opponent tile the
 * Hand, Library, Graveyard, Exile and Command chips must lie inside the tile. Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mk = who => ({ id: 'deck-' + who, name: who, tokens: [], createdAt: '2026-11-02', source: '', commanders: [{ id: who + '-c', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, img: null, ci: [] }], cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + i, name: 'Spell ' + i, type: 'Creature — Elf', cmc: 1, oracle: '', img: null }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  const mkp = async (name, w) => {
    const p = await (await browser.newContext({ viewport: { width: w, height: 800 } })).newPage(); p.setDefaultTimeout(30000);
    p.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await p.addInitScript(({ d, name }) => { localStorage.setItem('ct.decks.v1', JSON.stringify([d])); localStorage.setItem('ct.name', JSON.stringify(name)); localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true })); }, { d: mk(name), name });
    await p.goto(BASE); return p;
  };
  try {
    const dad = await mkp('Dad', 1366);
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await dad.locator('.ct-player-color-option[data-color="gold"]').click();
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.table && CT.S.table.colors[CT.S.pid]);
    const room = await dad.evaluate(() => CT.S.room), others = [];
    for (const [n, c] of [['Blarg', 'red'], ['Lorgan', 'blue'], ['Bad', 'green']]) {
      const p = await mkp(n, 1200); await p.locator('#joinIn').fill(room); await p.locator('#joinBtn').click(); await p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
      await p.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid)); others.push(p);
    }
    await dad.waitForFunction(() => CT.S.table.seats.length === 4);
    for (const p of [dad, ...others]) await p.locator('[data-a="keep"]:visible').first().click();
    await dad.waitForFunction(() => !document.querySelector('[data-a="start"]').disabled);
    await dad.getByRole('button', { name: 'Start game' }).click(); await dad.waitForTimeout(2500); await dad.keyboard.press('Escape');
    for (const p of [dad, ...others]) await p.evaluate(() => { try { CTPrefs.set('animations', 'off'); } catch (e) { /* ignore */ } });
    const key = await dad.evaluate(() => CT.S.pid + ':' + CT.S.me.cmdrs[0].iid);
    await others[1].evaluate(k => { CT.act(() => { CT.S.me.cmdDmg[k] = 7; }); }, key); // Lorgan has taken 7 commander damage from Dad
    await dad.evaluate(() => document.querySelector('[data-a="view"][data-v="stage"]').click());
    await dad.waitForFunction(() => document.querySelector('.opp.tile .cdface'), null, { timeout: 15000 });
    for (const w of [1536, 1366, 900]) {
      await dad.setViewportSize({ width: w, height: 800 }); await dad.waitForTimeout(900);
      const tiles = await dad.evaluate(() => [...document.querySelectorAll('.opp.tile')].map(t => {
        const tr = t.getBoundingClientRect(), inside = sel => { const e = t.querySelector('.hzones ' + sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= tr.left - 1 && r.right <= tr.right + 1; };
        return { name: t.querySelector('.pname').textContent, hand: inside('.hand, .ohhand'), lib: inside('[data-pile="library"]'), gy: inside('[data-pile="graveyard"]'), ex: inside('[data-pile="exile"]'), cmd: inside('.cmdz'), hasDamageChip: !!t.querySelector('.cdface') };
      }));
      assert.equal(tiles.length, 3, `three opponent tiles at ${w}px`);
      assert.ok(tiles.some(t => t.hasDamageChip), `an opponent shows a commander damage chip at ${w}px`);
      for (const t of tiles) assert.deepEqual({ hand: t.hand, lib: t.lib, gy: t.gy, ex: t.ex, cmd: t.cmd }, { hand: true, lib: true, gy: true, ex: true, cmd: true }, `${t.name}: every pile chip is inside its tile at ${w}px`);
    }
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS Stage name bars keep Hand, Library, Graveyard, Exile and Command visible when a player has commander damage');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
