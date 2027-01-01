/* node tests/test_duel_engine.cjs. Real offline card catalog. No DOM, clock,
 * shuffle service, remote requests or third-party packages. Add --all-pairs
 * to run every human deck against every computer deck. */
'use strict';
const assert = require('node:assert/strict');
for (const name of ['teaching-packs', 'duel-cards', 'duel-engine']) require('../js/' + name + '.js');
const D = CTDuel, cards = CTDuelCards;
const pairs = CTTeachingPacks.flatMap((p, i) => CTTeachingPacks.slice(i + 1).map(q => [p.id, q.id]));
assert.equal(pairs.length, 45);
let seed = 1258;
const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
const fresh = () => D.create(pairs[0], pairs[1], rng);
const valid = (s, kind, id, target) => D.actions(s).find(a => a.kind === kind && a.id === id && a.target === target);
function use(s, kind, id, target) {
  const a = valid(s, kind, id, target);
  assert.ok(a, 'expected ' + JSON.stringify({ kind, id, target }) + ' during ' + s.phase + ' • ' + D.hint(s));
  assert.equal(D.act(s, a, rng), true);
}
const advance = s => use(s, 'next');
assert.throws(() => D.create(['learn_watch', 'learn_watch'], pairs[0]));
assert.throws(() => D.create(pairs[0], ['bad', 'worse']));
assert.deepEqual(D.create(pairs[0], pairs[1], () => 0), D.create(pairs[0], pairs[1], () => 0));

// Small situations to test a rule independently of the shuffled 40.
let nextId = 100;
function put(s, owner, zone, name) {
  const c = { id: ++nextId, name, owner, sick: false, tapped: false };
  if (zone === 'lands') c.colors = [cards[name].color];
  if (zone === 'creatures') { c.damage = 0; c.auras = []; }
  s.players[owner][zone].push(c);
  return c;
}
const creature = (s, n, name) => put(s, n, 'creatures', name);
function field() {
  const s = fresh();
  for (const p of s.players) p.hand = [];
  for (const basic of ['Island', 'Mountain', 'Forest', 'Plains', 'Swamp']) {
    put(s, 0, 'lands', basic); put(s, 0, 'lands', basic);
  }
  return s;
}
function play(s, name, target) {
  const c = put(s, 0, 'hand', name);
  use(s, 'play', c.id, target?.id ?? target);
  return c;
}
function attack(s) {
  advance(s); use(s, 'all'); advance(s);
  assert.equal(s.phase, 'tricks');
}
function block(s, ...attackers) {
  s.active = 1; s.phase = 'block'; s.attackers = attackers.map(c => c.id);
}

// The optional cue stream mirrors public resolution. A forecast, rejected
// request, or game with animations disabled gets exactly the same rules.
for (const [name,zone] of [['Reave Soul','graveyard'],["Ob Nixilis's Cruelty",'exile'],['Unsummon','hand']]) {
  const s=field(), target=creature(s,1,'Runeclaw Bear'), spell=put(s,0,'hand',name);
  const action=valid(s,'play',spell.id,target.id);
  const plain=JSON.parse(JSON.stringify(s)), effects=[];
  assert.ok(D.act(plain,action,()=>.5));
  assert.ok(D.act(s,action,()=>.5,effects));
  assert.deepEqual(s,plain);
  assert.equal(effects[0].type,'spell');
  assert.equal(effects[0].paid.length,cards[name].cost);
  assert.deepEqual(effects.at(-1),{type:'leave',id:target.id,owner:1,zone});
  assert.equal(s.players[1][zone].at(-1).id,target.id);
  const length=effects.length;
  assert.equal(D.act(s,action,()=>.5,effects),false);
  assert.equal(effects.length,length);
}
{
  const s=field(), a=creature(s,1,'Fencing Ace'), b=creature(s,0,'Savannah Lions');
  block(s,a);
  use(s,'block',b.id,a.id);
  advance(s);
  const events=[];
  assert.ok(D.act(s,valid(s,'next'),()=>.5,events));
  assert.deepEqual(events.filter(e=>e.type==='hit' && e.id===a.id).map(e=>[e.step,e.blade]),[['first','first']]);
  assert.equal(events.filter(e=>e.id===b.id && e.zone==='graveyard').length,1);
  assert.equal(events.filter(e=>e.type==='hit' && e.id===b.id).length,0);
}

