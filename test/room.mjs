// Rooms in the real runtime (workerd, on this machine): they must sleep while nobody does anything, keep every
// connection meanwhile, and go on as if nothing had happened. Takes about a minute, because a room needs ten quiet
// seconds to fall asleep.
// Run: node test/room.mjs
import assert from 'node:assert/strict';
import { unstable_startWorker } from 'wrangler';

const SLEEP = 13e3; // workerd puts a quiet room to sleep after 10 s
const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { GOOGLE_CLIENT_ID: { type: 'plain_text', value: '' } }, // no accounts: anybody may come in
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (path) => (await fetch(new URL(path, base))).json();
const seen = async (code) => (await get('/seen'))[code];

class Phone {
  constructor(code, name, game) {
    Object.assign(this, { code, name, game, token: name.toLowerCase().padEnd(20, 'x'), got: [] });
  }
  async open() {
    const ws = (this.ws = new WebSocket(new URL(`/ws/${this.code}${this.game ? `?game=${this.game}` : ''}`, base.replace('http', 'ws'))));
    this.closed = null;
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      this.got.push(m);
      if (m.t === 'state') this.state = m;
    };
    ws.onclose = (e) => (this.closed = e.code);
    await new Promise((r, no) => ((ws.onopen = r), (ws.onerror = no)));
    return this;
  }
  async join() {
    await this.open();
    this.send({ t: 'join', name: this.name, token: this.token });
    this.id = (await this.next((m) => m.t === 'hello')).id;
    await this.next((m) => m.t === 'state');
    return this;
  }
  send(m) {
    this.ws.send(JSON.stringify(m));
  }
  // The next message that fits, among those not looked at yet.
  async next(fits, ms = 5000) {
    for (const end = Date.now() + ms; Date.now() < end; await wait(20)) {
      const i = this.got.findIndex(fits);
      if (i >= 0) return this.got.splice(0, i + 1).at(-1);
    }
    throw new Error(`${this.code} ${this.name}: nothing came. Last: ${JSON.stringify(this.got.at(-1))?.slice(0, 200)}`);
  }
}
const state = (f = () => true) => (m) => m.t === 'state' && f(m);
const said = (text) => (m) => m.t === 'chat' && m.lines.some((l) => l.text === text);
const online = (S, p) => S.room.players.find((x) => x.id === p.id)?.online;
// What a player sees, without the parts that only tell the time of sending.
const table = (m) => JSON.stringify([m.room, m.view]);

