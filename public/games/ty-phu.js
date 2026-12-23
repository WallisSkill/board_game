// Cờ Tỷ Phú: travel through Vietnam, buy land, build on it, and take rent from whoever stops there. The richest after some
// rounds wins, or the last one who is not broke. The server throws the dice, shuffles the events and counts the money; bots
// fill seats. The board and every sum are in ty-phu-data.js.
//
// The game is either idle (g.pend is null: the player whose turn it is may build, pawn and trade, and then throws) or waits:
//   buy   who may buy the square sq              bid   everybody may bid for it: high, by, out: who has given up
//   fest  who picks one of their own lands       fly   who picks any square
//   debt  who owes `owe` to `to` and has to raise it; `then` says how the turn goes on
//   deal  who is offered a trade by `from`: they give, they get
// There is one clock: whatever is waited for ends at g.at + g.wait.
import { m, loc, fail } from '../i18n.js';
import { seated } from './table.js';
import { SQUARES, SIZE, JAIL, LANDS, TOP, REGIONS, EVENTS, ROLES, GOALS, GOAL, money, LEVELS, LATE, rent, wealth, raisable, buildCost, mortgage, redeem, sellBack, whole, inRegion } from '../ty-phu-data.js';
import { deed } from './deeds.js';

export const title = 'Cờ Tỷ Phú';
export const minPlayers = 1;
export const maxPlayers = 6;
export const allowBots = true;

const BOTS = loc(['Cô Ba', 'Chú Tư', 'Bà Tám', 'Anh Hai', 'Cậu Út', 'Dì Năm']); // read when a game is dealt, as the page may change its language
export const TURN_TIMEOUT = 45000; // then the dice are thrown for an idle human
const ASK = { buy: 20000, bid: 7000, fest: 20000, fly: 20000, debt: 60000, deal: 30000 };
const ASLEEP = 2500; // once they have let the time run out, until they do something again
export const CASH = 1600, WAGE = 180, FINE = 60, FLIGHT = 60, TOLL = 100, POT = 100;
export const LIMITS = [12, 20, 30, 0]; // rounds; 0: until one is left
// What an event takes on the screen (ty-phu-fx.js): nothing goes on by itself before that is over.
export const SHOW = { roll: 900, step: 150, fly: 900, card: 2300, pay: 700, small: 350 };

export function defaults() {
  return { seats: 4, rounds: 20, auction: true, trade: true, mono: false, news: false, roles: false, goals: false };
}
// Ranked matches (src/rank.js): how many play, and by which rules. There are no cards to ban.
export const ranked = {
  min: 4,
  max: 6,
  solo: {},
  modes: { news: { opts: { news: true } }, roles: { opts: { roles: true } }, goals: { opts: { goals: true } } }, // each a ladder of its own
  secs: { turn: TURN_TIMEOUT / 1000, ask: ASK.buy / 1000 },
  opts: (n) => ({ ...defaults(), seats: n, rounds: 12, trade: false }), // no favours among friends
  cards: () => [],
};
export function cleanOpts(o) {
  const b = (v) => !!v && v !== 'false';
  return { seats: Math.max(2, Math.min(6, Math.floor(+o.seats || 4))), rounds: LIMITS.includes(+o.rounds) ? +o.rounds : 20, auction: b(o.auction), trade: b(o.trade), mono: b(o.mono), news: b(o.news), roles: b(o.roles), goals: b(o.goals) };
}

const rint = (n) => Math.floor(Math.random() * n);
const rnd = (a) => a[rint(a.length)];
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rint(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ---------- Small helpers ---------- */
const N = (g, i) => g.ps[i].name;
const sn = (s) => m(SQUARES[s].n);
const alive = (g) => g.ps.map((_, i) => i).filter((i) => g.ps[i].alive);
const others = (g, i) => alive(g).filter((j) => j !== i);
const mine = (g, i) => LANDS.filter((s) => g.own[s]?.o === i);
const amount = (n) => Math.max(0, Math.round(+n || 0));

function fx(g, e) {
  g.seq++;
  g.fx = [...g.fx.slice(-23), { ...e, seq: g.seq }];
  g.ms += { roll: SHOW.roll, move: e.fly ? SHOW.fly : Math.abs(e.n || 0) * SHOW.step, card: SHOW.card, pay: SHOW.pay, gain: SHOW.small, buy: SHOW.small, build: SHOW.small, jail: SHOW.pay, goal: SHOW.pay, out: SHOW.pay }[e.k] || 0;
}
function say(g, s) {
  g.log.push(s);
  if (g.log.length > 120) g.log.splice(0, g.log.length - 120);
  g.msg = s;
}
function gain(g, i, n) {
  g.ps[i].cash += n;
  fx(g, { k: 'gain', who: i, n });
}

/* ---------- Setup ---------- */
export function create(opts, players) {
  const o = cleanOpts(opts), humans = players.slice(0, maxPlayers);
  const names = shuffle(BOTS.slice()).slice(0, Math.max(0, o.seats - humans.length));
  const list = seated(humans.map((p) => ({ id: p.id, name: p.name, bot: false })), names.map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true })));
  const n = list.length;
  if (n < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const turn = rint(n), trades = shuffle(Object.keys(ROLES));
  const g = { o, phase: 'play', seq: 0, fx: [], log: [], msg: '', ms: 0, ps: [], own: {}, turn, first: turn, round: 1, dbl: 0, dice: [], pend: null, pot: POT, fest: null, news: null, deck: [], offers: 0, at: Date.now(), wait: 0, winner: null };
  // laps: how often past Sân Nhà, got: rent taken, bail and half: cards kept. Whoever goes later starts with a little more.
  g.ps = list.map((p, i) => ({ ...p, alive: true, cash: CASH + ((i - turn + n) % n) * 20, at: 0, jail: 0, laps: 0, got: 0, bail: 0, half: 0, role: o.roles ? trades[i] : null, goal: null, done: 0 }));
  if (o.goals) for (const p of g.ps) p.goal = newGoal(g, p);
  say(g, o.rounds ? m`Bắt đầu: sau ${o.rounds} vòng ai giàu nhất thì thắng. ${N(g, turn)} đi trước.` : m`Bắt đầu: người cuối cùng không phá sản sẽ thắng. ${N(g, turn)} đi trước.`);
  report(g);
  settle(g);
  return g;
}
// The news of a round: one region is up or down.
function report(g) {
  if (!g.o.news) return;
  const r = rint(REGIONS.length), up = Math.random() < 0.6;
  g.news = { r, up };
  fx(g, { k: 'news', r, up });
  if (up) say(g, m`Bản tin: khách đổ về ${m(REGIONS[r].n)}, tiền thuê tăng một nửa trong vòng này.`);
  else say(g, m`Bản tin: ${m(REGIONS[r].n)} vắng khách, tiền thuê giảm một nửa trong vòng này.`);
}
// A goal they do not have yet, nor had last, nor have reached already.
function newGoal(g, p) {
  const i = g.ps.indexOf(p), free = Object.keys(GOALS).filter((k) => k !== p.goal && GOALS[k].now(g, i) < GOALS[k].need);
  return free.length ? rnd(free) : null;
}

