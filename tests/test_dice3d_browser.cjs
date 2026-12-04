/* Real-browser check of the 3D d20 (js/dice3d.js) in the roll for first player and the Dice pop-up.
 * Needs the page on 8107. WebGL is software-drawn in this test browser, so it runs with a few extra switches.
 *  - New look, full animations: each roll tile gets a 3D die (a canvas) in that player's color; it lands and the tile is revealed;
 *    the faded commander portrait layer is still there; the old flat number is not shown on top of the die.
 *  - The Dice pop-up (d20) shows a 3D die; other dice and coin keep the flat look.
 *  - Animations Minimal: flat dice, no canvas.
 *  - A browser without WebGL: the flat dice and numbers appear as before, no errors.
 *  - Closing the roll frees the drawing areas (no canvas left behind). */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ARGS });
  const errors = [];
  async function open({ animations = 'full', noWebGL = false } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(({ animations, noWebGL }) => {
      localStorage.setItem('ct.betaLook', 'true'); localStorage.setItem('ct.animations', JSON.stringify(animations));
      if (noWebGL) { const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : real.call(this, type, ...rest); }; }
    }, { animations, noWebGL });
    await page.goto(BASE);
    await page.waitForFunction(() => window.CT && window.CTDice3D);
    await page.evaluate(() => { CT.S.table = { seats: ['a', 'b'], colors: { a: 'red', b: 'blue' }, out: {} }; });
    return page;
  }
  const rollMessage = { t: 'firstroll', winner: 'a', rolls: [{ pid: 'a', name: 'Ann', value: 17 }, { pid: 'b', name: 'Bo', value: 6 }], afterVersus: true };
  try {
    // 3D roll tiles
    let page = await open();
    await page.evaluate(m => CT.showFirstRoll(m), rollMessage);
    await page.locator('.first-roll-tile .first-roll-die.die3d canvas').first().waitFor();
    assert.equal(await page.locator('.first-roll-die.die3d canvas').count(), 2, 'one 3D die per player');
    await page.waitForFunction(() => document.querySelectorAll('.first-roll-tile.revealed').length === 2, null, { timeout: 15000 });
    assert.equal(await page.locator('.first-roll-die.die3d canvas').count(), 2, 'the dice stay on screen after landing');
    assert.equal(await page.locator('.first-roll-die.die3d .first-roll-number').first().isVisible(), false, 'the flat number is hidden behind the 3D die');
    assert.deepEqual(await page.locator('.first-roll-total').allInnerTexts(), ['17', '6'], 'the rolled number is also written out under each die');
    assert.equal(await page.locator('.first-roll-total').first().isVisible(), true);
    const box = await page.locator('.first-roll-die.die3d').first().boundingBox();
    assert.ok(box.width >= 100 && Math.abs(box.width - box.height) < 2, 'the die area is big and square: ' + JSON.stringify(box));
    // pixels were drawn: the canvas is not blank
    const drawn = await page.evaluate(() => [...document.querySelectorAll('.d20-canvas')].map(c => { const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const x = t.getContext('2d'); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, t.width, t.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n / (t.width * t.height); }));
    assert.ok(drawn.every(f => f > 0.2), 'each die has drawn pixels: ' + drawn);
    if (process.env.CT_SHOTS) await page.screenshot({ path: process.env.CT_SHOTS + '/dice3d-roll.png' });
    // the die for each player uses that player's color (the red die is redder than the blue one)
    const tint = await page.evaluate(() => [...document.querySelectorAll('.d20-canvas')].map(c => { const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const x = t.getContext('2d'); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, t.width, t.height).data; let r = 0, b = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; b += d[i + 2]; } return r - b; }));
    assert.ok(tint[0] > 0 && tint[1] < 0, 'red die is reddish, blue die is bluish: ' + tint);
    await page.waitForFunction(() => document.querySelector('.first-roll-overlay.decided .first-roll-tile.winner'));
    await page.locator('.first-roll-overlay').waitFor({ state: 'detached', timeout: 15000 });
    assert.equal(await page.locator('canvas.d20-canvas').count(), 0, 'closing the roll leaves no dice behind');

    // The Dice pop-up
    await page.evaluate(() => { CT.S.me = CT.S.me || { name: 'Ann', zones: {}, defs: {} }; CT.S.pid = CT.S.pid || 'a'; });
    await page.evaluate(() => CT.showRollPopup({ id: 'x1', kind: 'die', sides: 20, value: 13, pid: 'a', name: 'Ann' }));
    await page.locator('#rollPopup .ct-roll-face.die3d canvas').waitFor();
    await page.locator('#rollPopup.revealed').waitFor();
    assert.equal(await page.locator('#rollPopup .ct-roll-result').innerText(), '13');
    assert.equal(await page.locator('#rollPopup .ct-roll-result').isVisible(), true, 'the number is written out under the 3D die');
    assert.equal(await page.locator('#rollPopup .ct-roll-face.die3d canvas').count(), 1, 'the 3D die is still there after the reveal');
    await page.waitForTimeout(500);
    if (process.env.CT_SHOTS) await page.screenshot({ path: process.env.CT_SHOTS + '/dice3d-popup.png', clip: { x: 500, y: 150, width: 360, height: 260 } });
    await page.evaluate(() => CT.showRollPopup({ id: 'x2', kind: 'die', sides: 6, value: 4, pid: 'a', name: 'Ann' }));
    await page.locator('#rollPopup.revealed').waitFor();
    assert.equal(await page.locator('#rollPopup canvas').count(), 0, 'a d6 stays flat');
    assert.equal(await page.locator('#rollPopup .ct-roll-face').innerText(), '4');
    await page.evaluate(() => CT.showRollPopup({ id: 'x3', kind: 'die', sides: 20, value: 2, pid: 'a', name: 'Ann' }));
    await page.locator('#rollPopup .ct-roll-face.die3d canvas').waitFor();
    await page.locator('#rollPopup').click();
    await page.waitForFunction(() => !document.querySelector('#rollPopup'));
    assert.equal(await page.locator('canvas.d20-canvas').count(), 0, 'closing the pop-up frees its die');
    await page.context().close();

    // Minimal animations: flat
    page = await open({ animations: 'minimal' });
    await page.evaluate(m => CT.showFirstRoll(m), rollMessage);
    await page.locator('.first-roll-tile.revealed').first().waitFor();
    assert.equal(await page.locator('canvas.d20-canvas').count(), 0, 'Minimal animations: no 3D dice');
    assert.equal(await page.locator('.first-roll-die.die3d').count(), 0);
    await page.context().close();

    // No WebGL: the flat dice with their numbers
    page = await open({ noWebGL: true });
    await page.evaluate(m => CT.showFirstRoll(m), rollMessage);
    await page.waitForFunction(() => document.querySelectorAll('.first-roll-tile.revealed').length === 2, null, { timeout: 15000 });
    assert.equal(await page.locator('canvas.d20-canvas').count(), 0, 'no WebGL: no canvas');
    assert.equal(await page.locator('.first-roll-tile .first-roll-number').first().innerText(), '17');
    assert.equal(await page.locator('.first-roll-tile .first-roll-number').nth(1).innerText(), '6');
    await page.context().close();

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS 3D d20 (roll tiles, Dice pop-up, colors, clean-up, Minimal animations, no-WebGL fallback)');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
