/* Real-browser check of the logo and the browser-tab icons (one player). Needs the page on 8107.
 *  - Every icon the pages point to exists, loads and is the size it claims; nothing fails to load.
 *  - The new logo shows by the title with the Beta look (and not in the normal look), and is not blank.
 *  - The Admin page uses the same icons. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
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
    // The icons are really transparent (no black or white square around them), and the black card is still solid (an earlier export had made it see-through)
    const alpha = await page.evaluate(async () => {
      const read = async (src, pts) => { const img = new Image(); img.src = src; await img.decode(); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        return pts.map(([x, y]) => g.getImageData(Math.round(x * (c.width - 1)), Math.round(y * (c.height - 1)), 1, 1).data[3]); };
      return { corners: { f16: await read('assets/favicon-16.png', [[0, 0], [1, 1]]), f32: await read('assets/favicon-32.png', [[0, 0], [1, 1]]), big: await read('assets/icon-256.png', [[0, 0], [1, 0], [0, 1], [1, 1]]) },
        solid: await read('assets/icon-256.png', [[0.88, 0.55], [0.5, 0.45], [0.12, 0.62], [0.2, 0.55]]) };
    });
    for (const [name, list] of Object.entries(alpha.corners)) assert.ok(list.every(v => v === 0), name + ': the corners are transparent (' + list + ')');
    assert.ok(alpha.solid.every(v => v > 200), 'the black, red and blue cards are solid, not see-through (' + alpha.solid + ')');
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

    // The logo by the title: Beta look only
    await page.goto(BASE + 'index.html');
    assert.equal(await page.locator('.hub-crest').isVisible(), false, 'normal look: no logo by the title');
    await page.evaluate(() => CTPrefs.set('beta', true));
    const logo = page.locator('.hub-crest');
    await logo.waitFor();
    assert.equal(await logo.evaluate(i => i.complete && i.naturalWidth > 0), true, 'the logo loaded');
    const box = await logo.boundingBox(), title = await page.locator('.lob-head h1').boundingBox();
    assert.ok(box.x + box.width <= title.x && box.y < title.y + title.height && box.y + box.height > title.y && box.width >= 108 && box.width <= 164, `the logo sits beside "Commander Table" (${Math.round(box.width)}px wide)`);
    await page.setViewportSize({ width: 390, height: 800 });
    const phone = await logo.boundingBox();
    assert.ok(phone.y + phone.height <= (await page.locator('.lob-head h1').boundingBox()).y + 4, 'on phones the crest stays above the title');
    assert.ok(phone.width >= 140 && (await page.evaluate(() => document.getElementById('lobby').scrollWidth <= innerWidth + 1)), 'on a phone the logo stays visible and nothing scrolls sideways');

    // The small logo in the game's top bar, just left of the room code (a plain picture, not a button). It only shows when the bar still fits with it.
    const g = await browser.newPage({ viewport: { width: 1366, height: 800 } }); g.on('pageerror', e => errors.push(e.message));
    await g.addInitScript(() => { localStorage.setItem('ct.name', JSON.stringify('Brand')); localStorage.setItem('ct.decks.v1', JSON.stringify([{ id: 'd1', name: 'D', commanders: [], tokens: [], createdAt: '2026-11-02', source: '', cards: Array.from({ length: 40 }, (_, i) => ({ def: { id: 'c' + i, name: 'Card ' + i, type: 'Creature', img: null }, qty: 1 })) }])); });
    await g.goto(BASE + 'index.html');
    await g.locator('#soloBtn').click();
    await g.locator('#roomBtn').waitFor();
    const overflow = () => g.evaluate(() => { const b = document.querySelector('#topbar'); return b.scrollWidth - b.clientWidth; });
    const shown = () => g.evaluate(() => getComputedStyle(document.querySelector('#topbar .tb-logo')).display !== 'none');
    // Normal look at 1366 pixels, before the game starts: the bar is busy, so the logo steps aside instead of pushing the menu button off the screen
    assert.ok(await overflow() <= 0, 'the logo never pushes the top bar wider than the screen (overflow ' + await overflow() + ')');
    assert.equal(await g.locator('#topbar [data-a="menu"]').evaluate(b => { const r = b.getBoundingClientRect(); return r.right <= innerWidth; }), true, 'the menu button is fully on screen');
    // Wide enough: the logo shows left of the room code, on the same line
    await g.setViewportSize({ width: 1700, height: 800 });
    await g.waitForFunction(() => getComputedStyle(document.querySelector('#topbar .tb-logo')).display !== 'none');
    const mark = g.locator('#topbar .tb-logo'), mb = await mark.boundingBox(), rb = await g.locator('#roomBtn').boundingBox();
    assert.equal(await mark.evaluate(i => i.complete && i.naturalWidth === 256), true, 'the top-bar logo loaded');
    assert.ok(mb.x + mb.width <= rb.x && Math.abs((mb.y + mb.height / 2) - (rb.y + rb.height / 2)) < 6, `the logo sits left of the room code on the same line (${Math.round(mb.x + mb.width)} <= ${Math.round(rb.x)})`);
    assert.equal(await mark.evaluate(i => i.closest('button, a') === null), true, 'it is only a picture');
    assert.ok(await overflow() <= 0, 'and the bar still fits');
    // Beta look has a leaner bar, so the logo also fits on a laptop screen
    await g.evaluate(() => CTPrefs.set('beta', true)); await g.setViewportSize({ width: 1366, height: 800 });
    await g.waitForFunction(() => getComputedStyle(document.querySelector('#topbar .tb-logo')).display !== 'none');
    assert.ok(await overflow() <= 0, 'Beta look at 1366: logo shown and the bar fits');
    // A narrow window: it steps aside
    await g.setViewportSize({ width: 700, height: 800 });
    await g.waitForFunction(() => getComputedStyle(document.querySelector('#topbar .tb-logo')).display === 'none');

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    assert.deepEqual(failed, [], 'nothing failed to load: ' + failed.join(' | '));
    console.log('PASS branding: icons exist and have the right sizes, logo shows by the title with the Beta look only, not blank, phone width fine, Admin page uses the same icons');
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
