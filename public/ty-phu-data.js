// Cờ Tỷ Phú: the board, the events, the trades people play and the secret goals, in tables shared by the server
// (public/games/ty-phu.js) and the browser. A journey through Vietnam of our own: 32 squares, seven regions from the
// mountains in the north to the delta, three markets, and corners that send people home, to jail, to a festival or anywhere.
// The large map has 48 of them for up to ten people: two more regions, stations, power and water, the tax and the exchange.
import { loc, m } from './i18n.js';

// Money is counted in millions. From a thousand of them on it is said in billions: 5000 is "5 tỷ", 1660 is "1,66 tỷ". Never
// rounded, so that everybody can reckon with it. money() is for sentences, cash() for a small place. Both are messages.
const billions = (n) => [Math.trunc(n / 1000), String(Math.abs(n) % 1000).padStart(3, '0').replace(/0+$/, '')];
export function money(n) {
  if (Math.abs(n) < 1000) return m`${n} triệu`;
  const [a, b] = billions(n);
  return b ? m`${a},${b} tỷ` : m`${a} tỷ`;
}
export function cash(n) {
  if (Math.abs(n) < 1000) return m`${n} tr`;
  const [a, b] = billions(n);
  return b ? m`${a},${b} tỷ##ngắn` : m`${a} tỷ##ngắn`;
}

// The regions, in the order they are met. c: their colour, d: a darker one for letters on it.
export const REGIONS = loc([
  { n: 'Tây Bắc', c: '#3f9142', d: '#1c5220' },
  { n: 'Đông Bắc', c: '#5b5fc7', d: '#2b2e7a' },
  { n: 'Miền Di Sản', c: '#b5472f', d: '#6b2212' },
  { n: 'Duyên Hải', c: '#1497a8', d: '#075661' },
  { n: 'Tây Nguyên', c: '#8a5a34', d: '#4d2d14' },
  { n: 'Miền Tây', c: '#c9a21a', d: '#6e5604' },
  { n: 'Đô Thị', c: '#c43f86', d: '#701c48' },
  { n: 'Đông Nam Bộ', c: '#dd6f22', d: '#7a3608' }, // these two on the large map only
  { n: 'Biển Đảo', c: '#2468d6', d: '#0f3478' },
], ['n']);

