// UNO: shedding card game matched by colour or value. Server-authoritative; bots fill empty seats.
// Options: stacking draw cards, challenging a wild draw, and catching a player who forgot to call their last card.
// Modes (at most one): "UNO Flip!" (double-sided deck that flips over) and "UNO No Mercy"
// (harsher deck, stacking always on, 7-0 rule, draw until playable, knocked out at 25 cards).
// "Vô Nhân Đạo" (o.plus) is No Mercy with 24 more cards, a coin for each player, and out only at 35 cards.
// "Hỗn Mang Quái Dị" (o.chaos, Monstrous Chaos) is all of them at once: Vô Nhân Đạo on a double-sided deck that flips,
// out at 55 cards, ten seats, and a Flip may be laid on a pile of draws, which then waits on the other side.
import { SIDE_COLS, CHALLENGEABLE, HUNT, REV, isWild, isNum, drawN, colName, faceName, valName, buildDeck, classicFaces } from './colors-decks.js';
import { m, loc, fail } from '../i18n.js';
import { deed } from './deeds.js';

export const title = 'UNO';
export const minPlayers = 1;
export const maxPlayers = 10;
// Seats by mode: ten in "Vô Nhân Đạo" and "Hỗn Mang Quái Dị", eight otherwise (src/worker.js moves whoever is over to watching).
export const maxFor = (o) => (o?.chaos || (o?.plus && !o.flip) ? 10 : 8);
export const allowBots = true;

const BOTS = loc(['Mèo Mun', 'Bác Gấu', 'Cú Đêm', 'Cáo Lửa', 'Rùa Già']); // read when a game is dealt, as the page may change its language
const BOT_DELAY = 1100;
const CATCH_WINDOW = 2200; // ms a forgotten call stays catchable before a bot moves on
const RANK_TURN = 30000; // in a ranked match an idle player draws and passes
const MIXES = 7; // with o.cap the game stops once the discard pile has been reshuffled this often: the smallest hand wins
export const MERCY_LIMIT = 25; // "UNO No Mercy": holding this many cards knocks you out
export const PLUS_LIMIT = 35; // "Vô Nhân Đạo" lets you hold more before you are out
export const CHAOS_LIMIT = 55; // and "Hỗn Mang Quái Dị" more still
const limitOf = (g) => (g.o.chaos ? CHAOS_LIMIT : g.o.plus ? PLUS_LIMIT : MERCY_LIMIT);
export const FIN_DRAW = 25; // Đòn Kết Liễu with FIN_BIG action cards: the next player draws this many, whatever the limit
export const FLOOD = 24; // Ngập Bài: everyone draws up to this many
export const FIN_BIG = 7; // Đòn Kết Liễu: this many action cards in hand and the next player draws 25, everyone else 5
export const COIN = { mercy: 'mercy', x2: 'x2' }; // the two sides of a player's coin in "Vô Nhân Đạo"

export function defaults() {
  return { bots: 2, hand: 7, stack: true, challenge: true, catchCall: true, noWildLast: true, cap: true, flip: false, nomercy: false, plus: false, chaos: false };
}
// Ranked matches (src/rank.js): how many play, and by which rules.
// cards: what the site's owner may ban (see src/bans.js). fits: is enough left to play with?
export const ranked = {
  min: 4,
  max: 4,
  solo: {}, // one against one is ranked as well (ladder() in src/rank.js)
  modes: { flip: { opts: { flip: true } }, nomercy: { opts: { nomercy: true } } }, // each a ladder of its own
  secs: { turn: RANK_TURN / 1000 }, // shown before anybody queues
  opts: () => ({ ...defaults(), bots: 0 }),
  cards: () => [...new Set(classicFaces().map((f) => 'card:' + f.v))],
  fits: (g) => g.deck.length >= 35,
};
export function cleanOpts(o) {
  const b = (v, d) => (v === undefined ? d : !!v);
  const chaos = b(o.chaos, false); // every mode at once
  const flip = b(o.flip, false) || chaos;
  const plus = (b(o.plus, false) && !flip) || chaos; // "Vô Nhân Đạo" is No Mercy with more
  return {
    bots: Math.max(0, Math.min(5, Math.floor(+o.bots || 0))),
    hand: Math.max(5, Math.min(10, Math.floor(+o.hand || 7))),
    stack: b(o.stack, true),
    challenge: b(o.challenge, true),
    catchCall: b(o.catchCall, true),
    noWildLast: b(o.noWildLast, true),
    cap: b(o.cap, true),
    flip,
    nomercy: ((b(o.nomercy, false) || plus) && !flip) || chaos, // Flip and No Mercy combine only in chaos
    plus,
    chaos,
  };
}
// Which toggles a mode overrides: "UNO No Mercy" always stacks and has no challenge.
const stackOn = (g) => g.o.stack || g.o.nomercy;
const challengeOn = (g) => g.o.challenge && !g.o.nomercy;

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const cardName = faceName;

