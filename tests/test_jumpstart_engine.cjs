/* Node-only rules tests. No DOM, network or Commander state. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
let seed = 0xc0ffee;
const math = Object.create(Math);
math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const ctx = vm.createContext({ window: {}, Math: math });
for (const file of ['jumpstart-beginner.js', 'jumpstart-engine.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file), 'utf8'), ctx, { filename: file });
}
const { CTJumpEngine: E, CTBeginner: { cards, packs } } = ctx.window;
const fresh = () => E.create({ packs: ['learn_soldiers', 'learn_angels'], guided: true });
function act(s, type, id, target) {
  const err = E.act(s, { type, id, target });
  assert.equal(err, '', type + ' failed in ' + s.phase + ' at turn ' + s.turn + ': ' + err);
}
function reject(s, type, id, target) {
  const before = JSON.stringify(s);
  assert.ok(E.act(s, { type, id, target }), type + ' should fail');
  assert.equal(JSON.stringify(s), before, 'invalid input must not change the game');
}
function runBot(s) {
  let i = 0;
  while (s.phase === 'bot' && i++ < 20) act(s, 'step');
  assert.notEqual(s.phase, 'bot');
}
let serial = 90;
const make = name => ({ id: serial++, name, tapped: false, sick: false, damage: 0, counters: 0 });

{
  const s = fresh(), [me, bot] = s.players;
  const spell = make('Kujar Seedsculptor');
  const [green, blue, white, tapped] = me.lands = ['Forest', 'Island', 'Plains', 'Forest'].map(make);
  tapped.tapped = true;
  bot.lands = [make('Forest')];
  me.hand = [spell];
  const cast = lands => E.act(s, { type: 'play', id: spell.id, target: spell.id, lands });
  const before = JSON.stringify(s);
  const auto = E.payment(me, spell);
  assert.ok(auto.includes(green) && auto.includes(blue), 'automatic mana remains the default');
  const chosen = [white.id, green.id];
  const manual = E.payment(me, spell, chosen);
  assert.ok(manual.includes(green) && manual.includes(white), 'preview returns the actual land instances');
  assert.equal(JSON.stringify(s), before, 'payment previews do not spend mana');
  for (const bad of [null, green.id, [], [green.id], [green.id, white.id, blue.id],
    [green.id, green.id], [blue.id, white.id], [tapped.id, white.id],
    [bot.lands[0].id, white.id], [green.id, 99999], [green.id, String(blue.id)]]) {
    assert.equal(E.payment(me, spell, bad), null);
    assert.ok(cast(bad));
    assert.equal(JSON.stringify(s), before, 'invalid land selection is atomic');
  }
  assert.ok(E.act(s, { type: 'play', id: spell.id, target: 99999, lands: chosen }));
  assert.equal(JSON.stringify(s), before, 'invalid target does not spend the chosen lands');
  assert.equal(cast(chosen), '');
  assert.ok(green.tapped && white.tapped && !blue.tapped, 'manual choice overrides automatic mana');
  assert.equal(spell.counters, 1);
}

{
  const s = fresh(), [me, bot] = s.players;
  assert.deepEqual(s, fresh(), 'first game is repeatable');
  assert.throws(() => E.create({ packs: ['learn_angels', 'angels1_j25'] }));
  assert.equal(me.hand.length, 7);
  assert.equal(me.library.length, 33);
  const [plains, second, , soldier] = me.hand;
  reject(s, 'play', soldier.id);
  act(s, 'play', plains.id);
  reject(s, 'play', second.id);
  act(s, 'play', soldier.id);
  assert.ok(plains.tapped && soldier.sick);
  act(s, 'attack');
  reject(s, 'toggle', soldier.id);
  reject(s, 'confirm');
  act(s, 'cancel');
  act(s, 'end');

  reject(s, 'end');
  runBot(s);
  assert.equal(bot.lands.length, 1);
  assert.equal(bot.creatures.length, 0);
  assert.ok(!plains.tapped && !soldier.sick);
  assert.equal(s.turn, 2);
  act(s, 'attack');
  act(s, 'toggle', soldier.id);
  act(s, 'cancel');
  assert.ok(!soldier.tapped);
  act(s, 'attack');
  act(s, 'toggle', soldier.id);
  act(s, 'confirm');
  assert.equal(bot.life, 20, 'preview is not resolution');
  assert.equal(E.preview(s).damage, 2);
  reject(s, 'cancel');
  act(s, 'resolve');
  assert.equal(bot.life, 18);
  reject(s, 'resolve');
  reject(s, 'attack');
  act(s, 'play', second.id);
  act(s, 'end');
  runBot(s);
  assert.equal(bot.creatures[0].name, 'Grizzly Bears');
  act(s, 'end');
  runBot(s);
  assert.equal(bot.creatures[1].name, 'Centaur Courser');
  assert.equal(s.phase, 'block');
  assert.equal(E.preview(s).damage, 2);
  act(s, 'block', soldier.id, s.attackers[0]);
  act(s, 'confirm');
  assert.equal(E.preview(s).dead.length, 2);
  act(s, 'cancel');
  act(s, 'block', soldier.id, null);
  act(s, 'confirm');
  act(s, 'resolve');
  assert.equal(me.life, 18);
  assert.equal(s.turn, 4);
}

{
  const s = fresh(), [me, bot] = s.players;
  const bear = make('Grizzly Bears'), wurm = make('Spined Wurm'), angel = make('Tormented Angel');
  me.creatures = [bear, angel];
  bot.creatures = [wurm];
  act(s, 'attack');
  act(s, 'toggle', bear.id);
  act(s, 'toggle', angel.id);
  act(s, 'confirm');
  const result = E.preview(s);
  assert.equal(s.blocks[wurm.id], bear.id);
  assert.equal(result.damage, 1, 'flyer gets through');
  assert.equal(result.rows[0].hits[wurm.id], 2);
  assert.equal(result.rows[0].hits[bear.id], 5);
  const copy = JSON.parse(JSON.stringify(s));
  act(s, 'resolve');
  act(copy, 'resolve');
  assert.equal(JSON.stringify(s), JSON.stringify(copy), 'an interrupted duel resumes with the same outcome');
  assert.equal(bot.life, 19);
  assert.equal(wurm.damage, 2);
  assert.equal(me.graveyard[0], bear);
  act(s, 'end');
  assert.equal(wurm.damage, 0, 'surviving creature damage clears at cleanup');
}

{
  const s = fresh(), [me, bot] = s.players;
  const bear = make('Grizzly Bears'), drake = make('Wind Drake'), soldier = make('Foot Soldiers');
  const flyer = make('Suntail Hawk'), wurm = make('Spined Wurm');
  me.creatures = [bear, drake, soldier];
  bot.creatures = [flyer, wurm];
  s.active = 1;
  s.phase = 'block';
  s.attackers = [flyer.id, wurm.id];
  bear.sick = true;
  reject(s, 'block', bear.id, flyer.id);
  drake.tapped = true;
  reject(s, 'block', drake.id, flyer.id);
  drake.tapped = false;
  act(s, 'block', drake.id, flyer.id);
  act(s, 'block', bear.id, wurm.id);
  act(s, 'block', soldier.id, wurm.id);
  act(s, 'confirm');
  const r = E.preview(s);
  assert.equal(r.damage, 0);
  assert.equal(r.rows[1].hits[bear.id], 2);
  assert.equal(r.rows[1].hits[soldier.id], 3);
  assert.equal(r.rows[1].hits[wurm.id], 4);
  act(s, 'resolve');
  assert.equal(me.life, 20);
  assert.equal(bot.graveyard.length, 2);
  assert.equal(me.graveyard[0], bear);
  assert.equal(soldier.damage, 0);
}

{
  const s = fresh(), [me, bot] = s.players;
  const elf = make('Kujar Seedsculptor'), kill = make('Eviscerate'), burn = make('Ragefire');
  const draw = make('Divination'), monk = make('Lone Missionary');
  me.hand = [elf, kill, burn, draw, monk];
  const lands = (...names) => { me.lands = names.map(make); };
  lands('Island', 'Plains');
  reject(s, 'play', elf.id, elf.id);
  lands('Island', 'Forest');
  reject(s, 'play', elf.id);
  reject(s, 'play', elf.id, 0);
  act(s, 'play', elf.id, elf.id);
  assert.equal(E.power(elf), 2);
  assert.equal(E.toughness(elf), 3);
  lands('Island', 'Island', 'Island');
  act(s, 'play', draw.id);
  assert.equal(me.hand.length, 5);
  lands('Mountain', 'Plains');
  act(s, 'play', monk.id);
  assert.equal(me.life, 24);
  const courser = make('Centaur Courser'), wurm = make('Spined Wurm');
  bot.creatures = [courser, wurm];
  lands('Mountain', 'Island');
  act(s, 'play', burn.id, courser.id);
  assert.equal(bot.graveyard[0], courser);
  lands('Island', 'Swamp', 'Forest', 'Island');
  act(s, 'play', kill.id, wurm.id);
  assert.equal(bot.graveyard[1], wurm);
  assert.equal(me.graveyard.length, 3);
}

{
  const s = fresh(), [me, bot] = s.players;
  const bird = make('Suntail Hawk');
  me.creatures = [bird];
  bot.life = 1;
  act(s, 'attack');
  act(s, 'toggle', bird.id);
  act(s, 'confirm');
  act(s, 'resolve');
  assert.equal(s.winner, 0);
  assert.equal(s.phase, 'over');
  reject(s, 'end');
  const empty = fresh();
  empty.players[1].library = [];
  act(empty, 'end');
  assert.equal(empty.winner, 0);
}

{
  // An unblockable flyer can win, otherwise keep a blocker to survive a fatal counterattack.
  const s = fresh(), [me, bot] = s.players;
  s.active = 1;
  s.phase = 'bot';
  s.guided = false;
  me.creatures = [make('Spined Wurm')];
  bot.creatures = [make('Wind Drake')];
  bot.hand = [];
  bot.life = 2;
  const lethal = JSON.parse(JSON.stringify(s));
  lethal.players[0].life = 2;
  runBot(s);
  assert.equal(s.phase, 'main');
  assert.equal(bot.creatures[0].tapped, false);
  runBot(lethal);
  assert.equal(lethal.phase, 'block');
  assert.equal(E.preview(lethal).damage, 2);
  act(lethal, 'confirm');
  act(lethal, 'resolve');
  assert.equal(lethal.winner, 1);
}

{
  const s = fresh(), [me, bot] = s.players;
  const attacker = make('Centaur Courser');
  me.creatures = [attacker];
  bot.creatures = [make('Grizzly Bears'), make('Grizzly Bears')];
  act(s, 'attack');
  act(s, 'toggle', attacker.id);
  act(s, 'confirm');
  assert.equal(E.preview(s).rows[0].blockers.length, 2, 'combine two smaller blockers for a favorable trade');
  act(s, 'resolve');
  assert.equal(bot.creatures.length, 1);
  assert.equal(me.creatures.length, 0);
  assert.equal(bot.life, 20);
}

{
  const s = fresh(), [me, bot] = s.players;
  me.hand.push(me.library.pop(), me.library.pop());
  act(s, 'end');
  assert.equal(s.phase, 'discard');
  reject(s, 'discard', bot.hand[0].id);
  act(s, 'discard', me.hand[1].id);
  assert.equal(s.phase, 'discard');
  act(s, 'discard', me.hand[0].id);
  assert.equal(me.graveyard.length, 2);
  assert.equal(s.phase, 'bot');
  bot.hand.push(bot.library.pop());
  runBot(s);
  assert.equal(bot.hand.length, 7);
}

// Play one complete shuffled game with each pair. No peeking at the bot's hand.
// The human spends available mana, attacks with everything and takes unblocked damage.
let count = 0;
for (let a = 0; a < packs.length; a++) for (let b = 0; b < a; b++) {
  const s = E.create({ packs: [packs[a].id, packs[b].id] });
  const [me, bot] = s.players;
  for (let i = 0; i < 80 && s.phase !== 'over'; i++) {
    let play;
    while ((play = me.hand.find(c => !E.playable(s, c.id) &&
      (!['destroy', 'damage'].includes(cards[c.name].effect) || bot.creatures.length)))) {
      const targets = E.targets(s, play.id);
      act(s, 'play', play.id, targets.find(id => bot.creatures.some(c => c.id === id)) || targets[0]);
    }
    const attackers = me.creatures.filter(c => E.canAttack(s, c.id));
    if (attackers.length) {
      act(s, 'attack');
      for (const c of attackers) act(s, 'toggle', c.id);
      act(s, 'confirm');
      act(s, 'resolve');
    }
    if (s.phase === 'over') break;
    act(s, 'end');
    while (s.phase === 'discard') act(s, 'discard', me.hand[0].id);
    runBot(s);
    if (s.phase === 'block') {
      act(s, 'confirm');
      act(s, 'resolve');
    }
    const zoneIds = s.players.flatMap(p => [...p.hand, ...p.library, ...p.creatures, ...p.lands, ...p.graveyard].map(c => c.id));
    assert.equal(zoneIds.length, 80);
    assert.equal(new Set(zoneIds).size, 80);
  }
  assert.equal(s.phase, 'over');
  assert.ok(s.winner === 0 || s.winner === 1);
  count++;
}
assert.equal(count, 45);
console.log('PASS beginner duels, payment, flying, combat, cleanup, card effects and all 45 shuffled pairings');
