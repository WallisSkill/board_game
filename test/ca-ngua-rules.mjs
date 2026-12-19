// The rules of Cá Ngựa, one by one, on boards set up by hand. Run: node test/ca-ngua-rules.mjs
import assert from 'node:assert/strict';
import * as H from '../public/games/ca-ngua.js';
import { FIELDS, TRICKS, HOLD } from '../public/ca-ngua-cards.js';

let clock = 1e12, n = 0;
Date.now = () => clock;
const test = (what, f) => { try { f(); n++; } catch (e) { console.error('FAIL', what); throw e; } };
const people = (k) => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));
// A game with these horses, seat by seat; the first seat plays. dice: thrown already, unless null.
function table(horses, dice, opts = {}) {
  const g = H.create({ ...H.defaults(), one: false, seats: horses.length, need: 4, ...(dice && { dice: dice.length }), ...opts }, people(horses.length));
  g.ps.sort((a, b) => a.id.localeCompare(b.id)).forEach((p, i) => Object.assign(p, { c: horses.length === 2 ? i * 2 : i, h: horses[i].slice(), cards: [] }));
  Object.assign(g, { turn: 0, st: 'roll' });
  return dice ? thrown(g, dice) : g;
}
const thrown = (g, dice) => Object.assign(g, { st: 'move', dice, left: dice.slice(), more: H.lucky(g.o, dice) });
// The next throws come out as told.
const real = Math.random;
const force = (...d) => { Math.random = () => (d.length ? (d.shift() - 0.5) / 6 : real()); };
const list = (g) => H.moves(g).map((x) => `${x.k}:${x.d}>${x.to}${x.hit != null ? '!' + x.hit : ''}`).sort().join(' ');
const go = (g, h, d, p) => H.act(g, g.ps[g.turn].id, { k: 'move', h, d, p });
const card = (g, c, x = {}) => H.act(g, g.ps[g.turn].id, { k: 'card', c, p: 0, ...x });
const no = (f, re) => assert.throws(f, (e) => !!e.msg && re.test(String(e.msg)));
const HOME = [-1, -1, -1, -1];

