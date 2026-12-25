// Cá Ngựa client: lobby options, the table view and its clicks. app.js passes its helpers in init().
// The board is turned so that your own stable is at the foot. Its picture and the pieces come from ca-ngua-art.js, and what
// moves on it (dice, horses) is timed by ca-ngua-fx.js: until that has come to rest, nothing is offered and nothing told.
import { moreBtn, moreBox } from './seats.js';
import { FIELDS, TRICKS } from './ca-ngua-cards.js';
import { SIDES, board, horse, die, block, yardAt, cardFace, trickIcon, fieldIcon, fieldsOf, cellAt } from './ca-ngua-art.js';
import { CN_IMG } from './art/ca-ngua/manifest.js';
import { painted, whenPainted } from './pics.js';
import { follow, animate, placeOf, stand, resting, rolling } from './ca-ngua-fx.js';
import { covers, init as lean } from './table3d.js';
import { thing, skinPic, housePic, halo } from './figures.js';
import { turnOrder } from './turns.js';
import { explain, holdHint } from './reader.js';
import { t, loc } from './i18n.js';
import { setText } from './patch.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }

export function init(ctx) {
  C = ctx;
  lean();
  const css = new URL('./ca-ngua.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
  setInterval(clock, 250);
  whenPainted(() => C.S.route === 'room' && C.S.room?.game === 'ca-ngua' && C.S.view && C.render());
}

export const meta = loc({ n: 'Cá Ngựa', cls: 'cn', sub: '2–4 người · tung xúc xắc, ra quân, đá ngựa, lên chuồng · chơi cùng bạn bè và máy' }, ['n', 'sub']);

/* ---------- Lobby ---------- */
export const PACKS = loc([
  { k: 'fields', n: 'Đường Làng', d: 'Đường đua có thêm ô đặc biệt: Gió Lốc bay tới trước, Cỏ Non được tung thêm, Đình Làng không bị đá, Vũng Bùn mắc kẹt một lượt.' },
  { k: 'tricks', n: 'Thẻ Mưu', d: 'Mỗi người giữ tối đa 3 thẻ để chọn mặt xúc xắc, tung lại, kéo lùi hay đổi chỗ với ngựa đối thủ… Dừng ở ô Hộp Mưu hoặc bị đá thì rút thêm thẻ.' },
  { k: 'team', n: 'Đồng Đội 2–2', d: 'Đúng 4 người: hai người ngồi đối diện là một đội, không đá nhau. Ai xong trước thì được đi giúp ngựa của bạn mình.' },
], ['n', 'd']);
const TWEAKS = loc([
  { k: 'one', n: 'Mặt 1 cũng ra quân', d: 'Một xúc xắc: 1 hoặc 6. Hai xúc xắc: đôi bất kỳ hoặc cặp 1 và 6. Tắt thì chỉ 6, hoặc chỉ đôi.' },
  { k: 'bonus', n: 'Đá ngựa được tung thêm', d: 'Đá một ngựa về nhà thì tung thêm một lần.' },
  { k: 'jump', n: 'Được nhảy qua ngựa khác', d: 'Tắt thì ngựa nào đứng giữa đường cũng chặn, không ai đi qua được.' },
  { k: 'easy', n: 'Vào thẳng chuồng', d: 'Không phải dừng đúng cửa chuồng. Đi dư mấy ô thì lên mấy bậc.' },
  { k: 'head', n: 'Ra sẵn một ngựa', d: 'Mỗi người bắt đầu với một ngựa đã ra quân.' },
], ['n', 'd']);
// The game in a few sentences; the ranked page shows them as well (rank-rules.js).
export const rules = (o = {}) => [
  o.dice === 1 ? t`Tung được số ra quân thì đưa một ngựa ra đường và được tung thêm.` : t`Tung được đôi hoặc cặp ra quân thì đưa một ngựa ra đường và được tung thêm. Không ra quân thì mỗi xúc xắc đi một ngựa, hoặc cả hai cho cùng một ngựa.`,
  o.jump ? t`Dừng đúng ô có ngựa đối thủ là đá nó về nhà.` : t`Dừng đúng ô có ngựa đối thủ là đá nó về nhà. Ngựa đứng chắn thì không ai vượt qua được.`,
  o.easy ? t`Đi hết vòng thì vào thẳng chuồng, dư mấy ô lên mấy bậc.` : t`Đi hết vòng, dừng đúng cửa chuồng, rồi tung số nào thì lên bậc số đó.`,
  t`Ai có đủ ${o.need || 4} ngựa ở các bậc cao nhất trước thì thắng.`,
];
export function opts(R, host) {
  const o = R.opts, dis = host ? '' : 'disabled';
  const seg = (key, vals, lab) => `<div class="seg" role="group" aria-label="${lab}">${vals.map((k) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${k}</button>`).join('')}</div>`;
  const bots = Math.max(0, o.seats - R.players.length);
  const tg = (x) => `<label class="chk"><input type="checkbox" id="opt-${x.k}" ${o[x.k] ? 'checked' : ''} ${dis}><span><b>${x.n}</b><small class="hint" style="display:block">${x.d}</small></span></label>`;
  return `<p>${t`Số người quanh bàn`}</p>${seg('seats', [2, 3, 4], t('Số người quanh bàn'))}
   <p class="hint">${bots ? t`Máy sẽ ngồi vào ${bots} ghế trống.` : t('Đủ người, không cần máy.')}</p>
   <p>${t`Số xúc xắc`}</p>${seg('dice', [1, 2], t('Số xúc xắc'))}
   <p>${t`Số ngựa phải lên chuồng để thắng`}</p>${seg('need', [1, 2, 4], t('Số ngựa phải lên chuồng để thắng'))}
   <p class="hint">${o.need === 4 ? t`Ván đủ 4 ngựa khoảng 20 đến 40 phút.` : t`Ván nhanh, khoảng 5 đến 15 phút.`}</p>
   <h3 style="margin-top:18px">${t`Bản mở rộng`}</h3>
   <div class="cn-opts">${PACKS.map(tg).join('')}</div>
   ${o.team && o.seats !== 4 && R.players.length < 4 ? `<p class="hint">${t`Đồng Đội cần đúng 4 người quanh bàn: hãy chọn 4.`}</p>` : ''}
   <h3 style="margin-top:18px">${t`Luật thêm`}</h3>
   <div class="cn-opts">${TWEAKS.map(tg).join('')}</div>
   <ol class="rules">${rules(o).map((x) => `<li>${x}</li>`).join('')}</ol>`;
}

/* ---------- Helpers ---------- */
const ride = (i, n = '') => horse(C.S.view.ps[i].c, n, '', skinPic(C.S, i)); // the rider of seat i
const nameOf = (v, i) => `<b>${C.esc(v.ps[i]?.name ?? '')}</b>`;
const rotOf = (v) => (2 - (v.ps[v.me]?.c ?? 2) + 4) % 4; // quarter turns that bring your stable to the foot
function clock() {
  for (const el of document.querySelectorAll('[data-cnt]')) {
    const s = Math.ceil(Math.max(0, +el.dataset.cnt - (Date.now() + C.S.skew)) / 1000);
    setText(el, s <= 12 ? s : ''); // only when it gets late
  }
}
const uniq = (list, f) => [...new Map(list.map((x) => [f(x), x])).values()];
const fieldOf = (v, c, at) => (at >= 0 && at <= 55 ? fieldsOf(v.o).find((f) => f.at === at % 14)?.k : null);

/* ---------- Reading things (reader.js) ---------- */
explain('cn', (kind, k) => {
  if (kind === 'trick') return TRICKS[k] && { pic: cardFace(k, '', '', 'span'), name: TRICKS[k].n, sub: TRICKS[k].when === 'roll' ? t`Thẻ Mưu · dùng trước khi tung` : t`Thẻ Mưu · dùng sau khi tung`, text: TRICKS[k].d };
  if (kind === 'field') return FIELDS[k] && { pic: `<span class="cn-fpic">${fieldIcon(k)}</span>`, name: FIELDS[k].n, sub: t`Ô đặc biệt`, text: FIELDS[k].d };
  const v = C.S.view, p = v?.ps?.[k];
  if (kind !== 'seat' || !p) return null;
  return { pic: ride(+k), name: C.esc(p.name), sub: t`Chuồng ${SIDES[p.c].n}`, text: p.out ? t`Đã rời bàn.` : t`${p.done}/${v.o.need} ngựa đã lên chuồng, đá được ${p.kicks} ngựa.` };
});

/* ---------- What you may choose ---------- */
// A choice is made in steps, each of them one press: whose horse, then (for some cards) which one of somebody else, or
// which die. Returns { list: what is still possible, step: 'own' | 'other' | 'die' | 'pips', or null when there is nothing }.
function choosing(v, U) {
  let list = U.card ? v.plays.filter((x) => x.c === U.card) : v.moves;
  if (U.own) list = list.filter((x) => x.p === U.own.p && x.k === U.own.k);
  const owns = uniq(list, (x) => x.p + '-' + x.k).length;
  return { list, step: !list.length ? null : U.card === 'so' ? 'pips' : owns > 1 ? 'own' : list[0].j != null ? 'other' : list.length > 1 ? 'die' : 'own' };
}
const send = (U, x) => {
  const { c, p, k, d, v, i, j } = x;
  Object.assign(U, { card: null, own: null });
  return C.act(c ? { k: 'card', c, p, h: k, v, i, j } : { k: 'move', p, h: k, d });
};
// A horse on the board was pressed, or the button that names it.
function pick(v, U, p, k) {
  const { list, step } = choosing(v, U), hits = list.filter((x) => (step === 'other' ? x.i === p && x.j === k : x.p === p && x.k === k));
  if (!hits.length) return;
  if (hits.length === 1) return send(U, hits[0]);
  U.own = { p, k };
  C.render();
}
// What a move does, in two or three words.
function does(v, x) {
  const p = v.ps[x.p], f = fieldOf(v, p.c, x.to), from = p.h[x.k];
  const main = x.hit != null ? t`đá ${C.esc(v.ps[x.hit].name)}` : from < 0 ? t`ra quân` : x.to > 55 ? t`lên bậc ${x.to - 55}` : x.to === 55 ? t`tới cửa chuồng` : t`đi ${x.to - from} ô`;
  return main + (f ? ` · ${FIELDS[f].n}` : '');
}

/* ---------- The board ---------- */
const pct = (u) => `${((u / 15) * 100).toFixed(2)}%`;
function yard(v, i, rot, T) {
  const p = v.ps[i], { x, y } = yardAt((p.c + rot) % 4), on = v.phase === 'play' && v.turn === i, pal = v.team && v.me >= 0 && i === (v.me + 2) % 4;
  return `<div class="cny cn${p.c}${housePic(C.S, i) && !p.out ? ' housed' : ''}${on ? ' turn' : ''}${i === v.me ? ' me' : ''}${p.out ? ' out' : ''}" data-seat="${i}" data-info="cn:seat:${i}" style="left:${pct(x)};top:${pct(y)}">${T.tag(i, i === v.me)}
   <span class="cn-nm"><b>${C.esc(p.name)}</b>${pal ? `<small>${t`đồng đội`}</small>` : ''}${v.o.tricks && i !== v.me && !p.out ? `<span class="cn-n" title="${t`${p.n} Thẻ Mưu`}"><i></i>${p.n}</span>` : ''}<span class="cn-home" title="${t`${p.done}/${v.o.need} ngựa đã lên chuồng`}">${Array.from({ length: v.o.need }, (_, n) => `<i class="${n < p.done ? 'on' : ''}"></i>`).join('')}</span></span>
   ${p.out ? `<span class="cn-left">${t`Đã rời bàn`}</span>` : ''}</div>`;
}
// aims: the squares you may press now; whoever stands before one of them lets it be seen.
function pieces(v, rot, marks, aims) {
  const stables = v.ps.map((p, i) => {
    const pic = !p.out && housePic(C.S, i), { x, y } = yardAt((p.c + rot) % 4);
    return pic ? `<span class="b3-p cn-b" style="left:${pct(x + 4.95)};top:${pct(y + 1.95)}">${halo(thing(C.S, i, 'house'))}<span class="b3-fig"><img src="${pic}" alt=""></span></span>` : '';
  }).join('');
  return stables + v.ps.flatMap((p, i) => (p.out ? [] : p.h.map((_, k) => {
    const skin = skinPic(C.S, i) && thing(C.S, i, 'skin');
    const s = placeOf(v, i, k, rot), can = marks.has(i + '-' + k), tag = can ? 'button' : 'span', home = s.cls === 'home';
    const veil = !can && aims.some((a) => covers(s, a, 1.9)), won = v.phase === 'over' && (i === v.winner || (v.team && i === (v.winner + 2) % 4));
    return `<${tag} class="b3-p cn-h cn${p.c} ${s.cls}${can ? ' can' : ''}${veil ? ' veil' : ''}${won ? ' won' : ''}${v.turn === i && v.phase === 'play' && !home ? ' mine' : ''}${p.mud[k] ? ' mud' : ''}${p.ward[k] ? ' ward' : ''}" data-h="${i}-${k}" ${can ? `data-a="cn-h" data-p="${i}" data-k="${k}" aria-label="${t`Ngựa ${k + 1} của ${C.esc(p.name)}`}"` : ''} style="${stand(s)}">${skin ? `${halo(skin)}<i class="cn-disc"></i>` : '<i class="b3-sh"></i>'}<span class="b3-fig">${ride(i, k + 1)}</span></${tag}>`;
  }))).join('');
}

/* ---------- Beside the board ---------- */
function buttons(v, U) {
  const { B } = C, { list, step } = choosing(v, U), p = v.ps[v.me];
  const whose = (i) => (i === v.me ? '' : ` <small>${t`của ${C.esc(v.ps[i].name)}`}</small>`);
  const tile = (i, k, text) => `<button class="cn-go" data-a="cn-pick" data-p="${i}" data-k="${k}">${ride(i, k + 1)}<span><b>${t`Ngựa ${k + 1}`}${whose(i)}</b><small>${text}</small></span></button>`;
  if (!U.card && v.st === 'roll') return `<button id="cn-roll" class="btn big cn-roll" data-a="cn-roll">${die(p.last[0] || 6, 'sm')}${t`Tung xúc xắc`}</button>`;
  const back = U.card || U.own ? `<div class="ctl">${B('cn-back', t('Chọn lại'), { cls: 'ghost' })}</div>` : '';
  const head = U.card ? `<p class="cn-q"><b>${TRICKS[U.card].n}</b>: ${step === 'pips' ? t`chọn mặt xúc xắc` : step === 'other' ? t`chọn ngựa đối thủ` : t`chọn ngựa`}</p>` : '';
  const box = (tiles) => `${head}<div class="cn-list">${tiles.join('')}</div>${back}`;
  switch (step) {
    case 'pips': return `${head}<div class="cn-pips">${list.map((x) => `<button class="cn-pip" data-a="cn-so" data-v="${x.v}" aria-label="${x.v}">${die(x.v)}</button>`).join('')}</div>${back}`;
    case 'die': return box(list.map((x) => `<button class="cn-go" data-a="cn-d" data-d="${x.d}">${die(x.d, 'sm')}<span><b>${t`Ngựa ${x.k + 1}`}${whose(x.p)}</b><small>${does(v, x)}</small></span></button>`));
    case 'other': return box(list.map((x) => tile(x.i, x.j, U.card === 'day' ? t`lùi ${v.ps[x.i].h[x.j] - x.to} ô` : t`đổi chỗ`)));
    case 'own': return box(uniq(list, (x) => x.p + '-' + x.k).map((x) => {
      const same = list.filter((y) => y.p === x.p && y.k === x.k);
      return tile(x.p, x.k, U.card === 'bua' ? t`không bị đá` : U.card === 'doi' ? t`chọn ngựa này` : [...new Set(same.map((y) => does(v, y)))].join(' / '));
    }));
  }
  return `<p class="cn-wait">${t`Không có ngựa nào đi được.`}</p>${v.plays.length ? `<div class="ctl">${B('cn-pass', t('Bỏ qua'), { cls: 'ghost' })}</div>` : ''}`;
}
// Your trick cards; the ones that can be played now shine.
function hand(v, U, idle) {
  if (!v.o.tricks || v.me < 0 || v.ps[v.me].out || v.phase !== 'play') return '';
  const can = idle && v.myTurn ? new Set(v.plays.map((x) => x.c)) : new Set();
  return `<div class="cn-hand" aria-label="${t`Thẻ Mưu của bạn`}">${v.cards.map((c) => cardFace(c, `data-a="cn-card" data-c="${c}" ${can.has(c) ? '' : 'aria-disabled="true"'}`, (can.has(c) ? 'ok' : '') + (U.card === c ? ' sel' : ''))).join('') || `<small>${t`Chưa có Thẻ Mưu. Dừng ở ô Hộp Mưu để rút.`}</small>`}</div>`;
}
// How far everybody is, in one line each: the horses they need, on their way to the highest stairs.
function race(v) {
  const most = Array.from({ length: v.o.need }, (_, n) => 62 - n).reduce((a, b) => a + b, 0);
  const far = (p) => p.h.slice().sort((a, b) => b - a).slice(0, v.o.need).reduce((a, x) => a + x + 1, 0);
  return `<ul class="cn-race">${v.ps.map((p, i) => `<li class="cn${p.c}${p.out ? ' gone' : ''}${v.turn === i && v.phase === 'play' ? ' on' : ''}">${ride(i)}<span class="who">${C.esc(p.name)}</span><span class="bar"><i style="width:${((far(p) / most) * 100).toFixed(1)}%"></i></span><b>${p.done}/${v.o.need}</b></li>`).join('')}</ul>`;
}
// The dice as they lie: the last throw, with those already used put back.
function dice(v, roll, idle) {
  const d = roll?.d || (v.dice.length ? v.dice : v.fx.findLast((f) => f.k === 'roll')?.d), rest = v.left.slice();
  if (!d || roll) return Array.from({ length: v.o.dice }, () => die(6, 'used')).join(''); // in the air they are over the board
  return d.map((x, n) => {
    const at = rest.indexOf(x);
    if (at >= 0) rest.splice(at, 1);
    return block(x, idle && v.dice.length && at < 0 ? 'data-used' : '', `--yaw:${n ? -20 : 18}deg`);
  }).join('');
}

/* ---------- The end ---------- */
function ending(v, U) {
  const { B, esc } = C, host = C.isHost(), w = v.ps[v.winner], pal = v.team && !v.ps[(v.winner + 2) % 4].out ? (v.winner + 2) % 4 : null;
  if (U.closed) return `<div class="ctl">${B('cn-open', t('Xem kết quả'), { cls: 'btn' })}${host ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`;
  const won = v.winner === v.me || (pal != null && pal === v.me), all = (p) => p.h.reduce((a, x) => a + x + 1, 0);
  const list = v.ps.map((p, i) => ({ p, w: (i === v.winner || i === pal ? 1e6 : 0) - (p.out ? 1e6 : 0) + p.done * 1000 + all(p) })).sort((a, b) => b.w - a.w);
  const head = won ? (v.team ? t('Đội bạn thắng!') : t('Bạn thắng!')) : pal != null ? t`${esc(w.name)} và ${esc(v.ps[pal].name)} thắng!` : t`${esc(w.name)} thắng!`;
  return `<div class="shade"><div class="dlg cn-over" role="dialog" aria-label="${t`Kết thúc ván`}"><div class="cn-won">${ride(v.winner)}${pal != null ? ride(pal) : ''}</div><h2>${head}</h2>
    <ol class="cn-rank">${list.map(({ p }) => `<li>${ride(v.ps.indexOf(p))}<span>${esc(p.name)}</span><small>${p.out ? t`đã rời bàn` : t`${p.done} ngựa lên chuồng, đá ${p.kicks}`}</small></li>`).join('')}</ol>
    <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('cn-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
}

/* ---------- The whole table ---------- */
export function view() {
  const { S, esc, netBadge } = C, v = S.view, U = (S.ui.cn ||= {});
  follow(v, S.room.code, C.render);
  const idle = resting(), roll = rolling(), rot = rotOf(v), key = `${v.turn}${v.st}${v.fx.at(-1)?.seq}`;
  if (U.key !== key) Object.assign(U, { key, card: null, own: null });
  const mine = v.phase === 'play' && v.myTurn && idle, ch = mine && (v.st === 'move' || U.card) ? choosing(v, U) : null;
  const marks = new Set(!ch || ch.step === 'pips' ? [] : ch.list.filter((x) => x.k != null || x.j != null).map((x) => (ch.step === 'other' ? x.i + '-' + x.j : x.p + '-' + x.k)));
  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, 1, (i) => !v.ps[i].out);

  // Where the moves on offer end.
  const ends = ch ? uniq(ch.list.filter((x) => x.to != null && x.p != null), (x) => x.p + ':' + x.to).map((x) => {
    const at = cellAt((v.ps[x.p].c + rot) % 4, x.to);
    return `<button class="cn-to cn${v.ps[x.p].c}${x.hit != null ? ' hit' : ''}" data-a="cn-to" data-p="${x.p}" data-to="${x.to}" style="left:${pct(at.x)};top:${pct(at.y)}" aria-label="${t`Ngựa ${x.k + 1}`}: ${does(v, x)}"></button>`;
  }).join('') : '';
  const aims = !ch ? [] : ch.list.flatMap((x) => [x.to != null && x.p != null && cellAt((v.ps[x.p].c + rot) % 4, x.to), x.k != null && x.p != null && placeOf(v, x.p, x.k, rot), x.j != null && placeOf(v, x.i, x.j, rot)]).filter(Boolean);
  const thrown = roll ? roll.d.map((n, x) => block(n, `data-die="${x}"`, `left:${x ? 57 : roll.d.length > 1 ? 43 : 50}%;top:${x ? 52 : 48}%;--yaw:${x ? 19 : -13}deg`)).join('') : '';
  const spots = fieldsOf(v.o).flatMap((f) => [0, 1, 2, 3].map((q) => cellAt(q, f.at)).map((p) => `<i class="cn-spot" data-info="cn:field:${f.k}" style="left:${pct(p.x)};top:${pct(p.y)}"></i>`)).join('');

  let now = '', ctl = '';
  if (v.phase === 'play' && idle) now = v.myTurn ? `<span class="mehint">${v.st === 'roll' ? t`Đến lượt bạn.` : t`Chọn ngựa để đi.`}</span>` : `<span class="whose">${t`Lượt của ${nameOf(v, v.turn)}…`}</span>`;
  if (v.phase === 'play' && v.me >= 0 && !v.ps[v.me].out) {
    if (mine && v.st === 'move' && !U.card && v.moves.length < 2 && !v.plays.length) ctl = `<p class="cn-wait">${v.moves.length ? t`Chỉ có một nước, ngựa tự đi.` : t`Không có ngựa nào đi được.`}</p>`;
    else if (mine) ctl = buttons(v, U);
    else ctl = `<p class="cn-wait">${v.myTurn ? '' : t`Chờ tới lượt bạn…`}</p>`;
  }
  const over = v.phase === 'over' && idle ? ending(v, U) : '';
  const cards = hand(v, U, idle), held = cards && ' cards';
  const msg = roll ? t`${esc(v.ps[roll.who].name)} tung xúc xắc…` : esc(v.msg);
  queueMicrotask(() => {
    if (C.S.view !== v || !document.querySelector('.cn-table')) return;
    animate(v, rot, (i, kind) => thing(C.S, i, kind));
  });
  Object.values(CN_IMG.fx).forEach(painted); // fetched now, so that the first kick has its scene
  const ground = ['nen', 'go'].map((k) => (painted(CN_IMG[k]) ? `--${k}:url(${CN_IMG[k]})` : '')).filter(Boolean).join(';');
  return `<section class="band cn playing" style="${ground}"><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b><span>${t`Cần ${v.o.need} ngựa lên chuồng`}${PACKS.filter((x) => (x.k === 'team' ? v.team : v.o[x.k])).map((x) => ` · ${x.n}`).join('')}</span>${netBadge()}${moreBtn(t`Thông tin`)}</div>
   <div class="cn-table${held}" data-n="${v.ps.length}">
    <div class="cn-board b3"><div class="b3-flat"><div class="cn-ground"><div class="cn-mat" aria-hidden="true"></div>${board(rot, v.o)}${spots}${v.ps.map((_, i) => yard(v, i, rot, T)).join('')}${ends}</div><div class="cn-top b3-up">${pieces(v, rot, marks, aims)}${thrown}</div></div></div>
    <div class="cn-side${held}${U.card ? ' picking' : ''}"><p class="msg cn-msg" aria-live="polite">${msg} ${now}</p>
     <div class="cn-dice cn${v.ps[roll ? roll.who : v.turn].c}">${dice(v, roll, idle)}${mine ? `<span class="cn-clock" data-cnt="${v.until}"></span>` : ''}</div>
     <div class="cn-ctl">${ctl}${U.closed ? over : ''}</div>${cards}${race(v)}</div>
   </div>
   ${U.closed ? '' : over}
   ${moreBox(`<div class="cn-cols"><div class="cn-log" tabindex="0" aria-label="${t`Nhật ký ván`}"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div><ul class="cn-law">${rules(v.o).map((x) => `<li>${x}</li>`).join('')}</ul>${v.o.fields || v.o.tricks ? `<ul class="cn-key">${uniq(fieldsOf(v.o), (f) => f.k).map((f) => `<li data-info="cn:field:${f.k}">${fieldIcon(f.k)}<b>${FIELDS[f.k].n}</b><span>${FIELDS[f.k].d}</span></li>`).join('')}${v.o.tricks ? Object.keys(TRICKS).map((c) => `<li data-info="cn:trick:${c}"><span>${trickIcon(c)}</span><b>${TRICKS[c].n}</b><span>${TRICKS[c].d}</span></li>`).join('') : ''}</ul>${holdHint()}` : ''}</div>`)}
  </div></section>`;
}

