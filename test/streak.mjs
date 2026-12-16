// Checking in day after day (public/streak.js, src/purse.js), in the real runtime with a local database: a day counts from
// Vietnam's midnight, a day missed ends the streak unless a freeze covers it, the coins of a day come once however many
// games end at the same moment, and the effects of the marks are won, never bought.
// Run: node test/streak.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { unstable_startWorker } from 'wrangler';
import { dayOf } from '../public/quests.js';
import { MARKS, ICE, MOST, coinsOn, checkIn, standing, markOf, nextMark } from '../public/streak.js';
import { SALE, item } from '../public/cosmetics.js';

/* ---------- The rules by themselves ---------- */
const D = 20500;
assert.deepEqual([1, 2, 3, 9, 10, 11, 400].map(coinsOn), [5, 10, 15, 45, 50, 50, 50]);
assert.equal(Math.max(...Array.from({ length: 999 }, (_, i) => coinsOn(i))), MOST);
let st = null;
for (let d = D; d < D + 5; d++) st = checkIn(st, d);
assert.deepEqual(st, { n: 5, best: 5, last: D + 4, ice: 0, iced: false });
assert.equal(checkIn(st, D + 4), null, 'a day counts once');
assert.equal(checkIn(st, D + 2), null, 'a game paid late does not go back in time');
assert.deepEqual(checkIn(st, D + 6), { n: 1, best: 5, last: D + 6, ice: 0, iced: false }, 'a day missed: back to the start');
assert.deepEqual(checkIn({ ...st, ice: 1 }, D + 6), { n: 6, best: 6, last: D + 6, ice: 0, iced: true }, 'a freeze covers one day');
assert.equal(checkIn({ ...st, ice: 1 }, D + 7).n, 1, 'and only one');
assert.deepEqual(standing(st, D + 4), { n: 5, today: true, ice: 0, best: 5 });
assert.equal(standing(st, D + 5).n, 5, 'yesterday in: still alive');
assert.equal(standing(st, D + 6).n, 0, 'the day before yesterday: gone');
assert.equal(standing({ ...st, ice: 1 }, D + 6).n, 5, 'unless a freeze is there');
assert.equal(standing(null, D).n, 0);
// Vietnam's midnight is 17:00 in UTC: 23:59 and 00:01 there are two days of one streak.
const late = Date.UTC(2026, 11, 20, 16, 59), early = Date.UTC(2026, 11, 20, 17, 1);
assert.equal(checkIn(checkIn(null, dayOf(late)), dayOf(early)).n, 2);
assert.equal(checkIn(null, dayOf(Date.UTC(2026, 11, 20, 1))).last, checkIn(null, dayOf(late)).last, 'the same day in Vietnam');
// The marks: each its own effect, none of them for sale, every one of them a scene.
globalThis.matchMedia ??= () => ({ matches: false });
const { SCENES } = await import('../public/fx-scenes.js');
assert.deepEqual(MARKS.map((x) => x.n), [3, 7, 14, 30]);
for (const x of MARKS) {
  const id = `fx:${x.look}`, it = item(id), S = SCENES[x.look];
  assert.ok(it && it.kind === 'fx' && it.slot === 'fx' && it.name && !it.price && !SALE.includes(id), id);
  assert.equal(markOf(id), x);
  assert.ok(S && S.dur >= 4 && S.dur <= 9 && S.still > 0 && S.still < S.dur, id);
}
assert.equal(nextMark(0).n, 3);
assert.equal(nextMark(7).n, 14);
assert.equal(nextMark(30), null);

