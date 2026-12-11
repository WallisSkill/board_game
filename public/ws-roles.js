// Ma Sói role pool, shared by the worker (src/games/werewolf.js) and the browser.
// side: which camp the role starts in. w: balance weight (positive helps the village).
// max: most copies allowed in one game (default 1). pair: always exactly two copies.
// night: what the role does (shown in the lobby next to the night order).
export const SIDES = {
  village: { n: 'Phe Dân làng', d: 'Thắng khi mọi mối nguy (sói, Sói trắng, Trưởng giáo phái) đã bị diệt.' },
  wolf: { n: 'Phe Ma sói', d: 'Thắng khi phe sói đông bằng số người còn lại.' },
  solo: { n: 'Phe riêng', d: 'Mỗi vai tự tìm đường thắng cho riêng mình.' },
};

export const ROLES = {
  villager: { side: 'village', w: 1, n: 'Dân làng', d: 'Không có năng lực ban đêm. Ban ngày thảo luận và bỏ phiếu để tìm ra sói.' },
  seer: { side: 'village', w: 7, n: 'Tiên tri', night: 'Soi một người: sói hay không', d: 'Mỗi đêm soi một người để biết họ có phải sói hay không.' },
  apprentice: { side: 'village', w: 4, n: 'Tiên tri tập sự', night: 'Thay Tiên tri khi thầy chết', d: 'Chưa có năng lực gì. Khi Tiên tri chết, từ đêm sau bạn được soi thay thầy.' },
  guard: { side: 'village', w: 3, n: 'Bảo vệ', night: 'Che chở một người khỏi sói', d: 'Mỗi đêm che chở một người khỏi nanh sói, kể cả chính mình, nhưng không chọn cùng một người hai đêm liền.' },
  doctor: { side: 'village', w: 4, n: 'Thầy lang', night: 'Bốc thuốc cho một người khác', d: 'Mỗi đêm bốc thuốc cho một người khác: đêm đó họ không chết vì răng sói, thuốc độc hay móng Sói trắng.' },
  witch: { side: 'village', w: 4, n: 'Phù thủy', night: 'Bình cứu và bình độc', d: 'Biết ai bị sói cắn. Có một bình cứu người bị cắn và một bình độc giết một người, mỗi bình dùng một lần.' },
  hunter: { side: 'village', w: 3, n: 'Thợ săn', night: 'Khi chết: bắn theo một người', d: 'Khi chết, dù ngày hay đêm, được bắn chết theo một người bất kỳ.' },
  reckless: { side: 'village', w: 2, n: 'Xạ thủ liều', night: 'Ban ngày: một phát súng', d: 'Một lần trong ván, giữa ban ngày được rút súng bắn một người. Trúng sói thì cả làng tung hô; bắn nhầm người lành thì làng nổi giận xử luôn bạn.' },
  cupid: { side: 'village', w: -3, n: 'Ông Tơ', night: 'Đêm đầu: se duyên hai người', d: 'Đêm đầu tiên se duyên cho hai người (có thể là chính bạn). Một người chết, người kia chết theo. Nếu hai người khác phe, họ bỏ phe cũ và chỉ thắng khi là hai người cuối cùng còn sống.' },
  twin: { side: 'village', w: 2, pair: true, n: 'Song sinh', d: 'Hai anh em biết mặt nhau từ đầu và chắc chắn người kia là dân lành.' },
  mayor: { side: 'village', w: 2, n: 'Lý trưởng', d: 'Lá phiếu của bạn tính gấp đôi. Lần đầu bạn bỏ phiếu, cả làng sẽ biết bạn là Lý trưởng.' },
  prince: { side: 'village', w: 3, n: 'Cậu ấm', d: 'Lần đầu bị làng treo cổ, bạn lộ thân phận và được tha. Lần sau thì không thoát.' },
  idiot: { side: 'village', w: 2, n: 'Thằng khờ', d: 'Làng không treo cổ được bạn: bị xử thì bạn lộ vai và sống tiếp, nhưng từ đó mất quyền bỏ phiếu.' },
  elder: { side: 'village', w: 2, n: 'Già làng', d: 'Sống dai: lần đầu bị sói cắn bạn vẫn sống. Lần thứ hai thì không.' },
  bear: { side: 'village', w: 3, n: 'Người dắt gấu', night: 'Sáng: gấu gầm nếu sói ngồi cạnh', d: 'Mỗi sáng, nếu một trong hai người còn sống ngồi sát bạn (theo thứ tự vào phòng) là sói, con gấu gầm lên cho cả làng nghe.' },
  girl: { side: 'village', w: 2, n: 'Bé tò mò', night: 'Hé mắt nhìn trộm bầy sói', d: 'Mỗi đêm, lúc sói sắp đi săn, bạn có thể hé mắt nhìn thấy mặt một con sói. Nhưng cứ ba lần thì có một lần bị bầy sói phát hiện.' },
  insomniac: { side: 'village', w: 2, n: 'Kẻ mất ngủ', night: 'Sáng: biết hàng xóm có thức không', d: 'Thức trắng mỗi đêm. Sáng ra bạn biết hai người ngồi sát bạn có ai thức dậy làm gì trong đêm hay không.' },
  priest: { side: 'village', w: 3, n: 'Thầy tu', night: 'Một lần: hắt nước thánh', d: 'Có một bình nước thánh, dùng một lần vào ban đêm. Hắt vào sói thì sói chết; hắt nhầm người không phải sói thì chính bạn chết.' },
  silencer: { side: 'village', w: 1, n: 'Thầy bùa', night: 'Yểm bùa câm một người', d: 'Mỗi đêm yểm bùa một người khác: ngày hôm sau họ không được nói và không được bỏ phiếu. Không yểm cùng một người hai đêm liền.' },
  drunk: { side: 'village', w: 2, n: 'Gã say', night: 'Đêm 3: tỉnh rượu, nhận vai mới', d: 'Say khướt hai đêm đầu, chưa có năng lực gì. Đêm thứ ba tỉnh rượu, bạn nhận một vai ngẫu nhiên của phe dân.' },
  lycan: { side: 'village', w: -1, n: 'Dân mặt sói', d: 'Dân lành, nhưng mặt mũi bặm trợn: Tiên tri soi bạn sẽ thấy là sói.' },
  cursed: { side: 'village', w: -3, n: 'Kẻ bị nguyền', d: 'Bạn là dân, nhưng nếu bị sói cắn bạn không chết mà hoá sói, theo bầy từ đêm sau.' },
  wolf: { side: 'wolf', w: -6, max: 6, n: 'Ma sói', night: 'Cùng bầy cắn một người', d: 'Mỗi đêm cùng bầy chọn một người để cắn. Phe sói thắng khi đông bằng số người còn lại.' },
  cub: { side: 'wolf', w: -8, n: 'Sói con', night: 'Cùng bầy cắn một người', d: 'Đi săn cùng bầy. Nếu bạn chết, đêm sau bầy sói nổi điên và được cắn hai người.' },
  wolfseer: { side: 'wolf', w: -7, n: 'Sói tiên tri', night: 'Cùng bầy cắn, rồi soi vai thật', d: 'Đi săn cùng bầy, và mỗi đêm còn soi được vai thật của một người.' },
  minion: { side: 'wolf', w: -6, n: 'Tay sai', d: 'Bạn biết mặt bầy sói nhưng sói không biết bạn. Tiên tri soi bạn chỉ thấy người thường. Bạn thắng khi phe sói thắng.' },
  tanner: { side: 'solo', w: -2, n: 'Gã chán đời', d: 'Chán sống rồi: bạn thắng một mình nếu bị làng treo cổ.' },
  whitewolf: { side: 'solo', w: -5, n: 'Sói trắng', night: 'Cùng bầy cắn; đêm chẵn giết một sói', d: 'Đi săn cùng bầy, bầy tưởng bạn là sói thường. Cứ đêm chẵn bạn được lén giết một con sói. Bạn chỉ thắng khi là người cuối cùng còn sống.' },
  cult: { side: 'solo', w: -6, n: 'Trưởng giáo phái', night: 'Lôi kéo một người vào giáo phái', d: 'Mỗi đêm lôi kéo một người vào giáo phái. Tín đồ bỏ phe cũ. Giáo phái thắng khi mọi người còn sống đều là tín đồ.' },
};

