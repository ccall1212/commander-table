/* reminders.js — the trigger reminders list: pure helpers (no page needed).
 * Your own reminders are saved with each deck. "From the table" lines are quoted word for word from the rules text of the
 * permanents in play: the repeating triggers ("Whenever…", "At the beginning of…"), permissions to play from another zone, and ongoing "enters with" effects. An opponent's card is only listed when the
 * trigger mentions opponents or players, so it can affect you. This never decides when a trigger happens or what it does. */
(function () {
  'use strict';
  const MAX_ITEMS = 60, MAX_TEXT = 240, MAX_WHEN = 24;
  // A repeating trigger line, optionally led by an ability word ("Landfall — Whenever…"). Single-use "When …" lines are left out.
  // The ability word may carry punctuation ("Bring it Down! —", "ED-E My Love —", "Nitro-9 —") and a mode bullet may lead the line
  // ("• Khans — At the beginning of your upkeep…", the Sieges).
  // Saga chapter lines ("II, III — Whenever…") are not ability words: the Saga tracker lists those.
  const ABILITY_WORD = String.raw`(?![IVX]+(?:, [IVX]+)* — )[A-Z][\w'’.!,\- ]{1,38} — `;
  const WORD_PREFIX = String.raw`(?:• )?(?:` + ABILITY_WORD + String.raw`)?`;
  const TRIGGER_RE = new RegExp('^' + WORD_PREFIX + '(?:Whenever|At the beginning of)\\b');
  // An Aura or Equipment that gives the creature a trigger ('Enchanted creature has "Whenever this creature attacks, …"'): the controller of
  // the Aura has to remember it. The trigger inside the quotes decides when it matters.
  const GRANT_TRIGGER_RE = /^(?:Enchanted|Equipped) \w+\b[^"]*"(?:Whenever|At the beginning of)\b/;
  const grantInner = line => { const m = /"((?:Whenever|At the beginning of)\b[^"]*)/.exec(line); return m ? m[1] : ''; };
  // Also worth remembering: permission to play or cast from another zone ("You may play lands … from the top of your library")
  // and replacement effects about how things enter ("… enters with a +1/+1 counter on it").
  const PERMISSION_RE = /^You may (?:play|cast|look at)\b.*\b(?:from|top of|among)\b/;
  // Replacement and doubling effects ("If one or more +1/+1 counters would be put on a creature you control, that many plus one are put
  // on it instead", "…triggers an additional time", "…twice that many") and cost changes ("Spells you cast cost {1} less"): static
  // effects you have to remember to apply, and so easy to forget.
  const REPLACEMENT_RE = /^If\b.*\b(?:would|instead|additional time|twice that many|that many plus)\b/;
  const COST_RE = /\bcosts? (?:\{[^}]+\})+ (?:less|more)\b/;
  const ENTERS_WITH_RE = /\benters (?:the battlefield )?with\b/;
  // "As Sin enters, ... Sin enters with ..." applies only to that entry, even when the line also says "enters with".
  const AS_ENTERS_RE = /^As (?!(?:long as|a|an|any|each|another|other|one or more)\b).{1,100}?\benters\b/i;
  // Lines that only matter while the card sits in a pile: "You may cast this card from your graveyard…", "If this card is in your
  // graveyard…", Flashback, Escape, "from exile"…  Cards in play do not list these.
  const IN_PILE = /\byour graveyard\b|\bfrom exile\b/;
  // A line is about the card itself when it moves THIS card (or "it", or its name) from the graveyard: "You may cast this card from your graveyard", "Return Bloodghast from your
  // graveyard to the battlefield". A line that moves some other card ("return target permanent card from your graveyard to your hand") is not.
  const SELF_WORD = '(?:this (?:card|creature|land|permanent|artifact|enchantment|spell|Aura|Equipment|Vehicle|Saga|Class)|it|them)';
  const graveRe = name => {
    const names = [];
    const full = String(name || '').trim(), short = full.split(',')[0].trim();
    [full, short].forEach(n => { if (n && !names.includes(n)) names.push(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); });
    const self = '(?:' + SELF_WORD + (names.length ? '|' + names.join('|') : '') + ')';
    return new RegExp('\\b(?:cast|play|return|exile|put|sacrifice|activate|pay)\\s+' + self + '\\b[^.;:]*\\bfrom your graveyard\\b|\\b(?:this card|it) is in your graveyard\\b|\\bis in your graveyard\\b|\\b(?:this card|it) from your graveyard\\b', 'i');
  };
  const GRAVE_KW_RE = /^(?:Mayhem|Flashback|Escape|Unearth|Embalm|Eternalize|Disturb|Jump-start|Retrace|Aftermath|Dredge|Scavenge|Encore|Harmonize)\b/;
  const EXILE_RE = /\b(?:cast|play)\b[^.]*\bfrom exile\b|\bfrom exile\b/i;
  const EXILE_KW_RE = /^(?:Foretell|Suspend|Plot)\b/;
  const AFFECTS_YOU_RE = /\b(an opponent|each opponent|opponents|target opponent|a player|each player|any player|target player|each other player|another player|that player)\b/i;
  // Keyword abilities that are really triggers or effects you have to remember (Evolve, Exalted, Prowess…). A card lists them as a
  // bare keyword, so the pattern above misses them. n = the number after the keyword (Annihilator 2); the text is the rules reminder.
  const KEYWORD_TRIGGERS = {
    'evolve': 'Whenever a creature you control enters, if it has greater power or toughness than this creature, put a +1/+1 counter on this creature.',
    'exalted': 'Whenever a creature you control attacks alone, that creature gets +1/+1 until end of turn.',
    'prowess': 'Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.',
    'battle cry': 'Whenever this creature attacks, each other attacking creature gets +1/+0 until end of turn.',
    'annihilator': 'Whenever this creature attacks, defending player sacrifices {n} permanents.',
    'myriad': 'Whenever this creature attacks, for each opponent other than defending player, you may create a token copy tapped and attacking that player. Exile the tokens at end of combat.',
    'melee': 'Whenever this creature attacks, it gets +1/+1 until end of turn for each opponent you attacked this combat.',
    'mentor': 'Whenever this creature attacks, put a +1/+1 counter on target attacking creature with lesser power.',
    'training': 'Whenever this creature attacks with another creature with greater power, put a +1/+1 counter on this creature.',
    'extort': 'Whenever you cast a spell, you may pay {W/B}. If you do, each opponent loses 1 life and you gain that much life.',
    'bushido': 'Whenever this creature blocks or becomes blocked, it gets +{n}/+{n} until end of turn.',
    'flanking': 'Whenever a creature without flanking blocks this creature, the blocking creature gets -1/-1 until end of turn.',
    'dethrone': 'Whenever this creature attacks the player with the most life or tied for most life, put a +1/+1 counter on it.',
    'afflict': 'Whenever this creature becomes blocked, defending player loses {n} life.',
    'provoke': 'Whenever this creature attacks, you may have target creature defending player controls untap and block it if able.',
    'rampage': 'Whenever this creature becomes blocked, it gets +{n}/+{n} until end of turn for each creature beyond the first blocking it.',
    'soulbond': 'You may pair this creature with another unpaired creature when either enters. They stay paired while both are creatures you control.',
    'persist': 'When this creature dies, if it had no -1/-1 counters on it, return it to the battlefield under its owner\'s control with a -1/-1 counter on it.',
    'undying': 'When this creature dies, if it had no +1/+1 counters on it, return it to the battlefield under its owner\'s control with a +1/+1 counter on it.',
    'afterlife': 'When this creature dies, create {n} 1/1 white and black Spirit creature tokens with flying.',
    'renown': 'When this creature deals combat damage to a player, if it is not renowned, put {n} +1/+1 counters on it and it becomes renowned.',
    'poisonous': 'Whenever this creature deals combat damage to a player, that player gets {n} poison counters.',
    'enlist': 'As this creature attacks, you may tap a nonattacking creature you control without summoning sickness. When you do, add its power to this creature\'s until end of turn.',
    'cascade': 'When you cast this spell, exile cards from the top of your library until you exile a nonland card that costs less. You may cast it without paying its mana cost.',
    'storm': 'When you cast this spell, copy it for each spell cast before it this turn.',
    'exploit': 'When this creature enters, you may sacrifice a creature.',
    'decayed': 'This creature can\'t block. When it attacks, sacrifice it at end of combat.',
    'ingest': 'Whenever this creature deals combat damage to a player, that player exiles the top card of their library.',
    'cumulative upkeep': 'At the beginning of your upkeep, put an age counter on this permanent, then sacrifice it unless you pay its upkeep cost for each age counter on it.',
    'echo': 'At the beginning of your upkeep, if this permanent came under your control since your last upkeep, sacrifice it unless you pay its echo cost.',
    'fading': 'At the beginning of your upkeep, remove a fade counter from this permanent. If you can\'t, sacrifice it.',
    'graft': 'Whenever another creature enters, you may move a +1/+1 counter from this permanent onto it.',
    'mobilize': 'Whenever this creature attacks, create {n} tapped and attacking 1/1 red Warrior creature tokens. Sacrifice them at the beginning of the next end step.',
    'umbra armor': 'If enchanted creature would be destroyed, instead remove all damage from it and destroy this Aura.',
    'daybound': 'If a player casts no spells during their own turn, it becomes night next turn.',
    'nightbound': 'If a player casts at least two spells during their own turn, it becomes day next turn.',
    'vanishing': 'At the beginning of your upkeep, remove a time counter from this permanent. When the last is removed, sacrifice it.'
  };
  const KEYWORD_NAMES = Object.keys(KEYWORD_TRIGGERS).sort((a, b) => b.length - a.length);
  const KEYWORD_RE = new RegExp('^(' + KEYWORD_NAMES.map(n => n.replace(/ /g, '\\s')).join('|') + ')\\b(?:\\s+([\\dXN]+|\\{[^}]+\\}[\\w{}\\/ ]*))?(?:\\s*[—-].*)?\\s*$', 'i'); // "Cumulative upkeep—Pay 1 life" has its cost after a dash
  // The keyword at the start of a line, as written ("Evolve", "Annihilator 2"), or '' when the line does not start with one.
  const leadingKeyword = line => { const m = /^([A-Za-z][A-Za-z ]{2,20}?)(?:\s+(?:\d+|[XN]|\{[^}]+\}))?(?:\s*[,(]|\s*$)/.exec(String(line || '').trim()); return m && KEYWORD_TRIGGERS[m[1].toLowerCase()] ? m[1] : ''; };
  // Keyword lines of one card: a line that is just the keyword (with its printed reminder text) is quoted as printed; keywords sharing a
  // line with others ("Flying, prowess") are listed by name with the standard reminder.
  function keywordLines(rawLine) {
    const line = String(rawLine || '').trim(), bare = line.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    const tokens = bare.split(/\s*,\s*(?![^{]*\})/).map(t => t.trim()).filter(Boolean);
    const hits = tokens.map(t => KEYWORD_RE.exec(t)).filter(Boolean);
    if (!hits.length) return [];
    if (tokens.length === 1 && /\(/.test(line)) return [clip(line, 400)];
    return hits.map(m => clip(m[0].trim().replace(/^./, ch => ch.toUpperCase()) + ' (' + KEYWORD_TRIGGERS[m[1].toLowerCase()].replace(/\{n\}/g, m[2] && /^\d+$/.test(m[2]) ? m[2] : 'N') + ')', 400));
  }
  const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

  // Trigger lines of one card's rules text. own = the card is mine (every trigger counts); otherwise only ones that can affect me.
  // A Station card's parts ("1+ | At the beginning of combat…") keep their "N+ | " marker so the page can show the line only while the card has N charge counters.
  function triggerLines(oracle, own) {
    const parts = typeof window !== 'undefined' && window.CTStation ? window.CTStation.lineTiers(oracle) : String(oracle == null ? '' : oracle).split(/\n+/).map(l => ({ text: l.trim(), tier: 0 }));
    return parts.flatMap(part => part.tier ? triggerLinesOf(part.text, own).map(x => part.tier + '+ | ' + x) : part.level > 1 ? triggerLinesOf(part.text, own).map(x => 'L' + part.level + ' | ' + x) : triggerLinesOf(part.text, own));
  }
  function triggerLinesOf(oracle, own) {
    return String(oracle == null ? '' : oracle).split(/\n+/).map(l => l.trim()).flatMap(l => {
      if (!l) return [];
      if (AS_ENTERS_RE.test(l)) return []; // shown once on entry, not under Always on
      if (TRIGGER_RE.test(l) || GRANT_TRIGGER_RE.test(l) || (/\bchosen (?:type|color)\b/i.test(l) && /\b(?:spells?|countered)\b/i.test(l) && !/^\{/.test(l)) || (PERMISSION_RE.test(l) && !IN_PILE.test(l)) || ENTERS_WITH_RE.test(l) || REPLACEMENT_RE.test(l) || COST_RE.test(l)) return (own || AFFECTS_YOU_RE.test(l)) ? [clip(l, 400)] : [];
      return own ? keywordLines(l) : []; // keyword abilities only matter for the card's own controller
    });
  }
  function entryLines(oracle) {
    return String(oracle == null ? '' : oracle).split(/\n+/).map(l => l.trim()).filter(l => AS_ENTERS_RE.test(l)).map(l => clip(l, 400));
  }
  // Lines of a card that is in my graveyard or exile (mine only) which tell me what I can do with it from there.
  function zoneLines(oracle, zone, name) {
    const re = zone === 'graveyard' ? graveRe(name) : zone === 'exile' ? EXILE_RE : null, kw = zone === 'graveyard' ? GRAVE_KW_RE : EXILE_KW_RE;
    if (!re) return [];
    return String(oracle == null ? '' : oracle).split(/\n+/).map(l => l.trim()).filter(l => l && (re.test(l) || kw.test(l))).map(l => clip(l, 400));
  }
  // When a reminder line matters, so the panel can keep related ones together in turn order. The condition is the text before the first
  // comma ("At the beginning of combat on your turn"); a keyword line such as "Evolve (Whenever …)" is read whole.
  const PHASES = [
    { key: 'upkeep', label: 'Upkeep' },
    { key: 'draw', label: 'Draw step' },
    { key: 'main', label: 'Main phase 1' },
    { key: 'begincombat', label: 'Beginning of combat' },
    { key: 'combat', label: 'Declare attackers and blockers' },
    { key: 'damage', label: 'Combat damage' },
    { key: 'main2', label: 'Main phase 2' },
    { key: 'end', label: 'End step' },
    { key: 'cast', label: 'When spells are cast' },
    { key: 'event', label: 'Other triggers' },
    { key: 'play', label: 'Playable from graveyard / exile' },
    { key: 'static', label: 'Always on' }
  ];
  const conditionOf = line => {
    let t = String(line || '').replace(/^• /, '').replace(new RegExp('^' + ABILITY_WORD), '').trim();
    if (GRANT_TRIGGER_RE.test(t)) t = grantInner(t);
    if (/^(?:Whenever|When|At the beginning of|At end of|At the end of|If)\b/i.test(t)) t = t.split(',')[0];
    else { const k = /\((?=(?:Whenever|When|At the beginning of|At end of|At the end of)\b)([^)]*)/i.exec(t); if (k) t = k[1].split(',')[0]; } // a keyword line: the condition of its reminder text ("Mobilize 1 (Whenever this creature attacks, …)")
    return t;
  };
  function phaseOf(line) {
    const c = conditionOf(line).toLowerCase();
    // Only trigger lines (and keyword lines whose reminder text is a trigger) have a time; costs, permissions and replacement effects are always on.
    if (!/^(?:whenever|when|at the beginning|at the end|at end)\b/.test(c) && !/\((?:whenever|when|at the beginning|at the end|at end)\b/.test(c)) return 'static';
    if (/\bupkeep\b/.test(c)) return 'upkeep';
    if (/\bdraw step\b/.test(c)) return 'draw';
    if (/(?:beginning of|at the start of) (?:each |the |your |every )?(?:combat|(?:your )?combat on)/.test(c) || /beginning of combat/.test(c)) return 'begincombat';
    if (/\b(?:postcombat|second) main\b/.test(c)) return 'main2';
    if (/\b(?:precombat|first) main\b|\bmain phase\b/.test(c)) return 'main';
    if (/\bend step\b|end of (?:the |your |each )?(?:turn|combat)\b|end of turn/.test(c)) return 'end';
    if (/\bdeals? (?:combat )?damage\b|\bdealt (?:combat )?damage\b|\bcombat damage\b/.test(c)) return 'damage';
    if (/\b(?:attacks?|attacking|blocks?|blocked|becomes blocked|declare attackers)\b/.test(c)) return 'combat';
    if (/\bcasts?\b/.test(c)) return 'cast';
    if (/^(?:whenever|when)\b|\bwhenever\b/.test(c)) return 'event';
    return 'static';
  }
  // How alike two lines read, for sorting: the condition without ability words or the player ("on your turn" and the like stay).
  const sortKey = line => conditionOf(line).toLowerCase().replace(/\s+/g, ' ');
  // The saved list: [{ id, text, when }], cleaned.
  function cleanList(raw) {
    const out = [], seen = new Set();
    (Array.isArray(raw) ? raw : []).slice(0, MAX_ITEMS).forEach(r => {
      if (!r || typeof r !== 'object') return;
      const text = clip(r.text, MAX_TEXT);
      if (!text) return;
      let id = clip(r.id, 40).replace(/[^\w-]/g, '') || ('r' + out.length + Math.random().toString(36).slice(2, 7));
      while (seen.has(id)) id += 'x';
      seen.add(id);
      out.push({ id, text, when: clip(r.when, MAX_WHEN) });
    });
    return out;
  }
  window.CTReminders = { PHASES, phaseOf, sortKey, leadingKeyword, keywordLines, entryLines, triggerLines, zoneLines, cleanList, clip, MAX_ITEMS, MAX_TEXT, MAX_WHEN };
}());