test('the board', () => {
  assert.deepEqual([H.square(0, 0), H.square(1, 0), H.square(3, 14), H.square(2, 55)], [0, 14, 0, 27]);
  // Every gate is the square right before where that side comes out.
  for (let c = 0; c < 4; c++) assert.equal((H.square(c, 55) + 1) % 56, H.square(c, 0));
  assert.deepEqual([[61, 60, 3, -1], [60, 59, 58, -1], [61, 59, 60, 58]].map(H.arrived), [2, 0, 4]);
});
test('coming out', () => {
  assert.equal(list(table([HOME, HOME], [6])), '0:0>0');
  assert.equal(list(table([HOME, HOME], [1])), '');
  assert.equal(list(table([HOME, HOME], [1], { one: true })), '0:0>0');
  assert.equal(list(table([HOME, HOME], [3, 3])), '0:0>0');
  assert.equal(list(table([HOME, HOME], [1, 6])), '');
  assert.equal(list(table([HOME, HOME], [1, 6], { one: true })), '0:0>0');
  assert.equal(list(table([HOME, HOME], [6, 5], { one: true })), '');
  // Not while one's own stands there, but that one may go on.
  assert.equal(list(table([[0, -1, -1, -1], HOME], [6])), '0:6>6');
  // Coming out takes the whole throw and gives another one.
  const g = table([HOME, HOME], [3, 3]);
  go(g, 0, 0);
  assert.deepEqual([g.ps[0].h[0], g.turn, g.st, g.left], [0, 0, 'roll', []]);
  // Somebody else's horse on that square is kicked.
  const k = table([HOME, [28, -1, -1, -1]], [6]);
  assert.equal(list(k), '0:0>0!1');
  go(k, 0, 0);
  assert.deepEqual([k.ps[1].h[0], k.ps[0].kicks, k.ps[0].did], [-1, 1, { kick: 1 }]);
});
test('moving, blocking and kicking', () => {
  // Opposite sides: p1 at 2 stands on square 30, which p0 reaches as 30.
  assert.equal(list(table([[26, 10, -1, -1], [2, -1, -1, -1]], [4])), '0:4>30!1 1:4>14');
  assert.equal(list(table([[26, 10, -1, -1], [2, -1, -1, -1]], [5])), '1:5>15', 'nobody gets past');
  assert.equal(list(table([[26, 10, -1, -1], [2, -1, -1, -1]], [5], { jump: true })), '0:5>31 1:5>15');
  assert.equal(list(table([[10, 12, -1, -1], HOME], [2])), '1:2>14', 'nor onto one’s own');
  assert.equal(list(table([[10, 12, -1, -1], HOME], [3])), '1:3>15', 'nor past one’s own');
  const g = table([[26, -1, -1, -1], [2, -1, -1, -1]], [4]);
  go(g, 0, 4);
  assert.deepEqual([g.ps[0].h[0], g.ps[1].h[0], g.turn], [30, -1, 1], 'a kick alone gives no second throw');
  const b = table([[26, -1, -1, -1], [2, -1, -1, -1]], [4], { bonus: true });
  go(b, 0, 4);
  assert.deepEqual([b.turn, b.st], [0, 'roll']);
  // A six is another throw.
  const s = table([[3, -1, -1, -1], HOME], [6]);
  go(s, 0, 6);
  assert.deepEqual([s.ps[0].h[0], s.turn, s.st], [9, 0, 'roll']);
});
test('two dice are two moves', () => {
  const g = table([[3, 20, -1, -1], HOME], [2, 5]);
  assert.equal(list(g), '0:2>5 0:5>8 1:2>22 1:5>25');
  go(g, 0, 2);
  assert.deepEqual([g.left, g.turn, list(g)], [[5], 0, '0:5>10 1:5>25']);
  go(g, 0, 5);
  assert.deepEqual([g.ps[0].h[0], g.turn, g.st], [10, 1, 'roll']);
  // The second die is lost when it moves nothing.
  const x = table([[52, -1, -1, -1], HOME], [3, 5]);
  go(x, 0, 3);
  assert.equal(list(table([[55, -1, -1, -1], HOME], [5])), '0:5>60');
  assert.deepEqual([x.ps[0].h[0], x.left], [55, [5]]);
});
test('the gate and the stairs', () => {
  assert.equal(list(table([[53, -1, -1, -1], HOME], [2])), '0:2>55');
  assert.equal(list(table([[53, -1, -1, -1], HOME], [3])), '', 'the gate, exactly');
  assert.equal(list(table([[55, -1, -1, -1], HOME], [4])), '0:4>59');
  assert.equal(list(table([[57, -1, -1, -1], HOME], [4])), '0:4>59', 'the stair with that number');
  assert.equal(list(table([[57, -1, -1, -1], HOME], [2])), '', 'and only upwards');
  assert.equal(list(table([[55, 57, -1, -1], HOME], [4])), '1:4>59', 'nobody on the stairs is passed');
  assert.equal(list(table([[55, 59, -1, -1], HOME], [4])), '', 'nor joined');
  // Straight up.
  assert.equal(list(table([[53, -1, -1, -1], HOME], [3], { easy: true })), '0:3>56');
  assert.equal(list(table([[57, -1, -1, -1], HOME], [2], { easy: true })), '0:2>59');
  assert.equal(list(table([[58, -1, -1, -1], HOME], [5], { easy: true })), '');
  // At the gate one can still be kicked: p0's gate is square 55, 27 for p1.
  assert.equal(list(table([[25, -1, -1, -1], [55, -1, -1, -1]], [2])), '0:2>27!1');
});
test('winning', () => {
  const g = table([[61, 60, 59, 55], HOME], [3]);
  go(g, 3, 3);
  assert.deepEqual([g.phase, g.winner, H.outcome(g), H.nextTick(g)], ['over', 0, ['p0'], null]);
  const two = table([[61, 55, 4, -1], HOME], [5], { need: 2 });
  go(two, 1, 5);
  assert.equal(two.phase, 'over');
  const low = table([[61, 55, 4, -1], HOME], [4], { need: 2 });
  go(low, 1, 4);
  assert.equal(low.phase, 'play', 'stair 4 is not stair 5');
});
test('what is refused', () => {
  const g = table([[3, -1, -1, -1], HOME], null, { dice: 1 });
  no(() => H.act(g, 'p1', { k: 'roll' }), /Chưa tới lượt/);
  no(() => go(g, 0, 3), /tung xúc xắc trước/);
  force(4);
  H.act(g, 'p0', { k: 'roll' });
  Math.random = real;
  assert.deepEqual([g.dice, g.st], [[4], 'move']);
  no(() => H.act(g, 'p0', { k: 'roll' }), /Bạn tung rồi/);
  no(() => go(g, 1, 4), /không đi được nước này/);
  no(() => go(g, 0, 5), /không đi được nước này/);
  no(() => H.act(g, 'p0', { k: 'pass' }), /phải đi/);
  const was = JSON.stringify(g);
  H.act(g, 'nobody', { k: 'roll' });
  H.act(g, 'p0', { k: 'toString' });
  assert.equal(JSON.stringify(g), was);
});
test('the clock', () => {
  const g = table([[3, 20, -1, -1], HOME], null, { dice: 1 });
  H.act(g, 'p0', { k: 'again' }, true); // not before the end
  force(2);
  H.act(g, 'p0', { k: 'roll' });
  Math.random = real;
  assert.equal(H.nextTick(g), H.SHOW.roll + H.TURN_TIMEOUT, 'two moves: time to choose');
  assert.equal(H.tick(g), false);
  clock += H.nextTick(g);
  assert.ok(H.tick(g) && g.turn === 1 && g.ps[0].idle);
  // The next time nobody waits that long for them, until they are back.
  Object.assign(g, { turn: 0, st: 'roll', at: clock, wait: 0 });
  force(2);
  H.tick(g);
  Math.random = real;
  assert.ok(H.nextTick(g) < 6000);
  go(g, 0, 2);
  assert.equal(g.ps[0].idle, false);
  // Nothing to choose: it goes on by itself.
  const o = table([[3, -1, -1, -1], HOME], null, { dice: 1 });
  force(2);
  H.act(o, 'p0', { k: 'roll' });
  Math.random = real;
  assert.ok(H.nextTick(o) < 2000);
  clock += H.nextTick(o);
  H.tick(o);
  assert.deepEqual([o.ps[0].h[0], o.turn], [5, 1]);
});

