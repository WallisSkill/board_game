// Watching a room in the real runtime: only when the host allows it, exactly what the chosen player sees and nothing more,
// and nothing a watcher does reaches the game. Run: node test/watch.mjs
import assert from 'node:assert/strict';
import { unstable_startWorker } from 'wrangler';

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { GOOGLE_CLIENT_ID: { type: 'plain_text', value: '' } }, // no accounts: anybody may come in
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const info = async (code) => (await fetch(new URL('/api/room/' + code, base))).json();

class Phone {
  constructor(code, name, game) { Object.assign(this, { code, name, game, token: name.toLowerCase().padEnd(20, 'x'), dev: 'dev-' + name, got: [], closed: null }); }
  async join(more = {}) {
    const ws = (this.ws = new WebSocket(new URL(`/ws/${this.code}${this.game ? `?game=${this.game}` : ''}`, base.replace('http', 'ws'))));
    ws.onmessage = (e) => { const m = JSON.parse(e.data); this.got.push(m); if (m.t === 'state') this.state = m; };
    ws.onclose = (e) => (this.closed = e.code);
    await new Promise((r, no) => ((ws.onopen = r), (ws.onerror = no)));
    this.send({ t: 'join', name: this.name, token: this.token, dev: this.dev, ...more });
    this.hello = await this.next((m) => m.t === 'hello' || m.t === 'gone');
    this.id = this.hello.id;
    return this;
  }
  watch(of) { return this.join({ watch: true, of }); }
  send(m) { this.ws.send(JSON.stringify(m)); }
  async next(fits, ms = 5000) {
    for (const end = Date.now() + ms; Date.now() < end; await wait(15)) { const i = this.got.findIndex(fits); if (i >= 0) return this.got.splice(0, i + 1).at(-1); }
    throw new Error(`${this.code} ${this.name}: nothing came. Last: ${JSON.stringify(this.got.at(-1))?.slice(0, 300)}`);
  }
}
const plain = (x) => JSON.parse(JSON.stringify(x));
const err = (re) => (m) => m.t === 'err' && re.test(m.msg.$);
// Both have the same moment of the game in front of them.
async function sameView(player, eye, what) {
  for (let i = 0; i < 60; i++) {
    if (JSON.stringify(player.state.view) === JSON.stringify(eye.state.view)) return;
    await wait(50);
  }
  assert.deepEqual(plain(eye.state.view), plain(player.state.view), what);
}

async function play(game, opts) {
  const code = 'W' + game.replace(/[^a-z]/g, '').toUpperCase().slice(0, 6), P = [];
  for (const name of ['An', 'Binh', 'Chi', 'Dung']) P.push(await new Phone(code, name, P.length ? null : game).join());
  const [a, b] = P, e = new Phone(code, 'Eve');
  a.send({ t: 'opts', opts });

  // Not until the host says so, and nobody else can.
  assert.match((await e.watch()).hello.msg.$, /chưa mở/);
  b.send({ t: 'watch', on: true });
  await wait(150);
  assert.equal((await info(code)).watch, undefined);
  a.send({ t: 'watch', on: true });
  await b.next((m) => m.t === 'state' && m.room.watch);
  assert.equal((await info(code)).watch, true);
  await e.watch();
  assert.equal(e.hello.eye, true);
  assert.deepEqual((await b.next((m) => m.t === 'state' && m.room.eyes?.length)).room.eyes, ['Eve'], 'the table is told who watches');
  await e.next((m) => m.t === 'state');
  assert.deepEqual([e.state.me, e.state.view, e.state.room.players.length], [null, null, 4], 'a watcher has no seat');

  a.send({ t: 'start' });
  await e.next((m) => m.t === 'state' && m.view);
  for (const p of P) await p.next((m) => m.t === 'state' && m.view);
  assert.ok(e.state.eye.seats.length >= 4);
  // Through everybody's eyes in turn: exactly what they see themselves.
  for (const p of P) {
    e.got = [];
    e.send({ t: 'eye', of: p.id });
    await e.next((m) => m.t === 'state' && m.eye.of === p.id);
    assert.equal(e.state.me, p.id);
    await sameView(p, e, `${game}: the view of ${p.name}`);
  }
  // Somebody who is not there: the first one at the table, not an empty view with everything in it.
  for (const of of ['nobody', '', null, '__proto__', { x: 1 }]) {
    e.send({ t: 'eye', of });
    await wait(60);
    assert.ok(e.state.eye.seats.some((s) => s.id === e.state.eye.of), `${game}: ${of}`);
  }
  for (const s of e.state.eye.seats) { // bots as well
    e.send({ t: 'eye', of: s.id });
    const m = await e.next((x) => x.t === 'state' && x.eye.of === s.id);
    assert.ok(m.view, s.id);
  }

  // Nothing they send moves anything.
  const before = (n) => P.map((p) => p.got.filter((m) => m.t === 'state').length).join();
  e.send({ t: 'eye', of: a.id });
  await wait(100);
  for (const p of P) p.got = [];
  for (const m of [{ t: 'kick', id: b.id }, { t: 'lobby' }, { t: 'opts', opts: {} }, { t: 'watch', on: false }, { t: 'host', id: b.id }, { t: 'start' }, { t: 'chat', text: 'psst' }, { t: 'voice', on: true }, { t: 'swap', id: b.id }, { t: 'stand' }, { t: 'rtc', to: b.id, d: 1 }]) e.send(m);
  await wait(250);
  assert.ok(a.state.room.players.length === 4 && a.state.view && a.state.room.watch && a.state.room.host === a.id, `${game}: a watcher has changed the room`);
  assert.ok(!P.some((p) => p.got.some((m) => m.t === 'chat' && m.lines.some((l) => l.text === 'psst')) || p.got.some((m) => m.t === 'rtc')), 'nor can they be heard');
  e.send({ t: 'act', a: { k: 'roll' } });
  await e.next(err(/đang xem/));

  // Whoever plays cannot look at the others' cards: not from their own seat, nor beside it on the same device.
  const b2 = new Phone(code, 'Binh');
  await b2.watch(a.id);
  assert.ok(!b2.hello.eye && b2.id === b.id, 'they get their own seat');
  await b2.next((m) => m.t === 'state');
  assert.equal(b2.state.me, b.id);
  b2.send({ t: 'eye', of: a.id });
  await wait(120);
  assert.equal(b2.state.me, b.id);
  P[1] = b2;
  const sly = new Phone(code, 'Sly');
  sly.dev = 'dev-Chi';
  assert.match((await sly.watch()).hello.msg.$, /Máy này/);

  // In and out: they say so themselves, or the host sends all of them away at once.
  a.got = [];
  e.ws.close();
  assert.deepEqual((await a.next((m) => m.t === 'state' && !m.room.eyes.length)).room.eyes, []);
  await e.watch(b.id);
  assert.equal((await e.next((m) => m.t === 'state')).eye.of, b.id, 'the same view after a lost line');
  a.send({ t: 'watch', on: false });
  assert.match((await e.next((m) => m.t === 'gone')).msg.$, /đã tắt/);
  const on = await a.next((m) => m.t === 'state' && !m.room.watch); // on a line of its own, so it may come after the word to those who watched
  assert.ok(on.view && a.state.view && !a.state.room.watch, 'the game goes on');
  return { code, P, e };
}