// k: land (r: region, p: price), market, rail or util (p), or one of a kind. pic: its painting (art/ty-phu/manifest.js).
const land = (n, r, p, pic) => ({ k: 'land', n, r, p, pic }), market = (n, pic) => ({ k: 'market', n, p: 200, pic }), event = (n) => ({ k: 'event', n }), rail = (n) => ({ k: 'rail', n, p: 220 });
const small = loc([
  { k: 'home', n: 'Sân Nhà' }, land('Mộc Châu', 0, 100, 'moc-chau'), land('Sa Pa', 0, 120, 'sa-pa'), event('Chuyện Dọc Đường'), land('Mù Cang Chải', 0, 110, 'mu-cang-chai'), market('Chợ Đồng Xuân', 'cho-dong-xuan'), land('Đồng Văn', 1, 140, 'dong-van'), land('Bản Giốc', 1, 140, 'ban-gioc'),
  { k: 'jail', n: 'Trại Giam' }, land('Hạ Long', 1, 170, 'ha-long'), { k: 'toll', n: 'Trạm Thu Phí' }, land('Ninh Bình', 2, 180, 'ninh-binh'), land('Phong Nha', 2, 180, 'phong-nha'), land('Huế', 2, 210, 'hue'), event('Chuyện Dọc Đường'), land('Đà Nẵng', 3, 240, 'da-nang'),
  { k: 'fest', n: 'Lễ Hội' }, land('Hội An', 3, 220, 'hoi-an'), land('Nha Trang', 3, 230, 'nha-trang'), market('Chợ Đầm', 'cho-dam'), land('Buôn Ma Thuột', 4, 260, 'buon-ma-thuot'), land('Pleiku', 4, 250, 'pleiku'), { k: 'lot', n: 'Xổ Số' }, land('Đà Lạt', 4, 290, 'da-lat'),
  { k: 'fly', n: 'Sân Bay' }, land('Châu Đốc', 5, 300, 'chau-doc'), land('Cần Thơ', 5, 310, 'can-tho'), market('Chợ Nổi Cái Răng', 'cho-noi-cai-rang'), land('Phú Quốc', 5, 340, 'phu-quoc'), event('Chuyện Dọc Đường'), land('Hà Nội', 6, 400, 'ha-noi'), land('Sài Gòn', 6, 440, 'sai-gon'),
], ['n']);
const large = loc([
  { k: 'home', n: 'Sân Nhà' }, land('Mộc Châu', 0, 100, 'moc-chau'), land('Sa Pa', 0, 120, 'sa-pa'), event('Chuyện Dọc Đường'), land('Mù Cang Chải', 0, 110, 'mu-cang-chai'), market('Chợ Đồng Xuân', 'cho-dong-xuan'), rail('Ga Hà Nội'), land('Đồng Văn', 1, 140, 'dong-van'),
  land('Bản Giốc', 1, 140, 'ban-gioc'), { k: 'tax', n: 'Thuế Nhà Đất' }, land('Hạ Long', 1, 170, 'ha-long'), land('Ninh Bình', 2, 180, 'ninh-binh'), { k: 'util', n: 'Điện Gió', p: 180, pic: 'dien-gio' }, land('Phong Nha', 2, 180, 'phong-nha'), event('Chuyện Dọc Đường'), land('Huế', 2, 210, 'hue'),
  { k: 'jail', n: 'Trại Giam' }, land('Đà Nẵng', 3, 240, 'da-nang'), rail('Ga Đà Nẵng'), land('Hội An', 3, 220, 'hoi-an'), market('Chợ Đầm', 'cho-dam'), land('Nha Trang', 3, 230, 'nha-trang'), { k: 'stock', n: 'Sàn Chứng Khoán' }, land('Buôn Ma Thuột', 4, 260, 'buon-ma-thuot'),
  { k: 'fest', n: 'Lễ Hội' }, land('Pleiku', 4, 250, 'pleiku'), land('Đà Lạt', 4, 290, 'da-lat'), { k: 'toll', n: 'Trạm Thu Phí' }, land('Vũng Tàu', 7, 300, 'vung-tau'), market('Chợ Bến Thành', 'cho-ben-thanh'), land('Tây Ninh', 7, 290, 'tay-ninh'), land('Cần Giờ', 7, 310, 'can-gio'),
  event('Chuyện Dọc Đường'), rail('Ga Sài Gòn'), land('Châu Đốc', 5, 310, 'chau-doc'), land('Cần Thơ', 5, 320, 'can-tho'), { k: 'util', n: 'Nhà Máy Nước', p: 180, pic: 'nha-may-nuoc' }, market('Chợ Nổi Cái Răng', 'cho-noi-cai-rang'), land('Phú Quốc', 5, 340, 'phu-quoc'), { k: 'lot', n: 'Xổ Số' },
  { k: 'fly', n: 'Sân Bay' }, land('Cô Tô', 8, 350, 'co-to'), land('Lý Sơn', 8, 360, 'ly-son'), event('Chuyện Dọc Đường'), rail('Ga Cần Thơ'), land('Côn Đảo', 8, 380, 'con-dao'), land('Hà Nội', 6, 420, 'ha-noi'), land('Sài Gòn', 6, 460, 'sai-gon'),
], ['n']);
// A map: its squares; the numbers of those of one kind; long and wide: how many squares its sides have; top: the highest level that can be built.
function map(k, squares, regions, long, wide, more) {
  const at = (what) => squares.findIndex((q) => q.k === what), of = (what) => squares.map((_, s) => s).filter((s) => squares[s].k === what);
  const lands = squares.map((_, s) => s).filter((s) => squares[s].p), parts = Object.fromEntries(regions.map((r) => [r, lands.filter((s) => squares[s].r === r)]));
  return { k, squares, size: squares.length, regions, long, wide, lands, markets: of('market'), rails: of('rail'), utils: of('util'), at: { home: 0, jail: at('jail'), fest: at('fest'), fly: at('fly'), lot: at('lot'), stock: at('stock') }, in: (r) => parts[r] || [], ...more };
}
export const MAPS = {
  small: map('small', small, [0, 1, 2, 3, 4, 5, 6], 9, 9, { top: 4, seats: 6, cash: 1600, wage: 180, late: 30 }),
  big: map('big', large, [0, 1, 2, 3, 4, 7, 5, 8, 6], 17, 9, { top: 5, seats: 10, cash: 2500, wage: 300, late: 20 }),
};
// The map a game is played on. g: the game itself, what a player sees of it, or the options of a room as { o }.
export const mapOf = (g) => MAPS[g?.o?.map] || MAPS.small;
export const SQUARES = small, SIZE = small.length, JAIL = 8, LANDS = MAPS.small.lands, MARKETS = MAPS.small.markets, inRegion = MAPS.small.in; // the small one, for whoever needs no other

