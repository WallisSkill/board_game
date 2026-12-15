// Mèo Nổ client: lobby options, the table view and its clicks. app.js passes its helpers in init().
// Effects live in meo-min-fx.js, pictures in meo-min-art.js, card texts in meo-min-cards.js.
import { around, seatVars, tableVars, layHand, moreBtn, moreBox } from './seats.js';
import { CARDS, GHOSTS, PACKS, comboOf } from './meo-min-cards.js';
import { cardFace, ghostCard, backFace, catFace, ghostFace, moveIcon, PIECE, SEATS } from './meo-min-art.js';
import { playFx } from './meo-min-fx.js';
import { turnOrder } from './turns.js';
import { explain, holdHint } from './reader.js';
import { t, loc } from './i18n.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }

export function init(ctx) {
  C = ctx;
  const css = new URL('./meo-min.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
  setInterval(clocks, 250);
}

export const meta = loc({ n: 'Mèo Nổ', cls: 'mm', sub: '2–10 người · rút bài, đừng rút phải Exploding Kitten · chơi cùng bạn bè và máy' }, ['n', 'sub']);
const MOVE = loc({ pounce: { n: 'Vồ', d: 'thắng Lừa' }, feint: { n: 'Lừa', d: 'thắng Né' }, dodge: { n: 'Né##gườm', d: 'thắng Vồ' } });

/* ---------- Lobby ---------- */
// The game in a few sentences; the ranked page shows them as well (rank-rules.js).
export const rules = () => [
  t`Tới lượt: đánh bao nhiêu lá tùy thích, rồi rút 1 lá để hết lượt.`,
  t`Rút phải Exploding Kitten mà không có Defuse thì nổ và bị loại. Người cuối cùng còn lại thắng.`,
  t`Dùng Defuse xong, bạn giấu Exploding Kitten lại vào chỗ nào trong chồng cũng được.`,
  t`Hai lá giống nhau: rút trộm 1 lá. Ba lá: đòi đúng lá mình muốn. Năm lá khác nhau: lấy lại 1 lá từ chồng bỏ.`,
];
export function opts(R, host) {
  const o = R.opts, dis = host ? '' : 'disabled';
  const seg = (key, vals, lab) => `<div class="seg" role="group" aria-label="${lab}">${vals.map((k) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${k}</button>`).join('')}</div>`;
  const bots = Math.max(0, o.seats - R.players.length);
  const tg = ({ k, n, d }) => `<label class="chk"><input type="checkbox" id="opt-${k}" ${o[k] ? 'checked' : ''} ${dis}><span><b>${n}</b><small class="hint" style="display:block">${d}</small></span></label>`;
  return `<p>${t`Số mèo quanh bàn`}</p>${seg('seats', [2, 3, 4, 5, 6, 7, 8, 9, 10], t('Số mèo quanh bàn'))}
   <p class="hint">${bots ? t`Máy sẽ ngồi vào ${bots} ghế trống.` : t('Đủ người, không cần máy.')}</p>
   <p>${t`Số giây để Nope`}</p>${seg('react', [3, 5, 8], t('Số giây để Nope'))}
   <h3 style="margin-top:18px">${t`Bản mở rộng`}</h3>${PACKS.map(tg).join('')}
   <ol class="rules">${rules().map((x) => `<li>${x}</li>`).join('')}</ol>`;
}

/* ---------- Helpers ---------- */
const nameOf = (v, i) => `<b>${C.esc(v.ps[i]?.name ?? '')}</b>`;
const sacked = (v) => !!v.ps[v.me]?.sacked; // your own hand is hidden from you
const cards = (v) => [...v.hand, ...v.stash.map((c) => ({ ...c, belt: true }))];
// A bar and a number that run down to a server time. The bar is pure CSS and starts in the right place after a redraw.
const left = (until) => Math.max(0, until - (Date.now() + C.S.skew));
const timer = (until, total) => `<div class="mm-bar" style="--t:${total}ms;--gone:${Math.min(0, left(until) - total)}ms"><i></i><span data-mmt="${until}">${Math.ceil(left(until) / 1000)}</span></div>`;
function clocks() {
  for (const el of document.querySelectorAll('[data-mmt]')) {
    const ms = left(+el.dataset.mmt), late = el.dataset.late && ms > +el.dataset.late;
    el.textContent = late ? '' : Math.ceil(ms / 1000);
  }
}
const JOB = loc({ pair: 'Đôi', triple: 'Bộ ba', five: 'Bộ năm' });
const jobName = (c) => JOB[c] || CARDS[c].n;

/* ---------- Reading a card (reader.js) ---------- */
const ABOUT = {
  card: (k) => CARDS[k] && { pic: cardFace({ k }), name: CARDS[k].n, text: CARDS[k].d },
  ghost: (k) => GHOSTS[k] && { pic: ghostCard({ k }), name: GHOSTS[k].n, sub: t`Lá ma`, text: GHOSTS[k].d },
  // One cat, and everything going on with it.
  seat: (j) => {
    const v = C.S.view, p = v?.ps?.[j];
    if (!p) return null;
    const bit = (pic, name, text) => ({ pic, name, text });
    return [
      { pic: `<span class="round">${p.alive ? catFace(SEATS[j % SEATS.length]) : ghostFace()}</span>`, name: `${C.esc(p.name)}${+j === v.me ? ` (${t`bạn`})` : ''}`, sub: p.alive ? t`${p.n} lá trên tay` : v.o.lives ? t`Hồn ma · ${p.ghost} lá` : t`Đã nổ`, text: v.turn === +j && v.left > 1 ? t`Còn phải chơi ${v.left} lượt` : '' },
      p.worn && bit(PIECE.belt, CARDS.belt.n, t`Đang giữ ${p.stash} lá trong tháp. ${CARDS.belt.d}`),
      p.bucket && bit(PIECE.bucket, CARDS.sand.n, t`Đang giữ một Exploding Kitten trên tay mà không nổ. ${CARDS.sand.d}`),
      p.net != null && bit(PIECE.net, CARDS.net.n, t`${C.esc(v.ps[p.net].name)} đang nhắm. ${CARDS.net.d}`),
      p.sacked && bit(PIECE.sack, CARDS.sack.n, CARDS.sack.d),
      ...p.dabs.map((k) => ({ ...ABOUT.card(k), sub: t`Bị Mark: cả bàn đều thấy lá này` })),
    ];
  },
};
explain('mm', (kind, k) => ABOUT[kind]?.(k));

/* ---------- Seats and the middle ---------- */
function seat(v, j, k, n, tgs, T) {
  const p = v.ps[j], me = j === v.me, target = tgs?.includes(j);
  const on = v.phase === 'play' && v.turn === j, waits = v.ask?.who.includes(j);
  const cls = ['mms', p.alive ? '' : 'dead', on ? 'turn' : '', waits ? 'asked' : '', target ? 'tgt' : '', me ? 'me' : '', v.react?.who === j ? 'by' : ''].join(' ');
  const bits = [
    p.worn ? `<i class="mm-bit" title="${t`Tower of Power: ${p.stash} lá`}">${PIECE.belt}${p.stash}</i>` : '',
    p.bucket ? `<i class="mm-bit" title="${t`Đang giữ một Exploding Kitten`}">${PIECE.bucket}</i>` : '',
    p.net != null ? `<i class="mm-bit" title="${t`I’ll Take That của ${C.esc(v.ps[p.net].name)}`}">${PIECE.net}</i>` : '',
    p.sacked ? `<i class="mm-bit" title="${t`Đang bị Curse of the Cat Butt`}">${PIECE.sack}</i>` : '',
    ...p.dabs.map((x) => `<i class="mm-bit dab" title="${t`Bị Mark: ${CARDS[x].n}`}">${CARDS[x].n}</i>`),
  ].join('');
  const info = p.alive ? t`${p.n} lá` : v.o.lives ? t`Hồn ma · ${p.ghost} lá` : t`Đã nổ`;
  return `<div class="${cls}" data-seat="${j}" style="${seatVars(k, n)}" ${target ? `data-a="mm-tgt" data-i="${j}"` : ''} data-info="mm:seat:${j}">${T.tag(j, me)}
    <span class="mm-ava">${p.alive ? catFace(SEATS[j % SEATS.length]) : ghostFace()}</span>
    <span class="mm-nm"><b>${C.esc(p.name)}</b><small>${!p.alive ? '' : p.bot ? `${t`máy`} · ` : me ? `${t`bạn`} · ` : ''}${info}</small></span>
    ${on && v.left > 1 ? `<span class="mm-left" title="${t`Còn phải chơi ${v.left} lượt`}">×${v.left}</span>` : ''}
    ${bits ? `<span class="mm-bits">${bits}</span>` : ''}
    ${target ? `<button class="mm-aim" data-a="mm-tgt" data-i="${j}">${t`Chọn ${C.esc(p.name)}`}</button>` : ''}
  </div>`;
}

function middle(v) {
  const r = v.react, can = v.myTurn;
  const risk = v.deck ? Math.round((v.bombs / v.deck) * 100) : 100;
  const deck = v.up ? cardFace({ k: 'drum' }, 'tabindex="-1"', 'sm') : backFace('', 'sm');
  return `<div class="mm-mid">
    <button class="mm-deck${can ? ' go' : ''}${v.up ? ' hot' : ''}" data-a="mm-draw" ${can ? '' : 'disabled'} aria-label="${t`Rút một lá`}">${deck}<small>${t`${v.deck} lá`}</small></button>
    <div class="mm-bin">${v.top ? cardFace({ k: v.top }, 'tabindex="-1" aria-disabled="true"', 'sm') : '<span class="mm-slot"></span>'}<small>${t`Chồng bỏ`}</small></div>
    <div class="mm-risk" title="${t`Khả năng lá kế tiếp là bom, nếu không biết gì thêm`}">${PIECE.tin}<b>${v.bombs}</b><span>${risk}%</span></div>
    ${r ? `<div class="mm-react${r.lv ? ' hiss' : ''}" role="status"><b>${r.lv ? t`${nameOf(v, r.by)}: Nope!` : t`${nameOf(v, r.who)}: ${jobName(r.c)}`}</b>${r.lv ? `<small>${r.lv % 2 ? t`${jobName(r.c)} đang bị chặn` : t`${jobName(r.c)} được gỡ chặn`}</small>` : r.t != null ? `<small>→ ${nameOf(v, r.t)}${r.want ? ` · ${CARDS[r.want].n}` : ''}</small>` : r.want ? `<small>${CARDS[r.want].n}</small>` : ''}${timer(r.until, r.total)}</div>` : ''}
  </div>`;
}

/* ---------- Questions put to you ---------- */
const WAIT = loc({
  tin: 'đang dùng Defuse', spot: 'đang giấu lá vào chồng', give: 'chọn lá đưa đi', order: 'đang xếp lại chồng', swipe: 'đang lục bài',
  revive: 'đang gọi hồn', dive: 'đang bới thùng rác', recall: 'trả bài về chồng', duel: 'gườm nhau',
});
function choiceBox(v, U) {
  const { B } = C, c = v.choice, a = v.ask, clock = timer(a.until, a.total);
  const box = (q, body, cls = '') => `<div class="mm-ask ${cls}" role="dialog" aria-label="${t`Đến phiên bạn chọn`}"><p>${q}</p>${body}${clock}</div>`;
  const n = v.ps[v.me].n;
  switch (c.k) {
    case 'tin': {
      const lab = { snip: t('Defuse!'), sand: t('Dùng Streaking Kitten'), ninth: t('Dùng Zombie Kitten') };
      return box(t('Exploding Kitten! Ngòi đang cháy…'), `<div class="mm-burn" aria-hidden="true" style="--t:${a.total}ms;--gone:${left(a.until) - a.total}ms"><i></i></div><div class="ctl">${c.use.map((u, i) => B('mm-tin', lab[u], { cls: i ? 'ghost' : 'btn big pulse', data: `data-v="${u}"` })).join('')}</div>`, 'tin');
    }
    case 'spot': {
      const max = c.n, at = Math.min(max, U.at ?? 0);
      const q = a.why === 'bury' ? t`Lá trên cùng là ${`<b>${CARDS[c.card].n}</b>`}. Chôn nó vào đâu?` : a.why === 'drum' ? t('Giấu Imploding Kitten vào đâu? Nó sẽ nằm ngửa trong chồng.') : t('Giấu Exploding Kitten vào đâu trong chồng?');
      const quick = [[0, t('Trên cùng')], [1, t('Dưới 1 lá')], [Math.round(max / 2), t('Giữa chồng')], [max, t('Dưới đáy')]].filter(([x], i, l) => x <= max && l.findIndex(([y]) => y === x) === i);
      return box(q, `<div class="mm-spot">${cardFace({ k: c.card }, 'tabindex="-1"', 'xs')}<div><input type="range" id="mm-at" min="0" max="${max}" value="${at}" aria-label="${t`Vị trí trong chồng`}"><output id="mm-out">${spotText(at, max)}</output></div></div>
        <div class="ctl small">${quick.map(([x, l]) => B('mm-at', l, { cls: 'ghost', data: `data-v="${x}"` })).join('')}${B('mm-hide', a.why === 'bury' ? t('Chôn') : t('Giấu'), { cls: 'btn' })}</div>`, 'spot');
    }
    case 'give':
    case 'recall': {
      const q = c.k === 'give' ? t`${nameOf(v, a.to)} đánh Favor vào bạn. Đưa lá nào?` : t('Garbage Collection: chọn 1 lá để xáo vào chồng.');
      const ready = sacked(v) || (U.sel.length === 1 && v.hand.some((x) => x.id === U.sel[0]));
      const body = sacked(v) ? `<div class="mm-row">${Array.from({ length: n }, (_, i) => backFace(`data-a="mm-blindpick" data-i="${i}"`, 'xs', 'button')).join('')}</div>` : `<div class="ctl">${ready ? B('mm-give', c.k === 'give' ? t`Đưa ${CARDS[v.hand.find((x) => x.id === U.sel[0]).k].n}` : t`Trả ${CARDS[v.hand.find((x) => x.id === U.sel[0]).k].n}`, { cls: 'btn' }) : `<span class="mm-help">${t`Chạm một lá trên tay.`}</span>`}</div>`;
      return box(q, body);
    }
    case 'order': {
      const o = (U.order ||= c.cards.map((_, i) => i));
      return box(t('Chạm hai lá để đổi chỗ. Lá bên trái sẽ được rút trước.'), `<div class="mm-row">${o.map((x, i) => `<span class="mm-ord">${cardFace({ k: c.cards[x] }, `data-a="mm-ord" data-i="${i}"`, 'xs' + (U.swap === i ? ' sel' : ''))}<small>${i + 1}</small></span>`).join('')}</div><div class="ctl">${B('mm-order', t('Xong'), { cls: 'btn' })}</div>`);
    }
    case 'swipe':
      return box(t`Bài của ${nameOf(v, a.t)}: lấy lá nào?`, `<div class="mm-row">${c.cards.map((x) => cardFace(x, `data-a="mm-pick" data-k="swipe" data-id="${x.id}"`, 'xs ok')).join('')}</div>${holdHint()}`);
    case 'dive':
      return box(t('Thùng rác: lấy lại lá nào?'), `<div class="mm-row">${c.cards.map((x) => cardFace(x, `data-a="mm-pick" data-k="dive" data-id="${x.id}"`, 'xs ok')).join('')}</div>${holdHint()}`);
    case 'revive':
      return box(t('Gọi ai sống lại?'), `<div class="ctl">${c.list.map((i) => B('mm-revive', C.esc(v.ps[i].name), { cls: 'btn', data: `data-i="${i}"` })).join('')}</div>`);
    case 'duel': {
      const foe = a.pair.find((x) => x !== v.me);
      return box(t`Gườm nhau với ${nameOf(v, foe)}: ra đòn!`, `<div class="mm-moves">${Object.keys(MOVE).map((k) => `<button data-a="mm-duel" data-v="${k}">${moveIcon(k)}<b>${MOVE[k].n}</b><small>${MOVE[k].d}</small></button>`).join('')}</div>`, 'duel');
    }
  }
  return '';
}
const spotText = (at, max) => (at === 0 ? t('Trên cùng: người kế tiếp rút phải ngay') : at === max ? t`Dưới đáy: có ${max} lá nằm trên` : t`Có ${at} lá nằm trên`);

// Triples name a card; five different cards take one back from the bin.
function wantBox(v, U) {
  const five = U.want === 'five';
  const list = five ? Object.keys(v.bin) : v.kinds;
  return `<div class="shade"><div class="dlg mm-want" role="dialog" aria-label="${t`Chọn lá`}"><h2>${five ? t('Lấy lại lá nào từ chồng bỏ?') : t`Đòi lá nào của ${C.esc(v.ps[U.t].name)}?`}</h2><div class="mm-row">${list.map((k) => cardFace({ k }, `data-a="mm-want" data-v="${k}"`, 'xs ok')).join('')}</div><button class="ghost" style="margin-top:14px" data-a="mm-cancel">${t`Để sau`}</button></div></div>`;
}

/* ---------- The whole table ---------- */
export function view() {
  const { S, esc, B, isHost, netBadge } = C;
  const v = S.view, me = v.me >= 0 ? v.me : 0, others = around(v, me), n = others.length + 1, P = v.ps[v.me];
  const U = (S.ui.mm ||= { sel: [] });
  const asked = v.choice ? `${v.choice.k}:${v.ask.until}` : '';
  if (U.asked !== asked) Object.assign(U, { asked, at: null, order: null, swap: null });
  const all = cards(v);
  U.sel = U.sel.filter((id) => all.some((c) => c.id === id));
  if (!v.myTurn) U.want = null;
  const picked = U.sel.map((id) => all.find((c) => c.id === id)), one = picked.length === 1 ? picked[0] : null;
  const combo = picked.length > 1 ? comboOf(picked.map((c) => c.k)) : null;

  // Who can be pointed at with what is selected now.
  let tgs = null;
  if (v.myTurn && one) tgs = v.tg[one.id]?.length ? v.tg[one.id] : null;
  else if (v.myTurn && (combo === 'pair' || combo === 'triple')) tgs = v.ps.map((p, i) => i).filter((i) => i !== v.me && v.ps[i].alive && v.ps[i].n);

  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, v.dir, (i) => v.ps[i].alive);
  const seats = [me, ...others].map((j, k) => seat(v, j, k, n, tgs, T)).join('');

  let now = '';
  if (v.phase === 'play' && !v.react) {
    if (v.ask && !v.choice) now = t`Đang chờ ${v.ask.who.map((i) => nameOf(v, i)).join(', ')}: ${WAIT[v.ask.k]}…`;
    else if (v.myTurn) now = `<span class="mehint">${v.left > 1 ? t`Đến lượt bạn, còn ${v.left} lượt.` : t('Đến lượt bạn.')}</span>`;
    else if (!v.ask) now = `<span class="whose">${t`Lượt của ${nameOf(v, v.turn)}…`}</span>`;
  }

  // Controls: what the selected cards do, and the buttons for it.
  let ctl = [];
  const help = (x) => `<span class="mm-help">${x}</span>`;
  if (v.react?.can) ctl = [B('mm-hiss', t('Nope!'), { cls: 'btn big pulse mm-hissb' }), B('mm-pass', t('Cho qua'), { cls: 'ghost' })];
  else if (v.choice || v.phase !== 'play') ctl = [];
  else if (one) {
    ctl.push(help(`<b>${CARDS[one.k].n}</b>: ${CARDS[one.k].d}`));
    if (v.myTurn && v.tg[one.id] && !tgs) ctl.push(B('mm-play', t`Đánh ${CARDS[one.k].n}`));
    else if (tgs) ctl.push(help(t('Chọn một con mèo đang sáng viền.')));
  } else if (combo === 'five') ctl.push(B('mm-five', t('Đánh bộ năm'), { dis: !v.myTurn || !Object.keys(v.bin).length }));
  else if (combo) ctl.push(help(!v.myTurn ? t('Đôi hoặc bộ ba: chờ tới lượt bạn.') : combo === 'pair' ? t('Đánh đôi: chọn người để rút trộm 1 lá.') : t('Bộ ba: chọn người, rồi gọi tên lá bạn muốn.')));
  else if (picked.length > 1) ctl.push(help(t('Chưa thành bộ: cần 2 hoặc 3 lá giống nhau, hoặc 5 lá khác nhau.')));
  else if (sacked(v) && v.myTurn) ctl.push(help(t('Bạn đang bị Curse of the Cat Butt: chạm một lá úp để đánh mò, hoặc rút.')));
  else if (v.ghost.length) ctl.push(help(v.haunt ? t('Chạm một lá ma để quậy người đang chơi.') : t('Mỗi lượt chỉ một hồn ma được quậy. Chờ lúc bàn rảnh tay.')));
  // With few to choose from, their names are buttons too: nobody has to guess that a seat can be pressed.
  if (tgs && tgs.length <= 4 && !v.react) ctl.push(`<span class="aims">${tgs.map((i) => B('mm-tgt', t`Chọn ${esc(v.ps[i].name)}`, { data: `data-i="${i}"` })).join('')}</span>`);
  if (v.myTurn && !picked.length) {
    ctl.push(B('mm-draw', t('Rút một lá'), { cls: 'btn' + (v.up ? ' mm-danger' : '') }));
    if (P.bucket) ctl.push(B('mm-tip', t('Giấu lại Exploding Kitten đang giữ'), { cls: 'ghost' }));
    ctl.push(`<span class="chip mm-idle" data-mmt="${v.until}" data-late="20000"></span>`);
  } else if (picked.length) ctl.push(B('mm-cancel', t('Bỏ chọn'), { cls: 'ghost' }));

  const peek = v.peek && !v.choice ? `<div class="mm-peek"><small>${t`Bạn biết từ trên xuống`}</small><div>${v.peek.map((k) => cardFace({ k }, 'tabindex="-1"', 'xs')).join('')}</div></div>` : '';

  // Hand: your cards, then the ones in your belt. Ghosts hold ghost cards, and under a sack you see only backs.
  const held = P && !P.alive ? v.ghost.map((c) => ({ ...c, g: 1 })) : sacked(v) ? Array.from({ length: P.n }, (_, i) => ({ i })) : all;
  const tilt = innerHeight <= 560 && innerWidth > innerHeight ? 90 : 0; // sideways, the fanned ends must not reach your own seat
  const lay = layHand(held.length, Math.max(78, Math.min(112, innerWidth * 0.14)), { share: 0.7, trim: tilt });
  const aim = v.choice?.k === 'give' || v.choice?.k === 'recall';
  const hand = held.map((c, i) => {
    const st = `style="${lay.card(i)}"`;
    if (c.g) return ghostCard(c, `data-a="mm-ghost" data-id="${c.id}" ${st}`, v.haunt ? 'ok' : 'no');
    if (sacked(v)) return backFace(`data-a="mm-blind" data-i="${i}" aria-label="${t`Lá úp số ${i + 1}`}" ${st}`, v.myTurn ? 'ok' : '', 'button');
    const on = U.sel.includes(c.id) ? 'sel' : aim ? (c.belt ? 'no' : 'ok') : v.react ? (c.k === 'hiss' && v.react.can ? 'ok' : 'no') : v.myTurn ? (v.tg[c.id] ? 'ok' : '') : '';
    return cardFace(c, `data-a="mm-card" data-id="${c.id}" ${st}`, on);
  }).join('');

  let over = '';
  if (v.phase === 'over') {
    const host = isHost(), won = v.winner === v.me;
    over = U.closed
      ? `<div class="ctl" style="margin-top:12px">${B('mm-open', t('Xem kết quả'), { cls: 'btn' })}${host ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`
      : `<div class="shade"><div class="dlg mm-over" role="dialog" aria-label="${t`Kết thúc ván`}"><span class="mm-ava champ">${catFace(SEATS[v.winner % SEATS.length], { eyes: 'shut' })}</span><h2>${won ? t('Bạn thắng!') : t`${esc(v.ps[v.winner].name)} thắng!`}</h2><p>${t`Con mèo cuối cùng còn đủ ria mép quanh bàn.`}</p>
        <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('mm-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
  }
  const bin = Object.entries(v.bin).sort((a, b) => b[1] - a[1]).map(([k, x]) => `<li class="f-${CARDS[k].c}" data-info="mm:card:${k}"><b>${CARDS[k].n}</b> ×${x}</li>`).join('');

  queueMicrotask(() => after(v));
  return `<section class="band mm playing${v.dark ? ' dark' : ''}${lay.attr}><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b><span>${t`Còn ${v.ps.filter((p) => p.alive).length}/${n} mèo · ${v.bombs} bom trong ${v.deck} lá`}</span>${netBadge()}${moreBtn(t`Thông tin`)}</div>
   <p class="msg mm-msg" aria-live="polite">${esc(v.msg)} ${now}</p>
   <div class="mm-table${v.dir < 0 ? ' rev' : ''}" data-n="${n}" style="${tableVars(n)}"><div class="mm-loop" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="1" y="1" width="98" height="98" rx="49" ry="49" pathLength="240"/></svg>${T.flow}</div>${middle(v)}${peek}${seats}</div>
   ${ctl.length ? `<div class="ctl mm-ctl${v.react?.can ? ' hot' : ''}">${ctl.join('')}</div>` : ''}
   ${over}
   ${moreBox(`<div class="mm-cols"><div class="mm-log" tabindex="0" aria-label="${t`Nhật ký ván`}"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>${bin ? `<div class="mm-binlist"><h3>${t`Trong chồng bỏ`}</h3><ul>${bin}</ul></div>` : ''}</div>`)}
  </div>
  ${v.choice ? choiceBox(v, U) : ''}${U.want ? wantBox(v, U) : ''}
  <div class="mm-hand" aria-label="${t`Bài của bạn`}">${hand}</div>
  </section>`;
}

