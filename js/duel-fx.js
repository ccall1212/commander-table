/* Offline choreography. Project a committed move onto the visible cards.
 * A new decision always wins over a running animation. */
(function () {
  'use strict';
  const fx = CTJumpFX, {point} = fx;
  const root = document.querySelector('#duel');
  const $ = (selector, scope=root) => scope.querySelector(selector);
  const prefsKey = 'ct.duel.effects';
  let speed='full', sound=false;
  try {
    const prefs=JSON.parse(localStorage.getItem(prefsKey));
    if (['full','quick','off'].includes(prefs?.speed)) speed=prefs.speed;
    sound=prefs?.sound===true;
  } catch { /* Optional, like the save slot. */ }
  fx.setSpeed(speed);

  // Short, original filtered-noise cues. Sound is opt-in and never uses the
  // device volume controls or the main table's audio preferences.
  let audio, noise;
  const playing = new Set();
  function unlock() {
    if (!sound || !window.AudioContext) return;
    try {
      if (!audio) {
        audio=new AudioContext();
        noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.52),audio.sampleRate);
        const samples=noise.getChannelData(0);
        let seed=741;
        for (let i=0;i<samples.length;i++) {
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          samples[i]=seed/2147483648-1;
        }
      }
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch { /* Audio can be unavailable in a local or restricted browser. */ }
  }
  function cue(kind,delay=0) {
    if (!sound || !audio || !noise || playing.size>=8) return;
    const [from,to,ms,volume] = ({
      paper:[2500,800,95,.038], tap:[850,260,110,.10], shard:[5350,1700,198,.065],
      cast:[450,2900,285,.055], hit:[580,80,280,.24], heal:[1450,4800,425,.036]
    })[kind];
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    const at=audio.currentTime+delay/1000, end=at+ms/1000;
    source.buffer=noise;
    filter.type='bandpass'; filter.Q.value=kind==='hit'?.7:2;
    filter.frequency.setValueAtTime(from,at); filter.frequency.exponentialRampToValueAtTime(to,end);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+(kind==='cast'?.09:.008));
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    source.connect(filter).connect(gain).connect(audio.destination);
    source.onended=()=>{playing.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect();};
    playing.add(source); source.start(at); source.stop(end);
  }
  function clear() {
    fx.cancel();
    for (const source of playing) source.stop();
    playing.clear();
  }
  function menu() {
    return `<div class="duel-effects"><label>Animation speed
      <select id="effectSpeed">${[['full','Full'],['quick','Quick'],['off','Off']].map(([id,label])=>
        `<option value="${id}" ${id===speed?'selected':''}>${label}</option>`).join('')}</select></label>
      <label><input type="checkbox" id="effectSound" ${sound?'checked':''}> Sound effects</label></div>
      <small>Reduced motion on your device always takes priority.</small>`;
  }
  function wire(el) {
    const rate=$('#effectSpeed',el), check=$('#effectSound',el);
    const change=()=>{
      clear();
      speed=rate.value; sound=check.checked;
      fx.setSpeed(speed);
      try {localStorage.setItem(prefsKey,JSON.stringify({speed,sound}));} catch { /* session only */ }
    };
    rate.onchange=change;
    check.onchange=()=>{change();unlock();cue('paper');};
  }
  function snapshot() {
    if (!fx.enabled()) return null;
    const cards=new Map(), ids=new Set();
    for (const el of root.querySelectorAll('.duel-card[data-id]')) {
      ids.add(+el.dataset.id);
      const pos=point(el);
      if (!pos) continue;
      const zone=el.closest('.units')?'unit':el.closest('.mana')?'land':'hand';
      const color=[...'WUBRG'].find(k=>el.classList.contains('c'+k));
      cards.set(+el.dataset.id,{...pos,zone,color,used:el.classList.contains('used'),
        angle:parseFloat(el.style.getPropertyValue('--tilt'))||0,
        width:el.offsetWidth, attacking:el.classList.contains('attacking'), blocking:el.classList.contains('blocking')});
    }
    const seats=['.home','.rival'].map(sel=>{
      const field=$(sel);
      const life=$('.lifebox',field);
      return { life:point(life), total:Number($('.lifeN',life).textContent),
        hand:point($('.duel-hand',field)), library:point($('[data-do=library]',field)),
        graveyard:point($('[data-do=graveyard]',field)), exile:point($('[data-do=exile]',field)),
        units:point($('.units',field)), mana:point($('.mana',field)) };
    });
    return {cards,seats,ids};
  }
  // Only visible faces may be cloned. The opponent's starting hand and
  // draws use the anonymous sleeve elements already on the table.
  function faceCopy(p) {
    const el=p.el.cloneNode(true);
    el.className='duel-card c'+p.color+' jf-card'+(p.used?' used':'')+(p.zone==='hand'?' jf-hand':'');
    el.removeAttribute('data-id');
    el.querySelectorAll('.duel-info,.duel-mark,.duel-action').forEach(child=>child.remove());
    el.querySelectorAll('.duel-skill').forEach(b=>b.classList.remove('awaken'));
    el.style.cssText+=`;--w:${p.width}px;left:${p.x-p.width/2}px;top:${p.y-p.width*.7}px;`;
    return el;
  }
  function ghost(scene,p) {
    return scene.mount(faceCopy(p));
  }
  function moveCard(scene,from,to,delay,flip=false) {
    if (!from || !to || !to.width) return;
    const el=scene.mount(document.createElement('div')), dx=from.x-to.x, dy=from.y-to.y;
    el.className='jf-flight';
    el.style.cssText+=`;left:${to.x-to.width/2}px;top:${to.y-to.width*.7}px;width:${to.width}px`;
    el.append(faceCopy(to));
    const ms=flip?445:395, roll=from.angle||0;
    if (flip) {
      const back=$('.home .tpile .w-cardback');
      if (back) {
        const sleeve=back.cloneNode(true);
        sleeve.classList.add('jf-reverse');
        el.append(sleeve);
      }
    }
    const pose=(x,y,z,rx,ry,rz)=>`translate(${x}px,${y}px) perspective(860px) translateZ(${z}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`;
    const frames=[
      { transform:pose(dx,dy,0,0,flip?180:0,roll), scale:String((from.width || Math.min(72,from.w))/to.width), easing:'cubic-bezier(.22,.68,.48,1)' },
      { transform:pose(dx*.38,dy*.38-42,95,14,flip?67:-8,dx>0?8:-8), scale:'1.05', offset:.53, easing:'cubic-bezier(.42,0,.8,.65)' },
      { transform:pose(0,0,0,0,0,to.angle),scale:'.96',offset:.88 },
      { transform:pose(0,0,0,0,0,to.angle),scale:'1' }
    ];
    scene.animate(el,frames,delay,ms);
    el.style.visibility='hidden';
    scene.animate(el,[{visibility:'visible'},{visibility:'visible'}],delay,ms);
    scene.animate(to.el,[{opacity:0},{opacity:0,offset:.94},{opacity:1}],delay,ms,'linear','backwards');
  }
  function opening() {
    unlock(); cue('paper');
    const view=snapshot(), scene=fx.begin();
    if (!scene || !view) return;
    let i=0;
    for (const card of view.cards.values()) {
      if (card.zone!=='hand') continue;
      moveCard(scene,view.seats[0].library,card,i*52,true);
      if (i%2===1) cue('paper',52*i*scene.rate);
      i++;
    }
    const lib=view.seats[1].library;
    if (lib) root.querySelectorAll('.rival .duel-hand .w-cardback').forEach((el,i)=>{
      const p=point(el);
      if (p) scene.animate(el,[{translate:`${lib.x-p.x}px ${lib.y-p.y}px`,rotate:'20deg',opacity:0},
        {translate:'0 0',rotate:'0deg',opacity:1}],i*44,280,'ease-out','backwards');
    });
    scene.play();
  }
  function depart(scene,p,event,seat,delay,index,flights) {
    if (!p) return;
    const hold=ghost(scene,p);
    for (const start of flights || []) hideInFlight(scene,hold,start);
    hold.style.visibility='hidden';
    scene.animate(hold,[{visibility:'visible'},{visibility:'visible'}],0,delay+5);
    if (event.zone==='graveyard') {
      if (index>=4) return scene.bloom(p,'gold',delay,55,'dust');
      const face=faceCopy(p);
      face.classList.remove('used');
      fx.shatter(scene,{...p,w:p.width*(p.used?1.4:1),h:p.width*(p.used?1:1.4)},face,delay,p.used);
      if (!index) cue('shard',(delay+110)*scene.rate);
      return;
    }
    // The card stays intact when exiled or returned to the other hand.
    const dest=seat[event.zone];
    if (!dest) return;
    const card=ghost(scene,p);
    const exile=event.zone==='exile';
    scene.animate(card,[{opacity:0},{opacity:1,offset:.01},
      {opacity:.95,transform:'scale(1.08)',offset:.22},
      {opacity:0,transform:`translate(${dest.x-p.x}px,${dest.y-p.y}px) scale(.23) rotate(${exile?180:8}deg)`}],
      delay,415,'ease-in','both');
    scene.arc(p,dest,exile?'B':'U',delay+30,350);
  }
  function hideInFlight(scene,el,start) {
    scene.animate(el,[{opacity:0},{opacity:0}],start,fx.flightTime+fx.returnTime);
  }
  function victory(scene,winner,delay) {
    const box=scene.mount(document.createElement('div'));
    box.className='jf-result';
    box.textContent=['Victory','Defeat','Draw'][winner];
    const key=['W','B','U'][winner];
    box.style.setProperty('--light',fx.tint(key));
    scene.animate(box,[{opacity:0,scale:'.78'},{opacity:1,scale:'1.06',offset:.15},
      {opacity:1,scale:'1',offset:.24},{opacity:1,scale:'1',offset:.76},{opacity:0,scale:'1.02'}],delay,1770,'ease-out','both');
    for (const side of [-1,1]) {
      const p={x:innerWidth/2+side*Math.min(innerWidth*.33,215),y:innerHeight*.42};
      scene.bloom(p,key,delay+140,66,'cast');
      if (!winner && !scene.quick) scene.bloom({x:p.x,y:p.y-40},'W',delay+320,108,'dust');
    }
  }
  // Keep the committed total available to the controls and assistive tech.
  // Cover just the digits until impact. Cancelling the scene reveals them.
  function holdTotal(scene,box,total,start,until) {
    if (!box || until<=start) return;
    const digits=$('.lifeN',box.el), r=point(digits);
    if (!r) return;
    const old=scene.mount(document.createElement('b')), look=getComputedStyle(digits);
    old.className='jf-previous-life';
    old.textContent=total;
    Object.assign(old.style,{position:'fixed',left:r.x+'px',top:r.y+'px',translate:'-50% -50%',
      zIndex:25,font:look.font,color:look.color,visibility:'hidden'});
    scene.animate(old,[{visibility:'visible'},{visibility:'visible'}],start,until-start);
    scene.animate(digits,[{opacity:0},{opacity:0}],start,until-start);
  }
  function resolve(before,events,action,winner) {
    const hits=events.filter(e=>e.type==='hit');
    if (hits.length) {
      if (!before) cue('hit');
    } else if (events.some(e=>e.type==='creature'||e.type==='spell')) cue('cast');
    else if (events.length || action.kind!=='next') cue('tap');
    else cue('paper');
    if (!before) return;
    const scene=fx.begin(null,hits.some(h=>h.step!=='spell')), after=snapshot();
    if (!scene || !after) return;
    const prior=id=>before.cards.get(id), now=id=>after.cards.get(id);
    const spot=id=>id<0?after.seats[-id-1]?.life:now(id) || prior(id);
    let castAt=0, clashAt=0, last=0, broken=0;
    const hitTimes=new Map(), impacts=new Map(), launched=new Set();
    const flights=new Map(), lastBlock=new Map(), flows=new Map();
    const totals=[new Map(),new Map()];
    const changeLife=(i,at,amount)=>{
      totals[i].set(at,(totals[i].get(at)||0)+amount);
    };
    const airborne=new Set(hits.filter(h=>h.flying).map(h=>h.id+':'+h.step));
    // A group is one attacker and its blockers. Resolve the rules together,
    // then show a group at a time within each damage step.
    const timing=fx.order(hits.filter(h=>h.step!=='spell'),h=>h.step+':'+h.lane);
    const sounds=new Set();
    for (const event of events) {
      const {id,target,color,owner,type}=event;
      if (type==='leave') {
        const p=prior(id), q=now(id);
        const at=(hitTimes.get(id) ?? last)+165;
        if (event.zone==='hand' && q) moveCard(scene,p,q,at);
        else depart(scene,p,event,after.seats[owner],at,event.zone==='graveyard'?broken++:0,flights.get(id));
        continue;
      }
      if (type==='hit') {
        const combat=event.step!=='spell', strike=id+':'+event.step;
        const slot=timing.get(event);
        const start=clashAt+(slot?.start||0);
        const contactAt=combat ? clashAt+slot.hit : last;
        const source=prior(id) || now(id), victim=prior(target) || spot(target);
        let at=contactAt;
        if (combat && source?.attacking && victim && !launched.has(strike)) {
          launched.add(strike);
          scene.pulse(source,'gold',Math.max(0,start-160));
          if (event.flying) {
            fx.soar(scene,ghost(scene,source),source,victim,start);
            if (!flights.has(id)) flights.set(id,[]);
            flights.get(id).push(start);
            hideInFlight(scene,now(id)?.el,start);
          } else if (!event.trample) fx.lunge(scene,ghost(scene,source),source,victim,contactAt-244,event.blade);
          if (event.haste) fx.fire(scene,source,victim,start,contactAt-start);
          if (event.vigilance) fx.guard(scene,'vigilance',source,contactAt+100);
          if (event.menace) fx.guard(scene,'menace',source,start);
        }
        // Route excess through the last blocker actually assigned damage in
        // this step. A removed blocker has no position to hit a second time.
        if (combat && target>0 && victim) lastBlock.set(strike,victim);
        if (event.trample && victim) {
          const defender=-target-1;
          const origin=lastBlock.get(strike) || source || before.seats[1-defender].units;
          if (origin) {
            fx.trample(scene,origin,victim,event.amount,contactAt);
            at+=fx.spillTime;
          }
        }
        if (airborne.has(target+':'+event.step)) at+=fx.returnTime;
        if (target<0) changeLife(-target-1,at,-event.amount);
        // One return path per source and damage step, even when its damage
        // was split among blockers or it died before the board re-rendered.
        if (event.lifelink) {
          const flow=flows.get(strike);
          flows.set(strike,{owner,source,at:Math.max(at,flow?.at||0),amount:(flow?.amount||0)+event.amount});
        }
        if (victim) {
          if (event.reach) fx.guard(scene,'reach',victim,start);
          const key=target+':'+event.step+':'+at;
          const other=impacts.get(key);
          const amount=event.amount+(other?.amount || 0);
          impacts.set(key,{p:victim,amount,at,life:target<0,venom:event.deathtouch || other?.venom,
            blade:event.blade || other?.blade});
        }
        sounds.add(contactAt);
        hitTimes.set(target,Math.max(hitTimes.get(target) || 0,at));
        last=Math.max(last,at);
        continue;
      }
      const board=after.seats[owner], source=prior(id) || board.hand;
      const aim=spot(target), dest=now(id);
      const focus=dest || aim || board.units;
      const start=castAt;
      const at=start+350;
      for (const [i,land] of event.paid.entries()) {
        const origin=now(land) || prior(land);
        scene.arc(origin,focus,origin?.color || color,start+i*14,255,i%2?-1:1);
        scene.pulse(origin,color,start);
      }
      if (event.haste) fx.fire(scene,source,dest,start,370);
      if (event.flash) fx.guard(scene,'flash',focus,start+80);
      if (type==='creature' || type==='land') {
        moveCard(scene,source,dest,start,!!owner);
        scene.bloom(dest,color,at-35,Math.max(44,Math.min(100,(dest?.w||95)*.8)));
        if (aim) scene.arc(dest,aim,color,at,210);
      } else {
        scene.arc(source,focus,color,start+55,295);
        scene.bloom(focus,color,at-20,76);
        scene.pulse(focus,color,at);
      }
      last=Math.max(last,at); clashAt=Math.min(430,at); castAt=Math.min(460,castAt+165);
    }
    for (const at of sounds) cue('hit',at*scene.rate);
    for (const {owner,source,at,amount} of flows.values()) {
      const end=at+145+fx.flowTime;
      fx.lifeFlow(scene,source || before.seats[owner].units,after.seats[owner].life,amount,at+145);
      changeLife(owner,end,amount);
      last=Math.max(last,end);
    }
    for (const {p,at,amount,life,venom,blade} of impacts.values()) {
      if (blade) fx.blade(scene,p,at,blade);
      if (venom) fx.venom(scene,p,at);
      else scene.bloom(p,'R',at,Math.min(96,38+amount*7),'strike');
      if (!life) scene.number(p,-amount,at+25,false,blade && blade!=='second'?585:820);
      scene.pulse(p,venom?'G':'R',at);
    }
    let drawIndex=0;
    for (const [id,p] of after.cards) {
      const prev=prior(id);
      if (!before.ids.has(id) && p.zone==='hand') moveCard(scene,after.seats[0].library,p,last+drawIndex++*45,true);
      if (p.zone==='unit') {
        for (const badge of p.el.querySelectorAll('.duel-skill')) {
          const gained = prev?.zone!=='unit' || !prev.el.querySelector(`[data-skill-icon="${badge.dataset.skillIcon}"]`);
          if (gained) fx.signal(badge,scene.quick?200:380);
          else if ((p.attacking && !prev.attacking) || (p.blocking && !prev.blocking)) fx.signal(badge);
        }
      }
      if (!prev || prev.zone!==p.zone) continue;
      // Vacated slots stay open until the hit, then the row closes smoothly.
      if (Math.abs(prev.x-p.x)>10 && !p.used && !prev.used) {
        const wait=p.zone==='unit' && broken ? last+685 : 0;
        scene.animate(p.el,[{translate:`${prev.x-p.x}px 0px`},{translate:'0px 0px'}],wait,245,'ease-out','backwards');
      }
      if (p.zone==='hand') continue;
      if (prev.used!==p.used) {
        scene.animate($('.duel-face',p.el),[{rotate:p.used?'-90deg':'90deg'},{rotate:p.used?'5deg':'-5deg',offset:.78},{rotate:'0deg'}],0,290,'ease-out');
      }
      if (p.attacking && !prev.attacking) scene.bloom(p,'gold',0,53,'ready');
      if (p.blocking && !prev.blocking) scene.bloom(p,'U',0,48,'ready');
    }
    for (const [i,seat] of after.seats.entries()) {
      // Keep the two steps of double strike separate. Account for other
      // life changes (such as a spell) using the final engine total.
      const track=totals[i];
      let value=before.seats[i].total, previous=0;
      const rest=seat.total-value-[...track.values()].reduce((a,b)=>a+b,0);
      if (rest) changeLife(i,last,rest);
      for(const [at,diff] of [...track].sort(([a],[b])=>a-b)) {
        if (!diff) continue;
        holdTotal(scene,seat.life,value,previous,at);
        scene.number(seat.life,diff,at,true,track.size>1?585:820);
        scene.pulse(seat.life,diff>0?'heal':'R',at);
        if (diff>0) { scene.bloom(seat.life,'heal',at,41,'ready'); cue('heal',at*scene.rate); }
        value+=diff; previous=at;
      }
    }
    if (winner!==null) victory(scene,winner,last+240);
    scene.play();
  }
  document.addEventListener('visibilitychange',clear);
  window.CTDuelFX={snapshot,resolve,clear,opening,menu,wire,unlock};
})();
