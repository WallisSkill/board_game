// Dungeon Mayhem keeps the printed English names on its cards. This is what they mean, shown in small beside the name
// when the page is in Vietnamese. test/i18n.mjs checks that no card and no class is missing.
export const CLASS = {
  Barbarian: 'Man tộc', Paladin: 'Thánh kỵ sĩ', Wizard: 'Pháp sư', Rogue: 'Đạo tặc', Ranger: 'Kiểm lâm', Druid: 'Tu sĩ rừng', 'Red Dragon': 'Rồng đỏ', Owlbear: 'Gấu cú',
  'Mind Flayer': 'Quái bạch tuộc', 'Gelatinous Cube': 'Khối nhờn', Beholder: 'Mắt quỷ', Mimic: 'Rương giả',
};
export const NAME = {
  // Sutha
  'Big Axe Is Best Axe': 'Búa to là búa tốt nhất', 'Axe Swing': 'Vung búa', 'Head Butt': 'Húc đầu', Rage: 'Cuồng nộ', 'Whirling Axes': 'Búa xoay tít', 'Mighty Toss': 'Ném văng', Riff: 'Chó Riff', Raff: 'Chó Raff',
  'Thick Hide': 'Da dày', 'Snack Time': 'Giờ ăn vặt', 'Open the Armory': 'Mở kho vũ khí', 'Battle Roar': 'Tiếng gầm xung trận',
  // Lia
  'Divine Smite': 'Thần phạt', Smite: 'Trừng phạt', 'Finger-wag of Judgement': 'Ngón tay phán xét', 'Fighting Words': 'Lời khiêu chiến', 'Shield of Faith': 'Khiên đức tin', 'Divine Shield': 'Khiên thánh',
  Fluffy: 'Ngựa Fluffy', 'Lay on Hands': 'Đặt tay chữa lành', 'Divine Inspiration': 'Thần khải', 'Banishing Smite': 'Đòn trục xuất', Bless: 'Ban phước',
  // Azzan
  'Magic Missile': 'Tên phép', 'Burning Hands': 'Bàn tay lửa', 'Lightning Bolt': 'Tia sét', Fireball: 'Cầu lửa', 'Vampiric Touch': 'Chạm hút máu', Charm: 'Bỏ bùa', 'Mirror Image': 'Ảnh trong gương',
  Stoneskin: 'Da đá', 'Knowledge Is Power': 'Kiến thức là sức mạnh', 'Speed of Thought': 'Nhanh như ý nghĩ', 'Stinking Cloud': 'Mây hôi thối',
  // Oriax
  'One Dagger': 'Một dao găm', 'Two Daggers': 'Hai dao găm', 'All the Daggers': 'Phóng hết dao', 'Sneak Attack': 'Đánh lén', 'Pick Pocket': 'Móc túi', 'Cunning Action': 'Hành động ranh mãnh',
  'Clever Disguise': 'Cải trang khéo', 'My Little Friend': 'Anh bạn nhỏ của tôi', 'Hide in Plain Sight': 'Trốn ngay trước mắt', 'Stolen Potion': 'Thuốc ăn trộm',
  // Minsc & Boo
  'Time to Punch': 'Tới giờ đấm', 'Favored Frenemies': 'Kẻ thù thân thiết', 'Justice Waits for No One': 'Công lý không chờ ai', Swapportunity: 'Cơ hội tráo đổi', 'Scouting Outing': 'Chuyến đi dò đường',
  'Go for the Eyes, Boo!': 'Nhắm vào mắt, Boo!', 'Full Plate': 'Giáp kín người', 'Bracers of Defense': 'Bao tay phòng thủ', "Boo's Tiny Shield": 'Khiên tí hon của Boo', 'Hamster Ball': 'Bóng lăn của chuột',
  "Ranger's Volley": 'Loạt tên kiểm lâm', 'Trail Rations': 'Lương khô', 'Minsc Will Lead the Way!': 'Minsc sẽ dẫn đường!',
  // Jaheira
  'Shapeshift: Bear Form': 'Biến hình: gấu', 'Shapeshift: Wolf Form': 'Biến hình: sói', 'Gift of Silvanus': 'Quà của Silvanus', 'Thorn Whip': 'Roi gai', 'Call Lightning': 'Gọi sét', 'Summon Wolf Pack': 'Gọi bầy sói',
  'Entangling Vines': 'Dây leo quấn', Barkskin: 'Da vỏ cây', Goodberry: 'Quả lành', Moonbeam: 'Tia trăng', 'Summon Owl': 'Gọi cú', "Nature's Bounty": 'Lộc rừng',
  // Lord Cinderpuff
  'Fire Breath': 'Hơi thở lửa', 'Hostile Takeover': 'Thâu tóm thù địch', 'Murders & Acquisitions': 'Mua bán và sát hại', 'Tail Sweep': 'Quét đuôi', 'Claw, Claw, Bite': 'Cào, cào, cắn', 'Wing Buffet': 'Quạt cánh',
  'Hoard of Gold': 'Kho vàng', 'Scales of Avarice': 'Vảy tham lam', 'Compound Interest': 'Lãi kép', 'Liquidate Assets': 'Thanh lý tài sản', 'Golden Parachute': 'Dù vàng', 'Board Meeting': 'Họp hội đồng',
  // Hoots McGoots
  'For My Next Trick': 'Trò kế tiếp của tôi', 'Juggling Act': 'Màn tung hứng', 'Human Cannonball': 'Đại bác người', 'Talon Swipe': 'Quào vuốt', 'Hoot Hoot!': 'Cú kêu!', 'Tumbling Pass': 'Nhào lộn',
  'Feathered Guard': 'Áo giáp lông vũ', 'Take a Bow': 'Cúi chào khán giả', 'Crowd Goes Wild': 'Khán giả phát cuồng', "Ringmaster's Whip": 'Roi của ông bầu', 'Encore!': 'Diễn lại!', 'Popcorn Break': 'Giải lao ăn bắp rang',
  // Dr. Tentaculous
  'Mind Blast': 'Nổ tâm trí', "Let's Talk About It": 'Mình nói chuyện nhé', 'Intrusive Thoughts': 'Ý nghĩ xâm nhập', 'Tentacle Slap': 'Tát xúc tu', 'Extract Brain': 'Hút não', 'Psychic Barrier': 'Rào chắn tâm linh',
  'Group Therapy': 'Trị liệu nhóm', 'Session Notes': 'Ghi chép buổi khám', 'Repressed Memory': 'Ký ức bị chôn', 'Calm Mind': 'Tâm tĩnh lặng', "You're Projecting": 'Bạn đang đổ cho người khác', Breakthrough: 'Đột phá',
  // Blorp
  'Hugs!': 'Ôm cái nào!', 'Burped Up Bones': 'Ợ ra xương', Engulf: 'Nuốt chửng', Dissolve: 'Hòa tan', 'Acidic Slap': 'Tát axit', 'Slow Ooze': 'Nhờn chảy chậm', 'Jiggly Mass': 'Khối rung rinh', 'Absorb Nutrients': 'Hút dinh dưỡng',
  'Swallow Whole': 'Nuốt trọn', 'Sticky Residue': 'Cặn dính', 'Split in Two': 'Tách làm hai', 'Everything Is Food': 'Cái gì cũng ăn được',
  // Delilah Deathray
  'Disintegration Ray': 'Tia phân rã', 'Charm Ray': 'Tia mê hoặc', 'Fear Ray': 'Tia khiếp sợ', 'Say Something Nice': 'Nói gì dễ nghe đi', 'Eye Ray Barrage': 'Mưa tia mắt', 'Death Ray': 'Tia tử thần',
  'Telekinetic Ray': 'Tia niệm lực', 'Antimagic Cone': 'Vùng khử phép', 'Floating Grace': 'Lơ lửng duyên dáng', 'Mirror, Mirror': 'Gương kia ngự ở trên tường', 'Adoring Gaze': 'Ánh nhìn say đắm', 'Beauty Sleep': 'Giấc ngủ dưỡng nhan',
  // Mimi LeChaise
  'Definitely Just a Mirror': 'Chỉ là cái gương thôi', 'Definitely Not a Trap': 'Không phải bẫy đâu', 'A Potted Plant (Honest!)': 'Một chậu cây (thật mà!)', 'Snap Shut': 'Sập nắp', 'Adhesive Tongue': 'Lưỡi dính',
  'Just a Chair': 'Chỉ là cái ghế', 'Treasure Chest?': 'Rương kho báu?', Chomp: 'Ngoạm', 'Pseudopod Jab': 'Thúc chân giả', Shapeshift: 'Biến dạng', 'Digest Slowly': 'Tiêu hóa từ từ', "I'm Furniture, Trust Me": 'Tôi là đồ nội thất, tin tôi đi',
};
