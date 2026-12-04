/* Real Chromium UI check with a simulated admin relay API. */
const { chromium } = require('playwright');
require('./legacy-look.cjs'); // these tests run in the Legacy view unless they choose a look themselves
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1050, height: 760 } });
    const errors = [], calls = []; let closed = false, tagline = null;
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    await page.route('**/admin/**', async route => {
      const request = route.request(), url = new URL(request.url());
      calls.push({ path: url.pathname, method: request.method(), authorized: request.headers().authorization === 'Bearer private-test-passphrase' });
      const authorized = request.headers().authorization === 'Bearer private-test-passphrase';
      let status = authorized ? 200 : 401, result = authorized ? {} : { error: 'Invalid admin passphrase' };
      if (authorized && url.pathname === '/admin/rooms') result = { count: closed ? 0 : 1, rooms: closed ? [] : [{ room: 'ABCDE', host: 'Chris', started: true, players: [{ name: 'Chris', connected: true }, { name: 'Friend', connected: false }], updatedAt: Date.now() }] };
      if (authorized && url.pathname === '/admin/rooms/ABCDE/join' && request.method() === 'POST') result = { id: 'join-test', status: 'pending' };
      if (authorized && url.pathname === '/admin/rooms/ABCDE/join/join-test') result = { status: 'approved' };
      if (authorized && url.pathname === '/admin/rooms/ABCDE/close') { closed = true; result = { ok: true }; }
      if (authorized && url.pathname === '/admin/site' && request.method() === 'PUT') { tagline = JSON.parse(request.postData()).tagline || null; result = { tagline }; }
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(result), headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    await page.route('**/site', route => new URL(route.request().url()).pathname.startsWith('/admin/') ? route.fallback() : route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ tagline }), headers: { 'Access-Control-Allow-Origin': '*' } }));
    await page.goto('http://127.0.0.1:8099/admin.html');
    assert.equal(await page.locator('#dashboard').isVisible(), false);
    await page.locator('#passphrase').fill('private-test-passphrase');
    await page.locator('#signIn').click();
    await page.getByText('1 active relay game').waitFor();
    await page.getByText('Host: Chris').waitFor();
    await page.getByText('Friend · disconnected').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Spectate' }).count(), 1);
    await page.getByRole('button', { name: 'Request to join' }).click();
    const link = page.getByRole('link', { name: 'Join this game' }); await link.waitFor();
    assert.equal(await link.getAttribute('href'), 'index.html?join=ABCDE');
    await page.getByRole('button', { name: 'Refresh' }).click();
    await link.waitFor();
    await page.getByRole('button', { name: 'Close room' }).click();
    await page.getByText('0 active relay games').waitFor();
    assert.equal(closed, true);

    // Start-screen tagline: shows the current text, saves a new one (tidied), and goes back to the built-in text
    tagline = 'Pour a drink. Shuffle up.';
    await page.getByRole('button', { name: 'Refresh' }).click();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.locator('#passphrase').fill('private-test-passphrase'); await page.locator('#signIn').click();
    await page.waitForFunction(() => document.querySelector('#taglineInput').value === 'Pour a drink. Shuffle up.');
    assert.equal(await page.locator('#siteState').innerText(), 'customized');
    await page.locator('#taglineInput').fill('  Welcome   to the table  ');
    assert.equal(await page.locator('#taglineCount').innerText(), '26'); // counts what is typed, spaces included
    await page.locator('#taglineSave').click();
    await page.getByText('Saved.').waitFor();
    assert.equal(tagline, 'Welcome to the table', 'the saved text is tidied before it is sent');
    assert.equal(await page.locator('#taglineInput').inputValue(), 'Welcome to the table');
    await page.locator('#taglineReset').click();
    await page.getByText('Back to the built-in text.').waitFor();
    assert.equal(tagline, null); assert.equal(await page.locator('#siteState').innerText(), 'built-in text');
    assert.ok(calls.filter(c => c.path === '/admin/site').every(c => c.authorized && c.method === 'PUT'), 'changing it carries the passphrase');
    assert.deepEqual(errors, []);
    assert.ok(calls.length >= 4 && calls.every(call => call.authorized), 'every admin API request carries the private passphrase');
    console.log('PASS admin browser: private sign-in, room/host/players, host-approved join link, close, editable start-screen tagline, no page errors');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