/* ---------- Đường Làng ---------- */
const F = Object.fromEntries(Object.entries(FIELDS).map(([k, x]) => [k, x.at])), fields = { fields: true };
test('whirlwind, grass, village hall and mud', () => {
  const w = table([[F.gio - 2, -1, -1, -1], HOME], [2], fields);
  go(w, 0, 2);
  assert.equal(w.ps[0].h[0], F.gio + 14);
  // It kicks, once only, and does not blow past the gate.
  const k = table([[14 + F.gio - 2, -1, -1, -1], [F.gio, -1, -1, -1]], [2], fields);
  go(k, 0, 2);
  assert.deepEqual([k.ps[0].h[0], k.ps[1].h[0]], [28 + F.gio, -1]);
  const e = table([[42 + F.gio - 2, -1, -1, -1], HOME], [2], fields);
  go(e, 0, 2);
  assert.equal(e.ps[0].h[0], 42 + F.gio);
  const own = table([[F.gio - 2, 14 + F.gio, -1, -1], HOME], [2], fields);
  go(own, 0, 2);
  assert.equal(own.ps[0].h[0], F.gio, 'not onto one’s own');
  const g = table([[F.co - 2, -1, -1, -1], HOME], [2], fields);
  go(g, 0, 2);
  assert.deepEqual([g.turn, g.st], [0, 'roll'], 'grass: once more');
  assert.equal(list(table([[28 + F.dinh - 2, -1, -1, -1], [F.dinh, -1, -1, -1]], [2], fields)), '', 'nobody is kicked in the village hall');
  assert.equal(list(table([[28 + F.dinh - 2, -1, -1, -1], [F.dinh, -1, -1, -1]], [2])), `0:2>${28 + F.dinh}!1`, 'unless there is none');
  const m = table([[F.bun - 2, 30, -1, -1], [20, -1, -1, -1]], [2], fields);
  go(m, 0, 2);
  assert.equal(m.turn, 1);
  const pass = () => { Object.assign(m, { st: 'move', dice: [2], left: [], more: false, at: clock, wait: 0 }); H.tick(m); };
  pass();
  assert.equal(m.turn, 0);
  thrown(m, [2]);
  assert.equal(list(m), '1:2>32', 'stuck for a turn');
  go(m, 1, 2);
  pass();
  thrown(m, [2]);
  assert.equal(list(m), `0:2>${F.bun + 2} 1:2>34`, 'and free again');
});

