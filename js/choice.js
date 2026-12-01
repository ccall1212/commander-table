/* choice.js - cards that ask you to choose something as they enter ("As Door of Destinies enters the battlefield, choose a creature type", "…choose a color", "…choose a basic land type").
 * The choice is kept on the card as { k: 'type' | 'color' | 'land', v } and read back by lines that say "of the chosen type" / "the chosen color".
 * Pure helpers, no page needed. */
(function () {
  'use strict';
  const COLORS = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' };
  const LANDS = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
  // What a card's rules text asks to choose when it enters: [{ k }] for each of "creature type" (type), "color" (color), "basic land type" (land). Front face only.
  function detect(oracle) {
    const out = [];
    String(oracle == null ? '' : oracle).split(/\n—\n/)[0].split('\n').forEach(raw => {
      const line = raw.replace(/\([^)]*\)/g, ' ');
      if (!/\b(?:As|When)\b[^.]*?\benters\b[^.]*?\bchoose an? (creature type|color|basic land type)\b/i.test(line) && !/\bAs\b[^.]*?\benters\b[^.]*\.\s*Choose an? (creature type|color|basic land type)\b/i.test(line)) return;
      const m = /\bchoose an? (creature type|color|basic land type)\b/i.exec(line);
      if (!m) return;
      const k = /creature/i.test(m[1]) ? 'type' : /basic/i.test(m[1]) ? 'land' : 'color';
      if (!out.some(x => x.k === k)) out.push({ k });
    });
    return out;
  }
  // A choice received from another player or loaded from a save: only a well-formed one is kept.
  function clean(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.v !== 'string') return undefined;
    if (raw.k === 'color') return COLORS[raw.v] ? { k: 'color', v: raw.v } : undefined;
    if (raw.k === 'land') return LANDS.includes(raw.v) ? { k: 'land', v: raw.v } : undefined;
    if (raw.k === 'type') { const v = raw.v.replace(/\s+/g, ' ').trim(); return /^[A-Za-z][A-Za-z'’\- ]{1,23}$/.test(v) ? { k: 'type', v: v.replace(/(^|[ \-])([a-z])/g, (m, a, b) => a + b.toUpperCase()) } : undefined; }
    return undefined;
  }
  const label = ch => (ch ? (ch.k === 'color' ? COLORS[ch.v] : ch.v) : '');
  // "the chosen type" -> "the chosen type (Elf)" in a reminder line, so the line says what was chosen.
  const annotate = (line, ch) => (ch ? String(line).replace(/\bthe chosen (type|color|land type)\b/gi, m => m + ' (' + label(ch) + ')') : String(line));
  window.CTChoice = { detect, clean, label, annotate, COLORS, LANDS };
}());