// What stands on a land, one after another.
export const LEVELS = loc(['Đất trống', 'Quán Nước', 'Nhà Nghỉ', 'Khách Sạn', 'Khu Nghỉ Dưỡng', 'Cao Ốc']); // the last on the large map only
const ten = (x) => Math.round(x / 10) * 10, five = (x) => Math.round(x / 5) * 5;
const SHARE = [0.1, 0.35, 0.9, 1.7, 2.8, 3.5]; // the rent of every level, as a share of the price
const STALLS = [0, 6, 14, 28, 44]; // a market: the dice times this, by how many markets the owner has
export const TRAINS = [0, 50, 100, 200, 400], POWER = [0, 10, 24]; // a station, and power or water: likewise, the second times the dice

/* ---------- Sums, the same for the server and the page ----------
 * g: { own: { square: { o: owner, lv, mort } }, ps, news, fest }, the game itself or what a player sees of it. */
export const whole = (g, i, r) => { const l = mapOf(g).in(r); return l.length > 0 && l.every((s) => g.own[s]?.o === i); };
const having = (g, i, list) => list.filter((s) => g.own[s]?.o === i && !g.own[s].mort).length;
export const markets = (g, i) => having(g, i, mapOf(g).markets);
const price = (g, s) => mapOf(g).squares[s].p;
export const buildCost = (g, i, s) => ten(price(g, s) * 0.5 * (g.ps[i].role === 'kts' ? 0.7 : 1));
export const mortgage = (g, i, s) => ten(price(g, s) * (g.ps[i].role === 'vay' ? 0.75 : 0.5));
export const redeem = (g, i, s) => ten(mortgage(g, i, s) * (g.ps[i].role === 'vay' ? 1 : 1.2));
export const sellBack = (g, s) => ten(price(g, s) * 0.25); // of one level
// A game without a last round gets dearer after this many, a tenth of the rent more every round, so that it does end.
export const late = (g) => mapOf(g).late;
const dearer = (g) => (g.o?.rounds === 0 && g.round > late(g) ? 1 + (g.round - late(g)) / 10 : 1);
// What somebody who stops here pays. dice: their sum, for a market, power and water (7 when nobody has thrown).
export function rent(g, s, dice = 7) {
  const M = mapOf(g), x = g.own[s], q = M.squares[s];
  if (!x || x.mort) return 0;
  const role = g.ps[x.o].role;
  let n = q.k === 'market' ? dice * STALLS[markets(g, x.o)] * (role === 'lai' ? 2 : 1)
    : q.k === 'rail' ? TRAINS[having(g, x.o, M.rails)] * (role === 'ga' ? 2 : 1)
    : q.k === 'util' ? dice * POWER[having(g, x.o, M.utils)]
    : q.p * SHARE[x.lv] * (whole(g, x.o, q.r) ? 2 : 1);
  if (g.fest === s) n *= 2;
  if (g.news && q.r === g.news.r) n *= g.news.up ? 1.5 : 0.5;
  return five(n * dearer(g));
}

// Why nothing more may be built on a land of yours now, in words; '' when it may, or when there is nothing to say.
export function whyNot(v, s) {
  const q = mapOf(v).squares[s], x = v.own[s];
  if (v.phase !== 'play' || q.k !== 'land' || !x || x.o !== v.me || x.mort || x.lv >= mapOf(v).top) return '';
  const lack = x.lv < 3 ? [] : mapOf(v).in(q.r).filter((y) => v.own[y]?.o !== v.me).map((y) => mapOf(v).squares[y].n);
  if (lack.length) return m`Muốn xây ${LEVELS[x.lv + 1]} phải có trọn vùng ${REGIONS[q.r].n}. Còn thiếu: ${lack.join(', ')}.`;
  return v.can ? v.why[s] || '' : m`Muốn xây thêm: chờ tới lượt bạn, bấm vào đây trước khi tung xúc xắc.`;
}

/* ---------- The exchange (large map) ----------
 * Every region has a few shares. Each brings its holder a tenth of every rent paid in that region, out of what the owner gets. */
export const SHARES = 5, PART = 0.1, LOT = 2; // of a region, of the rent, and how many one may buy at a time
export const sharePrice = (g, r) => { const M = mapOf(g), l = M.in(r); return ten((l.reduce((a, s) => a + M.squares[s].p, 0) / l.length) * 0.4); };
export const held = (g, i, r) => g.shares?.[r]?.[i] || 0;
export const sharesLeft = (g, r) => SHARES - Object.values(g.shares?.[r] || {}).reduce((a, n) => a + n, 0);
export const shareValue = (g, i) => (g.shares ? mapOf(g).regions.reduce((a, r) => a + held(g, i, r) * sharePrice(g, r), 0) : 0);
export const unload = (g, r) => ten(sharePrice(g, r) / 2); // for one given back

