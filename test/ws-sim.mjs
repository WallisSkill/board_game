// Plays many random Ma Sói games with random role mixes and random (sometimes illegal) moves.
// Asserts: every game ends; a player who may not act is refused and the state stays unchanged;
// no view() shows another player's secrets. Run: node test/ws-sim.mjs [games] [seed]
import * as W from '../public/games/werewolf.js';
import { ROLES, BITERS, CORE_WOLVES, PICKABLE, PRESETS, maxOf, balance } from '../public/ws-roles.js';

const GAMES = +process.argv[2] || 600;
let seed = +process.argv[3] || (Date.now() % 1e9);
const startSeed = seed;
Math.random = () => {
  // mulberry32, so a failing run can be replayed with the printed seed
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const R = (n) => Math.floor(Math.random() * n);
const pickOne = (a) => a[R(a.length)];
const sample = (a, k) => [...a].sort(() => Math.random() - 0.5).slice(0, k);
const isBiter = (p) => BITERS.includes(p.role);
const is = (p, r) => p.role === r || p.was === r; // roles can change mid-game (bitten, inherited, promoted)
let ctx = '';
function assert(c, msg) {
  if (!c) throw new Error(`${msg}\n  ${ctx}\n  replay: node test/ws-sim.mjs ${GAMES} ${startSeed}`);
}

function randomRoles(n) {
  for (;;) {
    const roles = {};
    const wolves = 1 + R(Math.max(1, Math.floor((n - 1) / 3)));
    roles[pickOne(['wolf', 'wolf', ...CORE_WOLVES])] = 1;
    for (let k = 1; k < wolves; k++) roles.wolf = (roles.wolf || 0) + 1;
    const p = 0.1 + Math.random() * 0.5;
    const seats = n - Object.values(roles).reduce((a, c) => a + c, 0);
    let left = Math.round(seats * Math.random() * 1.2);
    for (const r of sample(PICKABLE, PICKABLE.length)) {
      const c = ROLES[r].pair ? 2 : r === 'ghoul' ? 1 + R(3) : 1;
      if (!roles[r] && c <= left && Math.random() < p) (roles[r] = c), (left -= c);
    }
    for (const r of Object.keys(roles)) roles[r] = Math.min(roles[r], maxOf(r));
    const opts = W.cleanOpts({ roles, reveal: Math.random() < 0.6, dayLen: 60 });
    try {
      W.create(opts, Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i })));
      return opts;
    } catch {}
  }
}

// Who the rules say acts in the current night step (independent of the engine's own helper).
const ONE_SHOT = ['glutton', 'alpha', 'assassin'];
function nightActors(g) {
  if (g.phase !== 'night') return [];
  const s = g.steps[g.step];
  return g.players.map((p, i) => i).filter((i) => {
    const p = g.players[i];
    if (g.picks.jail === i) return false;
    if (s === 'dreamer') return !p.alive && p.role === 'dreamer' && !(p.dreams >= 2);
    if (!p.alive) return false;
    if (s === 'wolf') return isBiter(p);
    if (ONE_SHOT.includes(s) && p.used) return false;
    if (s === 'geomancer' && p.uses >= 2 && !g.res) return false;
    return p.role === s;
  });
}
const canVote = (g, i) => g.phase === 'vote' && g.players[i].alive && !g.players[i].mute && g.silenced !== i && g.refuge !== i && g.players[i].shame !== g.night;
function canActByDay(g, i) {
  const p = g.players[i];
  if (g.phase !== 'day' || !p.alive || g.silenced === i) return false;
  return (p.role === 'reckless' && !p.fired) || (p.role === 'crier' && !p.used) || (p.role === 'martyr' && p.pledge == null);
}

const FORBIDDEN_KEYS = ['"picks"', '"wolfVotes"', '"steps"', '"later"', '"knows"', '"lovers"', '"woke"', '"cult"', '"potions"', '"heartbreak"', '"hurt"',
  '"ghoulVotes"', '"tip"', '"cues"', '"heirOf"', '"debts"', '"bet"', '"pledge"', '"dusk"', '"jail"', '"sick"', '"noHunt"', '"calm"', '"was"', '"used"', '"hanged"', '"extra"', '"took"', '"gummy"'];

const FORBIDDEN = new RegExp(`(${FORBIDDEN_KEYS.join('|')}):`);