{
  const s=field(), a=creature(s,1,'Child of Night'), b=creature(s,0,'Mesa Unicorn');
  block(s,a); use(s,'block',b.id,a.id); advance(s);
  const events=[];
  D.act(s,valid(s,'next'),rng,events);
  assert.deepEqual(events.filter(e=>e.lifelink).map(e=>[e.owner,e.amount]),[[1,2],[0,2]]);
  assert.deepEqual(s.players.map(p=>p.life),[22,22],'both players gain life even in a lethal trade');
}
{
  const s=field(), a=creature(s,1,'Grizzly Bears'), b=creature(s,0,'Walking Corpse');
  block(s,a); use(s,'block',b.id,a.id); advance(s);
  play(s,'Kindled Fury',b);
  const events=[];
  D.act(s,valid(s,'next'),rng,events);
  assert.deepEqual(events.filter(e=>e.type==='hit').map(e=>[e.id,e.blade]),[[b.id,'single']],
    'temporary first strike on a blocker works before cleanup');
}
{
  const s=field(), target=creature(s,1,'Grizzly Bears'), aura=put(s,0,'hand','Slimebind'), events=[];
  D.act(s,valid(s,'play',aura.id,target.id),rng,events);
  assert.equal(events[0].flash,true,'flash also applies to an Aura');
}

