// Cá Ngựa, the Vietnamese horse race: four horses each, one way round the board, over the gate and up the stairs.
// The server throws the dice and says what may be moved; bots fill seats.
//
// Where a horse is, seen from its own side: -1 at home, 0 to 55 on the track (0 the square it comes out on, 55 the gate
// in front of its stairs), 56 to 61 on the six stairs. Side c comes out on square c*14 of the track, which runs clockwise.
//
// A turn is g.st 'roll' (throw the dice) and 'move' (g.left holds the dice not used yet). g.more: the dice were lucky, or
// a horse was kicked, and the same player throws again. A turn with one move or none goes on by itself (see settle).
//
// Three expansions: o.fields puts special squares on the track, o.tricks deals trick cards (both in ca-ngua-cards.js), and
// o.team makes partners of the two who sit opposite each other. p.mud and p.ward say which horses are stuck or protected.
import { m, loc, fail } from '../i18n.js';
import { seated } from './table.js';
import { FIELDS, TRICKS, HOLD } from '../ca-ngua-cards.js';
import { deed } from './deeds.js';

export const title = 'Cá Ngựa';
export const minPlayers = 1;
export const maxPlayers = 4;
export const allowBots = true;

export const LAP = 56, GATE = 55, TOP = 61, HOME = -1;
const BOTS = loc(['Bạch Mã', 'Xích Thố', 'Ô Truy', 'Tuyệt Ảnh', 'Phi Vân', 'Hãn Huyết']); // read when a game is dealt, as the page may change its language
export const TURN_TIMEOUT = 25000; // then the dice are thrown, or a horse is moved, for an idle human
const ASLEEP = 3500; // and this long once they have let the time run out, until they do something again
// What an event takes on the screen (ca-ngua-fx.js): nothing moves by itself before that is over.
export const SHOW = { roll: 900, step: 150, hop: 260, kick: 700, card: 900 };

export function defaults() {
  return { seats: 4, dice: 2, need: 4, one: true, bonus: false, jump: false, easy: false, head: false, fields: false, tricks: false, team: false };
}
// Ranked matches (src/rank.js): how many play, and by which rules. There are no cards to ban.
export const ranked = {
  min: 4,
  max: 4,
  solo: {},
  modes: { fields: { opts: { fields: true } }, tricks: { opts: { tricks: true } } }, // each a ladder of its own
  secs: { turn: TURN_TIMEOUT / 1000 },
  opts: (n) => ({ ...defaults(), seats: n, need: 2 }), // two horses home: under a quarter of an hour
  cards: () => [],
};
export function cleanOpts(o) {
  const b = (v) => !!v && v !== 'false', pick = (v, list, d) => (list.includes(+v) ? +v : d);
  return { seats: pick(o.seats, [2, 3, 4], 4), dice: pick(o.dice, [1, 2], 2), need: pick(o.need, [1, 2, 4], 4), one: b(o.one), bonus: b(o.bonus), jump: b(o.jump), easy: b(o.easy), head: b(o.head), fields: b(o.fields), tricks: b(o.tricks), team: b(o.team) };
}

