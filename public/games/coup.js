// Coup, with the Reformation expansion. Two hidden characters each; say you are anyone, as long as nobody calls the
// lie. The last player with a card wins. Server-authoritative; bots fill seats.
//
// The game is either idle (g.pend is null: the player whose turn it is acts) or waits for something:
//   react   an announcement is on the table. stage 'claim': others may challenge it, and some may block it;
//           stage 'block': others may challenge the block. Challenges come before blocks: a block waits in P.block
//           until nobody wants to challenge the action itself.
//   lose    who turns one of their cards face up     swap   who keeps some of P.cards and returns the rest
//   show    who picks a card to show to P.to         judge  who decides about the card P.id that t showed
// g.job is the action being played: { a, who, t }, from its announcement to the end of the turn.
import { m, loc, fail } from '../i18n.js';
import { seated } from './table.js';
import { ROLES, ACTS, SIDES } from '../coup-cards.js';
import { deed } from './deeds.js';

export const title = 'Cuộc Chiến Vương Quyền';
export const minPlayers = 1;
export const maxPlayers = 10;
export const allowBots = true;

const BOTS = loc(['Vesper', 'Magnus', 'Octavia', 'Lucian', 'Isolde', 'Cassius', 'Seraphine', 'Balthazar', 'Ottilie']); // read when a game is dealt, as the page may change its language
export const TURN_TIMEOUT = 60000; // an idle human takes Income, or must Coup
const ASK = { lose: 20000, swap: 30000, show: 15000, judge: 20000 };
export const REACTS = [5, 8, 12]; // seconds to challenge or block
const RICH = 10; // coins that force a Coup

export function defaults() {
  return { seats: 4, react: 8, reform: false, inq: false };
}
// Ranked matches (src/rank.js): how many play, and by which rules. Every character is needed, so none can be banned.
export const ranked = {
  min: 4,
  max: 6,
  solo: {}, // one against one is ranked as well (ladder() in src/rank.js)
  modes: { reform: { opts: { reform: true }, solo: false }, inq: { opts: { inq: true } } }, // each a ladder of its own; two sides make no sense for two
  secs: { turn: TURN_TIMEOUT / 1000 }, // shown before anybody queues
  opts: (n) => ({ ...defaults(), seats: n }),
  cards: () => [],
};
export function cleanOpts(o) {
  const b = (v) => !!v && v !== 'false';
  return {
    seats: Math.max(2, Math.min(10, Math.floor(+o.seats || 4))),
    react: REACTS.includes(+o.react) ? +o.react : 8,
    reform: b(o.reform),
    inq: b(o.inq),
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

/* ---------- Small helpers ---------- */
const N = (g, i) => g.ps[i].name;
const rn = (k) => ROLES[k].n;
const envoy = (g) => (g.o.inq ? 'inquisitor' : 'ambassador'); // who exchanges cards and blocks stealing in this game
const roleOf = (g, k) => (k === 'ambassador' ? envoy(g) : k);
export const rolesIn = (g) => ['duke', 'assassin', 'captain', envoy(g), 'contessa'];
const alive = (g) => g.ps.map((p, i) => i).filter((i) => g.ps[i].alive);
const others = (g, i) => alive(g).filter((j) => j !== i);
const has = (p, k) => p.cards.some((c) => c.k === k);
const claimOf = (g) => roleOf(g, ACTS[g.job.a].as || ACTS[g.job.a].no);
const costOf = (a, i, t) => (a === 'conv' ? (i === t ? 1 : 2) : ACTS[a].cost || 0);
// With Reformation you leave your own side alone, until everybody left is on one side.
const truce = (g) => g.o.reform && new Set(alive(g).map((i) => g.ps[i].side)).size > 1;
const friends = (g, i, j) => truce(g) && g.ps[i].side === g.ps[j].side;
const foes = (g, i) => others(g, i).filter((j) => !friends(g, i, j));

function fx(g, e) {
  g.seq++;
  g.fx = [...g.fx.slice(-23), { ...e, seq: g.seq }];
}
function say(g, s) {
  g.log.push(s);
  if (g.log.length > 120) g.log.splice(0, g.log.length - 120);
  g.msg = s;
}
// A card goes back into the Court deck and another one comes: nobody knows any more what this player has there.
function renew(g, i, c) {
  const p = g.ps[i];
  p.cards.splice(p.cards.indexOf(c), 1);
  g.deck.push(c);
  shuffle(g.deck);
  p.cards.push(g.deck.pop());
  unsay(g, i, c.k);
}
const unsay = (g, i, k) => {
  g.ps[i].said = k ? g.ps[i].said.filter((x) => x !== k) : [];
  for (const q of g.ps) delete q.seen[i];
};

/* ---------- Setup ---------- */
export function create(opts, players) {
  const o = cleanOpts(opts);
  const humans = players.slice(0, maxPlayers);
  const names = shuffle(BOTS.slice()).slice(0, Math.max(0, o.seats - humans.length));
  const list = seated(humans.map((p) => ({ id: p.id, name: p.name, bot: false })), names.map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true })));
  const n = list.length;
  if (n < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const copies = n <= 6 ? 3 : n <= 8 ? 4 : 5;
  let id = 0;
  const g = {
    o, phase: 'play', seq: 0, fx: [], log: [], msg: '', ps: [], deck: [], copies, reserve: 0, turns: 0,
    turn: rint(n), job: null, pend: null, at: Date.now(), wait: 0, winner: null,
  };
  g.deck = shuffle(rolesIn(g).flatMap((k) => Array.from({ length: copies }, () => ({ id: id++, k }))));
  const side = rint(2);
  // said: characters claimed in front of everybody and not yet proven, lost or exchanged. seen: cards shown to this player.
  g.ps = list.map((p, i) => ({ ...p, alive: true, coins: 2, cards: g.deck.splice(0, 2), lost: [], side: o.reform ? (((i - g.turn + n) % n) + side) % 2 : null, said: [], seen: {} }));
  if (n === 2) g.ps[g.turn].coins = 1; // going first is worth a coin
  fx(g, { k: 'deal' });
  say(g, m`Bắt đầu: ${n} người, mỗi người 2 lá. ${N(g, g.turn)} đi trước.`);
  settle(g);
  return g;
}