const ORDER = 'rygbvotpw';
const sortHand = (h) => h.sort((a, b) => ORDER.indexOf(a.c) - ORDER.indexOf(b.c) || a.v.localeCompare(b.v, undefined, { numeric: true }));
// x2: a draw card played with the Double Coin keeps showing its doubled number while it lies on the pile.
const face = (c) => ({ id: c.id, c: c.c, v: c.v, ...(c.x2 && { x2: 1 }) });
const top = (g) => g.pile[g.pile.length - 1];
const cols = (g) => SIDE_COLS[g.side || 'L'];
const alive = (g) => g.ps.filter((p) => !p.out).length;
// Step k seats from seat i in the direction of play, skipping knocked-out players.
function stepFrom(g, i, k = 1, dir = g.dir) {
  const n = g.ps.length;
  let j = i;
  for (let s = 0; s < k; s++) {
    let t = 0;
    do j = (((j + dir) % n) + n) % n;
    while (g.ps[j].out && ++t < n);
  }
  return j;
}
const nextIdx = (g, k = 1) => stepFrom(g, g.turn, k);

// While a draw penalty is pending, only a stacking card may be played: a draw card that draws at
// least as many as the last one stacked (+2 on +2, +4 on +2 or +4, and so on).
// With noWildLast, a wild card of any kind can never be a player's last card.
const wildLast = (g, c, p) => g.o.noWildLast && isWild(c) && p?.hand.length === 1;
// The coin of a player in "Vô Nhân Đạo" that is still there to use: 'mercy', 'x2' or null.
// A coin whose side was never chosen is a Mercy coin.
const coinLeft = (g, p) => (g.o.plus && p && !p.coin.used ? p.coin.side || COIN.mercy : null);
function canPlay(g, c, p) {
  if (wildLast(g, c, p)) return false;
  if (g.roul) return false;
  if (g.pending) return (g.o.chaos && c.v === 'flip') || (stackOn(g) && drawN(c) > 0 && drawN(c) * (coinLeft(g, p) === COIN.x2 ? 2 : 1) >= g.pending.m);
  return isWild(c) || c.c === g.color || c.v === top(g).v;
}

function draw(g, p, n) {
  const got = [];
  for (let k = 0; k < n; k++) {
    if (!g.deck.length) {
      const t = g.pile.pop();
      if (g.pile.length) g.mix = (g.mix || 0) + 1;
      g.pile.forEach((c) => delete c.x2); // back in the deck, a card is plain again
      g.deck = shuffle(g.pile);
      g.pile = [t];
    }
    if (!g.deck.length) break;
    const c = g.deck.pop();
    p.hand.push(c);
    got.push(c);
  }
  sortHand(p.hand);
  return got;
}

const fx = (g, e) => {
  g.seq = (g.seq || 0) + 1;
  g.fx = [...(g.fx || []).slice(-11), { ...e, seq: g.seq }];
};

export function create(opts, players, rank) {
  const o = cleanOpts(opts);
  const ps = [
    ...players.map((p) => ({ id: p.id, name: p.name, bot: false, hand: [] })),
    ...BOTS.slice(0, o.bots).map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true, hand: [] })),
  ].slice(0, maxFor(o)); // bots give up their seats first
  if (ps.length < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const deck = buildDeck(o, shuffle, rank?.ban.map((x) => x.slice(5)));
  for (let k = 0; k < o.hand; k++) ps.forEach((p) => p.hand.push(deck.pop()));
  ps.forEach((p) => sortHand(p.hand));
  let i = deck.length - 1;
  while (!/^\d$/.test(deck[i].v)) i--;
  const first = deck.splice(i, 1)[0];
  const start = Math.floor(Math.random() * ps.length);
  // "Vô Nhân Đạo": a coin each. A bot picks its side at once; a person picks before their first turn is over.
  if (o.plus) ps.forEach((p) => (p.coin = { side: p.bot ? (Math.random() < 0.6 ? COIN.mercy : COIN.x2) : null, used: false }));
  const g = {
    o, phase: 'play', ps, deck, pile: [first], color: first.c, turn: start, dir: 1, side: 'L', roul: null,
    drawn: null, said: false, pending: null, vuln: null, vulnAt: 0, idle: 0, seq: 0, fx: [],
    total: deck.length + 1 + ps.reduce((a, p) => a + p.hand.length, 0),
    msg: m`Lá đầu tiên đã lật. ${ps[start].name} đi trước.`,
  };
  if (rank) Object.assign(g, { clock: RANK_TURN, at: Date.now() });
  fx(g, { k: 'deal' });
  return g;
}

function endTurn(g, k = 1) {
  g.turn = nextIdx(g, k);
  g.drawn = null;
  g.said = false;
}

// "UNO Flip!": every card in the game turns over. The draw pile and the discard pile are turned
// upside down; the flip card just played stays on top, now showing its other face (also a flip).
function flipAll(g, pi) {
  const turnOver = (c) => {
    const { c: cc, v } = c;
    c.c = c.b.c;
    c.v = c.b.v;
    c.b = { c: cc, v };
  };
  const fc = g.pile.pop();
  g.pile.forEach((c) => delete c.x2); // a doubled number belongs to the face that is going under
  g.deck.reverse().forEach(turnOver);
  g.pile.reverse().forEach(turnOver);
  turnOver(fc);
  g.pile.push(fc);
  g.ps.forEach((p) => {
    p.hand.forEach(turnOver);
    sortHand(p.hand);
  });
  g.side = g.side === 'D' ? 'L' : 'D';
  g.color = fc.c;
  fx(g, { k: 'flip', who: pi, side: g.side });
}

