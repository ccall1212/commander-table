/* Keep the beginner packs small enough to teach and within the practice engine's supported effects.
 * Run with node tests/test_jumpstart_beginner.cjs. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = vm.createContext({ window: {}, console });
for (const file of ['deck.js', 'jumpstart-beginner.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file), 'utf8'), ctx, { filename: file });
}
const { packs, cards } = ctx.window.CTBeginner;
const Deck = ctx.window.Deck || ctx.Deck;
assert.equal(packs.length, 10);
assert.equal(new Set(packs.map(p => p.id)).size, packs.length);
for (const color of 'WUBRG') assert.equal(packs.filter(p => p.colors === color).length, 2);

const used = new Set();
for (const pack of packs) {
  assert.match(pack.id, /^learn_[a-z]+$/);
  assert.equal(pack.set, 'EASY');
  assert.ok(pack.blurb && pack.theme);
  assert.equal(new Set(pack.cards.map(row => row[1])).size, pack.cards.length);
  const counts = { land: 0, creature: 0, sorcery: 0 };
  let early = 0;
  for (const [qty, name] of pack.cards) {
    assert.ok(Number.isInteger(qty) && qty > 0);
    const c = cards[name];
    assert.equal(c?.name, name);
    assert.ok(c.color === pack.colors || c.color === 'C', name);
    assert.ok(Object.hasOwn(counts, c.type), name);
    counts[c.type] += qty;
    if (c.type === 'creature' && /^[1]?[WUBRG]$/.test(c.cost)) early += qty;
    used.add(name);
  }
  assert.equal(counts.land, 8);
  assert.equal(pack.lands, counts.land);
  assert.equal(counts.creature + counts.sorcery, 12);
  assert.ok(counts.creature >= 9 && early >= 5, pack.id + ' needs a playable early hand');
}

assert.equal(used.size, Object.keys(cards).length);
for (const c of Object.values(cards)) {
  assert.ok(c.set && c.cn && c.typeLine && c.id && c.img.includes(c.id), c.name);
  assert.match(c.img, /^https:\/\/cards\.scryfall\.io\/normal\/front\//);
  if (c.type === 'land') {
    assert.equal(c.typeLine, 'Basic Land — ' + c.name);
    assert.equal(c.cost, '');
    continue;
  }
  assert.match(c.cost, /^([1-5]?[WUBRG]|[1-6])$/);
  if (c.type === 'creature') assert.ok(c.power > 0 && c.toughness > 0);
  if (c.flying) {
    assert.match(c.oracle, /^Flying( \([^()]+\))?$/);
    assert.equal(c.effect, undefined);
  } else if (c.effect) {
    const expected = {
      gain: 'When this creature enters, you gain ' + c.amount + ' life.',
      draw: 'Draw two cards.',
      destroy: 'Destroy target creature.',
      damage: c.name + ' deals ' + c.amount + ' damage to target creature.',
      counter: 'When this creature enters, put a +1/+1 counter on target creature you control.'
    };
    assert.equal(c.oracle, expected[c.effect], c.name);
    assert.equal(c.type, ['counter', 'gain'].includes(c.effect) ? 'creature' : 'sorcery');
    assert.ok(Number.isInteger(c.amount) && c.amount > 0);
    if (c.effect === 'counter') assert.equal(c.amount, 1);
    if (c.effect === 'draw') assert.equal(c.amount, 2);
  } else {
    assert.equal(c.type, 'creature');
    assert.equal(c.oracle, '', c.name);
  }
}
let pairs = 0;
for (let i = 0; i < packs.length; i++) {
  for (const other of packs.slice(i + 1)) {
    const parsed = Deck.parsePacks([packs[i], other]);
    assert.equal(parsed.warnings.length, 0);
    assert.equal(parsed.main.reduce((n, row) => n + row.qty, 0), 40);
    assert.equal(parsed.main.reduce((n, row) => n + (cards[row.name].type === 'land' ? row.qty : 0), 0), 16);
    pairs++;
  }
}
console.log('PASS beginner packs:', used.size, 'supported cards and', pairs, 'playable pairs');