/* ---------- Turns ---------- */
function win(g) {
  const al = alive(g);
  if (al.length > 1) return false;
  Object.assign(g, { phase: 'over', winner: al[0], pend: null, job: null });
  fx(g, { k: 'win', who: al[0] });
  say(g, m`${N(g, al[0])} là người cuối cùng còn thế lực và thắng ván này!`);
  return true;
}
function endTurn(g) {
  g.pend = g.job = null;
  if (g.phase !== 'play') return;
  const n = g.ps.length;
  do g.turn = (g.turn + 1) % n; while (!g.ps[g.turn].alive);
  g.turns++;
}

// Whom an action may be aimed at; [] when it needs nobody, null when it cannot be done now.
export function targets(g, i, a) {
  const p = g.ps[i], A = ACTS[a];
  if (whyNot(g, i, a)) return null;
  if (!A.t) return [];
  if (a === 'conv') return [i, ...(p.coins >= 2 ? others(g, i) : [])];
  return foes(g, i).filter((j) => a !== 'steal' || g.ps[j].coins > 0);
}
function whyNot(g, i, a) {
  const p = g.ps[i];
  if (a === 'exam' && !g.o.inq) return m('Ván này không có Inquisitor.');
  if ((a === 'conv' || a === 'emb') && !g.o.reform) return m('Ván này không chơi Reformation.');
  if (p.coins >= RICH && a !== 'coup') return m`Bạn có từ ${RICH} xu nên bắt buộc dùng Coup.`;
  if (a === 'conv' && p.coins < 1) return m`Cần ít nhất ${1} xu.`;
  if (p.coins < (ACTS[a].cost || 0)) return m`Cần ít nhất ${ACTS[a].cost} xu.`;
  if (a === 'emb' && !g.reserve) return m('Treasury Reserve đang trống.');
  if (a === 'steal' && !foes(g, i).some((j) => g.ps[j].coins)) return m('Không có ai để lấy xu.');
  return null;
}
export const actionsIn = (g) => Object.keys(ACTS).filter((a) => (a !== 'exam' || g.o.inq) && ((a !== 'conv' && a !== 'emb') || g.o.reform));

