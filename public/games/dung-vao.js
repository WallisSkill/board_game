// Đừng Vào Đó (Don't Go In There), with everything that has been published for it: the limited edition, Don't Go Back There
// (played alone or mixed in), its limited edition, and the Ouija Board promo. Cards and rooms are in dung-vao-data.js.
// Server-authoritative; bots fill seats.
//
// On your turn you send a friend into a room. The third friend there wakes the dead: the dice on the room's cards are rolled,
// everybody takes tokens for what their flashlights do not keep away, then takes a card, the highest space first.
// Fewest curses at the end wins.
//
// What still has to happen is a list, g.todo: plain tasks, the next one in front (TASK). An effect puts its own tasks before
// the rest. When somebody has to choose, the list stops at g.pend (ASKS) until they have. Without either, g.turn plays.
import { m, loc, fail, join } from '../i18n.js';
import { seated } from './table.js';
import { deed } from './deeds.js';
import { KINDS, ROOMS, DECK, FOE, values, diceOf, setsIn, roomsIn, foesIn } from '../dung-vao-data.js';

export const title = 'Đừng Vào Đó';
export const minPlayers = 1;
export const maxPlayers = 5;
export const allowBots = true;

const BOTS = loc(['Bà Tám', 'Cụ Đồ', 'Tí Sún', 'Cô Út', 'Ông Kẹ', 'Bé Na', 'Chú Cuội', 'Mợ Hai']); // read when a game is dealt, as the page may change its language
export const TURN_TIMEOUT = 45000, ASK_TIMEOUT = 25000; // then a bot chooses for them
// What an event takes on the screen (dung-vao-fx.js): nothing goes on by itself before that is over.
export const TIME = { deal: 1000, place: 450, peek: 300, roll: 1900, reroll: 1500, flip: 500, tok: 320, shed: 280, pass: 380, take: 620, dispel: 620, ward: 400, room: 700, swap: 600, steal: 600, copy: 450, die: 1000, end: 800 };

export function defaults() {
  return { seats: 4, back: 'no', le: false, le2: false, ouija: false, even: true };
}
// Ranked matches (src/rank.js): how many play, and by which rules. The kinds are drawn anew for every game, so none is banned.
export const ranked = {
  min: 3,
  max: 5,
  solo: {}, // one against one is ranked as well (ladder() in src/rank.js)
  modes: { back: { opts: { back: 'only', le2: true } }, all: { opts: { back: 'mix', le: true, le2: true, ouija: true } } }, // each a ladder of its own
  secs: { turn: TURN_TIMEOUT / 1000, ask: ASK_TIMEOUT / 1000 }, // shown before anybody queues
  opts: (n) => ({ ...defaults(), seats: n }),
  cards: () => [],
};
export function cleanOpts(o) {
  const b = (v) => !!v && v !== 'false', back = ['no', 'only', 'mix'].includes(o.back) ? o.back : 'no';
  return {
    seats: Math.max(2, Math.min(maxPlayers, Math.floor(+o.seats || 4))),
    back,
    le: b(o.le) && back !== 'only', // these come with ghosts,
    le2: b(o.le2) && back !== 'no', // these with vampires,
    ouija: b(o.ouija) && back !== 'only', // and this with ghosts again
    even: o.even === undefined || b(o.even),
  };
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
const sum = (a) => a.reduce((x, y) => x + y, 0);

/* ---------- Small helpers ---------- */
const N = (g, i) => g.ps[i].name;
const foe = (f) => (f === 'g' ? m('Ma') : m('Dơi'));
const cn = (c) => m`${m(KINDS[c.k].n)} ${c.v}`;
const roomName = (id) => m(ROOMS[id].n);
const alive = (g) => g.ps.map((p, i) => i).filter((i) => !g.ps[i].left);
const others = (g, i) => alive(g).filter((j) => j !== i);
// Play goes round to the left, so the next one sits on your left and the one before on your right.
function beside(g, i, d) {
  const n = g.ps.length;
  let j = i;
  do j = (j + d + n) % n; while (g.ps[j].left && j !== i);
  return j;
}
const leftOf = (g, i) => beside(g, i, 1), rightOf = (g, i) => beside(g, i, -1);

// Cards: { id, k, v } and, in front of somebody, off: dispelled; on: the card this Lockbox lies on and copies; set: which
// complete set it belongs to; lit: a Candle has counted it; spent: this Garlic has been used.
const up = (p) => p.cards.filter((c) => !c.off);
const under = (p, c) => (c.on == null ? null : p.cards.find((x) => x.id === c.on));
const kind = (p, c) => (c.on == null ? c.k : kind(p, under(p, c)));
const of = (p, k) => up(p).filter((c) => kind(p, c) === k);
const high = (list) => list.slice().sort((a, b) => b.v - a.v);
const points = (list) => sum(list.map((c) => c.v));

function fx(g, e) {
  g.seq++;
  g.fx = [...g.fx.slice(-39), { ...e, seq: g.seq }];
  g.rest = Math.max(g.rest, Date.now()) + (TIME[e.k] || 0);
}
function say(g, s) {
  g.log.push(s);
  if (g.log.length > 160) g.log.splice(0, g.log.length - 160);
  g.msg = s;
}

/* ---------- Setup ---------- */
// Which kinds of cards are dealt. Every set that is switched on sends at least one; house and castle send as many each. The
// balanced way is the one the designers advise: one kind that sheds tokens, one that brings them, one that touches the others,
// and for the rest kinds that dispel.
export function pickKinds(o, n) {
  const many = DECK[n][0], sets = setsIn(o), pool = shuffle(Object.keys(KINDS).filter((k) => sets.includes(KINDS[k].set))), out = [];
  const room = { g: many, v: many };
  if (o.back === 'mix') {
    const more = rnd(['g', 'v']);
    room.g = room.v = Math.floor(many / 2);
    room[more] = many - room[more];
  }
  const add = (fits) => {
    const k = out.length < many && pool.find((x) => !out.includes(x) && room[FOE[KINDS[x].set]] > 0 && fits(KINDS[x]));
    if (!k) return false;
    out.push(k);
    room[FOE[KINDS[k].set]]--;
    return true;
  };
  for (const s of sets) if (s !== 'base' && s !== 'back') add((K) => K.set === s);
  if (o.even) {
    for (const what of shuffle(['shed', 'take', 'act'])) if (!out.some((k) => KINDS[k].does.includes(what))) add((K) => K.does.includes(what));
    while (add((K) => K.does.includes('dispel')));
  }
  while (add(() => true));
  return Object.keys(KINDS).filter((k) => out.includes(k));
}

export function create(opts, players) {
  const o = cleanOpts(opts), humans = players.slice(0, maxPlayers);
  const names = shuffle(BOTS.slice()).slice(0, Math.max(0, o.seats - humans.length));
  const list = seated(humans.map((p) => ({ id: p.id, name: p.name, bot: false })), names.map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true })));
  const n = list.length;
  if (n < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const kinds = pickKinds(o, n);
  // Numbered after the shuffle: the number of a card that lies face down tells nothing.
  const all = shuffle(kinds.flatMap((k) => values(k).map((v) => ({ k, v })))).map((c, id) => ({ id, ...c }));
  const removed = all.splice(0, DECK[n][1]);
  const g = {
    o, phase: 'play', seq: 0, fx: [], log: [], msg: '', rest: Date.now(), ps: list.map((p) => ({ ...p, cards: [], tok: { g: 0, v: 0 } })),
    kinds, removed, deck: all, rooms: [], sets: 0, clock: false, turns: 0,
    turn: rint(n), todo: [], pend: null, roll: null, at: 0, wait: 0, score: null, winners: null,
  };
  // Every mat has a room on either side. Which two share one is printed nowhere, so they are paired anew each time.
  const ids = roomsIn(o), pairs = (set) => { const l = shuffle(ids.filter((k) => ROOMS[k].set === set)); return Array.from({ length: l.length / 2 }, (_, i) => l.slice(i * 2, i * 2 + 2)); };
  const mats = shuffle([...pairs('base'), ...pairs('back')]);
  for (let r = 0; r < 3; r++) g.rooms.push({ stack: mats.filter((_, i) => i % 3 === r), id: null, men: [], cards: [], gone: false });
  fx(g, { k: 'deal' });
  for (const R of g.rooms) furnish(g, R);
  say(g, m`Bắt đầu: ${n} người, ${kinds.length} loại bài, ${all.length + 9} lá. ${N(g, g.turn)} đi trước.`);
  settle(g);
  return g;
}
// The room on top of this stack gets its cards. Those nobody took from the room before are still there and come first.
function furnish(g, R) {
  const id = R.stack[0][0], old = R.cards.filter(Boolean), fresh = g.deck.splice(0, Math.max(0, 3 - old.length)), cards = [...old, ...fresh];
  if (id === 'library' || id === 'kitchen') cards.sort((a, b) => a.v - b.v); // equal ones stay as they were drawn
  if (id === 'passage' && cards.length === 3 && fresh.length) Object.assign(cards[2], { hid: true, seen: [] });
  Object.assign(R, { id, cards, men: ROOMS[id].lights.map(() => null), gone: !cards.length });
}