/* ---------- A builder's yard that runs empty (large map) ---------- */
export const YARD = (g) => 14 + 5 * g.ps.length;
export const yardLeft = (g) => YARD(g) - Object.values(g.own).reduce((a, x) => a + x.lv, 0);
// The tax: so much, or a part of the money in hand.
export const TAX = { flat: 150, part: 0.1 };
export const taxOf = (g, i) => ten(g.ps[i].cash * TAX.part);

// All somebody has: money, lands at their price (half when pawned), what is built on them, and shares.
export const wealth = (g, i) => g.ps[i].cash + shareValue(g, i) + Object.entries(g.own).reduce((a, [s, x]) => a + (x.o === i ? (x.mort ? price(g, s) / 2 : price(g, s)) + x.lv * ten(price(g, s) * 0.5) : 0), 0);
// What could be had at once by selling every building and share and pawning every land.
export const raisable = (g, i) => (g.shares ? mapOf(g).regions.reduce((a, r) => a + held(g, i, r) * unload(g, r), 0) : 0) + Object.entries(g.own).reduce((a, [s, x]) => a + (x.o === i ? x.lv * sellBack(g, s) + (x.mort ? 0 : mortgage(g, i, +s)) : 0), 0);

/* ---------- Chuyện Dọc Đường ----------
 * One effect each: gain, lose (to the pot), each: from every other player, all: to every other player, per: for every
 * land ('land') or level built ('lv'), to: go to a corner or the next station, back: squares back, keep: a card to hold on to.
 * big: on the large map only. */
export const EVENTS = loc({
  pho: { n: 'Quán phở lên báo', d: 'Khách xếp hàng dài tới đầu ngõ. Nhận 120 triệu.', gain: 120 },
  xe: { n: 'Bán được xe máy cũ', d: 'Người mua không hề trả giá. Nhận 90 triệu.', gain: 90 },
  thue: { n: 'Hoàn thuế', d: 'Cơ quan thuế tính nhầm phần của bạn. Nhận 70 triệu.', gain: 70 },
  mua: { n: 'Được mùa', d: 'Năm nay mưa thuận gió hòa. Nhận 25 triệu cho mỗi mảnh đất bạn có.', gain: 25, per: 'land' },
  khach: { n: 'Đoàn khách phương xa', d: 'Phòng nào cũng kín. Nhận 35 triệu cho mỗi cấp nhà đã xây.', gain: 35, per: 'lv' },
  sinh: { n: 'Sinh nhật bạn', d: 'Cả bàn góp quà. Mỗi người tặng bạn 40 triệu.', each: 40 },
  cuoi: { n: 'Mùa cưới', d: 'Một tháng bốn cái thiệp hồng. Trả 80 triệu.', lose: 80 },
  ho: { n: 'Rớt điện thoại xuống hồ', d: 'Gửi vào gạo cũng không cứu nổi. Trả 100 triệu.', lose: 100 },
  lop: { n: 'Cán đinh', d: 'Vá lốp, thay ruột, mất cả buổi chiều. Trả 50 triệu.', lose: 50 },
  bao: { n: 'Bão tốc mái', d: 'Sửa lại nhà cửa. Trả 30 triệu cho mỗi cấp nhà đã xây.', lose: 30, per: 'lv' },
  chay: { n: 'Kiểm tra phòng cháy', d: 'Thiếu bình chữa cháy. Trả 20 triệu cho mỗi mảnh đất bạn có.', lose: 20, per: 'land' },
  tra: { n: 'Khao cả bàn trà sữa', d: 'Ai cũng gọi thêm trân châu. Trả mỗi người 30 triệu.', all: 30 },
  tet: { n: 'Về quê ăn Tết', d: 'Về thẳng Sân Nhà và nhận lương.', to: 'home' },
  hoi: { n: 'Được mời đi trẩy hội', d: 'Đi thẳng tới Lễ Hội.', to: 'fest' },
  ve: { n: 'Săn được vé rẻ', d: 'Đi thẳng tới Sân Bay.', to: 'fly' },
  den: { n: 'Vượt đèn đỏ', d: 'Vào thẳng Trại Giam.', to: 'jail' },
  tac: { n: 'Kẹt xe ngày lễ', d: 'Lùi lại 3 ô.', back: 3 },
  tat: { n: 'Biết đường tắt', d: 'Tiến thêm 4 ô.', back: -4 },
  lanh: { n: 'Giấy Bảo Lãnh', d: 'Giữ lại. Dùng để ra Trại Giam mà không mất tiền.', keep: 'bail' },
  giam: { n: 'Phiếu Giảm Giá', d: 'Giữ lại. Lần tới phải trả từ 60 triệu tiền thuê thì chỉ trả một nửa.', keep: 'half' },
  tau: { n: 'Lên nhầm tàu', d: 'Đi thẳng tới nhà ga kế tiếp.', to: 'rail', big: true },
}, ['n', 'd']);

