/* tutorial.js - the guided tips for the "Learn the game" beginner game.
 *
 * One short tip at a time, shown in a small card under the toolbar. Each tip either explains something (press Next) or asks the player to do
 * one thing at the table (it moves on by itself when the table shows it was done, and always has "Skip this step"). The element the tip is
 * about gets a gold pulsing ring. The tips never change the game: they only read it.
 *
 * The game gives this file a snapshot() of the table (plain numbers and card ids, see js/app.js learnSnapshot) and it does the rest.
 * The step list and the "is this step done?" rules are plain data and functions, so tests/test_tutorial.cjs can run them without a browser.
 */
(function (root) {
  'use strict';

  // Each step: id, title, text, kind ('info' = press Next, 'action' = do it at the table), target(s) -> what to ring, done(s, base) -> true when finished.
  // `s` is the snapshot now and `base` the snapshot when the step began. A target is { iid } (a card), { selector } or null.
  const hasHandCard = s => !!(s.handLandIid || s.cheapCreatureIid);
  const STEPS = [
    { id: 'welcome', kind: 'info', title: 'Welcome to Magic',
      text: 'This is a practice game, so nothing you do can go wrong. Along the bottom is your hand: the seven cards only you can see. You start with 20 life, and your hand has at least three lands.',
      target: () => ({ selector: '#myHand .card' }) },
    { id: 'goal', kind: 'info', title: 'How you win',
      text: 'You win by taking your opponent\'s life from 20 to 0, mostly by attacking with creatures. This practice game has no opponent, so we will just learn the moves. Here is your life total.',
      target: () => ({ selector: '#myBar' }) },
    { id: 'land1', kind: 'action', title: 'Play a land',
      text: 'Lands give you mana, the energy that pays for spells. You may play one land each turn. Double-click a land in your hand to put it on the battlefield (or drag it there).',
      target: s => ({ iid: s.handLandIid }), done: (s, b) => s.bfLands > b.bfLands },
    { id: 'tap', kind: 'action', title: 'Tap it for mana',
      text: 'Tapping a card turns it sideways, which means "used". Click your land on the battlefield to tap it. That is how you pay for things.',
      target: s => ({ iid: s.bfLandIid }), done: (s, b) => s.bfLandsTapped > b.bfLandsTapped || s.bfLands === 0 },
    { id: 'pass1', kind: 'action', title: 'Pass the turn',
      text: 'That is a turn: play a land, use your mana. When you are done, press Pass turn at the top.',
      target: () => ({ selector: '[data-a="pass"]' }), done: (s, b) => s.turnSeq > b.turnSeq },
    { id: 'untap2', kind: 'action', title: 'A new turn: untap',
      text: 'At the start of your turn everything untaps. Press Untap All at the top (or point at the table and press U).',
      target: () => ({ selector: '[data-a="untapall"]' }), done: s => s.bfLandsTapped === 0 && s.bfCreaturesTapped === 0 },
    { id: 'draw2', kind: 'action', title: 'Draw a card',
      text: 'Then you draw a card from your Library, the pile at the bottom right. Click the Library to draw a card, or point at it and press D.',
      target: () => ({ selector: '#myZones [data-pile="library"]' }), done: (s, b) => s.handCount > b.handCount },
    { id: 'land2', kind: 'action', title: 'Play your second land',
      text: 'One land per turn, so play another one now. Double-click a land in your hand. Out of lands? No problem: just press Skip this step.',
      target: s => ({ iid: s.handLandIid }), done: (s, b) => s.bfLands > b.bfLands || !s.handLandIid },
    { id: 'cast', kind: 'action', title: 'Cast a creature',
      text: 'Spells cost mana. The cost is the number (and colors) at the top right of the card. Click your lands to tap them to pay, then double-click a creature in your hand to put it on the battlefield. This one is cheap, so it is a good first choice.',
      target: s => ({ iid: s.cheapCreatureIid }), done: (s, b) => s.bfCreatures > b.bfCreatures || !s.cheapCreatureIid },
    { id: 'pass2', kind: 'action', title: 'Pass again',
      text: 'Nice. A creature can usually only attack starting next turn. Press Pass turn.',
      target: () => ({ selector: '[data-a="pass"]' }), done: (s, b) => s.turnSeq > b.turnSeq },
    { id: 'untap3', kind: 'action', title: 'Untap and draw again',
      text: 'Every turn starts the same way: untap everything, then draw a card. Press Untap All now.',
      target: () => ({ selector: '[data-a="untapall"]' }), done: s => s.bfLandsTapped === 0 && s.bfCreaturesTapped === 0 },
    { id: 'draw3', kind: 'action', title: 'Draw',
      text: 'Draw your card: click the Library, or point at it and press D.',
      target: () => ({ selector: '#myZones [data-pile="library"]' }), done: (s, b) => s.handCount > b.handCount },
    { id: 'attack', kind: 'action', title: 'Attack with your creature',
      text: 'Creatures attack by tapping. Click your creature to tap it. In a real game your opponent could block it, and any damage that gets through takes away their life.',
      target: s => ({ iid: s.bfCreatureIid }), done: (s, b) => s.bfCreaturesTapped > b.bfCreaturesTapped || !s.bfCreatures },
    { id: 'life', kind: 'action', title: 'Keep track of life',
      text: 'Life is tracked by hand. Click the minus button next to your life total (or click the number to type a new one) to lose a life point.',
      target: () => ({ selector: '#myBar' }), done: (s, b) => s.life !== b.life },
    { id: 'graveyard', kind: 'action', title: 'The graveyard',
      text: 'When a creature dies or a spell is used up, it goes to the graveyard. Right-click any card of yours and choose Graveyard (or point at it and press G).',
      target: s => ({ iid: s.bfCreatureIid || s.bfLandIid || s.handLandIid }), done: (s, b) => s.graveyard > b.graveyard },
    { id: 'finish', kind: 'finish', title: 'You can play!',
      text: 'That is the whole loop: untap, draw, play a land, cast things, attack, pass. Keep playing here as long as you like, or build your own deck from two Jumpstart packs and play a friend.' }
  ];

  const POLL_MS = 300;
  let ui = null, timer = 0, idx = 0, base = null, hooks = null, ringed = null;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function clearRing() {
    if (ringed) { ringed.classList.remove('tut-ring'); ringed = null; }
  }
  function ring(target) {
    let node = null;
    if (target && target.iid) node = document.querySelector('.card[data-iid="' + String(target.iid).replace(/[^\w-]/g, '') + '"]');
    else if (target && target.selector) node = document.querySelector(target.selector);
    // The game redraws cards in place and can reset a card's classes, so the ring is checked and put back on every look, not just when the target changes.
    if (node !== ringed) clearRing();
    if (node) { if (!node.classList.contains('tut-ring')) node.classList.add('tut-ring'); ringed = node; }
  }

  function render() {
    const step = STEPS[idx];
    if (!step || !ui) return;
    ui.count.textContent = 'Learn Magic · step ' + (idx + 1) + ' of ' + STEPS.length;
    ui.bar.style.width = Math.round(((idx + 1) / STEPS.length) * 100) + '%';
    ui.title.textContent = step.title;
    ui.text.textContent = step.text;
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
      const pick = el('button', 'primary', 'Build my own deck (pick two packs)'); pick.type = 'button'; pick.dataset.tut = 'packs';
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
    base = hooks.snapshot() || base;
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
  }

  function build() {
    const root_ = el('div', 'tut-tip'); root_.id = 'tutorialTip'; root_.setAttribute('role', 'status'); root_.setAttribute('aria-live', 'polite'); root_.hidden = true;
    const head = el('div', 'tut-head');
    const count = el('span', 'tut-count');
    const off = el('button', 'tut-link', 'Skip all tips'); off.type = 'button'; off.dataset.tut = 'skipall';
    off.addEventListener('click', () => stop());
    head.append(count, off);
    const barWrap = el('div', 'tut-barwrap'), bar = el('i', 'tut-bar'); barWrap.appendChild(bar);
    const title = el('b', 'tut-title'), text = el('p', 'tut-text'), actions = el('div', 'tut-actions');
    root_.append(head, barWrap, title, text, actions);
    document.body.appendChild(root_);
    return { root: root_, count, bar, title, text, actions };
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
    if (ui) { ui.root.remove(); ui = null; }
    const h = hooks; hooks = null; base = null;
    if (!quiet && h && h.onStop) { try { h.onStop(); } catch (e) { /* the game must never break because a tip ended */ } }
  }

  root.CTTutorial = { STEPS, start, stop, active: () => !!hooks, _stepIndex: () => idx };
})(typeof window === 'undefined' ? globalThis : window);
