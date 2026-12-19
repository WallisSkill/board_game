// Mèo Nổ: the night shift of a fish cannery. Cats take tins off the belt (the deck); some are rigged with a fuse.
// Draw one you cannot handle and you are out; the last cat standing wins. Server-authoritative; bots fill seats.
// Four packs, each a lobby toggle: Imploding Kittens (drum), Streaking Kittens (cool), Barking Kittens (alley), Zombie Kittens (lives).
//
// The game is either idle (g.pend is null: the player whose turn it is may act) or waits for something:
//   react   a card was played; anyone living may answer with Nope until the window closes
//   tin     a fuse is burning in front of who          spot    who hides g.pend.card in the deck
//   give    who hands a card to to                      order   who rearranges the top n cards
//   swipe   who picks a card from t                     revive  who calls a ghost back
//   dive    who takes a card from the bin               recall  everyone in left returns a card
//   duel    the cats in left choose a move
// g.deck[0] is the top of the deck.
import { m, loc, fail } from '../i18n.js';
import { seated } from './table.js';
import { CARDS, GHOSTS, PACKS, isBomb, comboOf } from '../meo-min-cards.js';
import { deed } from './deeds.js';

export const title = 'Mèo Nổ';
export const minPlayers = 1;
export const maxPlayers = 10;
export const allowBots = true;

const BOTS = loc(['Mực', 'Bông', 'Vừng', 'Mốc', 'Nếp', 'Tiêu', 'Khoai', 'Mắm', 'Xoài']); // read when a game is dealt, as the page may change its language
const HAND = 6; // plus one Defuse each
const STASH = 4; // cards inside a tool belt
const GHOST_MAX = 3;
export const TURN_TIMEOUT = 75000; // an idle human draws
const ASK = { tin: 12000, spot: 20000, give: 20000, order: 30000, swipe: 20000, revive: 20000, dive: 20000, recall: 20000, duel: 12000 };
export const REACTS = [3, 5, 8]; // seconds to answer a card

// Copies of each card for 2-3, 4-6 and 7-10 players.
const BASE = { slip: [4, 5, 8], shift: [4, 5, 8], lamp: [4, 5, 8], churn: [3, 4, 6], beg: [3, 4, 6], hiss: [4, 6, 10], muop: [4, 5, 8], mun: [4, 5, 8], tamthe: [4, 5, 8], xiem: [4, 5, 8], vang: [4, 5, 8] };
const EXTRA = {
  drum: { back: [2, 3, 5], under: [2, 3, 5], sort: [2, 3, 4], point: [2, 3, 4], stray: [2, 3, 4] },
  cool: { sand: [1, 1, 2], flip: [2, 2, 3], gone: [1, 2, 3], owl: [1, 2, 3], chief: [1, 2, 3], sack: [1, 2, 3], rig: [1, 1, 2], dab: [2, 3, 4], recall: [1, 1, 2] },
  alley: { growl: [2, 2, 2], belt: [1, 1, 2], bury: [2, 3, 4], share: [2, 3, 4], net: [2, 3, 4], swipe: [1, 2, 3] },
  lives: { ninth: [1, 1, 2], dive: [2, 3, 4] },
};
const KEEP = ['hiss', 'growl', 'belt', 'sand', 'ninth']; // never set aside when the deck is trimmed
const GHOST_DECK = { chill: 4, gust: 4, dark: 4, rattle: 3, nudge: 4 };
const PEEKS = { lamp: 3, owl: 5, share: 3, sort: 3, chief: 5 };

export function defaults() {
  return { seats: 4, react: 5, drum: false, cool: false, alley: false, lives: false };
}
// Ranked matches (src/rank.js): how many play, and by which rules.
// cards: what the site's owner may ban (see src/bans.js). fits: is enough left to play with?
export const ranked = {
  min: 4,
  max: 8,
  solo: {}, // one against one is ranked as well (ladder() in src/rank.js)
  modes: Object.fromEntries(PACKS.map(({ k }) => [k, { opts: { [k]: true } }])), // each a ladder of its own
  secs: { turn: TURN_TIMEOUT / 1000 }, // shown before anybody queues
  opts: (n) => ({ ...defaults(), seats: n }),
  cards: () => Object.keys(BASE).map((k) => 'card:' + k),
  fits: (g) => g.ps.every((p) => p.hand.length === HAND + 1) && g.deck.length >= 2 * g.ps.length,
};
export function cleanOpts(o) {
  const b = (v) => !!v && v !== 'false';
  return {
    seats: Math.max(2, Math.min(10, Math.floor(+o.seats || 4))),
    react: REACTS.includes(+o.react) ? +o.react : 5,
    ...Object.fromEntries(PACKS.map(({ k }) => [k, b(o[k])])),
  };
}

