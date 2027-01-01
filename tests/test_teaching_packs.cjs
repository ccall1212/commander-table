'use strict';
const assert = require('node:assert/strict');
global.window = global;
require('../js/jumpstart-index.js');
require('../js/jumpstart-lessons.js');
require('../js/teaching-packs.js');

const lands = {
  W: ['Plains', 'Thriving Heath'], U: ['Island', 'Thriving Isle'],
  B: ['Swamp', 'Thriving Moor'], R: ['Mountain', 'Thriving Bluff'],
  G: ['Forest', 'Thriving Grove']
};
const packs = CTTeachingPacks;
assert.equal(packs.length, 10);
for (const field of ['id', 'theme', 'cover']) assert.equal(new Set(packs.map(p => p[field])).size, 10);
for (const c in lands) assert.equal(packs.filter(p => p.colors === c).length, 2);
assert.deepEqual(new Set(packs.flatMap(p => p.lessons)), new Set(CTJumpLessons.lessons.map(l => l.id)));

const halves = packs.map(pack => {
  const { id, colors, cards, lessons } = pack;
  assert.match(id, /^learn_[a-z_]+$/);
  assert.equal(pack.set, 'LEARN');
  assert.equal(pack.variant, 1);
  assert.ok(pack.blurb.trim());
  assert.equal(pack.lands, 8);
  assert.equal(new Set(cards.map(([, name]) => name)).size, cards.length);
  const [basic, thriving] = lands[colors];
  const list = cards.flatMap(([qty, name]) => {
    assert.equal(qty, name === basic ? 7 : 1, name);
    const card = CTJumpIndex[name];
    assert.ok(card, 'Missing from card index: ' + name);
    assert.equal(card.kind === 'land', [basic, thriving].includes(name), name);
    return Array(qty).fill({ ...card, name, color: colors });
  });
  assert.equal(list.length, 20);
  const creatures = list.filter(c => c.kind === 'creature');
  const spells = list.filter(c => c.kind === 'spell');
  const costs = values => values.map(n => (n > 1 ? '{' + (n - 1) + '}' : '') + '{' + colors + '}').sort();
  assert.deepEqual(creatures.map(c => c.cost).sort(), costs([1, 2, 2, 2, 3, 3, 3, 4, 5]), id);
  assert.deepEqual(spells.map(c => c.cost).sort(), costs([1, 2, 3]), id);
  const abilities = creatures.flatMap(c => c.abilities || []);
  assert.ok(abilities.includes('flying') || abilities.includes('reach'), id + ' needs an aerial blocker');
  assert.ok(lessons.length >= 1 && lessons.length <= 3);
  for (const lesson of lessons) assert.ok(abilities.includes(lesson), id + ' needs ' + lesson);
  assert.ok(creatures.find(c => c.name === pack.cover)?.abilities?.some(a => lessons.includes(a)), pack.cover);
  return list;
});

function choose(n, k) {
  let count = 1;
  for (let i = 1; i <= k; i++) count = count * (n - i + 1) / i;
  return count;
}

// On the play, no mulligans. Count each possible mix of lands in eight cards.
// A Thriving land is usable only if it was in the first seven and played first.
// With just two such lands we can still cast a one-drop on turn two.
function earlyCreature(deck) {
  const creatures = deck.filter(c => c.kind === 'creature');
  const [first, second] = [...new Set(creatures.map(c => c.color))];
  const basics = color => deck.filter(c => c.name === lands[color][0]).length;
  const left = basics(first), right = second ? basics(second) : 0;
  const tapped = deck.filter(c => c.name.startsWith('Thriving ')).length;
  const nonlands = deck.length - left - right - tapped;
  let hits = 0;
  for (let a = 0; a <= Math.min(8, left); a++) {
    for (let b = 0; b <= Math.min(8 - a, right); b++) {
      for (let t = 0; t <= Math.min(8 - a - b, tapped); t++) {
        const ways = choose(left, a) * choose(right, b) * choose(tapped, t);
        const k = 8 - a - b - t;
        // Of eight possible positions for the turn-two draw, t contain a tapped land.
        for (const [positions, dual] of [[8 - t, t > 0], [t, t > 1]]) {
          const mana = Math.min(2, a + b + Number(dual));
          const playable = creatures.filter(c => (dual || (c.color === first ? a : b)) &&
            (c.cost === '{' + c.color + '}' || (mana === 2 && c.cost === '{1}{' + c.color + '}'))).length;
          hits += ways * positions * (choose(nonlands, k) - choose(nonlands - playable, k));
        }
      }
    }
  }
  return hits / (8 * choose(deck.length, 8));
}

const results = { mono: [], two: [] };
for (const [i, half] of halves.entries()) {
  for (const other of halves.slice(i + 1)) {
    const deck = half.concat(other);
    assert.equal(deck.length, 40);
    const group = half[0].color === other[0].color ? 'mono' : 'two';
    results[group].push(earlyCreature(deck));
  }
}
assert.equal(results.mono.length, 5);
assert.equal(results.two.length, 40);
for (const [group, odds] of Object.entries(results)) {
  assert.equal(new Set(odds).size, 1);
  const percent = (100 * odds[0]).toFixed(2);
  assert.equal(percent, group === 'mono' ? '81.63' : '76.91', 'Compare with JUMPSTART-BALANCE.md');
  console.log(group, odds.length, 'pairs, castable creature by turn two:', percent + '%');
}
const opening = [2, 3, 4].reduce((n, k) => n + choose(16, k) * choose(24, 7 - k), 0) / choose(40, 7);
assert.equal((100 * opening).toFixed(2), '79.03');
console.log('Opening seven with 2–4 lands:', (100 * opening).toFixed(2) + '%');
