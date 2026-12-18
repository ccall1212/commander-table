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
    const positions = saved?.positions || new Map();
    const landOrder = saved?.landOrder || new Map();
    let drag = null, suppressClick = false;
    let timer, targetSpell = null, error = '', inspecting = null;
    const prefs = CTAppearance.getPrefs(), custom = CTAppearance.getCustom();
    const mat = CTAppearance.boardBackgroundStyle(custom.backgroundActive ? 'custom-local' : prefs.background);
    const botMat = CTAppearance.boardBackgroundStyle('into-nature');
    const back = CTAppearance.cardBackStyle(custom.cardBackActive ? 'custom-local' : prefs.cardBack);
    const dialog = document.createElement('dialog');
    dialog.id = 'jumpDuel';
    dialog.setAttribute('aria-label', 'Jumpstart bot game');
    document.body.append(dialog);
    const find = id => s.players.flatMap(p => [...p.creatures, ...p.hand, ...p.lands, ...p.graveyard]).find(c => c.id === id);
    const ready = () => s.players[0].creatures.filter(c => E.canAttack(s, c.id));
    const isMain = () => s.phase === 'main' || s.phase === 'second';
    const targets = () => targetSpell ? E.targets(s, targetSpell) : [];
    const cardLabel = c => c.name + ' ' + pt(c);
    function card(c, hand) {
      const d = def(c), human = s.players[0].creatures.includes(c);
      const chosen = s.attackers.includes(c.id), blocked = s.blocks[c.id];
      const available = targetSpell ? targets().includes(c.id)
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
      if (targetSpell === c.id) tags.push(available ? 'Target itself' : 'Casting');
      const status = tags.join(' · ');

      const label = [c.name, d.text, status].filter(Boolean).join(' · ');
      return `<button class="jb-card${c.tapped ? ' jb-tapped' : ''}${available ? ' jb-ready' : ''}${chosen || blocked ? ' jb-chosen' : ''}"
        data-card="${c.id}" type="button" title="${esc(label)}"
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
      const landTypes = [...new Set(p.lands.map(c => c.name))];
      const mana = landTypes.map(name => {
        const group = p.lands.filter(c => c.name === name);
        return `<span><i class="jb-pip jb-${colors[cards[name].color]}">${cards[name].color}</i> ${esc(name)} ${group.filter(c => !c.tapped).length}/${group.length}</span>`;
      }).join('');
      const lands = p.lands.map(c => {
        const art = def(c).img;
        const label = c.name + (c.tapped ? ' · Tapped' : ' · Ready');
        return `<span data-card="${c.id}" class="jb-land${c.tapped ? ' jb-spent' : ''}" role="img" title="${esc(label)}" aria-label="${esc(label)}"
          style="background-image:url('${esc(art)}');order:${side ? 0 : landOrder.get(c.id) || 0}"><i class="jb-pip jb-${colors[def(c).color]}">${def(c).color}</i></span>`;
      }).join('');
      return `<section class="jb-player jb-side${side}" aria-label="${side ? 'Bot' : 'Your'} battlefield">
        <div class="jb-playerbar">
          <b class="jb-life" aria-label="${p.life} life">♥ ${p.life}</b>
          <div><strong>${side ? 'Bot' : 'You'}</strong> · ${esc(names(p))}</div>
          <div class="jb-mana">${mana ? 'Ready ' + mana : 'No lands yet'}</div>
          <div class="jb-counts">Hand ${p.hand.length} · Library ${p.library.length} · Graveyard ${p.graveyard.length}</div>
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
      if (targetSpell) return 'Pick a highlighted creature. The spell will resolve right away.';
      if (s.phase === 'discard') return 'You can keep up to seven cards at the end of your turn. Choose one to put in your graveyard.';
      if (s.phase === 'block' && !s.players[0].creatures.some(c => s.attackers.some(id => E.canBlock(s, c.id, id)))) return 'No legal blocks this time. Preview the attack to see how much life you’ll lose.';
      if (s.phase === 'block') return 'Use the menus for your creatures to block. Several creatures can block one attacker. A new creature can block.';
      if (s.phase === 'preview' && E.preview(s).rows.some(r => r.blockers.length > 1)) return 'The blockers hit together. The attacker deals damage to the blocker with the least remaining toughness first. That blocked attacker deals no damage to the player.';
      if (s.phase === 'preview' && !Object.keys(s.blocks).length) return 'No blockers. Each attacker deals its power (the first number) to the defending player.';
      if (s.phase === 'preview') return 'Creatures deal damage to each other at the same time. Unblocked creatures hit the defending player. Damage on survivors clears at the end of the turn.';
      if (s.phase === 'attack') return 'Choose any ready creatures. Attacking taps them, so they won’t be able to block on the bot’s turn.';
      if (s.phase === 'bot') return 'Watch the bot play. If it attacks, you’ll get to choose blockers.';
      if (s.phase === 'over') return '';
      if (!p.landPlayed && p.hand.some(c => def(c).type === 'land')) {
        const land = p.hand.find(c => def(c).type === 'land' && p.hand.some(spell => def(spell).cost === def(c).color)) || p.hand.find(c => def(c).type === 'land');
        const spell = p.hand.find(c => def(c).cost === def(land).color);
        if (s.turn === 1 && spell) return 'Select ' + land.name + ' in your hand. It supplies the mana for ' + spell.name + '. We tap the land for you.';
        return 'Play one land from your hand. Each land pays for one mana of its color. We tap lands for you.';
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
        return `<div class="jb-match"><b>${body(row.attacker)}</b><div>${row.blockers.length
          ? 'Blocked by ' + row.blockers.map(body).join(' + ') : 'Unblocked · ' + row.damage + ' damage'}</div></div>`;
      }).join('') + `<p class="jb-result">${s.active ? 'Your life' : 'Bot life'} · ${defender.life} → ${defender.life - result.damage}</p>`;
    }
    function controls() {
      let title = '', detail = '', actions = '';
      if (targetSpell) {
        title = 'Choose a target';
        detail = esc(find(targetSpell).name + ' · ' + def(find(targetSpell)).text);
        actions = button('cancel', 'Cancel');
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
      const focusId = dialog.querySelector(':focus')?.dataset.card;
      const scroll = dialog.querySelector('aside')?.scrollTop || 0;
      const log = dialog.querySelector('.jb-log')?.open ?? (innerWidth > 900);
      dialog.dataset.phase = s.phase;
      dialog.innerHTML = `<header class="jb-top"><div class="tb-left"><img class="tb-logo" src="assets/icon-256.png" width="30" height="30" alt="">
        <span class="brand">Commander Table</span><strong>Jumpstart</strong><span class="pill">${s.guided ? 'My first game' : 'Practice vs bot'}</span></div>
        <strong class="jb-turn">Turn ${s.turn} · ${s.phase === 'over' ? 'Game over' : s.active ? 'Bot’s turn' : 'Your turn'}</strong>
        <label><input type="checkbox" id="jbTips" ${hints ? 'checked' : ''}> Tips</label>
        ${button('leave', s.phase === 'over' ? 'Leave' : 'Pause & leave')}</header>
        <div class="jb-layout">
          <main class="jb-table">${player(1)}${player(0)}
            <section class="jb-hand"><div class="jb-held"><h3>Your hand <span>· ${s.players[0].hand.length}</span></h3>
              <div class="jb-cards">${s.players[0].hand.map(c => card(c, true)).join('') || '<span class="jb-empty">Empty hand</span>'}</div></div>${piles(s.players[0])}
            </section>
          </main>
          <aside>${controls()}
            <img class="jb-zoom" alt="">
            <div class="jb-inspect">Click or drag a hand card to play it. Drag creatures to arrange your battlefield.</div>
            <details class="jb-log" ${log ? 'open' : ''}><summary>Game log</summary>
              ${s.log.slice(-60).reverse().map(line => '<div>' + esc(line) + '</div>').join('')}
            </details>
          </aside>
        </div>`;
      if (s.phase === 'block' && dialog.querySelector('[data-block]')) dialog.querySelector('aside').scrollTop = scroll;
      dialog.querySelector('.jb-side0').style.cssText = mat;
      dialog.querySelector('.jb-side1').style.cssText = botMat;
      if (s.players[0].library.length) dialog.querySelector('.jb-library').style.cssText = back;
      const field = dialog.querySelector('.jb-side0 .jb-cards');
      for (const [id, point] of positions) {
        const card = field.querySelector('[data-card="' + id + '"]');
        if (card) {
          card.style.left = point.x + '%';
          card.style.top = point.y + '%';
          card.classList.add('jb-placed');
        }
      }
      if (inspecting) inspect(inspecting);
      if (focusId) dialog.querySelector('[data-card="' + focusId + '"]')?.focus({ preventScroll: true });
      if (s.phase === 'bot') timer = setTimeout(() => act({ type: 'step' }), 1000);
    }
    function act(action) {
      if (action.type === 'cancel' && targetSpell) { targetSpell = null; error = ''; }
      else {
        error = E.act(s, action);
        if (!error) targetSpell = null;
      }
      render();
      if (innerWidth <= 900 && action.type !== 'block' && (error || targetSpell || ['block', 'preview', 'over', 'discard'].includes(s.phase))) dialog.scrollTop = 0;
    }
    function leave() {
      clearTimeout(timer);
      paused = s.phase === 'over' ? null : { state: s, hints, positions, landOrder };
      dialog.close();
      dialog.remove();
      onClose();
    }
    // Keep the text, cost and stats playable when the card image is offline.
    dialog.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.hidden = true; }, true);
    dialog.addEventListener('load', e => {
      if (e.target.classList?.contains('jb-face')) e.target.closest('button').classList.add('jb-loaded');
      if (e.target.classList?.contains('jb-zoom')) e.target.hidden = false;
    }, true);
    dialog.addEventListener('cancel', e => { e.preventDefault(); leave(); });
    dialog.addEventListener('change', e => {
      if (e.target.id === 'jbTips') { hints = e.target.checked; render(); }
      if (e.target.dataset.block) act({ type: 'block', id: +e.target.dataset.block, target: +e.target.value || null });
    });
    dialog.addEventListener('pointerdown', e => {
      suppressClick = false;
      const node = e.target.closest('.jb-card, .jb-side0 .jb-land');
      if (e.button !== 0 || !node || !isMain() || targetSpell ||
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
      if (!node.closest('.jb-hand') || (def(find(id)).type === 'creature' && !E.playable(s, id))) {
        positions.set(id, { x: clamp(100 * (e.clientX - rect.left) / rect.width),
          y: clamp(100 * (e.clientY - rect.top) / rect.height) });
      }
      if (node.closest('.jb-hand')) selectHandCard(id);
      else render();
    }
    dialog.addEventListener('pointerup', finishDrag);
    dialog.addEventListener('pointercancel', finishDrag);
    function selectHandCard(id) {
      error = E.playable(s, id);
      if (!error && !E.targets(s, id).length) return act({ type: 'play', id });
      if (!error) targetSpell = id;
      if (innerWidth <= 900) dialog.scrollTop = 0;
      render();
    }
    dialog.addEventListener('click', e => {
      if (suppressClick) { suppressClick = false; return; }
      const b = e.target.closest('button');
      if (!b) return;
      const type = b.dataset.do;
      if (type === 'leave') return leave();
      if (type === 'again') {
        positions.clear();
        landOrder.clear();
        s = E.create({ packs: s.players[0].packs, guided: s.guided });
        error = ''; inspecting = null;
        return render();
      }
      if (type) return act({ type });
      const id = +b.dataset.card;
      inspect(id);
      if (targetSpell) {
        if (targets().includes(id)) return act({ type: 'play', id: targetSpell, target: id });
        error = 'Choose a highlighted target or cancel.';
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
      if (id) inspect(+id);
    });
    render();
    dialog.showModal();
  }
  window.CTJumpPractice = { open, paused: () => !!paused };
})();