/* ---------- The end ---------- */
function win(g, i) {
  Object.assign(g, { phase: 'over', winner: i, pend: null });
  fx(g, { k: 'win', who: i });
}
function last(g) {
  const a = alive(g);
  if (a.length > 1) return false;
  win(g, a[0]);
  say(g, m`${N(g, a[0])} là người cuối cùng còn trụ lại và thắng ván này!`);
  return true;
}
const richest = (g) => alive(g).sort((a, b) => wealth(g, b) - wealth(g, a) || mine(g, b).length - mine(g, a).length || g.ps[b].cash - g.ps[a].cash)[0];

/* ---------- Turns ---------- */
function next(g) {
  const n = g.ps.length;
  Object.assign(g, { pend: null, dbl: 0, offers: 0 });
  let over = false;
  do {
    g.turn = (g.turn + 1) % n;
    over ||= g.turn === g.first;
  } while (!g.ps[g.turn].alive);
  if (!over) return;
  if (g.o.rounds && g.round >= g.o.rounds) {
    const i = richest(g);
    win(g, i);
    return say(g, m`Hết ${g.round} vòng: ${N(g, i)} giàu nhất với ${money(wealth(g, i))} và thắng ván này!`);
  }
  g.round++;
  if (!g.o.rounds && g.round === LATE + 1) say(g, m`Giá cả leo thang: từ vòng này, mỗi vòng tiền thuê tăng thêm 10%.`);
  report(g);
}
// The turn is played out, unless a double gives another throw.
function finish(g) {
  g.pend = null;
  if (g.phase !== 'play') return;
  const p = g.ps[g.turn];
  if (!g.dbl || !p.alive || p.jail) next(g);
}
const go = { end: finish, walk: (g) => walk(g, g.turn, g.dice[0] + g.dice[1]) };

/* ---------- Money ---------- */
// to: a player, 'pot', 'all' (shared among the others) or 'bank'.
function pay(g, i, n, to, then = 'end') {
  const p = g.ps[i];
  if (n <= 0) return go[then](g);
  if (p.cash < n) {
    if (p.cash + raisable(g, i) < n) return broke(g, i, to);
    g.pend = { k: 'debt', who: i, owe: n, to, then };
    return say(g, m`${p.name} thiếu tiền: phải bán nhà hoặc cầm đất để trả ${money(n)}.`);
  }
  p.cash -= n;
  give(g, i, n, to);
  g.pend = null;
  go[then](g);
}
function give(g, i, n, to) {
  if (to === 'pot') g.pot += n;
  if (to === 'all') {
    const all = others(g, i), each = Math.floor(n / all.length);
    for (const j of all) g.ps[j].cash += each;
  }
  if (Number.isInteger(to)) g.ps[to].cash += n;
  fx(g, { k: 'pay', who: i, to, n, ...(Number.isInteger(to) && { sq: g.ps[i].at }) }); // to somebody: for where they stand
}
// Everything goes to whom they owe; what is owed to nobody in particular frees the land.
function broke(g, i, to) {
  const p = g.ps[i], heir = Number.isInteger(to) ? to : null, turn = g.turn === i;
  for (const s of mine(g, i)) {
    p.cash += g.own[s].lv * sellBack(s);
    g.own[s].lv = 0;
  }
  if (p.cash) give(g, i, p.cash, to);
  if (heir != null) say(g, m`${p.name} phá sản, tất cả tài sản về tay ${N(g, heir)}.`);
  else say(g, m`${p.name} phá sản, đất của họ lại vô chủ.`);
  out(g, i, heir);
  if (!last(g) && turn) next(g);
}
function out(g, i, heir = null) {
  for (const s of mine(g, i)) {
    if (heir != null) g.own[s].o = heir;
    else {
      delete g.own[s];
      if (g.fest === s) g.fest = null;
    }
  }
  Object.assign(g.ps[i], { alive: false, cash: 0, jail: 0, bail: 0, half: 0, goal: null });
  g.pend = null;
  fx(g, { k: 'out', who: i });
}

