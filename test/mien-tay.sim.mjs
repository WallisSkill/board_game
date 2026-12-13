// Plays hundreds of BANG! games with bots and random "human" agents, across random expansion mixes.
// Asserts: every game ends with a correct winner, the card (and shop item) count is conserved after every
// step, rejected actions leave the state untouched, and view() never leaks another player's hand,
// a hidden role or the deck order.  Run: node test/mien-tay.sim.mjs [games]
import * as M from '../public/games/mien-tay.js';

const GAMES = +(process.argv[2] || 600);
const MAX_STEPS = 30000;
let failures = 0;
const stats = { law: 0, outlaw: 0, traitor: 0, steps: 0, rejected: 0, rounds: 0, timeouts: 0 };
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const assert = (ok, msg, g) => {
  if (ok) return;
  failures++;
  const err = new Error(msg);
  err.g = g;
  throw err;
};

function cardsOf(g) {
  const all = [...g.deck, ...g.discard, ...g.store];
  for (const p of g.ps) all.push(...p.hand, ...p.eq);
  return all;
}

function invariants(g) {
  const all = cardsOf(g);
  assert(all.length === g.total, `card count ${all.length} != ${g.total}`, g);
  assert(new Set(all.map((c) => c.id)).size === all.length, 'duplicate card id', g);
  if (g.o.gold) {
    const items = [...g.shop, ...g.shopDeck, ...g.shopUsed, ...(g.gear ? [g.gear] : []), ...g.ps.flatMap((p) => p.items)];
    assert(g.ps.every((p) => new Set(p.items.map((x) => x.k)).size === p.items.length), 'two pieces of one kind', g);
    assert(items.length === g.items, `item count ${items.length} != ${g.items}`, g);
    assert(g.ps.every((p) => p.gold >= 0), 'negative gold', g);
  }
  const dying = g.q.some((a) => a.kind === 'dying');
  for (const p of g.ps) {
    assert(p.hp <= p.max, `${p.name} hp ${p.hp} > max ${p.max}`, g);
    if (p.alive && !dying) assert(p.hp >= 1, `${p.name} alive with hp ${p.hp}`, g);
    if (!p.alive) assert(!p.hand.length && !p.eq.length, 'dead player keeps cards', g);
    assert(p.eq.filter((c) => M.CARDS[c.k].w).length <= 1, 'two weapons in play', g);
    assert(new Set(p.eq.map((c) => c.k)).size === p.eq.length, 'duplicate equipment', g);
  }
  if (g.phase === 'play') {
    assert(g.ps[g.turn].alive, 'turn on a dead player', g);
    assert(g.q.length || g.st === 'main' || g.st === 'discard', `stuck in step ${g.st}`, g);
    assert(!g.q.length || g.ps[g.q[0].who].alive, 'waiting on a dead player', g);
    assert(g.ps.some((p) => p.role === 'sheriff' && p.alive), 'sheriff dead but game goes on', g);
  }
}

// Every card object a player can see must be their own, public, or the discard top / market.
function checkView(g, pid) {
  const v = M.view(g, pid);
  const me = g.ps.findIndex((p) => p.id === pid);
  const json = JSON.stringify(v);
  assert(!json.includes('"rep"'), 'bot reputation leaked', g);
  const kit = g.q[0]?.kind === 'kit' && g.q[0].who === me ? g.q[0].ids.map((id) => ({ id })) : []; // Kit Carlson sees three cards
  const allowed = new Set([...kit, ...(g.ps[me]?.hand || []), ...g.ps.flatMap((p) => p.eq), ...g.store, ...g.discard].map((c) => c.id));
  const seen = [];
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === 'object') {
      if ('k' in o && 'id' in o && 's' in o && 'r' in o) seen.push(o.id);
      Object.values(o).forEach(walk);
    }
  })({ ...v, fx: [] });
  // Effects may only carry cards that everyone saw: played cards and draw checks.
  for (const f of v.fx) assert(!f.card || f.k === 'play' || f.k === 'check', `fx ${f.k} carries a card`, g);
  for (const id of seen) assert(allowed.has(id), `view of ${pid} leaks card ${id}`, g);
  // The discard pile is only shown by its top card, so its order cannot leak either.
  const discardSeen = seen.filter((id) => g.discard.some((c) => c.id === id) && !g.ps.some((p) => p.eq.some((c) => c.id === id)));
  assert(discardSeen.every((id) => id === g.discard[g.discard.length - 1]?.id), 'discard pile order leaked', g);
  v.ps.forEach((p, j) => {
    const real = g.ps[j];
    const visible = j === me || real.role === 'sheriff' || !real.alive || g.phase !== 'play';
    assert(visible ? p.role === real.role : p.role === null, `role of ${real.name} leaked to ${pid}`, g);
    assert(p.n === real.hand.length && !('hand' in p), 'hand shape', g);
  });
  assert(v.hand === (g.ps[me]?.hand || v.hand), 'own hand', g);
  return v;
}