// Wild "Wild Draw Color" / "Wild Color Roulette": the next player draws until the chosen colour turns up, then loses the turn.
// Wild cards never count as the colour. With "Wild Draw Color" the player of the card chooses it; with "Wild Color
// Roulette" (No Mercy) the next player does, and the colour also goes on as the colour of play.
function hunt(g, pi, col, vi = nextIdx(g)) {
  const V = g.ps[vi];
  let n = 0, hit = false;
  for (;;) {
    const [d] = draw(g, V, 1);
    if (!d) break;
    n++;
    if (d.c === col) { hit = true; break; }
    if (g.o.nomercy && V.hand.length >= limitOf(g)) break;
  }
  fx(g, { k: 'roulette', who: vi, by: pi, col, n, hit });
  fx(g, { k: 'draw', who: vi, n });
  g.turn = stepFrom(g, vi, 1);
  g.drawn = null;
  g.said = false;
  return hit ? m`${V.name} rút ${n} lá mới gặp màu ${colName(col)} và mất lượt` : m`${V.name} rút ${n} lá và mất lượt`;
}

// Roulette: the player to draw has chosen a colour.
function rouletteDraw(g, col) {
  const { by, who } = g.roul;
  g.roul = null;
  g.color = col;
  g.msg = m`${g.ps[who].name} chọn màu ${colName(col)}. ${hunt(g, by, col, who)}.`;
}

// "Vô Nhân Đạo", Mercy side of the coin: the whole hand goes under the discard pile and seven fresh cards are drawn.
// Under a draw penalty it saves from that too: the penalty is gone and so is the turn, just as when the cards are taken and
// the coin then saves on its own. (It used to stay, and drawing it on top of the seven could knock the player out.)
function useMercy(g, i, saved) {
  const p = g.ps[i];
  const n = p.hand.length;
  p.coin.side ||= COIN.mercy;
  p.coin.used = true;
  g.pile.unshift(...p.hand);
  p.hand = [];
  const got = draw(g, p, 7).length;
  if (g.drawn != null && g.turn === i) g.drawn = null;
  fx(g, { k: 'mercy', who: i, n, got });
  const note = m`${p.name} dùng Xu Cứu: bỏ ${n} lá xuống đáy chồng bỏ và rút ${got} lá mới`;
  if (!saved && g.pending) {
    g.msg = m`${note}, khỏi rút ${g.pending.n} lá phạt và mất lượt.`;
    g.pending = null;
    return endTurn(g);
  }
  g.msg = saved ? m`${g.msg} ${p.name} ôm ${n} lá nhưng còn Xu Cứu: bỏ cả tay xuống đáy chồng bỏ và rút ${got} lá mới.` : m`${note}.`;
}

// Đòn Kết Liễu: the hand is shown to everyone; the next player draws one card for each action or wild card in it and
// loses the turn. With FIN_BIG or more they draw FIN_DRAW (25) instead and everyone else but the player draws 5.
function finalAttack(g, pi) {
  const p = g.ps[pi];
  const vi = nextIdx(g);
  const n = p.hand.filter((c) => !isNum(c)).length;
  const big = n >= FIN_BIG;
  fx(g, { k: 'reveal', who: pi, cards: p.hand.map(face), n, big });
  const hit = (i, k) => {
    const got = draw(g, g.ps[i], k).length;
    if (got) fx(g, { k: 'draw', who: i, n: got });
    return got;
  };
  const got = hit(vi, big ? FIN_DRAW : n);
  if (big) g.ps.forEach((q, i) => i !== pi && i !== vi && !q.out && hit(i, 5));
  g.turn = stepFrom(g, vi, 1);
  g.drawn = null;
  g.said = false;
  return big
    ? m`${p.name} lật bài: ${n} lá chức năng! ${g.ps[vi].name} rút ${got} lá, mọi người khác rút 5`
    : m`${p.name} lật bài: ${n} lá chức năng. ${g.ps[vi].name} rút ${got} lá và mất lượt`;
}

// Ngập Bài: everyone still in, the player too, draws up to FLOOD cards, starting with the next player.
function flood(g, pi) {
  let i = nextIdx(g), k = 0;
  do {
    const p = g.ps[i];
    const got = p.hand.length < FLOOD ? draw(g, p, FLOOD - p.hand.length).length : 0;
    if (got) fx(g, { k: 'draw', who: i, n: got });
    i = stepFrom(g, i, 1);
  } while (i !== nextIdx(g) && ++k < g.ps.length);
  fx(g, { k: 'flood', who: pi });
}

// 0 in "UNO No Mercy": every hand moves one seat along the direction of play.
function passHands(g, pi) {
  const seats = [];
  let j = pi;
  do {
    seats.push(j);
    j = stepFrom(g, j, 1);
  } while (j !== pi && seats.length <= g.ps.length);
  const hands = seats.map((i) => g.ps[i].hand);
  seats.forEach((i, x) => (g.ps[seats[(x + 1) % seats.length]].hand = hands[x]));
  fx(g, { k: 'pass', who: pi, dir: g.dir });
}

