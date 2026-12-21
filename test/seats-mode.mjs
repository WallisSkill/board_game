// UNO seats by mode, in the real runtime: ten in "Vô Nhân Đạo", eight otherwise. When the host picks rules with fewer
// seats, whoever sat down last moves to watching (even with watching switched off), never the host, and sits down again
// once there is room. Run: node test/seats-mode.mjs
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
  async join() {
    const ws = (this.ws = new WebSocket(new URL(`/ws/${this.code}${this.game ? `?game=${this.game}` : ''}`, base.replace('http', 'ws'))));
    this.closed = null;
    ws.onmessage = (e) => { const m = JSON.parse(e.data); this.got.push(m); if (m.t === 'state') this.state = m; };
    ws.onclose = (e) => (this.closed = e.code);
    await new Promise((r, no) => ((ws.onopen = r), (ws.onerror = no)));
    this.send({ t: 'join', name: this.name, token: this.token, dev: this.dev });
    this.hello = await this.next((m) => m.t === 'hello' || m.t === 'gone');
    this.id = this.hello.id;
    return this;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  async next(fits, ms = 5000) {
    for (const end = Date.now() + ms; Date.now() < end; await wait(15)) { const i = this.got.findIndex(fits); if (i >= 0) return this.got.splice(0, i + 1).at(-1); }
    throw new Error(`${this.code} ${this.name}: nothing came. Last: ${JSON.stringify(this.got.at(-1))?.slice(0, 300)}`);
  }
}
const names = (m) => m.room.players.map((p) => p.name);
const NAMES = ['An', 'Binh', 'Chi', 'Dung', 'Em', 'Giang', 'Hoa', 'Khoa', 'Lan', 'Minh', 'Nam'];

try {
  const code = 'SEATS';
  const P = [];
  P.push(await new Phone(code, NAMES[0], 'xep-mau').join());
  const a = P[0];
  // Eight seats under the plain rules: the ninth is turned away.
  for (const n of NAMES.slice(1, 8)) P.push(await new Phone(code, n).join());
  const ninth = await new Phone(code, NAMES[8]).join();
  assert.equal(ninth.hello.t, 'gone', 'a ninth person does not sit in an eight-seat room');
  assert.equal((await info(code)).full, true);
  // Ten in Vô Nhân Đạo.
  a.send({ t: 'opts', opts: { plus: true, bots: 3 } });
  await a.next((m) => m.t === 'state' && m.room.opts?.plus !== false);
  await wait(150);
  for (const n of NAMES.slice(8, 10)) P.push(await new Phone(code, n).join());
  assert.equal(P.at(-1).hello.t, 'hello', 'the tenth sits down');
  const eleventh = await new Phone(code, NAMES[10]).join();
  assert.equal(eleventh.hello.t, 'gone', 'but not an eleventh');
  await wait(150);
  assert.equal(a.state.room.players.length, 10);

  // One of the last to come is not connected when the rules change.
  const off = P[8]; // Lan
  off.ws.close();
  await wait(200);
  // Back to No Mercy: eight seats.
  a.send({ t: 'opts', opts: { nomercy: true, plus: false } });
  const last = P[9]; // Minh, the last to sit down
  const note = await last.next((m) => m.t === 'note');
  assert.match(note.msg.$, /ít chỗ hơn/);
  const eye = await last.next((m) => m.t === 'state' && m.eye);
  assert.deepEqual(names(eye), NAMES.slice(0, 8), 'the two who came last left their seats, the host kept hers');
  assert.equal(last.closed, null, 'they are still in the room');
  assert.equal(a.state.room.watch, undefined, 'even though nobody may watch');
  // While they watch they cannot sit down: the room is full.
  last.send({ t: 'join', name: last.name, token: last.token, dev: last.dev });
  await last.next((m) => m.t === 'err' && /đủ người/.test(m.msg.$));
  // The one who was away comes back: to watch, not turned away.
  await off.join();
  assert.equal(off.hello.eye, true, 'the absent one comes back to watch');
  await off.next((m) => m.t === 'note');
  // The host switches watching off: those two stay all the same.
  a.send({ t: 'watch', on: true });
  await wait(100);
  a.send({ t: 'watch', on: false });
  await wait(200);
  assert.equal(last.closed, null, 'switching watching off does not send them away');
  assert.equal(off.closed, null);
  // Ten seats again: they sit down.
  a.send({ t: 'opts', opts: { plus: true } });
  await wait(150);
  last.send({ t: 'join', name: last.name, token: last.token, dev: last.dev });
  last.id = (await last.next((m) => m.t === 'hello')).id; // a seat again, a new one
  const back = await last.next((m) => m.t === 'state' && !m.eye);
  assert.equal(back.room.players.length, 9);
  off.send({ t: 'join', name: off.name, token: off.token, dev: off.dev });
  await off.next((m) => m.t === 'state' && !m.eye);
  await wait(150);
  assert.equal(a.state.room.players.length, 10, 'both are back at the table');

  // The host is never moved, even if they came last: the host hands the room to the last one, who drops the rules.
  a.send({ t: 'host', id: last.id });
  await wait(150);
  last.send({ t: 'opts', opts: { nomercy: true, plus: false } });
  const kept = await last.next((m) => m.t === 'state' && m.room.players.length === 8);
  assert.ok(names(kept).includes(last.name), 'the host keeps a seat');
  // Rules do not change in the middle of a game.
  last.send({ t: 'opts', opts: { plus: true } });
  await wait(100);
  last.send({ t: 'start' });
  await last.next((m) => m.t === 'state' && m.view);
  last.send({ t: 'opts', opts: { nomercy: true, plus: false } });
  await wait(200);
  assert.equal(last.state.room.players.length, 8 + 0, 'nothing moves while they play');
  console.log('OK: seats by mode');
} finally {
  await worker.dispose();
}
process.exit();
