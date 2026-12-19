// Plays hundreds of games of Đừng Vào Đó with bots and random "human" agents, through every combination of expansions and every
// number of players. Asserts: every game ends, no card is lost or doubled after any step, refused actions leave the state
// untouched, and view() tells nobody about a card that lies face down, the deck, the cards taken out or the others' tokens.
// Time is faked, so bots and timeouts all run.  Run: node test/dung-vao.sim.mjs [games]
import * as D from '../public/games/dung-vao.js';
import { KINDS, ROOMS, DECK, values, setsIn, roomsIn } from '../public/dung-vao-data.js';

const GAMES = +(process.argv[2] || 560);
let clock = 1e12;
Date.now = () => clock;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const stats = { steps: 0, rejected: 0, timeouts: 0, left: 0, shared: 0, kinds: {}, rooms: {}, asks: {}, fx: {}, secs: [], sums: [] };
const assert = (ok, msg, g) => {
  if (!ok) throw Object.assign(new Error(msg), { g });
};
// Every way to switch the expansions on and off that the lobby offers.
const COMBOS = ['no', 'only', 'mix'].flatMap((back) => [0, 1].flatMap((le) => [0, 1].flatMap((le2) => [0, 1].map((ouija) => ({ back, le, le2, ouija }))))).filter((o) => JSON.stringify(D.cleanOpts(o)) === JSON.stringify({ ...D.cleanOpts(o), le: !!o.le, le2: !!o.le2, ouija: !!o.ouija }));
assert(COMBOS.length === 4 + 2 + 8, 'combinations');

const all = (g) => [...g.deck, ...g.removed, ...g.rooms.flatMap((R) => R.cards.filter(Boolean)), ...g.ps.flatMap((p) => p.cards)];
function invariants(g) {
  const list = all(g), n = g.ps.length;
  assert(list.length === DECK[n][0] * 8 && new Set(list.map((c) => c.id)).size === list.length, 'a card is lost or doubled', g);
  for (const k of g.kinds) assert(list.filter((c) => c.k === k).map((c) => c.v).sort().join() === values(k).join(), `cards of ${k}`, g);
  assert(g.removed.length === DECK[n][1], 'the cards taken out', g);
  for (const p of g.ps) {
    assert(Number.isInteger(p.tok.g) && Number.isInteger(p.tok.v) && p.tok.g >= 0 && p.tok.v >= 0, 'tokens', g);
    assert((g.o.back !== 'only' || !p.tok.g) && (g.o.back !== 'no' || !p.tok.v), 'tokens of the wrong house', g);
    for (const c of p.cards) {
      assert(c.on == null || (c.k === 'lockbox' && !c.off && p.cards.some((x) => x.id === c.on && !x.off)), 'a Lockbox on nothing', g);
      assert(!c.off || !c.set, 'a dispelled card in a set', g);
      if (c.set) assert(p.cards.filter((x) => x.set === c.set).length === KINDS[c.on == null ? c.k : kindOf(p, c)].need, 'a set that is not complete', g);
    }
  }
  if (g.phase !== 'play') return;
  assert(g.ps.filter((p) => !p.left).length > 1, 'goes on with one player', g);
  assert(!g.ps[g.pend ? g.pend.who : g.turn].left, 'waits for somebody who left', g);
  assert(g.pend || !g.todo.length, 'something left to do', g);
  assert(g.rooms.some((R) => !R.gone), 'no room left', g);
  for (const [r, R] of g.rooms.entries()) {
    assert(R.gone === !R.cards.some(Boolean) || g.pend, 'a room without cards', g);
    assert(R.gone || g.pend || (R.men.filter((x) => x != null).length < 3 && D.spaces(g, r).length), 'a full room', g);
    assert(R.men.every((x) => x == null || !g.ps[x].left), 'a friend of somebody who left', g);
  }
  assert(Number.isFinite(D.nextTick(g)), 'nothing left to wait for', g);
}
const kindOf = (p, c) => { while (c.on != null) c = p.cards.find((x) => x.id === c.on); return c.k; };