// Visual effect events: a secret one may only reach a player it involves.
const by = (...rs) => (g, V) => rs.some((r) => is(V, r));
const self = (g, V, me, e) => e.i === me;
const both = (f, h) => (...x) => f(...x) && h(...x);
const FX_OK = {
  claw: (g, V) => isBiter(V), bite: (g, V) => isBiter(V), caught: (g, V) => isBiter(V), rage: (g, V) => isBiter(V), sick: (g, V) => isBiter(V),
  pack: (g, V, me, e) => isBiter(V) && e.list.every((i) => isBiter(g.players[i])), minion: by('minion'),
  gnaw: by('ghoul'), ghoul: by('ghoul'), kin: (g, V, me, e) => is(V, 'ghoul') && e.list.every((i) => is(g.players[i], 'ghoul')),
  white: by('whitewolf'), look: by('wolfseer'), gorge: by('glutton'), infect: by('alpha'), warlock: by('warlock'), tiger: by('tiger'),
  guard: by('guard'), bodyguard: by('bodyguard'), took: by('bodyguard'), doctor: by('doctor'), heal: by('witch'), poison: by('witch'),
  seer: by('seer'), peek: by('girl'), fortune: by('fortune'), weigh: by('weigher'), compass: by('geomancer'),
  water: by('priest'), silence: by('silencer'), jail: by('jailer'), jailed: (g, V, me) => g.picks.jail === me, refuge: by('sexton'),
  trap: by('trapper'), snap: by('trapper'), watch: by('watchman'), lit: by('watchman'), stab: by('assassin'), dream: by('dreamer'),
  shrug: both(self, by('tiger', 'huli')), gummy: by('toothless'), bedrest: (g, V) => isBiter(V) && g.noHunt,
  boom: (g, V, me, e) => is(V, 'pyro') || (isBiter(V) && e.i === me), exposed: by('huli'),
  lovers: (g, V, me) => is(V, 'cupid') || g.lovers.includes(me), cult: (g, V, me, e) => is(V, 'cult') || e.i === me,
  heir: by('heir'), inherit: both(self, (g, V, me, e) => V.took === e.from && (V.role === e.role || V.was === e.role)), bet: (g, V, me, e) => V.bet === e.side,
  pledge: (g, V, me, e) => is(V, 'martyr') && V.pledge === e.i, ballot: (g, V, me, e) => g.votes[me] === e.i,
  awake: by('insomniac'), tough: both(self, by('elder')), wounded: both(self, by('wrestler')), gutted: self,
  turn: (g, V, me, e) => (e.i === me ? V.role === 'wolf' && V.was === e.old : (isBiter(V) || is(V, 'minion')) && !('old' in e)),
  gift: both(self, (g, V) => V.was === 'apprentice' && V.role === 'seer'), sober: both(self, (g, V, me, e) => V.was === 'drunk' && e.role === V.role),
  twins: (g, V, me, e) => is(V, 'twin') && is(g.players[e.i], 'twin'),
  gossip: (g, V, me, e) => V.tip === e.list || V.tip.join() === e.list.join(), attendant: (g, V, me, e) => V.tip.join() === e.list.join(),
  creditor: (g, V, me, e) => V.debts.join() === e.list.join(),
};
const FX_PUBLIC = ['night', 'dawn', 'bear', 'muted', 'sheltered', 'omen', 'hungry', 'crier', 'mayor', 'spared', 'fool', 'monk', 'martyr', 'hang', 'shame', 'nohang', 'dusk', 'duel', 'shot', 'aim', 'nofire', 'broken', 'die', 'win'];
// 'die' is a fallback for deaths without a scene of their own; the others need a rare chain of events and
// are pinned in ws-fx.mjs instead.
const FX_RARE = ['die', 'gift', 'sick', 'boom', 'exposed', 'took', 'martyr', 'shame', 'snap', 'inherit', 'shrug', 'gummy', 'bedrest'];
const fxSeen = {};
let fxLast; // per game: viewer -> last seq of each list
function checkFx(g, V, me, v) {
  for (const own of [1, 0]) {
    const key = me + ':' + own;
    for (const e of v.fx.filter((x) => !!x.own === !!own)) {
      if (e.seq <= (fxLast[key] || 0)) continue;
      assert(e.seq === (fxLast[key] || 0) + 1, `fx numbering of ${me} skips, which hints at hidden events`);
      fxLast[key] = e.seq;
      fxSeen[e.k] = (fxSeen[e.k] || 0) + 1;
      assert(!('to' in e), 'fx names its recipient');
      if (own) assert(FX_OK[e.k]?.(g, V, me, e), `secret fx ${e.k} reached ${me} (${V.role})`);
      else assert(FX_PUBLIC.includes(e.k), `fx ${e.k} sent publicly`);
    }
  }
}

