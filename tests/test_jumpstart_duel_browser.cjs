// Two isolated browsers run the actual game with an in-memory relay and stubbed card lookups.
const {chromium}=require('playwright'), {installScryfallStub}=require('./scryfall-stub.cjs');
const peers=new Map(),links=new Map();
function broker(ws){
  const send=m=>ws.send(JSON.stringify(m));
  let id;
  ws.onMessage(raw=>{
    const m=JSON.parse(raw);
    if(m.op==='reg'){id=m.id||'guest'+peers.size;peers.set(id,send);send({op:'open',id});}
    if(m.op==='conn'){
      const dest=peers.get(m.to),lid='link'+links.size;
      links.set(lid,[send,dest]);dest({op:'inc',lid,from:id,meta:m.meta});send({op:'copen',cid:m.cid,lid});
    }
    if(m.op==='msg')links.get(m.lid).find(s=>s!==send)(m);
    if(m.op==='ping')send({op:'pong'});
  });
  send({op:'hello',v:2,server:'lan',maxMsg:1000000});
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CT_CHROMIUM,headless:true});
 const errors=[];
 async function player(name,room){
  const c=await b.newContext({viewport:{width:1366,height:900}});
  await c.routeWebSocket('**/room/**',broker);
  await installScryfallStub(c);
  const p=await c.newPage();p.setDefaultTimeout(6500);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.goto((process.env.CT_TEST_URL || require('node:url').pathToFileURL(require('node:path').resolve(__dirname, '../index.html')).href)+'?net=relay'+(room?'&join='+room+'&format=jumpstart':''));
  if(!room)await p.click('[data-hub-tab=jumpstart]');
  await p.fill('#nameIn',name);
  await p.click('#jumpBuild');await p.click('#packRandom');await p.click('#packUse');
  await p.waitForSelector('#jumpList [aria-pressed=true]');

  await p.click(room?'#joinBtn':'#hostBtn');
  await p.click('.ct-player-color-option[data-color='+(room?'red':'gold')+']');
  await p.waitForFunction(()=>CT.S.table?.jumpstart);
  require('node:assert/strict').deepEqual(await p.evaluate(()=>[CT.S.me.life,CT.S.me.zones.hand.length,CT.S.me.zones.library.length,CT.S.me.autoDraw,CT.S.me.autoUntap]),[20,7,33,true,true]);
  return p;
 }
 try{
  const h=await player('Host'), g=await player('Guest',await h.evaluate(()=>CT.S.room));
  await h.waitForFunction(()=>CT.S.table.seats.length===2);
  for(const p of [h,g])await p.locator('[data-a=keep]:visible').first().click();
  await h.click('.start-big');
  await g.waitForFunction(()=>CT.S.table.started);
  console.log('PASS duel started',errors);
  if(errors.length)throw Error(errors.join());
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
