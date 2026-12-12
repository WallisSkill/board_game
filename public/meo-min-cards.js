// Mèo Mìn: every card in one table, shared by the server (src/games/meo-min.js) and the browser.
// The setting is our own: a fish cannery at night, where the cats on shift open tins and some are rigged with a fuse.
//   n name, d what it does, c colour family, p the pack it belongs to (none: the base game)
//   c: boom, save (stops a tin), run (ends a turn), see (looks at the belt), move (changes the belt),
//      take (takes cards), hit (bothers one player), cat (crew, used in pairs)
import { loc } from './i18n.js';

export const PACKS = loc([
  { k: 'drum', n: 'Thùng Đỏ', d: 'Một quả mìn không cắt ngòi được, lần đầu được giấu đi rồi nằm ngửa trong chồng. Thêm Đảo băng chuyền, Rút đáy, Xếp lại, Chỉ mặt, Mèo lạ.' },
  { k: 'cool', n: 'Gan Lì', d: 'Nhốt hộp mìn vào Thùng cát, trùm bao bắt người khác đánh mò, dồn mìn lên đầu, chấm sơn bài đối thủ. 9 loại lá.' },
  { k: 'alley', n: 'Ngõ Sau', d: 'Gầm gừ để đấu tay đôi, đeo Đai đồ nghề giấu bài, Giăng lưới chặn lá người khác rút, Cuỗm một lá tự chọn. 6 loại lá.' },
  { k: 'lives', n: 'Chín Mạng', d: 'Nổ rồi vẫn chưa xong: mèo thành hồn ma, rút bài ma để quậy người còn sống, và có thể được gọi về.' },
], ['n', 'd']);

