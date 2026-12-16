/* tutorial.js - the staged "Learn to play" lesson.
 *
 * A short guided lesson in four parts (the table, a first turn, a second turn with a creature, a third turn that attacks). One tip is shown
 * at a time in a small card under the toolbar. A tip either explains something (press Next) or asks the player to do one thing at the
 * table: it moves on by itself when the table shows it was done, and always has "Skip this step".
 *
 * Three helpers, all for learning only:
 *   - a row of the seven steps of a turn (Untap, Upkeep, Draw, Main 1, Combat, Main 2, End) with the current one lit, so the names stick;
 *   - a cyan pulsing ring around the thing the tip is about (not gold: gold is what the game itself uses to highlight areas);
 *   - a "shadow" of a card (or a pointing hand) that slides from where to start to where to drop, over and over, until it is done.
 * None of these change the game. The lesson only reads the table.
 *
 * The game gives this file a snapshot() of the table (plain numbers and card ids, see js/app.js learnSnapshot) and it does the rest.
 * The step list and the "is this step done?" rules are plain data and functions, so tests/test_tutorial.cjs can run them without a browser.
 */
(function (root) {
  'use strict';

  // The seven steps of a turn, with what happens in each. Only used by the lesson's own row; the game's real phase does not change.
  const PHASES = [
    { name: 'Untap', text: 'Untap everything you tapped last turn.' },
    { name: 'Upkeep', text: 'Some cards say "at the beginning of your upkeep". Usually nothing happens.' },
    { name: 'Draw', text: 'Draw a card from your Library.' },
    { name: 'Main 1', text: 'Play a land. Cast creatures and other spells.' },
    { name: 'Combat', text: 'Attack with your creatures.' },
    { name: 'Main 2', text: 'Play more after combat, for example something you held back.' },
    { name: 'End', text: 'The turn ends. Pass it to the next player.' }
  ];
  const LESSONS = ['The table', 'Your first turn', 'Creatures', 'Attacking'];

  // Each step: id, lesson (1-4), phase (index in PHASES, or -1 for none), title, text, kind ('info' = press Next, 'action' = do it at the
  // table, 'finish' = the last tip), target(s) -> what to ring, demo(s) -> { from, to } for the shadow, done(s, base) -> true when finished,
  // skipIf(s) -> true when the step makes no sense right now and is passed over. `s` is the snapshot now and `base` the snapshot when the
  // step began. A target is { iid } (a card), { selector } or null.
  const OPP = '.opp[data-opp="standin"]';
  const STEPS = [
    { id: 'welcome', lesson: 1, phase: -1, kind: 'info', title: 'Welcome to Magic',
      text: 'This is a practice game, so nothing you do can go wrong. You and a stand-in opponent each start with 20 life. You win by taking their life to 0, mostly by attacking with creatures.',
      target: () => ({ selector: '#myBar' }) },
    { id: 'zones', lesson: 1, phase: -1, kind: 'info', title: 'Your cards',
      text: 'Your HAND is along the bottom: seven cards only you can see (it has at least three lands). Your LIBRARY is the face-down pile you draw from. The BATTLEFIELD is the big area where lands and creatures go. The GRAVEYARD is where used cards end up.',
      target: () => ({ selector: '#myHand .card' }) },
    { id: 'turn', lesson: 1, phase: -1, kind: 'info', title: 'A turn has seven steps',
      text: 'Every turn goes through the same seven steps, shown in the row above: Untap, Upkeep, Draw, Main 1, Combat, Main 2 and End. We will walk through them. (This row is only for learning; the game does not make you click through them.)',
      target: () => ({ selector: '#tutorialTip .tut-phases' }) },

    { id: 'untap1', lesson: 2, phase: 0, kind: 'info', title: 'Untap step',
      text: 'The turn starts with the Untap step: you untap every card you tapped last turn. Tapping a card turns it sideways and means "used". You have nothing tapped yet, so there is nothing to do.',
      target: () => ({ selector: '[data-a="untapall"]' }) },
    { id: 'upkeep1', lesson: 2, phase: 1, kind: 'info', title: 'Upkeep step',
      text: 'Next is the Upkeep step. Some cards have an effect "at the beginning of your upkeep". Your cards do not, so nothing happens. Real games sometimes pause here.' },
    { id: 'draw1', lesson: 2, phase: 2, kind: 'info', title: 'Draw step',
      text: 'Then you draw a card. In a real game the player who goes first skips this draw on their very first turn, so you already have seven cards. From your next turn on, you draw every turn.',
      target: () => ({ selector: '#myZones [data-pile="library"]' }) },
    { id: 'land1', lesson: 2, phase: 3, kind: 'action', title: 'Main 1: play a land',
      text: 'Main 1 is where you play a land and cast spells. Lands give you mana, the energy that pays for spells. You may play ONE land each turn. Double-click a land in your hand, or drag it onto the battlefield, like the shadow shows.',
      target: s => ({ iid: s.handLandIid }), demo: s => ({ from: { iid: s.handLandIid }, to: { selector: '#myBf, .mytile' } }),
      done: (s, b) => s.bfLands > b.bfLands },
    { id: 'tap1', lesson: 2, phase: 3, kind: 'action', title: 'Tap the land for mana',
      text: 'Click your land to tap it. That makes one mana you can spend. You only have one land and nothing costs 1 here, so this is just practice.',
      target: s => ({ iid: s.bfLandIid }), done: (s, b) => s.bfLandsTapped > b.bfLandsTapped || s.bfLands === 0 },
    { id: 'rest1', lesson: 2, phase: 4, kind: 'info', title: 'Combat, Main 2 and End',
      text: 'You have no creatures yet, so Combat has nothing to do, and there is nothing else to cast in Main 2. That brings you to the End step. Press Pass turn at the top to end your turn.',
      target: () => ({ selector: '[data-a="pass"]' }) },
    { id: 'pass1', lesson: 2, phase: 6, kind: 'action', title: 'End step: pass the turn',
      text: 'Press Pass turn. The stand-in opponent takes a very short turn and then it is yours again.',
      target: () => ({ selector: '[data-a="pass"]' }), done: (s, b) => s.turnSeq > b.turnSeq },

    { id: 'untap2', lesson: 3, phase: 0, kind: 'action', title: 'Untap step',
      text: 'A new turn, the same steps. Untap: press Untap all at the top (or point at the table and press U) to untap your land.',
      target: () => ({ selector: '[data-a="untapall"]' }), skipIf: s => s.bfLandsTapped + s.bfCreaturesTapped === 0, done: s => s.bfLandsTapped === 0 && s.bfCreaturesTapped === 0 },
    { id: 'upkeep2', lesson: 3, phase: 1, kind: 'info', title: 'Upkeep step',
      text: 'Upkeep: still nothing for us. Press Next.' },
    { id: 'draw2', lesson: 3, phase: 2, kind: 'action', title: 'Draw step',
      text: 'Draw: click your Library, the face-down pile at the bottom right, or point at it and press D.',
      target: () => ({ selector: '#myZones [data-pile="library"]' }), done: (s, b) => s.handCount > b.handCount },
    { id: 'land2', lesson: 3, phase: 3, kind: 'action', title: 'Main 1: your second land',
      text: 'One land per turn, so play your second now. Out of lands? Press Skip this step.',
      target: s => ({ iid: s.handLandIid }), demo: s => ({ from: { iid: s.handLandIid }, to: { selector: '#myBf, .mytile' } }),
      done: (s, b) => s.bfLands > b.bfLands || !s.handLandIid },
    { id: 'cast', lesson: 3, phase: 3, kind: 'action', title: 'Cast a creature',
      text: 'A spell costs mana: look for the number (and color) at the top right of the card. First click your lands to tap them to pay. Then double-click the creature in your hand, or drag it onto the battlefield like the shadow shows. A cheap creature is a good first pick.',
      target: s => ({ iid: s.cheapCreatureIid }), demo: s => ({ from: { iid: s.cheapCreatureIid }, to: { selector: '#myBf, .mytile' } }),
      done: (s, b) => s.bfCreatures > b.bfCreatures || !s.cheapCreatureIid },
    { id: 'sick', lesson: 3, phase: 4, kind: 'info', title: 'Summoning sickness',
      text: 'Your creature just arrived, so it has SUMMONING SICKNESS: a creature cannot attack, or use any ability that taps it, until you have controlled it since the start of your turn. It has to wait one turn. (Creatures with haste are the exception.)',
      target: s => ({ iid: s.bfCreatureIid }) },
    { id: 'pass2', lesson: 3, phase: 6, kind: 'action', title: 'End step',
      text: 'Nothing else to do. Main 2 and End: press Pass turn.',
      target: () => ({ selector: '[data-a="pass"]' }), done: (s, b) => s.turnSeq > b.turnSeq },

    { id: 'untap3', lesson: 4, phase: 0, kind: 'action', title: 'Untap and draw',
      text: 'Third turn. Untap step: press Untap all.',
      target: () => ({ selector: '[data-a="untapall"]' }), skipIf: s => s.bfLandsTapped + s.bfCreaturesTapped === 0, done: s => s.bfLandsTapped === 0 && s.bfCreaturesTapped === 0 },
    { id: 'draw3', lesson: 4, phase: 2, kind: 'action', title: 'Draw step',
      text: 'Draw a card: click the Library or press D.',
      target: () => ({ selector: '#myZones [data-pile="library"]' }), done: (s, b) => s.handCount > b.handCount },
    { id: 'ready', lesson: 4, phase: 3, kind: 'info', title: 'No more summoning sickness',
      text: 'Your creature has been on the battlefield since your last turn, so it can attack now. Play a land and more creatures first if you like (that is Main 1). Press Next when you are ready to attack.',
      target: s => ({ iid: s.bfCreatureIid }) },
    { id: 'attack', lesson: 4, phase: 4, kind: 'action', title: 'Combat: attack',
      text: 'In Combat you choose which creatures attack. An attacking creature TAPS (turns sideways). Click your creature to tap it. A creature with vigilance, like some fliers, does not tap, but you still count it as attacking.',
      target: s => ({ iid: s.bfCreatureIid }), done: (s, b) => s.bfCreaturesTapped > b.bfCreaturesTapped || !s.bfCreatures },
    { id: 'arrow', lesson: 4, phase: 4, kind: 'action', title: 'Aim an arrow at your opponent',
      text: 'To show who you are attacking, aim an arrow. Right-click your creature and choose "Send arrow to…", or point at it and press W, then click your opponent. Everyone at a real table sees the arrow.',
      target: () => ({ selector: OPP }), demo: s => ({ arrow: true, from: { iid: s.bfCreatureIid }, to: { selector: OPP } }), done: s => s.arrowsToOpp > 0 || !s.oppPid },
    { id: 'damage', lesson: 4, phase: 4, kind: 'action', title: 'Damage: the opponent loses life',
      text: 'The stand-in has no blockers, so the damage goes through. Your creature\'s power is the first number of its power/toughness. Press the minus button next to the opponent\'s life to take that much away (one press is one life).',
      target: () => ({ selector: OPP + ' [data-a="olife"][data-d="-1"]' }), done: (s, b) => s.oppLife < b.oppLife || !s.oppPid },
    { id: 'main2', lesson: 4, phase: 5, kind: 'info', title: 'Main 2',
      text: 'After combat you get a second Main step: play a land or a creature you held back, if you have one. Nothing is needed here, so press Next.' },
    { id: 'graveyard', lesson: 4, phase: 5, kind: 'action', title: 'The graveyard',
      text: 'When a creature dies or a spell is used up, it goes to the graveyard. To practise, right-click a card of yours on the battlefield and choose Graveyard (or point at it and press G).',
      target: s => ({ iid: s.bfCreatureIid || s.bfLandIid || s.handLandIid }), done: (s, b) => s.graveyard > b.graveyard },
    { id: 'finish', lesson: 4, phase: 6, kind: 'finish', title: 'You know how to play!',
      text: 'Untap, Upkeep, Draw, Main 1, Combat, Main 2, End: that is every turn. Keep playing against the stand-in as long as you like, or try a Jumpstart game next: pick two small decks and shuffle them together.' }
  ];

  const POLL_MS = 300;
  let ui = null, timer = 0, idx = 0, base = null, hooks = null, ringed = null, ghostKey = '';

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function nodeFor(target) {
    if (!target) return null;
    if (target.iid) return document.querySelector('.card[data-iid="' + String(target.iid).replace(/[^\w-]/g, '') + '"]');
    if (target.selector) {
      for (const part of String(target.selector).split(',')) {
        const n = document.querySelector(part.trim());
        if (n) return n;
      }
    }
    return null;
  }

  function clearRing() {
    if (ringed) { ringed.classList.remove('tut-ring'); ringed = null; }
  }
  function ring(target) {
    const node = nodeFor(target);
    // The game redraws cards in place and can reset a card's classes, so the ring is checked and put back on every look, not just when the target changes.
    if (node !== ringed) clearRing();
    if (node) { if (!node.classList.contains('tut-ring')) node.classList.add('tut-ring'); ringed = node; }
  }

  // The shadow: a see-through copy of the card (or a pointing hand when the start is not a card) that slides from the start to the drop spot.
  // With demo.arrow it is an arrow drawn from the start to the target instead, because aiming an arrow does not move the card.
  function clearGhost() { if (ui && ui.ghost) { ui.ghost.hidden = true; ui.ghost.textContent = ''; } ghostKey = ''; }
  function ghost(demo) {
    if (!ui || !ui.ghost) return;
    const from = demo && nodeFor(demo.from), to = demo && nodeFor(demo.to);
    if (!from || !to) { clearGhost(); return; }
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!a.width || !b.width) { clearGhost(); return; }
    const key = (demo.from.iid || demo.from.selector) + '>' + (demo.to.iid || demo.to.selector);
    const g = ui.ghost;
    if (ghostKey !== key) {
      g.textContent = '';
      g.classList.toggle('arrow', !!demo.arrow);
      if (demo.arrow) g.appendChild(el('span', 'tut-arrow'));
      else if (from.classList.contains('card')) {
        const copy = from.cloneNode(true);
        copy.removeAttribute('id'); copy.removeAttribute('data-iid'); copy.classList.remove('tut-ring', 'sel');
        copy.querySelectorAll('[data-iid], [id]').forEach(n => { n.removeAttribute('data-iid'); n.removeAttribute('id'); }); // the game must never mistake the shadow for the real card
        copy.style.cssText = 'position:static;left:0;top:0;transform:none;margin:0;pointer-events:none;width:' + Math.round(a.width) + 'px;height:' + Math.round(a.height) + 'px;';
        g.appendChild(copy);
      } else g.appendChild(el('span', 'tut-hand', '👆'));
      ghostKey = key;
      g.hidden = false;
      g.style.animation = 'none'; void g.offsetWidth; g.style.animation = '';
    }
    // Where it starts and how far it travels are refreshed on every look, because the table moves around when cards are played.
    const sx = a.left + a.width / 2, sy = a.top + a.height / 2, dx = b.left + b.width / 2 - sx, dy = b.top + b.height / 2 - sy;
    g.style.left = Math.round(sx) + 'px'; g.style.top = Math.round(sy) + 'px';
    g.style.setProperty('--dx', Math.round(dx) + 'px'); g.style.setProperty('--dy', Math.round(dy) + 'px');
    if (demo.arrow) { // length and angle of the drawn arrow
      g.style.setProperty('--len', Math.round(Math.hypot(dx, dy)) + 'px');
      g.style.setProperty('--ang', (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1) + 'deg');
    }
  }

  function paintPhases(step) {
    if (!ui) return;
    ui.phases.querySelectorAll('.tut-phase').forEach((n, i) => n.classList.toggle('on', i === step.phase));
    ui.phaseText.textContent = step.phase >= 0 ? PHASES[step.phase].name + ': ' + PHASES[step.phase].text : '';
  }

  function render() {
    const step = STEPS[idx];
    if (!step || !ui) return;
    ui.count.textContent = 'Lesson ' + step.lesson + ' of ' + LESSONS.length + ' · ' + LESSONS[step.lesson - 1];
    ui.bar.style.width = Math.round(((idx + 1) / STEPS.length) * 100) + '%';
    ui.title.textContent = step.title;
    ui.text.textContent = step.text;
    paintPhases(step);
    ui.actions.textContent = '';
    if (step.kind === 'info') {
      const next = el('button', 'primary', 'Next ▸'); next.type = 'button'; next.dataset.tut = 'next';
      next.addEventListener('click', () => advance());
      ui.actions.appendChild(next);
    } else if (step.kind === 'action') {
      const skip = el('button', 'tut-link', 'Skip this step'); skip.type = 'button'; skip.dataset.tut = 'skipstep';
      skip.addEventListener('click', () => advance());
      ui.actions.appendChild(skip);
    } else {
      const pick = el('button', 'primary', 'Try a Jumpstart game'); pick.type = 'button'; pick.dataset.tut = 'packs';
      pick.addEventListener('click', () => { const fn = hooks && hooks.onPickPacks; stop(); if (fn) fn(); });
      const keep = el('button', '', 'Keep playing'); keep.type = 'button'; keep.dataset.tut = 'keep';
      keep.addEventListener('click', () => stop());
      ui.actions.append(pick, keep);
    }
    ui.root.hidden = false;
  }

  function advance() {
    if (idx >= STEPS.length - 1) { stop(); return; }
    idx++;
    let s = hooks.snapshot() || base;
    // A step that makes no sense right now (for example "untap" when nothing is tapped) is passed over.
    while (idx < STEPS.length - 1 && STEPS[idx].skipIf && STEPS[idx].skipIf(s)) idx++;
    base = s;
    clearGhost();
    render();
    tick(true);
  }

  function tick(noAdvance) {
    if (!hooks) return;
    const s = hooks.snapshot();
    if (!s) { stop(); return; }
    const step = STEPS[idx];
    if (!base) base = s;
    if (!noAdvance && step.kind === 'action' && step.done && step.done(s, base)) { advance(); return; }
    ring(step.target ? step.target(s) : null);
    ghost(step.kind === 'action' && step.demo ? step.demo(s) : null);
  }

  function build() {
    const root_ = el('div', 'tut-tip'); root_.id = 'tutorialTip'; root_.setAttribute('role', 'status'); root_.setAttribute('aria-live', 'polite'); root_.hidden = true;
    const head = el('div', 'tut-head');
    const count = el('span', 'tut-count');
    const off = el('button', 'tut-link', 'Skip all tips'); off.type = 'button'; off.dataset.tut = 'skipall';
    off.addEventListener('click', () => stop());
    head.append(count, off);
    const barWrap = el('div', 'tut-barwrap'), bar = el('i', 'tut-bar'); barWrap.appendChild(bar);
    const phases = el('div', 'tut-phases'); phases.setAttribute('aria-label', 'The seven steps of a turn');
    PHASES.forEach(p => phases.appendChild(el('span', 'tut-phase', p.name)));
    const phaseText = el('p', 'tut-phasetext');
    const title = el('b', 'tut-title'), text = el('p', 'tut-text'), actions = el('div', 'tut-actions');
    root_.append(head, barWrap, phases, phaseText, title, text, actions);
    document.body.appendChild(root_);
    const ghost_ = el('div', 'tut-ghost'); ghost_.hidden = true; ghost_.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ghost_);
    return { root: root_, count, bar, phases, phaseText, title, text, actions, ghost: ghost_ };
  }

  // hooks: { snapshot(): the table snapshot or null, onPickPacks(): called from the last tip, onStop(): called whenever the tips end }
  function start(h) {
    stop(true);
    hooks = h; idx = 0; base = hooks.snapshot();
    if (!base) { hooks = null; return; }
    ui = build();
    render();
    timer = setInterval(() => tick(false), POLL_MS);
    tick(true);
  }

  function stop(quiet) {
    if (timer) { clearInterval(timer); timer = 0; }
    clearRing();
    if (ui) { ui.root.remove(); if (ui.ghost) ui.ghost.remove(); ui = null; }
    ghostKey = '';
    const h = hooks; hooks = null; base = null;
    if (!quiet && h && h.onStop) { try { h.onStop(); } catch (e) { /* the game must never break because a tip ended */ } }
  }

  root.CTTutorial = { STEPS, PHASES, LESSONS, start, stop, active: () => !!hooks, _stepIndex: () => idx };
})(typeof window === 'undefined' ? globalThis : window);
