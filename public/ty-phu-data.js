// Cờ Tỷ Phú: the board, the events, the trades people play and the secret goals, in tables shared by the server
// (public/games/ty-phu.js) and the browser. A journey through Vietnam of our own: 32 squares, seven regions from the
// mountains in the north to the delta, three markets, and corners that send people home, to jail, to a festival or anywhere.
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
], ['n']);

// k: land (r: region, p: price), market (p), or one of a kind. s: the name on the board, where a long one has no room.
const land = (n, r, p) => ({ k: 'land', n, r, p }), market = (n) => ({ k: 'market', n, p: 200 }), event = (n) => ({ k: 'event', n });
export const SQUARES = loc([
  { k: 'home', n: 'Sân Nhà' }, land('Mộc Châu', 0, 100), land('Sa Pa', 0, 120), event('Chuyện Dọc Đường'), land('Mù Cang Chải', 0, 110), market('Chợ Đồng Xuân'), land('Đồng Văn', 1, 140), land('Bản Giốc', 1, 140),
  { k: 'jail', n: 'Trại Giam' }, land('Hạ Long', 1, 170), { k: 'toll', n: 'Trạm Thu Phí' }, land('Ninh Bình', 2, 180), land('Phong Nha', 2, 180), land('Huế', 2, 210), event('Chuyện Dọc Đường'), land('Đà Nẵng', 3, 240),
  { k: 'fest', n: 'Lễ Hội' }, land('Hội An', 3, 220), land('Nha Trang', 3, 230), market('Chợ Đầm'), land('Buôn Ma Thuột', 4, 260), land('Pleiku', 4, 250), { k: 'lot', n: 'Xổ Số' }, land('Đà Lạt', 4, 290),
  { k: 'fly', n: 'Sân Bay' }, land('Châu Đốc', 5, 300), land('Cần Thơ', 5, 310), market('Chợ Nổi Cái Răng'), land('Phú Quốc', 5, 340), event('Chuyện Dọc Đường'), land('Hà Nội', 6, 400), land('Sài Gòn', 6, 440),
], ['n']);
export const SIZE = SQUARES.length, JAIL = 8, FEST = 16, FLY = 24;
export const LANDS = SQUARES.map((x, i) => i).filter((i) => SQUARES[i].p), MARKETS = LANDS.filter((i) => SQUARES[i].k === 'market');
export const inRegion = (r) => LANDS.filter((i) => SQUARES[i].r === r);

// What stands on a land, one after another.
export const LEVELS = loc(['Đất trống', 'Quán Nước', 'Nhà Nghỉ', 'Khách Sạn', 'Khu Nghỉ Dưỡng']);
export const TOP = 4;
const ten = (x) => Math.round(x / 10) * 10, five = (x) => Math.round(x / 5) * 5;
const SHARE = [0.1, 0.35, 0.9, 1.7, 2.8]; // the rent of every level, as a share of the price
const STALLS = [0, 6, 14, 28]; // a market: the dice times this, by how many markets the owner has

/* ---------- Sums, the same for the server and the page ----------
 * g: { own: { square: { o: owner, lv, mort } }, ps, news, fest }, the game itself or what a player sees of it. */
export const whole = (g, i, r) => r != null && inRegion(r).every((s) => g.own[s]?.o === i);
export const markets = (g, i) => MARKETS.filter((s) => g.own[s]?.o === i && !g.own[s].mort).length;
export const buildCost = (g, i, s) => ten(SQUARES[s].p * 0.5 * (g.ps[i].role === 'kts' ? 0.7 : 1));
export const mortgage = (g, i, s) => ten(SQUARES[s].p * (g.ps[i].role === 'vay' ? 0.75 : 0.5));
export const redeem = (g, i, s) => ten(mortgage(g, i, s) * (g.ps[i].role === 'vay' ? 1 : 1.2));
export const sellBack = (s) => ten(SQUARES[s].p * 0.25); // of one level
// A game without a last round gets dearer after this many, a tenth of the rent more every round, so that it does end.
export const LATE = 30;
const dearer = (g) => (g.o?.rounds === 0 && g.round > LATE ? 1 + (g.round - LATE) / 10 : 1);
// What somebody who stops here pays. dice: their sum, for a market (7 when nobody has thrown).
export function rent(g, s, dice = 7) {
  const x = g.own[s], q = SQUARES[s];
  if (!x || x.mort) return 0;
  let n = q.k === 'market' ? dice * STALLS[markets(g, x.o)] * (g.ps[x.o].role === 'lai' ? 2 : 1) : q.p * SHARE[x.lv] * (whole(g, x.o, q.r) ? 2 : 1);
  if (g.fest === s) n *= 2;
  if (g.news && q.r === g.news.r) n *= g.news.up ? 1.5 : 0.5;
  return five(n * dearer(g));
}
// All somebody has: money, lands at their price (half when pawned) and what is built on them.
export const wealth = (g, i) => g.ps[i].cash + Object.entries(g.own).reduce((a, [s, x]) => a + (x.o === i ? (x.mort ? SQUARES[s].p / 2 : SQUARES[s].p) + x.lv * ten(SQUARES[s].p * 0.5) : 0), 0);
// What could be had at once by selling every building and pawning every land.
export const raisable = (g, i) => Object.entries(g.own).reduce((a, [s, x]) => a + (x.o === i ? x.lv * sellBack(s) + (x.mort ? 0 : mortgage(g, i, +s)) : 0), 0);

