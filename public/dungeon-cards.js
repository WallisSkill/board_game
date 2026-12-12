// Dungeon Mayhem: the twelve heroes and their decks, shared by the server (public/games/dungeon.js) and the browser.
// Names and numbers follow the printed game; the short texts (d) and the hero notes are our own.
//   n copies in the 28-card deck, ic symbol, fx what the card does:
//   dmg / dmgEach / dmgAll / dmgBare n    damage to one, to each opponent, to everyone, to opponents without a shield
//   heal n, healHit                       healing, healing equal to the damage just dealt
//   draw n, bolt n                        draw cards, play more cards
//   ward n, onBreak { dmg }               a Defense card, and what it does to whoever breaks it
//   form bear|wolf, byForm                Jaheira's forms, and a card that follows the form she is in
//   killWard, killWardAll, stealWard, copyWard, eatWard   destroy, sweep, steal, copy or eat Defense cards
//   swapHp, recall, roar, discard n, discardEach n, stealHand, mindPlay, pick, pickHand, echoNext, buffDmg,
//   compliment, mna, charm, hide          one-off tricks, explained by explain() in dungeon-text.js
import { loc } from './i18n.js';

export const MAXHP = 10, HAND0 = 3, EMPTY_DRAW = 2, ROAR_DRAW = 3, GHOST_DMG = 1;

