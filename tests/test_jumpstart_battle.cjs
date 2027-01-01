/* node tests/test_jumpstart_battle.cjs
 * Each client sees only public combatants. Playback must not mutate that roster. */
'use strict';
const assert = require('node:assert/strict');
require('../js/jumpstart-battle.js');
const { select, illegal, resolve } = CTJumpBattle;
const unit = (side,id,p,t,...keys) => ({side,id,p,t,keys,name:'Creature',tapped:false});
const attacker = (id,p,t,...keys) => unit(0,id,p,t,...keys);
const blocker = (id,p,t,...keys) => unit(1,id,p,t,...keys);
const ids = cards => cards.map(c=>c.id);
function fight(a,...guards) {
  const links = select([[a],guards],[a.id],guards.map(b=>[b.id,a.id]));
  assert.ok(links && !illegal(links));
  return resolve(links,[20,20]);
}

// A client cannot use an opposing card to attack, repeat a blocker or
// smuggle an unknown assignment into an otherwise legal exchange.
{
  const teams = [[attacker('host_2',2,2),attacker('host_5',3,3)],[blocker('guest_2',1,1)]];
  for (const attackers of [null,[],['hand_1'],['guest_2'],['host_2','host_2']]) {
    assert.equal(select(teams,attackers,[]),null);
  }
  for (const pairs of [null,[null],[['guest_2']],[['host_5','host_2']],[['guest_2','host_5']],
    [['guest_2','host_2'],['unknown','host_2']]]) {
    assert.equal(select(teams,['host_2'],pairs),null);
  }
  assert.equal(select(teams,['host_2','host_5'],[['guest_2','host_2'],['guest_2','host_5']]),null);
  assert.deepEqual(select(teams,['host_5','host_2'],[]).map(l=>l.a.id),['host_5','host_2']);
}
{
  const a = attacker('p1_1',2,2,'sick'), b = blocker('p2_1',2,3,'sick','reach','flash');
  const pick = () => select([[a],[b]],[a.id],[[b.id,a.id]]);
  assert.equal(pick(),null);
  a.keys.push('haste','flying');
  assert.ok(pick(),'haste allows an attack and a new creature with reach can block');
  for (const c of [a,b]) {
    for (const flag of ['tapped','stopped']) {
      c[flag]=true;
      assert.equal(pick(),null);
      c[flag]=false;
    }
  }
  b.keys=['sick'];
  assert.equal(pick(),null,'a ground creature cannot intercept a flyer');
  b.keys.push('flying');
  assert.ok(pick());
  a.keys=['defender'];
  assert.equal(pick(),null);
  a.keys=[];
  b.name='Welkin Tern';
  assert.equal(pick(),null);
  a.keys=['flying'];
  assert.ok(pick());
  a.name='Triton Shorestalker';
  assert.equal(pick(),null);
}
{
  const a = attacker('h_7',4,4,'menace','deathtouch','trample','lifelink');
  const teams = [[a],[blocker('g_7',1,9),blocker('g_8',1,7)]];
  const pick = (...guards) => select(teams,[a.id],guards.map(id=>[id,a.id]));
  assert.equal(illegal(pick()),false);
  assert.equal(illegal(pick('g_7')),true);
  const links = pick('g_8','g_7');
  assert.equal(illegal(links),false);
  const r = resolve(links,[20,20]);
  assert.deepEqual(ids(r.dead),['g_8','g_7']);
  assert.deepEqual(r.beats[0].hits.filter(h=>h.from===a).map(h=>[h.to?.id,h.n,h.spill]),
    [['g_8',1,false],['g_7',1,false],[undefined,2,true]]);
  assert.deepEqual(r.delta,[4,-2],'lifelink includes damage assigned to both blockers and the player');
}
{
  const r = fight(attacker('a',2,1,'lifelink'),blocker('b',3,2,'lifelink'));
  assert.deepEqual(ids(r.dead),['a','b']);
  assert.deepEqual(r.delta,[2,3],'both sides gain life even in a lethal trade');
  const zero = fight(attacker('a',0,3,'lifelink','deathtouch'),blocker('b',1,1));
  assert.deepEqual(zero.dead,[]);
  assert.deepEqual(zero.gain,[0,0]);
  assert.deepEqual(zero.beats[0].hits.map(h=>h.side),[1]);
  const tough = fight(attacker('a',2,2,'deathtouch'),blocker('b',0,2,'indestructible'));
  assert.deepEqual(tough.dead,[]);
}
{
  const r = fight(attacker('a',5,1,'lifelink'),blocker('b',1,1,'first-strike'));
  assert.deepEqual(r.beats.map(b=>b.early),[true]);
  assert.deepEqual(r.beats[0].hits.map(h=>[h.side,h.blade]),[[1,'single']]);
  assert.deepEqual(ids(r.dead),['a']);
  assert.deepEqual(r.gain,[0,0],'a dead attacker cannot hit back');
}
{
  const ace = attacker('a',1,1,'double-strike');
  const one = fight(ace,blocker('b',1,1));
  assert.equal(one.beats.length,1);
  assert.deepEqual(one.delta,[0,0],'the attacker remains blocked after the first strike');
  const two = fight(ace,blocker('b',2,2));
  assert.deepEqual(two.beats.map(b=>[b.early,ids(b.fallen)]),[[true,[]],[false,['a','b']]]);
  assert.deepEqual(two.beats.flatMap(b=>b.hits.map(h=>h.blade)),['first','second',null]);
  const spill = fight(attacker('a',4,1,'double-strike','trample'),blocker('b',1,1));
  assert.deepEqual(spill.beats.map(b=>b.hits.find(h=>h.spill).n),[3,4]);
  assert.deepEqual(spill.delta,[0,-7]);
}

// Timing is by damage step first, then attack selection. Both clients can
// rebuild the exact same result from JSON, regardless of local board order.
{
  const teams = [[attacker('c_1',2,1,'double-strike'),attacker('c_2',3,2,'vigilance'),
    attacker('c_3',1,1,'first-strike')],[]];
  const original = JSON.stringify(teams);
  const run = (roster,life) => resolve(select(roster,['c_2','c_3','c_1'],[]),[20,life]);
  const r = run(teams,20);
  assert.deepEqual(r.beats.map(b=>[b.early,b.a.id]),[[true,'c_3'],[true,'c_1'],[false,'c_2'],[false,'c_1']]);
  assert.deepEqual(r.taps,['c_3','c_1']);
  assert.deepEqual(r.delta,[0,-8]);
  assert.equal(JSON.stringify(teams),original);
  assert.deepEqual(run([JSON.parse(original)[0].reverse(),[]],20),r);
  const lethal = run(teams,1);
  assert.deepEqual(lethal.loss,[0,3],'finish the whole lethal first-strike step, then stop');
  assert.equal(lethal.beats.length,2);
}
{
  const teams = [[attacker('a',2,2,'double-strike'),attacker('b',1,1)],
    [blocker('c',3,3,'first-strike','lifelink')]];
  const r = resolve(select(teams,['a','b'],[['c','b']]),[20,2]);
  assert.deepEqual(r.gain,[0,3]);
  assert.deepEqual(r.loss,[0,4],'simultaneous lifelink keeps the defender alive for the second strike');
  assert.deepEqual(r.delta,[0,-1]);
}
console.log('PASS shared Jumpstart combat • legal selections, two seats, damage ordering, life and deaths');