/* ---------- Moving ---------- */
function wage(g, i) {
  const p = g.ps[i], n = WAGE + (p.role === 'dau' ? 80 : 0) + (p.role === 'nong' ? mine(g, i).length * 20 : 0);
  p.laps++;
  gain(g, i, n);
  say(g, m`${p.name} qua Sân Nhà, nhận ${money(n)}.`);
}
function walk(g, i, n) {
  const p = g.ps[i], from = p.at, to = (from + n + SIZE) % SIZE;
  p.at = to;
  fx(g, { k: 'move', who: i, from, n, to });
  if (n > 0 && from + n >= SIZE) wage(g, i);
  stop(g, i);
}
// Straight to a square, onwards round the board: past Sân Nhà there are wages.
function travel(g, i, to) {
  const p = g.ps[i], from = p.at;
  p.at = to;
  fx(g, { k: 'move', who: i, from, to, fly: true });
  if (to <= from) wage(g, i);
  stop(g, i);
}
function arrest(g, i) {
  const p = g.ps[i];
  if (p.at !== JAIL) fx(g, { k: 'move', who: i, from: p.at, to: JAIL, fly: true });
  Object.assign(p, { at: JAIL, jail: 1 });
  g.dbl = 0;
  fx(g, { k: 'jail', who: i });
  say(g, m`${p.name} vào Trại Giam.`);
  next(g);
}
function stop(g, i) {
  const p = g.ps[i], s = p.at, q = SQUARES[s], x = g.own[s];
  if (q.p) {
    if (!x) {
      if (p.cash >= q.p) return void (g.pend = { k: 'buy', who: i, sq: s });
      say(g, m`${p.name} tới ${sn(s)} nhưng không đủ tiền mua.`);
      return auction(g, s);
    }
    if (x.o === i || x.mort) return finish(g);
    return charge(g, i, s);
  }
  switch (q.k) {
    case 'jail': return arrest(g, i);
    case 'event': return story(g, i);
    case 'toll':
      say(g, m`${p.name} qua Trạm Thu Phí, trả ${money(TOLL)} vào hũ Xổ Số.`);
      return pay(g, i, TOLL, 'pot');
    case 'lot':
      say(g, m`${p.name} trúng Xổ Số, ôm trọn hũ ${money(g.pot)}!`);
      gain(g, i, g.pot);
      g.pot = POT;
      return finish(g);
    case 'fest':
      if (mine(g, i).some((y) => !g.own[y].mort)) return void (g.pend = { k: 'fest', who: i });
      return finish(g);
    case 'fly':
      if (p.cash >= FLIGHT) return void (g.pend = { k: 'fly', who: i });
      return finish(g);
  }
  finish(g);
}
function charge(g, i, s) {
  const p = g.ps[i], o = g.own[s].o;
  let n = rent(g, s, g.dice[0] + g.dice[1]);
  if (p.role === 'phuot') n = Math.round(n * 0.8);
  const half = p.half && n >= 60;
  if (half) {
    p.half--;
    n = Math.ceil(n / 2);
  }
  g.ps[o].got += n;
  deed(g.ps[o], 'rent', n);
  if (half) say(g, m`${p.name} dừng ở ${sn(s)}, dùng Phiếu Giảm Giá nên chỉ trả ${N(g, o)} ${money(n)}.`);
  else say(g, m`${p.name} dừng ở ${sn(s)}, trả ${N(g, o)} ${money(n)} tiền thuê.`);
  pay(g, i, n, o);
}

/* ---------- Chuyện Dọc Đường ---------- */
function story(g, i) {
  if (!g.deck.length) g.deck = shuffle(Object.keys(EVENTS));
  const c = g.deck.pop(), E = EVENTS[c], p = g.ps[i];
  fx(g, { k: 'card', who: i, c });
  say(g, m`${p.name} gặp chuyện dọc đường: ${m(E.n)}.`);
  const times = E.per === 'land' ? mine(g, i).length : E.per === 'lv' ? mine(g, i).reduce((a, s) => a + g.own[s].lv, 0) : 1, twice = p.role === 'bao' ? 2 : 1;
  if (E.gain) {
    if (times) gain(g, i, E.gain * times * twice);
    return finish(g);
  }
  if (E.each) {
    // Nobody goes broke over a present: they give what they have.
    let sum = 0;
    for (const j of others(g, i)) {
      const n = Math.min(E.each, g.ps[j].cash);
      g.ps[j].cash -= n;
      sum += n;
    }
    gain(g, i, sum * twice);
    return finish(g);
  }
  if (E.lose) return pay(g, i, E.lose * times, 'pot');
  if (E.all) return pay(g, i, E.all * others(g, i).length, 'all');
  if (E.keep) {
    p[E.keep]++;
    return finish(g);
  }
  if (E.back) return walk(g, i, -E.back);
  if (E.to === JAIL) return arrest(g, i);
  travel(g, i, E.to);
}

