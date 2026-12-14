// UNO: shedding card game matched by colour or value. Server-authoritative; bots fill empty seats.
// Options: stacking draw cards, challenging a wild draw, and catching a player who forgot to call their last card.
// Modes (at most one): "UNO Flip!" (double-sided deck that flips over) and "UNO No Mercy"
// (harsher deck, stacking always on, 7-0 rule, draw until playable, knocked out at 25 cards).
import { SIDE_COLS, CHALLENGEABLE, HUNT, isWild, drawN, colName, faceName, valName, buildDeck, classicFaces } from './colors-decks.js';
import { m, loc, fail } from '../i18n.js';
import { deed } from './deeds.js';

export const title = 'UNO';
export const minPlayers = 1;
export const maxPlayers = 8;
export const allowBots = true;

const BOTS = loc(['Mèo Mun', 'Bác Gấu', 'Cú Đêm', 'Cáo Lửa', 'Rùa Già']); // read when a game is dealt, as the page may change its language
const BOT_DELAY = 1100;
const CATCH_WINDOW = 2200; // ms a forgotten call stays catchable before a bot moves on
const RANK_TURN = 30000; // in a ranked match an idle player draws and passes
const MIXES = 7; // with o.cap the game stops once the discard pile has been reshuffled this often: the smallest hand wins
export const MERCY_LIMIT = 25; // "UNO No Mercy": holding this many cards knocks you out

