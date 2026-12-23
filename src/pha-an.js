// Phá Án: one to six people work on the same case. Everybody holds some of its papers; the others only see what a paper is
// called and who has it. Looking into something costs hours of the squad's 48, and so does a wrong report. Three stages, each
// opened by an order of the captain and closed by a report that more than half have signed.
// Unlike the other games this one lies outside public/: a browser could read the solutions there. The cases are in cases/.
import { m, fail } from '../public/i18n.js';
import { deed } from '../public/games/deeds.js';
import { CASES } from '../public/pha-an-list.js';
import { FILES } from './cases/index.js';

export { FILES }; // for the tests
export const title = 'Phá Án';
export const minPlayers = 1;
export const maxPlayers = 6;
export const allowBots = false;

export const HOURS = 48, WRONG = 8, HINT = 4, TABLE = 3; // TABLE: papers everybody may read at a time
export const COST = { hoi: 1, chat: 2, kham: 3, tra: 4, giam: 6 };
export const MEDALS = [20, 10]; // hours left for gold, for silver
const went = (v, who, what) => (v === 'hoi' ? m`${who} hỏi lại ${what}.` : v === 'kham' ? m`${who} đi khám: ${what}.` : v === 'tra' ? m`${who} gửi yêu cầu tra: ${what}.` : m`${who} gửi giám định: ${what}.`);

export const defaults = () => ({ c: 'vang' });
export const cleanOpts = (o) => ({ c: Object.hasOwn(FILES, o?.c) ? o.c : 'vang' });

const K = (g) => FILES[g.c];
const here = (g) => g.ps.map((_, i) => i).filter((i) => !g.ps[i].left);
const held = (g, i) => Object.values(g.files).filter((f) => f.who === i).length;
const say = (g, x) => (g.log.push((g.msg = x)), g.log.length > 80 && g.log.shift());
const docName = (g, id) => m(K(g).docs[id].t);
const whoName = (g, id) => m(K(g).people.find((p) => p.id === id).n);
const digName = (g, d) => (d.n ? m(d.n) : whoName(g, d.t));
export const enough = (g) => Math.floor(here(g).length / 2) + 1; // signatures a report needs

// A paper goes to whoever holds the fewest, so that nobody ends up reading everything alone.
function give(g, ids) {
  for (const id of ids || []) {
    if (g.files[id]) continue;
    const some = here(g), least = Math.min(...some.map((i) => held(g, i))), pick = some.filter((i) => held(g, i) === least);
    g.files[id] = { who: pick[Math.floor(Math.random() * pick.length)], n: ++g.n };
  }
}
function open(g, s) {
  const S = K(g).stages[s];
  g.stage = s;
  g.hints = 0;
  g.rep = { a: {}, p: S.proof.map(() => null), sign: [], rev: (g.rep?.rev || 0) + 1 };
  give(g, S.gives);
}

export function create(opts, players) {
  const { c } = cleanOpts(opts), g = { o: { c }, c, phase: 'play', ps: players.map((p) => ({ id: p.id, name: p.name })), hours: HOURS, files: {}, table: [], done: {}, n: 0, tries: 0, log: [], msg: '' };
  open(g, 0);
  say(g, m('Hồ sơ vụ án đã mở. Ai cũng giữ một phần, hỏi nhau mà đọc.'));
  return g;
}

