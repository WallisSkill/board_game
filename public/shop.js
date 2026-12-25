// The purse in the browser: coins and the quests of the day, the shop and wardrobe in one page (#tu-do), what the
// profile shows of it, and the presents at the end of a season. The server decides everything (src/purse.js).
import { t, loc } from './i18n.js';
import { SALE, LEVEL, RANKED, BOARDS, TINTS, tintable, tintOf, item } from './cosmetics.js';
import { stage, feats, entrance, init as cutInit } from './cut.js';
import { QUESTS, CAP, WIN, PLAY, dayEnd, dayOf } from './quests.js';
import { RANK, TOP, LEAST, rankOf } from './season-rules.js';
import { MARKS, ICE, STEP, MOST, coinsOn, markOf, nextMark } from './streak.js';
import { MONTH, CAPS, BLOCKS, tierOf, forever, saving } from './vip.js';
import { backOf, feltOf } from './wear-art.js';
import { shield, COIN, frameHTML, titleHTML, badgeHTML, bubble, hello, gemSVG, nameTag, auraHTML } from './wear.js';
import { celebrate, poster, stillOf } from './win-fx.js';
import { picsOf, halo, rider } from './figures.js';
import { burst, picsAt } from './step-fx.js';
import { tread, punish, warmWays, NAMES } from './wrath.js';
import { init as boardStyle } from './table3d.js';

let C = null; // { S, GAMES, esc, B, toast, render, api, me, confirm, login, notice }
let bag = null, asked = false; // /api/bag
let shelf = 'frame', look = {}; // what is being tried on: { slot: item id }
let cards = null; // the game whose cards are on show
let board = null; // and the one whose figure and buildings are
const user = () => C?.me()?.user || null;

export const init = (ctx) => { C = ctx; boardStyle(); document.addEventListener('input', mixing); document.addEventListener('change', mixing); };
// Signed in as somebody else, or not at all.
export function forget() {
  bag = null;
  asked = false;
  look = {};
  blocked = null;
}
async function load() {
  if (asked || !user()) return;
  asked = true;
  try {
    const [x, streak] = await Promise.all([C.api('bag'), C.api('streak')]);
    take({ ...x, streak });
  } catch {
    setTimeout(() => (asked = false), 5000);
  }
}
function take(x) {
  bag = { ...bag, ...x };
  if (user()) Object.assign(user(), { coins: bag.coins, wear: bag.wear, vip: bag.vip, svip: bag.svip });
  C.top();
  C.render();
}
// The purse as it is today. After midnight the quests are others.
function purse() {
  if (bag && bag.day !== dayOf(Date.now())) asked = false;
  load();
  return bag;
}
export const myWear = () => user()?.wear || null;
// The best rating somebody has had on any ladder, as far as this page knows: this season's, and those of the seasons before
// once the purse has come.
export const bestElo = () => Math.max(0, ...Object.values(user()?.ratings || {}).map((r) => r.peak || 0), ...(bag?.past || []).map((r) => r.elo));
// Opens the wardrobe at the victory effects.
export const toEffects = () => { shelf = 'fx'; location.hash = 'tu-do'; };
export const coinsHTML = (n) => `<span class="coins">${COIN}<b>${n}</b></span>`;

/* ---------- Quests ---------- */
const left = () => { const m = Math.max(1, Math.ceil((dayEnd(dayOf(Date.now())) - Date.now()) / 60e3)); return m > 60 ? t`${Math.floor(m / 60)} giờ` : t`${m} phút`; };
export function questsBox(cls = '') {
  if (!user()) return '';
  const x = purse();
  if (!x) return '';
  return `<section class="qs ${cls}">${streakBox(x.streak)}<h3>${t`Nhiệm vụ hôm nay`}<small>${t`đổi sau ${left()}`}</small></h3><ul>${x.quests.map(({ id, n }) => {
    const q = QUESTS.find((y) => y.id === id);
    return q ? `<li class="${n >= q.need ? 'done' : ''}"><span>${q.text}</span>${q.need > 1 && n < q.need ? `<em>${n}/${q.need}</em>` : ''}${n >= q.need ? `<em>${t`Xong`}</em>` : coinsHTML('+' + q.coins)}</li>` : '';
  }).join('')}</ul></section>`;
}

/* ---------- Checking in, day after day (streak.js) ---------- */
const FLAME = '<svg class="st-fire" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-3 1.6-4.6 3-6 .2 2 1 3 2.2 3.4C10.4 8 11.4 5 12 2z" fill="currentColor"/><path d="M12 13c.6 2 3 3 3 5.2a3 3 0 0 1-6 0c0-1.6 1.6-2.4 3-5.2z" fill="#ffe9a0"/></svg>';
function streakBox(st) {
  if (!st) return '';
  const { n, today, ice } = st, goal = nextMark(n), from = MARKS.filter((x) => x.n <= n).at(-1)?.n || 0, tomorrow = coinsOn(n + 1);
  const steps = goal && goal.n - from <= 14 ? `<span class="st-days">${Array.from({ length: goal.n - from }, (_, i) => `<i class="${from + i < n ? 'on' : ''}"></i>`).join('')}</span>`
    : goal ? `<span class="st-bar"><i style="width:${Math.round(((n - from) / (goal.n - from)) * 100)}%"></i></span>` : '';
  return `<div class="st${today ? ' today' : ''}${n ? '' : ' none'}"><p class="st-head">${FLAME}<b>${n ? t`Chuỗi ${n} ngày` : t`Điểm danh mỗi ngày`}</b>${today ? `<em>${t`Hôm nay đã điểm danh`}</em>` : ''}</p>
   <p class="st-hint">${today ? t`Mai chơi tiếp để được ${tomorrow} xu.` : t`Chơi xong 1 ván với người thật hôm nay để điểm danh: +${coinsOn(n + 1)} xu.`}</p>
   ${steps}${goal ? `<p class="st-hint">${t`Còn ${goal.n - n} ngày nữa để nhận hiệu ứng thắng ${goal.name}.`}</p>` : ''}
   <p class="st-ice">${ice ? t`Đang có 1 lần đóng băng: lỡ một ngày, chuỗi vẫn giữ.` : `${t`Đóng băng chuỗi: lỡ một ngày mà không mất chuỗi.`} ${C.B('sh-ice', t`Mua · ${ICE} xu`, { cls: 'ghost' })}`}</p></div>`;
}
const streakAbout = () => `<p class="hint">${t`Mỗi ngày chơi xong ít nhất 1 ván với người thật (ván có xu) là điểm danh. Ngày thứ n liền nhau được ${STEP} × n xu, tối đa ${MOST} xu một ngày, không tính vào giới hạn ${bag?.cap || CAP} xu. Bỏ một ngày thì chuỗi về 0, trừ khi có đóng băng.`}</p>`;

