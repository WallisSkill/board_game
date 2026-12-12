// Ma Sói role pool, shared by the worker (public/games/werewolf.js) and the browser.
// side: which camp the role starts in. w: balance weight (positive helps the village).
// max: most copies allowed in one game (default 1). pair: always exactly two copies.
// night: what the role does (shown in the lobby next to the night order).
import { t, loc } from './i18n.js';

export const SIDES = loc({
  village: { n: 'Phe Dân làng', d: 'Thắng khi mọi mối nguy (sói, Sói trắng, Trưởng giáo phái, Ma cà rồng, Ông Ba Mươi) đã bị diệt.' },
  wolf: { n: 'Phe Ma sói', d: 'Thắng khi phe sói đông bằng số người còn lại.' },
  solo: { n: 'Phe riêng', d: 'Mỗi vai tự tìm đường thắng cho riêng mình.' },
}, ['n', 'd']);

export const ROLES = loc({
  villager: { side: 'village', w: 1, n: 'Dân làng', d: 'Không có năng lực ban đêm. Ban ngày thảo luận và bỏ phiếu để tìm ra sói.' },
  seer: { side: 'village', w: 7, n: 'Tiên tri', night: 'Soi một người: sói hay không', d: 'Mỗi đêm soi một người để biết họ có phải sói hay không.' },
  apprentice: { side: 'village', w: 4, n: 'Tiên tri tập sự', night: 'Thay Tiên tri khi thầy chết', d: 'Chưa có năng lực gì. Khi Tiên tri chết, từ đêm sau bạn được soi thay thầy.' },
  guard: { side: 'village', w: 3, n: 'Bảo vệ', night: 'Che chở một người khỏi sói', d: 'Mỗi đêm che chở một người khỏi nanh sói, kể cả chính mình, nhưng không chọn cùng một người hai đêm liền.' },
  doctor: { side: 'village', w: 4, n: 'Bác sĩ', night: 'Bốc thuốc cho một người khác', d: 'Mỗi đêm bốc thuốc cho một người khác: đêm đó họ không chết vì răng sói, thuốc độc hay móng Sói trắng.' },
  witch: { side: 'village', w: 4, n: 'Phù thủy', night: 'Bình cứu và bình độc', d: 'Biết ai bị sói cắn. Có một bình cứu người bị cắn và một bình độc giết một người, mỗi bình dùng một lần.' },
  hunter: { side: 'village', w: 3, n: 'Thợ săn', night: 'Khi chết: bắn theo một người', d: 'Khi chết, dù ngày hay đêm, được bắn chết theo một người bất kỳ.' },
  reckless: { side: 'village', w: 2, n: 'Xạ thủ', night: 'Ban ngày: một phát súng', d: 'Một lần trong ván, giữa ban ngày được rút súng bắn một người. Trúng sói thì cả làng tung hô; bắn nhầm người lành thì làng nổi giận xử luôn bạn.' },
  cupid: { side: 'village', w: -3, n: 'Thần tình yêu', night: 'Đêm đầu: se duyên hai người', d: 'Đêm đầu tiên se duyên cho hai người (có thể là chính bạn). Một người chết, người kia chết theo. Nếu hai người khác phe, họ bỏ phe cũ và chỉ thắng khi là hai người cuối cùng còn sống.' },
  twin: { side: 'village', w: 2, pair: true, n: 'Hai chị em', d: 'Hai chị em biết mặt nhau từ đầu và chắc chắn người kia là dân lành.' },
  mayor: { side: 'village', w: 2, n: 'Thị trưởng', d: 'Lá phiếu của bạn tính gấp đôi. Lần đầu bạn bỏ phiếu, cả làng sẽ biết bạn là Thị trưởng.' },
  prince: { side: 'village', w: 3, n: 'Hoàng tử', d: 'Lần đầu bị làng treo cổ, bạn lộ thân phận và được tha. Lần sau thì không thoát.' },
  idiot: { side: 'village', w: 2, n: 'Kẻ ngốc', d: 'Làng không treo cổ được bạn: bị xử thì bạn lộ vai và sống tiếp, nhưng từ đó mất quyền bỏ phiếu.' },
  elder: { side: 'village', w: 2, n: 'Già làng', d: 'Sống dai: lần đầu bị sói cắn bạn vẫn sống. Lần thứ hai thì không.' },
  bear: { side: 'village', w: 3, n: 'Người thuần gấu', night: 'Sáng: gấu gầm nếu sói ngồi cạnh', d: 'Mỗi sáng, nếu một trong hai người còn sống ngồi sát bạn (theo thứ tự vào phòng) là sói, con gấu gầm lên cho cả làng nghe.' },
  girl: { side: 'village', w: 2, n: 'Cô bé', night: 'Hé mắt nhìn trộm bầy sói', d: 'Mỗi đêm, lúc sói sắp đi săn, bạn có thể hé mắt nhìn thấy mặt một con sói. Nhưng cứ ba lần thì có một lần bị bầy sói phát hiện.' },
  insomniac: { side: 'village', w: 2, n: 'Kẻ mất ngủ', night: 'Sáng: biết hàng xóm có thức không', d: 'Thức trắng mỗi đêm. Sáng ra bạn biết hai người ngồi sát bạn có ai thức dậy làm gì trong đêm hay không.' },
  priest: { side: 'village', w: 3, n: 'Linh mục', night: 'Một lần: hắt nước thánh', d: 'Có một bình nước thánh, dùng một lần vào ban đêm. Hắt vào sói thì sói chết; hắt nhầm người không phải sói thì chính bạn chết.' },
  silencer: { side: 'village', w: 1, n: 'Pháp sư câm lặng', night: 'Yểm bùa câm một người', d: 'Mỗi đêm yểm bùa một người khác: ngày hôm sau họ không được nói và không được bỏ phiếu. Không yểm cùng một người hai đêm liền.' },
  drunk: { side: 'village', w: 2, n: 'Kẻ say rượu', night: 'Đêm 3: tỉnh rượu, nhận vai mới', d: 'Say khướt hai đêm đầu, chưa có năng lực gì. Đêm thứ ba tỉnh rượu, bạn nhận một vai ngẫu nhiên của phe dân.' },
  lycan: { side: 'village', w: -1, n: 'Lycan', d: 'Dân lành, nhưng mặt mũi bặm trợn: Tiên tri soi bạn sẽ thấy là sói.' },
  cursed: { side: 'village', w: -3, n: 'Bán sói', d: 'Bạn là dân, nhưng nếu bị sói cắn bạn không chết mà hoá sói, theo bầy từ đêm sau.' },
  // Information
  attendant: { side: 'village', w: 3, n: 'Tiểu đồng', night: 'Từ đầu: hai cái tên, một là Tiên tri', d: 'Bạn từng hầu việc cho Tiên tri. Ngay từ đầu bạn được biết hai cái tên, một trong hai là Tiên tri.' },
  gossip: { side: 'village', w: 3, n: 'Bà hàng nước', night: 'Từ đầu: ba cái tên đáng ngờ', d: 'Ngồi quán nghe đủ chuyện. Ngay từ đầu bạn biết ba cái tên, trong đó có ít nhất một con sói biết cắn.' },
  fortune: { side: 'village', w: 3, n: 'Tiên tri hào quang', night: 'Xem ai có việc ban đêm', d: 'Mỗi đêm xem quẻ một người: vai của họ có phải loại được gọi dậy ban đêm hay không.' },
  weigher: { side: 'village', w: 5, n: 'Thám tử', night: 'So hai người: cùng phe không', d: 'Mỗi đêm đặt hai người khác lên cân để biết họ đang cùng phe hay khác phe.' },
  geomancer: { side: 'village', w: 4, n: 'Thám tử siêu nhiên', night: 'Hai lần: đếm sói quanh một nhà', d: 'Hai lần trong ván, đặt la bàn ở nhà một người để biết có mấy con sói trong ba người: họ và hai người còn sống ngồi sát họ.' },
  watchman: { side: 'village', w: 3, n: 'Tuần đinh', night: 'Rình xem một nhà có sáng đèn', d: 'Mỗi đêm rình trước cửa một nhà. Sáng ra bạn biết người đó đêm qua có thức dậy làm gì không.' },
  trapper: { side: 'village', w: 3, n: 'Thợ bẫy', night: 'Đặt bẫy, kẹp được thì biết tên sói', d: 'Mỗi đêm đặt bẫy trước một nhà, không chọn cùng nhà hai đêm liền. Nếu bầy sói mò tới nhà đó, bạn biết tên một con sói trong bầy. Bẫy không cứu được chủ nhà.' },
  dreamer: { side: 'village', w: 2, n: 'Hồn ma', night: 'Sau khi chết: hai đêm báo mộng', d: 'Chết rồi bạn vẫn còn hai đêm để báo mộng: mỗi đêm chọn một người còn sống, sáng ra cả làng cùng biết giấc mơ chỉ vào ai.' },
  // Protection
  bodyguard: { side: 'village', w: 3, n: 'Vệ sĩ', night: 'Đỡ đòn thay một người', d: 'Mỗi đêm đứng gác cho một người khác. Nếu sói cắn người đó, bạn chết thay.' },
  jailer: { side: 'village', w: 4, n: 'Cai ngục', night: 'Nhốt một người tới sáng', d: 'Mỗi đêm nhốt một người khác: đêm đó họ không làm được gì, nhưng cũng không ai hại được họ. Không nhốt cùng một người hai đêm liền.' },
  martyr: { side: 'village', w: 3, n: 'Người tử vì đạo', night: 'Ban ngày: thề chết thay một người', d: 'Mỗi ngày, trước giờ bỏ phiếu, bạn được thầm chọn một người. Hôm đó nếu làng treo cổ đúng người ấy, bạn bước lên chết thay.' },
  // Striking back
  assassin: { side: 'village', w: 3, n: 'Thích khách', night: 'Một lần, từ đêm 2: giết một người', d: 'Một lần trong ván, từ đêm thứ hai, bạn ra tay giết một người. Đâm trúng ai thì người đó chết, kể cả dân lành.' },
  pyro: { side: 'village', w: 3, n: 'Thợ pháo', night: 'Bị sói cắn chết: nổ chết một con sói', d: 'Người lúc nào cũng giắt đầy pháo. Nếu bị bầy sói cắn chết, pháo nổ và kéo theo một con sói bất kỳ vừa đi cắn.' },
  plague: { side: 'village', w: 3, n: 'Người nhiễm bệnh', night: 'Bị sói cắn chết: bầy nghỉ một đêm', d: 'Nếu bị bầy sói cắn chết, cả bầy lây bệnh và đêm sau không đi săn được.' },
  // Votes and daytime
  crier: { side: 'village', w: 2, n: 'Kẻ gây rối', night: 'Một lần: gõ mõ bỏ phiếu hai lượt', d: 'Một lần trong ván, giữa ban ngày bạn gõ mõ: hôm đó làng bỏ phiếu hai lượt, có thể treo cổ hai người. Gõ mõ thì lộ vai.' },
  sexton: { side: 'village', w: 1, n: 'Ông từ', night: 'Mời một người vào đình lánh nạn', d: 'Mỗi đêm mời một người khác vào đình. Suốt ngày hôm sau làng không được bỏ phiếu cho họ, và họ cũng không được bỏ phiếu. Không mời cùng một người hai đêm liền.' },
  scholar: { side: 'village', w: 1, n: 'Thầy đồ', d: 'Cả làng kính trọng. Nếu bạn bị treo cổ, những ai đã bỏ phiếu cho bạn phải hổ thẹn: hôm sau họ mất quyền bỏ phiếu.' },
  monk: { side: 'village', w: 1, n: 'Sư cụ', d: 'Khi bạn còn sống, án treo cổ chỉ hơn người đứng nhì đúng một phiếu sẽ được xin tha. Không xin được cho chính mình.' },
  cook: { side: 'village', w: 1, n: 'Bà bán xôi', d: 'Còn bạn thì cả làng no bụng. Khi bạn chết, từ đó thời gian thảo luận ban ngày chỉ còn một nửa.' },
  // Twists of fate
  heir: { side: 'village', w: 2, n: 'Kẻ nhân bản', night: 'Đêm đầu: chọn người để thừa kế', d: 'Đêm đầu chọn một người khác. Khi người đó chết, bạn nhận luôn vai của họ, kể cả khi đó là vai sói hay phe riêng.' },
  wrestler: { side: 'village', w: 2, n: 'Gã cứng cỏi', d: 'Khoẻ như trâu: bị sói cắn bạn vẫn gượng được tới hết ngày hôm sau rồi mới gục.' },
  tempted: { side: 'village', w: -2, n: 'Kẻ sa ngã', d: 'Bạn là dân, nhưng nếu hai ngày liền làng không treo cổ được ai, bạn mất niềm tin và hoá sói.' },
  wolf: { side: 'wolf', w: -6, max: 6, n: 'Ma sói', night: 'Cùng bầy cắn một người', d: 'Mỗi đêm cùng bầy chọn một người để cắn. Phe sói thắng khi đông bằng số người còn lại.' },
  cub: { side: 'wolf', w: -8, n: 'Sói con', night: 'Cùng bầy cắn một người', d: 'Đi săn cùng bầy. Nếu bạn chết, đêm sau bầy sói nổi điên và được cắn hai người.' },
  wolfseer: { side: 'wolf', w: -7, n: 'Sói tiên tri', night: 'Cùng bầy cắn, rồi soi vai thật', d: 'Đi săn cùng bầy, và mỗi đêm còn soi được vai thật của một người.' },
  minion: { side: 'wolf', w: -6, n: 'Tay sai', d: 'Bạn biết mặt bầy sói nhưng sói không biết bạn. Tiên tri soi bạn chỉ thấy người thường. Bạn thắng khi phe sói thắng.' },
  sheepwolf: { side: 'wolf', w: -8, n: 'Sói lốt cừu', night: 'Cùng bầy cắn một người', d: 'Đi săn cùng bầy, nhưng Tiên tri soi bạn chỉ thấy người thường.' },
  alpha: { side: 'wolf', w: -9, n: 'Sói đầu đàn', night: 'Cùng bầy cắn; một lần biến mồi thành sói', d: 'Đi săn cùng bầy. Một lần trong ván, bạn có thể biến người vừa bị cắn thành sói thay vì giết, nếu họ thuộc phe dân.' },
  glutton: { side: 'wolf', w: -8, n: 'Sói to xấu xa', night: 'Cùng bầy cắn; một lần cắn thêm', d: 'Đi săn cùng bầy. Một lần trong ván, sau khi bầy chọn mồi, bạn cắn thêm một người ngồi sát con mồi.' },
  toothless: { side: 'wolf', w: -4, n: 'Sói móm', night: 'Cùng bầy cắn, khi còn đồng bọn', d: 'Đi săn cùng bầy như mọi con sói, nhưng khi là con sói duy nhất còn sống, bạn không cắn nổi ai.' },
  sleeper: { side: 'wolf', w: -5, n: 'Sói ngủ đông', d: 'Bạn thuộc phe sói nhưng đang ngủ: chưa đi săn, không biết bầy và bầy không biết bạn, Tiên tri soi cũng chỉ thấy người thường. Khi một con sói chết, bạn tỉnh giấc và nhập bầy.' },
  warlock: { side: 'wolf', w: -4, n: 'Pháp sư hắc ám', night: 'Dò xem ai là Tiên tri', d: 'Là người nhưng theo phe sói, không biết bầy là ai. Mỗi đêm dò một người xem họ có phải Tiên tri hay Tiên tri tập sự không.' },
  tanner: { side: 'solo', w: -2, n: 'Kẻ chán đời', d: 'Chán sống rồi: bạn thắng một mình nếu bị làng treo cổ.' },
  whitewolf: { side: 'solo', w: -5, n: 'Sói trắng', night: 'Cùng bầy cắn; đêm chẵn giết một sói', d: 'Đi săn cùng bầy, bầy tưởng bạn là sói thường. Cứ đêm chẵn bạn được lén giết một con sói. Bạn chỉ thắng khi là người cuối cùng còn sống.' },
  cult: { side: 'solo', w: -6, n: 'Trưởng giáo phái', night: 'Lôi kéo một người vào giáo phái', d: 'Mỗi đêm lôi kéo một người vào giáo phái. Tín đồ bỏ phe cũ. Giáo phái thắng khi mọi người còn sống đều là tín đồ.' },
  ghoul: { side: 'solo', w: -6, max: 3, n: 'Ma cà rồng', night: 'Cùng nhau hút máu một người', d: 'Đêm đêm Ma cà rồng cùng chọn một người để hút máu. Nạn nhân không chết ngay mà gục vào cuối ngày hôm sau. Ma cà rồng biết mặt nhau, và thắng khi đã hết sói, hổ, Trưởng giáo phái mà Ma cà rồng đông bằng số người còn lại.' },
  tiger: { side: 'solo', w: -5, n: 'Ông Ba Mươi', night: 'Đêm lẻ, từ đêm 3: vồ một người', d: 'Con hổ già rình quanh làng. Từ đêm thứ ba, cứ đêm lẻ bạn được vồ một người. Sói không cắn chết được bạn. Bạn thắng khi trong làng chỉ còn lại nhiều nhất hai người, tính cả bạn.' },
  huli: { side: 'solo', w: -3, n: 'Hồ ly', d: 'Cáo tinh đội lốt người. Sói không cắn chết được bạn, nhưng bị Tiên tri soi trúng thì sáng ra bạn chết. Nếu bạn còn sống lúc dân, sói hay Ma cà rồng đáng lẽ thắng, bạn cướp trọn chiến thắng.' },
  creditor: { side: 'solo', w: -1, n: 'Chủ nợ', night: 'Từ đầu: biết hai con nợ', d: 'Ngay từ đầu bạn biết tên hai con nợ. Nếu cuối ván cả hai đã chết mà bạn còn sống, bạn thắng chung với phe thắng cuộc.' },
  bettor: { side: 'solo', w: -1, n: 'Con bạc', night: 'Đêm đầu: cược phe nào thắng', d: 'Đêm đầu bạn cược xem phe dân, phe sói hay một phe riêng sẽ thắng. Cược trúng thì bạn thắng chung, dù đã chết.' },
}, ['n', 'd', 'night']);