const keys = (o) => Object.keys(o).sort().join();
const TOP = 'phase,me,o,foes,kinds,clock,turn,myTurn,ps,rooms,deck,removed,roll,ask,choice,until,msg,log,score,winners,fx'.split(',').sort().join();
const LOOK = { crypt: 'pairs', yard: 'can', reroll: '', flip: '', roof: '', light: 'lights,least,most,g,v', take: 'can', tome: 'can', knife: 't,can', box: 'id,can', brew: 'id,full', raven: 'mine,cards', invite: 'can' };
const SHOWS = ['take', 'dispel', 'swap', 'steal', 'die', 'copy']; // these name cards that lie face up, or have just been turned over
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function checkView(g, pid) {
  const v = JSON.parse(JSON.stringify(D.view(g, pid))), i = g.ps.findIndex((p) => p.id === pid), over = g.phase !== 'play', P = g.pend;
  assert(keys(v) === TOP, 'unexpected key in view', g);
  v.ps.forEach((q, j) => {
    assert(keys(q) === (q.gone ? 'bot,cards,gone,name,tok' : 'bot,cards,name,tok'), 'unexpected key on a seat', g);
    assert(over || j === i ? same(q.tok, g.ps[j].tok) : q.tok === null, 'tokens behind a screen', g);
  });
  v.rooms.forEach((R, r) => R.cards.forEach((c, x) => {
    const real = g.rooms[r].cards[x];
    if (real?.hid && !real.seen.includes(i)) assert(keys(c) === 'hid,id', 'a card that lies face down', g);
  }));
  // Another deck, other cards taken out, other tokens behind the screens: this player must not notice.
  if (!over && Math.random() < 0.2 && (P?.who !== i || P.k !== 'raven')) { // a copy of the game each time, so not at every step
    const twin = structuredClone(g), swap = rnd(g.kinds);
    for (const c of [...twin.deck, ...twin.removed]) Object.assign(c, { k: swap, v: 1 });
    for (const R of twin.rooms) for (const c of R.cards) if (c?.hid && !c.seen.includes(i)) Object.assign(c, { k: swap, v: 1 });
    twin.ps.forEach((p, j) => j !== i && (p.tok = { g: 50, v: 50 }));
    assert(same(D.view(twin, pid), D.view(g, pid)), 'something hidden shows', g);
  }
  if (v.choice) {
    assert(P.who === i, 'choices shown to the wrong player', g);
    assert(keys(v.choice) === ['k', 'n', ...LOOK[P.k].split(',').filter(Boolean)].sort().join(), `choice ${P.k}`, g);
  } else assert(!P || P.who !== i, 'a question without choices', g);
  for (const f of v.fx) assert(!('card' in f || 'cards' in f || 'in' in f) || SHOWS.includes(f.k), `fx ${f.k} shows a card`, g);
  return v;
}

const JUNK = [{ k: 'place' }, { k: 'place', r: 0, s: 9 }, { k: 'place', r: 'x', s: 0 }, { k: 'place', r: '__proto__', s: 0 }, { k: 'take', c: 'x' }, { k: 'take' }, { k: 'tome', t: 'constructor' }, { k: 'knife', id: -1 }, { k: 'raven' }, { k: 'raven', mine: 1, id: 1e9 }, { k: 'crypt', mine: 0, c: 0 }, { k: 'yard', c: 7 }, { k: 'yard', c: 'length' }, { k: 'flip', d: 99 }, { k: 'flip', d: 'map' }, { k: 'light', g: 1.5 }, { k: 'light' }, { k: 'invite', t: 'x' }, { k: 'invite', t: 0 }, { k: 'box', id: 0 }, { k: 'nope' }, {}];
function human(v) {
  if (Math.random() < 0.06) return rnd(JUNK);
  const c = v.choice, n = c?.n, no = Math.random() < 0.3;
  if (!c) {
    if (!v.myTurn) return null;
    const r = rnd(v.rooms.map((R, x) => x).filter((x) => v.rooms[x].can.length));
    return { k: 'place', r, s: rnd(v.rooms[r].can) };
  }
  switch (c.k) {
    case 'crypt': return no ? { k: c.k, n, no } : { k: c.k, n, ...rnd(c.pairs) };
    case 'yard': case 'take': return no && c.k === 'yard' ? { k: c.k, n, no } : { k: c.k, n, c: rnd(c.can) };
    case 'reroll': case 'brew': return { k: c.k, n, yes: !no };
    case 'flip': return no ? { k: c.k, n, no } : { k: c.k, n, d: Math.floor(Math.random() * v.roll.dice.length) };
    case 'roof': return { k: c.k, n, hit: no };
    case 'light': return { k: c.k, n, g: no ? c.least : c.most };
    case 'tome': case 'invite': return { k: c.k, n, t: rnd(c.can) };
    case 'knife': case 'box': return no ? { k: c.k, n, no } : { k: c.k, n, id: rnd(c.can) };
    case 'raven': return { k: c.k, n, mine: rnd(c.mine), id: rnd(c.cards).id };
  }
}