/* ---------- Tokens ---------- */
const ward = (p) => of(p, 'garlic').find((c) => !c.spent);
// why: from a die or a card, which Garlic keeps off, or from a room, which it does not.
function take(g, i, f, n, why) {
  const p = g.ps[i];
  if (n <= 0 || p.left) return;
  const w = f === 'v' && why !== 'room' && ward(p);
  if (w) {
    w.spent = true;
    fx(g, { k: 'ward', who: i });
    return say(g, m`${p.name} dùng Tỏi, không phải nhận Dơi.`);
  }
  p.tok[f] += n;
  fx(g, { k: 'tok', who: i, f, n });
  say(g, m`${p.name} nhận ${n} ${foe(f)}.`);
}
// What is told is what had to go. Whether somebody had that many stays behind their screen.
function shed(g, i, f, n) {
  const p = g.ps[i];
  if (n <= 0 || p.left) return;
  p.tok[f] -= Math.min(n, p.tok[f]);
  fx(g, { k: 'shed', who: i, f, n });
  say(g, m`${p.name} bỏ ${n} ${foe(f)}.`);
}
function pass(g, i, j, f, n) {
  const p = g.ps[i], q = g.ps[j], k = Math.min(n, p.tok[f]);
  if (i === j) return;
  p.tok[f] -= k;
  fx(g, { k: 'pass', who: i, t: j, f, n });
  say(g, m`${p.name} đưa ${n} ${foe(f)} cho ${q.name}.`);
  if (k && f === 'v' && ward(q)) take(g, j, f, k, 'card'); // they go to the supply instead
  else q.tok[f] += k;
}

/* ---------- Cards in front of somebody ---------- */
const unset = (p, c) => { if (c.set) for (const x of p.cards) if (x !== c && x.set === c.set) delete x.set; };
// These leave the count: a set that loses one is no longer complete, and a Lockbox on one of them is only a box again, as is
// every Lockbox that lies on that one.
function loosen(p, list) {
  const rests = (c) => c.on != null && (list.some((x) => x.id === c.on) || rests(under(p, c))), boxed = p.cards.filter(rests);
  for (const c of list) unset(p, c);
  for (const c of list) delete c.set;
  for (const c of boxed) {
    if (list.some((x) => x.id === c.on)) delete c.on;
    unset(p, c);
    delete c.set;
    delete c.spent;
  }
}
function dispel(g, i, list) {
  const p = g.ps[i];
  if (!list.length) return;
  const told = list.map((c) => ({ id: c.id, k: c.k, v: c.v }));
  for (const c of list) c.off = true;
  loosen(p, list);
  for (const c of list) delete c.on;
  deed(p, 'dispel', list.length);
  fx(g, { k: 'dispel', who: i, cards: told });
  say(g, m`${p.name} khử ${join(told.map(cn))}.`);
}
// Out of their collection, as it was before anybody had it.
function remove(p, c) {
  loosen(p, [c]);
  p.cards.splice(p.cards.indexOf(c), 1);
  return { id: c.id, k: c.k, v: c.v };
}
// A card comes to somebody, and works. What it starts comes before everything else that still has to happen.
function gain(g, i, c) {
  g.ps[i].cards.push({ id: c.id, k: c.k, v: c.v });
  g.todo.unshift({ k: 'effect', who: i, id: c.id }, { k: 'candle', who: i });
}
// As many cards of this kind as make a set, none of them counted in one yet, now marked as one; or null.
function complete(g, p, k) {
  const n = KINDS[k].need, list = of(p, k).filter((c) => !c.set);
  if (list.length < n) return null;
  const set = list.slice(-n);
  g.sets++;
  for (const c of set) c.set = g.sets;
  return set;
}
const coin = () => Math.random() < 0.5; // three sides of a die are blank
function rollFor(g, i, n, c) {
  const dice = Array.from({ length: n }, coin);
  fx(g, { k: 'die', who: i, dice, card: c.k });
  return dice.filter(Boolean).length;
}

