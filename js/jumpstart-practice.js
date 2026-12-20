/* Jumpstart only. A modal game owns its turn sequence, clock and UI. No tabletop
 * players, network messages, saved seats, turn settings or hotkeys are used. */
(function () {
  'use strict';
  const E = window.CTJumpEngine, { packs, cards } = window.CTBeginner;
  const colors = { W: 'White', B: 'Black', U: 'Blue', R: 'Red', G: 'Green' };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const names = player => player.packs.map(id => packs.find(p => p.id === id).theme).join(' + ');
  const def = c => cards[c.name];
  const pt = c => E.power(c) + '/' + E.toughness(c);
  const button = (action, label, primary = false, disabled = false) =>
    `<button type="button" data-do="${action}"${primary ? ' class="primary"' : ''}${disabled ? ' disabled' : ''}>${esc(label)}</button>`;
  const cost = d => d.type === 'land' ? 'Land · ' + d.color : [...d.cost].map(v =>
    `<span class="jb-pip jb-${colors[v] || 'any'}" title="${colors[v] || 'Any color'}">${v}</span>`).join('');
  let paused = null;
  function open(mode, pair, onClose) {
    if (document.getElementById('jumpDuel')) return;
    const saved = mode === 'resume' && paused;
    let s = saved ? saved.state : E.create({ packs: pair, guided: mode === 'guided' });
    let hints = saved ? saved.hints : s.guided;
    const loadedFaces = new Set();
    const positions = saved?.positions || new Map();
    const landOrder = saved?.landOrder || new Map();
    let drag = null, suppressClick = false;
    let timer, pending = null, error = '', inspecting = null;
    const prefs = CTAppearance.getPrefs(), custom = CTAppearance.getCustom();
    const mat = CTAppearance.boardBackgroundStyle(custom.backgroundActive ? 'custom-local' : prefs.background);
    const botMat = CTAppearance.boardBackgroundStyle('into-nature');
    const back = CTAppearance.cardBackStyle(custom.cardBackActive ? 'custom-local' : prefs.cardBack);
    const dialog = document.createElement('dialog');
    dialog.id = 'jumpDuel';
    dialog.setAttribute('aria-label', 'Jumpstart bot game');
    document.body.append(dialog);
    // Borrow the live tabletop outside #game's free-play event delegation.
    // Keep the actual nodes (including the split drag handler and hand size)
    // and return them intact when practice closes.
    const table = document.getElementById('table');
    const home = document.createComment('table');
    table.before(home);
    const parts = {};
    const restore = [];
    for (const id of ['table', 'opps', 'mine', 'myBar', 'myBf', 'myRow', 'handWrap', 'handLabel', 'myHand', 'myZones']) {
      const el = parts[id] = document.getElementById(id);
      const classes = el.className, style = el.style.cssText;
      const content = ['opps', 'myBar', 'myBf', 'handLabel', 'myHand', 'myZones'].includes(id) ? [...el.childNodes] : null;
      restore.push(() => {
        el.className = classes;
        if (el !== table) el.style.cssText = style;
        if (content) el.replaceChildren(...content);
      });
    }
    let view = saved?.view || 'top';
    dialog.innerHTML = '<header class="jb-top"></header><div class="jb-layout"><aside></aside></div>';
    dialog.querySelector('.jb-layout').prepend(table);
    parts.opps.className = 'n1';
    parts.mine.className = '';
    parts.myRow.className = 'jb-hand';
    parts.handWrap.classList.add('jb-held');
    parts.myHand.classList.add('jb-cards');
    parts.myBar.className = 'jb-side0';
    parts.mine.style.cssText = mat;
    function returnTable() {
      for (const reset of restore) reset();
      home.replaceWith(table);
    }
    function drawTable() {
      table.className = 'jb-table view-' + view;
      parts.opps.innerHTML = player(1);
      const opponent = parts.opps.firstElementChild;
      opponent.classList.add('opp');
      opponent.style.cssText = botMat;
      parts.myBf.innerHTML = player(0);
      parts.myBar.replaceChildren(parts.myBf.querySelector('.jb-playerbar'));
      const hand = s.players[0].hand;
      parts.handLabel.textContent = 'Your hand · ' + hand.length;
      parts.myHand.style.setProperty('--n', hand.length);
      parts.myHand.innerHTML = hand.map((c, i) => card(c, true, i)).join('');
      parts.myZones.innerHTML = piles(s.players[0]);
    }
    const find = id => s.players.flatMap(p => [...p.creatures, ...p.hand, ...p.lands, ...p.graveyard]).find(c => c.id === id);
    const ready = () => s.players[0].creatures.filter(c => E.canAttack(s, c.id));
    const isMain = () => s.phase === 'main' || s.phase === 'second';
    const targets = () => pending ? E.targets(s, pending.id) : [];
    const planned = () => pending?.manual ?? pending?.auto ?? [];
    function chooseLand(id) {
      const ids = pending.manual ||= [];
      const index = ids.indexOf(id);
      error = '';
      if (index >= 0) ids.splice(index, 1);
      else if (ids.length < pending.auto.length) ids.push(id);
      else error = 'Deselect a land first to switch your payment.';
      render();
    }
    const cardLabel = c => c.name + ' ' + pt(c);
    function card(c, hand, index) {
      const d = def(c), human = s.players[0].creatures.includes(c);
      const chosen = s.attackers.includes(c.id), blocked = s.blocks[c.id];
      const available = pending ? targets().includes(c.id)
        : hand ? s.phase === 'discard' || (isMain() && !E.playable(s, c.id))
        : s.phase === 'attack' && human && E.canAttack(s, c.id);
      const tags = [];
      if (chosen) tags.push('Attacking #' + (s.attackers.indexOf(c.id) + 1));
      if (blocked) tags.push('Blocking #' + (s.attackers.indexOf(blocked) + 1));
      if (c.tapped) tags.push('Tapped');
      if (c.sick && !hand) tags.push('New');
      if (c.counters) tags.push('+' + c.counters + '/+' + c.counters);
      if (c.damage) tags.push(c.damage + ' damage');
      if (d.flying && !hand) tags.push('Flying');
      if (pending?.target === c.id) tags.push('Target');
      else if (pending?.id === c.id) tags.push(available ? 'Target itself' : 'Selected');
      const status = tags.join(' · ');

      const label = [c.name, d.text, status].filter(Boolean).join(' · ');
      return `<button class="jb-card${loadedFaces.has(c.name) ? ' jb-loaded' : ''}${c.tapped ? ' jb-tapped' : ''}${available ? ' jb-ready' : ''}${chosen || blocked || pending?.target === c.id || pending?.id === c.id ? ' jb-chosen' : ''}"
        data-card="${c.id}" ${hand ? 'style="' + CTAppearance.handFanStyle(index, s.players[0].hand.length) + '"' : ''} type="button" title="${esc(label)}"
        ${s.phase === 'attack' && human ? 'aria-pressed="' + chosen + '"' : ''}>
        <span class="jb-art">
          <img draggable="false" class="jb-face" src="${esc(d.img)}" alt="">
          ${hand ? '<span class="jb-cost">' + cost(d) + '</span>' : ''}
          ${d.type === 'creature' ? '<b class="jb-pt">' + pt(c) + '</b>' : ''}
        </span>
        <span class="jb-caption"><strong>${esc(c.name)}</strong>
        ${hand && d.text ? '<small>' + esc(d.text) + '</small>' : ''}
        ${status ? '<small class="jb-status">' + esc(status) + '</small>' : ''}</span></button>`;
    }
    function player(side) {
      const p = s.players[side];
      const theme = packs.find(pack => pack.id === p.packs[0]);
      const portrait = cards[theme.cards[0][1]].img;
      const landTypes = [...new Set(p.lands.map(c => c.name))];
      const mana = landTypes.map(name => {
        const group = p.lands.filter(c => c.name === name);
        return `<span><i class="jb-pip jb-${colors[cards[name].color]}">${cards[name].color}</i> ${esc(name)} ${group.filter(c => !c.tapped).length}/${group.length}</span>`;
      }).join('');
      const lands = p.lands.map(c => {
        const art = def(c).img;
        const label = c.name + (c.tapped ? ' · Tapped' : ' · Ready');
        const paying = !side && pending?.auto.length && !c.tapped;
        const tag = paying ? 'button' : 'span';
        const selected = paying && planned().includes(c.id);
        return `<${tag} data-card="${c.id}" class="jb-land${c.tapped ? ' jb-spent' : ''}" title="${esc(label)}" aria-label="${esc(label)}"
          ${paying ? 'type="button" aria-pressed="' + !!selected + '"' : 'role="img"'}
          style="background-image:url('${esc(art)}');order:${side ? 0 : landOrder.get(c.id) || 0}"><i class="jb-pip jb-${colors[def(c).color]}">${def(c).color}</i></${tag}>`;
      }).join('');
      return `<section class="jb-player jb-side${side}" aria-label="${side ? 'Bot' : 'Your'} battlefield">
        <div class="jb-playerbar ${side ? 'ohead' : 'jb-mine'}">
          <span class="pface" aria-hidden="true" style="background-image:url('${esc(portrait)}')"></span>
          <b class="jb-life lifebox lifeN" aria-label="${p.life} life">♥ ${p.life}</b>
          <div><strong class="pname">${side ? 'Bot' : 'You'}</strong> · ${esc(names(p))}</div>
          <div class="jb-mana">${mana ? 'Ready ' + mana : 'No lands yet'}</div>
          <div class="jb-counts">Hand ${p.hand.length}${side ? '' : ' · Library ' + p.library.length + ' · Graveyard ' + p.graveyard.length}</div>
          ${side ? piles(p) : ''}
        </div>
        ${lands ? '<div class="jb-lands">' + lands + '</div>' : ''}
        <div class="jb-cards">${p.creatures.map(c => card(c, false)).join('') ||
          '<span class="jb-empty">' + (side ? 'Bot’s battlefield' : 'Your battlefield') + '</span>'}</div>
      </section>`;
    }
    function piles(p) {
      const last = p.graveyard.at(-1);
      return `<div class="jb-piles">
        <div><span class="jb-library"></span>Library · ${p.library.length}</div>
        <div><span class="jb-grave" ${last ? 'data-card="' + last.id + '" title="' + esc(last.name) + '"' : ''}>
          ${last ? '<img src="' + esc(def(last).img) + '" alt="">' : ''}</span>Graveyard · ${p.graveyard.length}</div>
      </div>`;
    }
    function help() {
      const p = s.players[0];
      if (!hints) return '';
      if (pending) return '';
      if (s.phase === 'discard') return 'You can keep up to seven cards at the end of your turn. Choose one to put in your graveyard.';
      if (s.phase === 'block' && !s.players[0].creatures.some(c => s.attackers.some(id => E.canBlock(s, c.id, id)))) return 'No legal blocks this time. Preview the attack to see how much life you’ll lose.';
      if (s.phase === 'block') return 'Orange arrows show attacks. Teal arrows show blocks. Use the menus for your creatures to block. Several creatures can block one attacker. A new creature can block.';
      if (s.phase === 'preview' && E.preview(s).rows.some(r => r.blockers.length > 1)) return 'The blockers hit together. The attacker deals damage to the blocker with the least remaining toughness first. That blocked attacker deals no damage to the player.';
      if (s.phase === 'preview' && !Object.keys(s.blocks).length) return 'No blockers. Each attacker deals its power (the first number) to the defending player.';
      if (s.phase === 'preview') return 'Creatures deal damage to each other at the same time. Unblocked creatures hit the defending player. Damage on survivors clears at the end of the turn.';
      if (s.phase === 'attack') return 'Choose ready creatures. Orange arrows show attacks. Attacking taps them, so they won’t be able to block on the bot’s turn.';
      if (s.phase === 'bot') return 'Watch the bot play. If it attacks, you’ll get to choose blockers.';
      if (s.phase === 'over') return '';
      if (!p.landPlayed && p.hand.some(c => def(c).type === 'land')) {
        const land = p.hand.find(c => def(c).type === 'land' && p.hand.some(spell => def(spell).cost === def(c).color)) || p.hand.find(c => def(c).type === 'land');
        const spell = p.hand.find(c => def(c).cost === def(land).color);
        if (s.turn === 1 && spell) return 'Select ' + land.name + ' in your hand. It supplies the mana for ' + spell.name + '. Choose how to pay when you cast it.';
        return 'Play one land from your hand. Each land pays for one mana of its color. You can choose which lands to tap.';
      }
      if (s.turn === 1 && p.hand.some(c => !E.playable(s, c.id))) return 'Click a highlighted creature or drag it onto your battlefield. Its first number is the damage it deals. The second is how much damage it takes to kill it.';
      if (p.hand.some(c => !E.playable(s, c.id))) return 'Choose a highlighted card to play. Numbers cost any color. Letters need the matching land color.';
      if (s.phase === 'main' && ready().length) return 'Choose Attack to send creatures at the bot, or end your turn to keep them ready to block.';
      if (p.creatures.some(c => c.sick)) return 'New creatures can block, but must wait until your next turn to attack. End your turn when ready.';
      return 'End your turn when you’re done. You’ll untap your cards and draw at the start of your next turn.';
    }
    function blockers() {
      const attacks = s.attackers.map(find);
      // Number the attacking copies so two creatures with the same name can be distinguished.
      return '<div class="jb-match">' + attacks.map((a, i) => `<div><b>#${i + 1} ${esc(cardLabel(a))}</b>
        ${def(a).flying ? ' · Flying' : ''}</div>`).join('') + '</div>' +
        s.players[0].creatures.map(c => {
          const choices = attacks.map((a, i) => E.canBlock(s, c.id, a.id)
            ? `<option value="${a.id}" ${s.blocks[c.id] === a.id ? 'selected' : ''}>Block #${i + 1} · ${esc(cardLabel(a))}</option>` : '').join('');
          return `<label class="jb-block">${esc(cardLabel(c))}
            ${choices ? `<select data-block="${c.id}"><option value="">Don’t block</option>${choices}</select>`
            : '<small>' + (c.tapped ? 'Tapped' : 'Cannot block flying') + '</small>'}</label>`;
        }).join('') + (!s.players[0].creatures.length ? '<p>No creatures to block with.</p>' : '');
    }
    function preview() {
      const result = E.preview(s), defender = s.players[1 - s.active];
      return result.rows.map(row => {
        const body = id => {
          const hit = row.hits[id];
          return esc(cardLabel(find(id))) + (hit ? ' · takes ' + hit : '') + (row.dead.includes(id) ? ' <em>and dies</em>' : '');
        };
        return `<div class="jb-match" data-attack="${row.attacker}"><b>${body(row.attacker)}</b><div>${row.blockers.length
          ? 'Blocked by ' + row.blockers.map(body).join(' + ') : 'Unblocked · ' + row.damage + ' damage'}</div></div>`;
      }).join('') + `<p class="jb-result">${s.active ? 'Your life' : 'Bot life'} · ${defender.life} → ${defender.life - result.damage}</p>`;
    }
    function controls() {
      let title = '', detail = '', actions = '';
      if (pending) {
        const c = find(pending.id), d = def(c), land = d.type === 'land';
        const needsTarget = targets().length && !pending.target;
        const valid = land || E.payment(s.players[0], c, planned());
        title = land ? 'Play land?' : 'Confirm cast';
        detail = `<div class="jb-spell"><strong>${esc(c.name)}</strong> ${cost(d)}</div>`;
        if (d.text) detail += '<p>' + esc(d.text) + '</p>';
        if (needsTarget) detail += '<p>Choose a highlighted target.</p>';
        if (pending.target) detail += '<p>Target · ' + esc(cardLabel(find(pending.target))) + '</p>';
        if (!land) {
          const paid = planned().map(id => find(id).name);
          detail += `<div class="jb-pay">
            <button data-do="auto" aria-pressed="${!pending.manual}">Auto-pay</button>
            <button data-do="manual" aria-pressed="${!!pending.manual}">Manual</button></div>
            <p>${pending.manual ? 'Select ready lands on your battlefield.' : 'Double-click the card to confirm payment.'}</p>
            <strong>${paid.length} / ${pending.auto.length} · ${esc(paid.join(', ') || 'Choose lands')}</strong>`;
          if (!valid && paid.length === pending.auto.length) detail += '<p role="alert">Choose a land that produces ' + colors[d.color].toLowerCase() + ' mana.</p>';
        }
        actions = button('cast', land ? 'Play land' : 'Cast spell', true, !valid || needsTarget) + button('cancel', 'Cancel');
      } else if (isMain()) {
        title = s.phase === 'main' ? 'Your turn' : 'After combat';
        const canAttack = s.phase === 'main' && ready().length > 0;
        if (s.phase === 'main') actions += button('attack', 'Attack', canAttack, !canAttack);
        actions += button('end', 'End turn', !canAttack);
        detail = s.players[0].landPlayed ? 'Land played this turn' :
          s.players[0].hand.some(c => def(c).type === 'land') ? 'You may play one land' : 'No land in hand';
      } else if (s.phase === 'discard') {
        title = 'Discard to seven';
        detail = 'Choose ' + (s.players[0].hand.length - 7) + ' more from your hand.';
      } else if (s.phase === 'attack') {
        title = 'Choose attackers';
        detail = s.attackers.length + ' selected · Select a creature to add or remove it.';
        actions = button('confirm', 'Send attackers', true, !s.attackers.length) + button('cancel', 'Back');
      } else if (s.phase === 'block') {
        title = 'Bot attacks';
        detail = blockers();
        actions = button('confirm', 'Preview damage', true);
      } else if (s.phase === 'preview') {
        title = s.active ? 'Incoming damage' : Object.keys(s.blocks).length ? 'Bot’s blocks' : 'No blocks';
        detail = preview();
        actions = button('resolve', 'Resolve damage', true) + (s.active ? button('cancel', 'Change blocks') : '');
      } else if (s.phase === 'over') {
        title = s.winner === 0 ? 'You win!' : 'Bot wins';
        detail = esc(s.log.at(-1));
        actions = button('again', 'Play again', true) + button('leave', 'Back to Jumpstart');
      } else {
        title = 'Bot’s turn';
        detail = esc(s.log.at(-1));
      }
      const tip = help();
      return `<section class="jb-actions" aria-live="polite"><span class="jb-kicker">Turn ${s.turn}</span><h2>${title}</h2>
        <div class="jb-detail">${detail}</div>
        ${error ? '<div role="alert">' + esc(error) + '</div>' : ''}
        <div class="jb-buttons">${actions}</div>
        ${tip ? '<p class="jb-tip">' + esc(tip) + '</p>' : ''}</section>`;
    }
    function inspect(id) {
      const c = find(id);
      if (!c) return;
      inspecting = id;
      const d = def(c);
      const text = d.type === 'land' ? 'Produces one ' + colors[d.color].toLowerCase() + ' mana.'
        : d.flying ? 'Flying. Only other flyers in these packs can block it.' : d.text || 'This creature has no extra abilities.';
      const zoom = dialog.querySelector('.jb-zoom');
      if (zoom.src !== d.img) zoom.src = d.img;
      dialog.querySelector('.jb-inspect').innerHTML = `<strong>${esc(c.name)}</strong> · ${esc(text)}${c.sick ? ' New this turn.' : ''}`;
    }
    function render() {
      clearTimeout(timer);
      CTJumpArrows.clear(dialog);
      CTJumpMotion.clear(dialog);
      const focusId = dialog.querySelector(':focus')?.dataset.card;
      const scroll = dialog.querySelector('aside')?.scrollTop || 0;
      const log = dialog.querySelector('.jb-log')?.open ?? (innerWidth > 900);
      dialog.dataset.phase = s.phase;
      dialog.querySelector('.jb-top').innerHTML = `<div class="tb-left"><img class="tb-logo" src="assets/icon-256.png" width="30" height="30" alt="">
        <span class="brand">Commander Table</span><strong class="room">Jumpstart</strong><span class="pill">${s.guided ? 'My first game' : 'Practice vs bot'}</span></div>
        <strong class="jb-turn">Turn ${s.turn} · ${s.phase === 'over' ? 'Game over' : s.active ? 'Bot’s turn' : 'Your turn'}</strong>
        <div class="viewsw" aria-label="Table layout">
          <button data-layout="side" class="${view === 'side' ? 'on' : ''}" aria-pressed="${view === 'side'}" title="Sidebar — bot on the right">▥ Sidebar</button>
          <button data-layout="top" class="${view === 'top' ? 'on' : ''}" aria-pressed="${view === 'top'}" title="Bot above your board">▤ Top</button>
        </div>
        <label><input type="checkbox" id="jbTips" ${hints ? 'checked' : ''}> Tips</label>
        ${button('leave', s.phase === 'over' ? 'Leave' : 'Pause & leave')}`;
      drawTable();
      dialog.querySelector('aside').innerHTML = `${controls()}
            <img class="jb-zoom" alt="">
            <div class="jb-inspect"></div>
            <div class="jb-help"><b>Click</b> review · <b>Double-click</b> play/cast · <b>Drag</b> move cards</div>
            <details class="jb-log" ${log ? 'open' : ''}><summary class="side-h">Game log</summary>
              ${s.log.slice(-60).reverse().map(line => '<div>' + esc(line) + '</div>').join('')}
            </details>`;
      if (s.phase === 'block' && dialog.querySelector('[data-block]')) dialog.querySelector('aside').scrollTop = scroll;
      if (s.players[0].library.length) dialog.querySelector('.jb-hand .jb-library').style.cssText = back;
      if (s.players[1].library.length) dialog.querySelector('.jb-side1 .jb-library').style.cssText = CTAppearance.cardBackStyle('ruby-sigil');
      const field = dialog.querySelector('.jb-side0 .jb-cards');
      for (const [id, point] of positions) {
        const card = field.querySelector('[data-card="' + id + '"]');
        if (card) {
          card.style.left = point.x + '%';
          card.style.top = point.y + '%';
          card.classList.add('jb-placed');
        }
      }
      if (pending) inspect(pending.id);
      else if (inspecting) inspect(inspecting);
      if (focusId) dialog.querySelector('[data-card="' + focusId + '"]')?.focus({ preventScroll: true });
      if (dialog.open && s.attackers.length) CTJumpArrows.draw(dialog, s);
      if (s.phase === 'bot') timer = setTimeout(() => act({ type: 'step' }), 650);
    }
    async function act(action) {
      if (dialog.querySelector('.jb-layout').inert) return;
      if (action.type === 'resolve' && s.phase === 'preview') {
        CTJumpArrows.clear(dialog);
        const motion = CTJumpMotion.strike(dialog, 1 - s.active, E.preview(s), s.players[1 - s.active].life);
        if (motion) {
          dialog.querySelector('.jb-layout').inert = true;
          dialog.querySelector('#jbTips').disabled = true;
          if (!await motion) return;
          dialog.querySelector('.jb-layout').inert = false;
        }
      }
      const before = CTJumpMotion.capture(dialog, s);
      error = E.act(s, action);
      if (!error) {
        if (pending?.point) positions.set(pending.id, pending.point);
        pending = null;
      }
      render();
      if (innerWidth <= 900 && action.type !== 'block' && (error || pending || ['block', 'preview', 'over', 'discard'].includes(s.phase))) dialog.scrollTop = 0;
      if (!error) CTJumpMotion.play(dialog, s, before);
    }
    function leave() {
      clearTimeout(timer);
      CTJumpArrows.clear(dialog);
      CTJumpMotion.clear(dialog);
      paused = s.phase === 'over' ? null : { state: s, hints, positions, landOrder, view };
      returnTable();
      dialog.close();
      dialog.remove();
      onClose();
    }
    // Keep the text, cost and stats playable when the card image is offline.
    dialog.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.hidden = true; }, true);
    dialog.addEventListener('load', e => {
      if (e.target.classList?.contains('jb-face')) {
        const node = e.target.closest('button');
        if (!node?.dataset.card) return;
        loadedFaces.add(find(+node.dataset.card).name);
        node.classList.add('jb-loaded');
      }
      if (e.target.classList?.contains('jb-zoom')) e.target.hidden = false;
    }, true);
    function cancelCast() {
      pending = null;
      error = '';
      render();
    }
    dialog.addEventListener('cancel', e => { e.preventDefault(); pending ? cancelCast() : leave(); });
    dialog.addEventListener('change', e => {
      if (e.target.id === 'jbTips') { hints = e.target.checked; render(); }
      if (e.target.dataset.block) act({ type: 'block', id: +e.target.dataset.block, target: +e.target.value || null });
    });
    dialog.addEventListener('pointerdown', e => {
      suppressClick = false;
      const node = e.target.closest('.jb-card, .jb-side0 .jb-land');
      if (e.button !== 0 || !node || !isMain() || pending ||
          !node.closest('.jb-hand, .jb-side0')) return;
      drag = { pointer: e.pointerId, node, x: e.clientX, y: e.clientY };
    });
    dialog.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.pointer) return;
      if (!drag.ghost) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
        const bounds = drag.node.getBoundingClientRect();
        drag.offsetX = drag.x - bounds.left;
        drag.offsetY = drag.y - bounds.top;
        drag.ghost = drag.node.cloneNode(true);
        drag.ghost.classList.add('card', 'ghost');
        drag.ghost.removeAttribute('data-card');
        drag.ghost.style.width = bounds.width + 'px';
        drag.ghost.style.height = bounds.height + 'px';
        drag.ghost.tabIndex = -1;
        drag.ghost.setAttribute('aria-hidden', 'true');
        dialog.append(drag.ghost);
        drag.node.classList.add('jb-drag-source');
        dialog.setPointerCapture(e.pointerId);
      }
      drag.ghost.style.left = (e.clientX - drag.offsetX) + 'px';
      drag.ghost.style.top = (e.clientY - drag.offsetY) + 'px';
    });
    function finishDrag(e) {
      if (!drag || e.pointerId !== drag.pointer) return;
      const { ghost, node } = drag;
      drag = null;
      if (!ghost) return;
      ghost.remove();
      node.classList.remove('jb-drag-source');
      suppressClick = true;
      if (e.type !== 'pointerup') return;
      const field = dialog.querySelector('.jb-side0 .jb-cards');
      if (!document.elementFromPoint(e.clientX, e.clientY)?.closest('.jb-side0')) return;
      const id = +node.dataset.card;
      const rect = field.getBoundingClientRect();
      if (node.classList.contains('jb-land')) {
        const row = node.parentElement;
        const lands = [...row.children].filter(land => land !== node)
          .sort((a, b) => (landOrder.get(+a.dataset.card) || 0) - (landOrder.get(+b.dataset.card) || 0));
        const index = lands.findIndex(land => {
          const bounds = land.getBoundingClientRect();
          return e.clientY < bounds.top || (e.clientY <= bounds.bottom && e.clientX < bounds.left + bounds.width / 2);
        });
        lands.splice(index < 0 ? lands.length : index, 0, node);
        lands.forEach((land, i) => landOrder.set(+land.dataset.card, i - lands.length));
        return render();
      }
      const clamp = n => Math.max(8, Math.min(92, n));
      const point = { x: clamp(100 * (e.clientX - rect.left) / rect.width),
        y: clamp(100 * (e.clientY - rect.top) / rect.height) };
      if (node.closest('.jb-hand')) return selectHandCard(id, point);
      positions.set(id, point);
      render();
    }
    dialog.addEventListener('pointerup', finishDrag);
    dialog.addEventListener('pointercancel', finishDrag);
    function selectHandCard(id, point) {
      error = E.playable(s, id);
      if (!error) {
        const c = find(id);
        pending = { id, point: def(c).type === 'creature' ? point : null,
          auto: E.payment(s.players[0], c).map(l => l.id), manual: null, target: null };
        inspecting = id;
      }
      if (innerWidth <= 900) dialog.scrollTop = 0;
      render();
    }
    // render() replaces the clicked node. Match the two clicks by instance
    // instead of relying on a dblclick event on a now detached element.
    let lastClick;
    function confirmPlay() {
      if (dialog.querySelector('[data-do="cast"]:enabled')) {
        lastClick = null;
        return act({ type: 'play', id: pending.id, target: pending.target, lands: planned() });
      }
    }
    dialog.addEventListener('click', e => {
      if (suppressClick) { suppressClick = false; return; }
      const b = e.target.closest('button');
      if (!b) return;
      const type = b.dataset.do;
      const key = b.dataset.card || type || b.dataset.layout;
      const twice = e.detail && lastClick && lastClick.key === key && e.timeStamp - lastClick.time < 500;
      lastClick = e.detail && !twice ? { key, time: e.timeStamp } : null;
      if (pending && twice && (key === String(pending.id) || key === String(pending.target) ||
          key === 'auto' || pending.manual?.includes(Number(key)))) {
        if (dialog.querySelector('[data-do="cast"]:enabled')) return confirmPlay();
        // A targeted spell still requires a deliberate target choice.
        if (key === String(pending.id) && !targets().includes(pending.id)) return;
      }
      if (type === 'leave') return leave();
      if (b.dataset.layout) {
        if (dialog.querySelector('.jb-layout').inert) return;
        view = b.dataset.layout;
        return render();
      }
      if (type === 'again') {
        positions.clear();
        landOrder.clear();
        s = E.create({ packs: s.players[0].packs, guided: s.guided });
        error = ''; inspecting = null;
        return render();
      }
      if (pending && type === 'cancel') return cancelCast();
      if (pending && (type === 'auto' || type === 'manual')) {
        pending.manual = type === 'manual' ? [] : null;
        error = '';
        return render();
      }
      if (pending && type === 'cast') return confirmPlay();
      if (type) return act({ type });
      const id = +b.dataset.card;
      inspect(id);
      if (pending) {
        if (b.classList.contains('jb-land')) return chooseLand(id);
        if (targets().includes(id)) {
          pending.target = id;
          error = '';
        } else if (pending.id !== id) error = 'Confirm or cancel the selected card first.';
      } else if (s.phase === 'discard') {
        return act({ type: 'discard', id });
      } else if (s.phase === 'attack') {
        return act({ type: 'toggle', id });
      } else if (isMain() && s.players[0].hand.some(c => c.id === id)) {
        return selectHandCard(id);
      } else return;
      render();
    });
    for (const event of ['mouseover', 'focusin']) dialog.addEventListener(event, e => {
      const id = e.target.closest('[data-card]')?.dataset.card;
      if (id && !pending) inspect(+id);
    });
    try {
      render();
      dialog.showModal();
    } catch (err) {
      clearTimeout(timer);
      returnTable();
      dialog.remove();
      throw err;
    }
    if (s.attackers.length) CTJumpArrows.draw(dialog, s);
  }
  window.CTJumpPractice = { open, paused: () => !!paused };
})();
