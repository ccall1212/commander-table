/* Run with node tests/test_learn_hand.cjs. Uses the shipped card names, counts
 * and mana costs. Only selected example attackers have fixture power/toughness. */
'use strict';
const assert = require('node:assert/strict');
global.window = global;
for (const file of ['learn-hand', 'teaching-packs', 'starter-decks', 'jumpstart', 'jumpstart-index', 'jumpstart-lessons']) require('../js/' + file + '.js');
const H = CTLearnHand;
const pt = {
  'Coral Merfolk': '2/1', 'Coral Eel': '2/1', 'Child of Night': '2/1', 'Typhoid Rats': '1/1',
  'Raging Goblin': '1/1', 'Charging Badger': '1/1',
  'Savannah Lions': '2/1', 'Silverbeak Griffin': '2/2', 'Druid of the Cowl': '1/3', 'Metropolis Sprite': '1/2',
  'Inkrise Infiltrator': '1/2', 'Goblin Trailblazer': '2/1', 'Naga Vitalist': '1/2', 'Thornweald Archer': '2/1',
  'Weaselback Redcap': '1/1', 'Patchwork Automaton': '1/1', 'Youthful Valkyrie': '1/3', 'Black Cat': '1/1',
  'Shambling Ghoul': '2/3', 'Fencing Ace': '1/1', 'Fanatical Firebrand': '1/1'
};
const basics = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
function setup(names) {
  const defs = {};
  const cards = names.map((name, i) => {
    const d = CTJumpIndex[name];
    const type = basics.includes(name) ? 'Basic Land — ' + name : d.kind === 'land' ? 'Land' : d.kind === 'creature' ? 'Creature' : 'Sorcery';
    defs[name] = { name, type, mana: d.cost, pt: pt[name], oracle: (d.abilities || []).join(', ') };
    return { iid: 'p_' + i, id: name, t: false };
  });
  return { defs, zones: { hand: cards.splice(0, 7), battlefield: [], library: cards, graveyard: [] } };
}
function play(me, iid) {
  const z = me.zones, i = z.hand.findIndex(c => c.iid === iid);
  assert.ok(i >= 0, 'highlighted card is in hand');
  z.battlefield.push(...z.hand.splice(i, 1));
}
function deal(lists) {
  const me = setup(lists.flatMap(p => p.cards.flatMap(([n, name]) => Array(n).fill(name))));
  const z = me.zones, before = new Set(z.hand.concat(z.library));
  assert.ok(H.prepare(me), 'playable opening for ' + lists.map(p => p.id).join(' + '));
  assert.equal(z.hand.length, 7);
  assert.equal(z.library.length, before.size - 7);
  assert.deepEqual(new Set(z.hand.concat(z.library)), before, 'no added, lost or duplicated cards');
  assert.ok(z.hand.filter(c => basics.includes(c.id)).length >= 3);
  play(me, H.snapshot(me).handLandIid);
  z.hand.push(z.library.shift());
  play(me, H.snapshot(me).handLandIid);
  const s = H.snapshot(me);
  assert.ok(s.spell && s.paymentIids.length >= 1 && s.paymentIids.length <= 2, 'playable on turn two');
  assert.equal(new Set(s.paymentIids).size, s.paymentIids.length);
  const colors = s.paymentIids.map(id => 'WUBRG'[basics.indexOf(z.battlefield.find(c => c.iid === id).id)]);
  for (const symbol of s.spell.mana.match(/[WUBRG]/g) || []) {
    assert.ok(colors.includes(symbol), 'has mana for ' + s.spell.mana);
    colors.splice(colors.indexOf(symbol), 1);
  }
  assert.equal(colors.length, Number(s.spell.mana.match(/[12]/)?.[0]) || 0, 'generic cost');
}
for (const starter of CTStarterDecks) deal([starter]);
const picks = CTJumpstart.filter(p => CTJumpLessons.picks[p.id]);
let pairs = 0;
for (const first of picks) for (const second of picks) if (first !== second) { deal([first, second]); pairs++; }
for (const first of CTTeachingPacks) for (const second of CTTeachingPacks) {
  if (first !== second) { deal([first, second]); pairs++; }
}
assert.equal(pairs, 222, 'all ordered beginner and teaching pairs');