// dcol: the colour Đổi Màu Xả Sạch discards. x2: the Double coin goes with this draw card.
function play(g, pi, hi, col, target, dcol, x2) {
  const p = g.ps[pi];
  const prevColor = g.color;
  const c = p.hand.splice(hi, 1)[0];
  if (x2) c.x2 = true;
  const wild = isWild(c);
  // A challengeable wild draw is only legal when the player had no card of the colour in play.
  const legal = !(wild && CHALLENGEABLE.includes(c.v)) || !p.hand.some((x) => x.c === prevColor);
  g.pile.push(c);
  g.color = wild ? col || prevColor : c.c; // a roulette's colour comes later
  if (wild) deed(p, 'wild');
  g.idle = 0;
  fx(g, { k: 'play', who: pi, card: face(c) });
  let note = m`${p.name} đánh ${faceName(c, wild ? g.color : null)}`; // grows into one sentence, each step wrapping the last
  if (c.v === 'dump' || c.v === 'wdump') {
    // Discard every other card of that colour too, under the Discard All card.
    const dc = c.v === 'dump' ? c.c : dcol;
    const same = p.hand.filter((x) => x.c === dc);
    if (same.length) {
      p.hand = p.hand.filter((x) => x.c !== dc);
      g.pile.splice(g.pile.length - 1, 0, ...same);
      fx(g, { k: 'dump', who: pi, n: same.length, col: dc, cards: same.map(face) });
      note = m`${note} và xả thêm ${same.length} lá ${colName(dc)}`;
    } else if (c.v === 'wdump') note = m`${note}, không có lá ${colName(dc)} nào để xả`;
  }
  if (!p.hand.length) {
    g.phase = 'over';
    g.winner = pi;
    g.pending = null;
    g.vuln = null;
    g.msg = m`${note} và hết bài!`;
    fx(g, { k: 'win', who: pi });
    return;
  }
  if (p.hand.length === 1) {
    if (g.said || (p.bot && Math.random() < 0.88)) {
      note = m`${note}, hô "UNO!"`;
      fx(g, { k: 'call', who: pi });
    } else if (g.o.catchCall) {
      g.vuln = pi;
      g.vulnAt = Date.now();
    } else {
      draw(g, p, 2);
      note = m`${note} nhưng quên hô UNO, phạt rút 2`;
      fx(g, { k: 'draw', who: pi, n: 2 });
    }
  }
  let k = 1;
  if (c.v === 'skip') k = 2;
  else if (c.v === 'skipAll') {
    k = 0;
    fx(g, { k: 'skipAll', who: pi });
    note = m`${note}, cả bàn mất lượt, ${p.name} đánh tiếp`;
  } else if (c.v === '10') {
    k = 0;
    fx(g, { k: 'again', who: pi });
    note = m`${note} và được đánh thêm lượt`;
  } else if (c.v === 'fin') {
    g.msg = m`${note}. ${finalAttack(g, pi)}.`;
    return;
  } else if (c.v === 'sd') {
    flood(g, pi);
    note = m`${note}: mọi người rút cho đủ ${FLOOD} lá`;
  } else if (c.v === 'roul' && g.o.nomercy) {
    // The next player chooses the colour to hunt for (rouletteDraw).
    const vi = nextIdx(g);
    g.roul = { by: pi, who: vi };
    g.turn = vi;
    g.drawn = null;
    g.said = false;
    g.msg = m`${note}. ${g.ps[vi].name} chọn một màu rồi rút tới khi gặp màu đó.`;
    return;
  } else if (c.v === 'rev') {
    g.dir *= -1;
    if (alive(g) === 2) k = 2;
  } else if (c.v === 'flip') {
    flipAll(g, pi);
    note = m`${note}. Cả ván lật sang ${g.side === 'D' ? m('Mặt Tối') : m('Mặt Sáng')}, màu ${colName(g.color)}`;
    // "Hỗn Mang Quái Dị": a Flip laid on a pile of draws passes the whole pile on, to be answered on the other side.
    if (g.pending) note = m`${note}. ${g.ps[nextIdx(g)].name} phải rút ${g.pending.n} hoặc đè tiếp ở mặt này`;
  } else if (g.o.nomercy && c.v === '7') {
    const T = g.ps[target];
    [p.hand, T.hand] = [T.hand, p.hand];
    fx(g, { k: 'swap', who: pi, with: target });
    note = m`${note} và đổi cả tay bài với ${T.name}`;
  } else if (g.o.nomercy && c.v === '0') {
    passHands(g, pi);
    note = m`${note}: mọi người chuyền bài cho người kế tiếp`;
  } else if (HUNT.includes(c.v)) {
    g.msg = m`${note}. ${hunt(g, pi, col)}.`;
    return;
  }
  if (drawN(c)) {
    if (REV.includes(c.v)) g.dir *= -1;
    let each = drawN(c);
    if (x2) {
      each *= 2;
      p.coin.used = true;
      fx(g, { k: 'x2', who: pi, n: each });
      note = m`${note} kèm Xu Nhân Đôi thành rút ${each}`;
    }
    const total = (g.pending?.n || 0) + each;
    g.pending = { n: total, m: each, by: pi, legal, prevColor, canChallenge: wild && CHALLENGEABLE.includes(c.v) && challengeOn(g) };
    const V = g.ps[nextIdx(g)].name;
    note = stackOn(g) ? m`${note}. ${V} phải rút ${total} hoặc đè tiếp` : m`${note}. ${V} phải rút ${total}`;
  }
  endTurn(g, k);
  g.msg = m`${note}.`;
}

function take(g, pi) {
  const p = g.ps[pi];
  const n = g.pending.n;
  const got = draw(g, p, n).length;
  fx(g, { k: 'draw', who: pi, n: got });
  g.msg = m`${p.name} rút ${got} lá và mất lượt.`;
  g.pending = null;
  endTurn(g);
}

