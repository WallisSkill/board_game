// Plays hundreds of Mèo Nổ games with bots and random "human" agents, across random expansion mixes.
// Asserts: every game ends with one living winner, no card is lost or doubled after any step, refused actions
// leave the state untouched, and view() never shows the deck order, another hand or who holds a Nope.
// Time is faked, so the reaction window, bots and timeouts all run.  Run: node test/meo-min.sim.mjs [games]
import * as M from '../public/games/meo-min.js';
import { isBomb } from '../public/meo-min-cards.js';

const GAMES = +(process.argv[2] || 500);
const MAX_STEPS = 6000;
let clock = 1e12;
Date.now = () => clock;
const realNow = performance.now.bind(performance);
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const stats = { steps: 0, rejected: 0, timeouts: 0, secs: 0, played: {}, fx: {}, longest: 0, minutes: {} };
const assert = (ok, msg, g) => {
  if (ok) return;
  const err = new Error(msg);
  err.g = g;
  throw err;
};

const nested = (cards) => cards.flatMap((c) => [c, ...(c.in || [])]);
function cardsOf(g) {
  const all = [...g.deck, ...g.discard, ...g.box, ...g.gone, g.hold];
  for (const p of g.ps) all.push(...p.hand, ...p.stash, p.worn, p.net?.card, p.bucket?.card, p.bucket?.tin);
  if (g.pend?.card && g.pend.why !== 'tip') all.push(g.pend.card); // a tipped bucket still holds its tin
  return nested(all.filter(Boolean));
}
function invariants(g) {
  const all = cardsOf(g);
  assert(all.length === g.total, `card count ${all.length} != ${g.total}`, g);
  assert(new Set(all.map((c) => c.id)).size === all.length, 'duplicate card id', g);
  const spirits = [...g.gdeck, ...g.gdisc, ...g.ps.flatMap((p) => p.ghost)];
  assert(spirits.length === g.gtotal && new Set(spirits.map((c) => c.id)).size === spirits.length, 'ghost cards', g);
  const al = g.ps.filter((p) => p.alive);
  const live = all.filter((c) => isBomb(c.k)).length - g.gone.filter((c) => isBomb(c.k)).length;
  assert(live >= al.length - 1, `${live} bombs for ${al.length} cats`, g);
  for (const p of g.ps) {
    assert(!p.hand.concat(p.stash).some((c) => isBomb(c.k)), 'a bomb in a hand', g);
    if (p.alive) assert(!p.ghost.length, 'a living cat holds ghost cards', g);
    else assert(!p.hand.length && !p.stash.length && !p.worn && !p.net && !p.bucket, 'a dead cat keeps cards', g);
    assert(!g.ps.some((q) => q.net && !g.ps[q.net.by].alive), 'a net from a dead cat', g);
  }
  assert(g.discard.every((c) => !c.dab && !c.in), 'paint or packed cards in the bin', g);
  if (g.phase !== 'play') return;
  assert(al.length > 1, 'game goes on with one cat', g);
  assert(g.ps[g.turn].alive && g.left > 0, 'turn of a dead cat', g);
  assert(M.waiting(g).every((i) => g.ps[i].alive), 'waiting on a dead cat', g);
  assert(!g.hold || g.pend?.k === 'react', 'a net hangs in the air', g);
  assert(Number.isFinite(M.nextTick(g)), 'nothing left to wait for', g);
}