/* ---------- On the server ---------- */
const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin;
const post = async (path, body) => fetch(base + path, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
const ask = async (sql) => (await post('/ask', sql)).json();
class Player {
  constructor(name) { this.name = name; }
  async api(path, body) {
    const res = await fetch(`${base}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { Cookie: this.cookie || '', ...(body && { Origin: origin, 'Content-Type': 'application/json' }) }, ...(body && { body: JSON.stringify(body) }) });
    const set = res.headers.get('Set-Cookie');
    if (set) this.cookie = set.split(';')[0];
    this.status = res.status;
    return res.json();
  }
  async login() {
    await this.api('login', { dev: this.name, name: this.name });
    this.uid = (await ask(`SELECT id FROM users WHERE name = '${this.name}'`))[0].id;
    return this;
  }
}
const says = (x) => x.err?.$ || x.err;

try {
  const sql = readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n');
  assert.equal((await post('/sql', sql)).status, 200);
  const [a, b, c] = await Promise.all(['An', 'Binh', 'Chi'].map((n) => new Player(n).login()));
  const row = async (p) => (await ask(`SELECT n, best, last, ice FROM streaks WHERE user = '${p.uid}'`))[0];
  const coins = async (p) => (await ask(`SELECT coins FROM users WHERE id = '${p.uid}'`))[0].coins;
  // Games at noon in Vietnam on day `day` (and a minute before and after its midnight).
  const noon = (day) => day * 864e5 - 7 * 3600e3 + 12 * 3600e3;
  let m = 0;
  const game = async (list, at, match = 'g' + m++) => (await post('/pay', { match, game: 'coup', at, all: list.map(([p]) => p.uid), list: list.map(([p, won]) => ({ uid: p.uid, won })) })).json();
  const day0 = dayOf(Date.now()) - 40;
  // What everybody should have: every coin handed out, and what was spent.
  const want = new Map([[a.uid, 0], [b.uid, 0], [c.uid, 0]]), add = (x) => { for (const [uid, r] of Object.entries(x)) want.set(uid, want.get(uid) + r.coins + r.bonus); return x; };

  // Day one: the first game checks in, the second of that day brings no more for the streak.
  let x = add(await game([[a, 1], [b, 0]], noon(day0)));
  assert.deepEqual(x[a.uid].streak, { n: 1, coins: coinsOn(1), iced: false, prize: null });
  assert.ok(x[a.uid].bonus >= coinsOn(1), 'with the quests, if any');
  x = add(await game([[a, 1], [b, 0]], noon(day0) + 3600e3));
  assert.ok(!x[a.uid].streak && !x[b.uid].streak);
  // The same game paid again: nothing at all.
  assert.deepEqual(await game([[a, 1], [b, 0]], noon(day0), 'g0'), {});
  // A minute before midnight and a minute after: two days.
  const midnight = (day0 + 1) * 864e5 - 7 * 3600e3;
  x = add(await game([[c, 1], [b, 0]], midnight - 60e3));
  assert.equal(x[c.uid].streak.n, 1);
  x = add(await game([[c, 1], [b, 0]], midnight + 60e3));
  assert.equal(x[c.uid].streak.n, 2);
  assert.equal(x[b.uid].streak.n, 2, 'Binh played on day one too');
  // Day three: many games end at once, the streak's coins come once.
  const all = await Promise.all(Array.from({ length: 6 }, (_, i) => game([[a, i % 2], [c, 1 - (i % 2)]], noon(day0 + 1) + i)));
  all.forEach(add);
  assert.equal(all.filter((r) => r[a.uid]?.streak).length, 1, JSON.stringify(all.map((r) => r[a.uid])));
  assert.equal((await row(a)).n, 2);
  x = add(await game([[a, 1], [b, 0]], noon(day0 + 2)));
  assert.deepEqual(x[a.uid].streak, { n: 3, coins: coinsOn(3), iced: false, prize: 'moi-lua' });
  assert.equal(x[b.uid].streak.n, 3);
  assert.equal(x[b.uid].streak.prize, 'moi-lua');
  const owned = async (p) => (await ask(`SELECT item FROM owned WHERE user = '${p.uid}'`)).map((r) => r.item);
  assert.deepEqual(await owned(a), ['fx:moi-lua']);
  // What was won can be worn, but never bought.
  assert.deepEqual((await a.api('wear', { slot: 'fx', item: 'fx:moi-lua' })).wear, { fx: 'fx:moi-lua' });
  await a.api('buy', { item: 'fx:bay-nen' });
  assert.equal(a.status, 400);
  await a.api('wear', { slot: 'fx', item: 'fx:bay-nen' });
  assert.equal(a.status, 400);

  // A day missed: back to one; the effect stays, and is not handed out twice.
  x = add(await game([[a, 1], [b, 0]], noon(day0 + 4)));
  assert.equal(x[a.uid].streak.n, 1);
  assert.deepEqual(await row(a), { n: 1, best: 3, last: day0 + 4, ice: 0 });
  for (const d of [5, 6]) add(await game([[a, 1], [b, 0]], noon(day0 + d)));
  assert.equal((await row(a)).n, 3);
  assert.deepEqual(await owned(a), ['fx:moi-lua']);

  // A freeze: bought once, paid once, even when pressed many times at once.
  await post('/sql', `UPDATE users SET coins = ${ICE * 3} WHERE id = '${c.uid}'`);
  want.set(c.uid, ICE * 3);
  const buys = await Promise.all(Array.from({ length: 4 }, () => c.api('streak', { ice: true })));
  assert.equal(buys.filter((r) => r.ice === 1).length >= 1, true);
  assert.equal(await coins(c), ICE * 2);
  want.set(c.uid, ICE * 2);
  assert.match(says(await c.api('streak', { ice: true })), /đóng băng/);
  assert.equal(c.status, 400);
  // Not enough coins: nothing changes.
  await post('/sql', `UPDATE users SET coins = ${ICE - 1} WHERE id = '${b.uid}'`);
  want.set(b.uid, ICE - 1);
  assert.match(says(await b.api('streak', { ice: true })), /chưa đủ xu/);
  assert.equal((await row(b)).ice, 0);
  // Chi's streak, kept over a day missed, and the freeze used up.
  for (const d of [7, 8]) add(await game([[c, 1], [a, 0]], noon(day0 + d)));
  assert.deepEqual(await row(c), { n: 2, best: 2, last: day0 + 8, ice: 1 });
  x = add(await game([[c, 1], [a, 0]], noon(day0 + 10)));
  assert.deepEqual(x[c.uid].streak, { n: 3, coins: coinsOn(3), iced: true, prize: 'moi-lua' });
  assert.equal((await row(c)).ice, 0);
  assert.equal(x[a.uid].streak.n, 1, 'An had no freeze');
  // GET: where they stand today.
  assert.deepEqual(await a.api('streak'), { n: 0, today: false, ice: 0, best: 5 });

  // Thirty days in a row, day ten the first: every mark on the way, the coins of a day never above the most.
  for (let d = 11; d < 40; d++) { x = add(await game([[a, 1], [b, 0]], noon(day0 + d))); assert.ok(x[a.uid].streak.coins <= MOST); }
  assert.equal(x[a.uid].streak.n, 30);
  assert.equal(x[a.uid].streak.prize, 'trang-ram');
  assert.deepEqual((await owned(a)).sort(), MARKS.map((x) => `fx:${x.look}`).sort());
  // Nothing more, nothing less than was handed out and spent.
  for (const p of [a, b, c]) assert.equal(await coins(p), want.get(p.uid), p.name);

  console.log('OK: a streak counts Vietnam’s days, ends on a day missed unless frozen, pays once a day, and its effects are won, not sold');
} finally {
  await worker.dispose();
}
process.exit();
