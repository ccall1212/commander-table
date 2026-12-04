/* Real-browser check that the Join box takes a pasted invite link: the room code is picked out of it.
 * Needs the page on 8107. Pasting is simulated with a real paste event carrying the text. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const page = await (await browser.newContext()).newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE);
    const box = page.locator('#joinIn');
    const paste = text => box.evaluate((el, t) => { el.value = ''; el.focus(); const data = new DataTransfer(); data.setData('text', t); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); return el.value; }, text);
    assert.equal(await paste('https://ccall1212.github.io/commander-table/?join=ab3k9'), 'AB3K9', 'the copied invite link');
    assert.equal(await paste('http://127.0.0.1:8107/index.html?join=XY12Z&net=relay'), 'XY12Z', 'a link with more after the code');
    assert.equal(await paste('file:///C:/game/index.html?net=relay&join=q7q7q'), 'Q7Q7Q', 'the code before other parts is found too');
    assert.equal(await paste('  ab3k9  '), 'AB3K9', 'a plain code with spaces');
    assert.equal(await paste('https://example.com/commander-table/'), '', 'a link without a code gives nothing, not junk');
    await box.fill(''); await box.type('xy12z');
    assert.equal(await box.inputValue(), 'XY12Z', 'typing the code still works');
    await box.fill('abcdefgh');
    assert.equal(await box.inputValue(), 'ABCDE', 'at most five characters');
    assert.deepEqual(errors, []);
    console.log('PASS Join box: pasted invite link gives just the room code; typing still works');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
