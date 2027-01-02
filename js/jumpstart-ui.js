/* Jumpstart uses the existing widgets and art service. Its table and saved
 * decks live in the standalone Jumpstart page. */
(function (root) {
  'use strict';

  const SETS = { LEARN: 'Teaching packs', easy: 'Beginner picks', J25: 'Foundations', J22: 'Jumpstart 2022' };
  const PROGRESS = 'ct.jumpstart.practice.v1';
  const STARTER_COVERS = { white: 'Serra Angel', black: 'Vampire Nighthawk', green: 'Colossal Dreadmaw', red: 'Volcanic Dragon', blue: 'Cloudkin Seer' };
  const byId = list => new Map(list.map(l => [l.id, l]));
  const uniq = list => [...new Set(list)];
  const $ = (el, selector) => el.querySelector(selector);
  const abilities = name => CTJumpIndex[name]?.abilities || [];
  const packSkills = p => uniq([...(p.lessons || CTJumpLessons.picks[p.id]?.lessons || []), ...p.cards.flatMap(c => abilities(c[1]))]);
  const packLabel = p => p.theme + (p.set === 'LEARN' ? '' : ' (' + p.variant + ')');
  const pairCode = packs => packs.map(p => p.id).join('+');
  const packColors = packs => [...'WUBRG'].filter(c => packs.some(p => p.colors.includes(c))).join('');

  function create({ esc, store, colors, icon, gems, artById, cardImgById, startLearning, begin, ensurePackDeck, roomCodeFrom, jumpRoom, setJumpHelp, restartLesson }) {
    const { lessons, picks, starters } = CTJumpLessons;
    const skills = byId(lessons);
    const { terms, term, rich, colors: plans } = CTGlossary;
    const colorLine = () => `<div class="js-colors">${Object.entries(plans).map(([c, [color, a, b]]) =>
      `<div><b>${gems(c)} ${term(color.toLowerCase())}</b><span>${term(a.toLowerCase())} · ${term(b.toLowerCase())}</span></div>`).join('')}</div>`;
    // Put the three introductory combat examples in the first row.
    const intro = ['learn_watch', 'learn_venom', 'learn_stampede', 'learn_canopy', 'learn_rush', 'learn_wings'];
    const rank = p => intro.includes(p.id) ? intro.indexOf(p.id) : intro.length;
    const offered = CTTeachingPacks.slice().sort((a, b) => rank(a) - rank(b)).concat(CTJumpstart.filter(p => p.set === 'J25' || p.set === 'J22'));
    const packs = byId(offered);
    const colorText = ci => [...ci].map(c => colors[c]).join(' / ') || 'Colorless';
    const cardImage = (name, full) => {
      const id = CTJumpIndex[name]?.id, url = full ? cardImgById(id) : artById(id);
      return url ? `<img src="${esc(url)}" loading="lazy" decoding="async" alt="">` : '';
    };
    const cover = p => p.cover || lessons.find(l => l.pack === p.id)?.example ||
      p.cards.find(c => abilities(c[1]).length)?.[1] || p.cards.find(c => CTJumpIndex[c[1]]?.kind === 'creature')?.[1] || p.cards[0][1];
    const chip = id => `<span class="js-ability" data-skill-icon="${esc(id)}">${icon(id)}${esc(skills.get(id).name)}</span>`;
    const skillButtons = ids => ids.map(id => `<button type="button" data-study="${id}">${chip(id)}</button>`).join('');
    const progress = () => {
      const stored = store.get(PROGRESS, []);
      return new Set(Array.isArray(stored) ? stored.filter(id => skills.has(id)) : []);
    };
    function modal(title, cls, html, onClose) {
      const m = UI.modal({ title, className: 'jump-window ' + cls, html, onClose });
      // When offline the local backdrop, names, costs and abilities remain legible.
      m.el.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.hidden = true; }, true);
      return m;
    }

    const helpMenu = (id, mode, guided = true) => `<label class="learn-tips">Help
      <select id="${id}">${guided ? '<option value="guided">Guided lesson · solo</option>' : ''}
        <option value="hints"${mode === 'hints' ? ' selected' : ''}>Light hints</option>
        <option value="free"${mode === 'free' ? ' selected' : ''}>Free play</option></select></label>`;
    function helpSummary(mode) {
      if (mode === 'guided') return 'Follow highlighted moves in solo play. With friends, you get light hints.';
      if (mode === 'hints') return 'Play at your pace with reminders for draws, lands and new creatures.';
      return 'No prompts. You can still open the guide at any time.';
    }
    function lobby() {
      const tile = d => {
        const item = starters[d.id];
        return `<article class="js-starter">
          <button type="button" class="learn-deck" data-starter="${d.id}">
            <span class="js-art">${cardImage(STARTER_COVERS[d.id])}</span>
            <span class="ld-name">${gems(d.color)} ${colors[d.color]}${d.id === 'white' ? '<small>Start here</small>' : ''}</span>
            <span class="ld-blurb">${esc(item.blurb)}</span>
            <span class="js-tags">${item.lessons.slice(0, 2).map(chip).join('')}</span>
          </button>
          <div class="js-styles">Learn about ${plans[d.color].slice(1).map(x => term(x.toLowerCase())).join(' · ')}</div>
          <button type="button" data-list="${d.id}">View 30 cards</button>
        </article>`;
      };
      const m = modal('Learn to play', 'jump-lobby', `<div class="learn-area">
        <div class="js-heading"><h3><span class="step">1</span> Choose a starter deck</h3>
          ${helpMenu('learnTips', 'guided')}</div>
        <p>Choose a color to play against a stand-in who passes each turn. Hover over underlined words or tap to pin a definition.</p>
        <div class="learn-decks">${CTStarterDecks.map(tile).join('')}</div>
        <div class="js-heading"><h3><span class="step">2</span> Practice creature abilities</h3>
          <span class="js-progress">${progress().size} of ${lessons.length} practiced</span></div>
        <div class="js-chips">${skillButtons(lessons.map(l => l.id))}</div>
        <div class="js-next js-frame"><div><h3><span class="step">3</span> Play Jumpstart</h3>
          <p>Shuffle two 20-card packs together. Practice solo or play a friend, each with 20 life.</p></div>
          <button type="button" id="learnJump" class="primary">Build a Jumpstart deck</button></div>
        <p class="muted small">Practice decks stay out of Saved decks. The first card lookup needs an internet connection.</p></div>`);
      m.el.onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        const { starter, study, list } = b.dataset, tips = $(m.el, '#learnTips').value;
        if (starter) { m.close(); startLearning(CTStarterDecks.find(d => d.id === starter), tips); }
        if (study) guide({ id: study, onClose: () => { $(m.el, '.js-progress').textContent = progress().size + ' of ' + lessons.length + ' practiced'; } });
        if (list) { const d = CTStarterDecks.find(d => d.id === list); cardList(d.name, d.cards, starters[list].blurb); }
        if (b.id === 'learnJump') { m.close(); picker(tips); }
      };
    }

    // A real, keyboard- and touch-accessible list. Always use the original list,
    // never the shuffled library or anyone else's hidden cards.
    function cardList(title, cards, note = '') {
      const merged = new Map();
      for (const [qty, name] of cards) merged.set(name, (merged.get(name) || 0) + qty);
      const names = [...merged.keys()];
      const group = (kind, label) => {
        const rows = names.filter(n => (CTJumpIndex[n]?.kind || 'spell') === kind);
        if (!rows.length) return '';
        return `<h3 class="js-label">${label} · ${rows.reduce((n, k) => n + merged.get(k), 0)}</h3>` +
          rows.map(name => `<button type="button" class="js-row" data-card="${names.indexOf(name)}"><b>${merged.get(name)}</b>
            <span>${esc(name)}</span><small>${CTJumpMana.inline(esc(CTJumpIndex[name]?.cost || ''))}</small></button>`).join('');
      };
      const m = modal(title, 'jump-list', `${note ? `<p>${rich(note)}</p>` : ''}<div class="js-list">
        <div class="js-rows">${group('creature', 'Creatures')}${group('spell', 'Other spells')}${group('land', 'Lands')}</div>
        <aside aria-live="polite"></aside></div>`);
      const show = b => {
        if (!b || b.classList.contains('current')) return;
        $(m.el, '.current')?.classList.remove('current');
        b.classList.add('current');
        const name = names[b.dataset.card];
        $(m.el, 'aside').innerHTML = `<div class="js-card">${cardImage(name, true)}</div><strong>${esc(name)}</strong>
          <div class="js-chips">${skillButtons(abilities(name))}</div>`;
      };
      m.el.addEventListener('focusin', e => show(e.target.closest('[data-card]')));
      m.el.addEventListener('click', e => {
        show(e.target.closest('[data-card]'));
        const study = e.target.closest('[data-study]');
        if (study) guide({ id: study.dataset.study, names });
      });
      show($(m.el, '[data-card]'));
    }

    function picker(tips = 'guided') {
      let set = 'LEARN', chosen = [], busy = false;
      const join = document.querySelector('#joinIn'), name = document.querySelector('#nameIn');
      const room = roomCodeFrom(join.value);
      if (room && tips === 'guided') tips = 'hints';
      const m = modal('Build a Jumpstart deck', 'jump-builder', `<div class="pack-picker">
        <div class="js-browse">
          <div class="pack-sets" role="group" aria-label="Pack set">${Object.entries(SETS).map(([key, label]) =>
            `<button type="button" class="pack-set" data-set="${key}">${label}</button>`).join('')}</div>
          <div class="js-toolbar">
            <input type="search" id="packFind" placeholder="Theme, card or ability…" aria-label="Search packs by theme, card or ability" autocomplete="off">
            <select id="packColor" aria-label="Color"><option value="">All colors</option>${Object.entries(colors).map(([c, label]) => `<option value="${c}">${label}</option>`).join('')}</select>
            <button type="button" id="packRandom">Pick for me</button>
          </div>
          <div class="js-heading"><span class="js-label">How colors play</span><small>Hover for a definition · Tap to pin</small></div>
          ${colorLine()}
          <p class="js-set-note"></p>
          <div class="pack-grid" id="packGrid"></div>
        </div>
        <aside class="js-build js-frame">
          <h3>Your two packs</h3>
          <div class="js-slots"></div>
          <button type="button" id="packMatch" class="learn-link">Choose a first matchup</button>
          <div class="js-deck">
            <div id="packSummary" role="status"></div>
            <div class="js-chips"></div>
            <button type="button" id="packList">View deck</button>
          </div>
          <div class="js-start">
            ${helpMenu('packTips', tips)}<p id="helpSummary">${helpSummary(tips)}</p>
            <div class="js-practice">
              <button type="button" id="packUse" class="${room ? '' : 'primary'}">Practice solo<small></small></button>
              <a href="duel.html" class="vs-computer" id="packComputer">Play computer<small></small></a>
            </div>
            <input type="text" id="packName" aria-label="Player name" placeholder="Your name (optional)" maxlength="24" value="${esc(name.value)}">
            <button type="button" id="packPlay">Host a game</button>
            <div class="js-join"><input id="packRoom" autocomplete="off" placeholder="Room code" aria-label="Room code or invite link" value="${esc(room)}">
              <button type="button" id="packJoin" class="${room ? 'primary' : ''}">Join</button></div>
          </div>
          <div class="js-share">
            <div><span class="js-label">Pair code</span><button type="button" id="packCodeCopy" class="learn-link">Copy my code</button></div>
            <div><input id="packCode" placeholder="Paste a pair code" aria-label="Pair code from a friend" autocomplete="off" spellcheck="false"><button type="button" id="packCodeUse">Use code</button></div>
            <p>Pair codes copy decks. Room codes join games.</p>
          </div>
        </aside></div>`);
      const el = m.el, find = $(el, '#packFind'), color = $(el, '#packColor'), grid = $(el, '#packGrid');
      const sum = $(el, '#packSummary'), joinRoom = $(el, '#packRoom'), code = $(el, '#packCode');
      const selected = () => chosen.map(id => packs.get(id));
      const selection = () => {
        const current = selected(), full = current.length === 2;
        const local = $(el, '#packComputer');
        const teaching = full && current.every(p => p.set === 'LEARN');
        const mode = $(el, '#packTips').value;
        local.href = 'duel.html?help=' + mode + (teaching ? '&packs=' + encodeURIComponent(chosen.join(',')) : '');
        $(local, 'small').textContent = teaching ? 'Full duel · this deck' : current.some(p => p.set !== 'LEARN') ?
          'Pick teaching packs' : 'Teaching packs';
        $(el, '#packUse small').textContent = mode === 'guided' ? '3 guided turns' : 'Stand-in opponent';
        grid.querySelectorAll('.pack-tile').forEach(b => {
          const active = chosen.includes(b.dataset.pack);
          b.classList.toggle('on', active);
          b.setAttribute('aria-pressed', active);
        });
        $(el, '.js-slots').innerHTML = [0, 1].map(i => {
          const p = current[i];
          if (!p) return `<div class="js-slot empty"><span>${i + 1}</span> Choose a pack</div>`;
          return `<button type="button" class="js-slot" data-remove="${i}" aria-label="Remove ${esc(packLabel(p))}">
            <span class="js-art">${cardImage(cover(p))}</span><span>${esc(packLabel(p))}<small>${colorText(p.colors)} · ${SETS[p.set]}</small></span> ×</button>`;
        }).join('');
        sum.textContent = full ? `40 cards · ${current[0].lands + current[1].lands} lands · ${colorText(packColors(current))}` :
          current.length ? 'Pick 1 more pack' : 'Pick 2 packs to make a 40-card deck.';
        $(el, '.js-deck .js-chips').innerHTML = skillButtons(uniq(current.flatMap(packSkills)));
        $(el, '#packList').hidden = !current.length;
        $(el, '#packList').textContent = full ? 'View all 40 cards' : 'View 20 cards';
        for (const id of ['packUse', 'packPlay', 'packJoin', 'packCodeCopy']) $(el, '#' + id).disabled = !full || busy;
      };
      const tile = p => {
        const ids = packSkills(p);
        return `<article class="js-pack">
          <button type="button" class="pack-tile precon-tile" data-pack="${p.id}">
            <span class="dart js-art">${cardImage(cover(p))}</span>
            <span class="dtext"><span class="pn">${gems(p.colors)} ${esc(packLabel(p))}</span>
              <span class="pc">${ids.length ? ids.slice(0, 2).map(chip).join('') : colorText(p.colors)}</span>
            </span></button>
          <button type="button" data-list="${p.id}" aria-label="View cards in ${esc(packLabel(p))}"><span>${p.lands} lands</span>View cards ›</button>
        </article>`;
      };
      const filtered = () => {
        const words = find.value.toLowerCase().trim().split(/\s+/);
        return offered.filter(p => (set === 'easy' ? !!picks[p.id] : p.set === set) && p.colors.includes(color.value) &&
          words.every(w => [p.theme, colorText(p.colors), ...p.cards.map(c => c[1]), ...packSkills(p).map(id => skills.get(id).name)].join(' ').toLowerCase().includes(w)));
      };
      function paint() {
        const pool = filtered();
        $(el, '.js-set-note').innerHTML = rich(set === 'LEARN'
          ? 'Start here. Each teaching pack has 9 creatures, 3 other spells and 8 lands. Mix any two and start at 20 life.'
          : set === 'easy' ? 'Try these simpler packs from both sets. Choose a keyword in your deck to practice it.'
          : 'Each pack contains 20 cards, lands included. Numbers identify different versions of a theme.');
        el.querySelectorAll('.pack-set').forEach(b => { b.classList.toggle('on', b.dataset.set === set); b.setAttribute('aria-pressed', b.dataset.set === set); });
        grid.innerHTML = pool.length ? pool.map(tile).join('') :
          '<p class="js-empty">No packs found in this set. <button type="button" data-reset>Clear filters</button></p>';
        grid.scrollTop = 0;
        $(el, '#packRandom').disabled = pool.length < 2;
        selection();
      }
      function changeSet(next) {
        set = next;
        color.value = find.value = '';
        paint();
      }
      async function use(role) {
        if (busy || chosen.length !== 2) return;
        const rawRoom = joinRoom.value.trim();
        const targetRoom = /^[a-z0-9]{5}$/i.test(rawRoom) || /[?&#]join=/i.test(rawRoom) ? roomCodeFrom(rawRoom) : '';
        if (role === 'client' && !jumpRoom(targetRoom)) {
          UI.toast('Use a Jumpstart invite or a five-character code starting with the letter I.', { kind: 'warn' });
          joinRoom.focus(); return;
        }
        const current = selected(), mode = $(el, '#packTips').value;
        const help = role !== 'solo' && mode === 'guided' ? 'hints' : mode;
        busy = true;
        el.inert = true;
        sum.textContent = 'Getting your deck ready…';
        try {
          const deck = await ensurePackDeck(current, 'jumpstart:' + pairCode(current), Deck.packsName(current),
            (done, n) => { sum.textContent = `Looking up cards… ${done}/${n}`; });
          if (!el.isConnected) return;
          const typed = $(el, '#packName').value.trim();
          // The table uses matching names for seat recovery. Two new players
          // should never collide just because both left the name box empty.
          name.value = role !== 'solo' && (!typed || typed === 'Guest')
            ? 'Guest ' + Math.random().toString(36).slice(2, 8) : typed || 'Guest';
          if (role === 'client') join.value = targetRoom;
          m.close();
          await begin(role, { deck, help, learn: role === 'solo' });
        } catch (err) {
          UI.toast(err.message || 'Could not load your cards. Please try again.', { kind: 'error' });
        } finally {
          busy = false;
          if (el.isConnected) { el.inert = false; selection(); }
        }
      }
      el.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b || busy) return;
        const { pack, set: next, remove, list, study } = b.dataset;
        if (pack) {
          chosen = chosen.includes(pack) ? chosen.filter(x => x !== pack) : chosen.concat(pack).slice(-2);
          selection();
        } else if (remove != null) {
          chosen.splice(+remove, 1); selection();
          ($(el, '[data-remove]') || find).focus();
        } else if (next || b.hasAttribute('data-reset')) changeSet(next || set);
        else if (study) guide({ id: study, names: selected().flatMap(p => p.cards.map(c => c[1])) });
        else if (list) {
          const p = packs.get(list);
          cardList(packLabel(p), p.cards, p.blurb || picks[p.id]?.blurb);
        } else if (b.id === 'packList') cardList(Deck.packsName(selected()), selected().flatMap(p => p.cards));
      });
      $(el, '#packTips').onchange = e => { selection(); $(el, '#helpSummary').textContent = helpSummary(e.target.value); };
      // A mirror gives both seats the same cards. The second match keeps the
      // same costs and number of colors while giving the players different plans.
      $(el, '#packMatch').onclick = () => {
        const options = [
          ['learn_watch', 'learn_canopy', 'Both players', 'Both choose this deck to play the same cards. Compare flying with reach and deathtouch.'],
          ['learn_watch', 'learn_rush', 'Player one', 'Attack with haste and leave vigilant creatures ready to block.'],
          ['learn_fangs', 'learn_stampede', 'Player two', 'Gain life early, then push damage through with trample.']
        ];
        const match = modal('Choose a first matchup', 'jump-match', `<p>For identical decks, both choose the first option. For different decks, take one side each and swap after game one.</p>
          <div class="js-pairs">${options.map(([a,b,who,plan],i) => `<button data-pair="${i}">
            <span class="js-art">${cardImage(cover(packs.get(a)))}${cardImage(cover(packs.get(b)))}</span>
            <span class="js-label">${who}</span><strong>${esc(Deck.packsName([packs.get(a), packs.get(b)]))}</strong><span>${plan}</span></button>`).join('')}</div>
          <p>Each deck uses two colors, 16 lands, 18 creatures and 6 other spells. All teaching decks with the same number of colors have the same odds of an early creature. Their abilities differ, so the match can still swing either way.</p>`);
        match.el.onclick = e => {
          const row = e.target.closest('[data-pair]');
          if (!row) return;
          chosen = options[row.dataset.pair].slice(0, 2);
          match.close(); changeSet('LEARN');
        };
      };
      find.oninput = color.onchange = paint;
      $(el, '#packRandom').onclick = () => {
        const pool = filtered(), draw = items => items[Math.floor(Math.random() * items.length)];
        const a = draw(pool), other = pool.filter(p => p.theme !== a.theme);
        chosen = [a.id, draw(other.length ? other : pool.filter(p => p !== a)).id];
        selection();
      };
      $(el, '#packUse').onclick = () => use('solo');
      $(el, '#packPlay').onclick = () => use('host');
      $(el, '#packJoin').onclick = () => use('client');
      $(el, '#packCodeCopy').onclick = async () => {
        const value = pairCode(selected());
        try { await navigator.clipboard.writeText(value); UI.toast('Pair code copied. A friend can use it to play the same deck.'); }
        catch { code.value = value; code.select(); UI.toast('Copy the selected pair code.'); }
      };
      $(el, '#packCodeUse').onclick = () => {
        const ids = code.value.trim().toLowerCase().split('+').map(id => id.trim());
        if (ids.length !== 2 || !ids.every(id => packs.has(id)) || ids[0] === ids[1]) {
          UI.toast('Use two different pack IDs, such as angels1_j25+elves1_j25.', { kind: 'warn' }); return;
        }
        chosen = ids;
        changeSet(ids.every(id => picks[id]) ? 'easy' : packs.get(ids[0]).set);
      };
      code.onkeydown = e => { if (e.key === 'Enter') $(el, '#packCodeUse').click(); };
      joinRoom.onkeydown = e => { if (e.key === 'Enter') $(el, '#packJoin').click(); };
      paint();
    }

    function explain(def) {
      const mana = String(def.mana || '').split(' // ')[0], pt = String(def.pt || '').split('/');
      const cost = (mana.match(/\{[^}]+\}/g) || []).map(token => {
        const x = token.slice(1, -1);
        if (colors[x]) return 'one ' + colors[x].toLowerCase();
        if (x === 'C') return 'one colorless';
        if (/^\d+$/.test(x)) return x === '0' ? 'zero mana' : x + ' of any kind';
        return token;
      }).join(' plus ');
      modal('Explain this card', 'jump-explain', `<div class="js-battle">
        <aside><div class="js-card">${cardImage(def.name, true)}</div></aside>
        <div><h3>${esc(def.name)}</h3><p>${rich(def.type || '')}</p>
          ${cost ? `<p><b>Mana cost</b> ${rich(mana)} · ${rich(cost)}</p>` : ''}
          ${pt.length === 2 ? `<p>${term('power')} ${esc(pt[0])} · ${term('toughness')} ${esc(pt[1])}</p>` : ''}
          <p class="js-oracle js-frame">${rich(def.oracle || (/Land/.test(def.type) ? 'Tap this basic land for mana.' : 'No extra abilities. Check power and toughness in combat.'))}</p>
          <small>Hover over underlined words. Click or tap to keep an explanation open, then follow another word.</small>
        </div></div>`);
    }

    // Only local card names are needed. Prioritize an example the player can
    // actually see, then the rest of their deck, then a clearly labeled example.
    function guide({ id, deck, names = [], hand = [], battlefield = [], practice = false, help, onClose } = {}) {
      const done = progress();
      const cards = uniq([...battlefield, ...hand, ...names, ...(deck?.cards.map(c => c.def.name) || [])]);
      const current = uniq(cards.flatMap(abilities));
      const order = uniq([...current, ...lessons.map(l => l.id)]);
      let active = id || order.find(x => !done.has(x)) || order[0];
      const m = modal('Jumpstart guide', 'jump-guide', `<div class="js-heading">
          <div class="js-guide-tabs" role="group" aria-label="Guide sections">
            <button data-pane="keywords">Abilities</button><button data-pane="combat">Try combat</button><button data-pane="turns">Turn guide</button><button data-pane="words">Glossary</button>
          </div>
          ${deck ? helpMenu('tableHelp', help, practice) : ''}
          ${deck ? `<button data-decklist>${esc(deck.name)} · View deck</button>` : ''}
        </div><div class="js-content"></div>`, onClose);
      if (deck) $(m.el, '#tableHelp').onchange = async e => {
        const mode = e.target.value;
        if (mode === 'guided') {
          if (!await confirmRestart()) { e.target.value = help; return; }
          m.close(); restartLesson();
        } else { m.close(); setJumpHelp(mode); }
      };
      const el = m.el, content = $(el, '.js-content');
      const confirmRestart = () => UI.confirm('Deal a fresh hand and restart the guided lesson? Your current practice board will be cleared.', { okLabel: 'Restart lesson' });
      function page(pane) {
        content.onclick = null;
        el.querySelectorAll('[data-pane]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pane === pane));
        if (pane === 'keywords') showSkill();
        if (pane === 'combat') combat();
        if (pane === 'turns') turnGuide();
        if (pane === 'words') glossary();
      }
      function glossary() {
        content.innerHTML = `<div class="js-words"><h3>How colors play</h3>${colorLine()}
          <p>These are common strategies. Check your deck for the cards and abilities it uses.</p>
          <div class="js-heading"><input type="search" placeholder="Find a word or rule…" aria-label="Search glossary">
            <small>Hover to read · Tap to pin · Escape to go back</small></div>
          <div class="js-vocab"></div></div>`;
        const search = $(content, 'input'), list = $(content, '.js-vocab');
        search.oninput = () => {
          const query = search.value.trim().toLowerCase();
          const keys = [...terms.keys()].sort().filter(k => (k + ' ' + terms.get(k).rule.toLowerCase()).includes(query));
          list.innerHTML = keys.map(k => term(k)).join('') || '<p>Try a shorter word, such as “land”.</p>';
        };
        search.oninput();
      }
      function showSkill() {
        const l = skills.get(active);
        const example = cards.find(n => abilities(n).includes(active));
        const where = !example ? 'Example card' : battlefield.includes(example) ? 'On your battlefield' :
          hand.includes(example) ? 'In your hand' : 'In your deck';
        const card = example || l.example;
        const link = id => `<button data-skill="${id}" aria-pressed="${id === active}">${chip(id)}${done.has(id) ? '<span aria-label="Practiced">✓</span>' : ''}</button>`;
        content.innerHTML = `<div class="js-study">
          <div class="js-topic-list">
            <div class="js-progress">${done.size} of ${order.length} practiced</div>
            <progress value="${done.size}" max="${order.length}" aria-label="Abilities practiced"></progress>
            ${current.length ? '<div class="js-label">Your cards</div>' + current.map(link).join('') : ''}
            ${order.length > current.length ? `<div class="js-label">${current.length ? 'More abilities' : 'Abilities'}</div>${order.slice(current.length).map(link).join('')}` : ''}
          </div>
          <section class="js-lesson">
            <h3>${icon(active)} ${esc(l.name)}</h3><p>${rich(l.rule)}</p>
            <div class="js-quiz"><span class="js-label">Your call</span><h4>${rich(l.question)}</h4>
              ${l.options.map((o, i) => `<button data-answer="${i}">${esc(o)}</button>`).join('')}
              <div role="status"></div>
            </div>
            <div class="js-actions"><button data-next>Next ability →</button></div>
          </section>
          <aside><div class="js-label">${where}</div><div class="js-card">${cardImage(card, true)}</div><strong>${esc(card)}</strong>
            ${!example ? `<small>${esc(packLabel(packs.get(l.pack)))} · ${SETS[packs.get(l.pack).set]}</small>` : ''}</aside>
        </div>`;
        const quiz = $(el, '.js-quiz');
        quiz.onclick = e => {
          const b = e.target.closest('[data-answer]');
          if (!b) return;
          const correct = Number(b.dataset.answer) === l.correct;
          b.classList.add(correct ? 'correct' : 'wrong');
          $(quiz, '[role=status]').innerHTML = (correct ? 'Correct. ' : 'Try again. ') + rich(l.why);
          if (!correct) return;
          done.add(active);
          store.set(PROGRESS, [...done]);
          $(el, 'progress').value = done.size;
          $(el, '.js-progress').textContent = done.size === order.length ? 'All abilities practiced!' : done.size + ' of ' + order.length + ' practiced';
          $(el, '[data-skill][aria-pressed=true]').innerHTML = chip(active) + '<span aria-label="Practiced">✓</span>';
          quiz.querySelectorAll('[data-answer]').forEach(btn => { btn.disabled = true; });
          const next = $(el, '[data-next]');
          next.classList.add('primary');
          if (done.size === order.length) next.textContent = 'Try combat →';
          next.focus({ preventScroll: true });
        };
      }

      // A small isolated combat exercise, not a rules engine. Fixed creatures
      // allow the learner to change one choice at a time without moving cards.
      function combat() {
        const situations = [
          { id: 'flying', attacker: 'Air Elemental', pt: '4/4', blocks: ['A ground 2/2', 'A 2/4 with reach', 'No block'],
            results: [[4, 'That 2/2 cannot block a flyer. The attacker deals all 4 damage to you.'],
              [0, 'Reach makes this a legal block. Your blocker takes 4 and dies. The flyer takes 2 and survives.'],
              [4, 'The flyer is unblocked. You take 4 damage.']] },
          { id: 'deathtouch', attacker: 'Thornweald Archer', pt: '2/1', blocks: ['A 5/5', 'A 1/1', 'No block'],
            results: [[0, 'Both creatures die. The Archer only needs to deal 1 damage to destroy the 5/5, and takes 5 in return.'],
              [0, 'Both creatures die. A small blocker saves the same amount of life as a 5/5 here.'],
              [2, 'You take 2. Deathtouch only changes what happens to creatures.']] },
          { id: 'trample', attacker: 'Colossal Dreadmaw', pt: '6/6', blocks: ['A 2/2', 'A 4/5', 'No block'],
            intro:'Colossal Dreadmaw attacks you. With trample, it can assign enough damage to destroy your blocker and send the rest to you.',
            results: [[4, 'The attacker assigns 2 to the blocker and the remaining 4 to you. The blocker dies and the attacker survives.'],
              [1, 'The blocker takes 5 and dies. The attacker takes 4 and survives. Only 1 damage can trample through.'],
              [6, 'No blocker absorbs damage. You take all 6.']] },
          { id:'lifelink', attacker:'Mesa Unicorn', pt:'2/2', blocks:['A 1/1','A 3/3','No block'],
            results:[[0,'The 1/1 dies. The attacker deals 2 damage and its controller gains 2 life.'],
              [0,'The Unicorn dies but still deals 2 damage. Its controller gains 2 life.'],
              [2,'You lose 2 life and the attacker’s controller gains 2 life.']] },
          { id:'first-strike', attacker:'Youthful Knight', pt:'2/1', blocks:['A 2/2','A 1/3','No block'],
            results:[[0,'First strike destroys the 2/2 before it can hit back. The Knight survives.'],
              [0,'The 1/3 survives the first hit and deals 1 damage to the Knight. The Knight dies.'],
              [2,'The Knight deals 2 in the first damage step. It does not deal damage again.']] },
          { id:'double-strike', attacker:'Fencing Ace', pt:'1/1', blocks:['A 1/1','A 2/2','No block'],
            results:[[0,'The first hit kills the blocker. The Ace stays blocked and has no trample, so no damage reaches you.'],
              [0,'The Ace deals 1 first. Then it deals another 1 as the 2/2 hits back. Both creatures die.'],
              [2,'The Ace deals 1 damage twice. You go from 20 to 19 to 18.']] },
          { id:'haste', attacker:'Raging Goblin', pt:'1/1', blocks:['A 1/1','A 2/2','No block'],
            intro:'Raging Goblin entered this turn. Haste lets it attack right away.',
            results:[[0,'Both creatures die. Haste lets the Goblin attack this turn. It still deals 1 damage.'],
              [0,'The Goblin dies. The blocker takes 1 damage and survives.'],
              [1,'The Goblin deals 1 damage on the turn it entered.']] },
          { id:'vigilance', attacker:'Standing Troops', pt:'1/4', blocks:['A 1/1','A 3/3','No block'],
            results:[[0,'The 1/1 dies. Standing Troops stays untapped and can block next turn.'],
              [0,'Both creatures survive. Standing Troops stays untapped.'],
              [1,'You lose 1 life. The attacker stays ready to block on your turn.']] },
          { id:'menace', attacker:'Cursed Minotaur', pt:'3/2', blocks:['One 4/4','Two 2/2s','No block'],
            results:[[3,'A single creature can’t block menace, even a 4/4. You take 3 damage.'],
              [0,'Two blockers are enough. They destroy the Minotaur. Its 3 damage can destroy one of the two blockers.'],
              [3,'The Minotaur deals 3 damage to you.']] },
          { id:'reach', attacker:'Wind Drake', pt:'2/2', blocks:['A ground 3/3','A 2/4 with reach','No block'],
            intro:'Wind Drake has flying. Choose a creature that can intercept it.',
            results:[[2,'A 3/3 without flying or reach cannot block this flyer.'],
              [0,'Reach lets your 2/4 block the flyer. The Drake dies and your blocker survives.'],
              [2,'Wind Drake deals 2 damage to you.']] },
          { id:'flash', attacker:'Grizzly Bears', pt:'2/2', blocks:['Cast Wind Strider','Use a ready 2/2','No block'],
            intro:'The Bears are attacking. You have five mana including blue. You can cast Wind Strider with flash before you choose blockers.',
            results:[[0,'Your new 3/3 can block immediately. The Bears die. Summoning sickness does not prevent blocking.'],
              [0,'Both 2/2 creatures die. Wind Strider stays in your hand.'],
              [2,'You take 2. Once damage happens, casting a blocker is too late.']] }
        ];
        let scenario = situations.find(s => s.id === active) || situations[0];
        // Flash is a spell timing example outside the ten keyword quizzes.
        const choice = id => id==='flash' ? `<span class="js-ability" data-skill-icon="flash">${icon(id)}Flash</span>` : chip(id);
        const attackerIcon = id => id==='flash' ? '' : icon(id==='reach' ? 'flying' : id);
        const paint = () => {
          content.innerHTML = `<div class="js-battle">
            <aside><div class="js-label">Attacker · ${scenario.pt}</div><div class="js-card">${cardImage(scenario.attacker, true)}</div><strong>${scenario.attacker}</strong></aside>
            <div><div class="js-chips">${situations.map(s => `<button data-case="${s.id}" aria-pressed="${scenario.id === s.id}">${choice(s.id)}</button>`).join('')}</div>
              <h3>How will you block?</h3>
              <p>${scenario.intro ? rich(scenario.intro) : `${scenario.attacker} attacks you. ${rich(skills.get(scenario.id).rule)}`}</p>
              <p class="js-demo-stats">${scenario.pt.split('/')[0]} ${term('power')} · ${scenario.pt.split('/')[1]} ${term('toughness')}</p>
              <div class="js-choices">${scenario.blocks.map((choice, i) => `<button data-block="${i}">${choice}</button>`).join('')}</div>
              <div class="js-result js-frame" role="status">
                ${scenario.id==='lifelink' ? '<div class="js-demo-owner">Opponent · 20</div>' : ''}
                <div class="js-demo-lane"><div class="js-demo-unit">${attackerIcon(scenario.id)} ${scenario.pt}</div>
                  <div class="js-demo-block">Choose a block</div><b>20 life</b></div>
                <span>Try different blocks to compare the results.</span>
              </div>
              <small>Each example starts at 20 life and leaves your table unchanged.</small>
            </div></div>`;
        };
        paint();
        $(el, '.js-content').onclick = e => {
          const b = e.target.closest('button');
          if (b?.dataset.case) { window.CTJumpFX?.cancel(); scenario = situations.find(s => s.id === b.dataset.case); paint(); }
          if (b?.dataset.block != null) {
            const index=Number(b.dataset.block);
            const [damage, why] = scenario.results[index];
            el.querySelectorAll('[data-block]').forEach(btn => btn.setAttribute('aria-pressed', b === btn));
            const lane=$(el,'.js-battle');
            const blocked=index<2 && (scenario.id==='trample' || !damage);
            const intercept=scenario.id==='flash' && index===0;
            if (scenario.id==='lifelink') $(lane,'.js-demo-owner').textContent='Opponent · 20 → 22';
            $(lane,'.js-demo-block').textContent=intercept ? 'Wind Strider 3/3' : blocked ? b.textContent : 'Unblocked';
            $(lane,'.js-result b').textContent=`20 → ${20 - damage} life`;
            $(lane,'.js-result > span').innerHTML=rich(why);
            window.CTJumpFX?.practice(lane,scenario.id,blocked,damage,index);
          }
        };
      }
      function turnGuide() {
        const text = [
          'Turn your tapped cards upright. A creature you’ve controlled since this turn began can usually attack this turn.',
          'Check for “at the beginning of your upkeep” abilities and resolve them.',
          'Draw one card from your Library. In a duel, the first player skips the draw on their first turn.',
          'Play one land per turn, before or after combat. Tap lands for mana to pay for spells. A number can use any mana, a colored symbol needs that color.',
          'Choose attackers and tap them unless they have vigilance. The defender chooses untapped blockers. Deal damage, adjust life and move creatures with lethal damage to the graveyard.',
          'You can cast more spells. If you haven’t played a land this turn, you still can. Unused mana clears between steps and phases.',
          'Resolve end-step abilities. Usually discard down to seven cards, clear damage from creatures and end “until end of turn” effects. Pass the turn.'
        ];
        content.innerHTML = `<div class="js-turns"><div>
          ${CTTutorial.PHASES.map((p, i) => `<div class="js-phase"><b>${esc(p.name)}</b><span>${rich(text[i])}</span></div>`).join('')}
          </div><aside class="js-frame"><h3>At the table</h3>
            <p>Each player starts at 20 life with seven cards. Bring your opponent to 0 life to win.</p>
            <p><b>Double-click</b> to play a card. <b>Click</b> to tap it. <b>Right-click</b> one of your cards and choose <b>Explain this card</b> to read the terms.</p>
            <p>Players resolve effects themselves. Give your opponent a chance to respond before a spell resolves or a step ends.</p>
            <p>Instants can also be cast on an opponent’s turn. Normally, cast sorceries and creatures only during your main phases when nothing is waiting to resolve.</p>
            ${practice ? '<button type="button" data-restart>Restart guided lesson</button>' : ''}
          </aside></div>`;
      }
      el.addEventListener('click', async e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.pane) page(b.dataset.pane);
        if (b.dataset.skill) { active = b.dataset.skill; showSkill(); $(el, '[data-skill][aria-pressed=true]').focus({ preventScroll: true }); }
        if (b.hasAttribute('data-decklist')) cardList(deck.name, deck.cards.map(c => [c.qty, c.def.name]));
        if (b.hasAttribute('data-next')) {
          if (done.size === order.length && b.classList.contains('primary')) { page('combat'); return; }
          const i = order.indexOf(active), later = order.slice(i + 1).concat(order.slice(0, i + 1));
          active = later.find(x => !done.has(x) && x !== active) || later[0];
          showSkill(); $(el, '[data-answer]').focus({ preventScroll: true });
        }
        if (practice && b.hasAttribute('data-restart') && await confirmRestart()) {
          m.close();
          restartLesson();
        }
      });
      page('keywords');
    }
    return { lobby, picker, guide, explain };
  }
  root.CTJumpUI = { create };
})(window);
