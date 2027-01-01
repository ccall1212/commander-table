// Opt-in integration test. Creates two new guests in a temporary public relay room.
// CT_JUMP_RELAY=1 node tests/test_jumpstart_multiplayer_browser.cjs
'use strict';
if (process.env.CT_JUMP_RELAY!=='1') {
  console.log('SKIP shared combat integration (set CT_JUMP_RELAY=1 to use the real relay)');
  process.exit(0);
}
const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CT_CHROMIUM,headless:true});
 let players=[],errors=[];
 try {
 for(const viewport of [{width:1366,height:768},{width:1920,height:1080}]){
 const p=await b.newPage({viewport,reducedMotion:'no-preference'});players.push(p);p.setDefaultTimeout(13500);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.addInitScript(()=>localStorage.setItem('jumpstart.ct.entryAuto',JSON.stringify({autoDraw:false,autoUntap:false,skip:true})));
 }
 const [h,g]=players;
 for(const [i,p] of players.entries()){
 const click=s=>p.locator(s).first().click();
 await p.goto((process.env.CT_TEST_URL?.replace(/index\.html(?=$|[?#])/,'jumpstart.html') || require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../jumpstart.html')).href)+'?net=relay'+(i?'&join='+await h.evaluate(()=>CT.S.room):''));
 await click(i?'#inviteJump':'#jumpBtn');
 await p.fill('#packCode',i?'learn_stampede+learn_wings':'learn_duelists+learn_venom');await click('#packCodeUse');
 console.log(i,await p.locator('#packTips').inputValue(),await p.locator('#packSummary').textContent());
 await click(i?'#packJoin':'#packPlay');
 if(!i)await p.getByRole('button',{ name:'Continue',exact:true }).click();
 await click('.ct-player-color-option[data-color="'+(i?'red':'gold')+'"]');
 await p.waitForFunction(()=>CT.S.table && CT.S.table.seats.includes(CT.S.pid)&&CT.S.table.colors[CT.S.pid]);
 console.log('seated',i,await p.evaluate(()=>[CT.S.me.life,CT.S.role,CT.S.table.seats.length,CT.S.net.state]));
 }
 assert.notEqual(await h.evaluate(()=>CT.S.me.name),await g.evaluate(()=>CT.S.me.name));
 for(const p of players){
  await p.locator('#openHand [data-a="keep"]').click();await p.locator('#openHand').waitFor({state:'detached'});
 }
 await h.locator('#startPrompt button.start-big').click();await h.locator('.versus-overlay').waitFor();await h.keyboard.press('Space');
 for(const p of players)await p.waitForFunction(()=>CT.S.table?.active && !document.querySelector('.first-roll-overlay,.versus-overlay'),null,{timeout:40000});

 const snap=async(p,name)=>{
   if(process.env.CT_SHOTS) await p.screenshot({path:process.env.CT_SHOTS+'/'+name+'.jpg',quality:94});
 };
 const click=(p,cmd)=>p.locator('#jsCombatBar [data-jc="'+cmd+'"]').first().click();
 const pass=async p=>{
   await p.locator('#topbar [data-a="pass"]').first().click();
   await players[1-players.indexOf(p)].waitForFunction(()=>CT.S.table.active===CT.S.pid);
 };
 for(const p of players) {
   await p.locator('#jsCombatBar').waitFor();
   await p.waitForFunction(()=>!!document.querySelector('#myHand .js-table-face'));
   assert.equal(await p.locator('.js-table-face .w-cardback,.w-cardback .js-table-face').count(),0);
   await p.evaluate(()=>{
     window.events=[];
     new MutationObserver(records=>{
       for(const r of records)for (const n of r.addedNodes) {
         const c=n.classList;
         if (!c || n.nodeType!==1) continue;
         if (c.contains('js-charm')) events.push(n.dataset.cue==='strike'?n.textContent:n.dataset.cue);
         if (c.contains('jc-beat')) events.push(n.textContent);
         if (c.contains('js-soaring')) events.push('fly');
         if (c.contains('js-surplus')) events.push(n.textContent);
         if (c.contains('js-venom')) events.push('poison');
         if (c.contains('js-shatter')) events.push('shatter');
       }
     }).observe(document.body,{childList:true});
   });
 }
 await g.locator('[data-a=view][data-v=grid]').click();
 const put=async(p,cards)=>{
   const ids=await p.evaluate(names=>{
     const m=CT.S.me;
     const ids=[];
     for (const name of names) {
       const c=[...m.zones.hand,...m.zones.library].find(c=>m.defs[c.id]?.name===name);
       if (!c) throw new Error('Missing '+name);
       CT.doMove(c.iid,'battlefield');
       ids.push(c.iid);
     }
     return ids;
   },cards);
   for(const q of players) await q.waitForFunction(ids=>ids.every(id=>[...document.querySelectorAll('.board .card .js-table-face')].some(c=>c.parentElement.dataset.iid===id)),ids);
   return ids;
 };
 const [ace,night,assassin,knight,army]=await put(h,['Fencing Ace','Child of Night','Midnight Assassin','Youthful Knight','Standing Troops']);
 const [rhino,archer,drake]=await put(g,['Stampeding Rhino','Thornweald Archer','Wind Drake']);
 await g.waitForTimeout(500);
 await put(g,['Wind Strider']);
 await g.waitForTimeout(700);
 if(await h.evaluate(()=>CT.S.table.active===CT.S.pid))await pass(h);
 await pass(g);
 await h.waitForTimeout(1100);
 for (const p of players) {
   const identity=p.locator('.board [data-iid="'+assassin+'"] .jtf-kind').first();
   assert.ok(await identity.isVisible());
   const artShare=await identity.evaluate(el=>{
     const face=el.closest('.js-table-face');
     return face.querySelector('.jtf-art').clientHeight/face.clientHeight;
   });
   const image=await identity.evaluate(el=>getComputedStyle(el.previousElementSibling).backgroundImage);
   assert.ok(image.includes('cards.scryfall.io/art_crop/'),'use the card illustration');
   console.log('Midnight Assassin artwork',Math.round(100*artShare)+'%');
   assert.ok(artShare>=.45,'Two ability icons must leave room for the art, got '+artShare);
   const face=identity.locator('..');
   assert.equal(await face.locator('.jtf-key').count(),2);
   assert.deepEqual(await face.locator('.jtf-mana .jm-pip').allTextContents(),['2','']);
   assert.equal(await face.locator('.jtf-mana [aria-label="Black mana"] svg').count(),1);
   await face.getByRole('button',{name:'Read Midnight Assassin'}).click();
   const reader=p.locator('.jr-modal .jr-paper');
   await reader.waitFor();
   assert.equal(await reader.locator('.jr-row').count(),2);
   assert.deepEqual(await reader.locator('.jr-stats b').allTextContents(),['1','2']);
   await p.waitForTimeout(240);
   if (p===h) await snap(p,'reader');
   await reader.locator('.jm-read').click();
   await p.locator('.jm-legend').waitFor();
   assert.match(await p.locator('.js-definition .js-example').innerText(), /2 mana of any kind plus one black mana/);
   await p.keyboard.press('Escape');
   await p.keyboard.press('Escape');
   await face.getByRole('button',{name:'Explain Flying'}).click();
   await p.locator('.js-definition[aria-label="Flying"]').waitFor();
   await p.keyboard.press('Escape');
   await p.mouse.move(1,1);
   assert.equal(await identity.locator('span').textContent(),'Creature');
   assert.equal(await identity.locator('small').textContent(),'Vampire Assassin');
   assert.ok((await p.evaluate(()=>events)).includes('flash'),'both seats see Flash');
   await p.evaluate(()=>events=[]);
 }
 const pick=(p,id,cmd='pick')=>p.locator('#jsCombatBar [data-jc="'+cmd+'"][data-id="'+id+'"]').click();
 await h.waitForTimeout(1950);
 await click(h,'choose');
 await snap(h,'choose');
 await h.locator('.board .card[data-iid="'+ace+'"]').first().click({position:{x:10,y:12}});
 assert.equal(await h.locator('[data-jc=pick][data-id="'+ace+'"]').getAttribute('aria-pressed'),'true');
 for (const id of [night,assassin,army]) await pick(h,id);
 await click(h,'attack');
 await g.locator('[data-jc=blocks]').waitFor();
 await pick(g,assassin,'target');
 assert.ok(await g.locator('[data-jc=pick][data-id="'+rhino+'"]').isDisabled(),'no ground block on flyer');
 await pick(g,archer);
 await pick(g,night,'target');
 await pick(g,drake);
 await snap(g,'blocks');
 await click(g,'blocks');
 await h.locator('#jsCombatBar [data-jc=play]').waitFor();
 await snap(h,'review');
 await click(h,'play');
 for (const p of players) await p.waitForFunction(()=>events.some(e=>e==='Double strike II'));
 await h.waitForTimeout(540);
 await snap(h,'strike');
 const streams=await Promise.all(players.map(p=>p.evaluate(()=>events)));
 console.log('shared damage',JSON.stringify(streams[0]));
 assert.deepEqual(streams[0],streams[1]);
 for (const key of ['Double strike I','Double strike II','lifelink','reach','fly','poison','vigilance','shatter']) assert.ok(streams[0].includes(key),key);
 for (const p of players) {
   await p.locator('#jsCombatBar [data-jc=apply]').waitFor({timeout:24000});
   assert.equal(await p.evaluate(()=>CT.S.me.life),20);
   await click(p,'apply');
 }
 assert.equal(await h.evaluate(()=>CT.S.me.life),22);
 assert.equal(await g.evaluate(()=>CT.S.me.life),17);
 assert.equal(await h.evaluate(id=>CT.S.me.zones.battlefield.find(c=>c.iid===id).t,army),false);
 assert.equal(await h.evaluate(id=>CT.S.me.zones.battlefield.find(c=>c.iid===id).t,ace),true);
 await pass(h);
 await g.waitForTimeout(600);
 for (const p of players) await p.evaluate(()=>events=[]);
 await click(g,'choose'); await pick(g,rhino); await click(g,'attack');
 await pick(h,knight); await click(h,'blocks');
 await click(g,'play');
 for (const p of players) await p.waitForFunction(()=>events.includes('Trample −3'));
 await g.waitForTimeout(1850);
 await snap(g,'trample');
 for (const p of players) {
   assert.ok((await p.evaluate(()=>events)).includes('First strike'));
   await click(p,'apply');
 }
 assert.equal(await h.evaluate(()=>CT.S.me.life),19);
 await pass(g);
 const [minotaur]=await put(h,['Cursed Minotaur']);
 // A temporary grant permits an attack this turn. Menace still needs two blockers.
 await h.evaluate(id=>CT.act(()=>{CT.S.me.zones.battlefield.find(c=>c.iid===id).ts=['haste'];}),minotaur);
 await g.waitForFunction(id=>CT.S.players[CT.S.table.active].zones.battlefield.some(c=>c.iid===id && c.ts.includes('haste')),minotaur);
 await h.locator('[data-a=view][data-v=stage]').first().click();
 await click(h,'choose'); await pick(h,minotaur); await click(h,'attack');
 const guard=await g.locator('#jsCombatBar [data-jc=pick]:not(:disabled)').first().getAttribute('data-id');
 await pick(g,guard);
 assert.equal(await g.locator('[data-jc=blocks]').isDisabled(),true);
 await pick(g,guard); await click(g,'blocks');
 await click(h,'play');
 for (const p of players) await p.waitForFunction(()=>events.includes('menace') && events.includes('haste'));
 await click(g,'skip');
 await click(h,'done');
 await click(g,'done');
 assert.equal(await g.evaluate(()=>CT.S.me.life),17,'manual close is a preview, not a write');
 assert.deepEqual(errors,[]);
 console.log('PASS shared declarations from both seats, matching ordered effects, life totals, deaths, abilities, untapped Vigilance, Haste, Menace, Sidebar, Stage and Grid');
 } catch(e) {
   for (const [i,p] of players.entries()) {
     if(process.env.CT_SHOTS) await p.screenshot({path:process.env.CT_SHOTS+'/fail'+i+'.jpg'});
     console.log(await p.evaluate(()=>[CT.S.role,CT.S.table?.active===CT.S.pid,CT.S.table?.seats.map(x=>CT.S.players[x]?.jumpstart),document.querySelector('#jsCombatBar')?.innerText,window.events?.slice(-16)]));
   }
   throw e;
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