// Roles that wake with the pack and bite at night. The seer sees them (and the lycan) as wolves.
export const BITERS = ['wolf', 'cub', 'wolfseer', 'whitewolf'];

// Night calling order. 'wolf' is the whole pack; the seer step also serves a promoted apprentice.
export const NIGHT = ['cupid', 'silencer', 'guard', 'doctor', 'girl', 'wolf', 'whitewolf', 'wolfseer', 'seer', 'cult', 'priest', 'witch'];
export const STEP_ROLES = { wolf: BITERS };

export const PICKABLE = Object.keys(ROLES).filter((r) => r !== 'villager');
export const maxOf = (r) => (ROLES[r].pair ? 2 : ROLES[r].max || 1);

// Starting points for common table sizes; villagers fill whatever is left.
export const PRESETS = {
  6: { wolf: 2, seer: 1, guard: 1 },
  8: { wolf: 2, seer: 1, witch: 1, hunter: 1, cupid: 1 },
  10: { wolf: 2, cub: 1, seer: 1, guard: 1, witch: 1, hunter: 1, mayor: 1 },
  12: { wolf: 2, cub: 1, seer: 1, apprentice: 1, doctor: 1, witch: 1, hunter: 1, cupid: 1, tanner: 1 },
  16: { wolf: 3, cub: 1, whitewolf: 1, seer: 1, guard: 1, witch: 1, hunter: 1, idiot: 1, prince: 1, bear: 1, girl: 1, elder: 1, twin: 2 },
};

export const roleCount = (roles) => Object.values(roles).reduce((a, c) => a + c, 0);

// Sum of weights with villagers filling the empty seats. Positive favours the village.
export function balance(roles, n) {
  let s = 0;
  for (const [r, c] of Object.entries(roles)) s += (ROLES[r]?.w || 0) * c;
  return s + Math.max(0, n - roleCount(roles)) * ROLES.villager.w;
}
export function balanceLabel(b) {
  if (b > 6) return 'Dân làng lợi thế lớn';
  if (b > 2) return 'Hơi nghiêng về dân làng';
  if (b >= -2) return 'Cân bằng';
  if (b >= -6) return 'Hơi nghiêng về phe sói';
  return 'Phe sói lợi thế lớn';
}