// Lobby filter groups. Wolves and loners use their side.
export const KINDS = loc({ info: 'Dò tin', protect: 'Che chở', kill: 'Ra đòn', vote: 'Ban ngày', fate: 'Số phận', wolf: 'Phe sói', solo: 'Phe riêng' });
const KIND_OF = {
  info: 'seer apprentice attendant gossip fortune weigher geomancer watchman trapper dreamer twin bear girl insomniac',
  protect: 'guard doctor bodyguard jailer martyr',
  kill: 'witch hunter reckless priest assassin pyro plague',
  vote: 'mayor prince idiot silencer crier sexton scholar monk cook',
  fate: 'cupid heir elder wrestler tempted drunk lycan cursed',
};
for (const [k, ids] of Object.entries(KIND_OF)) for (const r of ids.split(' ')) ROLES[r].kind = k;
for (const R of Object.values(ROLES)) R.kind ||= R.side;

// Roles that wake with the pack and bite at night. The seer sees them (except sheepwolf) and the lycan as wolves.
export const BITERS = ['wolf', 'cub', 'wolfseer', 'sheepwolf', 'alpha', 'glutton', 'toothless', 'whitewolf'];
// A game needs at least one of these to have a real pack.
export const CORE_WOLVES = BITERS.filter((r) => r !== 'whitewolf' && r !== 'toothless');
// Counted against the half-the-table limit when the host picks roles.
export const PACKISH = [...BITERS, 'sleeper', 'ghoul'];

