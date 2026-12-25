// The rules of Cờ Tỷ Phú, one by one, on boards set up by hand. Run: node test/ty-phu-rules.mjs
import assert from 'node:assert/strict';
import * as T from '../public/games/ty-phu.js';
import { MAPS, SHARES, TAX, YARD, sharePrice, yardLeft, taxOf, SQUARES, SIZE, JAIL, LANDS, MARKETS, REGIONS, EVENTS, GOALS, GOAL, rent, wealth, raisable, buildCost, whyNot, inRegion } from '../public/ty-phu-data.js';

let clock = 1e12, n = 0;
Date.now = () => clock;
const test = (what, f) => { try { f(); n++; } catch (e) { console.error('FAIL', what); throw e; } };
const people = (k) => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));
const at = (name) => { const s = SQUARES.findIndex((q) => q.n === name); assert.ok(s >= 0, name); return s; };
const HUE = at('Huế'), SAPA = at('Sa Pa'), MOC = at('Mộc Châu'), MU = at('Mù Cang Chải'), HN = at('Hà Nội'), SG = at('Sài Gòn');
// p0 to move, everybody with 1000 and at home. own: { square: [owner, level, pawned] }.
function table(k = 3, opts = {}, own = {}) {
  const g = T.create({ ...T.defaults(), seats: k, ...opts }, people(k));
  g.ps.sort((a, b) => a.id.localeCompare(b.id)).forEach((p) => (p.cash = 1000));
  Object.assign(g, { turn: 0, first: 0, news: null, own: Object.fromEntries(Object.entries(own).map(([s, [o, lv = 0, mort = false]]) => [s, { o, lv, mort }])) });
  return g;
}
const real = Math.random;
// The next throws come out as told.
const force = (...d) => { Math.random = () => (d.length ? (d.shift() - 0.5) / 6 : real()); };
const roll = (g, a, b, who = g.turn) => { force(a, b); try { T.act(g, 'p' + who, { k: 'roll' }); } finally { Math.random = real; } };
const act = (g, i, a) => T.act(g, 'p' + i, a);
const no = (f, re) => assert.throws(f, (e) => !!e.msg && re.test(String(e.msg)), String(re));
const story = (g, c, i = 0) => { g.deck = [c]; g.ps[i].at = at('Chuyện Dọc Đường') - 3; roll(g, 1, 2, i); };