/* ---------- Thẻ Mưu ---------- */
const tricks = { tricks: true, dice: 1 };
function holding(horses, cards, more = {}) {
  const g = table(horses, null, { ...tricks, ...more });
  g.ps[0].cards = cards.slice();
  return g;
}
test('the cards', () => {
  for (const c of Object.keys(TRICKS)) assert.ok(TRICKS[c].w > 0 && ['roll', 'move'].includes(TRICKS[c].when));
  const a = holding([[10, -1, -1, -1], HOME], ['so', 'phi']);
  card(a, 'so', { p: undefined, v: 5 });
  assert.deepEqual([a.dice, a.st, a.ps[0].cards, a.fix], [[5], 'move', ['phi'], null]);
  const b = holding([[10, -1, -1, -1], HOME], ['phi', 'so']);
  card(b, 'phi', { h: 0 });
  assert.deepEqual([b.ps[0].h[0], b.st, b.turn], [14, 'roll', 0], 'and the dice are still to be thrown');
  no(() => card(b, 'so', { p: undefined, v: 2 }), /một Thẻ Mưu/);
  const c = holding([HOME, [28, -1, -1, -1]], ['ra']);
  card(c, 'ra', { h: 0 });
  assert.deepEqual([c.ps[0].h[0], c.ps[1].h[0], c.st], [0, -1, 'roll']);
  const d = holding([[10, -1, -1, -1], [20, 3, -1, -1]], ['day']);
  no(() => card(d, 'day', { p: undefined, i: 1, j: 2 }), /chưa dùng được/);
  card(d, 'day', { p: undefined, i: 1, j: 0 });
  assert.deepEqual(d.ps[1].h, [15, 3, -1, -1]);
  // Behind it stands another horse: only up to there. And never further back than where it came out.
  const e = holding([[10, -1, -1, -1], [20, 17, 2, -1]], ['day', 'day']);
  assert.deepEqual(H.plays(e).map((x) => [x.j, x.to]), [[0, 18], [1, 12], [2, 0]]);
  const f = holding([[10, 55, 56, -1], [20, 56, -1, -1]], ['doi']);
  assert.deepEqual(H.plays(f).map((x) => [x.k, x.i, x.j]), [[0, 1, 0], [1, 1, 0]], 'only on the track');
  card(f, 'doi', { h: 0, i: 1, j: 0 });
  assert.deepEqual([f.ps[0].h[0], f.ps[1].h[0]], [48, 38]);
});
test('rolling again, and the charm', () => {
  const g = holding([[10, 30, -1, -1], HOME], ['lai']);
  assert.equal(H.plays(g).length, 0, 'not before the first throw');
  force(6, 2);
  H.act(g, 'p0', { k: 'roll' });
  card(g, 'lai', { p: undefined });
  Math.random = real;
  assert.deepEqual([g.dice, g.more], [[2], false], 'the six is gone, and its second throw too');
  // With no move at all there is still time to play it, or to let it be.
  const s = holding([[10, -1, -1, -1], [39, -1, -1, -1]], ['lai']);
  s.ps[0].h = [53, -1, -1, -1];
  force(5);
  H.act(s, 'p0', { k: 'roll' });
  Math.random = real;
  assert.ok(!H.moves(s).length && H.nextTick(s) > 10000);
  H.act(s, 'p0', { k: 'pass' });
  assert.equal(s.turn, 1);
  const w = holding([[10, -1, -1, -1], [36, -1, -1, -1]], ['bua']);
  card(w, 'bua', { h: 0 });
  force(2);
  Object.assign(w, { turn: 1 });
  H.act(w, 'p1', { k: 'roll' });
  Math.random = real;
  assert.equal(list(w), '', 'nobody kicks a horse with a charm');
  w.ps[1].cards = ['day', 'doi'];
  Object.assign(w, { st: 'roll', played: false });
  assert.equal(H.plays(w).length, 0, 'nor pulls it');
  Object.assign(w, { st: 'move', dice: [2], left: [], more: false, at: clock, wait: 0 });
  H.tick(w);
  assert.deepEqual([w.turn, w.ps[0].ward], [0, [0, 0, 0, 0]], 'until its owner plays again');
});
test('drawing cards', () => {
  const g = holding([[F.mua - 2, -1, -1, -1], [14, -1, -1, -1]], ['so']);
  thrown(g, [2]);
  go(g, 0, 2);
  assert.equal(g.ps[0].cards.length, 2);
  const full = holding([[F.mua2 - 2, -1, -1, -1], HOME], ['so', 'so', 'so']);
  thrown(full, [2]);
  go(full, 0, 2);
  assert.equal(full.ps[0].cards.length, HOLD);
  const k = holding([[26, -1, -1, -1], [2, -1, -1, -1]], []);
  thrown(k, [4]);
  go(k, 0, 4);
  assert.equal(k.ps[1].cards.length, 1, 'whoever is kicked draws one');
  // Only the owner sees them.
  const v = H.view(k, 'p0');
  assert.deepEqual([v.cards, v.ps[1].n, JSON.stringify(v.ps).includes('cards')], [[], 1, false]);
  assert.equal(H.create({ ...H.defaults(), tricks: true }, people(4)).ps.every((p) => p.cards.length === 1), true);
});

