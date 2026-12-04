/* Real-browser check of "choose a creature type / color / basic land type" (two real players and a local relay): the prompt appears when the card enters; the choice is shown on
 * the card for both players and drives "of the chosen type / color" lines (Vanquisher's Banner, a color banner); it can be changed from the card's menu; "Decide later" leaves it open.
 * Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature — Elf', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
const BANNER = "As Vanquisher's Banner enters the battlefield, choose a creature type.\nCreatures you control of the chosen type get +1/+1.\nWhenever you cast a creature spell of the chosen type, draw a card.";
const COLORBAN = 'As Color Banner enters the battlefield, choose a color.\nCreatures you control of the chosen color get +1/+1.';
const PORTAL = 'As Thran Portal enters the battlefield, choose a basic land type.\nThran Portal is the chosen type in addition to its other types.';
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
    const add = (pg, list) => pg.evaluate(d => { const m = CT.S.me; CT.act(() => { d.forEach(([id, type, name, oracle, pt, colors]) => { m.defs[id] = { id, name, face: name, type, oracle, pt, img: '', tokens: [], ci: [], colors }; m.zones.hand.push({ iid: CT.S.pid + '_g' + id, id, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} }); }); }); }, list);
    const play = (pg, id) => pg.evaluate(i => CT.doMove(CT.S.pid + '_g' + i, 'battlefield'), id);
    const stat = (pg, id) => pg.evaluate(([pid, id]) => { const el = [...document.querySelectorAll('.card[data-iid="' + pid + '_g' + id + '"]')].find(x => x.getBoundingClientRect().width > 4); const b = el && el.querySelector('.badges .pt'); return b ? [...b.querySelectorAll('.pt-stat')].map(x => x.textContent.trim()).join('/') : ''; }, [dadPid, id]);
    const tags = (pg, id) => pg.evaluate(([pid, id]) => { const el = [...document.querySelectorAll('.card[data-iid="' + pid + '_g' + id + '"]')].find(x => x.getBoundingClientRect().width > 4); return el ? [...el.querySelectorAll('.ctypes span, .cmark')].map(x => (x.getAttribute('aria-label') || x.title || x.textContent || '').split(' — ')[0].trim()).filter(Boolean).join('|') : '?'; }, [dadPid, id]);
    const wait = async (fn, want, why) => { for (const pg of [dad, son]) { const t0 = Date.now(); let got; while ((got = await fn(pg)) !== want) { if (Date.now() - t0 > 12000) throw new Error(why + ' expected "' + want + '" got "' + got + '"'); await pg.waitForTimeout(100); } } };

    await add(dad, [['elf', 'Creature — Elf Druid', 'Elf', '', '1/1', ['G']], ['bear', 'Creature — Bear', 'Bear', '', '2/2', ['G']], ['merf', 'Creature — Merfolk', 'Merfolk', '', '1/1', ['U']], ['ban', 'Artifact', "Vanquisher's Banner", BANNER, undefined, []], ['cban', 'Artifact', 'Color Banner', COLORBAN, undefined, []], ['portal', 'Land', 'Thran Portal', PORTAL, undefined, []]]);
    for (const id of ['elf', 'bear', 'merf']) await play(dad, id);

    // 1. the prompt appears when the card enters; type a creature type
    await play(dad, 'ban');
    const dlg = dad.locator('.w-choice');
    await dlg.waitFor();
    assert.match(await dlg.textContent(), /choose a creature type/i);
    assert.ok((await dad.locator('#ctChoiceTypes option').allTextContents().then(() => dad.locator('#ctChoiceTypes option').evaluateAll(o => o.map(x => x.value)))).includes('Elf'), "the list offers the creature types of the deck");
    await dlg.locator('input').fill('Elf'); await dlg.locator('[data-a="choice-ok"]').click();
    await wait(pg => stat(pg, 'elf'), '2/2', 'the Elf gets +1/+1 from the Banner'); assert.equal(await stat(dad, 'bear'), '2/2', 'a Bear is unchanged');
    for (const pg of [dad, son]) { const t0 = Date.now(); let g; while (!/Chosen: Elf/.test(g = await tags(pg, 'ban'))) { if (Date.now() - t0 > 8000) throw new Error('both players see the choice on the card: ' + g); await pg.waitForTimeout(100); } }
    // 2. change it from the card's menu
    await dad.locator(`.card[data-iid="${dadPid}_gban"]`).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Chosen: Elf/ }).click();
    await dad.locator('.w-choice input').fill('merfolk'); await dad.locator('.w-choice [data-a="choice-ok"]').click();
    await wait(pg => stat(pg, 'merf'), '2/2', 'the Merfolk now gets it (typed in lower case, saved as Merfolk)'); await wait(pg => stat(pg, 'elf'), '1/1', 'and the Elf no longer does');
    // 3. a color: five buttons; Blue creatures get +1/+1
    await play(dad, 'cban');
    await dad.locator('.w-choice').waitFor();
    assert.match(await dad.locator('.w-choice').textContent(), /choose a color/i);
    await dad.locator('.w-choice [data-v="U"]').click();
    await wait(pg => stat(pg, 'merf'), '3/3', 'the blue Merfolk gets the second +1/+1'); assert.equal(await stat(dad, 'elf'), '1/1', 'a green Elf is not blue');
    // 4. a basic land type: the card is that type too; "Decide later" leaves it open
    await play(dad, 'portal');
    await dad.locator('.w-choice').waitFor();
    assert.match(await dad.locator('.w-choice').textContent(), /basic land type/i);
    await dad.locator('.w-choice [data-v="Island"]').click();
    for (const pg of [dad, son]) { const t0 = Date.now(); let g; while (!/Chosen: Island/.test(g = await tags(pg, 'portal')) || !/Island/.test(g)) { if (Date.now() - t0 > 8000) throw new Error('the land shows its chosen type: ' + g); await pg.waitForTimeout(100); } }
    await dad.evaluate(() => { const m = CT.S.me; m.defs.ban2 = { id: 'ban2', name: 'Banner Two', face: 'Banner Two', type: 'Artifact', oracle: "As Banner Two enters the battlefield, choose a creature type.\\nCreatures you control of the chosen type get +1/+1.", img: '', tokens: [], ci: [] }; CT.act(() => { m.zones.hand.push({ iid: CT.S.pid + '_gban2', id: 'ban2', own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} }); }); CT.doMove(CT.S.pid + '_gban2', 'battlefield'); });
    await dad.locator('.w-choice').waitFor(); await dad.locator('.w-choice [data-a="choice-skip"]').click();
    await dad.waitForTimeout(400);
    assert.equal(await dad.evaluate(() => !!CT.S.me.zones.battlefield.find(c => c.id === 'ban2').ch), false, 'Decide later leaves no choice on the card');
    assert.equal(await dad.evaluate(() => document.querySelectorAll('.w-choice').length), 0, 'and the prompt is closed');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS choices (two real browsers): prompt on entry for a creature type (with the deck\'s types), a color and a basic land type; shown on the card for both players; drives "of the chosen type/color" lines; changeable from the menu; Decide later');
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