function checkViews(g) {
  const night = nightActors(g);
  const views = g.players.map((p) => W.view(g, p.id));
  g.players.forEach((V, me) => {
    const v = views[me], js = JSON.stringify(v);
    checkFx(g, V, me, v);
    const leak = FORBIDDEN.exec(js);
    assert(!leak, `view of ${me} leaks key ${leak}`);
    assert(!!v.ask === night.includes(me), `ask shown to ${me} (${V.role}) but actors are ${night}`);
    assert(!!v.dayAsk === canActByDay(g, me), `dayAsk wrong for ${me} (${V.role})`);
    assert(v.notes === V.notes || JSON.stringify(v.notes) === JSON.stringify(V.notes), 'notes are not the viewer\'s own');
    if (g.phase === 'vote') assert(v.canVote === canVote(g, me), `canVote wrong for ${me}`);
    const lover = g.lovers?.includes(me);
    v.players.forEach((q, i) => {
      const p = g.players[i];
      if (i === me) return assert(q.role === V.role, 'own role missing');
      const mark = String(q.mark || ''); // a message prints as Vietnamese
      if (/Sói|sói/.test(mark)) assert(is(V, 'seer'), `${V.role} sees a seer mark`);
      if (mark.includes('Người yêu')) assert(lover && g.lovers.includes(i), 'lover mark leaked');
      if (mark.includes('Tín đồ')) assert(V.cult && p.cult, 'cult mark leaked');
      if (q.role == null) return;
      if (g.phase === 'end' || p.shown || (!p.alive && g.reveal)) return assert(q.role === p.role, 'public role mismatch');
      // A private role sighting must come from something the viewer is allowed to know.
      const ok =
        (lover && g.lovers.includes(i) && q.role === p.role) ||
        (isBiter(V) && isBiter(p) && (q.role === p.role || (q.role === 'wolf' && p.role === 'whitewolf'))) ||
        (V.cult && p.role === 'cult' && q.role === 'cult') ||
        (V.role === 'ghoul' && p.role === 'ghoul' && q.role === 'ghoul') ||
        (is(V, 'twin') && is(p, 'twin') && q.role === 'twin') ||
        (is(V, 'minion') && q.role === 'wolf' && isBiter(p)) ||
        ((is(V, 'girl') || is(V, 'trapper')) && q.role === 'wolf' && isBiter(p)) ||
        (isBiter(V) && q.role === 'girl' && is(p, 'girl')) ||
        (is(V, 'wolfseer') && (q.role === p.role || (q.role === 'wolf' && p.role === 'whitewolf') || p.was));
      assert(ok, `viewer ${me} (${V.role}) sees ${i} as ${q.role} (really ${p.role})`);
      if (V.role === 'villager' && !lover && !V.cult) assert(false, 'a plain villager sees a hidden role');
    });
  });
  return views;
}

function invariants(g) {
  if (g.phase !== 'end' && g.lovers) {
    const [a, b] = g.lovers;
    assert(g.players[a].alive === g.players[b].alive, 'one lover outlived the other');
  }
  if (g.phase === 'night') assert(nightActors(g).length > 0, 'night step with nobody to act');
}

const snapshot = (g) => JSON.stringify(g);
function expectRefused(g, pid, a, isHost, why) {
  const before = snapshot(g);
  let threw = false;
  try {
    W.act(g, pid, a, isHost);
  } catch {
    threw = true;
  }
  const after = snapshot(g);
  assert(after === before, `${why}: state changed by refused action ${JSON.stringify(a)}`);
  return threw;
}

