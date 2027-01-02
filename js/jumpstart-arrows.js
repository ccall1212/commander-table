/* Combat in the practice dialog uses Commander Table's edge-to-edge targeting
 * geometry, but is read-only. The card labels provide the same information. */
(function () {
  'use strict';
  const layers = new WeakMap();
  const colors = { attack: '#ff975c', block: '#61e7e0' };
  function clear(dialog) {
    const layer = layers.get(dialog);
    if (!layer) return;
    layer.observer.disconnect();
    layer.svg.remove();
    layers.delete(dialog);
  }

  function draw(dialog, s) {
    clear(dialog);
    if (!['attack', 'block', 'preview'].includes(s.phase) || !s.attackers.length) return;
    const defender = dialog.querySelector('.jb-side' + (1 - s.active) + ' .jb-life');
    if (!defender) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('jb-combat-arrows');
    svg.setAttribute('aria-hidden', 'true');
    // Stay in the dialog's scrolling content, including when the sidebar moves above the table.
    svg.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:5';
    dialog.append(svg);

    const defs = '<defs>' + Object.entries(colors).map(([kind, color]) =>
      `<marker id="jb-tip-${kind}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0 L10 5 L0 10 Z" fill="${color}" stroke="#080b10" stroke-width=".6"/>
      </marker>`).join('') + '</defs>';
    function paint() {
      const origin = svg.getBoundingClientRect();
      const rect = el => {
        const r = el.getBoundingClientRect();
        return { left: r.left - origin.left, top: r.top - origin.top, width: r.width, height: r.height };
      };
      const cards = new Map([...dialog.querySelectorAll('.jb-player .jb-card')].map(el => [+el.dataset.card, rect(el)]));
      const life = rect(defender);
      const parts = [defs];
      function arrow(kind, line) {
        if (!line) return;
        const coords = Object.entries(line).map(([k, v]) => k + '="' + v.toFixed(1) + '"').join(' ');
        const color = colors[kind];
        parts.push(`<g class="ct-arrow-item jb-${kind}-arrow" color="${color}">
          <line class="ct-arrow-shadow" ${coords} stroke="#080b10" stroke-width="7" opacity=".85"/>
          <line class="ct-arrow-line" ${coords} stroke="currentColor" stroke-width="3" marker-end="url(#jb-tip-${kind})"/>
          <circle class="ct-arrow-source" cx="${line.x1}" cy="${line.y1}" r="6" fill="currentColor" stroke="#080b10" stroke-width="2"/>
        </g>`);
      }

      for (const id of s.attackers) {
        const attacker = cards.get(id);
        if (!attacker) continue;
        const blockers = Object.keys(s.blocks).filter(key => s.blocks[key] === id).map(key => cards.get(+key)).filter(Boolean);
        if (!blockers.length) {
          arrow('attack', CTTargeting.line(attacker, life));
          continue;
        }
        // Meet in the gap between the two rows. Multiple blockers converge on
        // the same attack, and a blocked arrow never points at the life total.
        const upper = s.active ? [attacker] : blockers;
        const lower = s.active ? blockers : [attacker];
        const top = Math.max(...upper.map(r => r.top + r.height));
        const bottom = Math.min(...lower.map(r => r.top));
        const center = r => r.left + r.width / 2;
        const x = (center(attacker) + blockers.reduce((n, b) => n + center(b), 0) / blockers.length) / 2;
        const y = (top + bottom) / 2;
        const meet = { left: x - 3, top: y - 3, width: 6, height: 6 };
        arrow('attack', CTTargeting.line(attacker, meet));
        for (const b of blockers) arrow('block', CTTargeting.line(b, meet));
      }
      svg.innerHTML = parts.join('');
    }
    // Image loads, wrapping rows, and opening the log can all move card anchors.
    const observer = new ResizeObserver(paint);
    dialog.querySelectorAll('.jb-player, .jb-player .jb-card, .jb-playerbar, .jb-top, aside, .jb-layout').forEach(el => observer.observe(el));
    layers.set(dialog, { svg, observer });
    paint();
  }
  window.CTJumpArrows = { draw, clear };
}());
