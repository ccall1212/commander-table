/* Deck Builder: "Remove as commander (keep in deck)" and the commander highlight.
   Run a local server first (python3 -m http.server 8108 --bind 127.0.0.1). */
const { chromium } = require('playwright');
require('./legacy-look.cjs');
const assert = require('node:assert/strict');
const commander = (id, name, ci) => ({ id, name, type: 'Legendary Creature', legendary: true, ci, tokens: [] });
const card = (id, name, type, ci) => ({ id, name, type, ci, oracle: '', tokens: [] });
const deck = {
  id: 'deck-cmdr-remove', name: 'Commander removal fixture', createdAt: '2026-12-18', source: '', tokens: [],
  commanders: [commander('c1', 'Test Commander One', ['W'])],
  cards: [
    { def: card('plains', 'Plains', 'Basic Land — Plains', ['W']), qty: 30 },
    { def: card('sol', 'Sol Ring', 'Artifact', []), qty: 1 },
    { def: card('bear', 'Grizzly Bears', 'Creature — Bear', ['G']), qty: 1 },
  ],
};
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CT_CHROMIUM || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await context.addInitScript(d => localStorage.setItem('ct.decks.v1', JSON.stringify([d])), deck);
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:8108/index.html');
    await page.locator('#editDeckBtn').click();
    const dialog = page.locator('.w-viewer-dialog');
    await dialog.waitFor();
    const cmdr = dialog.locator('.w-vcard[aria-label="Test Commander One"]');
    // The commander is highlighted and carries a ribbon; normal cards do not.
    assert.equal(await cmdr.evaluate(el => el.classList.contains('w-commander')), true, 'commander card has the highlight class');
    assert.equal(await cmdr.locator('.w-vcard-cmdr').count(), 1, 'commander card has the ribbon');
    assert.equal(await dialog.locator('.w-vcard-cmdr').count(), 1, 'only the commander has a ribbon');
    // The commander's menu offers Remove-as-commander but not Set-as-commander.
    await cmdr.click({ button: 'right' });
    assert.equal(await page.getByText('Remove as commander (keep in deck)', { exact: true }).count(), 1);
    assert.equal(await page.getByText('Set as commander', { exact: true }).count(), 0, 'no Set as commander on a commander');
    await page.keyboard.press('Escape');
    // A normal card's menu offers Set-as-commander but not Remove-as-commander.
    await dialog.locator('.w-vcard[aria-label="Grizzly Bears"]').click({ button: 'right' });
    assert.equal(await page.getByText('Set as commander', { exact: true }).count(), 1);
    assert.equal(await page.getByText('Remove as commander (keep in deck)', { exact: true }).count(), 0);
    await page.keyboard.press('Escape');
    // Removing the commander keeps the card in the deck as a normal card.
    await cmdr.click({ button: 'right' });
    await page.getByText('Remove as commander (keep in deck)', { exact: true }).click();
    await page.waitForTimeout(300);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ct.decks.v1'))[0]);
    assert.equal(saved.commanders.length, 0, 'no commanders left');
    const back = saved.cards.find(c => c.def.name === 'Test Commander One');
    assert.ok(back && back.qty === 1, 'the former commander is a normal card in the deck');
    assert.equal(await dialog.locator('.w-vcard-cmdr').count(), 0, 'ribbon is gone');
    assert.equal(await dialog.locator('.w-commander').count(), 0, 'highlight is gone');
    // Setting it as commander again works and the highlight returns.
    await dialog.locator('.w-vcard[aria-label="Test Commander One"]').click({ button: 'right' });
    await page.getByText('Set as commander', { exact: true }).click();
    await page.waitForTimeout(300);
    assert.equal(await dialog.locator('.w-vcard-cmdr').count(), 1, 'ribbon returns');
    await dialog.screenshot({ path: process.env.SHOT || '/tmp/commander-builder.png' });
    assert.equal(errors.length, 0, errors.join('\n'));
    console.log('PASS Deck Builder: Remove as commander keeps the card in the deck, menu offers the right action, commander is highlighted with a ribbon; no page errors');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
