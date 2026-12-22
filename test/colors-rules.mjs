// Rules of UNO's harsh modes, one case at a time: the 168-card No Mercy deck, Wild Color Roulette (the player hit picks
// the colour), and "Vô Nhân Đạo" (10s, Đổi Màu Xả Sạch, Quay Đầu +8, Đòn Kết Liễu, Ngập Bài, the coins, and
// out at 35 cards instead of 25).
// Run: node test/colors-rules.mjs
import * as G from '../public/games/colors.js';
import { mercyFaces, chaosDay, chaosNight } from '../public/games/colors-decks.js';

let bad = 0, n = 0;
const ok = (c, msg) => {
  n++;
  if (!c) (bad++, console.log('  FAIL', msg));
};
const throws = (f, msg) => {
  try {
    f();
    ok(false, msg + ' (was allowed)');
  } catch {
    ok(true, msg);
  }
};
const count = (list, f) => list.filter(f).length;

/* ---------- Decks ---------- */
{
  const d = mercyFaces();
  ok(d.length === 168, `No Mercy has 168 cards, not ${d.length}`);
  const per = (v) => count(d, (f) => f.v === v);
  for (const [v, k] of Object.entries({ '+2': 12, skip: 12, rev: 12, dump: 12, '+4': 8, skipAll: 8, 'r+4': 8, '+6': 4, '+10': 4, roul: 8, '0': 8, '9': 8 })) ok(per(v) === k, `No Mercy has ${k} × ${v}, not ${per(v)}`);
  const p = mercyFaces(true);
  ok(p.length === 192, `Vô Nhân Đạo has 192 cards, not ${p.length}`);
  const pp = (v) => count(p, (f) => f.v === v);
  for (const [v, k] of Object.entries({ '10': 8, wdump: 8, 'r+8': 4, fin: 2, sd: 2 })) ok(pp(v) === k, `Vô Nhân Đạo has ${k} × ${v}, not ${pp(v)}`);
  ok(count(p, (f) => f.v === '10' && f.c === 'r') === 2, 'two red 10s');
  ok(!count(d, (f) => ['10', 'wdump', 'r+8', 'fin', 'sd'].includes(f.v)), 'no Plus card in plain No Mercy');
}

/* ---------- Options ---------- */
{
  const o = G.cleanOpts({ plus: true });
  ok(o.plus && o.nomercy, 'Vô Nhân Đạo carries the No Mercy rules');
  const f = G.cleanOpts({ plus: true, flip: true });
  ok(f.flip && !f.plus && !f.nomercy, 'Flip does not combine with Vô Nhân Đạo');
  ok(!G.cleanOpts({ nomercy: true }).plus, 'plain No Mercy is not Plus');
  ok(G.defaults().plus === false, 'Plus is off by default');
}

/* ---------- A table set up by hand ---------- */
let id = 1000;
const C = (s) => {
  // 'r5' 'b10' 'wfin' 'gskip' 'w+6'
  const c = s[0], v = s.slice(1);
  return { id: id++, c, v };
};
// Three people (a, b, c), a to play, with the hands, deck and pile given.
function table({ plus = true, hands, deck = [], top = 'r5', color, noWildLast = false, n = 3 }) {
  const ids = ['a', 'b', 'c', 'd', 'e'].slice(0, n);
  const g = G.create({ nomercy: !plus, plus, bots: 0, noWildLast }, ids.map((x) => ({ id: x, name: x.toUpperCase() })));
  g.ps.forEach((p, i) => (p.hand = (hands[i] || []).map(C)));
  g.deck = deck.map(C).reverse(); // the first one listed is drawn first
  g.pile = [C(top)];
  g.color = color || g.pile[0].c;
  g.turn = 0;
  g.dir = 1;
  g.pending = null;
  g.total = g.deck.length + g.pile.length + g.ps.reduce((a, p) => a + p.hand.length, 0);
  if (plus) g.ps.forEach((p) => (p.coin = { side: null, used: false }));
  return g;
}
const act = (g, who, a) => G.act(g, who, a, false);
const hand = (g, i) => g.ps[i].hand.map((c) => c.c + c.v).sort().join(' ');
const cards = (g) => g.deck.length + g.pile.length + g.ps.reduce((a, p) => a + p.hand.length, 0);
const filler = (k, c = 'g') => Array.from({ length: k }, (_, i) => c + String(1 + (i % 9)));

