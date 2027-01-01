// Estimate how the teaching decks perform in this specific offline simulator.
// For each pairing, play both assignments of the decks to the two policies.
// The guided player goes first. The computer's block and trick policies differ.
// This describes AI games only. Human play and normal shuffles will differ.
'use strict';
for (const name of ['teaching-packs', 'duel-cards', 'duel-engine']) require('../js/' + name + '.js');
const rounds = Number(process.argv[2] || 4);
if (!Number.isInteger(rounds) || rounds < 1) throw new Error('Use a positive whole number of rounds.');
let seed = 1709;
const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
const pairs = CTTeachingPacks.flatMap((p, i) => CTTeachingPacks.slice(i + 1).map(q => [p.id, q.id]));
const byPack = Object.fromEntries(CTTeachingPacks.map(p => [p.id, { name:p.theme, points:0, games:0 }]));
const byPair = pairs.map(p => ({ name:p.map(id => byPack[id].name).join(' + '), points:0, games:0 }));
function game(a, b) {
  const s = CTDuel.create(a, b, rng);
  for (let n = 0; n < 600 && s.phase !== 'over'; n++) {
    if (!CTDuel.act(s, CTDuel.suggest(s), rng)) throw new Error('No legal guided move');
  }
  if (s.phase !== 'over') throw new Error('Game too long');
  return [1, 0, 0.5][s.winner];
}
function record(i, score) {
  for (const entry of [byPair[i], ...pairs[i].map(id => byPack[id])]) {
    entry.games++;
    entry.points += score;
  }
}
const rate = (points, games) => (points * 100 / games).toFixed(1) + '%';
let games = 0, guided = 0;
for (let n = 0; n < rounds; n++) {
  for (const [i,a] of pairs.entries()) for (const [j,b] of pairs.entries()) {
    const score = game(a, b);
    games++; guided += score;
    record(i, score); record(j, 1 - score);
  }
}
console.log(games + ' games. First seat with guided moves scored ' + rate(guided, games) + '. A draw gives half a point.');
for (const group of [Object.values(byPack), byPair]) {
  for (const row of group.sort((a,b) => b.points - a.points)) {
    console.log(row.name + '\t' + rate(row.points, row.games) + '\t' + row.games + ' appearances');
  }
}
