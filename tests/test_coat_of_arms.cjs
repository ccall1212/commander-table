/* Automatic checks for "Each creature gets +1/+1 for each other creature on the battlefield that shares at least one creature type with it" (Coat of Arms, js/grants.js).
 * Run: node tests/test_coat_of_arms.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/grants.js'), 'utf8'), ctx);
const G = ctx.window.CTGrants;
const plain = v => JSON.parse(JSON.stringify(v));
const COAT = 'Each creature gets +1/+1 for each other creature on the battlefield that shares at least one creature type with it.';
const g = plain(G.parse(COAT, 'Coat of Arms'));
assert.equal(g.length, 1); assert.deepEqual(g[0].shares, { dp: 1, dt: 1 }); assert.equal(g[0].scope, 'all'); assert.equal(g[0].filters.creature, true);
assert.equal(plain(G.parse('Each creature gets +1/+1 for each other creature you control.', 'X')).length, 0, 'other "for each" wordings are not this card');

const coat = { id: 'coat', face: 'Coat of Arms', type: 'Artifact', oracle: COAT };
const cr = (id, type, extra) => Object.assign({ id, face: id, type, oracle: '' }, extra);
const e = (iid, def) => ({ c: { iid, c: {} }, def });
const boards = [
  { pid: 'A', entries: [e('coat', coat), e('elfW', cr('Elf Warrior', 'Creature — Elf Warrior')), e('elfD', cr('Elf Druid', 'Creature — Elf Druid')), e('rock', cr('Rock', 'Artifact'))] },
  { pid: 'B', entries: [e('gobW', cr('Goblin Warrior', 'Creature — Goblin Warrior')), e('hum', cr('Human Wizard', 'Creature — Human Wizard')), e('bare', cr('No Types', 'Creature'))] }
];
const bonus = (m, k) => { const v = m.get(k); return v ? v.dp + '/' + v.dt : 'none'; };
let m = G.forBoards(boards, { active: 'A' });
assert.equal(bonus(m.pt, 'A|elfW'), '2/2', 'Elf Warrior shares Elf with the Elf Druid and Warrior with the Goblin Warrior (everyone\'s creatures count)');
assert.equal(bonus(m.pt, 'A|elfD'), '1/1', 'Elf Druid shares Elf only with the Elf Warrior');
assert.equal(bonus(m.pt, 'B|gobW'), '1/1', 'Goblin Warrior shares Warrior with the Elf Warrior');
assert.equal(bonus(m.pt, 'B|hum'), 'none', 'Human Wizard shares nothing');
assert.equal(bonus(m.pt, 'B|bare'), 'none', 'a creature with no creature type shares nothing');
assert.equal(bonus(m.pt, 'A|rock'), 'none', 'an artifact that is not a creature gets nothing'); assert.equal(bonus(m.pt, 'A|coat'), 'none', 'nor does the Coat itself');
assert.match(m.pt.get('A|elfW').from[0].from, /Coat of Arms/, 'the badge can name the card');
// a Changeling shares with every creature that has a type
const withCh = JSON.parse(JSON.stringify(boards)); withCh[1].entries.push(e('ch', cr('Mirror', 'Creature — Shapeshifter', { allTypes: true })));
m = G.forBoards(withCh, { active: 'A' });
assert.equal(bonus(m.pt, 'B|ch'), '4/4', 'the Changeling shares with Elf Warrior, Elf Druid, Goblin Warrior and Human Wizard (not the typeless one)');
assert.equal(bonus(m.pt, 'B|hum'), '1/1', 'and the Human Wizard now shares with the Changeling');
assert.equal(bonus(m.pt, 'B|bare'), 'none');
// new types count: a creature that is turned into another type is counted by its new types
m = G.forBoards([{ pid: 'A', entries: [e('coat', coat), e('a', cr('A', 'Creature — Elf')), { c: { iid: 'b', c: {}, tys: ['Elf'] }, def: cr('B', 'Creature — Bear') }] }], { active: 'A' });
assert.equal(bonus(m.pt, 'A|a'), '1/1', 'a type added by hand counts'); assert.equal(bonus(m.pt, 'A|b'), '1/1');
// two Coats stack; another player's published copy works the same
const two = [{ pid: 'A', entries: [e('c1', coat), e('c2', coat), e('a', cr('A', 'Creature — Elf')), e('b', cr('B', 'Creature — Elf'))] }];
assert.equal(bonus(G.forBoards(two, { active: 'A' }).pt, 'A|a'), '2/2', 'two Coats of Arms');
const pub = { id: 'coat', face: 'Coat of Arms', type: 'Artifact', gr: plain(G.parse(COAT, 'Coat of Arms')) };
assert.equal(bonus(G.forBoards([{ pid: 'A', entries: [e('c1', pub), e('a', cr('A', 'Creature — Elf')), e('b', cr('B', 'Creature — Elf'))] }], { active: 'A' }).pt, 'A|a'), '1/1', 'published grants keep the sharing count');
console.log('PASS coat of arms: +1/+1 for each other creature that shares a creature type, counted for every creature on every board, Changelings share with all typed creatures');
