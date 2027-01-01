/* The computer table deliberately has no deck resolver, room or relay.
 * Card facts are local. Illustrations follow the browser connection. */
(function () {
  'use strict';
  const { esc } = UI;
  const { rich, term, terms } = CTGlossary;
  const $ = selector => document.querySelector(selector);
  const root = $('#duel');
  const motion = CTDuelFX;
  const decks = CTTeachingPacks;
  const art = {
    watch: 'celestial-realm', duelists: 'knights-vigil', wings: 'tranquil-shores', tides: 'arcane-study',
    fangs: 'haunted-ruins', venom: 'necromancers-dominion', rush: 'dragons-lair',
    raiders: 'mage-duel', canopy: 'into-nature', stampede: 'eldritch-horizon'
  };
  const colors = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' };
  const themes = Object.fromEntries(decks.map(p => [p.id, p]));
  const defaults = ['learn_watch', 'learn_canopy'];
  const params = new URLSearchParams(location.search);
  const pair = (params.get('packs') || '').split(',');
  const valid = ids => Array.isArray(ids) && ids.length === 2 && ids[0] !== ids[1] && ids.every(id => Object.hasOwn(themes, id));
  let selected = valid(pair) ? pair : defaults.slice();
  const help = params.get('help');
  let opponent = 'mirror', tips = ['guided','hints','free'].includes(help) ? help : 'hints', state = null, bot = [], choices = [], history = [], past = null;
  const saveKey = 'ct.offline.duel.1';
  try {
    const stored = JSON.parse(localStorage.getItem(saveKey));
    const s = stored?.state;
    const knownCard = c => Number.isInteger(c.id) && [0,1].includes(c.owner) && Object.hasOwn(CTDuelCards,c.name) &&
      (CTDuelCards[c.name].kind !== 'land' || (Array.isArray(c.colors) && c.colors.every(k => Object.hasOwn(colors,k))));
    const validPlayer = p => valid(p.packs) && Number.isInteger(p.life) &&
      ['library','hand','lands','creatures','exile','graveyard'].every(zone => Array.isArray(p[zone]) &&
        p[zone].every(c => knownCard(c) && (!c.auras || c.auras.every(knownCard))));
    if (valid(stored?.pair) && valid(stored.bot) && ['guided','hints','free'].includes(stored.tips) &&
        Number.isInteger(s?.turn) && Array.isArray(s.players) && s.players.length === 2 && s.players.every(validPlayer) &&
        Array.isArray(s.log) && s.log.every(line=>typeof line==='string') && Array.isArray(s.attackers) && Array.isArray(s.blocked) && s.blocks &&
        ['main1','attack','block','tricks','main2'].includes(s.phase) && CTDuel.actions(s).length) past = stored;
  } catch { /* A private window can still play a complete game. */ }
  function persist() {
    past = state.phase === 'over' ? null : { pair: selected, bot, state, tips, opponent };
    try {
      if (past) localStorage.setItem(saveKey, JSON.stringify(past));
      else localStorage.removeItem(saveKey);
    } catch { /* No persistent storage available. */ }
  }

  const title = ids => ids.map(id => themes[id].theme).join(' + ');
  // Switch illustrations in place, including an open reader or a moving
  // card. Changing connections must not redraw the game or interrupt a turn.
  function syncArt() {
    const online=navigator.onLine !== false;
    document.body.classList.toggle('online-art',online);
    $('.duel-mode').textContent=online?'Computer duel':'Offline duel';
  }
  window.addEventListener('offline',syncArt);
  window.addEventListener('online',syncArt);
  syncArt();

  function artStyle(pack,name=pack.cover) {
    const bg=`--picture:url('../assets/backgrounds/${art[pack.id.slice(6)]}.webp')`;
    const id=CTJumpIndex[name]?.id;
    if (!id || !/^[a-f0-9-]{36}$/.test(id)) return bg;
    return bg+`;--art-crop:url('https://cards.scryfall.io/art_crop/front/${id[0]}/${id[1]}/${id}.jpg')`;
  }

  // Reuse the bundled scenes, with consistent landscapes for mana sources.
  function cardArt(c) {
    const d = CTDuelCards[c.name];
    let scene;
    if (d.kind === 'land') scene = { W:'watch', U:'wings', B:'venom', R:'rush', G:'canopy' }[d.color];
    else if (d.kind === 'spell') scene = d.type.includes('Instant') ? 'raiders' : 'tides';
    else if (/Knight|Soldier|Warrior/.test(d.type)) scene = 'duelists';
    else if (/Wizard|Shaman/.test(d.type)) scene = 'tides';
    else if (/Vampire|Zombie/.test(d.type)) scene = 'fangs';
    else if (d.abilities.includes('flying')) scene = d.color === 'R' ? 'rush' : 'watch';
    else if (/Bear|Wolf|Unicorn|Cat|Dog|Elephant/.test(d.type)) scene = 'canopy';
    const pack = themes['learn_' + scene] || decks.find(p => p.cards.some(([,n]) => n === c.name))
      || decks.find(p => p.colors === d.color);
    const focus = d.kind === 'land' ? 50 : Array.from(c.name).reduce((n,ch)=>n+ch.charCodeAt(0),0) % 88 + 6;
    return artStyle(pack,c.name)+';--focus:'+focus+'%';
  }
  const color = c => `<i class="pip c${c}" aria-label="${colors[c]}" title="${colors[c]}">${c}</i>`;
  const cost = d => d.kind === 'land' ? color(d.color) : (d.cost > 1 ? `<i class="pip generic">${d.cost - 1}</i>` : '') + color(d.color);
  const label = name => name.replaceAll('-', ' ').replace(/^./, s => s.toUpperCase());
  const modal = (title, html, cls = '') => UI.modal({title, html, className: 'jump-window offline-pop ' + cls});
  function actions(el, handler) {
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-do]');
      if (b) handler(b.dataset.do, b.dataset.value, b);
    });
  }
  // The general glossary also serves the multiplayer table. Keep the
  // examples here accurate for the controls and timing of a solo duel.
  for (const [key, example] of Object.entries({
    tap: 'Watch your ready lands when you cast a spell. The game taps lands for you.',
    untap: 'At the start of your turn, your used lands become ready again automatically.',
    draw: 'You go first, so your first automatic draw is on round two.',
    hand: 'Click a lit card to play it. Practice duels let you keep more than seven cards.',
    land: 'Plains, Island, Swamp, Mountain and Forest are basic lands. Thriving lands enter tapped. Practice duels choose your other color automatically.',
    attack: 'Select a ready creature, then confirm the attack. A tapped creature can’t block next turn.',
    life: 'Taking 3 damage at 20 life leaves you at 17. This table updates your life automatically.',
    mulligan: 'This practice game prepares seven cards with three basic lands instead of a mulligan.'
  })) terms.get(key).example = example;
  function setup() {
    motion.clear();
    document.querySelector('.duel-bar').hidden = false;
    $('#setup').hidden = true;
    root.className = 'duel-setup';
    root.innerHTML = `<header><h1>Jumpstart</h1><p>Choose two packs. Play a 40-card duel against the computer at 20 life.</p></header>
      <div class="duel-build">
        <section><div class="duel-heading"><h2>Teaching packs</h2><button data-do="shuffle">Pick for me</button></div>
          <div class="duel-packs">${Object.entries(colors).map(([key,name]) => `<section class="duel-color c${key}">
            <div>${term(name.toLowerCase())} · ${term(CTGlossary.colors[key][1].toLowerCase())}</div>
            ${decks.filter(p => p.colors === key).map(p => `<article class="c${p.colors}" style="${artStyle(p)}">
            <button data-do="pack" data-value="${p.id}" aria-pressed="${selected.includes(p.id)}">
            <span>${color(p.colors)} ${p.theme}</span><small>${p.lessons.map(label).join(' · ')}</small></button>
            <button data-do="list" data-value="${p.id}">View 20 cards ›</button></article>`).join('')}</section>`).join('')}</div>
          <p class="duel-note">Each pack includes 8 ${term('land','lands')}, 9 ${term('creature','creatures')} and 3 other ${term('spell','spells')}. Hover or tap an underlined word for help.</p>
        </section>
        <aside class="js-frame"><h2>Your deck</h2><div id="pair"></div>
          <label>Computer’s deck<select id="versus"><option value="mirror">Same as yours · Fair start</option>
            <option value="rush">Fire Rush + Dawn Watch</option><option value="fangs">Midnight Fangs + Stampede</option>
            <option value="random">Surprise me</option></select></label>
          <label>Help<select id="coaching">${tipOptions()}</select></label>
          <p id="tipSummary"></p>
          <button data-do="start" class="primary" id="startDuel">Play computer</button>
          ${past ? `<button data-do="resume">Resume round ${esc(past.state.turn)} · ${esc(title(past.pair))}</button>` : ''}
        </aside>
      </div><footer>Plays on this device. Card art loads from Scryfall when online. <button data-do="about">Credits</button></footer>`;
    $('#versus').value = opponent;
    $('#versus').onchange = e => { opponent = e.target.value; };
    const update = () => {
      $('#tipSummary').textContent = ({
        guided:'Follow the highlighted move, or choose your own.',
        hints:'See a short reminder at each step. You make every choice.',
        free:'Play without reminders. Legal moves stay available.'
      })[tips];
    };
    $('#coaching').onchange = e => { tips = e.target.value; update(); };
    update();
    selection();
  }
  function tipOptions() {
    return [['guided','Guided moves'],['hints','Light hints'],['free','Free play']].map(([v,name]) =>
      `<option value="${v}"${tips === v ? ' selected' : ''}>${name}</option>`).join('');
  }
  function selection() {
    root.querySelectorAll('[data-do=pack]').forEach(b => b.setAttribute('aria-pressed', selected.includes(b.dataset.value)));
    $('#pair').innerHTML = [0,1].map(i => {
      const p = themes[selected[i]];
      if (!p) return '<p>Choose a pack</p>';
      return `<button data-do="pack" data-value="${p.id}" aria-label="Remove ${p.theme}"><span style="${artStyle(p)}"></span>
        <b>${p.theme}</b> ×</button>`;
    }).join('');
    $('#startDuel').disabled = selected.length !== 2;
  }
  function randomPair() {
    const list = decks.slice();
    const take = () => list.splice(Math.floor(Math.random() * list.length),1)[0].id;
    return [take(),take()];
  }
  function details(name, card, enlarged=false) {
    const d = CTDuelCards[name];
    const stats = card && d.kind === 'creature' ? CTDuel.stats(state, card) : d;
    const statsLine = d.kind === 'creature' ? ` · ${term('power')} ${esc(stats.p)} · ${term('toughness')} ${esc(stats.t)}` : '';
    const notes = card ? [card.tapped && 'Tapped', card.sick && !stats.abilities.includes('haste') && d.kind === 'creature' && 'Summoning sickness',
      card.frozen && 'Skips its next untap', card.damage && String(card.damage) + " damage", ...(card.auras || []).map(x => x.name)].filter(Boolean).join(' · ') : '';
    const badges = CTDuelTable.badges(stats.abilities,d.abilities);
    const grants = stats.abilities.filter(id=>!d.abilities.includes(id)).map(id=>{
      const source = id==='flying' && card.auras?.some(a=>a.name==='One With the Wind') ? ' from One With the Wind' : ' until end of turn';
      return 'Gains ' + id.replaceAll('-',' ') + source + '.';
    });
    const rule = d.thriving && card ? 'Enters tapped. The game sets its colors automatically. Tap for one mana of ' + card.colors.map(k=>colors[k].toLowerCase()).join(' or ') + '.' : d.text || (d.kind === 'creature' ? 'This creature has no extra abilities.' : 'Play one land per turn.');
    if (enlarged) {
      const note=d.thriving ? rule : d.note?.startsWith('No special abilities.') ? '' : d.note;
      return CTJumpArt.reader({name,type:d.type,frame:d.color,style:cardArt(card),cost:d.thriving?card.colors.map(color).join(''):cost(d),
        power:d.kind==='creature'?stats.p+'/'+stats.t:'',keys:stats.abilities,note,status:[...grants,notes].filter(Boolean).join(' · ')});
    }
    return `<div class="duel-facts"><b>${cost(d)} ${esc(name)}</b><div class="duel-print-type">${rich(d.type)}${statsLine}</div>
      ${badges ? `<div class="duel-key">${badges}</div>` : ''}
      ${grants.length && rule.startsWith('No special abilities.') ? '' : `<p>${rich(rule)}</p>`}
      ${grants.map(line=>`<p class="duel-status">${rich(line)}</p>`).join('')}
      ${notes ? `<div class="duel-status">${rich(notes)}</div>` : ''}</div>`;
  }
  function cardList(p) {
    const m = modal(p.theme, `<p>${rich(p.blurb)}</p><div class="duel-catalog">${p.cards.map(([n,name]) =>
      `<details><summary>${n} × ${esc(name)} ${cost(CTDuelCards[name])}</summary>${details(name)}</details>`).join('')}</div>`);
    m.el.querySelectorAll('details').forEach(d => d.name = 'card');
  }
  function glossary() {
    const m = modal('Glossary', '<input type="search" aria-label="Search glossary" placeholder="Find a word or rule…" autofocus><div class="js-vocab"></div>');
    const q = m.el.querySelector('input'), grid = m.el.querySelector('.js-vocab');
    q.oninput = () => {
      const match = q.value.toLowerCase().trim();
      grid.innerHTML = [...terms.keys()].sort().filter(k => (k+' '+terms.get(k).rule.toLowerCase()).includes(match)).map(k=>term(k)).join('') || 'Try a shorter word.';
    };
    q.oninput();
  }
  function rules() {
    const m = modal('Jumpstart guide', `<div class="duel-help">${[
      ['Build your deck','Choose two packs. You go first. Both players start at 20 life with seven cards including lands and an early creature. The computer plays its own turns.'],
      ['Main phase','Gold outlines show legal choices. Click or drag a land into play. Hover over a lit spell to see which lands will pay for it. Click to cast it. Choose a target if asked. Lands tap automatically to pay mana. Tap an ability badge to learn its rule. Right-click a card or tap its info button for details.'],
      ['Attack','Choose attackers and confirm. The computer assigns blockers. Open the damage preview to see which creatures would die. Play a trick before damage to change the outcome. You have another main phase after combat.'],
      ['Defend','Click one of your untapped creatures to choose which attacker to block. Check flying, reach and menace. You may take damage instead. Confirm your blocks, then resolve damage.'],
      ['Practice rules','This teaching game automatically handles untap, draw, mana and combat damage. Both opening hands are prepared. Spells resolve immediately, with limited targets and set times to play tricks. There is no hand limit. You win by reducing the opponent to zero life or when they try to draw from an empty library.']
    ].map(([h,t])=>`<section><h3>${h}</h3><p>${rich(t)}</p></section>`).join('')}<button data-do="terms">Open glossary</button></div>`);
    actions(m.el, () => glossary());
  }
  async function start() {
    if (!valid(selected)) return;
    if (past && !await UI.confirm('Starting a new game will replace your saved duel on this device.', {
      title: 'Replace saved duel?', okLabel: 'Start new game', danger: true
    })) return;
    // Play again keeps both lists, even after resuming a surprise matchup.
    if (!inGame()) bot = opponent === 'rush' ? ['learn_rush','learn_watch'] : opponent === 'fangs' ? ['learn_fangs','learn_stampede'] :
      opponent === 'random' ? randomPair() : selected.slice();
    state = CTDuel.create(selected,bot);
    history = []; folded = false;
    persist();
    render();
    motion.opening();
  }
  function resume() {
    if (!past) return;
    selected = past.pair.slice(); bot = past.bot.slice(); tips = past.tips; state = past.state;
    opponent = ['mirror','rush','fangs','random'].includes(past.opponent) ? past.opponent : 'mirror';
    history = []; folded = false;
    render();
  }

  // The only cards the view reads are in the player's hand and public zones.
  function publicCards() {
    return state.players.flatMap((p,i)=>[...(i ? [] : p.hand), ...p.creatures,...p.lands,...p.graveyard,...p.exile]);
  }
  function byId(id) { return publicCards().find(c => c.id === Number(id)); }
  function usable(id) { return choices.filter(a => a.id === id); }
  const table = CTDuelTable.create({color, cost, cardArt, title});
  let folded = false, dragging = null, frame = 0;
  const inGame = () => root.classList.contains('duel-board');
  function render() {
    motion.clear();
    document.querySelector('.duel-bar').hidden = true;
    choices = CTDuel.actions(state);
    const suggested = tips === 'guided' ? CTDuel.suggest(state, choices) : null;
    const pick = folded && state.players[0].hand.some(c=>c.id===suggested?.id) ? null : suggested;
    const playScroll = $('.duel-play')?.scrollTop || 0;
    const previous = [...root.querySelectorAll('.duel-row')].map(row => row.scrollLeft);
    const focus = document.activeElement;
    const focused = focus.matches('[data-do]:focus-visible') && root.contains(focus) ? { ...focus.dataset } : null;
    root.className = 'duel-board';
    root.innerHTML = table.render(state,choices,pick,tips,tipOptions(),history.length>0,folded);
    const coaching = $('#coaching');
    coaching.onchange = e => { tips = e.target.value; persist(); render(); $('#coaching').focus(); };
    root.querySelectorAll('.duel-row').forEach((row,i) => { row.scrollLeft = previous[i] || 0; });
    $('.duel-play').scrollTop = playScroll;
    if (focused) {
      const next = [...root.querySelectorAll('[data-do]')].find(b=>b.dataset.do===focused.do && b.dataset.value===focused.value);
      next?.focus({preventScroll:true});
    }
    root.querySelector('.duel-card.suggest')?.scrollIntoView({block:'nearest',inline:'nearest'});
    queueLines();
  }
  function queueLines() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const svg = root.querySelector('.duel-links');
      if (!svg || !state.attackers.length || state.winner !== null) return;
      const box = svg.getBoundingClientRect();
      function bounds(el) {
        if (!el) return null;
        const r = el.getBoundingClientRect(), row = el.closest('.duel-row')?.getBoundingClientRect();
        const x = r.left + r.width/2, y = r.top + r.height/2;
        if (row && (x < row.left || x > row.right)) return null;
        return {x:x-box.left,y:y-box.top,w:r.width/2,h:r.height/2};
      }
      const point = id => bounds(root.querySelector(`[data-id="${id}"] .duel-face`));
      function line(from,to,blocked) {
        if (!from || !to) return '';
        const dx = to.x-from.x, dy = to.y-from.y;
        const edge = r => Math.min(r.w/Math.abs(dx || .01), r.h/Math.abs(dy || .01));
        const a = edge(from), b = edge(to);
        if (a+b>=1) return '';
        const x = from.x+dx*a, y = from.y+dy*a, u = to.x-dx*b, v = to.y-dy*b;
        const angle = Math.atan2(dy,dx)*180/Math.PI;
        return `<g class="${blocked?'defended':'unblocked'}"><path d="M${x} ${y} L${u} ${v}"/>
          <circle cx="${x}" cy="${y}" r="4"/><polygon transform="translate(${u} ${v}) rotate(${angle})" points="0,0 -14,-6 -11,0 -14,6"/></g>`;
      }
      svg.innerHTML = state.attackers.map(id=>{
        const blocks = Object.keys(state.blocks).filter(b=>state.blocks[b]===id);
        const from = point(id);
        if (blocks.length) return blocks.map(b=>line(point(b),from,true)).join('');
        return state.blocked.includes(id) ? '' : line(from,bounds(root.querySelector(`[data-life="${1-state.active}"]`)),false);
      }).join('');
    });
  }
  window.addEventListener('resize',queueLines);
  root.addEventListener('scroll',queueLines,true);
  let closePreview;
  function hidePreview() {
    clearTimeout(closePreview);
    const box = $('#inspection');
    if (box) box.hidden = true;
    root.querySelectorAll('.paying').forEach(el=>el.classList.remove('paying'));
  }
  window.addEventListener('resize',hidePreview);
  function inspect(el) {
    hidePreview();
    if (innerWidth<680 || dragging || document.querySelector('.w-dialog')) return;
    const c = byId(el.dataset.value);
    if (!c) return;
    const opts = usable(c.id);
    for (const land of CTDuelTable.payment(state,c,opts)) {
      root.querySelector(`[data-id="${land.id}"]`)?.classList.add('paying');
    }
    const box = $('#inspection'), r = el.closest('.duel-card').querySelector('.duel-face').getBoundingClientRect();
    box.innerHTML = `${details(c.name,c,true)}
      <p>${esc(CTDuelTable.reason(state,c,opts,colors))}</p>`;
    box.hidden = false;
    // Keep adjacent hand cards clickable and let the pointer cross into the glossary.
    const above = el.closest('.duel-hand') && r.top > box.offsetHeight + 16;
    const paying = root.querySelectorAll('.mana .paying');
    const paidEdge = paying.length ? paying[paying.length-1].getBoundingClientRect().right + 12 : 0;
    const x = above ? Math.max((r.left+r.right-box.offsetWidth)/2,Math.min(paidEdge,r.right-30)) :
      r.right + 8 + box.offsetWidth <= innerWidth ? r.right+8 : r.left-8-box.offsetWidth;
    const y = above ? r.top-8-box.offsetHeight : r.top;
    box.style.left = Math.max(6, Math.min(innerWidth - box.offsetWidth - 6,x))+'px';
    box.style.top = Math.max(6, Math.min(innerHeight - box.offsetHeight - 8,y))+'px';
  }
  function act(action) {
    if (!action) return;
    motion.clear();
    motion.unlock();
    const view=motion.snapshot(), events=[];
    const before = JSON.stringify(state);
    if (!CTDuel.act(state,action,Math.random,events)) return;
    history.push(before);
    if (history.length>25) history.shift();
    persist();
    render();
    motion.resolve(view,events,action,state.winner);
  }
  function undo() {
    if (!history.length) return;
    state = JSON.parse(history.pop());
    persist();
    render();
  }
  function cardAction(id, explain = false, target = null) {
    hidePreview();
    const c = byId(id);
    if (!c) return;
    const all = usable(c.id);
    const opts = target == null ? all : all.filter(a=>a.target===target);
    if (!explain && opts.length===1 && (opts[0].target==null || target!=null) && opts[0].kind!=='activate') return act(opts[0]);
    const why = CTDuelTable.reason(state,c,opts,colors);
    const m = modal(c.name, `${details(c.name,c,true)}<p>${rich(why)}</p><div class="duel-options">${opts.map((a,i)=>
      `<button data-do="resolve" data-value="${i}">${esc(CTDuelTable.move(state,a))}</button>`).join('')}</div>`);
    actions(m.el, (_,i)=>{m.close();act(opts[+i]);});
  }
  function settings() {
    motion.clear();
    const {look} = table;
    const m = modal('Table menu', `<div class="duel-tools"><button data-do="rules">How to play</button>
      <button data-do="terms">Glossary</button><button data-do="setup">Change decks</button></div>
      <p>Space advances the phase. Ctrl or ⌘ Z undoes the last move. Right-click a card for details.</p>
      ${motion.menu()}
      <h3>Playmat</h3><div class="appearance-grid background-grid">${CTAppearance.renderBackgrounds(look.background)}</div>
      <h3>Card back</h3><div class="appearance-grid cardback-grid">${CTAppearance.renderCardBacks(look.cardBack)}</div>
      <p>This look is saved for Jumpstart duels only.</p>`);
    motion.wire(m.el);
    actions(m.el, key=>{m.close(); ({setup,rules,terms:glossary})[key]();});
    m.el.addEventListener('click',e=>{
      const tile = e.target.closest('[data-appearance-id]');
      if (!tile) return;
      const group = tile.parentElement;
      const choice = tile.dataset.appearanceId;
      const key = group.classList.contains('background-grid') ? 'background' : 'cardBack';
      look[key] = choice;
      table.saveLook();
      group.querySelectorAll('.appearance-choice').forEach(b=>{
        b.setAttribute('aria-pressed', b===tile);
        b.classList.toggle('selected', b===tile);
      });
      render();
    });
  }
  function explainPhase(phase) {
    const text = {
      main1:['First main phase','Untap and draw happen automatically. The first player skips their first draw. Play one land and cast spells with your available mana. You may save the land play for your second main phase.'],
      attack:['Choose attackers','Select ready creatures and confirm your attack. Most attackers tap, so they won’t be available to block. Vigilance lets an attacker stay untapped.'],
      block:['Choose blockers','The defender picks blockers. Drag a ready creature onto an attacker or click to choose. Flying, reach and menace change which blocks are legal. The computer chooses its own blocks.'],
      tricks:['Before damage','Blocks are locked. Play any available combat tricks or check Damage preview before resolving damage. The computer can also use an instant.'],
      main2:['Second main phase','You can play your land if you haven’t yet, cast more spells, or leave mana ready for a trick. End turn lets the computer play.']
    }[phase];
    modal(text[0],`<p>${rich(text[1])}</p>`);
  }
  function showPile(key,index) {
    const p=state.players[index], who=index?'Computer’s ':'Your ';
    if (key==='library') {
      modal(who+'library',`<p>${rich(p.library.length+' cards remain. The library is face down. Draws happen automatically, including one at the start of each turn after the first player’s opening turn.')}</p>`);
      return;
    }
    if (key==='deck') {
      const deck = p.packs.map(id=>themes[id]);
      cardList({theme:title(p.packs),blurb:'These two packs make 40 cards. This list does not show the order of either library.',cards:deck.flatMap(p=>p.cards)});
      return;
    }
    modal(who+key, p[key].slice().reverse().map(c=>details(c.name,c)).join('') || '<p>Empty</p>');
  }

  actions(root,(key,v)=>{
    if (key==='pack') {
      selected = selected.includes(v) ? selected.filter(id=>id!==v) : selected.concat(v).slice(-2);
      selection();
    }
    if (key==='shuffle') {selected=randomPair();selection();}
    if (key==='list') cardList(themes[v]);
    if (key==='about') modal('Credits','<p>Commander Table by Chris Call. This fan-made teaching mode is free for noncommercial use. Magic and its card names belong to Wizards of the Coast. Card illustrations come from Scryfall and belong to their respective artists. See the included license for terms.</p>');
    if (key==='start') start();
    if (key==='resume') resume();
    if (key==='card' || key==='info') cardAction(v,key==='info');
    if (key==='go') act(choices[+v]);
    if (key==='undo') undo();
    if (key==='rules') rules();
    if (key==='phase') explainPhase(v);
    if (key==='layout') { table.look.layout=v; table.saveLook(); render(); }
    if (key==='settings') settings();
    if (key==='forecast') modal('Combat preview',table.combatDetails(state));
    if (key==='fold') { folded = !folded; render(); }
    if (key==='log') modal('Game log',state.log.slice().reverse().map(e=>`<p>${rich(e)}</p>`).join(''));
    if (['lands','library','graveyard','exile','deck'].includes(key)) showPile(key,+v);
  });
  function hover(e) {
    if (e.target.closest('.duel-traits')) return hidePreview();
    const b=e.target.closest('[data-do=card],[data-do=info]');
    if (b && e.pointerType !== 'touch' && !b.contains(e.relatedTarget)) inspect(b);
  }
  root.addEventListener('pointerover',hover);
  document.addEventListener('pointerover',e=>{
    if (e.target.closest('#inspection,.js-definition')) clearTimeout(closePreview);
  });
  document.addEventListener('pointerout',e=>{
    if (!e.target.closest('.duel-card,#inspection,.js-definition')) return;
    clearTimeout(closePreview);
    closePreview = setTimeout(() => {
      if (!document.querySelector('.duel-card:hover,#inspection:hover,.js-definition:hover')) hidePreview();
    },320);
  });
  root.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')) hover(e);});
  root.addEventListener('focusout',e=>{
    if (!e.relatedTarget?.closest?.('#inspection,.js-definition')) hidePreview();
  });
  root.addEventListener('contextmenu',e=>{
    const b=e.target.closest('.duel-face')?.querySelector('[data-do=card]');
    if (b) {e.preventDefault();cardAction(b.dataset.value,true);}
  });
  // Dragging uses the same legal actions as clicking. A cancelled drop never
  // consumes mana, commits an attack or silently picks a target.
  function clearDrag() {
    dragging = null;
    root.querySelectorAll('.dropok').forEach(el=>el.classList.remove('dropok'));
  }
  root.addEventListener('dragstart',e=>{
    const b=e.target.closest('[data-do=card][draggable=true]');
    if (!b) { e.preventDefault(); return; }
    motion.clear();
    hidePreview();
    const c=byId(b.dataset.value), opts=usable(c.id);
    dragging = {c,opts};
    // The draggable button is transparent. Carry its visible face with the pointer.
    const face=b.closest('.duel-face'), rect=face.getBoundingClientRect();
    e.dataTransfer.setDragImage(face,e.clientX-rect.left,e.clientY-rect.top);
    e.dataTransfer.setData('text/plain',c.name);
    e.dataTransfer.effectAllowed='move';
    let zone;
    if(state.players[0].hand.includes(c)) zone = '.home .'+(CTDuelCards[c.name].kind==='land'?'mana':'units');
    else if(opts.some(a=>a.kind==='attack')) zone = '.rival';
    if (zone) $(zone).classList.add('dropok');
    for (const a of opts) {
      if (a.target!=null) $(`[data-id="${a.target}"]`)?.classList.add('dropok');
      if (a.target===-2) $('.rival .lifebox').classList.add('dropok');
    }
  });
  root.addEventListener('dragover',e=>{if(dragging && e.target.closest('.dropok')) e.preventDefault();});
  root.addEventListener('dragend',clearDrag);
  root.addEventListener('drop',e=>{
    if (!dragging) return;
    e.preventDefault();
    const { c }=dragging, dest=e.target.closest('.dropok');
    clearDrag();
    if (!dest) return;
    cardAction(c.id,false,dest.dataset.id ? +dest.dataset.id : dest.matches('.lifebox') ? -2 : null);
  });
  document.addEventListener('keydown',e=>{
    if (!inGame() || e.defaultPrevented || document.querySelector('.w-dialog,.js-definition') || e.target.closest('input,textarea,select')) return;
    if (e.key === 'Escape') return hidePreview();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='z' && !e.shiftKey) {
      e.preventDefault();
      if (!e.repeat) undo();
    } else if (e.code==='Space' && !e.target.closest('button,a') && !e.altKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      if (!e.repeat) act(choices.find(a=>a.kind==='next'));
    }
  });
  $('#setup').onclick=setup;
  $('#rules').onclick=rules;
  $('#terms').onclick=glossary;
  setup();
})();