function challenge(g, pi) {
  const pd = g.pending;
  const p = g.ps[pi];
  const off = g.ps[pd.by];
  pd.canChallenge = false;
  if (!pd.legal) {
    draw(g, off, pd.m);
    fx(g, { k: 'challenge', who: pi, against: pd.by, won: true });
    fx(g, { k: 'draw', who: pd.by, n: pd.m });
    pd.n -= pd.m;
    g.msg = m`${p.name} thách thức thành công! ${off.name} còn bài màu ${colName(pd.prevColor)} nên bị phạt rút ${pd.m}.`;
    if (pd.n <= 0) g.pending = null;
    else g.msg = m`${g.msg} ${p.name} vẫn phải rút ${pd.n} hoặc đè tiếp.`;
  } else {
    const n = pd.n + 2;
    draw(g, p, n);
    fx(g, { k: 'challenge', who: pi, against: pd.by, won: false });
    fx(g, { k: 'draw', who: pi, n });
    g.msg = m`${p.name} thách thức thất bại: ${off.name} đánh đúng luật. ${p.name} rút ${n} lá và mất lượt.`;
    g.pending = null;
    endTurn(g);
  }
}

function catchCall(g, by) {
  const v = g.vuln;
  const p = g.ps[v];
  draw(g, p, 2);
  fx(g, { k: 'caught', who: v, by });
  fx(g, { k: 'draw', who: v, n: 2 });
  g.msg = m`${g.ps[by].name} bắt lỗi ${p.name} quên hô UNO! ${p.name} rút 2.`;
  g.vuln = null;
}

// Draw on your turn: one card, or in "UNO No Mercy" until a playable card turns up.
function drawTurn(g, me) {
  const P = g.ps[me];
  let n = 0, got = null;
  do {
    const [c] = draw(g, P, 1);
    if (!c) break;
    n++;
    if (canPlay(g, c, P)) got = c;
  } while (!got && g.o.nomercy && P.hand.length < limitOf(g));
  if (n) fx(g, { k: 'draw', who: me, n });
  else g.idle++;
  if (got) {
    g.drawn = got.id;
    g.msg = m`${P.name} rút ${n} lá và có thể đánh luôn.`;
  } else {
    g.msg = n ? m`${P.name} rút ${n} lá và bỏ lượt.` : m`${P.name} hết bài để rút, bỏ lượt.`;
    endTurn(g);
  }
  return got;
}

function knockOut(g, i) {
  const p = g.ps[i];
  const n = p.hand.length;
  p.out = true;
  g.deck.push(...p.hand);
  p.hand = [];
  shuffle(g.deck);
  fx(g, { k: 'out', who: i, n });
  g.msg = p.left ? m`${p.name} bỏ ván và bị loại.` : m`${g.msg} ${p.name} ôm ${n} lá nên bị loại!`;
  if (alive(g) === 1) {
    const w = g.ps.findIndex((q) => !q.out);
    g.phase = 'over';
    g.winner = w;
    g.pending = null;
    g.vuln = null;
    g.msg = m`${g.msg} ${g.ps[w].name} là người cuối cùng trụ lại và thắng!`;
    fx(g, { k: 'win', who: w });
  }
}

// The game has gone on long enough: fewest cards wins, then fewest points in hand, then whoever would be next.
const points = (c) => (isNum(c) ? +c.v : isWild(c) ? 50 : 20);
function timeUp(g) {
  const sum = (i) => g.ps[i].hand.reduce((a, c) => a + points(c), 0), n = g.ps.length, wait = (i) => ((i - g.turn) * g.dir + n) % n;
  const [w] = g.ps.map((p, i) => i).filter((i) => !g.ps[i].out).sort((a, b) => g.ps[a].hand.length - g.ps[b].hand.length || sum(a) - sum(b) || wait(a) - wait(b));
  Object.assign(g, { phase: 'over', winner: w, pending: null, vuln: null });
  g.msg = m`${g.msg} Đã xào bài ${MIXES} lần nên ván dừng: ${g.ps[w].name} còn ${g.ps[w].hand.length} lá, ít nhất bàn.`;
  fx(g, { k: 'win', who: w });
}

// Runs after every action: mercy rule, stale call windows, a turn on a knocked-out seat, and a
// stalemate when nobody can play and there is nothing left to draw.
function settle(g) {
  if (g.phase !== 'play') return;
  // The clock starts again with every turn and every card, not with a call.
  const now = [g.turn, g.drawn, g.pile.length, g.deck.length].join();
  if (g.clock && g.now !== now) Object.assign(g, { now, at: Date.now() });
  if (g.o.nomercy) g.ps.forEach((p, i) => g.phase === 'play' && !p.out && p.hand.length >= limitOf(g) && (coinLeft(g, p) === COIN.mercy ? useMercy(g, i, true) : knockOut(g, i)));
  if (g.phase !== 'play') return;
  if (g.vuln != null && (g.ps[g.vuln].out || g.ps[g.vuln].hand.length !== 1)) g.vuln = null;
  if (g.ps[g.turn].out) endTurn(g);
  if (g.o.cap && g.mix >= MIXES) return timeUp(g);
  if (g.idle >= alive(g) * 2) {
    let w = -1;
    g.ps.forEach((p, i) => !p.out && (w < 0 || p.hand.length < g.ps[w].hand.length) && (w = i));
    g.phase = 'over';
    g.winner = w;
    g.pending = null;
    g.vuln = null;
    g.msg = m`Không ai đánh được và hết bài để rút. ${g.ps[w].name} ít bài nhất nên thắng.`;
    fx(g, { k: 'win', who: w });
  }
}

