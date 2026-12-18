// Dungeon Mayhem on this site: heroes are picked at the table, then dungeon-engine.js runs the fight. This file adds
// what a room needs: seats and bots, clocks, what each player may see, and a short list of effects for the browser.
//   phase pick   everyone takes a hero; bots choose last      phase play   the engine is in charge      phase over
import { heroesFor, CHARS, CH } from '../dungeon-cards.js';
import { createGame, act as engineAct, botMove, whoActs, flushEvents, drop } from './dungeon-engine.js';
import { ASK, ERR } from './dungeon-log.js';
import { m, loc, fail } from '../i18n.js';

export const title = 'Loạn Chiến Hầm Ngục';
export const minPlayers = 1;
export const maxPlayers = 6;
export const allowBots = true;

const BOTS = loc(['Chuột Cống', 'Xương Khô', 'Nấm Độc', 'Dơi Già', 'Nhện Tơ']); // read when a game is dealt, as the page may change its language
const BOT_DELAY = 1300; // long enough to see what the last card did
const ROUNDS = 40, NO_CAP = 200; // the game stops after these: health and shields decide. Without o.cap it only keeps bots from going on for ever
const PICK_TIME = 60000 /* ranked only: friends take as long as they like */, TURN_TIME = 90000, ASK_TIME = 40000;

export function defaults() {
  return { seats: 4, level: 2, bg: true, mm: true, ghosts: false, zoi: true, cap: true };
}
// Ranked matches (src/rank.js): how many play, and by which rules.
// cards: what the site's owner may ban (see src/bans.js), whole heroes or single cards of one. fits: is enough left?
export const ranked = {
  min: 4,
  max: 4, // the box without expansions has four heroes
  solo: {}, // one against one is ranked as well (ladder() in src/rank.js)
  modes: { bg: { opts: { bg: true }, max: 5 }, mm: { opts: { mm: true }, max: maxPlayers } }, // each a ladder of its own
  secs: { turn: TURN_TIME / 1000, ask: ASK_TIME / 1000, pick: PICK_TIME / 1000 }, // shown before anybody queues
  opts: (n) => ({ ...defaults(), bg: false, mm: false, seats: n }),
  cards: () => CHARS.flatMap((c) => ['hero:' + c.id, ...c.deck.map((d) => `spell:${c.id}/${d.id}`)]),
  fits: (g) => g.pool.length >= g.ps.length && g.pool.every((cid) => CH[cid].deck.reduce((n, d) => n + (g.cut.includes(`${cid}/${d.id}`) ? 0 : d.n), 0) >= 14),
};
export function cleanOpts(o) {
  const b = (v, d) => (v === undefined ? d : !!v && v !== 'false');
  const int = (v, lo, hi, d) => Math.max(lo, Math.min(hi, Math.floor(+v || d)));
  return { seats: int(o.seats, 2, 6, 4), level: int(o.level, 1, 3, 2), bg: b(o.bg, true), mm: b(o.mm, true), ghosts: b(o.ghosts, false), zoi: b(o.zoi, true), cap: b(o.cap, true) };
}

const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function fx(g, e) {
  g.seq++;
  g.fx = [...g.fx.slice(-23), { ...e, seq: g.seq }];
}

