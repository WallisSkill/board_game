// Đừng Vào Đó (Don't Go In There) client: lobby options, the table view and its clicks. app.js passes its helpers in init().
// Texts of cards and rooms are in dung-vao-data.js, pictures in dung-vao-art.js, and what moves in dung-vao-fx.js: until that
// has come to rest nothing is asked. The others sit in a row, the three rooms lie in the middle, and what you have taken, your
// tokens and your buttons are the dock below.
import { around, moreBtn, moreBox } from './seats.js';
import { KINDS, ROOMS, FOE, DECK, diceOf } from './dung-vao-data.js';
import { cardFace, backFace, roomPic, kindPic, foeIcon, friend, die, lamp, skull, table } from './dung-vao-art.js';
import { playFx, resting } from './dung-vao-fx.js';
import { turnOrder } from './turns.js';
import { explain, holdHint } from './reader.js';
import { t, loc } from './i18n.js';
import { setText } from './patch.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }

export function init(ctx) {
  C = ctx;
  const css = new URL('./dung-vao.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
  setInterval(clocks, 250);
}

export const meta = loc({ n: 'Đừng Vào Đó', cls: 'dv', sub: '2–5 người · vào nhà ma lấy bài nguyền, đi càng sâu càng được chọn trước và càng dễ bị ma bám · chơi cùng bạn bè và máy' }, ['n', 'sub']);

/* ---------- Lobby ---------- */
// The ladders beside the plain one (rank-rules.js); the choices in the lobby are HOUSE and MORE.
export const PACKS = loc([
  { k: 'back', n: 'Lâu Đài Dracula', d: 'Chơi riêng lâu đài: 12 loại bài và 12 phòng của Don’t Go Back There, thêm 5 loại của bản giới hạn. Dơi thay cho Ma.' },
  { k: 'all', n: 'Trộn Tất Cả', d: 'Nhà ma và lâu đài nhập làm một, có đủ 35 loại bài và 18 phòng. Phải canh cả Ma lẫn Dơi.' },
], ['n', 'd']);
const HOUSE = loc([
  { k: 'no', n: 'Nhà Ma', d: 'Bản gốc: 12 loại bài, 6 phòng, xúc xắc Ma.' },
  { k: 'only', n: 'Lâu Đài Dracula', d: 'Bản mở rộng Don’t Go Back There chơi riêng: 12 loại bài mới, 12 phòng mới, xúc xắc Dơi.' },
  { k: 'mix', n: 'Cả hai', d: 'Trộn hai nhà: 18 phòng, vừa có Ma vừa có Dơi. Ai nhiều Ma nhất bị phạt, ai nhiều Dơi nhất cũng bị phạt.' },
], ['n', 'd']);
const MORE = loc([
  { k: 'le', n: 'Bản giới hạn của Nhà Ma', d: 'Thêm 5 loại bài: Chân Nến, Đèn Bí Ngô, Quạ, Đầu Lâu, Vạc Phù Thủy.', not: 'only' },
  { k: 'ouija', n: 'Bảng Cầu Cơ', d: 'Thêm 1 loại bài tặng kèm: gom đủ cặp thì khử, dư một lá thì nhận 3 Ma.', not: 'only' },
  { k: 'le2', n: 'Bản giới hạn của Lâu Đài', d: 'Thêm 5 loại bài: Chén Máu, Thánh Giá, Tỏi, Thư Mời, Chìa Khóa.', not: 'no' },
], ['n', 'd']);
// The game in a few sentences; the ranked page shows them as well (rank-rules.js).
export const rules = (o = {}) => [
  t`Tới lượt, cho một người bạn vào một ô trống. Ô trên được chọn bài trước, ô dưới có nhiều đèn pin hơn.`,
  o.back === 'only' ? t`Phòng đủ 3 người thì gieo xúc xắc. Ra bao nhiêu Dơi thì mỗi người nhận bấy nhiêu, trừ đi số đèn pin của mình.` : o.back === 'mix' ? t`Phòng đủ 3 người thì gieo xúc xắc. Ra bao nhiêu Ma và Dơi thì mỗi người nhận bấy nhiêu, mỗi đèn pin của mình chặn được một con.` : t`Phòng đủ 3 người thì gieo xúc xắc. Ra bao nhiêu Ma thì mỗi người nhận bấy nhiêu, trừ đi số đèn pin của mình.`,
  t`Rồi từng người lấy một lá bài. Lá nào cũng có điểm lời nguyền, gom khéo thì khử được.`,
  o.back === 'only' ? t`Hết bài, ai nhiều Dơi nhất bị cộng nửa số Dơi vào điểm. Ai ít điểm nhất thắng.` : o.back === 'mix' ? t`Hết bài, ai nhiều Ma nhất và ai nhiều Dơi nhất bị cộng nửa số đó vào điểm. Ai ít điểm nhất thắng.` : t`Hết bài, ai nhiều Ma nhất bị cộng nửa số Ma vào điểm. Ai ít điểm nhất thắng.`,
];
export function opts(R, host) {
  const o = R.opts, dis = host ? '' : 'disabled', n = Math.max(2, o.seats);
  const seg = (key, vals, lab) => `<div class="seg" role="group" aria-label="${lab}">${vals.map(([k, n]) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${n}</button>`).join('')}</div>`;
  const tg = (k, n, d, off = false) => `<label class="chk${off ? ' off' : ''}"><input type="checkbox" id="opt-${k}" ${o[k] ? 'checked' : ''} ${off ? 'disabled' : dis}><span><b>${n}</b><small class="hint" style="display:block">${d}</small></span></label>`;
  const bots = Math.max(0, o.seats - R.players.length), [kinds, out] = DECK[n];
  return `<div class="dv-opts"><div><p>${t`Số người quanh bàn`}</p>${seg('seats', [2, 3, 4, 5].map((k) => [k, k]), t`Số người quanh bàn`)}
   <p class="hint">${bots ? t`Máy sẽ ngồi vào ${bots} ghế trống.` : t`Đủ người, không cần máy.`}</p>
   <p>${t`Vào nhà nào`}</p>${seg('back', HOUSE.map((x) => [x.k, x.n]), t`Vào nhà nào`)}
   <p class="hint">${HOUSE.find((x) => x.k === o.back).d}</p></div>
   <div><h3>${t`Bản mở rộng`}</h3>
   ${MORE.map((x) => tg(x.k, x.n, x.d + (o.back === x.not ? ` <em>${x.not === 'no' ? t`Cần có Lâu Đài.` : t`Cần có Nhà Ma.`}</em>` : ''), o.back === x.not)).join('')}
   ${tg('even', t`Chia loại bài cân bằng`, t`Mỗi ván rút ${kinds} loại, có loại bỏ bớt, loại nhận thêm và loại chạm tới người khác, như nhà thiết kế khuyên. Tắt thì rút bừa.`)}</div></div>
   <p class="hint">${t`Ván ${n} người: ${kinds} loại bài, mỗi loại 8 lá, bỏ ra ${out} lá không ai biết.`}</p>
   <ol class="rules">${rules(o).map((x) => `<li>${x}</li>`).join('')}</ol>`;
}

/* ---------- Helpers ---------- */
const nameOf = (v, i) => `<b>${C.esc(v.ps[i]?.name ?? '')}</b>`;
const left = (until) => Math.max(0, until - (Date.now() + C.S.skew));
const timer = (until, total) => `<span class="dv-bar" style="--t:${total}ms;--gone:${Math.min(0, left(until) - total)}ms"><i></i><span data-dvt="${until}">${Math.ceil(left(until) / 1000)}</span></span>`;
function clocks() {
  for (const el of document.querySelectorAll('[data-dvt]')) {
    const ms = left(+el.dataset.dvt), late = el.dataset.late && ms > +el.dataset.late;
    setText(el, late ? '' : Math.ceil(ms / 1000));
  }
}
const foeName = (f) => (f === 'g' ? t`Ma` : t`Dơi`);
const kindOf = (c) => c.as || c.k;
const lies = (p) => p.cards.filter((c) => !c.off);
const points = (list) => list.reduce((a, c) => a + c.v, 0);

// What lies in front of somebody, one heap for every kind.
function heaps(p) {
  const by = new Map();
  for (const c of lies(p)) by.set(kindOf(c), [...(by.get(kindOf(c)) || []), c]);
  return [...by];
}
// How far a heap is from what it waits for, in as few signs as possible.
function goal(k, list) {
  const free = list.filter((c) => !c.set).length, { need } = KINDS[k];
  if (k === 'clock') return `${points(list)}/8`;
  if (k === 'doll') return `${points(list)}/6`;
  if (k === 'skull') return `${points(list)}/11`;
  if (k === 'pumpkin') return `${list.length}/3`;
  if (k === 'garlic') return `×${list.filter((c) => !c.spent).length}`;
  return need ? `${free}/${need}` : '';
}
const heap = (k, list, j, cls = '') => {
  const g = goal(k, list);
  return `<span class="dv-heap f-${FOE[KINDS[k].set]} ${cls}" data-info="dv:heap:${j}:${k}"><i class="pic">${kindPic(k)}</i><span class="vs">${list.map((c) => `<i class="${c.set ? 'set' : ''}${c.spent ? ' spent' : ''}${c.as ? ' box' : ''}">${c.v}</i>`).join('')}</span>${g ? `<em>${g}</em>` : ''}<b>${KINDS[k].n}</b></span>`;
};

/* ---------- Reading a card, a room, a heap (reader.js) ---------- */
const cardAbout = (k, v) => ({ pic: cardFace({ k, v: +v || 0 }, 'tabindex="-1"', 'lg', 'span'), name: KINDS[k].n, sub: v ? t`${+v} điểm lời nguyền · ${diceOf(+v)} xúc xắc ${foeName(FOE[KINDS[k].set])}` : '', text: KINDS[k].d });
const ABOUT = {
  card: (k, v) => KINDS[k] && cardAbout(k, v),
  room: (id) => ROOMS[id] && { pic: `<span class="dv-rd">${roomPic(id)}</span>`, name: ROOMS[id].n, text: ROOMS[id].d },
  heap: (j, k) => {
    const p = C.S.view?.ps?.[j], list = p && lies(p).filter((c) => kindOf(c) === k);
    if (!list?.length) return null;
    return { ...cardAbout(k, ''), sub: t`${C.esc(p.name)} có ${list.length} lá, ${points(list)} điểm: ${list.map((c) => c.v + (c.as ? ` (${KINDS[c.k].n})` : c.spent ? ` (${t`đã dùng`})` : '')).join(', ')}` };
  },
  seat: (j) => {
    const p = C.S.view?.ps?.[j];
    if (!p) return null;
    const off = p.cards.length - lies(p).length;
    return [{ pic: friend(j, '', 'huge'), name: C.esc(p.name), sub: t`${points(lies(p))} điểm đang ngửa · đã khử ${off} lá`, text: p.tok ? '' : t`Số Ma và Dơi của người khác giấu sau tấm chắn.` }, ...heaps(p).map(([k]) => ABOUT.heap(j, k))];
  },
};
explain('dv', (kind, k) => ABOUT[kind]?.(...k.split(':')));

/* ---------- Seats ---------- */
function seat(v, j, T) {
  const p = v.ps[j], off = p.cards.length - lies(p).length, on = v.phase === 'play' && !v.ask && v.turn === j;
  const can = v.choice?.k === 'invite' && v.choice.can.includes(j) && !resting();
  return `<div class="dvs${on ? ' turn' : ''}${v.ask?.who === j ? ' asked' : ''}${can ? ' can' : ''}" data-seat="${j}" data-info="dv:seat:${j}" ${can ? `data-a="dv-go" data-x='{"t":${j}}'` : ''}>${T.tag(j)}${friend(j)}
   <span class="dv-nm"><b>${C.esc(p.name)}</b></span><span class="dv-sum" title="${t`Điểm đang ngửa`}">${skull}${points(lies(p))}</span>
   <span class="dv-heaps">${heaps(p).map(([k, list]) => heap(k, list, j)).join('') || `<small>${t`chưa có bài`}</small>`}${off ? `<small class="off" title="${t`Bài đã khử`}">✕${off}</small>` : ''}</span></div>`;
}

/* ---------- The rooms ---------- */
function roomBox(v, r) {
  const R = v.rooms[r], K = ROOMS[R.id], c = resting() ? null : v.choice, here = c && v.ask.r === r;
  if (R.gone) return `<div class="dv-room gone" data-sq="${r}"><p>${t`Cửa đã đóng`}</p></div>`;
  const pickable = (x) => here && (c.k === 'take' || c.k === 'yard') && c.can.includes(x);
  const cards = R.cards.map((x, i) => (!x ? '<span class="dv-slot"></span>' : pickable(i) ? (x.k ? cardFace(x, `data-a="dv-go" data-x='{"c":${i}}'`, 'can' + (x.hid ? ' peek' : '')) : backFace()) : x.k ? cardFace(x, 'tabindex="-1"', x.hid ? 'peek' : '', 'span') : backFace(`title="${t`Lá úp: vào phòng này thì được xem`}"`))).join('');
  const roll = v.roll?.r === r && !resting() ? `<span class="dv-dice">${v.roll.dice.map((d, i) => (here && c.k === 'flip' ? die(d.f, d.hit, `data-a="dv-go" data-x='{"d":${i}}' aria-label="${t`Đổi viên này`}"`, 'button') : die(d.f, d.hit))).join('')}</span>` : '';
  const n = R.men.length;
  const spots = R.men.map((i, s) => {
    const can = R.can.includes(s) && !resting(), lights = R.lights[s], sp = K.sp === s;
    const tag = `<span class="li">${lights ? lamp.repeat(lights) : `<small>${t`Chọn đầu`}</small>`}</span>`;
    const inside = i != null ? friend(i) : sp ? `<i class="sp">${R.id === 'yard' ? '⛏' : '⇄'}</i>` : `<i class="no">${s + 1}</i>`;
    const label = t`${K.n}, ô ${s + 1}, ${lights} đèn pin`;
    return can ? `<button class="dv-spot can" style="--i:${s}" data-a="dv-spot" data-r="${r}" data-s="${s}" data-h="${r}${s}" aria-label="${label}">${inside}${tag}</button>` : `<span class="dv-spot${i != null ? ' full' : ''}" style="--i:${s}" data-h="${r}${s}" title="${label}">${inside}${tag}</span>`;
  }).join('');
  return `<div class="dv-room f-${FOE[K.set]}${v.ask?.r === r || v.roll?.r === r ? ' awake' : ''}" data-sq="${r}"><div class="dv-cards" data-n="${R.cards.length}">${cards}</div>
   <div class="dv-place" data-info="dv:room:${R.id}">${roomPic(R.id)}<span class="dv-title"><b>${K.n}</b><small>${K.s}</small></span>${roll}<span class="dv-spots" data-n="${n}">${spots}</span></div></div>`;
}

/* ---------- Your buttons ---------- */
// What somebody is being asked, for the others, in a few words.
const WAIT = loc({ crypt: 'đổi bài trong Hầm Mộ', yard: 'đào bới ngoài Nghĩa Địa', reroll: 'nghĩ xem có gieo lại không', flip: 'lật xúc xắc', roof: 'chọn mặt để gieo lại', light: 'chia đèn pin', take: 'chọn bài', tome: 'đọc Sách Phép', knife: 'cầm Dao Găm', box: 'đặt Hộp Khóa', brew: 'nhìn vào vạc', raven: 'nghe Quạ kêu', invite: 'gửi Thư Mời' });
const go = (label, x, cls = 'btn', info = '') => `<button class="${cls}" data-a="dv-go" data-x='${JSON.stringify(x)}' ${info}>${label}</button>`;
function question(v, U) {
  const c = v.choice, P = v.ps[v.me], mine = (id) => P.cards.find((x) => x.id === id);
  const pick = (x, data, sel = false) => cardFace(x, `data-a="dv-go" data-x='${JSON.stringify(data)}'`, 'md' + (sel ? ' sel' : ''));
  const no = go(t`Thôi`, { no: true }, 'ghost');
  const toks = (g, b) => [g && `${g} ${foeIcon('g')}`, b && `${b} ${foeIcon('v')}`].filter(Boolean).join(' ') || '0';
  switch (c.k) {
    case 'take': return [c.can.includes('deck') ? t`Chọn một lá trong phòng, hoặc lấy lá trên cùng của chồng bài.` : t`Đến phiên bạn lấy bài: bấm một lá trong phòng.`, c.can.includes('deck') ? go(t`Lá trên cùng của chồng bài`, { c: 'deck' }) : ''];
    case 'yard': return [t`Bấm một lá trong phòng để chôn đi và lật lá khác.`, no];
    case 'reroll': return [t`Gieo lại tất cả xúc xắc?`, go(t`Gieo lại`, { yes: true }) + go(t`Giữ nguyên`, {}, 'ghost')];
    case 'flip': return [t`Bấm một viên xúc xắc để đổi mặt nó.`, go(t`Giữ nguyên`, { no: true }, 'ghost')];
    case 'roof': return [t`Chọn một mặt, mọi viên đang ra mặt đó sẽ gieo lại.`, go(t`Gieo lại mặt Dơi`, { hit: true }) + go(t`Gieo lại mặt trống`, { hit: false })];
    case 'light': return [t`Bạn có ${c.lights} đèn pin. Chặn bớt thứ nào?`, Array.from({ length: c.most - c.least + 1 }, (_, i) => c.least + i).map((g) => go(t`Nhận ${toks(c.g - g, c.v - (c.lights - g))}`, { g })).join('')];
    case 'brew': return [t`Vạc Phù Thủy này bạn muốn làm gì?`, go(t`Khử nó, nhận 2 ${foeIcon('g')}`, { yes: true }) + go(c.full ? t`Giữ, bỏ 5 ${foeIcon('g')}` : t`Giữ lại, chờ đủ 2 lá`, {}, 'btn alt')];
    case 'invite': return [t`Đưa 2 Dơi cho ai?`, c.can.map((j) => go(C.esc(v.ps[j].name), { t: j })).join('')];
    case 'tome': return [t`Sách Phép: khử hết một loại bài của bạn.`, '', c.can.map((k) => { const list = lies(P).filter((x) => kindOf(x) === k); return pick({ k, v: points(list) }, { t: k }); }).join('')];
    case 'box': return [t`Đặt Hộp Khóa lên lá nào? Bạn sẽ nhận 2 Dơi.`, no, c.can.map((id) => pick({ ...mine(id), k: kindOf(mine(id)) }, { id })).join('')];
    case 'knife': return [t`Dao Găm: lấy một lá của ${nameOf(v, c.t)}?`, no, c.can.map((id) => pick(v.ps[c.t].cards.find((x) => x.id === id), { id })).join('')];
    case 'crypt': return [t`Đổi một lá của bạn lấy lá cùng điểm trong phòng?`, no, c.pairs.map((x) => `<button class="dv-pair" data-a="dv-go" data-x='${JSON.stringify(x)}'>${cardFace(mine(x.mine), '', 'md', 'span')}<i>→</i>${cardFace(v.rooms[v.ask.r].cards[x.c], '', 'md', 'span')}</button>`).join('')];
    case 'raven': {
      const own = U.mine ?? null;
      return [own == null ? t`Quạ: chọn một lá của bạn để bỏ đi.` : t`Giờ chọn lá muốn lấy trong ${c.cards.length} lá đã bỏ.`, own == null ? '' : `<button class="ghost" data-a="dv-own">${t`Chọn lá khác để bỏ`}</button>`,
        own == null ? c.mine.map((id) => cardFace(mine(id), `data-a="dv-own" data-id="${id}"`, 'md')).join('') : c.cards.slice().sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : a.v - b.v)).map((x) => pick(x, { mine: own, id: x.id })).join('')];
    }
  }
  return ['', ''];
}

/* ---------- The whole table ---------- */
export function view() {
  const { S, esc, B, isHost, netBadge } = C;
  const v = S.view, me = v.me >= 0 ? v.me : 0, others = around(v, me), P = v.ps[me], busy = resting();
  const U = (S.ui.dv ||= {}), asked = v.choice ? v.choice.k + v.choice.n : '';
  if (U.asked !== asked) Object.assign(U, { asked, mine: null });
  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, 1, (i) => !v.ps[i].gone);

  let now = '', ctl = '', box = '';
  if (v.phase === 'play') {
    if (v.choice && !busy) {
      const [q, buttons, cards] = question(v, U);
      if (cards) box = `<div class="dv-ask" role="dialog" aria-label="${t`Đến phiên bạn chọn`}"><p>${q}</p><div class="dv-pick${cards.split('data-a="dv-').length > 13 ? ' many' : ''}">${cards}</div>${holdHint()}<div class="ctl">${buttons}</div>${timer(v.ask.until, v.ask.total)}</div>`;
      else ctl = `<p class="dv-q">${q}</p>${buttons ? `<div class="ctl">${buttons}</div>` : ''}${timer(v.ask.until, v.ask.total)}`;
    } else if (v.ask && !busy) now = t`${nameOf(v, v.ask.who)} đang ${WAIT[v.ask.k]}…`;
    else if (v.myTurn && !busy) ctl = `<p class="dv-q mehint">${t`Đến lượt bạn: chọn một ô sáng để vào.`} <span class="dv-idle" data-dvt="${v.until}" data-late="15000"></span></p>`;
    else if (!v.ask && !v.myTurn) now = t`Lượt của ${nameOf(v, v.turn)}…`;
  }
  let over = '';
  if (v.phase === 'over' && !busy) {
    const host = isHost(), won = v.winners.includes(v.me), names = v.winners.map((i) => esc(v.ps[i].name)).join(', ');
    const order = v.ps.map((p, i) => i).filter((i) => v.score?.[i]).sort((a, b) => v.winners.includes(b) - v.winners.includes(a) || v.score[a].sum - v.score[b].sum || v.score[a].tok - v.score[b].tok);
    const bits = (s, p) => [t`bài ${s.cards}`, ...v.foes.map((f) => `${p.tok[f]} ${foeIcon(f)}${s[f] ? ` +${s[f]}` : ''}`)].join(' · ');
    over = U.closed
      ? `<div class="ctl">${B('dv-open', t('Xem kết quả'), { cls: 'btn' })}${host ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`
      : `<div class="shade"><div class="dlg dv-over" role="dialog" aria-label="${t`Kết thúc ván`}"><h2>${won ? t('Bạn thoát được rồi!') : v.winners.length ? t`${names} thoát được!` : t`Không còn ai trong nhà.`}</h2>
        <ol>${order.map((i) => `<li class="${v.winners.includes(i) ? 'won' : ''}">${friend(i)}<span><b>${esc(v.ps[i].name)}</b><small>${bits(v.score[i], v.ps[i])}</small></span><strong>${skull}${v.score[i].sum}</strong></li>`).join('')}</ol>
        <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('dv-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
  }
  const off = P.cards.length - lies(P).length;
  const mine = v.me >= 0 ? `<div class="dv-me${v.myTurn ? ' turn' : ''}${v.choice ? ' asked' : ''}" data-seat="${v.me}" data-info="dv:seat:${v.me}">${T.tag(v.me, true)}${friend(v.me)}
     <span class="dv-toks">${v.foes.map((f) => `<span class="dv-tok" title="${foeName(f)}">${foeIcon(f)}<b>${P.tok?.[f] ?? '?'}</b></span>`).join('')}<span class="dv-sum" title="${t`Điểm đang ngửa`}">${skull}<b>${points(lies(P))}</b></span></span>
     <span class="dv-heaps mine" aria-label="${t`Bài của bạn`}">${heaps(P).map(([k, list]) => heap(k, list, v.me, 'own')).join('') || `<small>${t`Bài bạn lấy được sẽ nằm ở đây.`}</small>`}${off ? `<small class="off" title="${t`Bài đã khử`}">✕${off}</small>` : ''}</span></div>` : '';
  const nen = table();

  queueMicrotask(() => after(v));
  return `<section class="band dv playing${v.foes.includes('v') ? ' castle' : ''}" ${nen ? `style="--nen:url(${nen})"` : ''}><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b><span>${t`Còn ${v.deck} lá trong chồng`}${v.clock ? ` · ${t`Đồng Hồ đã reo`}` : ''}</span>${netBadge()}${moreBtn(t`Thông tin`)}</div>
   <p class="msg dv-msg" aria-live="polite">${esc(v.msg)} <span class="whose">${now}</span></p>
   <div class="dv-table"><div class="dv-seats" data-n="${others.length}">${others.map((j) => seat(v, j, T)).join('')}</div>
   <div class="dv-rooms">${v.rooms.map((_, r) => roomBox(v, r)).join('')}</div>
   <div class="dv-dock">${mine}<div class="dv-ctl">${v.phase === 'over' && U.closed ? over : ctl}</div></div></div>
   ${U.closed ? '' : over}
   ${moreBox(`<div class="dv-cols"><div class="dv-log" tabindex="0" aria-label="${t`Nhật ký ván`}"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div><ul class="dv-key"><li class="hd">${t`Ván này có ${v.kinds.length} loại bài, mỗi loại 8 lá, đã bỏ ra ${v.removed} lá`}</li>${v.kinds.map((k) => `<li data-info="dv:card:${k}:"><i class="pic">${kindPic(k)}</i><b>${KINDS[k].n}</b><small>${KINDS[k].d}</small></li>`).join('')}</ul></div>`)}
  </div>${box}</section>`;
}

function after(v) {
  if (C.S.view !== v || !document.querySelector('.dv-table')) return;
  playFx(v, C.S.room.code, () => C.S.route === 'room' && C.S.room?.game === 'dung-vao' && C.S.view && C.render());
}

/* ---------- Clicks ---------- */
export function click(a, b) {
  const { S, act, render } = C, v = S.view;
  if (!v) return;
  const U = (S.ui.dv ||= {});
  switch (a) {
    case 'dv-spot': return v.myTurn && act({ k: 'place', r: +b.dataset.r, s: +b.dataset.s });
    case 'dv-go': return v.choice && act({ k: v.choice.k, n: v.choice.n, ...JSON.parse(b.dataset.x) }); // the question it is meant for goes with it
    case 'dv-own': U.mine = b.dataset.id != null ? +b.dataset.id : null; return render();
    case 'dv-close': U.closed = true; return render();
    case 'dv-open': U.closed = false; return render();
  }
}
