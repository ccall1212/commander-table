// A full practice game launched from the extracted folder while Chrome is offline.
'use strict';
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true });
  const errors = [], requests = [];
  try {
    const p = await browser.newPage({ viewport:{ width:1366, height:768 }, reducedMotion:'reduce', offline:true });
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => errors.push(e.message));
    p.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });
    p.on('websocket', s => requests.push(s.url()));
    p.on('requestfailed', r => errors.push(r.url()));
    const click = s => p.locator(s).first().click();
    const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('ct.offline.duel.1'))?.state);
    const shot = async name => {
      if (!process.env.CT_DUEL_SHOTS) return;
      await p.mouse.move(2, 2);
      await p.screenshot({path:path.join(process.env.CT_DUEL_SHOTS, 'jumpstart-' + name + '.jpg'),quality:90});
    };
    await p.addInitScript(() => {
      let seed = 123;
      Math.random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
    });
    await p.goto(pathToFileURL(path.resolve(__dirname,'../duel.html')).href);
    assert.equal(await p.locator('.duel-packs article').count(),10);
    assert.equal(await p.locator('#pair button').count(),2);
    await shot('computer');
    await click('[data-term="green"]');
    await click('.js-definition [data-term="landfall"]');
    assert.equal(await p.locator('.js-definition').count(),2);
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
    await click('[data-do="list"]');
    await click('.duel-catalog summary');
    assert.ok(await p.locator('.duel-catalog details[open] .duel-facts').isVisible());
    await p.keyboard.press('Escape');
    await click('#terms');
    await p.locator('input[type=search]').fill('deathtouch');
    await p.locator('.js-vocab [data-term="deathtouch"]').waitFor();
    await p.keyboard.press('Escape');
    await p.selectOption('#coaching','guided');
    await click('#startDuel');
    const opening = await saved();
    assert.equal(opening.players[0].hand.length,7);
    assert.equal(await p.locator('.rival .duel-hand .w-cardback').count(),7);
    assert.equal(await p.locator('.rival .duel-hand [data-id]').count(),0);
    const commanderLook = () => p.evaluate(() => localStorage.getItem('ct.appearance'));
    const before = await commanderLook();
    await click('[data-do=settings]');
    await click('[data-appearance-id="into-nature"]');
    await click('[data-appearance-id="tree-of-life"]');
    await p.keyboard.press('Escape');
    assert.equal(await commanderLook(),before);
    for (const layout of ['grid','stage','side']) {
      await click('[data-do=layout][data-value='+layout+']');
      assert.equal(await p.locator('.duel-play').getAttribute('data-layout'),layout);
      assert.ok(await p.locator('.duel-field').evaluateAll(els=>els.every(el=>el.clientHeight>=el.scrollHeight-1)));
    }
    await click('[data-do=fold]');
    assert.equal(await p.locator('.home .duel-hand [data-id]').count(),0);
    assert.equal(await p.locator('.duel-suggest').count(),0);
    await click('[data-do=fold]');
    await click('.rival [data-do=library]');
    assert.match(await p.locator('.offline-pop').innerText(), /33 cards remain/);
    await p.keyboard.press('Escape');
    assert.deepEqual(await saved(), opening);
    const land = p.locator('.duel-card.suggest [data-do=card]');
    await land.dragTo(p.locator('.home .mana'));
    assert.equal((await saved()).players[0].lands.length,1);
    await p.keyboard.press('Control+z');
    assert.deepEqual(await saved(),opening);
    await land.click();
    assert.equal((await saved()).players[0].lands.length,1);
    await click('[data-do=undo]');
    assert.equal((await saved()).players[0].lands.length,0);
    await click('.duel-suggest');
    await p.reload();
    await click('#startDuel');
    await p.locator('.w-confirm-text').waitFor();
    await p.keyboard.press('Escape');
    await click('[data-do=resume]');
    assert.equal((await saved()).players[0].lands.length,1);
    assert.match(await p.locator('.home').getAttribute('style'),/into-nature/);
    assert.match(await p.locator('.rival .duel-hand').innerHTML(),/tree-of-life/);
    await click('.home .duel-hand .land .duel-info');
    assert.match(await p.locator('.offline-pop').innerText(), /already played a land/);
    await p.keyboard.press('Escape');
    await p.selectOption('#coaching','free');
    assert.equal(await p.locator('.duel-suggest').count(),0);
    await p.selectOption('#coaching','guided');
    await p.setViewportSize({width:390,height:844});
    assert.ok(await p.locator('.duel-board').evaluate(el=>el.scrollWidth <= el.clientWidth));
    await click('.home .mana .rlabel');
    await p.locator('.offline-pop .duel-facts').waitFor();
    await p.keyboard.press('Escape');
    await click('.home .duel-hand .duel-info');
    await p.locator('.offline-pop .duel-facts').waitFor();
    await p.keyboard.press('Escape');
    await p.setViewportSize({width:1366,height:768});
    let combat = false, inspected = false;
    for (let count=0;count<500;count++) {
      const state = await saved();
      if (!state) break;
      const spell = p.locator('.duel-hand .duel-card.legal:not(.land) .duel-face').first();
      if (!inspected && await spell.count()) {
        await spell.hover();
        assert.match(await p.locator('#inspection').innerText(), /Auto-pay/);
        assert.ok(await p.locator('.home .mana .paying').count() > 0);
        await p.locator('#inspection [data-term]').first().hover();
        await p.locator('.js-definition').waitFor();
        await p.keyboard.press('Escape');
        await p.keyboard.press('Escape');
        assert.deepEqual(await saved(), state);
        inspected = true;
      }
      if (state.phase === 'tricks' && !combat && state.turn > 3) {
        await p.locator('.duel-links path').first().waitFor({state:'attached'});
        await shot('duel');
        await click('[data-do=forecast]');
        assert.match(await p.locator('.offline-pop').innerText(), /How damage works out/);
        await p.keyboard.press('Escape');
        assert.deepEqual(await saved(),state);
        combat = true;
      }
      // Exercise the public UI, including inspecting wounded creatures.
      await p.evaluate(() => {
        for (const card of document.querySelectorAll('.duel-field [data-do=card]')) card.dispatchEvent(new Event('pointerover',{bubbles:true}));
        document.querySelector('.duel-suggest').click();
      });
    }
    assert.equal(await saved(),undefined);
    assert.ok(combat && inspected);
    assert.match(await p.locator('.duel-step').innerText(), /match complete/i);
    await click('[data-do=log]');
    assert.match(await p.locator('.offline-pop').innerText(), /Computer casts/);
    await p.keyboard.press('Escape');
    await click('[data-do=start]');
    assert.equal((await saved()).turn,1);
    // Let the rematch finish loading its local artwork before navigating away.
    await p.evaluate(() => Promise.all([...document.querySelectorAll('.duel-art')].map(el => {
      const img = new Image();
      img.src = getComputedStyle(el).backgroundImage.slice(5,-2);
      return img.decode();
    })));
    await p.goto(pathToFileURL(path.resolve(__dirname,'../duel.html')).href+'?help=free&packs=learn_venom,learn_wings');
    assert.equal(await p.locator('#coaching').inputValue(),'free');
    assert.match(await p.locator('#pair').innerText(),/Venom/);
    assert.match(await p.locator('#pair').innerText(),/Cloud Wings/);
    assert.deepEqual(errors,[]);
    assert.deepEqual(requests,[]);
    console.log('PASS offline browser • layouts, private hands, local appearance, drag, glossary, payment and combat previews, undo, save, resume, complete guided game, rematch, zero remote requests');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