/* ---------- What each card does the moment it is taken ---------- */
const EFFECT = {
  clock(g, i, p) {
    const list = of(p, 'clock');
    if (g.clock || points(list) < 8) return;
    g.clock = true;
    say(g, m`${p.name} gom đủ 8 điểm Đồng Hồ đầu tiên.`);
    dispel(g, i, high(list).slice(0, 2));
  },
  doll(g, i, p) {
    const list = of(p, 'doll'), n = list.length;
    let best = null; // of several ways, the one that clears the most cards: the points left are the same
    for (let x = 1; x < 1 << n; x++) {
      const set = list.filter((_, b) => x & (1 << b));
      if (points(set) === 6 && (!best || set.length > best.length)) best = set;
    }
    if (best) dispel(g, i, best);
  },
  water(g, i, p) {
    if (!complete(g, p, 'water')) return;
    p.tok.g -= Math.floor(p.tok.g / 2);
    fx(g, { k: 'shed', who: i, f: 'g', n: 0 });
    say(g, m`${p.name} dùng Nước Thánh, bỏ một nửa số Ma.`);
  },
  mask: (g, i, p) => pass(g, i, rightOf(g, i), 'g', of(p, 'mask').length),
  mirror(g, i, p) {
    take(g, i, 'g', 1, 'card');
    dispel(g, i, complete(g, p, 'mirror') || []);
  },
  ring: (g, i, p) => dispel(g, i, complete(g, p, 'ring') || []),
  tome(g, i, p) {
    if (complete(g, p, 'tome') && tomes(p).length) ask(g, { k: 'tome', who: i });
  },
  twin(g, i, p) {
    const list = of(p, 'twin'), two = [1, 2, 3, 4, 5].map((v) => list.filter((x) => x.v === v)).find((x) => x.length > 1);
    if (two) dispel(g, i, two.slice(0, 2));
  },
  raven(g, i, p) {
    if (complete(g, p, 'raven') && g.removed.length && up(p).some((c) => kind(p, c) !== 'raven')) ask(g, { k: 'raven', who: i });
  },
  skull(g, i, p) {
    const list = of(p, 'skull');
    if (points(list) >= 11) dispel(g, i, list);
  },
  brew: (g, i, p, c) => ask(g, { k: 'brew', who: i, id: c.id }),
  cloak(g, i, p) {
    if (!complete(g, p, 'cloak')) return;
    shed(g, i, 'v', 3);
    for (const j of others(g, i)) take(g, j, 'v', 1, 'card');
  },
  coffin(g, i, p, c) {
    if (rollFor(g, i, 1, c)) take(g, i, 'v', 1, 'card');
    else dispel(g, i, [c]);
  },
  fang(g, i, p) {
    const set = complete(g, p, 'fang');
    if (!set) return;
    dispel(g, i, set);
    pass(g, leftOf(g, i), i, 'v', 2);
  },
  gargoyle(g, i, p) {
    if (complete(g, p, 'gargoyle')) dispel(g, i, up(p).filter((c) => c.v === 4 && kind(p, c) !== 'gargoyle'));
  },
  knife(g, i, p) {
    const t = rightOf(g, i);
    if (complete(g, p, 'knife') && t !== i && up(g.ps[t]).length) ask(g, { k: 'knife', who: i, t });
  },
  lockbox(g, i, p, c) {
    if (boxes(p, c).length) ask(g, { k: 'box', who: i, id: c.id });
  },
  scroll(g, i, p, c) {
    const low = high(of(p, 'scroll').filter((x) => x.v < c.v));
    if (low.length) dispel(g, i, [low[0]]);
  },
  stake: (g, i, p, c) => shed(g, i, 'v', rollFor(g, i, 4, c)),
  taxidermy(g, i, p) {
    if (!complete(g, p, 'taxidermy')) return;
    dispel(g, i, high(of(p, 'taxidermy')).slice(0, 2));
    for (const j of others(g, i)) dispel(g, j, high(of(g.ps[j], 'taxidermy')).slice(0, 1));
  },
  wand(g, i, p) {
    if (!complete(g, p, 'wand')) return;
    dispel(g, i, high(of(p, 'wand')).slice(0, 2));
    for (const j of others(g, i)) take(g, j, 'v', of(g.ps[j], 'wand').length, 'card');
  },
  chalice: (g, i, p, c) => take(g, i, 'v', rollFor(g, i, of(p, 'chalice').length, c), 'card'),
  crucifix(g, i, p) {
    const set = complete(g, p, 'crucifix');
    if (!set) return;
    dispel(g, i, set);
    for (const j of others(g, i)) shed(g, j, 'v', 2);
  },
  invite(g, i) {
    const n = (j) => of(g.ps[j], 'invite').length, most = Math.max(...alive(g).map(n)), to = others(g, i).filter((j) => n(j) === most);
    if (to.length === 1) return pass(g, i, to[0], 'v', 2);
    if (to.length) ask(g, { k: 'invite', who: i, to });
  },
  key(g, i, p) {
    if (complete(g, p, 'key')) dispel(g, i, kindsOf(p).filter((k) => k !== 'key').map((k) => high(of(p, k))[0]));
  },
};
const kindsOf = (p) => [...new Set(up(p).map((c) => kind(p, c)))];
const tomes = (p) => kindsOf(p).filter((k) => k !== 'tome');
const boxes = (p, c) => up(p).filter((x) => x !== c && kind(p, x) !== 'lockbox');

/* ---------- What happens, one thing after another ---------- */
const menIn = (R) => R.men.filter((x) => x != null).length;
// Where somebody may stand in a room now.
export function spaces(g, r) {
  const R = Number.isInteger(r) && g.rooms[r];
  if (!R || R.gone) return [];
  return R.men.map((x, s) => s).filter((s) => R.men[s] == null && !(R.id === 'dining' && s === 0 && menIn(R) < 2));
}
function place(g, i, r, s) {
  const R = g.rooms[r], p = g.ps[i], n = menIn(R), last = R.men.length - 1, { id } = R;
  R.men[s] = i;
  fx(g, { k: 'place', who: i, r, s });
  say(g, m`${p.name} vào ${roomName(id)}, ô ${s + 1}.`);
  if (id === 'attic' && s === 0) take(g, i, 'g', 1, 'room');
  if (id === 'nursery' && s === last) shed(g, i, 'g', 1);
  if (id === 'foyer' && n === 0) take(g, i, 'v', 1, 'room');
  if (id === 'chapel' && n === 2) shed(g, i, 'v', 1);
  if (id === 'passage') {
    const c = R.cards.find((x) => x?.hid);
    if (c && !c.seen.includes(i)) c.seen.push(i), fx(g, { k: 'peek', who: i, r });
  }
  if ((id === 'crypt' || id === 'yard') && s === ROOMS[id].sp) g.todo.push({ k: id, who: i, r });
  g.todo.push(n === 2 ? { k: 'roll', who: i, r } : { k: 'next' });
}
const swaps = (g, i, r) => up(g.ps[i]).flatMap((a) => g.rooms[r].cards.flatMap((b, c) => (b && b.v === a.v ? [{ mine: a.id, c }] : [])));
const lightsAt = (R, s) => ROOMS[R.id].lights[s] + (R.id === 'closet' && s < R.men.length - 1 && R.men.at(-1) != null ? 1 : 0);
const hitsOf = (g, f) => g.roll.dice.filter((d) => d.f === f && d.hit).length;