// Why the card just tried cannot be played.
function whyNot(g) {
  if (g.roul) return m`Hãy chọn màu để rút.`;
  if (g.pending) return stackOn(g) ? m`Bạn phải rút ${g.pending.n} lá hoặc đè bằng lá rút ít nhất ${g.pending.m}.` : m`Bạn phải rút ${g.pending.n} lá.`;
  return isWild(top(g)) ? m`Lá này không khớp. Cần màu ${colName(g.color)}.` : m`Lá này không khớp. Cần màu ${colName(g.color)} hoặc ${valName(top(g))}.`;
}

export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot && !p.left).map((p) => ({ id: p.id, name: p.name })));
    for (const k of Object.keys(g)) delete g[k];
    return Object.assign(g, fresh);
  }
  const r = doAct(g, pid, a);
  // "Vô Nhân Đạo": a coin still without a side once its player has acted on their turn is a Mercy coin.
  const P = g.o.plus && g.ps.find((p) => p.id === pid);
  if (P && !P.coin.side && ['play', 'take', 'challenge', 'draw', 'pass'].includes(a.k)) P.coin.side = COIN.mercy;
  settle(g);
  return r;
}

function doAct(g, pid, a) {
  const me = g.ps.findIndex((p) => p.id === pid);
  if (me < 0 || g.phase !== 'play' || g.ps[me].out) return;
  const P = g.ps[me];

  // Actions allowed out of turn.
  if (a.k === 'catch') {
    if (g.vuln == null || g.vuln === me) fail('Không có ai để bắt lỗi.');
    return catchCall(g, me);
  }
  if (a.k === 'say') {
    if (g.vuln === me) {
      g.vuln = null;
      g.msg = m`${P.name} kịp hô "UNO!"`;
      fx(g, { k: 'call', who: me });
      return;
    }
    if (g.turn === me && P.hand.length === 2) g.said = true;
    return;
  }

  if (a.k === 'coin') {
    // "Vô Nhân Đạo": choose a side, any time before your first turn is over.
    if (!g.o.plus || P.coin.side) fail('Bạn đã chọn mặt xu rồi.');
    if (!Object.values(COIN).includes(a.side)) fail('Hãy chọn mặt xu.');
    P.coin.side = a.side;
    g.msg = a.side === COIN.mercy ? m`${P.name} chọn Xu Cứu.` : m`${P.name} chọn Xu Nhân Đôi.`;
    return;
  }

  if (g.turn !== me) fail('Chưa tới lượt bạn.');
  if (g.vuln != null && g.vuln !== me) g.vuln = null; // the catch window closes once the next player acts
  if (g.roul) {
    if (a.k !== 'pick') fail('Hãy chọn màu để rút.');
    if (!cols(g).includes(a.col)) fail('Hãy chọn màu.');
    return rouletteDraw(g, a.col);
  }
  if (a.k === 'mercy') {
    if (coinLeft(g, P) !== COIN.mercy) fail('Bạn không còn Xu Cứu.');
    if (g.drawn != null) fail('Chỉ được đánh lá vừa rút, hoặc bỏ lượt.');
    return useMercy(g, me);
  }
  switch (a.k) {
    case 'play': {
      const c = P.hand[a.i];
      if (!c) return;
      if (g.drawn != null && c.id !== g.drawn) fail('Chỉ được đánh lá vừa rút, hoặc bỏ lượt.');
      if (wildLast(g, c, P)) fail('Không được kết thúc bằng lá Wild. Hãy rút bài.');
      if (!canPlay(g, c, P)) fail(whyNot(g));
      const roulette = c.v === 'roul' && g.o.nomercy; // the next player chooses
      if (isWild(c) && !roulette && !cols(g).includes(a.col)) fail('Hãy chọn màu.');
      if (c.v === 'wdump') {
        if (!cols(g).includes(a.dcol)) fail('Hãy chọn màu để xả.');
        if (g.o.noWildLast && P.hand.every((x) => x === c || x.c === a.dcol)) fail('Không được kết thúc bằng lá Wild. Hãy chọn màu khác để xả.');
      }
      // The Double coin: asked for, or needed to stack this card.
      const need = g.pending && drawN(c) < g.pending.m;
      const x2 = !!drawN(c) && (!!a.x2 || need);
      if (x2 && coinLeft(g, P) !== COIN.x2) fail('Bạn không còn Xu Nhân Đôi.');
      let target;
      if (g.o.nomercy && c.v === '7' && P.hand.length > 1) {
        const others = g.ps.map((p, i) => i).filter((i) => i !== me && !g.ps[i].out);
        target = others.length === 1 ? others[0] : others.includes(a.target) ? a.target : fail('Hãy chọn người để đổi bài.');
      }
      return play(g, me, a.i, roulette ? undefined : a.col, target, a.dcol, x2);
    }
    case 'take':
      if (!g.pending) return;
      return take(g, me);
    case 'challenge':
      if (!g.pending?.canChallenge) fail('Không thách thức được lúc này.');
      return challenge(g, me);
    case 'draw':
      if (g.pending) return take(g, me);
      if (g.drawn != null) return;
      drawTurn(g, me);
      return;
    case 'pass':
      if (g.drawn == null) return;
      g.msg = m`${P.name} bỏ lượt.`;
      return endTurn(g);
  }
}