export function create(opts, players, rank) {
  const o = cleanOpts(opts), humans = players.slice(0, maxPlayers);
  const nb = Math.min(BOTS.length, Math.max(0, o.seats - humans.length));
  if (humans.length + nb < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const ps = shuffle([...humans.map((p) => ({ id: p.id, name: p.name, bot: false })), ...BOTS.slice(0, nb).map((n, i) => ({ id: 'bot' + i, name: m(n), bot: true }))]);
  const some = (kind) => (rank?.ban || []).filter((x) => x.startsWith(kind)).map((x) => x.slice(kind.length));
  const ban = some('hero:'), pool = heroesFor(o, ps.length, ban);
  return { o, ...(rank && { ban, cut: some('spell:') }), phase: 'pick', ps: ps.map((p) => ({ ...p, cid: null, set: p.bot })), pool: pool.map((c) => c.id), until: rank ? Date.now() + PICK_TIME : null, at: Date.now(), seq: 0, fx: [], E: null };
}

const free = (g) => g.pool.filter((c) => !g.ps.some((p) => p.cid === c));
// Everyone is ready, or the time is up: whoever has no hero gets a random one, bots last.
function begin(g) {
  for (const p of [...g.ps].sort((a, b) => a.bot - b.bot)) p.cid ||= rnd(free(g));
  g.E = createGame(g.ps.map((p) => ({ id: p.id, name: p.name, cid: p.cid, bot: p.bot, lvl: g.o.level })), { ghosts: g.o.ghosts, zoi: g.o.zoi && g.ps.length >= 5, maxRounds: g.o.cap ? ROUNDS : NO_CAP, ban: g.cut }, Math.floor(Math.random() * 2 ** 32));
  g.phase = 'play';
  fx(g, { k: 'start' });
  settle(g);
}
// After every step: collect what happened, and give whoever is next a fresh clock.
function settle(g) {
  for (const p of g.ps) if (p.left) drop(g.E, p.id);
  // Somebody who walked out may still have struck the last blow with the card they were playing. They do not win: whoever
  // fell to it does.
  const W = g.E.over && g.E.players.find((p) => p.id === g.E.winner);
  if (W && g.ps.find((p) => p.id === W.id).left) {
    const fell = g.E._justDied.map((d) => g.E.players[d.p]).findLast((p) => !g.ps.find((q) => q.id === p.id).left);
    Object.assign(W, { alive: false, hp: 0 });
    g.E.winner = fell?.id ?? null;
  }
  // Nor do they stand among the living when that blow has ended the game, and drop() came too late.
  if (g.E.over) for (const p of g.ps) if (p.left) Object.assign(g.E.players.find((q) => q.id === p.id), { alive: false, hp: 0 });
  for (const e of flushEvents(g.E)) fx(g, e);
  g.at = Date.now();
  g.until = g.at + (g.E.pending ? ASK_TIME : TURN_TIME);
  if (g.E.over && g.phase !== 'over') {
    g.phase = 'over';
    fx(g, { k: 'win', i: g.E.players.findIndex((p) => p.id === g.E.winner) });
  }
}
function step(g, pid, a) {
  const r = engineAct(g.E, pid, a);
  if (!r.ok) fail((ERR[r.msg] || ERR.badAction)());
  settle(g);
}

/* ---------- Actions ---------- */
export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot && !p.left).map((p) => ({ id: p.id, name: p.name })));
    for (const p of fresh.ps) { // keep last time's hero as a suggestion, still free to change
      const old = g.ps.find((q) => q.id === p.id);
      if (old && !p.bot && fresh.pool.includes(old.cid)) p.cid = old.cid;
    }
    for (const k of Object.keys(g)) delete g[k];
    return Object.assign(g, fresh);
  }
  const P = g.ps.find((p) => p.id === pid);
  if (!P) return;
  if (g.phase === 'pick') {
    if (a.k === 'pick') {
      if (P.set) fail('Bạn đã chốt tướng rồi.');
      if (!g.pool.includes(a.c)) fail('Không chọn vậy được.');
      if (g.ps.some((p) => p !== P && p.cid === a.c)) fail('Tướng đó đã có người chọn.');
      P.cid = a.c;
      return;
    }
    if (a.k === 'ready') {
      if (!P.cid) P.cid = rnd(free(g));
      P.set = true;
      if (g.ps.every((p) => p.set)) begin(g);
      return;
    }
    if (a.k === 'go' && isHost && P.set && !g.until) begin(g); // the host stops waiting for the others
    return;
  }
  if (a.k === 'play') return step(g, pid, { t: 'play', uid: +a.uid });
  if (a.k === 'end') return step(g, pid, { t: 'end' });
  if (a.k === 'choose') {
    const q = g.E.pending; // seats and card numbers may arrive as text
    const v = q?.options.find((x) => String(x) === String(a.v));
    return step(g, pid, { t: 'choose', v: v === undefined ? null : v });
  }
}