/* ---------- Đồng Đội ---------- */
test('partners', () => {
  const team = { team: true };
  assert.equal(H.create({ ...H.defaults(), team: true, seats: 3 }, people(3)).team, false, 'four, or everybody for themselves');
  // p2 at 2 stands on square 30: p0 neither kicks nor passes it; p1 at 16 stands there too.
  assert.equal(list(table([[26, -1, -1, -1], HOME, [2, -1, -1, -1], HOME], [4], team)), '');
  assert.equal(list(table([[26, -1, -1, -1], [16, -1, -1, -1], HOME, HOME], [4], team)), '0:4>30!1');
  // Whoever is done moves the partner's horses as well as their own.
  const g = table([[61, 60, 10, -1], HOME, [5, -1, -1, -1], HOME], [4], { ...team, need: 2 });
  assert.deepEqual(H.moves(g).map((x) => [x.p, x.k, x.to]), [[0, 2, 14], [2, 0, 9]]);
  go(g, 0, 4, 2);
  assert.deepEqual([g.ps[2].h[0], g.ps[0].h[2], g.phase], [9, 10, 'play'], 'one alone does not win');
  const w = table([[61, 60, 10, -1], HOME, [61, 55, -1, -1], HOME], [5], { ...team, need: 2 });
  go(w, 1, 5, 2);
  assert.deepEqual([w.phase, H.outcome(w).sort()], ['over', ['p0', 'p2']]);
  // A team of which one has left plays on alone, and one without opponents has won.
  const l = table([[61, 60, 10, -1], HOME, HOME, HOME], null, { ...team, need: 2 });
  H.gone(l, 'p1');
  assert.equal(l.phase, 'play');
  H.gone(l, 'p3');
  assert.deepEqual([l.phase, H.outcome(l).sort()], ['over', ['p0', 'p2']]);
  // Done, and waiting for a partner who then walks out: that is enough, whoever's turn it is.
  for (const turn of [0, 1, 2]) {
    const d = table([[61, 60, -1, -1], HOME, [5, -1, -1, -1], HOME], null, { ...team, need: 2 });
    d.turn = turn;
    H.gone(d, 'p2');
    assert.deepEqual([d.phase, H.outcome(d)], ['over', ['p0']], `turn ${turn}`);
  }
  // Not done yet: plays on alone, and the other team's partner leaving changes nothing for this one.
  const e = table([[61, 10, -1, -1], HOME, [5, -1, -1, -1], HOME], null, { ...team, need: 2 });
  H.gone(e, 'p2');
  assert.equal(e.phase, 'play');
});

/* ---------- Leaving ---------- */
test('leaving', () => {
  const g = table([[26, -1, -1, -1], [2, 61, -1, -1], [5, -1, -1, -1]], [3]);
  H.gone(g, 'p0');
  assert.deepEqual([g.turn, g.st, g.ps[0].h, g.ps[0].out, H.isOut(g, 'p0'), H.isOut(g, 'p1')], [1, 'roll', HOME, true, true, false]);
  assert.equal(H.view(g, 'p1').ps[0].gone, true);
  H.gone(g, 'p1');
  assert.deepEqual([g.phase, H.outcome(g)], ['over', ['p2']]);
  H.act(g, 'p2', { k: 'again' }, true);
  assert.deepEqual(g.ps.filter((p) => !p.bot).map((p) => p.id), ['p2']);
});
console.log(`OK: ${n} rules of Cá Ngựa`);