async function play(game, code, opts) {
  const all = [];
  for (const name of ['An', 'Binh', 'Chi', 'Dung']) all.push(await new Phone(code, name, all.length ? null : game).join());
  const [a, b, c, d] = all;

  // The lobby sleeps, and nobody loses the connection, the seat or the chat.
  a.send({ t: 'opts', opts });
  a.send({ t: 'chat', text: 'before' });
  await b.next(said('before'));
  let n = await seen(code);
  assert.equal(n.alarms, 1, `${game}: one alarm for the whole lobby, not one per change`);
  await wait(SLEEP);
  for (const p of all) p.got = [];
  b.send({ t: 'chat', text: 'after' });
  const line = await a.next(said('after'));
  assert.equal(line.reset, false, `${game}: the chat goes on, it is not sent all over again`);
  assert.ok((await seen(code)).builds > n.builds, `${game}: the lobby never slept`);
  assert.ok(all.every((p) => p.closed === null));

  // Bots and, where there is one, the turn clock.
  a.send({ t: 'start' });
  await c.next(state((m) => m.view));
  if (game === 'ham-nguc') for (const p of all) p.send({ t: 'act', a: { k: 'ready' } }); // heroes are picked without a clock
  const quiet = game === 'coup' ? 9500 : 3500; // Coup is silent for 8 s while people may challenge, and then goes on by itself
  for (let k = -1; k !== a.got.length; await wait(quiet)) k = a.got.length; // the bots have done what they had to
  if (game !== 'xep-mau') {
    await get(`/clock/${code}?ms=${SLEEP}`);
    await a.next(state());
    await wait(500);
    for (const p of all) p.got = [];
    n = await seen(code);
    const t = Date.now();
    const m = await d.next(state(), SLEEP + 3000);
    const late = Date.now() - t - (SLEEP - 500);
    assert.ok(Math.abs(late) < 1500, `${game}: the clock rang ${late} ms late`);
    if (game === 'ma-soi') assert.equal(m.view.phase, 'vote');
    const now = await seen(code);
    assert.ok(now.builds > n.builds && now.fired > n.fired, `${game}: the turn clock kept the room awake`);
  } else await wait(SLEEP);

  // Leaving, coming back and a second tab, each time to a room that may be asleep.
  const before = b.state;
  n = await seen(code);
  for (const p of all) p.got = [];
  c.ws.close();
  assert.equal(online((await a.next(state())), c), false);
  if (game === 'xep-mau') assert.ok((await seen(code)).builds > n.builds, `${game}: a room waiting for a person did not sleep`);
  const id = c.id;
  await c.join();
  assert.equal(c.id, id);
  assert.equal(online(await a.next(state((m) => online(m, c))), c), true);
  if (game === 'xep-mau') assert.equal(table(b.state), table(before), 'the table is the same after sleeping');
  const tab = new Phone(code, 'Dung');
  await tab.join();
  await wait(200);
  assert.deepEqual([tab.id, d.closed, online(tab.state, d)], [d.id, 4000, true]);

  // Back to the lobby; one leaves, one is shown out, and the room still knows who is the host.
  a.send({ t: 'lobby' });
  await b.next(state((m) => !m.view));
  a.send({ t: 'kick', id: tab.id });
  c.send({ t: 'leave' });
  await b.next(state((m) => m.room.players.length === 2));
  await wait(200);
  assert.deepEqual([tab.closed, c.closed], [4001, 4001]);
  a.send({ t: 'host', id: b.id });
  assert.equal((await a.next(state((m) => m.room.host === b.id))).me, a.id);

  // A day without use: kept while the host is connected.
  await get(`/age/${code}?ms=${25 * 3600e3}`);
  await wait(500);
  assert.equal(b.closed, null);

  // The host drops out: four minutes are fine and coming back makes them good, five are not.
  b.ws.close();
  await a.next(state((m) => !online(m, b)));
  await get(`/age/${code}?ms=${4 * 60e3}`);
  await wait(500);
  assert.equal(a.closed, null);
  await b.join();
  await get(`/age/${code}?ms=${4 * 60e3}`);
  await wait(500);
  assert.equal(a.closed, null);
  b.ws.close();
  await a.next(state((m) => !online(m, b)));
  await get(`/age/${code}?ms=${5 * 60e3}`);
  await a.next((m) => m.t === 'gone');
  await gone(code);

  // The host leaves: the room is gone at once, for everybody, also in the middle of a game.
  const host = await new Phone(code, 'An', game).join(), guest = await new Phone(code, 'Binh').join();
  guest.got = [];
  if (opts.bots || opts.seats) {
    host.send({ t: 'start' });
    await guest.next(state((m) => m.view));
  }
  host.send({ t: 'leave' });
  await guest.next((m) => m.t === 'gone');
  await wait(200);
  assert.deepEqual([host.closed, guest.closed], [4001, 4001]);
  await gone(code);
}

async function gone(code) {
  const late = await new Phone(code, 'Em').open();
  await late.next((m) => m.t === 'gone');
  await wait(200);
  assert.equal(late.closed, 4004);
}

// A room stored by the version before this one is closed, not continued.
async function older() {
  const a = await new Phone('OLDR', 'An', 'xep-mau').join();
  await get('/age/OLDR?ms=0&old=1');
  await wait(500);
  assert.ok(a.closed);
  await gone('OLDR');
}

// A room nobody has joined yet is not stored; whoever opened it may still take a while to join.
async function slow() {
  const a = await new Phone('SLOW', 'An', 'xep-mau').open();
  await wait(SLEEP);
  a.send({ t: 'join', name: 'An', token: a.token });
  const { room } = await a.next(state());
  assert.deepEqual([room.code, room.game, room.players.length], ['SLOW', 'xep-mau', 1]);
  assert.equal((await seen('SLOW')).builds, 2);
}

// Without bots nobody acts on a forgotten call, so the game must not ask to be woken for it.
async function forgotten() {
  const C = await import('../public/games/colors.js');
  const g = C.create({ ...C.defaults(), bots: 0 }, [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]);
  Object.assign(g, { vuln: 0, vulnAt: Date.now() });
  assert.equal(C.nextTick(g), null);
}

try {
  await Promise.all([
    play('ma-soi', 'WOLF', { roles: { wolf: 1, seer: 1 } }),
    play('xep-mau', 'XEPM', { bots: 2 }),
    play('mien-tay', 'TAYY', { seats: 6 }),
    play('meo-min', 'MEOM', { bots: 2 }),
    play('ham-nguc', 'DUNG', { seats: 6 }),
    play('coup', 'COUP', { seats: 6 }),
    play('ca-ngua', 'NGUA', { seats: 4 }),
    slow(),
    older(),
    forgotten(),
  ]);
  console.log('OK: rooms sleep, wake and go on, all seven games', JSON.stringify(await get('/seen')));
} finally {
  await worker.dispose();
}
process.exit();
