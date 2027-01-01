'use strict';
const assert = require('node:assert/strict');
global.window = global;
require('../js/jumpstart-lessons.js');
require('../js/jumpstart-mana.js');
require('../js/jumpstart-glossary.js');
require('../js/jumpstart.js');
const { colors, terms, rich } = CTGlossary;
assert.equal(Object.keys(colors).join(''), 'WUBRG');
for (const labels of Object.values(colors)) {
  for (const word of labels) assert.ok(terms.has(word.toLowerCase()), word);
}
for (const { name } of CTJumpLessons.lessons) assert.ok(terms.has(name.toLowerCase()), name);
for (const [id, t] of terms) {
  assert.ok(t.rule.length && t.example.length, id);
  const links = Array.from(rich(t.rule + ' ' + t.example, id).matchAll(/data-term="([^"]+)"/g), m => m[1]);
  for (const k of links) assert.ok(k !== id && terms.has(k), 'valid cross reference ' + id + ' → ' + k);
}
assert.match(rich(terms.get('green').rule), /data-term="landfall"/);
assert.match(rich(terms.get('blue').rule), /data-term="control"/);
assert.match(rich('A 1/1 has first strike and flying.'), /data-term="first strike"/);
assert.doesNotMatch(rich('Redwood and Greenland'), /button/);
assert.doesNotMatch(rich('<img src=x onerror="alert(1)">'), /<img/);
assert.match(rich('{T}: Add {G}'), /data-term="tap".*data-term="mana cost"/);
for (const [code, labels] of Object.entries(colors)) {
  const icon = CTJumpMana.pip(code);
  assert.match(icon, /<svg/);
  assert.ok(icon.includes('aria-label="' + labels[0] + ' mana"'));
  assert.doesNotMatch(icon, />[WUBRG]</);
}
assert.match(CTJumpMana.pip('B'), /skull · Swamp/);
assert.match(CTJumpMana.pip('C'), /Colorless mana/);
assert.equal(CTJumpMana.payment(['2','B']), 'For {2}{B}, pay 2 mana of any kind plus one black mana.');
assert.match(CTJumpMana.payment(['X','U']), /choose for X plus one blue mana/);
assert.equal(CTJumpMana.payment(['R/G']), '');
assert.equal(CTJumpMana.pip('"><script>'), '');
assert.doesNotMatch(rich('{2}{B}', 'mana cost'), /\{2\}|\{B\}|<button/);
assert.equal(CTJumpstart.filter(p => p.theme === 'Landfall' && p.set === 'J25').length, 4);
assert.ok(CTJumpstart.some(p => p.theme === 'Landfall' && p.cards.some(([,n]) => n === 'Canopy Baloth')));
console.log('PASS linked definitions for five colors, ' + terms.size + ' entries, mana, abilities and Landfall examples');
