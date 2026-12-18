// Plays hundreds of Cá Ngựa games with bots and random "human" agents, under every mix of rules. Asserts: every game ends,
// no two horses ever share a square, refused actions leave the state untouched, nobody is shown another player's cards, and
// there is always something to wait for. Time is faked, so bots and timeouts all run.
// Run: node test/ca-ngua.sim.mjs [games]
import * as H from '../public/games/ca-ngua.js';
import { TRICKS, HOLD } from '../public/ca-ngua-cards.js';

const GAMES = +(process.argv[2] || 500);
let clock = 1e12;
Date.now = () => clock;
const rnd = (a) => a[Math.floor(Math.random() * a.length)], maybe = (p = 0.5) => Math.random() < p;
const stats = { steps: 0, rejected: 0, kicks: 0, left: 0, cards: {}, gio: 0, mins: [] };
const assert = (ok, msg, g) => {
  if (ok) return;
  const err = new Error(msg);
  err.g = g;
  throw err;
};

function invariants(g) {
  const taken = new Map();
  g.ps.forEach((p, i) => {
    assert(p.h.length === 4 && p.h.every((x) => Number.isInteger(x) && x >= -1 && x <= H.TOP), 'a horse off the board', g);
    assert(!p.out || p.h.every((x) => x === -1), 'a horse of somebody who left', g);
    assert(p.cards.length <= HOLD && p.cards.every((c) => Object.hasOwn(TRICKS, c)) && (g.o.tricks || !p.cards.length), 'cards', g);
    p.h.forEach((x, k) => {
      if (x < 0) return;
      const at = x > H.GATE ? `${i}/${x}` : H.square(p.c, x);
      assert(!taken.has(at), `two horses at ${at}`, g);
      taken.set(at, [i, k]);
      assert(g.o.fields || !p.mud[k], 'mud without mud', g);
    });
  });
  if (g.phase !== 'play') return;
  assert(!g.ps[g.turn].out && g.ps.filter((p) => !p.out).length > 1, 'who plays', g);
  assert(g.left.length <= g.dice.length && (g.st === 'move' || !g.left.length), 'dice', g);
  assert(Number.isFinite(H.nextTick(g)), 'nothing to wait for', g);
  for (const x of H.moves(g)) assert(x.hit == null || !g.ps[x.hit].out, 'kicks nobody', g);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function checkView(g, pid) {
  const v = JSON.parse(JSON.stringify(H.view(g, pid))), i = g.ps.findIndex((p) => p.id === pid);
  assert(same(v.cards, g.ps[i].cards) && v.ps.every((p, j) => !('cards' in p) && p.n === g.ps[j].cards.length), 'cards in view', g);
  assert(v.myTurn || (!v.moves.length && !v.plays.length), 'offered out of turn', g);
  // Whatever the others hold, this player is told the same.
  const keep = g.ps.map((p) => p.cards);
  g.ps.forEach((p, j) => j !== i && (p.cards = p.cards.map(() => rnd(Object.keys(TRICKS)))));
  assert(same(JSON.parse(JSON.stringify(H.view(g, pid))), v), 'the cards of others leak', g);
  g.ps.forEach((p, j) => (p.cards = keep[j]));
  return v;
}
const JUNK = [{ k: 'roll' }, { k: 'pass' }, { k: 'move' }, { k: 'move', h: 9, d: 1 }, { k: 'move', h: 0, d: 7, p: 0 }, { k: 'card' }, { k: 'card', c: 'so', v: 7 }, { k: 'card', c: 'doi', h: 0, p: 0, i: 0, j: 0 }, { k: 'card', c: 'toString' }, { k: 'nope' }, {}];
function human(v) {
  if (maybe(0.05)) return rnd(JUNK);
  if (!v.myTurn) return null;
  if (v.plays.length && maybe(0.3)) { const x = rnd(v.plays); return { k: 'card', c: x.c, p: x.p, h: x.k, v: x.v, i: x.i, j: x.j }; }
  if (v.st === 'roll') return { k: 'roll' };
  const x = rnd(v.moves);
  return x ? { k: 'move', p: x.p, h: x.k, d: x.d } : { k: 'pass' };
}

function playOne(n) {
  const opts = { seats: 2 + (n % 3), dice: 1 + (n % 2), need: [1, 2, 4][n % 3], one: maybe(), bonus: maybe(), jump: maybe(), easy: maybe(), head: maybe(), fields: n % 4 > 1, tricks: n % 5 > 1, team: n % 3 === 2 && maybe() };
  const humans = 1 + (n % 4), g = H.create(opts, Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'Người ' + i }))), t0 = clock;
  assert(g.ps.length === Math.max(opts.seats, humans) && g.team === (g.ps.length === 4 && opts.team), 'seat count', g);
  let steps = 0, seen = 0, away = 0;
  invariants(g);
  while (g.phase === 'play') {
    assert(++steps < 15000, `game ${n} did not end (${JSON.stringify(opts)})`, g);
    for (const p of g.ps) {
      if (p.bot || g.phase !== 'play') continue;
      const v = checkView(g, p.id);
      if (maybe(0.002)) away = clock + 90000;
      if (maybe(0.0004)) { H.gone(g, p.id); stats.left++; invariants(g); continue; }
      const a = away > clock ? null : human(v);
      if (!a) continue;
      const was = JSON.stringify(g);
      try {
        H.act(g, p.id, a);
      } catch (e) {
        if (!e.msg) throw Object.assign(e, { g });
        stats.rejected++;
        assert(JSON.stringify(g) === was, `a refused action changed the game: ${JSON.stringify(a)}`, g);
      }
      invariants(g);
    }
    for (const f of g.fx) if (f.seq > seen) {
      if (f.hit) stats.kicks++;
      if (f.by === 'gio') stats.gio++;
      if (f.k === 'card') stats.cards[f.c] = (stats.cards[f.c] || 0) + 1;
    }
    seen = g.seq;
    if (g.phase !== 'play') break;
    clock += Math.max(50, Math.min(H.nextTick(g), 800 + Math.random() * 1500));
    H.tick(g);
    invariants(g);
  }
  const won = H.outcome(g), w = g.ps[g.winner];
  assert(!w.out && won.every((id) => !g.ps.find((p) => p.id === id).left), 'somebody who left has won', g);
  assert(H.arrived(w.h) >= g.o.need || g.ps.filter((p) => !p.out).length <= 2, 'won too early', g);
  for (const p of g.ps) if (!p.bot) checkView(g, p.id);
  stats.steps += steps;
  stats.mins.push((clock - t0) / 60000);
}

for (let n = 0; n < GAMES; n++) {
  try {
    playOne(n);
  } catch (e) {
    console.error(`game ${n}:`, e.stack);
    if (e.g) console.error(JSON.stringify({ ...e.g, fx: e.g.fx.slice(-4), log: e.g.log.slice(-8).map(String) }, null, 1).slice(0, 6000));
    process.exit(1);
  }
}
for (const c of Object.keys(TRICKS)) if (GAMES >= 100 && !stats.cards[c]) { console.error(`${c} was never played`); process.exit(1); }
const mean = stats.mins.reduce((a, b) => a + b, 0) / stats.mins.length;
console.log(`OK: ${GAMES} games, ${stats.steps} steps, ${stats.rejected} refusals, ${mean.toFixed(1)} minutes a game (longest ${Math.max(...stats.mins).toFixed(0)}), ${stats.kicks} kicks, ${stats.gio} whirlwinds, ${stats.left} people left`);
console.log(stats.cards);
