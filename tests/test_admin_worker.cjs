/* Node-only checks for admin authentication, room listing, host consent, and close. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webcrypto } = require('node:crypto');
const source = fs.readFileSync(path.join(__dirname, '../relay/worker.js'), 'utf8')
  .replace('import { DurableObject } from "cloudflare:workers";', '')
  .replace('export default {', 'const Worker = {')
  .replace('export class Room extends DurableObject', 'class Room extends DurableObject')
  .replace('export class RoomDirectory extends DurableObject', 'class RoomDirectory extends DurableObject')
  .replace('export class SyncBox extends DurableObject', 'class SyncBox extends DurableObject');
class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }
const { Worker, Room, RoomDirectory } = new Function('DurableObject', 'crypto', 'WebSocketRequestResponsePair', source + '\nreturn { Worker, Room, RoomDirectory };')(DurableObject, webcrypto, class {});
function context() {
  const values = new Map(), sockets = [];
  return { sockets, storage: {
    get: async key => values.get(key), put: async (key, value) => { values.set(key, value); },
    delete: async key => { for (const item of Array.isArray(key) ? key : [key]) values.delete(item); },
    list: async ({ prefix }) => new Map([...values].filter(([key]) => key.startsWith(prefix))),
    setAlarm: async () => {}, deleteAlarm: async () => {},
  }, getWebSockets: () => sockets, waitUntil: promise => promise, setWebSocketAutoResponse() {} };
}
const registryContext = context();
const registry = new RoomDirectory(registryContext, {});
const registryBinding = { idFromName: name => name, get: () => ({ fetch: (input, options) => registry.fetch(input instanceof Request ? input : new Request(input, options)) }) };
const roomContext = context();
const room = new Room(roomContext, { DIRECTORY: registryBinding });
const roomBinding = { idFromName: name => name, get: () => ({ fetch: (input, options) => room.fetch(input instanceof Request ? input : new Request(input, options)) }) };
const secret = 'test-only-private-admin-passphrase-long-enough';
const env = { ADMIN_PASSPHRASE: secret, ROOMS: roomBinding, DIRECTORY: registryBinding };
function request(method, path, pass = secret) {
  return new Request('https://relay.example' + path, { method, headers: pass ? { Authorization: 'Bearer ' + pass, Origin: 'https://ccall1212.github.io' } : { Origin: 'https://ccall1212.github.io' } });
}
(async () => {
  assert.equal((await Worker.fetch(request('GET', '/admin/rooms', 'wrong'), env)).status, 401);
  assert.equal((await Worker.fetch(request('GET', '/admin/rooms', ''), env)).status, 401);
  const host = { sent: [], closed: false, deserializeAttachment: () => ({ room: 'ABCDE', id: 'ctable-v1-abcde', key: 'host-key', generation: 'first-connection', links: {} }),
    serializeAttachment(next) { this.attachment = next; this.deserializeAttachment = () => this.attachment; },
    send(value) { this.sent.push(JSON.parse(value)); }, close() { this.closed = true; } };
  roomContext.sockets.push(host);
  await room.onAdminPresence(host, { host: 'Chris', started: true, players: [{ name: 'Chris', connected: true }, { name: 'Friend', connected: false }], hidden: 'no cards' });
  let response = await Worker.fetch(request('GET', '/admin/rooms'), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://ccall1212.github.io');
  let data = await response.json();
  assert.equal(data.count, 1); assert.equal(data.rooms[0].host, 'Chris');
  assert.deepEqual(data.rooms[0].players.map(p => p.name), ['Chris', 'Friend']);
  assert.equal(JSON.stringify(data).includes('hidden'), false, 'directory stores only the public roster');
  response = await Worker.fetch(request('GET', '/admin/rooms/ABCDE/spectate'), env);
  assert.equal(response.status, 202, 'spectator waits for a host-published view');
  assert.equal(host.sent.at(-1).op, 'admin-snapshot-request');
  await room.onAdminSnapshot(host, { snapshot: {
    table: { room: 'ABCDE', seats: ['p1'], started: true },
    players: { p1: { pid: 'p1', name: 'Chris', hand: 7, lib: 92,
      zones: { battlefield: [{ iid: 'p1_1', id: 'visible' }], hand: [{ iid: 'secret', id: 'secret' }], library: [{ iid: 'secret2', id: 'secret2' }] },
      defs: { visible: { name: 'Visible' }, secret: { name: 'Secret' } }, privateBoard: 'hidden' } },
    log: [{ text: 'played a card' }], chat: [{ text: 'hello' }], boardBackups: { p1: { hand: ['secret'] } }
  } });
  response = await Worker.fetch(request('GET', '/admin/rooms/ABCDE/spectate'), env);
  assert.equal(response.status, 200);
  const view = await response.json();
  assert.equal(view.players.p1.hand, 7);
  assert.deepEqual(Object.keys(view.players.p1.zones), ['battlefield', 'graveyard', 'exile', 'command']);
  assert.deepEqual(Object.keys(view.players.p1.defs), ['visible']);
  assert.equal(JSON.stringify(view).includes('secret'), false, 'unrevealed cards and private backups never enter spectator response');
  host.serializeAttachment({ ...host.deserializeAttachment(), generation: 'replacement-connection' });
  response = await Worker.fetch(request('GET', '/admin/rooms/ABCDE/spectate'), env);
  assert.equal(response.status, 202, 'a replacement host cannot expose the previous connection\'s snapshot');
  await room.onAdminSnapshot(host, { snapshot: { table: { room: 'ABCDE', seats: ['p1'] }, players: {
    p1: { pid: 'p1', zones: { battlefield: [{ iid: 'p1_1', id: 'visible' }] }, defs: { visible: { name: 'V'.repeat(70000) } } }
  } } });
  assert.ok((await roomContext.storage.get('admin:snapshot:meta')).chunks > 1, 'large public snapshots are chunked');
  response = await Worker.fetch(request('GET', '/admin/rooms/ABCDE/spectate'), env);
  assert.equal((await response.json()).players.p1.defs.visible.name.length, 70000);
  assert.equal((await Worker.fetch(request('GET', '/admin/rooms/ABCDE/spectate', 'wrong'), env)).status, 401);
  response = await Worker.fetch(request('POST', '/admin/rooms/ABCDE/join'), env);
  assert.equal(response.status, 200); data = await response.json();
  assert.equal(host.sent.at(-1).op, 'admin-join-request');
  assert.equal(host.sent.at(-1).id, data.id);
  assert.equal((await Worker.fetch(request('POST', '/admin/rooms/ABCDE/join'), env)).status, 409, 'duplicate pending join request is blocked');
  await room.onAdminJoinDecision(host, { id: data.id, allow: true });
  response = await Worker.fetch(request('GET', '/admin/rooms/ABCDE/join/' + data.id), env);
  assert.equal((await response.json()).status, 'approved');
  assert.equal((await Worker.fetch(request('POST', '/admin/rooms/ABCDE/close', 'bad'), env)).status, 401);
  response = await Worker.fetch(request('POST', '/admin/rooms/ABCDE/close'), env);
  assert.equal(response.status, 200); assert.equal(host.closed, true);
  assert.equal((await (await Worker.fetch(request('GET', '/admin/rooms'), env)).json()).count, 0);
  assert.equal((await Worker.fetch(request('GET', '/admin/rooms/ABCDE/spectate'), env)).status, 410);
  response = await room.fetch(new Request('https://internal/room/ABCDE', { headers: { Upgrade: 'websocket' } }));
  assert.equal(response.status, 410, 'closed room code cannot immediately reconnect');
  // ---- Start-screen tagline (site-text-v1): anyone can read it, only an admin can change it ----
  const site = (method, pass, body, origin = 'https://ccall1212.github.io') => Worker.fetch(new Request('https://relay.example' + (method === 'GET' ? '/site' : '/admin/site'), {
    method, headers: Object.assign({ Origin: origin, 'Content-Type': 'application/json' }, pass ? { Authorization: 'Bearer ' + pass } : {}), body: body === undefined ? undefined : JSON.stringify(body) }), env);
  response = await site('GET', '');
  assert.equal(response.status, 200); assert.deepEqual(await response.json(), { tagline: null }, 'no tagline set yet: the page keeps its built-in text');
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://ccall1212.github.io', 'readable from the game page');
  assert.equal((await site('PUT', '', { tagline: 'Hello' })).status, 401, 'changing it needs the admin passphrase');
  assert.equal((await site('PUT', 'wrong', { tagline: 'Hello' })).status, 401);
  assert.equal((await site('PUT', secret, { tagline: 'Hello' }, 'https://evil.example')).status, 403, 'and an allowed origin');
  assert.equal((await site('GET', '')).status, 200); assert.deepEqual(await (await site('GET', '')).json(), { tagline: null }, 'refused changes change nothing');
  assert.equal((await site('PUT', secret, { nope: 1 })).status, 400, 'a body without text is refused');
  assert.equal((await site('PUT', secret, { tagline: 42 })).status, 400);
  assert.equal((await site('PUT', secret, { tagline: 'x'.repeat(121) })).status, 400, 'too long is refused');
  assert.equal((await Worker.fetch(new Request('https://relay.example/admin/site', { method: 'POST', headers: { Authorization: 'Bearer ' + secret, Origin: 'https://ccall1212.github.io' } }), env)).status, 405);
  response = await site('PUT', secret, { tagline: '  Welcome   to\nthe\u0007 table  ' });
  assert.equal(response.status, 200); assert.deepEqual(await response.json(), { tagline: 'Welcome to the table' }, 'spaces tidied, control characters removed');
  assert.deepEqual(await (await site('GET', '')).json(), { tagline: 'Welcome to the table' }, 'everyone now reads the new text');
  assert.equal((await site('PUT', secret, { tagline: 'x'.repeat(120) })).status, 200, 'exactly the longest allowed text is accepted');
  response = await site('PUT', secret, { tagline: '   ' });
  assert.deepEqual(await response.json(), { tagline: null }); assert.deepEqual(await (await site('GET', '')).json(), { tagline: null }, 'empty text goes back to the default');
  const health = await (await Worker.fetch(new Request('https://relay.example/health', { headers: { Origin: 'https://ccall1212.github.io' } }), env)).json();
  assert.ok(health.features.includes('site-text-v1'), 'the relay says it supports editable start-screen text');
  console.log('PASS admin worker: protected list/spectator view, private-card exclusion, join approval, protected close, reconnect lock, editable start-screen tagline');
})().catch(error => { console.error(error); process.exitCode = 1; });