/* ---------- Buying and bidding ---------- */
function take(g, i, s, n) {
  g.ps[i].cash -= n;
  g.own[s] = { o: i, lv: 0, mort: false };
  fx(g, { k: 'buy', who: i, sq: s, n });
  deed(g.ps[i], 'land');
}
const floor = (s) => Math.round((SQUARES[s].p * 0.5) / 10) * 10; // the first bid
export const least = (P) => (P.high ? P.high + 10 : floor(P.sq));
const bidders = (g) => alive(g).filter((i) => !g.pend.out.includes(i) && g.ps[i].cash >= least(g.pend));
function auction(g, s) {
  if (!g.o.auction) return finish(g);
  g.pend = { k: 'bid', sq: s, high: 0, by: null, out: [] };
  if (!bidders(g).length) return finish(g);
  say(g, m`Đấu giá ${sn(s)}, khởi điểm ${money(floor(s))}.`);
}
function bid(g, i, n) {
  const P = g.pend;
  if (P.out.includes(i)) fail('Bạn đã thôi đấu giá mảnh đất này.');
  if (P.by === i) fail('Bạn đang trả giá cao nhất.');
  if (n < least(P)) fail(m`Phải trả ít nhất ${money(least(P))}.`);
  if (n > g.ps[i].cash) fail('Bạn không đủ tiền.');
  Object.assign(P, { high: n, by: i });
  say(g, m`${N(g, i)} trả ${money(n)} cho ${sn(P.sq)}.`);
}
// Nobody else is left to bid, or the hammer falls.
function hammer(g) {
  const { by, sq, high } = g.pend;
  if (by == null) say(g, m`Không ai mua ${sn(sq)}.`);
  else {
    take(g, by, sq, high);
    say(g, m`${N(g, by)} thắng đấu giá ${sn(sq)} với ${money(high)}.`);
  }
  finish(g);
}
const closed = (g) => !bidders(g).some((i) => i !== g.pend.by);

/* ---------- Building and pawning ---------- */
// May i build on s now? Returns why not, or null. The last level needs the whole region.
export function noBuild(g, i, s) {
  const x = g.own[s], q = SQUARES[s];
  if (!x || x.o !== i || q.k !== 'land') return m('Đất này không phải của bạn.');
  if (x.mort) return m('Đất đang cầm cố, hãy chuộc lại trước.');
  if (x.lv >= TOP) return m('Đã xây tới mức cao nhất.');
  if (x.new === g.round) return m('Mỗi vòng chỉ xây thêm một cấp trên một mảnh đất.');
  if (x.lv === TOP - 1 && !whole(g, i, q.r)) return m('Phải có trọn vùng mới xây được Khu Nghỉ Dưỡng.');
  if (g.ps[i].cash < buildCost(g, i, s)) return m('Bạn không đủ tiền.');
  return null;
}
function build(g, i, s) {
  const why = noBuild(g, i, s), x = g.own[s];
  if (why) fail(why);
  g.ps[i].cash -= buildCost(g, i, s);
  x.lv++;
  x.new = g.round;
  fx(g, { k: 'build', who: i, sq: s, lv: x.lv });
  deed(g.ps[i], 'build');
  say(g, m`${N(g, i)} xây ${m(LEVELS[x.lv])} ở ${sn(s)}.`);
}
function raise(g, i, s, how) {
  const p = g.ps[i], x = g.own[s];
  if (!x || x.o !== i) fail('Đất này không phải của bạn.');
  if (how === 'sell') {
    if (!x.lv) fail('Ở đây chưa xây gì để bán.');
    x.lv--;
    gain(g, i, sellBack(s));
    say(g, m`${p.name} bán bớt một cấp nhà ở ${sn(s)}.`);
  } else {
    if (x.mort) fail('Đất này đang cầm cố rồi.');
    if (x.lv) fail('Phải bán hết nhà trên đất trước khi cầm.');
    x.mort = true;
    gain(g, i, mortgage(g, i, s));
    say(g, m`${p.name} cầm ${sn(s)}.`);
  }
}
function buyBack(g, i, s) {
  const x = g.own[s], n = x && redeem(g, i, s);
  if (!x || x.o !== i) fail('Đất này không phải của bạn.');
  if (!x.mort) fail('Đất này không bị cầm.');
  if (g.ps[i].cash < n) fail('Bạn không đủ tiền.');
  g.ps[i].cash -= n;
  x.mort = false;
  fx(g, { k: 'pay', who: i, to: 'bank', n });
  say(g, m`${N(g, i)} chuộc lại ${sn(s)} với ${money(n)}.`);
}