// Night calling order. 'wolf' is the whole pack; the seer step also serves a promoted apprentice.
export const NIGHT = [
  'cupid', 'heir', 'bettor', 'jailer', 'silencer', 'sexton', 'guard', 'bodyguard', 'doctor', 'trapper', 'watchman', 'girl',
  'wolf', 'glutton', 'alpha', 'whitewolf', 'tiger', 'ghoul', 'wolfseer', 'warlock',
  'seer', 'fortune', 'weigher', 'geomancer', 'cult', 'assassin', 'priest', 'witch', 'dreamer',
];

export const PICKABLE = Object.keys(ROLES).filter((r) => r !== 'villager');
export const maxOf = (r) => (ROLES[r].pair ? 2 : ROLES[r].max || 1);

// Starting points for common table sizes; villagers fill whatever is left.
export const PRESETS = {
  6: { wolf: 2, seer: 1, guard: 1 },
  8: { wolf: 2, seer: 1, witch: 1, hunter: 1, cupid: 1 },
  10: { wolf: 2, cub: 1, seer: 1, guard: 1, witch: 1, hunter: 1, mayor: 1 },
  12: { wolf: 2, cub: 1, seer: 1, apprentice: 1, doctor: 1, witch: 1, hunter: 1, cupid: 1, tanner: 1 },
  16: { wolf: 3, cub: 1, whitewolf: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, prince: 1, bear: 1, girl: 1, elder: 1, twin: 2 },
  20: { wolf: 2, cub: 1, alpha: 1, sleeper: 1, seer: 1, guard: 1, witch: 1, hunter: 1, weigher: 1, trapper: 1, jailer: 1, martyr: 1, crier: 1, heir: 1, huli: 1, creditor: 1 },
  24: { wolf: 3, cub: 1, glutton: 1, ghoul: 2, seer: 1, attendant: 1, bodyguard: 1, doctor: 1, witch: 1, assassin: 1, geomancer: 1, watchman: 1, dreamer: 1, plague: 1, scholar: 1, monk: 1, wrestler: 1, bettor: 1, hunter: 1 },
};

export const roleCount = (roles) => Object.values(roles).reduce((a, c) => a + c, 0);

// Sum of weights with villagers filling the empty seats. Positive favours the village.
export function balance(roles, n) {
  let s = 0;
  for (const [r, c] of Object.entries(roles)) s += (ROLES[r]?.w || 0) * c;
  return s + Math.max(0, n - roleCount(roles)) * ROLES.villager.w;
}
export function balanceLabel(b) {
  if (b > 6) return t('Dân làng lợi thế lớn');
  if (b > 2) return t('Hơi nghiêng về dân làng');
  if (b >= -2) return t('Cân bằng');
  if (b >= -6) return t('Hơi nghiêng về phe sói');
  return t('Phe sói lợi thế lớn');
}