export const CARDS = loc({
  tin: { n: 'Hộp mìn', c: 'boom', d: 'Rút phải thì ngòi cháy ngay. Không cắt được ngòi là bạn nổ và bị loại.' },
  snip: { n: 'Cắt ngòi', c: 'save', d: 'Dùng khi rút phải Hộp mìn: cắt ngòi rồi giấu hộp mìn vào bất kỳ chỗ nào trong chồng.' },
  slip: { n: 'Lẻn qua', c: 'run', d: 'Hết một lượt mà không phải rút.' },
  shift: { n: 'Đùn ca', c: 'run', d: 'Hết lượt, không rút. Người kế tiếp phải chơi 2 lượt. Đang bị đùn mà đùn tiếp thì cộng dồn.' },
  lamp: { n: 'Soi đèn', c: 'see', d: 'Xem kín 3 lá trên cùng của chồng.' },
  churn: { n: 'Xáo kho', c: 'move', d: 'Xáo lại cả chồng.' },
  beg: { n: 'Mắt long lanh', c: 'take', d: 'Chọn một người. Họ phải tự chọn 1 lá đưa cho bạn.' },
  hiss: { n: 'Xì!', c: 'hiss', d: 'Đánh bất cứ lúc nào để chặn lá hoặc bộ vừa đánh. Xì cả lá Xì! khác cũng được.' },
  muop: { n: 'Mướp Lái Cẩu', c: 'cat', d: 'Mèo trong ca. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  mun: { n: 'Mun Thợ Hàn', c: 'cat', d: 'Mèo trong ca. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  tamthe: { n: 'Tam Thể Dán Nhãn', c: 'cat', d: 'Mèo trong ca. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  xiem: { n: 'Xiêm Kế Toán', c: 'cat', d: 'Mèo trong ca. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  vang: { n: 'Vàng Gác Cổng', c: 'cat', d: 'Mèo trong ca. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  // Thùng Đỏ
  drum: { n: 'Thùng đỏ', c: 'boom', p: 'drum', d: 'Không gì cản được. Lần đầu rút phải, bạn giấu nó lại, mặt ngửa. Ai rút phải lần sau thì nổ ngay.' },
  back: { n: 'Đảo băng chuyền', c: 'run', p: 'drum', d: 'Đổi chiều vòng chơi và hết một lượt, không rút.' },
  under: { n: 'Rút đáy', c: 'run', p: 'drum', d: 'Hết một lượt bằng cách rút lá dưới cùng thay vì lá trên cùng.' },
  sort: { n: 'Xếp lại', c: 'see', p: 'drum', d: 'Xem kín 3 lá trên cùng rồi xếp lại theo ý bạn.' },
  point: { n: 'Chỉ mặt', c: 'run', p: 'drum', d: 'Như Đùn ca, nhưng bạn chọn ai phải chơi 2 lượt. Vòng chơi tiếp tục từ người đó.' },
  stray: { n: 'Mèo lạ', c: 'cat', p: 'drum', d: 'Thay cho bất kỳ mèo nào khi đánh đôi hoặc bộ ba.' },
  // Gan Lì
  sand: { n: 'Thùng cát', c: 'save', p: 'cool', d: 'Dùng khi rút phải Hộp mìn: nhốt nó vào thùng trước mặt bạn. Tới lượt bạn, lúc nào muốn thì giấu nó lại vào chồng.' },
  flip: { n: 'Lộn đầu đuôi', c: 'move', p: 'cool', d: 'Đổi chỗ lá trên cùng và lá dưới cùng.' },
  gone: { n: 'Chuồn hẳn', c: 'run', p: 'cool', d: 'Hết mọi lượt bạn đang phải chơi, không rút lá nào.' },
  owl: { n: 'Kính cú', c: 'see', p: 'cool', d: 'Xem kín 5 lá trên cùng của chồng.' },
  chief: { n: 'Trưởng kho', c: 'see', p: 'cool', d: 'Xem kín 5 lá trên cùng rồi xếp lại theo ý bạn.' },
  sack: { n: 'Trùm bao', c: 'hit', p: 'cool', d: 'Chọn một người: bài của họ bị xáo và úp với chính họ tới hết lượt sau của họ. Họ chỉ đánh mò được.' },
  rig: { n: 'Dồn mìn', c: 'move', p: 'cool', d: 'Mọi Hộp mìn và Thùng đỏ trong chồng bị dồn lên trên cùng.' },
  dab: { n: 'Chấm sơn', c: 'hit', p: 'cool', d: 'Chọn một người: 1 lá ngẫu nhiên trên tay họ dính sơn, cả bàn đều thấy cho tới khi nó rời tay.' },
  recall: { n: 'Trả kho', c: 'move', p: 'cool', d: 'Mỗi người còn sống chọn 1 lá trên tay xáo trả vào chồng.' },
  // Ngõ Sau
  growl: { n: 'Gầm gừ', c: 'hit', p: 'alley', d: 'Cả bộ chỉ có 2 lá. Ai giữ lá kia phải đấu với bạn: kẻ thua chịu ca đôi. Không ai giữ thì như Lẻn qua.' },
  belt: { n: 'Đai đồ nghề', c: 'take', p: 'alley', d: 'Đeo trước mặt: trong đai có sẵn 4 lá chỉ mình bạn thấy, đánh như bài trên tay. Đôi, bộ ba và Mắt long lanh không lấy được.' },
  bury: { n: 'Chôn xuống', c: 'run', p: 'alley', d: 'Hết một lượt: xem lá trên cùng rồi giấu nó vào chỗ bạn chọn thay vì rút.' },
  share: { n: 'Soi chung', c: 'see', p: 'alley', d: 'Xem 3 lá trên cùng. Người kế tiếp cũng được xem.' },
  net: { n: 'Giăng lưới', c: 'take', p: 'alley', d: 'Đặt trước mặt một người: lá an toàn kế tiếp họ rút thuộc về bạn. Rút phải mìn thì lưới rách.' },
  swipe: { n: 'Cuỗm', c: 'take', p: 'alley', d: 'Chọn một người, xem hết bài trên tay và trong đai của họ rồi lấy 1 lá.' },
  // Chín Mạng
  ninth: { n: 'Mạng thứ chín', c: 'save', p: 'lives', d: 'Cắt ngòi Hộp mìn, và gọi một hồn ma sống lại. Dùng xong thì rời khỏi ván.' },
  dive: { n: 'Bới thùng rác', c: 'take', p: 'lives', d: 'Lấy lại 1 trong 6 lá mới bỏ gần nhất, trừ Bới thùng rác và Đai đồ nghề.' },
}, ['n', 'd']);

// Ghost cards, drawn only by cats who blew up (pack Chín Mạng). They act on whoever is taking a turn.
export const GHOSTS = loc({
  chill: { n: 'Lạnh gáy', d: 'Người đang chơi giật mình đánh rơi 1 lá ngẫu nhiên trên tay.' },
  gust: { n: 'Gió lùa', d: 'Xáo 5 lá trên cùng của chồng.' },
  dark: { n: 'Tắt đèn', d: 'Người đang chơi không xem hay xếp lại chồng được tới hết lượt.' },
  rattle: { n: 'Khua xích', d: 'Người đang chơi phải chơi thêm 1 lượt.' },
  nudge: { n: 'Hích nhẹ', d: 'Lá trên cùng rơi xuống đáy chồng.' },
}, ['n', 'd']);

export const CATS = ['muop', 'mun', 'tamthe', 'xiem', 'vang'];
export const isCat = (k) => k === 'stray' || CATS.includes(k);
export const isBomb = (k) => k === 'tin' || k === 'drum';
// What two, three or five chosen cards make together, or null.
export function comboOf(kinds) {
  if (kinds.some(isBomb)) return null;
  if (kinds.length === 5) return new Set(kinds).size === 5 ? 'five' : null;
  if (kinds.length !== 2 && kinds.length !== 3) return null;
  const solid = [...new Set(kinds.filter((k) => k !== 'stray'))];
  if (solid.length > 1 || (solid.length === 1 && kinds.includes('stray') && !isCat(solid[0]))) return null;
  return kinds.length === 2 ? 'pair' : 'triple';
}