test('the board is our own and adds up', () => {
  assert.equal(SIZE, 32);
  assert.deepEqual([0, 8, 16, 24].map((s) => SQUARES[s].k), ['home', 'jail', 'fest', 'fly']);
  assert.deepEqual([LANDS.length, MARKETS.length, MAPS.small.regions.length], [23, 3, 7]);
  assert.deepEqual(MAPS.small.regions.map((r) => inRegion(r).length), [3, 3, 3, 3, 3, 3, 2]);
  const B = MAPS.big;
  assert.deepEqual([B.size, 2 * (B.long + B.wide) - 4, B.lands.length, B.markets.length, B.rails.length, B.utils.length, B.regions.length], [48, 48, 36, 4, 4, 2, REGIONS.length]);
  assert.deepEqual([0, B.long - 1, B.long + B.wide - 2, 2 * B.long + B.wide - 3].map((s) => B.squares[s].k), ['home', 'jail', 'fest', 'fly'], 'the corners');
  assert.deepEqual(B.regions.map((r) => B.in(r).length), [3, 3, 3, 3, 3, 3, 3, 3, 2]);
  for (const k of ['jail', 'fest', 'fly', 'lot', 'stock']) assert.equal(B.squares[B.at[k]].k, k);
  for (const E of Object.values(EVENTS)) assert.ok([E.gain, E.lose, E.each, E.all, E.keep, E.back, E.to].filter((x) => x !== undefined).length === 1, 'one effect each');
});
test('rent', () => {
  const g = table(3, {}, { [HUE]: [1], [at('Phong Nha')]: [1, 2], [SAPA]: [1, 0, true], [MARKETS[0]]: [2], [MARKETS[1]]: [2] });
  assert.deepEqual([rent(g, HUE), rent(g, at('Phong Nha')), rent(g, SAPA), rent(g, MOC)], [20, 160, 0, 0]);
  assert.equal(rent(g, MARKETS[0], 9), 9 * 14 - 1, 'rounded to five');
  g.own[at('Ninh Bình')] = { o: 1, lv: 0, mort: false };
  assert.deepEqual([rent(g, HUE), rent(g, at('Phong Nha'))], [40, 325], 'a whole region: twice as much');
  g.fest = HUE;
  assert.equal(rent(g, HUE), 85);
  g.news = { r: 2, up: false };
  assert.equal(rent(g, HUE), 40);
  const late = table(3, { rounds: 0 }, { [HUE]: [1, 1] });
  const was = rent(late, HUE);
  late.round = 40;
  assert.deepEqual([was, rent(late, HUE)], [75, 145], 'a game without a last round gets dearer');
});
test('buying', () => {
  const g = table();
  roll(g, 1, 1);
  assert.deepEqual([g.pend.k, g.pend.sq, g.ps[0].at], ['buy', SAPA, 2]);
  no(() => act(g, 1, { k: 'buy', yes: true }), /người khác/);
  act(g, 0, { k: 'buy', yes: true });
  assert.deepEqual([g.own[SAPA], g.ps[0].cash, g.turn, g.pend], [{ o: 0, lv: 0, mort: false }, 880, 0, null], 'a double: once more');
  roll(g, 1, 3);
  assert.deepEqual([g.turn, g.pend.k], [0, 'buy']);
  act(g, 0, { k: 'buy', yes: true });
  assert.equal(g.turn, 1);
});
test('rent is paid, and Home pays wages', () => {
  const g = table(3, {}, { [HUE]: [1, 1] });
  g.ps[0].at = HUE - 3;
  roll(g, 1, 2);
  assert.deepEqual([g.ps[0].cash, g.ps[1].cash, g.ps[1].got, g.turn], [925, 1075, 75, 1]);
  const h = table(3, {}, { [MOC]: [0] });
  h.ps[0].at = 30;
  roll(h, 1, 2);
  assert.deepEqual([h.ps[0].at, h.ps[0].cash, h.ps[0].laps], [1, 1000 + T.WAGE, 1]);
});
test('auctions', () => {
  const g = table();
  roll(g, 1, 3);
  act(g, 0, { k: 'buy' });
  assert.deepEqual([g.pend.k, g.pend.sq], ['bid', MU]);
  no(() => act(g, 1, { k: 'bid', n: 50 }), /ít nhất 60/);
  no(() => act(g, 1, { k: 'bid', n: 5000 }), /không đủ tiền/);
  act(g, 1, { k: 'bid', n: 60 });
  no(() => act(g, 1, { k: 'bid', n: 90 }), /cao nhất/);
  act(g, 2, { k: 'bid', n: 80 });
  act(g, 0, { k: 'drop' });
  no(() => act(g, 0, { k: 'bid', n: 100 }), /thôi đấu giá/);
  assert.equal(g.pend.k, 'bid');
  act(g, 1, { k: 'drop' });
  assert.deepEqual([g.own[MU].o, g.ps[2].cash, g.turn], [2, 920, 1], 'nobody else is left: sold');
  // The hammer falls by itself, also when nobody wants it.
  const h = table();
  roll(h, 1, 3);
  act(h, 0, { k: 'buy' });
  clock += T.nextTick(h);
  T.tick(h);
  assert.deepEqual([h.own[MU], h.turn], [undefined, 1]);
  // Without auctions the turn is simply over.
  const x = table(3, { auction: false });
  roll(x, 1, 3);
  act(x, 0, { k: 'buy' });
  assert.deepEqual([x.pend, x.turn], [null, 1]);
});
test('building', () => {
  const g = table(3, {}, { [HUE]: [0], [SAPA]: [1], [HN]: [0, 3], [MARKETS[0]]: [0], [MOC]: [0, 0, true] });
  no(() => act(g, 1, { k: 'build', s: SAPA }), /Chưa tới lượt/);
  no(() => act(g, 0, { k: 'build', s: SAPA }), /không phải của bạn/);
  no(() => act(g, 0, { k: 'build', s: MARKETS[0] }), /không phải của bạn/);
  no(() => act(g, 0, { k: 'build', s: MOC }), /cầm cố/);
  no(() => act(g, 0, { k: 'build', s: HN }), /trọn vùng/);
  act(g, 0, { k: 'build', s: HUE });
  assert.deepEqual([g.own[HUE].lv, g.ps[0].cash, buildCost(g, 0, HUE)], [1, 1000 - 110, 110]);
  no(() => act(g, 0, { k: 'build', s: HUE }), /Mỗi vòng/);
  g.round++;
  act(g, 0, { k: 'build', s: HUE });
  g.own[SG] = { o: 0, lv: 0, mort: false };
  act(g, 0, { k: 'build', s: HN });
  assert.equal(g.own[HN].lv, 4);
  g.round++;
  no(() => act(g, 0, { k: 'build', s: HN }), /cao nhất/);
  g.ps[0].cash = 50;
  no(() => act(g, 0, { k: 'build', s: HUE }), /không đủ tiền/);
});
test('every land goes up to the top, and the page says why not', () => {
  for (const M of Object.values(MAPS)) for (const s of M.lands.filter((x) => M.squares[x].k === 'land')) {
    const g = table(2, { map: M.k, rounds: 0, scarce: false }, { [s]: [0] }), sees = () => T.view(g, 'p0'), say = () => String(whyNot(sees(), s));
    g.ps[0].cash = 1e5;
    for (let lv = 1; lv <= M.top; lv++) {
      g.round++;
      if (lv === 4) {
        assert.ok(!sees().can.build.includes(s) && /trọn vùng .*Còn thiếu: /.test(say()), M.squares[s].n);
        for (const y of M.in(M.squares[s].r)) if (y !== s) assert.ok(say().includes(M.squares[y].n), 'the missing ones by name');
        for (const y of M.in(M.squares[s].r)) g.own[y] ||= { o: 0, lv: 0, mort: false };
      }
      assert.ok(sees().can.build.includes(s) && say() === '', `${M.k} ${M.squares[s].n} ${lv}`);
      act(g, 0, { k: 'build', s });
      assert.equal(g.own[s].lv, lv);
      if (lv < M.top && lv !== 3) assert.match(say(), /Mỗi vòng/);
    }
    assert.equal(say(), '', 'nothing left to build');
  }
  const g = table(2, {}, { [HUE]: [0], [SAPA]: [1] });
  assert.equal(whyNot(T.view(g, 'p1'), HUE), '', 'not theirs');
  assert.match(String(whyNot(T.view(g, 'p1'), SAPA)), /chờ tới lượt bạn/);
});
test('selling, pawning, redeeming', () => {
  const g = table(3, {}, { [HUE]: [0, 1] });
  no(() => act(g, 0, { k: 'pawn', s: HUE }), /bán hết nhà/);
  act(g, 0, { k: 'sell', s: HUE });
  assert.equal(g.ps[0].cash, 1050);
  no(() => act(g, 0, { k: 'sell', s: HUE }), /chưa xây/);
  act(g, 0, { k: 'pawn', s: HUE });
  assert.deepEqual([g.ps[0].cash, g.own[HUE].mort, wealth(g, 0)], [1160, true, 1265]);
  no(() => act(g, 0, { k: 'pawn', s: HUE }), /cầm cố rồi/);
  act(g, 0, { k: 'back', s: HUE });
  assert.deepEqual([g.ps[0].cash, g.own[HUE].mort], [1160 - 130, false]);
  no(() => act(g, 0, { k: 'back', s: HUE }), /không bị cầm/);
});
test('debts and going broke', () => {
  const own = { [HUE]: [1, 3], [SAPA]: [0], [MOC]: [0] };
  const g = table(3, {}, own);
  Object.assign(g.ps[0], { at: HUE - 3, cash: 300 });
  assert.deepEqual([rent(g, HUE), raisable(g, 0)], [355, 110]);
  roll(g, 1, 2);
  assert.deepEqual([g.pend.k, g.pend.owe, g.ps[0].cash], ['debt', 355, 300]);
  no(() => act(g, 0, { k: 'settle' }), /thiếu 55/);
  no(() => act(g, 0, { k: 'roll' }), /Đang chờ/);
  act(g, 0, { k: 'pawn', s: SAPA });
  act(g, 0, { k: 'settle' });
  assert.deepEqual([g.ps[0].cash, g.ps[1].cash, g.pend, g.turn], [5, 1355, null, 1]);
  // Out of time: the same, done for them.
  const t = table(3, {}, own);
  Object.assign(t.ps[0], { at: HUE - 3, cash: 300 });
  roll(t, 1, 2);
  clock += T.nextTick(t);
  T.tick(t);
  assert.deepEqual([t.ps[1].cash, t.turn, t.ps[0].alive], [1355, 1, true]);
  // Not enough even so: everything goes to the creditor.
  const b = table(3, {}, own);
  Object.assign(b.ps[0], { at: HUE - 3, cash: 100 });
  roll(b, 1, 2);
  assert.deepEqual([b.ps[0].alive, b.ps[1].cash, b.own[SAPA].o, b.own[MOC].o, b.turn], [false, 1100, 1, 1, 1]);
  no(() => act(b, 0, { k: 'roll' }), /phá sản/);
  // Owed to nobody: the land is free again.
  const f = table(3, {}, { [SAPA]: [0] });
  Object.assign(f.ps[0], { at: at('Trạm Thu Phí') - 3, cash: 10 });
  roll(f, 1, 2);
  assert.deepEqual([f.ps[0].alive, f.own[SAPA], f.pot], [false, undefined, T.POT + 10]);
  // The last one left has won.
  const w = table(2, {}, own);
  Object.assign(w.ps[0], { at: HUE - 3, cash: 100 });
  roll(w, 1, 2);
  assert.deepEqual([w.phase, T.outcome(w), T.nextTick(w)], ['over', ['p1'], null]);
});
test('jail', () => {
  const g = table();
  g.ps[0].at = JAIL - 3;
  roll(g, 1, 2);
  assert.deepEqual([g.ps[0].jail, g.turn], [1, 1]);
  Object.assign(g, { turn: 0 });
  roll(g, 1, 2);
  assert.deepEqual([g.ps[0].jail, g.ps[0].at, g.turn], [2, JAIL, 1]);
  Object.assign(g, { turn: 0 });
  roll(g, 2, 2);
  assert.deepEqual([g.ps[0].jail, g.ps[0].at, g.dbl], [0, JAIL + 4, 0], 'out, without another throw');
  // Paying, the letter, and the third time.
  const p = table();
  Object.assign(p.ps[0], { at: JAIL, jail: 1 });
  act(p, 0, { k: 'bail' });
  assert.deepEqual([p.ps[0].jail, p.ps[0].cash, p.pot, p.turn], [0, 1000 - T.FINE, T.POT + T.FINE, 0]);
  no(() => act(p, 0, { k: 'bail' }), /không ở trong/);
  const c = table();
  Object.assign(c.ps[0], { at: JAIL, jail: 1 });
  no(() => act(c, 0, { k: 'bail', card: true }), /không có Giấy/);
  c.ps[0].bail = 1;
  act(c, 0, { k: 'bail', card: true });
  assert.deepEqual([c.ps[0].jail, c.ps[0].cash, c.ps[0].bail], [0, 1000, 0]);
  const t = table();
  Object.assign(t.ps[0], { at: JAIL, jail: 3 });
  roll(t, 1, 2);
  assert.deepEqual([t.ps[0].cash, t.ps[0].at], [1000 - T.FINE, JAIL + 3]);
  // Three doubles.
  const d = table(3, {}, { 4: [0], 8: [0], 2: [0] });
  d.ps[0].at = 14;
  d.own[18] = d.own[20] = { o: 0, lv: 0, mort: false };
  roll(d, 2, 2);
  roll(d, 1, 1);
  assert.deepEqual([d.turn, d.dbl], [0, 2]);
  roll(d, 3, 3);
  assert.deepEqual([d.ps[0].jail, d.ps[0].at, d.turn], [1, JAIL, 1]);
});
test('toll, lottery, festival, airport', () => {
  const g = table();
  g.ps[0].at = at('Trạm Thu Phí') - 3;
  roll(g, 1, 2);
  assert.deepEqual([g.ps[0].cash, g.pot], [1000 - T.TOLL, T.POT + T.TOLL]);
  g.ps[1].at = at('Xổ Số') - 3;
  roll(g, 1, 2);
  assert.deepEqual([g.ps[1].cash, g.pot], [1000 + T.POT + T.TOLL, T.POT]);
  const f = table(3, {}, { [HUE]: [0], [SAPA]: [1] });
  f.ps[0].at = 13;
  roll(f, 1, 2);
  no(() => act(f, 0, { k: 'fest', s: SAPA }), /của bạn/);
  act(f, 0, { k: 'fest', s: HUE });
  assert.deepEqual([f.fest, f.turn], [HUE, 1]);
  const a = table(3, {}, { [MOC]: [1] });
  a.ps[0].at = 21;
  roll(a, 1, 2);
  assert.equal(a.pend.k, 'fly');
  no(() => act(a, 0, { k: 'fly', s: JAIL }), /ô khác/);
  act(a, 0, { k: 'fly', s: MOC });
  assert.deepEqual([a.ps[0].at, a.ps[0].cash, a.ps[1].cash], [MOC, 1000 - T.FLIGHT + T.WAGE - 10, 1010]);
  const s = table();
  s.ps[0].at = 21;
  roll(s, 1, 2);
  act(s, 0, { k: 'fly' });
  assert.deepEqual([s.ps[0].at, s.ps[0].cash, s.turn], [24, 1000, 1]);
});
test('stories', () => {
  const own = { [HUE]: [0, 2], [SAPA]: [0] }, one = (c, more = {}) => { const g = table(3, {}, own); Object.assign(g.ps[0], more); story(g, c); return g; };
  const cash = (g) => g.ps.map((p) => p.cash);
  assert.deepEqual(cash(one('pho')), [1120, 1000, 1000]);
  assert.deepEqual(cash(one('mua')), [1050, 1000, 1000]);
  assert.deepEqual(cash(one('khach')), [1070, 1000, 1000]);
  assert.deepEqual(cash(one('sinh')), [1080, 960, 960]);
  assert.deepEqual([cash(one('bao')), one('bao').pot], [[940, 1000, 1000], T.POT + 60]);
  assert.deepEqual(cash(one('tra')), [940, 1030, 1030]);
  assert.deepEqual([one('tet').ps[0].at, one('tet').ps[0].cash], [0, 1000 + T.WAGE]);
  assert.deepEqual([one('den').ps[0].jail, one('den').turn], [1, 1]);
  assert.equal(one('tac').ps[0].at, 0);
  assert.equal(one('tat').ps[0].at, 7);
  assert.deepEqual([one('lanh').ps[0].bail, one('giam').ps[0].half], [1, 1]);
  assert.equal(one('ve').pend.k, 'fly');
  // A present never breaks anybody.
  const g = table();
  g.ps[1].cash = 15;
  story(g, 'sinh');
  assert.deepEqual(cash(g), [1055, 0, 960]);
  // The voucher halves the next large rent, and only a large one.
  const h = table(3, {}, { [HUE]: [1, 1], [SAPA]: [1] });
  h.ps[0].half = 1;
  h.ps[0].at = 31;
  roll(h, 1, 2);
  assert.deepEqual([h.ps[0].half, h.ps[1].cash], [1, 1010]);
  Object.assign(h, { turn: 0, pend: null });
  h.ps[0].at = HUE - 3;
  roll(h, 1, 2);
  assert.deepEqual([h.ps[0].half, h.ps[1].cash], [0, 1010 + 38]);
});
test('trading', () => {
  const g = table(3, {}, { [HUE]: [0], [SAPA]: [1], [MOC]: [1, 1], [MU]: [2] }), T1 = { k: 'offer', t: 1, give: { l: [HUE], n: 50 }, get: { l: [SAPA], n: 0 } };
  no(() => act(g, 1, T1), /Chưa tới lượt/);
  no(() => act(g, 0, { ...T1, t: 0 }), /chọn một người/);
  no(() => act(g, 0, { ...T1, get: { l: [MU] } }), /không còn thuộc/);
  no(() => act(g, 0, { ...T1, get: { l: [MOC] } }), /bán hết nhà/);
  no(() => act(g, 0, { ...T1, give: { l: [], n: 5000 } }), /không có đủ/);
  no(() => act(g, 0, { ...T1, give: { l: [], n: 50 }, get: { l: [], n: 20 } }), /ít nhất một mảnh/);
  act(g, 0, T1);
  no(() => act(g, 0, { k: 'roll' }), /Đang chờ/);
  no(() => act(g, 2, { k: 'answer', yes: true }), /người khác/);
  act(g, 1, { k: 'answer' });
  assert.deepEqual([g.own[HUE].o, g.pend, g.turn], [0, null, 0]);
  act(g, 0, T1);
  act(g, 1, { k: 'answer', yes: true });
  assert.deepEqual([g.own[HUE].o, g.own[SAPA].o, g.ps[0].cash, g.ps[1].cash], [1, 0, 950, 1050]);
  no(() => act(g, 0, { k: 'offer', t: 1, give: { l: [], n: 10 }, get: { l: [HUE], n: 0 } }), /hai lần/);
  no(() => act(table(3, { trade: false }, { [HUE]: [0] }), 0, T1), /không cho trao đổi/);
});
test('the end by rounds, and by regions', () => {
  const g = table(3, { rounds: 12 }, { [HN]: [1] });
  Object.assign(g, { round: 12, turn: 2 });
  g.ps[2].at = JAIL;
  g.ps[2].jail = 1;
  roll(g, 1, 2, 2);
  assert.deepEqual([g.phase, g.winner, T.outcome(g)], ['over', 1, ['p1']]);
  const all = [0, 1, 2].flatMap((r) => inRegion(r)), own = Object.fromEntries(all.slice(0, -1).map((s) => [s, [0]])), lack = all.at(-1);
  for (const mono of [true, false]) {
    const m = table(3, { mono }, own);
    m.ps[0].at = lack - 3;
    roll(m, 1, 2);
    act(m, 0, { k: 'buy', yes: true });
    assert.equal(m.phase, mono ? 'over' : 'play');
  }
});