const rint = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rint(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ---------- The board ---------- */
const N = (g, i) => g.ps[i].name;
const playing = (g) => g.ps.map((_, i) => i).filter((i) => !g.ps[i].out);
export const square = (c, at) => (c * 14 + at) % LAP; // of the track, for a horse that is on it
const onTrack = (at) => at >= 0 && at <= GATE;
const mate = (g, i) => (g.team && !g.ps[(i + 2) % 4].out ? (i + 2) % 4 : null);
const allied = (g, i, j) => i === j || mate(g, i) === j;
// Who stands on a square of the track: { i, k }, or null.
function standing(g, sq) {
  for (const i of playing(g)) for (let k = 0; k < 4; k++) if (onTrack(g.ps[i].h[k]) && square(g.ps[i].c, g.ps[i].h[k]) === sq) return { i, k };
  return null;
}
// What a square of the track does: a key of FIELDS, or null. Gift boxes are there for the cards, the rest for the fields.
export function fieldAt(o, sq) {
  const k = Object.keys(FIELDS).find((x) => FIELDS[x].at === sq % 14);
  return k && (k.startsWith('mua') ? o.tricks : o.fields) ? k.replace('2', '') : null;
}
const safe = (g, i, k) => !!g.ps[i].ward[k] || fieldAt(g.o, square(g.ps[i].c, g.ps[i].h[k])) === 'dinh';
// The stairs fill from the top: how many of these horses have arrived for good.
export function arrived(h) {
  let n = 0;
  while (n < 4 && h.includes(TOP - n)) n++;
  return n;
}
const ready = (g, i) => arrived(g.ps[i].h) >= g.o.need;
// Whose horses i moves: in a team, whoever is done runs for the partner as well. Their own must still be able to make way.
const runs = (g, i) => (mate(g, i) != null && ready(g, i) ? [i, mate(g, i)] : [i]);
// Dice that bring a horse out, and give another throw.
export const lucky = (o, d) => (o.dice === 2 ? d[0] === d[1] || (o.one && d[0] + d[1] === 7 && d.includes(1)) : d[0] === 6 || (o.one && d[0] === 1));

// May a horse of i stop on this square of the track?
const open = (g, i, sq) => { const x = standing(g, sq); return !x || (!allied(g, i, x.i) && !safe(g, x.i, x.k)); };
// Where horse k of player i gets with this die, or null.
function reach(g, i, k, d) {
  const p = g.ps[i], at = p.h[k], { o } = g;
  let to;
  if (at === HOME || p.mud[k]) return null;
  if (at > GATE) to = o.easy ? at + d : GATE + d; // on the stairs: to the stair with that number
  else if (at + d <= GATE || o.easy || at === GATE) to = at + d;
  else return null; // first the gate, exactly
  if (to <= at || to > TOP) return null;
  for (let x = at + 1; x < to; x++) {
    if (x > GATE ? p.h.includes(x) : !o.jump && standing(g, square(p.c, x))) return null;
  }
  return (to > GATE ? p.h.includes(to) : !open(g, i, square(p.c, to))) ? null : to;
}
const whom = (g, i, to) => (onTrack(to) ? (standing(g, square(g.ps[i].c, to))?.i ?? null) : null);
// The next horse i may bring out, or -1.
const comes = (g, i) => (open(g, i, square(g.ps[i].c, 0)) ? g.ps[i].h.indexOf(HOME) : -1);
// Everything the player whose turn it is may do with the dice: { p: whose horse, k, d: die (0: coming out takes them all), to, hit: whom it kicks }.
export function moves(g) {
  if (g.phase !== 'play' || g.st !== 'move') return [];
  return runs(g, g.turn).flatMap((i) => movesOf(g, i));
}
function movesOf(g, i) {
  const out = [];
  if (g.left.length === g.dice.length && lucky(g.o, g.dice) && comes(g, i) >= 0) out.push({ p: i, k: comes(g, i), d: 0, to: 0, hit: whom(g, i, 0) });
  for (let k = 0; k < 4; k++) {
    for (const d of new Set(g.left)) {
      const to = reach(g, i, k, d);
      if (to != null) out.push({ p: i, k, d, to, hit: whom(g, i, to) });
    }
  }
  return out;
}
// How far the rope pulls that horse back: to the last free square, at most five.
function pulled(g, i, k) {
  const p = g.ps[i];
  let at = p.h[k];
  for (let n = 0; n < 5 && at > 0 && !standing(g, square(p.c, at - 1)); n++) at--;
  return at;
}
// Every way to play a card now: { c: card, p and k: own horse, v: pips, i and j: somebody's horse, to }. One card a turn.
export function plays(g) {
  if (g.phase !== 'play' || g.played || !g.ps[g.turn].cards.length) return [];
  return [...new Set(g.ps[g.turn].cards)].filter((c) => TRICKS[c].when === g.st).flatMap((c) => (c === 'so' ? [1, 2, 3, 4, 5, 6].map((v) => ({ c, v })) : c === 'lai' ? (g.left.length === g.dice.length ? [{ c }] : []) : runs(g, g.turn).flatMap((me) => playsOf(g, me, c))));
}
function playsOf(g, me, c) {
  const p = g.ps[me], out = [], mine = [0, 1, 2, 3].filter((k) => onTrack(p.h[k]));
  const theirs = playing(g).filter((i) => !allied(g, me, i)).flatMap((i) => [0, 1, 2, 3].filter((j) => onTrack(g.ps[i].h[j]) && !safe(g, i, j)).map((j) => ({ i, j })));
  if (c === 'phi') for (let k = 0; k < 4; k++) { const to = reach(g, me, k, 4); if (to != null) out.push({ c, p: me, k, to }); }
  if (c === 'bua') for (const k of mine) if (!p.ward[k]) out.push({ c, p: me, k });
  if (c === 'day' && me === g.turn) for (const x of theirs) { const to = pulled(g, x.i, x.j); if (to < g.ps[x.i].h[x.j]) out.push({ c, ...x, to }); }
  if (c === 'doi') for (const k of mine) if (!p.mud[k]) for (const x of theirs) out.push({ c, p: me, k, ...x });
  if (c === 'ra' && comes(g, me) >= 0) out.push({ c, p: me, k: comes(g, me), to: 0 });
  return out;
}

/* ---------- Telling ---------- */
function fx(g, e) {
  g.seq++;
  g.fx = [...g.fx.slice(-15), { ...e, seq: g.seq }];
}
function say(g, s) {
  g.log.push(s);
  if (g.log.length > 120) g.log.splice(0, g.log.length - 120);
  g.msg = s;
}

/* ---------- Setup ---------- */
export function create(opts, players) {
  const o = cleanOpts(opts), humans = players.slice(0, maxPlayers);
  const names = shuffle(BOTS.slice()).slice(0, Math.max(0, o.seats - humans.length));
  const list = seated(humans.map((p) => ({ id: p.id, name: p.name, bot: false })), names.map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true })));
  const n = list.length;
  if (n < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const g = { o, phase: 'play', seq: 0, fx: [], log: [], msg: '', ps: [], turn: rint(n), st: 'roll', dice: [], left: [], more: false, turns: 0, played: false, fix: null, team: o.team && n === 4, at: Date.now(), wait: 0, winner: null };
  // Two sit opposite each other.
  g.ps = list.map((p, i) => ({ ...p, c: n === 2 ? i * 2 : i, h: o.head ? [0, HOME, HOME, HOME] : [HOME, HOME, HOME, HOME], mud: [0, 0, 0, 0], ward: [0, 0, 0, 0], cards: [], last: [], kicks: 0, out: false }));
  if (o.tricks) for (const p of g.ps) p.cards.push(trick());
  if (g.team) say(g, m`Bắt đầu! Hai đội, mỗi người cần ${o.need} ngựa lên chuồng. ${N(g, g.turn)} đi trước.`);
  else say(g, m`Bắt đầu! Cần ${o.need} ngựa lên chuồng. ${N(g, g.turn)} đi trước.`);
  settle(g, 0);
  return g;
}