const earnBox = () => `<p class="hint">${t`Chơi với người thật ở phòng bạn bè hoặc đấu rank: thắng ${WIN} xu, thua ${PLAY} xu, tối đa ${bag?.cap || CAP} xu một ngày, chưa tính nhiệm vụ. Bỏ ván giữa chừng, ván chưa tới một phút rưỡi và ván với máy không có xu. Gặp lại cùng nhóm nhiều ván trong ngày thì xu giảm dần.`}</p>`;

// A game is over and this is what it brought: { coins, bonus, quests, total }.
export function earned(m) {
  if (user()) user().coins = m.total;
  asked = false; // the quests have moved
  if (bag) bag.coins = m.total;
  const lines = m.quests.map((id) => QUESTS.find((q) => q.id === id)).filter(Boolean).map((q) => `<li>${t`Xong nhiệm vụ: ${q.text}`} ${coinsHTML('+' + q.coins)}</li>`);
  const st = m.streak, prize = st?.prize && markOf('fx:' + st.prize);
  if (st) lines.unshift(`<li class="st-won">${FLAME}${t`Chuỗi ${st.n} ngày!`} ${coinsHTML('+' + st.coins)}</li>`, ...(st.iced ? [`<li>${t`Đã dùng đóng băng để giữ chuỗi.`}</li>`] : []), ...(prize ? [`<li class="st-won">${t`Quà điểm danh: hiệu ứng thắng ${prize.name}! Vào tủ đồ để dùng.`}</li>`] : []));
  document.getElementById('earned')?.remove();
  const el = Object.assign(document.createElement('div'), { id: 'earned', innerHTML: `<p>${m.coins ? `${t`Ván này`} ${coinsHTML('+' + m.coins)}` : t`Hôm nay bạn đã nhận đủ xu từ các ván như thế này.`}</p>${lines.length ? `<ul>${lines.join('')}</ul>` : ''}` });
  el.setAttribute('role', 'status');
  el.addEventListener('click', () => el.remove());
  document.body.append(el);
  setTimeout(() => el.remove(), lines.length ? 9000 : 6000);
}