/* ---------- Ranked matches ---------- */
// Who won, as player ids; null while the game goes on.
export const outcome = (g) => (g.phase === 'over' ? [g.ps[g.winner].id] : null);
// Is this player out of the game, free to go?
export const isOut = (g, pid) => !!g.ps.find((p) => p.id === pid)?.out;
// A player walks out: their cards go back to the deck and the others play on.
export function gone(g, pid) {
  const i = g.ps.findIndex((p) => p.id === pid);
  if (i < 0) return;
  g.ps[i].left = true;
  if (g.phase !== 'play' || g.ps[i].out) return;
  if (g.turn === i) g.pending = null;
  else if (g.pending?.by === i) g.pending.canChallenge = false; // no hand left to look at
  if (g.roul?.who === i) {
    // Nobody left to hunt for a colour: it stays as it was.
    g.roul = null;
    g.color = cols(g).includes(g.color) ? g.color : cols(g)[0];
  }
  knockOut(g, i);
  settle(g);
}
// Time is up in a ranked match: take the penalty, or draw and pass.
function idle(g) {
  const p = g.ps[g.turn];
  if (g.vuln !== g.turn) g.vuln = null;
  if (g.roul) {
    rouletteDraw(g, cols(g)[Math.floor(Math.random() * 4)]);
    g.msg = m`${p.name} để quá giờ: ${g.msg}`;
    return true;
  }
  if (g.o.plus && !p.coin.side) p.coin.side = COIN.mercy;
  if (g.pending) take(g, g.turn);
  else {
    if (g.drawn == null) drawTurn(g, g.turn);
    if (g.drawn != null) endTurn(g);
  }
  g.msg = m`${p.name} để quá giờ, phải rút bài và mất lượt.`;
  return true;
}

export function nextTick(g) {
  if (g.phase !== 'play') return null;
  const late = g.clock && !g.ps[g.turn].bot ? Math.max(0, g.at + g.clock - Date.now()) : null;
  // Only a bot has to act on a forgotten call; without one this would tick for nothing and keep the room awake.
  const humanVuln = g.vuln != null && !g.ps[g.vuln].bot && g.ps.some((p) => p.bot && !p.out);
  const botVuln = g.vuln != null && g.ps[g.vuln].bot;
  if (g.ps[g.turn].bot || humanVuln) return Math.max(BOT_DELAY, botVuln ? g.vulnAt + CATCH_WINDOW - Date.now() : 0);
  return late;
}

export function tick(g) {
  if (g.phase !== 'play') return false;
  const r = g.clock && !g.ps[g.turn].bot ? Date.now() >= g.at + g.clock - 50 && idle(g) : botTurn(g);
  if (r) settle(g);
  return r;
}

function botTurn(g) {
  // A bot that notices a human forgot to call catches them.
  if (g.vuln != null && !g.ps[g.vuln].bot) {
    const catcher = g.ps.findIndex((p, i) => p.bot && !p.out && i !== g.vuln);
    if (catcher >= 0 && Math.random() < 0.75) {
      catchCall(g, catcher);
      return true;
    }
  }
  const p = g.ps[g.turn];
  if (!p.bot) return false;
  if (g.vuln != null && g.vuln !== g.turn) g.vuln = null;
  const me = g.turn;
  if (g.roul) {
    rouletteDraw(g, bestColor(g, p));
    return true;
  }
  // A big hand and a Mercy coin: start again with seven.
  if (coinLeft(g, p) === COIN.mercy && g.drawn == null && p.hand.length >= limitOf(g) - 7) {
    useMercy(g, me);
    return true;
  }
  if (g.pending) {
    // Stack the smallest draw card that is allowed, keeping the big ones for later.
    const stackers = p.hand.map((c, i) => ({ c, i })).filter((o) => canPlay(g, o.c, p));
    if (stackers.length) {
      const o = stackers.sort((a, b) => (a.c.v === 'flip') - (b.c.v === 'flip') || (drawN(a.c) < g.pending.m) - (drawN(b.c) < g.pending.m) || drawN(a.c) - drawN(b.c) || (isWild(a.c) ? 1 : 0) - (isWild(b.c) ? 1 : 0))[0];
      botPlay(g, me, o.i);
      return true;
    }
    if (g.pending.canChallenge && Math.random() < 0.35) challenge(g, me);
    else take(g, me);
    return true;
  }
  let opts = p.hand.map((c, i) => ({ c, i })).filter((o) => canPlay(g, o.c, p));
  if (!opts.length) {
    const c = drawTurn(g, me);
    if (!c) return true;
    opts = [{ c, i: p.hand.indexOf(c) }];
  }
  const sc = botScore(g, me);
  opts.forEach((o) => (o.s = sc(o.c) + Math.random() * 0.3));
  opts.sort((a, b) => b.s - a.s);
  botPlay(g, me, opts[0].i);
  return true;
}