const rint = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rint(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const rnd = (a) => a[rint(a.length)];
const randomOut = (a) => a.splice(rint(a.length), 1)[0];

/* ---------- Small helpers ---------- */
const N = (g, i) => g.ps[i].name;
const cn = (k) => m(CARDS[k].n);
const alive = (g) => g.ps.map((p, i) => i).filter((i) => g.ps[i].alive);
const ghosts = (g) => g.ps.map((p, i) => i).filter((i) => !g.ps[i].alive);
// The living players after i, in the direction of play.
function after(g, i) {
  const n = g.ps.length, r = [];
  for (let k = 1; k < n; k++) {
    const j = (((i + k * g.dir) % n) + n) % n;
    if (g.ps[j].alive) r.push(j);
  }
  return r;
}
const mine = (p) => [...p.hand, ...p.stash]; // the cards a player can use: hand and belt
const clean = (c) => {
  delete c.dab;
  return c;
};
function take(p, id) {
  for (const list of [p.hand, p.stash]) {
    const i = list.findIndex((c) => c.id === id);
    if (i >= 0) return clean(list.splice(i, 1)[0]);
  }
  return null;
}
const takeKind = (p, k) => take(p, mine(p).find((c) => c.k === k).id);
// Throw a card away. A tool belt nobody wore spills what is inside.
function toss(g, c) {
  const inside = c.in || [];
  delete c.in;
  g.discard.push(clean(c), ...inside);
}
// to: the only players who get this event's card; everyone else sees the event without it.
function fx(g, e) {
  g.seq++;
  g.fx = [...g.fx.slice(-23), { ...e, seq: g.seq }];
}
function say(g, s) {
  g.log.push(s);
  if (g.log.length > 120) g.log.splice(0, g.log.length - 120);
  g.msg = s;
}
// What players saw of the deck stays on their screen only while it is true.
const forget = (g) => g.ps.forEach((p) => (p.peek = null));
function shiftPeek(g) {
  for (const p of g.ps) if (p.peek && !(p.peek = p.peek.slice(1)).length) p.peek = null;
}
const bombsIn = (g) => g.deck.filter((c) => isBomb(c.k)).length;
const binChoice = (g) => g.discard.slice(-6).reverse().filter((c) => c.k !== 'dive' && c.k !== 'belt');
const kindsOf = (g) => ['snip', ...Object.keys(BASE).filter((k) => !g.ban?.includes(k)), ...PACKS.filter(({ k }) => g.o[k]).flatMap(({ k }) => Object.keys(EXTRA[k]))];

/* ---------- Setup ---------- */
export function create(opts, players, rank) {
  const o = cleanOpts(opts);
  const humans = players.slice(0, maxPlayers);
  const names = shuffle(BOTS.slice()).slice(0, Math.max(0, o.seats - humans.length));
  const list = seated(humans.map((p) => ({ id: p.id, name: p.name, bot: false })), names.map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true })));
  const n = list.length;
  if (n < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const tier = n <= 3 ? 0 : n <= 6 ? 1 : 2;
  let id = 0;
  const make = (k) => ({ id: id++, k });
  const pool = [], box = [];
  for (const set of [BASE, ...PACKS.filter(({ k }) => o[k]).map(({ k }) => EXTRA[k])]) for (const [k, c] of Object.entries(set)) for (let j = 0; j < c[tier] && !rank?.ban.includes('card:' + k); j++) pool.push(make(k));
  shuffle(pool);
  // Packs add variety, not length: cards beyond what this many players need are set aside unseen.
  const snips = tier === 2 ? 3 : 2, want = n * HAND + Math.round(9 + 3.3 * n) - snips;
  for (let i = pool.length - 1; i >= 0 && pool.length > want; i--) if (!KEEP.includes(pool[i].k)) box.push(pool.splice(i, 1)[0]);
  // Belts are packed with ordinary cards before anything is dealt.
  for (const b of pool.filter((c) => c.k === 'belt')) {
    b.in = [];
    while (b.in.length < STASH) b.in.push(pool.splice(pool.findIndex((c) => c.k !== 'belt' && c.k !== 'growl'), 1)[0]);
  }
  const ps = list.map((p) => ({ ...p, alive: true, hand: [], stash: [], worn: null, bucket: null, net: null, sacked: false, peek: null, ghost: [] }));
  for (const p of ps) p.hand = [...pool.splice(0, HAND), make('snip')];
  // One bomb fewer than players. The red drum takes the place of a tin, or comes on top of them at a small table.
  const tins = n - 1 - (o.drum && n > 3 ? 1 : 0);
  const deck = [...pool, ...Array.from({ length: snips }, () => make('snip')), ...Array.from({ length: tins }, () => make('tin')), ...(o.drum ? [make('drum')] : [])];
  const g = {
    o, phase: 'play', seq: 0, fx: [], log: [], msg: '', ps, deck: shuffle(deck), discard: [], box, gone: [], hold: null, total: id,
    turn: rint(n), dir: 1, left: 1, atk: false, dark: false, haunted: false, pend: null, at: Date.now(), wait: 0, gplan: null, winner: null,
    gdeck: [], gdisc: [], gtotal: 0,
    ...(rank?.ban.length && { ban: rank.ban.map((x) => x.slice(5)) }),
  };
  if (o.lives) {
    for (const [k, c] of Object.entries(GHOST_DECK)) for (let j = 0; j < c; j++) g.gdeck.push({ id: g.gtotal++, k });
    shuffle(g.gdeck);
  }
  fx(g, { k: 'deal' });
  say(g, m`Bắt đầu: ${n} con mèo, ${bombsIn(g)} quả bom trong chồng. ${N(g, g.turn)} đi trước.`);
  settle(g);
  return g;
}

/* ---------- Turns ---------- */
function win(g) {
  const al = alive(g);
  if (al.length > 1) return false;
  Object.assign(g, { phase: 'over', winner: al[0], pend: null, gplan: null });
  fx(g, { k: 'win', who: al[0] });
  say(g, m`${N(g, al[0])} là con mèo cuối cùng còn đứng và thắng ván này!`);
  return true;
}

function goTo(g, to, left = 1, atk = false) {
  const from = g.turn, n = g.ps.length;
  // Every ghost the turn passes over picks up another ghost card.
  for (let k = 1; k <= n; k++) {
    const j = (((from + k * g.dir) % n) + n) % n;
    if (j === to) break;
    if (!g.ps[j].alive) drawGhost(g, j);
  }
  Object.assign(g, { turn: to, left, atk, dark: false, haunted: false, gplan: null });
}
// One owed turn is over.
function endOne(g) {
  if (--g.left > 0) Object.assign(g, { dark: false, haunted: false });
  else endAll(g);
}
function endAll(g, to = null, left = 1, atk = false) {
  if (g.ps[g.turn].sacked) unsack(g, g.turn);
  goTo(g, to ?? after(g, g.turn)[0], left, atk);
}
function unsack(g, i) {
  g.ps[i].sacked = false;
  fx(g, { k: 'unsack', who: i });
}
// A double shift: turns still owed from an earlier one are added.
const owed = (g) => (g.atk ? g.left : 0) + 2;

/* ---------- Drawing ---------- */
function draw(g, i, bottom = false) {
  const p = g.ps[i];
  if (!g.deck.length) refill(g);
  const c = bottom ? g.deck.pop() : g.deck.shift();
  if (!bottom) shiftPeek(g);
  else for (const q of g.ps) if (q.peek && !(q.peek = q.peek.slice(0, g.deck.length)).length) q.peek = null;
  if (isBomb(c.k)) {
    if (p.sacked) unsack(g, i); // nobody defuses blindfolded
    if (p.net) {
      toss(g, p.net.card);
      p.net = null;
      say(g, m`I’ll Take That trước mặt ${p.name} mất tác dụng!`);
    }
  }
  if (c.k === 'drum') {
    fx(g, { k: 'drum', who: i, up: !!c.up });
    if (c.up) return die(g, i, c);
    c.up = true;
    say(g, m`${p.name} rút phải Imploding Kitten! Giấu nó lại, mặt ngửa.`);
    return ask(g, { k: 'spot', who: i, why: 'drum', card: c });
  }
  if (c.k === 'tin') {
    fx(g, { k: 'fuse', who: i });
    say(g, m`${p.name} rút phải Exploding Kitten! Ngòi đang cháy…`);
    if (!savers(g, i).length) return die(g, i, c);
    return ask(g, { k: 'tin', who: i, card: c });
  }
  if (p.net) {
    const { by, card } = p.net;
    p.net = null;
    toss(g, card);
    g.ps[by].hand.push(c);
    fx(g, { k: 'netted', who: i, t: by, ...(!g.ps[by].sacked && { card: c.k, to: [by] }) });
    say(g, m`Lá ${p.name} vừa rút bị I’ll Take That lấy mất, thuộc về ${N(g, by)}.`);
  } else {
    p.hand.push(c);
    fx(g, { k: 'draw', who: i, bottom, ...(!p.sacked && { card: c.k, to: [i] }) });
    say(g, bottom ? m`${p.name} rút lá dưới đáy và an toàn.` : m`${p.name} rút một lá và an toàn.`);
  }
  endOne(g);
}
// The belt ran dry: every bucket is tipped back, so there is always a bomb left to draw.
function refill(g) {
  for (const p of g.ps) {
    if (!p.bucket) continue;
    g.deck.push(p.bucket.tin);
    toss(g, p.bucket.card);
    p.bucket = null;
  }
  shuffle(g.deck);
  forget(g);
  fx(g, { k: 'shuffle' });
  say(g, m('Chồng đã cạn: mọi Exploding Kitten đang được giữ phải trả lại.'));
}

