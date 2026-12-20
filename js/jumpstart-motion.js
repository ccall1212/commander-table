/* Bot practice replaces its DOM after each decision. Compare the actual card
 * instances before and after, without touching the shared tabletop or its state. */
(function () {
  'use strict';
  const running = new WeakMap();
  const reduced = () => window.CTPrefs?.motionReduced() ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const zones = ['library', 'hand', 'lands', 'creatures', 'graveyard'];

  function clear(dialog) {
    const run = running.get(dialog);
    if (!run) return;
    cancelAnimationFrame(run.frame);
    for (const a of run.animations) a.cancel();
    for (const el of run.flyers) el.remove();
    running.delete(dialog);
  }

  // The presentation changes when a creature turns sideways. Use the center of
  // its picture, without the status caption, and always size the copy upright.
  function bounds(el, tapped = false) {
    const r = el?.getBoundingClientRect();
    if (!r?.width || !r.height) return null;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2,
      width: tapped ? r.height : r.width, height: tapped ? r.width : r.height };
  }
  function layout(dialog, state) {
    const result = new Map();
    const images = new Map();
    for (const node of dialog.querySelectorAll('.jb-card[data-card], .jb-land[data-card]')) {
      images.set(+node.dataset.card, node.querySelector('.jb-art') || node);
    }
    state.players.forEach((p, side) => {
      const piles = dialog.querySelector(side ? '.jb-side1' : '.jb-hand');
      const library = piles?.querySelector('.jb-library'), grave = piles?.querySelector('.jb-grave');
      const lib = bounds(library), yard = bounds(grave);
      const back = library && getComputedStyle(library).backgroundImage;
      const hand = side && bounds(piles?.querySelector('.jb-counts'));
      // Bot cards stay face down until they leave its hand.
      if (hand) { hand.width = 24; hand.height = 34; }
      for (const zone of zones) for (const c of p[zone]) {
        const el = images.get(c.id);
        const rect = zone === 'library' ? lib : zone === 'graveyard' ? yard :
          side && zone === 'hand' ? hand : bounds(el, c.tapped);
        const target = zone === 'graveyard' && c === p.graveyard.at(-1) ? grave?.querySelector('img') : el;
        result.set(c.id, { zone, side, rect, back, tapped: c.tapped, name: c.name, target });
      }
    });
    return result;
  }
  function capture(dialog, state) {
    clear(dialog);
    return typeof dialog.animate === 'function' && !reduced() ? layout(dialog, state) : null;
  }

  function face(parent, name, back) {
    const el = document.createElement('div');
    el.className = 'ct-draw-face' + (parent.childElementCount ? ' ct-draw-front' : '');
    if (name) {
      const img = document.createElement('img');
      img.alt = '';
      img.src = window.CTBeginner.cards[name].img;
      img.onerror = () => {
        const label = document.createElement('span');
        label.className = 'ct-draw-placeholder';
        label.textContent = name;
        img.replaceWith(label);
      };
      el.append(img);
    } else {
      el.style.backgroundImage = back || 'none';
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
    }
    parent.append(el);
  }

  function animate(run, el, frames, options) {
    const a = el.animate(frames, options);
    run.animations.add(a);
    const release = () => run.animations.delete(a);
    a.finished.then(release, release);
    return a;
  }

  function fly(dialog, run, before, after, delay) {
    const from = before.rect, to = after.rect;
    const draw = before.zone === 'library', turn = before.zone === after.zone;
    const hidden = draw && after.side;
    const flip = !hidden && (draw || (before.side && before.zone === 'hand'));
    const flyer = document.createElement('div'), faces = document.createElement('div');
    flyer.className = 'ct-draw-flight jb-flight';
    flyer.setAttribute('aria-hidden', 'true');
    Object.assign(flyer.style, { left: from.x - from.width / 2 + 'px', top: from.y - from.height / 2 + 'px',
      width: from.width + 'px', height: from.height + 'px' });
    faces.className = 'ct-draw-flip';
    face(faces, hidden || flip ? null : after.name, before.back);
    if (flip) face(faces, after.name);
    flyer.append(faces);
    dialog.append(flyer);
    run.flyers.add(flyer);

    // Match the tabletop's 120 ms tap and 460 ms draw with a 310 ms reveal.
    const duration = turn ? 120 : 460, handoff = turn ? 0 : 65;
    const dx = to.x - from.x, dy = to.y - from.y;
    const lift = turn ? 0 : Math.max(34, Math.min(88, Math.hypot(dx, dy) * 0.12));
    const angle = before.tapped ? 90 : draw ? -3 : 0;
    const rotate = (after.tapped ? 90 : 0) - angle;
    const frames = [];
    for (let i = 0; i <= 24; i++) {
      const time = i / 24;
      const t = time < .5 ? 4 * time ** 3 : 1 - (2 - 2 * time) ** 3 / 2;
      const x = dx * t, y = dy * t - 4 * lift * t * (1 - t);
      const scale = 1 + (to.width / from.width - 1) * t;
      frames.push({ transform: `translate3d(${x}px,${y}px,0) scale(${scale}) rotate(${angle + rotate * t}deg)`,
        opacity: handoff ? Math.min(1, (1 - time) * duration / handoff) : 1 });
    }
    // WAAPI owns the temporary opacity, so cancel and normal completion both
    // restore the card even when a second click arrives during a flight.
    if (after.target) animate(run, after.target, [{ opacity: 0 }, { opacity: 0 }],
      { duration: delay + duration - handoff });
    if (flip) animate(run, faces, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }],
      { duration: 310, delay: delay + 45, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
    const motion = animate(run, flyer, frames, { duration, delay, fill: 'both' });
    const remove = () => { flyer.remove(); run.flyers.delete(flyer); };
    motion.finished.then(remove, remove);
  }

  function play(dialog, state, snapshot) {
    if (!snapshot || reduced()) return;
    const run = { animations: new Set(), flyers: new Set() };
    running.set(dialog, run);
    const table = dialog.querySelector('.jb-table');
    run.frame = requestAnimationFrame(() => {
      if (!table?.isConnected || reduced()) return;
      let stagger = 0;
      for (const [id, after] of layout(dialog, state)) {
        const before = snapshot.get(id);
        if (!before?.rect || !after.rect) continue;
        const turn = before.zone === after.zone;
        if (turn && before.tapped === after.tapped) continue;
        fly(dialog, run, before, after, turn ? 0 : Math.min(4, stagger++) * 48);
      }
    });
  }

  window.CTJumpMotion = { capture, play, clear };
})();