/* ---------- Looking into things ---------- */
const digs = (g) => K(g).digs.filter((d) => (d.from || 0) <= g.stage && (!d.after || g.files[d.after]));
const canRead = (g, i, id) => !!g.files[id] && (g.files[id].who === i || g.table.includes(id));
function spend(g, h) {
  if (g.hours < h) fail(m`Chỉ còn ${g.hours} giờ, không đủ. Còn cách viết báo cáo.`);
  g.hours -= h;
}
function dig(g, i, a) {
  const p = g.ps[i], v = String(a.v), at = `${v}:${a.t}${v === 'chat' ? ':' + a.d : ''}`;
  if (g.done[at]) fail('Việc này đã làm rồi.');
  let got = [], what, note;
  if (v === 'chat') {
    if (!K(g).people.some((x) => x.id === a.t)) fail('Chọn một người để đối chất.');
    if (!canRead(g, i, a.d)) fail('Chỉ đưa ra được tờ bạn đang giữ hoặc tờ trên bàn chung.');
    const hit = K(g).clash.find((x) => x.who === a.t && x.docs.includes(a.d) && (x.from || 0) <= g.stage);
    spend(g, COST.chat);
    if (hit) got = hit.gives.filter((id) => !g.files[id]);
    what = m`${p.name} đưa ${docName(g, a.d)} ra trước mặt ${whoName(g, a.t)}.`;
  } else {
    const d = digs(g).find((x) => x.v === v && x.t === a.t);
    if (!d) fail('Chưa có gì để điều tra ở đó.');
    spend(g, COST[v]);
    got = d.gives.filter((id) => !g.files[id]);
    note = d.say;
    what = went(v, p.name, digName(g, d));
  }
  g.done[at] = 1;
  give(g, got);
  deed(p, 'dig');
  say(g, note ? m`${what} ${note}` : got.length === 1 ? m`${what} Có thêm ${docName(g, got[0])}.` : got.length ? m`${what} Có thêm ${docName(g, got[0])} và ${docName(g, got[1])}.` : v === 'chat' ? m`${what} Người đó đọc xong rồi lắc đầu, không có gì để nói thêm.` : m`${what} Không có gì mới.`);
}

/* ---------- The report ---------- */
const answers = (g, q) => (q.who ? K(g).people.map((p) => p.id) : q.opts.map((o) => o[0]));
function redo(g) {
  g.rep.sign = [];
  g.rep.rev++;
}
const complete = (g) => K(g).stages[g.stage].ask.every((q) => g.rep.a[q.k]) && g.rep.p.every(Boolean);
function judge(g) {
  if (g.phase !== 'play' || g.rep.sign.length < enough(g)) return;
  const S = K(g).stages[g.stage], { a, p } = g.rep;
  const right = S.ask.filter((q) => a[q.k] === q.ok).length + S.proof.filter((ok, i) => ok.includes(p[i])).length, all = S.ask.length + S.proof.length;
  if (right === all) {
    if (g.stage === K(g).stages.length - 1) return finish(g, true);
    open(g, g.stage + 1);
    return say(g, m`Báo cáo đúng. Đội trưởng giao việc tiếp theo.`);
  }
  g.tries++;
  redo(g);
  if (g.hours < WRONG) return finish(g, false);
  g.hours -= WRONG;
  say(g, m`Báo cáo bị trả về: đúng ${right} trong ${all} mục. Mất ${WRONG} giờ.`);
}
function finish(g, won) {
  g.phase = 'over';
  g.won = won;
  g.shown = won; // after a lost case they choose: the solution, or another try
  say(g, won ? m('Vụ án khép lại.') : m('Hết giờ. Hồ sơ chuyển cho đội khác.'));
}

export function act(g, pid, a, isHost) {
  const i = g.ps.findIndex((p) => p.id === pid && !p.left);
  if (i < 0) return;
  if (g.phase === 'over' && a.k === 'reveal') return void (g.shown = true);
  if (g.phase === 'over' && a.k === 'again' && isHost) {
    const n = create(g.o, g.ps.filter((p) => !p.left));
    for (const k of Object.keys(g)) delete g[k];
    return void Object.assign(g, n);
  }
  if (g.phase !== 'play') return;
  const S = K(g).stages[g.stage];
  switch (a.k) {
    case 'dig': return dig(g, i, a);
    case 'put': { // a paper of your own on the table for all, or off it again
      if (!Object.hasOwn(g.files, a.d)) return;
      if (g.table.includes(a.d)) return void (g.table = g.table.filter((x) => x !== a.d));
      if (g.files[a.d].who !== i) fail('Tờ này người khác đang giữ.');
      if (g.table.length >= TABLE) fail(m`Bàn chung chỉ để được ${TABLE} tờ. Cất bớt một tờ đã.`);
      return void g.table.push(a.d);
    }
    case 'hint': {
      if (g.hints >= S.hints.length) fail('Đội trưởng không còn gợi ý nào cho chặng này.');
      spend(g, HINT);
      g.hints++;
      return say(g, m`${g.ps[i].name} xin đội trưởng gợi ý.`);
    }
    case 'set': {
      const q = S.ask.find((x) => x.k === a.q);
      if (!q || !answers(g, q).includes(a.v)) return;
      if (g.rep.a[q.k] === a.v) return;
      g.rep.a[q.k] = a.v;
      return redo(g);
    }
    case 'proof': {
      const n = +a.i, d = a.d || null;
      if (!(n in g.rep.p) || (d && !Object.hasOwn(g.files, d)) || g.rep.p[n] === d) return;
      if (d) g.rep.p = g.rep.p.map((x) => (x === d ? null : x)); // one paper proves one thing
      g.rep.p[n] = d;
      return redo(g);
    }
    case 'sign': {
      if (a.rev !== g.rep.rev) fail('Báo cáo vừa có người sửa, đọc lại rồi hãy ký.');
      if (!complete(g)) fail('Báo cáo còn mục bỏ trống.');
      if (g.rep.sign.includes(i)) g.rep.sign = g.rep.sign.filter((x) => x !== i);
      else g.rep.sign.push(i);
      return judge(g);
    }
  }
}

