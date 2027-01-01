// Jumpstart's local symbols. Card data and payment rules still use mana codes.
// Draw the same shapes at hand and reader sizes, including with no connection.
(function (root) {
  'use strict';
  const symbols = {
    W: ['White', 'Plains', 'sun', 'M12 0l2.2 5.9 5.9-2-2 5.9L24 12l-5.9 2.2 2 5.9-5.9-2L12 24l-2.2-5.9-5.9 2 2-5.9L0 12l5.9-2.2-2-5.9 5.9 2ZM12 6.8a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4'],
    U: ['Blue', 'Island', 'drop', 'M14 0C13 6 20 9 20 15a8 8 0 0 1-16 0C4 9 10 6 14 0ZM8 12c-4 5 1 10 5 8-4-1-5-4-5-8Z'],
    B: ['Black', 'Swamp', 'skull', 'M12 1C5 1 1.5 5 1.5 11q0 5 5 6L7 22h2.5v-3h1.6v3.6h1.8V19h1.6v3H17l.5-5q5-1 5-6C22.5 5 19 1 12 1ZM4.5 9Q4 15 8 14q2.8-.5 2.4-3ZM19.5 9l-5.9 2q-.4 2.5 2.4 3 4 1 3.5-5ZM12 13.5 10.3 17h3.4Z'],
    R: ['Red', 'Mountain', 'flame', 'M9 23C2 21 1 13 6 8q-.4 3 2 4C7 6 13 6 11 0q8 4 6 12 2-1 3-4c5 8 0 14-6 15 4-4 1-7-1-10 0 4-6 5-4 10Z'],
    G: ['Green', 'Forest', 'tree', 'M9 16Q1 19 1 12q0-3 3-4-1-5 4-5 4-6 9 0 5 1 4 6 5 4 0 7-3 2-7 0c0 4 2 5 5 7H5q5-2 5-7ZM11 16h2v-3l5-4-5 2V6h-2v5L6 9l5 4Z'],
    C: ['Colorless', 'Wastes', 'diamond', 'M12 0 23 12 12 24 1 12ZM12 6l-5 6 5 6 5-6Z'],
    T: ['Tap', '', 'tap arrow', 'M1 4h5q9 0 10 11l4-5 3 3-9 10-10-9 3-3 4 4Q10 8 5 8H1Z'],
    Q: ['Untap', '', 'untap arrow', 'M23 20h-5Q9 20 8 9l-4 5-3-3 9-10 10 9-3 3-4-4q1 7 6 7h4Z']
  };
  function pip(code) {
    const key = String(code).toUpperCase();
    // Only validated mana tokens may become markup, even on another player's cards.
    if (!/^[A-Z0-9½∞/]+$/.test(key)) return '';
    const symbol = Object.hasOwn(symbols,key) && symbols[key];
    const label = symbol ? symbol[0] + (symbol[1] ? ' mana' : '') :
      /^\d+$/.test(key) ? key + ' generic mana' : key === 'X' ? 'Variable mana cost' : key;
    const hint = symbol && symbol[1] ? `${label} · ${symbol[2]} · ${symbol[1]}` :
      /^\d+$/.test(key) ? label + ' · Pay with any kind of mana' : label;
    const face = symbol ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="${symbol[3]}"/></svg>` : key;
    return `<i class="pip jm-pip" data-mana="${key}" role="img" aria-label="${label}" title="${hint}">${face}</i>`;
  }
  // Replace symbols in already escaped card text, without interpreting it as HTML.
  function inline(escaped) {
    return escaped.replace(/\{([A-Z0-9½∞/]+)\}/g, (_, key) => pip(key));
  }
  function legend() {
    return `<div class="jm-legend">${Object.entries(symbols).filter(([,s]) => s[1]).map(([key,[name,land]]) =>
      `<div>${pip(key)} <b>${name}</b> ${land}</div>`).join('')}</div>`;
  }
  // Use the actual printed cost in the reader. Keep the example general for
  // unusual costs whose alternative payments this lesson does not teach.
  function payment(keys) {
    if (!keys.length || !keys.every(k => /^(?:[WUBRGCX]|\d+)$/.test(k))) return '';
    const cost = keys.map(k => '{' + k + '}').join('');
    const parts = keys.map(k => {
      if (k === 'X') return 'the amount you choose for X';
      if (symbols[k]) return 'one ' + symbols[k][0].toLowerCase() + ' mana';
      return k + ' mana of any kind';
    });
    return `For ${cost}, pay ${parts.join(' plus ')}.`;
  }
  root.CTJumpMana = { pip, inline, legend, payment };
})(typeof window === 'undefined' ? globalThis : window);
