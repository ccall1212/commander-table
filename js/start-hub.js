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
  let saved = 'play';
  try { saved = window.sessionStorage.getItem('ct.hubTab') || 'play'; } catch (_) { /* default */ }
  show(saved);
})();