function playOne(n) {
  const seats = 2 + (Math.floor(n / COMBOS.length) % 4), opts = { ...COMBOS[n % COMBOS.length], seats, even: n % 5 > 0 }, humans = 1 + (n % Math.min(3, seats));
  const g = D.create(opts, Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'Người ' + i })));
  assert(g.ps.length === seats, 'seat count', g);
  assert(g.kinds.every((k) => setsIn(g.o).includes(KINDS[k].set)), 'a kind that is switched off', g);
  for (const k of g.kinds) stats.kinds[k] = (stats.kinds[k] || 0) + 1;
  const t0 = clock;
  let steps = 0, away = 0, seen = 0;
  invariants(g);
  while (g.phase === 'play') {
    assert(++steps < 8000, `game ${n} did not end (${JSON.stringify(opts)})`, g);
    for (const p of g.ps) {
      if (p.bot || g.phase !== 'play') continue;
      const v = checkView(g, p.id);
      if (Math.random() < 0.002) away = clock + 100000; // everyone looks away for a while
      if (away > clock) continue;
      if (Math.random() < 0.0015 && n % 4 === 0) { D.gone(g, p.id); stats.left++; invariants(g); continue; }
      const a = human(v);
      if (!a) continue;
      const was = JSON.stringify(g), k = g.pend?.k;
      try {
        D.act(g, p.id, a);
        if (k) stats.asks[k] = (stats.asks[k] || 0) + 1;
      } catch (e) {
        if (!e.msg) throw Object.assign(e, { g });
        stats.rejected++;
        assert(JSON.stringify(g) === was, `refused action changed the game: ${JSON.stringify(a)}`, g);
      }
      invariants(g);
    }
    for (const f of g.fx) if (f.seq > seen) stats.fx[f.k] = (stats.fx[f.k] || 0) + 1;
    for (const R of g.rooms) stats.rooms[R.id] = (stats.rooms[R.id] || 0) + 1;
    seen = g.seq;
    if (g.phase !== 'play') break;
    const wait = D.nextTick(g);
    if (wait > 20000) stats.timeouts++;
    clock += Math.min(wait, 400 + Math.random() * 2500);
    D.tick(g);
    invariants(g);
  }
  const here = g.ps.filter((p) => !p.left);
  assert(g.winners.every((i) => !g.ps[i].left) && (g.winners.length || !here.length), 'the winners', g);
  assert(same(D.outcome(g), g.winners.map((i) => g.ps[i].id)), 'outcome', g);
  if (g.score) {
    const sums = g.score.filter(Boolean).map((s) => s.sum);
    assert(!g.deck.length && g.rooms.every((R) => R.gone && !R.cards.length), 'cards are left', g);
    assert(g.winners.every((i) => g.score[i].sum === Math.min(...sums)), 'somebody else has fewer curses', g);
    stats.sums.push(...sums);
    stats.shared += g.winners.length > 1;
  }
  for (const p of g.ps) if (!p.bot) checkView(g, p.id);
  stats.steps += steps;
  stats.secs.push((clock - t0) / 1000);
}

for (let n = 0; n < GAMES; n++) {
  try {
    playOne(n);
  } catch (e) {
    console.error(`game ${n}:`, e.stack);
    if (e.g) console.error(JSON.stringify({ ...e.g, fx: e.g.fx.slice(-4), log: e.g.log.slice(-10).map(String) }, null, 1).slice(0, 7000));
    process.exit(1);
  }
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
if (GAMES >= 500) {
  const never = [...Object.keys(KINDS).filter((k) => !stats.kinds[k]), ...Object.keys(ROOMS).filter((k) => !stats.rooms[k]), ...Object.keys(LOOK).filter((k) => !stats.asks[k]), ...Object.keys(D.TIME).filter((k) => !stats.fx[k])];
  if (never.length || !stats.left) { console.error('never came up: ' + never.join(' ')); process.exit(1); }
}
console.log(`OK: ${GAMES} games in ${COMBOS.length} combinations, ${stats.steps} steps, ${stats.rejected} refusals, ${stats.timeouts} timeouts, ${stats.left} walked out; ${(mean(stats.secs) / 60).toFixed(1)} minutes a game, ${mean(stats.sums).toFixed(1)} curses, ${stats.shared} shared`);