/* ---------- Expansions ---------- */
// Nghề Nghiệp: everybody has another trade.
export const ROLES = loc({
  kts: { n: 'Kiến Trúc Sư', d: 'Xây nhà rẻ hơn 30%.' },
  lai: { n: 'Lái Buôn', d: 'Chợ của bạn thu tiền gấp đôi.' },
  luat: { n: 'Luật Sư', d: 'Ra Trại Giam không bao giờ mất tiền.' },
  dau: { n: 'Nhà Đầu Tư', d: 'Mỗi lần qua Sân Nhà nhận thêm 80 triệu.' },
  phuot: { n: 'Phượt Thủ', d: 'Trả tiền thuê ít hơn 20%.' },
  bao: { n: 'Nhà Báo', d: 'Tiền nhận được từ Chuyện Dọc Đường nhân đôi.' },
  nong: { n: 'Điền Chủ', d: 'Mỗi lần qua Sân Nhà nhận thêm 20 triệu cho mỗi mảnh đất.' },
  vay: { n: 'Chủ Tiệm Cầm Đồ', d: 'Cầm đất được 75% giá, và chuộc lại đúng số tiền đó.' },
  ga: { n: 'Trưởng Ga', d: 'Nhà ga của bạn thu tiền gấp đôi.', big: true }, // these two on the large map only
  cong: { n: 'Công Chức', d: 'Mọi khoản nộp vào hũ Xổ Số chỉ phải trả một nửa.', big: true },
}, ['n', 'd']);

// Nhiệm Vụ Mật: one at a time, seen by nobody else until it is done. Each is worth GOAL.
export const GOAL = 300;
const lands = (g, i) => mapOf(g).lands.filter((s) => g.own[s]?.o === i), levels = (g, i) => lands(g, i).reduce((a, s) => a + g.own[s].lv, 0);
const regions = (g, i) => new Set(lands(g, i).map((s) => mapOf(g).squares[s].r).filter((r) => r != null)).size;
export const GOALS = loc({
  bon: { n: 'Dấu chân bốn phương', d: 'Có đất ở 4 vùng khác nhau.', need: 4, now: regions },
  nam: { n: 'Địa chủ', d: 'Có 6 mảnh đất.', need: 6, now: (g, i) => lands(g, i).length },
  vung: { n: 'Trùm một vùng', d: 'Có trọn một vùng.', need: 1, now: (g, i) => mapOf(g).regions.filter((r) => whole(g, i, r)).length },
  cho: { n: 'Vua chợ', d: 'Có 2 khu chợ.', need: 2, now: (g, i) => mapOf(g).markets.filter((s) => g.own[s]?.o === i).length },
  xay: { n: 'Thợ xây', d: 'Có tổng cộng 6 cấp nhà.', need: 6, now: levels },
  khu: { n: 'Khai trương', d: 'Có một mảnh đất xây tới Khách Sạn.', need: 3, now: (g, i) => Math.max(0, ...lands(g, i).map((s) => g.own[s].lv)) },
  mat: { n: 'Két sắt đầy', d: 'Có 2,2 tỷ tiền mặt.', need: 2200, money: true, map: 'small', now: (g, i) => g.ps[i].cash },
  ket: { n: 'Két sắt đầy', d: 'Có 3 tỷ tiền mặt.', need: 3000, money: true, map: 'big', now: (g, i) => g.ps[i].cash }, // there everybody starts with more than 2.2
  vong: { n: 'Chân đi không mỏi', d: 'Qua Sân Nhà 4 lần.', need: 4, now: (g, i) => g.ps[i].laps },
  thue: { n: 'Ngồi mát ăn bát vàng', d: 'Thu tổng cộng 500 triệu tiền thuê.', need: 500, money: true, now: (g, i) => g.ps[i].got },
}, ['n', 'd']);

// The pieces people move.
export const TOKENS = ['co', 'xich', 'cap', 'phuot', 'trau', 'di', 'hoa', 'bien', 'giao', 'dan'];