/* ---------- Getting up, and the end ---------- */
export const isOut = (g, pid) => !!g.ps.find((p) => p.id === pid)?.left;
export function gone(g, pid) {
  const i = g.ps.findIndex((p) => p.id === pid);
  if (i < 0 || g.ps[i].left) return;
  g.ps[i].left = true;
  if (!here(g).length) return void (g.phase === 'play' && finish(g, false));
  if (g.phase !== 'play') return;
  const mine = Object.keys(g.files).filter((id) => g.files[id].who === i);
  for (const id of mine) { // the others take over the papers
    const { n } = g.files[id];
    delete g.files[id];
    give(g, [id]);
    g.files[id].n = n;
  }
  g.rep.sign = g.rep.sign.filter((x) => x !== i);
  say(g, m`${g.ps[i].name} rời đội, giấy tờ chia lại cho những người còn lại.`);
  judge(g);
}
export const outcome = (g) => (g.phase === 'over' ? (g.won ? here(g).map((i) => g.ps[i].id) : []) : null);
export const nextTick = () => null; // no clock: the hours only pass by what is done
export const tick = () => false;

// What a player may know: a paper somebody else holds is a title and a name, and the answers stay here until the end.
export function view(g, pid) {
  const C = K(g), me = g.ps.findIndex((p) => p.id === pid), over = g.phase === 'over', S = C.stages[g.stage], all = over && g.shown;
  const files = Object.entries(g.files).sort((a, b) => a[1].n - b[1].n).map(([id, f]) => {
    const { who: by, ...D } = C.docs[id]; // by: whose statement it is, who: who holds the paper
    return { id, who: f.who, ...(all || canRead(g, me, id) ? { ...D, ...(by && { by }), read: true } : { t: D.t, k: D.k }) };
  });
  return {
    phase: g.phase, me, c: g.c, day: C.day, hours: g.hours, stage: g.stage, tries: g.tries, msg: g.msg, log: g.log,
    ps: g.ps.map((p, i) => ({ id: p.id, name: p.name, gone: !!p.left, n: held(g, i) })),
    people: C.people, files, table: g.table, need: enough(g),
    order: S.order, hints: S.hints.slice(0, g.hints), more: S.hints.length - g.hints,
    ask: S.ask.map((q) => ({ k: q.k, q: q.q, ...(q.who ? { who: true } : { opts: q.opts.map(([id, text]) => [id, text]) }) })),
    rep: g.rep,
    digs: over ? [] : digs(g).map((d) => ({ v: d.v, t: d.t, ...(d.n && { n: d.n }), ...(g.done[`${d.v}:${d.t}`] && { did: true, ...(d.say && { say: d.say }) }) })),
    clashed: Object.keys(g.done).filter((x) => x.startsWith('chat:')).map((x) => x.slice(5)),
    ...(over && { won: g.won, medal: g.won ? MEDALS.findIndex((h) => g.hours >= h) : null }),
    ...(all && { end: C.end, solved: C.stages.map((s) => s.ask.map((q) => ({ q: q.q, ok: q.who ? C.people.find((p) => p.id === q.ok).n : q.opts.find((o) => o[0] === q.ok)[1], no: q.who ? Object.entries(q.not).map(([id, [docs, why]]) => [C.people.find((p) => p.id === id).n, why, docs.map((d) => C.docs[d].t)]) : q.opts.filter((o) => o[0] !== q.ok).map((o) => [o[1], o[3], o[2].map((d) => C.docs[d].t)]) }))) }),
  };
}