/* ---------- Chuyện Dọc Đường ----------
 * One effect each: gain, lose (to the pot), each: from every other player, all: to every other player, per: for every
 * land ('land') or level built ('lv'), to: go to a square, back: squares back, keep: a card to hold on to. */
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
  tet: { n: 'Về quê ăn Tết', d: 'Về thẳng Sân Nhà và nhận lương.', to: 0 },
  hoi: { n: 'Được mời đi trẩy hội', d: 'Đi thẳng tới Lễ Hội.', to: 16 },
  ve: { n: 'Săn được vé rẻ', d: 'Đi thẳng tới Sân Bay.', to: 24 },
  den: { n: 'Vượt đèn đỏ', d: 'Vào thẳng Trại Giam.', to: 8 },
  tac: { n: 'Kẹt xe ngày lễ', d: 'Lùi lại 3 ô.', back: 3 },
  tat: { n: 'Biết đường tắt', d: 'Tiến thêm 4 ô.', back: -4 },
  lanh: { n: 'Giấy Bảo Lãnh', d: 'Giữ lại. Dùng để ra Trại Giam mà không mất tiền.', keep: 'bail' },
  giam: { n: 'Phiếu Giảm Giá', d: 'Giữ lại. Lần tới phải trả từ 60 triệu tiền thuê thì chỉ trả một nửa.', keep: 'half' },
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
}, ['n', 'd']);

// Nhiệm Vụ Mật: one at a time, seen by nobody else until it is done. Each is worth GOAL.
export const GOAL = 300;
const lands = (g, i) => LANDS.filter((s) => g.own[s]?.o === i), levels = (g, i) => lands(g, i).reduce((a, s) => a + g.own[s].lv, 0);
const regions = (g, i) => new Set(lands(g, i).map((s) => SQUARES[s].r).filter((r) => r != null)).size;
export const GOALS = loc({
  bon: { n: 'Dấu chân bốn phương', d: 'Có đất ở 4 vùng khác nhau.', need: 4, now: regions },
  nam: { n: 'Địa chủ', d: 'Có 6 mảnh đất.', need: 6, now: (g, i) => lands(g, i).length },
  vung: { n: 'Trùm một vùng', d: 'Có trọn một vùng.', need: 1, now: (g, i) => REGIONS.filter((_, r) => whole(g, i, r)).length },
  cho: { n: 'Vua chợ', d: 'Có 2 khu chợ.', need: 2, now: (g, i) => MARKETS.filter((s) => g.own[s]?.o === i).length },
  xay: { n: 'Thợ xây', d: 'Có tổng cộng 6 cấp nhà.', need: 6, now: levels },
  khu: { n: 'Khai trương', d: 'Có một mảnh đất xây tới Khách Sạn.', need: 3, now: (g, i) => Math.max(0, ...lands(g, i).map((s) => g.own[s].lv)) },
  mat: { n: 'Két sắt đầy', d: 'Có 2,2 tỷ tiền mặt.', need: 2200, money: true, now: (g, i) => g.ps[i].cash },
  vong: { n: 'Chân đi không mỏi', d: 'Qua Sân Nhà 4 lần.', need: 4, now: (g, i) => g.ps[i].laps },
  thue: { n: 'Ngồi mát ăn bát vàng', d: 'Thu tổng cộng 500 triệu tiền thuê.', need: 500, money: true, now: (g, i) => g.ps[i].got },
}, ['n', 'd']);

// The pieces people move.
export const TOKENS = ['co', 'xich', 'cap', 'phuot', 'trau', 'di'];
