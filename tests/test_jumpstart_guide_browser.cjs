/* Browser checks for definitions, combat practice and the three help settings.
 * Set CT_TEST_URL to jumpstart.html. All card lookups use local fixtures. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { installScryfallStub } = require('./jumpstart-scryfall-stub.cjs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion:'no-preference' });
    const errors = [];
    p.setDefaultTimeout(9000);
    p.on('pageerror', e => errors.push(e.message));
    await installScryfallStub(p.context());
    await p.route('https://cards.scryfall.io/**', r => r.abort());
    const click = s => p.locator(s).first().click();
    const esc = () => p.keyboard.press('Escape');
    const option = (id, value) => p.selectOption('#' + id, value);
    const hint = s => p.waitForFunction(text => {
      const el = document.querySelector('#jumpHint');
      return !el.hidden && el.innerText.includes(text);
    }, s);
    await p.goto(process.env.CT_TEST_URL?.replace(/index\.html(?=$|[?#])/,'jumpstart.html') || 'http://127.0.0.1:8107/jumpstart.html');
    await click('#jumpBtn');
    await p.locator('.js-colors [data-term="blue"]').hover();
    await p.waitForSelector('.js-definition[aria-label="Blue"]');
    await p.locator('.js-definition [data-term="control"]').first().hover();
    await p.waitForSelector('.js-definition[aria-label="Control"]');
    await esc(); await esc();
    await click('.js-colors [data-term="green"]');
    await click('.js-definition [data-term="landfall"]');
    await click('[data-landfall]');
    assert.equal(await p.locator('.pack-tile').count(), 4);
    await click('#packMatch'); await click('[data-pair="0"]');
    assert.match(await p.locator('#packSummary').innerText(), /40 cards · 16 lands/);
    await p.fill('#packFind', 'deathtouch');
    assert.ok(await p.locator('[data-pack="learn_venom"]').isVisible());
    await option('packTips', 'hints');
    const offline = new URL(await p.locator('#packComputer').evaluate(a => a.href));
    assert.equal(offline.searchParams.get('help'),'hints');
    assert.equal(offline.searchParams.get('packs'),'learn_watch,learn_canopy');
    await click('#packUse');
    await hint('first');
    assert.equal(await p.evaluate(() => CT.S.table.openingMode), 'london');
    await click('#jumpGuide');
    await click('[data-skill="deathtouch"]');
    await click('[data-answer="0"]'); await p.waitForSelector('.js-quiz .wrong');
    await click('[data-answer="1"]'); await p.waitForSelector('.js-quiz .correct');
    assert.match(await p.locator('.js-progress').innerText(), /1 of 10/);
    await click('[data-pane="combat"]');
    await p.waitForFunction(()=>!!window.CTJumpFX);
    const practiceEffects='.js-soaring,.js-venom,.js-surplus,.js-charm';
    for (const [id, totals] of Object.entries({
      flying:[16,20,16], deathtouch:[20,20,18], trample:[16,19,14], lifelink:[20,20,18],
      'first-strike':[20,20,18], 'double-strike':[20,20,18], haste:[20,20,19],
      vigilance:[20,20,19], menace:[17,20,17], reach:[18,20,18], flash:[20,20,18]
    })) {
      await click('[data-case="' + id + '"]');
      for (const [i, life] of totals.entries()) {
        await click('[data-block="' + i + '"]');
        assert.equal(await p.locator('.js-result b').innerText(), '20 → ' + life + ' life');
        const flying=id==='flying' || id==='reach';
        assert.equal(await p.locator('.js-soaring').count(), Number(flying));
        const cues=await p.locator('.js-charm').evaluateAll(nodes=>nodes.map(el=>el.dataset.cue));
        const expected=id==='double-strike' && i>0 ? ['strike','strike'] :
          id.endsWith('-strike') ? ['strike'] : flying && i===1 ? ['reach'] :
          ['lifelink','haste','vigilance','menace'].includes(id) || (id==='flash' && !i) ? [id] : [];
        assert.deepEqual(cues,expected,id+' #'+i);
        assert.equal(await p.locator('.js-venom').count(), Number(id==='deathtouch' && i<2));
        if (id==='lifelink') assert.match(await p.locator('.js-demo-owner').innerText(),/20 → 22/);
        if (id==='trample' && i<2) assert.equal(await p.locator('.js-surplus').textContent(), 'Trample −'+(20-life));
        else assert.equal(await p.locator('.js-surplus').count(),0);
      }
    }
    await click('[data-case="trample"]');
    await p.emulateMedia({reducedMotion:'reduce'});
    await click('[data-block="0"]');
    assert.equal(await p.locator(practiceEffects).count(),0);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await click('[data-block="0"]');
    assert.equal(await p.locator('.js-surplus').count(),1);
    assert.equal(await p.evaluate(() => CT.S.me.life), 20);
    await click('[data-pane="words"]');
    await p.waitForSelector(practiceEffects,{state:'detached'});
    await p.fill('.js-words input', 'landfall');
    assert.ok(await p.locator('.js-vocab [data-term="landfall"]').isVisible());
    await option('tableHelp', 'free');
    await p.waitForSelector('#jumpHint', { state: 'hidden' });
    await click('#jumpGuide');
    await option('tableHelp', 'guided');
    await p.getByRole('button', { name: 'Restart lesson', exact: true }).last().click();
    await p.waitForSelector('#tutorialTip');
    const hand = () => p.evaluate(() => CT.S.me.zones.hand.map(c => c.iid));
    const guided = await hand();
    await click('#jumpGuide');
    await option('tableHelp', 'hints');
    await hint('Skip your first draw');
    assert.deepEqual(await hand(), guided, 'switching off the lesson preserves the hand');
    assert.equal(await p.locator('#tutorialTip').count(), 0);
    const ids = await p.evaluate(() => CT.S.me.zones.hand.filter(c => /Land/.test(CT.S.me.defs[c.id].type)).map(c => c.iid));
    for (const id of ids.slice(0, 2)) {
      await p.locator('#myHand .card[data-iid="' + id + '"]').dblclick();
      await p.waitForTimeout(500);
    }
    await hint('Two new lands');
    await click('[data-a="undo"]');
    await hint('Land played');
    await click('[data-a="pass"]');
    await hint('Remember your draw');
    await click('[data-a="jumphide"]');
    await p.waitForSelector('#jumpHint', { state: 'hidden' });
    await p.reload();
    await p.waitForFunction(() => CT.S.standIn && CT.S.table.started);
    await click('#jumpGuide');
    assert.equal(await p.locator('#tableHelp').inputValue(), 'free');
    assert.match(await p.locator('.js-progress').innerText(), /1 of 10/);
    await esc();
    const before = await p.evaluate(() => CT.S.table.turnSeq);
    await click('[data-a="pass"]');
    await p.waitForFunction(n => CT.S.table.turnSeq >= n + 2, before);
    await p.setViewportSize({ width: 390, height: 844 });
    assert.ok((await p.locator('#mine').boundingBox()).width >= 375, 'the player board fits narrow screens');
    assert.deepEqual(errors, []);
    console.log('PASS Jumpstart guide, linked terms, combat choices, help levels, Undo and reloading a practice game');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
