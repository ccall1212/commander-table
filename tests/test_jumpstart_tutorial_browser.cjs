/* Real-browser walkthrough of the whole staged "Learn to play" lesson (page on 8107, Scryfall answered by a stand-in). A person-like run: it opens the Learn area,
 * picks White, then does what each tip asks with real clicks, double-clicks and key presses, and checks that the lesson advances after each real action, through all
 * four lessons to "You know how to play!". It also checks the seven-step row follows the lesson, the shadow shows for a drag, the highlight is not gold, the stand-in opponent
 * passes its own turns, an arrow and the opponent's life work, Skip all tips, and that the finish tip's button opens the pick-two-packs screen. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { installScryfallStub } = require('./jumpstart-scryfall-stub.cjs');
const BASE = process.env.CT_TEST_URL?.replace(/index\.html(?=$|[?#])/,'jumpstart.html') || 'http://127.0.0.1:8107/jumpstart.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await installScryfallStub(ctx);
    const page = await ctx.newPage(); page.setDefaultTimeout(20000);
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE);
    const start = async () => { await page.locator('#learnBtn').click(); await page.locator('.learn-deck[data-starter="white"]').click(); };
    await start();
    const stepId = () => page.evaluate(() => (window.CTTutorial && CTTutorial.active()) ? CTTutorial.STEPS[CTTutorial._stepIndex()].id : '');
    const waitStep = async id => { await page.waitForFunction(i => window.CTTutorial && CTTutorial.active() && CTTutorial.STEPS[CTTutorial._stepIndex()].id === i, id, { timeout: 20000 }); };
    const ring = () => page.locator('.tut-ring');
    const settle = async () => { await ring().first().waitFor(); await page.waitForTimeout(700); }; // a person needs a moment to read the tip; cards also finish moving
    const snap = () => page.evaluate(() => CT.learnSnapshot());
    const seen = new Set();
    const next = async id => { await page.locator('[data-tut="next"]').click(); };
    await waitStep('welcome');
    assert.equal((await snap()).started, true, 'the table started by itself');
    // The highlight is not gold (gold is the game's own area highlight), and the seven turn steps are shown.
    await page.locator('#tutorialTip .tut-phases').waitFor();
    const ringColor = await page.evaluate(() => getComputedStyle(document.querySelector('.tut-ring')).outlineColor);
    assert.ok(ringColor === 'rgb(53, 208, 255)', 'the lesson highlight is cyan, not gold: ' + ringColor);
    assert.deepEqual(await page.locator('#tutorialTip .tut-phase').allInnerTexts(), ['Untap', 'Upkeep', 'Draw', 'Main 1', 'Combat', 'Main 2', 'End']);
    const lessonOf = async () => (await page.locator('#tutorialTip .tut-count').innerText());
    assert.ok(/Lesson 1 of 4/.test(await lessonOf()));

    for (let n = 0; n < 80; n++) {
      const id = await stepId();
      if (!id) break;
      if (seen.has(id) && id !== 'finish') { /* a step may be shown once only */ assert.fail('step shown twice: ' + id); }
      seen.add(id);
      const step = await page.evaluate(i => { const s = CTTutorial.STEPS.find(x => x.id === i); return { kind: s.kind, phase: s.phase }; }, id);
      // The seven-step row lights the step's phase (or nothing for the intro).
      const lit = await page.locator('#tutorialTip .tut-phase.on').allInnerTexts();
      assert.equal(lit.length, step.phase >= 0 ? 1 : 0, id + ': phase row');
      if (id === 'finish') break;
      if (step.kind === 'info') { await page.locator('[data-tut="next"]').click(); }
      else if (id === 'land1' || id === 'land2' || id === 'cast') {
        await settle();
        if (id !== 'land2') assert.equal(await page.locator('.tut-ghost:not([hidden])').count(), 1, id + ': the shadow shows for a drag');
        assert.equal(await page.locator('.tut-ghost [data-iid]').count(), 0, 'the shadow is not a real card');
        await ring().first().dblclick();
      }
      else if (id === 'pay') {
        const ids = (await snap()).paymentIids;
        assert.ok(ids.length);
        for (const iid of ids) await page.locator(`.card[data-iid="${iid}"]:visible`).first().click();
      }
      else if (id === 'tap1') { await settle(); await ring().first().click(); }
      else if (id === 'pass1' || id === 'pass2') { await page.locator('[data-a="pass"]').click(); }
      else if (id === 'untap2' || id === 'untap3') { await page.locator('[data-a="untapall"]').click(); }
      else if (id === 'draw2' || id === 'draw3') { await page.locator('#myZones [data-pile="library"]').click(); }
      else if (id === 'attack') { await settle(); await ring().first().click(); }
      else if (id === 'arrow') {
        await settle();
        assert.equal(await page.locator('.tut-ghost:not([hidden])').count(), 1, 'the shadow shows how to aim the arrow');
        // Aiming an arrow does not move the card: the shadow is a drawn arrow, never a copy of the creature.
        assert.equal(await page.locator('.tut-ghost.arrow .tut-arrow').count(), 1, 'the arrow step shows an arrow');
        assert.equal(await page.locator('.tut-ghost .card').count(), 0, 'the arrow step does not drag a card');
        const len = await page.evaluate(() => parseInt(getComputedStyle(document.querySelector('.tut-ghost')).getPropertyValue('--len'), 10));
        assert.ok(len > 40, 'the drawn arrow reaches toward the opponent (' + len + 'px)');
        const iid = (await snap()).bfCreatureIid;
        await page.locator(`.card[data-iid="${iid}"]`).first().hover(); await page.keyboard.press('w');
        await page.locator('.opp[data-opp="standin"]').first().click();
      }
      else if (id === 'damage') { await settle(); await page.locator('.opp[data-opp="standin"] [data-a="olife"][data-d="-1"]').first().click(); }
      else if (id === 'graveyard') { await settle(); await ring().first().hover(); await page.keyboard.press('g'); }
      else assert.fail('the test does not know the step ' + id);
      try { await page.waitForFunction(i => !window.CTTutorial || !CTTutorial.active() || CTTutorial.STEPS[CTTutorial._stepIndex()].id !== i, id, { timeout: 12000 }); }
      catch (e) { assert.fail('stuck on step ' + id + ' with ' + JSON.stringify(await snap())); }
    }
    assert.equal(await stepId(), 'finish', 'reached the last tip; steps seen: ' + [...seen].join(','));
    for (const must of ['land1', 'tap1', 'pass1', 'untap2', 'draw2', 'land2', 'pay', 'cast', 'sick', 'pass2', 'draw3', 'attack', 'arrow', 'damage', 'graveyard']) assert.ok(seen.has(must), 'the lesson showed ' + must);
    const end = await snap();
    assert.equal(end.oppLife, 19, 'the stand-in lost a life from the damage step');
    assert.equal(end.graveyard, 1, 'a card is in the graveyard');
    assert.ok(end.turnSeq >= 5, 'the stand-in passed its own turns back (turn counter ' + end.turnSeq + ')');
    assert.ok(/Lesson 4 of 4/.test(await lessonOf()));
    assert.equal(await page.locator('#tutorialTip [data-tut="packs"]').count(), 1, 'the last tip offers the Jumpstart game');
    // The finish tip's button leaves to the start screen and opens the picker.
    await page.locator('[data-tut="packs"]').click();
    await page.locator('.pack-picker').waitFor({ state: 'visible', timeout: 20000 });
    assert.equal(await page.locator('#tutorialTip').count(), 0, 'the tip is gone');
    assert.equal(await page.locator('.tut-ghost').count(), 0, 'and the shadow');
    await page.keyboard.press('Escape');

    // Skip all tips: a second lesson, ended at the first tip.
    await start();
    await waitStep('welcome');
    await page.locator('[data-tut="skipall"]').click();
    assert.equal(await page.locator('#tutorialTip').count(), 0, 'Skip all tips removes the tip');
    assert.equal(await page.locator('.tut-ring').count(), 0, 'and the ring');
    assert.equal((await snap()).started, true, 'the game itself carries on');
    assert.equal(await page.evaluate(() => Deck.list().length), 0, 'nothing was added to Saved decks');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS tutorial: all four lessons advance after real actions, the turn-step row and shadow work, the stand-in passes its turns, Skip all tips works, and the end opens the pack picker');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
