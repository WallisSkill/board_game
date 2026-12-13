// Games that stop after a while: 40 rounds in Dungeon Mayhem, 7 reshuffles in UNO and BANG!. Run: node test/cap.mjs
import assert from 'node:assert/strict';
import * as U from '../public/games/colors.js';
import * as B from '../public/games/mien-tay.js';
import * as D from '../public/games/dungeon.js';
import { ladders } from '../src/rank.js';

const people = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));

// The switch: on unless somebody turned it off, and always on in ranked games.
for (const E of [U, B, D]) {
  assert.equal(E.defaults().cap, true);
  assert.deepEqual([{}, { cap: true }, { cap: false }].map((o) => E.cleanOpts(o).cap), [true, true, false]);
}
for (const l of ladders({ U, B, D })) assert.equal(l.ranked.opts(l.ranked.min).cap, true, l.key);

/* ---------- Dungeon Mayhem ---------- */
let now = 1e12;
Date.now = () => now;
let timed = 0;
for (let n = 0; n < 300; n++) {
  const g = D.create({ ...D.defaults(), seats: 2 + (n % 5), cap: n % 6 !== 5 }, people(2 + (n % 5)), { ban: [] });
  for (const p of g.ps) p.bot = p.set = true;
  const turns = new Map();
  let at = '';
  while (g.phase !== 'over') {
    now += D.nextTick(g);
    D.tick(g);
    const E = g.E, k = E.round + ':' + E.cur;
    if (k !== at && !E.over) turns.set(E.cur, (turns.get(E.cur) || 0) + 1);
    at = k;
    assert.ok(E.round <= (g.o.cap ? 40 : 200), 'the round limit is passed');
  }
  const { E } = g, v = D.view(g, 'p0');
  assert.equal(v.cap.max, g.o.cap ? 40 : 200);
  if (E.final.how !== 'time') continue;
  timed++;
  assert.equal(E.round, v.cap.max);
  const live = E.players.filter((p) => p.alive), sum = (p) => p.hp + p.wards.reduce((a, w) => a + w.max - w.dmg, 0), most = Math.max(...live.map(sum));
  if (!E.drawGame) assert.equal(sum(E.players.find((p) => p.id === E.winner)), most, 'health and shields decide');
  else assert.ok(live.filter((p) => sum(p) === most).length > 1, 'a draw without equals');
  const had = live.map((p) => turns.get(p.i));
  assert.ok(Math.max(...had) - Math.min(...had) <= 1, 'somebody had more turns: ' + had); // the first turn of all is not counted above
}
assert.ok(timed > 10, 'no game ran out of rounds');

/* ---------- UNO ---------- */
const uno = (cap, hands) => {
  const g = U.create({ ...U.defaults(), bots: 0, cap }, people(hands.length));
  let id = 1000;
  const c = (s) => ({ id: id++, c: s[0], v: s.slice(1) });
  hands.forEach((h, i) => (g.ps[i].hand = h.map(c)));
  Object.assign(g, { mix: 6, deck: [], pile: ['g1', 'g2', 'g3', 'r5'].map(c), color: 'r', turn: 0, dir: 1, pending: null });
  U.act(g, 'p0', { k: 'draw' }, false);
  return g;
};
let g = uno(true, [['b1', 'b2'], ['b1', 'b2', 'b3', 'b4'], ['y1', 'y2']]);
assert.deepEqual([g.phase, U.outcome(g), U.view(g, 'p0').cap], ['over', ['p2'], { at: 7, max: 7 }]);
g = uno(true, [['b1', 'b2', 'b3'], ['b9', 'wwild'], ['y9', 'bskip'], ['y8', 'bskip']]);
assert.deepEqual(U.outcome(g), ['p3'], 'as many cards: the fewest points');
g = uno(false, [['b1', 'b2'], ['b1'], ['y1', 'y2']]);
assert.deepEqual([g.phase, U.view(g, 'p0').cap], ['play', null]);

/* ---------- BANG! ---------- */
// hp: what everybody has left, by role in the order they are named here.
const bang = (n, hp, cap = true) => {
  const g = B.create({ ...B.defaults(), seats: n, cap }, people(n), { ban: [] });
  const todo = structuredClone(hp);
  for (const p of g.ps) Object.assign(p, { max: 4, hp: todo[p.role].shift(), hand: [], eq: [], ch: 'bart' });
  for (const p of g.ps) p.alive = p.hp > 0;
  Object.assign(g, { mix: 7, q: [], st: 'main' });
  B.act(g, g.ps[g.turn].id, { k: 'end' }, false);
  return g;
};
const result = (g) => [g.phase, g.winner, g.winners.map((i) => g.ps[i].role).sort().join()];
assert.deepEqual(result(bang(5, { sheriff: [4], deputy: [3], outlaw: [2, 4], traitor: [3] })), ['over', 'law', 'deputy,sheriff']);
assert.deepEqual(result(bang(5, { sheriff: [1], deputy: [0], outlaw: [4, 3], traitor: [1] })), ['over', 'outlaw', 'outlaw,outlaw']);
assert.deepEqual(result(bang(5, { sheriff: [2], deputy: [4], outlaw: [0, 4], traitor: [4] })), ['over', 'traitor', 'traitor']);
assert.deepEqual(result(bang(5, { sheriff: [2], deputy: [2], outlaw: [1, 3], traitor: [1] })), ['over', 'draw', '']);
assert.deepEqual(result(bang(8, { sheriff: [2], deputy: [2, 0], outlaw: [1, 3, 0], traitor: [1, 4] })), ['over', 'traitor', 'traitor']);
assert.deepEqual(result(bang(2, { sheriff: [2], outlaw: [3] })), ['over', 'outlaw', 'outlaw']);
assert.deepEqual(B.outcome(bang(2, { sheriff: [3], outlaw: [3] })), []);
assert.equal(bang(5, { sheriff: [4], deputy: [3], outlaw: [2, 4], traitor: [3] }, false).phase, 'play');

console.log(`OK: the limits of Dungeon Mayhem (${timed} games ran out of rounds), UNO and BANG!`);