/* ---------- 10: play again ---------- */
{
  const g = table({ hands: [['r10', 'r3', 'b7'], ['g1'], ['y2']] });
  act(g, 'a', { k: 'play', i: g.ps[0].hand.findIndex((c) => c.v === '10') });
  ok(g.turn === 0, '10: the same player goes again');
  ok(g.pile.at(-1).v === '10', '10 on the pile');
  act(g, 'a', { k: 'play', i: g.ps[0].hand.findIndex((c) => c.v === '3') });
  ok(g.turn === 1, '10: after the extra turn play moves on');
  const h = table({ hands: [['b10', 'g4'], ['g1'], ['y2']], top: 'g10' });
  act(h, 'a', { k: 'play', i: 0 });
  ok(h.pile.at(-1).c === 'b' && h.turn === 0, '10 fits on a 10 of another colour');
}

/* ---------- Đổi Màu Xả Sạch ---------- */
{
  const g = table({ hands: [['wwdump', 'b1', 'b2', 'b9', 'r4', 'g6'], ['g1'], ['y2']], top: 'y7' });
  throws(() => act(g, 'a', { k: 'play', i: g.ps[0].hand.findIndex((c) => c.v === 'wdump'), col: 'r' }), 'Đổi Màu Xả Sạch needs a colour to discard');
  act(g, 'a', { k: 'play', i: g.ps[0].hand.findIndex((c) => c.v === 'wdump'), col: 'r', dcol: 'b' });
  ok(hand(g, 0) === 'g6 r4', `Đổi Màu Xả Sạch throws out the blue cards: ${hand(g, 0)}`);
  ok(g.pile.at(-1).v === 'wdump' && g.pile.length === 5, 'the discarded cards lie under it');
  ok(g.color === 'r' && g.turn === 1, 'the colour of play is the one picked after');
  ok(cards(g) === g.total, 'no card lost');
  // Ending on the wild card is refused when noWildLast is on.
  const h = table({ hands: [['wwdump', 'b1', 'b2'], ['g1'], ['y2']], noWildLast: true });
  throws(() => act(h, 'a', { k: 'play', i: 0, col: 'r', dcol: 'b' }), 'noWildLast: no going out on Đổi Màu Xả Sạch');
  act(h, 'a', { k: 'play', i: h.ps[0].hand.findIndex((c) => c.v === 'wdump'), col: 'r', dcol: 'g' });
  ok(hand(h, 0) === 'b1 b2', 'with another colour picked nothing goes');
  const w = table({ hands: [['wwdump', 'b1', 'b2'], ['g1'], ['y2']] });
  act(w, 'a', { k: 'play', i: w.ps[0].hand.findIndex((c) => c.v === 'wdump'), col: 'r', dcol: 'b' });
  ok(w.phase === 'over' && w.winner === 0, 'without noWildLast it can empty the hand and win');
}

/* ---------- Quay Đầu +8 ---------- */
{
  const g = table({ hands: [['wr+8', 'r1'], ['w+6', 'g1'], ['w+10', 'y2']] });
  act(g, 'a', { k: 'play', i: 0, col: 'y' });
  ok(g.dir === -1 && g.turn === 2, 'Quay Đầu +8 turns play round');
  ok(g.pending?.n === 8 && g.pending.m === 8, 'and the next player owes 8');
  act(g, 'c', { k: 'play', i: g.ps[2].hand.findIndex((c) => c.v === '+10'), col: 'g' });
  ok(g.pending.n === 18 && g.turn === 1, '+10 stacks on +8');
  throws(() => act(g, 'b', { k: 'play', i: g.ps[1].hand.findIndex((c) => c.v === '+6'), col: 'r' }), '+6 cannot stack on +10');
  act(g, 'b', { k: 'take' });
  ok(g.ps[1].hand.length >= 2 && !g.pending, 'B takes the pile of draws');
}

