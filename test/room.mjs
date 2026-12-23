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
      if (e.data === 'pong') return;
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
  const still = ['xep-mau', 'pha-an'].includes(game); // no clock: these wait for people as long as it takes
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
  if (!still) {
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
  if (still) assert.ok((await seen(code)).builds > n.builds, `${game}: a room waiting for a person did not sleep`);
  const id = c.id;
  await c.join();
  assert.equal(c.id, id);
  assert.equal(online(await a.next(state((m) => online(m, c))), c), true);
  if (still) assert.equal(table(b.state), table(before), 'the table is the same after sleeping');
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

  // The host drops out: after ten seconds somebody who is here has the room, for as long as it takes, and the host has it
  // back the moment they return.
  const owner = (m) => [m.room.host, m.room.owner];
  b.ws.close();
  assert.deepEqual(owner(await a.next(state((m) => !online(m, b)))), [b.id, undefined]);
  await get(`/age/${code}?ms=11000`);
  assert.deepEqual(owner(await a.next(state((m) => m.room.host === a.id))), [a.id, b.id]);
  await get(`/age/${code}?ms=${60 * 60e3}`);
  await wait(500);
  assert.equal(a.closed, null);
  a.send({ t: 'kick', id: b.id }); // it is not theirs to give away
  await a.next((m) => m.t === 'err');
  await b.join();
  assert.deepEqual(owner(b.state), [b.id, undefined]);
  assert.deepEqual(owner(await a.next(state((m) => online(m, b)))), [b.id, undefined]);
  // Whoever stands in leaves: the room waits for its host. Nobody here at all: four minutes are fine, five are not.
  b.ws.close();
  await a.next(state((m) => !online(m, b)));
  await get(`/age/${code}?ms=11000`);
  await a.next(state((m) => m.room.host === a.id));
  a.send({ t: 'leave' });
  await a.next((m) => m.t === 'gone');
  await get(`/age/${code}?ms=${4 * 60e3}`);
  await wait(500);
  await b.join();
  assert.deepEqual([owner(b.state), b.state.room.players.length], [[b.id, undefined], 1]);
  b.ws.close();
  await wait(300);
  await get(`/age/${code}?ms=${5 * 60e3}`);
  await wait(500);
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

// In the middle of a game: the host shows somebody out and the others play on; the host loses the connection and the one
// who stands in may do the same; the host comes back to the same game.
async function shown(game, code, opts, seats = 6) {
  const all = [];
  for (const name of ['An', 'Binh', 'Chi', 'Dung', 'Em', 'Giang'].slice(0, seats)) all.push(await new Phone(code, name, game).join());
  const [a, b, c, d, e] = all;
  a.send({ t: 'opts', opts });
  a.send({ t: 'start' });
  await b.next(state((m) => m.view));
  b.send({ t: 'kick', id: c.id }); // only the host
  await wait(200);
  assert.equal(c.closed, null);
  a.send({ t: 'kick', id: c.id });
  const five = await b.next(state((m) => m.room.players.length === seats - 1));
  assert.ok(five.view && five.view.phase !== 'over' && !five.room.players.some((p) => p.id === c.id), game);
  await wait(200);
  assert.equal(c.closed, 4001);
  assert.equal(c.got.at(-1).t, 'gone');
  c.got = [];
  await c.open(); // not into this game again
  c.send({ t: 'join', name: 'Chi', token: c.token });
  assert.ok((await c.next((m) => m.t === 'gone')).full);

  a.ws.close();
  await b.next(state((m) => !online(m, a)));
  await get(`/age/${code}?ms=11000`);
  const held = await b.next(state((m) => m.room.host === b.id));
  assert.ok(held.view && held.room.owner === a.id, `${game}: the game goes on`);
  b.send({ t: 'kick', id: d.id });
  await b.next(state((m) => m.room.players.length === seats - 2));
  await a.join();
  assert.ok(a.state.view && a.state.room.host === a.id && !a.state.room.owner, `${game}: back at the table, and host again`);
  await b.next(state((m) => m.room.host === a.id));
  for (const p of [a, b, e]) p?.ws.close();
}

// Two people change places in the waiting room: one asks, the other says yes. The game then seats them in that circle.
async function swapped() {
  const all = [];
  for (const name of ['An', 'Binh', 'Chi', 'Dung']) all.push(await new Phone('SWAP', name, 'ca-ngua').join());
  const [an, binh, chi, dung] = all, order = (m) => m.room.players.map((p) => p.name).join(' '), note = (m) => m.t === 'note' || m.t === 'err';
  an.send({ t: 'swap', id: chi.id });
  const asked = await chi.next(state((m) => m.room.swap));
  assert.deepEqual([asked.room.swap.from, asked.room.swap.to, order(asked)], [[an.id], undefined, 'An Binh Chi Dung'], 'nothing moves before the answer');
  assert.equal((await an.next(state((m) => m.room.swap))).room.swap.to, chi.id);
  binh.send({ t: 'swap', id: chi.id, yes: true }); // nobody asked them
  binh.send({ t: 'swap', id: binh.id });
  binh.send({ t: 'swap', id: 'nobody' });
  await wait(200);
  assert.deepEqual([binh.state.room.swap, order(binh.state)], [undefined, 'An Binh Chi Dung'], 'the others are not told');
  chi.send({ t: 'swap', id: an.id, yes: false }); // no
  assert.match(JSON.stringify(await an.next(note)), /chưa muốn/);
  await an.next(state((m) => !m.room.swap));
  an.got = [];
  an.send({ t: 'swap', id: chi.id }); // not again at once
  assert.match(JSON.stringify(await an.next(note)), /từ chối/);
  an.send({ t: 'swap', id: dung.id }); // asked, and taken back
  await dung.next(state((m) => m.room.swap));
  an.send({ t: 'swap', id: dung.id, yes: false });
  await dung.next(state((m) => !m.room.swap));
  dung.send({ t: 'swap', id: an.id, yes: true });
  await wait(200);
  assert.equal(order(dung.state), 'An Binh Chi Dung', 'too late');
  binh.send({ t: 'swap', id: an.id });
  await an.next(state((m) => m.room.swap?.from.length));
  chi.send({ t: 'swap', id: an.id });
  await an.next(state((m) => m.room.swap?.from.length === 2));
  an.got = [];
  an.send({ t: 'swap', id: chi.id, yes: true });
  const done = await an.next(state((m) => order(m) !== 'An Binh Chi Dung'));
  assert.deepEqual([order(done), done.room.swap, done.room.host], ['Chi Binh An Dung', undefined, an.id], 'both questions are settled, and the host is still the host');
  binh.send({ t: 'swap', id: dung.id });
  await dung.next(state((m) => m.room.swap));
  an.send({ t: 'opts', opts: { seats: 4 } });
  an.send({ t: 'start' });
  const { view } = await dung.next(state((m) => m.view)), ring = view.ps.map((p) => p.name).join(' ');
  assert.ok('Chi Binh An Dung Chi Binh An'.includes(ring), ring);
  an.got = [];
  dung.send({ t: 'swap', id: binh.id, yes: true }); // not in the middle of a game
  an.send({ t: 'lobby' });
  const back = await an.next(state((m) => !m.view));
  assert.deepEqual([order(back), back.room.swap], ['Chi Binh An Dung', undefined]);
  for (const p of all) p.ws.close();
}
// Every game keeps the circle of the waiting room, also with bots in between, and starts it with anybody.
async function circles() {
  for (const [f, opts] of Object.entries({ colors: { bots: 2 }, 'mien-tay': { seats: 7 }, 'meo-min': { seats: 6 }, dungeon: { seats: 6 }, coup: { seats: 6 }, 'ca-ngua': { seats: 4 }, 'ty-phu': { seats: 6 }, 'dung-vao': { seats: 5 } })) {
    const E = await import(`../public/games/${f}.js`), n = f === 'ca-ngua' ? 3 : 4, first = new Set();
    for (let k = 0; k < 100; k++) {
      const g = E.create(E.cleanOpts(opts), Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i }))), ids = g.ps.filter((p) => !p.bot).map((p) => +p.id.slice(1));
      assert.ok(g.ps.length > n && ids.length === n && ids.every((x, i) => ids[(i + 1) % n] === (x + 1) % n), `${f}: ${ids}`);
      first.add(ids[0]);
    }
    assert.equal(first.size, f === 'colors' ? 1 : n, f);
  }
}

