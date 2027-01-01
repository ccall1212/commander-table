/* Two-player Jumpstart. Pure combat calculations over public creature data.
 * Both seats preview the same assignments. Playback order is separate from
 * damage assignment: all surviving creatures in one step hit simultaneously. */
(function(root) {
  'use strict';
  const has=(card,key)=>card.keys.includes(key);
  function attackReason(c) {
    if (c.tapped) return 'Tapped';
    if (has(c,'defender')) return 'Defender';
    if (has(c,'sick') && !has(c,'haste')) return 'Summoning sickness';
    if (c.stopped) return 'Cannot attack or block';
    return '';
  }
  function blockReason(c,a) {
    if (c.tapped) return 'Tapped';
    if (c.stopped) return 'Cannot attack or block';
    if (a.name==='Triton Shorestalker') return 'Cannot be blocked';
    if (has(a,'flying') && !has(c,'flying') && !has(c,'reach')) return 'Needs flying or reach';
    if (c.name==='Welkin Tern' && !has(a,'flying')) return 'Can only block flyers';
    return '';
  }
  // Ignore anything outside the public roster. Preserve the order selected
  // by each player, including the damage order of multiple blockers.
  function select(teams,ids,pairs) {
    if (!Array.isArray(ids) || !ids.length || ids.length>24 || new Set(ids).size!==ids.length ||
        !Array.isArray(pairs) || pairs.length>48) return null;
    const attackers=ids.map(id=>teams[0].find(c=>c.id===id));
    if (attackers.some(c=>!c || attackReason(c))) return null;
    const links=attackers.map(a=>({a,guards:[]}));
    const seen=new Set();
    for (const pair of pairs) {
      if (!Array.isArray(pair) || pair.length!==2 || seen.has(pair[0])) return null;
      const lane=links.find(l=>l.a.id===pair[1]), b=teams[1].find(c=>c.id===pair[0]);
      if (!lane || !b || blockReason(b,lane.a)) return null;
      seen.add(b.id);
      lane.guards.push(b);
    }
    return links;
  }
  const illegal=links=>links.some(l=>has(l.a,'menace') && l.guards.length===1);
  function resolve(links,life) {
    const damage=new Map(), lethal=new Set(), dead=new Set(), beats=[];
    const gain=[0,0], loss=[0,0], taps=[];
    for (const {a} of links) if (!has(a,'vigilance')) taps.push(a.id);
    for (const early of [true,false]) {
      const strikes=c=>has(c,'double-strike') || has(c,'first-strike')===early;
      for (const {a,guards} of links) {
        if (dead.has(a)) continue;
        const blocks=guards.filter(b=>!dead.has(b));
        const trample=has(a,'trample'), hits=[];
        function deal(from,to,n,side) {
          if (n<=0) return;
          if (has(from,'lifelink')) gain[side]+=n;
          if (to) {
            damage.set(to,(damage.get(to)||0)+n);
            if (has(from,'deathtouch') || damage.get(to)>=to.t) lethal.add(to);
          } else loss[1]+=n;
          hits.push({from,to,n,side,spill:!to && guards.length>0,
            blade:has(from,'double-strike')?(early?'first':'second'):early?'single':null});
        }
        let left=strikes(a) ? Math.max(0,a.p) : 0;
        blocks.forEach((b,i)=>{
          const minimum=has(a,'deathtouch')?1:Math.max(0,b.t-(damage.get(b)||0));
          const n=!trample && i===blocks.length-1 ? left : Math.min(left,minimum);
          deal(a,b,n,0);
          left-=n;
          if (strikes(b)) deal(b,a,b.p,1);
        });
        if (!guards.length || trample) deal(a,null,left,0);
        const fallen=[a,...blocks].filter(c=>lethal.has(c) && !has(c,'indestructible'));
        if (hits.length) beats.push({a,blocks,hits,early,fallen});
        // Each combatant belongs to just one group. Nobody is removed until
        // both sides of that exchange have assigned damage.
        for (const c of fallen) dead.add(c);
      }
      if (life.some((v,i)=>v+gain[i]-loss[i]<=0)) break;
    }
    return {beats,taps,gain,loss,delta:gain.map((n,i)=>n-loss[i]),dead:[...dead]};
  }
  root.CTJumpBattle={attackReason,blockReason,select,illegal,resolve,has};
})(typeof window==='undefined'?globalThis:window);
