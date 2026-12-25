// Coup client: lobby options, the table view and its clicks. app.js passes its helpers in init().
// Effects live in coup-fx.js, pictures in coup-art.js, texts of characters and actions in coup-cards.js.
// The others sit round the table; you, your cards and your buttons are the dock below it.
import { around, seatVars, tableVars, moreBtn, moreBox } from './seats.js';
import { ROLES, ACTS, SIDES } from './coup-cards.js';
import { cardFace, backFace, sign, sideSign, coin } from './coup-art.js';
import { playFx } from './coup-fx.js';
import { turnOrder } from './turns.js';
import { explain, holdHint } from './reader.js';
import { t, loc, getLang } from './i18n.js';
import { setText } from './patch.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }

export function init(ctx) {
  C = ctx;
  const css = new URL('./coup.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
  setInterval(clocks, 250);
}

export const meta = loc({ n: 'Cuộc Chiến Vương Quyền', cls: 'co', sub: '2–10 người · nói dối về lá bài của mình, và bắt bài người khác · chơi cùng bạn bè và máy' }, ['n', 'sub']);

/* ---------- Lobby ---------- */
export const PACKS = loc([
  { k: 'reform', n: 'Reformation', d: 'Hai phe Loyalist và Reformist: không được đụng tới người cùng phe. Thêm Conversion để đổi phe và Embezzle để lấy quỹ chung. Hợp với bàn từ 5 người.' },
  { k: 'inq', n: 'Inquisitor', d: 'Inquisitor thay Ambassador: đổi 1 lá, hoặc Examine để xem một lá của đối thủ và bắt họ đổi.' },
], ['d']);
// The game in a few sentences; the ranked page shows them as well (rank-rules.js).
export const rules = () => [
  t`Mỗi người có 2 lá úp và 2 xu. Mất cả 2 lá là bị loại. Người cuối cùng còn bài thắng.`,
  t`Tới lượt, chọn một hành động. Bạn được nhận mình là bất kỳ nhân vật nào, có lá đó hay không cũng được.`,
  t`Ai nghi thì Challenge. Bên sai mất 1 lá.`,
  t`Có 7 xu thì dùng Coup được, từ 10 xu thì bắt buộc.`,
];
export function opts(R, host) {
  const o = R.opts, dis = host ? '' : 'disabled';
  const seg = (key, vals, lab) => `<div class="seg" role="group" aria-label="${lab}">${vals.map((k) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${k}</button>`).join('')}</div>`;
  const bots = Math.max(0, o.seats - R.players.length);
  const tg = (k, n, d) => `<label class="chk"><input type="checkbox" id="opt-${k}" ${o[k] ? 'checked' : ''} ${dis}><span><b>${n}</b><small class="hint" style="display:block">${d}</small></span></label>`;
  return `<p>${t`Số người quanh bàn`}</p>${seg('seats', [2, 3, 4, 5, 6, 7, 8, 9, 10], t('Số người quanh bàn'))}
   <p class="hint">${bots ? t`Máy sẽ ngồi vào ${bots} ghế trống.` : t('Đủ người, không cần máy.')}</p>
   <p>${t`Số giây để Challenge hoặc Block`}</p>${seg('react', [5, 8, 12], t('Số giây để Challenge hoặc Block'))}
   <h3 style="margin-top:18px">${t`Bản mở rộng`}</h3>
   ${PACKS.map((x) => tg(x.k, x.n, x.d)).join('')}
   <ol class="rules">${rules().map((x) => `<li>${x}</li>`).join('')}</ol>`;
}

/* ---------- Helpers ---------- */
const nameOf = (v, i) => `<b>${C.esc(v.ps[i]?.name ?? '')}</b>`;
const roleName = (k) => `<b class="rn r-${k}">${sign(k)}${ROLES[k].n}</b>`;
const holds = (v, k) => v.hand.some((c) => c.k === k);
const claims = (v, a) => (ACTS[a].as === 'ambassador' ? v.roles[3] : ACTS[a].as); // the Inquisitor may have the Ambassador's place
const left = (until) => Math.max(0, until - (Date.now() + C.S.skew));
const timer = (until, total) => `<span class="co-bar" style="--t:${total}ms;--gone:${Math.min(0, left(until) - total)}ms"><i></i><span data-cot="${until}">${Math.ceil(left(until) / 1000)}</span></span>`;
function clocks() {
  for (const el of document.querySelectorAll('[data-cot]')) {
    const ms = left(+el.dataset.cot), late = el.dataset.late && ms > +el.dataset.late;
    setText(el, late ? '' : Math.ceil(ms / 1000));
  }
}

/* ---------- Seats ---------- */
// Four others or more crowd an arc: one or two sit on each side and the rest along the top (--bx, --by). From eight players
// on (.crowd) they get smaller as well.
const CROWD = 8, BOX = 5;
function boxVars(k, n) {
  if (n === 5) return `;--bx:${[-1, -0.4, 0.4, 1][k - 1]};--by:${k % 3 === 1 ? 0.4 : -1}`;
  const top = n - 5, j = k - 3; // k runs clockwise from your left: up the left side, over the top, down the right
  const [x, y] = k <= 2 ? [-1, k === 1 ? 1 : 0.06] : j < top ? [top > 1 ? -1 + (2 * j) / (top - 1) : 0, -1] : [1, j === top ? 0.06 : 1];
  return `;--bx:${x.toFixed(3)};--by:${y}`;
}
// Two places for cards: face down, or face up once lost. After the game everybody's cards are shown.
const minis = (p) => [...(p.cards ? p.cards.map((k) => cardFace(k, '', 'tiny won', 'span')) : Array.from({ length: p.n }, () => backFace('', 'tiny'))), ...p.lost.map((k) => cardFace(k, '', 'tiny lost', 'span'))].join('');
function marks(v, j) {
  const p = v.ps[j], seen = v.seen[j];
  return `${seen ? `<i class="co-seen" title="${t`Bạn đã xem lá này bằng Examine`}">${sign(seen)}</i>` : ''}${p.said.map((k) => `<i title="${t`Đã nhận là ${ROLES[k].n}`}">${sign(k)}</i>`).join('')}`;
}
function seat(v, j, k, n, tgs, T) {
  const p = v.ps[j], target = tgs?.includes(j), r = v.react, on = v.phase === 'play' && v.turn === j;
  const cls = ['cos', p.alive ? '' : 'dead', on ? 'turn' : '', v.ask?.who === j || r?.left.includes(j) ? 'asked' : '', target ? 'tgt' : '', (r ? r.t : v.ask?.t) === j ? 'hit' : '', p.side != null && p.alive ? 's-' + SIDES[p.side].k : ''].filter(Boolean).join(' ');
  const said = marks(v, j);
  return `<div class="${cls}" data-seat="${j}" style="${seatVars(k, n)}${n >= BOX ? boxVars(k, n) : ''}" ${target ? `data-a="co-tgt" data-i="${j}"` : ''} data-info="co:seat:${j}">${T.tag(j)}
    <span class="co-nm">${p.side != null && p.alive ? sideSign(p.side) : ''}<b>${C.esc(p.name)}</b></span>
    <span class="co-row"><span class="co-cards">${minis(p)}</span>${p.alive ? `<span class="co-money" title="${t`${p.coins} xu`}">${coin}<b>${p.coins}</b></span>` : `<small>${t`Bị loại`}</small>`}</span>
    ${said ? `<span class="co-said">${said}</span>` : ''}
    ${target ? `<button class="co-aim" data-a="co-tgt" data-i="${j}">${t`Chọn ${C.esc(p.name)}`}</button>` : ''}
  </div>`;
}

/* ---------- Reading a card, an action, a side (reader.js) ---------- */
const ABOUT = {
  role: (k) => ROLES[k] && { pic: cardFace(k, '', '', 'span'), name: ROLES[k].n, sub: getLang() === 'vi' ? ROLES[k].vi : '', text: ROLES[k].d },
  act: (k) => {
    const A = ACTS[k], as = A?.as, n = (r) => `<b>${ROLES[r].n}</b>`;
    return A && { pic: as ? cardFace(as, '', '', 'span') : `<span class="rd-coin">${coin}</span>`, name: A.n, sub: A.s, text: `<p>${A.d}</p>${as ? `<p>${t`Muốn làm thì phải nhận mình có ${n(as)}. Ai không tin thì Challenge: nói dối mà bị bắt là mất 1 lá, nói thật thì người bắt mất 1 lá.`}</p>` : ''}` };
  },
  side: (s) => SIDES[s] && { pic: `<span class="rd-coin">${sideSign(s)}</span>`, name: SIDES[s].n, sub: 'Reformation', text: t`Còn người của cả hai phe thì không được Coup, Assassinate, Steal hay chặn Foreign Aid của người cùng phe.` },
  seat: (j) => {
    const v = C.S.view, p = v?.ps?.[j];
    if (!p) return null;
    const said = p.said.length ? t`Đã nhận là: ${p.said.map((k) => ROLES[k].n).join(', ')}.` : t`Chưa nhận là nhân vật nào.`;
    return [
      { pic: `<span class="rd-coin">${coin}</span>`, name: C.esc(p.name), sub: p.alive ? t`${p.n} lá úp · ${p.coins} xu` : t`Bị loại`, text: p.alive ? said : '' },
      p.side != null && p.alive && ABOUT.side(p.side), ...p.lost.map((k) => ({ ...ABOUT.role(k), sub: t`Lá đã mất` })),
    ];
  },
};
explain('co', (kind, k) => ABOUT[kind]?.(k));

/* ---------- The middle: what is being claimed ---------- */
function middle(v) {
  const piles = `<div class="co-piles"><span class="co-court">${backFace('', 'tiny')}<small>${t`Court: ${v.deck} lá`}</small></span>${v.o.reform ? `<span class="co-fund">${coin}<b>${v.reserve}</b><small>Treasury Reserve</small></span>` : ''}</div>`;
  return `<div class="co-mid">${piles}${claim(v)}</div>`;
}
// In the middle of the table; on an upright phone it lies right above your buttons instead (coup.css).
function claim(v) {
  const r = v.react;
  if (!r) return '';
  const A = ACTS[r.a];
  const what = r.stage === 'block' ? t`${nameOf(v, r.by)} Block bằng ${roleName(r.as)}` : r.as ? t`${nameOf(v, r.who)} nhận là ${roleName(r.as)}` : A.no ? t`${nameOf(v, r.who)} nói mình không có ${roleName(A.no)}` : t`${nameOf(v, r.who)} xin ${`<b>${A.n}</b>`}`;
  const aim = r.stage === 'block' ? t`chặn ${A.n} của ${nameOf(v, r.who)}` : r.t != null ? `${A.n} → ${nameOf(v, r.t)}` : `${A.n}: ${A.s}`;
  const k = r.as || A.no;
  return `<div class="co-claim${k ? ' r-' + k : ''}${r.stage === 'block' ? ' block' : ''}" role="status">${r.as ? cardFace(r.as, '', 'sm', 'span') : ''}<div><p>${what}</p><small>${aim}</small>${timer(r.until, r.total)}</div></div>`;
}

/* ---------- Your buttons ---------- */
const truth = (real) => `<em class="${real ? 'real' : 'lie'}">${real ? t`thật` : t`nói dối`}</em>`;
// Everything you can do this turn. A claim tells you, and only you, whether it would be true.
function actions(v) {
  return `<div class="co-acts" data-n="${v.acts.length}">${v.acts.map((a) => {
    const A = ACTS[a], as = claims(v, a), k = as || A.no, ok = !!v.can[a], real = as ? holds(v, as) : A.no ? !holds(v, A.no) : null;
    return `<button class="co-act${k ? ' r-' + k : ''}${ok ? '' : ' off'}${a === 'coup' ? ' coup' : ''}" data-a="co-act" data-v="${a}" data-info="co:act:${a}" ${ok ? '' : 'aria-disabled="true"'} title="${A.d}">${as ? sign(as) : a === 'coup' ? sign('assassin') : coin}<span><b>${A.n}</b><small>${A.s}</small></span>${real == null ? '' : truth(real)}</button>`;
  }).join('')}</div>`;
}
function reactButtons(v) {
  const { B } = C, r = v.react, out = [];
  if (r.chal) out.push(B('co-chal', 'Challenge!', { cls: 'btn co-chal' }));
  for (const k of r.block) out.push(`<button class="btn co-block r-${k}" data-a="co-block" data-v="${k}" data-info="co:role:${k}">${sign(k)}Block: ${ROLES[k].n}${truth(holds(v, k))}</button>`);
  out.push(B('co-pass', t('Bỏ qua'), { cls: 'ghost co-pass' }));
  return `<div class="ctl co-react">${out.join('')}</div>`;
}
const WAIT = loc({ lose: 'chọn lá phải lật', swap: 'đang chọn bài giữ lại', show: 'chọn lá cho xem', judge: 'đang xem bài' });
function choiceBox(v, U) {
  const c = v.choice, a = v.ask, { B } = C;
  const box = (q, body) => `<div class="co-ask" role="dialog" aria-label="${t`Đến phiên bạn chọn`}"><p>${q}</p>${body}${timer(a.until, a.total)}</div>`;
  const row = (cards, on = () => false) => `<div class="co-pick${cards.length > 3 ? ' many' : ''}">${cards.map((x) => cardFace(x.k, `data-a="co-card" data-id="${x.id}"`, 'md' + (on(x) ? ' sel' : ''))).join('')}</div>${holdHint()}`;
  switch (c.k) {
    case 'lose': return box(t('Bạn mất một lá: chọn lá để lật lên.'), row(v.hand));
    case 'show': return box(t`Chọn một lá cho ${nameOf(v, a.to)} xem.`, row(v.hand));
    case 'swap': {
      const on = U.keep || [];
      return box(t`Chọn ${c.keep} lá để giữ, các lá còn lại về Court.`, `${row(c.cards, (x) => on.includes(x.id))}<div class="ctl">${B('co-keep', t`Giữ ${on.length}/${c.keep} lá`, { dis: on.length !== c.keep })}</div>`);
    }
    case 'judge': return box(t`Lá của ${nameOf(v, a.t)}. Chỉ mình bạn thấy.`, `<div class="co-pick">${cardFace(c.card, 'tabindex="-1"', 'md', 'span')}</div><div class="ctl">${B('co-judge', t('Trả lại lá này'), { cls: 'ghost', data: 'data-v=""' })}${B('co-judge', t('Bắt đổi lá khác'), { data: 'data-v="1"' })}</div>`);
  }
  return '';
}

/* ---------- The whole table ---------- */
export function view() {
  const { S, esc, B, isHost, netBadge } = C;
  const v = S.view, me = v.me >= 0 ? v.me : 0, others = around(v, me), n = others.length + 1, P = v.ps[me], r = v.react;
  const U = (S.ui.co ||= {});
  const asked = v.ask ? `${v.ask.k}:${v.ask.until}` : '';
  if (U.asked !== asked) Object.assign(U, { asked, keep: null });
  if (!v.myTurn || !v.can[U.a]) U.a = null;
  const tgs = U.a ? v.can[U.a] : null;

  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, 1, (i) => v.ps[i].alive);
  const seats = others.map((j, k) => seat(v, j, k + 1, n, tgs, T)).join('');

  let now = '';
  if (v.phase === 'play' && !r) {
    if (v.ask && !v.choice) now = t`Đang chờ ${nameOf(v, v.ask.who)}: ${WAIT[v.ask.k]}…`;
    else if (v.myTurn) now = `<span class="mehint">${t('Đến lượt bạn.')}</span>`;
    else if (!v.ask) now = `<span class="whose">${t`Lượt của ${nameOf(v, v.turn)}…`}</span>`;
  }

  let ctl = '';
  if (v.phase === 'play' && !v.choice) {
    if (r) ctl = r.asked ? reactButtons(v) : `<p class="co-wait">${r.mine === 'block' ? t('Bạn sẽ Block. Chờ xem có ai Challenge trước không…') : r.who === v.me && r.stage === 'claim' ? t('Chờ cả bàn trả lời…') : t`Chờ ${r.left.length} người trả lời…`}</p>`;
    else if (tgs) {
      const label = (i) => (i === me ? t`Tôi (1 xu)` : esc(v.ps[i].name));
      ctl = `<div class="co-aims"><p><b>${ACTS[U.a].n}</b>: ${U.a === 'conv' ? t`đổi phe của ai?` : t`nhắm vào ai?`}</p><div class="ctl">${tgs.map((i) => B('co-tgt', label(i), { data: `data-i="${i}"` })).join('')}${B('co-cancel', t('Chọn lại'), { cls: 'ghost' })}</div></div>`;
    } else if (v.myTurn) ctl = actions(v) + `<span class="co-idle" data-cot="${v.until}" data-late="20000"></span>`;
    else if (v.me >= 0 && !P.alive) ctl = `<p class="co-wait">${t`Bạn đã bị loại. Ở lại xem ván kết thúc nhé.`}</p>`;
  }

  let over = '';
  if (v.phase === 'over') {
    const host = isHost(), won = v.winner === v.me, w = v.ps[v.winner];
    over = U.closed
      ? `<div class="ctl" style="margin-top:12px">${B('co-open', t('Xem kết quả'), { cls: 'btn' })}${host ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`
      : `<div class="shade"><div class="dlg co-over" role="dialog" aria-label="${t`Kết thúc ván`}"><div class="co-pick">${w.cards.map((k) => cardFace(k, 'tabindex="-1"', 'md', 'span')).join('')}</div><h2>${won ? t('Bạn thắng!') : t`${esc(w.name)} thắng!`}</h2><p>${t`Những người còn lại đã mất hết thế lực trong triều.`}</p>
        <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('co-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
  }

  const gone = (k) => v.ps.reduce((a, p) => a + p.lost.filter((x) => x === k).length, 0);
  const mine = v.me >= 0 ? `<div class="co-me${v.myTurn ? ' turn' : ''}${(r ? r.t : v.ask?.t) === v.me ? ' hit' : ''}${P.side != null && P.alive ? ' s-' + SIDES[P.side].k : ''}" data-seat="${v.me}">${T.tag(v.me, true)}
     <div class="co-hand" aria-label="${t`Bài của bạn`}">${v.hand.map((c) => cardFace(c.k, 'tabindex="-1"', '', 'span')).join('')}${P.lost.map((k) => cardFace(k, 'tabindex="-1"', 'lost', 'span')).join('')}</div>
     <div class="co-mine"><span class="co-money">${coin}<b>${P.coins}</b></span>${P.side != null ? `<span class="co-sidename">${sideSign(P.side)}${SIDES[P.side].n}</span>` : ''}${P.said.length ? `<span class="co-said">${marks(v, v.me)}</span>` : ''}</div>
    </div>` : '';

  queueMicrotask(() => after(v));
  return `<section class="band co playing${n >= CROWD ? ' crowded' : ''}"><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b><span>${t`Còn ${v.ps.filter((p) => p.alive).length}/${n} người · Court ${v.deck} lá`}${v.o.reform ? ` · ${t`quỹ ${v.reserve} xu`}` : ''}</span>${netBadge()}${moreBtn(t`Thông tin`)}</div>
   <p class="msg co-msg" aria-live="polite">${esc(v.msg)} ${now}</p>
   <div class="co-table${n >= BOX ? ' box' : ''}${n >= CROWD ? ' crowd' : ''}" data-n="${n}" style="${tableVars(n)}"><div class="co-felt" aria-hidden="true">${T.flow}</div>${middle(v)}${seats}</div>
   <div class="co-dock">${mine}<div class="co-ctl">${claim(v)}${ctl}</div></div>
   ${over}
   ${moreBox(`<div class="co-cols"><div class="co-log" tabindex="0" aria-label="${t`Nhật ký ván`}"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div><ul class="co-roles">${v.roles.map((k) => `<li data-info="co:role:${k}">${roleName(k)}<span>${ROLES[k].d}</span><small>${t`đã lật ${gone(k)}/${v.copies}`}</small></li>`).join('')}</ul></div>`)}
  </div>${v.choice ? choiceBox(v, U) : ''}</section>`;
}

