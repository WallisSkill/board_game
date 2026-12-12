// BANG! client: lobby options, the table view and its clicks. app.js passes its helpers in init().
import { seatVars, handRoom, turnHint } from './seats.js';
import { CARD, CHAR, EVENT, ITEM, COST, ROLE, cardFace, cardBack, eqChip, portrait, roleIcon, evIcon, itemIcon, itemSvg, cardStr, fxImg, allImgs } from './mien-tay-art.js';

import { t, loc } from './i18n.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }
let lastSeq = null;
let lastGame = null;

export function init(ctx) {
  C = ctx;
  const css = new URL('./mien-tay.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = css;
    document.head.append(l);
  }
}

export const meta = loc({ n: 'BANG!', cls: 'mt', sub: '3–8 người · vai ẩn, đấu súng miền Viễn Tây: tầm bắn, thuốc nổ, nhà giam · chơi cùng bạn bè và máy' }, ['n', 'sub']);

const PACKS = loc([
  { k: 'events', n: 'High Noon', d: 'Bộ sự kiện: từ vòng 2, mỗi vòng lật một thẻ đổi luật (Train Arrival, Shootout, The Sermon…). Thẻ cuối High Noon giữ tới hết ván.' },
  { k: 'gold', n: 'Gold Rush', d: 'Vàng và tiệm tạp hóa: mỗi lượt nhận 1 vàng, bán 1 lá lấy 1 vàng, hạ được người thêm 2 vàng. Tiệm luôn bày 3 món. Thêm nhân vật Madam Yto.' },
  { k: 'chars2', n: 'Dodge City (nhân vật)', d: '11 nhân vật mới: Molly Stark, Sean Mallory, Tequila Joe, Elena Fuente, Greg Digger, Herb Hunter, Pixie Pete, Apache Kid, Belle Star, Chuck Wengam, Vera Custer.' },
  { k: 'cards2', n: 'Dodge City (lá bài)', d: '14 lá mới: Whisky, Bẫy thú, Escape, Knife, Shotgun, Đổi chác, Brawl.' },
], ['n', 'd']);
const ROLESETS = {
  3: ['sheriff', 'outlaw', 'traitor'],
  4: ['sheriff', 'traitor', 'outlaw', 'outlaw'],
  5: ['sheriff', 'deputy', 'traitor', 'outlaw', 'outlaw'],
  6: ['sheriff', 'deputy', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
  7: ['sheriff', 'deputy', 'deputy', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
  8: ['sheriff', 'deputy', 'deputy', 'traitor', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
};

/* ---------- Lobby ---------- */
export function opts(R, host) {
  const o = R.opts,
    dis = host ? '' : 'disabled';
  const n = Math.min(8, Math.max(o.seats, R.players.length));
  const bots = Math.max(0, n - R.players.length);
  const cnt = {};
  ROLESETS[Math.max(3, n)].forEach((r) => (cnt[r] = (cnt[r] || 0) + 1));
  const roles = Object.entries(cnt)
    .map(([r, k]) => `<span class="mt-rchip" title="${ROLE[r].d}">${roleIcon(r)}${k > 1 ? t`${k} ${ROLE[r].n}##vai` : ROLE[r].n}</span>`)
    .join('');
  const tg = ({ k: key, n: lab, d: hint }) => `<label class="chk"><input type="checkbox" id="opt-${key}" ${o[key] ? 'checked' : ''} ${dis}><span><b>${lab}</b><small class="hint" style="display:block">${hint}</small></span></label>`;
  return `<p>${t`Số ghế quanh bàn`}</p><div class="seg" role="group" aria-label="${t`Số ghế`}">${[3, 4, 5, 6, 7, 8].map((k) => `<button class="${k === o.seats ? 'on' : ''}" data-a="opt" data-k="seats" data-v="${k}" ${dis}>${k}</button>`).join('')}</div>
   <p class="hint">${bots ? t`Máy sẽ ngồi vào ${bots} ghế trống.` : t('Đủ người, không cần máy.')}</p>
   <div class="mt-roles">${roles}</div>
   <h3 style="margin-top:18px">${t`Bản mở rộng`}</h3>${PACKS.map(tg).join('')}
   <ol class="rules"><li>${t`Cảnh sát trưởng lộ mặt và đi trước, các vai khác giữ kín.`}</li><li>${t`Đầu lượt rút 2 lá rồi đánh tùy ý; Bang! mỗi lượt 1 lần. Cuối lượt giữ số lá không quá số máu.`}</li><li>${t`Chỉ bắn được người trong tầm súng. Khoảng cách là số ghế gần nhất tới họ, cộng trừ Mustang và Scope.`}</li><li>${t`Bị bắn thì đánh Missed!, sắp gục thì uống Beer. Jail, Dynamite, Barrel được quyết bằng rút kiểm tra.`}</li></ol>`;
}

/* ---------- Game view ---------- */
const nameOf = (v, i) => C.esc(v.ps[i]?.name ?? '');
const WAITK = loc({ shot: 'né đòn', ambush: 'thoát Indians!', duel: 'bắn trả trong Duel', dying: 'cứu mạng', store: 'chọn lá ở General Store', kit: 'chọn bài đầu lượt', jesse: 'chọn bài đầu lượt', pedro: 'chọn bài đầu lượt', copy: 'chọn tài' });

function seat(v, j, k, U, tgs) {
  const { esc } = C;
  const p = v.ps[j],
    me = j === v.me,
    n = v.ps.length;
  const target = tgs && tgs.includes(j);
  const cls = ['mts', p.alive ? '' : 'dead', v.phase === 'play' && v.turn === j ? 'turn' : '', v.wait?.who === j ? 'wait' : '', target ? 'tgt' : '', U.pickT === j ? 'picking' : '', me ? 'me' : ''].join(' ');
  const hp = Array.from({ length: p.max }, (_, h) => `<i class="${h < p.hp ? 'on' : ''}"></i>`).join('');
  const roleT = p.role ? ROLE[p.role].n : t('Vai ẩn');
  const eq = p.eq.map((c) => eqChip(c)).join('') + p.items.map((it) => `<span class="mteq item" title="${ITEM[it].n}: ${ITEM[it].d}">${itemSvg(it)}<span>${ITEM[it].n}</span></span>`).join('');
  const info = p.alive ? [t`${p.n} lá`, p.d != null ? t`cách ${p.d}` : '', v.o.gold ? t`${p.gold} vàng` : ''].filter(Boolean).join(' · ') : t`Đã gục · ${ROLE[p.role].n}`;
  return `<div class="${cls}" data-seat="${j}" style="${seatVars(k, n)}" ${target ? `data-a="mt-tgt" data-i="${j}"` : ''}>
    <div class="who">${portrait(p.ch)}<span class="nm"><b>${esc(p.name)}</b>${p.bot ? ` <small>${t`máy`}</small>` : ''}${me ? ` <small>${t`bạn`}</small>` : ''}<small class="ch" title="${CHAR[p.as || p.ch].d}">${CHAR[p.ch].n}${p.as ? ` (${t`đang dùng tài của ${CHAR[p.as].n}`})` : ''}</small></span><span class="rb" title="${roleT}">${roleIcon(p.role || 'unknown')}</span></div>
    <div class="hp" role="img" aria-label="${t`${p.hp} trên ${p.max} máu`}">${hp}</div>
    <div class="meta">${info}</div>
    ${eq ? `<div class="eqs">${eq}</div>` : ''}
    ${target ? `<button class="tgtbtn" data-a="mt-tgt" data-i="${j}">${t`Nhắm ${esc(p.name)}`}</button>` : ''}
  </div>`;
}

function askBox(v) {
  const { B } = C;
  const a = v.ask,
    by = a.by != null ? `<b>${nameOf(v, a.by)}</b>` : '';
  const has = (u) => a.opts.includes(u);
  const btn = (u, label, main) => B('mt-resp', label, { cls: main ? 'btn big pulse' : 'ghost', data: `data-v="${u}"` });
  let q = '',
    acts = '';
  if (a.kind === 'shot') {
    q = a.src === 'volley' ? t`${by} đánh Gatling vào cả bàn!` : a.src === 'knife' ? t`${by} đánh Knife vào bạn!` : t`${by} đánh Bang! vào bạn!`;
    if (a.need > 1) q += ' ' + t`Cần ${a.need} lá Missed!`;
    acts = (has('dodge') ? btn('dodge', t('Né!'), 1) : '') + (has('hide') ? btn('hide', t('Escape'), !has('dodge')) : '') + btn('take', t('Chịu trúng đạn'));
  } else if (a.kind === 'ambush') {
    q = t`Indians! từ ${by}! Bỏ 1 lá Bang! để thoát.`;
    acts = (has('shot') ? btn('shot', t('Bỏ Bang!'), 1) : '') + (has('hide') ? btn('hide', t('Escape'), !has('shot')) : '') + btn('take', t('Chịu mất 1 máu'));
  } else if (a.kind === 'duel') {
    q = t`Duel với ${`<b>${nameOf(v, a.other)}</b>`}: tới lượt bạn bắn.`;
    acts = (has('shot') ? btn('shot', t('Bắn trả'), 1) : '') + (has('hide') ? btn('hide', t('Escape'), !has('shot')) : '') + btn('take', t('Chịu thua'));
  } else if (a.kind === 'dying') {
    q = t`Bạn sắp gục! Cần thêm ${a.need} máu để đứng dậy.`;
    acts = (has('beer') ? btn('beer', t('Uống bia'), 1) : '') + (has('sid') ? btn('sid', t('Bỏ 2 lá (+1 máu)'), !has('beer')) : '') + btn('take', t('Chịu gục'));
  } else if (a.kind === 'kit') {
    q = t`Đầu lượt: chọn lá bạn muốn rút (còn ${a.left} lá).`;
    acts = `<div class="mt-storepick">${a.cards.map((c) => cardFace(c, `data-a="mt-store" data-id="${c.id}"`, 'sm ok')).join('')}</div>`;
  } else if (a.kind === 'jesse') {
    q = t('Rút lá đầu tiên từ đâu?');
    acts = btn('deck', t('Chồng bài'), 1) + a.list.map((j) => B('mt-resp', t`Tay ${nameOf(v, j)} (${v.ps[j].n} lá)`, { cls: 'ghost', data: `data-v="hand" data-id="${j}"` })).join('');
  } else if (a.kind === 'pedro') {
    q = t('Rút lá đầu tiên từ đâu?');
    acts = btn('top', t`Chồng bỏ: ${CARD[v.top.k].n}`, 1) + btn('deck', t('Chồng bài'));
  } else if (a.kind === 'copy') {
    q = t('Bắt chước tài của ai tới lượt sau?');
    acts = `<div class="mt-copy">${a.list.map((j) => `<button data-a="mt-resp" data-v="pick" data-id="${j}">${portrait(v.ps[j].ch)}<span><b>${CHAR[v.ps[j].ch].n}</b><small>${CHAR[v.ps[j].ch].d}</small></span></button>`).join('')}</div>`;
  } else if (a.kind === 'store') {
    q = t('General Store: chọn 1 lá bạn muốn lấy.');
    acts = `<div class="mt-storepick">${v.store.map((c) => cardFace(c, `data-a="mt-store" data-id="${c.id}"`, 'sm ok')).join('')}</div>`;
  }
  return `<div class="mt-ask ${a.kind}" role="alertdialog" aria-label="${t`Phản ứng`}"><p>${q}${a.ids?.length > 1 ? ` <small>${t('Hoặc chạm thẳng vào lá bạn muốn dùng.')}</small>` : ''}</p><div class="ctl">${acts}</div></div>`;
}

export function view() {
  const { S, esc, B, isHost, netBadge } = C;
  const v = S.view,
    n = v.ps.length;
  const me = v.me >= 0 ? v.me : 0;
  const P = v.ps[v.me];
  const U = (S.ui.mt ||= { dis: [] });
  const gameKey = v.ps.map((p) => (p.bot ? '' : p.name) + p.ch).join(); // bot names follow the language
  if (lastGame !== gameKey) {
    lastGame = gameKey;
    lastSeq = null;
  }
  if (!v.myTurn || v.st !== 'main') Object.assign(U, { sel: null, pickT: null, mode: null, two: [] });
  if (U.sel != null && !v.hand.some((c) => c.id === U.sel)) Object.assign(U, { sel: null, pickT: null });
  if (!v.myTurn || v.st !== 'discard') U.dis = [];
  U.dis = U.dis.filter((id) => v.hand.some((c) => c.id === id));
  const selI = v.hand.findIndex((c) => c.id === U.sel);
  const tgs = selI >= 0 && U.pickT == null && U.mode !== 'plus' ? v.tg[selI] : null;
  const selCard = selI >= 0 ? v.hand[selI] : null;

  const seats = Array.from({ length: n }, (_, k) => seat(v, (me + k) % n, k, U, tgs)).join('');
  const evCard = v.o.events
    ? `<div class="mtev" title="${v.ev ? EVENT[v.ev].d : ''}">${v.ev ? `${evIcon(v.ev)}<b>${EVENT[v.ev].n}</b><small>${EVENT[v.ev].d}</small>` : `${evIcon('calm')}<b>${t`High Noon`}</b><small>${t`Sự kiện đầu tiên lật ở vòng 2. Còn ${v.evLeft} thẻ.`}</small>`}</div>`
    : '';
  const mid = `<div class="mt-mid"><div class="pile">${cardBack()}<small>${t`${v.deck} lá`}</small></div><div class="pile">${v.top ? cardFace(v.top, 'tabindex="-1" aria-disabled="true"', 'sm') : '<span class="mtslot"></span>'}<small>${t`Chồng bỏ`}</small></div>${evCard}
   ${v.store.length && v.ask?.kind !== 'store' ? `<div class="mt-store"><small>${t`General Store`}</small>${v.store.map((c) => cardFace(c, 'tabindex="-1" aria-disabled="true"', 'xs')).join('')}</div>` : ''}<div class="mt-round">${t`Vòng ${v.round}`}</div></div>`;

  // Status line and controls.
  const last = v.log[v.log.length - 1] || '';
  let now = '';
  if (v.phase === 'play') {
    if (v.ask) now = '';
    else if (v.wait && v.wait.who !== v.me) now = t`Đang chờ ${`<b>${nameOf(v, v.wait.who)}</b>`} ${WAITK[v.wait.kind] || ''}…`;
    else if (v.myTurn) now = `<span class="mehint">${t`Đến lượt bạn.`}</span>`;
    else now = t`Lượt của ${`<b>${nameOf(v, v.turn)}</b>`}…`;
  }
  let ctl = '';
  if (v.myTurn && v.st === 'main') {
    const parts = [`<span class="chip">${t`Bang! ${v.shots}/${v.shotLimit >= 99 ? '∞' : v.shotLimit} · tầm ${v.range}`}</span>`];
    if (selCard && U.pickT != null) {
      const T = v.ps[U.pickT];
      parts.push(`<span class="mt-help">${t`${CARD[selCard.k].n} ${esc(T.name)}: lấy lá nào?`}</span>`);
      if (T.n) parts.push(B('mt-pick', t('Lá trên tay (ngẫu nhiên)'), { cls: 'btn', data: 'data-v="hand"' }));
      T.eq.forEach((c) => parts.push(B('mt-pick', CARD[c.k].n, { cls: 'btn', data: `data-v="${c.id}"` })));
      parts.push(B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else if (selCard && U.mode === 'plus') {
      parts.push(`<span class="mt-help">${t`Chạm thêm một lá để bỏ cùng ${`<b>${CARD[selCard.k].n}</b>`}.`}</span>`, B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else if (selCard) {
      parts.push(`<span class="mt-help">${t`Chọn người để ${`<b>${CARD[selCard.k].n}</b>`}: ghế sáng viền cam là nhắm được.`}</span>`, B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else if (U.mode) {
      parts.push(`<span class="mt-help">${U.mode === 'skill' ? t`Chạm 2 lá để bỏ (${(U.two || []).length}/2).` : t('Chạm một lá để bán lấy 1 vàng.')}</span>`, B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else {
      if (v.skill === 'sid') parts.push(B('mt-mode', t('Tài: bỏ 2 lá, hồi 1 máu'), { cls: 'ghost', data: 'data-v="skill"' }));
      if (v.skill === 'chuck') parts.push(B('mt-skill', t('Tài: mất 1 máu, rút 2 lá'), { cls: 'ghost' }));
      if (v.o.gold && !v.used.sell && v.hand.length) parts.push(B('mt-mode', t('Bán 1 lá (+1 vàng)'), { cls: 'ghost', data: 'data-v="sell"' }));
      parts.push(B('mt-end', t('Hết lượt'), { cls: 'btn' }));
    }
    ctl = parts.join('');
  } else if (v.myTurn && v.st === 'discard') {
    const need = v.hand.length - v.limit;
    ctl = `<span class="mt-help">${t`Cuối lượt chỉ được giữ ${v.limit} lá: chạm chọn ${need} lá để bỏ (${U.dis.length}/${need}).`}</span>${B('mt-dis', t`Bỏ ${need} lá`, { cls: 'btn', dis: U.dis.length !== need })}`;
  }
  const shop = v.o.gold
    ? `<div class="mt-shop"><b>${t`Tiệm tạp hóa`}</b><span class="chip">${t`Bạn có ${P ? P.gold : 0} vàng`}</span>${v.shop
        .map((k, i) => `<button class="mtitem" data-a="mt-buy" data-i="${i}" ${v.myTurn && v.st === 'main' && P && P.gold >= COST[k] && !(P.items.includes(k)) ? '' : 'disabled'} title="${ITEM[k].d}">${itemIcon(k)}<span>${ITEM[k].n}<small>${t`${COST[k]} vàng`} · ${ITEM[k].d}</small></span></button>`)
        .join('')}</div>`
    : '';
  const mine = P
    ? `<div class="mt-me"><div>${roleIcon(P.role)}<span><b>${ROLE[P.role].n}</b><small>${ROLE[P.role].d}</small></span></div><div>${portrait(P.ch)}<span><b>${CHAR[P.ch].n}</b><small>${CHAR[P.ch].d}</small></span></div></div>`
    : '';
  const log = `<div class="mt-log" aria-label="${t`Nhật ký ván`}" tabindex="0"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>`;

  // Hand fanned at the bottom, as in UNO.
  const h = v.hand.length,
    mid2 = (h - 1) / 2,
    { cw, room } = handRoom(Math.max(80, Math.min(112, innerWidth * 0.14)));
  const stepX = h > 1 ? Math.min(cw * 0.66, (room - cw) / (h - 1)) : cw,
    ov = Math.max(0, cw - stepX),
    spread = Math.min(5, 44 / Math.max(h, 1));
  const picking = (v.myTurn && (v.st === 'discard' || U.mode)) || v.ask?.ids;
  const hand = v.hand
    .map((c, i) => {
      const d = i - mid2;
      let st = '';
      if (v.myTurn && v.st === 'discard') st = U.dis.includes(c.id) ? 'sel' : 'ok';
      else if (v.ask) st = v.ask.ids?.includes(c.id) ? 'ok' : '';
      else if (U.mode && v.myTurn) st = c.id === U.sel || U.two?.includes(c.id) ? 'sel' : 'ok';
      else if (v.myTurn && v.st === 'main') st = c.id === U.sel ? 'sel' : v.tg[i] ? 'ok' : 'no';
      const clickable = v.myTurn || picking;
      return cardFace(c, `data-a="mt-card" data-id="${c.id}" ${clickable ? '' : 'disabled'} style="--a:${(d * spread).toFixed(1)}deg;--dy:${(Math.abs(d) ** 2 * spread * 0.35).toFixed(1)}px;--ov:${ov.toFixed(1)}px"`, st);
    })
    .join('');

  let over = '';
  if (v.phase === 'over') {
    const host = isHost();
    const won = v.winners.includes(v.me);
    const title = v.winner === 'law' ? t('Phe luật pháp thắng') : v.winner === 'outlaw' ? t('Kẻ cướp thắng') : t('Kẻ phản bội thắng');
    over = `<div class="shade"><div class="dlg mt-over" role="dialog" aria-label="${t`Kết thúc ván`}">${fxImg('win-' + v.winner) ? `<img class="mt-winart" src="${fxImg('win-' + v.winner)}" alt="">` : ''}<h2>${won ? t`Bạn thắng!` + ' ' : ''}${title}</h2><p>${esc(last)}</p>
      <ul class="mt-reveal">${v.ps.map((p, i) => `<li class="${v.winners.includes(i) ? 'win' : ''}">${roleIcon(p.role)}<span><b>${esc(p.name)}</b><small>${ROLE[p.role].n} · ${CHAR[p.ch].n}${p.alive ? '' : ` · ${t`đã gục`}`}</small></span></li>`).join('')}</ul>
      <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('mt-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
    if (U.closed) over = `<div class="ctl" style="margin-top:12px">${B('mt-open', t('Xem kết quả'), { cls: 'btn' })}${isHost() ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`;
  }

  queueMicrotask(after);
  return `<section class="band mt playing"><div class="wrap">
   <div class="status"><b>${t`BANG! · phòng ${esc(S.room.code)}`}</b>${P ? `<span class="me-role">${roleIcon(P.role)}${ROLE[P.role].n}${P.alive ? '' : ` · ${t`đã gục`}`}</span>` : ''}<span>${t`Còn ${v.ps.filter((p) => p.alive).length}/${n} tay súng`}</span>${netBadge()}</div>
   <div class="mt-table" data-n="${n}"><div class="mt-felt" aria-hidden="true"></div>${mid}${seats}</div>
   <p class="msg mt-msg" aria-live="polite">${esc(last)} ${now}</p>
   ${ctl ? `<div class="ctl mt-ctl">${ctl}</div>` : ''}${turnHint()}
   ${over}
   <div class="mt-cols">${mine}${log}</div>
   ${shop}
   ${isHost() && v.phase === 'play' ? `<div class="ctl" style="margin-top:14px">${B('lobby', t('Về phòng chờ'), { cls: 'ghost' })}</div>` : ''}
  </div>
  ${v.ask ? askBox(v) : ''}
  <div class="mt-hand" aria-label="${t`Bài của bạn`}">${hand}</div>
  </section>`;
}

// Effects for anything new since the last render. t: floating text on the seat, img: picture on the seat.
const FX = {
  hit: (f) => ({ t: `−${f.n}`, cls: 'hit', img: 'hit', shake: 1 }),
  heal: (f) => ({ t: `+${f.n}`, cls: 'heal', img: 'heal' }),
  dodge: (f) => ({ t: f.barrel ? t('Barrel đỡ!') : t('Né!'), cls: 'dodge', img: f.barrel ? 'splash' : 'dodge' }),
  boom: () => ({ t: t('BÙM!'), cls: 'boom', img: 'boom', size: 1.9, shake: 1 }),
  die: () => ({ t: t('Gục!'), cls: 'hit', img: 'hat', size: 1.3 }),
  jailed: () => ({ t: t('Mất lượt'), cls: 'dodge', img: 'bars' }),
  check: (f) => ({ t: cardStr(f.card), cls: 'check', img: f.ok ? 'check-ok' : 'check-fail' }),
  play: (f) => ({ t: CARD[f.card.k]?.n || '', cls: 'play', img: f.card.k === 'shot' ? 'muzzle' : '' }),
  duelshot: () => ({ t: t('Bắn trả!'), cls: 'play', img: 'muzzle' }),
  buy: (f) => ({ t: ITEM[f.item]?.n || '', cls: 'heal', img: 'coin' }),
};
// Cards and events that also show one big picture over the middle of the table.
const BIG = { volley: 'volley', ambush: 'ambush', saloon: 'confetti' };
const EVBIG = { dust: 'dust' };

// The layers sit outside #app: every server push redraws #app and would cut running effects short.
function layer(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.className = 'mtfx-layer';
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}
function drop(parent, el, x, y, delay) {
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.animationDelay = delay + 's';
  el.addEventListener('animationend', () => el.remove());
  parent.append(el);
}
function sprite(key, x, y, size, delay, cls = '', vars = {}) {
  const src = fxImg(key);
  if (!src) return;
  const im = document.createElement('img');
  im.src = src;
  im.alt = '';
  im.className = 'mtspr ' + cls;
  im.style.width = size + 'px';
  for (const [k, val] of Object.entries(vars)) im.style.setProperty(k, val);
  drop(layer('mtfx-glow'), im, x, y, delay);
}
const centre = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY };
};
let preloaded = null; // keeps the pictures in memory, so a card or effect seen for the first time is not blank

function after() {
  const v = C.S.view;
  const table = document.querySelector('.mt-table');
  if (!v || !table) return;
  preloaded ||= allImgs().map((src) => Object.assign(new Image(), { src }));
  const lg = document.querySelector('.mt-log');
  if (lg) lg.scrollTop = lg.scrollHeight;
  const fresh = lastSeq == null ? [] : (v.fx || []).filter((f) => f.seq > lastSeq);
  lastSeq = Math.max(lastSeq ?? 0, ...(v.fx || []).map((f) => f.seq));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // A hidden tab pauses animations; without this they would all pile up and play at once on return.
  if (document.hidden) return;
  const seatEl = (i) => (i == null ? null : document.querySelector(`.mts[data-seat="${i}"]`));
  const big = () => Math.min(380, table.clientWidth * 0.7);
  const mid = centre(document.querySelector('.mt-mid'));
  let k = 0;
  for (const f of fresh) {
    const at = k * 0.18;
    if (f.k === 'event') {
      const key = EVBIG[f.ev] || 'tumbleweed';
      if (key === 'tumbleweed') sprite(key, mid.x, mid.y, 150, at, 'roll', { '--w': table.clientWidth / 2 + 'px' });
      else sprite(key, mid.x, mid.y, big(), at, 'big');
      k++;
      continue;
    }
    const el = seatEl(f.who);
    if (!FX[f.k] || !el) continue;
    k++;
    const d = FX[f.k](f);
    const p = centre(el);
    const size = Math.max(130, Math.min(190, el.clientWidth)) * (d.size || 1);
    if (d.img) sprite(d.img, p.x, p.y, size, at);
    const s = document.createElement('span');
    s.className = 'mtfloat ' + d.cls;
    s.textContent = d.t;
    drop(layer('mtfx-text'), s, p.x, p.y - el.clientHeight / 2 + 12, at);
    if (d.shake) el.classList.add('shake');
    if (f.k !== 'play') continue;
    const T = seatEl(f.t);
    if (T && (f.card.k === 'shot' || f.card.k === 'knife')) {
      // The picture is a spark falling straight down, so turn "down" towards the target.
      const q = centre(T);
      sprite('streak', p.x, p.y, 120, at + 0.1, 'fly', { '--dx': q.x - p.x + 'px', '--dy': q.y - p.y + 'px', '--rot': Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2 + 'rad' });
    } else if (T && f.card.k === 'duel') {
      const q = centre(T);
      sprite('duel', (p.x + q.x) / 2, (p.y + q.y) / 2, 220, at, 'big');
    } else if (BIG[f.card.k]) sprite(BIG[f.card.k], mid.x, mid.y, big(), at, 'big');
  }
}

export function click(a, b) {
  const { S, act, toast, render } = C;
  const v = S.view;
  if (!v) return;
  const U = (S.ui.mt ||= { dis: [] });
  const id = b.dataset.id != null ? +b.dataset.id : null;
  switch (a) {
    case 'mt-card': {
      const i = v.hand.findIndex((c) => c.id === id);
      if (i < 0) return;
      if (v.myTurn && v.st === 'discard') {
        const need = v.hand.length - v.limit;
        U.dis = U.dis.includes(id) ? U.dis.filter((x) => x !== id) : [...U.dis, id].slice(-need);
        return render();
      }
      if (v.ask?.ids?.includes(id)) return act({ k: 'resp', use: v.ask.use, id });
      if (!v.myTurn) return toast(v.ask ? t('Hãy chọn cách phản ứng ở khung phía trên bài.') : t('Chưa tới lượt bạn.'));
      if (U.mode === 'plus') {
        const first = U.sel;
        Object.assign(U, { sel: null, mode: null });
        render();
        return first === id ? undefined : act({ k: 'play', id: first, plus: id });
      }
      if (U.mode === 'skill') {
        U.two = U.two?.includes(id) ? U.two.filter((x) => x !== id) : [...(U.two || []), id];
        const ids = U.two;
        if (ids.length === 2) Object.assign(U, { mode: null, two: [] });
        render();
        return ids.length === 2 ? act({ k: 'skill', ids }) : undefined;
      }
      if (U.mode) {
        const m = U.mode;
        U.mode = null;
        render();
        return act({ k: m, id });
      }
      const tgs = v.tg[i];
      if (!tgs) return toast(v.why[i] || 'Không dùng được lá này lúc này.');
      if (['whiskey', 'fire'].includes(v.hand[i].k)) {
        Object.assign(U, { sel: id, pickT: null, mode: 'plus' });
        return render();
      }
      if (!tgs.length) {
        Object.assign(U, { sel: null, pickT: null });
        return act({ k: 'play', id });
      }
      Object.assign(U, { sel: U.sel === id ? null : id, pickT: null });
      return render();
    }
    case 'mt-tgt': {
      const j = +b.dataset.i;
      const c = v.hand.find((x) => x.id === U.sel);
      if (!c) return;
      if ((c.k === 'steal' || c.k === 'sabot') && v.ps[j].eq.length) {
        U.pickT = j;
        return render();
      }
      Object.assign(U, { sel: null, pickT: null });
      render();
      return act({ k: 'play', id: c.id, t: j, pick: c.k === 'steal' || c.k === 'sabot' ? 'hand' : undefined });
    }
    case 'mt-pick': {
      const c = v.hand.find((x) => x.id === U.sel);
      const j = U.pickT;
      Object.assign(U, { sel: null, pickT: null });
      render();
      if (c && j != null) act({ k: 'play', id: c.id, t: j, pick: b.dataset.v === 'hand' ? 'hand' : +b.dataset.v });
      return;
    }
    case 'mt-cancel':
      Object.assign(U, { sel: null, pickT: null, mode: null, two: [] });
      return render();
    case 'mt-skill':
      return act({ k: 'skill' });
    case 'mt-mode':
      Object.assign(U, { mode: U.mode === b.dataset.v ? null : b.dataset.v, sel: null, pickT: null, two: [] });
      return render();
    case 'mt-end':
      return act({ k: 'end' });
    case 'mt-dis': {
      const ids = U.dis;
      U.dis = [];
      return act({ k: 'discard', ids });
    }
    case 'mt-resp':
      return act({ k: 'resp', use: b.dataset.v, ...(id != null && { id }) });
    case 'mt-store':
      return act({ k: 'resp', use: 'pick', id });
    case 'mt-buy':
      return act({ k: 'buy', i: +b.dataset.i });
    case 'mt-close':
      U.closed = true;
      return render();
    case 'mt-open':
      U.closed = false;
      return render();
  }
}
