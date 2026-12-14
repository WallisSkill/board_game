// One account, one seat, in the real runtime (workerd with a local database): going on from another device, not sitting
// in two games at once, and getting up in the middle of one. Run: node test/seat.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { unstable_startWorker } from 'wrangler';

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const says = (x) => x?.$ || x;

class Account {
  constructor(name) { this.name = name; }
  async api(path, body) {
    const res = await fetch(`${base}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { Cookie: this.cookie || '', ...(body && { Origin: origin, 'Content-Type': 'application/json' }) }, ...(body && { body: JSON.stringify(body) }) });
    const set = res.headers.get('Set-Cookie');
    if (set) this.cookie = set.split(';')[0];
    return res.json();
  }
  async login() {
    await this.api('login', { dev: this.name, name: this.name });
    return this;
  }
  seat = async () => (await this.api('seat')).at;
}
// One page open on one device. dev: the device, token: what that device remembers for the room.
class Page {
  constructor(who, dev, code, game) { Object.assign(this, { who, dev, code, game, got: [], closed: null, token: (who.name + dev).toLowerCase().replace(/[^a-z0-9]/g, '').padEnd(20, 'x') }); }
  async open(more = {}, path = `/ws/${this.code}${this.game ? '?game=' + this.game : ''}`) {
    const ws = (this.ws = new WebSocket(base.replace('http', 'ws') + path, { headers: { Cookie: this.who.cookie } }));
    this.closed = null;
    ws.onmessage = (e) => { const m = JSON.parse(e.data); this.got.push(m); if (m.t === 'state') this.state = m; if (m.t === 'hello') Object.assign(this, { id: m.id, token: m.token }); };
    ws.onclose = (e) => (this.closed = e.code);
    await new Promise((ok, no) => ((ws.onopen = ok), (ws.onerror = no)));
    if (path.startsWith('/ws/rank')) ws.send('go');
    else this.send({ t: 'join', name: this.who.name, token: this.token, dev: this.dev, ...more });
    return this;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  async next(t, f = () => true) {
    for (const end = Date.now() + 5000; Date.now() < end; await wait(20)) {
      const i = this.got.findIndex((m) => m.t === t && f(m));
      if (i >= 0) return this.got.splice(0, i + 1).at(-1);
    }
    throw new Error(`${this.who.name} on ${this.dev} waited in vain for ${t}: ${JSON.stringify(this.got.at(-1))?.slice(0, 300)}`);
  }
  async shut(code) {
    for (const end = Date.now() + 5000; Date.now() < end; await wait(20)) if (this.closed) return assert.equal(this.closed, code, `${this.who.name} on ${this.dev}`);
    assert.fail(`${this.who.name} on ${this.dev} is still connected`);
  }
  in = async () => (await this.next('state'), this);
}
const sit = async (who, dev, code, game) => (await new Page(who, dev, code, game).open()).in();
const names = (p) => p.state.room.players.map((x) => x.name).join();

try {
  const sql = readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n');
  assert.equal((await fetch(`${base}/sql`, { method: 'POST', body: sql })).status, 200);
  const [an, binh, chi, dung] = await Promise.all(['An', 'Binh', 'Chi', 'Dung'].map((n) => new Account(n).login()));
  assert.equal(await an.seat(), null);

  /* From the phone to the computer and back: the same seat, and the device left behind is out */
  const phone = await sit(an, 'phone', 'AAAA', 'coup');
  const b = await sit(binh, 'phone', 'AAAA'), c = await sit(chi, 'phone', 'AAAA'), d = await sit(dung, 'phone', 'AAAA');
  const pc = await sit(an, 'pc', 'AAAA');
  assert.equal(pc.id, phone.id, 'one person, one seat');
  assert.equal(pc.token, phone.token, 'the computer now knows the room as well');
  await phone.shut(4000);
  assert.equal(names(pc), 'An,Binh,Chi,Dung');
  assert.equal(pc.state.room.host, pc.id, 'still the host');
  // A phone that wakes up and calls back by itself does not push the computer out.
  await phone.open({ again: true });
  await phone.shut(4000);
  await wait(200);
  assert.equal(pc.closed, null);
  // Opened on purpose, it does.
  await (await phone.open()).in();
  await pc.shut(4000);
  // And when nobody else has the seat, calling back is fine.
  phone.ws.close();
  await b.next('state', (m) => !m.room.players[0].online);
  await (await phone.open({ again: true })).in();

  /* A running game: from another device too, and no second table */
  phone.send({ t: 'start' });
  await Promise.all([phone, b, c, d].map((p) => p.next('state', (m) => m.view)));
  const s = await binh.seat();
  assert.deepEqual([s.code, s.game, s.playing, s.host, s.others, s.rank], ['AAAA', 'coup', true, false, true, false]);
  const b2 = await sit(binh, 'pc', 'AAAA');
  assert.ok(b2.state.view.hand.length === 2, 'the same cards');
  await b.shut(4000);
  let m = await new Page(binh, 'tab', 'BBBB', 'xep-mau').open().then((p) => p.next('gone'));
  assert.deepEqual([m.busy.code, m.busy.game], ['AAAA', 'coup']);
  assert.match(says(m.msg), /đang chơi dở/);
  assert.equal(b2.closed, null, 'the game is not disturbed');
  m = await new Page(binh, 'pc').open({}, '/ws/rank?game=solo-coup').then((p) => p.next('busy'));
  assert.equal(m.busy.code, 'AAAA', 'nor into the queue');
  // Somebody new cannot come in meanwhile, and is told so.
  const em = await new Account('Em').login();
  m = await new Page(em, 'phone', 'AAAA').open().then((p) => p.next('gone'));
  assert.ok(m.full);

  /* Getting up: gone on everybody's screen, and the game goes on */
  for (const p of [phone, c, d]) p.got = [];
  b2.send({ t: 'leave' });
  assert.match(says((await b2.next('gone')).msg), /đã rời phòng/);
  for (const p of [phone, c, d]) {
    const { room, view } = await p.next('state', (x) => x.room.players.length === 3);
    assert.equal(room.players.map((x) => x.name).join(), 'An,Chi,Dung');
    assert.equal(view.phase, 'play');
  }
  await phone.next('state', (x) => x.view.ps.some((p) => p.name === 'Binh' && p.gone)).catch(async () => assert.ok(phone.state.view.ps.some((p) => p.name === 'Binh' && p.gone)));
  assert.equal(await binh.seat(), null);
  const free = await sit(binh, 'pc', 'BBBB', 'xep-mau');
  assert.equal((await binh.seat()).code, 'BBBB');
  assert.equal((await binh.seat()).playing, false);

  /* The host hands the room over */
  phone.send({ t: 'leave', pass: true });
  await phone.next('gone');
  const now = await c.next('state', (x) => x.room.players.length === 2);
  assert.equal(now.room.host, c.id);
  assert.equal(now.view.phase, 'play', 'two still play');
  // From the front page, without being in the room: the last opponent leaves, Chi has won and is free to go.
  d.ws.close();
  await wait(200);
  assert.equal((await dung.seat()).on, false);
  assert.equal((await dung.api('seat', { do: 'leave' })).at, null);
  await c.next('state', (x) => x.view?.phase === 'over');
  assert.equal((await chi.seat()).playing, false);

  /* Another room while waiting in one: they leave the first by themselves, and a host hands it over */
  const e = await sit(em, 'phone', 'BBBB');
  free.got = [];
  const there = await sit(binh, 'phone', 'CCCC', 'meo-min');
  assert.match(says((await free.next('gone')).msg), /phòng khác/);
  const left = await e.next('state', (x) => x.room.players.length === 1);
  assert.equal(left.room.host, e.id, 'Em has the room now');
  assert.equal((await binh.seat()).code, 'CCCC');
  // A host alone closes it.
  await sit(binh, 'phone', 'DDDD', 'coup');
  await there.shut(4001);
  await wait(200);
  assert.deepEqual(await (await fetch(base + '/api/room/CCCC')).json(), { open: false });

  /* In the queue, then at a table */
  const q = await new Page(dung, 'phone').open({}, '/ws/rank?game=coup');
  await q.next('queue');
  await sit(dung, 'pc', 'DDDD');
  await q.shut(4005);

  /* A host who closes instead */
  const f = await sit(em, 'pc', 'DDDD'), h = await new Page(binh, 'pc', 'DDDD').open().then((p) => p.in());
  h.send({ t: 'start' });
  await f.next('state', (x) => x.view);
  h.send({ t: 'leave' });
  assert.match(says((await f.next('gone')).msg), /Chủ phòng đã rời đi/);
  assert.equal(await em.seat(), null);

  /* Two people who share a browser are two people */
  const x = await sit(an, 'shared', 'EEEE', 'coup'), y = new Page(chi, 'shared', 'EEEE');
  y.token = x.token;
  await (await y.open()).in();
  assert.notEqual(y.id, x.id);
  assert.notEqual(y.token, x.token);
  assert.equal(x.closed, null);
  await y.next('state', (z) => z.room.players.length === 2).catch(() => assert.equal(names(y), 'An,Chi'));
  console.log('OK: one account, one seat, on any device');
} finally {
  await worker.dispose();
}
process.exit(0);