{
  const s = fresh(), [p] = s.players;
  const before = JSON.stringify(s);
  assert.ok(!D.act(s, { kind: 'play', id: s.players[1].hand[0].id }));
  assert.ok(!D.act(s, { kind: 'play', id: p.hand[3].id }));
  assert.equal(JSON.stringify(s), before, 'invalid requests change nothing');
  const dual = p.library.find(c => c.colors?.length === 2);
  // The first pack pair is single-color. Use a two-color match below.
  assert.equal(dual, undefined);
  const t = D.create(['learn_watch', 'learn_rush'], pairs[1], rng);
  const you = t.players[0];
  const land = you.library.splice(you.library.findIndex(c => c.colors?.length === 2), 1)[0];
  you.hand.push(land);
  use(t, 'play', land.id);
  assert.equal(land.tapped, true);
  assert.ok(!D.actions(t).some(a => a.kind === 'play'), 'one land drop and no untapped mana');
  advance(t); advance(t); advance(t);
  assert.equal(t.turn, 2);
  assert.equal(land.tapped, false);
  assert.equal(you.library.length, 31, 'skip human first draw, draw on turn two');
  assert.equal(t.players[1].library.length, 32, 'computer drew on its first turn');
  const red = put(t, 0, 'hand', 'Raging Goblin');
  use(t, 'play', red.id);
  assert.ok(land.tapped && D.stats(t, red).canAttack);
}
{
  const s = field();
  s.players[0].lands = s.players[0].lands.filter(c => c.name === 'Forest');
  const cat = put(s, 0, 'hand', 'Savannah Lions');
  assert.ok(!valid(s, 'play', cat.id), 'two green sources do not pay white');
  const bear = play(s, 'Grizzly Bears');
  assert.ok(bear.sick && !D.stats(s, bear).canAttack && D.stats(s, bear).canBlock);
  assert.ok(s.players[0].lands.every(c => c.tapped));
  advance(s); assert.ok(!valid(s, 'attack', bear.id));
}
{
  const s = field();
  const lion = creature(s, 0, 'Savannah Lions'), guard = creature(s, 0, 'Skyhunter Prowler');
  const knight = creature(s, 1, 'Youthful Knight');
  attack(s);
  assert.ok(lion.tapped && !guard.tapped, 'vigilance');
  assert.equal(s.blocks[knight.id], lion.id, 'computer blocks the ground creature');
  advance(s);
  assert.equal(s.players[1].life, 19, 'flyer got through');
  assert.ok(s.players[0].graveyard.some(c => c.id === lion.id));
  assert.equal(knight.damage, 0, 'first strike removed Lion before it could deal damage');
}
{
  const s = field();
  const ace = creature(s, 0, 'Fencing Ace');
  attack(s);
  play(s, 'Moment of Triumph', ace);
  advance(s);
  assert.deepEqual(s.players.map(p => p.life), [22, 14], 'double strike with a boost');
  assert.equal(D.stats(s, ace).p, 3);
  advance(s);
  assert.equal(D.stats(s, ace).p, 1, 'power resets');
}
{
  const s = field();
  const ace = creature(s, 0, 'Fencing Ace');
  creature(s, 1, 'Willow Elf');
  attack(s);
  assert.ok(s.blocked.includes(ace.id));
  advance(s);
  assert.equal(s.players[1].life, 20, 'first hit killed blocker, second hit cannot go through');
}
{
  const s = field();
  const a = creature(s, 1, 'Cursed Minotaur');
  const b = creature(s, 0, 'Typhoid Rats');
  block(s, a);
  assert.ok(!valid(s, 'block', b.id, a.id), 'menace needs two possible blockers');
  const other = creature(s, 0, 'Willow Elf');
  use(s, 'block', b.id, a.id);
  assert.ok(!valid(s, 'next')); assert.match(D.hint(s), /menace/);
  use(s, 'block', b.id, a.id); assert.ok(valid(s, 'next'), 'can undo a block');
  use(s, 'block', b.id, a.id); use(s, 'block', other.id, a.id);
  advance(s); advance(s);
  assert.ok(s.players[1].graveyard.some(c => c.id === a.id), 'deathtouch killed a 3 toughness attacker');
}
{
  const s = field();
  const a = creature(s, 1, 'Wind Drake'), ground = creature(s, 1, 'Grizzly Bears');
  const b = creature(s, 0, 'Giant Spider'), bear = creature(s, 0, 'Grizzly Bears'), tern = creature(s, 0, 'Welkin Tern');
  block(s, a, ground);
  assert.ok(valid(s, 'block', b.id, a.id));
  assert.ok(!valid(s, 'block', bear.id, a.id));
  assert.ok(!valid(s, 'block', tern.id, ground.id));
  const strider = play(s, 'Wind Strider');
  assert.ok(valid(s, 'block', strider.id, a.id), 'flash and block despite summoning sickness');
  use(s, 'block', strider.id, a.id);
  play(s, 'Rebuke', a);
  assert.ok(!s.blocks[strider.id] && !s.attackers.includes(a.id));
  advance(s);
  put(s, 0, 'lands', 'Plains');
  play(s, 'Divine Arrow', ground);
  assert.equal(s.attackers.length, 0);
}
{
  const s=field(), flyer=creature(s,1,'Midnight Assassin'), guard=creature(s,0,'Wind Drake');
  block(s,flyer); use(s,'block',guard.id,flyer.id); advance(s);
  const events=[], plain=JSON.parse(JSON.stringify(s));
  D.act(s,valid(s,'next'),()=>.5,events);
  D.act(plain,valid(plain,'next'),()=>.5);
  assert.deepEqual(s,plain,'effects cannot change simultaneous combat damage or the next turn');
  assert.deepEqual(events.filter(e=>e.type==='hit').map(e=>[e.id,e.flying,e.deathtouch]),
    [[flyer.id,true,true],[guard.id,false,false]],'only the attacking flyer travels');
}
for (const [name, expected] of [['Wildwood Patrol', 16], ['Centaur Courser', 20]]) {
  const s = field(), a = creature(s, 0, name), b = creature(s, 1, 'Centaur Courser');
  s.players[1].life = 20;
  attack(s);
  assert.ok(s.blocked.includes(a.id));
  play(s, 'Unsummon', b);
  advance(s);
  assert.equal(s.players[1].life, expected, 'removed blocker with ' + name);
}
{
  const s = field(), a = creature(s, 0, 'Stampeding Rhino');
  creature(s, 1, 'Typhoid Rats');
  attack(s);
  const events=[];
  D.act(s,valid(s,'next'),rng,events);
  const hits=events.filter(e=>e.type==='hit');
  assert.deepEqual(hits.map(e=>[e.amount,e.deathtouch,e.trample]),
    [[1,false,false],[1,true,false],[3,false,true]],'only the blocker deals deathtouch, only the excess tramples');
  assert.equal(s.players[1].life, 17, 'three trample damage after lethal assignment');
  assert.ok(s.players[0].graveyard.some(c => c.id === a.id));
}
{
  const s = field(), c = creature(s, 0, 'Minotaur Sureshot');
  const before = D.stats(s, c).p;
  use(s, 'activate', c.id);
  assert.equal(D.stats(s, c).p, before + 1);
  c.auras.push({ name: 'Arrest', id: ++nextId, owner: 1 });
  assert.ok(!valid(s, 'activate', c.id));
  assert.ok(!D.stats(s, c).canBlock && !D.stats(s, c).canAttack);
  play(s, 'Disperse', c.auras[0]);
  assert.ok(D.stats(s, c).canBlock);
  assert.equal(s.players[1].hand[0].name, 'Arrest');
  const enemy = creature(s, 1, 'Nessian Courser');
  play(s, 'Pacifism', enemy);
  for (let i = 0; i < 3; i++) put(s, 0, 'lands', 'Island');
  play(s, 'Slimebind', enemy);
  assert.equal(D.stats(s, enemy).p, -1);
  assert.ok(!D.stats(s, enemy).canAttack);
  play(s, 'Unsummon', enemy);
  assert.equal(s.players[0].graveyard.filter(x => cards[x.name].type.includes('Aura')).length, 2);
  assert.equal(D.stats(s, s.players[1].hand.at(-1)).p, 3);
}
{
  const s = field(), rat = creature(s, 0, 'Typhoid Rats');
  const target = creature(s, 1, 'Spined Wurm');
  const shot = put(s, 0, 'hand', 'Bite Down');
  assert.equal(D.act(s, { kind: 'play', id: shot.id, source: rat.id, target: target.id }, rng), true);
  assert.ok(s.players[1].graveyard.some(c => c.id === target.id));
  assert.equal(rat.damage, 0);
}
{
  const s = field(), lifelink = creature(s, 0, 'Mesa Unicorn'), bear = creature(s, 1, 'Grizzly Bears');
  const fight = put(s, 0, 'hand', 'Prey Upon');
  assert.ok(D.act(s, { kind: 'play', id: fight.id, source: lifelink.id, target: bear.id }));
  assert.equal(s.players[0].life, 22, 'fight damage also has lifelink');
  assert.ok(s.players.every(p => !p.creatures.length), 'simultaneous fight');
  play(s, 'Raise Dead', lifelink);
  assert.ok(s.players[0].hand.some(c => c.id === lifelink.id));
}
{
  const s = field(), a = creature(s, 0, 'Mesa Unicorn'), b = creature(s, 0, 'Grizzly Bears'), target = creature(s, 1, 'Azure Drake');
  const band = put(s, 0, 'hand', 'Band Together');
  const choice = { kind: 'play', id: band.id, source: a.id, source2: b.id, target: target.id };
  assert.ok(!D.act(s, { ...choice, source2: a.id }), 'cannot count the same creature twice');
  assert.ok(D.act(s, choice));
  assert.equal(s.players[0].life, 22);
  assert.equal(s.players[1].creatures.length, 0);
}
{
  const s = field(), attacker = creature(s, 0, 'Mesa Unicorn');
  creature(s, 1, 'Willow Elf');
  s.players[1].life = 1;
  attack(s);
  play(s, "Predator's Strike", attacker);
  advance(s);
  assert.equal(s.players[0].life, 25, 'lifelink counts damage to blocker and player');
  assert.equal(s.players[1].life, -3);
  assert.equal(s.winner, 0);
  assert.equal(D.actions(s).length, 0);
}
{
  const s = field(), ace = creature(s, 0, 'Fencing Ace');
  creature(s, 1, 'Willow Elf');
  attack(s); play(s, 'Brute Strength', ace);
  const events=[];
  D.act(s,valid(s,'next'),rng,events);
  assert.deepEqual(events.filter(e=>e.trample).map(e=>[e.step,e.amount]),[['first',3],['normal',4]]);
  assert.equal(s.players[1].life, 13, 'three excess damage then four from double strike with trample');
}
{
  const s = field(), elf = creature(s, 1, 'Thornweald Archer'), other = creature(s, 1, 'Nessian Courser');
  const ending = put(s, 0, 'hand', "Eyeblight's Ending");
  assert.ok(!valid(s, 'play', ending.id, elf.id));
  use(s, 'play', ending.id, other.id);
  play(s, "Ob Nixilis's Cruelty", elf);
  assert.deepEqual(s.players[1].exile.map(c => c.id), [elf.id]);
  assert.equal(s.players[1].graveyard.length, 1);
}
{
  const s = field(), bear = creature(s, 0, 'Grizzly Bears'), guard = creature(s, 1, 'Giant Spider');
  const shadow = creature(s, 0, 'Triton Shorestalker');
  assert.equal(D.canBlock(s, guard, shadow), false);
  const aura = play(s, 'One With the Wind', bear);
  assert.equal(D.stats(s, bear).p, 4);
  assert.ok(D.stats(s, bear).abilities.includes('flying'));
  assert.equal(D.canBlock(s, guard, bear), true);
  const before = s.players[0].library.length;
  play(s, 'Drag Under', bear);
  assert.equal(s.players[0].library.length, before - 1);
  assert.ok(s.players[0].graveyard.includes(aura));
  assert.ok(s.players[0].hand.some(c => c.id === bear.id));
}
{
  const s = field(), foe = creature(s, 1, "Malcator's Watcher");
  const before = s.players[1].library.length;
  play(s, 'Shock', foe);
  assert.equal(s.players[1].library.length, before - 1);
  const other = creature(s, 1, "Malcator's Watcher");
  play(s, "Ob Nixilis's Cruelty", other);
  assert.equal(s.players[1].library.length, before - 1, 'exile does not trigger a death');
}
{
  const s = field(), bear = creature(s, 1, 'Grizzly Bears');
  const count = s.players[0].library.length;
  play(s, 'Crippling Chill', bear);
  assert.equal(s.players[0].library.length, count - 1);
  assert.ok(bear.tapped && bear.frozen);
  advance(s); advance(s); advance(s);
  assert.ok(bear.tapped && !bear.frozen, 'miss exactly one untap');
  advance(s); advance(s); advance(s);
  assert.ok(s.attackers.includes(bear.id), 'attacks after second untap');
}
{
  const s = field();
  play(s, 'Bloodhunter Bat');
  play(s, 'Angel of Mercy');
  assert.deepEqual(s.players.map(p => p.life), [25, 18]);
}
{
  const s = field();
  const ghoul = play(s, 'Shambling Ghoul');
  assert.ok(ghoul.tapped && ghoul.sick);
  const hasty = play(s, 'Nest Robber');
  advance(s); use(s, 'attack', hasty.id); use(s, 'attack', hasty.id);
  assert.ok(!s.attackers.length);
}
{
  const s = field();
  s.players[1].life = 2;
  play(s, 'Shock', -2);
  assert.equal(s.winner, 0); assert.equal(s.phase, 'over');
}
{
  const s = field();
  s.players[0].library.length = 0;
  play(s, 'Elvish Visionary');
  assert.equal(s.winner, 1); assert.equal(s.phase, 'over');
}
{
  const s = field();
  s.players[0].life = 2;
  play(s, "Night's Whisper");
  assert.equal(s.winner, 1); assert.equal(s.players[0].hand.length, 2);
}

