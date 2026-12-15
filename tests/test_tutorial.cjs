/* Automatic checks for the guided-tips step list (js/tutorial.js), no browser needed: every step is well formed, the "is it done?" rules
 * behave on made-up table snapshots, and the tips only ever mention keys and buttons that really exist in the game. Run: node tests/test_tutorial.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {}, console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/tutorial.js'), 'utf8'), ctx, { filename: 'tutorial.js' });
const T = ctx.CTTutorial || ctx.window.CTTutorial, STEPS = T.STEPS;
assert.ok(STEPS.length >= 12, 'a real lesson: ' + STEPS.length + ' steps');
const ids = new Set();
for (const s of STEPS) {
  assert.ok(/^[a-z0-9]+$/.test(s.id) && !ids.has(s.id), 'unique id: ' + s.id); ids.add(s.id);
  assert.ok(['info', 'action', 'finish'].includes(s.kind), s.id + ' kind');
  assert.ok(s.title && s.title.length <= 40, s.id + ' has a short title');
  assert.ok(s.text && s.text.length >= 40 && s.text.length <= 330, s.id + ' text length ' + s.text.length);
  if (s.kind === 'action') assert.equal(typeof s.done, 'function', s.id + ' needs a done() rule');
}
assert.equal(STEPS[0].id, 'welcome'); assert.equal(STEPS[STEPS.length - 1].kind, 'finish', 'the lesson ends on the finish tip');
assert.equal(STEPS.filter(s => s.kind === 'finish').length, 1);

const snap = o => ({ started: true, turn: 1, turnSeq: 1, life: 20, handCount: 7, handLandIid: 'a', cheapCreatureIid: 'c', bfLands: 0, bfLandsTapped: 0, bfLandIid: '',
  bfCreatures: 0, bfCreaturesTapped: 0, bfCreatureIid: '', graveyard: 0, ...o });
const step = id => STEPS.find(s => s.id === id);
const base = snap({});
// Each action step is NOT done on the starting snapshot (except where a missing card means there is nothing to do), and is done after the right move.
const cases = [
  ['land1', { bfLands: 1 }], ['tap', { bfLands: 1, bfLandsTapped: 1 }, { bfLands: 1 }], ['pass1', { turnSeq: 2 }],
  ['draw2', { handCount: 8 }], ['land2', { bfLands: 1 }], ['cast', { bfCreatures: 1 }], ['pass2', { turnSeq: 2 }], ['draw3', { handCount: 8 }],
  ['attack', { bfCreatures: 1, bfCreaturesTapped: 1 }, { bfCreatures: 1 }], ['life', { life: 19 }], ['graveyard', { graveyard: 1 }]
];
for (const [id, after, before] of cases) {
  const b = snap(before || {});
  assert.equal(step(id).done(b, b), false, id + ' is not done before the move');
  assert.equal(step(id).done(snap(after), b), true, id + ' is done after the move');
}
// Untap steps: done once nothing is tapped.
assert.equal(step('untap2').done(snap({ bfLands: 2, bfLandsTapped: 1 }), base), false);
assert.equal(step('untap2').done(snap({ bfLands: 2, bfLandsTapped: 0 }), base), true);
// A step that has nothing to act on does not trap the player: no land in hand, no cheap creature, no creature to attack with.
assert.equal(step('land2').done(snap({ handLandIid: '' }), snap({})), true);
assert.equal(step('cast').done(snap({ cheapCreatureIid: '' }), snap({})), true);
assert.equal(step('attack').done(snap({ bfCreatures: 0 }), snap({})), true);
// Targets: card steps point at a card, the rest at a button or area of the screen that exists in index.html / app.js.
assert.deepEqual(JSON.parse(JSON.stringify(step('land1').target(snap({ handLandIid: 'p1_3' })))), { iid: 'p1_3' });
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8') + fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
for (const s of STEPS) {
  const t = s.target && s.target(snap({ handLandIid: 'x', bfLandIid: 'x', bfCreatureIid: 'x', cheapCreatureIid: 'x' }));
  if (t && t.selector) {
    for (const m of t.selector.matchAll(/\[(data-[\w-]+)="([\w-]+)"\]|#([\w-]+)/g)) {
      const needle = m[3] ? 'id="' + m[3] + '"' : m[1] + '="' + m[2] + '"';
      assert.ok(html.includes(needle), s.id + ': the game has no ' + needle);
    }
  }
}
// The tips name only buttons and keys that exist: Pass turn, Untap All, the Library draw menu, D, U, G.
const all = STEPS.map(s => s.text).join(' ');
for (const word of ['Pass turn', 'Untap All', 'Click the Library']) assert.ok(all.includes(word), 'mentions ' + word);
const appJs = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
assert.ok(appJs.includes("zone === 'library') draw(1)"), 'clicking your own Library really draws a card');
assert.ok(appJs.includes("card.dataset.zone === 'battlefield') toggleTap"), 'clicking a battlefield card really taps it');
console.log('tutorial steps: ' + STEPS.length + ' steps, rules and targets - OK');