function start(g, i, a, t) {
  if (!Object.hasOwn(ACTS, a)) return;
  const why = whyNot(g, i, a);
  if (why) fail(why);
  const A = ACTS[a], can = targets(g, i, a), p = g.ps[i];
  if (A.t && !can.includes(t)) {
    if (a === 'steal' && Number.isInteger(t) && g.ps[t]?.alive && t !== i && !g.ps[t].coins) fail('Người đó không có xu nào.');
    if (Number.isInteger(t) && g.ps[t]?.alive && friends(g, i, t)) fail('Người đó cùng phe với bạn.');
    fail('Hãy chọn một người.');
  }
  if (!A.t) t = null;
  const cost = costOf(a, i, t);
  p.coins -= cost;
  g.job = { a, who: i, t, cost };
  const as = A.as && roleOf(g, A.as);
  if (as && !p.said.includes(as)) p.said.push(as);
  if (A.no) p.said = p.said.filter((x) => x !== A.no);
  fx(g, { k: 'act', a, who: i, t, as: as || null });
  switch (a) {
    case 'income': say(g, m`${p.name} lấy Income: +${1} xu.`); break;
    case 'aid': say(g, m`${p.name} xin Foreign Aid: ${2} xu.`); break;
    case 'tax': say(g, m`${p.name} nhận là ${rn('duke')} và thu Tax.`); break;
    case 'swap': say(g, m`${p.name} nhận là ${rn(as)} và muốn Exchange.`); break;
    case 'steal': say(g, m`${p.name} nhận là ${rn('captain')} và Steal của ${N(g, t)}.`); break;
    case 'kill': say(g, m`${p.name} nhận là ${rn('assassin')} và Assassinate ${N(g, t)}.`); break;
    case 'exam': say(g, m`${p.name} nhận là ${rn('inquisitor')} và Examine ${N(g, t)}.`); break;
    case 'emb': say(g, m`${p.name} nói mình không có ${rn('duke')} và Embezzle ${g.reserve} xu.`); break;
    case 'coup': say(g, m`${p.name} trả ${7} xu, Coup ${N(g, t)}!`); break;
  }
  if (A.as || A.no || A.by) return open(g, 'claim', !!(A.as || A.no));
  perform(g);
}

/* ---------- Challenges and blocks ---------- */
// Characters i may claim to stop the action on the table. It says nothing about the cards i really has.
export function blocks(g, i) {
  const { a, who, t } = g.job, A = ACTS[a];
  if (!A.by || i === who || !g.ps[i].alive || (A.all ? friends(g, i, who) : i !== t)) return [];
  return A.by.map((k) => roleOf(g, k));
}
// Everybody who could speak up is asked, whatever they hold, and the window closes when all have answered: how long
// it stays open tells nothing about anybody's cards.
function open(g, stage, chal) {
  const { who } = g.job, by = stage === 'block' ? g.job.block.who : who, now = Date.now(), total = g.o.react * 1000;
  const left = others(g, by).filter((i) => chal || blocks(g, i).length);
  g.pend = { k: 'react', stage, chal, left, ans: {}, total, until: now + total, plan: {} };
  if (!left.length) return close(g);
  for (const i of left) if (g.ps[i].bot) plan(g, i);
}
const plan = (g, i) => (g.pend.plan[i] = { at: Date.now() + 900 + rint(1900), ...wish(g, i) });

function react(g, i, a) {
  const P = g.pend;
  if (!P.left.includes(i) || P.ans[i]) fail('Bạn đã trả lời rồi.');
  if (a.k === 'chal') {
    if (!P.chal) fail('Không có gì để Challenge lúc này.');
    return challenge(g, i);
  }
  if (a.k === 'block') {
    if (P.stage !== 'claim' || !blocks(g, i).includes(a.as)) fail('Bạn không Block được lúc này.');
    P.ans[i] = 'block';
    g.job.block = { who: i, as: a.as };
    if (!P.chal) return close(g); // Foreign Aid, or the action has been proven already: nothing else to wait for
  } else P.ans[i] = 'pass';
  if (P.left.every((j) => P.ans[j])) close(g);
}
function close(g) {
  const { stage } = g.pend, b = g.job.block;
  g.pend = null;
  if (stage === 'block') {
    fx(g, { k: 'stop', who: g.job.who, by: b.who });
    say(g, m`${ACTS[g.job.a].n} của ${N(g, g.job.who)} bị chặn.`);
    return endTurn(g);
  }
  if (!b) return perform(g);
  const p = g.ps[b.who];
  if (!p.said.includes(b.as)) p.said.push(b.as);
  fx(g, { k: 'block', who: b.who, as: b.as, a: g.job.a, t: g.job.who });
  say(g, m`${p.name} nhận là ${rn(b.as)} và Block ${ACTS[g.job.a].n}.`);
  open(g, 'block', true);
}