// The host's wifi goes without a word: no close, only no answer any more. Somebody who still answers keeps the room.
async function silent() {
  const a = await new Phone('SILE', 'An', 'xep-mau').join(), b = await new Phone('SILE', 'Binh').join();
  const c = await new Phone('AWAK', 'Chi', 'xep-mau').join(), d = await new Phone('AWAK', 'Dung').join();
  a.ws.send('ping');
  c.ws.send('ping');
  const answers = setInterval(() => c.got.some((m) => m.t === 'ping') && (c.got.length = 0, c.ws.send('ping')), 100);
  for (const end = Date.now() + 50e3; Date.now() < end && a.closed === null; await wait(3000)) b.send({ t: 'look' }), d.send({ t: 'look' });
  clearInterval(answers);
  assert.equal(a.closed, 4002);
  const m = await b.next(state((x) => x.room.host === b.id));
  assert.deepEqual([m.room.owner, online(m, a)], [a.id, false]);
  assert.deepEqual([c.closed, d.state.room.host], [null, c.id]);
  await a.join();
  assert.equal(a.state.room.host, a.id);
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
    play('ty-phu', 'TYPH', { seats: 6 }),
    play('dung-vao', 'DVAO', { seats: 5, back: 'mix', le: true, le2: true, ouija: true }),
    play('pha-an', 'PHAN', { c: 'dien' }),
    shown('ma-soi', 'KWOL', { roles: { wolf: 1, seer: 1 } }),
    shown('xep-mau', 'KUNO', { bots: 0 }),
    shown('mien-tay', 'KBAN', { seats: 6 }),
    shown('meo-min', 'KMEO', { seats: 6 }),
    shown('ham-nguc', 'KDUN', { seats: 6 }),
    shown('coup', 'KCOU', { seats: 6 }),
    shown('ca-ngua', 'KNGU', { seats: 4 }, 4),
    shown('ty-phu', 'KTYP', { seats: 6 }),
    shown('dung-vao', 'KDVA', { seats: 5 }, 5),
    shown('pha-an', 'KPHA', { c: 'tau' }),
    silent(),
    swapped(),
    circles(),
    slow(),
    older(),
    forgotten(),
  ]);
  console.log('OK: rooms sleep, wake and go on, all ten games', JSON.stringify(await get('/seen')));
} finally {
  await worker.dispose();
}
process.exit();
