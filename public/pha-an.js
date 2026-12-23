// Phá Án client: which case, and the squad's table. app.js passes its helpers in init(). Everybody holds some papers of the case;
// two of them lie open on the desk (one on a phone). On a computer the papers are on the left, the captain's order and the
// people on the right, and what one can do is below; on a phone these are five pages with a bar at the foot. The rules and the
// cases are on the server only (src/pha-an.js): a browser never holds what its player may not read.
import { CASES, LEVEL } from './pha-an-list.js';
import { face, cover, desk } from './pha-an-art.js';
import { paper, setEsc } from './pha-an-papers.js';
import { moreBtn, moreBox } from './seats.js';
import { t, loc } from './i18n.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge, waitHost, tableName }
const FONTS = 'https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Space+Mono:wght@400;700&family=Lora:ital,wght@0,400;0,600;0,700;1,400&display=swap';
const small = matchMedia('(max-width:760px),(max-height:560px)'); // a phone, either way up

export function init(ctx) {
  C = ctx;
  setEsc(C.esc);
  const css = new URL('./pha-an.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
  small.addEventListener?.('change', () => mine() && C.render());
  document.addEventListener('change', (e) => {
    const i = e.target.dataset?.paproof;
    if (e.target.dataset?.pad != null && mine()) (U.d = e.target.value || null), C.render();
    if (i != null && mine()) C.act({ k: 'proof', i: +i, d: e.target.value || null });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && U?.dlg && mine() && !document.querySelector('.rd')) (U.dlg = null), C.render();
  });
}
// The handwriting and the till roll: fetched when the first case is opened, not on the front page.
const fonts = () => document.getElementById('pa-fonts') || document.head.append(Object.assign(document.createElement('link'), { id: 'pa-fonts', rel: 'stylesheet', href: FONTS }));
const mine = () => C?.S.route === 'room' && C.S.room?.game === 'pha-an' && !!C.S.view;

export const meta = loc({ n: 'Phá Án', cls: 'pa', sub: '1–6 người · cùng giữ hồ sơ một vụ án, hỏi nhau, điều tra thêm rồi ký tên vào báo cáo · chơi một mình cũng được' }, ['n', 'sub']);
export const HOURS = 48, COST = { hoi: 1, chat: 2, kham: 3, tra: 4, giam: 6 }; // as in src/pha-an.js; test/pha-an-rules.mjs compares them
const VERBS = loc({
  hoi: { n: 'Hỏi lại', go: 'Đi hỏi', d: 'Gặp lại một người, nghe họ nói thêm.' },
  kham: { n: 'Khám', go: 'Đi khám', d: 'Xem tận mắt một chỗ.' },
  tra: { n: 'Tra dữ liệu', go: 'Gửi yêu cầu', d: 'Xin sổ sách, camera, cuộc gọi.' },
  giam: { n: 'Giám định', go: 'Gửi giám định', d: 'Đưa một món vào phòng thí nghiệm.' },
  chat: { n: 'Đối chất', go: 'Đưa giấy ra hỏi', d: 'Đưa một tờ giấy ra trước mặt người đã nói khác đi.' },
}, ['n', 'go', 'd']);
const MEDAL = loc(['Huy chương vàng', 'Huy chương bạc', 'Huy chương đồng']);
const INK = ['#ff9d7a', '#8fc7ff', '#ffd76a', '#9fe0a8', '#d8b0ff', '#ffb3d1'];

