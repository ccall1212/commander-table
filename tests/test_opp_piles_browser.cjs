/* Real-browser check (two players, local relay): in Sidebar and Grid, pointing at an opponent's Graveyard or Exile top card in their
 * miniature shows it enlarged, and clicking it opens that pile's viewer, without switching to the opponent's board.
 * Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('/home/user/commander-table/tests/legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'deck-' + who, name: who + ' deck', tokens: [], createdAt: '2026-11-02', source: '',
  commanders: [{ id: who + '-cmd', name: who + ' Commander', type: 'Legendary Creature', cmc: 4, ci: [], img: `https://cards.scryfall.io/normal/front/a/b/${who.toLowerCase()}0000-0000-4000-8000-000000000001.jpg` }],
  cards: Array.from({ length: 60 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: i % 2 ? 'Basic Land — Forest' : 'Creature — Elf', cmc: i % 2 ? 0 : 2, img: `https://cards.scryfall.io/normal/front/a/b/${who.toLowerCase()}${i}.jpg` }, qty: 1 })) });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  async function player(name, beta) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 860 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    await page.route('https://cards.scryfall.io/**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="280"><rect width="200" height="280" fill="#345"/></svg>' }));
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    await page.addInitScript(({ deck, name, beta }) => {
      localStorage.setItem('ct.decks.v1', JSON.stringify([deck])); localStorage.setItem('ct.name', JSON.stringify(name));
      localStorage.setItem('ct.entryAuto', JSON.stringify({ autoDraw: false, autoUntap: false, skip: true }));
      if (beta) { localStorage.setItem('ct.betaLook', 'true'); localStorage.setItem('ct.animations', '"off"'); }
    }, { deck: mkDeck(name), name, beta });
    await page.goto(BASE);
    return page;
  }
  const pick = (p, c) => p.locator(`.ct-player-color-option[data-color="${c}"]`).click();
  const box = async (p, sel) => { await p.locator(sel).first().waitFor(); return p.locator(sel).first().boundingBox(); };
  try {
    const dad = await player('Dad', true);
    await dad.locator('#hostBtn').click(); await dad.getByRole('button', { name: 'Continue', exact: true }).click(); await pick(dad, 'gold');
    await dad.waitForFunction(() => CT.S.role === 'host' && CT.S.room && CT.S.table.colors[CT.S.pid]);
    const son = await player('Son', false);
    await son.locator('#joinIn').fill(await dad.evaluate(() => CT.S.room)); await son.locator('#joinBtn').click(); await pick(son, 'red');
    await son.waitForFunction(() => CT.S.table && CT.S.table.seats.includes(CT.S.pid));
    await dad.locator('#openHand [data-a="keep"]').click();
    await son.locator('#mullBar [data-a="keep"]').click();
    await dad.locator('#startPrompt button.start-big').click(); await son.waitForFunction(() => CT.S.table.started); await dad.waitForFunction(() => CT.S.table.started); await dad.locator('.first-roll-overlay').waitFor({ state: 'detached', timeout: 20000 });


    const filler = 'https://cards.scryfall.io/normal/front/a/b/';
    // Dad puts a card in his graveyard and one in exile (they have pictures so the piles show a top card).
    await dad.evaluate(() => { const lib = CT.S.me.zones.library; CT.doMove(lib[0].iid, 'graveyard'); CT.doMove(lib[1].iid, 'exile'); });
    await dad.waitForTimeout(500);
    for (const view of ['side', 'grid']) {
      await son.locator('#topbar [data-a="view"][data-v="' + view + '"]').click(); await son.waitForTimeout(900);
      await son.mouse.move(5, 300);
      for (const pile of ['graveyard', 'exile']) {
        const img = son.locator(`.opp.tile .tpile[data-pile="${pile}"] img[data-pvid]`).first();
        await img.waitFor({ timeout: 8000 });
        await img.hover(); await son.waitForTimeout(400);
        assert.equal(await son.evaluate(sel => getComputedStyle(document.querySelector(sel)).outlineWidth, `.opp.tile .tpile[data-pile="${pile}"] .tpcard`), '2px', `${view}: the opponent's ${pile} gets the yellow highlight`);
        assert.ok(await son.evaluate(() => { const p = document.getElementById('pv'); return !!p && !p.classList.contains('hidden'); }), `${view}: pointing at the opponent's ${pile} top card shows it enlarged`);
        await son.mouse.move(5, 300); await son.waitForTimeout(200);
        await img.click(); await son.waitForTimeout(500);
        assert.ok(await son.locator('.w-backdrop').count() > 0, `${view}: clicking the opponent's ${pile} opens its viewer`);
        await son.keyboard.press('Escape'); await son.waitForTimeout(300);
      }
    }
    // Empty zones: only OPPONENTS' small boards give an empty zone's room away. Both players have one land in play (nothing in
    // Artifacts / Enchantments); my own board keeps that zone its normal width, Dad's miniature on my screen shrinks it.
    for (const pg of [dad, son]) await pg.evaluate(() => { const l = CT.S.me.zones.library.find(c => /-c\d*[13579]$/.test(c.id)); CT.doMove(l.iid, 'battlefield'); });
    await son.locator('#topbar [data-a="view"][data-v="side"]').click(); await son.waitForTimeout(1200);
    const share = sel => son.evaluate(sel => { const b = document.querySelector(sel); const r = b.querySelector('.region[data-region="permanents"]'); return r.getBoundingClientRect().width / b.getBoundingClientRect().width; }, sel);
    const mineShare = await share('#myBf .board'), theirShare = await share('.opp.tile:not(.mytile) .board');
    assert.ok(mineShare > 0.35, 'my own Artifacts / Enchantments zone keeps its normal width even when empty (' + mineShare.toFixed(2) + ')');
    assert.ok(theirShare < 0.3, "an opponent's empty Artifacts / Enchantments zone shrinks on their small board (" + theirShare.toFixed(2) + ')');
    // Grid: every pile of my own (not only the Commander) gets the same highlight.
    await son.locator('#topbar [data-a="view"][data-v="grid"]').click(); await son.waitForTimeout(900); await son.mouse.move(5, 300);
    for (const pile of ['library', 'graveyard', 'exile']) {
      await son.locator(`.opp.mytile .tpile[data-pile="${pile}"] .tpcard`).hover(); await son.waitForTimeout(200);
      assert.equal(await son.evaluate(sel => getComputedStyle(document.querySelector(sel)).outlineWidth, `.opp.mytile .tpile[data-pile="${pile}"] .tpcard`), '2px', `Grid: my own ${pile} gets the yellow highlight`);
    }
    // Stage: an opponent's life total is not pushed against the right edge of the name bar.
    await son.locator('#topbar [data-a="view"][data-v="stage"]').click(); await son.waitForTimeout(900); await son.mouse.move(5, 300);
    const gap = await son.evaluate(() => { const h = document.querySelector('.view-stage .opp.tile .ohead'), l = h.querySelector('.hlife'); return Math.round(h.getBoundingClientRect().right - l.getBoundingClientRect().right); });
    assert.ok(gap > 15, 'Stage: the opponent life total sits in the middle of the name bar (' + gap + 'px from the right edge)');
    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS opponent piles: in Sidebar and Grid the opponent\'s Graveyard and Exile top cards can be pointed at (enlarged) and clicked (viewer opens)');
    process.exit(0);
  } catch (e) { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); }
})();