// Every card in the catalog must offer at least one legal play in an appropriate
// situation, including combat-only spells and those needing another permanent.
for (const d of Object.values(cards)) {
  const s = field();
  const attacker = creature(s, 1, 'Grizzly Bears');
  creature(s, 0, 'Savannah Lions');
  put(s, 0, 'graveyard', 'Alpine Watchdog');
  if (d.name === 'Divine Arrow' || d.name === 'Rebuke') block(s, attacker);
  const c = put(s, 0, 'hand', d.name);
  if (d.kind === 'land') c.colors = [d.color];
  const a = D.actions(s).find(x => x.kind === 'play' && x.id === c.id);
  assert.ok(a && D.act(s, a, rng), 'play ' + d.name);
  assert.ok(!s.players[0].hand.includes(c));
  assert.ok(s.players.every(p => Number.isFinite(p.life)));
}

{
  const s = field(), me = s.players[0];
  assert.equal(D.previewCombat(s), null);
  assert.deepEqual(D.payment(me, 1, 'W'), [me.lands.find(c => c.name === 'Plains')]);
  me.life = 5;
  const elf = creature(s, 0, 'Willow Elf');
  block(s, creature(s, 1, 'Centaur Courser'), creature(s, 1, 'Nessian Courser'));
  const before = JSON.stringify(s);
  const danger = D.previewCombat(s);
  assert.deepEqual(danger.life, [-1, 20]);
  assert.equal(danger.winner, 1);
  const choice = D.suggest(s);
  assert.equal(choice.kind, 'block', 'prevent combined lethal even though neither attacker is lethal alone');
  assert.equal(JSON.stringify(s), before, 'prediction and suggestions leave the game untouched');
  D.act(s, choice);
  const safe = D.previewCombat(s);
  assert.deepEqual(safe.lost, [[elf.id], []]);
  assert.equal(safe.winner, null);
  assert.deepEqual(safe.delta, [-3, 0]);
  advance(s);
  assert.deepEqual(D.previewCombat(s), safe);
  advance(s);
  assert.equal(me.life, safe.life[0]);
}
{
  const s = field();
  const a = creature(s, 1, 'Boggart Brute');
  const b = creature(s, 0, 'Willow Elf');
  creature(s, 0, 'Willow Elf');
  block(s, a);
  use(s, 'block', b.id, a.id);
  assert.equal(D.previewCombat(s), null, 'one blocker against menace cannot be confirmed');
  D.act(s, D.suggest(s));
  assert.deepEqual(D.previewCombat(s).delta, [0, 0]);
}
{
  const s = field();
  const a = creature(s, 1, 'Wildwood Patrol'), b = creature(s, 0, "Malcator's Watcher");
  block(s, a);
  use(s, 'block', b.id, a.id);
  s.players[0].library = new Proxy([{}], { get(target, k) {
    assert.equal(k, 'length', 'forecast may only read library size');
    return target.length;
  } });
  Object.defineProperty(s.players[1], 'hand', { get() { throw new Error('hidden hand'); } });
  assert.deepEqual(D.previewCombat(s).delta, [-3, 0]);
  s.players[0].library = [];
  assert.equal(D.previewCombat(s).winner, 1, 'Watcher must draw even with no cards left');
}
{
  const s = field();
  creature(s, 0, 'Fencing Ace').gained = ['trample'];
  advance(s); use(s, 'all');
  assert.deepEqual(D.previewCombat(s).delta, [0, -2], 'attack forecast assumes no blockers');
  advance(s);
  const result = D.previewCombat(s);
  advance(s);
  assert.deepEqual(result.life, s.players.map(p => p.life));
}