// A sloppy human: mostly legal moves taken from its own view, sometimes nonsense.
function humanAction(g, v) {
  if (Math.random() < 0.08) {
    const junk = [{ k: 'play', id: 9999 }, { k: 'resp', use: 'dodge' }, { k: 'discard', ids: [1, 2] }, { k: 'buy', i: 7 }, { k: 'skill', id: -1 }, { k: 'sell', id: rnd(v.hand)?.id }, { k: 'play', id: rnd(v.hand)?.id, t: 0 }, { k: 'end' }, { k: 'resp', use: 'pick', id: 4242 }];
    return rnd(junk);
  }
  if (v.ask) {
    if (v.ask.kind === 'store') return { k: 'resp', use: 'pick', id: rnd(v.store).id };
    if (v.ask.kind === 'kit') return { k: 'resp', use: 'pick', id: rnd(v.ask.cards).id };
    if (v.ask.kind === 'copy') return { k: 'resp', use: 'pick', id: rnd(v.ask.list) };
    if (v.ask.kind === 'dutch') return { k: 'resp', use: 'pick', id: rnd(v.ask.cards)?.id };
    if (v.ask.kind === 'pat') return { k: 'resp', use: rnd(['deck', 'card']), id: rnd(v.ask.table).c.id };
    if (v.ask.kind === 'brawl') return { k: 'resp', use: rnd(v.ask.opts), id: rnd(v.ps[v.ask.t].eq)?.id };
    if (v.ask.kind === 'gear') return { k: 'resp', use: rnd(['use', 'use', 'drop']), ...rnd(v.ask.moves) };
    if (v.ask.greens?.length && v.ask.opts.includes('dodge') && Math.random() < 0.5) return { k: 'resp', use: 'dodge', id: rnd(v.ask.greens).id };
    if (v.ask.kind === 'jesse') return { k: 'resp', use: rnd(['deck', 'hand']), id: rnd(v.ask.list) };
    if (v.ask.ids && Math.random() < 0.5) return { k: 'resp', use: v.ask.use, id: rnd(v.ask.ids) };
    const o = [...v.ask.opts, ...(Math.random() < 0.2 ? ['take'] : [])];
    return { k: 'resp', use: o.length ? rnd(o) : 'take' };
  }
  if (v.st === 'discard') {
    const need = v.hand.length - v.limit;
    const ids = v.hand.map((c) => c.id).sort(() => Math.random() - 0.5).slice(0, need);
    return { k: 'discard', ids };
  }
  const playable = v.hand.map((c, i) => ({ c, t: v.tg[i] })).filter((o) => o.t);
  const r = Math.random();
  if (v.o.gold && r < 0.2 && v.shop.length) { const i = Math.floor(Math.random() * v.shop.length); return { k: 'buy', i, ...rnd(v.shop[i].moves) }; }
  if (r < 0.23 && v.beerGold) return { k: 'gold', id: v.hand.find((c) => c.k === 'beer').id };
  if (r < 0.26 && v.strips.length) { const s = rnd(v.strips); return { k: 'strip', t: s.t, item: s.k }; }
  if (r < 0.5 && Object.keys(v.uses).length) { const id = +rnd(Object.keys(v.uses)), t = rnd(v.uses[id]); return { k: 'use', id, t, pick: t == null ? undefined : v.ps[t].n ? 'hand' : v.ps[t].eq[0]?.id }; }
  if (r < 0.6 && v.skills.length) { const s = rnd(v.skills), from = s.ids || v.hand.map((c) => c.id); return { k: 'skill', s: s.k, ids: from.slice(0, s.cards || 0), t: rnd(s.t || []) }; }
  if (playable.length && Math.random() < 0.85) {
    const o = rnd(playable);
    const a = { k: 'play', id: o.c.id, plus: rnd(v.hand).id };
    if (o.t.length) {
      a.t = rnd(o.t);
      if (['steal', 'sabot', 'rag'].includes(o.c.k)) {
        const T = v.ps[a.t];
        const picks = [...(T.n ? ['hand'] : []), ...T.eq.map((c) => c.id)];
        a.pick = rnd(picks);
      }
    }
    return a;
  }
  return { k: 'end' };
}

