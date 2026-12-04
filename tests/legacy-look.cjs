/* Test helper: run a browser test in the Legacy view unless the test chooses a look itself.
 *
 * The new look became the default in v0.114.0. Most browser tests were written against the original table (for example the small
 * "Opening hand" bar), so each of them begins with   require('./legacy-look.cjs');   which makes every browser they open start in the
 * Legacy view. It writes the Legacy choice (ct.betaLook = false) only when nothing has been saved yet, so a test that saves its own
 * choice (true for the new look) or flips it while running (CTPrefs.set) still gets exactly what it asked for.
 * Tests of the default look itself (test_prefs_browser, test_default_look_browser) do not load this file.
 */
'use strict';
const { chromium } = require('playwright');
const seed = () => { try { if (window.localStorage.getItem('ct.betaLook') === null) window.localStorage.setItem('ct.betaLook', 'false'); } catch (e) { /* storage blocked */ } };
if (!chromium.__legacyLook) {
  chromium.__legacyLook = true;
  const launch = chromium.launch.bind(chromium);
  chromium.launch = async (...args) => {
    const browser = await launch(...args);
    const newContext = browser.newContext.bind(browser), newPage = browser.newPage.bind(browser);
    browser.newContext = async (...a) => { const ctx = await newContext(...a); await ctx.addInitScript(seed); return ctx; };
    browser.newPage = async (...a) => { const page = await newPage(...a); await page.context().addInitScript(seed); return page; };
    return browser;
  };
}