/* ---------- Đòn Kết Liễu ---------- */
{
  // Four action or wild cards after it: the next player draws 4 and loses the turn.
  const g = table({ hands: [['wfin', 'rskip', 'b+2', 'w+6', 'gdump', 'r3', 'y10'], ['g1'], ['y2']], deck: filler(40) });
  act(g, 'a', { k: 'play', i: g.ps[0].hand.findIndex((c) => c.v === 'fin'), col: 'r' });
  ok(g.ps[1].hand.length === 5, `Đòn Kết Liễu: B draws 4 (10s and numbers do not count), holds ${g.ps[1].hand.length}`);
  ok(g.ps[2].hand.length === 1, 'nobody else draws');
  ok(g.turn === 2, 'B loses the turn');
  ok(g.fx.some((e) => e.k === 'reveal' && e.n === 4 && e.cards.length === 6), 'the hand is shown');
  // Seven or more: the next player draws 25, the others 5.
  const h = table({ n: 4, hands: [['wfin', 'rskip', 'bskip', 'grev', 'y+2', 'w+6', 'wroul', 'r+4', 'r3'], ['g1'], ['y2'], ['b3']], deck: filler(60) });
  act(h, 'a', { k: 'play', i: h.ps[0].hand.findIndex((c) => c.v === 'fin'), col: 'r' });
  ok(h.ps[1].hand.length === 26 && !h.ps[1].out && !h.ps[1].coin.used, `seven action cards: B draws 25, still in under 35 (${h.ps[1].hand.length})`);
  ok(h.ps[2].hand.length === 6 && h.ps[3].hand.length === 6, 'everyone else draws 5');
  ok(h.ps[0].hand.length === 8, 'the player draws nothing');
  ok(cards(h) === h.total, 'no card lost');
  throws(() => {
    const k = table({ hands: [['wfin', 'r3'], ['g1'], ['y2']] });
    k.pending = { n: 2, m: 2, by: 2 };
    act(k, 'a', { k: 'play', i: 0, col: 'r' });
  }, 'Đòn Kết Liễu does not stack on a draw');
}

/* ---------- Ngập Bài ---------- */
{
  const g = table({ hands: [['wsd', 'r3', 'r4'], filler(30, 'y').slice(0, 20), ['y2']], deck: filler(80) });
  act(g, 'a', { k: 'play', i: g.ps[0].hand.findIndex((c) => c.v === 'sd'), col: 'r' });
  ok(g.ps.every((p) => p.hand.length === 24), `Ngập Bài: everyone holds 24 (${g.ps.map((p) => p.hand.length)})`);
  ok(g.turn === 1 && g.color === 'r', 'play goes on to the next player');
  ok(cards(g) === g.total, 'no card lost');
  ok(g.ps.every((p) => !p.out), 'nobody is out at 24');
}

/* ---------- Wild Color Roulette ---------- */
for (const plus of [false, true]) {
  const name = plus ? 'Vô Nhân Đạo' : 'No Mercy';
  const g = table({ plus, hands: [['wroul', 'r3'], ['g1'], ['y2']], deck: ['wwild', 'b4', 'w+6', 'g7', 'r9', 'g8'] });
  act(g, 'a', { k: 'play', i: 0 }); // no colour: B picks it
  ok(g.roul && g.roul.who === 1 && g.turn === 1, `${name}: after a roulette B is to pick`);
  ok(G.view(g, 'b').roul?.who === 1 && G.view(g, 'b').ok.every((x) => !x), 'B sees the choice and can play nothing');
  throws(() => act(g, 'b', { k: 'draw' }), `${name}: B must pick a colour first`);
  throws(() => act(g, 'a', { k: 'pick', col: 'g' }), `${name}: only B picks`);
  act(g, 'b', { k: 'pick', col: 'g' });
  ok(hand(g, 1) === 'b4 g1 g7 w+6 wwild', `${name}: B draws until green, wild cards do not count: ${hand(g, 1)}`);
  ok(g.color === 'g' && !g.roul, 'the colour picked is in play');
  ok(g.turn === 2, 'B loses the turn');
}
{
  // Out of time in a ranked game: a colour is picked for them.
  const g = table({ plus: false, hands: [['wroul', 'r3'], ['g1'], ['y2']], deck: filler(20, 'r') });
  act(g, 'a', { k: 'play', i: 0 });
  Object.assign(g, { clock: 1, at: 0 });
  ok(G.tick(g) && !g.roul && g.turn === 2, 'a roulette left waiting runs out of time');
  // The player who has to pick walks out.
  const h = table({ plus: false, hands: [['wroul', 'r3'], ['g1'], ['y2']] });
  act(h, 'a', { k: 'play', i: 0 });
  G.gone(h, 'b');
  ok(!h.roul && h.turn === 2 && 'rygb'.includes(h.color), 'the roulette ends when its player leaves');
}