export function defaults() {
  return { bots: 2, hand: 7, stack: true, challenge: true, catchCall: true, noWildLast: true, cap: true, flip: false, nomercy: false };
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
  const flip = b(o.flip, false);
  return {
    bots: Math.max(0, Math.min(5, Math.floor(+o.bots || 0))),
    hand: Math.max(5, Math.min(10, Math.floor(+o.hand || 7))),
    stack: b(o.stack, true),
    challenge: b(o.challenge, true),
    catchCall: b(o.catchCall, true),
    noWildLast: b(o.noWildLast, true),
    cap: b(o.cap, true),
    flip,
    nomercy: b(o.nomercy, false) && !flip, // the two modes do not combine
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
const face = (c) => ({ id: c.id, c: c.c, v: c.v });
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
function canPlay(g, c, p) {
  if (wildLast(g, c, p)) return false;
  if (g.pending) return stackOn(g) && drawN(c) > 0 && drawN(c) >= g.pending.m;
  return isWild(c) || c.c === g.color || c.v === top(g).v;
}

function draw(g, p, n) {
  const got = [];
  for (let k = 0; k < n; k++) {
    if (!g.deck.length) {
      const t = g.pile.pop();
      if (g.pile.length) g.mix = (g.mix || 0) + 1;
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
  ].slice(0, 10);
  if (ps.length < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const deck = buildDeck(o, shuffle, rank?.ban.map((x) => x.slice(5)));
  for (let k = 0; k < o.hand; k++) ps.forEach((p) => p.hand.push(deck.pop()));
  ps.forEach((p) => sortHand(p.hand));
  let i = deck.length - 1;
  while (!/^\d$/.test(deck[i].v)) i--;
  const first = deck.splice(i, 1)[0];
  const start = Math.floor(Math.random() * ps.length);
  const g = {
    o, phase: 'play', ps, deck, pile: [first], color: first.c, turn: start, dir: 1, side: 'L',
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
function hunt(g, pi, col) {
  const vi = nextIdx(g);
  const V = g.ps[vi];
  let n = 0, hit = false;
  for (;;) {
    const [d] = draw(g, V, 1);
    if (!d) break;
    n++;
    if (d.c === col) { hit = true; break; }
    if (g.o.nomercy && V.hand.length >= MERCY_LIMIT) break;
  }
  fx(g, { k: 'roulette', who: vi, by: pi, col, n, hit });
  fx(g, { k: 'draw', who: vi, n });
  g.turn = stepFrom(g, vi, 1);
  g.drawn = null;
  g.said = false;
  return hit ? m`${V.name} rút ${n} lá mới gặp màu ${colName(col)} và mất lượt` : m`${V.name} rút ${n} lá và mất lượt`;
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

function play(g, pi, hi, col, target) {
  const p = g.ps[pi];
  const prevColor = g.color;
  const c = p.hand.splice(hi, 1)[0];
  const wild = isWild(c);
  // A challengeable wild draw is only legal when the player had no card of the colour in play.
  const legal = !(wild && CHALLENGEABLE.includes(c.v)) || !p.hand.some((x) => x.c === prevColor);
  g.pile.push(c);
  g.color = wild ? col : c.c;
  if (wild) deed(p, 'wild');
  g.idle = 0;
  fx(g, { k: 'play', who: pi, card: face(c) });
  let note = m`${p.name} đánh ${faceName(c, wild ? g.color : null)}`; // grows into one sentence, each step wrapping the last
  if (c.v === 'dump') {
    // Discard every other card of that colour too, under the Discard All card.
    const same = p.hand.filter((x) => x.c === c.c);
    if (same.length) {
      p.hand = p.hand.filter((x) => x.c !== c.c);
      g.pile.splice(g.pile.length - 1, 0, ...same);
      fx(g, { k: 'dump', who: pi, n: same.length, col: c.c, cards: same.map(face) });
      note = m`${note} và xả thêm ${same.length} lá ${colName(c.c)}`;
    }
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
  } else if (c.v === 'rev') {
    g.dir *= -1;
    if (alive(g) === 2) k = 2;
  } else if (c.v === 'flip') {
    flipAll(g, pi);
    note = m`${note}. Cả ván lật sang ${g.side === 'D' ? m('Mặt Tối') : m('Mặt Sáng')}, màu ${colName(g.color)}`;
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
    if (c.v === 'r+4') g.dir *= -1;
    const each = drawN(c);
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
  } while (!got && g.o.nomercy && P.hand.length < MERCY_LIMIT);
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
const points = (c) => (/^\d$/.test(c.v) ? +c.v : isWild(c) ? 50 : 20);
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
  if (g.o.nomercy) g.ps.forEach((p, i) => g.phase === 'play' && !p.out && p.hand.length >= MERCY_LIMIT && knockOut(g, i));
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

  if (g.turn !== me) fail('Chưa tới lượt bạn.');
  if (g.vuln != null && g.vuln !== me) g.vuln = null; // the catch window closes once the next player acts
  switch (a.k) {
    case 'play': {
      const c = P.hand[a.i];
      if (!c) return;
      if (g.drawn != null && c.id !== g.drawn) fail('Chỉ được đánh lá vừa rút, hoặc bỏ lượt.');
      if (wildLast(g, c, P)) fail('Không được kết thúc bằng lá Wild. Hãy rút bài.');
      if (!canPlay(g, c, P)) fail(whyNot(g));
      if (isWild(c) && !cols(g).includes(a.col)) fail('Hãy chọn màu.');
      let target;
      if (g.o.nomercy && c.v === '7' && P.hand.length > 1) {
        const others = g.ps.map((p, i) => i).filter((i) => i !== me && !g.ps[i].out);
        target = others.length === 1 ? others[0] : others.includes(a.target) ? a.target : fail('Hãy chọn người để đổi bài.');
      }
      return play(g, me, a.i, a.col, target);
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
  knockOut(g, i);
  settle(g);
}
// Time is up in a ranked match: take the penalty, or draw and pass.
function idle(g) {
  const p = g.ps[g.turn];
  if (g.vuln !== g.turn) g.vuln = null;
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
  if (g.pending) {
    // Stack the smallest draw card that is allowed, keeping the big ones for later.
    const stackers = p.hand.map((c, i) => ({ c, i })).filter((o) => canPlay(g, o.c, p));
    if (stackers.length) {
      const o = stackers.sort((a, b) => drawN(a.c) - drawN(b.c) || (isWild(a.c) ? 1 : 0) - (isWild(b.c) ? 1 : 0))[0];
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
    if (c.v === 'skipAll') return n > 1 ? 7.5 : 3;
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
  let target;
  if (g.o.nomercy && c.v === '7') {
    // Swap with whoever holds the fewest cards.
    g.ps.forEach((q, j) => j !== me && !q.out && (target == null || q.hand.length < g.ps[target].hand.length) && (target = j));
  }
  play(g, me, i, isWild(c) ? bestColor(g, p, c) : undefined, target);
}

function bestColor(g, p, skip) {
  const n = {};
  for (const k of cols(g)) n[k] = 0;
  p.hand.forEach((c) => c !== skip && n[c.c] != null && n[c.c]++);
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
    ps: g.ps.map((p, i) => ({ name: p.name, bot: p.bot, n: p.hand.length, out: !!p.out, ...(p.left && { gone: true }), ...(g.o.flip && i !== me ? { back: sortHand(p.hand.map(backFace)) } : {}) })),
    hand: P ? P.hand.map(face) : [],
    ok: P ? P.hand.map((c) => myTurn && canPlay(g, c, P) && (g.drawn == null || g.drawn === c.id)) : [],
    top: face(top(g)),
    color: g.color,
    side: g.side || 'L',
    cols: cols(g),
    deckBack: g.o.flip && g.deck.length ? backFace(g.deck[g.deck.length - 1]) : null,
    limit: g.o.nomercy ? MERCY_LIMIT : null,
    cap: g.o.cap ? { at: g.mix || 0, max: MIXES } : null,
    rules: { stack: stackOn(g), challenge: challengeOn(g), sevenZero: !!g.o.nomercy },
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