// Everything in a view is compared with a whitelist built from what this player may know.
const TOP = 'phase,me,o,turn,left,dir,dark,myTurn,ps,hand,stash,tg,why,peek,ghost,haunt,react,ask,choice,deck,bombs,up,top,bin,kinds,until,msg,log,winner,fx'.split(',').sort().join();
const SEAT = 'name,bot,alive,n,worn,stash,bucket,net,sacked,dabs,ghost'.split(',').sort().join();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const PUBLIC_FX = ['play', 'waste', 'dab', 'dive'];
function checkView(g, pid) {
  const v = JSON.parse(JSON.stringify(M.view(g, pid))), i = g.ps.findIndex((p) => p.id === pid), p = g.ps[i], P = g.pend;
  assert(Object.keys(v).sort().join() === TOP, 'unexpected key in view', g);
  for (const q of v.ps) assert(Object.keys(q).filter((k) => k !== 'gone' || !q.gone).sort().join() === SEAT, 'unexpected key on a seat', g);
  assert(v.ps.every((q, j) => q.n === g.ps[j].hand.length && same(q.dabs, g.ps[j].hand.filter((c) => c.dab).map((c) => c.k))), 'seat facts', g);
  // Any card object with an id must be one this player holds or was asked to choose from.
  const may = new Set([...(p.sacked ? [] : [...p.hand, ...p.stash]), ...(P?.k === 'swipe' && P.who === i ? [...g.ps[P.t].hand, ...g.ps[P.t].stash] : []), ...(P?.k === 'dive' && P.who === i ? g.discard : [])].map((c) => c.id));
  const spirits = new Set(p.ghost.map((c) => c.id));
  for (const c of [...v.hand, ...v.stash, ...(Array.isArray(v.choice?.cards) ? v.choice.cards.filter((x) => x.id != null) : [])]) assert(may.has(c.id), `card ${c.id} leaked to ${pid}`, g);
  for (const c of v.ghost) assert(spirits.has(c.id), 'ghost card leaked', g);
  if (p.sacked) assert(!v.hand.length && !v.stash.length, 'a sacked cat sees its cards', g);
  // The deck: only true peeks, and the order shown only to whoever rearranges it.
  if (v.peek) assert(p.alive && same(v.peek, g.deck.slice(0, v.peek.length).map((c) => c.k)), 'stale peek', g);
  if (v.choice) assert(M.waiting(g).includes(i), 'choices shown to the wrong player', g);
  if (v.choice?.k === 'order') assert(P.who === i, 'deck order leaked', g);
  assert(v.up === !!g.deck[0]?.up, 'face-up drum', g);
  if (v.ask) assert(!('card' in v.ask) && !('moves' in v.ask) && !('n' in v.ask), 'question shows its card', g);
  // The window looks the same to everyone except for your own Nope.
  if (P?.k === 'react') {
    const holds = [...p.hand, ...p.stash].some((c) => c.k === 'hiss');
    assert(!v.react.can || holds, 'offered a Nope you do not have', g);
    assert(same(Object.keys(v.react).sort(), ['by', 'c', 'can', 'lv', 't', 'total', 'until', 'want', 'who']), 'reaction window leaks', g);
  }
  for (const f of v.fx) {
    const real = g.fx.find((x) => x.seq === f.seq);
    assert(!('to' in f), 'fx tells who saw it', g);
    assert(!f.card || PUBLIC_FX.includes(f.k) || real.to?.includes(i), `fx ${f.k} shows a card to ${pid}`, g);
  }
  return v;
}