/* ---------- Lobby ---------- */
const solved = () => { try { return JSON.parse(localStorage.getItem('bc-pa-xong')) || {}; } catch { return {}; } }; // case -> medal, on this device
export function opts(R, host) {
  const done = solved();
  return `<div class="pa-cases" role="group" aria-label="${t`Chọn vụ án`}">${Object.entries(CASES).map(([k, x]) => `<button class="pa-case${R.opts.c === k ? ' on' : ''}" data-a="opt" data-k="c" data-v="${k}" aria-pressed="${R.opts.c === k}" ${host ? '' : 'disabled'}><span class="pic">${cover(k)}</span><span class="tx"><b>${x.n}</b><small>${x.d}</small><i>${LEVEL[x.lv]}${k in done ? ` · ${t`đã phá`} ${medal(done[k])}` : ''}</i></span></button>`).join('')}</div>
   <ol class="rules"><li>${t`Mỗi người giữ một phần hồ sơ. Người khác chỉ thấy tên tờ giấy, muốn biết gì thì hỏi nhau.`}</li><li>${t`Cả đội có ${HOURS} giờ trong truyện. Mỗi việc điều tra tốn giờ, báo cáo sai cũng tốn giờ.`}</li><li>${t`Ba chặng, mỗi chặng trả lời đội trưởng một câu. Quá nửa đội ký tên thì báo cáo được nộp.`}</li></ol>`;
}
const medal = (m) => `<i class="pa-medal m${m < 0 ? 2 : m}" title="${MEDAL[m < 0 ? 2 : m]}"></i>`;

/* ---------- What this device remembers of a game ---------- */
let U = null;
function mem(v) {
  const key = `${C.S.code}-${v.c}`;
  if (U?.key !== key) U = { key, ...load(key) };
  if (v.log.length === 1 && v.stage === 0 && v.hours === HOURS && U.last > 1) U = { key, ...load(null) }; // the same case once more
  U.last = v.log.length;
  if (U.stage != null && U.stage !== v.stage) Object.assign(U, { dlg: null, tab: 'ng' }); // a new order from the captain: that first
  U.stage = v.stage;
  const can = new Set(v.files.filter((f) => f.read).map((f) => f.id));
  U.open = U.open.filter((d) => can.has(d));
  if (!U.open.length && !U.shut) U.open = v.files.filter((f) => f.read).slice(0, small.matches ? 1 : 2).map((f) => f.id);
  for (const d of small.matches ? U.open.slice(-1) : U.open) U.seen.add(d);
  return U;
}
function load(key) {
  let x = {};
  try { x = (key && JSON.parse(sessionStorage.getItem('bc-pa-' + key))) || {}; } catch {}
  return { open: x.open || [], seen: new Set(x.seen), marks: new Set(x.marks), tab: 'hs', dlg: null, v: 'hoi', t: null, d: null };
}
const save = () => { try { sessionStorage.setItem('bc-pa-' + U.key, JSON.stringify({ open: U.open, seen: [...U.seen], marks: [...U.marks] })); } catch {} };

/* ---------- Papers ---------- */
const ini = (v, i) => `<i class="pa-av" style="background:${INK[i % 6]}" title="${C.esc(v.ps[i].name)}">${C.esc([...v.ps[i].name][0] || '?')}</i>`;
const icon = (f) => `<i class="pa-ic k-${f.read ? f.k : 'up'}"></i>`;
function fileBtn(v, f) {
  const on = U.open.includes(f.id) && (!small.matches || U.open.at(-1) === f.id);
  return `<button class="pa-f${on ? ' on' : ''}" data-a="pa-file" data-id="${f.id}" data-h="f-${f.id}" aria-pressed="${on}">${icon(f)}<span>${C.esc(f.t)}</span>${f.read ? (U.seen.has(f.id) ? '' : `<em>${t`mới`}</em>`) : ini(v, f.who)}</button>`;
}
function sheet(v, id, n) {
  const f = v.files.find((x) => x.id === id), P = v.people.find((p) => p.id === f.by), on = v.table.includes(id);
  const line = (i) => `data-a="pa-mark" data-l="${id}:${i}"${U.marks.has(`${id}:${i}`) ? ' data-on="1"' : ''}`;
  const put = v.phase !== 'play' || alone(v) ? '' : on ? `<button data-a="pa-put" data-id="${id}">${t`Cất khỏi bàn chung`}</button>` : `<button data-a="pa-put" data-id="${id}">${t`Đưa lên bàn chung`}</button>`;
  return `<article class="pa-sheet k-${f.k}" data-h="s-${id}" style="--r:${n % 2 ? 0.7 : -0.6}deg"><div class="pa-hold">${paper(f, { c: v.c, P, line })}</div><div class="pa-tools">${put}<button class="x" data-a="pa-shut" data-id="${id}" aria-label="${t`Cất tờ này`}">×</button></div></article>`;
}
const deskOf = (v, ids) => (ids.length ? ids.map((d, i) => sheet(v, d, i)).join('') : `<p class="pa-empty">${t`Chọn một tờ trong hồ sơ để đọc.`}</p>`);
const mineOf = (v) => v.files.filter((f) => f.who === v.me && !v.table.includes(f.id)), tableOf = (v) => v.table.map((d) => v.files.find((f) => f.id === d)), theirs = (v) => v.files.filter((f) => f.who !== v.me && !v.table.includes(f.id));