/* ---------- Coins ---------- */
{
  const g = table({ hands: [['r3', 'r4'], ['g1'], ['y2']] });
  act(g, 'b', { k: 'coin', side: 'x2' });
  ok(g.ps[1].coin.side === 'x2', 'a side can be picked out of turn');
  throws(() => act(g, 'b', { k: 'coin', side: 'mercy' }), 'the side cannot be changed');
  throws(() => act(g, 'a', { k: 'coin', side: 'gold' }), 'no such side');
  ok(G.view(g, 'a').ps[1].coin.side === 'x2', 'everyone sees the side');
  act(g, 'a', { k: 'play', i: 0 });
  ok(g.ps[0].coin.side === 'mercy', 'no choice by the end of the first turn: a Rescue Coin');
  ok(!G.defaults().plus && !table({ plus: false, hands: [[], [], []] }).ps[0].coin, 'no coins outside Vô Nhân Đạo');
}
{
  // Rescue Coin by hand: hand under the discard pile, 7 new cards, the turn goes on.
  const g = table({ hands: [filler(15, 'b'), ['g1'], ['y2']], deck: filler(20, 'r') });
  act(g, 'a', { k: 'coin', side: 'mercy' });
  act(g, 'a', { k: 'mercy' });
  ok(g.ps[0].hand.length === 7 && g.ps[0].hand.every((c) => c.c === 'r'), 'Rescue Coin: seven fresh cards');
  ok(g.pile.at(-1).v === '5' && g.pile.slice(0, 15).every((c) => c.c === 'b'), 'the old hand lies under the discard pile');
  ok(g.turn === 0 && g.ps[0].coin.used, 'the turn goes on, the coin is spent');
  throws(() => act(g, 'a', { k: 'mercy' }), 'only once');
  ok(cards(g) === g.total, 'no card lost');
}
{
  // Rescue Coin under a penalty: the penalty goes with the hand, and the turn. Drawing it on top of the seven used to knock B out.
  const g = table({ hands: [['w+10', 'r3'], filler(9, 'b'), ['y2']], deck: filler(90, 'y') });
  g.ps[1].coin.side = 'mercy';
  act(g, 'a', { k: 'play', i: 0, col: 'r' });
  g.pending.n = 30;
  act(g, 'b', { k: 'mercy' });
  ok(!g.pending && g.turn === 2 && g.ps[1].hand.length === 7 && g.ps[1].coin.used, 'the Rescue Coin clears the penalty and ends the turn');
  throws(() => act(g, 'b', { k: 'draw' }), 'nothing left for B to draw');
  ok(!g.ps[1].out && cards(g) === g.total, 'B is still in, no card lost');
}
{
  // Rescue Coin on its own at 35 cards; a spent coin or a Double Coin does not save.
  const g = table({ hands: [['w+10', 'r3'], filler(26, 'b'), filler(20, 'b')], deck: filler(60, 'y') });
  g.ps[1].coin.side = 'mercy';
  act(g, 'a', { k: 'play', i: 0, col: 'r' });
  act(g, 'b', { k: 'take' });
  ok(!g.ps[1].out && g.ps[1].hand.length === 7 && g.ps[1].coin.used, 'the Rescue Coin saves B at 36 cards');
  const h = table({ hands: [['w+10', 'r3'], filler(26, 'b'), ['y2']], deck: filler(60, 'y') });
  h.ps[1].coin.side = 'x2';
  act(h, 'a', { k: 'play', i: 0, col: 'r' });
  act(h, 'b', { k: 'take' });
  ok(h.ps[1].out, 'with a Double Coin B is knocked out at 36');
}
{
  // Double Coin: +6 becomes +12, and only 12 or more answers it.
  const g = table({ hands: [['w+6', 'r3'], ['w+10', 'r+4', 'g1'], ['w+10', 'y2']], deck: filler(30, 'y') });
  act(g, 'a', { k: 'coin', side: 'x2' });
  act(g, 'a', { k: 'play', i: 0, col: 'r', x2: true });
  ok(g.pending.n === 12 && g.pending.m === 12 && g.ps[0].coin.used, 'Double Coin: +6 counts as +12');
  ok(G.view(g, 'b').ok.every((x) => !x), 'B, with no coin of that side, cannot answer 12 with a +10');
  throws(() => act(g, 'b', { k: 'play', i: 0, col: 'r' }), '+10 does not stack on a doubled +6');
  act(g, 'b', { k: 'take' });
  ok(g.ps[1].hand.length === 15, 'B draws 12');
  // With a Double Coin of their own, C can answer: the coin goes with the card on its own.
  const h = table({ hands: [['w+6', 'r3'], ['w+10', 'g1'], ['y2']] });
  h.ps[0].coin.side = 'x2';
  h.ps[1].coin.side = 'x2';
  act(h, 'a', { k: 'play', i: 0, col: 'r', x2: true });
  ok(G.view(h, 'b').ok[h.ps[1].hand.findIndex((c) => c.v === '+10')], 'a +10 with a Double Coin can answer 12');
  act(h, 'b', { k: 'play', i: h.ps[1].hand.findIndex((c) => c.v === '+10'), col: 'g' });
  ok(h.pending.n === 32 && h.pending.m === 20 && h.ps[1].coin.used, 'needed to stack, the coin is used on its own: 12 + 20');
  const k = table({ hands: [['r3', 'r4'], ['g1'], ['y2']] });
  k.ps[0].coin.side = 'x2';
  act(k, 'a', { k: 'play', i: 0, x2: true });
  ok(!k.ps[0].coin.used && k.pile.at(-1).v === '3', 'a number card is played without spending the coin');
  throws(() => {
    const k = table({ hands: [['w+6', 'r4'], ['g1'], ['y2']] });
    k.ps[0].coin.side = 'mercy';
    act(k, 'a', { k: 'play', i: 0, col: 'r', x2: true });
  }, 'no doubling with a Rescue Coin');
}