/* ---------- Trading ---------- */
// Half a trade: { l: lands, n: money }, checked against what that player has. Land with buildings stays where it is.
function half(g, i, x) {
  const l = [...new Set(Array.isArray(x?.l) ? x.l : [])], n = amount(x?.n);
  if (l.some((s) => !Number.isInteger(s) || g.own[s]?.o !== i)) fail('Có mảnh đất không còn thuộc về người đó.');
  if (l.some((s) => g.own[s].lv)) fail('Phải bán hết nhà trên đất trước khi trao đổi.');
  if (n > g.ps[i].cash) fail(m`${N(g, i)} không có đủ ${money(n)}.`);
  return { l, n };
}
function offer(g, i, a) {
  if (!g.o.trade) fail('Ván này không cho trao đổi.');
  if (!Number.isInteger(a.t) || a.t === i || !g.ps[a.t]?.alive) fail('Hãy chọn một người.');
  if (g.offers >= 2) fail('Mỗi lượt chỉ đề nghị được hai lần.');
  const gives = half(g, i, a.give), gets = half(g, a.t, a.get);
  if (!gives.l.length && !gets.l.length) fail('Phải có ít nhất một mảnh đất trong cuộc trao đổi.');
  g.offers++;
  g.pend = { k: 'deal', who: a.t, from: i, give: gives, get: gets };
  say(g, m`${N(g, i)} đề nghị trao đổi với ${N(g, a.t)}.`);
}
function answer(g, yes) {
  const { who, from, give: A, get: B } = g.pend;
  g.pend = null;
  if (!yes) return say(g, m`${N(g, who)} từ chối trao đổi.`);
  for (const s of A.l) g.own[s].o = who;
  for (const s of B.l) g.own[s].o = from;
  g.ps[from].cash += B.n - A.n;
  g.ps[who].cash += A.n - B.n;
  fx(g, { k: 'deal', who: from, t: who });
  say(g, m`${N(g, who)} đồng ý trao đổi với ${N(g, from)}.`);
}

/* ---------- Throwing the dice ---------- */
function roll(g) {
  const i = g.turn, p = g.ps[i], d = [1 + rint(6), 1 + rint(6)], same = d[0] === d[1];
  g.dice = d;
  fx(g, { k: 'roll', who: i, d });
  if (p.jail) {
    if (same) {
      p.jail = 0;
      say(g, m`${p.name} tung được đôi ${d[0]} và ra khỏi Trại Giam.`);
      return walk(g, i, d[0] + d[1]); // out, but without another throw
    }
    if (p.jail < 3) {
      p.jail++;
      say(g, m`${p.name} không tung được đôi, ở lại Trại Giam.`);
      return next(g);
    }
    p.jail = 0;
    if (p.role === 'luat') return walk(g, i, d[0] + d[1]);
    say(g, m`${p.name} ở đủ ba lượt, trả ${money(FINE)} và ra khỏi Trại Giam.`);
    return pay(g, i, FINE, 'pot', 'walk');
  }
  g.dbl = same ? g.dbl + 1 : 0;
  if (g.dbl === 3) {
    say(g, m`${p.name} tung đôi ba lần liền, bị bắt vì phóng nhanh.`);
    return arrest(g, i);
  }
  say(g, m`${p.name} tung được ${d[0]} và ${d[1]}.`);
  walk(g, i, d[0] + d[1]);
}
function leave(g, how) {
  const p = g.ps[g.turn];
  if (!p.jail) fail('Bạn không ở trong Trại Giam.');
  if (how === 'card') {
    if (!p.bail) fail('Bạn không có Giấy Bảo Lãnh.');
    p.bail--;
    say(g, m`${p.name} dùng Giấy Bảo Lãnh để ra khỏi Trại Giam.`);
  } else if (p.role === 'luat') say(g, m`${p.name} là Luật Sư, ra khỏi Trại Giam không mất tiền.`);
  else {
    if (p.cash < FINE) fail('Bạn không đủ tiền.');
    p.cash -= FINE;
    give(g, g.turn, FINE, 'pot');
    say(g, m`${p.name} nộp ${money(FINE)} để ra khỏi Trại Giam.`);
  }
  p.jail = 0;
}