function after(v) {
  if (C.S.view !== v || !document.querySelector('.mm-table')) return;
  const lg = document.querySelector('.mm-log');
  if (lg) lg.scrollTop = lg.scrollHeight;
  const at = document.getElementById('mm-at');
  if (at) at.oninput = () => setSpot(+at.value);
  playFx(v, C.S.room.code);
}
// Moving the slider changes two elements, not the page: a redraw would let go of it.
function setSpot(x) {
  const v = C.S.view, el = document.getElementById('mm-at');
  C.S.ui.mm.at = x;
  el.value = x;
  document.getElementById('mm-out').textContent = spotText(x, v.choice.n);
}

/* ---------- Clicks ---------- */
export function click(a, b) {
  const { S, act, toast, render } = C, v = S.view;
  if (!v) return;
  const U = (S.ui.mm ||= { sel: [] });
  const id = b.dataset.id != null ? +b.dataset.id : null, i = b.dataset.i != null ? +b.dataset.i : null, val = b.dataset.v;
  const send = (x) => {
    Object.assign(U, { sel: [], want: null, t: null });
    render();
    act(x);
  };
  switch (a) {
    case 'mm-card': {
      const c = cards(v).find((x) => x.id === id);
      if (!c) return;
      if (v.react?.can && c.k === 'hiss') return act({ k: 'hiss' });
      if (v.choice?.k === 'give' || v.choice?.k === 'recall') {
        if (c.belt) return toast('Lá trong Tower of Power thì không đưa đi được.');
        U.sel = [id];
        return render();
      }
      // Tapping builds a set when it can still become one, and otherwise starts again from this card.
      if (U.sel.includes(id)) U.sel = U.sel.filter((x) => x !== id);
      else {
        const kinds = [...U.sel.map((x) => cards(v).find((y) => y.id === x).k), c.k];
        const grows = kinds.length <= 5 && (comboOf(kinds) || new Set(kinds).size === kinds.length);
        U.sel = grows ? [...U.sel, id] : [id];
      }
      return render();
    }
    case 'mm-play':
      if (v.tg[U.sel[0]]) return send({ k: 'play', id: U.sel[0] });
      return toast(v.why[U.sel[0]] || t('Không dùng được lá này lúc này.'));
    case 'mm-tgt':
      if (U.sel.length === 1) return send({ k: 'play', id: U.sel[0], t: i });
      if (U.sel.length === 2) return send({ k: 'combo', ids: U.sel, t: i });
      Object.assign(U, { want: 'triple', t: i });
      return render();
    case 'mm-five':
      U.want = 'five';
      return render();
    case 'mm-want':
      return send({ k: 'combo', ids: U.sel, want: val, ...(U.want === 'triple' && { t: U.t }) });
    case 'mm-cancel':
      Object.assign(U, { sel: [], want: null });
      return render();
    case 'mm-draw':
      return send({ k: 'draw' });
    case 'mm-blind':
      return v.myTurn ? send({ k: 'blind', i }) : toast(t('Chưa tới lượt bạn.'));
    case 'mm-blindpick':
      return send({ k: v.choice.k, i });
    case 'mm-give':
      return send({ k: v.choice.k, id: U.sel[0] });
    case 'mm-hiss': return act({ k: 'hiss' });
    case 'mm-pass': return act({ k: 'pass' });
    case 'mm-tip': return send({ k: 'tip' });
    case 'mm-tin': return send({ k: 'tin', use: val });
    case 'mm-at': return setSpot(+val);
    case 'mm-hide': return send({ k: 'spot', at: +document.getElementById('mm-at').value });
    case 'mm-ord':
      if (U.swap == null) U.swap = i;
      else {
        [U.order[U.swap], U.order[i]] = [U.order[i], U.order[U.swap]];
        U.swap = null;
      }
      return render();
    case 'mm-order': return send({ k: 'order', o: U.order });
    case 'mm-pick': return send({ k: b.dataset.k, id });
    case 'mm-revive': return send({ k: 'revive', t: i });
    case 'mm-duel': return send({ k: 'duel', v: val });
    case 'mm-ghost':
      return v.haunt ? send({ k: 'ghost', id }) : toast(t`${GHOSTS[v.ghost.find((c) => c.id === id).k].n}: chờ lúc bàn rảnh tay.`);
    case 'mm-close': U.closed = true; return render();
    case 'mm-open': U.closed = false; return render();
  }
}