/* ---------- Out at 25, or at 35 in Vô Nhân Đạo ---------- */
for (const [plus, hold, out] of [[false, 20, true], [true, 20, false], [true, 24, false], [true, 25, true]]) {
  const mode = plus ? 'Vô Nhân Đạo' : 'No Mercy';
  const g = table({ plus, hands: [['w+10', 'r3'], filler(hold, 'b'), ['y2']], deck: filler(60, 'y') });
  if (plus) g.ps[1].coin.side = 'x2';
  act(g, 'a', { k: 'play', i: 0, col: 'r' });
  act(g, 'b', { k: 'take' });
  ok(!!g.ps[1].out === out, `${mode}: ${hold + 10} cards ${out ? 'knock B out' : 'keep B in'}`);
  ok(G.view(g, 'b').limit === (plus ? 35 : 25), `${mode}: the view shows the limit`);
}
{
  // Drawing until a card fits, and a roulette, stop at the limit.
  const g = table({ plus: true, hands: [['g1', 'g2'], filler(30, 'b'), ['y2']], deck: filler(40, 'y'), top: 'r5' });
  g.ps[1].coin.side = 'x2';
  g.turn = 1;
  act(g, 'b', { k: 'draw' });
  ok(g.ps[1].out, 'Vô Nhân Đạo: drawing until a card fits stops at 35 and knocks out');
  ok(cards(g) === g.total, 'no card lost');
  const h = table({ plus: true, hands: [['wroul', 'r3'], filler(30, 'b'), ['y2']], deck: filler(40, 'y') });
  h.ps[1].coin.side = 'x2';
  act(h, 'a', { k: 'play', i: 0 });
  act(h, 'b', { k: 'pick', col: 'g' });
  ok(h.ps[1].out && h.fx.some((e) => e.k === 'roulette' && e.n === 5 && !e.hit), 'Vô Nhân Đạo: a roulette draws up to 35 and knocks out');
  const k = table({ plus: false, hands: [['wroul', 'r3'], filler(20, 'b'), ['y2']], deck: filler(40, 'y') });
  act(k, 'a', { k: 'play', i: 0 });
  act(k, 'b', { k: 'pick', col: 'g' });
  ok(k.ps[1].out && k.fx.some((e) => e.k === 'roulette' && e.n === 5), 'No Mercy: a roulette stops at 25');
}