/* ---------- The shop and the wardrobe ---------- */
export const TAB = loc({ frame: 'Khung tên', name: 'Hiệu ứng tên', back: 'Mặt sau lá bài', felt: 'Thảm bàn', fx: 'Hiệu ứng thắng', hi: 'Câu chào', title: 'Danh hiệu', badge: 'Huy hiệu', skin: 'Nhân vật', house: 'Tòa nhà', step: 'Hiệu ứng bước đi' });
const ABOUT = loc({
  frame: 'Viền quanh tên và chỗ ngồi của bạn, cả phòng đều thấy.',
  name: 'Màu và hiệu ứng cho chữ tên của bạn: trong phòng, ở bàn chơi, trên bảng xếp hạng và trong khung chat.',
  back: 'Bạn luôn thấy ở chồng bài rút và các lá đang chia. Người khác thấy ở bài úp trên tay bạn. Bàn UNO Flip! để lộ mặt sau nên không hiện.',
  felt: 'Phủ kín cả bàn chơi. Chủ phòng trải thảm nào thì cả bàn thấy thảm đó. Chủ phòng không trải, hoặc khi đấu rank và chơi với máy, bạn thấy thảm của mình. Ma Sói không có bàn nên không hiện.',
  fx: 'Hiện trên màn hình của cả bàn mỗi khi bạn thắng.',
  hi: 'Cả phòng đọc được khi bạn vừa vào.',
  skin: 'Nhân vật của bạn đứng trên bàn, cả bàn đều thấy. Mỗi trò mặc một nhân vật riêng. Màu đội vẫn hiện dưới chân để không ai nhầm.',
  house: 'Cờ Tỷ Phú: cả bốn cấp nhà bạn xây đều đổi theo bộ, và ai vào nhà phải trả tiền sẽ bị phạt, bậc càng cao đòn càng mạnh. Cá Ngựa: tòa nhà đứng ở góc chuồng của bạn. Cả bàn đều thấy.',
  step: 'Bay lên dưới chân nhân vật của bạn ở mỗi ô, trong Cờ Tỷ Phú và Cá Ngựa. Bấm vào để xem thử.',
  title: 'Dành cho người đứng đầu mỗi trò khi hết mùa. Không bán, và giữ mãi.',
  badge: 'Mỗi trò đấu đủ số trận rank trong mùa thì có một huy hiệu ghi hạng và số mùa. Không bán, và giữ mãi.',
});
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z" fill="currentColor"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';
const gameName = (g) => C.GAMES[g]?.n || '';
// Stills of the victory effects take a moment to make, so they come in one after the other.
let making = false;
export async function stills() {
  if (making) return;
  making = true;
  try {
    for (let el; (el = [...document.querySelectorAll('.sh-fx[data-fx]')].find((e) => !e.style.backgroundImage)); await new Promise((r) => setTimeout(r, 0))) {
      const image = `url(${await poster(el.dataset.fx)})`;
      for (const e of document.querySelectorAll(`.sh-fx[data-fx="${el.dataset.fx}"]`)) e.style.backgroundImage = image;
    }
  } catch {} // offline: the names will have to do
  making = false;
}
const card = (x, cls = '') => `<span class="sh-card ${cls}" style='--cb:${backOf(x)}'></span>`;
const figure = (x, cls = '') => `<span class="sh-fig k-${x.kind} n${picsOf(x).length} ${cls}">${halo(x)}${rider(x, picsOf(x).map((src) => `<img src="${src}" alt="" loading="lazy" draggable="false">`).join(''))}</span>`;
export function sample(x) {
  if (x.kind === 'frame') return `<span class="sh-plate worn">${C.esc(user().name)}${frameHTML(x.id)}</span>`;
  if (x.kind === 'name') return `<span class="sh-plate sh-name">${nameTag(C.esc(user().name), x.id)}${auraHTML(x.id)}</span>`;
  if (x.kind === 'back') return card(x);
  if (x.kind === 'felt') return `<span class="sh-felt" style='background:${feltOf(x)}'></span>`;
  if (x.kind === 'fx') return `<span class="sh-fx" data-fx="${x.look}"${stillOf(x.look) ? ` style="background-image:url(${stillOf(x.look)})"` : ''}>${PLAY_ICON}</span>`;
  if (x.kind === 'hi') return bubble(x);
  if (x.kind === 'skin' || x.kind === 'house') return figure(x);
  if (x.kind === 'step') return `<span class="sh-step${x.ways ? ' dear' : ''}" data-step="${x.look}" style='--pics:${picsAt(x).join()}'>${PLAY_ICON}</span>`;
  if (x.kind === 'title') return titleHTML(x.id);
  return badgeHTML(x.id, gameName, 'hd');
}
export const nameOf = (x) => x.name && x.kind !== 'title' ? x.name : x.kind === 'title' ? `${gameName(x.game)} · ${t`Mùa ${x.season}`}` : x.kind === 'badge' ? `${gameName(x.game)} · ${RANK[x.rank]}` : t`Khung ${RANK[x.rank]} · Mùa ${x.season}`;
// What a step does, or a building to whoever pays there: the ways one after the other, one at every press.
const tryBtn = (x) => C.B('sh-try', x.kind === 'house' ? t`Xem đòn phạt` : t`Xem hiệu ứng`, { cls: 'ghost sh-try', data: `data-id="${x.id}"` });
const tried = new Map();
function tryOut(x, el) {
  const r = el.getBoundingClientRect(), n = tried.get(x.id) || 0, size = Math.min(120, r.width * 0.34), free = { x: r.left + r.width / 2, y: r.bottom - size * 0.55, size }, way = x.ways?.[n % x.ways.length];
  tried.set(x.id, n + 1);
  warmWays(x);
  if (x.kind === 'house') return punish({ free, guest: true }, x, { lv: 3, way, home: { x: r.right - 26, y: r.top + 22 } });
  for (const k of [0, 1, 2]) setTimeout(() => tread({ free: { ...free, x: free.x + (k - 2) * size * 0.8 }, guest: k === 2 }, x, { big: k === 2, way }), k * 170);
}
function shelfItem(id) {
  const x = item(id);
  if (!x) return '';
  const mine = bag.owned.includes(id), on = bag.wear[x.slot] === id, short = x.price - bag.coins, mark = markOf(id), locked = x.kind === 'fx' && x.rank && !mine;
  const act = on ? C.B('sh-off', t`Cởi ra`, { cls: 'ghost', data: `data-slot="${x.slot}"` }) : mine ? C.B('sh-on', t`Dùng`, { data: `data-id="${id}"` })
    : locked ? `<small class="sh-short">${x.top ? t`Cần đứng đầu một trò, từ ${TOP[0]} Elo` : t`Cần đạt bậc ${RANK[x.rank]}`}</small>` : mark ? `<small class="sh-short">${t`Đạt chuỗi ${mark.n} ngày để nhận`}</small>` : short > 0 ? `<small class="sh-short">${t`Còn thiếu ${short} xu`}</small>` : C.B('sh-buy', t`Mua`, { data: `data-id="${id}"` });
  if (x.level > 6) { // a frame of his own
    cutInit();
    return `<li class="sh-item k-${x.kind} r${x.level} myth-box${on ? ' on' : ''}${look[x.slot] === id ? ' look' : ''}"><button class="sh-see" data-a="sh-look" data-id="${id}" aria-label="${t`Xem thử ${nameOf(x)}`}">${stage(x)}</button><div class="ms-text"><small>${LEVEL[x.level]}</small><b>${nameOf(x)}</b><p class="hint">${x.kind === 'house' ? x.level > 7 ? t`Ai bước vào nhà và phải trả tiền, ngẫu nhiên chịu một trong chín đòn. Nhà càng to đòn càng mạnh:` : t`Ai bước vào nhà và phải trả tiền, ngẫu nhiên chịu một trong sáu đòn. Nhà càng to đòn càng mạnh:` : x.kind === 'step' ? x.level > 7 ? t`Mỗi ô đi qua nở hoa và tim. Dừng lại thì ngẫu nhiên một trong chín cảnh:` : t`Mỗi ô đi qua sáng lên một vì sao. Dừng lại thì ngẫu nhiên một trong sáu cảnh:` : x.hop ? t`Mỗi lần đi, ngẫu nhiên một trong chín kiểu:` : t`Mỗi lần đi, ngẫu nhiên một trong sáu thân pháp:`}</p><ul>${(NAMES[x.kind] ? x.ways.map((w) => NAMES[x.kind][w]) : feats(x)).map((f) => `<li>${f}</li>`).join('')}</ul>${x.kind === 'skin' ? C.B('sh-cut', t`Xem màn xuất hiện`, { cls: 'ghost', data: `data-id="${id}"` }) : tryBtn(x)}<div class="sh-do">${mine ? `<small class="sh-mine">${on ? t`Đang dùng` : t`Đã có`}</small>` : coinsHTML(x.price)}${act}</div></div></li>`;
  }
  return `<li class="sh-item k-${x.kind}${x.level ? ` r${x.level}` : ''}${x.kind === 'fx' && x.rank ? ` by-rank ${x.rank}` : ''}${locked ? ' locked' : ''}${on ? ' on' : ''}${look[x.slot] === id ? ' look' : ''}"><button class="sh-see" data-a="sh-look" data-id="${id}" aria-label="${t`Xem thử ${nameOf(x)}`}">${sample(x)}</button>${x.kind === 'hi' ? '' : `<b>${nameOf(x)}</b>`}${x.kind === 'house' && x.game === 'ty-phu' ? tryBtn(x) : ''}<div class="sh-do">${mine ? `<small class="sh-mine">${on ? t`Đang dùng` : t`Đã có`}</small>` : locked ? `<span class="sh-lock">${LOCK}${shield(x.rank)}</span>` : mark ? '' : coinsHTML(x.price)}${act}</div></li>`;
}
const list = (ids) => `<ul class="sh-grid">${ids.map(shelfItem).join('')}</ul>`;
let game = null; // whose cards are on the shelf
function shelfHTML() {
  const own = bag.owned.filter((id) => id.startsWith(shelf + ':')), vip = own.filter((id) => item(id)?.vip), won = own.filter((id) => !SALE.includes(id) && !vip.includes(id) && !markOf(id) && !RANKED.some((r) => r.id === id));
  const vipHTML = vip.length ? `<h3 class="sh-viph">${t`Chỉ dành cho VIP và SVIP`}</h3>${list(vip)}` : '';
  let sale = SALE.filter((id) => id.startsWith(shelf + ':')), pick = '';
  if (!sale.length) return vip.length || won.length ? vipHTML + (won.length ? `<h3>${t`Quà các mùa`}</h3>${list(won)}` : '') : `<p class="sh-none">${shelf === 'title' ? t`Bạn chưa có danh hiệu nào. Hết mùa, ai đứng đầu một trò sẽ được nhận.` : t`Bạn chưa có huy hiệu nào. Đấu đủ ${LEAST} trận rank một trò trong mùa này là có.`}</p>`;
  if (item(sale[0]).game) {
    const games = [...new Set(sale.map((id) => item(id).game))];
    if (!games.includes(game)) game = games[0];
    pick = `<nav class="rk-tabs small sh-games">${games.map((g) => `<button data-a="sh-game" data-k="${g}" ${g === game ? 'aria-current="page"' : ''}>${gameName(g)}</button>`).join('')}</nav>`;
    sale = sale.filter((id) => item(id).game === game);
  }
  // The effects of the ranks first: they cannot be bought, only climbed to.
  if (shelf === 'fx') {
    const ids = RANKED.map((x) => x.id), best = bestElo();
    pick = `<h3 class="rk-fx">${t`Hiệu ứng rank`}<small>${t`đã mở ${ids.filter((id) => bag.owned.includes(id)).length}/${ids.length}`}</small></h3>
      <p class="hint">${t`Không bán. Đạt bậc nào ở trò bất kỳ, mùa này hay mùa trước, là được tặng hiệu ứng của bậc đó và giữ mãi.`}${best ? ` ${t`Bậc cao nhất của bạn: ${RANK[rankOf(best)]}.`}` : ''}</p>${list(ids)}`;
  }
  // The plain things first, and every level under its own name.
  const streak = shelf === 'fx' ? `<h3 class="st-shelf">${FLAME}${t`Quà điểm danh`}<small>${t`đã có ${MARKS.filter((x) => bag.owned.includes(`fx:${x.look}`)).length}/${MARKS.length}`}</small></h3>${streakAbout()}${list(MARKS.map((x) => `fx:${x.look}`))}` : '';
  return `${pick}${vipHTML}${won.length ? `<h3>${t`Quà các mùa`}</h3>${list(won)}` : ''}${streak}${[8, 7, 6, 1, 2, 3, 4, 5].map((l) => { const ids = sale.filter((id) => item(id).level === l); return ids.length ? `<h3 class="r${l}">${LEVEL[l]}<small>${t`đã có ${ids.filter((id) => bag.owned.includes(id)).length}/${ids.length}`}</small></h3>${l === 6 ? `<p class="hint">${shelf === 'house' ? t`Nhà luôn tỏa sáng. Ai bước vào và phải trả tiền, ngẫu nhiên chịu một trong ba đòn của bộ đó. Nhà càng to đòn càng mạnh.` : shelf === 'step' ? t`Mỗi ô đi qua đều có hiệu ứng, dừng lại thì ngẫu nhiên một trong ba thế.` : t`Mỗi lần đi, ngẫu nhiên một trong ba thân pháp, mỗi người một màu: lướt gió, ngự kiếm, dịch chuyển.`}</p>` : ''}${list(ids)}` : ''; }).join('')}`;
}
// The colours of the greeting, of its ground (0) and of its words (1): one to five each, from the sets or one by one. Until they are saved
// they are only tried on (look.tint; '' for none).
let part = 0;
const tintNow = () => look.tint ?? bag.wear.tint ?? '', mixOf = () => { const l = tintOf(tintNow())[part]; return l.length ? l : part ? ['#ffffff'] : TINTS[0].c.split(' '); };
const mixIn = (l) => { const both = tintOf(tintNow()); both[part] = l; look.tint = both[0].join(' ') + (both[1].length ? '|' + both[1].join(' ') : ''); };
const mine = () => bag.owned.map(item).filter(tintable); // the greetings they have that take colours
const mixed = () => [item(look.hi), item(bag.wear.hi), ...mine(), item('hi:trum')].find(tintable);
const mixSee = () => bubble(mixed(), '', tintNow());
function mixer() {
  const own = mixOf(), on = tintOf(tintNow())[part], B = C.B; // each input is named after its colour, or a new drawing of the page would fill in the old one (app.js, keepPlace)
  return `<section class="hi-mix"><h3>${t`Màu câu chào`}<small>${t`miễn phí, chỉ cho câu Sử thi và Huyền thoại`}</small></h3><div class="see">${mixSee()}</div>
    <div class="hi-part" role="group" aria-label="${t`Đổi màu phần nào`}">${[t`Nền`, t`Chữ`].map((n, i) => `<button data-a="sh-tint-part" data-k="${i}" aria-pressed="${part === i}">${n}</button>`).join('')}</div>
    <div class="hi-own">${own.map((c, i) => `<span><input type="color" id="tint-${part}-${i}-${c.slice(1)}" value="${c}" data-tint="${i}" aria-label="${t`Chọn màu thứ ${i + 1}`}">${own.length > 1 ? `<button class="x" data-a="sh-tint-cut" data-k="${i}" aria-label="${t`Bỏ màu thứ ${i + 1}`}">×</button>` : ''}</span>`).join('')}${own.length < 5 ? `<button class="add" data-a="sh-tint-add" aria-label="${t`Thêm màu`}">+</button>` : ''}</div>
    <p class="hint">${t`Bấm vào từng ô tròn để đổi màu. Tối đa 5 màu, từ 2 màu trở lên thì dải màu tự trôi.`}${part && !on.length ? ` ${t`Chưa chọn thì chữ tự trắng hoặc đen theo nền.`}` : ''}</p>
    <div class="hi-sets">${TINTS.map((x) => { const css = /style='([^']*)--pic/.exec(bubble(mixed(), '', x.c))[1]; return `<button data-a="sh-tint" data-k="${x.c}" aria-pressed="${on.join(' ') === x.c}" style="${css}">${x.name}</button>`; }).join('')}</div>
    <div class="sh-do">${mine().length && look.tint !== undefined && look.tint !== (bag.wear.tint || '') ? B('sh-tint-save', t`Lưu màu`, { cls: 'btn' }) : ''}${on.length ? B('sh-tint-off', part ? t`Chữ về màu gốc` : t`Nền về màu gốc`, { cls: 'ghost' }) : ''}</div>${!mine().length ? `<p class="hint">${t`Mua một câu chào Sử thi hoặc Huyền thoại là lưu được màu.`}</p>` : tintable(item(bag.wear.hi)) ? '' : `<p class="hint">${t`Câu đang dùng không đổi màu được. Dùng một câu Sử thi hoặc Huyền thoại để mọi người thấy màu này.`}</p>`}</section>`;
}
// While a colour is being picked only the picture beside it follows: drawing the whole page anew would shut the picker.
function mixing(e) {
  const i = e.target?.dataset?.tint; if (i === undefined || !bag) return;
  const own = [...mixOf()]; own[+i] = e.target.value.toLowerCase(); mixIn(own);
  if (e.type === 'change') return C.render();
  const see = document.querySelector('.hi-mix .see'); if (see) see.innerHTML = mixSee();
}
// Somebody as the others at a table see them: w, all they have on ({ slot: item id }); of cards and figures those of one game
// each, g and b, else the first there are. And a button for what happens when they win.
const firstOf = (w, kinds) => Object.keys(w).find((s) => kinds.some((k) => s.startsWith(k + ':')))?.split(':')[1];
export function tableHTML(name, w, g = firstOf(w, ['back']), b = firstOf(w, ['skin', 'house'])) {
  const has = (slot) => item(w[slot]), felt = has('felt'), back = has('back:' + g), fx = has('fx'), figures = ['skin', 'house'].map((k) => has(`${k}:${b}`)).filter(Boolean);
  return `<div class="sh-table"${felt ? ` style='background:${feltOf(felt)}'` : ''}>
    ${has('hi') ? bubble(has('hi'), '', w.tint) : ''}
    ${!back && figures.length ? '' : `<div class="sh-hand">${[0, 1, 2].map(() => (back ? card(back) : '<span class="sh-card none"></span>')).join('')}</div>`}
    ${figures.length ? `<div class="sh-figs" aria-hidden="true">${figures.map((x) => figure(x)).join('')}</div>` : ''}
    <div class="sh-seat worn"><b${w.name ? ' class="lets"' : ''}>${nameTag(C.esc(name), w.name)}</b>${badgeHTML(w.badge, gameName)}${frameHTML(w.frame)}${auraHTML(w.name)}${titleHTML(w.title)}</div></div>
    ${fx ? `<button class="ghost sh-win" data-a="sh-win" data-id="${fx.id}">${PLAY_ICON}<span>${t`Hiệu ứng thắng: ${fx.name}`}</span></button>` : ''}`;
}
// How you would look: what you wear, and over it whatever is being tried on.
function mirror() {
  const w = { ...bag.wear, ...look }, has = (slot) => item(w[slot]);
  cards = Object.keys(look).find((s) => s.startsWith('back:'))?.slice(5) || (cards && w['back:' + cards] ? cards : Object.keys(w).find((s) => s.startsWith('back:'))?.slice(5));
  const figures = (g) => ['skin', 'house'].map((k) => has(`${k}:${g}`)).filter(Boolean);
  board = ['skin', 'house'].includes(shelf) && BOARDS.includes(game) && figures(game).length ? game : board && figures(board).length ? board : BOARDS.find((g) => figures(g).length);
  const trying = Object.keys(look).length;
  return `<aside class="panel sh-me"><h3>${trying ? t`Xem thử` : t`Bạn bây giờ`}</h3>${tableHTML(user().name, w, cards, board)}
    ${trying ? C.B('sh-clear', t`Thôi xem thử`, { cls: 'ghost' }) : ''}</aside>`;
}
const page = (html) => `<section class="band rk sh"><div class="wrap">${html}</div></section>`;
export function shopView() {
  const me = C.me();
  if (!me) return page(`<p class="wait">${t`Đang tải…`}</p>`);
  if (!me.user) return page(`<h1>${t`Cửa hàng và tủ đồ`}</h1><p>${t`Đăng nhập để nhận xu khi chơi với người khác và đổi lấy đồ trang trí.`}</p>${me.on ? C.B('rk-login', t`Đăng nhập`, { cls: 'btn big' }) : ''}`);
  if (!purse()) return page(`<p class="wait">${t`Đang tải…`}</p>`);
  if (shelf === 'fx') setTimeout(stills);
  return page(`<div class="sh-head"><h1>${t`Cửa hàng và tủ đồ`}</h1><p>${coinsHTML(bag.coins)}<small>${t`Hôm nay đã kiếm ${bag.earned}/${bag.cap || CAP} xu từ các ván`}</small></p></div>
   <div class="sh-cols"><div class="sh-side">${mirror()}${vipBox()}${questsBox('panel')}</div><div class="sh-main"><nav class="rk-tabs small" aria-label="${t`Loại đồ`}">${Object.keys(TAB).map((k) => `<button data-a="sh-tab" data-k="${k}" ${k === shelf ? 'aria-current="page"' : ''}>${TAB[k]}</button>`).join('')}</nav>
    <p class="hint">${ABOUT[shelf]}</p>${shelf === 'hi' ? mixer() : ''}${shelfHTML()}
    <h3>${t`Kiếm xu thế nào?`}</h3>${earnBox()}<p class="hint">${t`Đồ ở đây chỉ để đẹp, không món nào giúp bạn mạnh hơn trong ván. Xu chỉ kiếm được bằng cách chơi.`}</p></div></div>`);
}

