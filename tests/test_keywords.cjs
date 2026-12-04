/* Automatic checks for the printed-keyword reader (js/keywords.js). Run: node tests/test_keywords.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/keywords.js'), 'utf8'), ctx);
const K = ctx.window.CTKeywords;
const get = (o, t) => K.fromOracle(o, t).join(',');

assert.equal(get('Vigilance\nWhenever Kimarhri attacks, draw a card.', 'Creature — Dragon'), 'vigilance', 'a keyword as the first word');
assert.equal(get('Flying, vigilance, lifelink\nWhen this enters, gain 2 life.', 'Creature — Angel'), 'flying,vigilance,lifelink', 'several on one line');
assert.equal(get('Flying\nLifelink\nWhenever you gain life, scry 1.', 'Creature'), 'flying,lifelink', 'one per line');
assert.equal(get('Trample (This creature can assign excess combat damage to the player.)\nHaste', 'Creature'), 'trample,haste', 'reminder text in brackets is ignored');
assert.equal(get('Flash\nFlying\nWard {2}', 'Creature'), 'flying', 'flash and ward are skipped, not turned on');
assert.equal(get('Whenever you cast a spell, draw a card.\nFlying\nWhenever this attacks, draw a card.', 'Creature'), '', 'a keyword line in the middle of the card is not read');
assert.equal(get('Whenever you cast a spell, draw a card.\nFlying', 'Creature'), 'flying', 'a keyword line printed last is read');
// Hideous Taskmaster: Devoid first, its keywords last
assert.equal(get('Devoid\nWhen you cast this spell, for each opponent, gain control of up to one target creature that player controls until end of turn. Untap those creatures. They gain trample, haste, and annihilator 1 until end of turn.\nTrample, haste, annihilator 1', 'Creature — Eldrazi'), 'trample,haste', 'keywords printed at the end (annihilator and devoid have no icon)');
// the last keyword line of a card with parts belongs to a part: not on at entry
assert.equal(get('Level up {1}\nLEVEL 1-4\n2/2\nFlying\nLEVEL 5+\n4/4\nFlying, first strike', 'Creature — Human Wizard'), '', 'Level up creatures');
assert.equal(get('Station (Tap another creature you control: Put charge counters equal to its power on this Spacecraft.)\n3+ | Flying, haste', 'Artifact — Spacecraft'), '', 'Station parts');
assert.equal(get('Whenever you attack, draw a card.\n{1}{R}: Level 2\nFlying', 'Enchantment — Class'), '', 'Class levels');
assert.equal(get('Hexproof from black\nFlying', 'Creature'), 'flying', 'hexproof from a color is not plain hexproof');
assert.equal(get('Protection from red\nHexproof', 'Creature'), 'hexproof');
assert.equal(get('Double strike\nFirst strike', 'Creature'), 'double strike,first strike');
assert.equal(get('Shroud (This creature can\'t be the target of spells or abilities.)\nWhenever it attacks, draw a card.', 'Creature'), 'shroud', 'Shroud is an ability with an icon');
assert.equal(get('Destroy target creature.', 'Instant'), '');
assert.equal(get('', 'Creature'), '');
// Sagas (Summon: creatures) list their abilities after the chapters.
assert.equal(get('(As this Saga enters and after your draw step, add a lore counter.)\nI — Draw a card.\nII — Gain 2 life.\nIII — Destroy target creature.\nFirst Strike', 'Enchantment Creature — Saga Knight'), 'first strike', 'Summon: Ixion');
assert.equal(get('I — Draw a card.\nII — Gain 2 life.\nFlying\nHaste', 'Enchantment Creature — Saga'), 'flying,haste');
assert.equal(get('I — Create a token.\nII — Draw a card.', 'Enchantment — Saga'), '', 'an ordinary Saga has none');
// Double-faced: only the front face counts.
assert.equal(get('Flying\n—\nVigilance', 'Creature'), 'flying');
// ... unless the back face is asked for (Dion's Saga side prints Flying at the bottom).
const dionText = "Knights you control have flying.\n—\n(As this Saga enters and after your draw step, add a lore counter.)\nI, II — Wings of Light — Put a +1/+1 counter on each other creature you control.\nIII — Gigaflare — Destroy target permanent.\nFlying";
assert.equal(K.fromOracle(dionText, 'Legendary Creature — Human Knight').join(','), '', 'the front prints no keyword');
assert.equal(K.fromOracle(dionText, 'Legendary Enchantment Creature — Saga Dragon', true).join(','), 'flying', 'the Saga side prints Flying at the end');
assert.equal(K.fromOracle('Flying', 'Creature', true).join(','), '', 'a card with no back face gives nothing for the back');
console.log('PASS keywords: printed keywords at the start (or at the end of the card) are read; skipped keywords, "from" variants and later lines are not');
