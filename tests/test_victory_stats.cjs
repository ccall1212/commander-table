'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('../js/victory-stats.js');
const { playKind, countsAsPlay, addPlay, commanderDamageDealt, buildRows } = window.CTVictoryStats;

assert.equal(playKind('Legendary Creature — Elf Druid'), 'creature');
assert.equal(playKind('Artifact Creature — Golem'), 'creature', 'an artifact creature counts as a creature');
assert.equal(playKind('Legendary Artifact — Equipment'), 'artifact');
assert.equal(playKind('Basic Land — Forest'), 'land');
assert.equal(playKind('Artifact Land'), 'land');
assert.equal(playKind('Enchantment — Aura'), 'enchantment');
assert.equal(playKind('Legendary Planeswalker — Jace'), 'planeswalker');
assert.equal(playKind('Instant'), 'instant');
assert.equal(playKind('Sorcery — Arcane'), 'sorcery');
assert.equal(playKind('Creature — Human // Land'), 'creature', 'only the front face is read');
assert.equal(playKind('Sorcery // Land — Forest'), 'sorcery');
assert.equal(playKind('Battle — Siege'), 'other');
assert.equal(playKind(undefined), 'other');
assert.equal(playKind('Creature — Land Mimic'), 'creature', 'a word after the dash never decides the type');

assert.equal(countsAsPlay('hand', 'battlefield', 'creature'), true);
assert.equal(countsAsPlay('command', 'battlefield', 'creature'), true, 'casting a commander counts');
assert.equal(countsAsPlay('hand', 'graveyard', 'instant'), true);
assert.equal(countsAsPlay('hand', 'exile', 'sorcery'), true);
assert.equal(countsAsPlay('hand', 'graveyard', 'creature'), false, 'discarding is not playing');
assert.equal(countsAsPlay('library', 'battlefield', 'land'), false);
assert.equal(countsAsPlay('graveyard', 'battlefield', 'creature'), false);
assert.equal(countsAsPlay('battlefield', 'graveyard', 'instant'), false);
assert.equal(countsAsPlay('hand', 'hand', 'land'), false);

let m = addPlay(undefined, 'creature'); m = addPlay(m, 'creature'); m = addPlay(m, 'weird');
assert.deepEqual(m, { creature: 2, other: 1, total: 3 });

const players = {
  a: { cmdDmg: { 'b:c1': 5 }, played: { creature: 3, land: 4, total: 7 } },
  b: { cmdDmg: { 'a:c9': 7, 'a:c8': 2 }, played: {} },
  c: { cmdDmg: { 'a:c9': 1, 'b:c1': 4 } }
};
assert.equal(commanderDamageDealt('a', Object.values(players)), 10);
assert.equal(commanderDamageDealt('b', Object.values(players)), 9);
assert.equal(commanderDamageDealt('c', Object.values(players)), 0);
const rows = buildRows(['a', 'b', 'c', 'gone'], players);
assert.deepEqual(rows[0], { pid: 'a', commanderDamage: 10, total: 7, kinds: { creature: 3, land: 4 } });
assert.deepEqual(rows[2], { pid: 'c', commanderDamage: 0, total: 0, kinds: {} }, 'a player with no data has an empty row');
assert.equal(rows[3].pid, 'gone');
console.log('PASS victory stats');