/* ---------- Clicks ---------- */
export function click(a, b) {
  const { S, act, toast, render } = C, v = S.view;
  if (!v) return;
  const U = (S.ui.cn ||= {}), D = b.dataset;
  switch (a) {
    case 'cn-roll': return act({ k: 'roll' });
    case 'cn-pass': return act({ k: 'pass' });
    case 'cn-h': case 'cn-pick': return pick(v, U, +D.p, +D.k);
    case 'cn-to': {
      // Two horses may get to the same square: then the horse has to be pressed.
      const x = choosing(v, U).list.filter((y) => y.p === +D.p && y.to === +D.to);
      return x.length === 1 ? send(U, x[0]) : toast('Hai ngựa cùng tới được ô này, hãy chọn ngựa.');
    }
    case 'cn-d': { const x = choosing(v, U).list.find((y) => y.d === +D.d); return x && send(U, x); }
    case 'cn-so': { const x = v.plays.find((y) => y.c === 'so' && y.v === +D.v); return x && send(U, x); }
    case 'cn-card': {
      const c = D.c, list = v.plays.filter((x) => x.c === c), when = TRICKS[c].when;
      if (!list.length) return toast(!v.myTurn ? 'Chưa tới lượt bạn.' : v.played ? 'Mỗi lượt chỉ dùng được một Thẻ Mưu.' : when === 'roll' && v.st === 'move' ? 'Thẻ này dùng trước khi tung xúc xắc.' : when === 'move' && v.st === 'roll' ? 'Thẻ này dùng ngay sau khi tung xúc xắc.' : 'Thẻ này chưa dùng được lúc này.');
      if (!resting()) return;
      if (U.card === c) Object.assign(U, { card: null, own: null });
      else {
        Object.assign(U, { card: c, own: null });
        if (list.length === 1) return send(U, list[0]);
      }
      return render();
    }
    case 'cn-back': Object.assign(U, { card: U.own ? U.card : null, own: null }); return render();
    case 'cn-close': U.closed = true; return render();
    case 'cn-open': U.closed = false; return render();
  }
}