/* ---------- VIP and SVIP (vip.js): supporting the site with real money ---------- */
const money = (n) => t`${new Intl.NumberFormat('vi-VN').format(n)} đ`;
const date = (ms) => new Date(ms).toLocaleDateString('vi-VN');
const sale = () => C.me()?.vip?.plans || null; // PLANS while it is on sale
const NAME = { vip: 'VIP', svip: 'SVIP' };
// Until when one of them lasts, in words.
export const untilText = (tier, until) => (forever(until) ? t`${NAME[tier]} vĩnh viễn` : t`${NAME[tier]} đến ${date(until)}`);
const months = (n) => t`${n} tháng`;
let pickTier = 'vip', pickMonths = 1; // what is chosen in the box
const PERKS = {
  vip: () => [t`Khung tên và huy hiệu VIP, đeo được khi còn hạn`, t`Hiệu ứng tên VIP ánh vàng`, t`Tên màu vàng trong khung trò chuyện`, t`Mỗi ngày nhận tối đa ${CAPS.vip} xu từ các ván, thay vì ${CAP}`, t`Chặn ${BLOCKS.vip} người, không bao giờ gặp họ khi đấu rank`],
  svip: () => [t`Mọi quyền lợi của VIP`, t`Khung SVIP cấp Huyền thoại và huy hiệu SVIP`, t`Hiệu ứng tên SVIP bảy sắc có vương miện`, t`Hiệu ứng thắng riêng: Vương Miện Cầu Vồng`, t`Tên bảy sắc trong khung trò chuyện`, t`Mỗi ngày nhận tối đa ${CAPS.svip} xu từ các ván`, t`Chặn ${BLOCKS.svip} người khi đấu rank`],
};
function vipBox() {
  const u = user(), now = tierOf(u), plans = sale();
  if (!now && !plans) return '';
  const lines = ['svip', 'vip'].filter((k) => u?.[k] > Date.now()).map((k) => `<p class="sh-vipline">${gemSVG(k, 'sh-gem')}<b>${untilText(k, u[k])}</b></p>`).join('');
  const have = u?.[pickTier], plan = plans?.[pickTier].find(([m]) => m === pickMonths) || plans?.[pickTier][0];
  return `<section class="panel sh-vip ${pickTier}${now ? ' on' : ''}"><h3>${gemSVG(now || pickTier, 'sh-gem')}${t`Gói VIP và SVIP`}</h3>${lines}
   ${now ? `<p>${t`Cảm ơn bạn đã ủng hộ trang!`}</p>` : ''}
   <nav class="rk-tabs small sh-vtabs">${['vip', 'svip'].map((k) => `<button data-a="sh-vtier" data-k="${k}" ${k === pickTier ? 'aria-current="page"' : ''}>${NAME[k]}</button>`).join('')}</nav>
   <ul>${PERKS[pickTier]().map((x) => `<li>${x}</li>`).join('')}</ul>
   ${plans && !forever(have) ? `<div class="sh-plans">${plans[pickTier].map(([m, price]) => `<button class="sh-plan${m === plan[0] ? ' on' : ''}" data-a="sh-plan" data-k="${m}" aria-pressed="${m === plan[0]}"><b>${months(m)}</b><span>${money(price)}</span>${m > 1 ? `<em>-${saving(pickTier, m)}%</em><small>${t`${money(Math.round(price / m / 1000) * 1000)}/tháng`}</small>` : ''}</button>`).join('')}</div>
    ${C.B('sh-vip', have > Date.now() ? t`Gia hạn ${NAME[pickTier]} ${months(plan[0])} · ${money(plan[1])}` : t`Mua ${NAME[pickTier]} ${months(plan[0])} · ${money(plan[1])}`, { cls: 'btn' })}` : ''}
   <p class="hint">${t`Gói VIP để ủng hộ trang: không giúp mạnh hơn trong ván, không cộng điểm rank. Trả một lần, không tự gia hạn.`}${pickTier === 'svip' ? ' ' + t`Đang có VIP mà mua SVIP thì VIP được giữ lại, chạy tiếp khi SVIP hết.` : ''}</p></section>`;
}
async function buyVip(tier, n) {
  try {
    const x = await C.api('vip/buy', { tier, months: n });
    location.href = x.url; // payOS's page: the QR to scan, then back here (?vip=<order>)
  } catch (e) {
    C.toast(e.msg || t`Có lỗi xảy ra.`);
  }
}
// Back from payOS's page: how did it go? The money may come a moment after the player.
export async function paidBack() {
  const code = new URLSearchParams(location.search).get('vip');
  if (!/^\d{1,16}$/.test(code || '') || !user()) return;
  history.replaceState(null, '', location.pathname + '#tu-do');
  dispatchEvent(new HashChangeEvent('hashchange'));
  for (let i = 0; i < 6; i++) {
    try {
      const x = await C.api('vip/check', { code });
      if (x.state === 'paid') {
        asked = false;
        blocked = null; // more of them allowed now
        Object.assign(user(), { vip: x.vip, svip: x.svip });
        C.render();
        const k = tierOf(x);
        return C.toast(t`Cảm ơn bạn! ${untilText(k, x[k])}.`);
      }
      if (x.state === 'cancel') return C.toast(t`Đã hủy thanh toán.`);
    } catch (e) {
      return C.toast(e.msg || t`Có lỗi xảy ra.`);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  C.toast(t`Chưa thấy tiền về. Nếu bạn đã chuyển khoản, VIP sẽ tự bật trong ít phút.`);
}

/* ---------- Never meeting somebody in ranked play (src/staff.js) ---------- */
let blocked = null, blocking = false; // /api/blocks: { list: [{ name, k }], max }
async function loadBlocks(body) {
  if (blocking) return;
  blocking = true;
  try {
    blocked = await C.api('blocks', body);
  } catch (e) {
    if (body) C.toast(e.msg || t`Có lỗi xảy ra.`);
    blocked ||= { list: [], max: 0 };
  }
  blocking = false;
  C.render();
}
function blocksBox() {
  if (!blocked) return loadBlocks(), '';
  const { list, max } = blocked;
  return `<h3>${t`Chặn khi đấu rank`}</h3><p class="hint">${t`Người trong danh sách này không bao giờ được ghép cùng trận rank với bạn. VIP chặn được ${BLOCKS.vip} người, SVIP ${BLOCKS.svip} người. Mã người chơi xem ở danh sách bạn bè.`}</p>
   ${max ? `<form class="rk-find" data-form="block"><input id="shblock" maxlength="12" autocomplete="off" placeholder="${t`Mã người chơi`}" aria-label="${t`Mã người chơi`}"><button class="btn">${t`Chặn`}</button></form>` : `<p class="hint"><a href="#tu-do">${t`Mua VIP để dùng quyền này.`}</a></p>`}
   ${list.length ? `<ul class="rk-purses sh-blocks">${list.map((b, i) => `<li><span><b>${C.esc(b.name)}</b><small>${t`Mã ${b.k}`}${i >= max ? ' · ' + t`chưa có hiệu lực` : ''}</small></span><button class="ghost" data-a="sh-unblock" data-k="${b.k}">${t`Bỏ chặn`}</button></li>`).join('')}</ul>` : ''}`;
}
globalThis.addEventListener?.('submit', (e) => { // not when the tests read this file
  if (e.target.dataset.form !== 'block') return;
  e.preventDefault();
  const k = e.target.querySelector('input').value.trim().toUpperCase();
  if (k) loadBlocks({ k, on: true });
});

/* ---------- In the profile ---------- */
export function profileBox() {
  const x = purse();
  if (!x) return `<div class="panel"><p class="hint">${t`Đang tải…`}</p></div>`;
  const badges = x.owned.filter((id) => id.startsWith('badge:')), titles = x.owned.filter((id) => id.startsWith('title:'));
  const now = tierOf(x), vip = now ? ['svip', 'vip'].filter((k) => x[k] > Date.now()).map((k) => `<p class="sh-vipline">${gemSVG(k, 'sh-gem')}<b>${untilText(k, x[k])}</b></p>`).join('') : sale() ? `<p class="sh-vipline">${gemSVG('vip', 'sh-gem')}<a href="#tu-do">${t`Ủng hộ trang bằng gói VIP hoặc SVIP`}</a></p>` : '';
  return `<div class="panel sh-prof"><div class="sh-purse">${coinsHTML(x.coins)}<a class="btn rk-link" href="#tu-do">${t`Cửa hàng và tủ đồ`}</a></div>${vip}${questsBox()}
   <h3>${t`Huy hiệu và danh hiệu`}</h3>${badges.length || titles.length ? `<p class="sh-prizes">${titles.map(titleHTML).join('')}${badges.map((id) => badgeHTML(id, gameName, 'hd')).join('')}</p>` : `<p class="hint">${t`Hết mùa, mỗi trò bạn đấu đủ ${LEAST} trận rank sẽ để lại một huy hiệu ở đây.`}</p>`}
   ${blocksBox()}
   ${x.past.length ? `<h3>${t`Các mùa trước`}</h3><ul class="sh-past">${x.past.map((r) => `<li>${shield(r.tier)}<span><b>${t`Mùa ${r.season}`} · ${gameName(r.game)}</b><small>${t`Hạng ${r.place}, cao nhất ${r.elo} Elo`}</small></span>${coinsHTML('+' + r.coins)}</li>`).join('')}</ul>` : ''}</div>`;
}

/* ---------- A season is over ---------- */
// Once per device: what the last season brought.
export async function seasonOver(store) {
  const u = user(), n = C.me()?.season?.n;
  if (!u || !(n > 1) || store.get('season', 1) >= n) return;
  try {
    const x = await C.api('bag');
    store.set('season', n);
    take(x);
    const mine = x.past.filter((r) => r.season === n - 1);
    if (!mine.length || C.S.route === 'room') return;
    const frame = x.owned.find((id) => id.startsWith(`frame:s${n - 1}:`)), titles = x.owned.filter((id) => id.startsWith(`title:s${n - 1}:`));
    C.confirm(t`Mùa ${n - 1} đã kết thúc`, t`Đây là quà của bạn. Elo của mọi người đã kéo về gần 1000 một nửa, và mùa ${n} bắt đầu.`, t`Xem tủ đồ`, () => (location.hash = 'tu-do'),
      `<ul class="sh-past">${mine.map((r) => `<li>${badgeHTML(`badge:s${r.season}:${r.game}:${r.tier}`, gameName, 'hd')}<span><b>${gameName(r.game)}</b><small>${t`Hạng ${r.place}, cao nhất ${r.elo} Elo`}</small></span>${coinsHTML('+' + r.coins)}</li>`).join('')}</ul>${titles.length ? `<p>${titles.map(titleHTML).join(' ')}</p>` : ''}${frame ? `<p><span class="sh-plate worn">${C.esc(u.name)}${frameHTML(frame)}</span></p>` : ''}`);
  } catch {} // next time
}

/* ---------- Clicks ---------- */
async function send(what, body) {
  try {
    take(await C.api(what, body));
    return true;
  } catch (e) {
    C.toast(e.msg || t`Có lỗi xảy ra.`);
  }
}
async function putOn(id) {
  const x = item(id);
  if (!(await send('wear', { slot: x.slot, item: id }))) return;
  delete look[x.slot];
  C.render();
}
// What moves is shown moving: an effect over the page, steps on the button b that was pressed, a greeting from somebody.
export function preview(x, b, name, w) {
  if (x.kind === 'fx') celebrate(x, true);
  else if (x.kind === 'step' && x.ways) tryOut(x, b);
  else if (x.kind === 'step') { const r = b.getBoundingClientRect(); for (const n of [0, 1, 2]) setTimeout(() => burst({ x: r.left + r.width * (0.28 + n * 0.22), y: r.top + r.height * 0.72 }, x, 62, n === 2), n * 190); }
  else if (x.kind === 'hi') hello(name, x, w);
}
export function click(a, b) {
  const { id, slot, k } = b.dataset, x = item(id);
  switch (a) {
    case 'sh-tab': shelf = k; return C.render();
    case 'sh-game': game = k; return C.render();
    case 'sh-clear': look = {}; return C.render();
    case 'sh-win': return void celebrate(x, true);
    case 'sh-try': return tryOut(x, b.closest('.sh-item').querySelector('.sh-see'));
    case 'sh-cut': return entrance(item(b.dataset.id), user().name);
    case 'sh-look':
      preview(x, b, user().name, { ...bag.wear, ...look });
      if (!['fx', 'step'].includes(x.kind)) bag.wear[x.slot] === id || look[x.slot] === id ? delete look[x.slot] : (look[x.slot] = id);
      return C.render();
    case 'sh-ice': return C.confirm(t`Mua đóng băng chuỗi?`, t`Giá ${ICE} xu, bạn còn ${bag.coins} xu. Lỡ một ngày không chơi, chuỗi vẫn giữ và lần đóng băng này mất đi. Mỗi lúc chỉ giữ được một.`, t`Mua`, async () => {
      try {
        bag.streak = await C.api('streak', { ice: true });
        asked = false; // the coins have moved
        C.render();
      } catch (e) {
        C.toast(e.msg || t`Có lỗi xảy ra.`);
      }
    });
    case 'sh-on': return putOn(id);
    case 'sh-tint-part': part = +k; return C.render();
    case 'sh-tint': mixIn(k.split(' ')); return C.render();
    case 'sh-tint-add': { const own = mixOf(); if (own.length < 5) mixIn([...own, TINTS[0].c.split(' ').find((c) => !own.includes(c)) || '#ffffff']); return C.render(); }
    case 'sh-tint-cut': mixIn(mixOf().filter((_, i) => i !== +k)); return C.render();
    case 'sh-tint-off': mixIn([]); return C.render();
    case 'sh-tint-save': return void send('wear', { slot: 'tint', item: look.tint || null }).then((ok) => { if (ok) { delete look.tint; C.render(); C.toast(t`Đã lưu màu câu chào.`); } });
    case 'sh-off': return send('wear', { slot, item: null });
    case 'sh-vtier': pickTier = k; return C.render();
    case 'sh-plan': pickMonths = +k; return C.render();
    case 'sh-unblock': return loadBlocks({ k, on: false });
    case 'sh-vip': {
      const plan = sale()?.[pickTier].find(([m]) => m === pickMonths) || sale()?.[pickTier][0], tier = pickTier;
      return plan && C.confirm(t`Mua ${NAME[tier]} ${months(plan[0])}?`, t`${money(plan[1])} cho ${plan[0] * MONTH} ngày ${NAME[tier]}. Bạn sẽ sang trang payOS để quét mã QR bằng ứng dụng ngân hàng, xong sẽ tự quay lại đây.`, t`Thanh toán`, () => buyVip(tier, plan[0]));
    }
    case 'sh-buy': return C.confirm(t`Mua ${nameOf(x)}?`, t`Giá ${x.price} xu, bạn còn ${bag.coins} xu. Mua rồi là của bạn mãi.`, t`Mua`, async () => {
      if (await send('buy', { item: id }) && bag.owned.includes(id)) await putOn(id);
    }, `<p class="sh-buying">${sample(x)}</p>`);
  }
}