function savers(g, i) {
  const p = g.ps[i], has = (k) => mine(p).some((c) => c.k === k);
  return ['snip', 'sand', 'ninth'].filter((k) => has(k) && !(k === 'sand' && p.bucket));
}
function useSaver(g, i, use) {
  const p = g.ps[i], bomb = g.pend.card, c = takeKind(p, use);
  g.pend = null;
  deed(p, 'defuse');
  fx(g, { k: 'snip', who: i, use });
  if (use === 'sand') {
    p.bucket = { card: c, tin: bomb };
    say(g, m`${p.name} giữ Exploding Kitten bằng Streaking Kitten.`);
    return endOne(g);
  }
  if (use === 'ninth') {
    g.gone.push(c);
    say(g, m`${p.name} dùng Zombie Kitten gỡ bom.`);
    if (ghosts(g).length) return ask(g, { k: 'revive', who: i, card: bomb });
  } else {
    toss(g, c);
    say(g, m`${p.name} dùng Defuse kịp lúc!`);
  }
  ask(g, { k: 'spot', who: i, why: 'tin', card: bomb });
}

// at: how many cards end up above it. 0 is the top, deck.length the bottom.
function hideAt(g, at) {
  const { who, why, card } = g.pend;
  g.pend = null;
  if (why === 'tip') {
    toss(g, g.ps[who].bucket.card);
    g.ps[who].bucket = null;
  }
  g.deck.splice(at, 0, card);
  forget(g);
  fx(g, { k: 'hide', who, why });
  say(g, why === 'bury' ? m`${N(g, who)} chôn lá trên cùng vào đâu đó trong chồng.` : why === 'drum' ? m`${N(g, who)} đã giấu Imploding Kitten, mặt ngửa.` : m`${N(g, who)} đã giấu Exploding Kitten vào chồng.`);
  if (why !== 'tip') endOne(g);
}

function die(g, i, bomb) {
  const p = g.ps[i], rest = alive(g).filter((j) => j !== i);
  g.pend = null;
  g.gone.push(bomb);
  // Nobody else is left but people who walked out in this very turn: they go first, and do not win.
  if (!p.left && rest.length && rest.every((j) => g.ps[j].left)) {
    for (const j of rest) if (g.phase === 'play') walkOut(g, j);
    return;
  }
  p.alive = false;
  fx(g, { k: 'boom', who: i, drum: bomb.k === 'drum' });
  say(g, bomb.k === 'drum' ? m`Imploding Kitten phát nổ! ${p.name} bị loại.` : m`BÙM! ${p.name} nổ tung và bị loại.`);
  strip(g, i);
  if (win(g)) return;
  drawGhost(g, i);
  goTo(g, after(g, i)[0]);
}
// A cat that is out keeps nothing, and its nets come down.
function strip(g, i) {
  const p = g.ps[i];
  for (const c of [...p.hand, ...p.stash]) toss(g, c);
  if (p.worn) toss(g, p.worn);
  if (p.net) toss(g, p.net.card);
  if (p.bucket) {
    g.deck.splice(rint(g.deck.length + 1), 0, p.bucket.tin);
    toss(g, p.bucket.card);
    forget(g);
  }
  Object.assign(p, { hand: [], stash: [], worn: null, net: null, bucket: null, sacked: false, peek: null });
  for (const q of g.ps) {
    if (q.net?.by !== i) continue;
    toss(g, q.net.card);
    q.net = null;
  }
}

/* ---------- Ghosts ---------- */
function drawGhost(g, i) {
  if (!g.o.lives || g.ps[i].ghost.length >= GHOST_MAX) return;
  if (!g.gdeck.length) g.gdeck = shuffle(g.gdisc.splice(0));
  if (g.gdeck.length) g.ps[i].ghost.push(g.gdeck.pop());
}
function revive(g, i, t) {
  const q = g.ps[t], bomb = g.pend.card;
  q.alive = true;
  g.gdisc.push(...q.ghost.splice(0));
  // A bomb that went off goes back too, so there is always at least one bomb fewer than living cats.
  const b = g.gone.findIndex((c) => isBomb(c.k));
  if (b >= 0) {
    const [back] = g.gone.splice(b, 1);
    delete back.up;
    g.deck.splice(rint(g.deck.length + 1), 0, back);
    forget(g);
  }
  for (let k = 0; k < 3 && g.discard.length; k++) q.hand.push(randomOut(g.discard));
  fx(g, { k: 'revive', who: t, by: i });
  say(g, m`${N(g, i)} gọi ${q.name} sống lại với ${q.hand.length} lá nhặt từ chồng bỏ.`);
  ask(g, { k: 'spot', who: i, why: 'tin', card: bomb });
}
function haunt(g, i, id) {
  const p = g.ps[i], T = g.ps[g.turn], at = p.ghost.findIndex((c) => c.id === id), [c] = p.ghost.splice(at, 1), k = c.k, gn = m(GHOSTS[k].n);
  g.gdisc.push(c);
  g.haunted = true;
  g.gplan = null;
  fx(g, { k: 'haunt', who: i, g: k, t: g.turn });
  if (k === 'chill') {
    if (!T.hand.length) return say(g, m`Hồn ma ${p.name} dùng ${gn}, nhưng ${T.name} không còn lá nào.`);
    const lost = randomOut(T.hand);
    toss(g, lost);
    return say(g, m`Hồn ma ${p.name} dùng ${gn}: ${T.name} đánh rơi ${cn(lost.k)}.`);
  }
  if (k === 'gust') g.deck.unshift(...shuffle(g.deck.splice(0, 5)));
  if (k === 'nudge' && g.deck.length > 1) g.deck.push(g.deck.shift());
  if (k === 'gust' || k === 'nudge') forget(g);
  if (k === 'dark') g.dark = true;
  if (k === 'rattle') g.left++;
  say(g, m`Hồn ma ${p.name} dùng ${gn} lên lượt của ${T.name}.`);
}