/* ---------- Cards ---------- */
function trick() {
  const all = Object.entries(TRICKS);
  let r = Math.random() * all.reduce((a, [, x]) => a + x.w, 0);
  return (all.find(([, x]) => (r -= x.w) < 0) || all[0])[0];
}
function draw(g, i) {
  const p = g.ps[i];
  if (!g.o.tricks || p.out || p.cards.length >= HOLD) return;
  p.cards.push(trick());
  fx(g, { k: 'draw', who: i });
  say(g, m`${p.name} rút 1 Thẻ Mưu.`);
}
function play(g, a) {
  const i = g.turn, p = g.ps[i], me = a.p ?? i, own = g.ps[me];
  p.cards.splice(p.cards.indexOf(a.c), 1);
  g.played = true;
  fx(g, { k: 'card', who: i, c: a.c });
  deed(p, 'trick');
  const name = m(TRICKS[a.c].n);
  let ms = SHOW.card;
  switch (a.c) {
    case 'so':
      g.fix = a.v;
      say(g, m`${p.name} dùng ${name}: chắc chắn có mặt ${a.v}.`);
      return ms + roll(g);
    case 'lai':
      say(g, m`${p.name} dùng ${name}.`);
      return ms + roll(g);
    case 'phi':
      say(g, m`${p.name} dùng ${name}: ngựa chạy ngay 4 ô.`);
      return ms + run(g, me, a.k, a.to);
    case 'ra':
      say(g, m`${p.name} dùng ${name}.`);
      return ms + run(g, me, a.k, 0);
    case 'bua':
      own.ward[a.k] = 1;
      say(g, m`${p.name} dùng ${name} cho ngựa số ${a.k + 1}.`);
      return ms;
    case 'day': {
      const q = g.ps[a.i], from = q.h[a.j];
      q.h[a.j] = a.to;
      fx(g, { k: 'move', who: a.i, h: a.j, from, to: a.to, by: 'day' });
      say(g, m`${p.name} dùng ${name} kéo ngựa của ${q.name} lùi ${from - a.to} ô.`);
      return ms + SHOW.hop * 2;
    }
    case 'doi': {
      const q = g.ps[a.i], x = own.h[a.k], y = q.h[a.j], to = (c, sq) => (sq - c * 14 + LAP) % LAP;
      own.h[a.k] = to(own.c, square(q.c, y));
      q.h[a.j] = to(q.c, square(own.c, x));
      fx(g, { k: 'swap', who: me, h: a.k, from: x, to: own.h[a.k], i: a.i, j: a.j, jf: y, jt: q.h[a.j] });
      say(g, m`${p.name} dùng ${name} với ngựa của ${q.name}.`);
      return ms + SHOW.kick;
    }
  }
  return ms;
}