function challenge(g, i) {
  const { job } = g, b = g.pend.stage === 'block', who = b ? job.block.who : job.who, p = g.ps[who];
  const not = !b && !!ACTS[job.a].no, k = b ? job.block.as : claimOf(g), ok = has(p, k) !== not;
  g.pend = null;
  fx(g, { k: 'chal', who: i, t: who, as: k, not, ok, cards: ok ? (not ? p.cards.map((c) => c.k) : [k]) : [] });
  if (!ok) {
    deed(g.ps[i], 'caught');
    p.said = p.said.filter((x) => x !== k);
    if (not) p.said.push(k); // now everybody knows
    if (not) say(g, m`${N(g, i)} Challenge: ${p.name} có ${rn(k)}!`);
    else say(g, m`${N(g, i)} Challenge: ${p.name} không có ${rn(k)}!`);
    if (!b) p.coins += job.cost; // the action never happened
    return lose(g, who, b ? 'do' : 'end');
  }
  if (not) {
    say(g, m`${N(g, i)} Challenge, nhưng ${p.name} đúng là không có ${rn(k)} và đổi bài mới.`);
    for (const c of p.cards.slice()) renew(g, who, c);
    unsay(g, who);
  } else {
    say(g, m`${N(g, i)} Challenge, nhưng ${p.name} đúng là ${rn(k)} và đổi lá khác.`);
    renew(g, who, p.cards.find((c) => c.k === k));
  }
  lose(g, i, b ? 'end' : 'open');
}

/* ---------- Losing influence ---------- */
// then: what follows once the card is turned over. end: the turn is over; do: the action goes ahead;
// open: nobody may challenge it any more, but the target may still block.
function lose(g, i, then) {
  const p = g.ps[i];
  if (p.cards.length < 2) return drop(g, i, p.cards[0], then);
  ask(g, { k: 'lose', who: i, then });
}
function drop(g, i, c, then) {
  const p = g.ps[i];
  g.pend = null;
  // The last card, and nobody else is at the table any more but people who walked out: they go first.
  if (p.cards.length < 2 && !p.left && others(g, i).every((j) => g.ps[j].left)) {
    for (const j of others(g, i)) if (g.phase === 'play') walkOut(g, j);
    return;
  }
  p.cards.splice(p.cards.indexOf(c), 1);
  p.lost.push(c.k);
  unsay(g, i, c.k);
  fx(g, { k: 'lose', who: i, card: c.k });
  say(g, m`${p.name} mất lá ${rn(c.k)}.`);
  if (!p.cards.length) {
    out(g, i);
    if (win(g)) return;
  }
  const { job } = g;
  if (then === 'end') return endTurn(g);
  if (then === 'do' || !ACTS[job.a].by) return perform(g);
  if (!g.ps[job.t]?.alive) return perform(g);
  if (job.block) {
    g.pend = { stage: 'claim' }; // the target had already said it would block
    return close(g);
  }
  open(g, 'claim', false);
}
function out(g, i) {
  const p = g.ps[i];
  Object.assign(p, { alive: false, coins: 0, said: [] });
  fx(g, { k: 'out', who: i });
  say(g, m`${p.name} hết thế lực và bị loại.`);
}

/* ---------- What each action does ---------- */
function ask(g, p) {
  g.pend = { ...p, until: Date.now() + ASK[p.k], total: ASK[p.k] };
}
// Everyone a question waits for.
export const waiting = (g) => (!g.pend || g.pend.k === 'react' ? [] : [g.pend.who]);