/* ---------- Playing cards ---------- */
// Legal targets of a card played alone: null = not now, [] = needs no target.
export function targets(g, i, k) {
  const p = g.ps[i];
  if (g.phase !== 'play' || g.turn !== i || g.pend || p.sacked || !p.alive) return null;
  return reach(g, i, k);
}
function reach(g, i, k) {
  const p = g.ps[i], others = after(g, i), some = (f) => (others.some(f) ? others.filter(f) : null);
  switch (k) {
    case 'slip': case 'shift': case 'churn': case 'back': case 'under': case 'flip': case 'gone': case 'rig': case 'recall': case 'growl': case 'bury':
      return [];
    case 'lamp': case 'owl': case 'share': case 'sort': case 'chief':
      return g.dark || !g.deck.length ? null : [];
    case 'belt':
      return p.worn ? null : [];
    case 'dive':
      return binChoice(g).length ? [] : null;
    case 'point':
      return others;
    case 'beg':
      return some((j) => g.ps[j].hand.length);
    case 'swipe':
      return some((j) => mine(g.ps[j]).length);
    case 'sack':
      return some((j) => g.ps[j].hand.length && !g.ps[j].sacked);
    case 'dab':
      return some((j) => g.ps[j].hand.some((c) => !c.dab));
    case 'net':
      return some((j) => !g.ps[j].net);
  }
  return null;
}
function whyNot(g, i, k) {
  if (g.ps[i].sacked) return m('Bạn đang bị Curse of the Cat Butt: chạm một lá úp để đánh mò, hoặc rút.');
  if (k === 'hiss') return m('Nope chỉ dùng khi có người vừa đánh bài.');
  if (k === 'snip' || k === 'sand' || k === 'ninth') return m`${cn(k)} để dành cho lúc rút phải Exploding Kitten.`;
  if (CARDS[k].c === 'cat') return m('Lá mèo phải đánh theo đôi, bộ ba hoặc bộ năm lá khác nhau.');
  if (PEEKS[k]) return m('Đèn đang tắt, không thấy gì trong chồng.');
  if (k === 'belt') return m('Bạn đang đội một Tower of Power rồi.');
  if (k === 'dive') return m('Thùng rác chưa có gì lấy được.');
  return m('Không có ai để dùng lá này.');
}

function playCard(g, i, id, t) {
  const p = g.ps[i], c = mine(p).find((x) => x.id === id);
  if (!c) fail('Bạn không có lá đó.');
  const ts = targets(g, i, c.k);
  if (!ts) fail(whyNot(g, i, c.k));
  if (ts.length && !ts.includes(t)) fail('Không nhắm vào người đó được.');
  take(p, id);
  put(g, i, c, ts.length ? t : null);
}
// The card has left the player's paws; the others may answer it.
function put(g, i, c, t) {
  const p = g.ps[i];
  fx(g, { k: 'play', who: i, card: c.k, t });
  if (c.k === 'belt') {
    p.stash = c.in || [];
    delete c.in;
    p.worn = c;
    return say(g, m`${p.name} đội Tower of Power, bên trong có ${p.stash.length} lá.`);
  }
  if (c.k === 'net') g.hold = c; // stays on the table if nobody stops it
  else toss(g, c);
  say(g, t == null ? m`${p.name} đánh ${cn(c.k)}.` : m`${p.name} đánh ${cn(c.k)} vào ${N(g, t)}.`);
  react(g, i, { c: c.k, who: i, t });
}

function playCombo(g, i, ids, t, want) {
  const p = g.ps[i];
  if (p.sacked) fail(whyNot(g, i, 'slip'));
  const set = [...new Set(ids)], cards = set.map((id) => mine(p).find((c) => c.id === id));
  if (cards.length !== ids.length || cards.some((c) => !c)) fail('Bạn không có lá đó.');
  const combo = comboOf(cards.map((c) => c.k));
  if (!combo) fail('Cần 2 hoặc 3 lá giống nhau, hoặc 5 lá khác nhau.');
  if (combo === 'five') {
    if (!g.discard.some((c) => c.k === want)) fail('Hãy chọn một lá đang có trong chồng bỏ.');
    t = null;
  } else {
    if (t === i || !g.ps[t]?.alive || !g.ps[t].hand.length) fail('Không nhắm vào người đó được.');
    if (combo === 'triple' && !kindsOf(g).includes(want)) fail('Hãy gọi tên một lá.');
  }
  set.forEach((id) => toss(g, take(p, id)));
  fx(g, { k: 'combo', who: i, cards: cards.map((c) => c.k), t });
  if (combo === 'pair') say(g, m`${p.name} đánh đôi, định rút trộm 1 lá của ${N(g, t)}.`);
  else if (combo === 'triple') say(g, m`${p.name} đánh bộ ba, đòi ${N(g, t)} lá ${cn(want)}.`);
  else say(g, m`${p.name} đánh bộ năm, định lấy lại ${cn(want)} từ chồng bỏ.`);
  react(g, i, { c: combo, who: i, t, ...(combo !== 'pair' && { want }) });
}

// Under a sack: the card in that place is played if it can be, and wasted if not.
function playBlind(g, i, at) {
  const p = g.ps[i], c = p.hand[at];
  if (!c) fail('Bạn không có lá đó.');
  const ts = c.k === 'belt' ? null : reach(g, i, c.k);
  take(p, c.id);
  if (ts) return put(g, i, c, ts.length ? rnd(ts) : null);
  toss(g, c);
  fx(g, { k: 'waste', who: i, card: c.k });
  say(g, m`${p.name} đánh mò trúng ${cn(c.k)}: phí mất một lá.`);
}

/* ---------- The Nope window ---------- */
const canHiss = (g, i) => g.ps[i].alive && !g.ps[i].sacked && i !== g.pend.by;
const holdsHiss = (g, i) => mine(g.ps[i]).some((c) => c.k === 'hiss');