/* ---------- Stacking order: +8 under +10 ---------- */
for (const plus of [false, true]) {
  const mode = plus ? 'Vô Nhân Đạo' : 'No Mercy';
  // No Mercy has no +8: a +10 pending is answered only by a +10 there.
  const g = table({ plus, hands: [['w+10', 'r3'], ['wr+8', 'w+6', 'r+4', 'g1'], ['y2']], deck: filler(30, 'y') });
  act(g, 'a', { k: 'play', i: 0, col: 'r' });
  const v = G.view(g, 'b');
  ok(v.ok.every((x) => !x), `${mode}: nothing smaller than +10 goes on a +10`);
  throws(() => act(g, 'b', { k: 'play', i: g.ps[1].hand.findIndex((c) => c.v === 'r+8'), col: 'g' }), `${mode}: +8 does not go on +10`);
  ok(g.pending?.n === 10 && g.turn === 1, `${mode}: the +10 still waits on B`);
}
{
  // Two players, so that the U-turn still sends the draw to B.
  const g = table({ n: 2, hands: [['wr+8', 'r3'], ['w+10', 'w+6', 'wr+8', 'g1']], deck: filler(30, 'y') });
  act(g, 'a', { k: 'play', i: 0, col: 'r' });
  const v = G.view(g, 'b');
  const at = (val) => g.ps[1].hand.findIndex((c) => c.v === val);
  ok(v.ok[at('+10')] && v.ok[at('r+8')] && !v.ok[at('+6')], '+10 and +8 go on +8, +6 does not');
  act(g, 'b', { k: 'play', i: at('+10'), col: 'g' });
  ok(g.pending.n === 18 && g.pending.m === 10, '+10 on +8: 18 to draw');
  // With a Double Coin, +8 becomes +16 and does go on a +10.
  const h = table({ hands: [['w+10', 'r3'], ['wr+8', 'g1'], ['y2']], deck: filler(30, 'y') });
  h.ps[1].coin.side = 'x2';
  act(h, 'a', { k: 'play', i: 0, col: 'r' });
  ok(G.view(h, 'b').ok[0], 'with a Double Coin a +8 may answer a +10');
  act(h, 'b', { k: 'play', i: 0, col: 'g' });
  ok(h.pending.n === 26 && h.pending.m === 16 && h.ps[1].coin.used, 'doubled +8 on +10: 26 to draw, 16 to beat');
  // A Double Coin also answers a doubled +8 (16 on 16); without a coin, or with it spent, neither works.
  const stack = (side, used, doubled) => {
    const k = table({ n: 2, hands: [['wr+8', 'r3'], ['wr+8', 'g1']], deck: filler(40, 'y') });
    k.ps[0].coin.side = 'x2';
    if (side) Object.assign(k.ps[1].coin, { side, used });
    act(k, 'a', { k: 'play', i: 0, col: 'r', x2: doubled });
    return k;
  };
  const d = stack('x2', false, true);
  ok(d.pending.m === 16 && G.view(d, 'b').ok[0], '(b) with a Double Coin a +8 may answer a doubled +8 (16 on 16)');
  act(d, 'b', { k: 'play', i: 0, col: 'g' });
  ok(d.pending.n === 32 && d.pending.m === 16 && d.ps[1].coin.used, '(b) 16 + 16 to draw, the coin spent');
  for (const [side, used, what] of [[null, false, 'no coin chosen yet is a Rescue Coin'], ['mercy', false, 'a Rescue Coin'], ['x2', true, 'a spent Double Coin']]) {
    const e = stack(side, used, true);
    ok(!G.view(e, 'b').ok[0], `(c/d) ${what}: no +8 on a doubled +8`);
    throws(() => act(e, 'b', { k: 'play', i: 0, col: 'g' }), `(c/d) ${what}: the +8 is refused on 16`);
    throws(() => act(e, 'b', { k: 'play', i: 0, col: 'g', x2: true }), `(c/d) ${what}: asking for the doubling does not help`);
    const f = table({ n: 2, hands: [['w+10', 'r3'], ['wr+8', 'g1']], deck: filler(40, 'y') });
    if (side) Object.assign(f.ps[1].coin, { side, used });
    act(f, 'a', { k: 'play', i: 0, col: 'r' });
    ok(!G.view(f, 'b').ok[0], `(c/d) ${what}: no +8 on a +10`);
    throws(() => act(f, 'b', { k: 'play', i: 0, col: 'g', x2: true }), `(c/d) ${what}: the +8 is refused on +10`);
  }
  // A bot with a Double Coin uses it to answer: +8 on +10, and +8 on a doubled +8.
  for (const doubled of [false, true]) {
    // A keeps two cards, so the bot has no forgotten UNO to catch first.
    const b = table({ n: 2, hands: [[doubled ? 'wr+8' : 'w+10', 'r3', 'r4'], ['wr+8', 'g1', 'b2']], deck: filler(40, 'y') });
    b.ps[0].coin.side = 'x2';
    b.ps[1].bot = true;
    b.ps[1].coin.side = 'x2';
    act(b, 'a', { k: 'play', i: 0, col: 'r', x2: doubled });
    G.tick(b);
    ok(b.pile.at(-1).v === 'r+8' && b.ps[1].coin.used && b.pending?.m === 16, `a bot with a Double Coin answers ${doubled ? 'a doubled +8' : 'a +10'} with +8 ×2`);
  }
  // Bots keep to the same order.
  for (let k = 0; k < 40; k++) {
    const b = table({ hands: [['w+10', 'r3', 'r4'], ['wr+8', 'w+6', 'g1'], ['y2']], deck: filler(30, 'y') });
    b.ps[1].bot = true;
    b.ps[1].coin.side = 'mercy';
    act(b, 'a', { k: 'play', i: 0, col: 'r' });
    G.tick(b);
    if (b.pile.at(-1).v !== '+10' || b.pending || b.ps[1].hand.length !== 13) ok(false, `a bot stacked ${b.pile.at(-1).v} on +10, or did not take the 10`);
  }
  ok(true, 'bots never stack +8 on +10 without a Double Coin');
}