/* ---------- Pieces both layouts use ---------- */
const alone = (v) => v.ps.filter((p) => !p.gone).length === 1; // nobody to share a table with
const clock = (v) => `<span class="pa-clock" title="${t`Giờ còn lại của cả đội`}">${t`Còn ${`<strong>${v.hours}</strong>`} giờ`}<span class="bar">${Array.from({ length: small.matches ? 12 : 24 }, (_, i, w = small.matches ? 4 : 2) => `<i class="${v.hours > i * w ? '' : 'x'}"></i>`).join('')}</span></span>`;
const steps = (v) => `<span class="pa-st" title="${t`Chặng ${v.stage + 1} trong ${3}`}">${[0, 1, 2].map((i) => `<i class="${i <= v.stage ? 'on' : ''}"></i>`).join('')}<span>${t`Chặng ${v.stage + 1} trong ${3}`}</span></span>`;
const order = (v) => `<div class="pa-ord"><h3>${t`Lệnh của đội trưởng`}</h3><small>${C.esc(v.day)}</small>${v.order.map((x) => `<p>${C.esc(x)}</p>`).join('')}${v.hints.map((x) => `<p class="hint">${C.esc(x)}</p>`).join('')}${v.phase === 'play' && v.more ? `<button data-a="pa-hint">${t`Xin gợi ý, mất ${4} giờ`}</button>` : ''}</div>`;
const folk = (v) => `<div class="pa-box pa-who"><h3>${t`Người trong vụ`}</h3><div>${v.people.map((p) => `<button data-a="pa-ask" data-t="${p.id}">${face(v.c, p.id)}<span><b>${C.esc(p.n)}</b><small>${t`${p.age} tuổi`}, ${C.esc(p.r)}</small></span></button>`).join('')}</div></div>`;
const squad = (v) => (!alone(v) ? `<div class="pa-squad">${v.ps.map((p, i) => (p.gone ? '' : `<span>${ini(v, i)}<b>${C.esc(p.name)}</b><small title="${t`${p.n} tờ`}">${p.n}</small></span>`)).join('')}</div>` : '');

