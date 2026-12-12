// Mèo Nổ: every card in one table, shared by the server (public/games/meo-min.js) and the browser.
// The setting is our own: a fish cannery at night, where the cats on shift open tins and some are rigged with a fuse.
//   n name, d what it does, c colour family, p the pack it belongs to (none: the base game)
//   c: boom, save (stops a tin), run (ends a turn), see (looks at the belt), move (changes the belt),
//      take (takes cards), hit (bothers one player), cat (crew, used in pairs)
import { loc } from './i18n.js';

export const PACKS = loc([
  { k: 'drum', n: 'Imploding Kittens', d: 'Một quả bom không gỡ được, lần đầu được giấu đi rồi nằm ngửa trong chồng. Thêm Reverse, Draw from the Bottom, Alter the Future, Targeted Attack, Feral Cat.' },
  { k: 'cool', n: 'Streaking Kittens', d: 'Giữ bom bằng Streaking Kitten, Curse of the Cat Butt bắt người khác đánh mò, Catomic Bomb dồn bom lên đầu, Mark bài đối thủ. 9 loại lá.' },
  { k: 'alley', n: 'Barking Kittens', d: 'Barking Kitten để đấu tay đôi, Tower of Power để giấu bài, I’ll Take That lấy lá người khác rút, Cuỗm một lá tự chọn. 6 loại lá.' },
  { k: 'lives', n: 'Zombie Kittens', d: 'Nổ rồi vẫn chưa xong: mèo thành hồn ma, rút bài ma để quậy người còn sống, và có thể được gọi về.' },
], ['n', 'd']);

