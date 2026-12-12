// Fixed scenarios for the Ma Sói effect events (src/games/ws-fx.js): what each player's screen plays.
// ws-sim.mjs checks the same events over random games for leaks. Run: node test/ws-fx.mjs
import * as W from '../src/games/werewolf.js';

let failed = 0;
const same = (got, want, msg) => {
  if (JSON.stringify(got) === JSON.stringify(want)) return;
  failed++;
  console.log(`  FAIL ${msg}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`);
};
// Seats take the roles in the given order; every call returns what each player saw since the last one.
function game(list, opts = {}) {
  Math.random = () => opts.rnd ?? 0.9999;
  const roles = {};
  for (const r of list) if (r !== 'villager') roles[r] = (roles[r] || 0) + 1;
  const g = W.create({ roles, reveal: true, dayLen: 60 }, list.map((r, i) => ({ id: 'p' + i, name: 'P' + i })));
  list.forEach((r, i) => {
    Object.assign(g.players[i], { role: r, notes: [], knows: {} });
    delete g.players[i].cult;
    delete g.players[i].later;
    if (r === 'drunk') g.players[i].later = 'elder';
  });
  const last = list.map(() => [0, 0]);
  const seen = () => list.map((r, i) => W.view(g, 'p' + i).fx.filter((e) => {
    const k = e.own ? 1 : 0;
    if (e.seq <= last[i][k]) return false;
    last[i][k] = e.seq;
    return true;
  }).map(({ seq, own, ...e }) => e));
  const act = (i, a) => (W.act(g, 'p' + i, a, i === 0), seen());
  const night = (i, ...t) => act(i, { k: 'night', b: 'ok', i: t });
  const force = () => act(0, { k: 'force' });
  const until = (step) => { while (g.phase === 'night' && g.steps[g.step] !== step) force(); };
  const vote = (t, from) => {
    g.dayEnd = 0;
    W.tick(g);
    from.forEach((i) => W.act(g, 'p' + i, { k: 'vote', i: t }, i === 0));
    if (g.phase === 'vote') W.act(g, 'p0', { k: 'force' }, true);
    return seen();
  };
  return { g, act, night, force, until, vote, start: force, last: (s) => s.at(-1) };
}
const kinds = (l) => l.map((e) => e.k);
const test = (name, fn) => {
  console.log(name);
  try { fn(); } catch (e) { failed++; console.log('  ERROR', e.stack); }
};

test('night one introduces twins, minion and pack', () => {
  const { start } = game(['wolf', 'cub', 'minion', 'twin', 'twin', 'villager', 'villager', 'villager']);
  const s = start(), n = { k: 'night', n: 1 };
  same(s[0], [n, { k: 'pack', list: [1] }], 'wolf');
  same(s[1], [n, { k: 'pack', list: [0] }], 'cub');
  same(s[2], [n, { k: 'minion', list: [0, 1] }], 'minion');
  same(s[3], [n, { k: 'twins', i: 4 }], 'twin');
  same(s[5], [n], 'villager');
});

test('the hanged player is named, not the lover with a lower seat', () => {
  const t = game(['villager', 'villager', 'wolf', 'cupid', 'villager', 'villager', 'villager']);
  t.start();
  t.night(3, 0, 4);
  t.until();
  const s = t.vote(4, [1, 2, 3]);
  same(s[5], [{ k: 'hang', i: 4 }, { k: 'broken', dead: [0] }], 'public scene');
  same(s[1], [{ k: 'ballot', i: 4 }, { k: 'hang', i: 4 }, { k: 'broken', dead: [0] }], 'a voter also sees the ballot');
});

test('the seer sees a second look at the same player', () => {
  const t = game(['seer', 'wolf', 'villager', 'villager', 'villager', 'villager']);
  t.start();
  for (let k = 0; k < 2; k++) {
    t.until('seer');
    same(t.night(0, 1)[0], [{ k: 'seer', i: 1, wolf: true }], `look ${k + 1}`);
    t.until();
    t.vote(-1, [1, 2, 3]);
    t.force();
  }
});

test('apprentice, elder, cursed and cub react to the morning', () => {
  let t = game(['villager', 'seer', 'apprentice', 'wolf', 'villager', 'villager', 'villager']);
  t.start();
  t.until('wolf');
  t.night(3, 1);
  let s = [];
  while (t.g.phase === 'night') s = t.force();
  same(kinds(s[2]), ['dawn', 'gift'], 'apprentice');
  same(kinds(s[4]), ['dawn'], 'others learn nothing');
  t = game(['villager', 'elder', 'wolf', 'villager', 'villager', 'villager']);
  t.start();
  s = t.night(2, 1);
  same(kinds(s[1]), ['dawn', 'tough'], 'elder');
  same(kinds(s[2]), ['claw', 'bite', 'dawn'], 'the wolf is not told');
  t = game(['villager', 'cursed', 'wolf', 'minion', 'villager', 'villager', 'villager', 'villager']);
  t.start();
  s = t.night(2, 1);
  same([1, 2, 3, 4].map((i) => s[i].some((e) => e.k === 'turn')), [true, true, true, false], 'turning: self, pack, minion');
  t = game(['villager', 'cub', 'wolf', 'villager', 'villager', 'villager', 'villager', 'villager']);
  t.start();
  t.until();
  s = t.vote(1, [2, 3, 4]);
  same(s[2].at(-1), { k: 'rage', i: 1 }, 'pack enraged');
  same(kinds(s[5]), ['hang'], 'the village does not see the rage');
});

test('a caught girl: she and the pack know', () => {
  const t = game(['villager', 'girl', 'wolf', 'cub', 'villager', 'villager', 'villager'], { rnd: 0 });
  t.start();
  t.until('girl');
  const s = t.act(1, { k: 'night', b: 'peek' });
  same(s[1], [{ k: 'peek', i: 2, caught: true }], 'girl');
  same([s[2], s[3], s[4]], [[{ k: 'caught', i: 1 }], [{ k: 'caught', i: 1 }], []], 'pack and villager');
});

test('reckless shot, hunter aim and hold fire', () => {
  let t = game(['reckless', 'villager', 'wolf', 'villager', 'villager', 'villager']);
  t.start();
  t.until();
  same(t.act(0, { k: 'day', i: [1] })[4], [{ k: 'duel', by: 0, i: 1, hit: false }], 'miss');
  t = game(['villager', 'hunter', 'wolf', 'villager', 'villager', 'villager']);
  t.start();
  const s = t.night(2, 1);
  same(kinds(s[4]), ['dawn', 'aim'], 'aim');
  same(t.act(1, { k: 'shoot', i: -1 })[4], [{ k: 'nofire', i: 1 }], 'no shot');
});

test('a cue from the rules reaches only its audience, late ones after the scene', () => {
  const t = game(['villager', 'villager', 'wolf', 'villager', 'villager', 'villager']);
  t.start();
  const real = Object.getOwnPropertyDescriptor(t.g, 'news');
  Object.defineProperty(t.g, 'news', { configurable: true, get: () => '', set: () => (t.g.cues ||= []).push({ k: 'x', to: [1], late: 1 }, { k: 'y', to: [1] }) });
  const s = t.night(2, 3);
  Object.defineProperty(t.g, 'news', real);
  same(kinds(s[1]), ['y', 'dawn', 'x'], 'order');
  same(kinds(s[4]), ['dawn'], 'others');
  same('cues' in t.g, false, 'cues are cleared');
});

console.log(failed ? `${failed} failed` : 'All effect scenarios passed');
process.exit(failed ? 1 : 0);