function rightWinner(g) {
  const sh = g.ps.find((p) => p.role === 'sheriff');
  const al = g.ps.filter((p) => p.alive);
  if (g.sides) return g.o.cap && g.mix >= 7 && sh.alive && al.some((p) => p.role !== 'sheriff' && p.role !== 'deputy'); // see cap.mjs
  if (g.winner === 'law') return sh.alive && !al.some((p) => p.role === 'outlaw' || p.role === 'traitor');
  if (g.winner === 'traitor') return !sh.alive && al.length === 1 && al[0].role === 'traitor';
  if (g.winner === 'outlaw') return !sh.alive && !(al.length === 1 && al[0].role === 'traitor');
  return false;
}

function playOne(n) {
  const seats = 3 + Math.floor(Math.random() * 6);
  const humans = 1 + Math.floor(Math.random() * Math.min(3, seats));
  const opts = { seats, events: Math.random() < 0.5, gold: Math.random() < 0.5, chars2: Math.random() < 0.5, cards2: Math.random() < 0.5, cap: Math.random() < 0.5 };
  const players = Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'Người ' + i }));
  const g = M.create(opts, players);
  assert(g.ps.length === Math.max(seats, humans), 'seat count', g);
  const roles = g.ps.map((p) => p.role).sort().join();
  assert(g.ps.filter((p) => p.role === 'sheriff').length === 1, 'one sheriff: ' + roles, g);
  invariants(g);
  let steps = 0;
  while (g.phase === 'play') {
    assert(++steps < MAX_STEPS, `game ${n} did not end (${JSON.stringify(opts)}, round ${g.round})`, g);
    const w = g.ps[M.waitingOn(g)];
    if (w.bot) {
      assert(M.botStep(g), 'bot could not move', g);
    } else if (Math.random() < 0.01) {
      stats.timeouts++;
      M.botStep(g, true);
    } else {
      const v = checkView(g, w.id);
      const a = humanAction(g, v);
      const before = JSON.stringify(g);
      try {
        M.act(g, w.id, a, true);
      } catch (e) {
        stats.rejected++;
        assert(typeof e.message === 'string' && e.message.length > 0, 'empty error', g);
        assert(JSON.stringify(g) === before, `rejected ${JSON.stringify(a)} changed state: ${e.message}`, g);
      }
    }
    invariants(g);
    // Everyone (including spectators who died) sees a safe view.
    for (const p of g.ps) if (!p.bot) checkView(g, p.id);
  }
  assert(rightWinner(g), `wrong winner ${g.winner}`, g);
  assert(g.winners.length > 0 || g.winner === 'draw', 'no winners listed', g);
  invariants(g);
  for (const p of g.ps) if (!p.bot) checkView(g, p.id);
  stats[g.winner]++;
  if (g.sides) stats.late = (stats.late || 0) + 1;
  stats.steps += steps;
  stats.rounds += g.round;
  // Restart works and keeps the humans.
  if (n % 50 === 0) {
    M.act(g, 'h0', { k: 'again' }, true);
    assert(g.phase === 'play' && g.ps.filter((p) => !p.bot).length === humans, 'again failed', g);
    invariants(g);
  }
}

const t0 = Date.now();
for (let n = 0; n < GAMES; n++) {
  try {
    playOne(n);
  } catch (e) {
    console.error(`Game ${n}: ${e.message}`);
    if (e.g) console.error('  last log:', e.g.log?.slice(-8).join(' | '));
    if (!e.g) console.error(e.stack);
    if (failures > 5) break;
  }
}
const ok = failures === 0;
console.log(`${ok ? 'PASS' : 'FAIL'}: ${GAMES} games in ${((Date.now() - t0) / 1000).toFixed(1)}s · winners law ${stats.law}, outlaw ${stats.outlaw}, traitor ${stats.traitor}, ${stats.late || 0} after 7 reshuffles · avg ${(stats.steps / GAMES).toFixed(0)} steps, ${(stats.rounds / GAMES).toFixed(1)} rounds · ${stats.rejected} rejected actions, ${stats.timeouts} timeouts`);
process.exit(ok ? 0 : 1);
