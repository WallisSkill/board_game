// Đừng Vào Đó (Don't Go In There): the cards and the rooms in one table, shared by the server (public/games/dung-vao.js) and
// the browser. The texts are our own; the effects are those of the published rules, which the guide names.
import { loc } from './i18n.js';

// Where things come from. base: the haunted house. le: five kinds of its limited edition. back: Dracula's castle, which is
// played alone or mixed with the house. le2: five kinds of its limited edition. ouija: one kind, a promo.
export const SETS = ['base', 'le', 'back', 'le2', 'ouija'];
export const FOE = { base: 'g', le: 'g', ouija: 'g', back: 'v', le2: 'v' }; // ghosts or vampires: what its dice show, and its effects mean

// s: the effect in a few words, on the card; d: in full. end: it waits for the end of the game. does: what it is good or bad
// for, as the designers sort them for a balanced deck: dispel, shed (tokens), take (tokens), act (on the others).
export const KINDS = loc({
  amulet: { n: 'Bùa Hộ Thân', set: 'base', does: ['dispel'], end: true, s: 'Khử một lá bùa hơn 1 điểm', d: 'Cuối ván, mỗi lá bùa khử một lá bùa khác hơn nó đúng 1 điểm: lá 1 khử lá 2, lá 2 khử lá 3, lá 3 khử lá 4. Lá 4 không khử được gì.' },
  cat: { n: 'Mèo Đen', set: 'base', does: ['dispel'], end: true, s: 'Có từ 9 Ma trở xuống: khử hết, chừa 1 lá', d: 'Cuối ván, nếu bạn có từ 9 Ma trở xuống thì khử hết Mèo Đen, chỉ chừa lại 1 lá.' },
  clock: { n: 'Đồng Hồ', set: 'base', does: ['dispel'], s: 'Ai đủ 8 điểm đầu tiên: khử 2 lá', d: 'Ai là người đầu tiên gom được Đồng Hồ cộng lại từ 8 điểm trở lên thì khử 2 lá Đồng Hồ ngay. Sau đó không ai được nữa.' },
  doll: { n: 'Búp Bê', set: 'base', does: ['dispel'], s: 'Cộng đúng 6 điểm: khử cả bộ', d: 'Có những lá Búp Bê cộng lại đúng 6 điểm thì khử hết những lá đó ngay.' },
  water: { n: 'Nước Thánh', set: 'base', does: ['shed'], need: 2, s: 'Đủ 2 lá: bỏ nửa số Ma', d: 'Gom đủ 2 lá thì bỏ ngay một nửa số Ma của bạn, làm tròn xuống. Hai lá này vẫn nằm đó và vẫn tính điểm.' },
  mask: { n: 'Mặt Nạ', set: 'base', does: ['shed', 'act'], s: 'Đưa 1 Ma mỗi Mặt Nạ cho người bên phải', d: 'Mỗi lần lấy Mặt Nạ, cứ mỗi lá Mặt Nạ bạn đang có thì đưa 1 Ma của mình cho người ngồi bên phải.' },
  mirror: { n: 'Gương Ma', set: 'base', does: ['dispel', 'take'], need: 3, s: 'Nhận 1 Ma. Đủ 3 lá: khử cả 3', d: 'Mỗi lần lấy Gương Ma thì nhận 1 Ma. Gom đủ 3 lá thì khử cả 3 ngay.' },
  music: { n: 'Hộp Nhạc', set: 'base', does: ['dispel', 'act'], end: true, s: 'Nhiều điểm Hộp Nhạc nhất: khử 2 lá', d: 'Cuối ván, ai có tổng điểm Hộp Nhạc cao nhất thì khử 2 lá Hộp Nhạc. Bằng nhau thì ai cũng được khử.' },
  portrait: { n: 'Chân Dung', set: 'base', does: ['dispel'], end: true, s: 'Cứ 2 lá: khử 1 lá', d: 'Cuối ván, cứ có 2 lá Chân Dung thì khử 1 lá.' },
  ring: { n: 'Nhẫn Rắn', set: 'base', does: ['dispel'], need: 4, s: 'Đủ 4 lá: khử cả 4', d: 'Gom đủ 4 lá thì khử cả 4 ngay.' },
  tome: { n: 'Sách Phép', set: 'base', does: ['dispel'], need: 2, s: 'Đủ 2 lá: khử hết một loại khác', d: 'Gom đủ 2 lá thì chọn một loại khác (không phải Sách Phép) và khử hết lá loại đó của bạn ngay. Hai lá Sách vẫn nằm đó.' },
  twin: { n: 'Song Sinh', set: 'base', does: ['dispel'], s: 'Hai lá cùng điểm: khử cả 2', d: 'Có 2 lá Song Sinh cùng điểm thì khử cả 2 ngay.' },

  candle: { n: 'Chân Nến', set: 'le', does: ['dispel'], s: 'Có đủ 5 loại bài: khử hết Chân Nến', d: 'Khi trước mặt bạn có từ 5 loại bài khác nhau đang ngửa (tính cả Chân Nến) thì khử hết Chân Nến. Lá Chân Nến sau phải đợi 5 loại từ những lá khác.' },
  pumpkin: { n: 'Đèn Bí Ngô', set: 'le', does: ['dispel', 'act'], end: true, s: 'Đủ 3 lá: khử 2, hoặc 1 nếu người khác cũng đủ 3', d: 'Cuối ván, có từ 3 lá thì khử 2 lá. Nếu có người khác cũng có từ 3 lá thì chỉ khử 1.' },
  raven: { n: 'Quạ', set: 'le', does: [], need: 2, s: 'Đủ 2 lá: đổi một lá với bài đã bỏ', d: 'Gom đủ 2 lá thì xem chồng bài đã bỏ ra lúc đầu ván, lấy một lá trong đó và bỏ lại một lá của bạn (không phải Quạ). Lá mới có tác dụng như vừa lấy trong phòng.' },
  skull: { n: 'Đầu Lâu', set: 'le', does: ['dispel'], s: 'Từ 11 điểm: khử hết', d: 'Đầu Lâu có từ 2 đến 5 điểm. Gom được từ 11 điểm Đầu Lâu trở lên thì khử hết ngay.' },
  brew: { n: 'Vạc Phù Thủy', set: 'le', does: ['dispel', 'shed', 'take'], need: 2, s: 'Khử lá này và nhận 2 Ma. Hoặc giữ, đủ 2 lá: bỏ 5 Ma', d: 'Khi lấy lá này, chọn một trong hai: khử nó và nhận 2 Ma, hoặc giữ lại. Giữ đủ 2 lá thì bỏ 5 Ma, hai lá vẫn tính điểm.' },

  rose: { n: 'Hồng Đen', set: 'back', does: ['dispel', 'act'], end: true, s: 'Nhiều hơn người bên phải: khử 2 lá', d: 'Cuối ván, nếu bạn có nhiều lá Hồng Đen hơn người bên phải thì khử 2 lá. Bằng nhau thì không được.' },
  cloak: { n: 'Áo Choàng', set: 'back', does: ['shed', 'act'], need: 2, s: 'Đủ 2 lá: bỏ 3 Dơi, người khác nhận 1', d: 'Gom đủ 2 lá thì bỏ 3 Dơi của bạn, mỗi người khác nhận 1 Dơi.' },
  coffin: { n: 'Quan Tài', set: 'back', does: ['dispel', 'take'], s: 'Gieo 1 viên. Trống: khử lá này. Dơi: nhận 1 Dơi', d: 'Khi lấy lá này, gieo 1 xúc xắc Dơi. Ra mặt trống thì khử lá này, ra Dơi thì nhận 1 Dơi.' },
  eye: { n: 'Con Mắt', set: 'back', does: ['dispel'], end: true, s: 'Là loại nhiều điểm nhất của bạn: khử 2 lá', d: 'Sau mọi hiệu ứng cuối ván khác, cộng điểm từng loại bài của bạn. Nếu Con Mắt là loại cao nhất (hoặc bằng loại cao nhất) thì khử 2 lá Con Mắt.' },
  fang: { n: 'Răng Nanh', set: 'back', does: ['dispel', 'take', 'act'], need: 2, s: 'Đủ 2 lá: khử cả 2, lấy 2 Dơi của người bên trái', d: 'Gom đủ 2 lá thì khử cả 2, rồi người bên trái đưa cho bạn 2 Dơi của họ.' },
  gargoyle: { n: 'Quỷ Đá', set: 'back', does: ['dispel'], need: 3, s: 'Đủ 3 lá: khử mọi lá 4 điểm khác', d: 'Gom đủ 3 lá thì khử hết lá 4 điểm của bạn, trừ Quỷ Đá.' },
  knife: { n: 'Dao Găm', set: 'back', does: ['act'], need: 2, s: 'Đủ 2 lá: được lấy 1 lá của người bên phải', d: 'Gom đủ 2 lá thì được lấy một lá đang ngửa của người bên phải, lá đó có tác dụng như vừa lấy trong phòng. Không muốn thì thôi.' },
  lockbox: { n: 'Hộp Khóa', set: 'back', does: ['take'], s: 'Được chép loại và tác dụng của lá khác, nhận 2 Dơi', d: 'Khi lấy lá này, bạn được đặt nó lên một lá đang ngửa của mình: Hộp Khóa thành loại đó, có tác dụng của lá đó, giữ điểm của mình, và bạn nhận 2 Dơi. Lá bên dưới mất đi thì nó lại là Hộp Khóa.' },
  scroll: { n: 'Cuộn Da', set: 'back', does: ['dispel'], s: 'Khử một Cuộn Da ít điểm hơn', d: 'Khi lấy lá này, khử một lá Cuộn Da của bạn có ít điểm hơn nó.' },
  stake: { n: 'Cọc Gỗ', set: 'back', does: ['shed'], s: 'Gieo 4 viên, mỗi Dơi gieo được: bỏ 1 Dơi', d: 'Khi lấy lá này, gieo 4 xúc xắc Dơi. Ra bao nhiêu Dơi thì bỏ bấy nhiêu Dơi của bạn.' },
  taxidermy: { n: 'Thú Nhồi', set: 'back', does: ['dispel', 'act'], need: 3, s: 'Đủ 3 lá: khử 2, người khác khử 1', d: 'Gom đủ 3 lá thì khử 2 lá. Mỗi người khác được khử 1 lá Thú Nhồi của họ.' },
  wand: { n: 'Đũa Phép', set: 'back', does: ['dispel', 'take', 'act'], need: 3, s: 'Đủ 3 lá: khử 2, ai có Đũa nhận 1 Dơi mỗi lá', d: 'Gom đủ 3 lá thì khử 2 lá. Mỗi người khác nhận 1 Dơi cho mỗi lá Đũa Phép đang ngửa của họ.' },

  chalice: { n: 'Chén Máu', set: 'le2', does: ['dispel', 'take'], end: true, s: 'Gieo 1 viên mỗi Chén. Cuối ván: khử hết, chừa 1', d: 'Khi lấy lá này, gieo 1 xúc xắc Dơi cho mỗi Chén Máu bạn có, ra bao nhiêu Dơi nhận bấy nhiêu. Cuối ván khử hết Chén Máu, chỉ chừa 1 lá.' },
  crucifix: { n: 'Thánh Giá', set: 'le2', does: ['dispel', 'act'], need: 3, s: 'Đủ 3 lá: khử cả 3, người khác bỏ 2 Dơi', d: 'Gom đủ 3 lá thì khử cả 3. Mỗi người khác bỏ 2 Dơi của họ.' },
  garlic: { n: 'Tỏi', set: 'le2', does: ['shed'], s: 'Chặn lần nhận Dơi kế tiếp', d: 'Lần kế tiếp xúc xắc hoặc một lá bài bắt bạn nhận Dơi thì bạn không nhận gì cả. Mỗi lá Tỏi dùng được một lần.' },
  invite: { n: 'Thư Mời', set: 'le2', does: ['dispel', 'shed', 'take', 'act'], end: true, s: 'Đưa 2 Dơi cho người nhiều Thư Mời nhất. Cuối ván: nhiều nhất thì khử 3', d: 'Khi lấy lá này, đưa 2 Dơi của bạn cho người có nhiều Thư Mời nhất. Nếu chỉ mình bạn nhiều nhất thì thôi. Cuối ván, ai nhiều Thư Mời nhất (hoặc bằng) thì khử 3 lá.' },
  key: { n: 'Chìa Khóa', set: 'le2', does: ['dispel'], need: 4, s: 'Đủ 4 lá: khử 1 lá của mỗi loại khác', d: 'Gom đủ 4 lá thì khử 1 lá của mỗi loại khác bạn đang có. Bốn Chìa Khóa vẫn nằm đó.' },

  ouija: { n: 'Bảng Cầu Cơ', set: 'ouija', does: ['dispel', 'take'], end: true, s: 'Cứ 2 lá: khử cả 2. Dư 1 lá: nhận 3 Ma', d: 'Cuối ván, cứ 2 lá thì khử cả 2. Nếu còn dư 1 lá không có cặp thì nhận 3 Ma.' },
}, ['n', 's', 'd']);