function digBox(v) {
  const list = v.digs.filter((d) => d.v === U.v), who = (id) => v.people.find((p) => p.id === id), cost = COST[U.v];
  const mug = (id, did) => `<button class="mugb${U.t === id ? ' on' : ''}${did ? ' did' : ''}" data-a="pa-t" data-t="${id}" ${did ? 'disabled' : ''}>${face(v.c, id)}${C.esc(who(id).n)}</button>`;
  const readable = v.files.filter((f) => f.read);
  const tried = U.v === 'chat' && v.clashed.includes(`${U.t}:${U.d}`), ok = U.v === 'chat' ? U.t && U.d && !tried && who(U.t) : list.some((d) => d.t === U.t && !d.did);
  const targets = U.v === 'chat'
    ? `<div class="pa-mugs">${v.people.map((p) => mug(p.id)).join('')}</div><label class="pa-sel">${t`Đưa tờ nào ra?`}<select id="pa-d" data-pad><option value="">${t`Chọn một tờ bạn đọc được`}</option>${readable.map((f) => `<option value="${f.id}" ${U.d === f.id ? 'selected' : ''}>${C.esc(f.t)}</option>`).join('')}</select></label>`
    : list.length ? `<div class="${list.some((d) => !d.n) ? 'pa-mugs' : 'pa-places'}">${list.filter((d) => !d.n).map((d) => mug(d.t, d.did)).join('')}${list.filter((d) => d.n).map((d) => `<button class="pl${U.t === d.t ? ' on' : ''}${d.did ? ' did' : ''}" data-a="pa-t" data-t="${d.t}" ${d.did ? 'disabled' : ''}>${C.esc(d.n)}${d.did ? `<small>${d.say ? C.esc(d.say) : t`Đã làm, giấy tờ đã vào hồ sơ.`}</small>` : ''}</button>`).join('')}</div>${list.filter((d) => !d.n && d.say).map((d) => `<p class="heard">${C.esc(d.say)}</p>`).join('')}` : `<p class="pa-empty">${t`Lúc này chưa có gì để làm kiểu này.`}</p>`;
  return `<div class="pa-dig"><div class="pa-verbs" role="tablist">${Object.entries(VERBS).map(([k, x]) => `<button role="tab" aria-selected="${U.v === k}" class="${U.v === k ? 'on' : ''}" data-a="pa-v" data-v="${k}">${x.n}<small>${t`${COST[k]} giờ`}</small></button>`).join('')}</div><p class="hint">${VERBS[U.v].d}</p>
   <div class="pa-targets">${targets}</div>
   <div class="pa-go">${tried ? `<span>${t`Đã đưa tờ này cho người đó rồi.`}</span>` : v.hours < cost ? `<span>${t`Không đủ giờ cho việc này.`}</span>` : ''}<button class="btn" data-a="pa-dig" ${ok && v.hours >= cost && v.phase === 'play' ? '' : 'disabled'}>${VERBS[U.v].go}, ${t`mất ${cost} giờ`}</button></div></div>`;
}

function repBox(v) {
  const { a, p, sign } = v.rep, full = v.ask.every((q) => a[q.k]) && p.every(Boolean), me = sign.includes(v.me), solo = alone(v);
  const slot = (i) => (p.length === 1 ? t`Chứng cứ` : i ? t`Tờ cho thấy lý do` : t`Tờ bác lời khai của người đó`);
  const row = (h, body) => `<div class="row"><b>${h}</b>${body}</div>`;
  return `<div class="pa-rep"><h2>${v.stage === 2 ? t`BÁO CÁO KẾT THÚC VỤ ÁN` : t`BÁO CÁO CHẶNG ${v.stage + 1}`}</h2>
   ${v.ask.map((q) => row(C.esc(q.q), q.who ? `<div class="ch mugs">${v.people.map((x) => `<button class="${a[q.k] === x.id ? 'on' : ''}" aria-pressed="${a[q.k] === x.id}" data-a="pa-set" data-q="${q.k}" data-v="${x.id}">${face(v.c, x.id)}${C.esc(x.n)}</button>`).join('')}</div>` : `<div class="ch">${q.opts.map(([id, x]) => `<button class="${a[q.k] === id ? 'on' : ''}" aria-pressed="${a[q.k] === id}" data-a="pa-set" data-q="${q.k}" data-v="${id}">${C.esc(x)}</button>`).join('')}</div>`)).join('')}
   ${p.map((d, i) => row(slot(i), `<select id="pa-p${i}" data-paproof="${i}" data-now="${d || ''}" aria-label="${slot(i)}"><option value="">${t`Kẹp một tờ trong hồ sơ`}</option>${v.files.map((f) => `<option value="${f.id}" ${d === f.id ? 'selected' : ''}>${C.esc(f.t)}</option>`).join('')}</select>`)).join('')}
   <div class="sg">${solo ? '' : v.ps.map((x, i) => (x.gone ? '' : `<div><span>${sign.includes(i) ? C.esc(x.name) : ''}</span>${C.esc(x.name)}</div>`)).join('')}<p>${solo ? '' : t`Cần ${v.need} chữ ký. Sửa một mục là mọi chữ ký bị xóa.`} ${v.hours < 8 ? t`Đây là lần nộp cuối, sai là mất vụ án.` : t`Nộp sai mất ${8} giờ.`}</p><button class="btn" data-a="pa-sign" ${full ? '' : 'disabled'}>${me ? t`Rút chữ ký` : solo ? t`Nộp báo cáo` : t`Ký tên`}</button></div></div>`;
}

