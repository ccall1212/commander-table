/* Real Chrome tests of the Jumpstart overlays, including the manual table.
 * Run with NODE_PATH pointing at Playwright and CT_CHROMIUM set if needed. */
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {installScryfallStub}=require('./jumpstart-scryfall-stub.cjs');
const file=name=>pathToFileURL(path.resolve(__dirname,'..',name+'.html')).href;
const overlay='.js-shatter,.js-fx-surface,.jf-card,.jf-flight,.jf-result';
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CT_CHROMIUM || '/usr/bin/chromium'});
  const errors=[];
  try {
    const context=await browser.newContext({offline:true,viewport:{width:1366,height:768},reducedMotion:'no-preference'});
    const p=await context.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if (/^https?:/.test(r.url())) errors.push(r.url());});
    await p.addInitScript(()=>{
      let seed=123;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    });
    await p.goto(file('duel')+'?help=guided');
    const click=sel=>p.locator(sel).first().click();
    const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ct.offline.duel.1'))?.state);
    await click('#startDuel');
    assert.ok(await p.locator('.jf-flight').count()>0);
    assert.equal(await p.locator('.jf-flight [data-id],.jf-card [data-do]').count(),0);
    await click('.duel-suggest');
    await p.locator('.js-fx-surface').waitFor({state:'attached'});
    await click('[data-do=undo]');
    assert.equal(await p.locator(overlay).count(),0);
    assert.equal((await saved()).players[0].lands.length,0);
    await click('[data-do=settings]');
    assert.equal(await p.isChecked('#effectSound'),false);
    await p.check('#effectSound');
    await p.selectOption('#effectSpeed','quick');
    await p.keyboard.press('Escape');
    await p.reload();
    await click('[data-do=resume]');
    assert.equal(await p.locator('body').getAttribute('data-duel-speed'),'quick');
    await click('[data-do=settings]');
    assert.equal(await p.isChecked('#effectSound'),true);
    await p.uncheck('#effectSound');
    await p.selectOption('#effectSpeed','full');
    await p.keyboard.press('Escape');
    // No delays between decisions. A new scene may interrupt an older one.
    for(let i=0;i<50;i++) {
      const s=await saved();
      if (s.phase==='tricks' && await p.evaluate(()=>CTDuel.previewCombat(JSON.parse(localStorage.getItem('ct.offline.duel.1')).state).lost.flat().length===2)) break;
      await p.evaluate(()=>document.querySelector('.duel-suggest').click());
    }
    const before=await saved();
    assert.equal(before.phase,'tricks');
    await p.evaluate(()=>document.querySelector('.duel-suggest').click());
    const shards=p.locator('.js-shard');
    assert.equal(await p.locator('.js-shatter').count(),2,JSON.stringify([before.turn,before.phase,errors,(await saved())?.log.slice(-5)]));
    assert.ok(await shards.count()>=20);
    assert.ok(await shards.evaluateAll(list=>list.every(el=>el.style.clipPath.startsWith('polygon(') &&
      el.querySelector('.duel-art') && el.closest('[inert][aria-hidden=true]'))));
    assert.equal(await p.locator('.js-shatter [data-do],.js-shatter [data-id]').count(),0);
    await click('[data-do=undo]');
    assert.deepEqual(await saved(),before);
    assert.equal(await p.locator(overlay).count(),0);
    await p.emulateMedia({reducedMotion:'reduce'});
    await click('.duel-suggest');
    const plain=await saved();
    assert.equal(await p.locator(overlay).count(),0);
    await click('[data-do=undo]');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await click('[data-do=settings]');
    await p.selectOption('#effectSpeed','off');
    await p.keyboard.press('Escape');
    await click('.duel-suggest');
    assert.equal(await p.locator(overlay).count(),0);
    assert.deepEqual(await saved(),plain);
    await click('[data-do=undo]');
    await click('[data-do=settings]');
    await p.selectOption('#effectSpeed','full');
    await p.keyboard.press('Escape');
    await click('.duel-suggest');
    await p.waitForFunction(sel=>!document.querySelector(sel),overlay);
    assert.deepEqual(await saved(),plain);
    console.log('PASS offline deal, spells, shattering, quick, off, reduced motion, cleanup and undo');
    await context.close();

    const table=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
    table.on('pageerror',e=>errors.push(e.message));
    table.setDefaultTimeout(10000);
    await installScryfallStub(table.context());
    await table.route('https://cards.scryfall.io/**',r=>r.abort());
    await table.goto(process.env.CT_TEST_URL?.replace(/index\.html(?=$|[?#])/,'jumpstart.html') || file('jumpstart'));
    assert.equal(await table.evaluate(()=>!!window.CTJumpFX),false);
    await table.click('#jumpBtn');
    await table.click('#packMatch'); await table.click('[data-pair="0"]');
    await table.selectOption('#packTips','hints');
    await table.click('#packUse');
    await table.waitForSelector('#game.jump-table');
    await table.waitForSelector('#jumpHint');
    await table.waitForFunction(()=>window.CTJumpFX && CT.S.me.zones.hand.length>0);
    const id=await table.evaluate(()=>CT.S.me.zones.hand[0].iid);
    const move=async zone=>{
      await table.evaluate(([id,z])=>CT.doMove(id,z),[id,zone]);
      await table.waitForFunction(([id,z])=>CT.S.me.zones[z].some(c=>c.iid===id),[id,zone]);
      await table.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    };
    await move('battlefield');
    await table.locator('.js-fx-surface').waitFor({state:'attached'});
    // The fixture has no printed card text. Add two markers through the table,
    // then check both the Jumpstart cues and the normal table fallback.
    await table.evaluate(()=>CT.act(()=>{CT.S.me.zones.battlefield[0].st=['deathtouch','flying'];}));
    const icon=label=>table.locator('#myBf .cstat .ability[aria-label="'+label+'"]').first();
    const color=label=>icon(label).evaluate(el=>getComputedStyle(el).color);
    const animation=label=>icon(label).evaluate(el=>getComputedStyle(el.querySelector('svg')).animationName);
    await icon('Flying').hover();
    assert.equal(await color('Flying'),'rgb(118, 230, 255)');
    assert.equal(await color('Deathtouch'),'rgb(178, 247, 101)');
    assert.equal(await animation('Flying'),'ja-soar');
    assert.equal(await animation('Deathtouch'),'ja-venom');
    await table.evaluate(()=>CTPrefs.set('animations','minimal'));
    assert.equal(await animation('Flying'),'none');
    await table.evaluate(()=>CTPrefs.set('animations','full'));
    await table.mouse.move(0,0);
    await move('exile');
    assert.equal(await table.locator('.js-shatter').count(),0);
    await move('battlefield');
    await move('graveyard');
    await table.locator('.js-shatter').waitFor({state:'attached'});
    assert.equal(await table.locator('.js-shatter').count(),1);
    await table.evaluate(()=>CTPrefs.set('animations','minimal'));
    await move('battlefield');
    await move('graveyard');
    assert.equal(await table.locator(overlay).count(),0);
    // Switch out of Jumpstart before rendering again. A normal render derives
    // the table class from S.jumpstart, including when a setting changes.
    await table.evaluate(()=>{CT.S.jumpstart=null; CTPrefs.set('animations','full');});
    await move('battlefield');
    await table.evaluate(()=>CT.act(()=>{CT.S.me.zones.battlefield[0].st=['flying'];}));
    await icon('Flying').hover();
    assert.equal(await table.evaluate(()=>!!CTJumpFX.enabled()),false);
    assert.notEqual(await color('Flying'),'rgb(118, 230, 255)');
    assert.equal(await animation('Flying'),'none');
    assert.deepEqual(errors,[]);
    console.log('PASS full table • Jumpstart-only observer, public graveyard vs exile, motion preferences');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