/* ---------- Expansions ---------- */
test('the news', () => {
  const g = table(3, { news: true }, { [HUE]: [1, 2] });
  assert.equal(T.create({ ...T.defaults(), news: true }, people(2)).news.r >= 0, true);
  g.turn = 2;
  Object.assign(g.ps[2], { at: JAIL, jail: 1 });
  roll(g, 1, 2, 2);
  assert.ok(g.round === 2 && g.news && REGIONS[g.news.r]);
});
test('professions', () => {
  const deal = T.create({ ...T.defaults(), roles: true, seats: 6 }, people(6)).ps.map((p) => p.role);
  assert.equal(new Set(deal).size, 6);
  const as = (role, own = {}, i = 0) => { const g = table(3, {}, own); g.ps[i].role = role; return g; };
  assert.equal(buildCost(as('kts', { [HUE]: [0] }), 0, HUE), 70);
  assert.equal(rent(as('lai', { [MARKETS[0]]: [1] }, 1), MARKETS[0], 10), 120);
  const l = as('luat');
  Object.assign(l.ps[0], { at: JAIL, jail: 1 });
  act(l, 0, { k: 'bail' });
  assert.deepEqual([l.ps[0].jail, l.ps[0].cash], [0, 1000]);
  const d = as('dau', { [MOC]: [0] });
  d.ps[0].at = 30;
  roll(d, 1, 2);
  assert.equal(d.ps[0].cash, 1000 + T.WAGE + 80);
  const f = as('nong', { [MOC]: [0], [HUE]: [0] });
  f.ps[0].at = 30;
  roll(f, 1, 2);
  assert.equal(f.ps[0].cash, 1000 + T.WAGE + 40);
  const p = as('phuot', { [HUE]: [1, 1] });
  p.ps[0].at = HUE - 3;
  roll(p, 1, 2);
  assert.equal(p.ps[0].cash, 940);
  const b = as('bao');
  story(b, 'pho');
  assert.equal(b.ps[0].cash, 1240);
  const v = as('vay', { [HUE]: [0] });
  act(v, 0, { k: 'pawn', s: HUE });
  assert.equal(v.ps[0].cash, 1160);
  act(v, 0, { k: 'back', s: HUE });
  assert.equal(v.ps[0].cash, 1000);
});
test('secret goals', () => {
  const g = table(3, { goals: true }, { [MARKETS[0]]: [0] });
  g.ps.forEach((p) => (p.goal = 'vong'));
  g.ps[0].goal = 'cho';
  assert.equal(GOALS.cho.now(g, 0), 1);
  assert.deepEqual([T.view(g, 'p0').goal, JSON.stringify(T.view(g, 'p1')).includes('"cho"')], [{ k: 'cho', now: 1 }, false], 'nobody else sees it');
  g.ps[0].at = MARKETS[1] - 3;
  roll(g, 1, 2);
  act(g, 0, { k: 'buy', yes: true });
  assert.deepEqual([g.ps[0].cash, g.ps[0].done, g.ps[0].goal !== 'cho'], [1000 - 200 + GOAL, 1, true]);
});