function verify(s) {
  const all = s.players.flatMap(p => [...p.hand, ...p.library, ...p.lands, ...p.creatures, ...p.creatures.flatMap(c => c.auras), ...p.graveyard, ...p.exile]);
  assert.equal(all.length, 80);
  assert.equal(new Set(all.map(c => c.id)).size, 80);
  assert.ok(s.players.every(p => Number.isFinite(p.life)));
  assert.ok(s.turn <= 35);
}
const matches = process.argv.includes('--all-pairs') ? pairs.flatMap(p => pairs.map(q => [p, q])) :
  pairs.map((p, i) => [p, pairs[(i * 7 + 13) % pairs.length]]);
for (const [human, bot] of matches) {
  const s = D.create(human, bot, rng);
  for (const p of s.players) {
    assert.equal(p.life, 20);
    assert.equal(p.hand.length, 7);
    assert.equal(p.library.length, 33);
    const basics = p.hand.filter(c => cards[c.name].kind === 'land');
    assert.equal(basics.length, 3);
    assert.ok(p.colors.every(color => basics.some(c => c.colors.includes(color) && !cards[c.name].thriving)));
    assert.ok(p.hand.some(c => cards[c.name].kind === 'creature' && cards[c.name].cost <= 2));
  }
  let remaining = 1000;
  while (s.winner === null && remaining-- > 0) {
    verify(s);
    assert.ok(D.hint(s).length);
    const acts = D.actions(s);
    const suggested = D.suggest(s, acts);
    assert.ok(acts.includes(suggested), 'guided move is legal');
    const choices = acts.filter(a => a.kind === 'play' || a.kind === 'activate');
    const combat = acts.filter(a => a.kind === 'block' || a.kind === 'attack' || a.kind === 'all');
    const next = acts.find(a => a.kind === 'next');
    const pick = arr => arr[Math.floor(rng() * arr.length)];
    const a = process.argv.includes('--guided') ? suggested : choices.length && rng() < .9 ? pick(choices) : combat.length && (!next || rng() < .65) ? pick(combat) : next;
    assert.ok(a && a.label && D.act(s, a, rng), 'legal action available for ' + human + ' vs ' + bot);
  }
  verify(s);
  assert.equal(s.phase, 'over');
  assert.ok([0, 1, 2].includes(s.winner));
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
}
console.log('PASS offline duel • ' + Object.keys(cards).length + ' cards, ' + matches.length + ' complete seeded games, combat, effects, mana and computer turns');