/* ---------- What players can do ---------- */
export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot && !p.left).map((p) => ({ id: p.id, name: p.name })));
    for (const k of Object.keys(g)) delete g[k];
    return Object.assign(g, fresh);
  }
  const i = g.ps.findIndex((p) => p.id === pid), P = g.pend, p = g.ps[i];
  if (i < 0 || g.phase !== 'play' || !Object.hasOwn(DO, a.k)) return;
  if (!p.alive) fail('Bạn đã phá sản, hãy theo dõi ván chơi.');
  const need = DO[a.k][0];
  if (need === 'idle') {
    if (P) fail('Đang chờ người khác chọn.');
    if (g.turn !== i) fail('Chưa tới lượt bạn.');
  } else if (need === 'raise') {
    if (P ? P.k !== 'debt' || P.who !== i : g.turn !== i) fail('Chưa tới lượt bạn.');
  } else if (P?.k !== need) return; // pressed a moment too late
  else if (need !== 'bid' && P.who !== i) fail('Đang chờ người khác chọn.');
  const done = DO[a.k][1](g, i, a);
  if (done === false) return; // nothing has changed
  p.idle = false;
  settle(g);
}
const DO = {
  roll: ['idle', (g) => roll(g)],
  bail: ['idle', (g, i, a) => leave(g, a.card ? 'card' : 'pay')],
  build: ['idle', (g, i, a) => build(g, i, a.s)],
  back: ['idle', (g, i, a) => buyBack(g, i, a.s)],
  offer: ['idle', offer],
  sell: ['raise', (g, i, a) => raise(g, i, a.s, 'sell')],
  pawn: ['raise', (g, i, a) => raise(g, i, a.s, 'pawn')],
  buy: ['buy', (g, i, a) => {
    const { sq } = g.pend;
    if (!a.yes) {
      say(g, m`${N(g, i)} không mua ${sn(sq)}.`);
      return auction(g, sq);
    }
    take(g, i, sq, SQUARES[sq].p);
    say(g, m`${N(g, i)} mua ${sn(sq)} với ${money(SQUARES[sq].p)}.`);
    finish(g);
  }],
  bid: ['bid', (g, i, a) => {
    bid(g, i, amount(a.n));
    if (closed(g)) hammer(g);
  }],
  drop: ['bid', (g, i) => {
    const P = g.pend;
    if (P.by === i || P.out.includes(i)) return false;
    P.out.push(i);
    if (closed(g)) hammer(g);
  }],
  fest: ['fest', (g, i, a) => {
    if (g.own[a.s]?.o !== i || g.own[a.s].mort) fail('Hãy chọn một mảnh đất của bạn.');
    g.fest = a.s;
    fx(g, { k: 'fest', who: i, sq: a.s });
    say(g, m`${N(g, i)} mở Lễ Hội ở ${sn(a.s)}, tiền thuê ở đó gấp đôi.`);
    finish(g);
  }],
  fly: ['fly', (g, i, a) => {
    if (a.s == null) return finish(g);
    if (!Number.isInteger(a.s) || !SQUARES[a.s] || a.s === g.ps[i].at || a.s === JAIL) fail('Hãy chọn một ô khác để bay tới.');
    g.ps[i].cash -= FLIGHT;
    give(g, i, FLIGHT, 'pot');
    say(g, m`${N(g, i)} bay tới ${sn(a.s)}.`);
    g.pend = null;
    travel(g, i, a.s);
  }],
  settle: ['debt', (g, i) => {
    const { owe, to, then } = g.pend;
    if (g.ps[i].cash < owe) fail(m`Bạn còn thiếu ${money(owe - g.ps[i].cash)}.`);
    pay(g, i, owe, to, then);
  }],
  scrape: ['debt', (g, i) => scrape(g, i, g.pend.owe)], // sells for them until it is enough
  broke: ['debt', (g, i) => broke(g, i, g.pend.to)],
  answer: ['deal', (g, i, a) => answer(g, !!a.yes)],
};

/* ---------- After every change ---------- */
function settle(g) {
  if (g.phase === 'play') check(g);
  const ms = g.ms;
  g.ms = 0;
  if (g.phase !== 'play') return;
  g.at = Date.now();
  const P = g.pend, p = g.ps[P && P.who != null ? P.who : g.turn];
  if (P?.k === 'bid') {
    g.wait = ms + ASK.bid;
    // One bot that wants it has a say before the hammer falls.
    const keen = bidders(g).filter((i) => i !== P.by && g.ps[i].bot && worth(g, i, P.sq) >= least(P)), i = keen.length ? rnd(keen) : null;
    P.plan = i == null ? null : { i, n: Math.min(g.ps[i].cash, Math.max(least(P), Math.min(worth(g, i, P.sq), least(P) + 10 * rint(4)))), ms: ms + 900 + rint(1600) };
    // Without anybody but bots to wait for, it is over sooner.
    if (!P.plan && !bidders(g).some((j) => j !== P.by && !g.ps[j].bot && !g.ps[j].idle)) g.wait = ms + 1500;
    return;
  }
  g.wait = ms + (p.bot ? (P ? 700 : 500) + rint(700) : p.idle ? ASLEEP : P ? ASK[P.k] : TURN_TIMEOUT);
}
// Goals that have been reached, and the win by regions.
function check(g) {
  for (const i of alive(g)) {
    const p = g.ps[i], G = p.goal && GOALS[p.goal];
    if (!G || G.now(g, i) < G.need) continue;
    p.done++;
    p.cash += GOAL;
    fx(g, { k: 'goal', who: i, c: p.goal });
    say(g, m`${p.name} xong nhiệm vụ mật “${m(G.n)}”, được thưởng ${money(GOAL)}.`);
    p.goal = newGoal(g, p);
  }
  const i = g.o.mono ? alive(g).find((j) => REGIONS.filter((_, r) => whole(g, j, r)).length >= 3) : null;
  if (i == null) return;
  win(g, i);
  say(g, m`${N(g, i)} có trọn 3 vùng và thắng ngay ván này!`);
}