const TASK = {
  effect(g, { who, id }) {
    const p = g.ps[who], c = p.cards.find((x) => x.id === id);
    if (c && !c.off && !p.left) EFFECT[kind(p, c)]?.(g, who, p, c);
  },
  // Not only when a Candle comes: any card may be the fifth kind. A later Candle waits for five kinds among other cards.
  candle(g, { who }) {
    const p = g.ps[who], fresh = new Map();
    if (p.left || !of(p, 'candle').some((c) => !c.lit)) return;
    for (const c of up(p)) if (!c.lit) fresh.set(kind(p, c), [...(fresh.get(kind(p, c)) || []), c]);
    if (fresh.size < 5) return;
    for (const [, list] of [...fresh].filter(([k]) => k !== 'candle').sort((a, b) => b[1].length - a[1].length).slice(0, 4)) list[0].lit = true;
    dispel(g, who, of(p, 'candle'));
  },
  crypt: (g, { who, r }) => swaps(g, who, r).length && ask(g, { k: 'crypt', who, r }),
  yard: (g, { who, r }) => g.deck.length && ask(g, { k: 'yard', who, r }),
  roll(g, { who, r }) {
    const R = g.rooms[r];
    for (const c of R.cards) if (c) delete c.hid, delete c.seen;
    const dice = R.cards.filter(Boolean).flatMap((c) => Array(diceOf(c.v)).fill(FOE[KINDS[c.k].set]));
    if (R.id === 'dungeon' && dice.filter((f) => f === 'v').length < 6) dice.push('v');
    g.roll = { r, who, dice: dice.sort().map((f) => ({ f, hit: coin() })) };
    fx(g, { k: 'roll', who, r, dice: g.roll.dice.map((d) => ({ ...d })) });
    told(g);
    g.todo.unshift({ k: 'power', who, r }, { k: 'hits', r });
  },
  // The room lets the third one do something about the dice.
  power(g, { who, r }) {
    const { id } = g.rooms[r], { dice } = g.roll;
    if (id === 'basement' && dice.length) ask(g, { k: 'reroll', who, r });
    if (id === 'hallway' && dice.length) ask(g, { k: 'flip', who, r });
    if (id === 'roof' && dice.some((d) => d.f === 'v')) ask(g, { k: 'roof', who, r });
  },
  hits(g, { r }) {
    const { men } = g.rooms[r], here = men.map((x, s) => s).filter((s) => men[s] != null);
    g.todo.unshift(...here.map((s) => ({ k: 'hit', r, s })), ...here.map((s) => ({ k: 'pick', r, s })), { k: 'leave', r }, { k: 'next' });
  },
  hit(g, { r, s }) {
    const R = g.rooms[r], i = R.men[s];
    if (i == null) return;
    const a = hitsOf(g, 'g'), b = hitsOf(g, 'v'), L = Math.min(lightsAt(R, s), a + b), least = Math.max(0, L - b), most = Math.min(L, a);
    if (least < most) return ask(g, { k: 'light', who: i, r, s, lights: L, least, most });
    struck(g, i, a - least, b - (L - least));
  },
  pick(g, { r, s }) {
    const R = g.rooms[r], i = R.men[s];
    if (i == null) return;
    const can = choices(g, r);
    if (!can.length) R.men[s] = null; // others have taken from here before (a room that nobody could fill up any more)
    else if (can.length === 1) grab(g, i, r, s, can[0]);
    else ask(g, { k: 'take', who: i, r, s });
  },
  leave(g, { r }) {
    const R = g.rooms[r];
    g.roll = null;
    R.stack[0].reverse(); // the mat is turned over and goes under the stack
    R.stack.push(R.stack.shift());
    furnish(g, R);
    fx(g, { k: 'room', r, gone: R.gone });
    if (R.gone) say(g, m`Chồng bài đã hết, một phòng đóng cửa.`);
    else say(g, m`Lộ ra phòng mới: ${roomName(R.id)}.`);
  },
  next(g) {
    if (g.rooms.every((R) => R.gone)) return finish(g);
    g.turn = leftOf(g, g.turn);
    g.turns++;
  },
};
function told(g) {
  const { dice } = g.roll, show = (f) => m`${hitsOf(g, f)}/${dice.filter((d) => d.f === f).length} ${foe(f)}`;
  say(g, m`Xúc xắc ra ${join(['g', 'v'].filter((f) => dice.some((d) => d.f === f)).map(show))}.`);
}
function struck(g, i, a, b) {
  take(g, i, 'g', a, 'die');
  take(g, i, 'v', b, 'die');
}
// What may be taken in this room now: places of cards, or 'deck'.
function choices(g, r) {
  const R = g.rooms[r], at = R.cards.map((c, x) => x).filter((x) => R.cards[x]);
  if (R.id === 'kitchen') return at.slice(0, 1);
  return R.id === 'bedroom' && g.deck.length ? [...at, 'deck'] : at;
}
function grab(g, i, r, s, x) {
  const R = g.rooms[r], blind = x === 'deck', c = blind ? g.deck.shift() : R.cards[x];
  R.men[s] = null;
  if (!blind) {
    R.cards[x] = null;
    if (R.id === 'library' && x === 0) take(g, i, 'g', 1, 'room');
    if (R.id === 'library' && x === R.cards.length - 1) shed(g, i, 'g', 1);
  }
  fx(g, { k: 'take', who: i, r, x, card: { id: c.id, k: c.k, v: c.v } });
  say(g, blind ? m`${N(g, i)} lấy lá trên cùng của chồng bài: ${cn(c)}.` : m`${N(g, i)} lấy ${cn(c)}.`);
  gain(g, i, c);
}

