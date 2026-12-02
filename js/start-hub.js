/* Start screen hub (shown with the Beta look).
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
  // Moving the same element keeps its id and its saved-name behavior; switching the Beta look off puts it back.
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
    foot.innerHTML = 'Beta look · ' +
      '<a href="' + repo + 'docs/GUIDE.md" target="_blank" rel="noopener noreferrer">Player guide</a> · ' +
      '<a href="' + repo + 'CHANGELOG.md" target="_blank" rel="noopener noreferrer">What\'s new</a>';
  }

  function refresh() { arrange(); refreshArt(); if (isBeta()) addEmbers(); }
  if (window.CTPrefs) CTPrefs.onChange(refresh);
  let saved = 'play';
  try { saved = window.sessionStorage.getItem('ct.hubTab') || 'play'; } catch (_) { /* default */ }
  show(saved);
  footer();
  refresh();
  window.CTStartHub = { refreshArt, show };
})();
