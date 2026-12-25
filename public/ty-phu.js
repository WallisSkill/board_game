// Cờ Tỷ Phú client: lobby options, the table view and its clicks. app.js passes its helpers in init().
// The board and all sums come from ty-phu-data.js, pictures from ty-phu-art.js, and what moves is timed by ty-phu-fx.js: until
// that has come to rest, nothing is offered and nothing told. The middle of the board shows the dice or, when a square is
// looked at, its deed; beside the board are the players and whatever you may press.
import { moreBtn, moreBox } from './seats.js';
import { MAPS, mapOf, REGIONS, LEVELS, ROLES, GOALS, SHARES, LOT, TAX, TRAINS, POWER, rent, whole, buildCost, whyNot, mortgage, redeem, sellBack, held, sharePrice, sharesLeft, shareValue, unload, taxOf, money, cash } from './ty-phu-data.js';
import { FINE, FLIGHT, PASSES } from './games/ty-phu.js';
import { thirdFace, icon, squareIcon, regionIcon, token, roleIcon, eventCard, die, block, house, person, coin, SEAT } from './ty-phu-art.js';
import { TP_IMG } from './art/ty-phu/manifest.js';
import { FIG_IMG } from './art/nhan-vat/manifest.js';
import { painted, whenPainted } from './pics.js';
import { follow, animate, placeOf, stand, falling, resting, rolling, due, cell, G, lay, upright } from './ty-phu-fx.js';
import { covers, init as lean } from './table3d.js';
import { thing, skinPic, housePic, halo, rider, glory } from './figures.js';
import { turnOrder } from './turns.js';
import { explain } from './reader.js';
import { t, loc } from './i18n.js';
import { setText } from './patch.js';
import { entrance, ready } from './cut.js';
import { warm } from './feats.js';
import { warmWays } from './wrath.js';

let M = MAPS.small; // the map of the game on the page, set before anything is drawn or pressed
let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }

export function init(ctx) {
  C = ctx;
  lean();
  const css = new URL('./ty-phu.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
  setInterval(clock, 250);
  upright.addEventListener('change', () => C.S.route === 'room' && C.S.room?.game === 'ty-phu' && C.S.view && C.render()); // the large board lies down or stands up
  whenPainted(() => C.S.route === 'room' && C.S.room?.game === 'ty-phu' && C.S.view && C.render());
}

export const meta = loc({ n: 'Cờ Tỷ Phú', cls: 'tp', sub: '2–10 người · đi khắp Việt Nam mua đất, xây nhà, thu tiền thuê · chơi cùng bạn bè và máy' }, ['n', 'sub']);

/* ---------- Lobby ---------- */
export const PACKS = loc([
  { k: 'news', n: 'Bản Tin', d: 'Đầu mỗi vòng có một vùng lên cơn sốt hoặc vắng khách: tiền thuê ở đó tăng hoặc giảm một nửa.' },
  { k: 'roles', n: 'Nghề Nghiệp', d: 'Mỗi người một nghề với lợi thế riêng: xây rẻ hơn, chợ thu gấp đôi, không mất tiền ra Trại Giam… Tám nghề tất cả.' },
  { k: 'goals', n: 'Nhiệm Vụ Mật', d: 'Mỗi người giữ kín một nhiệm vụ. Làm xong được thưởng 300 triệu và nhận nhiệm vụ mới.' },
], ['n', 'd']);
// The rules of the large map that may be left out.
const BIG = loc([
  { k: 'speed', n: 'Xúc xắc thứ ba', d: 'Cho đi thêm vài ô, hoặc ra Xe Khách: xong lượt đi thì xe chở bạn tới mảnh đất chưa ai mua gần nhất.' },
  { k: 'stocks', n: 'Sàn Chứng Khoán', d: 'Đi qua Sàn thì được mua cổ phiếu của một vùng. Ai trả tiền thuê ở vùng đó, mỗi cổ phiếu được chia một phần mười.' },
  { k: 'scarce', n: 'Khan hiếm nhà', d: 'Cả bàn chỉ có chừng ấy cấp nhà. Hết thì phải chờ có người bán bớt.' },
], ['n', 'd']);
const SIZES = loc([{ k: 'small', n: 'Bàn thường', d: '32 ô, 2 đến 6 người.' }, { k: 'big', n: 'Bàn lớn', d: '48 ô, 2 đến 10 người. Có thêm hai vùng đất, nhà ga, điện nước, thuế và Cao Ốc.' }], ['n', 'd']);
const TWEAKS = loc([
  { k: 'auction', n: 'Đấu giá', d: 'Ai dừng ở đất trống mà không mua thì cả bàn đấu giá mảnh đó.' },
  { k: 'trade', n: 'Trao đổi', d: 'Tới lượt mình được đề nghị đổi đất và tiền với người khác.' },
  { k: 'mono', n: 'Trọn 3 vùng là thắng', d: 'Ai có trọn 3 vùng thì thắng ngay, không cần chờ hết vòng.' },
], ['n', 'd']);
// The game in a few sentences; the ranked page shows them as well (rank-rules.js).
export const rules = (o = {}) => [
  t`Tung hai xúc xắc và đi quanh bàn. Dừng ở đất trống thì được mua, dừng ở đất người khác thì trả tiền thuê.`,
  t`Trước khi tung, bạn xây thêm nhà trên đất của mình: mỗi vòng một cấp trên mỗi mảnh. Có trọn một vùng thì tiền thuê gấp đôi.`,
  t`Qua Sân Nhà nhận ${money(mapOf({ o }).wage)}. Tung đôi được đi tiếp, đôi ba lần liền thì vào Trại Giam.`,
  o.rounds === 0 ? t`Ai không trả nổi tiền thì phá sản. Người cuối cùng còn trụ lại thắng.` : t`Hết ${o.rounds || 20} vòng, ai có tổng tài sản lớn nhất thì thắng.`,
  ...(o.map !== 'big' ? [] : [
    t`Càng nhiều nhà ga thu càng cao. Dừng ở ga của mình thì được đi tàu sang ga khác của mình.`,
    t`Trong trao đổi có thể tặng nhau vé ở miễn phí: dừng ở đất của người tặng mà không mất tiền.`,
    ...BIG.filter((x) => o[x.k]).map((x) => `${x.n}: ${x.d}`),
  ]),
];
export function opts(R, host) {
  const o = R.opts, big = o.map === 'big', dis = host ? '' : 'disabled';
  const seg = (key, vals, lab, name = (k) => k) => `<div class="seg" role="group" aria-label="${lab}">${vals.map((k) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${name(k)}</button>`).join('')}</div>`;
  const bots = Math.max(0, o.seats - R.players.length);
  const tg = (x) => `<label class="chk"><input type="checkbox" id="opt-${x.k}" ${o[x.k] ? 'checked' : ''} ${dis}><span><b>${x.n}</b><small class="hint" style="display:block">${x.d}</small></span></label>`;
  return `<p>${t`Bàn cờ`}</p>${seg('map', SIZES.map((x) => x.k), t('Bàn cờ'), (k) => SIZES.find((x) => x.k === k).n)}
   <p class="hint">${SIZES.find((x) => x.k === (big ? 'big' : 'small')).d}</p>
   <p>${t`Số người quanh bàn`}</p>${seg('seats', Array.from({ length: mapOf({ o }).seats - 1 }, (_, k) => k + 2), t('Số người quanh bàn'))}
   <p class="hint">${bots ? t`Máy sẽ ngồi vào ${bots} ghế trống.` : t('Đủ người, không cần máy.')}</p>
   <p>${t`Số vòng chơi`}</p>${seg('rounds', [12, 20, 30, 0], t('Số vòng chơi'), (k) => k || t`Đến cùng`)}
   <p class="hint">${o.rounds ? t`Hết ${o.rounds} vòng thì ai giàu nhất thắng.` : t`Chơi tới khi chỉ còn một người, có thể hơn một tiếng. Sau ${mapOf({ o }).late} vòng, mỗi vòng tiền thuê tăng thêm 10%.`}</p>
   ${big ? `<h3 style="margin-top:18px">${t`Luật của bàn lớn`}</h3><div class="tp-opts">${BIG.map(tg).join('')}</div>` : ''}
   <h3 style="margin-top:18px">${t`Bản mở rộng`}</h3><div class="tp-opts">${PACKS.map(tg).join('')}</div>
   <h3 style="margin-top:18px">${t`Luật thêm`}</h3><div class="tp-opts">${TWEAKS.map(tg).join('')}</div>
   <ol class="rules">${rules(o).map((x) => `<li>${x}</li>`).join('')}</ol>`;
}

/* ---------- Helpers ---------- */
const nameOf = (v, i) => `<b>${C.esc(v.ps[i]?.name ?? '')}</b>`;
const tok = (i, cls = '') => token(i, cls, skinPic(C.S, i));
const wears = (i, kind) => thing(C.S, i, kind);
const sum = (n) => `<span class="tp-sum">${coin}${cash(n)}</span>`;
function clock() {
  for (const el of document.querySelectorAll('[data-tpt]')) {
    const s = Math.ceil(Math.max(0, +el.dataset.tpt - (Date.now() + C.S.skew)) / 1000);
    setText(el, s <= +(el.dataset.late || 99) ? s : '');
  }
}
let feed = []; // the latest lines of the log, the newest first: a phone held upright shows them under the buttons
const timer = (v, late = 99) => `<span class="tp-clock" data-tpt="${v.until}" data-late="${late}"></span>`;
const mineOf = (v, i) => M.lands.filter((s) => v.own[s]?.o === i);
const hue = (s) => (M.squares[s].r != null ? REGIONS[M.squares[s].r].c : '#d23b2a');
// A land as a chip to press: its colour, name and what it is worth mentioning about it.
const chip = (v, s, attrs, on = false, note = '') => `<button class="tp-chip${on ? ' on' : ''}${v.own[s]?.mort ? ' mort' : ''}" style="--rc:${hue(s)}" ${attrs}><span>${M.squares[s].n}</span>${v.own[s]?.lv ? `<i class="lv">${'▲'.repeat(v.own[s].lv)}</i>` : ''}${note ? `<small>${note}</small>` : ''}</button>`;

/* ---------- Reading things (reader.js) ---------- */
const WHAT = loc({
  home: 'Nơi mọi người xuất phát. Mỗi lần đi qua hoặc dừng lại thì nhận lương.', jail: 'Dừng ở đây là bị giữ lại. Nộp tiền, dùng Giấy Bảo Lãnh hoặc tung được đôi thì ra; ở đủ ba lượt thì phải nộp tiền.',
  fest: 'Chọn một mảnh đất của bạn để mở hội: tiền thuê ở đó gấp đôi, tới khi có người mở hội ở chỗ khác.', fly: 'Trả 60 triệu để bay tới ô nào cũng được, hoặc ở lại.',
  toll: 'Trả 100 triệu vào hũ Xổ Số.', lot: 'Ôm trọn cái hũ. Hũ luôn có ít nhất 100 triệu, cộng các khoản phạt và phí của cả bàn.', event: 'Rút một câu chuyện: được tiền, mất tiền, đi đâu đó, hoặc nhận một thẻ để dành.',
  market: 'Tiền thuê tính theo số nút xúc xắc, càng nhiều chợ càng đắt: 1 chợ ×6, 2 chợ ×14, 3 chợ ×28.',
  markets: 'Tiền thuê tính theo số nút xúc xắc, càng nhiều chợ càng đắt: 1 chợ ×6, 2 chợ ×14, 3 chợ ×28, 4 chợ ×44.',
  rail: 'Càng nhiều nhà ga thu càng cao: 50, 100, 200, 400 triệu. Dừng ở ga của mình thì được đi tàu sang ga khác của mình.',
  util: 'Tiền thuê là số nút xúc xắc ×10. Có cả Điện Gió và Nhà Máy Nước thì ×24.',
  tax: 'Nộp vào hũ Xổ Số 150 triệu hoặc một phần mười tiền mặt, tùy bạn chọn.',
  stock: 'Đi qua hoặc dừng ở đây thì được mua cổ phiếu của một vùng. Ai trả tiền thuê ở vùng đó, mỗi cổ phiếu được chia một phần mười, trừ vào phần của chủ đất.',
  stockOff: 'Ván này Sàn đóng cửa. Không có gì xảy ra.',
});
// What a square is, in words.
const what = (q) => WHAT[q.k === 'market' && M.markets.length > 3 ? 'markets' : q.k === 'stock' && !C.S.view?.o?.stocks ? 'stockOff' : q.k];
const SORT = loc({ market: 'Khu chợ', rail: 'Nhà ga', util: 'Điện nước' });
const LVS = () => LEVELS.slice(0, M.top + 1);
explain('tp', (kind, k) => {
  const v = C.S.view;
  M = mapOf(v);
  if (kind === 'role') return ROLES[k] && { pic: `<span class="tp-rd">${roleIcon(k)}</span>`, name: ROLES[k].n, sub: t`Nghề Nghiệp`, text: ROLES[k].d };
  if (kind === 'seat') {
    const p = v?.ps?.[k];
    return p && [{ pic: tok(+k, 'xl'), name: C.esc(p.name), sub: p.alive ? t`${money(p.cash)} tiền mặt, tổng tài sản ${money(p.all)}` : t`Đã phá sản`, text: [p.bail && t`Có ${p.bail} Giấy Bảo Lãnh.`, p.half && t`Có ${p.half} Phiếu Giảm Giá.`, p.done && t`Đã xong ${p.done} nhiệm vụ mật.`, ...M.regions.filter((r) => held(v, +k, r)).map((r) => t`${held(v, +k, r)} cổ phiếu ${REGIONS[r].n}.`), ...Object.entries(v.passes || {}).filter(([x]) => x.endsWith(`>${k}`)).map(([x, n]) => t`${n} vé ở miễn phí của ${C.esc(v.ps[+x.split('>')[0]].name)}.`), mineOf(v, +k).map((s) => M.squares[s].n).join(', ')].filter(Boolean).join('<br>') },
      p.role && { pic: `<span class="tp-rd">${roleIcon(p.role)}</span>`, name: ROLES[p.role].n, sub: t`Nghề Nghiệp`, text: ROLES[p.role].d }];
  }
  const q = kind === 'sq' && M.squares[k];
  if (!q) return null;
  const tail = q.k === 'land' ? LVS().map((n, lv) => `${n}: ${cash(rentAt(+k, lv))}`).join('<br>') : what(q);
  return { pic: `<span class="tp-rd">${squareIcon(q)}</span>`, name: q.n, sub: q.k === 'land' ? t`${REGIONS[q.r].n} · giá ${money(q.p)}` : q.p ? `${SORT[q.k]} · ${t`giá ${money(q.p)}`}` : '', text: tail };
});
// The plain rent of a level, with nothing else at work.
const rentAt = (s, lv) => rent({ o: { map: M.k }, own: { [s]: { o: 0, lv } }, ps: [{}] }, s);

/* ---------- The board ---------- */
function square(v, s, U, marks) {
  const q = M.squares[s], x = v.own[s], { x: cx, y: cy } = cell(s), corner = ['home', 'jail', 'fest', 'fly'].includes(q.k);
  const hot = v.news && q.r === v.news.r;
  const cls = ['tpc', 'q-' + q.k, corner && 'corner', x && 'owned', x?.mort && 'mort', marks.has(s) && 'can', U.look === s && 'look', v.fest === s && 'party', v.pend?.sq === s && 'sale'].filter(Boolean).join(' ');
  const due = x && !x.mort ? rent(v, s) : q.p, foot = !q.p ? '' : x?.mort ? t`cầm` : due < 1000 ? due : cash(due); // no room for the unit unless it is another one
  return `<button class="${cls}" data-a="tp-sq" data-s="${s}" data-sq="${s}" data-info="tp:sq:${s}" style="grid-area:${cy + 1}/${cx + 1};${q.r != null ? `--rc:${REGIONS[q.r].c};` : ''}${x ? `--pc:${SEAT[x.o]};` : ''}" aria-label="${q.n}${x ? `, ${C.esc(v.ps[x.o].name)}${x.lv ? `, ${LEVELS[x.lv]}` : ''}` : ''}"><span class="art">${squareIcon(q)}</span><b>${q.n}</b>${foot !== '' ? `<small>${foot}</small>` : ''}${hot ? `<em class="${v.news.up ? 'up' : 'dn'}">${v.news.up ? '▲' : '▼'}</em>` : ''}</button>`;
}
// The deed of a square: what it costs, what it brings, and what its owner may do with it now.
function deed(v, s, U, idle) {
  const q = M.squares[s], x = v.own[s], { B } = C, mine = x?.o === v.me, P = v.pend, raise = P?.k === 'debt' && P.who === v.me && idle, free = (v.myTurn && idle) || raise;
  const close = U.look != null && P?.sq !== s ? `<button class="tp-x" data-a="tp-shut" aria-label="${t`Đóng`}">×</button>` : '';
  const head = `<header style="--rc:${hue(s)}">${squareIcon(q)}<span><b>${q.n}</b><small>${q.k === 'land' ? REGIONS[q.r].n : SORT[q.k] || ''}</small></span>${close}</header>`;
  if (!q.p) return `<div class="tp-deed">${head}<div class="in"><p>${what(q)}</p>${q.k === 'stock' && v.o.stocks ? shareTable(v, free) : ''}${q.k === 'lot' ? `<p class="sum">${sum(v.pot)}</p>` : ''}</div></div>`;
  const i = x ? x.o : v.me >= 0 ? v.me : 0, all = x && q.r != null && whole(v, x.o, q.r);
  const table = q.k === 'land' ? `<table>${LVS().map((n, lv) => `<tr class="${x && x.lv === lv ? 'on' : ''}"><td>${n}</td><td>${cash(rentAt(s, lv) * (all ? 2 : 1))}</td></tr>`).join('')}</table>` : q.k === 'rail' ? `<table>${TRAINS.slice(1).map((n, k) => `<tr class="${x && !x.mort && M.rails.filter((y) => v.own[y]?.o === x.o && !v.own[y].mort).length === k + 1 ? 'on' : ''}"><td>${t`${k + 1} nhà ga`}</td><td>${cash(n)}</td></tr>`).join('')}</table>` : `<p>${what(q)}</p>`;
  const facts = x ? `<p class="own">${tok(x.o, 'in')} ${C.esc(v.ps[x.o].name)} · ${x.mort ? t`đang cầm cố` : t`tiền thuê bây giờ ${money(rent(v, s))}`}${all ? ` · ${t`trọn vùng ×2`}` : ''}${v.fest === s ? ` · ${t`Lễ Hội ×2`}` : ''}</p>` : `<p class="own">${t`Chưa có chủ · giá ${money(q.p)}`}${q.k === 'land' ? ` · ${t`xây ${money(buildCost(v, i, s))} mỗi cấp`}` : ''}</p>`;
  const acts = !mine || !free ? '' : [
    q.k === 'land' && !x.mort && x.lv < M.top && !raise && B('tp-do', t`Xây ${LEVELS[x.lv + 1]} · ${cash(buildCost(v, i, s))}`, { data: `data-k="build" data-s="${s}" ${v.can?.build.includes(s) ? '' : 'aria-disabled="true"'}`, cls: 'btn' + (v.can?.build.includes(s) ? '' : ' off') }),
    x.lv && B('tp-do', t`Bán một cấp · +${cash(sellBack(v, s))}`, { data: `data-k="sell" data-s="${s}"`, cls: 'ghost' }),
    !x.lv && !x.mort && B('tp-do', t`Cầm · +${cash(mortgage(v, i, s))}`, { data: `data-k="pawn" data-s="${s}"`, cls: 'ghost' }),
    x.mort && !raise && B('tp-do', t`Chuộc · ${cash(redeem(v, i, s))}`, { data: `data-k="back" data-s="${s}"`, cls: 'btn' }),
  ].filter(Boolean).join('');
  const no = mine && !raise ? whyNot(v, s) : '';
  // What it says scrolls when there is little room; the buttons below it never go out of sight.
  return `<div class="tp-deed">${head}<div class="in">${table}${facts}${no ? `<p class="no">${no}</p>` : ''}</div>${acts ? `<div class="ctl">${acts}</div>` : ''}</div>`;
}
// Every region at the exchange: what a share costs, how many are left, and yours, to be given back at half the price.
const shareTable = (v, free) => `<table class="tp-shares">${M.regions.map((r) => { const n = held(v, v.me, r); return `<tr><td><i style="--rc:${REGIONS[r].c}"></i>${REGIONS[r].n}</td><td>${cash(sharePrice(v, r))}</td><td>${t`còn ${sharesLeft(v, r)}/${SHARES}`}</td><td>${n ? `<b>${t`bạn có ${n}`}</b>${free ? ` <button class="ghost" data-a="tp-do" data-k="unload" data-r="${r}">${t`Bán`} +${cash(unload(v, r))}</button>` : ''}` : ''}</td></tr>`; }).join('')}</table>`;
// Standing up, the large board has the players where the deed comes: only for what you may buy.
const looked = (v, U, idle) => U.look ?? (idle && (v.pend?.k === 'buy' || v.pend?.k === 'bid') && (v.o.map !== 'big' || !G.up || v.pend.k === 'bid' || v.pend.who === v.me) ? v.pend.sq : null);
function middle(v, U, roll, idle, asks) {
  const look = looked(v, U, idle), throwAt = v.fx.findLast((f) => f.k === 'roll')?.seq || 0, story = !roll && v.fx.findLast((f) => f.k === 'card' && f.seq > throwAt && due(f.seq));
  const bar = `<div class="tp-bar"><span>${v.o.rounds ? t`Vòng ${v.round}/${v.o.rounds}` : t`Vòng ${v.round}`}</span><span class="pot" title="${t`Hũ Xổ Số`}">${icon('lot')}${cash(v.pot)}</span>${v.yard != null ? `<span class="pot" title="${t`Số cấp nhà còn xây được, tính cho cả bàn`}">${house(1)}${v.yard}</span>` : ''}${v.news ? `<span class="news ${v.news.up ? 'up' : 'dn'}">${v.news.up ? '▲' : '▼'} ${REGIONS[v.news.r].n}</span>` : ''}</div>`;
  return `<div class="tp-mid">${look != null ? deed(v, look, U, idle) : `<div class="tp-head">${bar}<h2 aria-hidden="true">${meta.n}</h2></div>${story ? eventCard(story.c) : `<p class="tp-tip" data-ask="${asks}">${t`Bấm vào một ô để xem giá và tiền thuê.`}</p>`}`}</div>`;
}

const FEW = 3; // so many of the dearest buildings, and what is about them moves; more of them keep still, but for their light
// What stands on the board: the buildings, the people, and the dice in the middle.
function standing(v, U, marks, roll, idle) {
  const homes = Object.entries(v.own).filter(([, x]) => x.lv), calm = homes.filter(([, x]) => thing(C.S, x.o, 'house')?.ways).length > FEW;
  const built = homes.map(([s, x]) => { const { x: cx, y: cy } = cell(+s); const look = thing(C.S, x.o, 'house'); return `<span class="b3-p tp-b l${x.lv}${look?.ways ? ' myth' : look?.level > 3 ? ' rich' : ''}" data-b="${s}" style="${look ? `--gl:${look.art};` : ''}left:${((cx + 0.5) / G.cols) * 100}%;top:${((cy + 0.46) / G.rows) * 100}%;z-index:${cy * 10 + 4}">${glory(look, calm)}<span class="b3-fig">${house(x.lv, housePic(C.S, x.o, x.lv))}</span></span>`; }).join('');
  const aims = [...marks].map((s) => { const c = cell(s); return { x: c.x + 0.5, y: c.y + 0.5 }; });
  // Everything about a figure moves, some twenty things each: with many such at the table only about whoever's turn it is.
  const rich = v.ps.filter((p, i) => { const x = p.alive && thing(C.S, i, 'skin'); return x?.fly || x?.hop; }).length > 2;
  const folk = v.ps.map((p, i) => {
    const down = !p.alive && falling(i);
    if (!p.alive && !down) return '';
    const skin = thing(C.S, i, 'skin'), pic = skinPic(C.S, i), s = placeOf(v, i), cls = [v.turn === i && v.phase === 'play' && 'on', rich && v.turn !== i && 'calm', down && 'lost', v.phase === 'over' && i === v.winner && 'won', aims.some((a) => covers(s, a, 0.9)) && 'veil'].filter(Boolean).join(' ');
    return `<span class="b3-p tp-pc ${cls}" data-pc="${i}" style="--pc:${SEAT[i]};${stand(s)}"><i class="b3-sh"></i>${halo(skin)}<i class="tp-base"></i><span class="b3-fig">${rider(pic && skin, person(i, pic))}</span></span>`;
  }).join('');
  const d = roll?.d || (v.dice.length ? v.dice : null);
  // In the middle of the board, so many squares apart: two dice, and the third of the large map to their right.
  const three = v.o.map === 'big' && v.o.speed, w = v.o.map === 'big' ? 0.62 : 0.585, x0 = three ? -0.55 : 0, now = roll ? roll.t : v.third;
  const dice = looked(v, U, idle) != null ? '' : (d || [1, 6]).map((n, x) => block(n, `data-die="${x}" ${d ? '' : 'data-used'}`, `left:${50 + ((x0 + (x ? w : -w)) / G.cols) * 100}%;top:${50 - (x ? 0 : 13.5 / G.rows)}%;--yaw:${x ? 17 : -14}deg`)).join('') + (three && now !== null && now !== undefined ? `<span class="tp-third" data-third style="left:${50 + ((x0 + w * 3) / G.cols) * 100}%;top:50%">${thirdFace(now)}</span>` : '');
  return built + folk + dice;
}

/* ---------- The players ---------- */
function seat(v, i, T) {
  const p = v.ps[i], on = v.phase === 'play' && v.turn === i, P = v.pend, asked = P && (P.who === i || (P.k === 'bid' && P.by === i));
  const own = mineOf(v, i), by = M.regions.map((r) => M.in(r).map((s) => v.own[s]?.o === i)), marks = own.filter((s) => M.squares[s].k === 'market').length, rails = own.filter((s) => M.squares[s].k === 'rail').length;
  return `<div class="tps${on ? ' turn' : ''}${i === v.me ? ' me' : ''}${p.alive ? '' : ' dead'}${asked && !on ? ' asked' : ''}" data-seat="${i}" data-info="tp:seat:${i}" style="--pc:${SEAT[i]}">${T.tag(i, i === v.me)}
   ${tok(i)}<span class="tp-who"><span class="tp-nm"><b>${C.esc(p.name)}</b></span><span class="tp-cash">${p.alive ? `${coin}${cash(p.cash)}` : t`Phá sản`}</span></span>
   <span class="tp-sub">${p.alive ? `<small class="all" title="${t`Tài sản ${cash(p.all)}`}"><i>${t`Tài sản ${cash(p.all)}`}</i><b>∑ ${cash(p.all)}</b></small><span class="tp-has">${by.map((l, k) => (l.some(Boolean) ? `<i class="${l.every(Boolean) ? 'full' : ''}" style="--rc:${REGIONS[M.regions[k]].c}" title="${REGIONS[M.regions[k]].n}">${l.filter(Boolean).length}</i>` : '')).join('')}${marks ? `<i style="--rc:#d23b2a" title="${SORT.market}">${marks}</i>` : ''}${rails ? `<i style="--rc:#5a4030" title="${SORT.rail}">${rails}</i>` : ''}</span>` : ''}</span>
   <span class="tp-bits">${p.role ? `<span class="tp-role" data-info="tp:role:${p.role}" title="${ROLES[p.role].n}">${roleIcon(p.role)}</span>` : ''}${p.jail ? `<span class="tp-role" title="${t`Trong Trại Giam`}">${icon('jail')}</span>` : ''}${p.bail + p.half ? `<span class="n" title="${t`Thẻ để dành`}">${p.bail + p.half}</span>` : ''}${p.done ? `<span class="n star" title="${t`Nhiệm vụ mật đã xong`}">★${p.done}</span>` : ''}</span></div>`;
}

/* ---------- What you may press ---------- */
const side = (v, x) => [...x.l.map((s) => `<li>${chip(v, s, 'tabindex="-1" data-a="tp-sq" data-s="' + s + '"')}</li>`), x.n ? `<li>${sum(x.n)}</li>` : '', x.f ? `<li>${t`${x.f} vé ở miễn phí`}</li>` : '', !x.l.length && !x.n && !x.f ? `<li>${t`không gì cả`}</li>` : ''].join('');
function controls(v, U, idle) {
  const { B } = C, P = v.pend, p = v.ps[v.me];
  if (v.phase !== 'play' || v.me < 0) return '';
  if (!p.alive) return `<p class="tp-wait">${t`Bạn đã phá sản. Ở lại xem ván kết thúc nhé.`}</p>`;
  if (!idle) return `<p class="tp-wait"></p>`;
  const wait = (text) => `<p class="tp-wait">${text} ${timer(v)}</p>`;
  if (P?.k === 'bid') {
    const out = P.out.includes(v.me), top = P.by === v.me;
    const head = `<p class="tp-q">${t`Đấu giá ${`<b>${M.squares[P.sq].n}</b>`}`} ${timer(v)}<br>${P.by == null ? t`Khởi điểm ${money(P.least)}` : t`${nameOf(v, P.by)} trả cao nhất: ${money(P.high)}`}</p>`;
    if (out || top || p.cash < P.least) return `${head}<p class="tp-wait">${top ? t`Bạn đang dẫn đầu.` : out ? t`Bạn đã thôi đấu giá.` : t`Bạn không đủ tiền để trả thêm.`}</p>`;
    return `${head}<div class="ctl">${[0, 20, 50, 100].map((x) => P.least + x).filter((n) => n <= p.cash).map((n, k) => B('tp-bid', `${cash(n)}`, { data: `data-n="${n}"`, cls: k ? 'ghost' : 'btn' })).join('')}${B('tp-do', t('Bỏ qua'), { data: 'data-k="drop"', cls: 'ghost' })}</div>`;
  }
  if (P && P.who !== v.me) return wait(P.k === 'deal' ? t`${nameOf(v, P.who)} đang xem đề nghị trao đổi của ${nameOf(v, P.from)}…` : P.k === 'debt' ? t`${nameOf(v, P.who)} đang xoay tiền…` : t`Chờ ${nameOf(v, P.who)} chọn…`);
  switch (P?.k) {
    case 'buy': return `<p class="tp-q">${t`Mua ${`<b>${M.squares[P.sq].n}</b>`} với ${money(M.squares[P.sq].p)}?`} ${timer(v)}</p><div class="ctl">${B('tp-do', t('Mua'), { data: 'data-k="buy" data-y="1"', cls: 'btn big' })}${B('tp-do', v.o.auction ? t('Đem đấu giá') : t('Không mua'), { data: 'data-k="buy"', cls: 'ghost' })}</div>`;
    case 'fest': return `<p class="tp-q">${t`Mở Lễ Hội ở đâu? Tiền thuê ở đó gấp đôi.`} ${timer(v)}</p><div class="tp-chips">${mineOf(v, v.me).filter((s) => !v.own[s].mort).map((s) => chip(v, s, `data-a="tp-do" data-k="fest" data-s="${s}"`, false, cash(rent(v, s)))).join('')}</div>`;
    case 'fly': return `<p class="tp-q">${U.go != null ? t`Bay tới ${`<b>${M.squares[U.go].n}</b>`} với ${money(FLIGHT)}?` : t`Bấm một ô trên bàn để bay tới, mất ${money(FLIGHT)}.`} ${timer(v)}</p><div class="ctl">${U.go != null ? B('tp-do', t('Bay'), { data: `data-k="fly" data-s="${U.go}"`, cls: 'btn big' }) : ''}${B('tp-do', t('Ở lại'), { data: 'data-k="fly"', cls: 'ghost' })}</div>`;
    case 'tax': {
      const cong = (n) => (p.role === 'cong' ? Math.ceil(n / 2) : n), b = (n, y) => B('tp-do', y ? t`Một phần mười tiền mặt · ${cash(n)}` : t`Khoán gọn · ${cash(n)}`, { data: `data-k="tax" ${y ? 'data-part="1"' : ''}`, cls: 'btn' });
      return `<p class="tp-q">${t`Nộp Thuế Nhà Đất theo cách nào?`} ${timer(v)}</p><div class="ctl">${b(cong(TAX.flat), false)}${b(cong(taxOf(v, v.me)), true)}</div>`;
    }
    case 'rail': return `<p class="tp-q">${t`Đi tàu tới ga nào của bạn?`} ${timer(v)}</p><div class="tp-chips">${rides(v).map((s) => chip(v, s, `data-a="tp-do" data-k="rail" data-s="${s}"`)).join('')}</div><div class="ctl">${B('tp-do', t('Ở lại'), { data: 'data-k="rail"', cls: 'ghost' })}</div>`;
    case 'stock': {
      const r = U.reg, cost = r != null ? sharePrice(v, r) : 0;
      return `<p class="tp-q">${t`Mua cổ phiếu vùng nào?`} ${timer(v)}</p><div class="tp-chips regs">${M.regions.filter((x) => sharesLeft(v, x)).map((x) => `<button class="tp-chip${x === r ? ' on' : ''}" style="--rc:${REGIONS[x].c}" data-a="tp-reg" data-r="${x}"${sharePrice(v, x) > p.cash ? ' disabled' : ''}><span>${REGIONS[x].n}</span><small>${cash(sharePrice(v, x))}</small></button>`).join('')}</div><div class="ctl">${r == null ? '' : Array.from({ length: LOT }, (_, k) => k + 1).filter((n) => n <= sharesLeft(v, r) && n * cost <= p.cash).map((n) => B('tp-do', t`Mua ${n} · ${cash(n * cost)}`, { data: `data-k="stock" data-r="${r}" data-n="${n}"`, cls: 'btn' })).join('')}${B('tp-do', t('Bỏ qua'), { data: 'data-k="stock"', cls: 'ghost' })}</div>`;
    }
    case 'debt': {
      const lack = P.owe - p.cash;
      return `<p class="tp-q">${t`Bạn phải trả ${money(P.owe)}.`} ${lack > 0 ? `<b class="bad">${t`Còn thiếu ${money(lack)}.`}</b>` : ''} ${timer(v)}</p><div class="ctl">${lack > 0 ? B('tp-do', t('Tự bán cho đủ'), { data: 'data-k="scrape"', cls: 'btn' }) : B('tp-do', t('Trả tiền'), { data: 'data-k="settle"', cls: 'btn big' })}${B('tp-broke', U.sure ? t('Bấm lần nữa để phá sản') : t('Phá sản'), { cls: 'ghost' })}</div>${lack > 0 ? `<p class="tp-hint">${t`Hoặc bấm vào đất của bạn để tự chọn bán nhà hay cầm.`}</p>` : ''}${lands(v)}`;
    }
    case 'deal': return `<div class="tp-deal"><p class="tp-q">${t`${nameOf(v, P.from)} đề nghị trao đổi`} ${timer(v)}</p><div class="two"><div><small>${t`Bạn nhận`}</small><ul>${side(v, P.give)}</ul></div><div><small>${t`Bạn đưa`}</small><ul>${side(v, P.get)}</ul></div></div></div><div class="ctl">${B('tp-do', t('Đồng ý'), { data: 'data-k="answer" data-y="1"', cls: 'btn' })}${B('tp-do', t('Từ chối'), { data: 'data-k="answer"', cls: 'ghost' })}</div>`;
  }
  if (!v.myTurn) return `<p class="tp-wait">${t`Chờ tới lượt bạn…`}</p>${lands(v)}`;
  const n = v.can.build.length, jail = p.jail ? `${p.bail ? B('tp-do', t('Dùng Giấy Bảo Lãnh'), { data: 'data-k="bail" data-c="1"', cls: 'ghost' }) : ''}${B('tp-do', p.role === 'luat' ? t('Ra không mất tiền') : t`Nộp ${FINE} để ra`, { data: 'data-k="bail"', cls: 'ghost' })}` : '';
  return `<div class="tp-go"><button id="tp-roll" class="btn big tp-roll" data-a="tp-do" data-k="roll">${die(6, 'sm')}${p.jail ? t`Tung đôi để ra` : v.dbl ? t`Tung tiếp` : t`Tung xúc xắc`}${timer(v, 12)}</button>${v.can.offer ? B('tp-trade', t('Trao đổi'), { cls: 'ghost' }) : ''}</div>
   ${jail ? `<div class="ctl">${jail}</div>` : ''}
   ${n ? `<p class="tp-hint wide">${t`Xây được trên ${n} mảnh đất: bấm vào ô đang sáng.`}</p>` : ''}${lands(v)}`;
}
// Your own land in a row, each a way to its deed.
const lands = (v) => {
  const l = mineOf(v, v.me).map((s) => chip(v, s, `data-a="tp-look" data-s="${s}"`)), n = M.regions.reduce((a, r) => a + held(v, v.me, r), 0);
  if (n) l.push(`<button class="tp-chip" style="--rc:#3f9142" data-a="tp-look" data-s="${M.at.stock}"><span>${t`${n} cổ phiếu`}</span><small>${cash(shareValue(v, v.me))}</small></button>`);
  return l.length ? `<div class="tp-chips mine">${l.join('')}</div>` : '';
};
const rides = (v) => M.rails.filter((s) => s !== v.ps[v.me].at && v.own[s]?.o === v.me && !v.own[s].mort);

/* ---------- Trading ---------- */
function trade(v, U) {
  const D = U.deal, { B } = C, them = v.ps[D.t], free = (i) => mineOf(v, i).filter((s) => !v.own[s].lv);
  const col = (key, i, title) => `<div><h3>${title}</h3><div class="tp-chips">${free(i).map((s) => chip(v, s, `data-a="tp-pick" data-w="${key}" data-s="${s}"`, D[key].l.includes(s), M.squares[s].p)).join('') || `<p class="hint">${t`Không có đất trống để đổi.`}</p>`}</div>
    <div class="tp-money">${[-100, -10].map((n) => B('tp-cash', n, { data: `data-w="${key}" data-n="${n}"`, cls: 'ghost', dis: D[key].n + n < 0 })).join('')}${sum(D[key].n)}${[10, 100].map((n) => B('tp-cash', `+${n}`, { data: `data-w="${key}" data-n="${n}"`, cls: 'ghost', dis: D[key].n + n > v.ps[i].cash })).join('')}</div>${v.passes ? `<div class="tp-money tp-stay">${B('tp-stay', '−', { data: `data-w="${key}" data-n="-1"`, cls: 'ghost', dis: !D[key].f })}<span>${t`${D[key].f || 0} vé ở miễn phí`}</span>${B('tp-stay', '+', { data: `data-w="${key}" data-n="1"`, cls: 'ghost', dis: (D[key].f || 0) >= PASSES })}</div>` : ''}</div>`;
  return `<div class="shade"><div class="dlg tp-dlg" role="dialog" aria-label="${t`Trao đổi`}"><h2>${t`Trao đổi`}</h2>
   <div class="seg${v.ps.filter((p, i) => i !== v.me && p.alive).length > 4 ? ' many' : ''}">${v.ps.map((p, i) => (i === v.me || !p.alive ? '' : `<button class="${i === D.t ? 'on' : ''}" data-a="tp-with" data-i="${i}">${tok(i, 'in')} ${C.esc(p.name)}</button>`)).join('')}</div>
   <div class="two">${col('give', v.me, t`Bạn đưa`)}${col('get', D.t, t`${C.esc(them.name)} đưa`)}</div>
   <div class="acts">${B('tp-offer', t('Gửi đề nghị'), { cls: 'btn', dis: !D.give.l.length && !D.get.l.length })}${B('tp-notrade', t('Thôi'), { cls: 'ghost' })}</div></div></div>`;
}

/* ---------- The end ---------- */
function ending(v, U) {
  const { B, esc } = C, host = C.isHost(), w = v.ps[v.winner];
  if (U.closed) return `<div class="ctl">${B('tp-open', t('Xem kết quả'), { cls: 'btn' })}${host ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`;
  const list = v.ps.map((p, i) => ({ p, i })).sort((a, b) => (b.i === v.winner) - (a.i === v.winner) || b.p.alive - a.p.alive || b.p.all - a.p.all);
  return `<div class="shade"><div class="dlg tp-over" role="dialog" aria-label="${t`Kết thúc ván`}">${tok(v.winner, 'xl')}<h2>${v.winner === v.me ? t('Bạn là tỷ phú!') : t`${esc(w.name)} là tỷ phú!`}</h2>
    <ol>${list.map(({ p, i }) => `<li>${tok(i, 'in')}<span>${esc(p.name)}</span><small>${p.alive ? t`${mineOf(v, i).length} mảnh đất · ${money(p.all)}` : t`phá sản`}</small></li>`).join('')}</ol>
    <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('tp-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
}

/* ---------- Who makes an entrance ---------- */
let came = null; // the room whose game has just begun: once a game, and not for whoever comes in or reloads later on
function enter(v) {
  const list = v.ps.map((p, i) => ({ p, x: thing(C.S, i, 'skin') })).filter(({ x }) => x?.level > 6), code = C.S.room.code;
  list.forEach(({ x }) => { ready(x); if (!x.hop) warm(x); });
  v.ps.forEach((_, i) => ['house', 'step'].forEach((k) => warmWays(thing(C.S, i, k))));
  if (v.phase !== 'play' || v.round > 1 || v.dice.length || v.fx.length) return;
  if (came === code) return;
  came = code;
  // One for all who wear the same, one after another: the game goes on meanwhile.
  [...new Set(list.map(({ x }) => x.id))].reduce((before, id) => before.then(() => { const own = list.filter(({ x }) => x.id === id); return C.S.room?.code === code && entrance(own[0].x, own.map(({ p }) => p.name).join(' · ')); }), Promise.resolve());
}

/* ---------- The whole table ---------- */
const MANY = 8; // from here on the squares you may press glow and do not pulse: at the Airport all thirty at once had the whole board flashing
export function view() {
  const { S, esc, netBadge } = C, v = S.view, U = (S.ui.tp ||= {}), P = v.pend;
  M = mapOf(v);
  lay(M);
  follow(v, S.room.code, C.render, wears);
  const idle = resting(), roll = rolling(), key = `${v.turn}.${P?.k || ''}.${P?.sq ?? ''}.${v.fx.findLast((f) => f.k === 'roll')?.seq}`;
  // What was open belongs to the moment before.
  if (U.key !== key) Object.assign(U, { key, look: null, go: null, reg: null, sure: false, deal: null });
  const flying = P?.k === 'fly' && P.who === v.me && idle, owing = P?.k === 'debt' && P.who === v.me && idle;
  const marks = new Set(!idle ? [] : flying ? M.squares.map((_, s) => s).filter((s) => s !== M.at.jail && s !== v.ps[v.me].at) : owing ? mineOf(v, v.me).filter((s) => !v.own[s].mort) : P?.k === 'fest' && P.who === v.me ? mineOf(v, v.me).filter((s) => !v.own[s].mort) : P?.k === 'rail' && P.who === v.me ? rides(v) : v.can?.build || []);
  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, 1, (i) => v.ps[i].alive);
  const from = v.me >= 0 ? v.me : 0, seats = v.ps.map((_, k) => (from + k) % v.ps.length).filter((i) => !v.ps[i].gone);
  const over = v.phase === 'over' && idle ? ending(v, U) : '';
  const now = v.phase !== 'play' || !idle ? '' : v.myTurn ? `<span class="mehint">${t('Đến lượt bạn.')}</span>` : !P ? `<span class="whose">${t`Lượt của ${nameOf(v, v.turn)}…`}</span>` : '';
  const goal = v.goal && v.phase === 'play' ? `<p class="tp-goal" title="${GOALS[v.goal.k].d}"><b>${GOALS[v.goal.k].n}</b> ${GOALS[v.goal.k].d} <i>${GOALS[v.goal.k].money ? `${cash(v.goal.now)} / ${cash(GOALS[v.goal.k].need)}` : `${v.goal.now}/${GOALS[v.goal.k].need}`}</i></p>` : '';
  const asks = !idle || U.closed ? '' : P ? (P.k === 'bid' || P.who === v.me ? P.k : '') : v.myTurn && v.ps[v.me].jail ? 'jail' : ''; // what you are asked: standing up, its buttons come first
  queueMicrotask(() => {
    if (C.S.view !== v || !document.querySelector('.tp-table')) return;
    animate(v, wears);
    if (v.phase !== 'play') came = null;
    enter(v);
    clock(); // drawn without its number
  });
  Object.values(TP_IMG.fx).forEach(painted); // fetched now, so that they are here when somebody goes broke
  const ground = [['nen', TP_IMG.nen], ['giua', FIG_IMG.land]].map(([k, src]) => (painted(src) ? `--${k}:url(${src})` : '')).filter(Boolean).join(';');
  if ((idle && !roll) || v.log.length < 4) feed = v.log.filter((x) => x !== v.msg).slice(-9).reverse(); // not before the dice have landed
  return `<section class="band tp playing${v.o.map === 'big' ? ' roomy' : ''}" style="${ground}"><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b><span>${v.o.rounds ? t`Vòng ${v.round}/${v.o.rounds}` : t`Vòng ${v.round}`}${v.o.map === 'big' ? ` · ${SIZES[1].n}` : ''}${PACKS.filter((x) => v.o[x.k]).map((x) => ` · ${x.n}`).join('')}</span>${netBadge()}${moreBtn(t`Thông tin`)}</div>
   <div class="tp-table${v.o.map === 'big' ? ` tp-long ${G.up ? 'up' : 'flat'}` : ''}${goal ? ' goal' : ''}${idle && P?.k === 'deal' && P.who === v.me ? ' deal' : ''}" data-n="${seats.length}">
    <div class="tp-seats" data-n="${seats.length}">${seats.map((i) => seat(v, i, T)).join('')}</div>
    <div class="tp-stage b3"><div class="b3-flat"><div class="tp-board${marks.size > MANY ? ' many' : ''}">${M.squares.map((_, s) => square(v, s, U, marks)).join('')}${middle(v, U, roll, idle, asks)}</div><div class="tp-top b3-up">${standing(v, U, marks, roll, idle)}</div></div></div>
    <div class="tp-side" data-ask="${asks}"><p class="msg tp-msg" aria-live="polite">${roll ? t`${esc(v.ps[roll.who].name)} tung xúc xắc…` : esc(v.msg)} ${now}</p>${goal}
     <div class="tp-ctl">${U.closed ? over : controls(v, U, idle)}</div><ol class="tp-feed" aria-hidden="true">${feed.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
   </div>
   ${U.closed ? '' : over}${U.deal && v.can?.offer && idle ? trade(v, U) : ''}
   ${moreBox(`<div class="tp-cols"><div class="tp-log" tabindex="0" aria-label="${t`Nhật ký ván`}"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>${v.o.roles ? `<ul class="tp-key">${v.ps.map((p, i) => (p.role ? `<li data-info="tp:role:${p.role}">${roleIcon(p.role)}<b>${ROLES[p.role].n} · ${esc(p.name)}</b><span>${ROLES[p.role].d}</span></li>` : '')).join('')}</ul>` : ''}<ul class="tp-law">${rules(v.o).map((x) => `<li>${x}</li>`).join('')}</ul><ul class="tp-key">${M.regions.map((k) => `<li>${regionIcon(k)}<b>${REGIONS[k].n}</b><span>${M.in(k).map((s) => `${M.squares[s].n} ${M.squares[s].p}`).join(', ')}</span></li>`).join('')}</ul></div>`)}
  </div></section>`;
}

