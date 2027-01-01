// First script on the two Jumpstart pages. Shared, unmodified table helpers use
// both localStorage and window.localStorage. Give only this document a view of
// its own keys, without changing Storage.prototype or any other tab.
(() => {
  'use strict';
  if (!document.documentElement.hasAttribute('data-jumpstart')) return;
  const prefix = 'jumpstart.';
  // Existing computer saves were already exclusive to Jumpstart.
  const duelKeys = new Set(document.documentElement.dataset.jumpstart === 'duel'
    ? ['ct.offline.duel.1', 'ct.duel.look', 'ct.duel.effects', 'ct.duel.art'] : []);
  function scope(name) {
    let area;
    try { area = window[name]; } catch { /* browser blocks storage */ }
    const ephemeral = new Map();
    const keyOf = key => duelKeys.has(String(key)) ? String(key) : prefix + String(key);
    function keys() {
      if (!area) return Array.from(ephemeral.keys());
      const list = [];
      for (let i = 0; i < area.length; i++) {
        const key = area.key(i);
        if (duelKeys.has(key)) list.push(key);
        else if (key?.startsWith(prefix)) list.push(key.slice(prefix.length));
      }
      return list;
    }
    const store = {
      get length() { return keys().length; },
      key(i) { return keys()[i] ?? null; },
      getItem(k) { return area ? area.getItem(keyOf(k)) : ephemeral.get(String(k)) ?? null; },
      setItem(k, v) {
        if (area) area.setItem(keyOf(k), String(v));
        else ephemeral.set(String(k), String(v));
      },
      removeItem(k) {
        if (area) area.removeItem(keyOf(k));
        else ephemeral.delete(String(k));
      },
      keys
    };
    Object.defineProperty(window, name, { value: Object.freeze(store) });
  }
  scope('localStorage');
  scope('sessionStorage');
  window.jumpstartStorageReady = true;
})();
