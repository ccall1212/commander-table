/* Game statistics shown on the victory screen. Pure functions (no page access) so they can be tested on their own.
 *
 * "Played" means a card the owner put into the game from their hand or the command zone:
 *   - onto the battlefield (any kind of card, a land drop counts as a land), or
 *   - an Instant or Sorcery that goes straight to the graveyard or exile (that is how those spells are played here).
 * A creature that goes from hand to graveyard is a discard, so it is not counted. Tokens, copies and cards put onto the
 * battlefield from the library, graveyard or exile are not counted either. */
(function (root) {
  'use strict';

  // The order matters for cards with more than one type: an Artifact Creature is counted as a creature.
  const KINDS = ['creature', 'planeswalker', 'artifact', 'enchantment', 'instant', 'sorcery', 'land', 'other'];
  const KIND_LABELS = { creature: 'Creatures', planeswalker: 'Planeswalkers', artifact: 'Artifacts', enchantment: 'Enchantments', instant: 'Instants', sorcery: 'Sorceries', land: 'Lands', other: 'Other' };

  // Reads the front face of a type line such as "Legendary Artifact Creature — Golem // Land".
  function playKind(typeLine) {
    const front = String(typeLine || '').split('//')[0];
    const types = front.split('—')[0].toLowerCase();
    if (/\bland\b/.test(types)) return 'land';
    for (const kind of ['creature', 'planeswalker', 'artifact', 'enchantment', 'instant', 'sorcery']) if (types.includes(kind)) return kind;
    return 'other';
  }

  // True when moving a card from `from` to `to` counts as playing it.
  function countsAsPlay(from, to, kind) {
    if (from !== 'hand' && from !== 'command') return false;
    if (to === 'battlefield') return true;
    return from === 'hand' && (to === 'graveyard' || to === 'exile') && (kind === 'instant' || kind === 'sorcery');
  }

  // Adds one play to a player's `played` map and returns it (a new map when none existed).
  function addPlay(played, kind) {
    const map = played && typeof played === 'object' ? played : {};
    const key = KINDS.includes(kind) ? kind : 'other';
    map[key] = (Number(map[key]) || 0) + 1;
    map.total = (Number(map.total) || 0) + 1;
    return map;
  }

  // Commander damage this player has dealt: every victim stores damage as "<dealer id>:<commander card id>".
  function commanderDamageDealt(dealer, victims) {
    let total = 0;
    for (const victim of victims) {
      const dmg = (victim && victim.cmdDmg) || {};
      for (const key of Object.keys(dmg)) if (key.startsWith(dealer + ':')) total += Number(dmg[key]) || 0;
    }
    return total;
  }

  // One row per player: { pid, commanderDamage, total, kinds: { creature: 2, ... } } (only kinds that were played).
  function buildRows(pids, players) {
    const all = pids.map(p => players[p]).filter(Boolean);
    return pids.map(pid => {
      const played = (players[pid] && players[pid].played) || {};
      const kinds = {};
      KINDS.forEach(k => { if (Number(played[k]) > 0) kinds[k] = Number(played[k]); });
      return { pid, commanderDamage: commanderDamageDealt(pid, all), total: Number(played.total) || 0, kinds };
    });
  }

  root.CTVictoryStats = { KINDS, KIND_LABELS, playKind, countsAsPlay, addPlay, commanderDamageDealt, buildRows };
})(typeof window === 'undefined' ? globalThis : window);