// Eight cards of every kind, two of every value. Low cards are cheap to own and bring two dice, high ones bring one.
export const values = (k) => (k === 'skull' ? [2, 3, 4, 5] : [1, 2, 3, 4]).flatMap((v) => [v, v]);
export const diceOf = (v) => (v <= 2 ? 2 : 1);
// How many kinds are dealt for so many players, and how many of their cards are taken out unseen.
export const DECK = { 2: [5, 16], 3: [6, 12], 4: [7, 8], 5: [8, 4] };

// lights: flashlights at the spaces from the top (first choice) down. sp: the space with an effect of its own.
const L4 = [0, 1, 2, 3];
export const ROOMS = loc({
  attic: { n: 'Gác Mái', set: 'base', lights: L4, s: 'Ô trên cùng: nhận 1 Ma', d: 'Đứng vào ô trên cùng thì nhận ngay 1 Ma.' },
  basement: { n: 'Tầng Hầm', set: 'base', lights: L4, s: 'Người thứ 3 được gieo lại một lần', d: 'Gieo xong, người vào thứ ba được gieo lại tất cả xúc xắc một lần.' },
  hallway: { n: 'Hành Lang', set: 'base', lights: L4, s: 'Người thứ 3 được lật 1 xúc xắc', d: 'Gieo xong, người vào thứ ba được đổi mặt 1 viên xúc xắc.' },
  library: { n: 'Thư Viện', set: 'base', lights: L4, s: 'Lấy lá trái nhất: nhận 1 Ma. Lá phải nhất: bỏ 1 Ma', d: 'Bài xếp từ ít điểm tới nhiều điểm. Lấy lá trái nhất thì nhận 1 Ma trước, lấy lá phải nhất thì bỏ 1 Ma trước.' },
  nursery: { n: 'Phòng Trẻ', set: 'base', lights: L4, s: 'Ô dưới cùng: bỏ 1 Ma', d: 'Đứng vào ô dưới cùng thì bỏ ngay 1 Ma.' },
  passage: { n: 'Lối Đi Bí Mật', set: 'base', lights: L4, s: 'Một lá úp: ai vào thì được xem', d: 'Lá thứ ba nằm úp. Ai vào phòng thì được xem kín lá đó. Đủ ba người thì lật lên.' },

  bedroom: { n: 'Phòng Ngủ', set: 'back', lights: L4, s: 'Được lấy lá trên cùng của chồng bài', d: 'Thay vì lấy bài trong phòng, bạn được lấy lá trên cùng của chồng bài. Lá không ai lấy thì ở lại cho phòng sau.' },
  closet: { n: 'Tủ Áo', set: 'back', lights: L4, s: 'Ô dưới cùng có người: ba ô kia thêm 1 đèn', d: 'Có người đứng ở ô dưới cùng thì ba ô còn lại được thêm 1 đèn pin.' },
  crawl: { n: 'Gầm Sàn', set: 'back', lights: [0, 1, 2], s: 'Chỉ có 3 ô', d: 'Phòng này chỉ có 3 ô để đứng.' },
  chapel: { n: 'Nhà Nguyện', set: 'back', lights: L4, s: 'Người thứ 3: bỏ 1 Dơi', d: 'Người vào thứ ba bỏ ngay 1 Dơi.' },
  crypt: { n: 'Hầm Mộ', set: 'back', lights: L4, sp: 2, s: 'Ô đổi bài: đổi 1 lá cùng điểm', d: 'Đứng vào ô đổi bài thì được đổi một lá đang ngửa của bạn lấy một lá cùng điểm trong phòng. Lá mới có tác dụng ngay.' },
  dining: { n: 'Phòng Ăn', set: 'back', lights: L4, s: 'Ô trên cùng chỉ dành cho người thứ 3', d: 'Chỉ người vào thứ ba mới được đứng ô trên cùng.' },
  dungeon: { n: 'Ngục Tối', set: 'back', lights: L4, s: 'Thêm 1 xúc xắc Dơi (tối đa 6)', d: 'Gieo thêm 1 xúc xắc Dơi. Đã đủ 6 viên Dơi thì thôi.' },
  foyer: { n: 'Đại Sảnh', set: 'back', lights: L4, s: 'Người vào đầu tiên: nhận 1 Dơi', d: 'Người vào đầu tiên nhận ngay 1 Dơi.' },
  kitchen: { n: 'Nhà Bếp', set: 'back', lights: L4, s: 'Không được chọn: bài chia từ trái qua', d: 'Bài xếp từ ít điểm tới nhiều điểm và không ai được chọn: người đầu lấy lá trái, người thứ hai lấy lá giữa, người thứ ba lấy lá phải.' },
  roof: { n: 'Mái Lâu Đài', set: 'back', lights: L4, s: 'Người thứ 3 chọn một mặt để gieo lại', d: 'Gieo xong, người vào thứ ba phải chọn Dơi hoặc mặt trống, rồi gieo lại mọi xúc xắc Dơi đang ra mặt đó.' },
  tower: { n: 'Tháp Canh', set: 'back', lights: [0, 1, 2, 3, 4], s: 'Có tới 5 ô', d: 'Phòng này có 5 ô để đứng.' },
  yard: { n: 'Nghĩa Địa', set: 'back', lights: L4, sp: 2, s: 'Ô cái xẻng: thay 1 lá trong phòng', d: 'Đứng vào ô cái xẻng thì được chọn một lá trong phòng bỏ xuống đáy chồng bài và lật lá mới thay vào.' },
}, ['n', 's', 'd']);

// The kinds of cards and the rooms a game with these options draws from.
export const setsIn = (o) => SETS.filter((s) => (FOE[s] === 'g' ? o.back !== 'only' : o.back !== 'no') && (s === 'base' || s === 'back' || o[s]));
export const roomsIn = (o) => Object.keys(ROOMS).filter((k) => setsIn(o).includes(ROOMS[k].set));
export const foesIn = (o) => (o.back === 'no' ? ['g'] : o.back === 'only' ? ['v'] : ['g', 'v']);