/* ---------- Questions ---------- */
function ask(g, p) {
  if (!g.ps[p.who].left) g.pend = { ...p, ver: 0, until: 0, bot: 0, total: ASK_TIMEOUT };
}
const num = (c) => ({ k: c.k, v: c.v });
// Each: what the one who is asked may choose from (only they are told), and what their answer does.
const ASKS = {
  crypt: {
    look: (g, P) => ({ pairs: swaps(g, P.who, P.r) }),
    do(g, P, a) {
      if (a.no) return;
      const p = g.ps[P.who], R = g.rooms[P.r];
      if (!swaps(g, P.who, P.r).some((x) => x.mine === a.mine && x.c === a.c)) fail('Hãy chọn hai lá cùng điểm.');
      const mine = p.cards.find((c) => c.id === a.mine), theirs = R.cards[a.c];
      R.cards[a.c] = remove(p, mine);
      fx(g, { k: 'swap', who: P.who, r: P.r, x: a.c, out: num(mine), in: num(theirs) });
      say(g, m`${p.name} đổi ${cn(mine)} lấy ${cn(theirs)} trong Hầm Mộ.`);
      gain(g, P.who, theirs);
    },
  },
  yard: {
    look: (g, P) => ({ can: g.rooms[P.r].cards.map((c, x) => x).filter((x) => g.rooms[P.r].cards[x]) }),
    do(g, P, a) {
      if (a.no) return;
      const R = g.rooms[P.r], c = Number.isInteger(a.c) && R.cards[a.c];
      if (!c) fail('Hãy chọn một lá trong phòng.');
      g.deck.push(c);
      const got = (R.cards[a.c] = g.deck.shift());
      fx(g, { k: 'swap', who: P.who, r: P.r, x: a.c, out: num(c), in: num(got), dug: true });
      say(g, m`${N(g, P.who)} chôn ${cn(c)} xuống đáy chồng bài, lật ra ${cn(got)}.`);
    },
  },
  reroll: {
    look: () => ({}),
    do(g, P, a) {
      if (!a.yes) return;
      for (const d of g.roll.dice) d.hit = coin();
      again(g, P, m`${N(g, P.who)} gieo lại tất cả.`);
    },
  },
  flip: {
    look: () => ({}),
    do(g, P, a) {
      if (a.no) return;
      const d = Number.isInteger(a.d) && g.roll.dice[a.d];
      if (!d) fail('Hãy chọn một viên xúc xắc.');
      d.hit = !d.hit;
      fx(g, { k: 'flip', who: P.who, d: a.d });
      say(g, d.hit ? m`${N(g, P.who)} đổi một viên trống thành ${foe(d.f)}.` : m`${N(g, P.who)} đổi một viên ${foe(d.f)} thành mặt trống.`);
    },
  },
  roof: {
    look: () => ({}),
    do(g, P, a) {
      const hit = !!a.hit, list = g.roll.dice.filter((d) => d.f === 'v' && d.hit === hit);
      for (const d of list) d.hit = coin();
      again(g, P, hit ? m`${N(g, P.who)} gieo lại ${list.length} viên đang ra Dơi.` : m`${N(g, P.who)} gieo lại ${list.length} viên đang ra mặt trống.`);
    },
  },
  light: {
    look: (g, P) => ({ lights: P.lights, least: P.least, most: P.most, g: hitsOf(g, 'g'), v: hitsOf(g, 'v') }),
    do(g, P, a) {
      if (!Number.isInteger(a.g) || a.g < P.least || a.g > P.most) fail('Đèn pin của bạn không chia được như vậy.');
      struck(g, P.who, hitsOf(g, 'g') - a.g, hitsOf(g, 'v') - (P.lights - a.g));
    },
  },
  take: {
    look: (g, P) => ({ can: choices(g, P.r) }),
    do(g, P, a) {
      if (!choices(g, P.r).includes(a.c)) fail('Hãy chọn một lá trong phòng.');
      grab(g, P.who, P.r, P.s, a.c);
    },
  },
  tome: {
    look: (g, P) => ({ can: tomes(g.ps[P.who]) }),
    do(g, P, a) {
      const p = g.ps[P.who];
      if (!tomes(p).includes(a.t)) fail('Hãy chọn một loại bài bạn đang có, không phải Sách Phép.');
      dispel(g, P.who, of(p, a.t));
    },
  },
  knife: {
    look: (g, P) => ({ t: P.t, can: up(g.ps[P.t]).map((c) => c.id) }),
    do(g, P, a) {
      if (a.no) return;
      const q = g.ps[P.t], c = q.cards.find((x) => x.id === a.id && !x.off);
      if (!c) fail('Hãy chọn một lá đang ngửa của người bên phải.');
      const card = remove(q, c);
      fx(g, { k: 'steal', who: P.who, t: P.t, card });
      say(g, m`${N(g, P.who)} dùng Dao Găm lấy ${cn(c)} của ${q.name}.`);
      gain(g, P.who, card);
    },
  },
  box: {
    look: (g, P) => ({ id: P.id, can: boxes(g.ps[P.who], g.ps[P.who].cards.find((c) => c.id === P.id)).map((c) => c.id) }),
    do(g, P, a) {
      if (a.no) return;
      const p = g.ps[P.who], c = p.cards.find((x) => x.id === P.id), on = boxes(p, c).find((x) => x.id === a.id);
      if (!on) fail('Hãy chọn một lá đang ngửa khác của bạn.');
      c.on = on.id;
      fx(g, { k: 'copy', who: P.who, card: kind(p, c) });
      say(g, m`${p.name} đặt Hộp Khóa lên ${cn(on)}.`);
      take(g, P.who, 'v', 2, 'card');
      g.todo.unshift({ k: 'effect', who: P.who, id: c.id });
    },
  },
  brew: {
    look: (g, P) => ({ id: P.id, full: of(g.ps[P.who], 'brew').filter((c) => !c.set).length >= KINDS.brew.need }),
    do(g, P, a) {
      const p = g.ps[P.who];
      if (a.yes) {
        dispel(g, P.who, [p.cards.find((c) => c.id === P.id)]);
        take(g, P.who, 'g', 2, 'card');
      } else if (complete(g, p, 'brew')) shed(g, P.who, 'g', 5);
      else say(g, m`${p.name} giữ lại Vạc Phù Thủy.`);
    },
  },
  raven: {
    look: (g, P) => ({ mine: up(g.ps[P.who]).filter((c) => kind(g.ps[P.who], c) !== 'raven').map((c) => c.id), cards: g.removed.map((c) => ({ ...c })) }),
    do(g, P, a) {
      const p = g.ps[P.who], c = p.cards.find((x) => x.id === a.mine && !x.off && kind(p, x) !== 'raven'), at = g.removed.findIndex((x) => x.id === a.id);
      if (!c || at < 0) fail('Hãy chọn một lá của bạn (không phải Quạ) và một lá trong chồng đã bỏ.');
      const got = g.removed[at];
      g.removed[at] = remove(p, c);
      fx(g, { k: 'swap', who: P.who, r: null, out: num(c), in: num(got) });
      say(g, m`${p.name} nhờ Quạ đổi ${cn(c)} lấy ${cn(got)}.`);
      gain(g, P.who, got);
    },
  },
  invite: {
    look: (g, P) => ({ can: P.to.filter((j) => !g.ps[j].left) }),
    do(g, P, a) {
      if (!P.to.includes(a.t) || g.ps[a.t].left) fail('Hãy chọn một người.');
      pass(g, P.who, a.t, 'v', 2);
    },
  },
};
function again(g, P, s) {
  fx(g, { k: 'reroll', who: P.who, r: P.r, dice: g.roll.dice.map((d) => ({ ...d })) });
  say(g, s);
  told(g);
}
// An answer that is refused changes nothing: every one of them checks before it moves anything.
function answer(g, a) {
  const P = g.pend;
  g.pend = null;
  try {
    ASKS[P.k].do(g, P, a);
  } catch (e) {
    g.pend = P;
    throw e;
  }
}

