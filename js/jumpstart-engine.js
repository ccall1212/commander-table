/* Offline duels for the ten beginner packs only. Plain data in and out, no tabletop or network state.
 * Player 0 is the human. IDs identify individual copies, even across a save and reload. */
(function (root) {
  'use strict';
  const def = c => root.CTBeginner.cards[c.name];
  const land = c => def(c).type === 'land';
  const body = c => def(c).type === 'creature';
  const power = c => def(c).power + c.counters;
  const toughness = c => def(c).toughness + c.counters;
  const health = c => toughness(c) - c.damage;
  const value = c => power(c) * 2 + toughness(c) + (def(c).flying ? 2 : 0);
  const mana = c => (parseInt(def(c).cost, 10) || 0) + def(c).cost.replace(/[0-9]/g, '').length;
  const byId = (zone, id) => zone.find(c => c.id === id);
  const battlefield = s => s.players.flatMap(p => p.creatures);
  const who = side => side ? 'The bot' : 'You';
  const opponent = side => side ? 'you' : 'the bot';
  const add = (s, text) => s.log.push(text);
  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  // Guarantee both colors and a cheap creature. Practice shuffles the other draws.
  // In the first game the land and creature curve is repeatable, as are the bot's first plays.
  function deal(packs, side, guided) {
    if (packs.length !== 2 || packs[0] === packs[1]) throw Error('Choose two different beginner packs.');
    let nextId = 40 * side;
    const deck = packs.flatMap(id => {
      const pack = root.CTBeginner.packs.find(p => p.id === id);
      if (!pack) throw Error('Bot games require beginner packs.');
      return pack.cards.flatMap(([qty, name]) => Array.from({ length: qty }, () =>
        ({ id: ++nextId, name, sick: false, tapped: false, counters: 0, damage: 0 })));
    });
    if (deck.length !== 40 || deck.some(c => !def(c))) throw Error('Invalid beginner deck.');
    if (!guided) shuffle(deck);
    const take = predicate => {
      const i = deck.findIndex(predicate);
      if (i < 0) throw Error('Invalid opening hand.');
      return deck.splice(i, 1)[0];
    };
    const hand = [];
    const colors = [...new Set(deck.filter(land).map(c => def(c).color))];
    const takeLand = i => take(c => land(c) && def(c).color === colors[i % colors.length]);
    for (let i = 0; i < 3; i++) hand.push(takeLand(i));
    if (!guided) {
      hand.push(take(c => body(c) && mana(c) <= 2), ...deck.splice(0, 3));
    } else {
      for (const cost of [1, 2, 3, 4]) {
        const best = deck.filter(body).sort((a, b) => Math.abs(mana(a) - cost) - Math.abs(mana(b) - cost)
          || Number(!!def(a).effect) - Number(!!def(b).effect))[0];
        hand.push(take(c => c === best));
      }
      // Draw from both packs, including both land colors, in a repeatable order.
      const fromBoth = predicate => {
        const piles = [[], []], ordered = [];
        for (const c of deck.filter(predicate)) piles[(c.id - 1) % 40 < 20 ? 0 : 1].push(c);
        while (piles.some(p => p.length)) for (const p of piles) if (p.length) ordered.push(p.shift());
        return ordered;
      };
      const spells = fromBoth(c => !land(c)), lands = fromBoth(land);
      deck.length = 0;
      while (lands.length || spells.length) deck.push(...lands.splice(0, 1), ...spells.splice(0, 2));
    }
    return { packs: packs.slice(), life: 20, hand, library: deck, lands: [], creatures: [], graveyard: [], landPlayed: false };
  }
  function create({ packs, guided = false, botPacks }) {
    const other = botPacks || (guided ? ['learn_beasts', 'learn_elves'] :
      shuffle(root.CTBeginner.packs.map(p => p.id).filter(id => !packs.includes(id))).slice(0, 2));
    return { guided, turn: 1, active: 0, phase: 'main', winner: null,
      players: [deal(packs, 0, guided), deal(other, 1, guided)],
      attackers: [], blocks: {}, log: ['You go first. Skip your first draw.'] };
  }

  function finish(s, loser, reason) {
    s.winner = 1 - loser;
    s.phase = 'over';
    add(s, reason + (loser === 1 ? ' You win!' : ' The bot wins.'));
  }
  function draw(s, side, n) {
    const p = s.players[side];
    for (let i = 0; i < n; i++) {
      if (!p.library.length) {
        finish(s, side, who(side) + ' tried to draw from an empty library.');
        return;
      }
      p.hand.push(p.library.shift());
    }
    add(s, who(side) + ' drew ' + n + (n === 1 ? ' card.' : ' cards.'));
  }
  function discard(s, card) {
    const p = s.players[s.active];
    p.graveyard.push(p.hand.splice(p.hand.indexOf(card), 1)[0]);
    add(s, who(s.active) + ' discarded ' + card.name + '.');
  }
  function pass(s) {
    const outgoing = s.players[s.active];
    if (!s.active && outgoing.hand.length > 7) {
      s.phase = 'discard';
      return;
    }
    while (outgoing.hand.length > 7) {
      const extraLand = outgoing.lands.length >= 5 && outgoing.hand.find(land);
      discard(s, extraLand || outgoing.hand.slice().sort((a, b) => mana(b) - mana(a))[0]);
    }
    // Damage wears off at cleanup, including damage on surviving blockers.
    for (const c of battlefield(s)) c.damage = 0;
    s.active = 1 - s.active;
    if (!s.active) s.turn++;
    const p = s.players[s.active];
    p.landPlayed = false;
    for (const c of [...p.creatures, ...p.lands]) c.sick = c.tapped = false;
    s.phase = s.active ? 'bot' : 'main';
    add(s, s.active ? 'Bot turn ' + s.turn + '.' : 'Your turn ' + s.turn + '.');
    draw(s, s.active, 1);
  }

  // Pay colored symbols first. Spend the more plentiful remaining color on generic mana.
  function payment(p, card, landIds) {
    const cost = mana(card), spent = [];
    let pool = p.lands.filter(c => !c.tapped);
    if (landIds !== undefined) {
      if (!Array.isArray(landIds) || landIds.length !== cost) return null;
      // Matching against our own untapped permanents rejects duplicates, foreign IDs,
      // and lands already spent. Never fill a short manual selection automatically.
      pool = pool.filter(c => landIds.includes(c.id));
    }
    if (pool.length < cost) return null;
    for (const color of def(card).cost.replace(/[0-9]/g, '')) {
      const i = pool.findIndex(c => def(c).color === color);
      if (i < 0) return null;
      spent.push(pool.splice(i, 1)[0]);
    }
    while (spent.length < cost) {
      const count = c => pool.filter(l => def(l).color === def(c).color).length;
      pool.sort((a, b) => count(b) - count(a));
      spent.push(pool.shift());
    }
    return spent;
  }
  function targets(s, id) {
    const p = s.players[s.active], c = byId(p.hand, id);
    if (!c) return [];
    switch (def(c).effect) {
      case 'destroy': case 'damage': return battlefield(s).map(t => t.id);
      case 'counter': return p.creatures.map(t => t.id).concat(body(c) ? [id] : []);
      default: return [];
    }
  }
  function playable(s, id) {
    if (!['main', 'second', 'bot'].includes(s.phase)) return 'Finish combat before playing cards.';
    const p = s.players[s.active], c = byId(p.hand, id);
    if (!c) return 'Choose a card in your hand.';
    if (land(c)) return p.landPlayed ? 'Only one land per turn.' : '';
    if (!payment(p, c)) {
      const n = mana(c), symbol = def(c).cost.replace(/[0-9]/g, '');
      const basic = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' }[symbol];
      return 'You need ' + n + ' untapped land' + (n > 1 ? 's' : '') + (basic ? ', including ' + basic : '') + '.';
    }
    if (['destroy', 'damage', 'counter'].includes(def(c).effect) && !targets(s, id).length) return 'No legal target yet.';
    return '';
  }
  function die(s, creature) {
    const p = s.players.find(side => side.creatures.includes(creature));
    p.creatures.splice(p.creatures.indexOf(creature), 1);
    p.graveyard.push(creature);
    add(s, creature.name + ' died.');
    creature.damage = creature.counters = 0;
    creature.sick = creature.tapped = false;
  }
  function play(s, id, target, landIds) {
    const reason = playable(s, id);
    if (reason) return reason;
    const choices = targets(s, id);
    if (choices.length && !choices.includes(target)) return 'Choose a highlighted target.';
    const p = s.players[s.active], c = byId(p.hand, id), d = def(c);
    const spent = payment(p, c, landIds);
    if (!spent) return 'Choose untapped lands that match the mana cost exactly.';
    for (const l of spent) l.tapped = true;
    p.hand.splice(p.hand.indexOf(c), 1);
    add(s, who(s.active) + ' played ' + c.name + '.');
    if (land(c)) {
      p.lands.push(c);
      p.landPlayed = true;
      return '';
    }
    if (body(c)) {
      c.sick = true;
      p.creatures.push(c);
    } else p.graveyard.push(c);
    const t = byId(battlefield(s), target), n = d.amount || 1;
    switch (d.effect) {
      case 'gain':
        p.life += n;
        add(s, who(s.active) + ' gained ' + n + ' life.');
        break;
      case 'draw': draw(s, s.active, n); break;
      case 'counter':
        t.counters += n;
        add(s, t.name + ' got ' + n + ' +1/+1 counter' + (n === 1 ? '.' : 's.'));
        break;
      case 'destroy': die(s, t); break;
      case 'damage':
        t.damage += n;
        add(s, t.name + ' took ' + n + ' damage.');
        if (health(t) <= 0) die(s, t);
        break;
    }
    return '';
  }

  function canAttack(s, id) {
    const c = byId(s.players[s.active].creatures, id);
    return !!c && !c.sick && !c.tapped && ['main', 'attack', 'bot'].includes(s.phase);
  }
  const guards = (blocker, attacker) => !blocker.tapped && (!def(attacker).flying || !!def(blocker).flying);
  function canBlock(s, id, target) {
    const c = byId(s.players[1 - s.active].creatures, id);
    return !!c && s.phase === 'block' && s.attackers.includes(target)
      && guards(c, byId(s.players[s.active].creatures, target));
  }

  // No trample or first strike in these packs. The attacker deals lethal to the smallest
  // remaining toughness first, then the next. All blockers deal damage simultaneously.
  function preview(s) {
    const attack = s.players[s.active].creatures, defense = s.players[1 - s.active].creatures;
    const rows = s.attackers.map(id => {
      const a = byId(attack, id);
      const blockers = defense.filter(b => s.blocks[b.id] === id).sort((b, c) => health(b) - health(c));
      const hits = { [id]: 0 }, dead = [];
      let left = power(a);
      blockers.forEach((b, i) => {
        hits[id] += power(b);
        hits[b.id] = i === blockers.length - 1 ? left : Math.min(left, health(b));
        left -= hits[b.id];
        if (hits[b.id] >= health(b)) dead.push(b.id);
      });
      if (hits[id] >= health(a)) dead.push(id);
      return { attacker: id, blockers: blockers.map(b => b.id), hits, damage: blockers.length ? 0 : power(a), dead };
    });
    return { rows, damage: rows.reduce((n, r) => n + r.damage, 0), dead: rows.flatMap(r => r.dead) };
  }
  function resolve(s) {
    const { damage, rows, dead } = preview(s), field = battlefield(s);
    for (const row of rows) {
      for (const [id, n] of Object.entries(row.hits)) byId(field, Number(id)).damage += n;
    }
    for (const id of dead) die(s, byId(field, id));
    const defender = s.players[1 - s.active];
    defender.life -= damage;
    add(s, damage ? 'Combat dealt ' + damage + ' damage to ' + opponent(s.active) + '.' : 'No player lost life in combat.');
    s.attackers = [];
    s.blocks = {};
    if (defender.life <= 0) finish(s, 1 - s.active, who(1 - s.active) + ' reached zero life.');
    else if (s.active) pass(s);
    else s.phase = 'second';
  }

  // Bot choices only use its own hand and public information. The guided opening
  // scripts land/creature plays, but both modes respond to the real board in combat.
  function botPlay(s) {
    const [human, bot] = s.players;
    const ready = bot.hand.filter(c => !playable(s, c.id));
    const lands = ready.filter(land);
    if (lands.length) {
      const needed = bot.hand.filter(c => !land(c)).sort((a, b) => mana(a) - mana(b))
        .find(c => !bot.lands.some(l => def(l).color === def(c).color));
      const l = lands.find(c => needed && def(c).color === def(needed).color) || lands[0];
      return { id: l.id };
    }
    if (s.guided && s.turn <= 3) {
      const scripted = ready.find(c => body(c) && mana(c) === s.turn);
      return s.turn > 1 && scripted ? { id: scripted.id, target: targets(s, scripted.id)[0] } : null;
    }
    const choices = [];
    for (const c of ready) {
      const d = def(c);
      let priority = body(c) ? value(c) : mana(c), target;
      if (d.effect === 'destroy' || d.effect === 'damage') {
        const victims = human.creatures.filter(t => d.effect === 'destroy' || health(t) <= d.amount);
        if (!victims.length) continue;
        target = victims.sort((a, b) => value(b) - value(a))[0];
        priority = value(target) + 2;
      } else if (d.effect === 'counter') {
        const allies = body(c) ? [...bot.creatures, c] : bot.creatures.slice();
        const bonus = t => (def(t).flying ? 4 : 0) + (canAttack(s, t.id) ? 3 : 0) + power(t);
        target = allies.sort((a, b) => bonus(b) - bonus(a))[0];
      } else if (d.effect === 'draw' && bot.library.length <= (d.amount || 1)) continue;
      else if (d.effect === 'gain' && bot.life <= 5) priority += 10;
      choices.push({ id: c.id, target: target?.id, priority });
    }
    return choices.sort((a, b) => b.priority - a.priority)[0];
  }
  function botAttack(s) {
    const [human, bot] = s.players;
    const ready = bot.creatures.filter(c => canAttack(s, c.id) && power(c) > 0);
    const defenders = human.creatures.filter(c => !c.tapped);
    const sumPower = cs => cs.reduce((n, c) => n + power(c), 0);
    // Predict the most damage a defender could stop by blocking the largest threats.
    // Spend ground blockers first, leaving flyers available to defend the air.
    const incoming = (attackers, blockers) => {
      const available = blockers.slice().sort((a, b) => Number(def(a).flying) - Number(def(b).flying));
      return sumPower(attackers.slice().sort((a, b) => power(b) - power(a)).filter(a => {
        const i = available.findIndex(b => guards(b, a));
        if (i < 0) return true;
        available.splice(i, 1);
        return false;
      }));
    };
    if (incoming(ready, defenders) >= human.life) return ready;
    const selected = ready.filter(a => {
      const blockers = defenders.filter(b => guards(b, a));
      if (s.guided && s.turn === 3) return true;
      return !blockers.length || health(a) > sumPower(blockers)
        || blockers.every(b => power(a) >= health(b) && value(a) <= value(b));
    });
    // If we would die on the backswing, hold back a creature that can help.
    const held = bot.creatures.filter(c => !c.tapped && !selected.includes(c));
    const danger = () => incoming(human.creatures, held) >= bot.life;
    if (!s.guided || s.turn > 3) {
      for (const c of selected.slice().sort((a, b) => power(a) - power(b))) {
        if (!danger()) break;
        if (human.creatures.some(a => guards(c, a))) {
          selected.splice(selected.indexOf(c), 1);
          held.push(c);
        }
      }
    }
    return selected;
  }
  function botBlock(s) {
    const [human, bot] = s.players;
    const attacks = s.attackers.map(id => byId(human.creatures, id)).sort((a, b) => power(b) - power(a));
    let incoming = attacks.reduce((n, c) => n + power(c), 0);
    for (const a of attacks) {
      const available = bot.creatures.filter(b => !s.blocks[b.id] && guards(b, a));
      // Prefer killing the attacker without a loss, then a safe block, then a fair trade.
      const best = available.sort((b, c) => value(b) - value(c));
      const survives = b => health(b) > power(a);
      const kills = b => power(b) >= health(a);
      const single = best.find(b => survives(b) && kills(b)) || best.find(survives)
        || best.find(b => kills(b) && value(b) <= value(a));
      const chosen = single ? [single] : [];
      if (!single) {
        for (const b of best) {
          const partner = best.find(c => b !== c && power(b) + power(c) >= health(a)
            && health(b) + health(c) > power(a) && Math.max(value(b), value(c)) <= value(a));
          if (partner) { chosen.push(b, partner); break; }
        }
        if (!chosen.length && incoming >= bot.life && best.length) chosen.push(best[0]);
      }
      if (chosen.length) {
        incoming -= power(a);
        for (const b of chosen) s.blocks[b.id] = a.id;
        add(s, 'The bot blocked ' + a.name + ' with ' + chosen.map(b => b.name).join(' and ') + '.');
      }
    }
  }

  function declare(s) {
    const selected = s.attackers.map(id => byId(s.players[s.active].creatures, id));
    for (const c of selected) c.tapped = true;
    add(s, who(s.active) + ' attacked with ' + selected.map(c => c.name).join(', ') + '.');
    if (s.active) s.phase = 'block';
    else {
      botBlock(s);
      s.phase = 'preview';
    }
  }

  // One click or one visible bot action per step. Invalid input must never spend
  // mana, move a card, or resolve damage twice.
  function act(s, action) {
    const { type, id, target } = action;
    const phase = s.phase;
    if (phase === 'over') return 'This game is over.';
    if (phase === 'bot' && type === 'step') {
      const next = botPlay(s);
      if (next) return play(s, next.id, next.target);
      s.attackers = botAttack(s).map(c => c.id);
      if (s.attackers.length) declare(s);
      else pass(s);
    } else if (['main', 'second'].includes(phase) && type === 'play') {
      return play(s, id, target, action.lands);
    } else if (['main', 'second'].includes(phase) && type === 'end') pass(s);
    else if (phase === 'discard' && type === 'discard') {
      const card = byId(s.players[0].hand, id);
      if (!card) return 'Choose a card from your hand.';
      discard(s, card);
      pass(s);
    }
    else if (phase === 'main' && type === 'attack') s.phase = 'attack';
    else if (phase === 'attack' && type === 'toggle') {
      if (!canAttack(s, id)) return 'Choose an untapped creature that started the turn under your control.';
      if (s.attackers.includes(id)) s.attackers = s.attackers.filter(a => a !== id);
      else s.attackers.push(id);
    } else if (phase === 'attack' && type === 'cancel') {
      s.attackers = [];
      s.phase = 'main';
    } else if (phase === 'attack' && type === 'confirm') {
      if (!s.attackers.length) return 'Choose an attacker or cancel.';
      declare(s);
    } else if (phase === 'block' && type === 'block') {
      if (target == null) delete s.blocks[id];
      else if (canBlock(s, id, target)) s.blocks[id] = target;
      else return 'Choose an untapped blocker. Only flying creatures in these packs can block flyers.';
    } else if (phase === 'block' && type === 'confirm') s.phase = 'preview';
    else if (phase === 'preview' && s.active === 1 && type === 'cancel') s.phase = 'block';
    else if (phase === 'preview' && type === 'resolve') resolve(s);
    else return 'That action is not available right now.';
    return '';
  }

  root.CTJumpEngine = { create, act, playable, payment, targets, canAttack, canBlock, power, toughness, preview };
})(window);