// The window closes early when nobody can answer, or when everyone who could has let it go. Nobody is told which:
// with no Nope around it still stays open for a random moment, about as long as a quick pass takes.
function react(g, by, job, lv = 0) {
  const now = Date.now(), total = g.o.react * 1000;
  g.pend = { k: 'react', job, by, lv, total, until: now + total, quiet: now + 1100 + rint(1200), quit: {}, plan: {} };
  for (const i of alive(g)) {
    if (!g.ps[i].bot || !canHiss(g, i) || !holdsHiss(g, i)) continue;
    g.pend[wantsHiss(g, i) ? 'plan' : 'quit'][i] = now + 700 + rint(1500);
  }
}
function closeAt(g) {
  const P = g.pend, can = alive(g).filter((i) => canHiss(g, i)), armed = can.filter((i) => holdsHiss(g, i));
  if (armed.some((i) => P.quit[i] == null)) return P.until;
  // When everyone who may answer is a person who pressed pass, there is nothing left to wait for.
  const all = can.every((i) => !g.ps[i].bot && P.quit[i] != null);
  return Math.min(P.until, Math.max(all ? 0 : P.quiet, ...armed.map((i) => P.quit[i])));
}
function hiss(g, i) {
  const p = g.ps[i], P = g.pend;
  toss(g, takeKind(p, 'hiss'));
  fx(g, { k: 'hiss', who: i, t: P.by, lv: P.lv + 1 });
  say(g, P.lv ? m`${p.name} Nope lại ${N(g, P.by)}!` : m`${p.name} Nope ${N(g, P.by)}!`);
  react(g, i, P.job, P.lv + 1);
}
function closeReact(g) {
  const { job, lv } = g.pend, net = g.hold;
  g.pend = null;
  g.hold = null;
  if (lv % 2 === 0) return perform(g, job, net);
  if (net) toss(g, net);
  fx(g, { k: 'fizzle', who: job.who });
  say(g, m`Bài của ${N(g, job.who)} bị chặn.`);
}

/* ---------- What each card does ---------- */
function steal(g, from, to, c) {
  g.ps[to].hand.push(clean(c));
  const see = [from, to].filter((j) => !g.ps[j].sacked);
  fx(g, { k: 'steal', who: to, t: from, card: c.k, to: see });
}
function perform(g, { c, who: i, t, want }, net) {
  const p = g.ps[i], T = t == null ? null : g.ps[t];
  switch (c) {
    case 'slip':
      fx(g, { k: 'skip', who: i });
      return endOne(g);
    case 'gone':
      fx(g, { k: 'skip', who: i, all: true });
      say(g, m`${p.name} đánh Super Skip, hết mọi lượt đang nợ.`);
      return endAll(g);
    case 'shift':
    case 'point': {
      const to = t ?? after(g, i)[0], n = owed(g);
      fx(g, { k: 'attack', who: i, t: to, n });
      say(g, m`${N(g, to)} phải chơi ${n} lượt!`);
      return endAll(g, to, n, true);
    }
    case 'back':
      g.dir = -g.dir;
      fx(g, { k: 'reverse', who: i, dir: g.dir });
      return endOne(g);
    case 'under':
      return draw(g, i, true);
    case 'churn':
      shuffle(g.deck);
      forget(g);
      return fx(g, { k: 'shuffle', who: i });
    case 'lamp':
    case 'owl':
    case 'share': {
      const pal = c === 'share' ? after(g, i)[0] : null;
      for (const j of pal == null ? [i] : [i, pal]) g.ps[j].peek = g.deck.slice(0, PEEKS[c]).map((x) => x.k);
      fx(g, { k: 'peek', who: i, t: pal });
      if (pal != null) say(g, m`${p.name} xem 3 lá trên cùng, ${N(g, pal)} ngó theo.`);
      return;
    }
    case 'sort':
    case 'chief':
      fx(g, { k: 'peek', who: i, t: null });
      return ask(g, { k: 'order', who: i, n: Math.min(PEEKS[c], g.deck.length) });
    case 'flip':
      if (g.deck.length > 1) [g.deck[0], g.deck[g.deck.length - 1]] = [g.deck[g.deck.length - 1], g.deck[0]];
      forget(g);
      return fx(g, { k: 'flip', who: i });
    case 'rig':
      g.deck = [...shuffle(g.deck.filter((x) => isBomb(x.k))), ...g.deck.filter((x) => !isBomb(x.k))];
      forget(g);
      fx(g, { k: 'rig', who: i });
      return say(g, m('Mọi quả bom trong chồng đã nằm trên cùng!'));
    case 'beg':
      if (!T.hand.length) return;
      fx(g, { k: 'beg', who: i, t });
      return ask(g, { k: 'give', who: t, to: i });
    case 'swipe':
      if (mine(T).length) ask(g, { k: 'swipe', who: i, t });
      return;
    case 'sack':
      T.sacked = true;
      shuffle(T.hand);
      return fx(g, { k: 'sack', who: i, t });
    case 'dab': {
      const free = T.hand.filter((x) => !x.dab);
      if (!free.length) return;
      const x = rnd(free);
      x.dab = true;
      fx(g, { k: 'dab', who: i, t, card: x.k });
      return say(g, m`${cn(x.k)} của ${T.name} bị Mark: cả bàn đều thấy.`);
    }
    case 'net':
      T.net = { by: i, card: net };
      return fx(g, { k: 'net', who: i, t });
    case 'recall': {
      const left = alive(g).filter((j) => g.ps[j].hand.length);
      fx(g, { k: 'recall', who: i });
      if (left.length) ask(g, { k: 'recall', left });
      return;
    }
    case 'bury':
      if (!g.deck.length) refill(g);
      shiftPeek(g);
      fx(g, { k: 'bury', who: i });
      return ask(g, { k: 'spot', who: i, why: 'bury', card: g.deck.shift() });
    case 'growl': {
      const j = after(g, i).find((x) => mine(g.ps[x]).some((y) => y.k === 'growl'));
      if (j == null) {
        say(g, m('Không ai có Barking Kitten còn lại. Cả bàn im phăng phắc.'));
        fx(g, { k: 'skip', who: i });
        return endOne(g);
      }
      toss(g, takeKind(g.ps[j], 'growl'));
      fx(g, { k: 'duel', who: i, t: j });
      say(g, m`${N(g, j)} sủa lại! ${p.name} và ${N(g, j)} gườm nhau.`);
      return ask(g, { k: 'duel', left: [i, j], pair: [i, j], moves: {}, tie: 0 });
    }
    case 'dive':
      if (binChoice(g).length) ask(g, { k: 'dive', who: i });
      return;
    case 'pair':
      if (!T.hand.length) return;
      steal(g, t, i, randomOut(T.hand));
      return say(g, m`${p.name} rút trộm được 1 lá của ${T.name}.`);
    case 'triple': {
      const x = T.hand.find((y) => y.k === want);
      if (!x) {
        fx(g, { k: 'fizzle', who: i });
        return say(g, m`${T.name} không có ${cn(want)}.`);
      }
      steal(g, t, i, take(T, x.id));
      return say(g, m`${p.name} lấy được ${cn(want)} của ${T.name}.`);
    }
    case 'five':
      // Always there: a Nope only adds to the bin.
      p.hand.push(...g.discard.splice(g.discard.findIndex((y) => y.k === want), 1));
      fx(g, { k: 'dive', who: i, card: want });
      return say(g, m`${p.name} lấy lại ${cn(want)} từ chồng bỏ.`);
  }
}

