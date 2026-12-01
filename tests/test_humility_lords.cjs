/* Automatic checks for Humility, Urborg-style "each land is a Swamp", and lords with a walk ability (js/grants.js). Run: node tests/test_humility_lords.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['station', 'grants']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8'), ctx);
const G = ctx.window.CTGrants, plain = v => JSON.parse(JSON.stringify(v));
const HUMILITY = 'All creatures lose all abilities and have base power and toughness 1/1.';
const URBORG = 'Each land is a Swamp in addition to its other land types.\n(Swamp lands have "{T}: Add {B}".)';
const ATLANTIS = 'Other Merfolk get +1/+1 and have islandwalk.';
const def = (id, type, oracle, extra) => Object.assign({ id, face: id, type, oracle: oracle || '' }, extra);
const e = (iid, d) => ({ c: { iid, c: {} }, def: d });
const board = (pid, ...entries) => ({ pid, entries });
const keyOf = (pid, iid) => pid + '|' + iid;

// ---- Humility ----
assert.deepEqual(plain(G.parse(HUMILITY, 'Humility')).map(g => [g.scope, g.base, g.loseAll, g.filters.creature]), [['all', '1/1', true, true]]);
assert.equal(plain(G.parse('All creatures lose all abilities.', 'Dress Down'))[0].base, null, 'without the base power and toughness');
let m = G.forBoards([board('A', e('h', def('hum', 'Enchantment', HUMILITY)), e('c1', def('dragon', 'Creature — Dragon', 'Flying', { pt: '5/5' }))), board('B', e('c2', def('bear', 'Creature — Bear', '', { pt: '2/2' })))], { active: 'A' });
assert.equal(m.pt.get(keyOf('A', 'c1')).base, '1/1', 'a Dragon is a 1/1'); assert.equal(m.pt.get(keyOf('B', 'c2')).base, '1/1', "and so is the other player's Bear");
assert.equal(m.lose.get(keyOf('A', 'c1')).all, true, 'and it loses all abilities'); assert.equal(m.lose.get(keyOf('B', 'c2')).all, true);
assert.equal(m.pt.get(keyOf('A', 'h')), undefined, 'the enchantment is not a creature');

// ---- Urborg, Tomb of Yawgmoth ----
const u = plain(G.parse(URBORG, 'Urborg, Tomb of Yawgmoth'));
assert.equal(u.length, 1); assert.deepEqual(u[0].types, { mode: 'add', M: [], S: ['Swamp'] }); assert.equal(u[0].scope, 'all'); assert.equal(u[0].filters.type, 'Land');
m = G.forBoards([board('A', e('urb', def('urb', 'Legendary Land', URBORG)), e('f', def('forest', 'Basic Land — Forest')), e('x', def('rock', 'Artifact'))), board('B', e('i', def('island', 'Basic Land — Island')))], { active: 'A' });
assert.match(m.types.get(keyOf('A', 'f')).line, /Land — Forest Swamp/, "a Forest is a Forest Swamp"); assert.match(m.types.get(keyOf('B', 'i')).line, /Island Swamp/, "the other player's lands too");
assert.match(m.types.get(keyOf('A', 'urb')).line, /Swamp/, 'Urborg itself'); assert.equal(m.types.get(keyOf('A', 'x')), undefined, 'an artifact is not a land');

// ---- A lord that also gives a walk ability: only the +1/+1 ----
const a = plain(G.parse(ATLANTIS, 'Lord of Atlantis'));
assert.equal(a.length, 1); assert.deepEqual(a[0].pt, { dp: 1, dt: 1 }); assert.deepEqual(a[0].abilities, []); assert.equal(a[0].other, true); assert.equal(a[0].filters.tribe, 'Merfolk'); assert.equal(a[0].scope, 'all', 'it names no controller: every Merfolk');
m = G.forBoards([board('A', e('lord', def('lord', 'Creature — Merfolk', ATLANTIS, { pt: '2/2' })), e('m1', def('merfolk', 'Creature — Merfolk Wizard')), e('b', def('bear', 'Creature — Bear'))), board('B', e('m2', def('merfolk2', 'Creature — Merfolk Rogue')))], { active: 'A' });
assert.equal(m.pt.get(keyOf('A', 'm1')).dp, 1); assert.equal(m.pt.get(keyOf('B', 'm2')).dp, 1, "the opponent's Merfolk get it too");
assert.equal(m.pt.get(keyOf('A', 'lord')), undefined, 'other Merfolk: not itself'); assert.equal(m.pt.get(keyOf('A', 'b')), undefined, 'a Bear does not');
assert.equal((m.get(keyOf('A', 'm1')) || []).length, 0, 'islandwalk has no icon, so no ability is shown');
assert.equal(plain(G.parse('Other Zombies you control get +1/+1 and have swampwalk.', 'Lord of the Undead'))[0].pt.dp, 1);
assert.equal(plain(G.parse('Other Elves you control get +1/+1 and have flying and forestwalk.', 'X'))[0].abilities.join(), 'flying', 'known abilities are kept');
// not static effects: left alone
assert.equal(G.parse('Creatures you control get +1/+1 and have trample until end of turn.', 'Overrun').length, 0);
assert.equal(G.parse('Other Elves you control get +1/+1 and have forestwalk as long as you control a Forest.', 'X').length, 0);
// the published (cleaned) copies keep working
const pubH = { id: 'hum', face: 'Humility', type: 'Enchantment', gr: plain(G.parse(HUMILITY, 'Humility')) };
m = G.forBoards([board('A', e('h', pubH), e('c1', def('dragon', 'Creature — Dragon', '', { pt: '5/5' })))], { active: 'A' }); assert.equal(m.pt.get(keyOf('A', 'c1')).base, '1/1', "another player's Humility");
console.log('PASS humility and lords: Humility (everyone is a 1/1 with no abilities), each land is a Swamp, a lord with islandwalk gives only its +1/+1, static lines only');