/* ---------- The end ---------- */
// The Ouija Boards first, as they may bring ghosts that count for the cats and for who has the most; the Eyes last.
function finish(g) {
  const al = alive(g), n = (i, k) => of(g.ps[i], k).length, best = (f) => Math.max(0, ...al.map(f));
  fx(g, { k: 'end' });
  say(g, m`Hết bài. Tính các hiệu ứng cuối ván.`);
  for (const i of al) {
    const list = high(of(g.ps[i], 'ouija')), odd = list.length % 2;
    dispel(g, i, list.slice(0, list.length - odd));
    if (odd) take(g, i, 'g', 3, 'card');
  }
  const music = best((i) => points(of(g.ps[i], 'music'))), invites = best((i) => n(i, 'invite'));
  const go = al.map((i) => {
    const p = g.ps[i], list = [], add = (k, many) => list.push(...high(of(p, k)).slice(0, Math.max(0, many)));
    if (p.tok.g <= 9) add('cat', n(i, 'cat') - 1);
    add('chalice', n(i, 'chalice') - 1);
    add('portrait', Math.floor(n(i, 'portrait') / 2));
    if (points(of(p, 'music')) === music) add('music', 2);
    if (n(i, 'pumpkin') >= 3) add('pumpkin', al.some((j) => j !== i && n(j, 'pumpkin') >= 3) ? 1 : 2);
    if (n(i, 'rose') > n(rightOf(g, i), 'rose')) add('rose', 2);
    if (n(i, 'invite') === invites) add('invite', 3);
    // All amulets work at the same moment, so a run from 1 to 4 leaves only the 1. A Lockbox says what the amulet under it says.
    const list2 = of(p, 'amulet'), says = (c) => (c.on == null ? c.v : says(under(p, c))), hit = new Set();
    for (const c of list2) {
      const t = list2.find((x) => x.v === says(c) + 1 && !hit.has(x));
      if (t) hit.add(t);
    }
    return [i, [...list, ...hit]];
  });
  for (const [i, list] of go) dispel(g, i, list);
  for (const i of al) {
    const p = g.ps[i], by = {};
    for (const c of up(p)) by[kind(p, c)] = (by[kind(p, c)] || 0) + c.v;
    if (by.eye && by.eye === Math.max(...Object.values(by))) dispel(g, i, high(of(p, 'eye')).slice(0, 2));
  }
  const most = { g: best((i) => g.ps[i].tok.g), v: best((i) => g.ps[i].tok.v) };
  g.score = g.ps.map((p) => {
    if (p.left) return null;
    const cards = points(up(p)), [a, b] = ['g', 'v'].map((f) => (p.tok[f] === most[f] ? Math.floor(p.tok[f] / 2) : 0));
    return { cards, g: a, v: b, sum: cards + a + b, tok: p.tok.g + p.tok.v };
  });
  const low = Math.min(...al.map((i) => g.score[i].sum)), tied = al.filter((i) => g.score[i].sum === low), few = Math.min(...tied.map((i) => g.score[i].tok));
  over(g, tied.filter((i) => g.score[i].tok === few));
}
function over(g, winners) {
  Object.assign(g, { phase: 'over', winners, pend: null, todo: [], roll: null });
  fx(g, { k: 'win', who: winners });
  if (winners.length === 1) say(g, m`${N(g, winners[0])} ít lời nguyền nhất, thoát ra ngoài và thắng ván này!`);
  else say(g, winners.length ? m`${join(winners.map((i) => N(g, i)))} cùng thoát ra và cùng thắng.` : m`Không còn ai trong nhà.`);
}

/* ---------- What players can do ---------- */
export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot && !p.left).map((p) => ({ id: p.id, name: p.name })));
    for (const k of Object.keys(g)) delete g[k];
    return Object.assign(g, fresh);
  }
  const i = g.ps.findIndex((p) => p.id === pid), P = g.pend;
  if (i < 0 || g.phase !== 'play') return;
  if (P) {
    if (P.who !== i) fail('Đang chờ người khác chọn.');
    if (a.n != null && a.n !== P.ver) return; // meant for a question that is over
    if (a.k !== P.k) fail('Hãy trả lời câu hỏi đang chờ trước.');
    answer(g, a);
    return run(g);
  }
  if (a.k !== 'place') return;
  if (g.turn !== i) fail('Chưa tới lượt bạn.');
  if (!spaces(g, a.r).includes(a.s)) fail(Number.isInteger(a.r) && g.rooms[a.r]?.id === 'dining' && a.s === 0 ? 'Ô này chỉ dành cho người vào thứ ba.' : 'Không đứng vào ô đó được.');
  place(g, i, a.r, a.s);
  run(g);
}
function run(g) {
  while (g.phase === 'play' && !g.pend && g.todo.length) {
    const x = g.todo.shift();
    TASK[x.k](g, x);
  }
  settle(g);
}
// After every change: from when on somebody's time runs, and when a bot will have made up its mind.
function settle(g) {
  if (g.phase !== 'play' || g.pend?.until) return; // or still the same question
  g.at = Math.max(g.rest, Date.now());
  if (g.pend) Object.assign(g.pend, { ver: ++g.seq, until: g.at + ASK_TIMEOUT, bot: g.at + 400 + rint(600) }); // numbered, so that a late press cannot answer the next one
  else g.wait = 600 + rint(800);
}

