/* Assisted combat for two Jumpstart seats. Only the host accepts declarations.
 * Messages carry public creature choices, never commands to modify another
 * player’s life or cards. Each seat chooses whether to apply its own result. */
(function() {
  'use strict';
  function create({S,esc,toHost,broadcast,uid,act,moveCard,orphanToast,stats}) {
    const game=document.getElementById('game'), bar=document.createElement('section');
    bar.id='jsCombatBar';
    bar.setAttribute('aria-label','Jumpstart combat');
    bar.hidden=true;
    game.querySelector('#topbar').after(bar);
    const rules=CTJumpBattle;
    const fx=()=>window.CTJumpFX;
    const seat=pid=>pid===S.pid ? S.me : S.players[pid];
    const seats=()=>[S.table.active,S.table.seats.find(p=>p!==S.table.active)];
    const scope=()=>JSON.stringify([S.room,S.table.openingDeal,S.table.turnSeq,...seats()]);
    const live=()=>S.jumpstart && ['host','client'].includes(S.role) && S.table?.started &&
      S.table.seats.length===2 && S.table.seats.includes(S.pid) && S.table.seats.includes(S.table.active) &&
      S.table.seats.every(p=>!S.table.out[p] && (p===S.pid || S.players[p]?.jumpstart===1));
    const idle=()=>({phase:'idle',key:'',ids:[],pairs:[]});
    let state=idle(), session='', choosing=false, closed=false, selected=[], pairs=[], focus, result, scene, notice='';
    let latest=0, serial=0;
    function reset() {
      scene?.stop();
      state=idle(); session=''; latest=serial=0;
      choosing=closed=false; selected=[]; pairs=[]; result=null; notice='';
    }
    function teams() {
      return seats().map((pid,side)=>{
        const player=seat(pid), field=player.zones.battlefield;
        const locks=new Set(field.filter(c=>!c.fd && ['Pacifism','Arrest'].includes(player.defs[c.id]?.name)).map(c=>c.att?.i));
        const other=seat(seats()[1-side]);
        for(const c of other.zones.battlefield) if (!c.fd && ['Pacifism','Arrest'].includes(other.defs[c.id]?.name) && c.att?.p===pid) locks.add(c.att.i);
        return field.flatMap(c=>{
          const d=!c.fd && player.defs[c.id];
          if (!d) return [];
          const info=stats(pid,c,d);
          if (!/\bCreature\b/.test(info.type) || !/^-?\d+\/\d+$/.test(info.pt)) return [];
          const [p,t]=info.pt.split('/').map(Number);
          if (t<=0) return [];
          const keys=info.keys.filter(k=>/^[a-z-]+$/.test(k)).sort();
          return [{side,id:c.iid,name:String((c.fl && d.backName)||d.name).slice(0,96),p,t,keys,tapped:!!c.t,stopped:locks.has(c.iid)}];
        });
      });
    }
    function board(groups) {
      return seats().map((pid,i)=>({life:seat(pid).life,
        cards:groups.flatMap(l=>i===0?[l.a]:l.guards)}));
    }
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    function send(cmd,extra={}) {
      if (!live()) return;
      toHost({t:'jumpCombat',cmd,scope:scope(),key:state.key,...extra});
    }
    function host(msg,from) {
      if (!live() || S.role!=='host' || !S.table.seats.includes(from) || msg.scope!==scope()) return;
      if (msg.cmd==='sync') {
        // A reconnect may recover a pending decision, never a past animation.
        if (session===scope() && state.serial) {
          if (['block','review'].includes(state.phase)) broadcast(state);
          else if (from!==S.pid) broadcast({t:'jumpCombat',...idle(),key:state.key,serial:latest,scope:session});
        }
        return;
      }
      const mine=from===S.table.active;
      if (session!==scope()) { reset(); session=scope(); }
      if (msg.key!==state.key) return;
      const publish=(phase,ids=[],pairs=[],snapshot=null)=>broadcast({
        t:'jumpCombat',scope:session,key:uid(),serial:++serial,phase,ids,pairs,snapshot
      });
      if (msg.cmd==='cancel') return publish('idle');
      const roster=teams();
      if (msg.cmd==='attack' && mine && ['idle','play'].includes(state.phase)) {
        if (rules.select(roster,msg.ids,[])) publish('block',msg.ids);
        else publish('idle');
      } else if (msg.cmd==='blocks' && !mine && state.phase==='block') {
        const groups=rules.select(roster,state.ids,msg.pairs);
        if (!groups) return publish('idle');
        if (!rules.illegal(groups)) publish('review',state.ids,msg.pairs,board(groups));
      } else if (msg.cmd==='edit' && state.phase==='review') {
        publish('block',state.ids,state.pairs);
      } else if (msg.cmd==='play' && mine && state.phase==='review') {
        const groups=rules.select(roster,state.ids,state.pairs);
        if (!groups || rules.illegal(groups)) return publish('idle');
        const now=board(groups);
        // A trick or edit during review must be visible before resolving.
        publish(same(now,state.snapshot)?'play':'review',state.ids,state.pairs,now);
      }
    }
    function receive(msg) {
      if (!live() || msg.scope!==scope() || !Number.isSafeInteger(msg.serial) ||
          !['block','review','play','idle'].includes(msg.phase)) return;
      if (session!==scope()) { reset(); session=scope(); }
      if (msg.serial<=latest || !Array.isArray(msg.ids) || !Array.isArray(msg.pairs)) return;
      const groups=msg.phase==='idle'?[]:rules.select(teams(),msg.ids,msg.pairs);
      if (!groups || (['review','play'].includes(msg.phase) &&
          (rules.illegal(groups) || !same(board(groups),msg.snapshot)))) {
        // A public change raced the declaration. Show neither an outdated
        // result nor an apply button. The other seat can cancel and retry.
        notice='The board changed. Choose the attack again.';
        latest=msg.serial;
        state={...idle(),key:msg.key}; choosing=false; closed=false; render();
        if (S.role==='client') send('cancel');
        return;
      }
      scene?.stop();
      latest=msg.serial;
      state=msg; result=null; choosing=closed=false; notice='';
      selected=msg.ids.slice(); pairs=msg.pairs.slice(); focus=selected[0];
      if (msg.phase==='review' || msg.phase==='play') result=rules.resolve(groups,msg.snapshot.map(p=>p.life));
      if (msg.phase==='play') play();
      render();
    }
    function apply() {
      if (!live() || state.phase!=='play' || scene || closed || !result) return;
      const i=Number(S.table.active!==S.pid), mine=state.snapshot[i], roster=teams()[i];
      if (mine.life!==S.me.life || !mine.cards.every(c=>same(c,roster.find(x=>x.id===c.id)))) {
        notice='Your board changed. Adjust this combat by hand.';
        render(); return;
      }
      const fallen=result.dead.filter(c=>c.side===i);
      let orphans=[];
      act(()=>{
        closed=true;
        const amount=result.delta[i];
        S.me.life+=amount;
        if (!i) for (const c of S.me.zones.battlefield) if (result.taps.includes(c.iid)) c.t=true;
        for (const c of fallen) {
          const moved=moveCard(c.id,'graveyard');
          if (moved?.orphans) orphans.push(...moved.orphans);
        }
        return ['applied combat · '+mine.life+' → '+S.me.life+' life'+
          (fallen.length?' · lost '+fallen.map(c=>c.name).join(', '):'')];
      },{label:'Apply Jumpstart combat'});
      if (orphans.length) orphanToast(orphans);
      render();
    }
    const name=c=>c.name+' '+c.p+'/'+c.t;
    const button=(cmd,label,extra='',primary=false)=>`<button type="button" data-jc="${cmd}" ${primary?'class="jc-gold"':''} ${extra}>${esc(label)}</button>`;
    function summary(i) {
      const snap=state.snapshot[i], lost=result.dead.filter(c=>c.side===i).map(c=>c.name);
      return (seats()[i]===S.pid?'You':seat(seats()[i]).name)+' '+snap.life+' → '+(snap.life+result.delta[i])+
        (lost.length?' · Lose '+lost.join(', '):'');
    }
    const active=()=>S.pid===S.table.active;
    const blocking=()=>state.phase==='block' && !active();
    function render() {
      const ready=live();
      if (!ready && !session && bar.hidden) return;
      if (!ready || session!==scope()) {
        reset();
        if (!ready) {
          bar.hidden=true; bar.replaceChildren();
          for (const el of game.querySelectorAll('.jc-pick,.jc-attack,.jc-block')) el.classList.remove('jc-pick','jc-attack','jc-block');
          return;
        }
        session=scope();
        if (S.role==='client') send('sync');
      }
      bar.hidden=false;
      const mine=active(), side=mine?0:1, roster=teams();
      const waiting=state.phase==='block' && mine;
      const pick=choosing || blocking();
      const preview=state.phase==='review' || (state.phase==='play' && !closed);
      let title='Combat', message='', controls='', choices='';
      const cancel=button('cancel','Cancel');
      if (choosing) {
        selected=selected.filter(id=>roster[0].some(c=>c.id===id && !rules.attackReason(c)));
        title='1 · Attack';
        message='Choose ready creatures on the table or below.';
        controls=button('attack','Attack with '+selected.length,selected.length?'':'disabled',true)+cancel;
      } else if (blocking()) {
        const attackers=selected.map(id=>roster[0].find(c=>c.id===id)).filter(Boolean);
        const groups=rules.select(roster,selected,pairs);
        title='2 · Block';
        message=!groups?'The board changed. Cancel and choose attackers again.':rules.illegal(groups)?
          'Menace needs two or more blockers. Add one or take the hit.':'Choose an attacker, then your blockers. Choose again to remove one.';
        choices=attackers.map(c=>button('target',name(c)+' · '+pairs.filter(p=>p[1]===c.id).length+' blocking',
          `data-id="${esc(c.id)}" aria-pressed="${focus===c.id}"`)).join('');
        controls=button('blocks',pairs.length?'Confirm blocks':'No blocks',groups && !rules.illegal(groups)?'':'disabled',true)+cancel;
      } else if (waiting) {
        title='2 · Blocks';
        message='Waiting for '+seat(seats()[1]).name+' to block.';
        controls=cancel;
      } else if (preview) {
        const check=state.phase==='review';
        title=check?'3 · Review':scene?'Combat':'Result';
        message=summary(0)+'   /   '+summary(1);
        if (check) {
          controls=(mine?button('play','Show combat','',true):'<small>Waiting for attacker</small>')+button('edit','Change blocks')+cancel;
          choices=state.snapshot[0].cards.map(a=>{
            const names=pairs.filter(p=>p[1]===a.id).map(([id])=>name(state.snapshot[1].cards.find(c=>c.id===id)));
            return '<span>'+esc(name(a)+'  →  '+(names.join(' + ')||'Unblocked'))+'</span>';
          }).join('');
        } else if (scene) {
          message='Watch each attack';
          choices='<small>Projected damage · Your board stays unchanged until you apply the result.</small>';
          controls=button('skip','Skip animation');
        } else {
          const changes=result.delta[side] || result.dead.some(c=>c.side===side) || (!side && result.taps.length);
          controls=(changes && !notice ? button('apply','Apply mine','title="Update your life, tap your attackers and move your defeated creatures to the graveyard. You can Undo this." ',true):'')+
            button('done',changes?'Handle manually':'Done');
          choices='<small>Only your side changes. '+(!side && result.taps.length?'Tap '+result.taps.length+' attacker'+(result.taps.length===1?'':'s')+'. ':'')+
            'Handle other card effects by hand.</small>';
        }
      } else {
        title='Shared combat';
        message=mine?'Choose attackers and watch damage together.':'Your opponent can start an attack.';
        controls=mine?button('choose','Choose attackers','',true):'';
      }
      const units=roster[side];
      if (pick) {
        const a=roster[0].find(c=>c.id===focus);
        if (!units.length) choices+='<small>You have no creatures on the battlefield.</small>';
        choices+=units.map(c=>{
          const reason=choosing?rules.attackReason(c):a?rules.blockReason(c,a):'Choose an attacker';
          const pair=pairs.find(p=>p[0]===c.id);
          const on=choosing?selected.includes(c.id):!!pair;
          const assigned=pair && roster[0].find(x=>x.id===pair[1]);
          return button('pick',name(c)+(assigned?' → '+assigned.name:reason?' · '+reason:''),
            `data-id="${esc(c.id)}" aria-pressed="${on}" ${reason && !on?'disabled':''}`);
        }).join('');
      }
      const mode=pick || waiting || preview;
      bar.classList.toggle('jc-open',mode);
      bar.classList.toggle('jc-playing',!!scene);
      const html=`<div class="jc-top"><b>${title}</b><span role="status">${esc(notice||message)}</span>${controls}</div>${choices?'<div class="jc-list">'+choices+'</div>':''}`;
      if (bar._last!==html || !bar.firstChild) {
        const old=bar.contains(document.activeElement)?document.activeElement.dataset:null;
        bar.innerHTML=html; bar._last=html;
        if (old) [...bar.querySelectorAll('button')].find(b=>b.dataset.jc===old.jc && b.dataset.id===old.id)?.focus({preventScroll:true});
      }
      for (const el of game.querySelectorAll('.board .card[data-zone="battlefield"]')) {
        const id=el.dataset.iid, local=el.dataset.pid===S.pid;
        el.classList.toggle('jc-pick',pick && local && units.some(c=>c.id===id));
        el.classList.toggle('jc-attack',mode && el.dataset.pid===seats()[0] && selected.includes(id));
        el.classList.toggle('jc-block',mode && el.dataset.pid===seats()[1] && pairs.some(p=>p[0]===id));
      }
    }
    function choose(id) {
      const roster=teams(), c=roster[choosing?0:1].find(x=>x.id===id);
      if (!c) return;
      notice='';
      if (choosing) {
        if (rules.attackReason(c)) notice=rules.attackReason(c);
        else if (selected.includes(id)) selected=selected.filter(x=>x!==id);
        else if (selected.length<24) selected.push(id);
      } else if (blocking()) {
        const a=roster[0].find(x=>x.id===focus);
        if (pairs.some(p=>p[0]===id)) pairs=pairs.filter(p=>p[0]!==id);
        else if (a && !rules.blockReason(c,a) && pairs.length<48) pairs.push([id,focus]);
        else notice=a?rules.blockReason(c,a):'Choose an attacker';
      }
      render();
    }
    bar.addEventListener('click',e=>{
      const b=e.target.closest('[data-jc]');
      if (!b || !live()) return;
      const {jc,id}=b.dataset;
      notice='';
      if (jc==='choose') {
        choosing=true; closed=true; selected=[]; pairs=[];
        // A normal targeting arrow can preselect an attack, never commit it.
        for (const a of S.targetArrows||[]) if (a.by===S.pid && a.from.pid===S.pid && a.to.kind==='player' &&
            a.to.pid===seats()[1] && !selected.includes(a.from.iid) && selected.length<24) selected.push(a.from.iid);
      } else if (jc==='cancel' && choosing) { choosing=false; selected=[]; }
      else if (jc==='pick') return choose(id);
      else if (jc==='target') focus=id;
      else if (jc==='attack') send(jc,{ids:selected});
      else if (jc==='blocks') send(jc,{pairs});
      else if (jc==='done') closed=true;
      else if (jc==='apply') return apply();
      else if (jc==='skip') scene?.stop();
      else send(jc);
      render();
    });
    function pickCard(e) {
      if (!live() || !(choosing || blocking()) || e.button!==0 || e.target.closest('button,.ctr,.js-term,.cmark')) return;
      const card=e.target.closest('.board .card.jc-pick,.board .card.jc-attack');
      if (!card) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.type==='click') {
        if (card.dataset.pid===S.pid) choose(card.dataset.iid);
        else if (blocking()) { focus=card.dataset.iid; render(); }
      }
    }
    for (const type of ['pointerdown','mousedown','click','dblclick']) window.addEventListener(type,pickCard,true);
    function play() {
      const f=fx();
      if (!f || !(scene=f.begin(null,true))) return;
      const running=scene;
      running.sharedCombat=true;
      running.onStop=()=>{
        scene=null;
        queueMicrotask(render);
      };
      render();
      const ids=seats();
      f.shownCombat(ids,result);
      animate(running,f,result,ids,game,state.snapshot.map(p=>p.life));
      running.play();
    }
    return {host,receive,render};
  }
  window.CTJumpCombat={create};


  // A turn is the same on both screens. Positions and reduced motion are local.
  function animate(scene,fx,result,seats,game,projected) {
    const all=selector=>[...game.querySelectorAll(selector)];
    const life=seats.map(pid=>all('.lifeN[data-pid]').filter(el=>el.dataset.pid===pid).map(fx.point).find(Boolean));
    const cards=all('.board .card[data-zone="battlefield"]');
    const spot=c=>{
      if (!c) return life[1];
      const p=cards.filter(el=>el.dataset.pid===seats[c.side] && el.dataset.iid===c.id && !el.querySelector('.w-cardback'))
        .map(fx.point).filter(Boolean).sort((a,b)=>b.w-a.w)[0];
      if (p) p.width=p.w;
      return p;
    };
    const clone=(p,c)=>{
      const face=p.el.querySelector('.js-table-face,img,.ph')?.cloneNode(true);
      const text=face?.querySelector('.jtf-stats b');
      if (text) text.textContent=c.p+'/'+c.t;
      return face;
    };
    const ghost=(p,c)=>{
      const el=scene.mount(document.createElement('div'));
      el.className='jump-table jc-mover';
      Object.assign(el.style,{width:p.w+'px',height:p.h+'px',left:p.x-p.w/2+'px',top:p.y-p.h/2+'px'});
      const face=clone(p,c);
      if (face) el.append(face);
      return el;
    };
    const has=CTJumpBattle.has;
    const groups=result.beats.map(b=>({
      ...b, flying:has(b.a,'flying') && b.hits.some(h=>!h.side),
      trample:b.hits.some(h=>h.spill),lifelink:b.hits.some(h=>has(h.from,'lifelink'))
    }));
    const timeline=fx.order(groups,b=>b);
    const finish=timeline.get(groups.at(-1))?.end||0;
    const line=game.querySelector('#jsCombatBar [role=status]').getBoundingClientRect();
    let broken=0;
    for (const [i,b] of groups.entries()) {
      const {start,hit,end}=timeline.get(b), source=spot(b.a);
      const first=b.hits.find(h=>!h.side);
      const target=first && spot(first.to);
      const label=scene.mount(document.createElement('div'));
      label.className='jc-beat';
      label.dataset.step=b.early?'first':'normal';
      label.dataset.order=i;
      const damage=b.hits.filter(h=>!h.to).reduce((v,h)=>v+h.n,0);
      const phase=has(b.a,'double-strike') && first ? (b.early?'Double strike I':'Double strike II') :
        b.early?'First strike':b.trample?'Trample':b.flying?'Flying':'Damage';
      const deltas=[0,-damage];
      for (const h of b.hits) if (has(h.from,'lifelink')) deltas[h.side]+=h.n;
      const changes=deltas.map((d,j)=>{
        const old=projected[j];
        projected[j]+=d;
        return d ? (d>0?'Lifelink ':'')+old+' → '+projected[j]+' life':'';
      }).filter(Boolean);
      const exchange=first ? b.a.name+' → '+(b.blocks.map(c=>c.name).join(' + ')||'Player') :
        b.hits.map(h=>h.from.name).join(' + ')+' → '+b.a.name;
      label.textContent=[(i+1)+' / '+groups.length,phase,exchange,...changes].join('   ·   ');
      Object.assign(label.style,{top:line.top+line.height/2+'px',left:line.left+'px',width:line.width+'px'});
      scene.animate(label,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.87},{opacity:0}],start-165,end-start+140,'linear','both');
      if (source && target) {
        scene.pulse(source,'gold',start-160);
        if (has(b.a,'menace')) fx.guard(scene,'menace',source,start-100);
        if (has(b.a,'haste')) fx.fire(scene,source,target,start,hit-start);
        if (b.flying) {
          fx.soar(scene,ghost(source,b.a),source,target,start);
          scene.animate(source.el,[{opacity:0},{opacity:0}],start,fx.flightTime+fx.returnTime);
          for (const guard of b.blocks) if (has(guard,'reach')) fx.guard(scene,'reach',spot(guard),start);
        } else if (!first.spill) {
          fx.lunge(scene,ghost(source,b.a),source,target,hit-244,first.blade);
        }
        if (has(b.a,'vigilance')) fx.guard(scene,'vigilance',source,hit+195);
      }
      const returns=new Map(), impacts=new Map();
      let previous=source;
      for (const {from,to,n,side,blade,spill} of b.hits) {
        const p=spot(from), q=spot(to);
        let at=hit;
        if (spill) {
          if (previous && q) fx.trample(scene,previous,q,n,hit+75);
          at+=fx.spillTime+75;
        } else if (side && b.flying) at+=fx.returnTime;
        if (!side && to && q) previous=q;
        if (has(from,'lifelink')) {
          returns.set(from,{p,side,at,n:(returns.get(from)?.n||0)+n});
        }
        if (!q) continue;
        const impact=impacts.get(to);
        impacts.set(to,{q,at,n:n+(impact?.n||0),blade:blade || impact?.blade,
          venom:to && (has(from,'deathtouch') || impact?.venom)});
      }
      for (const [c,{q,at,n,blade,venom}] of impacts) {
        if (blade) fx.blade(scene,q,at,blade);
        if (venom) fx.venom(scene,q,at);
        else scene.bloom(q,'R',at,Math.min(90,34+7*n),'strike');
        scene.pulse(q,venom?'G':'R',at);
        scene.number(q,-n,at+40,!c,720);
      }
      for (const {p,side,n,at} of returns.values()) {
        const q=life[side], arrival=at+145+fx.flowTime;
        fx.lifeFlow(scene,p||life[side],q,n,at+145);
        scene.number(q,n,arrival,true);
        scene.pulse(q,'heal',arrival);
        if (q) scene.bloom(q,'heal',arrival,45,'ready');
      }
      for (const c of b.fallen) {
        const p=spot(c);
        if (!p) continue;
        const at=(impacts.get(c)?.at||hit)+185, face=clone(p,c);
        if (face && broken++<6) fx.shatter(scene,p,face,at);
        else scene.bloom(p,'gold',at,50,'dust');
        scene.animate(p.el,[{opacity:0},{opacity:.2}],at,Math.max(700,finish-at+400),'linear','forwards');
      }
    }
  }
})();
