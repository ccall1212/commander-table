/* jumpstart-tutorial.js - the staged "Learn to play" lesson.
 *
 * A short guided lesson in four parts (the table, a first turn, a second turn with a creature, a third turn that attacks). One tip is shown
 * at a time in a small card under the toolbar. A tip either explains something (press Next) or asks the player to do one thing at the
 * table: it moves on by itself when the table shows it was done, and always has "Skip this step".
 *
 * Three helpers, all for learning only:
 *   - a row of the seven milestones in a turn (Untap, Upkeep, Draw, Main 1, Combat, Main 2, End) with the current one lit, so the names stick;
 *   - a cyan pulsing ring around the thing the tip is about (not gold: gold is what the game itself uses to highlight areas);
 *   - a "shadow" of a card (or a pointing hand) that slides from where to start to where to drop, over and over, until it is done.
 * None of these change the game. The lesson only reads the table.
 *
 * The game gives this file a snapshot() of the table (plain numbers and card ids, see js/app.js learnSnapshot) and it does the rest.
 * The step list and the "is this step done?" rules are plain data and functions, so tests/test_tutorial.cjs can run them without a browser.
 */
(function (root) {
  'use strict';

  // The seven milestones in a turn, with what happens in each. Only used by the lesson's own row; the game's real phase does not change.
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
  const BOARD = '.mytile .obf, #myBf';
  const LIBRARY = '.mytile [data-pile="library"], #myZones [data-pile="library"]';
  const MANA = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green', 1: 'one mana of any kind', 2: 'two mana of any kind' };
  const pass = {
    target: s => s.myTurn ? { selector: '[data-a="pass"]' } : null,
    done: (s, b) => s.turnSeq > b.turnSeq && s.myTurn
  };
  const draw = {
    target: () => ({ selector: LIBRARY }),
    skipIf: s => s.libraryCount === 0 || s.drew || s.skippedPass,
    done: (s, b) => s.handCount > b.handCount && (b.libraryCount == null || s.libraryCount < b.libraryCount)
  };
  const playLand = {
    target: (s, b = s) => ({ iid: b.handLandIid }),
    demo: (s, b) => ({ from: { iid: b.handLandIid }, to: { selector: BOARD } }),
    skipIf: s => !s.handLandIid || s.playedLand || s.skippedPass,
    done: (s, b) => s.bfLands > b.bfLands || !s.handLandIid
  };
  const untap = {
    target: () => ({ selector: '[data-a="untapall"]' }),
    skipIf: s => s.bfLandsTapped + s.bfCreaturesTapped === 0 || !!s.skippedPass,
    done: s => s.bfLandsTapped === 0 && s.bfCreaturesTapped === 0
  };
  const unpaid = s => s.payment && s.payment.paymentIids.find(id => !s.lands.some(l => l.iid === id && l.tapped));
  const missingPayment = s => !s.payment || !s.handIids.includes(s.payment.iid) ||
    s.payment.paymentIids.some(id => !s.lands.some(l => l.iid === id));
  const damage = b => b.fighter.power * (b.fighter.doubleStrike ? 2 : 1);
  const hit = b => b.oppLife - damage(b);
  const STEPS = [
    { id: 'welcome', lesson: 1, phase: -1, kind: 'info', title: 'Welcome to Magic',
      text: 'You and a stand-in opponent each start with 20 life. Get theirs to 0 to win. Follow the blue highlights to play three turns. Use Undo if you move the wrong card.',
      target: () => ({ selector: '.mytile .ohead, #myBar' }) },
    { id: 'zones', lesson: 1, phase: -1, kind: 'info', title: 'Your cards',
      text: 'Your HAND starts with seven cards only you can see. Draw new cards from the face-down LIBRARY. Lands and creatures go on the BATTLEFIELD. The GRAVEYARD holds used spells and creatures that died.',
      target: () => ({ selector: '.mytile .thand .card, #myHand .card' }) },
    { id: 'turn', lesson: 1, phase: -1, kind: 'info', title: 'How a turn works',
      text: 'The row above follows your turn. Begin with Untap, Upkeep and Draw. You get one main phase before combat and another after it. Then the turn ends. You can follow the row without clicking it.',
      target: () => ({ selector: '#tutorialTip .tut-phases' }) },

    { id: 'untap1', lesson: 2, phase: 0, kind: 'info', title: 'Untap step',
      text: 'Tapping turns a card sideways to show you used it. Untapping turns it upright again. Nothing needs untapping on your first turn.',
      target: () => ({ selector: '[data-a="untapall"]' }) },
    { id: 'upkeep1', lesson: 2, phase: 1, kind: 'info', title: 'Upkeep step',
      text: 'Some cards have an effect “at the beginning of your upkeep”. You have no cards on the battlefield yet, so move on.' },
    { id: 'draw1', lesson: 2, phase: 2, kind: 'info', title: 'Skip the first draw',
      text: 'You go first in this two-player game, so skip your first draw. From your next turn on, draw one card each turn.',
      skipIf: s => s.turnSeq > 1 },
    { id: 'drawfirst', lesson: 2, phase: 2, kind: 'action', title: 'Your first draw',
      text: 'Only the first player skips the opening draw. You went second, so click your Library to draw one card.',
      ...draw, skipIf: s => s.turnSeq === 1 || draw.skipIf(s) },
    { id: 'land1', lesson: 2, phase: 3, kind: 'action', title: 'Main 1 · Play a land',
      text: 'Lands make mana to pay for spells. You can usually play one land per turn for free.',
      describe: (s, b) => 'Lands make mana to pay for spells. Play one land per turn for free. Double-click the highlighted ' + b.handLandName + ' or drag it onto the battlefield.',
      ...playLand },
    { id: 'tap1', lesson: 2, phase: 3, kind: 'action', title: 'Tap the land for mana',
      text: 'Click the highlighted land once. Turning it sideways makes one mana. We’ll practice without spending it. Unused mana goes away when this phase ends.',
      target: (s, b = s) => ({ iid: b.bfLandIid }), skipIf: s => !s.bfLandIid,
      done: (s, b) => s.lands ? !s.lands.some(l => l.iid === b.bfLandIid && !l.tapped) : s.bfLandsTapped > b.bfLandsTapped || !s.bfLands },
    { id: 'rest1', lesson: 2, phase: 4, kind: 'info', title: 'Combat and Main 2',
      text: 'We’ll let combat and the second main phase go by. Next, pass the turn to the stand-in opponent.',
      target: pass.target },
    { id: 'pass1', lesson: 2, phase: 6, kind: 'action', title: 'End the turn',
      text: 'Press Pass turn once. The stand-in will take a short turn and pass back to you.', ...pass },

    { id: 'untap2', lesson: 3, phase: 0, kind: 'action', title: 'Untap step',
      text: 'Press Untap all to turn your cards upright. Your lands are ready to make mana again.',
      ...untap },
    { id: 'upkeep2', lesson: 3, phase: 1, kind: 'info', title: 'Upkeep step',
      text: 'Check for upkeep effects. With only land in play, you can usually move straight to the draw step.' },
    { id: 'draw2', lesson: 3, phase: 2, kind: 'action', title: 'Draw step',
      text: 'To draw, click your Library, the face-down pile marked LIB. Take just one card.', ...draw },
    { id: 'land2', lesson: 3, phase: 3, kind: 'action', title: 'Main 1 · Another land',
      text: 'Play your land for this turn. The highlight helps you find the color you need.',
      describe: (s, b) => 'Double-click the highlighted ' + b.handLandName + ' or drag it onto the battlefield. Each basic land can make one mana when you tap it.',
      ...playLand },
    { id: 'nocast', lesson: 3, phase: 3, kind: 'info', title: 'Save your spell for later',
      text: 'There’s no simple attacking creature you can pay for with your untapped basic lands. Keep the cards in your hand. You can play another land next turn and try again.',
      skipIf: s => !!s.spell },
    { id: 'pay', lesson: 3, phase: 3, kind: 'action', title: 'Pay the mana cost',
      text: 'Colored symbols need matching mana. A number can be paid with any kind of mana. Click the highlighted lands one at a time.',
      describe: s => {
        const p = s.payment, land = s.lands.find(l => l.iid === unpaid(s));
        const cost = p.mana.match(/[12WUBRG]/g).map(k => MANA[k]).join(' plus ');
        return p.name + ' costs ' + p.mana + ' (' + cost + '). ' + (land ? 'Click the highlighted ' + land.name + ' to tap it. Follow the highlight until you’ve paid the cost.' : 'You’ve paid the cost.');
      },
      target: s => ({ iid: unpaid(s) }), skipIf: missingPayment, done: s => missingPayment(s) || !unpaid(s) },
    { id: 'cast', lesson: 3, phase: 3, kind: 'action', title: 'Cast a creature',
      text: 'Double-click the highlighted creature in your hand or drag it onto the battlefield.',
      describe: s => 'You paid ' + s.payment.mana + '. Double-click ' + s.payment.name + ' in your hand or drag it onto the battlefield. The stand-in lets your spell resolve.',
      target: s => ({ iid: s.payment ? s.payment.iid : s.cheapCreatureIid }),
      demo: s => ({ from: { iid: s.payment.iid }, to: { selector: BOARD } }),
      skipIf: s => missingPayment(s) || !!unpaid(s),
      done: (s, b) => s.creatures ? s.creatures.some(c => c.iid === (b.payment ? b.payment.iid : b.cheapCreatureIid)) : s.bfCreatures > b.bfCreatures || !s.cheapCreatureIid },
    { id: 'enterstapped', lesson: 3, phase: 3, kind: 'action', title: 'This creature enters tapped',
      text: 'Check the highlighted creature’s rules text. It enters tapped, so click it once to turn it sideways. It can’t block while tapped.',
      skipIf: s => !s.castCreature || !s.castCreature.entersTapped || s.castCreature.tapped,
      target: s => ({ iid: s.castCreature && s.castCreature.iid }), done: s => !s.castCreature || s.castCreature.tapped },
    { id: 'sick', lesson: 3, phase: 4, kind: 'info', title: 'Summoning sickness',
      text: 'SUMMONING SICKNESS means a new creature usually can’t attack or use abilities with a tap symbol until your next turn. An untapped creature can usually still block.',
      describe: s => s.castCreature && s.castCreature.haste ? s.castCreature.name + ' has haste. It could attack immediately or use a tap ability. We’ll wait until next turn to practice attacking.' : '',
      skipIf: s => !s.castCreature, target: s => ({ iid: s.castCreature && s.castCreature.iid }) },
    { id: 'pass2', lesson: 3, phase: 6, kind: 'action', title: 'End the turn',
      text: 'We’ll finish this turn without playing anything else. Press Pass turn once.', ...pass },

    { id: 'untap3', lesson: 4, phase: 0, kind: 'action', title: 'Untap step',
      text: 'Third turn. Press Untap all. Check your cards for upkeep effects before drawing.',
      ...untap },
    { id: 'draw3', lesson: 4, phase: 2, kind: 'action', title: 'Draw step',
      text: 'Click your Library to draw one card before your first main phase.', ...draw },
    { id: 'ready', lesson: 4, phase: 3, kind: 'info', title: 'Check your creatures',
      text: 'No untapped attacker is ready to deal damage. Check whether you can play a land or cast a creature. Give new creatures without haste a turn to get ready.',
      describe: s => s.fighter && (s.fighter.name + ' can attack. ' + (s.fighter.vigilance ? 'It has vigilance, so leave it upright when it attacks. We’ll point an arrow at the opponent.' : 'If you haven’t played a land this turn, you can play one now. Press Next to attack.')),
      target: s => ({ iid: s.fighter && s.fighter.iid }) },
    { id: 'attack', lesson: 4, phase: 4, kind: 'action', title: 'Combat · Attack',
      text: 'Click your highlighted creature once to tap it and declare it as an attacker.',
      skipIf: s => !s.fighter || !s.fighter.canAttack || s.fighter.vigilance || !s.oppPid,
      target: s => ({ iid: s.fighter ? s.fighter.iid : s.bfCreatureIid }),
      done: (s, b) => b.fighter ? !!(s.fighter && s.fighter.iid === b.fighter.iid && s.fighter.tapped) : s.bfCreaturesTapped > b.bfCreaturesTapped || !s.bfCreatures },
    { id: 'arrow', lesson: 4, phase: 4, kind: 'action', title: 'Show who you’re attacking',
      text: 'Right-click the attacker and choose “Send arrow to…”, then click the stand-in opponent. The arrow shows who you’re attacking.',
      describe: s => (s.fighter.vigilance ? 'Vigilance keeps it upright. ' : '') + 'Right-click ' + s.fighter.name + ', choose “Send arrow to…” and click the stand-in opponent’s board.',
      skipIf: s => !s.oppPid || !s.fighter || (s.fighter.vigilance ? !s.fighter.canAttack : !s.fighter.tapped),
      target: () => ({ selector: OPP }), demo: s => ({ arrow: true, from: { iid: s.fighter.iid }, to: { selector: OPP } }),
      done: s => !s.oppPid || (s.arrowSources ? !!s.fighter && s.arrowSources.includes(s.fighter.iid) : s.arrowsToOpp > 0) },
    { id: 'damage', lesson: 4, phase: 4, kind: 'action', title: 'Combat damage',
      text: 'With no blockers, your attacker deals its power in damage to the opponent. Power is the first number of its power and toughness.',
      describe: (s, b) => b.fighter.name + ' has ' + b.fighter.power + ' power (the first number). ' + (b.fighter.doubleStrike ? 'Double strike means it hits twice. ' : '') + 'Unblocked, it deals ' + damage(b) + ' damage. Click ' + (s.oppLife < hit(b) ? '+' : '−') + ' by the opponent’s life until it reads ' + hit(b) + '.',
      skipIf: s => !s.oppPid || !s.fighter || s.fighter.power < 1 || (s.fighter.vigilance ? !s.fighter.canAttack : !s.fighter.tapped),
      target: (s, b = s) => ({ selector: OPP + ' [data-a="olife"][data-d="' + (b.fighter && s.oppLife < hit(b) ? '1' : '-1') + '"]' }),
      done: (s, b) => !s.oppPid || (b.fighter ? s.oppLife === hit(b) : s.oppLife < b.oppLife) },
    { id: 'lifelink', lesson: 4, phase: 4, kind: 'action', title: 'Gain life from lifelink',
      text: 'When your attacker has lifelink, you gain as much life as it deals in damage.',
      describe: (s, b) => 'Lifelink gives you ' + damage(b) + ' life for the damage dealt. Click ' + (s.life > b.life + damage(b) ? '−' : '+') + ' beside your own life until it reads ' + (b.life + damage(b)) + '.',
      skipIf: s => !s.fighter || !s.fighter.lifelink || !s.dealtDamage,
      target: (s, b = s) => {
        const button = ' [data-a="life"][data-d="' + (b.fighter && s.life > b.life + damage(b) ? '-1' : '1') + '"]';
        return { selector: '.mytile' + button + ', #myBar' + button };
      },
      done: (s, b) => s.life === b.life + damage(b) },
    { id: 'main2', lesson: 4, phase: 5, kind: 'info', title: 'Main 2',
      text: 'After combat you get a second main phase. You can still play a land if you haven’t played one this turn, or spend any mana you can make.' },
    { id: 'graveyard', lesson: 4, phase: 5, kind: 'action', title: 'The graveyard',
      text: 'Imagine a spell destroyed the highlighted creature. To practice moving it to the graveyard, right-click it and choose Move to → To graveyard. Attacking by itself doesn’t make a creature die.',
      skipIf: s => !s.bfCreatureIid,
      target: (s, b = s) => ({ iid: b.bfCreatureIid }),
      done: (s, b) => s.graveyardIids ? s.graveyardIids.includes(b.bfCreatureIid) : s.graveyard > b.graveyard },
    { id: 'finish', lesson: 4, phase: 6, kind: 'finish', title: 'Your next turn',
      text: 'Keep practicing against the stand-in or try a different pair of Jumpstart packs. Remember to untap, check upkeep effects and draw when your next turn begins.' }
  ];

  const POLL_MS = 300;
  let lesson = null, ui = null, timer = 0, idx = 0, base = null, hooks = null, ringed = null, ghostKey = '';

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function nodeFor(target) {
    if (!target) return null;
    const selector = target.iid ? '.card[data-iid="' + String(target.iid).replace(/[^\w-]/g, '') + '"]' : target.selector;
    // Grid keeps the standard strip hidden. Stage uses the standard strip but moves the life bar.
    for (const part of String(selector || '').split(',')) {
      if (!part.trim()) continue;
      for (const n of document.querySelectorAll(part.trim())) {
        const r = n.getBoundingClientRect();
        if (r.width && r.height && getComputedStyle(n).visibility !== 'hidden') return n;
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
    ui.phaseText.textContent = step.id === 'draw1' ? '' : step.phase >= 0 ? PHASES[step.phase].name + ': ' + PHASES[step.phase].text : '';
  }

  function abilityButton(label, action) {
    const button = el('button', 'tut-link', label); button.type = 'button'; button.dataset.tut = action;
    button.addEventListener('click', () => { if (hooks && hooks.onAbilities) hooks.onAbilities(); });
    return button;
  }

  function render() {
    const step = STEPS[idx];
    if (!step || !ui) return;
    ui.count.textContent = 'Lesson ' + step.lesson + ' of ' + LESSONS.length + ' · ' + LESSONS[step.lesson - 1];
    ui.bar.style.width = Math.round(((idx + 1) / STEPS.length) * 100) + '%';
    ui.title.textContent = step.title;
    ui.text.textContent = step.text;
    delete ui.text.dataset.message;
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
      if (hooks.onAbilities) ui.actions.appendChild(abilityButton('Practice abilities', 'practice'));
      ui.actions.append(pick, keep);
    }
    ui.root.hidden = false;
  }

  // Keep an intended payment and attacker by instance id. Recomputing the
  // cheapest option after each click would change cards as lands tap.
  function read() {
    const s = hooks.snapshot();
    if (!s) return null;
    const castCreature = lesson.payment && s.creatures.find(c => c.iid === lesson.payment.iid);
    const fighter = lesson.fighterIid ? s.creatures.find(c => c.iid === lesson.fighterIid) :
      (castCreature && castCreature.canAttack ? castCreature : s.creatures.find(c => c.canAttack));
    return { ...s, payment: lesson.payment, castCreature, fighter, dealtDamage: lesson.dealtDamage,
      skippedPass: lesson.passSeq === s.turnSeq || !s.myTurn,
      drew: s.libraryCount < lesson.libraryCount, playedLand: s.bfLands > lesson.landCount };
  }

  function advance() {
    if (!hooks || idx >= STEPS.length - 1) { stop(); return; }
    const s = read();
    if (!s) { stop(); return; }
    const previous = STEPS[idx];
    if (previous.id === 'damage') {
      lesson.dealtDamage = s.dealtDamage = !!s.oppPid && previous.done(s, base);
    }
    do {
      const id = STEPS[++idx].id;
      if (id === 'pass1' || id === 'pass2') {
        // Compare against the end of the old turn so Auto-Draw and early
        // draws before our poll both count. Untap uses the actual tap state.
        lesson.passSeq = s.turnSeq;
        lesson.libraryCount = s.libraryCount;
        lesson.landCount = s.bfLands;
      }
      if (id === 'pay') lesson.payment = s.payment = s.spell;
      if (id === 'ready') lesson.fighterIid = s.fighter && s.fighter.iid;
      if (id === 'graveyard' && s.fighter) s.bfCreatureIid = s.fighter.iid;
    } while (STEPS[idx].skipIf && STEPS[idx].skipIf(s));
    base = s;
    clearGhost();
    render();
    tick(true);
  }

  function tick(noAdvance) {
    if (!hooks) return;
    const s = read();
    if (!s) { stop(); return; }
    const step = STEPS[idx];
    if (!noAdvance && step.kind === 'action') {
      if (step.id === 'cast' && !missingPayment(s) && unpaid(s)) {
        // A learner used Undo or untapped a source. Restore the same payment.
        idx = STEPS.findIndex(t => t.id === 'pay');
        base = s;
        clearGhost(); render(); tick(true); return;
      }
      if (step.done(s, base)) { advance(); return; }
      // Cards may have left play or gone to a different zone while the tip
      // was open. Don't keep pointing to something the player can't use.
      if ((step.id === 'cast' && missingPayment(s)) ||
          (['attack', 'arrow', 'damage'].includes(step.id) && !s.fighter) ||
          (step.id === 'graveyard' && !s.creatures.some(c => c.iid === base.bfCreatureIid)) ||
          (['land1', 'land2'].includes(step.id) && !s.handIids.includes(base.handLandIid))) {
        advance(); return;
      }
    }
    if (ui.root.classList.contains('tut-collapsed')) { clearRing(); clearGhost(); return; }
    const folded = (step.id === 'zones' || step.id === 'land1' || step.id === 'land2' || step.id === 'cast') &&
      nodeFor({ selector: '[data-a="foldhand"][aria-expanded="false"]' });
    const waiting = (step.id === 'pass1' || step.id === 'pass2') && !s.myTurn;
    const message = folded ? 'Click Show hand to see your cards.' : waiting ? 'The stand-in is taking its turn. It will pass back automatically.' :
      (step.describe && step.describe(s, base)) || step.text;
    // Symbols render as SVGs. Comparing textContent would replace focused
    // links on every poll, closing the learner's mana explanation.
    if (ui.text.dataset.message !== message || ui.text.dataset.step !== step.id) {
      ui.text.dataset.message = message;
      ui.text.dataset.step = step.id;
      if (root.CTGlossary) ui.text.innerHTML = root.CTGlossary.rich(message);
      else ui.text.textContent = message;
    }
    ring(folded ? { selector: '[data-a="foldhand"][aria-expanded="false"]' } : step.target ? step.target(s, base) : null);
    ghost(!folded && step.kind === 'action' && step.demo ? step.demo(s, base) : null);
  }

  function build() {
    const root_ = el('div', 'tut-tip'); root_.id = 'tutorialTip'; root_.setAttribute('role', 'status'); root_.setAttribute('aria-live', 'polite'); root_.hidden = true;
    const head = el('div', 'tut-head');
    const count = el('span', 'tut-count');
    const off = el('button', 'tut-link', 'Skip all tips'); off.type = 'button'; off.dataset.tut = 'skipall';
    off.addEventListener('click', () => stop());
    const toggle = el('button', 'tut-link', 'Hide tip'); toggle.type = 'button'; toggle.dataset.tut = 'toggle';
    toggle.setAttribute('aria-expanded', 'true');
    toggle.addEventListener('click', () => {
      const collapsed = root_.classList.toggle('tut-collapsed');
      toggle.textContent = collapsed ? 'Show tip' : 'Hide tip';
      toggle.setAttribute('aria-expanded', String(!collapsed));
      tick(false);
    });
    head.appendChild(count);
    if (hooks.onAbilities) head.appendChild(abilityButton('Abilities', 'abilities'));
    head.append(toggle, off);
    const barWrap = el('div', 'tut-barwrap'), bar = el('i', 'tut-bar'); barWrap.appendChild(bar);
    const phases = el('div', 'tut-phases'); phases.setAttribute('aria-label', 'The seven milestones in a turn');
    PHASES.forEach(p => phases.appendChild(el('span', 'tut-phase', p.name)));
    const phaseText = el('p', 'tut-phasetext');
    const title = el('b', 'tut-title'), text = el('p', 'tut-text'), actions = el('div', 'tut-actions');
    root_.append(head, barWrap, phases, phaseText, title, text, actions);
    document.body.appendChild(root_);
    const ghost_ = el('div', 'tut-ghost'); ghost_.hidden = true; ghost_.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ghost_);
    return { root: root_, count, bar, phases, phaseText, title, text, actions, ghost: ghost_ };
  }

  // hooks: { snapshot(): the table snapshot or null, onAbilities(): opens the ability guide, onPickPacks(): called from the last tip, onStop(): called whenever the tips end }
  function start(h) {
    stop(true);
    hooks = h; idx = 0; base = hooks.snapshot();
    if (!base) { hooks = null; return; }
    lesson = { libraryCount: base.libraryCount, landCount: base.bfLands };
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
    const h = hooks; hooks = null; base = null; lesson = null;
    if (!quiet && h && h.onStop) { try { h.onStop(); } catch (e) { /* the game must never break because a tip ended */ } }
  }

  root.CTTutorial = { STEPS, PHASES, LESSONS, start, stop, active: () => !!hooks, _stepIndex: () => idx };
})(typeof window === 'undefined' ? globalThis : window);