/* ---------- Answers ---------- */
const BEATS = { pounce: 'feint', feint: 'dodge', dodge: 'pounce' }; // each move beats the other
export const MOVES = Object.keys(BEATS);

function ask(g, p) {
  g.pend = { ...p, until: Date.now() + ASK[p.k], total: ASK[p.k] };
}
// Everyone a question waits for.
export const waiting = (g) => (!g.pend || g.pend.k === 'react' ? [] : g.pend.left || [g.pend.who]);

function duelMove(g, i, mv) {
  const P = g.pend, [a, b] = P.pair;
  P.moves[i] = mv;
  P.left = P.left.filter((x) => x !== i);
  if (P.left.length) return;
  let loser = P.moves[a] === P.moves[b] ? null : BEATS[P.moves[a]] === P.moves[b] ? b : a;
  const again = loser == null && P.tie < 2;
  if (loser == null && !again) loser = rnd([a, b]);
  fx(g, { k: 'clash', who: a, t: b, ma: P.moves[a], mb: P.moves[b], loser });
  if (again) {
    say(g, m('Ra đòn giống nhau, gườm lại lần nữa!'));
    return ask(g, { k: 'duel', left: [a, b], pair: [a, b], moves: {}, tie: P.tie + 1 });
  }
  g.pend = null;
  say(g, m`${N(g, loser)} chớp mắt trước và phải chơi 2 lượt.`);
  if (loser === b) return endAll(g, b, owed(g), true);
  g.left += 1;
  g.atk = true;
}
function giveBack(g, i, c) {
  const P = g.pend;
  take(g.ps[i], c.id);
  g.deck.push(c);
  P.left = P.left.filter((x) => x !== i);
  if (P.left.length) return;
  g.pend = null;
  shuffle(g.deck);
  forget(g);
  fx(g, { k: 'shuffle' });
  say(g, m('Mọi người đã trả 1 lá, cả chồng được xáo lại.'));
}

const whole = (x) => (Number.isInteger(x) ? x : -1);
// One card of your own hand: by id, or by place when a sack hides them from you.
const chosen = (p, a) => (p.sacked ? p.hand[whole(a.i)] : p.hand.find((c) => c.id === a.id));
function answer(g, i, a) {
  const P = g.pend, p = g.ps[i];
  if (a.k === P.k) switch (P.k) {
    case 'tin':
      if (!savers(g, i).includes(a.use)) break;
      return useSaver(g, i, a.use);
    case 'spot':
      if (whole(a.at) < 0 || a.at > g.deck.length) break;
      return hideAt(g, a.at);
    case 'give': {
      const c = chosen(p, a);
      if (!c) break;
      take(p, c.id);
      g.pend = null;
      steal(g, i, P.to, c);
      return say(g, m`${p.name} mủi lòng, đưa 1 lá cho ${N(g, P.to)}.`);
    }
    case 'order': {
      const o = Array.isArray(a.o) ? a.o : [];
      if (o.length !== P.n || new Set(o).size !== P.n || !o.every((x) => whole(x) >= 0 && x < P.n)) break;
      const top = g.deck.splice(0, P.n);
      g.deck.unshift(...o.map((x) => top[x]));
      g.pend = null;
      forget(g);
      p.peek = g.deck.slice(0, P.n).map((x) => x.k);
      fx(g, { k: 'sort', who: i });
      return say(g, m`${p.name} xếp lại ${P.n} lá trên cùng.`);
    }
    case 'swipe': {
      const c = mine(g.ps[P.t]).find((x) => x.id === a.id);
      if (!c) break;
      take(g.ps[P.t], c.id);
      g.pend = null;
      steal(g, P.t, i, c);
      return say(g, m`${p.name} cuỗm mất 1 lá của ${N(g, P.t)}.`);
    }
    case 'revive':
      if (!ghosts(g).includes(a.t)) break;
      return revive(g, i, a.t);
    case 'dive': {
      const c = binChoice(g).find((x) => x.id === a.id);
      if (!c) break;
      g.pend = null;
      g.discard.splice(g.discard.indexOf(c), 1);
      p.hand.push(c);
      fx(g, { k: 'dive', who: i, card: c.k });
      return say(g, m`${p.name} bới được ${cn(c.k)} từ thùng rác.`);
    }
    case 'recall': {
      const c = chosen(p, a);
      if (!c) break;
      return giveBack(g, i, c);
    }
    case 'duel':
      if (!MOVES.includes(a.v)) break;
      return duelMove(g, i, a.v);
  }
  fail('Không làm vậy được lúc này.');
}

/* ---------- Actions ---------- */
export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot && !p.left).map((p) => ({ id: p.id, name: p.name })));
    for (const k of Object.keys(g)) delete g[k];
    return Object.assign(g, fresh);
  }
  const i = g.ps.findIndex((p) => p.id === pid);
  if (i < 0 || g.phase !== 'play') return;
  const p = g.ps[i], P = g.pend;
  if (a.k === 'ghost') {
    if (p.alive || !p.ghost.some((c) => c.id === a.id)) fail('Bạn không có lá đó.');
    if (P) fail('Chờ xong lá đang đánh đã.');
    if (g.haunted) fail('Lượt này đã có hồn ma quậy rồi.');
    haunt(g, i, a.id);
    return settle(g);
  }
  if (!p.alive) fail('Bạn đã bị loại, hãy theo dõi ván chơi.');
  if (a.k === 'pass') {
    // Pressed while the window is open; anything later is simply too late to matter.
    if (P?.k === 'react' && canHiss(g, i)) P.quit[i] ??= Date.now();
    return;
  }
  if (P?.k === 'react') {
    if (a.k !== 'hiss') fail('Đang chờ xem có ai Nope không.');
    if (!canHiss(g, i) || !holdsHiss(g, i)) fail('Bạn không Nope được lúc này.');
    hiss(g, i);
    return settle(g);
  }
  if (a.k === 'hiss') fail('Muộn mất rồi, lá đó đã có tác dụng.');
  if (P) {
    if (!waiting(g).includes(i)) fail('Đang chờ người khác chọn.');
    answer(g, i, a);
    return settle(g);
  }
  if (g.turn !== i) fail('Chưa tới lượt bạn.');
  switch (a.k) {
    case 'draw':
      draw(g, i);
      break;
    case 'play':
      playCard(g, i, a.id, a.t ?? null);
      break;
    case 'blind':
      if (!p.sacked) fail('Không làm vậy được lúc này.');
      playBlind(g, i, whole(a.i));
      break;
    case 'combo':
      playCombo(g, i, Array.isArray(a.ids) ? a.ids : [], a.t ?? null, a.want);
      break;
    case 'tip':
      if (!p.bucket) fail('Bạn không giữ Exploding Kitten nào.');
      ask(g, { k: 'spot', who: i, why: 'tip', card: p.bucket.tin });
      break;
    default:
      return;
  }
  settle(g);
}

