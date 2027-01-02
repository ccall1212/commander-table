// The same creature can have two printed keywords, plus a temporary or Aura grant.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const url=pathToFileURL(path.resolve(__dirname,'../duel.html')).href;
const names=el=>el.getAnimations({subtree:true}).map(a=>a.animationName);
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CT_CHROMIUM || '/usr/bin/chromium'});
  const errors=[];
  try {
    const p=await browser.newPage({offline:true,hasTouch:true,reducedMotion:'no-preference',viewport:{width:1366,height:768}});
    p.setDefaultTimeout(6000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      let seed=8;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    });
    await p.goto(url+'?help=guided&packs=learn_venom,learn_wings');
    // Render the entire teaching catalog using the same view as the duel.
    const incomplete=await p.evaluate(()=>{
      const ids=['learn_watch','learn_canopy'], s=CTDuel.create(ids,ids,()=>.5);
      const all=Object.values(CTDuelCards);
      s.players[0].hand=all.map((d,i)=>({id:500+i,owner:0,name:d.name,colors:[d.color]}));
      const view=CTDuelTable.create({color:c=>c,cost:d=>d.cost,cardArt:()=>'',title:()=>''});
      const board=document.createElement('div');
      board.innerHTML=view.render(s,[],null,'free','',false,false);
      const faces=board.querySelectorAll('.home .duel-hand .duel-face');
      return all.filter((d,i)=>{
        const f=faces[i];
        if(f?.querySelector('.duel-title')?.textContent!==d.name || !f.querySelector('.duel-type')) return true;
        if(d.kind==='spell') return !f.querySelector('.duel-line')?.textContent;
        if(d.kind==='creature') return f.querySelector('.duel-bottom b')?.textContent!==d.p+'/'+d.t;
        return false;
      }).map(d=>d.name);
    });
    assert.deepEqual(incomplete,[],'every printed face needs a title, type and applicable stats or spell reminder');
    const click=sel=>p.locator(sel).first().click();
    const save=()=>p.evaluate(()=>localStorage.getItem('ct.offline.duel.1'));
    const escape=()=>p.keyboard.press('Escape');
    const card=p.locator('.home .units .duel-card:has([aria-label^="Midnight Assassin"])');
    const flying=card.getByRole('button',{name:'Explain Flying'});
    const skull=card.getByRole('button',{name:'Explain Deathtouch'});
    const next=()=>p.evaluate(()=>document.querySelector('.duel-suggest').click());
    await click('#startDuel');
    await p.mouse.move(0,0);
    await p.evaluate(()=>{for(let i=0;i<10;i++)document.querySelector('.duel-suggest').click();});
    const hand=p.locator('.home .duel-hand .duel-card.legal:has([aria-label^="Midnight Assassin"])');
    assert.equal(await hand.locator('.duel-title').textContent(),'Midnight Assassin');
    assert.equal(await hand.locator('.duel-type span').textContent(),'Creature');
    assert.equal(await hand.locator('.duel-bottom b').innerText(),'1/2');
    assert.deepEqual(await hand.locator('.duel-cost .pip').allTextContents(),['2','']);
    assert.equal(await hand.locator('.duel-cost [aria-label="Black mana"] svg').count(),1);
    assert.equal(await hand.locator('.duel-cost [data-mana="2"]').getAttribute('aria-label'),'2 generic mana');
    await hand.locator('.duel-art').hover({force:true});
    await p.locator('#inspection .duel-print .duel-preview').waitFor();
    assert.equal(await p.locator('#inspection .duel-print-type [data-term=power]').count(),1);
    const before=await save();
    await hand.locator('.duel-info').tap();
    const reader=p.locator('.offline-pop .jr-paper');
    await reader.locator('.jm-read').tap();
    const key=p.locator('.js-definition[aria-label="Mana cost"]');
    await key.waitFor();
    assert.equal(await key.locator('.jm-legend svg').count(),6);
    assert.match(await key.locator('.jm-legend [data-mana=B]').getAttribute('title'),/skull · Swamp/);
    assert.match(await key.locator('.js-example').innerText(),/2 mana of any kind plus one black mana/);
    const rect=await reader.boundingBox(), popup=await key.boundingBox();
    assert.ok(popup.x >= rect.x + rect.width || popup.x + popup.width <= rect.x, 'mana key clears the art');
    await escape();
    await escape();
    assert.equal(await save(),before,'reading the cost must not cast the creature');
    await hand.locator('[data-term=deathtouch]').click();
    await p.locator('.js-definition[aria-label="Deathtouch"]').waitFor();
    await escape();
    assert.equal(await save(),before,'Reading a legal card should not cast it');
    await p.mouse.move(0,0);
    await next();
    const played=await save();
    assert.ok((await flying.evaluate(names)).includes('ja-flap'));
    assert.ok((await skull.evaluate(names)).includes('ja-venom'));
    await p.locator('.duel-traits .awaken').first().waitFor({state:'detached'});
    await flying.hover();
    assert.ok((await flying.evaluate(names)).includes('ja-flap'),'hover can replay the cue');
    await p.locator('.js-definition[aria-label=Flying]').waitFor();
    await flying.click();
    await click('.js-definition [data-term=reach]');
    assert.equal(await p.locator('.js-definition').count(),2);
    await escape(); await escape();
    await skull.press('Enter');
    assert.match(await p.locator('.js-definition[aria-label=Deathtouch]').innerText(),/1 damage/);
    await escape();
    assert.equal(await save(),played);

    for(const [width,height] of [[1920,1080],[390,844]]) {
      await p.setViewportSize({width,height});
      assert.ok(await card.locator('.duel-type').isVisible());
      assert.equal(await card.locator('.duel-type small').textContent(),'Vampire Assassin');
      assert.ok(await card.locator('.duel-art').evaluate(el=>el.clientHeight>=el.closest('.duel-face').clientHeight*.50));
      assert.ok(await card.locator('.duel-skill').evaluateAll(els=>els.length===2 && els.every(b=>
        b.getAttribute('aria-label').startsWith('Explain ') && b.querySelector('svg').getBoundingClientRect().width>8 &&
        b.clientWidth>=b.scrollWidth-1 && b.clientHeight>=b.scrollHeight-1)));
    }
    await flying.tap();
    await p.locator('.js-definition[aria-label=Flying] [data-close]').tap();
    assert.equal(await save(),played);
    await p.setViewportSize({width:1366,height:768});
    await p.emulateMedia({reducedMotion:'reduce'});
    await skull.hover();
    assert.deepEqual(await skull.evaluate(names),[]);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await click('[data-do=settings]');
    await p.selectOption('#effectSpeed','off');
    await escape();
    await flying.hover();
    assert.deepEqual(await flying.evaluate(names),[]);

    // Restore a creature with one attached Aura and a one-turn combat trick.
    await p.evaluate(()=>{
      const key='ct.offline.duel.1', saved=JSON.parse(localStorage.getItem(key));
      const player=saved.state.players[0], creature=player.creatures.find(c=>c.name==='Walking Corpse');
      creature.auras=[{...player.library.pop(),name:'One With the Wind'}];
      creature.gained=['trample'];
      localStorage.setItem(key,JSON.stringify(saved));
    });
    await p.reload();
    await click('[data-do=resume]');
    const enchanted=p.locator('.home .units .duel-card:has(.duel-aura)');
    assert.equal(await enchanted.locator('.duel-skill.gained').count(),2);
    await enchanted.locator('.duel-info').click();
    const details=await p.locator('.offline-pop .duel-facts').innerText();
    assert.match(details,/flying from One With the Wind/i);
    assert.match(details,/trample until end of turn/i);
    assert.doesNotMatch(details,/No special abilities/);
    assert.deepEqual(errors,[]);
    console.log('PASS ability cues, linked definitions, keyboard, touch, legal cards, motion settings and grants');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
