// BANG! client: lobby options, the table view and its clicks. app.js passes its helpers in init().
import { around, seatVars, tableVars, layHand, moreBtn, moreBox } from './seats.js';
import { mixCount, capWarn } from './cap.js';
import { turnOrder } from './turns.js';
import { explain, holdHint } from './reader.js';
import { CARD, CHAR, EVENT, ITEM, ROLE, cardFace, cardBack, eqChip, portrait, roleIcon, evIcon, cardPic, itemIcon, itemSvg, cardStr, fxImg, allImgs } from './mien-tay-art.js';

import { t, loc } from './i18n.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }
let lastSeq = null;
const PLUS = ['whiskey', 'fire', 'spring', 'rag', 'tequila']; // cost another card from the hand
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

export const meta = loc({ n: 'Cuộc Chiến Viễn Tây', cls: 'mt', sub: '3–8 người · vai ẩn, đấu súng miền Viễn Tây: tầm bắn, thuốc nổ, nhà giam · chơi cùng bạn bè và máy' }, ['n', 'sub']);

export const PACKS = loc([
  { k: 'events', n: 'High Noon', d: 'Bộ sự kiện: từ vòng 2, mỗi vòng lật một thẻ đổi luật (Train Arrival, Shootout, The Sermon…). Thẻ cuối High Noon giữ tới hết ván.' },
  { k: 'gold', n: 'Gold Rush', d: 'Làm người khác mất 1 máu thì được 1 vàng, dùng vàng mua đồ nghề. Thêm 24 món đồ và 8 nhân vật.' },
  { k: 'chars2', n: 'Dodge City (nhân vật)', d: '15 nhân vật mới, như Molly Stark, Vera Custer, Doc Holyday, Pat Brennan.' },
  { k: 'cards2', n: 'Dodge City (lá bài)', d: 'Thêm 40 lá, trong đó 14 lá xanh lá đặt trước mặt để dành dùng sau.' },
], ['n', 'd']);
export const ROLESETS = {
  3: ['sheriff', 'outlaw', 'traitor'],
  4: ['sheriff', 'traitor', 'outlaw', 'outlaw'],
  5: ['sheriff', 'deputy', 'traitor', 'outlaw', 'outlaw'],
  6: ['sheriff', 'deputy', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
  7: ['sheriff', 'deputy', 'deputy', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
  8: ['sheriff', 'deputy', 'deputy', 'traitor', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
};

/* ---------- Lobby ---------- */
// The game in a few sentences; the ranked page shows them as well (rank-rules.js).
export const rules = () => [
  t`Cảnh sát trưởng lộ mặt và đi trước, các vai khác giữ kín.`,
  t`Đầu lượt rút 2 lá rồi đánh tùy ý; Bang! mỗi lượt 1 lần. Cuối lượt giữ số lá không quá số máu.`,
  t`Chỉ bắn được người trong tầm súng. Khoảng cách là số ghế gần nhất tới họ, cộng trừ Mustang và Scope.`,
  t`Bị bắn thì đánh Missed!, sắp gục thì uống Beer. Jail, Dynamite, Barrel được quyết bằng rút kiểm tra.`,
];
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
   <h3 style="margin-top:18px">${t`Luật thêm`}</h3>${tg({ k: 'cap', n: t('Tối đa 7 lần xào bài'), d: t('Chồng bài hết và được xào lại đủ 7 lần thì ván dừng, phe nào còn nhiều máu nhất so với lúc đầu thắng.') })}
   <ol class="rules">${rules().map((x) => `<li>${x}</li>`).join('')}</ol>`;
}

/* ---------- Game view ---------- */
const nameOf = (v, i) => C.esc(v.ps[i]?.name ?? '');
const WAITK = loc({ shot: 'né đòn', ambush: 'thoát Indians!', duel: 'bắn trả trong Duel', dying: 'cứu mạng', store: 'chọn lá ở General Store', kit: 'chọn bài đầu lượt', jesse: 'chọn bài đầu lượt', pedro: 'chọn bài đầu lượt', copy: 'chọn tài', pat: 'chọn bài đầu lượt', dutch: 'chọn bài đầu lượt', brawl: 'chọn lá trong Brawl', gear: 'dùng món đồ vừa lật' });
const SKILL = loc({
  sid: 'Tài: bỏ 2 lá, hồi 1 máu', chuck: 'Tài: mất 1 máu, rút 2 lá', jose: 'Tài: bỏ 1 lá xanh dương, rút 2 lá', doc: 'Tài: bỏ 2 lá, bắn 1 phát',
  jacky: 'Tài: 2 vàng, bắn 1 phát', josh: 'Tài: 2 vàng, lật 1 món đồ', raddie: 'Tài: 1 vàng, rút 1 lá', pan: 'Gold Pan: 1 vàng, rút 1 lá', sack: 'Rucksack: 2 vàng, hồi 1 máu',
});
// One way to use a piece of equipment, in words.
function moveLabel(v, k, { as, t: who, pick }) {
  const name = who === v.me ? t('bạn') : nameOf(v, who), what = pick === 'hand' ? t('1 lá trên tay') : pick != null ? CARD[v.ps[who].eq.find((c) => c.id === pick)?.k]?.n : '';
  if (as === 'beer') return t('Như Beer: hồi 1 máu');
  if (as === 'shot') return t`Như Bang!: bắn ${name}`;
  if (as === 'steal') return t`Như Panic!: lấy ${what} của ${name}`;
  if (as === 'store') return t('Như General Store');
  if (as === 'duel') return t`Như Duel: thách ${name}`;
  if (as === 'sabot') return t`Như Cat Balou: bỏ ${what} của ${name}`;
  if (k === 'sip') return t`Hồi 1 máu cho ${name}`;
  if (k === 'wanted') return t`Treo lên ${name}`;
  return t`Dùng ${ITEM[k].n}`;
}
const moveList = (v, k, moves, a) => `<div class="mt-moves">${moves.map((mv, j) => C.B(a, moveLabel(v, k, mv), { cls: 'ghost', data: `data-j="${j}"` })).join('')}</div>`;
/* ---------- Reading a card, a character, a piece of equipment… (reader.js) ---------- */
const CLASS = loc({
  atk: 'Lá tấn công: đánh xong thì bỏ', def: 'Lá phòng thủ: dùng khi bị tấn công', heal: 'Lá hồi máu: dùng xong thì bỏ', act: 'Lá hành động: đánh xong thì bỏ', eq: 'Trang bị: đặt trước mặt và nằm đó tới khi bị lấy hay phá',
  gun: 'Súng: mỗi người chỉ giữ được một khẩu, đặt súng mới thì bỏ súng cũ', grn: 'Lá xanh lá: đặt trước mặt, từ lượt sau mới dùng được, dùng xong thì bỏ',
});
const round = (pic) => `<span class="round">${pic}</span>`;
const ABOUT = {
  card: (k) => CARD[k] && { pic: cardPic(k), name: CARD[k].n, sub: CLASS[CARD[k].c], text: CARD[k].d },
  char: (k) => CHAR[k] && { pic: round(portrait(k)), name: CHAR[k].n, sub: t`Nhân vật`, text: CHAR[k].d },
  role: (k) => ROLE[k] && { pic: round(roleIcon(k)), name: ROLE[k].n, sub: t`Vai`, text: ROLE[k].d },
  item: (k) => ITEM[k] && { pic: itemIcon(k), name: ITEM[k].n, sub: t`Đồ nghề (Gold Rush)`, text: ITEM[k].d },
  event: (k) => EVENT[k] && { pic: evIcon(k), name: EVENT[k].n, sub: t`Sự kiện đang có hiệu lực`, text: EVENT[k].d },
  // Everything about one person: who they are, what they can do and what lies in front of them.
  seat: (j) => {
    const v = C.S.view, p = v?.ps?.[j];
    if (!p?.ch) return null;
    const me = +j === v.me, know = [p.alive ? t`${p.hp} trên ${p.max} máu` : t`Đã gục`, p.alive && t`${p.n} lá trên tay`, p.alive && p.d != null && t`cách bạn ${p.d}`, v.o.gold && p.alive && t`${p.gold} vàng`].filter(Boolean).join(' · ');
    return [
      { ...ABOUT.char(p.ch), name: `${C.esc(p.name)}${me ? ` (${t`bạn`})` : ''}`, sub: know, text: `<p><b>${CHAR[p.ch].n}</b>: ${CHAR[p.ch].d}</p>` },
      p.as && { ...ABOUT.char(p.as), sub: t`Đang mượn tài của nhân vật này` },
      p.role ? ABOUT.role(p.role) : { pic: round(roleIcon('unknown')), name: t`Vai ẩn`, text: t`Vai chỉ lộ ra khi người này gục hoặc hết ván.` },
      ...p.eq.map((c) => ABOUT.card(c.k)), ...p.items.map(ABOUT.item),
    ];
  },
};
explain('mt', (kind, k) => ABOUT[kind]?.(k));

// What is being aimed: { t: who can be chosen, a: the action to send, grab: choose a card of theirs too, name }.
const aimed = (U) => U.aim || null;

function seat(v, j, k, n, U, tgs, T) {
  const { esc } = C;
  const p = v.ps[j],
    me = j === v.me;
  const target = tgs && tgs.includes(j);
  const cls = ['mts', p.alive ? '' : 'dead', v.phase === 'play' && v.turn === j ? 'turn' : '', v.wait?.who === j ? 'wait' : '', target ? 'tgt' : '', U.pickT === j ? 'picking' : '', me ? 'me' : ''].join(' ');
  const hp = Array.from({ length: p.max }, (_, h) => `<i class="${h < p.hp ? 'on' : ''}"></i>`).join('');
  const roleT = p.role ? ROLE[p.role].n : t('Vai ẩn');
  const eq = p.eq.map((c) => eqChip(c, '', c.fresh ? 'fresh' : '')).join('') + p.items.map((it) => `<span class="mteq item" data-info="mt:item:${it}" title="${ITEM[it].n}: ${ITEM[it].d}">${itemSvg(it)}<span>${ITEM[it].n}</span></span>`).join('');
  const info = p.alive ? [t`${p.n} lá`, p.d != null ? t`cách ${p.d}` : '', v.o.gold && (p.gold || me) ? t`${p.gold} vàng` : ''].filter(Boolean).join(' · ') : t`Đã gục · ${ROLE[p.role].n}`;
  return `<div class="${cls}" data-seat="${j}" style="${seatVars(k, n)}" ${target ? `data-a="mt-tgt" data-i="${j}"` : ''} data-info="mt:seat:${j}">${T.tag(j, me)}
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
    q = a.src === 'volley' ? t`${by} đánh Gatling vào cả bàn!` : a.card ? t`${by} nã ${CARD[a.card].n} vào cả bàn!` : a.name ? t`${by} dùng ${C.esc(a.name)} bắn bạn!` : t`${by} đánh Bang! vào bạn!`;
    if (a.need > 1) q += ' ' + t`Cần ${a.need} lá Missed!`;
    acts = (has('dodge') && (a.ids?.length || !a.greens.length) ? btn('dodge', t('Né!'), 1) : '') + (has('dodge') ? a.greens.map((c) => B('mt-resp', t`Né bằng ${CARD[c.k].n}`, { cls: 'ghost', data: `data-v="dodge" data-id="${c.id}"` })).join('') : '') + btn('take', t('Chịu trúng đạn'));
  } else if (a.kind === 'ambush') {
    q = t`Indians! từ ${by}! Bỏ 1 lá Bang! để thoát.`;
    acts = (has('shot') ? btn('shot', t('Bỏ Bang!'), 1) : '') + btn('take', t('Chịu mất 1 máu'));
  } else if (a.kind === 'duel') {
    q = t`Duel với ${`<b>${nameOf(v, a.other)}</b>`}: tới lượt bạn bắn.`;
    acts = (has('shot') ? btn('shot', t('Bắn trả'), 1) : '') + btn('take', t('Chịu thua'));
  } else if (a.kind === 'dying') {
    q = t`Bạn sắp gục! Cần thêm ${a.need} máu để đứng dậy.`;
    acts = (has('beer') ? btn('beer', t('Uống bia'), 1) : '') + (has('sack') ? btn('sack', SKILL.sack, !has('beer')) : '') + (has('sid') ? btn('sid', t('Bỏ 2 lá (+1 máu)'), !has('beer')) : '') + btn('take', t('Chịu gục'));
  } else if (a.kind === 'kit') {
    q = t`Đầu lượt: chọn lá bạn muốn rút (còn ${a.left} lá).`;
    acts = `<div class="mt-storepick">${a.cards.map((c) => cardFace(c, `data-a="mt-store" data-id="${c.id}"`, 'sm ok')).join('')}</div>${holdHint()}`;
  } else if (a.kind === 'jesse') {
    q = t('Rút lá đầu tiên từ đâu?');
    acts = btn('deck', t('Chồng bài'), 1) + a.list.map((j) => B('mt-resp', t`Tay ${nameOf(v, j)} (${v.ps[j].n} lá)`, { cls: 'ghost', data: `data-v="hand" data-id="${j}"` })).join('');
  } else if (a.kind === 'pedro') {
    q = t('Rút lá đầu tiên từ đâu?');
    acts = btn('top', t`Chồng bỏ: ${CARD[v.top.k].n}`, 1) + btn('deck', t('Chồng bài'));
  } else if (a.kind === 'dutch') {
    q = t('Chọn 1 trong 2 lá vừa rút để bỏ, bạn được 1 vàng.');
    acts = `<div class="mt-storepick">${a.cards.map((c) => cardFace(c, `data-a="mt-store" data-id="${c.id}"`, 'sm ok')).join('')}</div>${holdHint()}`;
  } else if (a.kind === 'pat') {
    q = t('Rút bài như thường, hay lấy 1 lá trên bàn?');
    acts = btn('deck', t('Rút từ chồng bài'), 1) + a.table.map(({ t: j, c }) => B('mt-resp', t`${CARD[c.k].n} của ${j === v.me ? t('bạn') : nameOf(v, j)}`, { cls: 'ghost', data: `data-v="card" data-id="${c.id}"` })).join('');
  } else if (a.kind === 'brawl') {
    const T = v.ps[a.t];
    q = t`Brawl: ${`<b>${nameOf(v, a.t)}</b>`} mất lá nào?`;
    acts = (T.n ? btn('hand', t('Lá trên tay (ngẫu nhiên)'), 1) : '') + T.eq.map((c) => B('mt-resp', CARD[c.k].n, { cls: 'ghost', data: `data-v="eq" data-id="${c.id}"` })).join('');
  } else if (a.kind === 'gear') {
    q = t`Bạn lật được ${`<b>${ITEM[a.item].n}</b>`}: ${ITEM[a.item].d}`;
    acts = moveList(v, a.item, a.moves, 'mt-gear') + btn('drop', t('Bỏ món này'));
  } else if (a.kind === 'copy') {
    q = t('Bắt chước tài của ai tới lượt sau?');
    acts = `<div class="mt-copy">${a.list.map((j) => `<button data-a="mt-resp" data-v="pick" data-id="${j}">${portrait(v.ps[j].ch)}<span><b>${CHAR[v.ps[j].ch].n}</b><small>${CHAR[v.ps[j].ch].d}</small></span></button>`).join('')}</div>`;
  } else if (a.kind === 'store') {
    q = t('General Store: chọn 1 lá bạn muốn lấy.');
    acts = `<div class="mt-storepick">${v.store.map((c) => cardFace(c, `data-a="mt-store" data-id="${c.id}"`, 'sm ok')).join('')}</div>${holdHint()}`;
  }
  return `<div class="mt-ask ${a.kind}" role="alertdialog" aria-label="${t`Phản ứng`}"><p>${q}${a.ids?.length > 1 ? ` <small>${t('Hoặc chạm thẳng vào lá bạn muốn dùng.')}</small>` : ''}</p><div class="ctl">${acts}</div></div>`;
}

export function view() {
  const { S, esc, B, isHost, netBadge } = C;
  const v = S.view, me = v.me >= 0 ? v.me : 0, others = around(v, me), n = others.length + 1;
  const P = v.ps[v.me];
  const U = (S.ui.mt ||= { dis: [] });
  const gameKey = v.ps.map((p) => (p.bot ? '' : p.name) + p.ch).join(); // bot names follow the language
  if (lastGame !== gameKey) {
    lastGame = gameKey;
    lastSeq = null;
  }
  if (!v.myTurn || v.st !== 'main') Object.assign(U, { sel: null, pickT: null, mode: null, two: [], aim: null, shop: null });
  if (U.sel != null && !v.hand.some((c) => c.id === U.sel)) Object.assign(U, { sel: null, pickT: null });
  if (!v.myTurn || v.st !== 'discard') U.dis = [];
  U.dis = U.dis.filter((id) => v.hand.some((c) => c.id === id));
  const selI = v.hand.findIndex((c) => c.id === U.sel);
  const aim = aimed(U);
  const tgs = U.pickT != null ? null : aim ? aim.t : selI >= 0 && U.mode !== 'plus' ? v.tg[selI] : null;
  const selCard = selI >= 0 ? v.hand[selI] : null, selName = aim ? aim.name : selCard && CARD[selCard.k].n;

  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, 1, (i) => v.ps[i].alive);
  const seats = [me, ...others].map((j, k) => seat(v, j, k, n, U, tgs, T)).join('');
  const evCard = v.o.events
    ? `<div class="mtev" ${v.ev ? `data-info="mt:event:${v.ev}"` : ''} title="${v.ev ? EVENT[v.ev].d : ''}">${v.ev ? `${evIcon(v.ev)}<b>${EVENT[v.ev].n}</b><small>${EVENT[v.ev].d}</small>` : `${evIcon('calm')}<b>${t`High Noon`}</b><small>${t`Sự kiện đầu tiên lật ở vòng 2. Còn ${v.evLeft} thẻ.`}</small>`}</div>`
    : '';
  const mid = `<div class="mt-mid"><div class="pile">${cardBack()}<small>${t`${v.deck} lá`}</small>${mixCount(v.cap)}</div><div class="pile">${v.top ? cardFace(v.top, 'tabindex="-1" aria-disabled="true"', 'sm') : '<span class="mtslot"></span>'}<small>${t`Chồng bỏ`}</small></div>${evCard}
   ${v.store.length && v.ask?.kind !== 'store' ? `<div class="mt-store"><small>${t`General Store`}</small>${v.store.map((c) => cardFace(c, 'tabindex="-1" aria-disabled="true"', 'xs')).join('')}</div>` : ''}<div class="mt-round">${t`Vòng ${v.round}`}</div></div>`;

  // Status line and controls.
  const last = v.log[v.log.length - 1] || '';
  let now = '';
  if (v.phase === 'play') {
    if (v.ask) now = '';
    else if (v.wait && v.wait.who !== v.me) now = t`Đang chờ ${`<b>${nameOf(v, v.wait.who)}</b>`} ${WAITK[v.wait.kind] || ''}…`;
    else if (v.myTurn) now = `<span class="mehint">${t`Đến lượt bạn.`}</span>`;
    else now = `<span class="whose">${t`Lượt của ${`<b>${nameOf(v, v.turn)}</b>`}…`}</span>`;
  }
  let ctl = '';
  if (v.myTurn && v.st === 'main') {
    const parts = [`<span class="chip">${t`Bang! ${v.shots}/${v.shotLimit >= 99 ? '∞' : v.shotLimit} · tầm ${v.range}`}</span>`];
    if (selName && U.pickT != null) {
      const T = v.ps[U.pickT];
      parts.push(`<span class="mt-help">${t`${selName} ${esc(T.name)}: lấy lá nào?`}</span>`);
      if (T.n) parts.push(B('mt-pick', t('Lá trên tay (ngẫu nhiên)'), { cls: 'btn', data: 'data-v="hand"' }));
      T.eq.forEach((c) => parts.push(B('mt-pick', CARD[c.k].n, { cls: 'btn', data: `data-v="${c.id}"` })));
      parts.push(B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else if (selCard && U.mode === 'plus') {
      parts.push(`<span class="mt-help">${t`Chạm thêm một lá để bỏ cùng ${`<b>${CARD[selCard.k].n}</b>`}.`}</span>`, B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else if (selName) {
      parts.push(`<span class="mt-help">${t`Chọn người để ${`<b>${selName}</b>`}: ghế sáng viền cam là nhắm được.`}</span>`, tgs?.length <= 4 ? `<span class="aims">${tgs.map((j) => B('mt-tgt', t`Nhắm ${esc(v.ps[j].name)}`, { cls: 'btn', data: `data-i="${j}"` })).join('')}</span>` : '', B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else if (U.mode) {
      parts.push(`<span class="mt-help">${t`Chạm lá để bỏ (${(U.two || []).length}/${U.sk.cards}).`}</span>`, B('mt-cancel', t('Hủy'), { cls: 'ghost' }));
    } else {
      for (const s of v.skills) parts.push(B('mt-sk', SKILL[s.k], { cls: 'ghost', data: `data-v="${s.k}"` }));
      for (const c of P.eq) if (v.uses[c.id]) parts.push(B('mt-use', t`Dùng ${CARD[c.k].n}`, { cls: 'ghost green', data: `data-id="${c.id}" title="${CARD[c.k].d}"` }));
      if (v.beerGold) parts.push(B('mt-gold', t('Đổi 1 Beer lấy 1 vàng'), { cls: 'ghost' }));
      parts.push(B('mt-end', t('Hết lượt'), { cls: 'btn' }));
    }
    ctl = parts.join('');
  } else if (v.myTurn && v.st === 'discard') {
    const need = v.hand.length - v.limit;
    ctl = `<span class="mt-help">${t`Cuối lượt chỉ được giữ ${v.limit} lá: chạm chọn ${need} lá để bỏ (${U.dis.length}/${need}).`}</span>${B('mt-dis', t`Bỏ ${need} lá`, { cls: 'btn', dis: U.dis.length !== need })}`;
  }
  const shop = v.o.gold
    ? `<div class="mt-shop"><b>${t`Đồ nghề`}</b><span class="chip">${t`Bạn có ${P ? P.gold : 0} vàng`}</span>${v.shop
        .map(({ k, cost, moves }, i) => `<button class="mtitem${U.shop === i ? ' on' : ''}${moves.length ? '' : ' off'}" data-a="mt-buy" data-i="${i}" data-info="mt:item:${k}" ${moves.length ? '' : 'aria-disabled="true"'} title="${ITEM[k].d}">${itemIcon(k)}<span>${ITEM[k].n}<small>${t`${cost} vàng`} · ${ITEM[k].d}</small></span></button>`)
        .join('')}${v.shop[U.shop]?.moves.length ? moveList(v, v.shop[U.shop].k, v.shop[U.shop].moves, 'mt-move') : ''}${v.strips.length ? `<div class="mt-moves">${v.strips.map((s) => B('mt-strip', t`Phá ${ITEM[s.k].n} của ${nameOf(v, s.t)} (${s.cost} vàng)`, { cls: 'ghost', data: `data-i="${s.t}" data-v="${s.k}"` })).join('')}</div>` : ''}</div>`
    : '';
  const mine = P
    ? `<div class="mt-me"><div data-info="mt:role:${P.role}">${roleIcon(P.role)}<span><b>${ROLE[P.role].n}</b><small>${ROLE[P.role].d}</small></span></div><div data-info="mt:char:${P.ch}">${portrait(P.ch)}<span><b>${CHAR[P.ch].n}</b><small>${CHAR[P.ch].d}</small></span></div></div>`
    : '';
  const log = `<div class="mt-log" aria-label="${t`Nhật ký ván`}" tabindex="0"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>`;

  // Hand fanned at the bottom, as in UNO.
  const lay = layHand(v.hand.length, Math.max(80, Math.min(112, innerWidth * 0.14)));
  const hand = v.hand
    .map((c, i) => {
      let st = '';
      if (v.myTurn && v.st === 'discard') st = U.dis.includes(c.id) ? 'sel' : 'ok';
      else if (v.ask) st = v.ask.ids?.includes(c.id) ? 'ok' : '';
      else if (U.mode && v.myTurn) st = c.id === U.sel || U.two?.includes(c.id) ? 'sel' : U.mode === 'skill' && U.sk.ids && !U.sk.ids.includes(c.id) ? 'no' : 'ok';
      else if (v.myTurn && v.st === 'main') st = c.id === U.sel ? 'sel' : v.tg[i] ? 'ok' : 'no';
      return cardFace(c, `data-a="mt-card" data-id="${c.id}" style="${lay.card(i)}"`, st);
    })
    .join('');

  let over = '';
  if (v.phase === 'over') {
    const host = isHost();
    const won = v.winners.includes(v.me);
    const title = v.winner === 'law' ? t('Phe luật pháp thắng') : v.winner === 'outlaw' ? t('Kẻ cướp thắng') : v.winner === 'draw' ? t('Hòa!') : t('Kẻ phản bội thắng');
    const sides = v.sides ? `<p class="mt-sides">${v.sides.map((s) => `<span>${s.w === 'law' ? t('Phe luật pháp') : s.w === 'outlaw' ? ROLE.outlaw.n : esc(v.ps[s.who[0]].name)}: <b>${t`${s.hp}/${s.max} máu`}</b></span>`).join('')}</p>` : '';
    over = `<div class="shade"><div class="dlg mt-over" role="dialog" aria-label="${t`Kết thúc ván`}">${fxImg('win-' + v.winner) ? `<img class="mt-winart" src="${fxImg('win-' + v.winner)}" alt="">` : ''}<h2>${won ? t`Bạn thắng!` + ' ' : ''}${title}</h2><p>${esc(last)}</p>${sides}
      <ul class="mt-reveal">${v.ps.map((p, i) => `<li class="${v.winners.includes(i) ? 'win' : ''}">${roleIcon(p.role)}<span><b>${esc(p.name)}</b><small>${ROLE[p.role].n} · ${CHAR[p.ch].n}${p.alive ? '' : ` · ${t`đã gục`}`}</small></span></li>`).join('')}</ul>
      <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('mt-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
    if (U.closed) over = `<div class="ctl" style="margin-top:12px">${B('mt-open', t('Xem kết quả'), { cls: 'btn' })}${isHost() ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`;
  }

  queueMicrotask(after);
  return `<section class="band mt playing${lay.attr}><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b>${P ? `<span class="me-role" data-info="mt:role:${P.role}">${roleIcon(P.role)}${ROLE[P.role].n}${P.alive ? '' : ` · ${t`đã gục`}`}</span>` : ''}<span>${t`Còn ${v.ps.filter((p) => p.alive).length}/${n} tay súng`}</span>${netBadge()}${v.o.gold && P ? moreBtn(t`Đồ nghề · ${P.gold} vàng`, '.mt-shop') : ''}${moreBtn(t`Thông tin`)}</div>
   <div class="mt-table" data-n="${n}" style="${tableVars(n)}"><div class="mt-felt" aria-hidden="true">${T.flow}</div>${mid}${seats}</div>
   <p class="msg mt-msg" aria-live="polite">${esc(last)} ${now}</p>
   ${ctl ? `<div class="ctl mt-ctl">${ctl}</div>` : ''}
   ${over}
   ${moreBox(`<div class="mt-cols">${mine}${log}</div>
   ${shop}`)}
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
  fire: () => ({ t: '', cls: 'play', img: 'muzzle' }),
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
  capWarn(v, C.S.room.code, v.ps.length === 2 ? t`Xào bài đủ ${v.cap?.max} lần thì ván dừng, ai còn nhiều máu hơn thắng.` : t`Xào bài đủ ${v.cap?.max} lần thì ván dừng, phe nào còn nhiều máu nhất so với lúc đầu thắng.`);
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
    if (f.k !== 'play' && f.k !== 'fire') continue;
    const T = seatEl(f.t);
    if (T && (f.k === 'fire' || f.card.k === 'shot')) {
      // The picture is a spark falling straight down, so turn "down" towards the target.
      const q = centre(T);
      sprite('streak', p.x, p.y, 120, at + 0.1, 'fly', { '--dx': q.x - p.x + 'px', '--dy': q.y - p.y + 'px', '--rot': Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2 + 'rad' });
    } else if (f.k === 'fire') {
      continue;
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
        const c = v.hand.find((x) => x.id === first), ts = v.tg[v.hand.indexOf(c)] || [], a = { k: 'play', id: first, plus: id };
        Object.assign(U, { sel: null, mode: null });
        if (first !== id && ts.length) U.aim = { t: ts, a, grab: c.k === 'rag', name: CARD[c.k].n };
        render();
        return first === id || ts.length ? undefined : act(a);
      }
      if (U.mode === 'skill') {
        const s = U.sk;
        if (s.ids && !s.ids.includes(id)) return toast(t('Hãy chọn một lá trang bị viền xanh dương để bỏ.'));
        U.two = U.two?.includes(id) ? U.two.filter((x) => x !== id) : [...(U.two || []), id];
        const ids = U.two, full = ids.length === s.cards, a = { k: 'skill', s: s.k, ids };
        if (full) Object.assign(U, { mode: null, two: [], aim: s.t ? { t: s.t, a, name: t('bắn') } : null });
        render();
        return full && !s.t ? act(a) : undefined;
      }
      const tgs = v.tg[i];
      if (!tgs) return toast(v.why[i] || 'Không dùng được lá này lúc này.');
      U.aim = null;
      if (PLUS.includes(v.hand[i].k)) {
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
      if (U.aim) {
        const { a, grab } = U.aim;
        if (grab && v.ps[j].eq.length) {
          U.pickT = j;
          return render();
        }
        U.aim = null;
        render();
        return act({ ...a, t: j, ...(grab && { pick: 'hand' }) });
      }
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
      if (U.aim) {
        const { a } = U.aim;
        Object.assign(U, { aim: null, pickT: null });
        render();
        return act({ ...a, t: j, pick: b.dataset.v === 'hand' ? 'hand' : +b.dataset.v });
      }
      Object.assign(U, { sel: null, pickT: null });
      render();
      if (c && j != null) act({ k: 'play', id: c.id, t: j, pick: b.dataset.v === 'hand' ? 'hand' : +b.dataset.v });
      return;
    }
    case 'mt-cancel':
      Object.assign(U, { sel: null, pickT: null, mode: null, two: [], aim: null });
      return render();
    case 'mt-sk': {
      const s = v.skills.find((x) => x.k === b.dataset.v);
      if (!s) return;
      if (s.cards) Object.assign(U, { mode: 'skill', sk: s, two: [], sel: null });
      else if (s.t) U.aim = { t: s.t, a: { k: 'skill', s: s.k }, name: t('bắn') };
      else return act({ k: 'skill', s: s.k });
      return render();
    }
    case 'mt-use': {
      const c = v.ps[v.me].eq.find((x) => x.id === id), ts = v.uses[id];
      if (!c || !ts) return;
      if (!ts.length) return act({ k: 'use', id });
      U.aim = { t: ts, a: { k: 'use', id }, grab: c.k === 'cone' || c.k === 'cancan', name: CARD[c.k].n };
      return render();
    }
    case 'mt-gold':
      return act({ k: 'gold', id: v.hand.find((c) => c.k === 'beer')?.id });
    case 'mt-move':
    case 'mt-gear': {
      const mv = (a === 'mt-gear' ? v.ask.moves : v.shop[U.shop].moves)[+b.dataset.j], i = U.shop;
      U.shop = null;
      return act(a === 'mt-gear' ? { k: 'resp', use: 'use', ...mv } : { k: 'buy', i, ...mv });
    }
    case 'mt-strip':
      return act({ k: 'strip', t: +b.dataset.i, item: b.dataset.v });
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
    case 'mt-buy': {
      const i = +b.dataset.i, { moves } = v.shop[i];
      if (!moves.length) return;
      if (moves.length === 1 && moves[0].t == null && !moves[0].as) return act({ k: 'buy', i });
      U.shop = U.shop === i ? null : i;
      return render();
    }
    case 'mt-close':
      U.closed = true;
      return render();
    case 'mt-open':
      U.closed = false;
      return render();
  }
}
