// Render every local printing, including older saved decks, at hand and
// battlefield sizes. Simulate unavailable card images without a network.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const file=name=>pathToFileURL(path.resolve(__dirname,'../'+name)).href;
(async()=>{
  const b=await chromium.launch({headless:true,executablePath:process.env.CT_CHROMIUM});
  try {
    const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
    const requests=[],errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route(/^https?:/,route=>{requests.push(route.request().url());return route.abort();});
    await p.goto(file('duel.html'));
    await p.addScriptTag({url:file('js/jumpstart-faces.js')});
    await p.addStyleTag({url:file('css/jumpstart-faces.css')});
    const report=await p.evaluate(()=>{
      const packs=['learn_watch','learn_canopy'], state=CTDuel.create(packs,packs,()=>.5);
      const catalog=Object.values(CTDuelCards);
      state.players[0].hand=catalog.map((d,i)=>({id:500+i,owner:0,name:d.name,colors:[d.color]}));
      const view=CTDuelTable.create({color:c=>c,cost:d=>d.cost,cardArt:()=>'',title:()=>''});
      const buffer=document.createElement('div');
      buffer.innerHTML=view.render(state,[],null,'free','',false,false);
      const stage=document.createElement('div');
      stage.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';
      document.body.append(stage);
      const cards=[...buffer.querySelectorAll('.home .duel-hand .duel-card')];
      const online=catalog.map(d=>{
        const shell=document.createElement('div');
        shell.className='jump-table';
        shell.style.cssText='position:relative;aspect-ratio:63/88';
        const def={...d,mana:CTJumpIndex[d.name].cost,colors:[d.color],pt:d.p+'/'+d.t,oracle:d.text};
        shell.innerHTML=CTJumpFaces.face({},def,{zone:'hand'},d.abilities.map(id=>({id})));
        return shell;
      });
      const issues=[],art={};
      for (const [mode,list] of [['duel',cards],['shared',online]]) {
        stage.replaceChildren(...list);
        for (const width of [80,92,112,154]) {
          for (const el of list) el.style.width=width+'px';
          let smallest=1;
          for (const [i,card] of list.entries()) {
            const face=card.firstElementChild, name=catalog[i].name;
            const illustration=face.querySelector('.duel-art,.jtf-art');
            const ratio=illustration.clientHeight/face.clientHeight;
            smallest=Math.min(ratio,smallest);
            if (ratio<.45) issues.push([mode,width,name,'art',ratio.toFixed(2)]);
            for (const part of face.querySelectorAll('.duel-title,.duel-type,.duel-type small,.jtf-kind small,.duel-line,.duel-bottom,.jtf-name,.jtf-kind,.jtf-reminder,.jtf-stats')) {
              if (part.scrollWidth>part.clientWidth+1 || part.scrollHeight>part.clientHeight+1)
                issues.push([mode,width,name,part.className,'clipped']);
            }
          }
          art[mode+width]=Math.round(smallest*100);
        }
      }
      stage.remove();
      return {count:cards.length,issues,art};
    });
    console.log(report.count,'faces, smallest artwork percentage',report.art);
    assert.equal(report.count,120);
    assert.deepEqual(report.issues,[]);
    const bg=el=>el.evaluate(node=>getComputedStyle(node).backgroundImage);
    const crop=/cards\.scryfall\.io\/art_crop/;
    assert.match(await bg(p.locator('.duel-packs [data-do=pack]').first()),crop);
    assert.match(await bg(p.locator('#pair button span').first()),crop);
    await p.locator('#startDuel').click();
    const card=p.locator('.home .duel-hand .duel-card').first();
    const face=card.locator('.duel-art');
    assert.match(await bg(face),crop);
    assert.match(await bg(face),/assets\/backgrounds/);
    assert.ok(requests.length && requests.every(url=>url.startsWith('https://cards.scryfall.io/art_crop/')));
    const save=()=>p.evaluate(()=>localStorage.getItem('ct.offline.duel.1'));
    const before=await save();
    await card.locator('.duel-info').click();
    const reader=p.locator('.offline-pop .jr-paper .duel-preview');
    assert.equal(await bg(reader),await bg(face));
    await p.context().setOffline(true);
    await p.waitForFunction(()=>!document.body.classList.contains('online-art'));
    for (const el of [face,reader]) {
      assert.doesNotMatch(await bg(el),/https:/);
      assert.match(await bg(el),/assets\/backgrounds/);
    }
    await p.context().setOffline(false);
    await p.waitForFunction(()=>document.body.classList.contains('online-art'));
    assert.match(await bg(face),crop);
    assert.match(await bg(reader),crop);
    assert.equal(await save(),before);
    await p.keyboard.press('Escape');
    // A user upgrading from the old unchecked option gets automatic art too.
    await p.evaluate(()=>localStorage.setItem('ct.duel.art','off'));
    await p.reload();
    await p.locator('[data-do=resume]').click();
    assert.match(await bg(face),crop);
    await p.setViewportSize({width:390,height:844});
    await card.locator('.duel-info').click();
    await p.locator('.offline-pop .jr-paper .duel-preview').waitFor();
    assert.ok(await p.locator('.offline-pop .jr-paper').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.deepEqual(errors,[]);
    console.log('PASS card sizes, automatic art, offline fallback, reconnect, resume and mobile reading view');
  } finally {await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
