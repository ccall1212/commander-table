/* Automatic checks for Station cards (Spacecraft) and the Horsemanship ability (js/station.js, grants.js, reminders.js, tracks.js, keywords.js). Run: node tests/test_station.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['station', 'grants', 'reminders', 'tracks', 'keywords']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8'), ctx);
const W = ctx.window, S = W.CTStation, G = W.CTGrants, R = W.CTReminders, T = W.CTTracks, K = W.CTKeywords;
const plain = v => JSON.parse(JSON.stringify(v));

// Real wordings (Scryfall oracle text)
const INSPIRIT = "Station (Tap another creature you control: Put charge counters equal to its power on this Spacecraft. Station only as a sorcery. It's an artifact creature at 8+.)\n1+ | At the beginning of combat on your turn, put your choice of a +1/+1 counter or two charge counters on up to one other target artifact.\n8+ | Flying\nOther artifacts you control have hexproof and indestructible.";
const SAWSHIP = "Station (Tap another creature you control: Put charge counters equal to its power on this Spacecraft. Station only as a sorcery. It's an artifact creature at 3+.)\n3+ | Flying, haste";
const CANDELA = "Flash\nWhen Candela enters, return up to one target creature you control to its owner's hand. It perpetually gets +1/+1.\nStation\n8+ | Flying\nWhenever Candela deals combat damage to a player, you may put a creature card with mana value 4 or less from your hand onto the battlefield.";
const LUMEN = "Station (Tap another creature you control: Put charge counters equal to its power on this Spacecraft. Station only as a sorcery. It's an artifact creature at 12+.)\n2+ | Other creatures you control get +1/+1.\n12+ | Flying, lifelink";
const BEAR = 'Trample';

// ---- Reading the parts ----
assert.deepEqual(plain(S.thresholds(INSPIRIT)), [1, 8]);
assert.equal(S.creatureAt(INSPIRIT), 8);
assert.equal(S.creatureAt(SAWSHIP), 3);
assert.deepEqual(plain(S.thresholds(LUMEN)), [2, 12]); assert.equal(S.creatureAt(LUMEN), 12);
assert.equal(S.creatureAt(CANDELA), 8, 'no reminder text: the last part');
assert.deepEqual(plain(S.thresholds(BEAR)), [], 'an ordinary card has no parts');
assert.deepEqual(plain(S.lineTiers(INSPIRIT).map(l => l.tier)), [0, 1, 8, 8], 'the line under 8+ belongs to 8+');
assert.equal(S.activeOracle(INSPIRIT, 0).includes('Flying'), false); assert.ok(S.activeOracle(INSPIRIT, 8).includes('Other artifacts you control have hexproof'));
assert.equal(S.chargeOf({ c: { Charge: 5 } }), 5); assert.equal(S.chargeOf({ c: { charge: 2, '+1/+1': 3 } }), 2); assert.equal(S.chargeOf({}), 0);

// ---- Grants only from the parts that are on ----
const inspirit = { id: 'ins', face: 'Inspirit, Flagship Vessel', type: 'Legendary Artifact — Spacecraft', oracle: INSPIRIT, pt: '5/5' };
const art = { id: 'art', face: 'Plain Rock', type: 'Artifact', oracle: '' };
const bear = { id: 'bear', face: 'Bear', type: 'Creature — Bear', oracle: '' };
const e = (iid, def, charge) => ({ c: { iid, c: charge ? { Charge: charge } : {} }, def });
const run = charge => G.forBoards([{ pid: 'A', entries: [e('i1', inspirit, charge), e('a1', art), e('b1', bear)] }], { active: 'A' });
const ids = (m, k) => (m.get(k) || []).map(x => x.id).sort().join('+');
for (const charge of [0, 1, 7]) { const m = run(charge); assert.equal(ids(m, 'A|a1'), '', `${charge} charge counters: other artifacts get nothing yet`); assert.equal(ids(m, 'A|i1'), '', `${charge}: no flying yet`); }
{ const m = run(8); assert.equal(ids(m, 'A|a1'), 'hexproof+indestructible', '8 charge counters: other artifacts are hexproof and indestructible'); assert.equal(ids(m, 'A|i1'), 'flying', 'and it flies'); assert.equal(ids(m, 'A|b1'), '', 'creatures that are not artifacts are not affected'); }
{ const m = run(20); assert.equal(ids(m, 'A|a1'), 'hexproof+indestructible'); }
// A Spacecraft with a printed power/toughness is an artifact creature at its last part, and not before
assert.equal((run(7).types.get('A|i1') || { line: '' }).line.includes('Creature'), false, 'not a creature at 7');
assert.ok(/Artifact Creature/.test(run(8).types.get('A|i1').line), 'a creature at 8: ' + JSON.stringify(plain(run(8).types.get('A|i1'))));
// a card that is not a Spacecraft is left alone
assert.equal(G.forBoards([{ pid: 'A', entries: [e('b1', bear)] }], { active: 'A' }).types.size, 0);
// Other wordings: own keywords, group pumps, and published (cleaned) grants keep the condition
const saw = { id: 'sw', face: 'Galvanizing Sawship', type: 'Artifact — Spacecraft', oracle: SAWSHIP, pt: '6/5' };
{ const m = G.forBoards([{ pid: 'A', entries: [e('s', saw, 2)] }], { active: 'A' }); assert.equal(ids(m, 'A|s'), ''); const m3 = G.forBoards([{ pid: 'A', entries: [e('s', saw, 3)] }], { active: 'A' }); assert.equal(ids(m3, 'A|s'), 'flying+haste', '3+ | Flying, haste'); }
const lumen = { id: 'lu', face: 'Lumen-Class Frigate', type: 'Artifact — Spacecraft', oracle: LUMEN, pt: '3/5' };
{ const mk = ch => G.forBoards([{ pid: 'A', entries: [e('l', lumen, ch), e('b1', bear)] }], { active: 'A' }); assert.equal(mk(1).pt.get('A|b1'), undefined, 'the +1/+1 for other creatures needs 2'); assert.equal(mk(2).pt.get('A|b1').dp, 1); }
{ const pub = Object.assign({}, inspirit, { gr: plain(G.parseCard(inspirit)) }); delete pub.oracle; const m = G.forBoards([{ pid: 'A', entries: [e('i1', pub, 8), e('a1', art)] }], { active: 'A' }); assert.equal(ids(m, 'A|a1'), 'hexproof+indestructible', 'another player\'s published grants keep the charge condition');
  const m7 = G.forBoards([{ pid: 'A', entries: [e('i1', pub, 7), e('a1', art)] }], { active: 'A' }); assert.equal(ids(m7, 'A|a1'), '', 'and are off below it'); }

// ---- Reminders: a part's trigger is listed with its marker, so the page shows it only while it works ----
const lines = plain(R.triggerLines(INSPIRIT, true));
assert.ok(lines.some(l => /^1\+ \| At the beginning of combat on your turn/.test(l)), 'the 1+ trigger is kept with its marker: ' + JSON.stringify(lines));
assert.ok(!lines.some(l => /^8\+ \|/.test(l) && /Flying/.test(l)), 'keywords are not reminders');

// ---- The tracker ----
const trk = plain(T.describe(inspirit));
assert.deepEqual(trk, { kind: 'station', labels: ['1+', '8+'], at: [1, 8], creatureAt: 8 });
assert.deepEqual(plain(T.state(trk, { c: { Charge: 3 } })), { on: [true, false], cur: 0, charge: 3 });
assert.deepEqual(plain(T.state(trk, { c: { Charge: 9 } })).on, [true, true]);
assert.deepEqual(plain(T.state(trk, { c: {} })).on, [false, false]);
assert.deepEqual(plain(T.describe({ type: 'Creature — Bear', oracle: BEAR })), null);
assert.deepEqual(plain(T.describe(Object.assign({}, inspirit, { trk }))), trk, 'a published tracker is read back');
assert.equal(T.describe(Object.assign({}, inspirit, { trk: { kind: 'station', labels: ['x'], at: [], creatureAt: 3 } })), null, 'a broken published tracker is refused');

// ---- Classes: the lines under "{cost}: Level N" work only once the Class has reached that level ----
const NINJA = "(Gain the next level as a sorcery to add its ability.)\nWhenever a creature you control leaves the battlefield, each opponent loses 1 life.\n{1}{B}: Level 2\nCreatures you control get +1/+0 and have menace.\n{B}: Level 3\nCreature cards in your graveyard have sneak {3}{B}.";
assert.deepEqual(plain(S.lineTiers(NINJA).map(l => l.level)), [0, 0, 2, 3], 'lines are tied to the level above them (the level-up lines themselves are skipped)');
const ninja = { id: 'nt', face: 'Ninja Teen', type: 'Enchantment — Class', oracle: NINJA };
const cls = (tk) => G.forBoards([{ pid: 'A', entries: [{ c: { iid: 'n1', c: {}, tk }, def: ninja }, e('b1', bear)] }], { active: 'A' });
assert.equal(ids(cls(undefined), 'A|b1'), '', 'level 1: no menace yet'); assert.equal(cls(undefined).pt.get('A|b1'), undefined, 'and no +1/+0');
assert.equal(ids(cls(2), 'A|b1'), 'menace', 'level 2: menace'); assert.equal(cls(2).pt.get('A|b1').dp, 1, 'and +1/+0');
assert.equal(ids(cls(3), 'A|b1'), 'menace', 'still on at level 3');
{ const pub = { id: 'nt', face: 'Ninja Teen', type: 'Enchantment — Class', gr: plain(G.parseCard(ninja)) }; const m1 = G.forBoards([{ pid: 'A', entries: [{ c: { iid: 'n1', c: {} }, def: pub }, e('b1', bear)] }], { active: 'A' }); assert.equal(ids(m1, 'A|b1'), '', 'another player\'s published Class keeps the level condition'); const m2 = G.forBoards([{ pid: 'A', entries: [{ c: { iid: 'n1', c: {}, tk: 2 }, def: pub }, e('b1', bear)] }], { active: 'A' }); assert.equal(ids(m2, 'A|b1'), 'menace'); }
const NINJA2 = "Whenever you attack, draw a card.\n{1}{R}: Level 2\nAt the beginning of your upkeep, each opponent loses 1 life.";
assert.ok(plain(R.triggerLines(NINJA2, true)).some(l => /^L2 \| At the beginning of your upkeep/.test(l)), 'a level 2 trigger is kept with its level marker');
assert.ok(plain(R.triggerLines(NINJA2, true)).some(l => /^Whenever you attack/.test(l)), 'the first level is always listed');

// ---- Horsemanship ----
assert.equal(K.fromOracle('Horsemanship\nWhenever this creature attacks, draw a card.', 'Creature — Human Knight').join(), 'horsemanship', 'printed at the start of a card');
assert.equal(plain(G.parse('Other Knights you control have horsemanship.', 'X'))[0].abilities.join(), 'horsemanship');
assert.equal(plain(G.parse('Equipped creature has flying and horsemanship.\nEquip {2}', 'Barding'))[0].abilities.join(), 'flying,horsemanship');
console.log('PASS station: parts are read from real Spacecraft wordings and light up by charge counters; granted abilities, own keywords, the creature type and reminders work only from the part that is on; Horsemanship is a known ability');