// One illegal-looking move from a random player; refused unless the rules allow that player.
function probeIllegal(g) {
  const i = R(g.players.length), id = g.players[i].id, n = g.players.length;
  const kinds = [
    ['night', { k: 'night', b: pickOne(['ok', 'skip', 'peek', 'done']), i: [R(n)], o: [] }, () => nightActors(g).includes(i)],
    ['vote', { k: 'vote', i: R(n) }, () => canVote(g, i)],
    ['shoot', { k: 'shoot', i: R(n) }, () => g.phase === 'hunter' && g.hunter === i],
    ['day', { k: 'day', b: 'ok', i: [R(n)] }, () => canActByDay(g, i)],
    ['force', { k: 'force' }, () => false],
    ['junk', { k: 'nope' }, () => false],
  ];
  const [name, a, allowed] = pickOne(kinds);
  if (allowed()) return;
  const threw = expectRefused(g, id, a, false, `player ${i} (${g.players[i].role}) did ${name} in ${g.phase}`);
  assert(threw, `player ${i} (${g.players[i].role}) was allowed to ${name} in phase ${g.phase}`);
}

// A sensible random move for some player who has something to do, based only on their view.
function legalMoves(g, views) {
  const moves = [];
  g.players.forEach((p, i) => {
    const v = views[i];
    if (g.phase === 'reveal' && !p.ready) moves.push([p.id, { k: 'ready' }]);
    if (v.ask) {
      const A = v.ask;
      if (A.result) return moves.push([p.id, { k: 'night', b: 'done' }]);
      if (A.live) {
        const tagged = Object.keys(A.tags || {}).map(Number);
        const want = tagged.length >= A.pick.n && Math.random() < 0.8 ? sample(tagged, A.pick.n) : sample(A.pick.ok, A.pick.n);
        return moves.push([p.id, { k: 'night', i: want }]);
      }
      const b = pickOne(A.buttons);
      const sel = b.need ? sample(A.pick.ok, b.need) : A.pick && A.pick.opt && Math.random() < 0.4 ? sample(A.pick.ok, 1) : [];
      const o = A.toggles.length && Math.random() < 0.5 ? [pickOne(A.toggles).k] : [];
      moves.push([p.id, { k: 'night', b: b.k, i: sel, o }]);
    }
    if (v.dayAsk && Math.random() < 0.15) moves.push([p.id, { k: 'day', b: 'ok', i: v.dayAsk.pick ? sample(v.dayAsk.pick.ok, 1) : [] }]);
    if (g.phase === 'vote' && v.canVote && v.myVote === undefined) {
      const opts = v.players.map((q, j) => j).filter((j) => v.players[j].alive && j !== i && j !== v.refuge);
      moves.push([p.id, { k: 'vote', i: Math.random() < 0.15 || !opts.length ? -1 : pickOne(opts) }]);
    }
    if (g.phase === 'hunter' && v.myTurn) {
      const opts = v.players.map((q, j) => j).filter((j) => v.players[j].alive && j !== i);
      moves.push([p.id, { k: 'shoot', i: Math.random() < 0.2 || !opts.length ? -1 : pickOne(opts) }]);
    }
  });
  return moves;
}

