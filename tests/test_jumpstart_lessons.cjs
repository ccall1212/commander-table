const assert = require('node:assert/strict');
global.window = global;
require('../js/jumpstart.js');
require('../js/starter-decks.js');
require('../js/jumpstart-lessons.js');
require('../js/jumpstart-index.js');
const { lessons, picks, starters } = CTJumpLessons;
const packById = new Map(CTJumpstart.map(p => [p.id, p]));
const starterById = new Map(CTStarterDecks.map(d => [d.id, d]));
const lessonById = new Map(lessons.map(l => [l.id, l]));
assert.equal(lessonById.size, lessons.length, 'lesson ids must be unique');
assert.deepEqual(lessons.slice(0, 3).map(l => l.id), ['flying', 'deathtouch', 'trample']);
assert.ok(lessons.length >= 10);
for (const l of lessons) {
  assert.match(l.id, /^[a-z]+(?:-[a-z]+)*$/);
  for (const field of ['name', 'rule', 'question', 'why', 'example', 'pack']) assert.ok(typeof l[field] === 'string' && l[field].trim(), `${l.id}: ${field}`);
  assert.ok(l.options.length >= 2 && l.options.length <= 3 && l.options.every(o => typeof o === 'string' && o.trim()));
  assert.ok(Number.isInteger(l.correct) && l.correct >= 0 && l.correct < l.options.length);
  const pack = packById.get(l.pack);
  assert.ok(pack && pack.cards.some(([, name]) => name === l.example), `${l.id}: example in pack`);
  assert.ok(picks[l.pack]?.lessons.includes(l.id), `${l.id}: example pack references lesson`);
}
assert.deepEqual(Object.keys(starters).sort(), [...starterById.keys()].sort());
// A named card in each list has the indicated keyword intrinsically. These fixtures
// make list drift visible rather than assuming a label alone proves coverage.
const packEvidence = {
  cats1_j22: { flying: 'Skyhunter Patrol', 'first-strike': 'Skyhunter Patrol' },
  cats4_j22: { flying: 'Skyhunter Prowler', vigilance: 'Skyhunter Prowler' },
  angels1_j25: { flying: 'Serra Angel', vigilance: 'Serra Angel' },
  inventive3_j25: { flying: 'Ornithopter of Paradise' },
  goblins1_j22: { flying: 'Battle Squadron' },
  goblins2_j22: { menace: 'Goblin Trailblazer' },
  gross1_j22: { flying: 'Blight Keeper' },
  zombies4_j22: { flying: 'Crow of Dark Tidings' },
  elves1_j25: { deathtouch: 'Thornweald Archer', reach: 'Thornweald Archer', trample: 'Tajuru Pathwarden', vigilance: 'Tajuru Pathwarden' },
  gigantic1_j22: { trample: 'Colossal Dreadmaw' },
  armed1_j25: { 'first-strike': 'Danitha Capashen, Paragon', vigilance: 'Danitha Capashen, Paragon', lifelink: 'Danitha Capashen, Paragon', 'double-strike': 'Fencing Ace' },
  goblins4_j25: { haste: 'Fanatical Firebrand' }
};
const starterEvidence = {
  white: { flying: 'Aerial Responder', vigilance: 'Aerial Responder', lifelink: 'Aerial Responder' },
  red: { flying: 'Volcanic Dragon', haste: 'Volcanic Dragon', menace: 'Goblin Trailblazer' },
  green: { trample: 'Colossal Dreadmaw', reach: 'Sentinel Spider', vigilance: 'Sentinel Spider' },
  black: { flying: 'Vampire Nighthawk', deathtouch: 'Vampire Nighthawk', lifelink: 'Vampire Nighthawk', menace: 'Cursed Minotaur' },
  blue: { flying: 'Cloudkin Seer' }
};
function checkCoverage(entries, decks, evidence) {
  assert.deepEqual(Object.keys(entries).sort(), Object.keys(evidence).sort());
  for (const [id, entry] of Object.entries(entries)) {
    assert.ok(decks.has(id), `unknown deck ${id}`);
    assert.ok(typeof entry.blurb === 'string' && entry.blurb.trim());
    assert.equal(new Set(entry.lessons).size, entry.lessons.length);
    assert.deepEqual([...entry.lessons].sort(), Object.keys(evidence[id]).sort(), `${id}: evidence coverage`);
    for (const lesson of entry.lessons) {
      assert.ok(lessonById.has(lesson), `${id}: unknown lesson ${lesson}`);
      assert.ok(CTJumpIndex[evidence[id][lesson]].abilities.includes(lesson), lesson);
      assert.ok(decks.get(id).cards.some(([, name]) => name === evidence[id][lesson]), `${id}: missing ${evidence[id][lesson]}`);
    }
  }
}
checkCoverage(picks, packById, packEvidence);
checkCoverage(starters, starterById, starterEvidence);
console.log('Jumpstart lessons: all checks passed');
