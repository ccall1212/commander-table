/* Jumpstart-only view. The shared Commander appearance and widget helpers are
 * read-only here. The practice engine owns every move and mana payment. */
(function () {
  'use strict';
  const { esc, cardBackHTML } = UI;
  const { rich } = CTGlossary;
  const def = c => CTDuelCards[c.name];
  const name = s => s.replaceAll('-', ' ').replace(/^./, c => c.toUpperCase());
  // The icons and text describe the live creature, including granted abilities.
  // Keep each definition separate from the button that plays the card.
  const { icons:art, summaries } = CTJumpArt;
  function badges(ids, printed=ids) {
    return ids.filter(id=>Object.hasOwn(art,id)).map(id=>{
      const key=id.replaceAll('-',' '), label=CTGlossary.terms.get(key).name;
      return `<button type="button" class="js-term duel-skill${printed.includes(id)?'':' gained'}" data-skill-icon="${id}"
        data-term="${key}" aria-haspopup="dialog" aria-label="Explain ${esc(label)}"><svg viewBox="0 0 24 24" aria-hidden="true">${art[id]}</svg><span>${esc(label)}</span></button>`;
    }).join('');
  }

  const seat = i => i ? 'Computer' : 'You';
  const phases = { main1: 'Main 1', attack: 'Attack', block: 'Block', tricks: 'Damage', main2: 'Main 2' };
  const layouts = { side: ['▥','Sidebar'], grid: ['▦','Grid'], stage: ['▤','Stage'] };
  const step = (kind, value, label, attrs = '') =>
    `<button type="button" data-do="${kind}" data-value="${value}" ${attrs}>${label}</button>`;
  const appearance = () => {
    let prefs;
    try { prefs = JSON.parse(localStorage.getItem('ct.duel.look')); } catch { /* No local storage. */ }
    const look = CTAppearance.normalizePrefs(prefs || CTAppearance.getPrefs());
    const custom = CTAppearance.getCustom();
    for (const key of ['background','cardBack']) {
      if (prefs?.[key] === 'custom-local' && custom[key]) look[key] = 'custom-local';
    }
    return { ...look, layout: Object.hasOwn(layouts, prefs?.layout) ? prefs.layout : 'side' };
  };
  const creature = (s, id) => s.players.flatMap(p => p.creatures).find(c => c.id === id);
  const copies = (s, c) => s.players[c.owner].creatures.filter(x => x.name === c.name);
  function number(s, c) {
    const group = copies(s, c);
    const index = group.indexOf(c);
    return index !== -1 && group.length > 1 ? ' #' + (index + 1) : '';
  }
  function describe(s, id) {
    const c = creature(s, id);
    if (!c) return '';
    const stats = CTDuel.stats(s, c);
    return c.name + number(s, c) + ' (' + stats.p + '/' + stats.t + ')';
  }
  // Use the live board order in target pickers, including two copies of one creature.
  function move(s, a) {
    if (a.kind === 'block') return describe(s,a.id) + (s.blocks[a.id] === a.target ? ' stops blocking ' : ' blocks ') + describe(s,a.target);
    if (a.kind === 'attack') return (s.attackers.includes(a.id) ? 'Hold back ' : 'Attack with ') + describe(s,a.id);
    if (a.source) return [a.source, a.source2].filter(Boolean).map(id => describe(s,id)).join(' + ') + ' → ' + describe(s,a.target);
    const land = s.players.flatMap(p => p.lands).find(l => l.id === a.target);
    if (land) {
      const position = s.players[land.owner].lands.indexOf(land) + 1;
      return 'Tap ' + (land.owner ? 'their ' : 'your ') + land.name + ' · land ' + position + (land.tapped ? ' (already tapped)' : '');
    }
    const target = creature(s,a.target);
    if (target) return a.label.slice(0,a.label.lastIndexOf(' → ')) + ' → ' + (target.owner ? 'their ' : 'your ') + describe(s,a.target);
    return a.label;
  }
  function payment(s, c, options) {
    const p = s.players[0], d = def(c);
    if (options.some(a => a.kind === 'activate')) return CTDuel.payment(p,2,'R') || [];
    if (d.kind === 'land' || !options.some(a => a.kind === 'play')) return [];
    return CTDuel.payment({ ...p, hand:p.hand.filter(x => x !== c) }, d.cost, d.color) || [];
  }
  function reason(s, c, opts, colors) {
    if (s.phase === 'over') return '';
    const [me] = s.players, d = def(c);
    const lands = payment(s,c,opts);
    if (lands.length) return 'Auto-pay with ' + lands.map(l => l.name).join(' + ') + '.';
    if (me.hand.includes(c)) {
      const main = !s.active && ['main1','main2'].includes(s.phase);
      if (d.kind === 'land') {
        if (me.playedLand && !s.active) return 'You already played a land this turn.';
        if (!main) return 'Wait for your main phase to play a land.';
        return 'Play this land for free. You get one land play per turn.';
      }
      if (s.phase === 'attack' || (!main && !d.type.includes('Instant') && !d.abilities.includes('flash'))) {
        const quick = d.type.includes('Instant') || d.abilities.includes('flash');
        return quick ? 'Finish choosing attackers. You can cast this after blocks.' : 'Wait for your main phase to cast this.';
      }
      const ready = me.lands.filter(l => !l.tapped);
      if (d.cost > ready.length) return 'Needs ' + d.cost + ' mana. You have ' + ready.length + ' untapped land' + (ready.length === 1 ? '' : 's') + '.';
      if (!ready.some(l => l.colors.includes(d.color))) return 'You need an untapped source of ' + colors[d.color].toLowerCase() + ' mana.';
      return 'There is no legal target for this spell right now.';
    }
    if (d.kind === 'land') return c.tapped ? 'Tapped. It will normally untap at the start of its controller’s turn.' : 'Ready. The game taps lands automatically when paying for a spell.';
    if (!me.creatures.includes(c)) {
      if (s.phase === 'block' && s.attackers.includes(c.id)) {
        const blockers = me.creatures.filter(b => CTDuel.canBlock(s,b,c));
        if (c.name === 'Triton Shorestalker') return 'This attacker can’t be blocked.';
        if (d.abilities.includes('menace') && blockers.length < 2) return 'Menace requires two blockers. You don’t have enough legal blockers.';
        if (blockers.length) return 'Can be blocked by ' + blockers.map(b=>describe(s,b.id)).join(', ') + '.';
        if (CTDuel.stats(s,c).abilities.includes('flying')) return 'You need an untapped blocker with flying or reach.';
        return 'You have no legal blockers for this attacker.';
      }
      return '';
    }
    if (c.tapped) return 'A tapped creature cannot attack or block.';
    if (!CTDuel.stats(s,c).canBlock) return 'An attached Aura prevents this creature from attacking or blocking.';
    if (s.phase === 'block') {
      if (opts.some(a => a.kind === 'block')) return 'Pick an attacker to block. You can change your mind before confirming.';
      return 'Check flying, reach and menace. This creature has no legal block right now.';
    }
    if (!CTDuel.stats(s,c).canAttack) return 'Summoning sickness keeps it from attacking, but it can still block.';
    return s.phase === 'attack' ? 'Click to select or hold back this attacker.' : 'Ready to attack or block when the time comes.';
  }

  function create({color, cost, cardArt, title}) {
    const look = appearance();
    function saveLook() {
      try { localStorage.setItem('ct.duel.look', JSON.stringify(look)); } catch { /* session only */ }
    }
    const back = () => cardBackHTML('', look.cardBack);
    function piece(s, c, zone, choices, pick, i, n) {
      const d = def(c), field = zone === 'field', land = d.kind === 'land';
      const stats = field ? CTDuel.stats(s,c) : d;
      const attacker = s.attackers.includes(c.id), blocking = s.blocks[c.id] != null;
      const mark = attacker ? 'Attacking' : blocking ? 'Blocking' : c.frozen ? 'Frozen' : c.tapped ? 'Tapped' :
        field && c.sick && !stats.abilities.includes('haste') ? 'New' : '';
      const legal = choices.some(a => a.id === c.id);
      const skills = badges(stats.abilities,d.abilities);
      const auras = c.auras?.map(x=>x.name).join(' · ');
      const type = land ? (d.thriving ? 'Land' : 'Basic Land') :
        d.kind==='creature' ? 'Creature' : d.type.includes('Aura') ? 'Aura' : d.type.split(' — ')[0];
      const subtype = d.kind==='creature' ? d.type.split(' — ')[1] : '';
      const text = land ? (d.thriving ? 'Enters tapped' : '') : summaries[c.name];
      const reminder = text ? `<span class="duel-line">${esc(text)}</span>` : '';
      const tilt = zone === 'hand' ? (i - (n-1)/2) * Math.min(1.7, 11/n) : 0;
      const tags = [legal && 'legal', pick?.id === c.id && 'suggest', attacker && 'attacking',
        blocking && 'blocking', c.tapped && 'used', land && 'land'].filter(Boolean).join(' ');
      const nameLine = c.name + number(s,c);
      const mana = land ? c.colors.map(color).join('') : cost(d);
      const power = d.kind === 'creature' ? stats.p + '/' + stats.t : '';
      // A short reminder fits beside either stats or an ability, never both.
      const inline = power ? !skills : !!skills;
      const aria = [nameLine, power, ...stats.abilities.map(name), auras, mark, c.damage && c.damage + ' damage'].filter(Boolean).join(' · ');
      return `<div class="duel-card c${d.color} ${tags}" data-id="${c.id}" style="${cardArt(c)};--tilt:${tilt}deg;--arc:${tilt*tilt*.34}px">
        <div class="duel-face">
          <button type="button" class="duel-action" data-do="card" data-value="${c.id}" aria-label="${esc(aria)}" draggable="${legal}"></button>
          <span class="duel-title${nameLine.length>=16?' long':''}"><strong>${esc(nameLine)}</strong></span>
          <span class="duel-art">
            <span class="duel-cost">${mana}</span>
            <button class="duel-info" data-do="info" data-value="${c.id}" aria-label="Explain ${esc(nameLine)}">i</button>
            ${c.damage ? `<em class="duel-wound">${esc(c.damage)} dmg</em>` : ''}
            ${auras ? '<small class="duel-aura">Aura</small>' : ''}
          </span>
          <span class="duel-type"><span>${esc(type)}</span>${subtype ? `<small${subtype.split(' ').some(word=>word.length>=10)?' class="long"':''}>${esc(subtype)}</small>` : ''}</span>
          ${inline ? '' : reminder}
          <span class="duel-bottom">${inline ? reminder : ''}${skills ? `<span class="duel-traits">${skills}</span>` : ''}${power ? `<b>${esc(power)}</b>` : ''}</span>
        </div>
        ${mark ? `<span class="duel-mark">${mark}</span>` : ''}
      </div>`;
    }
    function piles(p, owner) {
      const pile = (id, label, full) => {
        const cards = p[id], c = id !== 'library' && cards.at(-1);
        const face = c ? `<span class="duel-top" style="${cardArt(c)}">${esc(c.name)}</span>` : id === 'library' && cards.length ? back() : '';
        return step(id,owner,`<span class="zlabel">${label} <b>${cards.length}</b></span><span class="tpcard">${face}</span>`,
          `class="tpile" aria-label="${owner?'Computer’s':'Your'} ${full}, ${cards.length} cards" title="${full} · ${cards.length}"`);
      };
      return `<div class="tpiles">${pile('library','LIB','Library')}${pile('graveyard','GY','Graveyard')}${pile('exile','EX','Exile')}</div>`;
    }
    function field(s, owner, choices, pick, folded) {
      const p = s.players[owner], active = owner === s.active && s.winner === null;
      const ready = p.lands.filter(l => !l.tapped);
      const row = (cards, zone) => cards.map((c,i) => piece(s,c,zone,choices,pick,i,cards.length)).join('');
      const sleeve = owner || folded;
      // Render only the hand size and card backs of the other seat.
      const hand = sleeve ? Array.from({length:Math.min(10,p.hand.length)},()=>back()).join('') : row(p.hand,'hand');
      const prompt = !owner && !p.lands.length ? 'Click or drag a land here' : '';
      return `<section class="duel-field boardwrap ${owner?'rival':'home'} ${active?'active':''}" style="${esc(CTAppearance.boardBackgroundStyle(look.background))}" aria-label="${owner?'Computer’s':'Your'} board">
        <header class="ohead">
          <span class="dot" style="--pc:${owner?'#79c6f9':'#f2cd76'}"></span><h3>${seat(owner)}</h3>
          ${active?'<span class="tag">TURN</span>':''}
          <button class="duel-deck" data-do="deck" data-value="${owner}" title="View deck list">${esc(title(p.packs))} ›</button>
          <span class="lifebox" data-life="${owner}"><span aria-hidden="true">♥</span><b class="lifeN">${esc(p.life)}</b></span>
        </header>
        <div class="region units" data-zone="creature">
          <span class="rlabel">Creatures · ${p.creatures.length}</span>
          <div class="duel-row">${row(p.creatures,'field')}</div>
        </div>
        <div class="region mana" data-zone="land">
          <button class="rlabel" data-do="lands" data-value="${owner}">Lands · ${ready.length}/${p.lands.length} ready</button>
          <button class="duel-available" data-do="lands" data-value="${owner}" title="Inspect lands">${!owner && !s.active && ['main1','main2'].includes(s.phase) ? (p.playedLand?'Land played':'Land play available') : 'View lands'} ›</button>
          <div class="duel-row" style="--count:${p.lands.length};--tapped:${p.lands.length-ready.length}">${row(p.lands,'field') || `<small>${prompt}</small>`}</div>
        </div>
        <div class="duel-strip">
          <div class="duel-hand ${sleeve?'face-down':''}">
            <div><span class="zlabel">Hand <b>${p.hand.length}</b></span>
              ${owner?'':step('fold','',folded?'Show hand':'Hide hand',`aria-expanded="${!folded}"`)}</div>
            <div class="duel-row" style="--n:${Math.max(p.hand.length,1)}">${hand}</div>
          </div>${piles(p,owner)}
        </div>
      </section>`;
    }
    function toolbar(s,choices,pick,tipOptions,canUndo) {
      const result = ['You won!', 'Computer wins', 'Draw'][s.winner];
      const action = choices.map((a,i)=>['all','next'].includes(a.kind) ? step('go',i,esc(a.label),
        `class="${a.kind==='next'?'primary':''} ${pick===a?'suggest':''}" data-kind="${a.kind}" ${a.kind==='next'?'data-a="pass"':''}`) : '').join('');
      return `<header id="topbar" class="duel-step">
        <div class="tb-left"><img src="assets/logo.webp" alt=""><button data-do="rules" id="jumpGuide">Jumpstart guide</button>
        <span id="turnBox">${result?'Match complete':`Round ${s.turn} · <b>${s.active?'Computer’s turn':'Your turn'}</b>`}</span></div>
        <div class="duel-next">${result?step('start','','Play again','class="primary"'):action}</div>
        <div class="tb-right">
          <select id="coaching" aria-label="Help level">${tipOptions}</select>
          <div class="viewsw" aria-label="Table layout" role="group">${Object.entries(layouts).map(([k,[symbol,label]])=>step('layout',k,symbol,
            `title="${label}" aria-label="${label}" aria-pressed="${look.layout===k}" class="${look.layout===k?'on':''}"`)).join('')}</div>
          ${step('log','','Game log','id="sideBtn" title="Game log" aria-label="Game log"')}
          ${step('undo','','Undo',`data-a="undo" aria-label="Undo" title="Undo (Ctrl or ⌘ Z)" ${canUndo?'':'disabled'}`)}
          ${step('settings','','☰','title="Table menu" aria-label="Table menu"')}
        </div>
      </header>
      <div class="duel-track">
        <div class="duel-phases" aria-label="Turn progress">${result ? `<b>${result}</b>` : Object.entries(phases).map(([k,n])=>
          step('phase',k,n,k===s.phase?'aria-current="step"':'')).join('')}</div>
        <button class="duel-latest" data-do="log" title="Open game log">${esc(s.log.at(-1))}</button>
      </div>`;
    }
    function forecast(s) {
      if (!s.attackers.length || s.winner !== null) return null;
      return CTDuel.previewCombat(s);
    }
    function combatSummary(s, view) {
      const entry = i => `${seat(i)} ${s.players[i].life} → <b class="${view.delta[i]<0?'loss':''}">${view.life[i]}</b>`;
      return `<span>${entry(0)}</span><span>${entry(1)}</span>`;
    }
    function combatDetails(s) {
      const view = forecast(s);
      if (!view) return '';
      const losses = view.lost.flatMap((ids,i)=>ids.map(id=>(i?'their ':'your ') + describe(s,id)));
      const lanes = s.attackers.map(id => {
        const defenders = Object.keys(s.blocks).filter(b => s.blocks[b] === id).map(b=>describe(s,+b));
        return `<p><b>${esc(describe(s,id))}</b> → ${esc(defenders.join(' + ') || (s.blocked.includes(id)?'Blocked · blocker gone':'Unblocked'))}</p>`;
      }).join('');
      return `<div class="duel-help"><p>${s.phase==='attack'?'This shows what would happen without blockers. The computer can still block.':'This estimate uses the current blocks. An instant or ability can change the result.'}</p>
        <div class="duel-estimate">${combatSummary(s,view)}</div>
        <p>${losses.length ? '<b>Would die</b> · ' + esc(losses.join(', ')) : 'All creatures survive.'}</p>
        ${lanes}<h3>How damage works out</h3>
        ${view.log.map(line=>`<p>${rich(line)}</p>`).join('') || '<p>No combat damage.</p>'}
        </div>`;
    }
    function guidance(s,choices,pick,view) {
      const card = s.players[0].hand.find(c => c.id === pick?.id);
      if (card && def(card).kind === 'creature') {
        const d = def(card);
        if (d.abilities.includes('haste')) return 'Haste lets ' + card.name + ' attack this turn if combat is still ahead.';
        if (d.abilities.includes('flying')) return 'Flying lets ' + card.name + ' get past blockers without flying or reach.';
        if (d.abilities.includes('deathtouch')) return 'Even 1 damage from ' + card.name + ' can destroy a bigger creature thanks to deathtouch.';
        if (d.abilities.includes('trample')) return 'Trample lets ' + card.name + ' deal excess damage to the defending player.';
        if (card.name === 'Triton Shorestalker') return 'This creature can’t be blocked. Give it a turn to get past summoning sickness.';
        return 'Cast ' + card.name + ' now. Summoning sickness stops it from attacking this turn, but it can still block.';
      }
      if (s.phase === 'block' && view?.life[0] <= 0 && choices.some(a=>a.kind==='block')) {
        return 'These attacks could bring you to 0 life. Try a block and check the damage preview.';
      }
      if (s.phase === 'tricks' && !choices.some(a=>a.kind !== 'next')) {
        return 'Blocks are locked. You have no tricks to play. Check the preview before damage.';
      }
      if (s.phase === 'main1' && !choices.some(a=>a.kind !== 'next')) {
        return 'Nothing else to cast right now. Move to combat to check which creatures can attack.';
      }
      return CTDuel.hint(s);
    }
    function coach(s,choices,pick,tips) {
      const view = forecast(s);
      const needBlock = s.phase==='block' && !choices.some(a=>a.kind==='next');
      const text = s.winner!==null ? `${['You won!','Computer wins','Draw'][s.winner]} · ${s.turn} rounds` :
        (tips!=='free' || needBlock) ? guidance(s,choices,pick,view) : '';
      return `<aside class="duel-coach" ${!text && !view?'hidden':''}>
        ${text?`<div class="duel-lesson" aria-live="polite"><b class="js-label">${s.winner!==null?'Match complete':needBlock?'Check your blocks':tips==='guided'?'Guided move':'Hint'}</b><p>${rich(text)}</p></div>`:''}
        ${pick?step('go', choices.indexOf(pick), esc(move(s,pick)) + ' ›', 'class="duel-suggest"'):''}
        ${view ? step('forecast','',`<b>${s.phase==='attack'?'If unblocked':'Damage preview'} ›</b><span class="duel-estimate">${combatSummary(s,view)}</span>`,'class="duel-forecast"'):''}
      </aside>`;
    }
    function render(s,choices,pick,tips,tipOptions,canUndo,folded) {
      return toolbar(s,choices,pick,tipOptions,canUndo) +
        `<div class="duel-play" data-layout="${look.layout}">
          ${field(s,0,choices,pick,folded)}${field(s,1,choices,pick,false)}${coach(s,choices,pick,tips)}
          <svg class="duel-links" aria-hidden="true"></svg>
        </div><div id="inspection" hidden></div>`;
    }
    return { look, saveLook, render, combatDetails };
  }
  window.CTDuelTable = { create, move, reason, payment, badges };
})();
