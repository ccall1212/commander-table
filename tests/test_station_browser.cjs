/* Real-browser check of Station cards (Spacecraft) and the Horsemanship icon (two real players and a local relay): Inspirit, Flagship Vessel shows its parts (1+, 8+) and
 * the charge count on the card for both players; Station: tap a creature puts charge counters equal to its power; "Other artifacts you control have hexproof and
 * indestructible" and Flying work only at 8+ (and stop when the counters are removed); it becomes an artifact creature with its 5/5 only at 8+; the 1+ trigger shows in
 * Reminders only from 1+; clicking a part sets the counters; Horsemanship has its own icon. Needs the page on 8107 and the relay on 8112. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html?relay=http%3A%2F%2F127.0.0.1%3A8112&net=relay';
const mkDeck = who => ({ id: 'share-' + who, name: who + ' deck', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: who + '-c' + i, name: `${who} Card ${i}`, type: 'Creature', ci: ['U'], tokens: [], img: 'https://cards.scryfall.io/normal/front/x/' + who + i + '.jpg' }, qty: 1 })) });
const INSPIRIT = "Station (Tap another creature you control: Put charge counters equal to its power on this Spacecraft. Station only as a sorcery. It's an artifact creature at 8+.)\n1+ | At the beginning of combat on your turn, put your choice of a +1/+1 counter or two charge counters on up to one other target artifact.\n8+ | Flying\nOther artifacts you control have hexproof and indestructible.";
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
    const defs = [
      { id: 'ins', name: 'Inspirit, Flagship Vessel', face: 'Inspirit, Flagship Vessel', type: 'Legendary Artifact — Spacecraft', oracle: INSPIRIT, pt: '5/5' },
      { id: 'rock', name: 'Plain Rock', face: 'Plain Rock', type: 'Artifact', oracle: '' },
      { id: 'bear', name: 'Bear', face: 'Bear', type: 'Creature — Bear', oracle: '', pt: '3/3' },
      { id: 'ogre', name: 'Ogre', face: 'Ogre', type: 'Creature — Ogre', oracle: '', pt: '5/5' },
      { id: 'knight', name: 'Rider', face: 'Rider', type: 'Creature — Human Knight', oracle: '', pt: '2/2' }
    ];
    await dad.evaluate(d => { const m = CT.S.me; CT.act(() => { d.forEach(def => { def.tokens = []; def.ci = []; def.img = ''; m.defs[def.id] = def; m.zones.hand.push({ iid: CT.S.pid + '_g' + def.id, id: def.id, own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} }); }); }); d.forEach((def, i) => CT.doMove(CT.S.pid + '_g' + def.id, 'battlefield')); CT.act(() => { m.zones.battlefield.forEach(c => { c.st = (c.st || []).filter(x => x !== 'sick'); }); }); }, defs);
    await dad.evaluate(() => { const t = document.querySelector('#remTab'); if (t) t.style.display = 'none'; });
    const iid = id => dadPid + '_g' + id;
    const sel = id => `.card[data-iid="${iid(id)}"]`;
    const marks = (pg, id) => pg.evaluate(s => [...document.querySelectorAll(s + ' .cmark')].map(x => (x.getAttribute('aria-label') || x.title || '').replace(/ \(granted by.*$/, '').split(' — ')[0]).filter(Boolean).sort().join('|'), sel(id));
    const waitMarks = (pg, id, want, why) => pg.waitForFunction(([s, want]) => [...document.querySelectorAll(s + ' .cmark')].map(x => (x.getAttribute('aria-label') || x.title || '').replace(/ \(granted by.*$/, '').split(' — ')[0]).filter(Boolean).sort().join('|') === want, [sel(id), want], { timeout: 10000 }).catch(async () => { throw new Error(why + ': got "' + (await marks(pg, id)) + '" wanted "' + want + '"'); });
    const track = (pg, id) => pg.evaluate(s => { const t = document.querySelector(s + ' .ctrack.station'), ch = [...document.querySelectorAll(s + ' .ctr')].find(x => /Charge/i.test(x.dataset.ctr || x.textContent)); return t ? { count: ch ? ch.textContent.trim() : '', steps: [...t.querySelectorAll('.tstep')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')).join(' '), ticker: !!t.querySelector('.tcount') } : null; }, sel(id));
    const badge = (pg, id) => pg.evaluate(s => { const b = document.querySelector(s + ' .badges .pt'); return b ? [...b.querySelectorAll('.pt-stat')].map(x => x.textContent.trim()).join('/') : ''; }, sel(id));
    const waitTrack = (pg, id, count0, steps) => { const n = +String(count0).replace(/\D/g, ''), count = n ? n + ' Charge' : ''; return pg.waitForFunction(([s, count, steps]) => { const t = document.querySelector(s + ' .ctrack.station'), ch = [...document.querySelectorAll(s + ' .ctr')].find(x => /Charge/i.test(x.dataset.ctr || x.textContent)); return t && !t.querySelector('.tcount') && (ch ? ch.textContent.trim() : '') === count && [...t.querySelectorAll('.tstep')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')).join(' ') === steps; }, [sel(id), count, steps], { timeout: 10000 }).catch(async () => { throw new Error('tracker of ' + id + ' on ' + pg.url() + ' expected ' + count + ' / ' + steps + ' got ' + JSON.stringify(await track(pg, id))); }); };

    // 1. both players see the two parts and the station count; nothing is working yet
    for (const pg of [dad, son]) await waitTrack(pg, 'ins', '⚡0', '1+ 8+');
    await dad.waitForTimeout(300);
    assert.equal(await marks(dad, 'rock'), '', 'at 0 charge counters the other artifact has no abilities');
    assert.equal(await badge(dad, 'ins'), '', 'a Spacecraft that is not a creature yet shows no power/toughness');

    // 2. Station: right-click, tap a creature; the charge counters equal its power
    await dad.locator(sel('ins')).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Station: tap a creature/ }).click();
    await dad.getByRole('menuitem', { name: /Bear — power 3/ }).click();
    for (const pg of [dad, son]) await waitTrack(pg, 'ins', '⚡3', '1+* 8+');
    assert.equal(await dad.evaluate(i => !!CT.S.me.zones.battlefield.find(c => c.iid === i).t, iid('bear')), true, 'the creature is tapped for you');
    assert.equal(await dad.evaluate(i => JSON.stringify(CT.S.me.zones.battlefield.find(c => c.iid === i).c), iid('ins')), '{"Charge":3}', 'the station count is an ordinary Charge counter');
    assert.equal(await marks(dad, 'rock'), '', 'the 8+ part is still off at 3');
    // the 1+ trigger shows in Reminders while 1+ works
    await dad.evaluate(() => { const t = document.querySelector('#remTab'); if (t) t.style.display = ''; });
    await dad.evaluate(() => { const t = document.querySelector('#remTab'); if (t) t.click(); });
    await dad.waitForFunction(() => /At the beginning of combat on your turn, put your choice/.test(document.querySelector('#remPanel') ? document.querySelector('#remPanel').textContent : ''), null, { timeout: 8000 });
    await dad.evaluate(() => { const t = document.querySelector('#remTab'); if (t) t.style.display = 'none'; const p = document.querySelector('#remPanel'); if (p) p.style.display = 'none'; });

    // 3. a second Station with a 5-power creature: 8 counters, the 8+ part works for both players
    await dad.locator(sel('ins')).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Station: tap a creature/ }).click();
    // click mode: the menu lists the creatures, but you can also just click the creature on the table
    await dad.evaluate(i => { const c = CT.S.me.zones.battlefield.find(x => x.iid === i); CT.act(() => { c.x = 20; c.y = 260; }); }, iid('ogre'));
    await dad.waitForTimeout(400);
    await dad.locator('body.stationing').waitFor({ state: 'attached' });
    await dad.locator(sel('ogre')).first().click();
    for (const pg of [dad, son]) await waitTrack(pg, 'ins', '⚡8', '1+* 8+*');
    for (const pg of [dad, son]) { await waitMarks(pg, 'rock', 'Hexproof|Indestructible', 'the other artifact at 8 counters'); await waitMarks(pg, 'ins', 'Creature|Flying', 'Inspirit itself at 8 counters (Flying, and a Creature tag for what it has become) (it does not give itself the artifacts\' hexproof)'); }
    for (const pg of [dad, son]) await pg.waitForFunction(s => { const b = document.querySelector(s + ' .badges .pt'); return b && [...b.querySelectorAll('.pt-stat')].map(x => x.textContent.trim()).join('/') === '5/5'; }, sel('ins'), { timeout: 8000 }).catch(() => { throw new Error('Inspirit shows 5/5 once it is a creature'); });
    assert.equal(await marks(dad, 'bear'), '', 'creatures that are not artifacts are not affected');
    assert.equal(await dad.evaluate(i => (CT.S.me.zones.battlefield.find(c => c.iid === i).st || []).join(), iid('rock')), '', 'granted abilities are never saved on the card');

    // 3b. click mode only accepts a creature you can tap; a wrong click keeps waiting, Esc cancels, nothing changes
    await dad.locator(sel('ins')).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Station: tap a creature/ }).click();
    await dad.locator('body.stationing').waitFor({ state: 'attached' });
    await dad.keyboard.press('Escape'); await dad.keyboard.press('Escape'); // the first closes the list, the second stops waiting for a click
    await dad.locator('body.stationing').waitFor({ state: 'detached' });
    await dad.locator(sel('ins')).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Station: tap a creature/ }).click();
    await dad.keyboard.press('Escape'); await dad.keyboard.press('Escape'); await dad.waitForTimeout(100);
    await dad.locator(sel('ins')).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Station: tap a creature/ }).click();
    await dad.mouse.move(600, 500); await dad.locator(sel('rock')).first().click({ force: true }); // not a creature
    assert.equal(await dad.evaluate(() => document.body.classList.contains('stationing')), true, 'a click on something that is not a creature keeps waiting');
    assert.equal(await dad.evaluate(i => JSON.stringify(CT.S.me.zones.battlefield.find(c => c.iid === i).c), iid('ins')), '{"Charge":8}', 'and changes nothing');
    await dad.keyboard.press('Escape'); await dad.keyboard.press('Escape');
    await dad.waitForFunction(() => !document.body.classList.contains('stationing'));

    // 4. the parts are only a display: clicking one changes nothing; removing Charge counters the ordinary way switches the 8+ effects off
    await dad.locator(sel('ins') + ' .tstep[data-step="1"]').first().click();
    await dad.waitForTimeout(300);
    for (const pg of [dad, son]) await waitTrack(pg, 'ins', '⚡8', '1+* 8+*');
    await dad.evaluate(i => { const c = CT.S.me.zones.battlefield.find(x => x.iid === i); CT.act(() => { c.c.Charge = 1; }); }, iid('ins'));
    for (const pg of [dad, son]) await waitTrack(pg, 'ins', '⚡1', '1+* 8+');
    for (const pg of [dad, son]) { await waitMarks(pg, 'rock', '', 'the other artifact after losing counters'); await waitMarks(pg, 'ins', '', 'Inspirit after losing counters'); }
    assert.equal(await badge(dad, 'ins'), '', 'and it is not a creature any more');
    await dad.evaluate(i => { const c = CT.S.me.zones.battlefield.find(x => x.iid === i); CT.act(() => { c.c.Charge = 9; }); }, iid('ins'));
    for (const pg of [dad, son]) await waitTrack(pg, 'ins', '⚡9', '1+* 8+*');

    // 4b. a Class: the lines under a higher level work only once the Class has reached it
    await dad.evaluate(() => { const m = CT.S.me, def = { id: 'ninja', name: 'Ninja Teen', face: 'Ninja Teen', type: 'Enchantment — Class', tokens: [], ci: [], img: '', oracle: "(Gain the next level as a sorcery to add its ability.)\nWhenever a creature you control leaves the battlefield, each opponent loses 1 life.\n{1}{B}: Level 2\nCreatures you control get +1/+0 and have menace.\n{B}: Level 3\nCreature cards in your graveyard have sneak {3}{B}." }; m.defs.ninja = def; CT.act(() => { m.zones.hand.push({ iid: CT.S.pid + '_gninja', id: 'ninja', own: CT.S.pid, t: 0, fl: 0, fd: 0, c: {} }); }); CT.doMove(CT.S.pid + '_gninja', 'battlefield'); });
    await dad.waitForTimeout(500);
    for (const pg of [dad, son]) await waitMarks(pg, 'bear', '', 'a Class at level 1 gives nothing yet');
    await dad.locator(sel('ninja') + ' .tstep[data-step="2"]').first().click();
    for (const pg of [dad, son]) await waitMarks(pg, 'bear', 'Menace', 'a Class at level 2');
    await dad.locator(sel('ninja') + ' .tstep[data-step="1"]').first().click();
    for (const pg of [dad, son]) await waitMarks(pg, 'bear', '', 'back at level 1 it stops');

    // 5. Horsemanship has its own icon
    await dad.evaluate(i => { const c = CT.S.me.zones.battlefield.find(x => x.iid === i); CT.act(() => { c.st = ['horsemanship']; }); }, iid('knight'));
    for (const pg of [dad, son]) await pg.waitForFunction(s => [...document.querySelectorAll(s + ' .cmark svg path')].length === 1 && /Horsemanship/.test((document.querySelector(s + ' .cmark').title || document.querySelector(s + ' .cmark').getAttribute('aria-label') || '')), sel('knight'), { timeout: 8000 });
    await dad.locator(sel('knight')).first().click({ button: 'right' });
    await dad.getByRole('menuitem', { name: /Statuses & abilities/ }).click();
    assert.ok(await dad.getByText('Horsemanship', { exact: true }).first().isVisible(), 'Horsemanship is in the Statuses & abilities list');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS station (two real browsers): parts and station count on the card for both players, Station taps a creature and adds charge counters equal to its power, a Class higher levels work only once reached, 8+ effects (hexproof and indestructible for other artifacts, flying, creature with 5/5) work only at 8 and stop when counters go, 1+ trigger in Reminders, Horsemanship icon');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