function perform(g) {
  const { a, who, t } = g.job, p = g.ps[who], q = t == null ? null : g.ps[t];
  g.pend = null;
  const gain = (n, from = null) => {
    p.coins += n;
    fx(g, { k: 'coin', who, t: from, n });
  };
  // The target may have lost their last card to a challenge; then there is nobody left to act on.
  if (q && !q.alive) return endTurn(g);
  switch (a) {
    case 'income': gain(1); break;
    case 'aid': gain(2); break;
    case 'tax': gain(3); break;
    case 'steal': {
      const n = Math.min(2, q.coins);
      q.coins -= n;
      gain(n, t);
      say(g, m`${p.name} lấy ${n} xu của ${q.name}.`);
      break;
    }
    case 'kill':
    case 'coup':
      fx(g, { k: a, who, t });
      return lose(g, t, 'end');
    case 'swap': {
      const n = g.o.inq ? 1 : 2, more = g.deck.splice(-n);
      return ask(g, { k: 'swap', who, keep: p.cards.length, cards: shuffle([...p.cards, ...more]) });
    }
    case 'exam':
      if (q.cards.length < 2) return show(g, t, q.cards[0]);
      return ask(g, { k: 'show', who: t, to: who });
    case 'conv': {
      const cost = costOf(a, who, t);
      g.reserve += cost;
      q.side = 1 - q.side;
      fx(g, { k: 'side', who: t, by: who, side: q.side });
      if (t === who) say(g, m`${p.name} trả ${cost} xu để sang phe ${SIDES[q.side].n}.`);
      else say(g, m`${p.name} trả ${cost} xu để đưa ${q.name} sang phe ${SIDES[q.side].n}.`);
      break;
    }
    case 'emb': {
      const n = g.reserve;
      g.reserve = 0;
      gain(n);
      say(g, m`${p.name} lấy ${n} xu trong Treasury Reserve.`);
      break;
    }
  }
  endTurn(g);
}
function show(g, i, c) {
  const { who } = g.job;
  g.ps[who].seen[i] = c.k;
  fx(g, { k: 'show', who: i, t: who });
  ask(g, { k: 'judge', who, t: i, id: c.id });
}

function answer(g, i, a) {
  const P = g.pend, p = g.ps[i];
  if (a.k !== P.k) fail('Hãy trả lời câu hỏi đang chờ trước.');
  const mine = (id) => p.cards.find((c) => c.id === id) || fail('Bạn không có lá đó.');
  switch (P.k) {
    case 'lose': return drop(g, i, mine(a.id), P.then);
    case 'show': return show(g, i, mine(a.id));
    case 'swap': {
      const ids = Array.isArray(a.ids) ? [...new Set(a.ids)] : [], keep = P.cards.filter((c) => ids.includes(c.id));
      if (ids.length !== P.keep || keep.length !== P.keep) fail(m`Chọn đúng ${P.keep} lá để giữ.`);
      p.cards = keep;
      g.deck.push(...P.cards.filter((c) => !keep.includes(c)));
      shuffle(g.deck);
      unsay(g, i);
      g.pend = null;
      fx(g, { k: 'swap', who: i });
      say(g, m`${p.name} Exchange xong, trả lại ${P.cards.length - P.keep} lá.`);
      return endTurn(g);
    }
    case 'judge': {
      const q = g.ps[P.t], c = q.cards.find((x) => x.id === P.id);
      g.pend = null;
      if (a.swap) {
        // The new card comes first, so it cannot be the one that goes back.
        q.cards.splice(q.cards.indexOf(c), 1, g.deck.pop());
        g.deck.push(c);
        shuffle(g.deck);
        unsay(g, P.t);
        fx(g, { k: 'redraw', who: P.t, by: i });
        say(g, m`${p.name} xem 1 lá của ${q.name} và bắt đổi lá khác.`);
      } else say(g, m`${p.name} xem 1 lá của ${q.name} rồi trả lại.`);
      return endTurn(g);
    }
  }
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
  const P = g.pend;
  if (!g.ps[i].alive) fail('Bạn đã bị loại, hãy theo dõi ván chơi.');
  if (P?.k === 'react') {
    // Pressed a moment after the window moved on: what it was meant for is over.
    if (a.n != null && a.n !== P.until) return;
    if (!['pass', 'chal', 'block'].includes(a.k)) fail('Đang chờ xem có ai Challenge hoặc Block không.');
    react(g, i, a);
    return settle(g);
  }
  if (['pass', 'chal', 'block'].includes(a.k)) return;
  if (P) {
    if (P.who !== i) fail('Đang chờ người khác chọn.');
    answer(g, i, a);
    return settle(g);
  }
  if (a.k !== 'do') return;
  if (g.turn !== i) fail('Chưa tới lượt bạn.');
  start(g, i, a.a, a.t ?? null);
  settle(g);
}

// After every change: note the time, and let bots plan what they do next.
function settle(g) {
  while (g.phase === 'play' && !g.pend && alive(g).some((i) => g.ps[i].left)) walkOut(g, alive(g).find((i) => g.ps[i].left));
  if (g.phase !== 'play') return;
  g.at = Date.now();
  if (!g.pend) g.wait = 1200 + rint(1300);
  else if (g.pend.k !== 'react' && g.ps[g.pend.who].bot) g.pend.bot ??= g.at + 1000 + rint(1200);
}

