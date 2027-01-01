'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// Standalone script, with no document, network APIs or other scripts available.
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(require.resolve('../js/duel-cards.js'), 'utf8'), sandbox);
const cards = sandbox.window.CTDuelCards;
global.window = global;
require('../js/teaching-packs.js');
require('../js/jumpstart-index.js');
const names = new Set(CTTeachingPacks.flatMap(pack => pack.cards.map(([, name]) => name)));
// Keep the first local build's unfinished games playable after the list update.
const previous = ['Savannah Lions','Angel of Mercy','Elite Vanguard','Stormfront Pegasus','Nightguard Patrol',
  'Merfolk of the Pearl Trident','Maritime Guard','Blind Phantasm','Armored Cancrix','Divination','Leap',
  'Disperse','Shambling Ghoul','Alley Strangler','Goblin Assailant','Greenwood Sentinel'];
assert.deepEqual(new Set(Object.keys(cards)), new Set([...names, ...previous]));
assert.equal(names.size, 104);

// Scryfall power and toughness totals provide a cross-check for stats absent
// from the pack browser's index.
const totals = {
  learn_watch: [18, 23], learn_duelists: [16, 22], learn_wings: [17, 16],
  learn_tides: [18, 15], learn_fangs: [20, 17], learn_venom: [18, 21],
  learn_rush: [22, 18], learn_raiders: [21, 19], learn_canopy: [20, 23],
  learn_stampede: [23, 23]
};
for (const pack of CTTeachingPacks) {
  let power = 0, toughness = 0;
  for (const [qty, name] of pack.cards) {
    const card = cards[name], indexed = CTJumpIndex[name];
    assert.equal(card.name, name);
    assert.equal(card.kind, indexed.kind, name);
    assert.equal(card.color, pack.colors, name);
    assert.equal(card.thriving, name.startsWith('Thriving '), name);
    assert.ok(card.text.trim(), name);
    assert.ok(Number.isInteger(card.cost), name);
    const cost = card.cost ? (card.cost > 1 ? '{' + (card.cost - 1) + '}' : '') + '{' + card.color + '}' : '';
    assert.equal(cost, indexed.cost, name);
    assert.ok(Array.isArray(card.abilities), name);
    for (const keyword of card.abilities) assert.match(keyword, /^[a-z]+(-[a-z]+)*$/);
    const lessons = new Set([...card.abilities].filter(a => !['flash', 'enchant', 'fight'].includes(a)));
    assert.deepEqual(lessons, new Set(indexed.abilities || []), name);
    if (card.kind === 'creature') {
      assert.match(card.type, /Creature — /);
      assert.ok(Number.isInteger(card.p) && card.p > 0, name);
      assert.ok(Number.isInteger(card.t) && card.t > 0, name);
      power += qty * card.p;
      toughness += qty * card.t;
    } else {
      assert.equal(card.p, 0, name);
      assert.equal(card.t, 0, name);
      assert.match(card.type, card.kind === 'land' ? /Land/ : /Instant|Sorcery|Enchantment/);
    }
  }
  assert.deepEqual([power, toughness], totals[pack.id], pack.id);
}

const withFlash = Object.values(cards).filter(c => c.abilities.includes('flash')).map(c => c.name);
assert.deepEqual(withFlash.sort(), ['Slimebind', 'Wind Strider']);
assert.match(cards["Eyeblight's Ending"].type, /Instant/);
const elves = Object.values(cards).filter(c => c.kind === 'creature' && /\bElf\b/.test(c.type));
assert.deepEqual(elves.map(c => c.name).sort(), ['Elvish Visionary', 'Greenwood Sentinel', 'Thornweald Archer', 'Willow Elf']);
console.log('Offline duel cards verified:', names.size, 'cards across', CTTeachingPacks.length, 'packs.');