/* ---------- A turn ---------- */
function next(g) {
  const was = g.ps[g.turn];
  was.mud = was.mud.map((x) => (x > 1 ? 0 : x));
  Object.assign(g, { st: 'roll', dice: [], left: [], more: false, played: false, fix: null });
  do g.turn = (g.turn + 1) % g.ps.length; while (g.ps[g.turn].out);
  g.turns++;
  const p = g.ps[g.turn];
  p.mud = p.mud.map((x) => x && 2); // stuck for this turn, and free after it
  p.ward = [0, 0, 0, 0];
}
// The dice are used up, or useless: once more, or on to the next player.
function done(g) {
  if (!g.more) return next(g);
  Object.assign(g, { st: 'roll', dice: [], left: [], more: false });
}
function roll(g) {
  const p = g.ps[g.turn], d = Array.from({ length: g.o.dice }, () => 1 + rint(6)), again = g.st === 'move';
  if (g.fix) d[0] = g.fix;
  // Thrown before and now thrown anew, the luck of the first throw is gone.
  Object.assign(g, { st: 'move', dice: d, left: d.slice(), more: lucky(g.o, d) || (!again && g.more), fix: null });
  p.last = d;
  fx(g, { k: 'roll', who: g.turn, d });
  if (d.length === 2) say(g, m`${p.name} tung được ${d[0]} và ${d[1]}.`);
  else say(g, m`${p.name} tung được ${d[0]}.`);
  return SHOW.roll;
}
// A horse stops on a square of the track where somebody else's stands.
function kick(g, i, to) {
  const x = standing(g, square(g.ps[i].c, to)), by = g.ps[g.turn];
  if (!x) return null;
  const q = g.ps[x.i], from = q.h[x.k];
  q.h[x.k] = HOME;
  q.mud[x.k] = q.ward[x.k] = 0;
  by.kicks++;
  deed(by, 'kick');
  if (g.o.bonus) g.more = true;
  return { who: x.i, h: x.k, from };
}
// Horse k of i goes to a square, with all that happens there. by: the name of a step the dice did not make.
function run(g, i, k, to, by = null) {
  const p = g.ps[i], from = p.h[k], who = N(g, g.turn), e = { k: 'move', who: i, h: k, from, to, ...(by && { by }) };
  let ms = by ? SHOW.kick : from === HOME || (to > GATE && !g.o.easy) ? SHOW.hop * 2 : (to - from) * SHOW.step;
  p.h[k] = HOME; // not in its own way
  const hit = onTrack(to) ? kick(g, i, to) : null;
  p.h[k] = to;
  if (hit) e.hit = hit, (ms += SHOW.kick);
  fx(g, e);
  if (hit && from === HOME) say(g, m`${who} ra quân và đá ngựa của ${N(g, hit.who)} về nhà!`);
  else if (hit) say(g, m`${who} đá ngựa của ${N(g, hit.who)} về nhà!`);
  else if (by === 'gio') say(g, m`Gió Lốc đưa ngựa của ${p.name} bay thêm 14 ô.`);
  else if (from === HOME) say(g, m`${who} ra quân.`);
  else if (to > GATE) say(g, m`${who} lên chuồng, bậc ${to - GATE}.`);
  else if (to === GATE) say(g, m`${who} tới cửa chuồng.`);
  else say(g, m`${who} đi ${to - from} ô.`);
  if (hit) draw(g, hit.who);
  const f = onTrack(to) && fieldAt(g.o, square(p.c, to));
  if (f === 'gio' && !by && to + 14 <= GATE && open(g, i, square(p.c, to + 14))) return ms + run(g, i, k, to + 14, 'gio');
  if (f === 'mua') draw(g, g.turn);
  if (f === 'co') {
    g.more = true;
    say(g, m`${who} dừng ở Cỏ Non, được tung thêm.`);
  }
  if (f === 'bun') {
    p.mud[k] = 1;
    say(g, m`Ngựa của ${p.name} mắc kẹt trong Vũng Bùn một lượt.`);
  }
  return ms;
}
function move(g, a) {
  if (a.d) g.left.splice(g.left.indexOf(a.d), 1);
  else g.left = [];
  const ms = run(g, a.p, a.k, a.to);
  if (!won(g) && !moves(g).length) done(g);
  return ms;
}
// The player whose turn it is, with the partner if there is one, has brought enough horses up.
function won(g) {
  const i = g.turn, j = mate(g, i);
  if (!ready(g, i) || (j != null && !ready(g, j))) return false;
  win(g, i);
  return true;
}
function win(g, i, alone = false) {
  const j = mate(g, i);
  Object.assign(g, { phase: 'over', winner: i, left: [], more: false });
  fx(g, { k: 'win', who: i });
  if (alone) say(g, m`Không còn đối thủ ở bàn: ${N(g, i)} thắng ván này.`);
  else if (j != null) say(g, m`${N(g, i)} và ${N(g, j)} đưa đủ ngựa lên chuồng, đội này thắng!`);
  else say(g, m`${N(g, i)} đưa đủ ngựa lên chuồng và thắng ván này!`);
}

