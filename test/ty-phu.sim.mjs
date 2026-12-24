// Plays hundreds of Cờ Tỷ Phú games on both maps with bots and random "human" agents, under every mix of rules. Asserts: every game ends,
// a trade makes no money, nobody is ever below zero, refused actions leave the state
// untouched, and nobody is shown another player's secret goal. Time is faked, so bots and timeouts all run.
// Run: node test/ty-phu.sim.mjs [games]
import * as T from '../public/games/ty-phu.js';
import { mapOf, EVENTS, ROLES, GOALS, SHARES, wealth, YARD } from '../public/ty-phu-data.js';

const GAMES = +(process.argv[2] || 400);
let clock = 1e12;
Date.now = () => clock;
const rnd = (a) => a[Math.floor(Math.random() * a.length)], maybe = (p = 0.5) => Math.random() < p;
const stats = { steps: 0, rejected: 0, broke: 0, left: 0, rounds: [], mins: [], seen: {}, cards: {}, won: {} };
const assert = (ok, msg, g) => {
  if (ok) return;
  const err = new Error(msg);
  err.g = g;
  throw err;
};

function invariants(g) {
  const P = g.pend, { squares: SQUARES, lands: LANDS, top: TOP, at } = mapOf(g);
  for (const [s, x] of Object.entries(g.own)) {
    assert(LANDS.includes(+s) && g.ps[x.o]?.alive, `owner of ${s}`, g);
    assert(x.lv >= 0 && x.lv <= TOP && (!x.lv || (SQUARES[s].k === 'land' && !x.mort)), `building on ${s}`, g);
  }
  for (const p of g.ps) {
    assert(Number.isInteger(p.cash) && p.cash >= 0 && (p.alive || !p.cash), `money of ${p.id}: ${p.cash}`, g);
    assert(Number.isInteger(p.at) && SQUARES[p.at] && p.jail >= 0 && p.jail <= 3 && (!p.jail || p.at === at.jail), 'place', g);
    assert(!p.role === !g.o.roles && (!p.role || Object.hasOwn(ROLES, p.role)), 'role', g);
  }
  assert(Number.isInteger(g.pot) && g.pot >= T.POT, 'pot', g);
  assert(g.fest == null || g.own[g.fest], 'a festival on free land', g);
  assert(g.ms === 0, 'time not counted', g);
  for (const x of Object.values(g.shares || {})) {
    const n = Object.entries(x);
    assert(n.every(([i, k]) => g.ps[i].alive && Number.isInteger(k) && k > 0) && n.reduce((a, [, k]) => a + k, 0) <= SHARES, 'shares', g);
  }
  for (const [k, n] of Object.entries(g.passes || {})) assert(k.split('>').every((i) => g.ps[i].alive) && Number.isInteger(n) && n > 0, 'free stays', g);
  if (g.o.map === 'big' && g.o.scarce) assert(Object.values(g.own).reduce((a, x) => a + x.lv, 0) <= YARD({ ps: g.ps }), 'more houses than there are', g);
  if (g.phase !== 'play') return;
  assert(g.ps[g.turn].alive && g.ps.filter((p) => p.alive).length > 1, 'who plays', g);
  assert(!g.o.rounds || g.round <= g.o.rounds, 'too many rounds', g);
  assert(!P || P.who == null || g.ps[P.who].alive, 'waiting for somebody who is out', g);
  assert(P?.k !== 'buy' || (!g.own[P.sq] && g.ps[P.who].cash >= SQUARES[P.sq].p), 'cannot buy', g);
  assert(Number.isFinite(T.nextTick(g)), 'nothing to wait for', g);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function checkView(g, pid) {
  const v = JSON.parse(JSON.stringify(T.view(g, pid))), i = g.ps.findIndex((p) => p.id === pid);
  assert(v.ps.every((p) => !('goal' in p)) && (v.goal?.k ?? null) === (g.ps[i].alive ? g.ps[i].goal : null), 'goals in view', g);
  assert(!('deck' in v) && !('plan' in (v.pend || {})), 'secrets in view', g);
  assert(v.ps[i].all === wealth(g, i), 'wealth', g);
  // Whatever the others are after, this player is told the same.
  const keep = g.ps.map((p) => p.goal);
  g.ps.forEach((p, j) => j !== i && p.goal && (p.goal = rnd(Object.keys(GOALS))));
  assert(same(JSON.parse(JSON.stringify(T.view(g, pid))), v), 'the goals of others leak', g);
  g.ps.forEach((p, j) => (p.goal = keep[j]));
  return v;
}
const JUNK = (v) => [{ k: 'roll' }, { k: 'buy', yes: true }, { k: 'bid' }, { k: 'bid', n: 'x' }, { k: 'bid', n: 1e9 }, { k: 'build' }, { k: 'build', s: 5 }, { k: 'build', s: 'toString' }, { k: 'sell', s: 3 }, { k: 'pawn', s: -1 }, { k: 'back', s: 99 }, { k: 'fly', s: 99 }, { k: 'fly', s: 8 }, { k: 'fest', s: 0 }, { k: 'settle' }, { k: 'answer' }, { k: 'offer' }, { k: 'offer', t: v.me }, { k: 'offer', t: 0, give: { l: 'ab', n: -5 }, get: { l: [1, 1, 2], n: 'x' } }, { k: 'offer', t: 99, give: { l: [1] } }, { k: 'bail' }, { k: 'bail', card: true }, { k: 'tax' }, { k: 'stock', r: 0, n: 1 }, { k: 'stock', r: 'x', n: 99 }, { k: 'rail', s: 6 }, { k: 'unload', r: 1 }, { k: 'unload', r: '__proto__' }, { k: 'constructor' }, {}];
function human(v) {
  if (maybe(0.05)) return rnd(JUNK(v));
  const P = v.pend, M = mapOf(v), { lands: LANDS, squares: SQUARES } = M, mine = LANDS.filter((s) => v.own[s]?.o === v.me), free = (i) => LANDS.filter((s) => v.own[s]?.o === i && !v.own[s].lv);
  if (!v.ps[v.me].alive) return null;
  if (P?.k === 'bid') return P.by === v.me || P.out.includes(v.me) || maybe(0.4) ? null : maybe() && P.least <= v.ps[v.me].cash ? { k: 'bid', n: P.least + 10 * Math.floor(Math.random() * 3) } : { k: 'drop' };
  if (P) {
    if (P.who !== v.me) return null;
    if (P.k === 'buy') return { k: 'buy', yes: maybe(0.8) };
    if (P.k === 'fest') return { k: 'fest', s: rnd(mine) };
    if (P.k === 'fly') return maybe(0.3) ? { k: 'fly' } : { k: 'fly', s: rnd(SQUARES.map((_, s) => s)) };
    if (P.k === 'deal') return { k: 'answer', yes: maybe() };
    if (P.k === 'tax') return { k: 'tax', part: maybe() };
    if (P.k === 'stock') return maybe(0.2) ? { k: 'stock' } : { k: 'stock', r: rnd(M.regions), n: rnd([1, 2]) };
    if (P.k === 'rail') return maybe(0.3) ? { k: 'rail' } : { k: 'rail', s: rnd(M.rails) };
    return v.ps[v.me].cash >= P.owe ? { k: 'settle' } : maybe(0.5) ? { k: 'scrape' } : maybe(0.2) && v.shares ? { k: 'unload', r: rnd(M.regions) } : maybe(0.9) ? { k: rnd(['sell', 'pawn']), s: rnd(mine) } : { k: 'broke' };
  }
  if (!v.myTurn) return null;
  if (v.ps[v.me].jail && maybe(0.4)) return { k: 'bail', card: v.ps[v.me].bail > 0 };
  if (v.can.build.length && maybe(0.6)) return { k: 'build', s: rnd(v.can.build) };
  if (mine.length && maybe(0.08)) return { k: rnd(['sell', 'pawn', 'back']), s: rnd(mine) };
  if (v.can.offer && maybe(0.1)) {
    const t = rnd(v.ps.map((_, i) => i).filter((i) => i !== v.me && v.ps[i].alive));
    return { k: 'offer', t, give: { l: free(v.me).slice(0, 1), n: rnd([0, 50, 200]), f: rnd([0, 0, 2]) }, get: { l: free(t).slice(0, 2), n: rnd([0, 30]) } };
  }
  return { k: 'roll' };
}
// All the money at the table.
const held = (g) => g.ps.reduce((a, p) => a + p.cash, 0) + g.pot;

function playOne(n) {
  const big = n % 5 > 2, opts = { map: big ? 'big' : 'small', speed: maybe(0.8), stocks: maybe(0.8), scarce: maybe(0.6), seats: big ? 2 + (n % 9) : 2 + (n % 5), rounds: [12, 20, 30, 0][n % 4], auction: maybe(0.8), trade: maybe(0.8), mono: maybe(0.3), news: n % 2 > 0, roles: n % 3 > 0, goals: n % 5 > 1 };
  const humans = 1 + (n % 3), g = T.create(opts, Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'Người ' + i }))), t0 = clock;
  assert(g.ps.length === Math.max(opts.seats, humans), 'seat count', g);
  let steps = 0, seen = 0, away = 0;
  invariants(g);
  while (g.phase === 'play') {
    assert(++steps < 24000, `game ${n} did not end (${JSON.stringify(opts)})`, g);
    for (const p of g.ps) {
      if (p.bot || g.phase !== 'play') continue;
      const v = checkView(g, p.id);
      if (maybe(0.002)) away = clock + 120000;
      if (maybe(0.0006)) { T.gone(g, p.id); stats.left++; invariants(g); continue; }
      const a = away > clock ? null : human(v);
      if (!a) continue;
      const was = JSON.stringify(g), before = held(g);
      try {
        T.act(g, p.id, a);
        // Between players alone nothing is made or lost.
        if (['answer', 'offer', 'drop'].includes(a.k) && g.seq - JSON.parse(was).seq <= 1 && g.phase === 'play' && !g.fx.some((f) => f.seq > JSON.parse(was).seq && ['goal', 'buy', 'news'].includes(f.k))) assert(held(g) === before, `${a.k} made money`, g);
      } catch (e) {
        if (!e.msg) throw Object.assign(e, { g });
        stats.rejected++;
        assert(JSON.stringify(g) === was, `a refused action changed the game: ${JSON.stringify(a)}`, g);
      }
      invariants(g);
    }
    for (const f of g.fx) if (f.seq > seen) {
      if (f.t === 'xe') stats.seen.xe = (stats.seen.xe || 0) + 1;
      stats.seen[f.k] = (stats.seen[f.k] || 0) + 1;
      if (f.k === 'card') stats.cards[f.c] = (stats.cards[f.c] || 0) + 1;
    }
    seen = g.seq;
    if (g.phase !== 'play') break;
    clock += Math.max(50, Math.min(T.nextTick(g), 1500 + Math.random() * 2500));
    T.tick(g);
    invariants(g);
  }
  const alive = g.ps.map((p, i) => i).filter((i) => g.ps[i].alive), won = T.outcome(g);
  assert(g.ps[g.winner].alive && won.every((id) => !g.ps.find((p) => p.id === id).left), 'the winner is out', g);
  if (alive.length > 1 && !g.o.mono) assert(alive.every((i) => wealth(g, i) <= wealth(g, g.winner)), 'somebody else is richer', g);
  for (const p of g.ps) if (!p.bot) checkView(g, p.id);
  stats.broke += g.ps.length - alive.length;
  stats.steps += steps;
  stats.rounds.push(g.round);
  stats.mins.push((clock - t0) / 60000);
}

for (let n = 0; n < GAMES; n++) {
  try {
    playOne(n);
  } catch (e) {
    console.error(`game ${n}:`, e.stack);
    if (e.g) console.error(JSON.stringify({ ...e.g, fx: e.g.fx.slice(-5), log: e.g.log.slice(-8).map(String) }, null, 1).slice(0, 7000));
    process.exit(1);
  }
}
if (GAMES >= 100) {
  for (const c of Object.keys(EVENTS)) if (!stats.cards[c]) { console.error(`the story ${c} never came up`); process.exit(1); }
  for (const k of ['buy', 'build', 'deal', 'goal', 'fest', 'jail', 'out', 'news', 'div', 'xe']) if (!stats.seen[k]) { console.error(`${k} never happened`); process.exit(1); }
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
console.log(`OK: ${GAMES} games, ${stats.steps} steps, ${stats.rejected} refusals, ${mean(stats.rounds).toFixed(1)} rounds and ${mean(stats.mins).toFixed(1)} minutes a game (longest ${Math.max(...stats.mins).toFixed(0)}), ${stats.broke} broke, ${stats.left} people left`);
console.log(stats.seen);
