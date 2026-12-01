/* Automatic check for "Enchanted creature gets +2/+2 for each Aura and Equipment attached to it" (With Great Power..., js/grants.js + js/cda.js). Run: node tests/test_with_great_power.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['station', 'grants', 'cda']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8'), ctx);
const G = ctx.window.CTGrants, C = ctx.window.CTCda, plain = v => JSON.parse(JSON.stringify(v));
const WGP = "Enchant creature you control\nEnchanted creature gets +2/+2 for each Aura and Equipment attached to it.\nAll damage that would be dealt to you is dealt to enchanted creature instead.";
const g = plain(G.parse(WGP, 'With Great Power...'));
assert.equal(g.length, 1); assert.deepEqual(g[0].each, { a: 2, b: 2, text: 'Aura and Equipment attached to it' }); assert.equal(g[0].scope, 'attached');
const def = (id, type, oracle, extra) => Object.assign({ id, face: id, type, oracle: oracle || '' }, extra);
const wgp = def('With Great Power...', 'Enchantment — Aura', WGP), greaves = def('Lightning Greaves', 'Artifact — Equipment', 'Equipped creature has haste and shroud.\nEquip {0}'), odric = def('Odric', 'Legendary Creature — Human Soldier', '', { pt: '3/3' });
const run = (...extra) => {
  const entries = [{ c: { iid: 'w', c: {}, att: { p: 'A', i: 'o' } }, def: wgp }, { c: { iid: 'o', c: {} }, def: odric }, ...extra];
  const cda = [{ pid: 'A', hand: 0, life: 40, battlefield: entries, graveyard: [] }];
  return G.forBoards([{ pid: 'A', entries }], { each: (each, pid, iid) => { const spec = C.parseEach(each.text); if (!spec) return null; const n = C.evaluate(spec, { boards: cda, pid, iid }); return { dp: each.a * n, dt: each.b * n }; } });
};
const bonus = (m, k) => { const v = m.pt.get(k); return v ? v.dp + '/' + v.dt : 'none'; };
assert.equal(bonus(run(), 'A|o'), '2/2', 'only the Aura itself is attached: +2/+2');
assert.equal(bonus(run({ c: { iid: 'g', c: {}, att: { p: 'A', i: 'o' } }, def: greaves }), 'A|o'), '4/4', 'with Lightning Greaves as well: +4/+4 (the count is of what is attached to the creature, not to the Aura)');
assert.equal(bonus(run({ c: { iid: 'g', c: {}, att: { p: 'A', i: 'o' } }, def: greaves }, { c: { iid: 'g2', c: {}, att: { p: 'A', i: 'o' } }, def: def('Another Aura', 'Enchantment — Aura') }), 'A|o'), '6/6', 'two more');
assert.equal(bonus(run({ c: { iid: 'g', c: {} }, def: greaves }), 'A|o'), '2/2', 'an Equipment lying unattached does not count');
assert.equal(bonus(run({ c: { iid: 'g', c: {}, att: { p: 'A', i: 'other' } }, def: greaves }), 'A|o'), '2/2', 'nor one attached to another creature');
// another player's published copy
const pub = Object.assign({}, wgp, { gr: plain(G.parseCard(wgp)) }); delete pub.oracle;
const entries = [{ c: { iid: 'w', c: {}, att: { p: 'A', i: 'o' } }, def: pub }, { c: { iid: 'o', c: {} }, def: odric }, { c: { iid: 'g', c: {}, att: { p: 'A', i: 'o' } }, def: greaves }];
const cda = [{ pid: 'A', hand: 0, life: 40, battlefield: entries, graveyard: [] }];
const mm = G.forBoards([{ pid: 'A', entries }], { each: (each, pid, iid) => { const n = C.evaluate(C.parseEach(each.text), { boards: cda, pid, iid }); return { dp: each.a * n, dt: each.b * n }; } });
assert.equal(bonus(mm, 'A|o'), '4/4', "another player's With Great Power...");
// a "for each" that counts the giver's own things still counts from the giver (Crown of Skemfar's Elves)
const crown = plain(G.parse('Enchanted creature gets +1/+1 for each Elf you control and has reach.', 'Crown'))[0];
assert.equal(crown.each.text, 'Elf you control');
console.log('PASS with great power: +2/+2 for each Aura and Equipment attached to the enchanted creature (counted on the creature, not on the Aura), also for another player\'s copy');
