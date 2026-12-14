// Plays hundreds of Coup games with bots and random "human" agents, with and without Reformation and the Inquisitor.
// Asserts: every game ends with one player left, no card or coin is lost or doubled after any step, refused actions
// leave the state untouched, and view() shows no face-down card to anybody else, nor offers a liar fewer buttons.
// Time is faked, so the windows, bots and timeouts all run.  Run: node test/coup.sim.mjs [games]
import * as C from '../public/games/coup.js';
import { ACTS } from '../public/coup-cards.js';

const GAMES = +(process.argv[2] || 600);
let clock = 1e12;
Date.now = () => clock;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const stats = { steps: 0, rejected: 0, timeouts: 0, acts: {}, chal: [0, 0], block: 0, secs: [], turns: [] };
const assert = (ok, msg, g) => {
  if (ok) return;
  const err = new Error(msg);
  err.g = g;
  throw err;
};

function invariants(g) {
  const P = g.pend, held = g.ps.flatMap((p, i) => (P?.k === 'swap' && P.who === i ? P.cards : p.cards));
  const all = [...g.deck, ...held], up = g.ps.flatMap((p) => p.lost);
  assert(new Set(all.map((c) => c.id)).size === all.length, 'duplicate card', g);
  for (const k of C.rolesIn(g)) assert(all.filter((c) => c.k === k).length + up.filter((x) => x === k).length === g.copies, `copies of ${k}`, g);
  for (const p of g.ps) {
    assert(p.cards.length + p.lost.length === 2, 'two cards each', g);
    assert(p.alive === p.cards.length > 0, 'alive without cards', g);
    assert(Number.isInteger(p.coins) && p.coins >= 0 && (p.alive || !p.coins), 'coins', g);
  }
  assert(g.reserve >= 0 && (g.o.reform || !g.reserve), 'reserve', g);
  if (g.phase !== 'play') return;
  assert(g.ps.filter((p) => p.alive).length > 1, 'goes on with one player', g);
  assert(g.ps[g.turn].alive, 'turn of a dead player', g);
  assert(!P === !g.job, 'an action without anything to wait for', g);
  assert(C.waiting(g).every((i) => g.ps[i].alive), 'waiting on a dead player', g);
  if (P?.k === 'react') assert(P.left.length && P.left.every((i) => g.ps[i].alive) && P.left.some((i) => !P.ans[i]), 'a window nobody can close', g);
  assert(Number.isFinite(C.nextTick(g)), 'nothing left to wait for', g);
}

const keys = (s) => s.split(',').sort().join();
const TOP = keys('phase,me,o,turn,myTurn,ps,hand,seen,roles,copies,acts,can,why,react,ask,choice,truce,deck,reserve,until,msg,log,winner,fx');
const SEAT = keys('name,bot,alive,coins,n,lost,side,said,cards'), REACT = keys('stage,a,who,t,as,by,until,total,chal,block,asked,mine,left'), ASK = keys('k,who,t,to,until,total');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function checkView(g, pid) {
  const v = JSON.parse(JSON.stringify(C.view(g, pid))), i = g.ps.findIndex((p) => p.id === pid), P = g.pend;
  assert(keys(Object.keys(v).join()) === TOP, 'unexpected key in view', g);
  for (const q of v.ps) {
    assert(keys(Object.keys(q).filter((k) => k !== 'gone' || !q.gone).join()) === SEAT, 'unexpected key on a seat', g);
    assert(g.phase === 'over' || q.cards === null, 'a hidden card on a seat', g);
  }
  assert(same(v.hand.map((c) => c.id), g.ps[i].cards.map((c) => c.id)), 'my hand', g);
  if (v.react) {
    assert(keys(Object.keys(v.react).join()) === REACT, 'the window leaks', g);
    // Whoever is asked gets the same offer with any two other cards.
    const keep = g.ps[i].cards;
    g.ps[i].cards = keep.map((c) => ({ ...c, k: rnd(C.rolesIn(g)) }));
    const w = C.view(g, pid).react;
    g.ps[i].cards = keep;
    assert(same(w, v.react), 'the buttons depend on the cards', g);
    // Who has answered is known, what they said is not.
    const { ans, plan } = P;
    P.ans = Object.fromEntries(Object.keys(ans).map((x) => [x, +x === i ? ans[x] : 'pass']));
    P.plan = {};
    assert(same(C.view(g, pid).react, v.react), 'an answer leaks', g);
    Object.assign(P, { ans, plan });
  }
  if (v.ask) assert(keys(Object.keys(v.ask).join()) === ASK, 'the question leaks', g);
  if (v.choice) assert(P.who === i, 'choices shown to the wrong player', g);
  for (const [j, k] of Object.entries(v.seen)) assert(g.ps[j].cards.some((c) => c.k === k), 'a seen card that is gone', g);
  // Cards in an effect are cards that lie, or lay, face up in front of everybody.
  for (const f of v.fx) assert(!('card' in f) || f.k === 'lose', `fx ${f.k} shows a card`, g), assert(!('cards' in f) || (f.k === 'chal' && (f.ok || !f.cards.length)), `fx ${f.k} shows cards`, g);
  return v;
}

