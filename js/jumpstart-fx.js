/* Jumpstart's motion layer. It reads screen coordinates, never drives turns.
 * Each scene has one clock and one disposable drawing surface. No game RNG. */
(function () {
  'use strict';
  const $ = (s, el=document) => el.querySelector(s);
  const duel = $('#duel');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI*2, sin = Math.sin, cos = Math.cos;
  const mix = (a,b,t) => a + (b-a)*t;
  const clamp = x => Math.max(0, Math.min(1,x));
  const ease = x => 1 - (1-x)**3;
  const colors = { W:'#ffda78', U:'#4ddfff', B:'#be80ff', R:'#ff6836', G:'#69ee9c', gold:'#ffbc51', heal:'#72ffc1' };
  const tint = key => colors[key] || colors.W;
  let current, speed = 'full';
  function enabled(battle) {
    if (document.hidden || media.matches || !Element.prototype.animate) return false;
    if (duel) return speed !== 'off';
    if (window.CTPrefs?.motionReduced()) return false;
    if (battle) return battle.isConnected && battle.matches('.jump-window .js-battle');
    return !!$('#game.jump-table:not(.hidden)');
  }
  function cancel() {
    current?.stop();
    current = null;
  }
  function setSpeed(value) {
    speed = ['quick','off'].includes(value) ? value : 'full';
    if (duel) document.body.dataset.duelSpeed = speed;
    cancel();
  }
  function point(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
    if (!r.width || !r.height || x<0 || y<0 || x>innerWidth || y>innerHeight) return null;
    const row = el.closest('.duel-row');
    if (row) {
      const clip = row.getBoundingClientRect();
      if (x<clip.left || x>clip.right) return null;
    }
    return { x, y, w:r.width, h:r.height, el };
  }
  // Soft light behind hard-edged strokes keeps the silhouettes readable on light mats.
  function glow(ctx,x,y,r,hue,alpha=1) {
    const light = ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'#fffdda');
    light.addColorStop(.19,hue);
    light.addColorStop(1,hue+'00');
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle=light;
    ctx.fillRect(x-r,y-r,r*2,r*2); ctx.restore();
  }
  function gem(ctx,x,y,w,h) {
    ctx.beginPath(); ctx.moveTo(x,y-h); ctx.lineTo(x+w,y); ctx.lineTo(x,y+h);
    ctx.lineTo(x-w,y); ctx.closePath(); ctx.fill();
  }
  // One deterministic pattern per keyword. Positions scale with the card.
  const sparks={
    flying:['#86e9ff','feather'], deathtouch:['#b0ff39','bubble'],
    trample:['#ffb445','shard'], lifelink:['#ff8fbd','heart'],
    haste:['#ff7032','cinder'], vigilance:['#ffdb74','orbit'],
    menace:['#d877ff','shard'], reach:['#5effbb','leaf'],
    flash:['#c3bcff','ray'], 'first-strike':['#ffe86d','ray'], 'double-strike':['#8bf5ff','ray']
  };
  function scatter(scene,p,key,at,span=650) {
    const [hue,shape]=sparks[key];
    const r=Math.min(90,Math.max(40,(p.width||p.w||65)*.82));
    const count=scene.quick?9:22;
    scene.paint(at,span,(c,t)=>{
      c.translate(p.x,p.y);
      for(let i=0;i<count;i++){
        const u=(t-i%4*.048)*1.17;
        if(u<=0 || u>=1) continue;
        const rise=shape==='bubble'||shape==='heart'||shape==='cinder';
        const a=i*2.39996+(shape==='orbit'?3*u:0);
        const d=(.51+.53*((i*13)%17)/16)*r;
        const dist=d*(shape==='orbit'?.78+.13*sin(u*tau):.17+ease(u)*.91);
        const x=cos(a)*dist*(rise?.74:1);
        const y=sin(a)*dist*(rise?.54:1)+(rise?-u*.88:shape==='shard'?u*u*.75:0)*r;
        c.save();
        c.translate(x,y);
        c.globalAlpha=clamp(u*9)*clamp((1-u)*1.9);
        const size=(2.8+i%5*.72)*(1-u*.49);
        if(i%3===0) glow(c,0,0,size*2.8,hue,.54);
        c.scale(size,size);
        c.fillStyle=i%4===1?'#fffde0':hue;
        if(shape==='bubble'){
          c.strokeStyle=hue; c.lineWidth=.24;
          c.beginPath(); c.arc(0,0,.78,0,tau); c.stroke();
          c.fillStyle='#ffffdd'; gem(c,-.28,-.32,.22,.25);
        } else if(shape==='heart'){
          c.beginPath(); c.moveTo(0,1); c.bezierCurveTo(-2,-.6,-.56,-1.4,0,-.5);
          c.bezierCurveTo(.56,-1.4,2,-.6,0,1); c.fill();
        } else if(shape==='ray'||shape==='cinder'){
          c.rotate(shape==='ray'?a:Math.PI/2+.3*sin(a));
          gem(c,0,0,2.8*(1-u)+.5,.33);
        } else if(shape==='leaf'||shape==='feather'){
          c.rotate(a+u*3); c.beginPath(); c.moveTo(-1.65,0);
          c.quadraticCurveTo(.4,-1.4,1.6,0); c.quadraticCurveTo(-.2,.9,-1.65,0); c.fill();
          c.fillStyle='#fffde4'; gem(c,.4,0,1.5,.13);
        } else {
          c.rotate(a+u*4);
          gem(c,0,0,shape==='orbit'?.33:.65,1.45);
          c.fillStyle='#fff7da'; gem(c,0,0,1.2,.22);
        }
        c.restore();
      }
    });
  }

  // Five distinct outlines, also distinguishable without hue.
  function seal(ctx,key,r,t) {
    ctx.save();
    const n = ({ W:12, U:3, B:6, R:7, G:8 })[key] || 8;
    ctx.rotate(t * (key==='U' ? 1 : .32));
    for (let i=0; i<n; i++) {
      ctx.rotate(tau/n);
      ctx.beginPath();
      if (key === 'G') {
        ctx.moveTo(0,-r*.84);
        ctx.bezierCurveTo(-r*.22,-r*.99,-r*.05,-r*1.13, r*.12,-r*1.24);
        ctx.quadraticCurveTo(r*.17,-r*.94,0,-r*.84);
        ctx.lineTo(r*.07,-r*1.13);
      } else if (key === 'U') {
        ctx.arc(0,0,r*1.1,.15,1.85);
        ctx.quadraticCurveTo(-r*.44,r*.53,0,r*.74);
        ctx.arc(0,r*.85,r*.11,-Math.PI/2,Math.PI);
      } else if (key === 'R') {
        ctx.moveTo(-r*.25,-r*.9); ctx.lineTo(r*.07,-r*1.33);
        ctx.lineTo(0,-r*1.05); ctx.lineTo(r*.16,-r*1.11); ctx.lineTo(0,-r*.85);
      } else if (key === 'B') {
        ctx.moveTo(-r*.29,-r*.91); ctx.quadraticCurveTo(0,-r*.73,0,-r*1.32);
        ctx.quadraticCurveTo(0,-r*.73,r*.29,-r*.91);
      } else {
        gem(ctx,0,-r,r*.042,(i%2?.14:.32)*r);
        continue;
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  // Intersect the card rectangle with the perpendicular bisectors of a
  // cluster of impact points. Adjacent polygons share the same fracture.
  function fractures(w,h,count,seed) {
    const sites=Array.from({length:count},(_,i)=>{
      const a=2.39996*i+seed;
      const r=.57*Math.pow(i/count,.75);
      return {x:w*(.48+r*cos(a)), y:h*(.45+r*sin(a))};
    });
    return sites.map(site=>{
      let poly=[[0,0],[w,0],[w,h],[0,h]];
      for (const other of sites) {
        if (other===site) continue;
        const nx=other.x-site.x, ny=other.y-site.y;
        const d=(other.x**2+other.y**2-site.x**2-site.y**2)/2;
        const dist=([x,y])=>x*nx+y*ny-d;
        const next=[];
        for (let i=0;i<poly.length;i++) {
          const a=poly[i], b=poly[(i+1)%poly.length], u=dist(a), v=dist(b);
          if (u<=0) next.push(a);
          if ((u<=0)!==(v<=0)) next.push([mix(a[0],b[0],u/(u-v)),mix(a[1],b[1],u/(u-v))]);
        }
        poly=next;
      }
      return {...site,poly};
    }).filter(site=>site.poly.length>=3);
  }
  function shatter(scene,p,face,delay,turned=false) {
    const w=turned?p.h:p.w, h=turned?p.w:p.h;
    const shell=scene.mount(document.createElement('div'));
    shell.className='js-shatter';
    shell.style.cssText+=`;width:${w}px;height:${h}px;left:${p.x-w/2}px;top:${p.y-h/2}px;rotate:${turned?90:0}deg`;
    const seed=(p.x+p.y)*.033;
    const cells=fractures(w,h,scene.quick||innerWidth<740?10:19,seed);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
    svg.classList.add('js-fissures');
    let path='';
    cells.forEach(({x,y,poly},i)=>{
      const piece=document.createElement('div');
      piece.className='js-shard';
      piece.style.clipPath='polygon('+poly.map(([a,b])=>a+'px '+b+'px').join(',')+')';
      piece.style.transformOrigin=x+'px '+y+'px';
      piece.append(face.cloneNode(true));
      // A bright bevel follows each irregular edge as the piece tumbles.
      const rim=svg.cloneNode(false);
      rim.removeAttribute('class');
      const outline=document.createElementNS(svg.namespaceURI,'polygon');
      outline.setAttribute('points',poly.map(pair=>pair.join(',')).join(' '));
      rim.append(outline);
      piece.append(rim);
      scene.animate(rim,[{opacity:0},{opacity:1,offset:.21},{opacity:.3}],delay+100,455,'linear','both');
      shell.append(piece);
      path+='M'+poly.map(pair=>pair.join(',')).join('L')+'Z';
      // Ballistic motion in screen space, including sideways attackers.
      const jitter=sin(i*77.6+seed), a=Math.atan2(y-h*.45,x-w*.48)+jitter*.28;
      const v=(.58+.22*jitter)*w, spin=(i%2?-1:1)*(75+85*jitter);
      const duration=610+105*jitter;
      const frames=Array.from({length:9},(_,j)=>{
        const t=j/8, gravity=(1.74*t*t-.54*t)*w;
        const dx=v*cos(a)*t+(turned?gravity:0);
        const dy=v*sin(a)*t+(turned?0:gravity);
        const dz=(i%3===0?1:-1)*w*.66*t;
        return { transform:`translate3d(${dx}px,${dy}px,${dz}px) rotateZ(${spin*t}deg) rotateX(${(i%2?146:-105)*t}deg) rotateY(${jitter*172*t}deg)`,
          opacity:clamp((1-t)*2.2), offset:t };
      });
      scene.animate(piece,frames,delay+105+i%4*9,duration,'linear','both');
    });
    const cracks=document.createElementNS(svg.namespaceURI,'path');
    cracks.setAttribute('d',path);
    svg.append(cracks); shell.append(svg);
    scene.animate(svg,[{opacity:0},{opacity:1,offset:.34},{opacity:.9,offset:.57},{opacity:0}],delay,200,'ease-in','both');
    scene.animate(shell,[{opacity:0},{opacity:1,offset:.04},{opacity:1}],delay,64,'linear','backwards');
    scene.bloom(p,'gold',delay+124,Math.min(84,w*.68),'dust');
  }

  // All three effects use screen-space points. The duel and the isolated
  // practice examples supply their own card, destination and resolved damage.
  const flightTime=560, returnTime=340, spillTime=530;
  function soar(scene,card,p,q,start) {
    const width=p.width, dx=q.x-p.x, dy=q.y-p.y, length=Math.max(1,Math.hypot(dx,dy));
    const travel=Math.max(.55,1-Math.min(width*1.12,width*.65+Math.max(q.w,q.h)*.5)/length);
    const height=Math.min(142,length*.23,p.y*.5,q.y*.5);
    const lift=t=>sin(Math.PI*t);
    const path=t=>[dx*t*travel,dy*t*travel-height*lift(t)];
    const ms=flightTime+returnTime;
    scatter(scene,p,'flying',start,ms);
    const pose=(progress,bank)=>{
      const [x,y]=path(progress), up=lift(progress);
      const roll=(p.used?90:0)*(1-Math.min(1,progress*4))+bank*up*10;
      return `translate(${x}px,${y}px) perspective(850px) translateZ(${up*132}px) rotateZ(${roll}deg) rotateX(${up*18}deg) rotateY(${-bank*up*14}deg)`;
    };
    card.classList.remove('used');
    card.classList.add('js-soaring');
    card.style.visibility='hidden';
    const frames=[];
    const progressAt=t=>{
      if (t<flightTime) { const u=t/flightTime; return u*u*(2-u); }
      const u=(t-flightTime)/returnTime;
      return 1-u*u*(3-2*u);
    };
    for(let i=0;i<=30;i++) {
      const offset=i/30, t=offset*ms, outbound=t<flightTime;
      const progress=progressAt(t);
      frames.push({transform:pose(progress,(dx>=0?1:-1)*(outbound?1:-1)),offset});
    }
    const [endX,endY]=path(1);
    scene.arc({x:p.x+endX,y:p.y+endY},q,'U',start+flightTime-85,120,.35);
    scene.animate(card,frames,start,ms);
    scene.animate(card,[{visibility:'visible'},{visibility:'visible'}],start,ms);
    for (const side of [-1,1]) {
      const wing=document.createElement('span');
      wing.className='js-plume';
      wing.innerHTML=`<svg viewBox="0 0 108 102" aria-hidden="true">
        <path d="M0 84 Q-1 43 39 31 Q86 17 105 2 Q98 30 72 44 L96 34 Q91 54 60 65 L79 60 Q66 79 41 81 L54 82 Q29 99 0 94Z"/>
        <path d="M5 74 Q13 48 41 39 Q85 24 99 11 Q81 41 45 48 Q26 53 5 74Z
          M8 79 Q25 56 49 52 L86 42 Q65 61 41 64 Q18 69 8 79Z
          M9 84 Q33 67 67 66 Q46 79 9 84Z M9 89 L44 83 Q31 92 9 89Z"/>
        <path d="M2 89 Q10 46 46 37 Q77 28 98 11 M3 90 Q29 70 58 68 M8 76 L21 78 11 86Z"/>
      </svg>`;
      card.prepend(wing);
      scene.animate(wing,Array.from({length:13},(_,i)=>{
        const t=i/12, flap=sin(t*tau*2.5), spread=.35+.65*sin(Math.PI*t)**.42;
        return {transform:`scaleX(${side}) rotate(${13*flap}deg) scale(${spread},${spread*(.84+flap*.24)})`,
          opacity:Math.min(1,t*6,(1-t)*6)};
      }),start,ms);
    }
    // The moving shadow stays at table level while the card rises. Two
    // slipstreams and a few drifting feathers follow the tips of the wings.
    scene.paint(start,ms,(c,t)=>{
      const u=t*ms/flightTime;
      const travelTo=progressAt(t*ms);
      const [x,y]=path(travelTo);
      c.translate(p.x,p.y);
      c.save(); c.translate(x,y+height*lift(travelTo)); c.scale(1,.32);
      c.fillStyle='#0007'; c.filter='blur(9px)'; c.beginPath(); c.arc(0,0,width*.67,0,tau); c.fill(); c.restore();
      c.globalCompositeOperation='lighter';
      c.globalAlpha=clamp(1-(u-1)*3);
      for(const side of [-1,1]){
        c.beginPath(); c.lineWidth=2; c.strokeStyle='#7ae4ff'; c.shadowColor='#009fff'; c.shadowBlur=9;
        for(let j=0;j<=24;j++) {
          const s=Math.max(0,Math.min(1,u)-.6+j*.025);
          const [a,b]=path(s*s*(2-s)), off=side*width*(.27+.26*sin(s*9));
          c.lineTo(a+dy/length*off,b-dx/length*off);
        }
        c.stroke(); c.shadowBlur=0;
      }
      for(let i=0;i<(scene.quick?6:13);i++) {
        const f=i/15, age=u-f;
        if (age<0 || age>1) continue;
        const [a,b]=path(f*f*(2-f));
        c.save(); c.translate(a+cos(i*7)*width*.7,b+sin(i*3)*42+age*56);
        c.rotate(i*17+age*3); c.globalAlpha=(1-age)*.85;
        c.fillStyle=i%2?'#9deaff':'#fffef2';
        c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(-5,-8,3,-16);
        c.quadraticCurveTo(7,-5,0,0); c.fill(); c.restore();
      }
    });
  }

  function venom(scene,p,at) {
    const size=Math.min(58,Math.max(30,p.w*.56));
    const skull=scene.mount(document.createElement('div'));
    skull.className='js-venom';
    skull.style.cssText+=`;left:${p.x}px;top:${p.y}px;width:${size*1.22}px`;
    skull.innerHTML=crest('deathtouch');
    scatter(scene,p,'deathtouch',at,860);
    scene.animate(skull,[{opacity:0,scale:'.24'},{opacity:1,scale:'1.13',offset:.22},
      {opacity:1,scale:'.94',offset:.45},{opacity:0,scale:'1.16',transform:'translateY(-30px)'}],at,790,'ease-out','both');
    scene.paint(at,870,(c,t)=>{
      const r=size*(.32+ease(t)*.85);
      c.translate(p.x,p.y);
      c.fillStyle='#61d600'; c.strokeStyle='#aaff41';
      c.globalAlpha=.66*(1-t);
      c.beginPath();
      for(let j=0;j<=96;j++){
        const a=j*tau/96, d=r*(.82+.12*sin(a*9+6*t)+.16*cos(a*15-t*4)**4);
        c.lineTo(cos(a)*d,sin(a)*d);
      }
      c.closePath(); c.fill(); c.stroke();
      for(let i=0;i<(scene.quick?12:26);i++){
        const a=i*2.4, f=(i*17%29)/29;
        const radius=r*(.64+f*1.18);
        const x=cos(a)*radius,y=sin(a)*radius-(16+30*f)*t*t;
        c.globalAlpha=clamp((1-t)*2.4);
        c.fillStyle=i%3?'#70c818':'#d5ff54';
        c.lineWidth=1.4; c.beginPath(); c.arc(x,y,1+f*5,0,tau); c.fill(); c.stroke();
        c.fillStyle='#efffd3'; c.beginPath(); c.arc(x-1,y-f*2,.7+f,0,tau); c.fill();
      }
    });
  }

  function trample(scene,p,q,amount,start) {
    const dx=q.x-p.x, dy=q.y-p.y;
    const bend=Math.min(78,Math.hypot(dx,dy)*.2);
    const path=t=>[p.x+dx*t,p.y+dy*t-bend*sin(t*Math.PI)];
    const mark=scene.mount(document.createElement('div'));
    mark.className='js-surplus';
    mark.innerHTML=crest('trample',true);
    mark.append('Trample −'+amount);
    scatter(scene,p,'trample',start,520);
    scatter(scene,q,'trample',start+spillTime,480);
    scene.animate(mark,Array.from({length:17},(_,i)=>{
      const t=i/16,[x,y]=path(t);
      return {transform:`translate(${Math.max(79,Math.min(innerWidth-79,x))}px,${Math.max(25,y-29)}px) translate(-50%,-50%)`,
        opacity:Math.min(1,t*7,(1-t)*7)};
    }),start,spillTime,'linear','both');
    scene.paint(start,spillTime,(c,t)=>{
      c.globalCompositeOperation='lighter';
      c.shadowColor='#ff7212'; c.shadowBlur=10;
      c.strokeStyle='#ffaa27'; c.lineJoin='round';
      for(let i=0;i<6;i++) {
        const u=t-i*.056;
        if(u<0) break;
        const [x,y]=path(u);
        c.save(); c.translate(x,y);
        c.rotate(Math.atan2(dy-bend*Math.PI*cos(u*Math.PI),dx));
        c.lineWidth=6-i*.72; c.globalAlpha=1-i/6;
        c.beginPath(); c.moveTo(-13,-16); c.lineTo(1,0); c.lineTo(-13,16); c.stroke();
        c.fillStyle='#ffdc7a'; gem(c,-24,-14*sin(i*23+t*6),7,1.5); c.restore();
      }
    });
  }

  // One scene clock for the travelling markers, their trails and the number
  // at the destination. The teaching guide uses these same screen-space cues.
  const flowTime=590;
  function crest(key,small=false) {
    const icon=window.CTJumpArt?.icons[key];
    if (!icon) return '';
    const rim=small?'':`<path fill="#161327" stroke="currentColor" stroke-width=".6" d="M12 -2L22 2L26 12L22 22L12 26L2 22L-2 12L2 2Z"/>
      <circle cx="12" cy="12" r="12.5" fill="none" stroke="#ffe49c" stroke-width=".4"/>
      <path fill="#fff2b2" d="M12 -5L13 -2L12 0L11 -2ZM12 29L13 26L12 24L11 26ZM-5 12L-2 11L0 12L-2 13ZM29 12L26 11L24 12L26 13Z"/>`;
    return `<svg viewBox="${small?'0 0 24 24':'-5 -5 34 34'}" aria-hidden="true">${rim}${icon}</svg>`.replace(/>\s+</g,'><');
  }
  function emblem(scene,key,at,duration,path,label='',icon=key) {
    const el=scene.mount(document.createElement('div'));
    el.className='js-charm';
    el.dataset.cue=key;
    el.innerHTML=crest(icon,!!label);
    if (label) el.append(label);
    scene.animate(el,Array.from({length:21},(_,i)=>{
      const t=i/20,[x,y]=path(t);
      const pop=Math.min(1,t*5,(1-t)*5);
      return {transform:`translate(${x}px,${y}px) translate(-50%,-50%) scale(${.5+pop*.5+.12*sin(3*tau*t)*(1-t)})`,opacity:pop};
    }),at,duration,'linear','both');
  }

  function lifeFlow(scene,from,to,amount,at) {
    if (!from || !to) return;
    const lift=Math.min(108,Math.hypot(to.x-from.x,to.y-from.y)*.24,from.y*.58,to.y*.55);
    const path=t=>[mix(from.x,to.x,t),mix(from.y,to.y,t)-lift*sin(Math.PI*t)];
    scatter(scene,to,'lifelink',at+flowTime-80,570);
    emblem(scene,'lifelink',at,flowTime,path,'+'+amount);
    scene.paint(at,flowTime+230,(c,t)=>{
      const head=t*(1+230/flowTime);
      c.globalCompositeOperation='lighter';
      c.lineCap='round';
      for(const side of [-1,0,1]){
        c.beginPath();
        for(let i=0;i<=32;i++){
          const u=clamp(head-(32-i)*.017),[x,y]=path(u);
          const wave=side*12*sin(u*15-t*4)*sin(Math.PI*u);
          c.lineTo(x+.36*wave,y+wave);
        }
        c.strokeStyle=side?'#ff3383':'#ffdbc4'; c.lineWidth=side?3:2;
        c.shadowColor='#ff006e'; c.shadowBlur=12; c.globalAlpha=clamp((1-t)*4); c.stroke();
      }
      c.shadowBlur=0;
      for(let i=0;i<24;i++){
        const age=head-i/24;
        if(age<0 || age>.53) continue;
        const [x,y]=path(i/24);
        c.globalAlpha=1-age/.53; c.fillStyle=i%2?'#ff84ad':'#fff8bc';
        gem(c,x+age*35*sin(i*27),y+age*69*cos(i*7),2,i%4?3:7);
      }
    });
  }

  function blade(scene,p,at,kind) {
    const back=kind==='second', hue=back?'#6deaff':'#ffd451';
    const label=kind==='single'?'First strike':back?'Double strike II':'Double strike I';
    const r=Math.min(78,Math.max(38,p.w*.73));
    const icon=kind==='single'?'first-strike':'double-strike';
    scatter(scene,p,icon,at,465);
    emblem(scene,'strike',at-100,500,t=>[Math.max(98,Math.min(innerWidth-98,p.x)),p.y+38-13*t],label,icon);
    scene.paint(at-95,475,(c,t)=>{
      c.translate(p.x,p.y);
      c.globalCompositeOperation='lighter'; c.rotate(back?.8:-.8);
      const head=clamp(t*3.3), tail=clamp((t-.17)*1.3);
      c.shadowColor=hue; c.shadowBlur=15;
      for(const [color,w] of [[hue,13],['#fffefa',4]]){
        c.beginPath();
        for(let i=0;i<=22;i++){
          const u=mix(tail,head,i/22);
          c.lineTo((u-.5)*3.3*r,-r*.45*sin(u*Math.PI));
        }
        c.strokeStyle=color; c.lineWidth=w*(1-t); c.globalAlpha=1-t*t; c.stroke();
      }
      c.shadowBlur=0;
      for(let i=0;i<16;i++){
        const u=i/16;
        if(u>head) break;
        c.fillStyle=i%2?hue:'#fffccd';
        gem(c,(u-.5)*3*r,-r*.4*sin(u*Math.PI)+t*75*cos(i*91),2,5);
      }
    });
  }

  function fire(scene,p,q,start,duration) {
    if (!p || !q) return;
    const path=t=>[mix(p.x,q.x,t),mix(p.y,q.y,t)-32*sin(Math.PI*t)];
    scatter(scene,p,'haste',start,duration+220);
    emblem(scene,'haste',start,duration,path);
    scene.paint(start,duration+360,(c,t)=>{
      c.globalCompositeOperation='lighter';
      const now=t*(duration+360), count=scene.quick?38:86;
      c.save();
      c.lineCap='round'; c.shadowColor='#ff5515'; c.shadowBlur=11;
      for(const [width,hue] of [[13,'#be2707'],[4,'#ffb023']]) {
        c.beginPath();
        for(let i=0;i<=42;i++){
          const u=clamp((now-300*(1-i/42))/duration), [x,y]=path(u);
          c.lineTo(x,y+5*sin(i*.61+t*8));
        }
        c.lineWidth=width; c.strokeStyle=hue;
        c.globalAlpha=clamp(1-(now-duration)/300); c.stroke();
      }
      c.restore();
      for(let i=0;i<count;i++){
        const u=i/count, age=(now-u*duration)/360;
        if(age<0 || age>1) continue;
        const [x,y]=path(u), size=1-age;
        c.save(); c.translate(x+sin(i*9)*12,y+cos(i*12)*16-age*(25+30*sin(i*7)));
        c.rotate(.45*sin(i*3+age*5));
        glow(c,0,0,25*size,'#ff3607',size*.72);
        c.globalAlpha=size; c.fillStyle=i%3?'#ff6109':'#fff48a';
        gem(c,0,0,5*size,(13+9*sin(i*43))*size);
        c.fillStyle='#ffd35b'; gem(c,6,-age*28,1.4,4);
        c.restore();
      }
    });
  }

  // A shield for an untapped attacker, paired violet claws for menace,
  // a rising arrow for reach and a short, local lightning fork for flash.
  function guard(scene,key,p,start) {
    if (!p) return;
    const hue={vigilance:'#ffda78',menace:'#d586ff',reach:'#52ffd3',flash:'#b9baff'}[key];
    const r=Math.min(68,Math.max(33,p.w*.62));
    scatter(scene,p,key,start,640);
    emblem(scene,key,start,640,t=>[p.x,p.y+(key==='reach'?r*(.48-t*1.5):-t*15)]);
    scene.paint(start,640,(c,t)=>{
      c.translate(p.x,p.y); c.globalCompositeOperation='lighter';
      c.globalAlpha=sin(t*Math.PI); c.lineWidth=2.6;
      c.shadowColor=hue; c.shadowBlur=9; c.strokeStyle=hue;
      for(const side of [-1,1]){
        c.beginPath();
        if(key==='flash'){
          c.moveTo(0,0);
          for(let i=1;i<=7;i++) c.lineTo(side*(r*i/7+8*sin(i*45)),r*i/7*-1.4+14*cos(i*7));
        } else if(key==='menace'){
          for(let j=0;j<3;j++){
            const x=side*r*(.35+j*.18);
            c.moveTo(x,-r*.8); c.quadraticCurveTo(x*1.7,0,x*.7,r*t);
          }
        } else if(key==='reach'){
          c.moveTo(side*4,r*.5); c.lineTo(side*7,-r*t);
          c.lineTo(side*20,r*(.35-t));
        } else {
          c.arc(0,0,r*(.6+.35*ease(t)),side*Math.PI/2-1.4+2*t,side*Math.PI/2+1.4+2*t);
        }
        c.stroke();
      }
    });
  }


  // Practice is a local example inside the Jumpstart guide. It never changes
  // table state or tries to infer an attack from a tap or a life adjustment.
  function practice(battle,skill,blocked,damage,index) {
    const origin=$('.js-demo-unit',battle), block=$('.js-demo-block',battle), life=$('.js-result b',battle);
    const p=point(origin), destination=point(life), q=blocked?point(block):destination;
    if (!p || !q) return;
    const scene=begin(battle);
    if (!scene) return;
    const flying=skill==='flying' || skill==='reach';
    const flash=skill==='flash' && index===0;
    const at=flying ? flightTime : flash ? 600 : 255;
    if (flash) guard(scene,'flash',q,0);
    if (flying && blocked) guard(scene,'reach',q,0);
    if (flying) {
      const card=scene.mount(origin.cloneNode(true));
      card.classList.add('js-demo-ghost');
      card.style.cssText+=`;left:${p.x-p.w/2}px;top:${p.y-p.h/2}px;width:${p.w}px;height:${p.h}px`;
      soar(scene,card,{...p,width:p.w},q,0);
      scene.animate(origin,[{opacity:0},{opacity:0}],0,flightTime+returnTime);
    } else if (skill==='haste') fire(scene,p,q,0,at);
    else scene.arc(p,q,skill==='deathtouch' && blocked?'G':'gold',at-255,255);
    if (skill==='lifelink') lifeFlow(scene,p,point($('.js-demo-owner',battle)),2,at);
    if (skill==='vigilance' || skill==='menace') guard(scene,skill,p,skill==='menace'?0:at);
    if (skill==='first-strike') blade(scene,q,at,'single');
    if (skill==='double-strike') {
      blade(scene,q,at,'first');
      if (index!==0) {
        scene.arc(p,q,'U',at+380,260,-1);
        blade(scene,q,at+640,'second');
        scene.bloom(q,'U',at+640,40,'strike');
      }
    }
    if (skill==='deathtouch' && blocked) venom(scene,q,at);
    else scene.bloom(q,'gold',at,40,'strike');
    if (skill==='trample' && blocked && damage && destination) {
      trample(scene,q,destination,damage,at);
      scene.bloom(destination,'R',at+spillTime,42,'strike');
    }
    scene.play();
  }

  // Use one ordered timeline for the two Jumpstart tables. Each group is
  // one attack in a single damage step, including the blockers hitting back.
  function order(hits,key) {
    const groups=new Map(), timeline=new Map();
    for (const hit of hits) {
      const k=key(hit);
      if (!groups.has(k)) groups.set(k,[]);
      groups.get(k).push(hit);
    }
    let next=0;
    for (const group of groups.values()) {
      const flying=group.some(h=>h.flying);
      const start=next+175, hit=start+(flying?flightTime:310);
      const spill=group.some(h=>h.trample)?spillTime:0;
      const drain=group.some(h=>h.lifelink)?flowTime+145:0;
      next=hit+Math.max(490,Math.max(spill,flying?returnTime:0)+Math.max(235,drain));
      for (const h of group) timeline.set(h,{start,hit,end:next});
    }
    return timeline;
  }

  function lunge(scene,el,p,q,delay,blade) {
    if (!p || !q) return;
    const dx=q.x-p.x,dy=q.y-p.y,d=Math.max(1,Math.hypot(dx,dy));
    const bank=blade==='second'?1:blade?-1:0;
    const shift=k=>`translate(${dx/d*k}px,${dy/d*k+bank*25}px) rotate(${bank*12}deg)`;
    scene.animate(el,[
      { transform:'translate(0,0) scale(1)',opacity:0 },
      { transform:shift(-13)+' scale(1.08)',opacity:1,offset:.23,easing:'cubic-bezier(.66,0,.85,.45)' },
      { transform:shift(Math.max(d*.58,d-Math.max(42,q.w*.74)))+' scale(1.1)',opacity:1,offset:.58,easing:'ease-out' },
      { transform:shift(0)+' scale(1)',opacity:0 }
    ],delay,420,'linear');
    scene.animate(el,[{visibility:'visible'},{visibility:'visible'}],delay,420);
    el.style.visibility='hidden';
    scene.arc(p,q,blade==='second'?'U':'gold',delay+80,166,bank || .28);
  }
  function begin(battle,deliberate=false) {
    cancel();
    if (!enabled(battle)) return null;
    const quick = speed==='quick', rate = quick ? .56 : deliberate ? 1.26 : 1;
    const animations = [], paints = [], elements = [];
    let canvas, ctx, frame, start, end=0;
    function stop() {
      cancelAnimationFrame(frame);
      for (const a of animations) a.cancel();
      for (const el of elements) el.remove();
      if (current === scene) current = null;
      const callback=scene.onStop;
      scene.onStop=null;
      callback?.();
    }
    function animate(el, frames, delay, duration, easing='linear', fill='none') {
      if (!el) return;
      animations.push(el.animate(frames,{ delay:delay*rate, duration:duration*rate, easing, fill }));
      end = Math.max(end,delay+duration);
    }
    function paint(delay,duration,fn,layer=0) {
      if (paints.length >= 320) return;
      paints.push({delay,duration,fn,layer});
      end = Math.max(end,delay+duration);
    }
    function mount(el) {
      el.inert=true;
      el.setAttribute('aria-hidden','true');
      el.style.pointerEvents='none';
      elements.push(el);
      (battle?.closest('.w-backdrop') || document.body).append(el);
      return el;
    }
    function tick(now) {
      if (!enabled(battle)) return stop();
      const elapsed = (now-start)/rate;
      if (elapsed>=end) return stop();
      if (ctx) {
        ctx.clearRect(0,0,innerWidth,innerHeight);
        for (const p of paints) {
          const t = (elapsed-p.delay)/p.duration;
          if (t<0 || t>1) continue;
          ctx.save();
          p.fn(ctx,t);
          ctx.restore();
        }
      }
      frame=requestAnimationFrame(tick);
    }
    function play() {
      if (!end) return stop();
      if (paints.length) {
        paints.sort((a,b)=>a.layer-b.layer);
        canvas=document.createElement('canvas');
        canvas.className='js-fx-surface';
        const dpi=Math.min(devicePixelRatio || 1,1.5,2000/innerWidth);
        canvas.width=Math.ceil(innerWidth*dpi); canvas.height=Math.ceil(innerHeight*dpi);
        ctx=canvas.getContext('2d');
        if (ctx) { ctx.scale(dpi,dpi); mount(canvas); }
      }
      start=performance.now();
      frame=requestAnimationFrame(tick);
    }
    // A quadratic arc with a tapered two-tone ribbon and drifting embers.
    function arc(a,b,key,delay=0,ms=320,bend=1) {
      if (!a || !b) return;
      const dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy);
      if (length<12) return;
      const curve=Math.min(108,length*.25)*bend;
      const midX=(a.x+b.x)/2+dy/length*curve, midY=(a.y+b.y)/2-Math.abs(dx/length)*curve;
      const at=u=>[mix(mix(a.x,midX,u),mix(midX,b.x,u),u),mix(mix(a.y,midY,u),mix(midY,b.y,u),u)];
      const hue=tint(key);
      paint(delay,ms,(c,t)=>{
        const head = Math.pow(t,.85), tail = Math.pow(t,3.1);
        c.globalCompositeOperation='lighter';
        c.lineCap='round';
        for (let i=0;i<3;i++) {
          c.beginPath();
          for (let j=0;j<=16;j++) {
            const u=j/16, [x,y]=at(mix(tail,head,u));
            const off=i===1 ? 6*sin(u*tau+8*t)*sin(u*Math.PI) : 0;
            c.lineTo(x+off*dy/length,y-off*dx/length);
          }
          c.globalAlpha=i===0?.24:.90;
          c.strokeStyle=i===2?'#fffbed':hue;
          c.lineWidth=[9,1.4,2.1][i]; c.stroke();
        }
        const [x,y]=at(head);
        glow(c,x,y,23,hue);
        c.fillStyle=hue;
        for (let i=1;i<=12;i++) {
          const [px,py]=at(mix(head,tail,i/12));
          gem(c,px+7*sin(i*15+t*4),py+8*cos(i*21+t*4),1.4,2.3);
        }
      });
    }
    function bloom(p,key,delay=0,size=68,style='cast') {
      if (!p) return;
      const hue=tint(key), impact=style==='strike', dust=style==='dust';
      paint(delay,dust?670:impact?435:580,(c,t)=>{
        const k=ease(t), fade=1-t*t;
        c.translate(p.x,p.y);
        c.globalCompositeOperation='lighter';
        glow(c,0,0,size*(.5+k),hue,.66*(1-t)**3);
        c.strokeStyle=hue; c.fillStyle=hue;
        c.shadowColor=hue; c.shadowBlur=9;
        c.lineWidth=1.6;
        c.globalAlpha=fade;
        if (!dust) {
          c.save(); c.scale(1,impact?1:.68);
          const r=size*(.44+.62*k);
          c.lineWidth=1+3*(1-t)**4;
          c.beginPath(); c.arc(0,0,r,0,tau); c.stroke();
          c.lineWidth=1.3;
          if (style==='cast' && !quick) seal(c,key,r,t);
          c.rotate(-t); c.strokeStyle='#fff3bf'; c.lineWidth=1;
          for (let i=0;i<4;i++) {
            c.rotate(tau/4); c.beginPath(); c.arc(0,0,r*.87,0,1.23); c.stroke();
          }
          c.restore();
        }
        if (impact) {
          c.save(); c.rotate(-.69);
          c.fillStyle='#fff8d1';
          gem(c,0,0,size*1.51,5*(1-t)); gem(c,0,0,3*(1-t),size*.77); c.restore();
        }
        c.shadowBlur=0;
        const count=quick?9:dust?32:25;
        for (let i=0;i<count;i++) {
          const angle=i*2.39996+sin(i*11)*.2;
          const f=(i*37%101)/100;
          const d=size*(.24+(.54+f)*k);
          const x=cos(angle)*d, y=sin(angle)*d*.73+size*(dust?-1.05:.64)*t*t;
          c.save(); c.translate(x,y);
          c.globalAlpha=clamp((1-t)*(1.2+f));
          c.rotate(angle+Math.PI/2+t*(dust?5:.3));
          c.fillStyle=i%3?hue:'#fffada';
          if (dust) {
            glow(c,0,0,7+f*6,hue,.6);
            gem(c,0,0,1+f,2+f*3);
          }
          else if (i%6) gem(c,0,0,1+f,2+(1-k)*(impact?25:12));
          else { glow(c,0,0,8,hue,.72); gem(c,0,0,1.6,6); gem(c,0,0,5,1); }
          c.restore();
        }
      });
    }
    function number(p,amount,delay=0,life=false,duration=820) {
      if (!p || !amount) return;
      const gain=amount>0;
      const hue=gain?tint('heal'):tint('R');
      const text=(gain?'+':'−')+Math.abs(amount);
      const radius=life?25:20;
      paint(delay,duration,(c,t)=>{
        const pop=1 - Math.exp(-16*t)*cos(t*23);
        c.translate(Math.min(innerWidth-36,Math.max(36,p.x)),Math.max(36,p.y-12-50*ease(t)));
        c.scale(pop,pop); c.globalAlpha=clamp((1-t)*4);
        c.fillStyle=gain?'#083b30':'#531b18'; c.strokeStyle=hue; c.lineWidth=2;
        c.shadowColor='#000'; c.shadowBlur=7;
        c.beginPath();
        for(let i=0;i<8;i++) {
          const a=i*tau/8,r=radius*(i%2?1:1.14);
          c.lineTo(cos(a)*r*1.24,sin(a)*r);
        }
        c.closePath(); c.fill(); c.stroke(); c.shadowBlur=0;
        c.save(); c.scale(.88,.84); c.strokeStyle='#ffefb887'; c.lineWidth=1; c.stroke(); c.restore();
        c.fillStyle='#fff8df'; c.textAlign='center'; c.textBaseline='middle';
        c.font='bold '+Math.round(radius*1.08)+'px Georgia,serif';
        c.fillText(text,0,1,radius*1.85);
      },1);
    }
    function pulse(p,key,delay=0) {
      if (!p) return;
      const glow='drop-shadow(0 0 9px '+tint(key)+') brightness(1.35)';
      animate(p.el,[{filter:'none'},{filter:glow,offset:.32},{filter:'none'}],delay,350);
    }
    const scene = { play,stop,animate,mount,paint,arc,bloom,number,pulse,quick,rate };
    current=scene;
    return scene;
  }
  // One cue per event. Release the badge so a later hover can replay it.
  function signal(badge,delay=0) {
    if (delay) badge.style.animationDelay=delay+'ms';
    badge.classList.add('awaken');
    const done=e=>{
      if (e.target!==badge) return;
      badge.classList.remove('awaken');
      badge.style.removeProperty('animation-delay');
      badge.removeEventListener('animationend',done);
      badge.removeEventListener('animationcancel',done);
    };
    badge.addEventListener('animationend',done);
    badge.addEventListener('animationcancel',done);
  }
  // Each player can apply the shared preview separately. Consume the
  // matching board transitions once, so a death doesn't shatter twice.
  let shown;
  function shownCombat(ids,result) {
    const s=window.CT.S;
    shown={turn:s.table.turnSeq,deal:s.table.openingDeal,until:performance.now()+90000,
      dead:new Set(result.dead.map(c=>ids[c.side]+':'+c.id)),
      life:new Map(ids.map((id,i)=>[id,result.delta[i]]))};
  }
  // The full table already animates draws. Add only public battlefield and
  // life cues. Check public graveyard IDs to distinguish deaths from other moves.
  function watchTable(game) {
    let previous, scheduled, watching=false;
    const active=()=>game.matches('.jump-table:not(.hidden)');
    function sample() {
      scheduled=0;
      if (!active()) return;
      const layout=$('#table',game)?.className;
      const life=new Map(), cards=new Map();
      for (const el of game.querySelectorAll('.lifebox .lifeN[data-pid]')) {
        if (el.offsetWidth) life.set(el.dataset.pid, {value:Number(el.textContent),el});
      }
      for (const el of game.querySelectorAll('.board .card[data-zone="battlefield"][data-iid]')) {
        const id=el.dataset.pid+':'+el.dataset.iid;
        const pos=point(el);
        if (pos && (!cards.has(id) || pos.w*pos.h > cards.get(id).pos.w*cards.get(id).pos.h)) {
          cards.set(id,{el,pos,iid:el.dataset.iid,pid:el.dataset.pid,tapped:el.classList.contains('tapped')});
        }
      }
      const old=previous;
      previous={layout,life,cards};
      if (!old || old.layout!==layout || !enabled() || current?.sharedCombat) return;
      const t=window.CT?.S?.table;
      if (shown && (shown.turn!==t?.turnSeq || shown.deal!==t?.openingDeal || performance.now()>shown.until)) shown=null;
      let scene;
      const get=()=>scene || (scene=begin());
      for (const [pid,{value,el}] of life) {
        const diff=value-old.life.get(pid)?.value;
        if (diff && shown?.life.has(pid)) {
          const expected=shown.life.get(pid);
          shown.life.delete(pid);
          if (expected===diff) continue;
        }
        const p=diff && point(el);
        if (!p) continue;
        get().number(p,diff,0,true);
        get().bloom(p,diff>0?'heal':'R',0,34,diff>0?'ready':'strike');
      }
      // No new cue on simple disappearance (layout change, bounce or exile).
      const table=window.CT?.S;
      let broken=0;
      for (const [id,{pos,el,pid,iid,tapped}] of old.cards) {
        if (cards.has(id) || !pos || !table || $('.w-cardback',el) || !life.has(pid)) continue;
        const player=pid===table.pid ? table.me : table.players[pid];
        if (!player?.zones.graveyard?.some(c=>String(c.iid)===iid)) continue;
        if (shown?.dead.delete(id)) continue;
        const art=$('.js-table-face',el) || $('img,.ph',el);
        if (!art) continue;
        if (broken++<4) shatter(get(),pos,art,0,tapped);
        else get().bloom(pos,'gold',0,41,'dust');
      }
      const arrivals=[...cards].filter(([id])=>!old.cards.has(id));
      // A newly visible board, restored session or layout change is not a cast.
      if (arrivals.length<=3 || (table?.jumpstart && table.table?.started && table.role!=='solo' && arrivals.length<=8)) {
        for (const [, {el,pid,iid}] of arrivals) {
          if (!old.life.has(el.dataset.pid) || $('.w-cardback',el)) continue;
          const p=point(el);
          if (p) {
            const player=pid===table?.pid ? table.me : table?.players[pid];
            const c=player?.zones.battlefield.find(c=>c.iid===iid), d=player?.defs?.[c?.id];
            const haste=!!$('.jtf-key[data-term="haste"],.ability[aria-label^="Haste"]',el);
            const flash=d?.jumpFlash || /(?:^|[,\n])\s*flash\b(?=\s*(?:[,(.\n]|$))/i.test(d?.oracle||'');
            if (haste) fire(get(),{x:p.x-65,y:Math.min(innerHeight-20,p.y+115)},p,0,440);
            if (flash) guard(get(),'flash',p,90);
            get().bloom(p,el.classList.contains('land')?'G':'W',haste?420:0,Math.min(82,p.w*.8));
          }
          for (const icon of el.querySelectorAll('.cstat .ability:not(.word),.jtf-key')) signal(icon,150);
        }
      }
      for (const [id,{el,tapped}] of cards) {
        const was=old.cards.get(id);
        if (tapped && was && !was.tapped && !$('.w-cardback',el)) {
          const p=point(el);
          if (p) get().pulse(p,el.classList.contains('land')?'G':'gold');
        }
      }
      scene?.play();
    }
    function queue() { if (!scheduled) scheduled=requestAnimationFrame(sample); }
    const board=new MutationObserver(queue);
    function sync() {
      if (watching===active()) return;
      watching=active();
      if (watching) {
        board.observe(game,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
        queue();
      } else {
        board.disconnect(); cancelAnimationFrame(scheduled); scheduled=0;
        previous=null; shown=null; cancel();
      }
    }
    new MutationObserver(sync).observe(game,{attributes:true,attributeFilter:['class']});
    window.CTPrefs?.onChange(()=>{ if (!enabled()) cancel(); });
    sync();
  }
  if (!duel && $('#game')) watchTable($('#game'));
  media.addEventListener?.('change',cancel);
  window.addEventListener('resize',cancel);
  document.addEventListener('visibilitychange',cancel);
  document.addEventListener('keydown',e=>{ if (e.key==='Escape') cancel(); });
  window.CTJumpFX = { shownCombat, order, lunge, begin, cancel, enabled, point, setSpeed, tint, shatter, signal, practice, soar, venom, trample, flightTime, returnTime, spillTime, flowTime, lifeFlow, blade, fire, guard };
})();
