/* Local Learn games only. Use a real spell with an uncomplicated cost and basic
 * lands. Never create cards or change a saved deck to make a lesson work. */
(function (root) {
  'use strict';
  const COLORS = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' };
  const color = d => {
    if (!/\bBasic\b.*\bLand\b/.test(d.type) || /enters (?:the battlefield )?tapped/i.test(d.oracle)) return '';
    const type = String(d.type).match(/\b(Plains|Island|Swamp|Mountain|Forest)\b/);
    return type ? COLORS[type[1]] : '';
  };
  const isLand = d => /\bLand\b/.test(d.type);
  const isCreature = d => /\bCreature\b/.test(d.type) && !isLand(d);
  const restricted = d => /\bdefender\b|can['’]t attack|cannot attack|\battacking\b|whenever [^.\n]*\battacks?\b|as an additional cost to cast/i.test(d.oracle);
  const power = pt => Number(String(pt || '').split('/')[0]) || 0;

  // This is a short lesson, not a general mana solver. Reserve the colored
  // symbols first so e.g. {1}{G} uses the Forest even in a two-color deck.
  function payment(mana, sources, def) {
    if (!/^(?:\{[12WUBRG]\}){1,2}$/.test(mana)) return null;
    const symbols = mana.match(/[12WUBRG]/g);
    const n = symbols.reduce((total, x) => total + (Number(x) || 1), 0);
    if (n > 2) return null;
    const lands = [];
    for (const symbol of symbols.filter(x => !Number(x))) {
      const land = sources.find(c => !lands.includes(c) && color(def(c)) === symbol);
      if (!land) return null;
      lands.push(land);
    }
    for (const c of sources) {
      if (lands.length === n) break;
      if (!lands.includes(c)) lands.push(c);
    }
    return lands.length === n ? lands : null;
  }

  // Prefer a simple attack over an ability that needs extra targets or game actions.
  function rank(d) {
    const rules = String(d.oracle || '').replace(/\([^)]*\)/g, '').trim().toLowerCase();
    // Make an early keyword visible when possible. Keep more complex text for later.
    return /^(?:(?:flying|deathtouch|trample|reach|vigilance|haste|first strike|double strike|menace|lifelink)[,\s]*)+$/.test(rules)
      ? -1 : rules.length;
  }
  function plan(cards, sources, def, allowed = () => true) {
    const options = cards.filter(c => {
      const d = def(c);
      return isCreature(d) && power(d.pt) > 0 && !restricted(d);
    }).sort((a, b) => rank(def(a)) - rank(def(b)));
    for (const card of options) {
      const mana = String(def(card).mana || '').split(' // ')[0];
      const lands = payment(mana, sources, def);
      if (lands && allowed(lands)) return { card, lands, mana };
    }
    return null;
  }

  function prepare(me) {
    const { hand, library } = me.zones, def = c => me.defs[c.id] || {};
    const all = hand.concat(library), basics = all.filter(c => color(def(c)));
    const pick = plan(all, basics, def);
    if (!pick || hand.length < 4) return false;
    // Keep at least three lands, even if all seven original cards were lands.
    const keep = new Set([pick.card, ...pick.lands]);
    for (const c of basics.concat(all.filter(c => isLand(def(c))))) {
      if (keep.size >= 4) break;
      keep.add(c);
    }
    for (const c of keep) {
      if (hand.includes(c)) continue;
      const i = hand.findIndex(x => !keep.has(x)), j = library.indexOf(c);
      [hand[i], library[j]] = [library[j], hand[i]];
    }
    return true;
  }

  function snapshot(me, describe) {
    const z = me.zones, def = c => me.defs[c.id] || {};
    const lands = z.battlefield.filter(c => !c.fd && isLand(def(c)));
    const available = lands.filter(c => !c.t && color(def(c)));
    const basics = z.hand.filter(c => color(def(c)));
    const next = plan(z.hand, available.concat(basics), def,
      selected => selected.filter(c => basics.includes(c)).length <= Math.max(1, 2 - lands.length));
    const land = (next && next.lands.find(c => basics.includes(c))) || basics[0];
    const pick = plan(z.hand, available, def);
    const paymentIids = pick ? pick.lands.map(c => c.iid) : [];
    const spell = pick && { iid: pick.card.iid, name: def(pick.card).face || def(pick.card).name, mana: pick.mana, paymentIids };
    const creatures = z.battlefield.filter(c => !c.fd && isCreature(def(c))).map(c => {
      const d = def(c), info = describe ? describe(c, d) : { pt: d.pt, abilities: (c.st || []).concat(c.ts || []) };
      const has = id => info.abilities.includes(id);
      const sick = (c.st || []).includes('sick') && !has('haste');
      return { iid: c.iid, name: d.face || d.name, tapped: !!c.t, power: power(info.pt), sick,
        entersTapped: String(d.oracle || '').split('\n').some(line =>
          ['This creature', 'This permanent', d.face || d.name].some(subject =>
            line === subject + ' enters tapped.' || line === subject + ' enters the battlefield tapped.')),
        haste: has('haste'), vigilance: has('vigilance'), doubleStrike: has('double strike'), lifelink: has('lifelink'),
        canAttack: !c.t && !sick && !has('defender') && !restricted(d) && power(info.pt) > 0 };
    });
    const creature = creatures.find(c => c.canAttack) || creatures[0];
    return {
      handCount: z.hand.length, handIids: z.hand.map(c => c.iid), libraryCount: z.library.length,
      handLandIid: land ? land.iid : '', handLandName: land ? def(land).name : '',
      cheapCreatureIid: spell ? spell.iid : '', spell, paymentIids,
      bfLands: lands.length, bfLandIid: available.length ? available[0].iid : '',
      bfLandsTapped: lands.filter(c => c.t).length, lands: lands.map(c => ({ iid: c.iid, name: def(c).name, tapped: !!c.t })),
      bfCreatures: creatures.length, bfCreatureIid: creature ? creature.iid : '', bfCreaturesTapped: creatures.filter(c => c.tapped).length, creatures,
      graveyard: z.graveyard.length, graveyardIids: z.graveyard.map(c => c.iid)
    };
  }

  function startTurn(me, table) {
    return {
      deal: table.openingDeal, seq: table.turnSeq, library: me.zones.library.length,
      lands: me.zones.battlefield.filter(c => !c.fd && isLand(me.defs[c.id] || {})).map(c => c.iid),
      tapped: me.zones.battlefield.filter(c => c.t).map(c => c.iid)
    };
  }
  function hint(me, table, turn) {
    const z = me.zones;
    if (!turn || turn.deal !== table.openingDeal || turn.seq !== table.turnSeq) {
      return 'Check your draw and land for this turn. Open the guide for the turn order.';
    }
    const land = c => !c.fd && isLand(me.defs[c.id] || {});
    const played = z.battlefield.filter(c => land(c) && !turn.lands.includes(c.iid)).length;
    const first = turn.seq === 1 && table.order.length === 2;
    const drawn = turn.library - z.library.length;
    if (played > 1) return 'Two new lands are in play. You usually get one land play each turn. Use Undo if the second was accidental.';
    if (drawn > (first ? 0 : 1)) return first
      ? 'The first player skips the first draw in a duel. If no effect gave you a card, check Undo.'
      : 'More than one card left your Library. The draw step gives you one unless an effect changes it.';
    if (!played && !drawn && z.battlefield.some(c => c.t && turn.tapped.includes(c.iid))) {
      return 'Check for cards still tapped from last turn. Use Untap All before upkeep and draw.';
    }
    if (!first && !drawn && z.library.length) return 'Remember your draw step. Click LIB once if you haven’t drawn this turn.';
    const sick = z.battlefield.find(c => !c.fd && c.st?.includes('sick') && !c.st.includes('haste') && !c.ts?.includes('haste'));
    if (sick) return 'New untapped creatures can block, but usually can’t attack or use tap-symbol abilities until your next turn. Haste is the exception.';
    if (first && !played && !z.hand.some(land)) return 'Skip your first draw. No land in hand? You can pass, or start a new practice game to try another hand.';
    if (!played && z.hand.some(land)) return (first ? 'Skip your first draw. ' : '') + 'You can play one land in either main phase. Double-click it or drag it into play.';
    if (played) return 'Land played. Match the mana symbols on a spell to your lands. Tap those lands to pay before you cast it.';
    return 'Check for attackers, then take your second main phase before passing. Attacking usually taps a creature.';
  }

  root.CTLearnHand = { prepare, snapshot, startTurn, hint };
})(typeof window === 'undefined' ? globalThis : window);