export const CARDS = loc({
  tin: { n: 'Exploding Kitten', c: 'boom', d: 'Rút phải thì ngòi cháy ngay. Không có Defuse là bạn nổ và bị loại.' },
  snip: { n: 'Defuse', c: 'save', d: 'Dùng khi rút phải Exploding Kitten: gỡ bom rồi giấu nó vào bất kỳ chỗ nào trong chồng.' },
  slip: { n: 'Skip', c: 'run', d: 'Hết một lượt mà không phải rút.' },
  shift: { n: 'Attack', c: 'run', d: 'Hết lượt, không rút. Người kế tiếp phải chơi 2 lượt. Đang bị Attack mà Attack tiếp thì cộng dồn.' },
  lamp: { n: 'See the Future', c: 'see', d: 'Xem kín 3 lá trên cùng của chồng.' },
  churn: { n: 'Shuffle', c: 'move', d: 'Xáo lại cả chồng.' },
  beg: { n: 'Favor', c: 'take', d: 'Chọn một người. Họ phải tự chọn 1 lá đưa cho bạn.' },
  hiss: { n: 'Nope', c: 'hiss', d: 'Đánh bất cứ lúc nào để chặn lá hoặc bộ vừa đánh. Nope cả lá Nope khác cũng được.' },
  muop: { n: 'Tacocat', c: 'cat', d: 'Lá mèo. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  mun: { n: 'Cattermelon', c: 'cat', d: 'Lá mèo. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  tamthe: { n: 'Hairy Potato Cat', c: 'cat', d: 'Lá mèo. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  xiem: { n: 'Beard Cat', c: 'cat', d: 'Lá mèo. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  vang: { n: 'Rainbow-Ralphing Cat', c: 'cat', d: 'Lá mèo. Đánh theo đôi, bộ ba, hoặc bộ năm lá khác nhau.' },
  // Imploding Kittens
  drum: { n: 'Imploding Kitten', c: 'boom', p: 'drum', d: 'Không gì cản được. Lần đầu rút phải, bạn giấu nó lại, mặt ngửa. Ai rút phải lần sau thì nổ ngay.' },
  back: { n: 'Reverse', c: 'run', p: 'drum', d: 'Đổi chiều vòng chơi và hết một lượt, không rút.' },
  under: { n: 'Draw from the Bottom', c: 'run', p: 'drum', d: 'Hết một lượt bằng cách rút lá dưới cùng thay vì lá trên cùng.' },
  sort: { n: 'Alter the Future', c: 'see', p: 'drum', d: 'Xem kín 3 lá trên cùng rồi xếp lại theo ý bạn.' },
  point: { n: 'Targeted Attack', c: 'run', p: 'drum', d: 'Như Attack, nhưng bạn chọn ai phải chơi 2 lượt. Vòng chơi tiếp tục từ người đó.' },
  stray: { n: 'Feral Cat', c: 'cat', p: 'drum', d: 'Thay cho bất kỳ mèo nào khi đánh đôi hoặc bộ ba.' },
  // Streaking Kittens
  sand: { n: 'Streaking Kitten', c: 'save', p: 'cool', d: 'Dùng khi rút phải Exploding Kitten: giữ nó trước mặt bạn mà không nổ. Tới lượt bạn, lúc nào muốn thì giấu nó lại vào chồng.' },
  flip: { n: 'Swap Top and Bottom', c: 'move', p: 'cool', d: 'Đổi chỗ lá trên cùng và lá dưới cùng.' },
  gone: { n: 'Super Skip', c: 'run', p: 'cool', d: 'Hết mọi lượt bạn đang phải chơi, không rút lá nào.' },
  owl: { n: 'See the Future (5x)', c: 'see', p: 'cool', d: 'Xem kín 5 lá trên cùng của chồng.' },
  chief: { n: 'Alter the Future (5x)', c: 'see', p: 'cool', d: 'Xem kín 5 lá trên cùng rồi xếp lại theo ý bạn.' },
  sack: { n: 'Curse of the Cat Butt', c: 'hit', p: 'cool', d: 'Chọn một người: bài của họ bị xáo và úp với chính họ tới hết lượt sau của họ. Họ chỉ đánh mò được.' },
  rig: { n: 'Catomic Bomb', c: 'move', p: 'cool', d: 'Mọi Exploding Kitten và Imploding Kitten trong chồng bị dồn lên trên cùng.' },
  dab: { n: 'Mark', c: 'hit', p: 'cool', d: 'Chọn một người: 1 lá ngẫu nhiên trên tay họ bị đánh dấu, cả bàn đều thấy cho tới khi nó rời tay.' },
  recall: { n: 'Garbage Collection', c: 'move', p: 'cool', d: 'Mỗi người còn sống chọn 1 lá trên tay xáo trả vào chồng.' },
  // Barking Kittens
  growl: { n: 'Barking Kitten', c: 'hit', p: 'alley', d: 'Cả bộ chỉ có 2 lá. Ai giữ lá kia phải đấu với bạn: kẻ thua phải chơi 2 lượt. Không ai giữ thì như Skip.' },
  belt: { n: 'Tower of Power', c: 'take', p: 'alley', d: 'Đội trước mặt: trong đó có sẵn 4 lá chỉ mình bạn thấy, đánh như bài trên tay. Đôi, bộ ba và Favor không lấy được.' },
  bury: { n: 'Bury', c: 'run', p: 'alley', d: 'Hết một lượt: xem lá trên cùng rồi giấu nó vào chỗ bạn chọn thay vì rút.' },
  share: { n: 'Share the Future', c: 'see', p: 'alley', d: 'Xem 3 lá trên cùng. Người kế tiếp cũng được xem.' },
  net: { n: 'I’ll Take That', c: 'take', p: 'alley', d: 'Đặt trước mặt một người: lá an toàn kế tiếp họ rút thuộc về bạn. Rút phải bom thì lá này mất.' },
  swipe: { n: 'Cuỗm', c: 'take', p: 'alley', d: 'Chọn một người, xem hết bài trên tay và trong Tower of Power của họ rồi lấy 1 lá.' },
  // Zombie Kittens
  ninth: { n: 'Zombie Kitten', c: 'save', p: 'lives', d: 'Gỡ được Exploding Kitten, và gọi một hồn ma sống lại. Dùng xong thì rời khỏi ván.' },
  dive: { n: 'Bới thùng rác', c: 'take', p: 'lives', d: 'Lấy lại 1 trong 6 lá mới bỏ gần nhất, trừ Bới thùng rác và Tower of Power.' },
}, ['n', 'd']);

// Ghost cards, drawn only by cats who blew up (pack Zombie Kittens). They act on whoever is taking a turn.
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
