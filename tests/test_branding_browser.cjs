/* Real-browser check of the logo and the browser-tab icons (one player). Needs the page on 8107.
 *  - Every icon the pages point to exists, loads and is the size it claims; nothing fails to load.
 *  - The new logo shows above the title with the Beta look (and not in the normal look), and is not blank.
 *  - The Admin page uses the same icons. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const BASE = process.env.CT_TEST_BASE || 'http://127.0.0.1:8107/';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [], failed = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 800 } });
    page.on('pageerror', e => errors.push(e.message)); page.on('requestfailed', r => failed.push(r.url())); page.on('response', r => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) failed.push(r.status() + ' ' + r.url()); });
    for (const file of ['index.html', 'admin.html']) {
      await page.goto(BASE + file);
      const icons = await page.evaluate(() => [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')].map(l => ({ rel: l.rel, href: l.getAttribute('href'), type: l.type, sizes: l.sizes.value })));
      assert.deepEqual(icons.map(i => i.href.split('?')[0]), ['favicon.ico', 'assets/favicon-32.png', 'assets/favicon-16.png', 'assets/apple-touch-icon.png'], file + ': the tab icons (.ico, 32 and 16 pixel) and the phone home-screen icon');
      for (const icon of icons) {
        const r = await page.request.get(BASE + icon.href);
        assert.equal(r.status(), 200, file + ': ' + icon.href + ' exists');
        assert.ok((await r.body()).length > 500, icon.href + ' is not empty');
      }
    }
    // Sizes and content of the picture files
    const ico = fs.readFileSync('favicon.ico'); assert.equal(ico.readUInt16LE(4), 3, 'the .ico holds three sizes (16, 32, 48)');
    const dims = await page.evaluate(async () => {
      const load = src => new Promise(res => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = src; });
      return { f16: await load('assets/favicon-16.png'), f32: await load('assets/favicon-32.png'), a16: await load('assets/favicon-alert-16.png'), a32: await load('assets/favicon-alert-32.png'),
        apple: await load('assets/apple-touch-icon.png'), small: await load('assets/icon-256.png'), logo: await load('assets/logo.webp') };
    });
    assert.deepEqual([dims.f16, dims.f32, dims.a16, dims.a32, dims.apple, dims.small], [[16, 16], [32, 32], [16, 16], [32, 32], [180, 180], [256, 256]], 'every icon file is the size it claims');
    assert.ok(dims.logo && dims.logo[0] === 640, 'the logo decodes');
    const painted = await page.evaluate(async () => {
      const c = document.createElement('canvas'); c.width = 120; c.height = 72; const g = c.getContext('2d');
      const img = new Image(); img.src = 'assets/logo.webp'; await img.decode(); g.drawImage(img, 0, 0, 120, 72);
      const d = g.getImageData(0, 0, 120, 72).data; let colored = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) colored++;
      return colored;
    });
    assert.ok(painted > 2500, 'the logo has visible artwork, not a blank picture (' + painted + ' painted pixels of 8640)');

    // The Admin page shows the small logo mark
    await page.goto(BASE + 'admin.html');
    assert.equal(await page.locator('.brand-mark').evaluate(i => i.complete && i.naturalWidth === 256), true, 'the Admin page header shows the logo mark');

    // The logo above the title: Beta look only
    await page.goto(BASE + 'index.html');
    assert.equal(await page.locator('.hub-crest').isVisible(), false, 'normal look: no logo above the title');
    await page.evaluate(() => CTPrefs.set('beta', true));
    const logo = page.locator('.hub-crest');
    await logo.waitFor();
    assert.equal(await logo.evaluate(i => i.complete && i.naturalWidth > 0), true, 'the logo loaded');
    const box = await logo.boundingBox(), title = await page.locator('.lob-head h1').boundingBox();
    assert.ok(box.y + box.height <= title.y + 4 && box.width >= 150, `the logo sits above "Commander Table" (${Math.round(box.width)}px wide)`);
    await page.setViewportSize({ width: 390, height: 800 });
    assert.ok((await logo.boundingBox()).width >= 140 && (await page.evaluate(() => document.getElementById('lobby').scrollWidth <= innerWidth + 1)), 'on a phone the logo is smaller and nothing scrolls sideways');

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    assert.deepEqual(failed, [], 'nothing failed to load: ' + failed.join(' | '));
    console.log('PASS branding: icons exist and have the right sizes, logo shows above the title with the Beta look only, not blank, phone width fine, Admin page uses the same icons');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
