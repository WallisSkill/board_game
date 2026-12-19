// Friends in the real runtime (workerd with a local database): asking by code and by name, answering, who is here,
// ranks, messages, and an invitation that leads into a room without a code typed. Run: node test/friends.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { unstable_startWorker } from 'wrangler';
import { SALE, item } from '../public/cosmetics.js';

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class Player {
  constructor(name, login = name) { Object.assign(this, { name, dev: login, got: [], socks: [] }); }
  async api(path, body, head = {}) {
    const res = await fetch(`${base}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { Cookie: this.cookie || '', ...(body && { Origin: origin, 'Content-Type': 'application/json' }), ...head }, ...(body && { body: JSON.stringify(body) }) });
    const set = res.headers.get('Set-Cookie');
    if (set) this.cookie = set.split(';')[0];
    this.status = res.status;
    return res.json();
  }
  async login() {
    await this.api('login', { dev: this.dev, name: this.name });
    this.k = (await this.friends()).code;
    return this;
  }
  friends = () => this.api('friends');
  do = (what, k, more) => this.api('friends', { do: what, k, ...more });
  ask = (to) => this.api('friends', { do: 'ask', to });
  open(path) {
    const ws = new WebSocket(base.replace('http', 'ws') + path, { headers: { Cookie: this.cookie || '' } });
    ws.onmessage = (e) => this.got.push(JSON.parse(e.data));
    this.socks.push(ws);
    return new Promise((ok) => { ws.onopen = () => ok(ws); ws.onerror = () => ok(null); });
  }
  async next(t, f = () => true) {
    for (const end = Date.now() + 5000; Date.now() < end; await wait(30)) {
      const i = this.got.findIndex((m) => m.t === t && f(m));
      if (i >= 0) return this.got.splice(i, 1)[0];
    }
    throw new Error(`${this.name} waited in vain for ${t}: ${JSON.stringify(this.got).slice(0, 300)}`);
  }
  async join(code, game) {
    const ws = await this.open(`/ws/${code}${game ? '?game=' + game : ''}`);
    ws.send(JSON.stringify({ t: 'join', token: (this.dev.toLowerCase() + 'x'.repeat(20)).slice(0, 20) }));
    return ws;
  }
}
const names = (l) => l.map((x) => x.name), says = (x) => x.err?.$ || x.err;

try {
  const sql = readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n');
  assert.equal((await fetch(`${base}/sql`, { method: 'POST', body: sql })).status, 200);
  const guest = new Player('Guest');
  for (const [path, body] of [['friends'], ['friends', { do: 'ask', to: 'An' }], ['friends/info?k=AAAAAAA'], ['friends/chat?k=AAAAAAA']]) { await guest.api(path, body); assert.equal(guest.status, 401, path); }
  assert.equal(await guest.open('/ws/friends'), null, 'nobody is here without signing in');
  const [a, b, c, d1, d2] = await Promise.all([new Player('An'), new Player('Bình'), new Player('Chi'), new Player('Dung', 'dung1'), new Player('Dung', 'dung2')].map((p) => p.login()));
  for (const p of [a, b, c]) assert.match(p.k, /^[A-Z2-9]{7}$/);
  assert.equal((await a.friends()).code, a.k, 'the code stays');

  /* Asking */
  assert.ok(await b.open('/ws/friends'));
  assert.match(says(await a.ask('nobody')), /Không tìm thấy/);
  assert.match(says(await a.ask('')), /Không tìm thấy/);
  assert.match(says(await a.ask(a.k)), /của chính bạn/);
  assert.match(says(await a.ask('dung')), /nhiều người tên/);
  assert.equal((await a.ask(d2.k.toLowerCase())).asked, 'Dung', 'by code, in small letters too');
  const r = await a.ask('bình');
  assert.deepEqual([r.asked, names(r.sent), r.friends, a.status], ['Bình', ['Bình', 'Dung'], [], 200]);
  assert.equal((await b.next('friends')).ask, 'An');
  await a.ask(b.k);
  let l = await b.friends();
  assert.deepEqual([l.friends, l.asks, l.sent], [[], [{ k: a.k, name: 'An' }], []], 'asked once, however often pressed');
  assert.ok(!JSON.stringify(l).match(/"id"|google|mail/), 'nothing of the account is told');
  for (const what of ['info', 'chat']) assert.match(says(await a.api(`friends/${what}?k=${b.k}`)), /chưa phải bạn bè/);
  assert.match(says(await a.do('say', b.k, { text: 'x' })), /chưa phải bạn bè/);
  // Only the one who was asked can answer.
  assert.deepEqual((await a.do('yes', b.k)).friends, []);
  assert.deepEqual((await c.do('yes', a.k)).err?.$, 'Hai bạn chưa phải bạn bè.');

  /* Here or not */
  l = await b.do('yes', a.k);
  assert.deepEqual([names(l.friends), l.asks, l.friends[0].on], [['An'], [], undefined], 'An has no page open');
  const here = await a.open('/ws/friends');
  assert.deepEqual(await b.next('on'), { t: 'on', k: a.k, on: true });
  assert.equal((await a.friends()).friends[0].on, true);
  const second = await a.open('/ws/friends');
  second.close();
  await wait(300);
  assert.ok(!b.got.some((m) => m.t === 'on'), 'a second tab changes nothing');

  /* Refused: the asker is not told and cannot go on asking; the other may still change their mind */
  await c.ask(b.k);
  await b.do('no', c.k);
  l = await c.ask(b.k);
  assert.deepEqual([l.asked, names(l.sent), l.friends], ['Bình', ['Bình'], []]);
  assert.deepEqual((await b.friends()).asks, []);
  assert.equal((await b.ask(c.k)).now, 'Chi');
  assert.deepEqual(names((await c.friends()).friends), ['Bình']);
  // Both at once: the second question is the answer to the first.
  await d1.ask(c.k);
  assert.equal((await c.ask(d1.k)).now, 'Dung');

  /* Ranks */
  const i = await b.api('friends/info?k=' + a.k);
  assert.deepEqual([i.name, i.ratings, i.history, typeof i.since], ['An', [], [], 'number']);
  // All they have on, not only what goes with a name; nothing of VIP once that is over.
  assert.equal((await fetch(`${base}/sql`, { method: 'POST', body: `UPDATE users SET wear = '{"back:coup":"${SALE.find((x) => x.startsWith('back:coup:'))}","fx":"fx:bay-nen","frame":"frame:vip"}' WHERE name = 'An';` })).status, 200);
  const { w } = await b.api('friends/info?k=' + a.k);
  assert.deepEqual([w.fx, item(w['back:coup']).game, w.frame], ['fx:bay-nen', 'coup', undefined]);

  /* Messages */
  await a.do('say', b.k, { text: '  chào\nbạn ' });
  let m = await b.next('say');
  assert.deepEqual([m.k, m.name, m.line.text, m.line.me], [a.k, 'An', 'chào bạn', false]);
  assert.deepEqual(((x) => [x.k, x.line.me])(await a.next('say')), [b.k, true], 'my other phone sees it too');
  assert.equal((await b.friends()).friends.find((f) => f.k === a.k).unread, 1);
  assert.equal((await a.friends()).friends.find((f) => f.k === b.k).unread, 0);
  const t = await b.api('friends/chat?k=' + a.k);
  assert.deepEqual(t.lines.map((x) => [x.me, x.text]), [[false, 'chào bạn']]);
  assert.equal((await b.friends()).friends.find((f) => f.k === a.k).unread, 0, 'reading them is reading them');
  assert.match(says(await a.do('say', b.k, { text: ' ' })), /đang trống/);
  const many = await Promise.all(Array.from({ length: 12 }, (_, n) => b.do('say', a.k, { text: 'n' + n })));
  assert.ok(many.filter((x) => x.err).length >= 4, 'not a dozen at once');
  assert.match(says(await c.api('friends/chat?k=' + a.k)), /chưa phải bạn bè/, 'nobody else reads along');

  /* Come and play */
  assert.match(says(await a.do('invite', b.k, { room: 'ABCD' })), /đang ở trong phòng/);
  const host = await a.join('ABCD', 'coup');
  await a.next('hello');
  assert.match(says(await a.do('invite', c.k, { room: 'ABCD' })), /chưa phải bạn bè/);
  assert.match(says(await b.do('invite', a.k, { room: 'ABCD' })), /đang ở trong phòng/, 'nobody invites into a room they are not in');
  assert.deepEqual(await a.do('invite', b.k, { room: 'ABCD' }), { ok: true, on: true });
  m = await b.next('invite');
  assert.deepEqual([m.k, m.name, m.room, m.game], [a.k, 'An', 'ABCD', 'coup']);
  await b.join(m.room);
  const s = await a.next('state', (x) => x.room.players.length === 2);
  assert.deepEqual(s.room.players.map((p) => [p.name, p.k]), [['An', a.k], ['Bình', b.k]]);
  assert.ok(!JSON.stringify(s).includes('"uid"'), 'the room tells codes, not accounts');
  // Somebody away finds the invitation when they come, once.
  await b.do('yes', a.k);
  assert.deepEqual(await b.do('invite', c.k, { room: 'ABCD' }), { ok: true, on: false });
  await c.open('/ws/friends');
  assert.equal((await c.next('invite')).name, 'Bình');
  c.got = [];
  await c.open('/ws/friends');
  await wait(300);
  assert.ok(!c.got.some((x) => x.t === 'invite'));
  host.send(JSON.stringify({ t: 'start' }));
  await a.next('state', (x) => x.view);
  assert.match(says(await b.do('invite', c.k, { room: 'ABCD' })), /đang diễn ra/);
  assert.deepEqual(await (await fetch(base + '/api/room/ABCD')).json(), { open: true, at: null, rank: false, playing: true, full: false });
  // Somebody in the middle of a game: the one who asks hears it, and asks once a minute at most.
  await c.join('EFGH', 'xep-mau');
  await c.next('hello');
  assert.deepEqual((await c.friends()).friends.find((f) => f.k === b.k).play, { g: 'coup', rk: false }, 'the list says what they play');
  assert.deepEqual(await c.do('invite', b.k, { room: 'EFGH' }), { ok: true, on: true, play: { g: 'coup', rk: false } });
  assert.equal((await b.next('invite')).room, 'EFGH', 'their page keeps it for after the game');
  assert.deepEqual(await c.do('invite', b.k, { room: 'EFGH' }), { ok: true, again: true, play: { g: 'coup', rk: false } });
  await wait(300);
  assert.ok(!b.got.some((x) => x.t === 'invite'), 'pressed again: nothing more');
  assert.equal((await b.friends()).friends.find((f) => f.k === c.k).play, undefined, 'in a lobby is not playing');
  // Where one may watch: only while the host allows it, and only friends are told.
  const watchable = async (p, k) => (await p.friends()).friends.find((f) => f.k === k)?.watch;
  assert.equal(await watchable(c, b.k), undefined, 'the host has not allowed it');
  host.send(JSON.stringify({ t: 'watch', on: true }));
  await b.next('state', (x) => x.room.watch);
  assert.deepEqual(await watchable(c, b.k), { r: 'ABCD', g: 'coup' });
  assert.ok(!JSON.stringify(await d1.friends()).includes('ABCD'), 'nobody else hears of the room');
  host.send(JSON.stringify({ t: 'watch', on: false }));
  await b.next('state', (x) => !x.room.watch);
  assert.equal(await watchable(c, b.k), undefined, 'and not any more');

  /* Gone, and no longer friends */
  here.close();
  assert.deepEqual(await b.next('on', (x) => x.k === a.k), { t: 'on', k: a.k, on: false });
  await b.do('drop', a.k);
  assert.deepEqual((await a.friends()).friends, []);
  await a.ask(b.k);
  await b.do('yes', a.k);
  assert.deepEqual((await a.api('friends/chat?k=' + b.k)).lines, [], 'old messages went with the old friendship');
  console.log('OK: friends, ranks, messages and invitations');
} finally {
  await worker.dispose();
}
process.exit();