/* ---------- Bots ---------- */
// Everything below uses only what that player may know: their own cards, the cards lying face up, what others have
// claimed, and cards an Inquisitor was shown.
const choose = (n, k) => (k < 0 || k > n ? 0 : k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
// How likely is it that j has the character k, seen by i, before anybody says anything?
function odds(g, i, j, k) {
  const me = g.ps[i], q = g.ps[j], known = [...me.cards.map((c) => c.k), ...g.ps.flatMap((p) => p.lost)];
  if (me.seen[j] === k) return 1;
  const free = g.copies - known.filter((x) => x === k).length, pool = g.copies * 5 - known.length - (me.seen[j] ? 1 : 0), n = q.cards.length - (me.seen[j] ? 1 : 0);
  return free <= 0 ? 0 : 1 - choose(pool - free, n) / choose(pool, n);
}
// How likely is the claim to be true, now that it has been made? People say what they have more often than what
// they have not, and nobody can be more characters than they have cards.
function trust(g, i, j, k) {
  const p = odds(g, i, j, k), q = g.ps[j], much = q.said.filter((x) => x !== k).length >= q.cards.length;
  const lie = (much ? 0.5 : 0.24) + (q.cards.length < 2 ? 0.06 : 0);
  return (p * 0.8) / (p * 0.8 + (1 - p) * lie || 1);
}
const dead = (g, i, k) => g.copies <= g.ps.flatMap((p) => p.lost).filter((x) => x === k).length; // claiming it would be a plain lie

// What a bot does about the announcement on the table: { k: 'pass' | 'chal' | 'block', as }.
function wish(g, i) {
  const P = g.pend, { job } = g, A = ACTS[job.a], p = g.ps[i], pass = { k: 'pass' }, r = Math.random;
  const by = P.stage === 'block' ? job.block.who : job.who, hit = P.stage === 'claim' && job.t === i, mine = job.who === i;
  const last = p.cards.length < 2, kill = job.a === 'kill';
  const stops = P.stage === 'claim' ? blocks(g, i) : [], real = stops.find((k) => has(p, k));
  if (real && r() < (job.a === 'aid' ? 0.75 : 0.97)) return { k: 'block', as: real };
  let doubt = 0;
  if (P.chal) {
    const k = P.stage === 'block' ? job.block.as : claimOf(g), not = P.stage === 'claim' && !!A.no;
    const t = not ? 1 - odds(g, i, by, k) * 0.35 : trust(g, i, by, k);
    if (t <= 0.001) return { k: 'chal' };
    // Those it hurts look closer; the others mostly leave it to them. With one card left, caution pays.
    const near = hit || mine, want = near ? 0.5 : friends(g, i, by) ? 0.2 : 0.34;
    doubt = Math.max(0, want - t) * (near ? 2.4 : 2) + (near ? 0.07 : 0.015);
    if (last && !(hit && kill)) doubt *= 0.5;
    if (!near) doubt /= Math.max(1, Math.sqrt(P.left.length - 1));
    if (r() < doubt) return { k: 'chal' };
  }
  const lies = stops.filter((k) => !dead(g, i, k) && odds(g, i, by, k) < 1);
  if (lies.length && hit) {
    // About to lose the last card: one way or the other, say something.
    if (kill && last) return r() < 0.7 || !P.chal ? { k: 'block', as: rnd(lies) } : { k: 'chal' };
    if (r() < (kill ? 0.3 : 0.16) * (last ? 0.7 : 1)) return { k: 'block', as: rnd(lies) };
  } else if (lies.length && r() < 0.05) return { k: 'block', as: rnd(lies) };
  return pass;
}

const strength = (g, j) => g.ps[j].cards.length * 5 + g.ps[j].coins;
// Mostly the strongest, sometimes somebody else.
function aim(g, i, list, worth = (j) => strength(g, j)) {
  const s = list.map((j) => worth(j) + Math.random() * 5);
  return list[s.indexOf(Math.max(...s))];
}
// Cards a bot likes to keep, more or less.
const LIKE = { duke: 5, captain: 4, assassin: 4, inquisitor: 3.4, contessa: 3.2, ambassador: 2.6 };
const like = (g, list) => list.reduce((a, c, x) => a + LIKE[c.k] - (list.findIndex((d) => d.k === c.k) < x ? 2.5 : 0), 0);

function botTurn(g, i) {
  const p = g.ps[i], can = Object.fromEntries(actionsIn(g).map((a) => [a, targets(g, i, a)]).filter(([, t]) => t)), list = [];
  const n = alive(g).length, envy = envoy(g);
  if (can.coup?.length && (p.coins >= RICH || Math.random() < 0.9)) return start(g, i, 'coup', aim(g, i, can.coup));
  // w: how much it wants to. Claims it cannot back are rarer, rarer still with one card left, and never hopeless.
  const add = (a, w, t = null) => w > 0 && can[a] && (t != null || !ACTS[a].t) && list.push({ a, w, t });
  const lie = (k, w) => (has(p, k) ? w : dead(g, i, k) ? 0 : w * (p.said.includes(k) ? 0.42 : p.said.length >= p.cards.length ? 0.1 : 0.26) * (p.cards.length < 2 ? 0.7 : 1));
  const blockers = (j, ...ks) => ks.some((k) => g.ps[j].said.includes(k) || p.seen[j] === k);
  add('income', 1);
  add('aid', alive(g).some((j) => j !== i && !friends(g, i, j) && g.ps[j].said.includes('duke')) ? 0.7 : 2.6);
  add('tax', lie('duke', 10));
  add('swap', lie(envy, like(g, p.cards) < 6.5 ? 4.5 : 1.6));
  if (can.kill?.length) {
    const t = aim(g, i, can.kill, (j) => strength(g, j) - (blockers(j, 'contessa') ? 7 : 0));
    add('kill', lie('assassin', blockers(t, 'contessa') ? 4 : 13), t);
  }
  if (can.steal?.length) {
    const t = aim(g, i, can.steal, (j) => Math.min(2, g.ps[j].coins) * 6 + g.ps[j].coins - (blockers(j, 'captain', envy) ? 8 : 0));
    add('steal', lie('captain', (g.ps[t].coins > 1 ? 8 : 3) * (blockers(t, 'captain', envy) ? 0.35 : 1)), t);
  }
  if (can.exam?.length) add('exam', lie('inquisitor', 3), aim(g, i, can.exam));
  if (can.conv) {
    // Change sides when those who matter cannot be touched from here.
    const top = others(g, i).sort((a, b) => strength(g, b) - strength(g, a))[0];
    if (friends(g, i, top) && n > 2) {
      add('conv', 1.2, i);
      if (can.conv.includes(top)) add('conv', 0.7, top);
    }
  }
  if (can.emb) add('emb', has(p, 'duke') ? g.reserve * 0.25 : g.reserve * 2.2);
  let r = Math.random() * list.reduce((a, x) => a + x.w, 0);
  const x = list.find((y) => (r -= y.w) < 0) || list[0];
  start(g, i, x.a, x.t);
}

// One answer for a bot, or for a person who ran out of time.
function auto(g, i) {
  const P = g.pend, p = g.ps[i], a = { k: P.k };
  const worst = () => p.cards.slice().sort((x, y) => like(g, p.cards.filter((c) => c !== y)) - like(g, p.cards.filter((c) => c !== x)) || rint(3) - 1);
  if (P.k === 'lose') a.id = p.bot ? worst()[0].id : rnd(p.cards).id;
  else if (P.k === 'show') a.id = p.bot ? worst()[0].id : rnd(p.cards).id;
  else if (P.k === 'judge') a.swap = p.bot && LIKE[g.ps[P.t].cards.find((c) => c.id === P.id).k] > 3.3;
  else if (P.k === 'swap') {
    const sets = P.keep === 1 ? P.cards.map((c) => [c]) : P.cards.flatMap((c, x) => P.cards.slice(x + 1).map((d) => [c, d]));
    // A person who looked away keeps what they had.
    a.ids = (p.bot ? sets.sort((x, y) => like(g, y) - like(g, x))[0] : p.cards).map((c) => c.id);
  }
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
  const i = g.ps.findIndex((p) => p.id === pid), p = g.ps[i], P = g.pend;
  if (!p || p.bot) return;
  p.bot = p.left = true;
  if (g.phase !== 'play' || !p.alive) return;
  if (!P) return settle(g);
  if (P.k !== 'react') P.bot ??= P.who === i ? Date.now() + 800 : undefined;
  else if (P.left.includes(i) && !P.ans[i]) P.plan[i] = { at: Date.now() + 300, k: 'pass' };
}
function walkOut(g, i) {
  const p = g.ps[i], turn = g.turn === i;
  p.lost.push(...p.cards.splice(0).map((c) => c.k));
  Object.assign(p, { alive: false, coins: 0, said: [] });
  unsay(g, i);
  fx(g, { k: 'out', who: i, left: true });
  say(g, m`${p.name} bỏ ván và bị loại.`);
  if (!win(g) && turn) endTurn(g);
}

/* ---------- Clock ---------- */
export function nextTick(g) {
  if (g.phase !== 'play') return null;
  const P = g.pend;
  const at = P?.k === 'react' ? Math.min(P.until, ...Object.entries(P.plan).filter(([i]) => !P.ans[i]).map(([, x]) => x.at)) : P ? Math.min(P.until, P.bot ?? Infinity) : g.at + (g.ps[g.turn].bot ? g.wait : TURN_TIMEOUT);
  return Math.max(0, at - Date.now());
}

export function tick(g) {
  if (g.phase !== 'play') return false;
  const now = Date.now(), P = g.pend;
  if (P?.k === 'react') {
    const i = P.left.filter((x) => !P.ans[x] && P.plan[x]?.at <= now).sort((a, b) => P.plan[a].at - P.plan[b].at)[0];
    if (i != null) react(g, i, P.plan[i]);
    else if (now >= P.until) close(g);
    else return false;
  } else if (P) {
    if (now < Math.min(P.until, P.bot ?? Infinity)) return false;
    auto(g, P.who);
  } else if (g.ps[g.turn].bot) {
    if (now < g.at + g.wait) return false;
    botTurn(g, g.turn);
  } else {
    if (now < g.at + TURN_TIMEOUT) return false;
    const i = g.turn;
    say(g, m`${N(g, i)} hết giờ.`);
    if (g.ps[i].coins >= RICH) start(g, i, 'coup', aim(g, i, foes(g, i)));
    else start(g, i, 'income', null);
  }
  settle(g);
  return true;
}

/* ---------- View ---------- */
// What one player may see. Cards lying face down, whoever they belong to, never leave the server before the end.
export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid), p = g.ps[me];
  const over = g.phase !== 'play', P = g.pend, { job } = g, myTurn = !over && !P && g.turn === me;
  const card = (c) => ({ id: c.id, k: c.k });
  let react = null, ask = null, choice = null;
  if (P?.k === 'react') {
    const b = P.stage === 'block' ? job.block : null, asked = P.left.includes(me) && !P.ans[me];
    react = {
      stage: P.stage, a: job.a, who: job.who, t: job.t, as: b ? b.as : ACTS[job.a].as ? claimOf(g) : null, by: b ? b.who : job.who, until: P.until, total: P.total,
      // Offered by the rules alone, never by the cards: the same buttons for a liar.
      chal: asked && P.chal, block: asked && P.stage === 'claim' ? blocks(g, me) : [], asked, mine: P.ans[me] || null,
      left: P.left.filter((i) => !P.ans[i]),
    };
  } else if (P) {
    ask = { k: P.k, who: P.who, t: P.t ?? null, to: P.to ?? null, until: P.until, total: P.total };
    if (P.who === me) {
      choice = { k: P.k };
      if (P.k === 'swap') Object.assign(choice, { cards: P.cards.map(card), keep: P.keep });
      if (P.k === 'judge') choice.card = g.ps[P.t].cards.find((c) => c.id === P.id).k;
    }
  }
  const acts = actionsIn(g);
  return {
    phase: g.phase,
    me,
    o: g.o,
    turn: g.turn,
    myTurn,
    ps: g.ps.map((q) => ({ name: q.name, bot: q.bot, alive: q.alive, coins: q.coins, n: q.cards.length, lost: q.lost, side: q.side, said: q.said, cards: over ? q.cards.map((c) => c.k) : null, ...(q.left && (!q.alive || over) && { gone: true }) })),
    hand: p ? p.cards.map(card) : [],
    seen: p ? p.seen : {},
    roles: rolesIn(g),
    copies: g.copies,
    acts,
    can: myTurn ? Object.fromEntries(acts.map((a) => [a, targets(g, me, a)]).filter(([, t]) => t)) : {},
    why: myTurn ? Object.fromEntries(acts.map((a) => [a, whyNot(g, me, a)]).filter(([, w]) => w)) : {},
    react,
    ask,
    choice,
    truce: !!truce(g),
    deck: g.deck.length,
    reserve: g.reserve,
    until: myTurn ? g.at + TURN_TIMEOUT : null,
    msg: g.msg,
    log: g.log.slice(-60),
    winner: g.winner,
    fx: g.fx,
  };
}