export const CHARS = loc([
  {
    id: 'barb', set: 'base', name: 'Sutha the Skullcrusher', kls: 'Barbarian', hue: '#a8402e', emb: 'axe',
    note: 'Sát thương thô bạo nhất bàn. Tướng duy nhất đánh 4 sát thương vào một mục tiêu, có hai con chó canh cửa làm khiên và tự ăn uống để hồi máu.',
    deck: [
      { id: 'bigaxe', n: 4, name: 'Big Axe Is Best Axe', ic: 'axe', fx: { dmg: 3 }, d: 'Búa to là búa tốt nhất. Không cần mẹo.' },
      { id: 'swing', n: 5, name: 'Axe Swing', ic: 'axe', fx: { dmg: 2 }, d: 'Một nhát ngang thẳng thừng.' },
      { id: 'butt', n: 3, name: 'Head Butt', ic: 'skull', fx: { dmg: 1, bolt: 1 }, d: 'Đầu cũng là vũ khí, và vẫn còn lượt chơi thẻ.' },
      { id: 'rage', n: 2, name: 'Rage', ic: 'flame', fx: { dmg: 4 }, d: 'Thẻ duy nhất trong game gây 4 sát thương vào một kẻ địch.' },
      { id: 'whirl', n: 2, name: 'Whirling Axes', ic: 'roar', fx: { dmgEach: 1, healHit: 1 }, d: 'Quay tròn: mỗi kẻ địch nhận 1 sát thương, bạn hồi đúng số máu đã gây ra.' },
      { id: 'toss', n: 2, name: 'Mighty Toss', ic: 'hammer', fx: { dmg: 2, killWard: 1 }, d: 'Ném thẳng một Thẻ Phòng Thủ ra khỏi bàn.' },
      { id: 'riff', n: 1, name: 'Riff', ic: 'dog', fx: { ward: 4 }, d: 'Con chó thứ nhất. Rất trung thành, rất dày.' },
      { id: 'raff', n: 1, name: 'Raff', ic: 'dog', fx: { ward: 4 }, d: 'Con chó thứ hai. Không thông minh hơn, nhưng cũng dày như vậy.' },
      { id: 'hide2', n: 2, name: 'Thick Hide', ic: 'rock', fx: { ward: 2 }, d: 'Da thú đủ dày để đỡ vài nhát.' },
      { id: 'snack', n: 3, name: 'Snack Time', ic: 'meat', fx: { heal: 2, draw: 1 }, d: 'Giữa trận vẫn phải ăn.' },
      { id: 'armory', n: 2, name: 'Open the Armory', ic: 'deck', fx: { draw: 2 }, d: 'Mở kho, chọn thêm đồ.' },
      { id: 'broar', n: 1, name: 'Battle Roar', ic: 'roar', fx: { roar: 1 }, d: 'Tiếng gầm dội khắp hầm: mọi người bỏ hết thẻ trên tay rồi rút 3 thẻ.' },
    ],
  },
  {
    id: 'pala', set: 'base', name: 'Lia the Radiant', kls: 'Paladin', hue: '#cfa94f', emb: 'sun',
    note: 'Hồi máu nhiều nhất game và bộ khiên nặng nhất, kể cả một con chiến mã. Đánh chậm hơn nhưng cực khó giết.',
    deck: [
      { id: 'dsmite', n: 4, name: 'Divine Smite', ic: 'hammer', fx: { dmg: 2 }, d: 'Đòn giáng mang theo ánh sáng.' },
      { id: 'smite', n: 4, name: 'Smite', ic: 'sword', fx: { dmg: 1, bolt: 1 }, d: 'Một nhát nhanh, rồi chơi tiếp.' },
      { id: 'finger', n: 2, name: 'Finger-wag of Judgement', ic: 'finger', fx: { dmg: 3 }, d: 'Chỉ cần lắc ngón tay là đã có phán quyết.' },
      { id: 'fwords', n: 2, name: 'Fighting Words', ic: 'roar', fx: { dmgEach: 1, bolt: 1 }, d: 'Lời lẽ sắc như kiếm: mỗi kẻ địch nhận 1 sát thương.' },
      { id: 'faith', n: 3, name: 'Shield of Faith', ic: 'shield', fx: { ward: 3 }, d: 'Niềm tin cũng là một lớp thép.' },
      { id: 'dshield', n: 2, name: 'Divine Shield', ic: 'sun', fx: { ward: 2, heal: 1 }, d: 'Vừa che chắn vừa xoa dịu.' },
      { id: 'fluffy', n: 1, name: 'Fluffy', ic: 'horse', fx: { ward: 5 }, d: 'Con chiến mã. Tấm khiên lớn nhất trong game.' },
      { id: 'loh', n: 4, name: 'Lay on Hands', ic: 'chalice', fx: { heal: 3 }, d: 'Đặt tay lên và vết thương khép lại.' },
      { id: 'dinsp', n: 2, name: 'Divine Inspiration', ic: 'book', fx: { recall: 1, heal: 2 }, d: 'Lấy một thẻ từ chồng bỏ của bạn về tay, rồi hồi 2 máu.' },
      { id: 'bsmite', n: 1, name: 'Banishing Smite', ic: 'arcane', fx: { killWardAll: 1, bolt: 1 }, d: 'Phá huỷ TOÀN BỘ Thẻ Phòng Thủ trên bàn — kể cả của bạn.' },
      { id: 'bless', n: 3, name: 'Bless', ic: 'sun', fx: { draw: 2, heal: 1 }, d: 'Một phúc lành nhỏ, đúng lúc.' },
    ],
  },
  {
    id: 'wiz', set: 'base', name: 'Azzan the Mystic', kls: 'Wizard', hue: '#7e5fb8', emb: 'arcane',
    note: 'Bộ thẻ nhiều mẹo nhất: đổi máu với đối thủ, cướp khiên của họ, và một quả Fireball đốt cả phòng kể cả chính mình. Không có thẻ hồi máu nào.',
    deck: [
      { id: 'mm', n: 4, name: 'Magic Missile', ic: 'arcane', fx: { dmg: 1, bolt: 1 }, d: 'Mũi tên phép không bao giờ trượt, và tay vẫn rảnh.' },
      { id: 'bh', n: 4, name: 'Burning Hands', ic: 'flame', fx: { dmg: 2 }, d: 'Một luồng lửa ngắn từ lòng bàn tay.' },
      { id: 'lb', n: 3, name: 'Lightning Bolt', ic: 'bolt', fx: { dmg: 3 }, d: 'Thẳng, nhanh, và rất ồn.' },
      { id: 'fb', n: 1, name: 'Fireball', ic: 'flame', fx: { dmgAll: 3 }, d: '3 sát thương vào MỌI người trong phòng — kể cả Azzan.' },
      { id: 'vt', n: 2, name: 'Vampiric Touch', ic: 'hand', fx: { swapHp: 1 }, d: 'Đổi toàn bộ chỉ số máu của bạn với một đối thủ.' },
      { id: 'charm', n: 2, name: 'Charm', ic: 'eye', fx: { stealWard: 1 }, d: 'Lấy một Thẻ Phòng Thủ của đối thủ về phía bạn, giữ nguyên số khiên đã mất.' },
      { id: 'mi', n: 3, name: 'Mirror Image', ic: 'mirror', fx: { ward: 3 }, d: 'Ba cái bóng đứng thay bạn.' },
      { id: 'ss', n: 2, name: 'Stoneskin', ic: 'rock', fx: { ward: 4 }, d: 'Da hoá đá. Nặng nhưng đáng.' },
      { id: 'kip', n: 3, name: 'Knowledge Is Power', ic: 'book', fx: { draw: 3 }, d: 'Đọc nhanh hơn kẻ địch vung kiếm.' },
      { id: 'sot', n: 2, name: 'Speed of Thought', ic: 'scroll', fx: { draw: 1, bolt: 2 }, d: 'Nghĩ nhanh tới mức chơi được hai thẻ nữa.' },
      { id: 'sc', n: 2, name: 'Stinking Cloud', ic: 'cloud', fx: { dmgEach: 1, discardEach: 1 }, d: 'Mỗi kẻ địch nhận 1 sát thương và bỏ 1 thẻ trên tay.' },
    ],
  },
  {
    id: 'rog', set: 'base', name: 'Oriax the Clever', kls: 'Rogue', hue: '#3e8c7a', emb: 'daggers',
    note: 'Ít sát thương mỗi thẻ nhưng chơi được nhiều thẻ nhất một lượt. Cướp thẻ từ bộ nạp của đối thủ và biến mất khi bị dồn.',
    deck: [
      { id: 'd1', n: 4, name: 'One Dagger', ic: 'dagger', fx: { dmg: 1, bolt: 1 }, d: 'Một con dao. Rồi thẻ tiếp theo.' },
      { id: 'd2', n: 4, name: 'Two Daggers', ic: 'daggers', fx: { dmg: 2, bolt: 1 }, d: 'Hai con dao. Vẫn còn lượt chơi.' },
      { id: 'd3', n: 2, name: 'All the Daggers', ic: 'daggers', fx: { dmg: 3 }, d: 'Tất cả dao trong người, cùng một lúc.' },
      { id: 'sneak', n: 2, name: 'Sneak Attack', ic: 'skull', fx: { killWard: 1, bolt: 1 }, d: 'Phá huỷ 1 Thẻ Phòng Thủ đang trên bàn, rồi chơi thêm một thẻ.' },
      { id: 'pp', n: 3, name: 'Pick Pocket', ic: 'hand', fx: { pick: 1 }, d: 'Rút thẻ trên cùng bộ nạp của một đối thủ và chơi nó như thẻ của bạn.' },
      { id: 'cunning', n: 3, name: 'Cunning Action', ic: 'scroll', fx: { draw: 2, bolt: 1 }, d: 'Nhanh tay hơn mắt.' },
      { id: 'disg', n: 2, name: 'Clever Disguise', ic: 'mask', fx: { hide: 1, bolt: 1 }, d: 'Không thể bị nhắm mục tiêu tới đầu lượt sau của bạn.' },
      { id: 'mlf', n: 2, name: 'My Little Friend', ic: 'dagger', fx: { ward: 3 }, d: 'Người bạn nhỏ đứng chắn trước mặt.' },
      { id: 'hips', n: 3, name: 'Hide in Plain Sight', ic: 'eye', fx: { ward: 2, bolt: 1 }, d: 'Đứng giữa phòng mà không ai thấy.' },
      { id: 'potion', n: 3, name: 'Stolen Potion', ic: 'potion', fx: { heal: 1, bolt: 1 }, d: 'Thuốc của người khác luôn ngọt hơn.' },
    ],
  },
  {
    id: 'ranger', set: 'bg', name: 'Minsc & Boo', kls: 'Ranger', hue: '#77903c', emb: 'hamster',
    note: 'Bộ phòng thủ nặng nhất: rất nhiều khiên, gần như không có thẻ hồi máu. Bù lại đổi máu với đối thủ và móc thẻ từ tay họ.',
    deck: [
      { id: 'punch', n: 3, name: 'Time to Punch', ic: 'sword', fx: { dmg: 4, bolt: 1 }, d: '4 sát thương, rồi chơi thêm một thẻ.' },
      { id: 'frienemies', n: 2, name: 'Favored Frenemies', ic: 'bow', fx: { bolt: 2, buffDmg: 1 }, d: 'Trong lượt này, MỖI thẻ tấn công của bạn gây thêm 1 sát thương. Và chơi thêm hai thẻ.' },
      { id: 'justice', n: 2, name: 'Justice Waits for No One', ic: 'bolt', fx: { bolt: 2 }, d: 'Không gây sát thương, nhưng cho bạn chơi thêm hai thẻ.' },
      { id: 'swapport', n: 2, name: 'Swapportunity', ic: 'swap', fx: { swapHp: 1 }, d: 'Đổi toàn bộ chỉ số máu của bạn với một đối thủ.' },
      { id: 'scouting', n: 2, name: 'Scouting Outing', ic: 'bow', fx: { pickHand: 1 }, d: 'Lấy thẻ trên cùng bộ nạp của một đối thủ về tay bạn.' },
      { id: 'eyes', n: 3, name: 'Go for the Eyes, Boo!', ic: 'hamster', fx: { dmg: 2, bolt: 1 }, d: 'Con hamster không gian khổng lồ nhắm đúng chỗ đau nhất.' },
      { id: 'plate', n: 3, name: 'Full Plate', ic: 'shield', fx: { ward: 4 }, d: 'Giáp kín từ đầu tới chân.' },
      { id: 'bracer', n: 3, name: 'Bracers of Defense', ic: 'shield', fx: { ward: 2, bolt: 1 }, d: 'Đỡ nhanh, và vẫn còn lượt chơi thẻ.' },
      { id: 'booshield', n: 2, name: 'Boo\'s Tiny Shield', ic: 'hamster', fx: { ward: 1, draw: 1 }, d: 'Bé xíu, nhưng Boo rất tự hào về nó.' },
      { id: 'ball', n: 1, name: 'Hamster Ball', ic: 'rock', fx: { ward: 5 }, d: 'Quả cầu lăn được. Khiên lớn nhất của Minsc.' },
      { id: 'volley', n: 3, name: 'Ranger\'s Volley', ic: 'bow', fx: { dmg: 2 }, d: 'Ba mũi, một nhịp thở.' },
      { id: 'rations', n: 1, name: 'Trail Rations', ic: 'meat', fx: { heal: 2 }, d: 'Thẻ hồi máu duy nhất của Minsc. Dùng cho đúng lúc.' },
      { id: 'lead', n: 1, name: 'Minsc Will Lead the Way!', ic: 'roar', fx: { dmgEach: 1, bolt: 1 }, d: 'Xông lên trước: mỗi kẻ địch nhận 1 sát thương.' },
    ],
  },
  {
    id: 'druid', set: 'bg', name: 'Jaheira', kls: 'Druid', hue: '#4f7d46', emb: 'paw',
    note: 'Biến hình giữa Gấu (thủ và hồi máu) và Sói (sát thương). Chỉ giữ được một Hình Dạng, thẻ mới thay thẻ cũ. Gọi cả bầy thú và giáng sấm.',
    deck: [
      { id: 'bear', n: 2, name: 'Shapeshift: Bear Form', ic: 'bear', fx: { heal: 2, form: 'bear' }, d: 'Hồi 2 máu và vào Hình Dạng Gấu. Thẻ Hình Dạng nằm riêng, không có khiên và không thể bị đánh. Khi ở dạng Gấu, mọi thẻ hồi máu của bạn hồi thêm 1.' },
      { id: 'wolf', n: 2, name: 'Shapeshift: Wolf Form', ic: 'wolf', fx: { dmg: 2, form: 'wolf' }, d: 'Gây 2 sát thương và vào Hình Dạng Sói. Thẻ Hình Dạng nằm riêng, không có khiên và không thể bị đánh. Khi ở dạng Sói, mọi đòn đơn mục tiêu của bạn gây thêm 1 sát thương.' },
      { id: 'gift', n: 2, name: 'Gift of Silvanus', ic: 'chalice', fx: { byForm: { bear: { heal: 3 }, wolf: { dmg: 3 }, none: { draw: 2 } } }, d: 'Hiệu ứng đổi theo Hình Dạng: dạng Gấu hồi 3 máu, dạng Sói gây 3 sát thương, không có dạng nào thì rút 2 thẻ.' },
      { id: 'thorn', n: 4, name: 'Thorn Whip', ic: 'paw', fx: { dmg: 2 }, d: 'Roi gai vươn ra từ nền đất.' },
      { id: 'calll', n: 2, name: 'Call Lightning', ic: 'bolt', fx: { dmg: 3 }, d: 'Sấm gọi từ trần hầm ngục.' },
      { id: 'pack', n: 2, name: 'Summon Wolf Pack', ic: 'wolf', fx: { dmgEach: 1, bolt: 1 }, d: 'Cả bầy tràn vào: mỗi kẻ địch nhận 1 sát thương.' },
      { id: 'vines', n: 3, name: 'Entangling Vines', ic: 'paw', fx: { ward: 3 }, d: 'Dây leo quấn kín thành một lớp chắn.' },
      { id: 'bark', n: 2, name: 'Barkskin', ic: 'rock', fx: { ward: 2, heal: 1 }, d: 'Da hoá vỏ cây.' },
      { id: 'berry', n: 3, name: 'Goodberry', ic: 'potion', fx: { heal: 3 }, d: 'Một quả nhỏ, no cả ngày.' },
      { id: 'moon', n: 3, name: 'Moonbeam', ic: 'sun', fx: { dmg: 1, bolt: 1 }, d: 'Cột sáng lạnh rọi xuống, và bạn vẫn còn lượt.' },
      { id: 'owl', n: 2, name: 'Summon Owl', ic: 'owl', fx: { draw: 2 }, d: 'Con cú mang tin về.' },
      { id: 'bounty', n: 1, name: 'Nature\'s Bounty', ic: 'chalice', fx: { draw: 1, heal: 2 }, d: 'Rừng luôn có phần cho người của nó.' },
    ],
  },
  {
    id: 'dragon', set: 'mm', name: 'Lord Cinderpuff', kls: 'Red Dragon', hue: '#b5471f', emb: 'dragon',
    note: 'Con rồng làm chủ nhà băng. Đòn phun lửa quét cả bàn, và sẵn sàng thâu tóm khiên của người khác như thâu tóm một công ty.',
    deck: [
      { id: 'breath', n: 2, name: 'Fire Breath', ic: 'flame', fx: { dmgEach: 2 }, d: 'Cả phòng cháy: mỗi kẻ địch nhận 2 sát thương.' },
      { id: 'hostile', n: 2, name: 'Hostile Takeover', ic: 'dragon', fx: { dmgEach: 1, dmg: 2 }, d: 'Mỗi kẻ địch nhận 1 sát thương, và một mục tiêu bạn chọn nhận thêm 2.' },
      { id: 'murders', n: 1, name: 'Murders & Acquisitions', ic: 'hand', fx: { mna: 1 }, d: 'Đi vòng bàn bắt đầu từ bạn: mỗi người phải chọn tấn công, hồi máu hoặc rút thẻ rồi làm ngay — và bạn lặp lại đúng lựa chọn đó, kể cả lựa chọn của chính mình. Mỗi lựa chọn là 1 sát thương / 1 máu / 1 thẻ.' },
      { id: 'tail', n: 3, name: 'Tail Sweep', ic: 'sword', fx: { dmg: 2 }, d: 'Một vòng đuôi quét ngang.' },
      { id: 'claw', n: 3, name: 'Claw, Claw, Bite', ic: 'dragon', fx: { dmg: 3 }, d: 'Đúng theo thứ tự đó.' },
      { id: 'wing', n: 2, name: 'Wing Buffet', ic: 'bolt', fx: { dmg: 1, bolt: 1 }, d: 'Một cú vỗ cánh, rồi tiếp tục.' },
      { id: 'hoard', n: 3, name: 'Hoard of Gold', ic: 'shield', fx: { ward: 4 }, d: 'Núi vàng cũng là một tấm khiên.' },
      { id: 'scales', n: 3, name: 'Scales of Avarice', ic: 'rock', fx: { ward: 2, draw: 1 }, d: 'Vảy dày lên theo lòng tham.' },
      { id: 'interest', n: 3, name: 'Compound Interest', ic: 'book', fx: { draw: 2 }, d: 'Lãi mẹ đẻ lãi con.' },
      { id: 'liquid', n: 2, name: 'Liquidate Assets', ic: 'chalice', fx: { heal: 3 }, d: 'Bán bớt để sống tiếp.' },
      { id: 'chute', n: 2, name: 'Golden Parachute', ic: 'shield', fx: { ward: 3, heal: 1 }, d: 'Rơi kiểu gì cũng có đệm.' },
      { id: 'board', n: 2, name: 'Board Meeting', ic: 'cloud', fx: { discardEach: 1, draw: 1 }, d: 'Mỗi đối thủ bỏ 1 thẻ, bạn rút 1 thẻ.' },
    ],
  },
  {
    id: 'owlbear', set: 'mm', name: 'Hoots McGoots', kls: 'Owlbear', hue: '#b6853a', emb: 'owl',
    note: 'Cú gấu diễn xiếc. Chuỗi thẻ liên tục nhờ tia chớp, và một cú lộn nhào biến đòn đơn mục tiêu thành đòn quét cả bàn.',
    deck: [
      { id: 'trick', n: 2, name: 'For My Next Trick', ic: 'owl', fx: { echoNext: 1, bolt: 1 }, d: 'Trong lượt này, MỌI thẻ tấn công bạn chơi đều trúng tất cả đối thủ — không chỉ đòn kế tiếp.' },
      { id: 'juggle', n: 3, name: 'Juggling Act', ic: 'scroll', fx: { draw: 2, bolt: 1 }, d: 'Ba quả trên không, không quả nào rơi.' },
      { id: 'cannon', n: 2, name: 'Human Cannonball', ic: 'flame', fx: { dmg: 3 }, d: 'Không phải người, nhưng vẫn bay rất xa.' },
      { id: 'talon', n: 4, name: 'Talon Swipe', ic: 'sword', fx: { dmg: 2 }, d: 'Móng vuốt quét một đường.' },
      { id: 'hoot', n: 3, name: 'Hoot Hoot!', ic: 'owl', fx: { dmg: 1, bolt: 1 }, d: 'Tiếng hú làm khán giả vỗ tay, và bạn được chơi tiếp.' },
      { id: 'tumble', n: 3, name: 'Tumbling Pass', ic: 'rock', fx: { ward: 2, bolt: 1 }, d: 'Lộn một vòng vào đúng vị trí phòng thủ.' },
      { id: 'feather', n: 3, name: 'Feathered Guard', ic: 'shield', fx: { ward: 3 }, d: 'Lớp lông dày hơn trông thấy.' },
      { id: 'bow', n: 2, name: 'Take a Bow', ic: 'heart', fx: { heal: 2, draw: 1 }, d: 'Khán giả vỗ tay, sức lực trở lại.' },
      { id: 'crowd', n: 2, name: 'Crowd Goes Wild', ic: 'roar', fx: { dmgEach: 1, heal: 1 }, d: 'Mỗi kẻ địch nhận 1 sát thương, bạn hồi 1 máu.' },
      { id: 'whip', n: 2, name: 'Ringmaster\'s Whip', ic: 'hammer', fx: { dmg: 2, killWard: 1 }, d: '2 sát thương, và phá huỷ một Thẻ Phòng Thủ.' },
      { id: 'encore', n: 1, name: 'Encore!', ic: 'bolt', fx: { bolt: 2, heal: 1 }, d: 'Diễn thêm: chơi thêm 2 thẻ.' },
      { id: 'popcorn', n: 1, name: 'Popcorn Break', ic: 'meat', fx: { heal: 3 }, d: 'Nghỉ giữa màn, ăn chút gì đã.' },
    ],
  },
  {
    id: 'flayer', set: 'mm', name: 'Dr. Tentaculous', kls: 'Mind Flayer', hue: '#5b6fae', emb: 'brain',
    note: 'Nhà trị liệu ăn não. Chuyên can thiệp vào tay thẻ của đối thủ: móc thẻ của họ, bắt họ bỏ thẻ, và chơi luôn thẻ của họ.',
    deck: [
      { id: 'blast', n: 3, name: 'Mind Blast', ic: 'brain', fx: { dmgEach: 1, discardEach: 1 }, d: 'Mỗi kẻ địch nhận 1 sát thương và bỏ 1 thẻ trên tay.' },
      { id: 'talk', n: 3, name: 'Let\'s Talk About It', ic: 'hand', fx: { stealHand: 1 }, d: 'Lấy một thẻ ngẫu nhiên từ tay đối thủ về tay bạn.' },
      { id: 'intrusive', n: 2, name: 'Intrusive Thoughts', ic: 'eye', fx: { mindPlay: 1 }, d: 'Xem tay một đối thủ và chơi ngay một thẻ của họ.' },
      { id: 'slap', n: 4, name: 'Tentacle Slap', ic: 'sword', fx: { dmg: 2 }, d: 'Một xúc tu, rất nhanh.' },
      { id: 'extract', n: 2, name: 'Extract Brain', ic: 'skull', fx: { dmg: 3, draw: 1 }, d: '3 sát thương, và bạn học được một điều gì đó.' },
      { id: 'barrier', n: 3, name: 'Psychic Barrier', ic: 'shield', fx: { ward: 3 }, d: 'Một lớp tường trong đầu bạn.' },
      { id: 'group', n: 2, name: 'Group Therapy', ic: 'people', fx: { dmgEach: 1, draw: 1 }, d: 'Mỗi kẻ địch nhận 1 sát thương, bạn rút 1 thẻ.' },
      { id: 'notes', n: 3, name: 'Session Notes', ic: 'book', fx: { draw: 2 }, d: 'Ghi lại hết. Dùng sau.' },
      { id: 'repress', n: 2, name: 'Repressed Memory', ic: 'scroll', fx: { recall: 1, bolt: 1 }, d: 'Lấy một thẻ từ chồng bỏ của bạn về tay, rồi chơi tiếp.' },
      { id: 'calm', n: 2, name: 'Calm Mind', ic: 'arcane', fx: { ward: 2, heal: 1 }, d: 'Hít vào. Thở ra. Dựng khiên.' },
      { id: 'project', n: 1, name: 'You\'re Projecting', ic: 'swap', fx: { swapHp: 1 }, d: 'Đổi toàn bộ chỉ số máu của bạn với một đối thủ.' },
      { id: 'break', n: 1, name: 'Breakthrough', ic: 'bolt', fx: { dmg: 1, bolt: 2 }, d: 'Một khoảnh khắc vỡ ra: chơi thêm 2 thẻ.' },
    ],
  },
  {
    id: 'cube', set: 'mm', name: 'Blorp', kls: 'Gelatinous Cube', hue: '#5f9e8f', emb: 'cube',
    note: 'Khối nhờn lúc nào cũng đói. Ăn luôn khiên của đối thủ để hồi máu, và để lại một đống xương khiến kẻ phá khiên phải trả giá.',
    deck: [
      { id: 'hugs', n: 3, name: 'Hugs!', ic: 'cube', fx: { eatWard: 1 }, d: 'Phá huỷ một Thẻ Phòng Thủ của đối thủ và hồi máu bằng số khiên còn lại của nó.' },
      { id: 'bones', n: 2, name: 'Burped Up Bones', ic: 'skull', fx: { ward: 3, onBreak: { dmg: 2 } }, d: '3 khiên. Kẻ nào phá huỷ nó sẽ nhận 2 sát thương.' },
      { id: 'engulf', n: 3, name: 'Engulf', ic: 'cube', fx: { dmg: 2 }, d: 'Trùm lên và từ từ khép lại.' },
      { id: 'dissolve', n: 3, name: 'Dissolve', ic: 'potion', fx: { dmg: 2, heal: 1 }, d: '2 sát thương, và bạn hấp thụ được một chút.' },
      { id: 'acid', n: 3, name: 'Acidic Slap', ic: 'flame', fx: { dmg: 1, bolt: 1 }, d: 'Một cái tát ăn mòn, rồi chơi tiếp.' },
      { id: 'ooze', n: 3, name: 'Slow Ooze', ic: 'shield', fx: { ward: 4 }, d: 'Chậm, dày, khó xuyên.' },
      { id: 'jiggly', n: 3, name: 'Jiggly Mass', ic: 'rock', fx: { ward: 2, heal: 1 }, d: 'Rung lên một cái rồi đứng vững.' },
      { id: 'absorb', n: 2, name: 'Absorb Nutrients', ic: 'chalice', fx: { heal: 3 }, d: 'Mọi thứ trôi qua đều thành dinh dưỡng.' },
      { id: 'swallow', n: 2, name: 'Swallow Whole', ic: 'cube', fx: { dmg: 3 }, d: 'Không cần nhai.' },
      { id: 'residue', n: 2, name: 'Sticky Residue', ic: 'cloud', fx: { discardEach: 1, heal: 1 }, d: 'Mỗi đối thủ bỏ 1 thẻ, bạn hồi 1 máu.' },
      { id: 'split', n: 1, name: 'Split in Two', ic: 'mirror', fx: { ward: 2, draw: 1, bolt: 1 }, d: 'Tách ra làm hai và làm được nhiều việc hơn.' },
      { id: 'food', n: 1, name: 'Everything Is Food', ic: 'roar', fx: { dmgEach: 1, healHit: 1 }, d: 'Mỗi kẻ địch nhận 1 sát thương, bạn hồi đúng số máu đã gây ra.' },
    ],
  },
  {
    id: 'beholder', set: 'mm', name: 'Delilah Deathray', kls: 'Beholder', hue: '#a84f8e', emb: 'eye',
    note: 'Mắt quỷ tự luyến. Mỗi con mắt là một tia khác nhau, và nếu không ai chịu khen thì cả bàn phải trả giá.',
    deck: [
      { id: 'disint', n: 2, name: 'Disintegration Ray', ic: 'ray', fx: { dmg: 3, killWard: 1 }, d: '3 sát thương, và phá huỷ một Thẻ Phòng Thủ.' },
      { id: 'charmr', n: 2, name: 'Charm Ray', ic: 'eye', fx: { charm: 1 }, d: 'Tới đầu lượt sau của bạn, BẠN là người chọn mục tiêu cho mọi thẻ tấn công mà đối thủ chơi.' },
      { id: 'fearr', n: 3, name: 'Fear Ray', ic: 'ray', fx: { dmg: 1, discard: 1 }, d: '1 sát thương, và mục tiêu bỏ 1 thẻ trên tay.' },
      { id: 'nice', n: 2, name: 'Say Something Nice', ic: 'people', fx: { compliment: 1 }, d: 'Mỗi đối thủ chọn: bỏ 1 thẻ để khen bạn, hoặc nhận 2 sát thương.' },
      { id: 'barrage', n: 2, name: 'Eye Ray Barrage', ic: 'ray', fx: { dmgEach: 2 }, d: 'Mọi con mắt cùng bắn: mỗi kẻ địch nhận 2 sát thương.' },
      { id: 'deathr', n: 1, name: 'Death Ray', ic: 'skull', fx: { dmg: 3, bolt: 1 }, d: '3 sát thương, rồi chơi thêm một thẻ.' },
      { id: 'telek', n: 3, name: 'Telekinetic Ray', ic: 'arcane', fx: { dmg: 2 }, d: 'Không cần chạm vào cũng đau.' },
      { id: 'anti', n: 2, name: 'Antimagic Cone', ic: 'cloud', fx: { dmgBare: 2, killWardAll: 1 }, d: 'Gây 2 sát thương lên mọi đối thủ ĐANG KHÔNG CÓ Thẻ Phòng Thủ, rồi phá huỷ toàn bộ Thẻ Phòng Thủ trên bàn.' },
      { id: 'float', n: 3, name: 'Floating Grace', ic: 'shield', fx: { ward: 3 }, d: 'Lơ lửng ngoài tầm với.' },
      { id: 'mirror', n: 3, name: 'Mirror, Mirror', ic: 'mirror', fx: { ward: 2, draw: 1 }, d: 'Ai là kẻ đẹp nhất hầm ngục?' },
      { id: 'gaze', n: 3, name: 'Adoring Gaze', ic: 'heart', fx: { draw: 2, heal: 1 }, d: 'Được ngắm là được tiếp sức.' },
      { id: 'sleep', n: 2, name: 'Beauty Sleep', ic: 'potion', fx: { heal: 3 }, d: 'Ngủ đủ giấc là bí quyết.' },
    ],
  },
  {
    id: 'mimic', set: 'mm', name: 'Mimi LeChaise', kls: 'Mimic', hue: '#8a6a4a', emb: 'chest',
    note: 'Giả vật giả mọi thứ trong phòng. Sao chép khiên của đối thủ, chơi thẻ của họ, và giả làm đồ nội thất khi cần biến mất.',
    deck: [
      { id: 'mirror2', n: 2, name: 'Definitely Just a Mirror', ic: 'mirror', fx: { copyWard: 1 }, d: 'Tạo cho bạn một bản sao của Thẻ Phòng Thủ đối thủ, với đủ số khiên gốc.' },
      { id: 'trap', n: 2, name: 'Definitely Not a Trap', ic: 'chest', fx: { ward: 3, onBreak: { dmg: 2 } }, d: '3 khiên. Kẻ nào phá huỷ nó sẽ nhận 2 sát thương.' },
      { id: 'plant', n: 2, name: 'A Potted Plant (Honest!)', ic: 'paw', fx: { ward: 2, draw: 1 }, d: 'Chỉ là một cái cây. Thật mà.' },
      { id: 'snap', n: 3, name: 'Snap Shut', ic: 'chest', fx: { dmg: 2 }, d: 'Nắp đóng sập xuống.' },
      { id: 'tongue', n: 3, name: 'Adhesive Tongue', ic: 'hand', fx: { dmg: 1, stealHand: 1 }, d: '1 sát thương, và dính theo một thẻ ngẫu nhiên từ tay họ.' },
      { id: 'chair', n: 3, name: 'Just a Chair', ic: 'rock', fx: { ward: 2, bolt: 1 }, d: 'Ngồi thử xem. Không, đừng.' },
      { id: 'chest', n: 3, name: 'Treasure Chest?', ic: 'deck', fx: { draw: 2 }, d: 'Mở ra là biết ngay.' },
      { id: 'chomp', n: 2, name: 'Chomp', ic: 'skull', fx: { dmg: 3 }, d: 'Một ngoạm dứt khoát.' },
      { id: 'pseudo', n: 2, name: 'Pseudopod Jab', ic: 'dagger', fx: { dmg: 1, bolt: 1 }, d: 'Một cú thúc nhanh, rồi chơi tiếp.' },
      { id: 'shape', n: 2, name: 'Shapeshift', ic: 'eye', fx: { mindPlay: 1 }, d: 'Xem tay một đối thủ và chơi ngay một thẻ của họ.' },
      { id: 'digest', n: 2, name: 'Digest Slowly', ic: 'chalice', fx: { heal: 3 }, d: 'Từ tốn thôi, còn cả đêm.' },
      { id: 'furni', n: 2, name: 'I\'m Furniture, Trust Me', ic: 'mask', fx: { hide: 1, bolt: 1 }, d: 'Không thể bị nhắm mục tiêu tới đầu lượt sau của bạn.' },
    ],
  },
], ['note', 'd']);

export const CH = Object.fromEntries(CHARS.map((c) => [c.id, c]));
export const CARD_DEF = Object.fromEntries(CHARS.map((c) => [c.id, Object.fromEntries(c.deck.map((d) => [d.id, d]))]));
export const defOf = (c) => CARD_DEF[c.cid][c.id];
// The heroes there are to choose from.
export function heroesFor(o, n, ban = []) {
  const pool = CHARS.filter((c) => (c.set === 'base' || o[c.set]) && !ban.includes(c.id));
  for (const c of CHARS) if (pool.length < n && !pool.includes(c) && !ban.includes(c.id)) pool.push(c); // a full table needs more than four
  return pool;
}
