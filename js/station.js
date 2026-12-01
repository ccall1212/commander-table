/* station.js - Spacecraft and other "Station" cards. A Station card prints its abilities in parts: "1+ | At the beginning of combat…", "8+ | Flying" (and the lines
 * under it, until the next part). A part works only while the card has that many charge counters, and at the last part the card becomes an artifact creature.
 * Pure helpers, no page needed. Used by grants.js, reminders.js, tracks.js and the page so each part can be switched on by the number of charge counters. */
(function () {
  'use strict';
  const HEADER = /^(\d{1,2})\+\s*\|\s*(.*)$/;
  const LEVEL = /^[^:]{1,60}:\s*Level (\d{1,2})\s*$/; // a Class's "{1}{R}: Level 2": the lines under it belong to that level
  const COUNTER = 'Charge';
  // Every line of the rules text with the part it belongs to: { text, tier, level }. tier is 0 for the lines before the first part (always on), and N for a Station part that needs
  // N charge counters; level is 0 for a Class's first level (always on) and N for the lines under "{cost}: Level N" (they work once the Class is at least that level).
  function lineTiers(oracle) {
    const out = [];
    let tier = 0, level = 0;
    String(oracle == null ? '' : oracle).split('\n').forEach(raw => {
      const line = raw.trim();
      if (!line) return;
      const m = HEADER.exec(line);
      if (m) { tier = +m[1]; level = 0; if (m[2].trim()) out.push({ text: m[2].trim(), tier, level }); return; }
      const lv = LEVEL.exec(line);
      if (lv) { level = +lv[1]; tier = 0; return; } // the level-up ability itself is not a line to apply
      out.push({ text: line, tier, level });
    });
    return out;
  }
  // The part numbers of a card ([1, 8]), or [] when it has none. Only the front face is read.
  function thresholds(oracle) {
    const seen = [];
    lineTiers(String(oracle == null ? '' : oracle).split(/\n—\n/)[0]).forEach(l => { if (l.tier && !seen.includes(l.tier)) seen.push(l.tier); });
    return seen.sort((a, b) => a - b).slice(0, 8);
  }
  // The number of charge counters at which the card becomes an artifact creature: "It's an artifact creature at 8+." in its reminder text, else its last part.
  function creatureAt(oracle) {
    const t = thresholds(oracle);
    if (!t.length) return 0;
    const m = /artifact creature at (\d{1,2})\+/i.exec(String(oracle || ''));
    return m ? +m[1] : t[t.length - 1];
  }
  // How many charge counters a card has (the "station count").
  function chargeOf(card) {
    const c = (card && card.c) || {};
    return Object.keys(c).reduce((n, k) => n + (k.toLowerCase() === 'charge' && c[k] > 0 ? c[k] : 0), 0);
  }
  // The rules text as it works right now: parts that need more counters are left out, the others lose their "N+ |" marker.
  function activeOracle(oracle, charge) {
    return lineTiers(oracle).filter(l => l.tier <= charge).map(l => l.text).join('\n');
  }
  window.CTStation = { lineTiers, thresholds, creatureAt, chargeOf, activeOracle, COUNTER };
}());