/* ---------- Clicks ---------- */
export function click(a, b) {
  const { S, act, toast, render } = C, v = S.view;
  if (!v) return;
  M = mapOf(v);
  const U = (S.ui.tp ||= {}), D = b.dataset, s = D.s != null ? +D.s : null;
  switch (a) {
    case 'tp-do': {
      if (D.k === 'build' && !v.can?.build.includes(s)) return v.why[s] ? toast(v.why[s]) : null;
      return act({ k: D.k, ...(s != null && { s }), ...(D.y && { yes: true }), ...(D.c && { card: true }), ...(D.r && { r: +D.r }), ...(D.n && { n: +D.n }), ...(D.part && { part: true }) });
    }
    case 'tp-bid': return act({ k: 'bid', n: +D.n });
    case 'tp-sq': {
      const P = v.pend;
      if (P?.who === v.me && resting()) {
        if (P.k === 'fly') return (U.go = s === M.at.jail || s === v.ps[v.me].at ? null : s), (U.look = s), render();
        if (P.k === 'rail' && rides(v).includes(s)) return act({ k: 'rail', s });
        if (P.k === 'fest' && v.own[s]?.o === v.me && !v.own[s].mort) return act({ k: 'fest', s });
      }
      U.look = U.look === s ? null : s;
      return render();
    }
    case 'tp-look': U.look = U.look === s ? null : s; return render();
    case 'tp-reg': U.reg = +D.r; return render();
    case 'tp-stay': U.deal[D.w].f = Math.max(0, Math.min(PASSES, (U.deal[D.w].f || 0) + +D.n)); return render();
    case 'tp-shut': U.look = null; return render();
    case 'tp-broke':
      if (U.sure) return act({ k: 'broke' });
      U.sure = true;
      return render();
    case 'tp-trade': U.deal = { t: v.ps.findIndex((p, i) => i !== v.me && p.alive), give: { l: [], n: 0 }, get: { l: [], n: 0 } }; return render();
    case 'tp-notrade': U.deal = null; return render();
    case 'tp-with': Object.assign(U.deal, { t: +D.i, get: { l: [], n: 0 } }); return render();
    case 'tp-pick': {
      const l = U.deal[D.w].l, at = l.indexOf(s);
      at >= 0 ? l.splice(at, 1) : l.push(s);
      return render();
    }
    case 'tp-cash': U.deal[D.w].n += +D.n; return render();
    case 'tp-offer': {
      const { t: who, give, get } = U.deal;
      U.deal = null;
      render();
      return act({ k: 'offer', t: who, give, get });
    }
    case 'tp-close': U.closed = true; return render();
    case 'tp-open': U.closed = false; return render();
  }
}
