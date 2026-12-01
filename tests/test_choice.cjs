/* Automatic checks for "choose a creature type / color / basic land type" (js/choice.js and the "of the chosen type" lines in js/grants.js). Run: node tests/test_choice.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['station', 'grants', 'reminders', 'choice']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8'), ctx);
const W = ctx.window, G = W.CTGrants, K = W.CTChoice, R = W.CTReminders, plain = v => JSON.parse(JSON.stringify(v));

// ---- What a card asks to choose (real wordings) ----
const kinds = o => plain(K.detect(o)).map(x => x.k).join();
assert.equal(kinds("As Vanquisher's Banner enters the battlefield, choose a creature type."), 'type');
assert.equal(kinds('As this creature enters, choose a creature type.\nThis creature is the chosen type in addition to its other types.'), 'type', 'Metallic Mimic (modern wording)');
assert.equal(kinds("As Painter's Servant enters the battlefield, choose a color."), 'color');
assert.equal(kinds('As this land enters, choose a basic land type.\nThis land is the chosen type in addition to its other types.'), 'land', 'Thran Portal');
assert.equal(kinds('When this land enters, choose a color.'), 'color', '"When it enters, choose a color"');
assert.equal(kinds('{T}: Choose a color. Add one mana of that color.'), '', 'an ability you activate later is not a choice on entry');
assert.equal(kinds('Flying\nWhenever this creature attacks, choose a creature type.'), '', 'a choice in a trigger is not on entry');
assert.equal(kinds('As this creature enters, choose a creature type.\nAs this creature enters, choose a color.'), 'type,color', 'two choices');
assert.equal(kinds('Counter target spell.'), '');
// ---- Keeping a choice ----
assert.deepEqual(plain(K.clean({ k: 'type', v: ' elf ' })), { k: 'type', v: 'Elf' }, 'spelling is tidied: capital letter');
assert.deepEqual(plain(K.clean({ k: 'type', v: 'time lord' })), { k: 'type', v: 'Time Lord' });
assert.equal(K.clean({ k: 'type', v: '<script>' }), undefined); assert.equal(K.clean({ k: 'type', v: 'x' }), undefined); assert.equal(K.clean({ k: 'color', v: 'X' }), undefined); assert.equal(K.clean({ k: 'land', v: 'Desert' }), undefined);
assert.deepEqual(plain(K.clean({ k: 'color', v: 'U' })), { k: 'color', v: 'U' }); assert.equal(K.label({ k: 'color', v: 'U' }), 'Blue'); assert.equal(K.label({ k: 'land', v: 'Island' }), 'Island');
assert.equal(K.annotate('Creature spells of the chosen type can\'t be countered.', { k: 'type', v: 'Elf' }), "Creature spells of the chosen type (Elf) can't be countered.");

// ---- Lines that use the choice ----
const BANNER = "As Vanquisher's Banner enters the battlefield, choose a creature type.\nCreatures you control of the chosen type get +1/+1.\nWhenever you cast a creature spell of the chosen type, draw a card.";
const OBELISK = 'As this artifact enters, choose a creature type.\nCreatures you control of the chosen type get +2/+2.';
const HERALDIC = 'As this artifact enters, choose a color.\nCreatures you control of the chosen color get +1/+0.\n{T}: Add one mana of the chosen color.';
const AUTOMATON = 'As Adaptive Automaton enters the battlefield, choose a creature type.\nAdaptive Automaton is the chosen type in addition to its other types.\nOther creatures you control of the chosen type get +1/+1.';
const PORTAL = 'This land enters tapped unless you control two or fewer other lands.\nAs this land enters, choose a basic land type.\nThis land is the chosen type in addition to its other types.';
const def = (id, type, oracle, x) => Object.assign({ id, face: id, type, oracle: oracle || '' }, x);
const e = (iid, d, c) => ({ c: Object.assign({ iid, c: {} }, c || {}), def: d });
const bonus = (m, k) => { const v = m.pt.get(k); return v ? v.dp + '/' + v.dt : 'none'; };
const board = (pid, ...entries) => ({ pid, entries });
const ELF = { k: 'type', v: 'Elf' };
let m = G.forBoards([board('A', e('b', def("Vanquisher's Banner", 'Artifact', BANNER), { ch: ELF }), e('elf', def('Elf', 'Creature — Elf Druid')), e('bear', def('Bear', 'Creature — Bear'))), board('B', e('opp', def('Opp Elf', 'Creature — Elf')))], { active: 'A' });
assert.equal(bonus(m, 'A|elf'), '1/1', 'the chosen type: Elf'); assert.equal(bonus(m, 'A|bear'), 'none'); assert.equal(bonus(m, 'B|opp'), 'none', '"you control": not the other player\'s Elf');
m = G.forBoards([board('A', e('b', def("Vanquisher's Banner", 'Artifact', BANNER)), e('elf', def('Elf', 'Creature — Elf')))], { active: 'A' });
assert.equal(bonus(m, 'A|elf'), 'none', 'nothing chosen yet: no effect');
m = G.forBoards([board('A', e('b', def("Vanquisher's Banner", 'Artifact', BANNER), { ch: { k: 'type', v: 'Merfolk' } }), e('elf', def('Elf', 'Creature — Elf')), e('mer', def('M', 'Creature — Merfolk Wizard')), e('ch', def('Changeling', 'Creature — Shapeshifter', '', { allTypes: true })))], { active: 'A' });
assert.equal(bonus(m, 'A|mer'), '1/1', 'changed to Merfolk'); assert.equal(bonus(m, 'A|elf'), 'none'); assert.equal(bonus(m, 'A|ch'), '1/1', 'a Changeling is every type');
m = G.forBoards([board('A', e('o', def('Obelisk of Urd', 'Artifact', OBELISK), { ch: { k: 'type', v: 'Goblin' } }), e('g', def('Goblin', 'Creature — Goblin Warrior')))], { active: 'A' }); assert.equal(bonus(m, 'A|g'), '2/2', 'plus two');
// colors
const BLUE = { k: 'color', v: 'U' };
m = G.forBoards([board('A', e('h', def('Heraldic Banner', 'Artifact', HERALDIC), { ch: BLUE }), e('u', def('Blue', 'Creature', '', { colors: ['U'] })), e('r', def('Red', 'Creature', '', { colors: ['R'] })))], { active: 'A' });
assert.equal(bonus(m, 'A|u'), '1/0', 'blue creatures get +1/+0'); assert.equal(bonus(m, 'A|r'), 'none');
// the card is the chosen type too (Adaptive Automaton, Thran Portal with a land type)
m = G.forBoards([board('A', e('a', def('Adaptive Automaton', 'Artifact Creature — Construct', AUTOMATON), { ch: ELF }), e('elf', def('Elf', 'Creature — Elf')))], { active: 'A' });
assert.match(m.types.get('A|a').line, /Construct Elf/, 'it is an Elf too'); assert.equal(bonus(m, 'A|elf'), '1/1', 'and other Elves get +1/+1'); assert.equal(bonus(m, 'A|a'), 'none', 'not itself');
m = G.forBoards([board('A', e('p', def('Thran Portal', 'Land', PORTAL), { ch: { k: 'land', v: 'Island' } }))], { active: 'A' });
assert.match(m.types.get('A|p').line, /Land — Island/, 'the land is an Island too');
// another player's published copy keeps the marker and uses the choice published with the card
const pub = { id: 'ban', face: "Vanquisher's Banner", type: 'Artifact', gr: plain(G.parseCard(def("Vanquisher's Banner", 'Artifact', BANNER))) };
assert.equal(plain(pub.gr)[0].chosen, 'type');
m = G.forBoards([board('A', e('b', pub, { ch: ELF }), e('elf', def('Elf', 'Creature — Elf')))], { active: 'A' }); assert.equal(bonus(m, 'A|elf'), '1/1', 'another player\'s Banner');
// reminders: lines about spells of the chosen type are kept
assert.ok(plain(R.triggerLines("Creature spells of the chosen type can't be countered.\n{T}: Add {C}.", true)).some(l => /chosen type/.test(l)), 'Cavern of Souls\' line is a reminder');
console.log('PASS choices: prompts are found in real wordings, choices are cleaned, "of the chosen type/color" lines and the card being the chosen type work (also published copies), nothing happens until chosen');
