/* grants.js — abilities and power/toughness that one permanent gives to others ("Creatures you control with a +1/+1 counter on them
 * have reach and trample", "Other Dragons you control have flying", "Enchanted creature gets +2/+2 and has vigilance", "Enchanted
 * creature has base power and toughness 0/1"). Pure helpers, no page needed. The result is only drawn (extra ability icons, and the
 * power/toughness badge); it never changes what is saved on a card. Only simple, common wording is understood and anything else is left
 * alone, so an unusual card just shows nothing. Things that depend on other game state (artifact counts, life totals, how many
 * creatures you control…) are deliberately NOT read: those stay manual.
 * A grant has a scope: 'you' (permanents you control), 'opp' (your opponents' permanents), 'all' ("All creatures have…"),
 * 'attached' ("Equipped / Enchanted creature…", which applies to whatever the card is attached to, on any board) or 'self'
 * (only the card itself). `cond` is checked on each receiving card (a counter on it); `when` is checked on the card giving the grant
 * (during your turn, untapped, you control your commander, N or more counters on it). */
(function () {
  'use strict';
  const ABILITIES = ['deathtouch', 'defender', 'double strike', 'first strike', 'flying', 'haste', 'hexproof', 'horsemanship', 'indestructible', 'lifelink', 'menace', 'reach', 'shroud', 'trample', 'vigilance'];
  const TYPES = ['artifact', 'enchantment', 'land', 'planeswalker'];
  const OUTLAWS = ['Assassin', 'Mercenary', 'Pirate', 'Rogue', 'Warlock']; // the "outlaw" creature types
  const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const MAX_GRANTS = 6;
  const COLOR_WORDS = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
  const COLOR_RE = '(?:white|blue|black|red|green)';
  // The colors of a card as it is now: the real colors saved with its definition (['W'], [] for colorless), else worked out from its mana cost. A token has its own colors; a
  // face-down card has none; a turned-over double-faced card uses its back face.
  function manaColors(mana) {
    const out = [];
    (String(mana || '').split(' // ')[0].match(/\{[^}]+\}/g) || []).forEach(sym => sym.slice(1, -1).toUpperCase().split('/').forEach(k => { if (k.length === 1 && 'WUBRG'.includes(k) && !out.includes(k)) out.push(k); }));
    return out;
  }
  function cardColors(c, def) {
    if (!def || (c && c.fd)) return [];
    const back = !!(c && c.fl && def.backName);
    const tokenList = back ? def.tokenColorsBack : def.tokenColors;
    if (Array.isArray(tokenList) && (c.tok || def.isToken)) return tokenList.filter(k => 'WUBRG'.includes(k));
    const list = back ? def.backColors : def.colors;
    return Array.isArray(list) ? list : (back ? [] : manaColors(def.mana));
  }
  // Devotion to some colors: the mana symbols of those colors among the mana costs of a player's permanents (a symbol of any of the colors counts once).
  // null when it cannot be known: a player on an older version publishes their permanents without mana costs.
  function devotion(entries, colors) {
    let n = 0, unknown = false;
    (entries || []).forEach(e => {
      if (!e || !e.c || e.c.fd || !e.def) return;
      if (e.def.mana === undefined && !e.def.isToken && !/\b(?:Land|Token)\b/.test(String(e.def.type || ''))) unknown = true;
      if (!e.def.mana || (e.c.fl && e.def.backName)) return;
      (String(e.def.mana).split(' // ')[0].match(/\{[^}]+\}/g) || []).forEach(sym => { if (sym.slice(1, -1).toUpperCase().split('/').some(k => colors.includes(k))) n++; });
    });
    return unknown ? null : n;
  }
  const MINUS = '[-\\u2212]';
  // Ability words and their dash may come first ("Lieutenant — …", "The Will of the Hive Mind — …", "Jump — …").
  const WORD_PREFIX_RE = /^(?:• )?[A-Z][\w'’.!,\- ]{1,40} — /;
  const LINE_RE = new RegExp('^(Each |All |Other )?(.+?)(?: (you control|your opponents control|you don\'t control|an opponent controls|opponents control))?(?: with (.+?))? (?:(?:gets?) ([+\\-\\u2212]\\d+)\\/([+\\-\\u2212]\\d+) and )?(?:have|has) (.+?)\\.?$', 'i');
  const SCOPES = ['you', 'opp', 'all', 'attached', 'self'];
  const num = w => NUMBERS[String(w).toLowerCase()] || (/^\d+$/.test(w) ? +w : 0);
  const signed = s => +String(s).replace('−', '-');
  const abilityList = text => {
    const parts = String(text || '').split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).map(x => x.trim().toLowerCase()).filter(Boolean);
    return parts.length && parts.every(p => ABILITIES.includes(p)) ? parts.filter((p, i) => parts.indexOf(p) === i) : null;
  };
  // The abilities at the start of each "has …" / "have …" clause of a sentence ("has vigilance, and can't attack you" -> vigilance).
  function leadingAbilities(sentence) {
    const out = [], re = /\b(?:has|have)\s+/gi;
    let m;
    while ((m = re.exec(sentence))) {
      let rest = sentence.slice(m.index + m[0].length);
      for (;;) {
        const a = /^(deathtouch|defender|double strike|first strike|flying|haste|hexproof|horsemanship|indestructible|lifelink|menace|reach|shroud|trample|vigilance)\b(?:,? and |, and |, | and )?/i.exec(rest);
        if (!a) break;
        const id = a[1].toLowerCase();
        if (!out.includes(id)) out.push(id);
        rest = rest.slice(a[0].length);
      }
    }
    return out;
  }
  const singular = w => { const x = w.toLowerCase(); return [x, x.replace(/ves$/, 'f'), x.replace(/ves$/, 'fe'), x.replace(/ies$/, 'y'), x.replace(/es$/, ''), x.replace(/s$/, '')]; };

  // "a +1/+1 counter on it", "counters on them", "a counter on it": the condition on the receiving card.
  function parseCondition(text) {
    const t = String(text || '').trim();
    if (/^(?:(?:an?|one or more) )?counters?(?: on (?:it|them))?$/i.test(t)) return { counter: 'any' };
    const m = /^(?:(?:an?|one or more) )?(\+1\/\+1|-1\/-1|[a-z][a-z' -]{0,20}?) counters?(?: on (?:it|them))?$/i.exec(t);
    if (!m) return null;
    return { counter: m[1].toLowerCase() === 'counter' ? 'any' : m[1] };
  }
  const ptOf = (a, b) => (a !== undefined && b !== undefined ? { dp: signed(a), dt: signed(b) } : null);

  // "…loses flying", "…loses all abilities", "…and it loses all other abilities": the abilities a card takes away (their icons are hidden).
  function losses(sentence) {
    const out = { ids: [], all: false };
    const re = /\bloses? (all(?: other)? abilities|((?:deathtouch|defender|double strike|first strike|flying|haste|hexproof|horsemanship|indestructible|lifelink|menace|reach|shroud|trample|vigilance)(?:(?:,? and |, and |, )(?:deathtouch|defender|double strike|first strike|flying|haste|hexproof|indestructible|lifelink|menace|reach|shroud|trample|vigilance))*))/gi;
    let m;
    while ((m = re.exec(sentence))) { if (/^all/i.test(m[1])) out.all = true; else abilityList(m[2]).forEach(id => { if (!out.ids.includes(id)) out.ids.push(id); }); }
    return out;
  }
  // ---- Card types and creature types ("is a blue Frog", "are Islands in addition to their other types", Changeling) ----
  const MAIN_WORDS = { artifact: 'Artifact', creature: 'Creature', land: 'Land', enchantment: 'Enchantment', planeswalker: 'Planeswalker' };
  const SUPERTYPES = ['legendary', 'snow', 'basic', 'world', 'token', 'nonbasic', 'nonlegendary'];
  const COLORS = ['white', 'blue', 'black', 'red', 'green', 'colorless', 'multicolored'];
  const typeSingular = w => (/ves$/i.test(w) ? w.replace(/ves$/i, 'f') : /ies$/i.test(w) ? w.replace(/ies$/i, 'y') : /[^s]s$/i.test(w) ? w.replace(/s$/i, '') : w);
  // "blue Frog", "Insect artifact creature", "colorless land", "Treasure artifact", "Islands", "artifacts": the card types and the subtypes it names.
  function typePhrase(descriptor) {
    const M = [], S = [];
    String(descriptor || '').split(/\s+/).filter(Boolean).forEach(w => {
      const lw = w.toLowerCase();
      if (MAIN_WORDS[lw] || MAIN_WORDS[lw.replace(/s$/, '')]) { const v = MAIN_WORDS[lw] || MAIN_WORDS[lw.replace(/s$/, '')]; if (!M.includes(v)) M.push(v); }
      else if (!COLORS.includes(lw) && !SUPERTYPES.includes(lw) && /^[A-Z][a-z]+$/.test(w)) { const v = typeSingular(w); if (!S.includes(v)) S.push(v); }
    });
    return M.length || S.length ? { M, S } : null;
  }
  // The type change stated by one sentence about an attached creature / permanent: { mode: 'set' | 'add', M, S } or null.
  function parseTypeChange(s) {
    let m = /\bis (?:an? )?([^,.]+?) in addition to (?:its|their) other (?:card |creature )?types\b/i.exec(s), p;
    if (m) { p = typePhrase(m[1]); return p ? { mode: 'add', M: p.M, S: p.S } : null; }
    m = /\bis (?:an? )?([^,.]*?)(?: with (?:base power and toughness|crew|\{)|,| and (?:has|loses|it loses|can't|gets)\b|\.|$)/i.exec(s);
    if (m) { p = typePhrase(m[1].replace(/\bwith\b.*$/i, '')); if (p) return { mode: 'set', M: p.M, S: p.S }; }
    return null;
  }
  // "Enchanted creature gets +2/+2, has vigilance, and can't attack you." / "…has base power and toughness 0/1." — one or more sentences.
  function parseAttached(line) {
    const out = [];
    let lastHead = null;
    line.split(/(?<=\.)\s+/).forEach(raw => {
      // "As long as equipped creature is legendary, it has hexproof." (Champion's Helm) / "As long as it's legendary, it gets an additional +2/+2." (Tenza):
      // a condition on the creature's own card type, which the game can see.
      const cl = /^As long as (?:(Equipped|Enchanted) creature|it)(?: is|'s) legendary, (?:it )?(.+?)\.?$/i.exec(raw);
      if (cl) {
        const who = (cl[1] || lastHead || '').toLowerCase();
        if (!who) return;
        const body = cl[2].replace(/"[^"]*"/g, ' ');
        if (/\b(?:as long as|if |unless|until|during)\b/i.test(body)) return;
        const bpt = /\bgets? (?:an additional )?([+\-\u2212]\d+)\/([+\-\u2212]\d+)\b(?!\s+(?:for each|where|plus))/i.exec(body);
        const babilities = /^(?:has|have|gets?)\b/i.test(body) ? leadingAbilities(body) : [];
        if (!babilities.length && !bpt) return;
        out.push({ scope: 'attached', attach: who, other: false, filters: { creature: true, legendary: true }, cond: null, when: null, abilities: babilities, pt: bpt ? ptOf(bpt[1], bpt[2]) : null, base: null, lose: [], loseAll: false });
        return;
      }
      const head = /^(Equipped|Enchanted) (creature|permanent)\b/i.exec(raw);
      if (!head) return;
      lastHead = head[1];
      const s = raw.replace(/"[^"]*"/g, ' ').replace(/\s+/g, ' ').trim(); // quoted abilities (a trigger it gains) are read as reminders instead
      if (/\b(?:as long as|if |unless|until|during)\b/i.test(s)) return; // conditional: left to the player
      const pt = new RegExp('\\bgets? ([+\\-\\u2212]\\d+)\\/([+\\-\\u2212]\\d+)\\b(?!\\s+(?:for each|where|plus))', 'i').exec(s);
      const base = /\bbase power and toughness (\d{1,2})\/(\d{1,2})\b/i.exec(s);
      // "gets +1/+1 for each Elf you control" (Crown of Skemfar): a pump per counted thing. The page counts it (it knows the boards); here only the wording is kept.
      const eachM = new RegExp('\\bgets? ([+\\-\\u2212]\\d+)\\/([+\\-\\u2212]\\d+) for each (.+?)(?:,? and (?:has|have)\\b.*)?\\.?$', 'i').exec(s);
      const whereM = new RegExp('\\bgets? ([+\\-\\u2212])X\\/([+\\-\\u2212])(X|0),? where X is (the number of .+?)(?:,? and (?:has|have)\\b.*)?\\.?$', 'i').exec(s);
      const each = eachM && /^[\w' ,+\-\/]{1,140}$/.test(eachM[3]) ? { a: signed(eachM[1]), b: signed(eachM[2]), text: eachM[3] }
        : whereM && /^[\w' ,+\-\/]{1,140}$/.test(whereM[4]) ? { a: whereM[1] === '+' ? 1 : -1, b: whereM[3] === '0' ? 0 : (whereM[2] === '+' ? 1 : -1), text: whereM[4] } : null; // "+X/+X, where X is the number of …" (Bonehoard)
      const abilities = leadingAbilities(s), lost = losses(s), types = parseTypeChange(s);
      if (!abilities.length && !pt && !base && !each && !types && !lost.ids.length && !lost.all) return;
      out.push({ scope: 'attached', attach: head[1].toLowerCase(), other: false, filters: /^creature$/i.test(head[2]) ? { creature: true } : {}, types, cond: null, when: null, abilities, pt: pt ? ptOf(pt[1], pt[2]) : null, base: base ? base[1] + '/' + base[2] : null, each, lose: lost.ids, loseAll: lost.all });
    });
    return out;
  }

  // Lines about the card itself, and the "Lieutenant" pair (this creature and the rest of your creatures), with a condition on the card.
  function parseSelf(line, name) {
    const names = [];
    if (name) { names.push(name); [String(name).split(',')[0].trim(), String(name).split(/,| the /)[0].trim()].forEach(short => { if (short && !names.includes(short)) names.push(short); }); } // "Tuvasa the Sunlit" is "Tuvasa" in its own text
    const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const SELF = '(?:this (?:creature|permanent|artifact|vehicle|spacecraft|land|enchantment)|it' + names.map(n => '|' + esc(n)).join('') + ')';
    const l = line.replace(/[.]+$/, '');
    let m;
    const grant = (when, abilities, pt) => ({ scope: 'self', other: false, filters: {}, cond: null, when, abilities, pt: pt || null, base: null, lose: [], loseAll: false });
    if ((m = new RegExp('^During your turn, ' + SELF + ' has (.+)$', 'i').exec(l))) { const a = abilityList(m[1]); return a ? [grant({ turn: true }, a)] : []; }
    if ((m = new RegExp('^' + SELF + ' has (.+?) as long as it\'?s untapped$', 'i').exec(l))) { const a = abilityList(m[1]); return a ? [grant({ untapped: true }, a)] : []; }
    const counters = (n, type) => ({ selfCounters: { name: type ? type.toLowerCase() : 'any', min: num(n) } });
    if ((m = new RegExp('^As long as ' + SELF + ' has (\\w+) or more (?:(\\+1\\/\\+1|[a-z]+) )?counters on (?:it|itself), ' + SELF + ' has (.+?)(?: and is (?:an? )?([A-Z]\\w+) in addition to its other types)?$', 'i').exec(l)) && num(m[1])) {
      const a = abilityList(m[3]); if (!a) return [];
      const g = grant(counters(m[1], m[2]), a); if (m[4]) g.types = { mode: 'add', M: [], S: [m[4]] }; // Hero of Bretagard: "…and is a God in addition to its other types"
      return [g];
    }
    if ((m = new RegExp('^' + SELF + ' has (.+?) as long as it has (\\w+) or more (?:(\\+1\\/\\+1|[a-z]+) )?counters on it$', 'i').exec(l)) && num(m[2])) {
      const a = abilityList(m[1]); return a ? [grant(counters(m[2], m[3]), a)] : [];
    }
    if ((m = new RegExp('^As long as you control your commander, ' + SELF + ' gets ([+\\-\\u2212]\\d+)\\/([+\\-\\u2212]\\d+) and (other )?creatures you control (?:get ([+\\-\\u2212]\\d+)\\/([+\\-\\u2212]\\d+) and )?have (.+)$', 'i').exec(l))) {
      const a = abilityList(m[6]); if (!a) return [];
      return [grant({ commander: true }, [], ptOf(m[1], m[2])),
        { scope: 'you', other: !!m[3], filters: { creature: true }, cond: null, when: { commander: true }, abilities: a, pt: ptOf(m[4], m[5]), base: null, lose: [], loseAll: false }];
    }
    return [];
  }

  // The who-gets-it half of a group line ("Other Orcs and Goblins you control", "Each creature you control with a +1/+1 counter on it"),
  // or null when the wording is not one we understand.
  // Subtypes of permanents that are not creatures (the game reads them from the type line after the dash).
  const NONCREATURE_SUBTYPE_RE = /^(?:vehicles?|treasures?|clues?|foods?|blood|spacecraft|forests?|islands?|plains|swamps?|mountains?|equipment|auras?)$/i;
  function subjectGrant(prefix, subjectText, controller, withText, pt) {
    const ctl = String(controller || '').toLowerCase();
    const scope = ctl === 'you control' ? 'you' : ctl ? 'opp' : 'all';
    let other = /^other /i.test(prefix || '');
    if (scope === 'all' && !prefix && !new RegExp('^(?:' + COLOR_RE + '|colorless|non' + COLOR_RE + ')\\b', 'i').test(String(subjectText).trim())) return null; // "Creatures have…" with no Each/All/Other is not a card's static ability we want to guess at ("White creatures get +1/+1" is)
    let subject = String(subjectText).trim().replace(/^You(?:,| and) /, ''); // "You and Humans you control have hexproof" (Sigarda, Heron's Grace): players are not cards, so only the Humans are covered
    const g = { scope, other: false, filters: {}, cond: null, when: null, abilities: [], pt, base: null, lose: [], loseAll: false };
    if (/^other /i.test(subject)) { other = true; subject = subject.replace(/^other /i, ''); }
    g.other = other;
    // Two creature types in one line ("Orcs and Goblins", "Beasts and Birds") or the outlaw types.
    const pair = /^([A-Z][a-z]+s?)(?:,? and ([A-Z][a-z]+s?))+$/.exec(subject);
    if (pair) { g.filters.tribes = subject.split(/,? and /).slice(0, 6); if (!g.filters.tribes.some(t => NONCREATURE_SUBTYPE_RE.test(t))) g.filters.creature = true; } // "Treefolk and Forests" includes a land type
    else if (/^outlaws$/i.test(subject)) { g.filters.creature = true; g.filters.tribes = OUTLAWS.slice(); }
    else {
      const words = subject.split(' ');
      let noun = words.pop();
      if (!noun) return null;
      if (words.some(w => /^attacking$/i.test(w))) return null; // "Attacking tokens you control…": the table does not track attackers, so leave these lines alone
      if (/^creatures?$/i.test(noun) && words.length && /^[A-Z][a-z]+$/.test(words[words.length - 1]) && !COLOR_WORDS[words[words.length - 1].toLowerCase()] && !/^(?:colorless|non(?:white|blue|black|red|green))$/i.test(words[words.length - 1]) && !['legendary', 'tapped', 'untapped', 'nontoken', 'nonlegendary', 'artifact', 'enchantment', 'commander', 'creature', 'modified', 'multicolored', 'equipped', 'enchanted', 'attacking'].includes(words[words.length - 1].toLowerCase())) {
        noun = words.pop(); // "Sliver creatures": the creature type
      }
      if (/^tokens?$/i.test(noun) && words.length && /^[A-Z][a-z]+$/.test(words[words.length - 1]) && !['creature', 'artifact', 'legendary'].includes(words[words.length - 1].toLowerCase())) {
        g.filters.tribe = words.pop(); g.filters.creature = true; // "Zombie tokens you control"
      }
      for (const wd of words.map(w => w.toLowerCase())) {
        if (wd === 'legendary') g.filters.legendary = true;
        else if (wd === 'nonlegendary') g.filters.legendary = false;
        else if (wd === 'tapped') g.filters.tapped = true;
        else if (wd === 'untapped') g.filters.tapped = false;
        else if (wd === 'nontoken') g.filters.token = false;
        else if (wd === 'nonland') g.filters.notLand = true;
        else if (wd === 'commander') g.filters.commander = true; // "Commander creatures you control have haste"
        else if (wd === 'multicolored') g.filters.multicolor = true;   // "Multicolored creatures you control get +1/+1": two or more colors
        else if (wd === 'equipped') g.filters.equipped = true;       // has an Equipment attached
        else if (wd === 'enchanted') g.filters.enchanted = true;     // has an Aura attached
        else if (wd === 'attacking') return null;                    // the table does not track attackers, so leave these lines alone
        else if (wd === 'modified') g.filters.modified = true;   // "Other modified creatures you control have vigilance"
        else if (COLOR_WORDS[wd]) (g.filters.colors || (g.filters.colors = [])).push(COLOR_WORDS[wd]); // "White creatures get +1/+1"
        else if (/^non(?:white|blue|black|red|green)$/.test(wd)) (g.filters.notColors || (g.filters.notColors = [])).push(COLOR_WORDS[wd.slice(3)]);
        else if (wd === 'colorless') g.filters.colorless = true;
        else if (wd === 'creature') g.filters.creature = true;   // "Creature tokens you control have haste"
        else if (TYPES.includes(wd)) g.filters.type = wd[0].toUpperCase() + wd.slice(1);
        else return null; // an adjective we do not understand: leave the line alone
      }
      const n = noun.toLowerCase();
      const typeNoun = TYPES.find(t => n === t || n === t + 's');
      if (n === 'creature' || n === 'creatures') g.filters.creature = true;
      else if (typeNoun) g.filters.type = typeNoun[0].toUpperCase() + typeNoun.slice(1); // "Other enchantments", "Artifacts you control"
      else if (n === 'permanent' || n === 'permanents') { /* any permanent: no type filter */ }
      else if (n === 'commander' || n === 'commanders') g.filters.commander = true; // "Commanders you control have hexproof" (Guardian Augmenter): your commander, whatever its type
      else if (n === 'tokens' || n === 'token') g.filters.token = true;
      else if (NONCREATURE_SUBTYPE_RE.test(noun)) g.filters.tribe = noun; // "Vehicles", "Treasures", "Forests you control": a subtype of a noncreature permanent, so no creature needed
      else if (/^[A-Z][a-z]+$/.test(noun) && noun.length <= 24) { g.filters.creature = true; g.filters.tribe = noun; } // a creature type: "Elves", "Other Dragons"
      else return null;
    }
    if (withText) { g.cond = parseCondition(withText); if (!g.cond) return null; }
    return g;
  }
  // A plain anthem: "Elves you control get +1/+1." / "Other creatures you control get +1/+1." / "All Elves get +1/+1." Only when the line ends right
  // after the numbers: "until end of turn", "for each …" and "as long as …" are not static anthems and are left alone.
  const ANTHEM_RE = /^(Each |All |Other )?(.+?)(?: (you control|your opponents control|you don't control|an opponent controls|opponents control))?(?: with (.+?))? gets? ([+\-\u2212]\d+)\/([+\-\u2212]\d+)\.?$/i;

  // "Creatures your opponents control lose flying." (optionally "and can't have or gain flying"): a group that loses abilities.
  const LOSE_RE = /^(Each |All |Other )?(.+?)(?: (you control|your opponents control|you don't control|an opponent controls|opponents control))?(?: with (.+?))? loses? (.+?)(?: and can't have or gain .+)?\.?$/i;
  const EVERY_RE = /^(Each |All |Other )?(.+?)(?: (you control|your opponents control|you don't control|an opponent controls|opponents control))?(?: with (.+?))? (?:is|are) every creature type\.?$/i;
  const ADD_RE = /^(Each |All |Other )?(.+?)(?: (you control|your opponents control|you don't control|an opponent controls|opponents control))?(?: with (.+?))? (?:is|are) (?:an? )?(.+?) in addition to (?:its|their) other (?:card |creature |land )?types\b.*$/i;
  // The words a card uses for itself: "this creature", its name, the part of its name before a comma or "the" ("Dion, Bahamut's Dominant" is "Dion").
  function selfPattern(name) {
    const names = [];
    if (name) { names.push(String(name).trim()); [String(name).split(',')[0].trim(), String(name).split(/,| the /)[0].trim()].forEach(short => { if (short && !names.includes(short)) names.push(short); }); }
    return '(?:This [a-z]+|' + names.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + (names.length ? '|' : '') + 'It)';
  }
  // Every grant stated by one line of rules text (an empty list when it is not a simple grant we understand).
  function parseAll(raw, name) {
    const line = String(raw || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(WORD_PREFIX_RE, '');
    // Two groups sharing one ability: "Planeswalkers you control and Humans you control have hexproof." Each group is read as its own line. A leading "You," is left out
    // (Sigarda, Heron's Grace: "You, planeswalkers you control, and Humans you control have hexproof"): players are not cards, so only the permanents are covered.
    const two = /^(?:You, )?(.+? you control),? and (.+? you control) (have|has) (.+)$/i.exec(line);
    if (two && !/\b(?:get|gets|until|whenever|when|if)\b/i.test(two[1] + ' ' + two[2])) {
      const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
      return [two[1], two[2]].reduce((all, who) => all.concat(parseAll(cap(who) + ' ' + two[3] + ' ' + two[4], name)), []);
    }
    // "During your turn, creature tokens you control get +1/+4." / "During your turn, Dion and other Knights you control have flying." / "During your turn, this Spacecraft and
    // creatures you control have hexproof.": the same grant, but only on its controller's turn (a card naming itself first also gives it to itself).
    // Coat of Arms: "Each creature gets +1/+1 for each other creature on the battlefield that shares at least one creature type with it." Counted for each creature
    // separately (every player's creatures), so it is its own kind of grant: `shares` is the bonus for each such creature.
    const sh = /^(?:Each|All) creatures? gets? ([+\-\u2212]\d+)\/([+\-\u2212]\d+) for each other creature on the battlefield that shares at least one creature type with it\.?$/i.exec(line);
    if (sh) return [{ scope: 'all', other: false, filters: { creature: true }, cond: null, when: null, abilities: [], pt: null, base: null, lose: [], loseAll: false, shares: { dp: signed(sh[1]), dt: signed(sh[2]) } }];
    // The Gods: "As long as your devotion to red and white is less than seven, Iroas isn't a creature." Not a creature while your devotion (counted from the mana costs of your
    // permanents) is below the number.
    const god = new RegExp('^As long as your devotion to (' + COLOR_RE + '(?: and ' + COLOR_RE + ')?) is less than (\\w+), (.+?) (?:isn\'t|is not) a creature\\.?$', 'i').exec(line);
    if (god && num(god[2]) && new RegExp('^' + selfPattern(name) + '$', 'i').test(god[3])) {
      const colors = god[1].toLowerCase().split(' and ').map(w => COLOR_WORDS[w]);
      return [{ scope: 'self', other: false, filters: {}, cond: null, when: { devotionBelow: { colors, n: num(god[2]) } }, abilities: [], pt: null, base: null, lose: [], loseAll: false, types: { mode: 'remove', M: ['Creature'], S: [] } }];
    }
    // Humility: "All creatures lose all abilities and have base power and toughness 1/1." (also without the base power and toughness).
    const hum = /^(?:Each|All) creatures? (?:lose|loses) all abilities(?: and (?:have|are) base power and toughness (\d+)\/(\d+))?\.?$/i.exec(line);
    if (hum) return [{ scope: 'all', other: false, filters: { creature: true }, cond: null, when: null, abilities: [], pt: null, base: hum[1] !== undefined ? hum[1] + '/' + hum[2] : null, lose: [], loseAll: true }];
    const dt = /^During your turn, (.+)$/i.exec(line);
    if (dt) {
      const comp = new RegExp('^' + selfPattern(name) + ' and (.+)$', 'i').exec(dt[1]);
      const inner = parseAll(comp ? comp[1] : dt[1], name);
      if (inner.length) {
        const turn = inner.map(g => Object.assign({}, g, { when: Object.assign({}, g.when || {}, { turn: true }) }));
        if (comp) inner.forEach(g => turn.push({ scope: 'self', other: false, filters: {}, cond: null, when: { turn: true }, abilities: g.abilities.slice(), pt: g.pt, base: null, lose: [], loseAll: false }));
        return turn;
      }
    }
    if (/^(?:Equipped|Enchanted) (?:creature|permanent)\b/i.test(line) || /^As long as (?:equipped|enchanted) creature is legendary,/i.test(line)) return parseAttached(line);
    // Changeling: every creature type. (Its reminder text is already removed.)
    if (line.length < 70 && !/[:"]/.test(line) && line.split(/\s*,\s*/).some(k => /^changeling$/i.test(k))) return [{ scope: 'self', other: false, filters: {}, cond: null, when: null, abilities: [], pt: null, base: null, lose: [], loseAll: false, types: { all: true } }];
    // "Dion and other Knights you control have flying.": the card names itself and a group; the card gets it too.
    const nameFirst = name ? new RegExp('^' + selfPattern(name) + ' and (.+)$', 'i').exec(line) : null;
    if (nameFirst) {
      const inner = parseAll(nameFirst[1], name);
      if (inner.length) { const withSelf = inner.slice(); inner.forEach(g => { if (g.scope !== 'self') withSelf.push({ scope: 'self', other: false, filters: {}, cond: null, when: g.when || null, abilities: g.abilities.slice(), pt: g.pt, base: null, lose: [], loseAll: false }); }); return withSelf; }
    }
    const self = parseSelf(line, name);
    if (self.length) return self;
    let m = LINE_RE.exec(line);
    if (m) {
      const g = subjectGrant(m[1], m[2], m[3], m[4], ptOf(m[5], m[6]));
      const abilities = g && abilityList(m[7]);
      if (abilities) { g.abilities = abilities; return [g]; } // otherwise try the other shapes below ("…lose flying and can't have or gain flying" also contains "have")
      // A lord that also gives a landwalk ability the game has no icon for ("Other Merfolk get +1/+1 and have islandwalk"): the +N/+N and any known abilities still apply.
      if (g && g.pt && !/\b(?:until|as long as|if|unless|during|whenever|when|at the beginning)\b/i.test(m[7])) {
        const parts = String(m[7]).split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).map(x => x.trim().toLowerCase()).filter(Boolean);
        if (parts.length && parts.every(p => ABILITIES.includes(p) || /^[a-z]+walk$/.test(p))) { g.abilities = parts.filter(p => ABILITIES.includes(p)); return [g]; }
      }
    }
    m = ANTHEM_RE.exec(line);
    if (m) { const g = subjectGrant(m[1], m[2], m[3], m[4], ptOf(m[5], m[6])); return g ? [g] : []; }
    m = LOSE_RE.exec(line);
    if (m) { const lost = abilityList(m[5]); const g = lost && subjectGrant(m[1], m[2], m[3], m[4], null); if (g) { g.lose = lost; return [g]; } }
    m = EVERY_RE.exec(line); // "Each nonland creature with an everything counter on it is every creature type." (Omo)
    if (m) { const g = subjectGrant(m[1], m[2], m[3], m[4], null); if (g) { g.types = { all: true }; return [g]; } }
    // "All lands are Islands in addition to their other types." Also "Lands you control and land cards you own that aren't on the battlefield are Deserts…" (the part about cards elsewhere is dropped).
    m = ADD_RE.exec(line.replace(/ The same is true .*$/i, '').replace(/ and [a-z' ,\-]+ (?:spells|cards) you (?:control|own)(?: that aren't on the battlefield)?(?= (?:are|is) )/i, ''));
    if (m) { const p = typePhrase(m[5]); const g = p && subjectGrant(m[1], m[2], m[3], m[4], null); if (g) { g.types = { mode: 'add', M: p.M, S: p.S }; return [g]; } }
    return [];
  }
  const parseLine = (raw, name) => parseAll(raw, name)[0] || null;
  // Everything a card gives or has on its own: its text, plus (for a Station card with a printed power/toughness) becoming an artifact creature at its last part.
  function parseCard(def) {
    const list = parse(def.oracle, def.face || def.name).slice();
    const at = def.pt && typeof window !== 'undefined' && window.CTStation ? window.CTStation.creatureAt(def.oracle) : 0;
    if (at && !/\bCreature\b/.test(String(def.type || ''))) list.push({ scope: 'self', other: false, filters: {}, cond: null, when: { selfCounters: { name: 'charge', min: at } }, abilities: [], pt: null, base: null, lose: [], loseAll: false, types: { mode: 'add', M: ['Creature'], S: [] } });
    return list;
  }
  const cache = new Map();
  // All grants of a card's rules text (front face only). `name` is the card's face name, for lines about the card itself ("Cait has…").
  function parse(oracle, name) {
    const key = String(name || '') + '\u0001' + String(oracle || '');
    if (cache.has(key)) return cache.get(key);
    const out = [];
    // A Station card (Spacecraft) prints its abilities in parts that need charge counters ("8+ | Flying"): each grant of a part works only while the card has that many.
    const tiered = (g, tier, level) => (tier ? Object.assign({}, g, { when: Object.assign({}, g.when || {}, { selfCounters: { name: 'charge', min: tier } }) })
      : level > 1 ? Object.assign({}, g, { when: Object.assign({}, g.when || {}, { selfLevel: level }) }) : g); // a Class's lines under a higher level work only once it has reached it
    const lines = typeof window !== 'undefined' && window.CTStation ? window.CTStation.lineTiers(String(oracle || '').split(/\n—\n/)[0]) : String(oracle || '').split(/\n—\n/)[0].split('\n').map(text => ({ text, tier: 0 }));
    lines.forEach(({ text, tier, level }) => {
      // "Creatures you control of the chosen type get +1/+1" (Vanquisher's Banner), "…of the chosen color": the group is whatever was chosen for the card. The choice is
      // read when the grant is applied (from the card that gives it), so the grant is kept with a `chosen` marker instead of a type or color.
      let chosen = null, line = text;
      if (/\bchosen (?:type|color)\b/i.test(line)) {
        line = line.replace(/\b(other )?(creatures?) you control of the chosen type\b/i, (m, o, c) => { chosen = 'type'; return (o || '') + 'Chosen ' + c + ' you control'; })
          .replace(/\b(other )?(creatures?) you control of the chosen color\b/i, (m, o, c) => { chosen = 'color'; return (o || '') + 'Colorless ' + c + ' you control'; })
          .replace(/^(.+?) is the chosen type in addition to its other types\b.*$/i, (m, who) => { chosen = 'type'; return who + ' is a Chosen in addition to its other creature types.'; });
      }
      let found = new RegExp('^(?:' + selfPattern(name) + ') is the chosen type in addition to its other types\\b', 'i').test(text)
        ? [{ scope: 'self', other: false, filters: {}, cond: null, when: null, abilities: [], pt: null, base: null, lose: [], loseAll: false, chosen: 'type', types: { mode: 'add', M: [], S: ['$chosen'] } }]  // "Adaptive Automaton is the chosen type in addition to its other types"
        : parseAll(line, name);
      if (chosen && !(found[0] && found[0].scope === 'self' && found[0].types)) found = found.map(g => { const h = Object.assign({}, g, { filters: Object.assign({}, g.filters) }); h.chosen = chosen; delete h.filters.tribe; delete h.filters.tribes; if (chosen === 'color') delete h.filters.colorless; if (h.types && h.types.S) h.types = Object.assign({}, h.types, { S: h.types.S.map(x => (x === 'Chosen' ? '$chosen' : x)) }); return h; });
      if (!found.length && tier) { // "8+ | Flying, vigilance": the card's own abilities, once it has enough counters
        const own = abilityList(text.replace(/\([^)]*\)/g, ' ').replace(/[.]+$/, '').trim());
        if (own) found = [{ scope: 'self', other: false, filters: {}, cond: null, when: null, abilities: own, pt: null, base: null, lose: [], loseAll: false }];
      }
      found.forEach(g => { if (out.length < MAX_GRANTS) out.push(tiered(g, tier, level)); });
    });
    if (cache.size > 400) cache.clear();
    cache.set(key, out);
    return out;
  }
  const intOrNull = v => (Number.isInteger(v) && Math.abs(v) <= 99 ? v : null);
  // Validate grants received from another player's published definition.
  function clean(list) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, MAX_GRANTS).map(g => {
      if (!g || typeof g !== 'object') return null;
      const f = g.filters && typeof g.filters === 'object' ? g.filters : {};
      const out = { scope: SCOPES.includes(g.scope) ? g.scope : 'you', other: !!g.other, filters: {}, cond: null, when: null, abilities: [], pt: null, base: null, lose: [], loseAll: false };
      if (out.scope === 'attached') out.attach = g.attach === 'enchanted' ? 'enchanted' : 'equipped';
      if (f.creature) out.filters.creature = true;
      if (typeof f.type === 'string' && TYPES.includes(f.type.toLowerCase())) out.filters.type = f.type[0].toUpperCase() + f.type.slice(1).toLowerCase();
      if (typeof f.tribe === 'string' && /^[A-Za-z]{2,24}$/.test(f.tribe)) out.filters.tribe = f.tribe;
      if (Array.isArray(f.tribes)) out.filters.tribes = f.tribes.filter(t => typeof t === 'string' && /^[A-Za-z]{2,24}$/.test(t)).slice(0, 6);
      ['legendary', 'tapped', 'token'].forEach(k => { if (typeof f[k] === 'boolean') out.filters[k] = f[k]; });
      if (f.notLand === true) out.filters.notLand = true;
      if (Array.isArray(f.colors)) { const k = f.colors.filter(x => typeof x === 'string' && /^[WUBRG]$/.test(x)).slice(0, 5); if (k.length) out.filters.colors = k; }
      if (Array.isArray(f.notColors)) { const k = f.notColors.filter(x => typeof x === 'string' && /^[WUBRG]$/.test(x)).slice(0, 5); if (k.length) out.filters.notColors = k; }
      if (f.colorless === true) out.filters.colorless = true;
      if (f.commander === true) out.filters.commander = true;
      if (f.modified === true) out.filters.modified = true;
      ['multicolor', 'equipped', 'enchanted'].forEach(k => { if (f[k] === true) out.filters[k] = true; });
      if (g.chosen === 'type' || g.chosen === 'color') out.chosen = g.chosen;
      if (g.shares && typeof g.shares === 'object' && intOrNull(g.shares.dp) !== null && intOrNull(g.shares.dt) !== null) out.shares = { dp: g.shares.dp, dt: g.shares.dt };
      if (g.cond && typeof g.cond.counter === 'string' && /^(?:any|[A-Za-z+\-/0-9' ]{1,21})$/.test(g.cond.counter)) out.cond = { counter: g.cond.counter };
      if (g.when && typeof g.when === 'object') {
        const w = {};
        if (g.when.turn === true) w.turn = true;
        if (g.when.untapped === true) w.untapped = true;
        if (g.when.commander === true) w.commander = true;
        if (Number.isInteger(g.when.selfLevel) && g.when.selfLevel >= 2 && g.when.selfLevel <= 10) w.selfLevel = g.when.selfLevel;
        const db = g.when.devotionBelow;
        if (db && Array.isArray(db.colors) && Number.isInteger(db.n) && db.n >= 1 && db.n <= 99) { const ks = db.colors.filter(x => typeof x === 'string' && /^[WUBRG]$/.test(x)).slice(0, 5); if (ks.length) w.devotionBelow = { colors: ks, n: db.n }; }
        const sc = g.when.selfCounters;
        if (sc && typeof sc.name === 'string' && /^(?:any|[A-Za-z+\-/0-9' ]{1,21})$/.test(sc.name) && Number.isInteger(sc.min) && sc.min >= 1 && sc.min <= 99) w.selfCounters = { name: sc.name, min: sc.min };
        if (Object.keys(w).length) out.when = w;
      }
      out.abilities = (Array.isArray(g.abilities) ? g.abilities : []).filter(a => ABILITIES.includes(a)).slice(0, 6);
      if (g.pt && typeof g.pt === 'object' && intOrNull(g.pt.dp) !== null && intOrNull(g.pt.dt) !== null) out.pt = { dp: g.pt.dp, dt: g.pt.dt };
      if (typeof g.base === 'string' && /^\d{1,2}\/\d{1,2}$/.test(g.base)) out.base = g.base;
      out.lose = (Array.isArray(g.lose) ? g.lose : []).filter(a => ABILITIES.includes(a)).slice(0, 6);
      out.loseAll = g.loseAll === true;
      out.types = null;
      if (g.types && typeof g.types === 'object') {
        if (g.types.all === true) out.types = { all: true };
        else if (g.types.mode === 'set' || g.types.mode === 'add' || g.types.mode === 'remove') {
          const M = (Array.isArray(g.types.M) ? g.types.M : []).filter(x => Object.values(MAIN_WORDS).includes(x)).slice(0, 4), S = (Array.isArray(g.types.S) ? g.types.S : []).filter(x => typeof x === 'string' && (/^[A-Za-z]{2,24}$/.test(x) || (x === '$chosen' && g.chosen === 'type'))).slice(0, 4);
          if (M.length || S.length) out.types = { mode: g.types.mode, M, S };
        }
      }
      out.each = g.each && Number.isInteger(g.each.a) && Number.isInteger(g.each.b) && Math.abs(g.each.a) <= 9 && Math.abs(g.each.b) <= 9 && typeof g.each.text === 'string' && /^[\w' ,+\-\/]{1,140}$/.test(g.each.text) ? { a: g.each.a, b: g.each.b, text: g.each.text } : null;
      return out.abilities.length || out.pt || out.base || out.each || out.shares || out.types || out.lose.length || out.loseAll ? out : null;
    }).filter(Boolean);
  }
  // Does grant g (from the card `src`) apply to the card `c` whose definition is `def`? mods = { modified } facts about c that need the whole board.
  function applies(g, c, def, isSource, mods, ch) {
    if (!c || !def || c.fd) return false;
    if (g.other && isSource) return false;
    const type = (c.fl && def.backType) || def.type || '', f = g.filters;
    if (f.creature && !/\bCreature\b/.test(type)) return false;
    if (f.type && !new RegExp('\\b' + f.type + '\\b').test(type)) return false;
    const have = String(type).split('—')[1] ? String(type).split('—')[1].toLowerCase().split(/\s+/).filter(Boolean) : [];
    const everyType = def.allTypes === true; // a Changeling is every creature type
    if (f.tribe && !everyType && !singular(f.tribe).some(t => have.includes(t))) return false;
    if (f.tribes && f.tribes.length && !everyType && !f.tribes.some(tr => singular(tr).some(t => have.includes(t)))) return false;
    if (f.colors || f.notColors || f.colorless || f.multicolor) {
      const cs = cardColors(c, def);
      if (f.multicolor && cs.length < 2) return false;
      if (f.colors && !f.colors.some(k => cs.includes(k))) return false;
      if (f.notColors && f.notColors.some(k => cs.includes(k))) return false;
      if (f.colorless && cs.length) return false;
    }
    if (g.chosen) { // the type or color chosen for the card that gives the grant
      if (!ch || (ch.k !== g.chosen && !(g.chosen === 'type' && ch.k === 'land'))) return false; // a chosen basic land type works like a chosen type
      const addsIt = !!(g.types && g.types.S && g.types.S.includes('$chosen')); // "is the chosen type in addition…": gives the type, so the card need not have it
      if (g.chosen === 'type' && !addsIt && !everyType && !singular(ch.v).some(t => have.includes(t))) return false;
      if (g.chosen === 'color' && !cardColors(c, def).includes(ch.v)) return false;
    }
    if (f.notLand && /\bLand\b/.test(type)) return false;
    if (f.commander && !c.cmd) return false;
    if (f.modified && !(mods && mods.modified)) return false;
    if (f.equipped && !(mods && mods.equipped)) return false;
    if (f.enchanted && !(mods && mods.enchanted)) return false;
    if (f.legendary === true && !/\bLegendary\b/.test(type)) return false;
    if (f.legendary === false && /\bLegendary\b/.test(type)) return false;
    if (f.token === true && !c.tok) return false;
    if (f.token === false && c.tok) return false;
    if (f.tapped === true && !c.t) return false;
    if (f.tapped === false && c.t) return false;
    if (g.cond) {
      const ctr = c.c || {}, want = g.cond.counter;
      const has = want === 'any' ? Object.values(ctr).some(v => v > 0) : Object.entries(ctr).some(([k, v]) => v > 0 && k.toLowerCase() === want.toLowerCase());
      if (!has) return false;
    }
    return true;
  }
  // The condition on the card GIVING the grant: during its controller's turn, untapped, its controller controls their commander, N or more counters on it.
  function whenOk(g, s, board, ctx) {
    const w = g.when;
    if (!w) return true;
    if (w.turn && !(ctx && ctx.active === s.pid)) return false;
    if (w.untapped && s.e.c.t) return false;
    if (w.commander && !board.entries.some(x => x && x.c && x.c.cmd && !x.c.fd)) return false;
    if (w.selfLevel && Math.max(1, (s.e.c.tk | 0) || 1) < w.selfLevel) return false; // a Class that has not reached that level yet
    if (w.devotionBelow) { // a God is not a creature only while its controller's devotion is below the number; "count as a creature" (set by hand) and a devotion that cannot be known leave it a creature
      if (s.e.c.dv) return false;
      const d = devotion(board.entries, w.devotionBelow.colors);
      if (d === null || d >= w.devotionBelow.n) return false;
    }
    if (w.selfCounters) {
      const ctr = s.e.c.c || {}, want = w.selfCounters.name.toLowerCase();
      const n = want === 'any' ? Object.values(ctr).reduce((a, v) => a + (v > 0 ? v : 0), 0) : Object.entries(ctr).reduce((a, [k, v]) => a + (k.toLowerCase() === want && v > 0 ? v : 0), 0);
      if (n < w.selfCounters.min) return false;
    }
    return true;
  }
  // boards: [{ pid, entries: [{ c, def }] }] — every player's battlefield. ctx = { active: the pid whose turn it is }.
  // Returns Map "pid|iid" -> [{ id, from, by }] of the abilities other permanents give that card: by scope (yours, your opponents', everyone's, what an
  // Aura / Equipment is attached to, or itself). The Map's `pt` property is another Map "pid|iid" -> { dp, dt, base, from: [{ from, dp, dt, base }] }:
  // the power/toughness those permanents give it (a base power/toughness replaces the printed one; the other changes add to it).
  function forBoards(boards, ctx) {
    const sources = [];
    boards.forEach(b => b.entries.forEach(e => {
      if (!e || !e.c || !e.def || e.c.fd) return;
      const gr = Array.isArray(e.def.gr) ? clean(e.def.gr) : parseCard(e.def);
      if (gr.length) sources.push({ pid: b.pid, e, gr, board: b });
    }));
    const out = new Map(); out.pt = new Map(); out.lose = new Map(); out.types = new Map();
    out.usesColors = sources.some(s => s.gr.some(g => g.filters && (g.filters.colors || g.filters.notColors || g.filters.colorless || g.filters.multicolor))); // lets the page fetch the real colors of old decks' cards
    const anyManual = boards.some(b => b.entries.some(e => e && e.c && !e.c.fd && Array.isArray(e.c.tys) && e.c.tys.length));
    if (!sources.length && !anyManual) return out;
    // "Modified": has a counter, or an Equipment / Aura its controller controls attached to it.
    const attachedBy = new Map(), attachedKinds = new Map(); // attachedKinds: which of Equipment / Aura are attached to a card (whoever controls them)
    boards.forEach(b => b.entries.forEach(a => { if (a && a.c && a.c.att && a.def && /\b(?:Equipment|Aura)\b/.test(a.def.type || '')) { const key = a.c.att.p + '|' + a.c.att.i; (attachedBy.get(key) || attachedBy.set(key, []).get(key)).push(b.pid); (attachedKinds.get(key) || attachedKinds.set(key, new Set()).get(key)).add(/\bEquipment\b/.test(a.def.type) ? 'Equipment' : 'Aura'); } }));
    const isModified = (b, t) => !!t.c && (Object.values(t.c.c || {}).some(v => v > 0) || (attachedBy.get(b.pid + '|' + t.c.iid) || []).includes(b.pid));
    const reaches = (g, s, b, t, def) => { // does grant g of source s reach card t on board b?
      const mine = s.pid === b.pid;
      if (g.scope === 'you' && !mine) return false;
      if (g.scope === 'opp' && mine) return false;
      if (g.scope === 'self' && !(s.e === t)) return false;
      if (g.scope === 'attached' && !(s.e.c.att && s.e.c.att.p === b.pid && s.e.c.att.i === t.c.iid)) return false;
      if (!applies(g, t.c, def, s.e === t, { modified: isModified(b, t), equipped: !!(attachedKinds.get(b.pid + '|' + t.c.iid) || new Set()).has('Equipment'), enchanted: !!(attachedKinds.get(b.pid + '|' + t.c.iid) || new Set()).has('Aura') }, s.e.c.ch)) return false;
      return whenOk(g, s, s.board, ctx);
    };
    // Pass 1: card types and creature types (they come first: "Elves you control" must see a Frog's new type, a Changeling's every type).
    const MAIN_ORDER = ['Artifact', 'Enchantment', 'Land', 'Creature', 'Planeswalker'];
    const ensureFx = (b, t) => {
      const key = b.pid + '|' + t.c.iid;
      let fx = out.types.get(key);
      if (!fx) {
        const line = String((t.c.fl && t.def.backType) || t.def.type || ''), parts = line.split('\u2014'), words = parts[0].split(/\s+/).filter(Boolean);
        const isMain = w => Object.values(MAIN_WORDS).includes(w) || /^(?:Instant|Sorcery|Battle|Kindred|Tribal)$/.test(w);
        fx = { supers: words.filter(w => !isMain(w)), main: words.filter(isMain), subs: String(parts[1] || '').split(/\s+/).filter(Boolean), all: false, tags: [], line };
        out.types.set(key, fx);
      }
      return fx;
    };
    const applyTypes = (fx, types, from) => {
      const tag = label => { if (!fx.tags.some(x => x.label === label)) fx.tags.push({ label, from }); };
      if (types.all) { fx.all = true; tag('All types'); }
      else {
        if (types.mode === 'remove') { fx.main = fx.main.filter(x => !types.M.includes(x)); types.M.forEach(x => tag('Not a ' + x.toLowerCase())); } // "isn't a creature": the card type goes, the rest stays
        else if (types.mode === 'set') { if (types.M.length) fx.main = types.M.slice(); fx.subs = types.S.slice(); }
        else { types.M.forEach(x => { if (!fx.main.includes(x)) fx.main.push(x); }); types.S.forEach(x => { if (!fx.subs.includes(x)) fx.subs.push(x); }); }
        if (types.mode !== 'remove') (types.S.length ? types.S : types.M).forEach(tag);
      }
      fx.main.sort((x, y) => MAIN_ORDER.indexOf(x) - MAIN_ORDER.indexOf(y));
      fx.line = fx.supers.concat(fx.main).join(' ') + (fx.subs.length ? ' \u2014 ' + fx.subs.join(' ') : '');
    };
    boards.forEach(b => b.entries.forEach(t => {
      if (!t || !t.c || !t.def || t.c.fd) return;
      sources.forEach(s => s.gr.forEach(g => {
        if (!g.types || !reaches(g, s, b, t, t.def)) return;
        applyTypes(ensureFx(b, t), g.chosen === 'type' && g.types.S && g.types.S.includes('$chosen') ? Object.assign({}, g.types, { S: g.types.S.map(x => (x === '$chosen' ? s.e.c.ch.v : x)) }) : g.types, String(s.e.def.face || s.e.def.name || '').slice(0, 60));
      }));
      // Types the player added by hand (Statuses & abilities → Types): "All types" or creature types in addition to the card's own.
      const man = Array.isArray(t.c.tys) ? t.c.tys.filter(x => typeof x === 'string' && /^(?:All types|[A-Za-z' \-]{2,24})$/.test(x)).slice(0, 8) : [];
      if (man.length) {
        const fx = ensureFx(b, t), subs = man.filter(x => x !== 'All types');
        if (man.includes('All types')) applyTypes(fx, { all: true }, 'your own choice');
        if (subs.length) applyTypes(fx, { mode: 'add', M: [], S: subs }, 'your own choice');
      }
    }));
    if (ctx && typeof ctx.onTypes === 'function') ctx.onTypes(out.types); // lets the page count with the new types before the rest is worked out
    // Creatures that share a creature type (a Changeling shares with every creature that has a type). Counted over every player's creatures, with the types as they are now.
    const creatures = [];
    boards.forEach(b => b.entries.forEach(u => {
      if (!u || !u.c || !u.def || u.c.fd) return;
      const ufx = out.types.get(b.pid + '|' + u.c.iid), line = String((ufx && ufx.line) || (u.c.fl && u.def.backType) || u.def.type || '');
      if (!/\bCreature\b/.test(line.split('\u2014')[0])) return;
      creatures.push({ u, subs: String(line.split('\u2014')[1] || '').toLowerCase().split(/\s+/).filter(Boolean), all: !!((ufx && ufx.all) || u.def.allTypes) });
    }));
    const sharingCount = (t, tfx) => {
      const me = creatures.find(x => x.u === t); if (!me) return 0;
      return creatures.filter(o => o !== me && ((me.all && (o.all || o.subs.length)) || (o.all && me.subs.length) || me.subs.some(w => o.subs.includes(w)))).length;
    };
    // Pass 2: everything else, seen through the new types.
    boards.forEach(b => b.entries.forEach(t => {
      const tfx = t.c ? out.types.get(b.pid + '|' + t.c.iid) : null;
      const tdef = tfx ? Object.assign({}, t.def, { type: tfx.line, backType: tfx.line, allTypes: tfx.all }) : t.def;
      sources.forEach(s => s.gr.forEach(g => {
        if (g.types && !g.abilities.length && !g.pt && !g.base && !g.each && !(g.lose && g.lose.length) && !g.loseAll) return; // a type-only grant was dealt with in pass 1
        if (!reaches(g, s, b, t, tdef)) return;
        const key = b.pid + '|' + t.c.iid, from = String(s.e.def.face || s.e.def.name || '').slice(0, 60);
        if (g.abilities.length) {
          const list = out.get(key) || [];
          g.abilities.forEach(id => { if (!list.some(x => x.id === id)) list.push({ id, from, by: String(s.e.c.own || s.pid).slice(0, 40) }); });
          out.set(key, list);
        }
        if ((g.lose && g.lose.length) || g.loseAll) {
          const cur = out.lose.get(key) || { ids: [], all: false, keep: [], from: [] };
          (g.lose || []).forEach(id => { if (!cur.ids.includes(id)) cur.ids.push(id); });
          if (g.loseAll) { cur.all = true; g.abilities.forEach(id => { if (!cur.keep.includes(id)) cur.keep.push(id); }); } // "has indestructible and loses all other abilities": the one it gains stays
          cur.from.push(from);
          out.lose.set(key, cur);
        }
        // a pump per counted thing, counted from the giver's side - except "for each Aura and Equipment attached to it" on an Aura or Equipment (With Great Power), where "it" is the creature it is attached to
        const counted = g.each && ctx && typeof ctx.each === 'function' ? ctx.each(g.each, s.pid, g.scope === 'attached' && /\battached to it\b/i.test(g.each.text) ? t.c.iid : s.e.c.iid) : null;
        const shared = g.shares ? sharingCount(t, tfx) : 0; // a pump per other creature that shares a creature type with THIS card (Coat of Arms)
        if (g.pt || g.base || counted || shared) {
          const cur = out.pt.get(key) || { dp: 0, dt: 0, base: null, from: [] };
          if (g.pt) { cur.dp += g.pt.dp; cur.dt += g.pt.dt; }
          if (counted) { cur.dp += counted.dp; cur.dt += counted.dt; }
          if (shared) { cur.dp += g.shares.dp * shared; cur.dt += g.shares.dt * shared; }
          if (g.base) cur.base = g.base;
          cur.from.push({ from, dp: (g.pt ? g.pt.dp : 0) + (counted ? counted.dp : 0) + (shared ? g.shares.dp * shared : 0), dt: (g.pt ? g.pt.dt : 0) + (counted ? counted.dt : 0) + (shared ? g.shares.dt * shared : 0), base: g.base || null });
          out.pt.set(key, cur);
        }
      }));
    }));
    return out;
  }
  // One player's board on its own (everything is "yours").
  const forBoard = (entries, ctx) => { const m = forBoards([{ pid: 'p', entries }], ctx), out = new Map(); m.forEach((v, k) => out.set(k.slice(2), v)); out.pt = new Map(); m.pt.forEach((v, k) => out.pt.set(k.slice(2), v)); out.lose = new Map(); m.lose.forEach((v, k) => out.lose.set(k.slice(2), v)); out.types = new Map(); m.types.forEach((v, k) => out.types.set(k.slice(2), v)); return out; };
  window.CTGrants = { parse, parseCard, parseLine, clean, cardColors, devotion, applies, forBoard, forBoards, ABILITIES };
}());