/* ---------- What players can do ---------- */
export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot && !p.left).map((p) => ({ id: p.id, name: p.name })));
    for (const k of Object.keys(g)) delete g[k];
    return Object.assign(g, fresh);
  }
  const i = g.ps.findIndex((p) => p.id === pid);
  if (i < 0 || g.phase !== 'play') return;
  if (!['roll', 'move', 'card', 'pass'].includes(a.k)) return;
  if (g.turn !== i) fail('Chưa tới lượt bạn.');
  const awake = () => (g.ps[i].idle = false);
  if (a.k === 'card') {
    const it = plays(g).find((x) => ['c', 'p', 'v', 'i', 'j'].every((f) => x[f] === a[f]) && x.k === a.h);
    if (!it) fail(g.played ? m('Mỗi lượt chỉ dùng được một Thẻ Mưu.') : m('Thẻ này chưa dùng được lúc này.'));
    awake();
    const ms = play(g, it);
    won(g);
    return settle(g, ms);
  }
  if (a.k === 'roll') {
    if (g.st !== 'roll') fail('Bạn tung rồi, hãy chọn ngựa để đi.');
    awake();
    return settle(g, roll(g));
  }
  if (g.st !== 'move') fail('Hãy tung xúc xắc trước.');
  const can = moves(g);
  if (a.k === 'pass') {
    if (can.length) fail('Còn ngựa đi được thì phải đi.');
    awake();
    stuck(g);
    return settle(g, 0);
  }
  const it = can.find((x) => x.k === a.h && x.d === a.d && x.p === (a.p ?? i));
  if (!it) fail(can.length ? m('Ngựa đó không đi được nước này.') : m('Không có ngựa nào đi được.'));
  awake();
  settle(g, move(g, it));
}
function stuck(g) {
  say(g, m`${N(g, g.turn)} không đi được.`);
  fx(g, { k: 'stuck', who: g.turn });
  done(g);
}