// A sloppy human: mostly legal moves taken from its own view, sometimes nonsense.
const JUNK = (v) => [
  { k: 'play', id: 9999 }, { k: 'play', id: rnd([...v.hand, { id: 1 }]).id, t: v.me }, { k: 'play' }, { k: 'draw' }, { k: 'hiss' }, { k: 'spot', at: -1 }, { k: 'spot', at: 1.5 }, { k: 'spot', at: 1e9 },
  { k: 'tin', use: 'sand' }, { k: 'tin' }, { k: 'give', id: 3 }, { k: 'give' }, { k: 'order', o: [0, 0, 1] }, { k: 'order', o: 'abc' }, { k: 'swipe', id: 5 }, { k: 'revive', t: v.me }, { k: 'dive', id: -1 },
  { k: 'duel', v: 'bite' }, { k: 'recall', id: 'x' }, { k: 'blind', i: 99 }, { k: 'blind', i: 0 }, { k: 'tip' }, { k: 'ghost', id: 0 }, { k: 'combo', ids: [1, 1], t: 0 }, { k: 'combo', ids: v.hand.slice(0, 2).map((c) => c.id), t: 99 },
  { k: 'combo', ids: v.hand.slice(0, 5).map((c) => c.id), want: 'tin' }, { k: 'combo' }, { k: 'nope' }, {},
];
function human(g, v) {
  if (Math.random() < 0.06) return rnd(JUNK(v));
  const c = v.choice;
  if (c) {
    if (c.k === 'tin') return { k: 'tin', use: rnd(c.use) };
    if (c.k === 'spot') return { k: 'spot', at: Math.floor(Math.random() * (c.n + 1)) };
    if (c.k === 'order') return { k: 'order', o: c.cards.map((_, i) => i).sort(() => Math.random() - 0.5) };
    if (c.k === 'swipe' || c.k === 'dive') return { k: c.k, id: rnd(c.cards).id };
    if (c.k === 'revive') return { k: 'revive', t: rnd(c.list) };
    if (c.k === 'duel') return { k: 'duel', v: rnd(M.MOVES) };
    const sacked = v.ps[v.me].sacked;
    return sacked ? { k: c.k, i: Math.floor(Math.random() * v.ps[v.me].n) } : { k: c.k, id: rnd(v.hand).id };
  }
  if (v.react) return v.react.can ? { k: Math.random() < 0.4 ? 'hiss' : 'pass' } : Math.random() < 0.3 ? { k: 'pass' } : null;
  if (v.haunt && v.ghost.length && Math.random() < 0.3) return { k: 'ghost', id: rnd(v.ghost).id };
  if (!v.myTurn) return null;
  if (v.ps[v.me].sacked) return Math.random() < 0.5 && v.ps[v.me].n ? { k: 'blind', i: Math.floor(Math.random() * v.ps[v.me].n) } : { k: 'draw' };
  if (v.ps[v.me].bucket && Math.random() < 0.2) return { k: 'tip' };
  const all = [...v.hand, ...v.stash], prey = v.ps.map((q, j) => j).filter((j) => j !== v.me && v.ps[j].alive && v.ps[j].n);
  const r = Math.random();
  if (r < 0.15 && prey.length) {
    const k = rnd(all)?.k, set = all.filter((x) => x.k === k).slice(0, rnd([2, 3]));
    if (set.length >= 2) return { k: 'combo', ids: set.map((x) => x.id), t: rnd(prey), want: rnd(v.kinds) };
  }
  if (r < 0.22 && Object.keys(v.bin).length) {
    const five = [...new Map(all.map((x) => [x.k, x.id])).values()].slice(0, 5);
    if (five.length === 5) return { k: 'combo', ids: five, want: rnd(Object.keys(v.bin)) };
  }
  const can = all.filter((x) => v.tg[x.id]);
  if (can.length && Math.random() < 0.6) {
    const x = rnd(can), ts = v.tg[x.id];
    return { k: 'play', id: x.id, ...(ts.length && { t: rnd(ts) }) };
  }
  return { k: 'draw' };
}

function playOne(n) {
  const humans = 1 + Math.floor(Math.random() * 4), seats = 2 + Math.floor(Math.random() * 9);
  const pack = () => Math.random() < 0.5;
  const opts = { seats, react: rnd(M.REACTS), drum: pack(), cool: pack(), alley: pack(), lives: pack() };
  if (n % 10 === 0) Object.assign(opts, { drum: false, cool: false, alley: false, lives: false });
  if (n % 10 === 1) Object.assign(opts, { drum: true, cool: true, alley: true, lives: true });
  const g = M.create(opts, Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'Người ' + i })));
  assert(g.ps.length === Math.max(seats, humans, 2) || (humans === 1 && seats === 2), 'seat count', g);
  const t0 = clock;
  let steps = 0, seen = 0, idle = null;
  while (g.phase === 'play') {
    assert(++steps < MAX_STEPS, `game ${n} did not end (${JSON.stringify(opts)})`, g);
    for (const p of g.ps) {
      if (p.bot || g.phase !== 'play') continue;
      const v = checkView(g, p.id);
      if (Math.random() < 0.004) idle = clock + 80000; // everyone looks away for a while
      if (idle > clock) continue;
      const a = human(g, v);
      if (!a) continue;
      const before = JSON.stringify(g);
      try {
        M.act(g, p.id, a, true);
      } catch (e) {
        stats.rejected++;
        assert(e.msg, `crash: ${e.stack}`, g);
        assert(JSON.stringify(g) === before, `refused ${JSON.stringify(a)} changed the state: ${e.message}`, g);
      }
      invariants(g);
      clock += Math.floor(Math.random() * 900);
    }
    if (g.phase !== 'play') break;
    // Let time pass to whatever comes next, as the room's timer would. Round trips through storage change nothing.
    const ms = M.nextTick(g);
    if (ms > 20000) stats.timeouts++;
    clock += ms;
    const copy = Math.random() < 0.02 ? JSON.parse(JSON.stringify(g)) : null;
    if (copy) Object.assign(g, copy);
    assert(M.tick(g), 'the clock ran out and nothing happened', g);
    invariants(g);
    for (const f of g.fx) if (f.seq > seen) (seen = f.seq), (stats.fx[f.k] = (stats.fx[f.k] || 0) + 1), f.card && f.k === 'play' && (stats.played[f.card] = (stats.played[f.card] || 0) + 1);
  }
  assert(g.ps.filter((p) => p.alive).length === 1 && g.ps[g.winner].alive, 'wrong winner', g);
  invariants(g);
  for (const p of g.ps) if (!p.bot) checkView(g, p.id);
  stats.steps += steps;
  stats.longest = Math.max(stats.longest, steps);
  stats.secs += (clock - t0) / 1000;
  (stats.minutes[g.ps.length] ||= []).push((clock - t0) / 60000);
  if (n % 40 === 0) {
    M.act(g, 'h0', { k: 'again' }, true);
    assert(g.phase === 'play' && g.ps.filter((p) => !p.bot).length === humans, 'again failed', g);
    invariants(g);
  }
}