/* ---------- The clock, and leaving ---------- */
test('the clock', () => {
  const g = table();
  act(g, 0, { k: 'settle' }); // not asked for: nothing happens
  const own = { [HUE]: { o: 0, lv: 0, mort: false } };
  g.own = own;
  act(g, 0, { k: 'build', s: HUE });
  assert.equal(T.nextTick(g), T.SHOW.small + T.TURN_TIMEOUT);
  assert.equal(T.tick(g), false);
  clock += T.nextTick(g);
  assert.ok(T.tick(g) && g.ps[0].idle && g.dice.length === 2);
});
test('leaving', () => {
  const g = table(3, {}, { [HUE]: [0], [SAPA]: [1] });
  T.gone(g, 'p0');
  assert.deepEqual([g.own[HUE], g.turn, g.ps[0].alive, T.isOut(g, 'p0'), T.isOut(g, 'p1'), T.view(g, 'p1').ps[0].gone], [undefined, 1, false, true, false, true]);
  // In the middle of an auction, with the highest bid.
  const a = table(3);
  roll(a, 1, 3);
  act(a, 0, { k: 'buy' });
  act(a, 1, { k: 'bid', n: 60 });
  T.gone(a, 'p1');
  assert.deepEqual([a.pend.k, a.pend.by, a.pend.high], ['bid', null, 0]);
  act(a, 2, { k: 'bid', n: 60 });
  act(a, 0, { k: 'drop' });
  assert.deepEqual([a.own[MU].o, a.turn], [2, 2]);
  // Whoever somebody owes: the debt goes to the bank.
  const d = table(3, {}, { [HUE]: [1, 3], [SAPA]: [0], [MOC]: [0] });
  Object.assign(d.ps[0], { at: HUE - 3, cash: 300 });
  roll(d, 1, 2);
  T.gone(d, 'p1');
  assert.deepEqual([d.pend.k, d.pend.to], ['debt', 'bank']);
  act(d, 0, { k: 'scrape' });
  act(d, 0, { k: 'settle' });
  assert.equal(d.turn, 2);
  T.gone(d, 'p2');
  assert.deepEqual([d.phase, T.outcome(d)], ['over', ['p0']]);
  act(d, 0, { k: 'again' });
  assert.equal(d.phase, 'over', 'only the host deals again');
  T.act(d, 'p0', { k: 'again' }, true);
  assert.deepEqual([d.phase, d.ps.filter((p) => !p.bot).map((p) => p.id)], ['play', ['p0']]);
});
// ---------- The large map ----------
const B = MAPS.big, on = (name) => { const s = B.squares.findIndex((q) => q.n === name); assert.ok(s >= 0, name); return s; };
const big = (k = 3, opts = {}, own = {}) => table(k, { map: 'big', speed: false, ...opts }, own);
const [R1, R2, R3] = B.rails, [U1, U2] = B.utils, TAXED = on('Thuế Nhà Đất'), EX = B.at.stock, PN = on('Phong Nha'), NB = on('Ninh Bình'), HUB = on('Huế'), HNB = on('Hà Nội'), SGB = on('Sài Gòn');
test('ten at the large map, six at the other', () => {
  assert.deepEqual([T.maxFor({ map: 'big' }), T.maxFor({}), T.maxPlayers], [10, 6, 10]);
  assert.deepEqual([T.cleanOpts({ map: 'big', seats: 12 }).seats, T.cleanOpts({ seats: 12 }).seats, T.cleanOpts({ map: 'x' }).map], [10, 6, 'small']);
  assert.equal(T.create({ map: 'big', seats: 10, roles: true }, people(1)).ps.length, 10);
  assert.equal(new Set(T.create({ map: 'big', seats: 10, roles: true }, people(1)).ps.map((p) => p.role)).size, 10, 'a trade for everybody');
  const g = T.create({ seats: 6, roles: true }, people(1));
  assert.ok(!('shares' in g) && g.ps.every((p) => !['ga', 'cong'].includes(p.role)), 'nothing of it at the small one');
});
test('stations, power and water', () => {
  const g = big(3, {}, { [R1]: [1], [U1]: [1] });
  assert.deepEqual([rent(g, R1), rent(g, U1, 8)], [50, 80]);
  g.own[R2] = { o: 1, lv: 0, mort: false };
  g.own[U2] = { o: 1, lv: 0, mort: false };
  assert.deepEqual([rent(g, R1), rent(g, R3), rent(g, U1, 8)], [100, 0, 190]);
  g.own[R2].mort = true;
  assert.equal(rent(g, R1), 50, 'a pawned one does not count');
  g.ps[1].role = 'ga';
  assert.equal(rent(g, R1), 100);
  no(() => act(big(3, {}, { [R1]: [0] }), 0, { k: 'build', s: R1 }), /không phải của bạn/);
});
test('riding on from a station of your own', () => {
  const g = big(3, {}, { [R1]: [0], [R3]: [0], [R2]: [1] });
  g.ps[0].at = R1 - 3;
  roll(g, 1, 2);
  assert.deepEqual([g.pend.k, g.ps[0].at], ['rail', R1]);
  no(() => act(g, 0, { k: 'rail', s: R2 }), /nhà ga khác của bạn/);
  act(g, 0, { k: 'rail', s: R3 });
  assert.deepEqual([g.ps[0].at, g.ps[0].cash, g.turn], [R3, 1000, 1], 'and that is all');
  const h = big(3, {}, { [R1]: [0] });
  h.ps[0].at = R1 - 3;
  roll(h, 1, 2);
  assert.equal(h.turn, 1, 'nowhere to go with only one');
});
test('the tax', () => {
  for (const [part, cash] of [[false, 1000 - TAX.flat], [true, 900]]) {
    const g = big();
    g.ps[0].at = TAXED - 3;
    roll(g, 1, 2);
    assert.deepEqual([g.pend.k, taxOf(g, 0)], ['tax', 100]);
    act(g, 0, { k: 'tax', part });
    assert.deepEqual([g.ps[0].cash, g.pot, g.turn], [cash, T.POT + 1000 - cash, 1]);
  }
  const g = big();
  Object.assign(g.ps[0], { at: TAXED - 3, role: 'cong' });
  roll(g, 1, 2);
  act(g, 0, { k: 'tax' });
  assert.equal(g.ps[0].cash, 925, 'a clerk pays half');
});
test('the exchange: buying, dividends, giving back', () => {
  const g = big();
  g.ps[0].at = EX - 1;
  roll(g, 1, 3); // past it, to a free land
  assert.equal(g.pend.k, 'buy');
  act(g, 0, { k: 'buy', yes: true });
  assert.equal(g.pend.k, 'stock', 'the way led past it');
  const r = 2, n = sharePrice(g, r), had = g.ps[0].cash;
  no(() => act(g, 0, { k: 'stock', r, n: 3 }), /từ 1 đến 2/);
  no(() => act(g, 0, { k: 'stock', r: 99, n: 1 }), /một vùng/);
  act(g, 0, { k: 'stock', r, n: 2 });
  assert.deepEqual([g.shares[r], had - g.ps[0].cash, wealth(g, 0), g.turn], [{ 0: 2 }, 2 * n, 1000, 1]);
  g.own[HUB] = { o: 2, lv: 2, mort: false };
  Object.assign(g.ps[1], { at: HUB - 3, cash: 1000 });
  Object.assign(g.ps[2], { cash: 0 });
  const due = rent(g, HUB), cash = g.ps[0].cash;
  roll(g, 1, 2, 1);
  assert.deepEqual([g.ps[1].cash, g.ps[0].cash - cash, g.ps[2].cash], [1000 - due, Math.round(due * 0.2), due - Math.round(due * 0.2)], 'two tenths, off what the owner gets');
  Object.assign(g, { turn: 0, pend: null });
  act(g, 0, { k: 'unload', r });
  assert.deepEqual(g.shares[r], { 0: 1 });
  no(() => act(g, 0, { k: 'unload', r: 0 }), /không có cổ phiếu/);
  g.shares[r] = { 0: 1, 1: SHARES - 1 };
  g.pend = { k: 'stock', who: 0 };
  no(() => act(g, 0, { k: 'stock', r, n: 1 }), /không còn đủ/);
  const off = big(3, { stocks: false });
  off.ps[0].at = EX - 3;
  roll(off, 1, 2);
  assert.equal(off.turn, 1, 'shut');
});
test('the third die', () => {
  const g = big(3, { speed: true });
  g.ps[0].at = R3;
  force(1, 3, 2);
  T.act(g, 'p0', { k: 'roll' });
  Math.random = real;
  assert.deepEqual([g.third, g.ps[0].at], [2, R3 + 6]);
  const h = big(3, { speed: true, auction: false }, Object.fromEntries(B.lands.filter((s) => s !== HUB && s !== SAPA).map((s) => [s, [0]])));
  force(1, 3, 5); // the coach: from Mù Cang Chải to the next free land
  T.act(h, 'p0', { k: 'roll' });
  Math.random = real;
  assert.deepEqual([h.ps[0].at, h.pend.k, h.pend.sq], [HUB, 'buy', HUB]);
  act(h, 0, { k: 'buy' });
  assert.deepEqual([h.turn, h.bus], [1, false], 'once');
});
test('skyscrapers, and a yard that runs empty', () => {
  const g = big(3, {}, { [HNB]: [0, 4], [SGB]: [1], [PN]: [0] });
  no(() => act(g, 0, { k: 'build', s: HNB }), /Cao Ốc/);
  g.own[SGB].o = 0;
  const was = rent(g, HNB);
  act(g, 0, { k: 'build', s: HNB });
  assert.ok(g.own[HNB].lv === 5 && rent(g, HNB) > was);
  g.round++;
  no(() => act(g, 0, { k: 'build', s: HNB }), /cao nhất/);
  assert.equal(yardLeft(g), YARD(g) - 5);
  B.lands.filter((s) => B.squares[s].k === 'land' && s !== PN).slice(0, 8).forEach((s) => (g.own[s] = { o: 1, lv: 3, mort: false }));
  assert.ok(yardLeft(g) < 1);
  no(() => act(g, 0, { k: 'build', s: PN }), /hết nhà/);
  g.o.scarce = false;
  act(g, 0, { k: 'build', s: PN });
});
test('free stays in a trade', () => {
  const g = big(3, {}, { [HUB]: [0], [NB]: [1] });
  act(g, 0, { k: 'offer', t: 1, give: { l: [HUB], f: 9 }, get: { l: [], n: 100 } });
  assert.equal(g.pend.give.f, T.PASSES);
  act(g, 1, { k: 'answer', yes: true });
  assert.deepEqual(g.passes, { '0>1': 3 });
  g.own[PN] = { o: 0, lv: 1, mort: false };
  Object.assign(g, { turn: 1 });
  Object.assign(g.ps[1], { at: PN - 3 });
  const cash = g.ps[1].cash;
  roll(g, 1, 2, 1);
  assert.deepEqual([g.ps[1].cash, g.passes, g.turn], [cash, { '0>1': 2 }, 2]);
  T.gone(g, 'p0');
  assert.deepEqual(g.passes, {});
});
test('the wrong train, and only there', () => {
  const g = big();
  g.deck = ['tau'];
  g.ps[0].at = on('Chuyện Dọc Đường') - 3;
  g.ps[0].at = 0;
  roll(g, 1, 2);
  assert.deepEqual([g.ps[0].at, g.pend.k], [R1, 'buy']);
  const s = table();
  s.deck = [];
  s.ps[0].at = 0;
  roll(s, 1, 2);
  assert.ok(!s.deck.includes('tau'));
});

console.log(`OK: ${n} rules of Cờ Tỷ Phú`);