// After every change: note the time, and let bots plan what they do next.
function settle(g) {
  if (!g.pend) for (const i of alive(g)) if (g.phase === 'play' && g.ps[i].left) walkOut(g, i);
  if (g.phase !== 'play') return;
  const now = Date.now(), P = g.pend;
  g.at = now;
  if (P) {
    if (P.k !== 'react') P.bots ??= Object.fromEntries(waiting(g).filter((i) => g.ps[i].bot).map((i) => [i, now + 1300 + rint(1100)]));
    return;
  }
  g.wait = 1000 + rint(900);
  if (!g.o.lives || g.haunted || g.gplan) return;
  const bots = ghosts(g).filter((i) => g.ps[i].bot && g.ps[i].ghost.length);
  if (bots.length && Math.random() < 0.3) g.gplan = { i: rnd(bots), at: now + 500 + rint(1200) };
}

/* ---------- Bots ---------- */
const VALUE = { snip: 20, ninth: 18, sand: 14, hiss: 9, gone: 8, slip: 7, shift: 7, point: 7, under: 6, back: 5, bury: 7, belt: 12, swipe: 7, chief: 6, owl: 5, sort: 5, lamp: 4, share: 3, growl: 5 };
const val = (c) => VALUE[c.k] ?? 2;
const byValue = (cards) => cards.slice().sort((a, b) => val(a) - val(b));

function wantsHiss(g, i) {
  const { job, lv } = g.pend, own = job.who === i, hurt = job.t === i;
  if (lv) return (own ? lv % 2 === 1 : hurt && lv % 2 === 0) && Math.random() < 0.6;
  if (own) return false;
  if (hurt || (job.c === 'shift' && after(g, job.who)[0] === i)) return Math.random() < 0.5;
  return Math.random() < (['slip', 'gone', 'swipe', 'five'].includes(job.c) ? 0.12 : 0.05);
}
// Chance that the next card is a bomb, using only what this player may know.
function danger(g, i) {
  const p = g.ps[i];
  if (g.deck[0]?.up) return 1;
  if (p.peek) return isBomb(p.peek[0]) ? 1 : 0;
  return g.deck.length ? bombsIn(g) / g.deck.length : 1;
}
function botTurn(g, i) {
  const p = g.ps[i], d = danger(g, i), known = d === 1 || d === 0;
  if (p.sacked) return d > 0.4 && p.hand.length && Math.random() < 0.6 ? playBlind(g, i, rint(p.hand.length)) : draw(g, i);
  const can = mine(p).map((c) => ({ c, t: targets(g, i, c.k) })).filter((x) => x.t);
  // Plays the first of these cards it can, mostly at whoever holds the most cards.
  const use = (...ks) => {
    for (const k of ks) {
      const x = can.find((y) => y.c.k === k);
      if (!x) continue;
      const rich = x.t.slice().sort((a, b) => g.ps[b].hand.length - g.ps[a].hand.length)[0];
      playCard(g, i, x.c.id, x.t.length ? (Math.random() < 0.6 ? rich : rnd(x.t)) : null);
      return true;
    }
    return false;
  };
  if (use('belt')) return;
  if (p.bucket && d < 0.5 && Math.random() < 0.25) return ask(g, { k: 'spot', who: i, why: 'tip', card: p.bucket.tin });
  if (d > (savers(g, i).length ? 0.3 : 0.12)) {
    if (!known && use('chief', 'sort', 'owl', 'lamp', 'share')) return;
    if (g.left > 1 && use('gone', 'shift', 'point')) return;
    if (use(...shuffle(['slip', 'shift', 'point', 'back', 'under', 'bury', 'growl']), 'gone')) return;
    if (d === 1 && use('churn', 'flip')) return;
  }
  // Nothing pressing: pick on someone now and then.
  if (Math.random() < 0.35 && use(...shuffle(['beg', 'swipe', 'net', 'dab', 'sack', 'dive']))) return;
  if (Math.random() < 0.12 && use('rig', 'recall')) return;
  if (Math.random() < 0.5) {
    const prey = after(g, i).filter((j) => g.ps[j].hand.length), groups = {};
    for (const c of mine(p)) if (val(c) <= 2) (groups[c.k] ||= []).push(c.id);
    const set = Object.values(groups).sort((a, b) => b.length - a.length)[0];
    if (prey.length && set?.length >= 2) return playCombo(g, i, set.slice(0, 3), rnd(prey), 'snip');
  }
  draw(g, i);
}

// One answer for a bot, or for a person who ran out of time.
function auto(g, i) {
  const P = g.pend, p = g.ps[i], n = g.deck.length, a = { k: P.k };
  const some = () => (p.sacked ? { i: rint(p.hand.length) } : { id: byValue(p.hand)[0].id });
  if (P.k === 'tin') a.use = savers(g, i)[0];
  else if (P.k === 'spot') {
    const r = Math.random();
    a.at = P.why === 'bury' && !isBomb(P.card.k) ? Math.min(1, n) : r < 0.3 ? 0 : r < 0.6 ? Math.min(n, 1 + rint(4)) : rint(n + 1);
  } else if (P.k === 'order') {
    a.o = Array.from({ length: P.n }, (_, x) => x);
    if (p.bot) a.o.sort((x, y) => isBomb(g.deck[x].k) - isBomb(g.deck[y].k)); // trouble is left for the others
  } else if (P.k === 'swipe') a.id = byValue(mine(g.ps[P.t])).at(-1).id;
  else if (P.k === 'dive') a.id = byValue(binChoice(g)).at(-1).id;
  else if (P.k === 'revive') a.t = rnd(ghosts(g));
  else if (P.k === 'duel') a.v = rnd(MOVES);
  else Object.assign(a, some());
  answer(g, i, a);
}

