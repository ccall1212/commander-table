/* Commander Table preferences: the Preferences panel, the look (new by default, with a Legacy view switch), the Animations setting and Full screen.
 *
 * Everything here changes only what THIS browser shows. Nothing is sent to other players, so one person can use the
 * new look while the others use the Legacy view. Settings are saved in this browser (localStorage) and are optional:
 * if storage is blocked the choices still work until the page is closed.
 *
 * How the settings reach the page: apply() puts a class on <html> (look-beta, anim-minimal, anim-off) and the style
 * sheet reacts to it. Code that plays a moving effect asks CTPrefs.motionReduced() first.
 */
(function () {
  'use strict';
  const BETA_KEY = 'ct.betaLook';
  const ANIM_KEY = 'ct.animations';
  const HIDEOUT_KEY = 'ct.hideOut'; // collapse players who are out of the game (on unless switched off)
  const ENTRY_KEY = 'ct.entryAuto'; // what to do with Auto-Draw / Auto Untap All when hosting or joining, and whether to ask
  const ANIMATIONS = [
    { id: 'full', name: 'Full', note: 'All the movement: cards flying to your hand, shuffles, dice, coins and celebrations.' },
    { id: 'minimal', name: 'Minimal', note: 'Quick, quiet changes only. Cards do not fly across the table and nothing keeps looping.' },
    { id: 'off', name: 'Off', note: 'Nothing moves. Changes happen instantly. Good for slower computers.' }
  ];
  const ANIMATION_IDS = ANIMATIONS.map(a => a.id);
  // `beta` is the new look. It is the default for everyone; only a stored `false` (the player chose the Legacy view) turns it off.
  // (The name `beta`, the class look-beta and the key ct.betaLook are kept from when the look was optional, so saved data and backups still work.)
  const state = { beta: true, animations: 'full', hideOut: true, entry: { autoDraw: false, autoUntap: false, skip: false } };
  const listeners = [];

  function read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (_) { return fallback; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* storage is optional */ }
  }
  const cleanAnimations = v => (ANIMATION_IDS.includes(v) ? v : 'full');
  const cleanEntry = v => { v = v && typeof v === 'object' ? v : {}; return { autoDraw: v.autoDraw === true, autoUntap: v.autoUntap === true, skip: v.skip === true }; };

  function load() {
    state.beta = read(BETA_KEY, null) !== false;
    state.animations = cleanAnimations(read(ANIM_KEY, 'full'));
    state.entry = cleanEntry(read(ENTRY_KEY, null));
    state.hideOut = read(HIDEOUT_KEY, true) !== false;
  }

  // Puts the saved choices on the page as classes the style sheet understands.
  function apply() {
    const root = document.documentElement;
    root.classList.toggle('look-beta', state.beta);
    root.classList.toggle('anim-minimal', state.animations === 'minimal');
    root.classList.toggle('anim-off', state.animations === 'off');
    listeners.forEach(fn => { try { fn(get()); } catch (_) { /* a broken listener must not stop the others */ } });
  }

  function get() { return { beta: state.beta, animations: state.animations, hideOut: state.hideOut, entry: { ...state.entry } }; }
  function set(key, value) {
    if (key === 'beta') { state.beta = value === true; write(BETA_KEY, state.beta); }
    else if (key === 'animations') { state.animations = cleanAnimations(value); write(ANIM_KEY, state.animations); }
    else if (key === 'hideOut') { state.hideOut = value !== false; write(HIDEOUT_KEY, state.hideOut); }
    else if (key === 'entry') { state.entry = cleanEntry({ ...state.entry, ...value }); write(ENTRY_KEY, state.entry); }
    else return false;
    apply();
    return true;
  }
  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }

  // True when moving effects should be skipped: the computer asks for less motion, or the player chose Minimal / Off.
  function motionReduced() {
    if (state.animations !== 'full') return true;
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ----- Full screen -----
  function fullscreenSupported() { return !!(document.documentElement.requestFullscreen && document.fullscreenEnabled !== false); }
  function isFullscreen() { return !!document.fullscreenElement; }
  function toggleFullscreen() {
    if (!fullscreenSupported()) return Promise.resolve(false);
    const done = isFullscreen() ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    return Promise.resolve(done).then(() => true, () => false); // the browser may refuse (for example, no user click)
  }

  // ----- The panel -----
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* open({ extra: [{label, hint, onClick}] }) shows the panel. `extra` adds buttons for settings that live elsewhere
     (for example Display settings in the game), so the panel can be the one place to look. */
  function open(options) {
    options = options || {};
    const cur = get();
    const animRows = ANIMATIONS.map(a => `
      <label class="pref-choice"><input type="radio" name="ctAnim" value="${a.id}"${a.id === cur.animations ? ' checked' : ''}>
        <span><b>${esc(a.name)}</b><small>${esc(a.note)}</small></span></label>`).join('');
    const extras = (options.extra || []).map((x, i) => `
      <button type="button" class="pref-link" data-pref-extra="${i}"><b>${esc(x.label)}</b><small>${esc(x.hint || '')}</small></button>`).join('');
    const m = UI.modal({ title: 'Preferences', className: 'w-prefs-dialog', html: `
      <div class="prefs">
        <section class="pref-group">
          <h3>Look</h3>
          <label class="pref-row"><span><b>Legacy view</b>
            <small>Go back to the original look of the start screen and table. The new look is the default. This only changes what you see, so other players are not affected, and you can switch back any time.</small></span>
            <span class="tgl"><input type="checkbox" id="ctPrefLegacy"${cur.beta ? '' : ' checked'} aria-label="Legacy view"><span></span></span></label>
        </section>
        <section class="pref-group">
          <h3>Animations</h3>
          <div class="pref-choices" role="radiogroup" aria-label="Animations">${animRows}</div>
          <p class="pref-note">Your computer's own "reduce motion" setting is always respected, even on Full.</p>
        </section>
        <section class="pref-group">
          <h3>Table</h3>
          <label class="pref-row"><span><b>Hide defeated players</b><small>When a player is out of the game, their board is put away so the players still in get the room. They stay as a small ☠ chip in the top bar; click it to look at their board.</small></span>
            <span class="tgl"><input type="checkbox" id="ctPrefHideOut"${cur.hideOut ? ' checked' : ''} aria-label="Hide defeated players"><span></span></span></label>
        </section>
        <section class="pref-group">
          <h3>When I host or join a game</h3>
          <label class="pref-row"><span><b>Auto-Draw</b><small>Draw a card at the start of your turn.</small></span>
            <span class="tgl"><input type="checkbox" data-pref-entry="autoDraw"${cur.entry.autoDraw ? ' checked' : ''} aria-label="Auto-Draw"><span></span></span></label>
          <label class="pref-row"><span><b>Auto Untap All</b><small>Untap your cards at the start of your turn.</small></span>
            <span class="tgl"><input type="checkbox" data-pref-entry="autoUntap"${cur.entry.autoUntap ? ' checked' : ''} aria-label="Auto Untap All"><span></span></span></label>
          <label class="pref-row"><span><b>Don't ask each time</b><small>Use the two choices above without asking. Hosting then only asks for the opening-hand rule, and joining goes straight to the game.</small></span>
            <span class="tgl"><input type="checkbox" data-pref-entry="skip"${cur.entry.skip ? ' checked' : ''} aria-label="Don't ask each time"><span></span></span></label>
          <p class="pref-note">These are the starting choices for a new game. You can still switch either one inside a game.</p>
        </section>
        <section class="pref-group">
          <h3>Screen</h3>
          <div class="pref-row"><span><b>Full screen</b><small id="ctPrefFsNote"></small></span>
            <button type="button" id="ctPrefFs"></button></div>
        </section>
        ${extras ? `<section class="pref-group"><h3>More settings</h3><div class="pref-links">${extras}</div></section>` : ''}
        <p class="pref-note">Saved in this browser only. They never change what other players see.</p>
      </div>` });

    const el = m.el;
    el.querySelector('#ctPrefLegacy').addEventListener('change', e => set('beta', !e.target.checked));
    el.querySelector('#ctPrefHideOut').addEventListener('change', e => set('hideOut', e.target.checked));
    el.querySelectorAll('[data-pref-entry]').forEach(box => box.addEventListener('change', () => set('entry', { [box.dataset.prefEntry]: box.checked })));
    el.querySelectorAll('input[name="ctAnim"]').forEach(r => r.addEventListener('change', e => { if (e.target.checked) set('animations', e.target.value); }));
    el.querySelectorAll('[data-pref-extra]').forEach(b => b.addEventListener('click', () => {
      const item = (options.extra || [])[+b.dataset.prefExtra];
      m.close();
      if (item && typeof item.onClick === 'function') item.onClick();
    }));

    const fsBtn = el.querySelector('#ctPrefFs'), fsNote = el.querySelector('#ctPrefFsNote');
    function showFullscreen() {
      if (!fullscreenSupported()) {
        fsBtn.disabled = true; fsBtn.textContent = 'Not available';
        fsNote.textContent = 'This browser does not allow full screen from a page. Try the F11 key instead.';
        return;
      }
      fsBtn.disabled = false;
      fsBtn.textContent = isFullscreen() ? 'Leave full screen' : 'Go full screen';
      fsNote.textContent = 'Hides the browser bars to leave more room for the table. Press Esc to leave.';
    }
    showFullscreen();
    fsBtn.addEventListener('click', () => { toggleFullscreen().then(ok => { if (!ok && window.UI && UI.toast) UI.toast('The browser did not allow full screen.', { kind: 'warn' }); }); });
    const onFs = () => { if (el.isConnected) showFullscreen(); else document.removeEventListener('fullscreenchange', onFs); };
    document.addEventListener('fullscreenchange', onFs);
    return m;
  }

  load();
  if (document.documentElement) apply();
  window.CTPrefs = { ANIMATIONS, BETA_KEY, ANIM_KEY, ENTRY_KEY, get, set, apply, onChange, motionReduced, open, toggleFullscreen, fullscreenSupported, isFullscreen };
})();