/* ---------- Bots ---------- */
// They go by what lies on the table and by their own tokens; not by those of others, the deck or a card they have not seen.
const TOK = 0.42; // what a token is worth in curses: only whoever has the most pays for them
const left = (g) => (g.deck.length + sum(g.rooms.map((R) => R.cards.filter(Boolean).length))) / (DECK[g.ps.length][0] * 8 - DECK[g.ps.length][1]);
const chance = (g, more) => (more <= 0 ? 1 : Math.min(0.9, left(g) * 1.15) ** more * 0.85);
const vals = (list) => list.map((c) => c.v);
// Points such cards of one kind (vs: their values) will probably cost in the end.
function rest(g, i, k, vs) {
  const n = vs.length, S = sum(vs), top = (x) => sum(vs.slice().sort((a, b) => b - a).slice(0, x)), soon = Math.min(1, left(g) * 1.2);
  if (!n) return 0;
  switch (k) {
    case 'ring': case 'mirror': case 'fang': case 'crucifix': return n >= KINDS[k].need ? 0 : S * (1 - chance(g, KINDS[k].need - n));
    case 'taxidermy': case 'wand': return S - top(2) * chance(g, 3 - n);
    case 'twin': return new Set(vs).size < n ? 0 : S * (1 - 0.35 * soon);
    case 'doll': case 'candle': return S * (1 - 0.6 * soon);
    case 'clock': return g.clock ? S : S - (S >= 8 ? top(2) : 6 * chance(g, Math.ceil((8 - S) / 3)));
    case 'skull': return S >= 11 ? 0 : S * (1 - chance(g, (11 - S) / 3.5));
    case 'cat': return g.ps[i].tok.g <= 7 ? Math.min(...vs) + (S - Math.min(...vs)) * 0.25 : S * 0.9;
    case 'chalice': return Math.min(...vs) + n * TOK * 0.5;
    case 'portrait': return S - top(Math.floor(n / 2)) - (n % 2 ? top(1) * 0.4 * soon : 0);
    case 'amulet': return S - sum([2, 3, 4].map((v) => v * Math.min(vs.filter((x) => x === v).length, vs.filter((x) => x === v - 1).length))) - 0.5 * soon;
    case 'music': case 'rose': return S - top(2) * Math.min(0.75, 0.25 * n);
    case 'pumpkin': return S - top(2) * 0.85 * chance(g, 3 - n);
    case 'eye': return S - top(2) * Math.min(0.7, S / 12);
    case 'invite': return S - top(3) * Math.min(0.8, 0.22 * n);
    case 'ouija': return n % 2 ? Math.min(...vs) * (1 - 0.5 * soon) + 3 * TOK * (1 - 0.6 * soon) : 0;
    case 'scroll': return Math.max(...vs) + (S - Math.max(...vs)) * 0.7;
    default: return S;
  }
}
// What taking this card costs a player, in curses; below zero it does them good. as: the kind a Lockbox would become.
function cost(g, i, c, as = null) {
  const p = g.ps[i], k = as || c.k, vs = vals(of(p, k)), n = of(p, k).filter((x) => !x.set).length, full = n + 1 >= (KINDS[k].need || 99), { tok } = p, soon = Math.min(1, left(g) * 1.2);
  let x = rest(g, i, k, [...vs, c.v]) - rest(g, i, k, vs);
  switch (k) {
    case 'mirror': x += TOK; break;
    case 'water': x -= full ? Math.floor(tok.g / 2) * TOK : 0.5 * soon; break;
    case 'mask': x -= Math.min(vs.length + 1, tok.g) * TOK * 1.2; break;
    case 'tome': x -= full ? Math.max(0, ...tomes(p).map((t) => rest(g, i, t, vals(of(p, t))))) : 1.2 * soon; break;
    case 'raven': x -= full ? 2.2 : 0.8 * soon; break;
    case 'brew': x = Math.min(2 * TOK, c.v - (full ? Math.min(5, tok.g) * TOK : 0.6 * soon)); break;
    case 'cloak': x -= full ? Math.min(3, tok.v) * TOK + 0.3 * others(g, i).length * TOK : 0.5 * soon; break;
    case 'coffin': x = (c.v + TOK) / 2; break;
    case 'fang': x += full ? 2 * TOK : 0; break;
    case 'gargoyle': x -= full ? 4 * up(p).filter((y) => y.v === 4 && kind(p, y) !== 'gargoyle').length : 0.4 * soon; break;
    case 'knife': x -= full ? 0.8 : 0.3 * soon; break;
    case 'stake': x -= Math.min(2, tok.v) * TOK; break;
    case 'garlic': x -= 1.4 * TOK * soon; break;
    case 'scroll': x = c.v - Math.max(0, ...vs.filter((v) => v < c.v)); break;
    case 'key': x -= full ? sum(kindsOf(p).filter((t) => t !== 'key').map((t) => high(of(p, t))[0].v)) : 0.5 * soon * n; break;
    case 'invite': x -= Math.min(2, tok.v) * TOK * 0.6; break;
    case 'lockbox': x = Math.min(c.v, ...boxes(p, c).map((y) => cost(g, i, c, kind(p, y)) + 2 * TOK)); break;
  }
  // The fifth kind puts the candles out.
  if (k !== 'candle' && !vs.length && of(p, 'candle').length && kindsOf(p).length >= 4) x -= points(of(p, 'candle')) * 0.5;
  return x;
}
const BLIND = 1.9; // a card nobody has seen
const ways = (n, k) => (k === 0 ? 1 : (ways(n - 1, k - 1) * n) / k);
// Tokens to expect from n dice behind so many flashlights.
const fear = (n, lights) => sum(Array.from({ length: n + 1 }, (_, h) => (Math.max(0, h - lights) * ways(n, h)) / 2 ** n));