/* ---------- Ranked matches ---------- */
// Who won, as player ids; null while the game goes on. A draw has no winner.
export const outcome = (g) => (g.phase === 'over' ? (g.E.drawGame || !g.E.winner ? [] : [g.E.winner]) : null);
// Is this player out of the game, free to go?
export const isOut = (g, pid) => g.E?.players.find((p) => p.id === pid)?.alive === false;
// What daily quests ask for; the other games note it themselves (deeds.js).
export const deeds = (g, pid) => ({ dmg: g.E?.players.find((p) => p.id === pid)?.stDmg || 0 });
// A player walks out. While heroes are picked their seat is simply taken away; later a bot gives any answer the
// table still waits for, and then their hero falls (see settle). Returns false when nobody is left to play with.
export function gone(g, pid) {
  const p = g.ps.find((q) => q.id === pid);
  if (!p || p.bot) return;
  if (g.phase === 'pick') {
    g.ps = g.ps.filter((q) => q !== p);
    if (g.ps.length < 2) return false; // nobody left to play against
    if (g.ps.every((q) => q.set)) begin(g);
    return;
  }
  p.bot = p.left = true;
  if (g.phase === 'over') return;
  g.E.players.find((q) => q.id === pid).bot = true;
  if (g.E.pending) g.at = Date.now();
  else settle(g);
}

/* ---------- Clock ---------- */
export function nextTick(g) {
  if (g.phase === 'over') return null;
  if (g.phase === 'play' && whoActs(g.E)?.bot) return Math.max(0, g.at + BOT_DELAY - Date.now());
  return g.until && Math.max(0, g.until - Date.now());
}
export function tick(g) {
  const ms = nextTick(g);
  if (ms == null || ms > 50) return false;
  if (g.phase === 'pick') {
    begin(g);
    return true;
  }
  // A player who ran out of time is played like a bot.
  const who = whoActs(g.E), mv = who && botMove(g.E, true);
  if (!mv) return false;
  step(g, who.id, mv);
  return true;
}

/* ---------- What one player may see ---------- */
// Other hands and every deck stay on the server: only their sizes are sent.
const slim = (c) => ({ uid: c.uid, id: c.id, cid: c.cid });
export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid);
  const base = { phase: g.phase, me, o: g.o, until: g.until, fx: g.fx, seq: g.seq };
  if (g.phase === 'pick') return { ...base, pool: g.pool, ban: g.ban || [], cut: g.cut || [], total: PICK_TIME, ps: g.ps.map((p) => ({ name: p.name, bot: p.bot, cid: p.cid, set: p.set })) };
  const E = g.E, P = E.players[me], q = E.pending, over = g.phase === 'over';
  const mine = !!q && q.pid === pid;
  return {
    ...base,
    round: E.round,
    cap: { at: E.round, max: E.opts.maxRounds },
    turn: E.cur,
    zoi: E.opts.zoi,
    total: q ? ASK_TIME : TURN_TIME,
    myTurn: !over && !q && E.cur === me && !!P?.alive,
    ps: E.players.map((p, i) => ({
      ...(g.ps[i].left && !p.alive && !p.ghost && { gone: true }),
      name: p.name, bot: p.bot, cid: p.cid, hp: p.hp, alive: p.alive, ghost: p.ghost, hidden: p.hidden, echo: p.echo, form: p.form, buff: p.buff || 0, charm: !!p.charm,
      plays: p.plays, played: p.played, n: p.hand.length, deck: p.deck.length, disc: p.disc.length,
      wards: p.wards.map((w) => ({ ...slim(w.card), max: w.max, dmg: w.dmg })), formCard: p.formCard ? slim(p.formCard) : null,
      st: { dmg: p.stDmg, max: p.stMax, taken: p.stTaken, heal: p.stHeal, cards: p.stCards, wards: p.stWards },
    })),
    hand: P ? P.hand.map(slim) : [],
    last: E.lastPlayed ? { id: E.lastPlayed.id, cid: E.lastPlayed.cid, by: E.lastPlayed.by, uid: E.lastPlayed.uid } : null,
    ask: mine ? { kind: q.kind, options: q.options, msg: ASK[q.msg.c](q.msg.a || {}), reveal: q.reveal || null, ghost: !!q.ghost } : null,
    wait: q ? { who: q.pi, kind: q.kind } : null,
    log: E.log.slice(-60),
    winner: over ? E.players.findIndex((p) => p.id === E.winner) : null,
    final: over ? E.final : null,
  };
}
