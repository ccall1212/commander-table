/* The lesson is parked. Keep its entry points hidden in both formats. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_URL || 'http://127.0.0.1:8107/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const open = async url => { const page = await ctx.newPage(); page.setDefaultTimeout(30000); page.on('pageerror', e => errors.push(e.message)); await page.goto(url); return page; };

    const page = await open(BASE);
    for (const tab of ['play', 'jumpstart', 'look']) {
      await page.locator('[data-hub-tab="' + tab + '"]').click();
      assert.equal(await page.locator('#learnCard').isVisible(), false);
      assert.equal(await page.locator('#learnLine').isVisible(), false);
    }
    assert.deepEqual(errors, []);
    console.log('PASS tutorial stays hidden');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
