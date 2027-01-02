'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const isolated = /(?:jumpstart[-.]|duel[-.]|teaching-packs|learn-hand)/;
for (const name of ['index.html', 'admin.html']) {
  let page = read(name);
  if (name === 'index.html') {
    // The two navigation links are allowed. Assets must still stay separate.
    for (const id of ['learnBtn', 'learnLineGo']) {
      const link = new RegExp('<a id="' + id + '"[^>]* href="jumpstart\\.html"');
      assert.match(page, link);
      page = page.replace(link, tag => tag.replace('href="jumpstart.html"', ''));
    }
  }
  for (const src of page.matchAll(/(?:src|href)="([^"]+)"/g)) assert.doesNotMatch(src[1], isolated);
  assert.doesNotMatch(page, /data-jumpstart/);
}
const table = read('js/jumpstart-table.js');
const version = table.match(/const APP_VERSION = '([^']+)'/)[1];
for (const name of ['jumpstart.html', 'duel.html']) {
  const page = read(name);
  assert.match(page, /<html[^>]* data-jumpstart/);
  assert.equal(page.match(/<script[^>]*>/)[0], `<script src="js/jumpstart-storage.js?v=${version}">`);
  assert.equal(page.match(/name="app-version" content="([^"]+)"/)[1], version);
  const scripts = [...page.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map(m => m[1]);
  for (const src of scripts) {
    assert.ok(src.endsWith('?v=' + version), src);
    assert.doesNotMatch(src, /^js\/(?:app|sync|backup|deck-editor|start-hub)\.js/);
    assert.ok(fs.existsSync(path.resolve(__dirname, '..', src.split('?')[0])), src);
  }
}
assert.match(read('jumpstart.html'), /src="js\/jumpstart-table\.js/);
assert.match(read('duel.html'), /href="jumpstart\.html"/);
const alphabet = read('js/net.js').match(/ROOM_ALPHABET = '([^']+)'/)[1];
assert.ok(!alphabet.includes('I'), 'the room prefix must remain outside the regular alphabet');
assert.match(table, /room = 'I' \+ Net\.makeRoomCode\(\)\.slice\(1\)/);
assert.match(table, /if \(!jumpRoom\(room\)\)/);
const storage = read('js/jumpstart-storage.js');
function mockArea() {
  const data = new Map([['ct.name','initial'],['ct.pid','seat'],['ct.offline.duel.1','duel']]);
  return {
    get length() { return data.size; }, key: i => [...data.keys()][i],
    getItem: key => data.get(key) ?? null, setItem: (key,v) => data.set(key,v), removeItem: key => data.delete(key)
  };
}
for (const marker of [undefined, '', 'duel']) {
  const local = mockArea(), session = mockArea();
  const window = { localStorage: local, sessionStorage: session };
  const document = { documentElement: { hasAttribute: () => marker !== undefined, dataset: { jumpstart: marker } } };
  vm.runInNewContext(storage, { window, document });
  if (marker === undefined) {
    assert.equal(window.localStorage, local);
    assert.equal(window.sessionStorage, session);
    continue;
  }
  for (const [area, original] of [[window.localStorage,local], [window.sessionStorage,session]]) {
    assert.equal(area.getItem('ct.name'), null);
    assert.equal(area.getItem('ct.offline.duel.1'), marker === 'duel' ? 'duel' : null);
    area.setItem('ct.name', 'student');
    area.removeItem('ct.pid');
    assert.equal(original.getItem('ct.name'), 'initial');
    assert.equal(original.getItem('ct.pid'), 'seat');
    assert.equal(original.getItem('jumpstart.ct.name'), 'student');
    assert.ok(!area.keys().includes('ct.pid'));
    assert.equal(area.clear, undefined);
  }
}
console.log('PASS separate startup, assets, versions, room prefix, save keys and tab storage');