try {
  await play('xep-mau', { bots: 1 });
  await play('coup', { seats: 5 });
  await play('mien-tay', {});
  await play('meo-min', {});
  await play('ham-nguc', {});
  await play('ca-ngua', { tricks: true });
  await play('dung-vao', { back: 'mix', le: true, le2: true, ouija: true });
  await play('pha-an', { c: 'guom' });
  await play('ma-soi', { roles: { wolf: 1, seer: 1 } });
  const { code, P: [a, b, c, d] } = await play('ty-phu', { goals: true });

  // From a seat to watching and back, in the waiting room.
  a.send({ t: 'lobby' });
  await c.next((m) => m.t === 'state' && !m.view);
  c.send({ t: 'stand' });
  await wait(150);
  assert.equal(a.state.room.players.length, 4, 'not while nobody may watch');
  a.send({ t: 'watch', on: true });
  await c.next((m) => m.t === 'state' && m.room.watch);
  a.send({ t: 'stand' });
  await a.next(err(/giao phòng/));
  c.send({ t: 'stand' });
  const up = await c.next((m) => m.t === 'state' && m.eye);
  assert.deepEqual([up.room.players.map((p) => p.name), up.room.eyes], [['An', 'Binh', 'Dung'], ['Chi']]);
  c.send({ t: 'join', name: 'Chi', token: c.token, dev: c.dev });
  const back = await c.next((m) => m.t === 'state' && !m.eye);
  assert.deepEqual([back.room.players.map((p) => p.name), back.room.eyes], [['An', 'Binh', 'Dung', 'Chi'], []]);
  // Not into a game that is being played, and without losing the place to watch from.
  c.send({ t: 'stand' });
  await c.next((m) => m.t === 'state' && m.eye);
  a.send({ t: 'start' });
  await c.next((m) => m.t === 'state' && m.view);
  c.send({ t: 'join', name: 'Chi', token: c.token, dev: c.dev });
  await c.next(err(/đang diễn ra/));
  assert.equal(c.closed, null);

  // A room that has slept still knows them.
  for (const p of [a, b, d]) p.got = [];
  await wait(13e3);
  c.got = [];
  c.send({ t: 'eye', of: d.id });
  assert.equal((await c.next((m) => m.t === 'state')).eye.of, d.id);
  // And they do not keep it open.
  for (const p of [a, b, d]) p.ws.close();
  await wait(400);
  assert.ok((await info(code)).at > Date.now(), 'it closes by itself once the players are gone');
  console.log('OK: watching');
} finally {
  await worker.dispose();
}
process.exit();