const practice = setup(['Savannah Lions', 'Plains', 'Plains', 'Mountain', 'Plains', 'Plains', 'Forest', 'Island', 'Swamp']);
const table = { openingDeal: 'test', turnSeq: 1, order: ['me', 'other'] };
let checkpoint = H.startTurn(practice, table);
const hint = () => H.hint(practice, table, checkpoint);
assert.match(hint(), /Skip your first draw/);
play(practice, 'p_1');
assert.match(hint(), /Land played/);
play(practice, 'p_2');
assert.match(hint(), /Two new lands/);
practice.zones.hand.push(practice.zones.battlefield.pop());
practice.zones.hand.push(practice.zones.library.shift());
assert.match(hint(), /first player skips/);
practice.zones.battlefield[0].t = true;
table.turnSeq = 3;
assert.match(hint(), /turn order/);
checkpoint = H.startTurn(practice, table);
assert.match(hint(), /Untap All/);
practice.zones.battlefield[0].t = false;
assert.match(hint(), /Remember your draw/);
practice.zones.hand.push(practice.zones.library.shift());
play(practice, 'p_0');
practice.zones.battlefield.at(-1).st = ['sick'];
assert.match(hint(), /Haste/);
practice.zones.battlefield.at(-1).ts = ['haste'];
assert.doesNotMatch(hint(), /Haste/);

// Seven lands can still be repaired. Don't count a nonbasic or an already tapped source.
const white = setup([...Array(7).fill('Mountain'), 'Silverbeak Griffin', 'Plains', 'Plains', 'Thriving Heath']);
assert.ok(H.prepare(white));
const z = white.zones;
for (let i = 0; i < 2; i++) {
  const s = H.snapshot(white);
  assert.equal(s.handLandName, 'Plains', 'double white needs two Plains');
  play(white, s.handLandIid);
}
assert.equal(H.snapshot(white).paymentIids.length, 2);
z.battlefield[0].t = true;
z.battlefield.push(z.library.find(c => c.id === 'Thriving Heath'));
assert.equal(H.snapshot(white).spell, null, 'tapped lands cannot pay');
z.battlefield[0].t = false;
white.defs['Silverbeak Griffin'].mana = '{W}{R}';
assert.equal(H.snapshot(white).spell, null, 'two Plains cannot pay red');
play(white, z.hand.find(c => c.id === 'Mountain').iid);
assert.ok(H.snapshot(white).spell, 'one Plains and one Mountain can pay a two-color cost');
for (const mana of ['{X}{W}', '{W}{W}{W}', '{2}{R}', '{1}{C}', '', '{W/P}']) {
  white.defs['Silverbeak Griffin'].mana = mana;
  assert.equal(H.snapshot(white).spell, null, 'do not guess a cost for ' + mana);
}
const hard = setup(['Savannah Lions', 'Thriving Heath', 'Plains', 'Plains', 'Plains', 'Island', 'Forest']);
const lion = hard.defs['Savannah Lions'];
for (const rule of ['Defender', 'This creature can’t attack alone.', 'As an additional cost to cast this spell, sacrifice a creature.']) {
  lion.oracle = rule;
  assert.equal(H.prepare(hard), false, 'avoid ' + rule);
}
lion.oracle = '';
lion.pt = '0/2';
assert.equal(H.prepare(hard), false);
lion.pt = '2/1';
play(hard, 'p_0');
const card = hard.zones.battlefield[0];
card.st = ['sick', 'vigilance'];
assert.equal(H.snapshot(hard).creatures[0].canAttack, false, 'vigilance does not bypass sickness');
card.st.push('haste');
assert.equal(H.snapshot(hard).creatures[0].canAttack, true);
card.t = true;
assert.equal(H.snapshot(hard).creatures[0].canAttack, false, 'tapped haste creatures still cannot attack');
card.t = false;
const current = H.snapshot(hard, () => ({ pt: '4/3', abilities: ['haste', 'double strike', 'lifelink'] })).creatures[0];
assert.equal(current.power, 4);
assert.ok(current.doubleStrike && current.lifelink && !current.vigilance, 'use the table’s effective stats and abilities');
console.log('PASS learn hand: ' + CTStarterDecks.length + ' starters and ' + pairs + ' ordered beginner pairs, mana, sickness and current abilities');