function botPlace(g, i) {
  const all = g.rooms.flatMap((R, r) => spaces(g, r).map((s) => ({ r, s, w: weigh(g, i, R, s) + Math.random() * 0.9 }))).sort((a, b) => a.w - b.w);
  place(g, i, all[0].r, all[0].s);
}
function weigh(g, i, R, s) {
  const { tok } = g.ps[i], here = menIn(R), last = R.men.length - 1, list = R.cards.filter(Boolean), secret = (c) => c.hid && !c.seen.includes(i);
  const costs = list.map((c) => (secret(c) ? BLIND : cost(g, i, c))), mine = [...costs].sort((a, b) => a - b);
  const dice = sum(list.map((c) => (secret(c) ? 1.5 : diceOf(c.v)))) + (R.id === 'dungeon' ? 1 : 0);
  const free = R.men.filter((x, y) => x == null && y !== s).length, freeUp = R.men.slice(0, s).filter((x) => x == null).length;
  const rank = s - freeUp + (free ? ((2 - here) * freeUp) / free : 0); // how many will choose before me
  const at = Math.min(mine.length - 1, rank), lo = Math.floor(at), hi = Math.min(mine.length - 1, lo + 1);
  let w = R.id === 'kitchen' ? costs[Math.min(costs.length - 1, Math.round(rank))] : mine[lo] + (mine[hi] - mine[lo]) * (at - lo) * 0.8;
  w += fear(Math.round(dice), lightsAt(R, s) + (R.id === 'closet' && s < last && R.men[last] == null ? 0.4 : 0)) * TOK;
  if (R.id === 'attic' && s === 0) w += TOK;
  if (R.id === 'nursery' && s === last && tok.g) w -= TOK;
  if (R.id === 'foyer' && !here) w += TOK;
  if (R.id === 'chapel' && here === 2 && tok.v) w -= TOK;
  if (here === 2 && ['basement', 'hallway', 'roof'].includes(R.id)) w -= 0.3;
  if (s === ROOMS[R.id].sp) w -= 0.35;
  return w;
}
// Tokens my friends in this room take for such a roll, and a little joy at those of the others.
function pain(g, i, hits) {
  const R = g.rooms[g.roll.r], each = (fits) => sum(R.men.map((x, s) => (x != null && fits(x) ? Math.max(0, hits - lightsAt(R, s)) : 0)));
  return each((x) => x === i) - 0.35 * each((x) => x !== i);
}
// One answer for a bot, or for a person who ran out of time.
function choice(g) {
  const P = g.pend, i = P.who, p = g.ps[i], L = ASKS[P.k].look(g, P), R = P.r == null ? null : g.rooms[P.r];
  const least = (list, f) => list.map((x) => [f(x), x]).sort((a, b) => a[0] - b[0])[0] || [99, null];
  const card = (id) => p.cards.find((c) => c.id === id), dice = g.roll?.dice, hits = dice?.filter((d) => d.hit).length;
  const loss = (c) => { const k = kind(p, c), list = of(p, k); return rest(g, i, k, vals(list)) - rest(g, i, k, vals(list.filter((x) => x !== c))); }; // what it is costing them now
  switch (P.k) {
    case 'crypt': {
      const [w, x] = least(L.pairs, (y) => cost(g, i, R.cards[y.c]) - loss(card(y.mine)));
      return w < -0.4 ? x : { no: true };
    }
    case 'yard': {
      const [w, c] = least(L.can, (x) => -cost(g, i, R.cards[x]));
      return -w > 2.3 ? { c } : { no: true };
    }
    case 'reroll': return { yes: pain(g, i, hits) > pain(g, i, dice.length / 2) + 0.2 };
    case 'flip': {
      const at = (hit) => dice.findIndex((d) => d.hit === hit), now = pain(g, i, hits);
      if (at(true) >= 0 && pain(g, i, hits - 1) < now) return { d: at(true) };
      return at(false) >= 0 && pain(g, i, hits + 1) < now ? { d: at(false) } : { no: true };
    }
    case 'roof': {
      const n = dice.filter((d) => d.f === 'v').length, v = hitsOf(g, 'v'), ghosts = hitsOf(g, 'g');
      return { hit: pain(g, i, ghosts + v / 2) <= pain(g, i, ghosts + v + (n - v) / 2) };
    }
    case 'light': return { g: p.tok.g >= p.tok.v ? L.most : L.least };
    case 'take': return { c: least(L.can, (x) => (x === 'deck' ? BLIND + 0.2 : cost(g, i, R.cards[x])))[1] };
    case 'tome': return { t: least(L.can, (k) => -rest(g, i, k, vals(of(p, k))))[1] };
    case 'knife': {
      const [w, id] = least(L.can, (x) => cost(g, i, g.ps[P.t].cards.find((c) => c.id === x)));
      return w < -0.3 ? { id } : { no: true };
    }
    case 'box': {
      const c = card(P.id), [w, id] = least(L.can, (x) => cost(g, i, c, kind(p, card(x))) + 2 * TOK);
      return w < c.v - 0.3 ? { id } : { no: true };
    }
    case 'brew': return { yes: 2 * TOK < card(P.id).v - (L.full ? Math.min(5, p.tok.g) * TOK : 0.6) };
    case 'raven': return { mine: least(L.mine, (id) => -loss(card(id)))[1], id: least(g.removed, (c) => cost(g, i, c))[1].id };
    case 'invite': return { t: rnd(L.can) };
  }
}

/* ---------- Ranked matches ---------- */
// Who won, as player ids; null while the game goes on.
export const outcome = (g) => (g.phase === 'over' ? g.winners.map((i) => g.ps[i]).filter((p) => !p.left).map((p) => p.id) : null);
// Is this player out of the game, free to go?
export const isOut = (g, pid) => !!g.ps.find((x) => x.id === pid)?.left;
// A player walks out: their friends go with them, and whatever they were asked is dropped.
export function gone(g, pid) {
  const i = g.ps.findIndex((p) => p.id === pid), p = g.ps[i];
  if (!p || p.bot) return;
  p.bot = p.left = true;
  if (g.phase !== 'play') return;
  for (const R of g.rooms) R.men = R.men.map((x) => (x === i ? null : x));
  fx(g, { k: 'out', who: i });
  say(g, m`${p.name} bỏ chạy khỏi nhà.`);
  if (alive(g).length < 2) return over(g, alive(g));
  const P = g.pend;
  if (P && (P.who === i || (P.k === 'knife' && P.t === i) || (P.k === 'invite' && P.to.every((j) => g.ps[j].left)))) g.pend = null;
  else if (!P && g.turn === i) g.turn = leftOf(g, i);
  run(g);
}

/* ---------- Clock ---------- */
export function nextTick(g) {
  if (g.phase !== 'play') return null;
  const P = g.pend, i = P ? P.who : g.turn, at = P ? (g.ps[i].bot ? P.bot : P.until) : g.at + (g.ps[i].bot ? g.wait : TURN_TIMEOUT);
  return Math.max(0, at - Date.now());
}
export function tick(g) {
  if (g.phase !== 'play' || nextTick(g) > 0) return false;
  const i = g.pend ? g.pend.who : g.turn;
  if (!g.ps[i].bot) say(g, m`${N(g, i)} hết giờ, máy chọn giùm.`);
  if (g.pend) answer(g, choice(g));
  else botPlace(g, i);
  run(g);
  return true;
}

/* ---------- View ---------- */
// What one player may see. A card that lies face down, the deck, the cards taken out before the game and the tokens behind
// the others' screens never leave the server before they are shown.
export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid), over = g.phase !== 'play', P = g.pend, myTurn = !over && !P && g.turn === me;
  const card = (c) => (!c ? null : c.hid && !c.seen.includes(me) ? { id: c.id, hid: true } : { id: c.id, k: c.k, v: c.v, ...(c.hid && { hid: true }) });
  return {
    phase: g.phase,
    me,
    o: g.o,
    foes: foesIn(g.o),
    kinds: g.kinds,
    clock: g.clock,
    turn: g.turn,
    myTurn,
    ps: g.ps.map((q, i) => ({
      name: q.name,
      bot: q.bot,
      tok: over || i === me ? { ...q.tok } : null,
      cards: q.cards.map((c) => ({ id: c.id, k: c.k, v: c.v, ...(c.off && { off: true }), ...(c.on != null && { as: kind(q, c) }), ...(c.set && { set: c.set }), ...(c.spent && { spent: true }) })),
      ...(q.left && { gone: true }),
    })),
    rooms: g.rooms.map((R, r) => ({ id: R.id, gone: R.gone, men: R.men, lights: R.men.map((_, s) => lightsAt(R, s)), cards: R.cards.map(card), can: myTurn ? spaces(g, r) : [] })),
    deck: g.deck.length,
    removed: g.removed.length,
    roll: g.roll,
    ask: P ? { k: P.k, who: P.who, r: P.r ?? null, until: P.until, total: P.total } : null,
    choice: P && P.who === me ? { k: P.k, n: P.ver, ...ASKS[P.k].look(g, P) } : null,
    until: myTurn ? g.at + TURN_TIMEOUT : null,
    msg: g.msg,
    log: g.log.slice(-70),
    score: g.score,
    winners: g.winners,
    fx: g.fx,
  };
}
