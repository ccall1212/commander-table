/* Automatic checks for the Jumpstart deck format (no browser needed): the life a deck starts with, joining two packs into one deck list,
 * and the deck-health notes for a deck with no commander. Run: node tests/test_jumpstart_deck.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {}, console };
ctx.self = ctx.window; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['deck.js', 'deck-health.js', 'jumpstart.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), ctx, { filename: f });
const Deck = ctx.window.Deck, Health = ctx.window.CTDeckHealth, J = ctx.window.CTJumpstart;

// Starting life: 20 for Jumpstart, 40 for everything else (including old decks that have no format at all).
assert.equal(Deck.startingLife({ format: 'jumpstart' }), 20);
assert.equal(Deck.startingLife({}), 40);
assert.equal(Deck.startingLife({ format: 'commander' }), 40);
assert.equal(Deck.startingLife(null), 40);
assert.equal(Deck.isJumpstart({ format: 'jumpstart' }), true);
assert.equal(Deck.isJumpstart({}), false);

// Two packs become one list of 40 cards; the same basic land in both is added together; the name joins the two themes.
const angels = J.find(p => p.id === 'angels1_j25'), elves = J.find(p => p.theme === 'Elves');
assert.ok(angels && elves, 'sample packs found');
const parsed = Deck.parsePacks([angels, elves]);
assert.equal(parsed.commanders.length, 0, 'no commander');
assert.equal(parsed.main.reduce((n, e) => n + e.qty, 0), 40, '40 cards');
assert.equal(parsed.name, 'Angels + Elves');
assert.deepEqual(Array.from(parsed.warnings || []), [], 'nothing skipped');
const two = Deck.parsePacks([angels, angels]);
assert.equal(two.name, 'Angels', 'a repeated theme is named once');
assert.equal(two.main.reduce((n, e) => n + e.qty, 0), 40, 'the same pack twice still makes 40 cards');
assert.equal(two.main.find(e => e.name === 'Plains').qty, 14, 'the same basic land adds up (7 + 7)');

// Deck-health: a 40-card Jumpstart deck has no notes; one with the wrong count gets one note and never mentions a commander.
const cards = n => Array.from({ length: n }, (_, i) => ({ def: { name: 'Card ' + i, ci: [] }, qty: 1 }));
let got = JSON.parse(JSON.stringify(Health.checks({ format: 'jumpstart', commanders: [], cards: cards(40) })));
assert.equal(got.format, 'jumpstart'); assert.equal(got.total, 40); assert.deepEqual(got.messages, []);
got = JSON.parse(JSON.stringify(Health.checks({ format: 'jumpstart', commanders: [], cards: cards(39) })));
assert.equal(got.messages.length, 1); assert.ok(/40/.test(got.messages[0]) && !/ommander/.test(got.messages[0]), got.messages[0]);
// A Commander deck is unchanged: still told when it has no commander.
got = JSON.parse(JSON.stringify(Health.checks({ commanders: [], cards: cards(99) })));
assert.equal(got.format, 'commander'); assert.ok(got.messages.some(m => m.includes('No commander')));
console.log('jumpstart deck format: life, packs to deck list, deck-health notes - OK');

// Hidden decks (made by the Learn area) stay out of the Saved decks list, but can still be found by id and with list({ all: true }).
{
  const store = {};
  const hctx = { window: {}, console, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
  hctx.self = hctx.window; hctx.globalThis = hctx; vm.createContext(hctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/deck.js'), 'utf8'), hctx, { filename: 'deck.js' });
  const D = hctx.window.Deck;
  const shown = D.save({ name: 'My deck', commanders: [], cards: [{ def: {}, qty: 40 }], source: 'x' });
  const hidden = D.save({ name: 'Lesson deck', format: 'jumpstart', hidden: true, commanders: [], cards: [{ def: {}, qty: 30 }], source: 'learn:white' });
  assert.deepEqual(Array.from(D.list(), d => d.name), ['My deck'], 'the hidden deck is not in Saved decks');
  assert.deepEqual(Array.from(D.list({ all: true }), d => d.name).sort(), ['Lesson deck', 'My deck'], 'list({ all: true }) includes it');
  assert.deepEqual(Array.from(D.sources()), ['x']);
  assert.equal(D.bySource('x').id, shown.id);
  assert.equal(D.bySource('learn:white'), null);
  assert.equal(D.bySource('learn:white', { all: true }).id, hidden.id);
  assert.equal(D.get(hidden.id).name, 'Lesson deck', 'it can still be found by id');
  assert.ok(D.get(shown.id) && !D.get(shown.id).hidden);
  // A plain [count, name] list (a ready-made starter deck) is read like a pasted deck.
  const pl = D.parseCardList('White starter deck', [[2, 'Pacifism'], [13, 'Plains']]);
  assert.equal(pl.name, 'White starter deck'); assert.equal(pl.main.reduce((n, c) => n + c.qty, 0), 15);
}
console.log('hidden decks and ready-made card lists - OK');
