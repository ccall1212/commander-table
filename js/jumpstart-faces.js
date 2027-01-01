/* A simplified, visible face only. The table still owns the card, its
 * hit area, counters, editable stats, full-sized preview and hidden zones. */
(function () {
  'use strict';
  const lands = { Plains:'W', Island:'U', Swamp:'B', Mountain:'R', Forest:'G',
    'Thriving Heath':'W', 'Thriving Isle':'U', 'Thriving Moor':'B', 'Thriving Bluff':'R', 'Thriving Grove':'G' };

  // Never insert an arbitrary remote card definition into an inline style.
  // Keep the local playmat visible if the cropped illustration is unavailable.
  function crop(url) {
    const found = /^https:\/\/cards\.scryfall\.io\/(?:normal|large|small|art_crop)\/((?:front|back)\/[a-f0-9]\/[a-f0-9]\/[a-f0-9-]{36}\.jpg)(?:\?\d+)?$/i.exec(url);
    return found ? `--illustration:url('https://cards.scryfall.io/art_crop/${found[1]}')` : '';
  }

  function skills(def,back,type,marks) {
    const labels = marks || (window.CTKeywords?.fromOracle(def.oracle,type,back) || []).map(id=>({id}));
    const abilities = labels.map(m=>({key:m.id.replaceAll(' ','-'), gained:m.temp || m.granted}))
      .filter(m=>Object.hasOwn(CTJumpArt.icons,m.key));
    // Flash is a casting permission and isn't one of the battlefield markers.
    const rules = String(def.oracle || '').split('\n—\n')[back ? 1 : 0] || '';
    if (def.jumpFlash || /(?:^|,\s*)flash(?=\s*(?:[,(.]|$))/im.test(rules)) abilities.push({key:'flash'});
    return abilities;
  }
  function badges(abilities) {
    return abilities.map(({key,gained})=>{
      const term = key.replaceAll('-',' '), label = CTGlossary.terms.get(term).name;
      return `<button type="button" class="js-term jtf-key${gained?' gained':''}" data-skill-icon="${key}" data-term="${term}" aria-haspopup="dialog" aria-label="Explain ${UI.esc(label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true">${CTJumpArt.icons[key]}</svg><span>${UI.esc(label)}</span></button>`;
    }).join('');
  }

  function face(c,def,o,marks,expanded=false) {
    if (c.fd || !def?.name || !['hand','battlefield'].includes(o.zone) ||
        !window.CTJumpArt || !window.CTGlossary) return null;
    const back = !!(c.fl && def.backName);
    const name = back ? def.backName : def.face || def.name;
    const type = String((back ? def.backType : def.type) || '');
    const land = /\bLand\b/.test(type), creature = /\bCreature\b/.test(type);
    const [kind,subtype] = type.split(' — ');
    const band = creature ? 'Creature' : land ? (kind.includes('Basic')?'Basic Land':'Land') : /\bAura\b/.test(type) ? 'Aura' : kind;
    const basic = land && Object.hasOwn(lands,name) ? lands[name] : '';
    const symbols = basic ? [basic] : back ? [] :
      [...String(def.mana || '').split(' // ')[0].matchAll(/\{([A-Z0-9½∞/]+)\}/g)].slice(0,10).map(m=>m[1]);
    const colors = back ? def.backColors : def.colors;
    const tones = Array.isArray(colors) && colors.length ? colors : [...new Set(symbols.join('').match(/[WUBRG]/g))];
    const frame = tones.length>1 ? 'gold' : /^[WUBRG]$/.test(tones[0]) ? tones[0] : 'C';
    const pips = symbols.map(s=>`<i data-mana="${s}">${s}</i>`).join('');
    const abilities=skills(def,back,type,marks);
    const traits=badges(abilities);
    const reminders = CTJumpArt.summaries;
    const text = Object.hasOwn(reminders,name) ? reminders[name] :
      land && basic && name.startsWith('Thriving ') ? 'Enters tapped' : '';
    const power = creature && (back ? def.backPt : def.pt);
    const inline=power ? !traits : !!traits;
    const reminder=text ? `<span class="jtf-reminder">${UI.esc(text)}</span>` : '';
    if (expanded) {
      const fact=Object.hasOwn(CTDuelCards,name) && CTDuelCards[name];
      const note=fact ? fact.note.startsWith('No special abilities.')?'':fact.note :
        String(def.oracle || '').split('\n—\n')[back?1:0] || '';
      const img=back?def.imgBack:def.img;
      const style=crop(img);
      const keys=abilities.map(a=>a.key);
      const status=[c.t && 'Tapped',marks?.some(m=>m.id==='sick') && 'Summoning sickness',
        ...abilities.filter(a=>a.gained).map(a=>'Gains '+a.key.replaceAll('-',' '))].filter(Boolean).join(' · ');
      const html=CTJumpArt.reader({name,type,frame,style,cost:pips,power:o.pt||power,keys,note,status});
      const print=style?`<details class="jr-original" ${!fact && !note?'open':''}><summary>Printed card</summary>
        <img src="${UI.esc(img)}" alt="${UI.esc(name)}" loading="lazy"></details>`:'';
      return UI.modal({title:'Card details',className:'jump-window jr-modal',html:html+print});
    }
    return `<div class="js-table-face" data-frame="${frame}">
      <strong class="jtf-name${name.length>=16?' long':''}">${UI.esc(name)}</strong>
      <span class="jtf-art" style="${crop(back ? def.imgBack : def.img)}">${pips ? `<span class="jtf-mana">${pips}</span>` : ''}
        <button type="button" class="jtf-info" aria-label="Read ${UI.esc(name)}" aria-haspopup="dialog">i</button></span>
      ${band ? `<span class="jtf-kind${band.length>12?' long':''}"><span>${UI.esc(band)}</span>${creature && subtype ? `<small>${UI.esc(subtype)}</small>` : ''}</span>` : ''}
      ${inline ? '' : reminder}
      ${power || traits ? `<span class="jtf-stats">${inline ? reminder : ''}${traits ? `<span class="jtf-traits">${traits}</span>` : ''}${power ? `<b>${UI.esc(power)}</b>` : ''}</span>` : ''}
    </div>`;
  }

  // Re-read the live public face when opening. Never look up another hand.
  function install({S,marks,stats}) {
    const game=document.getElementById('game');
    for (const type of ['pointerdown','mousedown','click','dblclick']) game.addEventListener(type,event=>{
      if (!S.jumpstart) return;
      if (type==='dblclick' && event.target.closest('.js-table-face .js-term')) event.stopPropagation();
      const el=event.target.closest('.jtf-info')?.closest('.card');
      if (!el) return;
      event.stopPropagation();
      if (type!=='click') return;
      const {pid,iid,zone}=el.dataset;
      if (zone!=='battlefield' && !(zone==='hand' && pid===S.pid)) return;
      const player=pid===S.pid?S.me:S.players[pid];
      const card=player?.zones[zone]?.find(c=>c.iid===iid);
      const def=card && !card.fd && player.defs[card.id];
      if (!def) return;
      const field=zone==='battlefield';
      const pt=field?stats(pid,card,def).pt:null;
      face(card,def,{zone,pt},field?marks(pid,card):null,true);
    },true);
  }
  window.CTJumpFaces = {face,install};
})();