// The window itself: who holds a Nope decides nothing a player can read off the view.
function windows() {
  const g = M.create({ seats: 3, react: 5 }, [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }]);
  const at = (id) => g.ps.find((p) => p.id === id), strip = (p) => (g.box.push(...p.hand.filter((c) => c.k === 'hiss')), (p.hand = p.hand.filter((c) => c.k !== 'hiss')));
  g.ps.forEach(strip);
  const me = g.ps[g.turn], [x, y] = g.ps.filter((p) => p !== me), card = { id: 900, k: 'churn' }, h1 = { id: 901, k: 'hiss' }, h2 = { id: 902, k: 'hiss' };
  me.hand.push(card, h2);
  M.act(g, me.id, { k: 'play', id: 900 });
  const bare = M.nextTick(g);
  assert(bare >= 1100 && bare < 2300, `with no Nope the window closes after a moment, not ${bare}`, g);
  const seen = JSON.stringify(M.view(g, y.id).react);
  x.hand.push(h1);
  assert(M.nextTick(g) === 5000, 'someone holds a Nope: the whole window', g);
  assert(JSON.stringify(M.view(g, y.id).react) === seen, 'the window looks different to the others when someone holds a Nope', g);
  assert(M.view(g, x.id).react.can && !M.view(g, me.id).react.can, 'who may answer', g);
  M.act(g, x.id, { k: 'hiss' });
  assert(g.pend.lv === 1 && M.view(g, me.id).react.can && !M.view(g, x.id).react.can, 'the answer can be answered', g);
  M.act(g, me.id, { k: 'hiss' });
  M.act(g, x.id, { k: 'pass' });
  M.act(g, y.id, { k: 'pass' });
  assert(M.nextTick(g) === 0, 'everyone passed: closed at once', g);
  M.tick(g);
  assert(g.fx.at(-1).k === 'shuffle' && !g.pend, 'a cancelled cancel lets the card through', g);
  at('a');
}

const t0 = realNow();
let failures = 0;
const run = (name, f) => {
  try {
    f();
  } catch (e) {
    failures++;
    console.error(`${name}: ${e.message}`);
    if (e.g) console.error('  last log:', e.g.log?.slice(-8).join(' | '));
    else console.error(e.stack);
  }
};
run('windows', windows);
for (let n = 0; n < GAMES && failures < 6; n++) run(`Game ${n}`, () => playOne(n));
const avg = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
if (process.argv.includes('-v')) console.log(stats.fx, stats.played, Object.fromEntries(Object.entries(stats.minutes).map(([k, a]) => [k, avg(a)])));
console.log(`${failures ? 'FAIL' : 'PASS'}: Mèo Nổ, ${GAMES} games in ${((realNow() - t0) / 1000).toFixed(1)}s · avg ${(stats.steps / GAMES).toFixed(0)} steps (longest ${stats.longest}), ${(stats.secs / GAMES / 60).toFixed(1)} minutes of play · ${stats.rejected} refused actions, ${stats.timeouts} timeouts`);
process.exit(failures ? 1 : 0);
