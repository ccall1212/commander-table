/* Start screen tabs (shown with the Beta look): Play (your name, deck and the Host / Join / Practice buttons) and
 * Your look (card backs and backgrounds). Only which part is visible changes here; every control keeps its own id and
 * behavior, and with the normal look the page is one long list exactly as before. */
(function () {
  'use strict';
  const lobby = document.getElementById('lobby'), nav = document.getElementById('lobNav');
  if (!lobby || !nav) return;
  const tabs = Array.from(nav.querySelectorAll('[data-hub-tab]'));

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
  // With the Beta look, the name box moves into the Play panel (so who you are and how you play are one step) and the
  // steps are renumbered 1 and 2. Moving the same element keeps its id and its saved-name behavior; switching the Beta
  // look off puts everything back.
  const nameField = document.getElementById('nameField'), nameBox = document.getElementById('secName'), playBox = document.getElementById('secPlay');
  function arrange() {
    const beta = document.documentElement.classList.contains('look-beta');
    if (nameField && nameBox && playBox) {
      if (beta && nameField.parentNode !== playBox) playBox.insertBefore(nameField, playBox.querySelector('h2').nextSibling);
      else if (!beta && nameField.parentNode !== nameBox) nameBox.appendChild(nameField);
    }
    [['secDeck', '1', '2'], ['secPlay', '2', '3']].forEach(([id, betaNo, normalNo]) => {
      const step = document.querySelector('#' + id + ' .step');
      if (step) step.textContent = beta ? betaNo : normalNo;
    });
  }
  if (window.CTPrefs) CTPrefs.onChange(arrange);
  arrange();
  let saved = 'play';
  try { saved = window.sessionStorage.getItem('ct.hubTab') || 'play'; } catch (_) { /* default */ }
  show(saved);
})();