// How much a bot wants to play card c now (higher is better).
function botScore(g, me) {
  const p = g.ps[me];
  const n = p.hand.length;
  const nx = g.ps[nextIdx(g)].hand.length;
  const others = g.ps.filter((q, i) => i !== me && !q.out).map((q) => q.hand.length);
  const minOpp = Math.min(...others);
  const fromPrev = g.ps[stepFrom(g, me, 1, -g.dir)].hand.length; // the hand a 0 would hand me
  return (c) => {
    if (g.o.noWildLast && n === 2 && isWild(c)) return 10; // a wild may not be the last card: get rid of it now
    if (g.o.nomercy && c.v === '7') return minOpp < n - 2 ? 8.5 : 0.5;
    if (g.o.nomercy && c.v === '0') return fromPrev < n - 2 ? 8.5 : 0.5;
    if (c.v === 'dump') {
      const same = p.hand.filter((x) => x !== c && x.c === c.c).length;
      return same >= 2 ? 8 + same : 4.5;
    }
    if (c.v === 'flip') return minOpp <= 2 ? 9 : 4;
    if (c.v === 'skipAll' || c.v === '10') return n > 1 ? 7.5 : 3;
    if (c.v === 'wdump') {
      const most = Math.max(...cols(g).split('').map((k) => p.hand.filter((x) => x.c === k).length));
      return most >= 2 ? 8 + most : 2.5;
    }
    if (c.v === 'fin') {
      const acts = p.hand.filter((x) => x !== c && !isNum(x)).length;
      return acts >= FIN_BIG ? 9.5 : nx <= 3 || acts >= 4 ? 8 : 1.5;
    }
    if (c.v === 'sd') return n >= minOpp + 10 ? 8 : 0.2; // everyone to 24: only worth it when far behind
    if (isWild(c)) {
      if (HUNT.includes(c.v)) return nx <= 3 ? 8.5 : 1.8;
      if (drawN(c)) return nx <= 3 ? 9 : 1.5;
      return 2;
    }
    if (c.v === 'skip' || c.v === 'rev' || drawN(c)) return nx <= 2 ? 9 : 5;
    return 6 + (c.c === g.color ? 1 : 0);
  };
}

function botPlay(g, me, i) {
  const p = g.ps[me];
  const c = p.hand[i];
  let target, dcol;
  if (g.o.nomercy && c.v === '7') {
    // Swap with whoever holds the fewest cards.
    g.ps.forEach((q, j) => j !== me && !q.out && (target == null || q.hand.length < g.ps[target].hand.length) && (target = j));
  }
  if (c.v === 'wdump') {
    // Discard the colour held most, unless that would end on this wild card.
    const n = (k) => p.hand.filter((x) => x.c === k).length;
    const ok = (k) => !g.o.noWildLast || p.hand.some((x) => x !== c && x.c !== k);
    dcol = cols(g).split('').filter(ok).sort((a, b) => n(b) - n(a))[0];
  }
  // The Double coin: when it is needed to stack, or the next player is close to the limit or to winning.
  const nx = g.ps[nextIdx(g)].hand.length;
  const x2 = !!drawN(c) && coinLeft(g, p) === COIN.x2 && ((g.pending && drawN(c) < g.pending.m) || nx + 2 * drawN(c) >= limitOf(g) || nx <= 2);
  const col = isWild(c) && !(c.v === 'roul' && g.o.nomercy) ? bestColor(g, p, c, dcol) : undefined;
  play(g, me, i, col, target, dcol, x2);
}

function bestColor(g, p, skip, gone) {
  const n = {};
  for (const k of cols(g)) n[k] = 0;
  p.hand.forEach((c) => c !== skip && c.c !== gone && n[c.c] != null && n[c.c]++);
  return Object.keys(n).sort((a, b) => n[b] - n[a] || Math.random() - 0.5)[0];
}

// The other face of a card, as opponents see it in "UNO Flip!".
const backFace = (c) => ({ c: c.b.c, v: c.b.v });

export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid);
  const P = g.ps[me];
  const myTurn = g.phase === 'play' && g.turn === me;
  return {
    phase: g.phase,
    me,
    o: g.o,
    // In "UNO Flip!" everyone sees the turned-down faces of the others' hands (sorted, so the order
    // gives nothing away), but never their own.
    ps: g.ps.map((p, i) => ({ name: p.name, bot: p.bot, n: p.hand.length, out: !!p.out, ...(p.left && { gone: true }), ...(g.o.flip && i !== me ? { back: sortHand(p.hand.map(backFace)) } : {}), ...(p.coin && { coin: { side: p.coin.side, used: p.coin.used } }) })),
    hand: P ? P.hand.map(face) : [],
    ok: P ? P.hand.map((c) => myTurn && canPlay(g, c, P) && (g.drawn == null || g.drawn === c.id)) : [],
    top: face(top(g)),
    color: g.color,
    side: g.side || 'L',
    cols: cols(g),
    deckBack: g.o.flip && g.deck.length ? backFace(g.deck[g.deck.length - 1]) : null,
    limit: g.o.nomercy ? limitOf(g) : null,
    cap: g.o.cap ? { at: g.mix || 0, max: MIXES } : null,
    rules: { stack: stackOn(g), challenge: challengeOn(g), sevenZero: !!g.o.nomercy, roulette: !!g.o.nomercy, flipStack: !!g.o.chaos },
    roul: g.roul,
    coin: P ? coinLeft(g, P) : null, // my coin, still there to use
    turn: g.turn,
    dir: g.dir,
    deck: g.deck.length,
    drawn: myTurn ? g.drawn : null,
    said: g.said,
    pending: g.pending ? { n: g.pending.n, m: g.pending.m, canChallenge: g.pending.canChallenge, by: g.pending.by } : null,
    vuln: g.vuln,
    msg: g.msg,
    winner: g.winner,
    ...(g.clock && { until: g.phase === 'play' ? g.at + g.clock : null }),
    fx: g.fx,
  };
}
