/* Automatic checks for card colors (color anthems such as Crusade and Bad Moon) and the Gods' devotion ("As long as your devotion to red and white is less than seven,
 * Iroas isn't a creature"), plus a guard that the game says "color", never "colour". Run: node tests/test_colors_gods.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['station', 'grants']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8'), ctx);
const G = ctx.window.CTGrants, plain = v => JSON.parse(JSON.stringify(v));
const def = (id, type, extra) => Object.assign({ id, face: id, type, oracle: '', mana: '' }, extra); // a real definition always carries its mana cost (empty for a land)
const e = (iid, d, c) => ({ c: Object.assign({ iid, c: {} }, c || {}), def: d });
const bonus = (m, k) => { const v = m.pt.get(k); return v ? v.dp + '/' + v.dt : 'none'; };

// ---- Colors of a card ----
assert.deepEqual(plain(G.cardColors({}, def('a', 'Creature', { colors: ['W', 'U'] }))), ['W', 'U'], 'the real colors');
assert.deepEqual(plain(G.cardColors({}, def('a', 'Creature', { colors: [], mana: '{2}{R}' }))), [], 'a Devoid card is colorless although its cost has red');
assert.deepEqual(plain(G.cardColors({}, def('a', 'Creature', { mana: '{1}{B/R}{W/P}' }))).sort(), ['B', 'R', 'W'], 'old decks: worked out from the mana cost (hybrid and Phyrexian symbols)');
assert.deepEqual(plain(G.cardColors({}, def('a', 'Land'))), [], 'a land has no color');
assert.deepEqual(plain(G.cardColors({ fd: true }, def('a', 'Creature', { colors: ['W'] }))), [], 'a face-down card is colorless');
assert.deepEqual(plain(G.cardColors({ fl: true }, def('a', 'Creature', { colors: ['W'], backName: 'B', backColors: ['B'] }))), ['B'], 'a turned-over double-faced card uses its back face');
assert.deepEqual(plain(G.cardColors({ tok: 1 }, def('t', 'Token Creature — Soldier', { isToken: true, tokenColors: ['W'] }))), ['W'], 'a token has its own colors');

// ---- Color anthems ----
const CRUSADE = 'White creatures get +1/+1.', BADMOON = 'Black creatures get +1/+1.';
assert.deepEqual(plain(G.parse(CRUSADE, 'Crusade'))[0].filters, { colors: ['W'], creature: true }); assert.equal(plain(G.parse(CRUSADE, 'Crusade'))[0].scope, 'all');
assert.deepEqual(plain(G.parse('Nonblack creatures you control get +1/+1.', 'X'))[0].filters, { notColors: ['B'], creature: true });
assert.deepEqual(plain(G.parse('Other white creatures you control get +1/+1.', 'X'))[0].filters, { colors: ['W'], creature: true });
assert.equal(plain(G.parse('Colorless creatures get +1/+1.', 'X'))[0].filters.colorless, true);
assert.equal(G.parse('Creatures get +1/+1.', 'X').length, 0, 'a plain "Creatures get +1/+1" is still not guessed at');
const crusade = def('crusade', 'Enchantment', { oracle: CRUSADE });
const boards = [
  { pid: 'A', entries: [e('cr', crusade), e('w1', def('Soldier', 'Creature — Soldier', { colors: ['W'] })), e('b1', def('Zombie', 'Creature — Zombie', { colors: ['B'] })), e('c1', def('Golem', 'Artifact Creature — Golem', { colors: [] })), e('rock', def('Rock', 'Artifact', { colors: [] }))] },
  { pid: 'B', entries: [e('w2', def('Angel', 'Creature — Angel', { colors: ['W'] })), e('wb', def('Orzhov', 'Creature — Human', { colors: ['W', 'B'] }))] }
];
let m = G.forBoards(boards, { active: 'A' });
assert.equal(bonus(m, 'A|w1'), '1/1', 'a white creature'); assert.equal(bonus(m, 'B|w2'), '1/1', "and the other player's white creature"); assert.equal(bonus(m, 'B|wb'), '1/1', 'a white-black creature is white');
assert.equal(bonus(m, 'A|b1'), 'none', 'a black creature'); assert.equal(bonus(m, 'A|c1'), 'none', 'a colorless creature'); assert.equal(bonus(m, 'A|rock'), 'none', 'a non-creature');
assert.equal(m.usesColors, true, 'the page learns that colors matter');
assert.equal(G.forBoards([{ pid: 'A', entries: [e('w1', def('Soldier', 'Creature', { colors: ['W'] }))] }], {}).usesColors, false);
// old decks: colors worked out from the mana cost
m = G.forBoards([{ pid: 'A', entries: [e('cr', crusade), e('w1', def('Old Soldier', 'Creature — Soldier', { mana: '{1}{W}' })), e('b1', def('Old Zombie', 'Creature — Zombie', { mana: '{1}{B}' }))] }], {});
assert.equal(bonus(m, 'A|w1'), '1/1'); assert.equal(bonus(m, 'A|b1'), 'none');
// another player's published copy
const pub = { id: 'crusade', face: 'Crusade', type: 'Enchantment', gr: plain(G.parse(CRUSADE, 'Crusade')) };
m = G.forBoards([{ pid: 'A', entries: [e('cr', pub), e('w1', def('Soldier', 'Creature', { colors: ['W'] })), e('b1', def('Zombie', 'Creature', { colors: ['B'] }))] }], {});
assert.equal(bonus(m, 'A|w1'), '1/1'); assert.equal(bonus(m, 'A|b1'), 'none');
// Bad Moon and Crusade together
m = G.forBoards([{ pid: 'A', entries: [e('cr', crusade), e('bm', def('bm', 'Enchantment', { oracle: BADMOON })), e('wb', def('Orzhov', 'Creature', { colors: ['W', 'B'] }))] }], {});
assert.equal(bonus(m, 'A|wb'), '2/2', 'a white-black creature gets both');

// ---- The Gods ----
const IROAS = "Indestructible\nAs long as your devotion to red and white is less than seven, Iroas isn't a creature.\nCreatures you control have menace.\nPrevent all damage that would be dealt to attacking creatures you control.";
const g = plain(G.parse(IROAS, 'Iroas, God of Victory'));
assert.deepEqual(g[0].when, { devotionBelow: { colors: ['R', 'W'], n: 7 } }); assert.deepEqual(g[0].types, { mode: 'remove', M: ['Creature'], S: [] });
assert.deepEqual(plain(G.parse("As long as your devotion to white is less than five, Heliod isn't a creature.", 'Heliod, God of the Sun'))[0].when.devotionBelow, { colors: ['W'], n: 5 });
const iroas = def('iroas', 'Legendary Enchantment Creature — God', { oracle: IROAS, mana: '{2}{R}{W}', pt: '7/4' });
const god = (...extra) => G.forBoards([{ pid: 'A', entries: [e('i', iroas), e('c', def('Bear', 'Creature — Bear')), ...extra] }, { pid: 'B', entries: [e('r', def('Opp Red', 'Creature', { mana: '{R}{R}{R}{R}' }))] }], {});
const isCreature = mm => !/Creature/.test((mm.types.get('A|i') || { line: 'Creature' }).line.split('—')[0]);
assert.equal(isCreature(god()), true, 'devotion 2 (Iroas itself): not a creature');
assert.equal(isCreature(god(e('x1', def('R1', 'Creature', { mana: '{1}{R}{R}' })), e('x2', def('W1', 'Creature', { mana: '{W}{W}' })))), true, 'devotion 6: still not a creature (the opponent\'s red does not count)');
const seven = god(e('x1', def('R1', 'Creature', { mana: '{1}{R}{R}' })), e('x2', def('W1', 'Creature', { mana: '{W}{W}' })), e('x3', def('RW', 'Creature', { mana: '{R/W}' })));
assert.equal(isCreature(seven), false, 'devotion 7 (a hybrid symbol counts once): Iroas is a creature');
assert.match(god().types.get('A|i').line, /Legendary Enchantment — God/, 'the God keeps its other types');
assert.equal((god().get('A|c') || []).map(x => x.id).join(), 'menace', 'its own "creatures you control have menace" still works');
assert.equal((god().get('A|i') || []).length, 0, 'but it does not give itself menace while it is not a creature');
assert.equal((seven.get('A|i') || []).map(x => x.id).join(), 'menace', 'and does once it is');
// a devotion that cannot be known (another player's older version publishes no mana costs) leaves the God a creature; "count as a creature" (set by hand) does too
assert.equal(isCreature(god(e('unk', def('Unknown cost', 'Creature', { mana: undefined }), {}))), false, "a permanent without a published mana cost: the devotion is unknown, so Iroas stays a creature");
assert.equal(G.devotion([e('a', def('A', 'Creature', { mana: '{R}' })), e('b', def('B', 'Creature', { mana: undefined }))], ['R']), null, 'the count says it cannot know');
assert.equal(G.devotion([e('a', def('A', 'Creature', { mana: '{R}' })), e('l', def('Forest', 'Basic Land — Forest')), e('t', def('Token', 'Token Creature', { isToken: true }))], ['R']), 1, 'lands and tokens have no cost and do not make it unknown');
const forced = G.forBoards([{ pid: 'A', entries: [e('i', iroas, { dv: 1 }), e('c', def('Bear', 'Creature — Bear'))] }], {});
assert.equal(isCreature(forced), false, 'counted as a creature by hand: devotion 2 is not enough, but the flag says it is');
// face-down and tokens add no devotion; a published copy keeps the condition
assert.equal(isCreature(god(e('f', def('Hidden', 'Creature', { mana: '{R}{R}{R}{R}{R}{R}' }), { fd: true }))), true, 'a face-down permanent has no mana cost');
const pubI = { id: 'iroas', face: 'Iroas, God of Victory', type: 'Legendary Enchantment Creature — God', mana: '{2}{R}{W}', gr: plain(G.parseCard(iroas)) };
assert.equal(isCreature(G.forBoards([{ pid: 'A', entries: [e('i', pubI), e('x', def('R4', 'Creature', { mana: '{R}{R}{R}{R}' })), e('y', def('W2', 'Creature', { mana: '{W}{W}' }))] }], {})), false, "another player's Iroas: devotion 2 + 4 + 2 = 8");

// ---- Spelling: the game says "color" ----
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? (['node_modules', '.git', 'fixtures', 'vendor'].includes(x.name) ? [] : walk(path.join(d, x.name))) : [path.join(d, x.name)]);
const bad = walk(path.join(__dirname, '..')).filter(f => /\.(js|css|html|md|cjs|py)$/.test(f) && !/precons\.js$|test_colors_gods\.cjs$/.test(f) && /colour/i.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(path.join(__dirname, '..'), f));
assert.deepEqual(bad, [], 'these files say "colour": ' + bad.join(', '));
console.log('PASS colors and gods: color anthems by real or mana-cost colors (white, nonblack, colorless), the Gods are creatures only at their devotion, nothing says "colour"');
