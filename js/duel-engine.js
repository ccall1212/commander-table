/* Single-device practice for the ten teaching packs. No storage, timers, DOM or
 * network. All state (including choices mid-combat) survives a JSON round trip.
 *
 * Teaching shortcuts: a prepared seven on both sides, human goes first, automatic
 * mana/Thriving colors and damage assignment, no hand limit, stack or priority.
 * Spells resolve immediately. Main phases and combat give the player windows
 * for useful targets, including flash before blocks and tricks after blocks.
 */
(function (root) {
  'use strict';
  const def = c => root.CTDuelCards[c.name];
  const find = (cards, id) => cards.find(c => c.id === id);
  const has = (c, name) => c.abilities.includes(name);
  const who = n => n ? 'Computer' : 'You';
  const own = n => n ? 'Computer’s ' : 'Your ';
  const note = (s, text) => s.log.push(text);

  function player(ids, owner, rng) {
    const packs = ids.map(id => root.CTTeachingPacks.find(p => p.id === id));
    if (ids.length !== 2 || packs.includes(undefined) || ids[0] === ids[1]) throw new Error('Choose two different teaching packs.');
    const colors = [...new Set(packs.map(p => p.colors))];
    const cards = [];
    for (const pack of packs) for (const [qty, name] of pack.cards) {
      for (let i = 0; i < qty; i++) {
        const c = { id: owner * 40 + cards.length + 1, name, owner, tapped: false, sick: false };
        if (def(c).kind === 'land') c.colors = def(c).thriving ? colors.slice() : [def(c).color];
        cards.push(c);
      }
    }
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    const take = test => cards.splice(cards.findIndex(test), 1)[0];
    const basic = c => def(c).kind === 'land' && !def(c).thriving;
    const hand = colors.map(color => take(c => basic(c) && def(c).color === color));
    while (hand.length < 3) hand.push(take(basic));
    hand.push(take(c => def(c).kind === 'creature' && def(c).cost <= 2));
    while (hand.length < 7) hand.push(take(c => def(c).kind !== 'land'));
    return { life: 20, packs: ids.slice(), colors, hand, library: cards, lands: [], creatures: [], graveyard: [], exile: [], playedLand: false };
  }

  function create(human, computer, rng = Math.random) {
    return { players: [player(human, 0, rng), player(computer, 1, rng)], active: 0, turn: 1, phase: 'main1',
      attackers: [], blocks: {}, blocked: [], winner: null, log: ['You go first. Both players start with three basic lands in hand.'] };
  }

  function stats(s, c) {
    const d = def(c), auras = (c.auras || []).map(a => a.name);
    const abilities = [...new Set([...d.abilities, ...(c.gained || [])])];
    const wind = auras.filter(a => a === 'One With the Wind').length;
    if (wind && !abilities.includes('flying')) abilities.push('flying');
    const stopped = auras.includes('Arrest') || auras.includes('Pacifism');
    const attacking = s.phase !== 'attack' && s.attackers.includes(c.id);
    const p = (d.p || 0) + 2 * wind + (c.dp || 0) + (attacking && c.name === 'Grasping Scoundrel' ? 1 : 0)
      - 4 * auras.filter(a => a === 'Slimebind').length;
    const ready = d.kind === 'creature' && !stopped && !c.tapped && !!find(s.players[c.owner].creatures, c.id);
    return { p, t: (d.t || 0) + 2 * wind + (c.dt || 0), abilities, canBlock: ready,
      canAttack: ready && (!c.sick || abilities.includes('haste')) };
  }

  function checkEnd(s) {
    if (s.winner !== null) return;
    const [you, bot] = s.players.map(p => p.life <= 0 || p.emptyDraw);
    if (!you && !bot) return;
    s.winner = you && bot ? 2 : you ? 1 : 0;
    s.phase = 'over';
    note(s, ['You win!', 'Computer wins.', 'The game is a draw.'][s.winner]);
  }

  function draw(s, n, count = 1) {
    const p = s.players[n];
    for (let i = 0; i < count; i++) {
      if (!p.library.length) {
        p.emptyDraw = true;
        note(s, who(n) + ' ran out of cards to draw.');
        break;
      }
      p.hand.push(p.library.shift());
    }
  }

  // Pay the colored pip first. Spend basics before flexible lands and try to
  // preserve a source of the second color for another spell this turn.
  function payment(p, cost, color) {
    const free = p.lands.filter(c => !c.tapped).sort((a, b) => a.colors.length - b.colors.length);
    const first = free.find(c => c.colors.includes(color));
    if (!first || free.length < cost) return null;
    const used = [first];
    while (used.length < cost) {
      const rest = free.filter(c => !used.includes(c));
      const duplicate = rest.find(c => rest.some(o => o !== c && o.colors.includes(c.colors[0])));
      // If this is the last mana of each color, leave a pip for a second spell.
      const spare = duplicate || rest.find(c => !p.hand.some(x => def(x).cost > 0 &&
        def(x).cost <= free.length - cost && c.colors.includes(def(x).color)));
      used.push(spare || rest[0]);
    }
    return used;
  }

  function blocksFor(s, attacker) {
    return s.players[1 - s.active].creatures.filter(b => s.blocks[b.id] === attacker.id);
  }
  function canBlock(s, b, a) {
    const guard = stats(s, b), flies = has(stats(s, a), 'flying');
    if (!guard.canBlock || a.name === 'Triton Shorestalker' || (b.name === 'Welkin Tern' && !flies)) return false;
    return !flies || has(guard, 'flying') || has(guard, 'reach');
  }
  function badMenace(s) {
    return s.players[s.active].creatures.find(c => has(def(c), 'menace') && blocksFor(s, c).length === 1);
  }
  const inCombat = (s, c) => s.attackers.includes(c.id) || !!s.blocks[c.id];
  const friendly = {
    'Moment of Triumph': [2, 2], 'Defiant Strike': [1, 0], Leap: [0, 0, 'flying'],
    'Brute Strength': [3, 1, 'trample'], 'Kindled Fury': [1, 0, 'first-strike'],
    'Giant Growth': [3, 3], "Predator's Strike": [3, 3, 'trample']
  };
  const burn = { 'Divine Arrow': 4, Shock: 2, 'Bathe in Dragonfire': 4, 'Volcanic Hammer': 3 };
  const fights = ['Prey Upon', 'Bite Down', 'Clear Shot', 'Band Together'];
  const freeze = ['Watertrap Weaver', 'Frost Trickster', 'Crippling Chill'];

  // Only offer helpful targeting directions (e.g. pump your own creature,
  // shoot the opposing player). The same list supplies human and bot moves.
  function plays(s, n) {
    const p = s.players[n], other = s.players[1 - n], ownCards = p.creatures, foes = other.creatures;
    const main = s.active === n && (s.phase === 'main1' || s.phase === 'main2');
    const list = [];
    for (const c of p.hand) {
      const d = def(c), name = c.name;
      if (d.kind === 'land') {
        if (main && !p.playedLand) list.push({ kind: 'play', id: c.id, label: 'Play ' + name });
        continue;
      }
      if (!main && !d.type.includes('Instant') && !has(d, 'flash')) continue;
      if (!payment(p, d.cost, d.color)) continue;
      const add = (target, source, second) => {
        const action = { kind: 'play', id: c.id, label: 'Cast ' + name };
        if (source) { action.source = source.id; action.label = source.name; }
        if (second) { action.source2 = second.id; action.label += ' + ' + second.name; }
        if (target) {
          action.target = target.id;
          const bounce = name === 'Unsummon' || name === 'Disperse' || name === 'Drag Under';
          const prefix = bounce ? (target.owner === n ? 'your ' : 'their ') : '';
          action.label = (source ? action.label : name) + ' → ' + prefix + target.name;
        }
        list.push(action);
      };
      const targets = array => array.forEach(t => add(t));
      if (name === 'Network Disruptor') {
        const options = foes.concat(other.lands);
        targets(options.length ? options : p.lands);
      } else if (d.kind === 'creature') {
        if (freeze.includes(name) && foes.length) targets(foes);
        else add();
      } else if (friendly[name] || name === 'One With the Wind') targets(ownCards);
      else if (fights.includes(name)) {
        for (const enemy of foes) ownCards.forEach((src, i) => {
          add(enemy, src);
          if (name === 'Band Together') for (const second of ownCards.slice(i + 1)) add(enemy, src, second);
        });
      } else if (name === 'Divination' || name === "Night's Whisper") add();
      else if (name === 'Raise Dead') targets(p.graveyard.filter(x => def(x).kind === 'creature'));
      else if (name === 'Unsummon' || name === 'Disperse' || name === 'Drag Under') {
        targets(foes.concat(ownCards));
        if (name === 'Disperse') targets(ownCards.concat(foes).flatMap(x => x.auras || []));
      } else if (name === "Eyeblight's Ending") targets(foes.filter(x => !/\bElf\b/.test(def(x).type)));
      else if (name === 'Reave Soul') targets(foes.filter(x => stats(s, x).p <= 3));
      else if (name === 'Divine Arrow') targets(foes.filter(x => inCombat(s, x)));
      else if (name === 'Rebuke') targets(foes.filter(x => s.attackers.includes(x.id)));
      else {
        targets(foes);
        if (name === 'Shock' || name === 'Volcanic Hammer') add({ id: n ? -1 : -2, name: n ? 'you' : 'computer' });
      }
    }
    for (const c of ownCards) {
      if (c.name === 'Minotaur Sureshot' && !c.auras.some(a => a.name === 'Arrest') && payment(p, 2, 'R'))
        list.push({ kind: 'activate', id: c.id, label: '+1 power for two mana' });
    }
    return list;
  }

  function actions(s) {
    if (s.winner !== null) return [];
    const [me, computer] = s.players, list = s.phase === 'attack' ? [] : plays(s, 0);
    const next = label => list.push({ kind: 'next', label });
    if (s.phase === 'main1') next('Choose attackers');
    if (s.phase === 'main2') next('End turn');
    if (s.phase === 'tricks') next('Deal damage');
    if (s.phase === 'attack') {
      const ready = me.creatures.filter(c => stats(s, c).canAttack);
      for (const c of ready) list.push({ kind: 'attack', id: c.id, label: (s.attackers.includes(c.id) ? 'Hold back ' : 'Attack with ') + c.name });
      if (ready.length) list.push({ kind: 'all', label: ready.length === s.attackers.length ? 'Clear attackers' : 'Attack all' });
      next(s.attackers.length ? 'Attack with ' + s.attackers.length : 'Skip combat');
    }
    if (s.phase === 'block') {
      for (const a of computer.creatures.filter(c => s.attackers.includes(c.id))) {
        const options = me.creatures.filter(c => canBlock(s, c, a));
        for (const b of options) {
          const assigned = s.blocks[b.id] === a.id;
          if (!assigned && has(def(a), 'menace') && options.length < 2) continue;
          list.push({ kind: 'block', id: b.id, target: a.id, label: (assigned ? 'Unblock ' : 'Block ') + a.name });
        }
      }
      if (!badMenace(s)) next(Object.keys(s.blocks).length ? 'Confirm blocks' : 'No blocks');
    }
    return list;
  }

  function boost(c, p, t, ability) {
    c.dp = (c.dp || 0) + p;
    c.dt = (c.dt || 0) + t;
    if (ability) c.gained = [...(c.gained || []), ability];
  }
  // Optional visual cues describe resolved public actions. Keep them out of
  // snapshots, undo, forecasts and the random stream used to play a game.
  function deal(s, source, target, amount, effects, step, attacker, blocker) {
    if (amount <= 0) return;
    // Record what actually connected, before death, cleanup or a bot turn
    // removes a blocker or clears a temporary ability. A flying blocker stays put.
    const player = typeof target === 'number';
    const combatant=attacker || blocker;
    effects?.push({ type:'hit', id:source.id, owner:source.owner, target:player ? -1-target : target.id, amount, step,
      lane:blocker ? target.id : source.id, lifelink:has(def(source),'lifelink'),
      blade:combatant && has(combatant,'double-strike') ? (step==='first'?'first':'second') :
        step==='first' ? 'single' : null,
      haste:!!attacker && has(attacker,'haste'),
      menace:!!attacker && has(attacker,'menace'),
      vigilance:!!attacker && has(attacker,'vigilance'),
      reach:!!attacker && !player && has(attacker,'flying') && has(def(target),'reach'),
      flying: !!attacker && has(attacker,'flying'),
      deathtouch: !player && has(def(source),'deathtouch'),
      trample: player && !!attacker && has(attacker,'trample') && s.blocked.includes(source.id) });
    if (player) {
      s.players[target].life -= amount;
      note(s, source.name + ' deals ' + amount + ' to ' + (target ? 'the computer.' : 'you.'));
    } else {
      note(s, own(source.owner) + source.name + ' deals ' + amount + ' to ' + (target.owner ? 'the computer’s ' : 'your ') +
        target.name + (has(def(source), 'deathtouch') ? ' (deathtouch).' : '.'));
      target.damage = (target.damage || 0) + amount;
      if (has(def(source), 'deathtouch')) target.lethal = true;
    }
    if (has(def(source), 'lifelink')) {
      s.players[source.owner].life += amount;
      note(s, 'Lifelink gives ' + (source.owner ? 'the computer ' : 'you ') + amount + ' life.');
    }
  }

  // A creature that changes zones loses all modifiers. Attached Auras go
  // to their own owners' graveyards. Keep s.blocked until combat is over.
  function leave(s, c, zone, effects) {
    effects?.push({ type:'leave', id:c.id, owner:c.owner, zone });
    const p = s.players[c.owner];
    for (const aura of c.auras || []) s.players[aura.owner].graveyard.push(aura);
    p.creatures.splice(p.creatures.indexOf(c), 1);
    p[zone].push({ id: c.id, name: c.name, owner: c.owner, tapped: false, sick: false });
    s.attackers = s.attackers.filter(id => id !== c.id);
    if (zone === 'graveyard' && c.name === "Malcator's Watcher") {
      draw(s, c.owner);
      note(s, own(c.owner) + c.name + ' lets its controller draw a card.');
    }
    delete s.blocks[c.id];
    for (const b in s.blocks) if (s.blocks[b] === c.id) delete s.blocks[b];
    note(s, own(c.owner) + c.name + (zone === 'hand' ? ' returns to hand.' : zone === 'exile' ? ' is exiled.' : ' dies.'));
  }
  function sweep(s, effects) {
    for (const p of s.players) for (const c of p.creatures.slice()) {
      if (c.lethal || (c.damage || 0) >= stats(s, c).t) leave(s, c, c.exileOnDeath ? 'exile' : 'graveyard', effects);
    }
    checkEnd(s);
  }

  function cast(s, n, action, effects) {
    const p = s.players[n], other = s.players[1 - n];
    if (action.kind === 'activate') {
      const paid = payment(p, 2, 'R');
      effects?.push({ type:'activate', id:action.id, owner:n, color:'R', paid:paid.map(l=>l.id) });
      paid.forEach(l => { l.tapped = true; });
      boost(find(p.creatures, action.id), 1, 0);
      note(s, own(n) + 'Minotaur Sureshot gets +1 power this turn.');
      return;
    }
    const c = p.hand.splice(p.hand.findIndex(x => x.id === action.id), 1)[0], d = def(c);
    if (d.kind === 'land') {
      effects?.push({ type:'land', id:c.id, owner:n, color:d.color, paid:[] });
      p.playedLand = true;
      c.tapped = d.thriving;
      p.lands.push(c);
      note(s, who(n) + (n ? ' plays ' : ' play ') + c.name + (c.tapped ? ' tapped.' : '.'));
      return;
    }
    const paid = payment(p, d.cost, d.color);
    effects?.push({ type:d.kind, id:c.id, owner:n, color:d.color, target:action.target,
      flash:has(d,'flash'), haste:has(d,'haste'), paid:paid.map(l=>l.id) });
    paid.forEach(l => { l.tapped = true; });
    const board = p.creatures.concat(other.creatures);
    const target = find(board.concat(other.lands, p.lands, p.graveyard, board.flatMap(x => x.auras)), action.target);
    const source = find(p.creatures, action.source);
    note(s, who(n) + (n ? ' casts ' : ' cast ') + c.name + (target ? ' on ' + target.name : '') + '.');
    if (d.kind === 'creature') {
      c.sick = !has(d, 'haste');
      c.tapped = c.name === 'Shambling Ghoul';
      c.auras = [];
      c.damage = 0;
      p.creatures.push(c);
    } else if (d.type.includes('Aura')) target.auras.push(c);
    else p.graveyard.push(c);

    if (friendly[c.name]) boost(target, ...friendly[c.name]);
    if (burn[c.name]) deal(s, c, target || 1 - n, burn[c.name], effects, 'spell');
    if (target && freeze.includes(c.name)) {
      target.tapped = true;
      target.frozen = true;
      note(s, target.name + ' will skip its next untap.');
    }
    if (fights.includes(c.name)) {
      if (c.name === 'Clear Shot') boost(source, 1, 1);
      deal(s, source, target, stats(s, source).p, effects, 'spell');
      if (action.source2) {
        const second = find(p.creatures, action.source2);
        deal(s, second, target, stats(s, second).p, effects, 'spell');
      }
      if (c.name === 'Prey Upon') deal(s, target, source, stats(s, target).p, effects, 'spell');
    }
    switch (c.name) {
      case 'Network Disruptor': target.tapped = true; break;
      case 'Angel of Mercy': p.life += 3; note(s, 'Angel of Mercy grants 3 life.'); break;
      case 'Moment of Triumph': p.life += 2; break;
      case 'Bloodhunter Bat': other.life -= 2; p.life += 2; note(s, 'Bloodhunter Bat drains 2 life.'); break;
      case 'Cloudkin Seer': case 'Elvish Visionary': case 'Leap': case 'Defiant Strike': case 'Crippling Chill':
        draw(s, n); break;
      case "Night's Whisper": p.life -= 2; draw(s, n, 2); break;
      case 'Divination': draw(s, n, 2); break;
      case 'Raise Dead': p.hand.push(p.graveyard.splice(p.graveyard.indexOf(target), 1)[0]); break;
      case 'Disfigure': boost(target, -2, -2); break;
      case "Ob Nixilis's Cruelty": boost(target, -5, -5); target.exileOnDeath = true; break;
      case 'Rebuke': case "Eyeblight's Ending": case 'Reave Soul': target.lethal = true; break;
      case 'Drag Under': leave(s, target, 'hand', effects); draw(s, n); break;
      case 'Unsummon': case 'Disperse':
        if (def(target).kind === 'creature') leave(s, target, 'hand', effects);
        else {
          const holder = board.find(x => x.auras.includes(target));
          holder.auras.splice(holder.auras.indexOf(target), 1);
          s.players[target.owner].hand.push(target);
        }
        break;
    }
    sweep(s, effects);
  }

  function declare(s) {
    const names = [];
    for (const c of s.players[s.active].creatures) if (s.attackers.includes(c.id)) {
      if (!has(def(c), 'vigilance')) c.tapped = true;
      names.push(c.name);
    }
    s.phase = 'block';
    note(s, who(s.active) + (s.active ? ' attacks with ' : ' attack with ') + names.join(', ') + '.');
  }
  function lockBlocks(s) {
    s.blocked = [...new Set(Object.values(s.blocks))];
    s.phase = 'tricks';
    for (const a of s.players[s.active].creatures.filter(c => s.blocked.includes(c.id))) {
      note(s, blocksFor(s, a).map(c => c.name).join(' + ') + ' → blocking ' + a.name + '.');
    }
  }
  const strikes = (st, early) => has(st, 'double-strike') || has(st, 'first-strike') === early;
  function combat(s, effects) {
    // Mark all damage in a step before checking for deaths. A creature that
    // already blocked still stops the attacker if it leaves, except for trample.
    for (const early of [true, false]) {
      for (const a of s.players[s.active].creatures.filter(c => s.attackers.includes(c.id))) {
        const st = stats(s, a), blockers = blocksFor(s, a), trample = has(st, 'trample');
        let left = strikes(st, early) ? Math.max(0, st.p) : 0;
        blockers.forEach((b, i) => {
          const guard = stats(s, b);
          const lethal = has(st, 'deathtouch') ? 1 : guard.t - (b.damage || 0);
          const amount = !trample && i === blockers.length - 1 ? left : Math.min(left, lethal);
          deal(s, a, b, amount, effects, early ? 'first' : 'normal', st);
          left -= amount;
          if (strikes(guard, early)) deal(s, b, a, guard.p, effects, early ? 'first' : 'normal', null, guard);
        });
        if (!s.blocked.includes(a.id) || trample) deal(s, a, 1 - s.active, left, effects, early ? 'first' : 'normal', st);
      }
      sweep(s, effects);
      if (s.winner !== null) return;
    }
    s.attackers = []; s.blocks = {}; s.blocked = [];
    s.phase = 'main2';
  }

  // Forecast only the board in front of the player. A death trigger can draw
  // from an empty library, so keep counts, never card identities or hand data.
  // While choosing attackers, don't predict which blocks the computer will make.
  function previewCombat(s) {
    if (!['attack', 'block', 'tricks'].includes(s.phase) || (s.phase === 'block' && badMenace(s))) return null;
    const players = s.players.map(p => ({
      life: p.life, creatures: p.creatures.map(c => ({ ...c })),
      library: new Array(p.library.length), hand: [], graveyard: [], exile: []
    }));
    const sim = { players, active: s.active, phase: 'tricks', winner: null, log: [],
      attackers: s.attackers.slice(), blocks: { ...s.blocks },
      blocked: s.phase === 'tricks' ? s.blocked.slice() : Object.values(s.blocks) };
    combat(sim);
    return {
      life: players.map(p => p.life),
      delta: players.map((p, i) => p.life - s.players[i].life),
      lost: s.players.map((p, i) => p.creatures.filter(c => !find(players[i].creatures, c.id)).map(c => c.id)),
      winner: sim.winner, log: sim.log
    };
  }

  function pass(s) {
    for (const p of s.players) for (const c of p.creatures) {
      c.damage = 0; c.dp = 0; c.dt = 0; c.gained = []; c.exileOnDeath = false;
    }
    s.active = 1 - s.active;
    if (!s.active) s.turn++;
    s.phase = 'main1';
    const p = s.players[s.active];
    p.playedLand = false;
    for (const c of p.creatures.concat(p.lands)) {
      if (!c.frozen) c.tapped = false;
      c.frozen = false; c.sick = false;
    }
    draw(s, s.active);
    checkEnd(s);
  }

  // The computer sees the public board and its own hand. Favor playing a
  // creature on curve, removing a threat and saving instant boosts for combat.
  const power = (s, c) => Math.max(0, stats(s, c).p);
  function value(s, c) {
    const x = stats(s, c);
    return Math.max(0, x.p) + x.t / 2 + (has(x, 'flying') ? 1 : 0) +
      (has(x, 'lifelink') || has(x, 'deathtouch') ? 1 : 0) + (has(x, 'double-strike') ? x.p : 0);
  }
  function playScore(s, a, player) {
    const bot = s.players[player], enemy = s.players[1 - player], tricks = s.phase === 'tricks';
    if (a.kind === 'activate') {
      const c = find(bot.creatures, a.id);
      return tricks && inCombat(s, c) ? 2 : 0;
    }
    const c = find(bot.hand, a.id), d = def(c), name = c.name;
    const foe = find(enemy.creatures, a.target), friend = find(bot.creatures, a.target);
    if (d.kind === 'land') {
      const newColor = c.colors.some(color => !bot.lands.some(l => l.colors.includes(color)));
      const need = bot.hand.some(x => def(x).kind === 'creature' && def(x).color === d.color && def(x).cost === bot.lands.length + 1);
      return 100 + (newColor ? 5 : 0) + (need && !d.thriving ? 3 : 0) - (d.thriving ? 1 : 0);
    }
    if (d.kind === 'creature') {
      if (tricks) return 0;
      const tap = foe && !foe.tapped && stats(s, foe).canBlock ? value(s, foe) / 3 : 0;
      return 6 + d.cost + tap + (has(d, 'haste') ? 1 : 0);
    }
    if (a.target < 0) return enemy.life <= burn[name] ? 60 : enemy.life <= 5 ? 8 : 0;
    if (name === 'Raise Dead') return 3 + def(find(bot.graveyard, a.target)).cost;
    if (name === 'Divination' || name === "Night's Whisper") return bot.library.length > 2 && bot.life > 2 ? 5 : 0;
    if (name === 'One With the Wind') return friend && !friend.auras.some(a => ['Arrest','Pacifism'].includes(a.name)) ?
        6 + power(s,friend) + (stats(s,friend).canAttack ? 5 : 0) + (has(stats(s,friend), 'double-strike') ? 4 : 0) : 0;
    if (friendly[name]) {
      if (!friend) return 0;
      if (name === 'Leap') return !tricks && stats(s, friend).canAttack && !has(stats(s, friend), 'flying') ? 4 + power(s, friend) : 0;
      if (tricks && inCombat(s, friend)) return 5 + (has(def(friend), 'double-strike') ? 4 : 0) + (s.blocks[friend.id] || blocksFor(s, friend).length ? 2 : 0);
      return 0;
    }
    if (!foe) {
      // Disperse an Aura on one of our own creatures.
      return name === 'Disperse' && bot.creatures.some(x => x.auras.some(c => c.id === a.target && c.owner !== player)) ? 9 : 0;
    }
    if (tricks && !inCombat(s, foe)) return 0;
    const f = stats(s, foe), life = f.t - (foe.damage || 0);
    if (foe.auras.some(x => x.name === 'Arrest' || x.name === 'Pacifism')) return 0;
    if ((burn[name] || name === 'Disfigure') && (burn[name] || 2) < life) return 0;
    if (name === 'Slimebind' && f.p < 2) return 0;
    if (name === 'Crippling Chill' && (foe.frozen || tricks)) return 0;
    if (a.source) {
      const x = find(bot.creatures, a.source), y = find(bot.creatures, a.source2);
      const amount = power(s, x) + (y ? power(s, y) : 0) + (name === 'Clear Shot' ? 1 : 0);
      if (amount < life && ![x, y].some(card => card && power(s, card) && has(def(card), 'deathtouch'))) return 0;
      if (name === 'Prey Upon' && kills(s, [foe], x) && value(s, x) >= value(s, foe)) return 0;
    }
    return 4 + value(s, foe) + (inCombat(s, foe) ? 2 : 0) - (name === 'Disperse' || name === 'Unsummon' ? 2 : 0);
  }

  function botPlays(s, rng, effects) {
    // Every play spends lands or uses the one land drop. Resolve one at
    // a time so a draw or bounced creature can change the best next move.
    while (s.winner === null) {
      let best, high = 0;
      for (const a of plays(s, 1)) {
        const score = playScore(s, a, 1);
        if (score > 0 && score >= high && (!best || score > high || rng() < .5)) {
          best = a; high = score;
        }
      }
      if (!best) break;
      cast(s, 1, best, effects);
    }
  }

  function kills(s, group, target) {
    const harm = group.reduce((sum, c) => {
      const st = stats(s, c);
      return sum + (st.p > 0 && has(st, 'deathtouch') ? 100 : Math.max(0, st.p) * (has(st, 'double-strike') ? 2 : 1));
    }, 0);
    return harm + (target.damage || 0) >= stats(s, target).t;
  }
  function recommendedAttacks(s, player) {
    const bot = s.players[player], enemy = s.players[1 - player];
    const ready = bot.creatures.filter(c => stats(s, c).canAttack && power(s, c) > 0);
    const guards = enemy.creatures.filter(c => stats(s, c).canBlock);
    const swarm = ready.length > guards.length + 1 || enemy.life <= ready.length;
    return ready.filter(a => {
      const options = guards.filter(c => canBlock(s, c, a));
      if (swarm || options.length < (has(def(a), 'menace') ? 2 : 1)) return true;
      return !options.some(b => {
        if (strikes(stats(s, b), true) && !strikes(stats(s, a), true) &&
            (has(stats(s, b), 'deathtouch') || power(s, b) >= stats(s, a).t)) return true;
        const trade = kills(s, [a], b);
        if (trade && strikes(stats(s, a), true) && !strikes(stats(s, b), true)) return false;
        return kills(s, [b], a) && (!trade || value(s, b) + 1 < value(s, a));
      });
    }).map(c => c.id);
  }
  function botBlocks(s) {
    const [enemy, bot] = s.players;
    const attackers = enemy.creatures.filter(c => s.attackers.includes(c.id)).sort((a, b) => value(s, b) - value(s, a));
    let risk = attackers.reduce((n, a) => n + power(s, a) * (has(def(a), 'double-strike') ? 2 : 1), 0);
    for (const a of attackers) {
      const guards = bot.creatures.filter(b => !s.blocks[b.id] && canBlock(s, b, a));
      const min = has(def(a), 'menace') ? 2 : 1;
      if (guards.length < min) continue;
      const grade = b => (kills(s, [a], b) ? 0 : 10) + (kills(s, [b], a) ? 5 : 0) - value(s, b) / 3;
      guards.sort((b, c) => grade(c) - grade(b));
      let team = guards.slice(0, min);
      if (!kills(s, team, a) && guards.length > min) {
        const extra = guards.find(b => !team.includes(b) && kills(s, team.concat(b), a));
        if (extra) team.push(extra);
      }
      if (kills(s, [a], team[0]) && !kills(s, team, a) && risk < bot.life && bot.life > 5) continue;
      team.forEach(b => { s.blocks[b.id] = a.id; });
      risk -= power(s, a);
    }
  }

  function nextPhase(s, rng, effects) {
    if (s.phase === 'main1') { s.phase = 'attack'; return; }
    if (s.phase === 'attack') {
      if (!s.attackers.length) { s.phase = 'main2'; return; }
      declare(s);
      botBlocks(s);
      lockBlocks(s);
      return;
    }
    if (s.phase === 'block') { lockBlocks(s); return; }
    if (s.phase === 'tricks') {
      botPlays(s, rng, effects);
      if (s.winner === null) combat(s, effects);
      if (s.winner === null && s.active === 1) {
        botPlays(s, rng, effects);
        if (s.winner === null) pass(s);
      }
      return;
    }
    pass(s);
    botPlays(s, rng, effects);
    if (s.winner !== null) return;
    s.attackers = recommendedAttacks(s, 1);
    if (s.attackers.length) declare(s);
    else { note(s, 'Computer passes without attacking.'); pass(s); }
  }

  function act(s, request, rng = Math.random, effects) {
    const a = request && actions(s).find(candidate =>
      ['kind', 'id', 'target', 'source', 'source2'].every(k => candidate[k] === request[k]));
    if (!a) return false;
    switch (a.kind) {
      case 'play': case 'activate': cast(s, 0, a, effects); break;
      case 'next': nextPhase(s, rng, effects); break;
      case 'attack':
        if (s.attackers.includes(a.id)) s.attackers = s.attackers.filter(id => id !== a.id);
        else s.attackers.push(a.id);
        break;
      case 'all': {
        const ready = s.players[0].creatures.filter(c => stats(s, c).canAttack).map(c => c.id);
        s.attackers = s.attackers.length === ready.length ? [] : ready;
        break;
      }
      case 'block':
        if (s.blocks[a.id] === a.target) delete s.blocks[a.id];
        else s.blocks[a.id] = a.target;
        break;
    }
    return true;
  }

  // The guide uses the same public information as the opponent. Never undo
  // a player's chosen attackers or blocks unless the block is illegal.
  function suggest(s, choices = actions(s)) {
    const next = choices.find(a => a.kind === 'next');
    if (s.phase === 'attack') {
      const ids = recommendedAttacks(s, 0);
      return choices.find(a => a.kind === 'attack' && !s.attackers.includes(a.id) && ids.includes(a.id)) || next;
    }
    if (s.phase === 'block') {
      const blocks = choices.filter(a => a.kind === 'block');
      const lone = badMenace(s);
      if (lone) return blocks.find(a => a.target === lone.id && !s.blocks[a.id]) ||
        blocks.find(a => a.target === lone.id && s.blocks[a.id] === lone.id);
      const covered = Object.values(s.blocks);
      const open = blocks.filter(a => !s.blocks[a.id] && !covered.includes(a.target));
      // A set of small attackers can be lethal together. Before declining
      // a trade, try the actual damage steps, including trample and lifelink.
      // Keep assigned blockers in place. Menace requires a legal pair.
      if (open.length && previewCombat(s).winner === 1) {
        let best, high = -Infinity;
        for (const move of open) {
          const attacker = find(s.players[1].creatures, move.target);
          const extra = has(def(attacker), 'menace') ?
            open.filter(b => b.target === move.target && b.id !== move.id) : [null];
          for (const second of extra) {
            const trial = { ...s.blocks, [move.id]: move.target };
            if (second) trial[second.id] = move.target;
            const outcome = previewCombat({ ...s, blocks: trial });
            const score = (outcome.winner === 1 ? 0 : 1000) + outcome.life[0] * 10 +
              outcome.lost[1].length - outcome.lost[0].length;
            if (score > high) { high = score; best = move; }
          }
        }
        if (best) return best;
      }
      const block = open.find(a => {
        const attacker = find(s.players[1].creatures, a.target), guard = find(s.players[0].creatures, a.id);
        if (has(def(attacker), 'menace') && open.filter(b => b.target === a.target).length < 2) return false;
        const diesEarly = strikes(stats(s, attacker), true) && !strikes(stats(s, guard), true) &&
          power(s, attacker) >= stats(s, guard).t;
        return !kills(s, [attacker], guard) || (!diesEarly && kills(s, [guard], attacker)) ||
          power(s, attacker) >= s.players[0].life;
      });
      if (block) return block;
    }
    let score = 0, pick = next;
    for (const a of choices) {
      if (a.kind !== 'play' && a.kind !== 'activate') continue;
      const points = playScore(s, a, 0);
      if (points > score) { pick = a; score = points; }
    }
    return pick;
  }

  function hint(s) {
    if (s.phase === 'over') return s.log[s.log.length - 1];
    if (s.phase === 'block') {
      const menace = badMenace(s);
      if (menace) return menace.name + ' has menace. Add a second blocker or remove the first.';
      if (!s.attackers.length) return 'No attackers remain. Continue to finish combat.';
      return 'Choose blockers or let damage through. Each blocker can stop one attacker.';
    }
    if (s.phase === 'attack') return s.players[0].creatures.some(c => stats(s, c).canAttack) ?
      'Choose attackers. Keep a creature back if you need it to block next turn.' :
      'No creatures are ready to attack. Skip combat to continue.';
    if (s.phase === 'tricks') return 'Blocks are locked. Play an instant or continue to combat damage.';
    if (!s.players[0].playedLand && s.players[0].hand.some(c => def(c).kind === 'land')) return 'Play a land for free. Lands tap automatically to pay for spells.';
    return s.phase === 'main1' ? 'Cast spells or choose attackers. New creatures need haste to attack this turn.' :
      'Cast more spells or save untapped lands for instants on the computer’s turn.';
  }
  root.CTDuel = { create, stats, actions, act, hint, canBlock, suggest, payment, previewCombat };
})(typeof window === 'undefined' ? globalThis : window);
