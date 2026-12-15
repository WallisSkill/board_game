// Ranked play in the real runtime (workerd with a local database): signing in, the owner's page, the queue, a whole
// ranked room, walking out, and deleting a room from the front page.
// Run: node test/ranked-room.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { mailId, passKey, plainMail } from '../public/login-key.js';
import { unstable_startWorker } from 'wrangler';

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, what) => {
  for (const end = Date.now() + 8000; Date.now() < end; await wait(40)) { const x = await f(); if (x) return x; }
  throw new Error('waited in vain for ' + what);
};

class Player {
  constructor(name) {
    this.name = name;
    this.got = [];
  }
  async api(path, body, head = {}) {
    const res = await fetch(`${base}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { Cookie: this.cookie || '', ...(body && { Origin: origin, 'Content-Type': 'application/json' }), ...head }, ...(body && { body: JSON.stringify(body) }) });
    const set = res.headers.get('Set-Cookie');
    if (set) this.cookie = set.split(';')[0];
    this.status = res.status;
    this.set = set;
    return res.json();
  }
  async login() {
    this.fresh = (await this.api('login', { dev: this.name, name: this.name })).fresh;
    assert.equal(this.status, 200);
    return this;
  }
  open(path) {
    const ws = (this.ws = new WebSocket(base.replace('http', 'ws') + path, { headers: { Cookie: this.cookie || '' } }));
    this.closed = null;
    this.got = [];
    ws.onmessage = (e) => this.got.push(JSON.parse(e.data));
    ws.onclose = (e) => (this.closed = e.code);
    return new Promise((ok) => { ws.onopen = () => ok(this); ws.onerror = () => ok(null); });
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  next(f, what = 'a message') {
    return until(() => { const i = this.got.findIndex(f); return i >= 0 && this.got.splice(0, i + 1).at(-1); }, `${this.name}: ${what}`);
  }
  async find(game) {
    const on = await this.open('/ws/rank?game=' + game);
    if (on) this.ws.send('go');
    return on;
  }
  // From "match found" into the room.
  async enter() {
    Object.assign(this, await this.next((m) => m.t === 'match', 'a match'));
    await this.open('/ws/' + this.code);
    this.send({ t: 'join', token: this.token });
    this.id = (await this.next((m) => m.t === 'hello')).id;
    return this;
  }
  state = (f = () => true) => this.next((m) => m.t === 'state' && f(m), 'a state');
  elo = async (game) => (await this.api('me')).user.ratings[game];
}
const is = (t) => (m) => m.t === t;

try {
  // The database, as deployment would set it up.
  const sql = readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n');
  assert.equal((await fetch(`${base}/sql`, { method: 'POST', body: sql })).status, 200);

  /* Accounts */
  const guest = new Player('Guest');
  const first = await guest.api('me');
  assert.deepEqual([first.on, first.user, first.bans['ham-nguc'], first.size['mien-tay'], first.size['solo-mien-tay'], first.size['solo-ma-soi']], [true, null, ['hero:rog'], [8, 8], [2, 2], undefined]);
  assert.equal(await guest.find('xep-mau'), null, 'nobody queues without signing in');
  for (const [path, body] of [['history'], ['name', { name: 'x' }], ['admin/bans'], ['admin/bans', { game: 'xep-mau', ban: [] }]]) { await guest.api(path, body); assert.equal(guest.status, 401, path); }
  await guest.api('login', { credential: 'a.b.c' });
  assert.equal(guest.status, 401);
  await guest.api('login', { dev: 'x' }, { Origin: 'https://evil.example' });
  assert.equal(guest.status, 403, 'not from another site');

  const ps = [];
  for (const n of ['An', 'Binh', 'Chi', 'Dung', 'Em']) ps.push(await new Player(n).login());
  const [a, b, c, d, e] = ps;
  assert.deepEqual([a.fresh, (await new Player('An').login()).fresh], [true, false]);
  assert.match(a.set, /HttpOnly; SameSite=Lax/);
  await a.api('name', { name: ' <b>An</b> Nguyen ' });
  assert.equal((await a.api('me')).user.name, 'bAn/b Nguyen');
  await a.api('name', { name: 'An' });
  await a.api('name', { name: '  ' });
  assert.equal(a.status, 400);

  /* A password, for where Google is blocked */
  assert.deepEqual(['Ten.Cua+web@Gmail.com', 'tencua', ' TenCua@googlemail.com ', 'a.b+c@x.vn', ''].map(plainMail), ['tencua@gmail.com', 'tencua@gmail.com', 'tencua@gmail.com', 'a.b+c@x.vn', '']);
  const id = await mailId('Em@dev.test'), key = await passKey(id, 'mật khẩu dài'), other = await passKey(id, 'khác hẳn');
  const phone = new Player('Em'), tryPass = async (k, m = id) => (await phone.api('login', { mail: m, key: k }), phone.status);
  assert.equal(await tryPass(key), 401, 'no password yet');
  assert.equal(await tryPass(key, await mailId('nobody@gmail.com')), 401, 'an account is only made with Google');
  assert.deepEqual((({ mail, pass, google }) => [mail, pass, google])((await e.api('me')).user), [id, false, true]);
  await guest.api('password', { key });
  assert.equal(guest.status, 401);
  await e.api('password', { key: 'short' });
  assert.equal(e.status, 400);
  await e.api('password', { key });
  assert.deepEqual([e.status, await tryPass(other), await tryPass(key)], [200, 401, 200]);
  const there = (await phone.api('me')).user;
  assert.deepEqual([there.name, there.pass, there.google, there.admin], ['Em', true, false, false]);
  // Without Google the old password is needed for a new one; a new one ends the other sessions.
  await phone.api('password', { key: other });
  assert.equal(phone.status, 403);
  await phone.api('password', { key: other, old: key });
  assert.equal(phone.status, 200);
  assert.equal((await e.api('me')).user, null, 'signed out everywhere else');
  assert.deepEqual([await tryPass(key), await tryPass(other)], [401, 200]);
  // Five wrong ones in a row and nothing more is taken for a while, not even the right one. Google still works.
  for (let k = 0; k < 5; k++) assert.equal(await tryPass(key), 401);
  assert.equal(await tryPass(other), 429);
  await e.login();
  assert.equal((await e.api('me')).user.name, 'Em');
  // The owner's page wants Google.
  const own = await new Player('admin').login(), ownId = await mailId('admin@dev.test');
  await own.api('password', { key: await passKey(ownId, 'dài đủ tám') });
  const away = new Player('admin');
  await away.api('login', { mail: ownId, key: await passKey(ownId, 'dài đủ tám') });
  assert.equal((await away.api('me')).user.admin, false);
  await away.api('admin/bans');
  assert.equal(away.status, 403);

  /* The owner */
  const boss = await new Player('admin').login();
  assert.deepEqual([(await boss.api('me')).user.admin, (await a.api('me')).user.admin], [true, false]);
  await a.api('admin/bans');
  assert.equal(a.status, 403);
  await a.api('admin/bans', { game: 'xep-mau', ban: ['card:skip'] });
  assert.equal(a.status, 403);
  const { cards } = await boss.api('admin/bans');
  assert.ok(cards['xep-mau'].includes('card:+4') && cards['ma-soi'].includes('role:seer') && cards['mien-tay'].includes('char:ba-rau'));
  assert.deepEqual((await boss.api('admin/bans', { game: 'xep-mau', ban: ['card:+4', 'card:skip', 'nonsense', 'role:seer'] })).bans['xep-mau'].sort(), ['card:+4', 'card:skip']);
  await boss.api('admin/bans', { game: 'xep-mau', ban: cards['xep-mau'] });
  assert.equal(boss.status, 400, 'a game must stay playable');
  assert.equal((await guest.api('me')).bans['xep-mau'].length, 2);

  /* The queue: three wait, the fourth makes the match, the fifth stays */
  for (const p of [a, b, c]) await p.find('xep-mau');
  assert.deepEqual((({ n, min, max, elo }) => [n, min, max, elo])(await a.next((m) => m.t === 'queue' && m.n === 3)), [3, 4, 4, 1000]);
  await e.find('ham-nguc');
  await wait(300);
  assert.ok(!a.got.some(is('match')), 'another game does not count');
  e.ws.close();
  // A second tab takes the first one's place.
  const twin = Object.assign(new Player('An'), { cookie: a.cookie });
  await twin.find('xep-mau');

  await until(() => a.closed === 4000, 'the old tab');
  await d.find('xep-mau');
  a.got = twin.got;
  const four = [a, b, c, d];
  await Promise.all(four.slice(0, 3).map((p) => p.enter()));
  assert.equal(new Set(four.slice(0, 3).map((p) => p.code)).size, 1);
  assert.equal(a.code.length, 8);
  const lobby = await a.state((m) => m.room.players.filter((p) => p.online).length === 3);
  assert.deepEqual([lobby.view, lobby.room.host, lobby.room.rank.over], [null, null, false], 'no game before all four are here');
  // Nobody else gets in, and nobody is host.
  const spy = new Player('Spy');
  await spy.open('/ws/' + a.code);
  spy.send({ t: 'join', name: 'Spy', token: 'spyspyspyspyspyspy12' });
  assert.equal((await spy.next(is('gone'))).rank, 'xep-mau');
  for (const m of [{ t: 'start' }, { t: 'opts', opts: { bots: 5 } }, { t: 'lobby' }, { t: 'kick', id: b.id }]) a.send(m);
  await wait(200);
  await d.enter();
  const { view, room } = await a.state((m) => m.view);
  assert.deepEqual([view.ps.length, view.ps.some((p) => p.bot), room.players.every((p) => p.elo === 1000)], [4, false, true]);
  assert.ok(view.until > Date.now() && !view.hand.some((x) => ['skip', '+4'].includes(x.v)));

  // Queueing again leads back to the running match.
  await e.find('xep-mau');
  const back = Object.assign(new Player('Binh'), { cookie: b.cookie });
  await back.find('xep-mau');
  const m1 = await back.next(is('match'));
  assert.deepEqual([m1.back, m1.code, m1.token], [true, b.code, b.token]);

  /* Walking out: one by the button, one from the front page, one by staying offline */
  b.send({ t: 'leave' });
  const bye = await b.next(is('gone'));
  assert.equal(bye.msg.p[0], -20);
  await until(async () => (await b.elo('xep-mau'))?.elo === 980, "Binh's points");
  await b.open('/ws/' + a.code);
  b.send({ t: 'join', token: b.token });
  assert.ok(await b.next(is('gone')), 'no way back in');
  assert.partialDeepStrictEqual(await c.api('room/' + a.code), { open: true, at: null, rank: true });
  await c.api('room/' + a.code, { token: 'wrong' });
  await c.api('room/' + a.code, { token: c.token });
  await c.next(is('gone'));
  const two = await a.state((m) => m.room.players.filter((p) => p.left).length === 2);
  assert.deepEqual([two.room.rank.over, two.view.phase, two.view.ps.filter((p) => p.out).length], [false, 'play', 2]);
  d.ws.close();
  await a.state((m) => m.room.players.some((p) => p.id === d.id && !p.online));
  await fetch(`${base}/away/${a.code}?ms=60000`);
  await wait(300);
  assert.ok(!a.got.some((m) => m.room?.rank.over), 'a minute is forgiven');
  await fetch(`${base}/begun/${a.code}?ms=100000`);
  await fetch(`${base}/away/${a.code}?ms=61000`);
  const done = await a.state((m) => m.room.rank.over), mine = done.room.players.find((p) => p.id === a.id);
  assert.deepEqual([mine.won, mine.d, done.view.phase], [true, 24, 'over']);
  await until(async () => (await a.elo('xep-mau'))?.elo === 1024, "An's points");
  assert.deepEqual(await a.elo('xep-mau'), { elo: 1024, games: 1, wins: 1, peak: 1024, sgames: 1 });
  assert.deepEqual(await d.elo('xep-mau'), { elo: 980, games: 1, wins: 0, peak: 980, sgames: 1 });
  // Coins only for the one who stayed; the season counts the match for everybody, at its best rating.
  assert.equal((await a.next(is('coins'))).coins, 20);
  const pays = await (await fetch(`${base}/ask`, { method: 'POST', body: 'SELECT u.name, p.coins, p.won FROM pays p JOIN users u ON u.id = p.user' })).json();
  assert.deepEqual(pays, [{ name: 'An', coins: 20, won: 1 }], 'whoever walks out earns nothing');
  const best = await (await fetch(`${base}/ask`, { method: 'POST', body: "SELECT u.name, r.peak, r.sgames, r.swins FROM ratings r JOIN users u ON u.id = r.user WHERE u.name IN ('An', 'Binh') ORDER BY u.name" })).json();
  assert.deepEqual(best, [{ name: 'An', peak: 1024, sgames: 1, swins: 1 }, { name: 'Binh', peak: 980, sgames: 1, swins: 0 }]);
  const top = (await a.api('top?game=xep-mau')).map((p) => [p.name, p.elo]);
  assert.deepEqual([top[0], top.slice(1).sort()], [['An', 1024], [['Binh', 980], ['Chi', 980], ['Dung', 980]]]);
  const [h] = await b.api('history');
  assert.deepEqual([h.game, h.won, h.delta], ['xep-mau', -1, -20]);
  // Leaving a finished match costs nothing more, and the queue is open again.
  a.send({ t: 'leave' });
  await a.next(is('gone'));
  assert.equal((await a.elo('xep-mau')).elo, 1024);

  /* A match that never starts: somebody does not come */
  for (const p of [a, b, c]) await p.find('xep-mau'); // Em is still waiting
  await Promise.all([a, b, c].map((p) => p.enter()));
  await fetch(`${base}/late/${a.code}?ms=31000`);
  const off = await a.next(is('gone'));
  assert.deepEqual([off.again, off.rank], [true, 'xep-mau']);
  await wait(300);
  assert.deepEqual([(await a.elo('xep-mau')).games, (await e.api('me')).user.ratings], [1, {}], 'nothing is counted');

  /* ... or walks out before it starts */
  for (const p of [a, b, c, e]) await p.find('xep-mau');
  await Promise.all([a, b].map((p) => p.enter()));
  b.send({ t: 'leave' });
  assert.equal((await a.next(is('gone'))).again, true);
  await until(async () => (await b.elo('xep-mau')).games === 2, 'the second loss');
  assert.equal((await a.elo('xep-mau')).games, 1);
  await until(async () => !(await a.api('room/' + a.code)).open, 'the room to close');

  /* One against one: a queue, a ladder and an Elo of its own, next to the one for full tables */
  const p1 = await new Player('P1').login(), p2 = await new Player('P2').login(), p3 = await new Player('P3').login();
  assert.equal(await p1.find('solo-ma-soi'), null, 'Ma Sói has no such ladder');
  await p3.find('mien-tay');
  await p1.find('solo-mien-tay');
  assert.deepEqual((({ game, n, min, max }) => [game, n, min, max])(await p1.next(is('queue'))), ['solo-mien-tay', 1, 2, 2]);
  await p2.find('solo-mien-tay');
  await Promise.all([p1, p2].map((p) => p.enter()));
  assert.deepEqual([p1.game, p1.ladder, p1.code === p2.code, p3.got.some(is('match'))], ['mien-tay', 'solo-mien-tay', true, false]);
  p3.ws.close();
  const duel = await p1.state((m) => m.view);
  assert.deepEqual([duel.view.ps.length, duel.view.ps.some((p) => p.bot), duel.room.rank.ladder], [2, false, 'solo-mien-tay']);
  await p2.find('mien-tay');
  const busy = await p2.next(is('match'));
  assert.deepEqual([busy.back, busy.ladder], [true, 'solo-mien-tay'], 'one match at a time, whatever the ladder');
  await p2.open('/ws/' + p1.code);
  p2.send({ t: 'join', token: p2.token });
  await p2.next(is('hello'));
  p2.send({ t: 'leave' });
  assert.equal((await p2.next(is('gone'))).rank, 'solo-mien-tay');
  await p1.state((m) => m.room.rank.over);
  await until(async () => (await p1.elo('solo-mien-tay'))?.elo === 1016, 'the points of the duel');
  assert.deepEqual([(await p2.elo('solo-mien-tay')).elo, await p1.elo('mien-tay'), (await p1.api('history'))[0].game], [980, undefined, 'solo-mien-tay']);
  assert.deepEqual([(await p1.api('top?game=solo-mien-tay')).map((p) => p.name), (await p1.api('top?game=mien-tay')).length], [['P1', 'P2'], 0]);
  await p1.api('top?game=solo-ma-soi');
  assert.equal(p1.status, 404);

  /* A friends' room, deleted from the front page by its host and left by a guest */
  const x = await new Player('X').login(), y = await new Player('Y').login();
  // Without an account there are no rooms, neither a new one nor somebody else's.
  await spy.open('/ws/NEWW?game=xep-mau');
  spy.send({ t: 'join', name: 'Spy', token: 's'.repeat(20) });
  assert.equal((await spy.next(is('gone'))).login, true);
  assert.deepEqual(await spy.api('room/NEWW'), { open: false });
  for (const [p, q] of [[x, '?game=xep-mau'], [y, '']]) {
    await p.open('/ws/DELE' + q);
    p.send({ t: 'join', name: p.name, token: p.name.toLowerCase().repeat(20) });
    await p.next(is('hello'));
  }
  assert.partialDeepStrictEqual(await x.api('room/DELE'), { open: true, at: null, rank: false });
  // A room calls people what their account is called, whatever the page says, and follows when that changes.
  await y.api('name', { name: 'Yến' });
  await y.open('/ws/DELE');
  y.send({ t: 'join', name: 'Somebody', token: 'y'.repeat(20) });
  assert.deepEqual((await y.state()).room.players.map((p) => p.name), ['X', 'Yến']);
  await spy.open('/ws/DELE');
  spy.send({ t: 'join', name: 'Spy', token: 's'.repeat(20) });
  assert.equal((await spy.next(is('gone'))).login, true);
  // A seat once taken is kept, also when the session has ended meanwhile.
  y.cookie = '';
  await y.open('/ws/DELE');
  y.send({ t: 'join', token: 'y'.repeat(20) });
  await y.next(is('hello'));
  y.ws.close();
  await x.state((m) => m.room.players.some((p) => !p.online));
  await y.api('room/DELE', { token: 'y'.repeat(20) });
  await x.state((m) => m.room.players.length === 1);
  x.ws.close();
  await wait(300);
  const { at } = await y.api('room/DELE');
  assert.ok(Math.abs(at - Date.now() - 300e3) < 3000, 'five minutes after the host is gone');
  await x.api('room/DELE', { token: 'x'.repeat(20) });
  assert.deepEqual(await x.api('room/DELE'), { open: false });

  /* A deploy in the middle of everything: those who do not come back run out of time all the same */
  for (const p of [a, b, c, d]) await p.find('xep-mau');
  await Promise.all([a, b, c, d].map((p) => p.enter()));
  await a.state((m) => m.view);
  const z = await new Player('Z').login();
  await z.open('/ws/CUTT?game=xep-mau');
  z.send({ t: 'join', name: 'Z', token: 'z'.repeat(20) });
  await z.next(is('hello'));
  await Promise.all([fetch(`${base}/cut/${a.code}`), fetch(`${base}/cut/CUTT`)]);
  await wait(500);
  assert.ok(Math.abs((await z.api('room/CUTT')).at - Date.now() - 300e3) < 3000, 'the host is missed');
  await a.open('/ws/' + a.code);
  a.send({ t: 'join', token: a.token });
  await a.state((m) => m.view);
  await fetch(`${base}/away/${a.code}?ms=121000`);
  const last = await a.state((m) => m.room.rank.over);
  assert.deepEqual([last.room.players.filter((p) => p.left).length, last.room.players.find((p) => p.id === a.id).won], [3, true]);

  await a.api('logout', {});
  assert.equal((await a.api('me')).user, null);
  console.log('OK: accounts, bans, queue, ranked rooms, walking out, deleting rooms');
} finally {
  await worker.dispose();
}
process.exit();