// After every change: note the time, and how long until the next thing happens by itself. ms: what the last event takes
// to be seen. A choice of one is no choice, so it is made for everybody - unless there is a card to play instead.
function settle(g, ms) {
  if (g.phase !== 'play') return;
  const p = g.ps[g.turn], n = g.st === 'move' ? moves(g).length : 2, think = n > 1 || (!p.bot && plays(g).length);
  g.at = Date.now();
  g.wait = ms + (think ? (p.bot ? 350 + rint(500) : p.idle ? ASLEEP : TURN_TIMEOUT) : n ? 450 : 900);
}

/* ---------- Bots ---------- */
// How much it hurts player i to have a horse stand at this place: the chance to be kicked there, times what would be lost.
function danger(g, i, at, ward = false) {
  const p = g.ps[i], sq = square(p.c, at);
  if (!onTrack(at) || ward || fieldAt(g.o, sq) === 'dinh') return 0;
  let n = 0;
  for (const j of playing(g)) {
    if (allied(g, i, j)) continue;
    const q = g.ps[j];
    if (square(q.c, 0) === sq && q.h.includes(HOME)) n += 1.2;
    for (const x of q.h) if (onTrack(x)) {
      const gap = (sq - square(q.c, x) + LAP) % LAP;
      if (gap > 0 && gap <= 6 && x + gap <= GATE) n++;
    }
  }
  return Math.min(3, n) * (4 + at * 0.45);
}
// How good it is for i to have horse k go there: kicking, getting out and getting up first, then running from whoever
// is right behind.
function worth(g, i, k, to) {
  const p = g.ps[i], from = p.h[k];
  if (to > GATE) return 60 + (to - GATE) * 4 + (from === GATE ? 30 : 0);
  let w = from === HOME ? 34 : 8 + to * 0.12 + (to - from) * 0.6;
  const x = standing(g, square(p.c, to)), f = fieldAt(g.o, square(p.c, to));
  if (x) w += 24 + g.ps[x.i].h[x.k] * 0.9 + arrived(g.ps[x.i].h) * 8;
  if (to === GATE) w += 22;
  if (from === 0 && p.h.includes(HOME)) w += 5; // room for the next one
  if (f === 'gio' && to + 14 <= GATE) w += 14;
  if (f === 'co') w += 12;
  if (f === 'mua') w += 8;
  if (f === 'bun') w -= 10;
  return w + danger(g, i, from, p.ward[k]) - danger(g, i, to);
}
const top = (list, f) => list.map((a) => ({ a, w: f(a) + Math.random() * 4 })).sort((x, y) => y.w - x.w)[0];
const best = (g) => top(moves(g), (a) => worth(g, a.p, a.k, a.to));
// How much a card would bring, less what it is worth to keep it.
function gain(g, a) {
  const me = a.p ?? g.turn, p = g.ps[me];
  switch (a.c) {
    case 'so': {
      // What could be done with that die alone.
      let w = lucky(g.o, [a.v, a.v]) && comes(g, me) >= 0 && (g.o.dice === 1 || p.h.every((x) => !onTrack(x))) ? (g.o.dice === 1 ? 40 : 10) : 0;
      for (let k = 0; k < 4; k++) { const to = reach(g, me, k, a.v); if (to != null) w = Math.max(w, worth(g, me, k, to)); }
      return w - 42;
    }
    case 'lai': { const b = best(g); return 16 - (b ? b.w : 0); }
    case 'phi': return worth(g, me, a.k, a.to) - 26;
    case 'ra': return worth(g, me, a.k, 0) - 22;
    case 'bua': return danger(g, me, p.h[a.k]) - 14;
    case 'day': return (g.ps[a.i].h[a.j] - a.to) * 2 + g.ps[a.i].h[a.j] * 0.5 - 22;
    case 'doi': {
      const q = g.ps[a.i], x = p.h[a.k], y = q.h[a.j], mine = (square(q.c, y) - p.c * 14 + LAP) % LAP, his = (square(p.c, x) - q.c * 14 + LAP) % LAP;
      return (mine - x) * 0.9 + (y - his) * 0.5 - 16;
    }
  }
  return 0;
}
function botStep(g) {
  const list = plays(g), c = list.length && top(list, (a) => gain(g, a));
  if (c && c.w > 2) {
    const ms = play(g, c.a);
    won(g);
    return ms;
  }
  return g.st === 'roll' ? roll(g) : step(g);
}
function step(g) {
  const b = best(g);
  return b ? move(g, b.a) : (stuck(g), 0);
}

