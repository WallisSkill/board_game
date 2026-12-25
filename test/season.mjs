// Seasons, coins, quests and the shop in the real runtime (workerd with a local database): presents are handed out once,
// coins only for real games and never twice, nothing is bought without paying or worn without owning it.
// Run: node test/season.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { unstable_startWorker } from 'wrangler';
import { CAP, WIN, PLAY, SHORTEST, QUESTS, questsOf, progress, dayOf, dayEnd, fade } from '../public/quests.js';
import { SALE, RANKED, TINT, TINTS, tintable, tintOf, item, atTable } from '../public/cosmetics.js';
import { flying } from '../public/figures.js';
import { DAYS, RANKS, TOP, CROWD, TITLES } from '../public/season-rules.js';

/* ---------- The rules by themselves ---------- */
for (let d = 20000; d < 20100; d++) {
  const q = questsOf(d);
  assert.equal(q.length, 3);
  assert.equal(new Set(q.map((x) => x.game)).size, 3, 'three quests, not two about one game');
  assert.ok(q.every((x) => !progress(x, [])));
}
for (const q of QUESTS) assert.ok(q.text && q.coins > 0 && q.need > 0);
assert.equal(dayOf(Date.UTC(2026, 0, 1, 16, 59)) + 1, dayOf(Date.UTC(2026, 0, 1, 17, 0)), 'midnight in Vietnam');
assert.equal(dayOf(dayEnd(20000)), 20001);
for (const id of SALE) { const x = item(id); assert.ok(x.id === id && x.name && x.price > 0 && x.slot, id); }
for (const bad of ['', null, 'frame', 'frame:nope', 'badge:s1:coup:tin', 'title:s1:coup:4', 'frame:s0:gold', 'badge:s1:coup:gold:x', '__proto__', 'frame:constructor']) assert.equal(item(bad), null, String(bad));
assert.equal(item('title:s3:coup:1').name, TITLES.coup[0]);
assert.ok(!item('frame:s1:gold').price && !item('badge:s1:coup:gem').price);
// The effects of the ranks: one for every rank from Bronze up, in order, and none of them for sale.
assert.deepEqual(RANKED.map((x) => x.rank), [...RANKS.slice(1), TOP].map((r) => r[1]));
assert.ok(RANKED.at(-1).top && RANKED.slice(0, -1).every((x) => !x.top) && item(RANKED.at(-1).id).top);
assert.ok(item(`frame:s2:${TOP[1]}`) && item(`badge:s2:coup:${TOP[1]}`) && TOP[0] > RANKS.at(-1)[0]);
for (const x of RANKED) { const y = item(x.id); assert.ok(y.kind === 'fx' && y.slot === 'fx' && y.rank === x.rank && y.min === x.min && y.name && !y.price && !SALE.includes(x.id), x.id); }
// Everything on sale has a look, and the dearer it is the more of one; 40 to 50 things on every shelf, and fewer where every one of
// them was painted by hand or is for two games alone.
globalThis.matchMedia ??= () => ({ matches: false });
const { knows, NAMES: WAYS } = await import('../public/wrath.js');
const { backOf, feltOf, clothOf, frameOf } = await import('../public/wear-art.js'), { MOTIFS } = await import('../public/motifs.js'), { SCENES } = await import('../public/fx-scenes.js'), { picsOf } = await import('../public/figures.js');
const looks = new Set(), shelves = {};
for (const x of SALE.map(item)) {
  (shelves[x.kind] ||= []).push(x);
  const look = x.kind === 'back' ? backOf(x) : x.kind === 'felt' ? feltOf(x) : x.kind === 'frame' ? frameOf(x) : x.kind === 'fx' || x.kind === 'skin' || x.kind === 'house' ? x.look : x.art;
  assert.ok(look && !/undefined|NaN|'/.test(look), `${x.id}: ${look.slice(0, 200)}`); // ' would end the style attribute it stands in
  for (const c of look.replace(/url\("[^"]*"\)/g, '').match(/#[0-9a-f]+/gi) || []) assert.ok([4, 7, 9].includes(c.length), `${x.id}: ${c}`);
  if (x.kind === 'fx') { const S = SCENES[x.look]; assert.ok(S && S.dur >= 4 && S.dur <= 9 && S.still > 0 && S.still < S.dur, x.id); for (const m of S.needs || []) assert.ok(typeof m === 'string' ? existsSync(`public/art/fx/${m}.webp`) : m[0] in MOTIFS, `${x.id}: ${typeof m === 'string' ? m : m[0]}`); if (S.clip) for (const e of ['webm', 'mp4']) assert.ok(existsSync(`public/art/fx/${S.clip.name}.${e}`), `${x.id}: ${S.clip.name}.${e}`); } // a name alone is a painting; a film comes in both kinds
  if (x.kind === 'hi') assert.ok(x.art in MOTIFS, x.id);
  if (x.kind === 'skin' || x.kind === 'house') { assert.match(x.art, /^#[0-9a-f]{6}$/, x.id); assert.equal(x.slot, `${x.kind}:${x.game}`); for (const f of picsOf(x)) assert.ok(existsSync('public' + f), `${x.id}: ${f}`); } // each is painted
  if (x.ways && x.kind !== 'skin') { for (const w of x.ways) { assert.ok(knows(x, w), `${x.id}: ${w}`); if (x.level > 6) assert.ok(WAYS[x.kind][w], `${x.id}: ${w} has a name`); } assert.match(x.glow, /^#[0-9a-f]{6} #[0-9a-f]{6}$/); }
  if (x.kind === 'step') for (const n of x.art.split('|')[0].split(' ')) assert.ok(n[0] === '@' ? existsSync(`public${flying(n.slice(1))}`) : n in MOTIFS, `${x.id}: ${n}`);
  if (x.kind === 'felt') assert.ok(clothOf(x) !== look && !/undefined|NaN|'/.test(clothOf(x)), x.id);
  if (x.kind !== 'hi') assert.ok(!looks.has(look), `${x.id} looks like another`);
  looks.add(look);
}
// Each rank has a scene of its own, and the higher the rank the longer it lasts.
for (const x of RANKED) { const S = SCENES[x.look]; assert.ok(S && S.dur >= 4 && S.dur <= 9 && S.still > 0 && S.still < S.dur, x.id); assert.ok(!SALE.includes(x.id)); for (const m of S.needs || []) assert.ok(m[0] in MOTIFS, `${x.id}: ${m[0]}`); }
assert.ok(RANKED.every((x, i) => !i || SCENES[x.look].dur > SCENES[RANKED[i - 1].look].dur), 'the higher, the greater');
for (const [kind, list] of Object.entries(shelves)) {
  const [least, most] = { skin: [16, 60], house: [10, 60], step: [12, 60] }[kind] || [40, 60];
  assert.ok(list.length >= least && list.length <= most, `${kind}: ${list.length}`);
  assert.ok([1, 2, 3, 4, 5].every((l) => list.some((x) => x.level === l)), `${kind}: something of every level`);
  for (let l = 1; l < 5; l++) assert.ok(Math.max(...list.filter((x) => x.level === l).map((x) => x.price)) < Math.min(...list.filter((x) => x.level === l + 1).map((x) => x.price)), `${kind} ${l}`);
}
// The best a day brings, to the cap and with every quest done; the dear things are weeks of that, the first ones a day or two.
const day = CAP + Math.max(...Array.from({ length: 30 }, (_, i) => questsOf(20000 + i).reduce((a, q) => a + q.coins, 0)));
const days = (kind, l) => shelves[kind].filter((x) => x.level === l).map((x) => x.price / day);
for (const kind of ['frame', 'back', 'felt', 'fx', 'skin', 'house', 'step']) {
  assert.ok(Math.max(...days(kind, 3)) < 4, `${kind}: rare things within a few days`);
  assert.ok(Math.min(...days(kind, 4)) >= 7 && Math.max(...days(kind, 4)) <= 21, `${kind}: epic things take one to three weeks`);
  assert.ok(Math.min(...days(kind, 5)) >= 21 && Math.max(...days(kind, 5)) <= 56, `${kind}: legendary things take three to eight weeks`);
}
assert.deepEqual(atTable({ frame: 'a', 'back:coup': 'b', 'back:xep-mau': 'c' }, 'coup'), { frame: 'a', back: 'b' });
assert.deepEqual(atTable({ 'skin:ty-phu': 'a', 'skin:ca-ngua': 'b', 'house:ty-phu': 'c', step: 'd' }, 'ty-phu'), { skin: 'a', house: 'c', step: 'd' });
assert.equal(atTable({ 'skin:ty-phu': 'a', step: 'd' }, 'coup'), null, 'no board, no figures');
assert.deepEqual([atTable({ hi: 'a', tint: '#ff0000' }, 'coup'), atTable({ tint: '#ff0000' }, 'coup')], [{ hi: 'a', tint: '#ff0000' }, null], 'colours go with a greeting');
assert.deepEqual(['hi:chao', 'hi:kiem', 'hi:trum', 'hi:vua', 'skin:ty-phu:be-may'].map((x) => tintable(item(x))), [false, false, true, true, false]);
for (const x of TINTS) assert.ok(x.name && TINT.test(x.c), x.c);
for (const x of ['', 'red', '#FF0000', '#ff0000;', "#ff0000' onload='x", '#ff0000  #00ff00', Array(6).fill('#ff0000').join(' '), '|', '#ff0000|', '|red', '#ff0000|#00ff00|#0000ff', '|' + Array(6).fill('#ff0000').join(' ')]) { assert.ok(!TINT.test(x), x); assert.deepEqual(tintOf(x), [[], []]); }
assert.deepEqual(['#ff0000', '#ff0000 #00ff00|#0000ff', '|#0000ff #ffffff', undefined].map(tintOf), [[['#ff0000'], []], [['#ff0000', '#00ff00'], ['#0000ff']], [[], ['#0000ff', '#ffffff']], [[], []]]);

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const post = async (path, body) => (await fetch(base + path, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }));
const ask = async (sql) => (await post('/ask', sql)).json();

class Player {
  constructor(name) { Object.assign(this, { name, got: [] }); }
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
  bag = () => this.api('bag');
  async join(code, game) {
    const ws = (this.ws = new WebSocket(`${base.replace('http', 'ws')}/ws/${code}${game ? '?game=' + game : ''}`, { headers: { Cookie: this.cookie || '' } }));
    this.got = [];
    ws.onmessage = (e) => this.got.push(JSON.parse(e.data));
    await new Promise((ok, no) => ((ws.onopen = ok), (ws.onerror = no)));
    this.send({ t: 'join', token: (this.name.toLowerCase() + 'x'.repeat(20)).slice(0, 20) });
    this.id = (await this.next((m) => m.t === 'hello')).id;
    return this;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  async next(f, what = 'a message') {
    for (const end = Date.now() + 6000; Date.now() < end; await wait(30)) {
      const i = this.got.findIndex(f);
      if (i >= 0) return this.got.splice(0, i + 1).at(-1);
    }
    throw new Error(`${this.name} waited in vain for ${what}: ${JSON.stringify(this.got).slice(0, 300)}`);
  }
}
const says = (x) => x.err?.$ || x.err;

try {
  const sql = readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n');
  assert.equal((await post('/sql', sql)).status, 200);
  const guest = new Player('Guest');
  for (const [path, body] of [['bag'], ['buy', { item: 'hi:chao' }], ['wear', { slot: 'frame', item: null }]]) { await guest.api(path, body); assert.equal(guest.status, 401, path); }
  const P = await Promise.all(['An', 'Binh', 'Chi', 'Dung', 'Em', 'Giang'].map((n) => new Player(n).login()));
  const [a, b, c, d, e, f] = P;
  const name = (uid) => P.find((p) => p.uid === uid)?.name;
  // What somebody owns apart from the effects of the ranks, and those by rank.
  const plain = (list) => list.filter((x) => !RANKED.some((r) => r.id === x)).sort(), ranks = (list) => RANKED.filter((x) => list.includes(x.id)).map((x) => x.rank);

  /* ---------- A season ends ---------- */
  const first = (await guest.api('me')).season;
  assert.equal(first.n, 1);
  assert.ok(Math.abs(first.until - Date.now() - DAYS * 864e5) < 60e3);
  // [who, ladder, elo now, best this season, matches this season, wins]
  const rows = [
    [a, 'coup', 1100, 1260, 3, 3], [a, 'solo-coup.inq', 990, 1010, 2, 1], // five matches on two ladders; platinum on the better one
    [b, 'coup.reform', 1450, 1450, 9, 8],
    [c, 'solo-coup', 700, 1001, 6, 1],
    [d, 'coup', 880, 890, 5, 0],
    [e, 'coup', 1300, 1390, 4, 4], // one match too few
    [f, 'xep-mau', 1120, 1120, 5, 4], // alone: a present, but no title
    [a, 'mien-tay', 1201, null, 0, 0], // from earlier; not played this season
  ];
  for (const [p, l, elo, peak, n, w] of rows) await post('/sql', `INSERT INTO ratings (user, game, elo, games, wins, peak, sgames, swins) VALUES ('${p.uid}', '${l}', ${elo}, 20, 10, ${peak ?? 'NULL'}, ${n}, ${w})`);
  const live = await guest.api('season?game=coup');
  assert.deepEqual(live.now.map((r) => [r.name, r.elo, r.title]), [['Binh', 1450, 1], ['An', 1260, 0], ['Chi', 1001, 0], ['Dung', 890, 0]], 'four people: one title');
  assert.deepEqual(live.last, []);
  await guest.api('season?game=nope');
  assert.equal(guest.status, 404);

  // Many at once, and again later: one of them does it.
  const tries = await Promise.all(Array.from({ length: 6 }, async () => (await fetch(`${base}/close?n=1`)).json()));
  assert.equal(tries.filter((x) => x === true).length, 1, JSON.stringify(tries));
  assert.equal(tries.filter((x) => x === false).length, 5);
  assert.equal(await (await fetch(`${base}/close?n=1`)).json(), false);
  const past = await ask('SELECT * FROM season_ranks ORDER BY game, place');
  assert.deepEqual(past.map((r) => [r.game, r.place, name(r.user), r.ladder, r.tier, r.coins, r.title]), [
    ['coup', 1, 'Binh', 'coup.reform', 'gem', 600, 1], ['coup', 2, 'An', 'coup', 'plat', 400, 0], ['coup', 3, 'Chi', 'solo-coup', 'silver', 150, 0], ['coup', 4, 'Dung', 'coup', 'iron', 50, 0],
    ['xep-mau', 1, 'Giang', 'xep-mau', 'gold', 250, 0],
  ]);
  assert.deepEqual((await ask('SELECT name, coins FROM users ORDER BY name')).map((r) => [r.name, r.coins]), [['An', 400], ['Binh', 600], ['Chi', 150], ['Dung', 50], ['Em', 0], ['Giang', 250]]);
  const bag = await b.bag();
  assert.deepEqual(plain(bag.owned), ['badge:s1:coup:gem', 'frame:s1:gem', 'title:s1:coup:1']);
  assert.equal(bag.past.length, 1);
  assert.deepEqual(plain((await e.bag()).owned), []);
  // Every rank reached, kept now that the season has forgotten it; a rank's effect asks for no number of matches.
  const reached = await ask('SELECT user, item FROM owned');
  assert.deepEqual(Object.fromEntries(P.map((p) => [p.name, ranks(reached.filter((r) => r.user === p.uid).map((r) => r.item))])), {
    An: ['bronze', 'silver', 'gold', 'plat'], Binh: ['bronze', 'silver', 'gold', 'plat', 'gem'], Chi: ['bronze', 'silver'], Dung: [], Em: ['bronze', 'silver', 'gold', 'plat'], Giang: ['bronze', 'silver', 'gold'],
  });
  const now = Object.fromEntries((await ask('SELECT user, game, elo, peak, sgames FROM ratings')).map((r) => [name(r.user) + ' ' + r.game, [r.elo, r.peak, r.sgames]]));
  assert.deepEqual(now['Binh coup.reform'], [1225, null, 0]);
  assert.deepEqual(now['Chi solo-coup'], [850, null, 0]);
  assert.deepEqual(now['An mien-tay'], [1100, null, 0], 'every ladder moves');
  assert.equal((await guest.api('me')).season.n, 2);
  assert.deepEqual((await guest.api('season?game=coup&x=2')).last.map((r) => r.name), ['Binh', 'An', 'Chi', 'Dung']);

  // The end comes by itself when somebody opens the page, however many do, and the next is a whole season again.
  await post('/sql', 'UPDATE seasons SET until = 5 WHERE n = 2');
  const all = await Promise.all(P.map((p) => p.api('me')));
  assert.ok(all.every((x) => x.season.n === 3 && x.season.until > Date.now() + (DAYS - 1) * 864e5), JSON.stringify(all.map((x) => x.season)));
  assert.equal((await ask('SELECT COUNT(*) AS n FROM season_ranks'))[0].n, 5, 'nobody played in it, nobody gets anything');

  /* ---------- Coins ---------- */
  await post('/sql', 'UPDATE users SET coins = 0');
  const at = Date.now(), day = dayOf(at), quests = new Set(questsOf(day).map((q) => q.id));
  const game = (match, list, all = list.map(([p]) => p), g = 'ma-soi', when = at) => post('/pay', { match, game: g, at: when, all: all.map((p) => p.uid), list: list.map(([p, won, did]) => ({ uid: p.uid, won, did })) }).then((r) => r.json());
  const one = await game('m1', [[a, 1], [b, 0]]);
  assert.deepEqual([one[a.uid].coins, one[b.uid].coins], [WIN, PLAY]);
  // The same match again, also many times at once: nothing.
  assert.deepEqual(await game('m1', [[a, 1], [b, 0]]), {});
  const twice = await Promise.all(Array.from({ length: 5 }, () => game('m2', [[a, 0], [b, 1]])));
  assert.equal(twice.filter((x) => x[a.uid]).length, 1);
  // The same company over and over brings less and less, then nothing; a new face makes it whole again.
  const got = [];
  for (let i = 3; i <= 14; i++) got.push((await game('m' + i, [[a, 1], [b, 0]]))[a.uid].coins);
  const want = [];
  for (let met = 2, sum = WIN + PLAY; want.length < 12; met++) { const x = Math.min(CAP - sum, Math.round(WIN * fade(met))); want.push(x); sum += x; }
  assert.deepEqual(got, want);
  assert.equal(got.at(-1), 0);
  assert.equal((await game('n0', [[b, 1], [a, 0]]))[b.uid].coins, 0);
  const fresh = await game('n1', [[b, 1], [a, 0], [c, 0]]);
  assert.equal(fresh[b.uid].coins, WIN, 'somebody new at the table');
  // The limit of the day, and that it is over the next.
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += (await game('d' + i, [[d, 1], [[a, b, c, e, f][i % 5], 0]]))[d.uid].coins;
  assert.equal(sum, CAP);
  assert.equal((await d.bag()).earned, CAP);
  assert.equal((await game('e1', [[d, 1], [a, 0]], undefined, 'ma-soi', at + 864e5))[d.uid].coins, WIN);
  // What is in the purse is what was handed out.
  for (const r of await ask('SELECT name, coins, (SELECT SUM(p.coins + p.bonus) FROM pays p WHERE p.user = users.id) AS paid FROM users')) assert.equal(r.coins, r.paid ?? 0, r.name);

  /* ---------- Quests ---------- */
  const [any, win, did] = questsOf(day);
  const q1 = await game('q1', [[f, 1, did.did && { [did.did]: did.need }], [e, 0]], undefined, did.game);
  assert.ok(q1[f.uid].quests.includes(did.id) && !q1[e.uid].quests.includes(did.id));
  const q2 = await game('q2', [[f, 1], [e, 0]], undefined, win.game);
  assert.ok(q2[f.uid].quests.includes(win.id));
  const done = (await f.bag()).quests;
  for (const q of done) assert.ok(quests.has(q.id));
  assert.ok(done.find((q) => q.id === did.id).n === did.need && done.find((q) => q.id === win.id).n === win.need);
  const q3 = await game('q3', [[f, 1, did.did && { [did.did]: 99 }], [e, 0]], undefined, did.game);
  assert.ok(!q3[f.uid].quests.includes(did.id), 'a quest pays once');

  /* ---------- The shop ---------- */
  await post('/sql', "UPDATE users SET coins = 400 WHERE name = 'An'");
  const errs = async (p, path, body, re) => { const x = await p.api(path, body); assert.equal(p.status, 400, JSON.stringify(x)); assert.match(says(x), re); };
  await errs(a, 'buy', { item: 'frame:ngan-ha' }, /chưa đủ xu/);
  for (const x of ['frame:s1:gem', 'title:s1:coup:1', 'badge:s1:coup:gem', 'frame:nope', null, { x: 1 }, '__proto__']) await errs(a, 'buy', { item: x }, /không bán/);
  await errs(a, 'wear', { slot: 'frame', item: 'frame:la' }, /chưa có món này/);
  await errs(a, 'wear', { slot: 'title', item: 'title:s1:coup:1' }, /chưa có món này/);
  assert.deepEqual(plain((await a.bag()).owned), ['badge:s1:coup:plat', 'frame:s1:plat']);
  // Pressed many times at once: bought once, paid once.
  await Promise.all(Array.from({ length: 5 }, () => a.api('buy', { item: 'frame:la' })));
  let mine = await a.bag();
  assert.equal(mine.coins, 400 - item('frame:la').price);
  assert.ok(mine.owned.includes('frame:la'));
  // Two different things at once, with coins for one.
  await post('/sql', `UPDATE users SET coins = ${item('hi:that').price + 10} WHERE name = 'An'`);
  await Promise.all(['hi:tra', 'hi:that'].map((x) => a.api('buy', { item: x })));
  mine = await a.bag();
  assert.equal(mine.owned.filter((x) => x.startsWith('hi:')).length, 1);
  const hi = mine.owned.find((x) => x.startsWith('hi:'));
  assert.equal(mine.coins, item('hi:that').price + 10 - item(hi).price);
  assert.deepEqual((await a.api('wear', { slot: 'frame', item: 'frame:la' })).wear, { frame: 'frame:la' });
  assert.deepEqual((await a.api('wear', { slot: 'back:coup', item: hi })).wear, { frame: 'frame:la', hi }, 'the slot is the item’s own');
  await post('/sql', `INSERT INTO owned (user, item, at) VALUES ('${a.uid}', 'back:coup:an', 1), ('${a.uid}', 'back:xep-mau:set', 1)`);
  await a.api('wear', { slot: 'x', item: 'back:coup:an' });
  // A figure for each board, side by side, and off again.
  await post('/sql', `INSERT INTO owned (user, item, at) VALUES ('${a.uid}', 'skin:ty-phu:hoc-tro', 1), ('${a.uid}', 'skin:ca-ngua:cao-boi', 1)`);
  await a.api('wear', { item: 'skin:ty-phu:hoc-tro' });
  const both = (await a.api('wear', { item: 'skin:ca-ngua:cao-boi' })).wear;
  assert.deepEqual([both['skin:ty-phu'], both['skin:ca-ngua']], ['skin:ty-phu:hoc-tro', 'skin:ca-ngua:cao-boi']);
  await errs(a, 'wear', { item: 'house:ty-phu:nam' }, /chưa có món này/);
  for (const slot of ['skin:ty-phu', 'skin:ca-ngua']) assert.equal((await a.api('wear', { slot, item: null })).wear[slot], undefined);
  await a.api('wear', { slot: 'x', item: 'back:xep-mau:set' });
  assert.deepEqual((await a.api('wear', { slot: 'frame', item: null })).wear, { hi, 'back:coup': 'back:coup:an', 'back:xep-mau': 'back:xep-mau:set' });
  await errs(a, 'wear', { slot: "x') --", item: null }, /lỗi/);
  // The colours of the greeting: only for whoever has one that takes them, one to five, nothing else, and off again.
  await errs(a, 'wear', { slot: 'tint', item: '#ff5f6d' }, /Sử thi/);
  await post('/sql', `INSERT INTO owned (user, item, at) VALUES ('${a.uid}', 'hi:trum', 1)`);
  assert.equal((await a.api('wear', { slot: 'tint', item: '#ff5f6d #4fc3ff' })).wear.tint, '#ff5f6d #4fc3ff');
  assert.equal((await a.api('wear', { slot: 'tint', item: '|#ffffff #ffe08a' })).wear.tint, '|#ffffff #ffe08a', 'the words alone');
  for (const item of ['red', "#ff0000' x", 7, '#ff0000 '.repeat(6).trim()]) await errs(a, 'wear', { slot: 'tint', item }, /lỗi/);
  assert.equal((await a.api('wear', { slot: 'tint', item: null })).wear.tint, undefined);
  await a.api('wear', { slot: 'frame', item: 'frame:s1:plat' });
  assert.equal((await a.api('me')).user.wear.frame, 'frame:s1:plat');

  /* ---------- The effects of the ranks ---------- */
  // Given the moment a match takes somebody there, and kept when they fall back.
  const k = await new Player('Khoa').login(), h = await new Player('Hoa').login();
  const result = (match, d) => post('/result', { match, game: 'xep-mau', at: Date.now(), uid: k.uid, won: d > 0 ? 1 : 0, d });
  const has = async (p) => ranks((await ask(`SELECT item FROM owned WHERE user = '${p.uid}'`)).map((r) => r.item));
  assert.deepEqual(await has(k), []);
  await result('r1', 16);
  assert.deepEqual(await has(k), ['bronze', 'silver']);
  await result('r2', 120);
  assert.deepEqual(await has(k), ['bronze', 'silver', 'gold']);
  await result('r3', -400);
  assert.deepEqual(await has(k), ['bronze', 'silver', 'gold'], 'falling back takes nothing away');
  assert.deepEqual((await k.api('wear', { slot: 'fx', item: 'fx:hang-vang' })).wear, { fx: 'fx:hang-vang' });
  await errs(k, 'wear', { slot: 'fx', item: 'fx:hang-bach-kim' }, /chưa có món này/);
  for (const x of RANKED) await errs(k, 'buy', { item: x.id }, /không bán/);
  await errs(d, 'wear', { slot: 'fx', item: 'fx:hang-dong' }, /chưa có món này/);
  // A season long gone counts too: the purse finds it.
  assert.deepEqual(ranks((await h.bag()).owned), []);
  await post('/sql', `INSERT INTO season_ranks (season, game, place, user, ladder, elo, games, wins, tier, coins, title) VALUES (1, 'meo-min', 1, '${h.uid}', 'meo-min', 1405, 5, 5, 'gem', 600, 0)`);
  assert.deepEqual(ranks((await h.bag()).owned), ['bronze', 'silver', 'gold', 'plat', 'gem']);
  assert.deepEqual((await h.api('wear', { slot: 'fx', item: 'fx:hang-kim-cuong' })).wear, { fx: 'fx:hang-kim-cuong' });

  // The highest is not a rating: first place in a game with enough people in it, from TOP[0] on. It comes while the season
  // lasts and stays when somebody overtakes; at the end it is the rank of the season.
  const four = await Promise.all(['Phong', 'Quý', 'Sơn', 'Tú'].map((n) => new Player(n).login())), [p1, p2, p3, p4] = four;
  assert.equal(CROWD[0], 4);
  for (const [i, p] of four.entries()) await post('/sql', `INSERT INTO ratings (user, game, elo, games, wins, peak, sgames, swins) VALUES ('${p.uid}', 'mien-tay', ${[2050, 1990, 1500, 1200][i]}, 9, 5, ${[2050, 2010, 1500, 1200][i]}, ${i === 3 ? 4 : 6}, 3)`);
  const play = (p, match, d) => post('/result', { match, game: 'mien-tay', at: Date.now(), uid: p.uid, won: d > 0 ? 1 : 0, d });
  await play(p1, 't1', 5);
  assert.deepEqual(await has(p1), ['bronze', 'silver', 'gold', 'plat', 'gem', 'master', 'legend'], 'three people are too few to name a first');
  await play(p4, 't2', -5);
  assert.deepEqual(await has(p1), ['bronze', 'silver', 'gold', 'plat', 'gem', 'master', 'legend', 'heaven']);
  assert.deepEqual(ranks((await p2.bag()).owned), ['bronze', 'silver', 'gold', 'plat', 'gem', 'master', 'legend'], 'over 2000, but second');
  await errs(p2, 'wear', { slot: 'fx', item: 'fx:hang-thien-ha' }, /chưa có món này/);
  assert.deepEqual((await p1.api('wear', { slot: 'fx', item: 'fx:hang-thien-ha' })).wear, { fx: 'fx:hang-thien-ha' });
  const nowN = (await guest.api('me')).season.n;
  assert.equal(await (await fetch(`${base}/close?n=${nowN}`)).json(), true);
  const ends = await ask(`SELECT user, place, tier, coins FROM season_ranks WHERE season = ${nowN} AND game = 'mien-tay' ORDER BY place`);
  assert.deepEqual(ends.map((r) => [r.place, r.tier, r.coins]), [[1, TOP[1], TOP[2]], [2, 'legend', 1300], [3, 'gem', 600], [4, 'gold', 250]]);
  const won = (await p1.bag()).owned;
  assert.ok(won.includes(`frame:s${nowN}:${TOP[1]}`) && won.includes(`badge:s${nowN}:mien-tay:${TOP[1]}`), JSON.stringify(won));
  assert.ok((await p2.bag()).owned.includes(`frame:s${nowN}:legend`));

  /* ---------- The owner gives and takes coins ---------- */
  const boss = await new Player('admin').login();
  for (const [p, status] of [[guest, 401], [a, 403]]) for (const body of [undefined, { k: 'AAAAAAA', add: 5 }]) { await p.api('admin/coins', body); assert.equal(p.status, status); }
  let found = await boss.api('admin/coins?q=an');
  const an = found.list.find((x) => x.name === 'An');
  assert.ok(an && !found.list.some((x) => x.name === 'Binh') && !JSON.stringify(found).includes(a.uid));
  assert.deepEqual((await boss.api('admin/coins?q=' + an.k.toLowerCase())).list.map((x) => x.name), ['An'], 'by code');
  assert.ok((await boss.api('admin/coins')).list.length >= 7);
  assert.equal((await boss.api("admin/coins?q=%25'")).list.length, 0);
  assert.equal((await boss.api('admin/coins', { k: an.k, add: 250 })).coins, an.coins + 250);
  assert.equal((await boss.api('admin/coins', { k: an.k, add: -50 })).coins, an.coins + 200);
  assert.equal((await a.bag()).coins, an.coins + 200);
  await errs(boss, 'admin/coins', { k: an.k, add: -(an.coins + 201) }, /chỉ còn/);
  for (const add of [0, 1.5, '5', null, 1e9, undefined]) await errs(boss, 'admin/coins', { k: an.k, add }, /số nguyên/);
  await errs(boss, 'admin/coins', { k: 'ZZZZZZZ', add: 5 }, /Không tìm thấy/);
  found = await boss.api('admin/coins');
  assert.deepEqual(found.log.map((x) => [x.name, x.coins]), [['An', -50], ['An', 250]], 'what was refused leaves no trace');

  /* ---------- In a room ---------- */
  await post('/sql', 'DELETE FROM pays');
  await post('/sql', 'UPDATE users SET coins = 0');
  const finish = async (code, ms, seat) => (await fetch(`${base}/finish/${code}?ms=${ms}&seat=${seat}`)).json();
  const coins = async () => Object.fromEntries((await ask('SELECT name, coins FROM users')).map((r) => [r.name, r.coins]));
  await a.join('SHOP', 'xep-mau');
  await b.join('SHOP');
  await c.join('SHOP');
  let s = await b.next((m) => m.t === 'state' && m.room.players.length === 3, 'three in the lobby');
  assert.deepEqual(s.room.players.find((p) => p.id === a.id).w, { frame: 'frame:s1:plat', hi, back: 'back:xep-mau:set' }, 'the others see what An has on');
  a.send({ t: 'opts', opts: { bots: 0 } });
  const start = async () => { a.send({ t: 'start' }); return b.next((m) => m.t === 'state' && m.view, 'the game'); };
  s = await start();
  const seat = (p, st) => st.room.players.find((x) => x.id === p.id).i;
  assert.deepEqual([a, b, c].map((p) => seat(p, s)).sort(), [0, 1, 2]);
  // Chi gets up in the middle and earns nothing; the other two do.
  c.send({ t: 'leave' });
  s = await b.next((m) => m.t === 'state' && m.room.players.length === 2);
  await finish('SHOP', SHORTEST, seat(a, s));
  const paid = await a.next((m) => m.t === 'coins', 'coins');
  assert.equal(paid.coins, WIN);
  assert.equal((await b.next((m) => m.t === 'coins')).coins, PLAY);
  // The room goes on saving itself, sleeping and waking: nothing more comes.
  a.send({ t: 'host', id: a.id });
  await fetch(`${base}/age/SHOP?ms=0`);
  await wait(400);
  let purse = await coins();
  assert.deepEqual([purse.An - paid.bonus, purse.Chi], [WIN, 0]);
  assert.equal((await ask('SELECT COUNT(*) AS n FROM pays'))[0].n, 2);
  // Another game with a restart in the middle of it, as a deploy brings: paid once as well.
  a.send({ t: 'act', a: { k: 'again' } });
  s = await b.next((m) => m.t === 'state' && m.view?.phase === 'play');
  await fetch(`${base}/cut/SHOP`);
  await wait(300);
  await a.join('SHOP');
  await b.join('SHOP');
  await finish('SHOP', SHORTEST, seat(b, s));
  assert.equal((await b.next((m) => m.t === 'coins')).coins, WIN);
  assert.equal((await ask('SELECT COUNT(*) AS n FROM pays'))[0].n, 4);
  // Too short: nothing.
  a.send({ t: 'act', a: { k: 'again' } });
  s = await b.next((m) => m.t === 'state' && m.view?.phase === 'play');
  assert.equal(await finish('SHOP', SHORTEST - 30e3, 0), 0);
  // Alone with the bots: nothing, however long it took.
  await d.join('BOTS', 'xep-mau');
  d.send({ t: 'opts', opts: { bots: 2 } });
  d.send({ t: 'start' });
  await d.next((m) => m.t === 'state' && m.view);
  assert.equal(await finish('BOTS', 10 * SHORTEST, 0), 0);
  // The host stops the game halfway: nobody wins, nobody is paid.
  a.send({ t: 'act', a: { k: 'again' } });
  await b.next((m) => m.t === 'state' && m.view?.phase === 'play');
  a.send({ t: 'lobby' });
  await b.next((m) => m.t === 'state' && !m.view);
  await wait(300);
  assert.equal((await ask('SELECT COUNT(*) AS n FROM pays'))[0].n, 4);

  /* ---------- What others see elsewhere ---------- */
  await post('/sql', `INSERT INTO friends (a, b, ok, at) VALUES ('${a.uid}', '${b.uid}', 1, 1)`);
  await b.api('wear', { slot: 'title', item: 'title:s1:coup:1' });
  const pals = (await a.api('friends')).friends[0], info = await a.api('friends/info?k=' + pals.k);
  assert.deepEqual([info.prizes.sort(), info.w.title], [['badge:s1:coup:gem', 'title:s1:coup:1'], 'title:s1:coup:1']);
  assert.ok(!JSON.stringify(info).includes(b.uid) && !('coins' in info));
  const top = await guest.api('top?game=coup.reform');
  assert.equal(top[0].w.title, 'title:s1:coup:1');
  assert.ok(!JSON.stringify(top).includes(b.uid) && !JSON.stringify(await guest.api('season?game=coup&x=3')).includes(b.uid));

  console.log(`OK: seasons end once, coins come once and within bounds, the shop is honest (${SALE.length} things, ${RANKS.length} ranks)`);
} finally {
  await worker.dispose();
}
process.exit();
