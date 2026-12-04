/* Start screen hub (the new look; the Legacy view keeps the original single page).
 *  - Tabs: Play (your decks and the Play panel) and Your look (card backs and backgrounds).
 *  - The name box moves into the Play panel and the steps are renumbered.
 *  - The backdrop shows the play-area background you chose, with a few slow drifting embers.
 * Only presentation changes here: every control keeps its own id and behavior, and with the normal look the page is
 * one long list exactly as before. */
(function () {
  'use strict';
  const lobby = document.getElementById('lobby'), nav = document.getElementById('lobNav');
  if (!lobby || !nav) return;
  const tabs = Array.from(nav.querySelectorAll('[data-hub-tab]'));
  const isBeta = () => document.documentElement.classList.contains('look-beta');

  // ----- Tabs -----
  function show(name) {
    if (!tabs.some(t => t.dataset.hubTab === name)) name = 'play';
    lobby.dataset.hub = name;
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.hubTab === name)));
    try { window.sessionStorage.setItem('ct.hubTab', name); } catch (_) { /* remembering the tab is optional */ }
  }
  tabs.forEach(t => t.addEventListener('click', () => { show(t.dataset.hubTab); lobby.scrollTop = 0; }));
  // Arrow keys move between tabs, like any tab bar.
  nav.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    show(next.dataset.hubTab); next.focus(); e.preventDefault();
  });

  // ----- Name box and step numbers -----
  // Moving the same element keeps its id and its saved-name behavior; switching to the Legacy view puts it back.
  const nameField = document.getElementById('nameField'), nameBox = document.getElementById('secName'), playBox = document.getElementById('secPlay');
  function arrange() {
    const beta = isBeta();
    if (nameField && nameBox && playBox) {
      const buttons = playBox.querySelector('.row');
      if (beta && nameField.parentNode !== playBox) playBox.insertBefore(nameField, buttons);
      else if (!beta && nameField.parentNode !== nameBox) nameBox.appendChild(nameField);
    }
    [['secDeck', '1', '2'], ['secPlay', '2', '3']].forEach(([id, betaNo, normalNo]) => {
      const step = document.querySelector('#' + id + ' .step');
      if (step) step.textContent = beta ? betaNo : normalNo;
    });
  }

  // ----- Backdrop: the background you chose in Your look -----
  const backdrop = document.getElementById('hubBackdrop');
  function refreshArt() {
    if (!backdrop || !window.CTAppearance) return;
    if (!isBeta()) { backdrop.style.backgroundImage = ''; return; } // the picture is only fetched when it is shown
    const custom = CTAppearance.getCustom(), prefs = CTAppearance.getPrefs();
    const option = CTAppearance.backgroundOptions.find(x => x.id === prefs.background) || CTAppearance.backgroundOptions[0];
    const src = custom.background && custom.backgroundActive ? custom.background : option.src;
    backdrop.style.backgroundImage = "url('" + src + "')";
  }
  // A handful of slow embers. They are only decoration: hidden when Animations is Minimal or Off.
  function addEmbers() {
    if (!backdrop || backdrop.childElementCount) return;
    for (let i = 0; i < 18; i++) {
      const ember = document.createElement('i');
      ember.className = 'hub-ember';
      ember.style.left = (4 + Math.random() * 92).toFixed(1) + '%';
      ember.style.setProperty('--size', (2 + Math.random() * 3).toFixed(1) + 'px');
      ember.style.setProperty('--drift', (Math.random() * 80 - 40).toFixed(0) + 'px');
      ember.style.animationDuration = (11 + Math.random() * 12).toFixed(1) + 's';
      ember.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
      backdrop.appendChild(ember);
    }
  }

  // ----- Footer line -----
  function footer() {
    const foot = document.getElementById('hubFoot');
    if (!foot) return;
    const repo = 'https://github.com/ccall1212/commander-table/blob/main/';
    foot.innerHTML =
      '<a href="' + repo + 'docs/GUIDE.md" target="_blank" rel="noopener noreferrer">Player guide</a> · ' +
      '<a href="' + repo + 'CHANGELOG.md" target="_blank" rel="noopener noreferrer">What\'s new</a>';
  }

  // ----- Tagline an admin can change (Admin page -> Start screen) -----
  // The text in the page is the built-in default. The last text the relay gave is kept in this browser, so it shows at once on the
  // next visit with no flash; the relay is asked in the background and the page keeps whatever it already has if it cannot be reached.
  const tagline = document.getElementById('hubTagline'), TAG_KEY = 'ct.siteTagline', TAG_MAX = 120;
  const defaultTagline = tagline ? tagline.textContent : '';
  const goodTagline = v => typeof v === 'string' && v.trim() && v.length <= TAG_MAX;
  function showTagline(text) { if (tagline) tagline.textContent = goodTagline(text) ? text : defaultTagline; } // textContent only: never HTML
  function relayBase() {
    let url = window.CT_NET && window.CT_NET.relayUrl || '';
    try { const q = new URLSearchParams(location.search).get('relay'); if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) url = q; } catch (_) { /* default */ }
    url = String(url).replace(/\/$/, '');
    return /^https:\/\//.test(url) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url) ? url : '';
  }
  function loadTagline() {
    if (!tagline) return;
    try { const cached = window.localStorage.getItem(TAG_KEY); if (cached) showTagline(cached); } catch (_) { /* cache is optional */ }
    const base = relayBase();
    if (!base || typeof fetch !== 'function') return;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, timer = ctl ? setTimeout(() => ctl.abort(), 4000) : 0;
    fetch(base + '/site', { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !('tagline' in data)) return; // an older relay without this feature: keep what we have
        const text = goodTagline(data.tagline) ? data.tagline : '';
        showTagline(text);
        try { if (text) window.localStorage.setItem(TAG_KEY, text); else window.localStorage.removeItem(TAG_KEY); } catch (_) { /* optional */ }
      })
      .catch(() => { /* offline or blocked: the built-in or remembered text stays */ })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  // ----- One-time notice for people who were here before the new look became the default -----
  // Shown once, only to a returning player who never chose a look themselves. Brand-new visitors never see it (they have nothing to compare with).
  function lookNotice() {
    if (!window.UI || !UI.toast || !window.CTPrefs) return;
    let skip = true;
    try {
      const ls = window.localStorage, returning = !!(ls.getItem('ct.name') || ls.getItem('ct.decks.v1')), chose = ls.getItem('ct.betaLook') !== null;
      skip = ls.getItem('ct.lookNotice') === '1' || chose || !returning;
      ls.setItem('ct.lookNotice', '1'); // only ever once, whether or not it was shown
    } catch (_) { /* storage blocked: no notice */ }
    if (skip) return;
    setTimeout(() => UI.toast('Commander Table has a new look. Prefer the original? You can switch back any time in Preferences, under Legacy view.',
      { ms: 15000, action: { label: 'Use Legacy view', onClick: () => CTPrefs.set('beta', false) } }), 800);
  }

  function refresh() { arrange(); refreshArt(); if (isBeta()) addEmbers(); }
  if (window.CTPrefs) CTPrefs.onChange(refresh);
  let saved = 'play';
  try { saved = window.sessionStorage.getItem('ct.hubTab') || 'play'; } catch (_) { /* default */ }
  show(saved);
  footer();
  refresh();
  loadTagline();
  lookNotice();
  window.CTStartHub = { refreshArt, show };
})();