/* ---------- The end ---------- */
function ending(v) {
  if (v.phase !== 'over') return '';
  const host = C.isHost(), B = C.B;
  if (U.closed) return `<div class="pa-back">${B('pa-show', t`Xem kết quả`, { cls: 'btn' })}</div>`;
  const acts = `<div class="acts">${host ? B('lobby', t`Chọn vụ khác`, { cls: 'btn big' }) + (v.won ? '' : B('again', t`Làm lại vụ này`, { cls: 'ghost' })) : C.waitHost()}${v.won || v.end ? '' : B('pa-reveal', t`Xem lời giải`, { cls: 'ghost' })}${B('pa-hide', t`Đọc lại hồ sơ`, { cls: 'ghost' })}</div>`;
  const why = v.solved ? `<h3>${t`Vì sao không phải những người và những lẽ khác`}</h3>${v.solved.flat().map((q) => `<details><summary>${C.esc(q.q)} <b>${C.esc(q.ok)}</b></summary><ul>${q.no.map(([x, y, docs]) => `<li><b>${C.esc(x)}</b> ${C.esc(y)} <i>${docs.map(C.esc).join(', ')}</i></li>`).join('')}</ul></details>`).join('')}` : '';
  return `<div class="shade"><div class="dlg pa-end" role="dialog" aria-label="${t`Kết thúc ván`}"><h2>${v.won ? t`Vụ án khép lại` : t`Hết giờ`}</h2>
   <p class="res">${v.won ? `${medal(v.medal)}<b>${MEDAL[v.medal < 0 ? 2 : v.medal]}</b> ${t`Còn ${v.hours} giờ, ${v.tries} lần báo cáo sai.`}` : t`Hồ sơ chuyển cho đội khác. Cả đội có thể làm lại từ đầu, hoặc xem lời giải.`}</p>
   ${v.end ? `<div class="how">${v.end.map((x) => `<p>${C.esc(x)}</p>`).join('')}${why}</div>` : ''}${acts}</div></div>`;
}