/* ---------- Leaving, and who won ---------- */
// Who won, as player ids; null while the game goes on. Nobody, when the last one at the table had walked out too.
export const outcome = (g) => (g.phase === 'over' ? g.ps.filter((p, i) => !p.left && (i === g.winner || (g.team && i === (g.winner + 2) % 4))).map((p) => p.id) : null);
// Nobody is knocked out of a race: only whoever walked out is free to go.
export const isOut = (g, pid) => !!g.ps.find((x) => x.id === pid)?.left;
// Somebody walks out: their horses leave the board, and the others play on.
export function gone(g, pid) {
  const i = g.ps.findIndex((p) => p.id === pid), p = g.ps[i];
  if (!p || p.bot) return;
  p.bot = p.left = true;
  if (g.phase !== 'play') return;
  p.out = true;
  p.h = [HOME, HOME, HOME, HOME];
  p.cards = [];
  say(g, m`${p.name} bỏ ván, ngựa của họ rời bàn.`);
  const rest = playing(g);
  if (rest.length < 2 || (rest.length === 2 && mate(g, rest[0]) === rest[1])) return win(g, rest[0], true);
  // Their partner had only been waiting for them: with nobody left to wait for, that one has won.
  const j = g.team ? (i + 2) % 4 : i;
  if (!g.ps[j].out && ready(g, j)) return win(g, j);
  if (g.turn === i) next(g);
  settle(g, 0); // a way may be free now, for whoever is choosing
}

/* ---------- Clock ---------- */
export const nextTick = (g) => (g.phase === 'play' ? Math.max(0, g.at + g.wait - Date.now()) : null);
export function tick(g) {
  if (g.phase !== 'play' || Date.now() < g.at + g.wait) return false;
  const p = g.ps[g.turn];
  if (!p.bot && !p.idle && (g.st === 'roll' || moves(g).length > 1 || plays(g).length)) {
    p.idle = true;
    say(g, m`${p.name} hết giờ, máy đi thay.`);
  }
  settle(g, p.bot ? botStep(g) : g.st === 'roll' ? roll(g) : step(g));
  return true;
}

/* ---------- View ---------- */
// The board is the same for everybody. Cards in a hand are seen by nobody else, and only the one whose turn it is hears
// what may be done.
export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid), myTurn = g.phase === 'play' && g.turn === me;
  return {
    phase: g.phase,
    me,
    o: g.o,
    turn: g.turn,
    myTurn,
    st: g.st,
    dice: g.dice,
    left: g.left,
    more: g.more,
    ps: g.ps.map((q) => ({ name: q.name, bot: q.bot, c: q.c, h: q.h, mud: q.mud, ward: q.ward, n: q.cards.length, last: q.last, kicks: q.kicks, done: arrived(q.h), out: q.out, ...(q.left && q.out && { gone: true }) })),
    team: g.team,
    cards: g.ps[me]?.cards || [],
    runs: myTurn ? runs(g, me) : [],
    played: g.played,
    moves: myTurn ? moves(g) : [],
    plays: myTurn ? plays(g) : [],
    until: myTurn ? g.at + g.wait : null,
    msg: g.msg,
    log: g.log.slice(-60),
    winner: g.winner,
    fx: g.fx,
  };
}