const JUNK = (v) => [
  { k: 'do' }, { k: 'do', a: 'coup' }, { k: 'do', a: 'coup', t: v.me }, { k: 'do', a: 'kill', t: 99 }, { k: 'do', a: 'steal', t: 'x' }, { k: 'do', a: 'toString' }, { k: 'do', a: 'exam', t: 0 }, { k: 'do', a: 'emb' }, { k: 'do', a: 'conv', t: -1 },
  { k: 'do', a: 'income' }, { k: 'chal' }, { k: 'block', as: 'duke' }, { k: 'block', as: 'x' }, { k: 'block' }, { k: 'pass' }, { k: 'lose', id: 99 }, { k: 'lose' }, { k: 'swap', ids: [1, 1] }, { k: 'swap', ids: 'abc' }, { k: 'swap' }, { k: 'show' }, { k: 'judge' }, { k: 'nope' }, {},
];
function human(g, v) {
  if (Math.random() < 0.06) return rnd(JUNK(v));
  const c = v.choice, r = v.react;
  if (c?.k === 'swap') return { k: 'swap', ids: c.cards.map((x) => x.id).sort(() => Math.random() - 0.5).slice(0, c.keep) };
  if (c?.k === 'judge') return { k: 'judge', swap: Math.random() < 0.5 };
  if (c) return { k: c.k, id: rnd(v.hand).id };
  if (r) return !r.asked || Math.random() < 0.3 ? null : r.chal && Math.random() < 0.2 ? { k: 'chal', n: r.until } : r.block.length && Math.random() < 0.3 ? { k: 'block', as: rnd(r.block), n: r.until } : { k: 'pass', n: r.until };
  if (!v.myTurn) return null;
  const a = rnd(Object.keys(v.can));
  return { k: 'do', a, ...(v.can[a].length && { t: rnd(v.can[a]) }) };
}

function playOne(n) {
  const humans = 1 + (n % 3), seats = 2 + (n % 9);
  const opts = { seats, react: rnd(C.REACTS), reform: n % 2 === 1, inq: n % 3 === 1 };
  const g = C.create(opts, Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'Người ' + i })));
  assert(g.ps.length === Math.max(seats, humans), 'seat count', g);
  const t0 = clock;
  let steps = 0, away = 0, seen = 0;
  invariants(g);
  while (g.phase === 'play') {
    assert(++steps < 20000, `game ${n} did not end (${JSON.stringify(opts)})`, g);
    for (const p of g.ps) {
      if (p.bot || g.phase !== 'play') continue;
      const v = checkView(g, p.id);
      if (Math.random() < 0.003) away = clock + 70000; // everyone looks away for a while
      if (away > clock) continue;
      if (Math.random() < 0.0015 && n % 4 === 0) { C.gone(g, p.id); invariants(g); continue; }
      const a = human(g, v);
      if (!a) continue;
      const was = JSON.stringify(g);
      try {
        C.act(g, p.id, a);
      } catch (e) {
        if (!e.msg) throw Object.assign(e, { g });
        stats.rejected++;
        assert(JSON.stringify(g) === was, `refused action changed the game: ${JSON.stringify(a)}`, g);
      }
      invariants(g);
    }
    for (const f of g.fx) if (f.seq > seen) {
      if (f.k === 'act') stats.acts[f.a] = (stats.acts[f.a] || 0) + 1;
      if (f.k === 'chal') stats.chal[+f.ok]++;
      if (f.k === 'block') stats.block++;
    }
    seen = g.seq;
    if (g.phase !== 'play') break;
    const wait = C.nextTick(g);
    if (wait > 30000) stats.timeouts++;
    clock += Math.min(wait, 400 + Math.random() * 900);
    C.tick(g);
    invariants(g);
  }
  assert(g.ps.filter((p) => p.alive).length === 1 && g.ps[g.winner].alive, 'one winner', g);
  assert(same(C.outcome(g), g.ps[g.winner].left ? [] : [g.ps[g.winner].id]), 'outcome', g);
  for (const p of g.ps) if (!p.bot) checkView(g, p.id);
  stats.steps += steps;
  stats.turns.push(g.turns);
  stats.secs.push((clock - t0) / 1000);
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
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
for (const a of Object.keys(ACTS)) if (GAMES >= 100 && !stats.acts[a]) { console.error(`${a} was never used`); process.exit(1); }
console.log(`OK: ${GAMES} games, ${stats.steps} steps, ${stats.rejected} refusals; ${mean(stats.turns).toFixed(1)} turns and ${(mean(stats.secs) / 60).toFixed(1)} minutes a game; ${stats.chal[0]} lies caught, ${stats.chal[1]} wrong challenges, ${stats.block} blocks`);
console.log(stats.acts);
