// Restore known boards, then let the real Damage button resolve them.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const file=pathToFileURL(path.resolve(__dirname,'../duel.html')).href;
const overlay='.js-soaring,.js-surplus,.js-venom,.js-fx-surface,.js-shatter,.jf-previous-life,.js-charm';
function fixture([attacker,blocker,speed='full',extra=[],cast=false]) {
  const pack=CTTeachingPacks.find(d=>d.colors!=='B' && d.cards.some(([,name])=>name===attacker));
  const pair=['learn_venom',pack?.id || 'learn_wings'];
  const bot=['learn_watch','learn_canopy'];
  const s=CTDuel.create(pair,bot,()=>.35);
  const [home,rival]=s.players;
  function pick(player,name,zone) {
    const i=player.library.findIndex(c=>c.name===name);
    if (i<0) throw Error('Test card missing: '+name);
    const [c]=player.library.splice(i,1);
    player[zone].push(c);
    if (zone==='creatures') { c.damage=0; c.auras=[]; }
    return c;
  }
  for(const p of s.players) {
    p.library.push(...p.hand.splice(0));
    const lands=p===home?['Swamp',({G:'Forest',U:'Island',W:'Plains',R:'Mountain'})[pack?.colors || 'U']]:['Forest','Plains'];
    for(let i=0;i<5;i++) pick(p,lands[i%2],'lands').tapped=!cast;
    for(const name of (p===home?[attacker==='Cursed Minotaur'?'Walking Corpse':'Cursed Minotaur','Gloomhunter','Zombie Goliath']:['Elvish Visionary','Standing Troops','Siege Mastodon'])) pick(p,name,'hand');
  }
  const a=pick(home,attacker,cast?'hand':'creatures');
  a.tapped=!cast && !CTDuelCards[a.name].abilities.includes('vigilance'); a.gained=extra;
  pick(home,attacker==='Child of Night'?'Typhoid Rats':'Child of Night','creatures');
  if(blocker){
    for (const name of [blocker].flat()) {
      const b=pick(rival,name,'creatures');
      s.blocks[b.id]=a.id;
    }
    s.blocked=[a.id];
  }
  pick(rival,'Mesa Unicorn','creatures');
  s.phase=cast?'main1':'tricks'; s.turn=6; s.attackers=cast?[]:[a.id];
  localStorage.setItem('ct.offline.duel.1',JSON.stringify({state:s,pair,bot,tips:'guided',opponent:'mirror'}));
  localStorage.setItem('ct.duel.effects',JSON.stringify({speed,sound:false}));
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CT_CHROMIUM || '/usr/bin/chromium'});
  try {
    const p=await browser.newPage({offline:true,viewport:{width:1366,height:768},reducedMotion:'no-preference'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.goto(file);
    const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ct.offline.duel.1')).state);
    async function resolve(...params) {
      await p.evaluate(fixture,params);
      await p.reload();
      await p.click('[data-do=resume]');
      await p.click('.duel-suggest');
      return state();
    }
    const count=s=>p.locator(s).count();
    const cue=id=>p.locator(`.js-charm[data-cue="${id}"]`);
    const linked=await resolve('Child of Night','Giant Spider');
    assert.equal(linked.players[0].life,22,'damage still gains life in a trade');
    assert.equal(await cue('lifelink').textContent(),'+2');
    assert.equal(await count('.jf-previous-life'),1);
    await resolve('Youthful Knight','Willow Elf');
    assert.deepEqual(await cue('strike').allTextContents(),['First strike']);
    const twice=await resolve('Fencing Ace',null);
    assert.equal(twice.players[1].life,18);
    assert.deepEqual(await cue('strike').allTextContents(),['Double strike I','Double strike II']);
    assert.deepEqual(await p.locator('.jf-previous-life').allTextContents(),['20','19']);
    await resolve('Fencing Ace','Willow Elf');
    assert.deepEqual(await cue('strike').allTextContents(),['Double strike I'],'no second hit on dead blocker');
    for(const [name,blocker,kind] of [
      ['Goblin Chariot',null,'haste'],['Standing Troops',null,'vigilance'],
      ['Cursed Minotaur',['Willow Elf','Giant Spider'],'menace'],['Wind Drake','Giant Spider','reach']
    ]) {
      await resolve(name,blocker);
      assert.equal(await cue(kind).count(),1,kind);
    }
    for (const [name,kind] of [['Wind Strider','flash'],['Raging Goblin','haste']]) {
      await p.evaluate(fixture,[name,null,'full',[],true]);
      await p.reload();
      await p.click('[data-do=resume]');
      await p.click(`.home .duel-hand .duel-action[aria-label^="${name}"]`,{position:{x:8,y:8}});
      assert.equal(await cue(kind).count(),1,'cast '+kind);
    }
    const unblocked=await resolve('Midnight Assassin',null);
    assert.equal(unblocked.players[1].life,19);
    assert.equal(await count('.js-soaring .js-plume'),2);
    assert.equal(await count('.js-venom,.js-surplus'),0);
    const flight=await p.locator('.js-soaring').evaluate(el=>el.getAnimations().find(a=>a.effect.getKeyframes()[0].transform).effect.getKeyframes().map(k=>new DOMMatrix(k.transform).toJSON()));
    assert.ok(flight.some(m=>m.m41>600 && m.m43>0),'flyer crosses the table with altitude');
    await p.click('[data-do=undo]');
    assert.equal(await count(overlay),0);
    assert.equal((await state()).players[1].life,20);
    await resolve('Midnight Assassin','Giant Spider');
    assert.equal(await count('.js-soaring'),1);
    assert.equal(await count('.js-venom'),1);
    assert.equal(await count('.js-shatter'),2);
    assert.equal(await count(overlay.split(',').map(s=>s+':not([inert])').join(',')),0);
    const rhino=await resolve('Stampeding Rhino','Thornweald Archer');
    assert.equal(rhino.players[1].life,17);
    assert.equal(await count('.js-venom'),1,'a blocker can also deal deathtouch damage');
    assert.equal(await p.locator('.js-surplus').textContent(),'Trample −3');
    assert.equal(await p.locator('.jf-previous-life').textContent(),'20');
    assert.equal(await count('.js-soaring'),0);
    await p.waitForFunction(sel=>!document.querySelector(sel),overlay);
    assert.deepEqual(await state(),rhino);
    await resolve('Stampeding Rhino','Giant Spider');
    assert.equal(await count('.js-surplus'),0,'no excess');
    await resolve('Stampeding Rhino',null);
    assert.equal(await count('.js-surplus'),0,'no blocker');
    await resolve('Walking Corpse',null,'quick',['flying']);
    assert.equal(await count('.js-soaring'),1,'temporary grant');
    assert.deepEqual(await resolve('Stampeding Rhino','Thornweald Archer','off'),rhino);
    assert.equal(await count(overlay),0);
    for (const [layout,width,height] of [['grid',1366,768],['stage',1920,1080],['side',390,844]]) {
      await p.setViewportSize({width,height});
      await p.evaluate(fixture,['Midnight Assassin','Giant Spider']);
      await p.reload();
      await p.click('[data-do=resume]');
      await p.evaluate(id=>document.querySelector(`[data-do="layout"][data-value="${id}"]`).click(),layout);
      await p.click('.duel-suggest');
      assert.equal(await count('.js-soaring'),1,layout+' flight');
      assert.equal(await count('.js-venom'),1,layout+' damage');
      await p.click('[data-do=undo]');
      assert.equal(await count(overlay),0);
    }
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.deepEqual(await resolve('Midnight Assassin',null),unblocked);
    assert.equal(await count(overlay),0);
    assert.deepEqual(errors,[]);
    console.log('PASS all eleven ability effects, separate strikes, lethal blocks, grants, motion preferences, layouts, undo and cleanup');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