/* ---------- Bots ---------- */
// What a land is worth to i: its price, more when it makes or keeps a region whole, and more for stopping somebody else.
function worth(g, i, s) {
  const q = SQUARES[s], rest = q.k === 'market' ? null : inRegion(q.r).filter((x) => x !== s), has = (j) => (rest || []).filter((x) => g.own[x]?.o === j).length;
  let f = 1;
  if (q.k === 'market') f = 0.9 + 0.35 * LANDS.filter((x) => SQUARES[x].k === 'market' && g.own[x]?.o === i && x !== s).length + (g.ps[i].role === 'lai' ? 0.5 : 0);
  else {
    f += has(i) === rest.length ? 0.9 : has(i) * 0.25;
    if (others(g, i).some((j) => has(j) === rest.length)) f += 0.35;
  }
  const spare = g.ps[i].cash - 120;
  return Math.max(0, Math.round(Math.min(q.p * f, spare) / 10) * 10);
}
// The least useful thing to sell or pawn until there is n in the purse.
function scrape(g, i, n) {
  for (let k = 0; k < 200 && g.ps[i].cash < n; k++) {
    const list = mine(g, i), plain = list.filter((s) => !g.own[s].mort && !g.own[s].lv), built = list.filter((s) => g.own[s].lv);
    const keep = (s) => rent(g, s) / (g.own[s].lv ? sellBack(s) : mortgage(g, i, s)) + (SQUARES[s].r != null && whole(g, i, SQUARES[s].r) ? 1 : 0);
    const s = [...plain, ...built].sort((a, b) => keep(a) - keep(b))[0];
    if (s == null) return;
    raise(g, i, s, g.own[s].lv ? 'sell' : 'pawn');
  }
}
// Money to keep in hand: what the next throw might cost.
const reserve = (g, i) => {
  const at = g.ps[i].at, soon = Array.from({ length: 11 }, (_, k) => (at + k + 2) % SIZE).map((s) => (g.own[s] && g.own[s].o !== i ? rent(g, s) : 0)).sort((a, b) => b - a);
  return 100 + Math.min(500, (soon[0] + (soon[1] || 0)) * 0.6);
};
function manage(g, i) {
  const p = g.ps[i], safe = reserve(g, i);
  for (const s of mine(g, i).filter((x) => g.own[x].mort).sort((a, b) => SQUARES[b].p - SQUARES[a].p)) if (p.cash - redeem(g, i, s) > safe + 150) buyBack(g, i, s);
  for (let k = 0; k < 3; k++) {
    const s = mine(g, i).filter((x) => !noBuild(g, i, x) && p.cash - buildCost(g, i, x) > safe).sort((a, b) => Number(whole(g, i, SQUARES[b].r)) - Number(whole(g, i, SQUARES[a].r)) || g.own[b].lv - g.own[a].lv || SQUARES[b].p - SQUARES[a].p)[0];
    if (s == null) return;
    build(g, i, s);
  }
}
// What a trade brings i, in money: lands they get and give, seen with the regions they make or break.
function profit(g, i, gets, gives, j) {
  const price = (who, s, after) => {
    const q = SQUARES[s];
    if (q.k === 'market') return q.p * (1 + 0.3 * LANDS.filter((x) => SQUARES[x].k === 'market' && x !== s && after[x] === who).length);
    const same = inRegion(q.r).filter((x) => after[x] === who).length;
    return q.p * (same === inRegion(q.r).length ? 2.4 : 1 + (same - 1) * 0.25) * (g.own[s].mort ? 0.6 : 1);
  };
  const before = Object.fromEntries(LANDS.map((s) => [s, g.own[s]?.o])), after = { ...before };
  for (const s of gets.l) after[s] = i;
  for (const s of gives.l) after[s] = j;
  const sum = (who, map) => LANDS.filter((s) => map[s] === who).reduce((a, s) => a + price(who, s, map), 0);
  // A region in other hands costs everybody at the table.
  return sum(i, after) - sum(i, before) + gets.n - gives.n - 0.35 * Math.max(0, sum(j, after) - sum(j, before));
}
// Now and then a bot asks for the one land its region lacks.
function propose(g, i) {
  const p = g.ps[i];
  if (!g.o.trade || g.offers || Math.random() > 0.3) return false;
  for (const [r] of REGIONS.entries()) {
    const list = inRegion(r), lack = list.filter((s) => g.own[s]?.o !== i);
    if (lack.length !== 1 || list.length < 2) continue;
    const s = lack[0], x = g.own[s];
    if (!x || x.lv || (!g.ps[x.o].bot && g.round % 3)) continue; // people are not asked every round
    const t = x.o, swap = mine(g, i).filter((y) => SQUARES[y].r !== r && !g.own[y].lv && !whole(g, i, SQUARES[y].r)).sort((a, b) => Math.abs(SQUARES[a].p - SQUARES[s].p) - Math.abs(SQUARES[b].p - SQUARES[s].p))[0];
    for (const l of swap == null ? [[]] : [[swap], []]) {
      const n = Math.round(Math.min(p.cash - 150, Math.max(0, SQUARES[s].p * (l.length ? 1.5 : 2) - (l.length ? SQUARES[swap].p : 0))) / 10) * 10;
      if (n < 0 || profit(g, i, { l: [s], n: 0 }, { l, n }, t) < 60) continue;
      if (g.ps[t].bot && profit(g, t, { l, n }, { l: [s], n: 0 }, i) < 0) continue;
      offer(g, i, { t, give: { l, n }, get: { l: [s], n: 0 } });
      return true;
    }
  }
  return false;
}
// Where a flight is worth its money: free land that is worth having, or home for the wages.
function flight(g, i) {
  const p = g.ps[i];
  const list = LANDS.filter((s) => !g.own[s] && p.cash - FLIGHT - SQUARES[s].p > 60).map((s) => ({ s, w: (worth(g, i, s) * 100) / SQUARES[s].p - 60 })).sort((a, b) => b.w - a.w);
  if (list[0]?.w > 35) return list[0].s;
  if (g.pot > FLIGHT + 260) return SQUARES.findIndex((q) => q.k === 'lot');
  return LANDS.some((s) => g.own[s] && g.own[s].o !== i && s > p.at && rent(g, s) > 200) ? 0 : null;
}