/* ---------- A doubled card shows its number ---------- */
{
  const g = table({ hands: [['w+6', 'r3', 'r4'], ['g1'], ['y2']], deck: filler(30, 'y') });
  g.ps[0].coin.side = 'x2';
  act(g, 'a', { k: 'play', i: 0, col: 'r', x2: true });
  ok(G.view(g, 'b').top.x2 === 1 && G.view(g, 'c').top.x2 === 1, 'the doubled +6 on the pile is marked for everyone');
  ok(g.fx.some((e) => e.k === 'play' && e.card.x2 === 1), 'and in the play event');
  const plain = table({ hands: [['w+6', 'r3', 'r4'], ['g1'], ['y2']], deck: filler(30, 'y') });
  act(plain, 'a', { k: 'play', i: 0, col: 'r' });
  ok(!('x2' in G.view(plain, 'b').top), 'a plain +6 is not');
  // Shuffled back into the deck, the card is plain again.
  g.deck = [];
  g.pile.push({ id: 99999, c: 'r', v: '9' });
  act(g, 'b', { k: 'take' });
  ok(![...g.deck, ...g.ps.flatMap((p) => p.hand)].some((c) => c.x2), 'no card keeps the mark once reshuffled');
}

/* ---------- Seats: ten in Vô Nhân Đạo, eight otherwise ---------- */
{
  const people = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));
  for (const [o, want] of [[{}, 8], [{ flip: true }, 8], [{ nomercy: true }, 8], [{ plus: true }, 10], [{ plus: true, flip: true }, 8]]) ok(G.maxFor(G.cleanOpts(o)) === want, `${JSON.stringify(o)}: ${want} seats`);
  ok(G.maxPlayers === 10, 'the most any mode seats is 10');
  ok(G.create({ nomercy: true, bots: 3 }, people(7)).ps.length === 8, 'No Mercy: 7 people and 3 bots make 8, a bot gives up its seat');
  ok(G.create({ plus: true, bots: 3 }, people(8)).ps.length === 10, 'Vô Nhân Đạo: 8 people and 3 bots make 10');
  // Ten at the table, every mode that seats them, the largest hand: dealt, played to the end, no card lost.
  for (const o of [{ plus: true, hand: 10 }, { plus: true, hand: 7 }]) {
    const g = G.create({ ...o, bots: 0 }, people(10));
    ok(g.ps.length === 10 && g.ps.every((p) => p.hand.length === o.hand), `ten players get ${o.hand} cards each`);
    g.ps.forEach((p) => (p.bot = true));
    let steps = 0;
    while (g.phase === 'play' && steps++ < 20000) G.tick(g);
    ok(g.phase === 'over', `a ten-player game with ${o.hand} cards each comes to an end (${steps} steps)`);
    ok(cards(g) === g.total, 'no card lost at ten');
  }
}

