/* Automatic checks for the guided-tips step list (js/jumpstart-tutorial.js), no browser needed: every step is well formed, the "is it done?" rules
 * behave on made-up table snapshots, and the tips only ever mention keys and buttons that really exist in the game. Run: node tests/test_jumpstart_tutorial.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {}, console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/jumpstart-tutorial.js'), 'utf8'), ctx, { filename: 'jumpstart-tutorial.js' });
const T = ctx.CTTutorial || ctx.window.CTTutorial, STEPS = T.STEPS;
assert.ok(STEPS.length >= 20, 'a staged lesson: ' + STEPS.length + ' steps');
assert.equal(T.PHASES.map(p => p.name).join(','), 'Untap,Upkeep,Draw,Main 1,Combat,Main 2,End', 'the seven steps of a turn, in order');
assert.deepEqual(Array.from(new Set(STEPS.map(s => s.lesson))), [1, 2, 3, 4], 'four lessons, in order');
const ids = new Set();
for (const s of STEPS) {
  assert.ok(/^[a-z0-9]+$/.test(s.id) && !ids.has(s.id), 'unique id: ' + s.id); ids.add(s.id);
  assert.ok(['info', 'action', 'finish'].includes(s.kind), s.id + ' kind');
  assert.ok(s.title && s.title.length <= 40, s.id + ' has a short title');
  assert.ok(s.text && s.text.length >= 40 && s.text.length <= 420, s.id + ' text length ' + s.text.length);
  assert.ok(Number.isInteger(s.phase) && s.phase >= -1 && s.phase <= 6, s.id + ' phase');
  if (s.kind === 'action') assert.equal(typeof s.done, 'function', s.id + ' needs a done() rule');
}
assert.equal(STEPS[0].id, 'welcome'); assert.equal(STEPS[STEPS.length - 1].kind, 'finish', 'the lesson ends on the finish tip');
assert.equal(STEPS.filter(s => s.kind === 'finish').length, 1);

const snap = o => ({ started: true, turn: 1, turnSeq: 1, life: 20, handCount: 7, handLandIid: 'a', cheapCreatureIid: 'c', bfLands: 0, bfLandsTapped: 0, bfLandIid: '',
  bfCreatures: 0, bfCreaturesTapped: 0, bfCreatureIid: '', graveyard: 0, myTurn: true, oppPid: 'standin', oppLife: 20, arrowsToOpp: 0, ...o });
const step = id => STEPS.find(s => s.id === id);
const base = snap({});
// Each action step is NOT done on the starting snapshot (except where a missing card means there is nothing to do), and is done after the right move.
const cases = [
  ['land1', { bfLands: 1 }], ['tap1', { bfLands: 1, bfLandsTapped: 1 }, { bfLands: 1 }], ['pass1', { turnSeq: 2 }],
  ['draw2', { handCount: 8 }], ['land2', { bfLands: 1 }], ['cast', { bfCreatures: 1 }], ['pass2', { turnSeq: 2 }], ['draw3', { handCount: 8 }],
  ['attack', { bfCreatures: 1, bfCreaturesTapped: 1 }, { bfCreatures: 1 }], ['arrow', { arrowsToOpp: 1 }], ['damage', { oppLife: 18 }], ['graveyard', { graveyard: 1 }]
];
for (const [id, after, before] of cases) {
  const b = snap(before || {});
  assert.equal(step(id).done(b, b), false, id + ' is not done before the move');
  assert.equal(step(id).done(snap(after), b), true, id + ' is done after the move');
}
// Untap steps: done once nothing is tapped.
assert.equal(step('untap2').done(snap({ bfLands: 2, bfLandsTapped: 1 }), base), false);
assert.equal(step('untap2').done(snap({ bfLands: 2, bfLandsTapped: 0 }), base), true);
// ...and an untap step is passed over when nothing is tapped.
assert.equal(step('untap2').skipIf(snap({ bfLands: 2, bfLandsTapped: 0 })), true);
assert.equal(step('untap2').skipIf(snap({ bfLands: 2, bfLandsTapped: 1 })), false);
// Without a stand-in opponent the arrow and damage steps do not trap the player.
assert.equal(step('arrow').done(snap({ oppPid: '' }), snap({})), true);
assert.equal(step('damage').done(snap({ oppPid: '' }), snap({})), true);
// A step that has nothing to act on does not trap the player: no land in hand, no cheap creature, no creature to attack with.
assert.equal(step('land2').done(snap({ handLandIid: '' }), snap({})), true);
assert.equal(step('cast').done(snap({ cheapCreatureIid: '' }), snap({})), true);
assert.equal(step('attack').done(snap({ bfCreatures: 0 }), snap({})), true);
// Targets: card steps point at a card, the rest at a button or area of the screen that exists in jumpstart.html / jumpstart-table.js.
assert.deepEqual(JSON.parse(JSON.stringify(step('land1').target(snap({ handLandIid: 'p1_3' })))), { iid: 'p1_3' });
const html = fs.readFileSync(path.join(__dirname, '../jumpstart.html'), 'utf8') + fs.readFileSync(path.join(__dirname, '../js/jumpstart-table.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../js/jumpstart-tutorial.js'), 'utf8');
for (const s of STEPS) {
  const t = s.target && s.target(snap({ handLandIid: 'x', bfLandIid: 'x', bfCreatureIid: 'x', cheapCreatureIid: 'x' }));
  if (t && t.selector) {
    for (const m of t.selector.matchAll(/\[(data-[\w-]+)="([\w-]+)"\]|#([\w-]+)/g)) {
      if (m[2] === 'standin') { assert.ok(html.includes('data-opp="'), 'the opponent tile carries data-opp'); continue; }
      const needle = m[3] ? 'id="' + m[3] + '"' : m[1] + '="' + m[2] + '"';
      assert.ok(html.includes(needle) || (m[3] && html.includes("id = '" + m[3] + "'")), s.id + ': the game has no ' + needle);
    }
  }
}
// The tips name only buttons and keys that exist: Pass turn, Untap All, the Library draw menu, D, U, G.
const all = STEPS.map(s => s.text).join(' ');
for (const word of ['Pass turn', 'Untap all', 'SUMMONING SICKNESS', 'Send arrow to', 'click your Library']) assert.ok(all.includes(word), 'mentions ' + word);
const appJs = fs.readFileSync(path.join(__dirname, '../js/jumpstart-table.js'), 'utf8');
assert.ok(appJs.includes("zone === 'library') draw(1)"), 'clicking your own Library really draws a card');
assert.ok(appJs.includes("card.dataset.zone === 'battlefield') toggleTap"), 'clicking a battlefield card really taps it');
console.log('tutorial steps: ' + STEPS.length + ' steps, rules and targets - OK');

// The same actions on live-shaped lesson snapshots must apply to the exact card and amount.
const fighter = { iid: 'a', power: 2, canAttack: true, tapped: false };
const fight = snap({ fighter, bfCreatures: 2, arrowSources: [] });
assert.ok(step('attack').skipIf({ ...fight, fighter: { ...fighter, vigilance: true } }));
assert.ok(step('attack').skipIf({ ...fight, fighter: { ...fighter, canAttack: false } }));
assert.ok(!step('attack').done({ ...fight, bfCreaturesTapped: 1 }, fight));
assert.ok(step('attack').done({ ...fight, fighter: { ...fighter, tapped: true } }, fight));
assert.ok(!step('arrow').done({ ...fight, arrowSources: ['other'], arrowsToOpp: 1 }));
assert.ok(step('arrow').done({ ...fight, arrowSources: ['a'] }));
assert.ok(!step('damage').done({ ...fight, oppLife: 19 }, fight), 'one click is not two damage');
assert.ok(!step('damage').done({ ...fight, oppLife: 17 }, fight), 'too many clicks');
assert.match(step('damage').target({ ...fight, oppLife: 17 }, fight).selector, /data-d="1"/);
assert.ok(step('damage').done({ ...fight, oppLife: 18 }, fight));
assert.ok(step('damage').done({ ...fight, oppLife: 16 }, { ...fight, fighter: { ...fighter, doubleStrike: true } }));
assert.ok(!step('pass1').done(snap({ turnSeq: 2, myTurn: false }), base), 'wait until the stand-in passes');
assert.ok(step('draw2').skipIf({ drew: true }));
assert.ok(step('draw3').skipIf({ libraryCount: 0 }));
assert.ok(step('drawfirst').skipIf({ turnSeq: 1 }));
assert.ok(!step('drawfirst').skipIf({ turnSeq: 2 }));
assert.ok(!step('draw2').done({ handCount: 8, libraryCount: 22 }, { handCount: 7, libraryCount: 22 }), 'returning cards to hand is not drawing');
assert.ok(!step('cast').done({ creatures: [{ iid: 'b' }] }, { payment: { iid: 'a' } }));
assert.ok(!step('graveyard').done({ graveyardIids: ['b'] }, { bfCreatureIid: 'a' }));
for (const id of ['draw2', 'draw3', 'welcome', 'zones']) assert.match(step(id).target(base).selector, /\.mytile/);

// Exercise the real polling/advancing code, with only the DOM controls and manual clock simulated.
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/learn-hand.js'), 'utf8'), ctx);
const H = ctx.window.CTLearnHand;
let poll;
ctx.setInterval = fn => { poll = fn; return 1; };
ctx.clearInterval = () => { poll = null; };
const controls = {};
function element() {
  const classes = new Set();
  return {
    style: {}, dataset: {}, classList: { contains: id => classes.has(id), toggle(id) { if (classes.has(id)) classes.delete(id); else classes.add(id); return classes.has(id); } },
    append() {}, appendChild() {}, setAttribute() {}, querySelectorAll() { return []; }, remove() {},
    addEventListener(event, cb) { if (event === 'click') controls[this.dataset.tut] = cb; }
  };
}
ctx.document = { createElement: element, body: element(), querySelectorAll() { return []; } };
function walk(vigilant) {
  const card = (iid, id) => ({ iid, id, t: false });
  const defs = {
    land: { name: 'Forest', type: 'Basic Land — Forest' },
    elf: { name: 'Elf', type: 'Creature', mana: '{1}{G}', pt: '2/2', oracle: vigilant ? '' : 'This creature enters tapped.' }
  };
  const z = { hand: [card('l1', 'land'), card('l2', 'land'), card('e', 'elf')], library: [card('l3', 'land'), card('l4', 'land')], battlefield: [], graveyard: [] };
  const table = snap({});
  const state = () => ({ ...table, ...H.snapshot({ defs, zones: z }) });
  let guides = 0;
  T.start({ snapshot: state, onAbilities: () => { guides++; } });
  const at = id => assert.equal(STEPS[T._stepIndex()].id, id);
  controls.abilities(); assert.equal(guides, 1); at('welcome');
  for (const id of ['welcome', 'zones', 'turn', 'untap1', 'upkeep1', 'draw1']) { at(id); controls.next(); }
  at('land1'); controls.toggle(); z.battlefield.push(z.hand.shift()); poll(); controls.toggle();
  at('tap1'); z.battlefield[0].t = true; poll();
  at('rest1'); controls.next(); at('pass1');
  table.turnSeq++; table.myTurn = false; poll(); at('pass1');
  table.turnSeq++; table.myTurn = true; poll(); at('untap2');
  z.battlefield[0].t = false; poll(); at('upkeep2'); controls.next();
  at('draw2'); z.hand.push(z.library.shift()); poll();
  at('land2'); z.battlefield.push(z.hand.shift()); poll();
  at('pay'); z.battlefield[0].t = true; poll(); at('pay'); z.battlefield[1].t = true; poll();
  at('cast'); z.battlefield[1].t = false; poll(); at('pay'); z.battlefield[1].t = true; poll(); at('cast');
  const elf = z.hand.shift(); elf.st = ['sick']; z.battlefield.push(elf); poll();
  if (!vigilant) { at('enterstapped'); elf.t = true; poll(); }
  at('sick'); controls.next(); at('pass2');
  // Auto-Draw and Auto Untap both happen before the next tutorial poll.
  table.turnSeq += 2; z.hand.push(z.library.shift()); z.battlefield.forEach(c => { c.t = false; });
  elf.st = vigilant ? ['vigilance', 'lifelink'] : []; poll();
  at('ready'); controls.next();
  if (!vigilant) { at('attack'); elf.t = true; poll(); }
  at('arrow'); table.arrowSources = ['l1']; poll(); at('arrow'); table.arrowSources = ['e']; poll();
  at('damage'); table.oppLife--; poll(); at('damage'); table.oppLife--; poll();
  if (vigilant) { at('lifelink'); table.life += 2; poll(); }
  at('main2'); controls.next(); at('graveyard'); z.graveyard.push(z.battlefield.pop()); poll();
  at('finish'); controls.practice(); assert.equal(guides, 2); controls.keep(); assert.ok(!T.active() && !poll);
}
walk(false);
walk(true);
console.log('PASS tutorial polling: payment, draw and untap, correct attacker and damage, vigilance, lifelink, guide and collapse');