const stats = { events: {}, games: 0, nights: 0, winners: {}, roles: {}, moves: 0, probes: 0 };
// A full run must deal every role and show every effect. Some are rare (a spared prince: 5 games in 300), so about one
// run in 150 would miss one by luck alone: play on until all were seen, and fail if four times the games do not do it.
const missing = () => [
  ...Object.keys(ROLES).filter((r) => !stats.roles[r]).map((r) => `role ${r} never dealt`),
  ...[...Object.keys(FX_OK), ...FX_PUBLIC].filter((k) => !FX_RARE.includes(k) && !fxSeen[k]).map((k) => `fx ${k} never happened`),
];
const more = (gi) => gi < GAMES || (GAMES >= 300 && gi < GAMES * 4 && missing().length > 0);
for (let gi = 0; more(gi); gi++) {
  const n = 5 + R(20);
  const opts = randomRoles(n);
  const players = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));
  const g = W.create(opts, players);
  fxLast = {};
  for (const p of g.players) stats.roles[p.role] = (stats.roles[p.role] || 0) + 1;
  let it = 0;
  for (; it < 20000 && g.phase !== 'end'; it++) {
    ctx = `game ${gi}, n=${n}, roles=${JSON.stringify(opts.roles)}, phase=${g.phase}, night=${g.night}, step=${g.steps?.[g.step]}`;
    const views = checkViews(g);
    invariants(g);
    if (Math.random() < 0.3) {
      probeIllegal(g);
      stats.probes++;
    }
    if (Math.random() < 0.01) {
      W.act(g, 'p0', { k: 'force' }, true); // host skips whatever is pending
      continue;
    }
    const moves = legalMoves(g, views);
    if (g.phase === 'day' && (!moves.length || Math.random() < 0.3)) {
      g.dayEnd = Date.now() - 1000; // the day timer runs out
      assert(W.tick(g), 'day did not end when its timer ran out');
      continue;
    }
    if (!moves.length || it % 400 === 399) {
      // Nothing to do (verdict) or a pack that cannot agree: the host moves things on.
      W.act(g, 'p0', { k: 'force' }, true);
      continue;
    }
    const [pid, a] = pickOne(moves);
    W.act(g, pid, a, false);
    stats.moves++;
  }
  ctx = `game ${gi}, n=${n}, roles=${JSON.stringify(opts.roles)}`;
  assert(g.phase === 'end', `game did not end after ${it} steps (phase ${g.phase}, night ${g.night})`);
  assert(g.winner === 'none' || g.winners.length > 0, `winner ${g.winner} with nobody listed`);
  checkViews(g);
  stats.games++;
  stats.nights += g.night;
  stats.winners[g.winner] = (stats.winners[g.winner] || 0) + 1;
  const ev = (k, c) => c && (stats.events[k] = (stats.events[k] || 0) + 1);
  ev('lovers linked', g.lovers);
  ev('lovers died together', g.players.some((p) => p.heartbreak));
  for (const w of ['cursed', 'apprentice', 'drunk', 'heir', 'sleeper', 'tempted']) ev(`${w} changed role`, g.players.some((p) => p.was === w));
  ev('prince spared', g.players.some((p) => p.spared));
  ev('idiot lost vote', g.players.some((p) => p.mute));
  ev('reckless fired', g.players.some((p) => p.fired));
  ev('elder survived a bite', g.players.some((p) => p.hurt));
  ev('mayor revealed', g.players.some((p) => p.role === 'mayor' && p.shown));
  ev('girl caught', g.players.some((p) => Object.values(p.knows).some((k) => k.role === 'girl')));
  ev('cult converted someone', g.players.some((p) => p.cult && p.role !== 'cult'));
  ev('wolfseer saw a role', g.players.some((p) => p.role === 'wolfseer' && Object.keys(p.knows).length));
  ev('someone died at dusk', g.log.some((x) => String(x).startsWith('Cuối ngày')));
  ev('crier called a second vote', g.log.some((x) => String(x).includes('gõ mõ')));
  ev('monk saved someone', g.log.some((x) => String(x).includes('Sư cụ')));
  ev('scholar shamed voters', g.players.some((p) => p.shame));
  ev('dream sent', g.players.some((p) => p.dreams));
  ev('creditor or gambler shared a win', g.winners.some((i) => ['creditor', 'bettor'].includes(g.players[i].role)));
  ev('two bites in a night', g.kills === 2 || g.log.some((x) => / và /.test(x)));
}

// Old room options still load, presets are valid and the lobby counts match.
const old = W.cleanOpts({ counts: { wolf: 2, seer: 1, guard: 1, witch: 1, hunter: 0 }, reveal: true, dayLen: 180 });
assert(old.roles.wolf === 2 && old.roles.seer === 1 && !old.roles.hunter, 'old counts option not converted');
for (const [k, roles] of Object.entries(PRESETS)) {
  const o = W.cleanOpts({ roles, reveal: true, dayLen: 180 });
  W.create(o, Array.from({ length: +k }, (_, i) => ({ id: 'p' + i, name: 'P' + i })));
  console.log(`preset ${k} players: balance ${balance(roles, +k)}`);
}

console.log(`OK: ${stats.games} games (seed ${startSeed}), avg ${(stats.nights / stats.games).toFixed(1)} nights, ${stats.moves} moves, ${stats.probes} illegal probes refused`);
console.log('winners:', stats.winners);
console.log('events:', stats.events);
console.log('roles dealt:', Object.keys(stats.roles).length, 'distinct');
if (GAMES >= 300) assert(!missing().length, missing().join(', '));
console.log('fx events seen', fxSeen);