/* ---------- The whole table ---------- */
const TABS = loc({ hs: 'Hồ sơ##vụ án', ban: 'Bàn chung', ng: 'Vụ án', dt: 'Điều tra', bc: 'Báo cáo' });
const TICON = { hs: '<path d="M3 6h7l2 2h9v11H3z"/>', ban: '<path d="M4 4h7v9H4zM13 8h7v12h-7z"/>', ng: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>', dt: '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>', bc: '<path d="M5 3h10l4 4v14H5zM9 12h6M9 16h6"/>' };
export function view() {
  const { S, netBadge } = C, v = S.view;
  mem(v);
  if (v.phase === 'over' && v.won && !S.eye) remember(v);
  const nen = desk(), log = `<div class="pa-log"><h3>${t`Nhật ký ván`}</h3><ol>${v.log.map((x) => `<li>${C.esc(x)}</li>`).join('')}</ol></div>`;
  const body = small.matches ? phone(v) : wide(v);
  fonts();
  queueMicrotask(after);
  const name = CASES[v.c].n;
  return `<section class="band pa playing${small.matches ? ' small' : ''}" style="${nen ? `--nen:url(${nen})` : ''}"><div class="wrap">
   <div class="status"><b title="${C.tableName(name)}">${name}</b>${steps(v)}${netBadge()}${clock(v)}${moreBtn(t`Nhật ký`)}</div>
   ${body}${moreBox(log)}</div>${ending(v)}</section>`;
}
function wide(v) {
  const box = (h, list, more = '') => `<div class="pa-box"><h3>${h}${more}</h3><div class="pa-fs">${list.map((f) => fileBtn(v, f)).join('') || `<p class="pa-none">${t`Chưa có tờ nào.`}</p>`}</div></div>`;
  const dlg = !U.dlg || v.phase !== 'play' ? '' : `<div class="shade" data-a="pa-bg"><div class="dlg ${U.dlg === 'bc' ? 'pa-paper' : 'pa-dlg'}" role="dialog" aria-label="${TABS[U.dlg]}"><button class="pa-x" data-a="pa-x" aria-label="${t`Đóng`}">×</button>${U.dlg === 'bc' ? repBox(v) : digBox(v)}</div></div>`;
  const solo = alone(v);
  return `<div class="pa-grid"><div class="pa-left">${box(t`Bạn đang giữ`, mineOf(v))}${solo ? '' : box(t`Bàn chung`, tableOf(v), ` <span>${v.table.length}/3</span>`)}${solo ? '' : box(t`Người khác giữ`, theirs(v))}</div>
   <div class="pa-desk" data-n="${U.open.length}">${deskOf(v, U.open)}</div>
   <div class="pa-right">${order(v)}${folk(v)}${squad(v)}</div>
   <div class="pa-act">${['hoi', 'kham', 'tra', 'giam', 'chat'].map((k) => `<button data-a="pa-dlg" data-v="${k}" ${v.phase === 'play' ? '' : 'disabled'}>${VERBS[k].n}<small>${t`${COST[k]} giờ`}</small></button>`).join('')}<button class="go" data-a="pa-rep" ${v.phase === 'play' ? '' : 'disabled'}>${t`Viết báo cáo`}<small>${v.rep.sign.length ? t`${v.rep.sign.length} trong ${v.need} chữ ký` : t`sai thì mất ${8} giờ`}</small></button></div></div>
   <p class="pa-msg" aria-live="polite">${C.esc(v.msg)}</p>${dlg}`;
}
function phone(v) {
  const own = mineOf(v), tab = v.phase === 'over' && (U.tab === 'dt' || U.tab === 'bc') ? 'hs' : U.tab, news = own.filter((f) => !U.seen.has(f.id)).length, tnews = tableOf(v).filter((f) => !U.seen.has(f.id)).length;
  const strip = (list) => `<div class="pa-strip">${list.map((f) => fileBtn(v, f)).join('')}</div>`, at = U.open.at(-1);
  const show = (list) => { const d = list.some((f) => f.id === at) ? at : null; return `<div class="pa-desk" data-n="${d ? 1 : 0}">${deskOf(v, d ? [d] : [])}</div>`; };
  const page = tab === 'hs' ? strip(own) + show(own)
    : tab === 'ban' ? (v.table.length ? strip(tableOf(v)) + show(tableOf(v)) : `<p class="pa-empty">${t`Bàn chung còn trống. Mở một tờ của bạn rồi bấm Đưa lên bàn chung cho cả đội đọc.`}</p>`) + (theirs(v).length ? `<div class="pa-box pa-far"><h3>${t`Người khác giữ`}</h3><div class="pa-fs">${theirs(v).map((f) => fileBtn(v, f)).join('')}</div></div>` : '')
    : tab === 'ng' ? `<div class="pa-page">${order(v)}${folk(v)}${squad(v)}</div>` : tab === 'dt' ? `<div class="pa-page">${digBox(v)}</div>` : `<div class="pa-page pa-paper">${repBox(v)}</div>`;
  const dot = { hs: news, ban: tnews, bc: v.rep.sign.length && !v.rep.sign.includes(v.me) ? v.rep.sign.length : 0 };
  return `<p class="pa-msg" aria-live="polite">${C.esc(v.msg)}</p><div class="pa-main t-${tab}" data-h="${tab}">${page}</div>
   <nav class="pa-tabs">${Object.entries(TABS).filter(([k]) => k !== 'ban' || !alone(v)).map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''} data-a="pa-tab" data-v="${k}" ${v.phase === 'over' && (k === 'dt' || k === 'bc') ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${TICON[k]}</svg>${n}${dot[k] ? `<em>${dot[k]}</em>` : ''}</button>`).join('')}</nav>`;
}
// What somebody chose in a list stays chosen there whatever is drawn over it: say again what the report says now.
function after() {
  for (const s of document.querySelectorAll('[data-paproof]')) if (s.value !== s.dataset.now) s.value = s.dataset.now;
  const d = document.querySelector('[data-pad]');
  if (d && U && d.value !== (U.d || '')) d.value = U.d || '';
  if (U) save();
}
function remember(v) {
  const all = solved(), rank = (m) => (m == null ? 9 : m < 0 ? 2 : m);
  if (rank(v.medal) >= rank(all[v.c])) return;
  try { localStorage.setItem('bc-pa-xong', JSON.stringify({ ...all, [v.c]: rank(v.medal) })); } catch {}
}

/* ---------- Clicks ---------- */
export function click(a, b, e) {
  const { S, act, render, toast } = C, v = S.view, { id, v: val, t: who } = b.dataset;
  if (!v || !U) return;
  switch (a) {
    case 'pa-file': {
      const f = v.files.find((x) => x.id === id);
      if (!f?.read) return f && toast(t`${v.ps[f.who].name} đang giữ tờ này. Nhờ ${v.ps[f.who].name} đọc cho nghe, hoặc đưa lên bàn chung.`);
      const max = small.matches ? 1 : 2;
      U.shut = false;
      if (!small.matches && U.open.includes(id)) (U.open = U.open.filter((x) => x !== id)), (U.shut = true);
      else U.open = [...U.open.filter((x) => x !== id), id].slice(-max);
      return render();
    }
    case 'pa-shut': U.open = U.open.filter((x) => x !== id); U.shut = true; return render();
    case 'pa-put': return act({ k: 'put', d: id });
    case 'pa-mark': {
      if (getSelection()?.toString()) return; // they were copying a line
      const { l } = b.dataset;
      U.marks.has(l) ? U.marks.delete(l) : U.marks.add(l);
      return render();
    }
    case 'pa-tab': U.tab = val; return render();
    case 'pa-dlg': Object.assign(U, { dlg: 'dt', v: val, t: null }); return render();
    case 'pa-ask': Object.assign(U, { dlg: 'dt', tab: small.matches ? 'dt' : U.tab, v: v.digs.some((d) => d.v === 'hoi' && d.t === who && !d.did) ? 'hoi' : 'chat', t: who }); return v.phase === 'play' && render();
    case 'pa-rep': U.dlg = 'bc'; return render();
    case 'pa-x': U.dlg = null; return render();
    case 'pa-bg': return e?.target === b ? ((U.dlg = null), render()) : undefined;
    case 'pa-v': Object.assign(U, { v: val, t: val === 'chat' && v.people.some((p) => p.id === U.t) ? U.t : null }); return render();
    case 'pa-t': U.t = who; return render();
    case 'pa-dig': {
      act({ k: 'dig', v: U.v, t: U.t, ...(U.v === 'chat' && { d: U.d }) });
      const quiet = v.digs.some((d) => d.v === U.v && d.t === U.t && d.say);
      Object.assign(U, { t: null, ...(!quiet && { dlg: null }) });
      return render();
    }
    case 'pa-hint': return act({ k: 'hint' });
    case 'pa-set': return act({ k: 'set', q: b.dataset.q, v: val });
    case 'pa-sign': return act({ k: 'sign', rev: v.rep.rev });
    case 'pa-reveal': return act({ k: 'reveal' });
    case 'pa-hide': U.closed = true; return render();
    case 'pa-show': U.closed = false; return render();
  }
}