// One step for a bot, or for a person who ran out of time (then only what cannot wait).
function auto(g) {
  const P = g.pend, i = P ? P.who : g.turn, p = g.ps[i], bot = p.bot && !p.left;
  const yes = (k, a) => DO[k][1](g, i, a);
  if (!P) {
    if (bot) {
      manage(g, i);
      if (propose(g, i)) return;
      if (p.jail && (p.bail || p.role === 'luat' || (p.cash > 400 && LANDS.some((s) => !g.own[s])))) leave(g, p.bail ? 'card' : 'pay');
    }
    return roll(g);
  }
  switch (P.k) {
    case 'buy': return yes('buy', { yes: bot && (worth(g, i, P.sq) >= SQUARES[P.sq].p * 0.9 || p.cash - SQUARES[P.sq].p > 350) });
    case 'fest': return yes('fest', { s: mine(g, i).filter((s) => !g.own[s].mort).sort((a, b) => rent(g, b) - rent(g, a))[0] });
    case 'fly': return yes('fly', { s: bot ? flight(g, i) : null });
    case 'debt':
      scrape(g, i, P.owe);
      return yes('settle', {});
    case 'deal': return answer(g, bot && profit(g, i, P.give, P.get, P.from) > 25);
  }
}

/* ---------- Ranked matches, and leaving ---------- */
// Who won, as player ids; null while the game goes on. Nobody, when the last one at the table had walked out too.
export const outcome = (g) => (g.phase === 'over' ? [g.ps[g.winner]].filter((p) => !p.left).map((p) => p.id) : null);
// Is this player out of the game, free to go?
export const isOut = (g, pid) => {
  const p = g.ps.find((x) => x.id === pid);
  return !!p && (!p.alive || (g.phase === 'over' && !!p.left));
};
// Somebody walks out: their land is free again, and the others play on.
export function gone(g, pid) {
  const i = g.ps.findIndex((p) => p.id === pid), p = g.ps[i], P = g.pend;
  if (!p || p.bot) return;
  p.bot = p.left = true;
  if (g.phase !== 'play' || !p.alive) return;
  say(g, m`${p.name} bỏ ván, đất của họ lại vô chủ.`);
  out(g, i);
  if (last(g)) return settle(g);
  // What the table waited for goes on, unless it was about them.
  if (g.turn === i) next(g);
  else if (P && P.who !== i && P.from !== i) {
    g.pend = P;
    if (P.k === 'debt' && P.to === i) P.to = 'bank';
    if (P.k === 'bid') {
      if (P.by === i) Object.assign(P, { by: null, high: 0 });
      P.out.push(i);
      if (closed(g)) hammer(g);
    }
  }
  settle(g);
}

/* ---------- Clock ---------- */
export function nextTick(g) {
  if (g.phase !== 'play') return null;
  return Math.max(0, g.at + Math.min(g.wait, g.pend?.plan?.ms ?? Infinity) - Date.now());
}
export function tick(g) {
  if (g.phase !== 'play' || nextTick(g) > 0) return false;
  const P = g.pend;
  if (P?.k === 'bid') {
    if (P.plan && Date.now() >= g.at + P.plan.ms) {
      bid(g, P.plan.i, P.plan.n);
      if (closed(g)) hammer(g);
    } else hammer(g);
  } else {
    const p = g.ps[P ? P.who : g.turn];
    if (!p.bot && !p.idle) {
      p.idle = true;
      say(g, m`${p.name} hết giờ, máy làm thay.`);
    }
    auto(g);
  }
  settle(g);
  return true;
}

/* ---------- View ---------- */
// Everything on the table is open, but for the goals, the events still to come and what a bot means to bid.
export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid), P = g.pend, over = g.phase !== 'play', myTurn = !over && !P && g.turn === me;
  const p = g.ps[me], goal = p?.goal && GOALS[p.goal];
  const pend = P && { k: P.k, who: P.who ?? null, ...(P.sq != null && { sq: P.sq }), ...(P.k === 'bid' && { high: P.high, by: P.by, out: P.out, least: least(P) }), ...(P.k === 'debt' && { owe: P.owe, to: P.to }), ...(P.k === 'deal' && { from: P.from, give: P.give, get: P.get }) };
  return {
    phase: g.phase,
    me,
    o: g.o,
    turn: g.turn,
    myTurn,
    round: g.round,
    ps: g.ps.map((q, i) => ({ name: q.name, bot: q.bot, alive: q.alive, cash: q.cash, all: wealth(g, i), at: q.at, jail: q.jail, bail: q.bail, half: q.half, role: q.role, done: q.done, laps: q.laps, got: q.got, ...(q.left && !q.alive && { gone: true }) })),
    own: g.own,
    dice: g.dice,
    dbl: g.dbl,
    pot: g.pot,
    fest: g.fest,
    news: g.news,
    pend,
    ask: pend?.who === me && !over ? { who: me } : null, // an answer is wanted (app.js closes what is being read)
    can: myTurn ? { build: LANDS.filter((s) => g.own[s]?.o === me && !noBuild(g, me, s)), offer: g.o.trade && g.offers < 2 } : null,
    why: myTurn ? Object.fromEntries(mine(g, me).map((s) => [s, noBuild(g, me, s)]).filter(([, w]) => w)) : {},
    goal: goal ? { k: p.goal, now: Math.min(goal.need, goal.now(g, me)) } : null,
    until: over ? null : g.at + g.wait,
    msg: g.msg,
    log: g.log.slice(-60),
    winner: g.winner,
    fx: g.fx,
  };
}
