/* Real-browser check of the editable start-screen tagline (one player, a simulated relay answer). Needs the page on 8107.
 *  - With no answer from the relay, the built-in text stays.
 *  - A tagline from the relay is shown, and remembered so it appears at once next time even when the relay cannot be reached.
 *  - The relay saying "no tagline" puts the built-in text back and forgets the remembered one.
 *  - A relay that does not know about the feature (an older one) changes nothing.
 *  - Text is shown as plain text (HTML is not interpreted) and an over-long answer is ignored. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
const DEFAULT = 'Gather your friends. Shuffle up. Play Commander.';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    let answer = { status: 200, body: { tagline: null } }, asked = 0, mode = 'answer';
    await page.route('**/site', route => {
      asked++;
      if (mode === 'fail') return route.abort();
      return route.fulfill({ status: answer.status, contentType: 'application/json', body: JSON.stringify(answer.body), headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    const text = () => page.locator('#hubTagline').evaluate(e => e.textContent);
    const load = async () => { const before = asked; await page.goto(BASE); await page.waitForFunction(n => window.__asked !== undefined || true, before); await page.waitForTimeout(500); };

    await load();
    assert.ok(asked >= 1, 'the page asks the relay for the text');
    assert.equal(await text(), DEFAULT, 'no tagline set: the built-in text');

    answer = { status: 200, body: { tagline: 'Pour a drink. Shuffle up.' } };
    await load();
    assert.equal(await text(), 'Pour a drink. Shuffle up.', 'the tagline an admin set is shown');
    assert.equal(await page.evaluate(() => localStorage.getItem('ct.siteTagline')), 'Pour a drink. Shuffle up.', 'and remembered in this browser');

    mode = 'fail';
    await page.goto(BASE); // the relay cannot be reached: the remembered text appears (immediately, before any answer)
    assert.equal(await text(), 'Pour a drink. Shuffle up.', 'the remembered tagline shows without the relay');
    await page.waitForTimeout(400);
    assert.equal(await text(), 'Pour a drink. Shuffle up.', 'and stays when the relay cannot be reached');

    mode = 'answer'; answer = { status: 404, body: { error: 'Not found' } };
    await load();
    assert.equal(await text(), 'Pour a drink. Shuffle up.', 'an older relay without this feature changes nothing');

    answer = { status: 200, body: { tagline: '<img src=x onerror="window.__pwn=1"><b>bold</b>' } };
    await load();
    assert.equal(await text(), '<img src=x onerror="window.__pwn=1"><b>bold</b>', 'text is shown as plain text');
    assert.equal(await page.locator('#hubTagline img, #hubTagline b').count(), 0, 'no HTML is created from it');
    assert.equal(await page.evaluate(() => window.__pwn), undefined);

    answer = { status: 200, body: { tagline: 'x'.repeat(121) } };
    await load();
    assert.equal(await text(), DEFAULT, 'an over-long answer is ignored (the built-in text is used)');

    answer = { status: 200, body: { tagline: null } };
    await load();
    assert.equal(await text(), DEFAULT, 'the relay saying "no tagline" puts the built-in text back');
    assert.equal(await page.evaluate(() => localStorage.getItem('ct.siteTagline')), null, 'and the remembered text is forgotten');

    // It shows in the Beta look too
    answer = { status: 200, body: { tagline: 'Welcome to the table' } };
    await page.addInitScript(() => localStorage.setItem('ct.betaLook', 'true'));
    await load();
    assert.equal(await page.locator('#hubTagline').isVisible(), true);
    assert.equal((await page.locator('#hubTagline').innerText()).trim(), 'Welcome to the table');

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('PASS editable tagline (start screen): built-in default, relay text shown and remembered, works offline, older relay ignored, plain text only, length limit, reset');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