function after(v) {
  if (C.S.view !== v || !document.querySelector('.co-table')) return;
  playFx(v, C.S.room.code);
}

/* ---------- Clicks ---------- */
export function click(a, b) {
  const { S, act, toast, render } = C, v = S.view;
  if (!v) return;
  const U = (S.ui.co ||= {});
  const id = b.dataset.id != null ? +b.dataset.id : null, i = b.dataset.i != null ? +b.dataset.i : null, val = b.dataset.v;
  // Answers name the window they are meant for, so a late press cannot answer the next one.
  const say = (x) => v.react && act({ ...x, n: v.react.until });
  switch (a) {
    case 'co-act':
      if (!v.can[val]) return v.why[val] ? toast(v.why[val]) : null;
      if (!ACTS[val].t) return act({ k: 'do', a: val });
      U.a = val;
      return render();
    case 'co-tgt': {
      const what = U.a;
      if (!what) return;
      U.a = null;
      render();
      return act({ k: 'do', a: what, t: i });
    }
    case 'co-cancel': U.a = null; return render();
    case 'co-chal': return say({ k: 'chal' });
    case 'co-block': return say({ k: 'block', as: val });
    case 'co-pass': return say({ k: 'pass' });
    case 'co-card': {
      if (v.choice?.k !== 'swap') return v.choice && act({ k: v.choice.k, id });
      const on = (U.keep ||= []), at = on.indexOf(id);
      if (at >= 0) on.splice(at, 1);
      else {
        if (on.length >= v.choice.keep) on.shift(); // the one picked first makes room
        on.push(id);
      }
      return render();
    }
    case 'co-keep': return act({ k: 'swap', ids: U.keep });
    case 'co-judge': return act({ k: 'judge', swap: !!val });
    case 'co-close': U.closed = true; return render();
    case 'co-open': U.closed = false; return render();
  }
}