/* ---------- Ranked matches ---------- */
// Who won, as player ids; null while the game goes on. Nobody, when only people who walked out were left to the end.
export const outcome = (g) => (g.phase === 'over' ? [g.ps[g.winner]].filter((p) => !p.left).map((p) => p.id) : null);
// Is this player out of the game, free to go?
export const isOut = (g, pid) => {
  const p = g.ps.find((x) => x.id === pid);
  return !!p && (!p.alive || (g.phase === 'over' && !!p.left));
};
// A player walks out: a bot gives any answer the table still waits for, and then they are out (see settle).
export function gone(g, pid) {
  const i = g.ps.findIndex((p) => p.id === pid), p = g.ps[i], P = g.pend, now = Date.now();
  if (!p || p.bot) return;
  p.bot = p.left = true;
  if (g.phase !== 'play' || !p.alive) return;
  if (!P) return settle(g);
  if (P.k === 'react') P.quit[i] ??= now;
  else if (waiting(g).includes(i)) (P.bots ??= {})[i] = now + 800;
}
function walkOut(g, i) {
  const p = g.ps[i], turn = g.turn === i;
  p.alive = false;
  fx(g, { k: 'left', who: i });
  say(g, m`${p.name} bỏ ván và bị loại.`);
  strip(g, i);
  if (win(g)) return;
  drawGhost(g, i);
  if (turn) goTo(g, after(g, i)[0]);
}

/* ---------- Clock ---------- */
export function nextTick(g) {
  if (g.phase !== 'play') return null;
  const P = g.pend, when = [];
  if (P?.k === 'react') when.push(closeAt(g), ...Object.values(P.plan));
  else if (P) when.push(P.until, ...Object.values(P.bots || {}));
  else {
    when.push(g.at + (g.ps[g.turn].bot ? g.wait : TURN_TIMEOUT));
    if (g.gplan) when.push(g.gplan.at);
  }
  return Math.max(0, Math.min(...when) - Date.now());
}

export function tick(g) {
  if (g.phase !== 'play') return false;
  const now = Date.now(), P = g.pend;
  if (P?.k === 'react') {
    const i = Object.keys(P.plan).map(Number).find((x) => P.plan[x] <= now);
    if (i != null) hiss(g, i);
    else if (now >= closeAt(g)) closeReact(g);
    else return false;
  } else if (P) {
    const i = waiting(g).find((x) => now >= (P.bots?.[x] ?? P.until));
    if (i == null) return false;
    auto(g, i);
    if (g.pend === P) delete P.bots?.[i];
  } else if (g.gplan && g.gplan.at <= now) {
    const { i } = g.gplan, p = g.ps[i];
    g.gplan = null;
    if (!g.haunted && !p.alive && p.ghost.length) haunt(g, i, rnd(p.ghost).id);
  } else if (g.ps[g.turn].bot) {
    if (now < g.at + g.wait) return false;
    botTurn(g, g.turn);
  } else {
    if (now < g.at + TURN_TIMEOUT) return false;
    say(g, m`${N(g, g.turn)} ngủ quên, tự rút một lá.`);
    draw(g, g.turn);
  }
  settle(g);
  return true;
}

/* ---------- View ---------- */
// What one player may see. Deck order, other hands and who holds a Nope never leave the server.
export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid), p = g.ps[me];
  const over = g.phase !== 'play', P = g.pend, myTurn = !over && !P && g.turn === me;
  const card = (c) => ({ id: c.id, k: c.k, ...(c.dab && { dab: true }) });
  let ask = null, choice = null;
  if (P && P.k !== 'react') {
    const who = waiting(g);
    // Everyone sees what the table waits for; only the player asked sees what they choose from.
    ask = { k: P.k, who, until: P.until, total: P.total, why: P.why || null, to: P.to ?? null, t: P.t ?? null, pair: P.pair || null, tie: P.tie || 0 };
    if (who.includes(me)) {
      choice = { k: P.k };
      if (P.k === 'tin') choice.use = savers(g, me);
      if (P.k === 'spot') Object.assign(choice, { card: P.card.k, n: g.deck.length });
      if (P.k === 'order') choice.cards = g.deck.slice(0, P.n).map((c) => c.k);
      if (P.k === 'swipe') choice.cards = mine(g.ps[P.t]).map(card);
      if (P.k === 'dive') choice.cards = binChoice(g).map(card);
      if (P.k === 'revive') choice.list = ghosts(g);
    }
  }
  const hand = p && !p.sacked ? p.hand.map(card) : [], stash = p && !p.sacked ? p.stash.map(card) : [], all = [...hand, ...stash];
  return {
    phase: g.phase,
    me,
    o: g.o,
    turn: g.turn,
    left: g.left,
    dir: g.dir,
    dark: g.dark,
    myTurn,
    ps: g.ps.map((q) => ({
      name: q.name, bot: q.bot, alive: q.alive, n: q.hand.length, worn: !!q.worn, stash: q.stash.length, bucket: !!q.bucket,
      net: q.net ? q.net.by : null, sacked: q.sacked, dabs: q.hand.filter((c) => c.dab).map((c) => c.k), ghost: q.ghost.length, ...(q.left && !q.alive && { gone: true }),
    })),
    hand,
    stash,
    tg: myTurn ? Object.fromEntries(all.map((c) => [c.id, targets(g, me, c.k)])) : {},
    why: myTurn ? Object.fromEntries(all.filter((c) => !targets(g, me, c.k)).map((c) => [c.id, whyNot(g, me, c.k)])) : {},
    peek: p?.alive ? p.peek : null,
    ghost: p && !p.alive ? p.ghost.map((c) => ({ id: c.id, k: c.k })) : [],
    haunt: !over && !!p && !p.alive && !P && !g.haunted,
    react: P?.k === 'react'
      ? { c: P.job.c, who: P.job.who, t: P.job.t ?? null, want: P.job.want ?? null, by: P.by, lv: P.lv, until: P.until, total: P.total, can: !!p && canHiss(g, me) && holdsHiss(g, me) && P.quit[me] == null }
      : null,
    ask,
    choice,
    deck: g.deck.length,
    // A card lifted to be buried still counts, or the number would tell what it is.
    bombs: bombsIn(g) + (P?.card && isBomb(P.card.k) && P.why !== 'tip' ? 1 : 0),
    up: !!g.deck[0]?.up, // the red drum lies face up on top
    top: g.discard.at(-1)?.k || null,
    bin: g.discard.reduce((a, c) => ((a[c.k] = (a[c.k] || 0) + 1), a), {}),
    kinds: kindsOf(g),
    until: myTurn ? g.at + TURN_TIMEOUT : null,
    msg: g.msg,
    log: g.log.slice(-60),
    winner: g.winner,
    fx: g.fx.map(({ to, card: c, ...e }) => (c && (!to || to.includes(me)) ? { ...e, card: c } : e)),
  };
}