/* ---------- Hỗn Mang Quái Dị (Monstrous Chaos) ---------- */
{
  const day = chaosDay(), night = chaosNight();
  ok(day.length === 200 && night.length === 200, `chaos: 200 cards with two faces (${day.length}/${night.length})`);
  ok(day.every((f) => f.c === 'w' || 'rygb'.includes(f.c)) && night.every((f) => f.c === 'w' || 'votp'.includes(f.c)), 'chaos: light colours on one side, dark on the other');
  const nv = (v) => count(night, (f) => f.v === v);
  for (const [v, k] of Object.entries({ '+5': 12, rev: 12, skipAll: 12, dump: 8, '10': 8, flip: 8, wcol: 8, roul: 8, '+6': 8, '+10': 8, 'r+8': 8, wdump: 8, 'r+4': 4, fin: 4, sd: 4, '7': 8, '0': 8 })) ok(nv(v) === k, `chaos dark side: ${k} × ${v}, not ${nv(v)}`);
  ok(count(day, (f) => f.v === 'flip') === 8 && count(day, (f) => f.v === 'fin') === 2, 'chaos light side: Vô Nhân Đạo and 8 Flips');
  const o = G.cleanOpts({ chaos: true });
  ok(o.chaos && o.flip && o.nomercy && o.plus, 'chaos switches every mode on');
  ok(G.maxFor(o) === 10, 'chaos seats 10');
  const g = G.create({ chaos: true, bots: 0 }, [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }]);
  ok(g.deck.every((c) => c.b) && g.ps.every((p) => p.coin), 'chaos: double-sided cards and a coin each');
  ok(G.view(g, 'a').limit === 55, 'chaos: out at 55');
  ok(G.view(g, 'a').ps[1].back?.length === 7, 'chaos: the backs of the others show, as in Flip');
}
{
  // A Flip on a pile of draws: the pile goes on, to be answered on the dark side.
  const g = table({ hands: [['w+10', 'r3', 'r4'], ['gflip', 'g1'], ['y2', 'y3']], deck: filler(30, 'y') });
  g.o = G.cleanOpts({ chaos: true });
  for (const p of g.ps) for (const c of p.hand) c.b = { c: 'v', v: c.v === 'flip' ? 'flip' : '+5' };
  g.pile[0].b = { c: 'o', v: '6' };
  for (const c of g.deck) c.b = { c: 't', v: '1' };
  act(g, 'a', { k: 'play', i: 0, col: 'g' });
  ok(G.view(g, 'b').ok[0], 'chaos: a Flip may be laid on a pile of draws');
  act(g, 'b', { k: 'play', i: 0 });
  ok(g.side === 'D' && g.pending?.n === 10 && g.turn === 2, `chaos: after the Flip, C owes the 10 on the dark side (${g.side}, ${g.pending?.n}, turn ${g.turn})`);
  // C's cards are now +5 on the dark side: not enough for 10 without a coin.
  ok(G.view(g, 'c').ok.every((x) => !x), 'chaos: +5 does not answer 10');
  g.ps[2].coin.side = 'x2';
  ok(G.view(g, 'c').ok.some((x) => x), 'chaos: +5 with a Double Coin (10) does');
  act(g, 'c', { k: 'play', i: 0, col: 'v' });
  ok(g.pending.n === 20 && g.pending.m === 10 && g.ps[2].coin.used, 'chaos: +5 ×2 on 10: 20 to draw');
  ok(cards(g) === g.total, 'no card lost');
  // Not outside chaos: plain Flip mode keeps the old rule.
  const f = table({ plus: false, hands: [['w+2', 'r3', 'r4'], ['gflip', 'g1'], ['y2']], deck: filler(30, 'y') });
  f.o = G.cleanOpts({ flip: true });
  for (const p of f.ps) for (const c of p.hand) c.b = { c: 'v', v: '1' };
  f.pile[0].b = { c: 'o', v: '6' };
  for (const c of f.deck) c.b = { c: 't', v: '1' };
  f.ps[0].hand[0].v = 'w+2';
  act(f, 'a', { k: 'play', i: 0, col: 'g' });
  ok(!G.view(f, 'b').ok[0], 'UNO Flip!: no Flip on a pile of draws');
}

console.log(bad ? `${bad} of ${n} checks failed` : `ok: ${n} checks of the harsh UNO modes`);
process.exit(bad ? 1 : 0);
