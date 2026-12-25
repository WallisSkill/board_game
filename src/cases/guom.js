// Thanh Gươm Thật: on the open-air stage of a village temple a prop sword does what a prop sword must not do.
export default {
  day: "Đoàn cải lương Hương Tràm, sân đình Vĩnh Lộc ~ Huong Tram opera troupe, Vinh Loc temple yard",
  people: [
    { id: 'nhan', n: "Ông bầu Tư Nhàn ~ Tu Nhan", age: 60, r: "chủ đoàn hát ~ owner of the troupe" },
    { id: 'phung', n: "Trần Kim Phụng ~ Tran Kim Phung", age: 36, r: "đào chính, người cầm gươm ~ leading lady, held the sword" },
    { id: 'dat', n: "Châu Văn Đạt ~ Chau Van Dat", age: 29, r: "kép phụ ~ second actor" },
    { id: 'loc', n: "Huỳnh Lộc ~ Huynh Loc", age: 52, r: "giữ đạo cụ, kiêm bấm đèn ~ props and lights" },
    { id: 'cuc', n: "Phạm Thu Cúc ~ Pham Thu Cuc", age: 27, r: "hóa trang, phục trang ~ make-up and costumes" },
  ],
  stages: [
    {
      order: [
        "20:35, cảnh ba, Kim Phụng đâm kép chính Lâm Chí Thành bằng thanh gươm đạo cụ. Lưỡi gươm không thụt vào. Anh Thành bị thương ở vai, đã qua cơn nguy hiểm. ~ At 20:35, in scene three, Kim Phung stabbed the leading man Lam Chi Thanh with the prop sword. The blade did not slide in. Thanh was wounded in the shoulder; he is out of danger.",
        "Thanh gươm bị đổi lúc nào? ~ When was the sword exchanged?",
      ],
      ask: [{
        k: 'luc', q: "Thanh gươm bị đổi lúc nào? ~ When was the sword exchanged?", ok: 'giua', opts: [
          ['truoc', "Trước khi mở màn 19:30 ~ Before the curtain rose at 19:30", ['phim', 'loc1'], "Ở cảnh một, lúc 19:41, chính thanh gươm đó còn thụt lưỡi vào khi đâm tên lính. ~ In scene one, at 19:41, that very sword still slid in when it struck the soldier."],
          ['giua', "Từ 19:42 tới 20:33 ~ Between 19:42 and 20:33"],
          ['san', "Ngay trên sân khấu, trong cảnh ba ~ On stage, during scene three", ['phim'], "Từ lúc Phụng bước ra tới nhát đâm, thanh gươm không rời tay cô. ~ From the moment Phung walked on until the thrust, the sword never left her hand."],
          ['sau', "Sau khi anh Thành ngã, để đánh lạc hướng ~ After Thanh fell, to mislead us", ['yte'], "Vết thương do lưỡi thép thật, đúng thanh gươm thu được. ~ The wound comes from a real steel blade, the one that was seized."],
        ],
      }],
      proof: [['phim', 'chuongtrinh']],
      hints: [
        "Thanh gươm xuất hiện mấy lần trong đêm diễn? Xem chương trình. ~ How often does the sword appear that evening? Look at the programme.",
        "Khán giả ngồi hàng đầu có quay phim từ đầu tới cuối. ~ Somebody in the front row filmed the whole show.",
      ],
      gives: ['bienban', 'yte', 'chuongtrinh', 'nhan1', 'phung1', 'dat1', 'loc1', 'cuc1', 'sodo'],
    },
    {
      order: [
        "Từ 19:42 tới 20:33 thanh gươm nằm trên bàn đạo cụ sau cánh gà, ai đi ngang cũng với tới. ~ From 19:42 to 20:33 the sword lay on the props table in the wings, within reach of anybody passing.",
        "Vậy phải lần theo thanh gươm thật. Nó ở đâu ra? ~ So follow the real sword. Where did it come from?",
      ],
      ask: [{
        k: 'dau', q: "Thanh gươm thật ở đâu ra? ~ Where did the real sword come from?", ok: 'dinh', opts: [
          ['lo', "Mới rèn ở lò rèn ~ Newly made by a smith", ['giamguom', 'chanhdien'], "Lưỡi thép đã hơn trăm năm, và nó vốn nằm trên giá thờ của đình. ~ The blade is more than a hundred years old and used to lie on the temple's own rack."],
          ['doan', "Trong thùng đồ của đoàn ~ From the troupe's own trunks", ['khogiam'], "Thùng đạo cụ chỉ có gươm gỗ và gươm nhôm. ~ The prop trunks only hold swords of wood and aluminium."],
          ['dinh', "Trên giá gươm trong chánh điện ~ From the rack in the main hall of the temple"],
          ['mang', "Ai đó mang từ ngoài vào ~ Somebody brought it in from outside", ['chanhdien'], "Trên giá trong chánh điện đang treo thanh gươm đạo cụ, tức là hai thanh đã đổi chỗ cho nhau. ~ The prop sword now hangs on the rack in the main hall: the two have changed places."],
        ],
      }],
      proof: [['chanhdien', 'giamguom']],
      hints: [
        "Thanh gươm đạo cụ biến đi đâu rồi? ~ Where has the prop sword gone?",
        "Đình nào cũng có một chỗ để gươm. Khám chánh điện. ~ Every temple has a place for swords. Search the main hall.",
      ],
      gives: [],
    },
    {
      order: [
        "Chánh điện khóa lúc 19:00. Người đổi gươm phải có chìa khóa trong lúc đang diễn. ~ The main hall is locked at 19:00. Whoever exchanged the swords had the key while the show was on.",
        "Cho tôi tên và lý do, kèm một tờ bác lời khai của người đó và một tờ cho thấy lý do. ~ Give me the name and the reason, one paper that breaks this person's story and one that shows the reason.",
      ],
      ask: [
        {
          k: 'ai', q: "Ai đổi gươm? ~ Who exchanged the swords?", who: true, ok: 'nhan', not: {
            phung: [['cuc2'], "Thay phục trang với Cúc suốt cảnh hai, 20:05 còn chụp ảnh với khán giả ở cửa phòng. ~ She changed costumes with Cuc all through scene two, and at 20:05 had her picture taken with fans at the door."],
            dat: [['phim', 'chuongtrinh'], "Đứng trên sân khấu suốt cảnh hai, từ 19:45 tới 20:28. ~ He was on stage all through scene two, from 19:45 to 20:28."],
            loc: [['den'], "Bấm đèn suốt cảnh hai, không lần nào cách nhau quá hai phút. ~ He worked the lights all through scene two, never more than two minutes between cues."],
            cuc: [['cuc2'], "Ở trong phòng hóa trang với Phụng, có ảnh ghi giờ. ~ She was in the dressing room with Phung; the photos carry the time."],
          },
        },
        {
          k: 'sao', q: "Vì sao? ~ Why?", ok: 'bh', opts: [
            ['vai', "Giành vai chính ~ To take over the leading part", ['dat2'], "Đạt đã ký hợp đồng với đoàn khác, tuần sau đi. ~ Dat has signed with another troupe and leaves next week."],
            ['ghen', "Ghen tuông sau khi ly hôn ~ Jealousy after a divorce", ['cuc2'], "Phụng và Thành chia tay êm đẹp, sắp mở lớp dạy hát chung. ~ Phung and Thanh parted as friends and are about to open a singing school together."],
            ['bh', "Lấy tiền bảo hiểm tai nạn của kép chính ~ For the accident insurance on the leading man"],
            ['den', "Trả thù vụ sập giàn đèn năm ngoái ~ Revenge for last year's accident with the lights", ['loc2'], "Chính anh Thành trả viện phí cho con của Lộc, hai người rất thân. ~ It was Thanh who paid the hospital for Loc's son; the two are close."],
          ],
        },
      ],
      proof: [['sochia', 'nhan2', 'den'], ['baohiem', 'notien']],
      hints: [
        "Ông từ giữ đình ghi sổ mỗi lần cho mượn chìa. ~ The temple keeper writes down whoever borrows the key.",
        "Người mượn chìa nói mượn giùm Lộc. Xem bảng đèn coi Lộc có rời chỗ được không. ~ Whoever took the key says it was for Loc. See from the light cues whether Loc could have left his place.",
        "Một đoàn hát nghèo mà anh Thành phải nghỉ ba tháng, ai được lợi? ~ A poor troupe, and Thanh off the stage for three months: who gains?",
      ],
      gives: ['notien'],
    },
  ],
  docs: {
    bienban: { k: 'bb', t: "Biên bản tại chỗ ~ Report from the scene", p: [
      "Thanh gươm gây thương tích: lưỡi thép, cán gỗ quấn dây đỏ, dài bằng gươm đạo cụ. Trong đêm, nhìn thoáng thì giống nhau. ~ The sword that did it: steel blade, wooden hilt wound with red cord, as long as the prop. By stage light the two look alike.",
      "Gươm đạo cụ của đoàn, lưỡi nhôm thụt được vào cán, không tìm thấy sau sân khấu. ~ The troupe's prop sword, whose aluminium blade slides into the hilt, was not found backstage.",
      "Trên cán chỉ có dấu tay Kim Phụng rõ nét. Trước đó cán đã được lau. ~ Only Kim Phung's prints are clear on the hilt. It had been wiped before.",
    ] },
    chuongtrinh: { k: 'so', t: "Chương trình đêm diễn ~ Programme of the evening", cols: ["Giờ ~ Time", "Cảnh ~ Scene", "Ai ra sân khấu ~ On stage"], rows: [
      ['19:30', "Cảnh 1: Tướng quân xuất trận. Phụng dùng gươm lúc 19:41 ~ Scene 1: The general goes to war. Phung uses the sword at 19:41", "Phụng, Thành, lính ~ Phung, Thanh, soldiers"],
      ['19:45', "Cảnh 2: Đêm trong quân trại ~ Scene 2: Night in the camp", "Đạt, Thành ~ Dat, Thanh"],
      ['20:33', "Cảnh 3: Lưỡi gươm oan. Phụng dùng gươm lúc 20:35 ~ Scene 3: The unjust sword. Phung uses the sword at 20:35", "Phụng, Thành ~ Phung, Thanh"],
    ], note: "Cảnh 2 hạ màn lúc 20:28. ~ The curtain falls on scene 2 at 20:28." },
    phim: { k: 'so', t: "Phim của khán giả hàng đầu ~ Film from the front row", cols: ["Lúc ~ Time", "Thấy gì ~ What it shows"], rows: [
      ['19:41', "Phụng đâm tên lính, lưỡi gươm thụt vào cán, tiếng lò xo nghe rõ ~ Phung stabs the soldier; the blade slides into the hilt and the spring can be heard"], ['19:42', "Phụng cầm gươm đi vào cánh gà ~ Phung goes off into the wings with the sword"], ['19:45', "Đạt và Thành diễn cảnh hai, không ai rời sân khấu tới 20:28 ~ Dat and Thanh play scene two; neither leaves the stage until 20:28"], ['20:33', "Phụng từ cánh gà bước ra, gươm đã cầm sẵn trên tay ~ Phung walks on from the wings, the sword already in her hand"], ['20:35', "Nhát đâm. Thành khuỵu xuống ~ The thrust. Thanh sinks to his knees"],
    ] },
    nhan1: { k: 'khai', t: "Lời khai ông bầu Nhàn ~ Statement of Tu Nhan", who: 'nhan', at: '21:40', p: [
      "Tôi ngồi quầy vé ngoài cổng từ đầu tới lúc nghe la. Đoàn đang thiếu trước hụt sau, tôi phải đếm từng vé. ~ I sat in the ticket booth at the gate from the start until I heard the screams. We are short of money everywhere, I count every ticket.",
      "Thằng Lộc giữ đạo cụ. Nó già rồi, hay lộn đồ. Tôi nhắc nó hoài. ~ Loc is in charge of the props. He is getting old and mixes things up. I keep telling him.",
    ] },
    phung1: { k: 'khai', t: "Lời khai Kim Phụng ~ Statement of Kim Phung", who: 'phung', at: '21:55', p: [
      "Hết cảnh một tôi đặt gươm lại bàn đạo cụ, tới cảnh ba cầm lên, như mọi đêm. Có hơi nặng tay, mà lúc đó đèn đỏ, nhạc dồn, tôi đâu kịp nghĩ. ~ After scene one I put the sword back on the props table and took it up again for scene three, as I do every night. It felt a little heavy, but the red light was on and the drums were racing, there was no time to think.",
      "Tôi với anh Thành ly hôn hai năm rồi. Mấy người đừng viết là tôi ghen. ~ Thanh and I have been divorced for two years. Do not write that I was jealous.",
    ] },
    dat1: { k: 'khai', t: "Lời khai Đạt ~ Statement of Dat", who: 'dat', at: '22:10', p: [
      "Tôi có nói câu: phải chi anh Thành nghỉ một đêm cho tôi thử vai. Cả đoàn đều nghe. Nói chơi thôi! ~ I did say: if only Thanh stayed home one night and let me try the part. The whole troupe heard it. It was a joke!",
      "Cảnh hai tôi ở trên sân khấu với ảnh từ đầu tới cuối. ~ All through scene two I was on stage with him.",
    ] },
    loc1: { k: 'khai', t: "Lời khai chú Lộc ~ Statement of Loc", who: 'loc', at: '22:20', p: [
      "Sáu rưỡi (18:30) tôi thử gươm vô lòng bàn tay mình, thụt êm ru. Đêm nào tôi cũng thử. ~ At half past six (18:30) I tried the sword on the palm of my own hand and it slid in smoothly. I do that every night.",
      "Mở màn rồi thì tôi ngồi bàn đèn bên hông sân khấu. Từ đó không nhìn thấy bàn đạo cụ. ~ Once the show starts I sit at the light board beside the stage. I cannot see the props table from there.",
    ] },
    cuc1: { k: 'khai', t: "Lời khai Cúc ~ Statement of Cuc", who: 'cuc', at: '22:30', p: [
      "Cảnh hai em ở phòng hóa trang. Chị Phụng đổi nguyên bộ đồ tang, bới lại đầu, lâu lắm. ~ During scene two I was in the dressing room. Phung changes into full mourning and has her hair done again, that takes a long time.",
      "Em có nghe tiếng chân đi ngang bàn đạo cụ, chừng tám giờ hơn (hơn 20:00), dép lẹp xẹp. Em tưởng ai đi lấy nước. ~ I heard steps going past the props table, a bit after eight (20:00), in slippers. I thought somebody was fetching water.",
    ] },
    sodo: { k: 'plan', t: "Sơ đồ sân đình ~ Plan of the temple yard", b: [[4, 6, 40, 24, "Chánh điện ~ Main hall"], [44, 6, 24, 24, "Phòng hóa trang ~ Dressing room"], [22, 30, 50, 18, "Sân khấu ~ Stage"], [4, 48, 92, 16, "Khán giả ~ Audience"]], pts: [[46, 27, "bàn đạo cụ ~ props table"], [78, 40, "bàn đèn ~ light board"], [88, 62, "quầy vé, cổng ~ ticket booth, gate"], [10, 27, "cửa hông ~ side door"]], p: ["Bàn đạo cụ nằm khuất sau phông, sát phòng hóa trang và cửa hông chánh điện. ~ The props table stands behind the backdrop, close to the dressing room and the side door of the main hall."] },
    yte: { k: 'bb', t: "Giấy của trạm y tế ~ Report of the clinic", p: [
      "Vết đâm ở vai trái, sâu hai phân, khớp với lưỡi thép thu tại chỗ. Lệch xuống một gang là tới tim. ~ A stab wound in the left shoulder, two centimetres deep, matching the steel blade seized there. A hand's breadth lower and it would have reached the heart.",
      "Phải nghỉ diễn ít nhất ba tháng. ~ No stage for at least three months.",
    ] },
    giamguom: { k: 'bb', t: "Giám định thanh gươm ~ Examination of the sword", p: [
      "Lưỡi thép rèn tay, hơn một trăm năm. Kẽ cán bám bụi nhang và sáp nến. ~ Hand-forged steel, more than a hundred years old. Incense dust and candle wax in the cracks of the hilt.",
      "Dây đỏ quấn cán còn mới, quấn đè lên lớp dây cũ, cho giống gươm đạo cụ. ~ The red cord on the hilt is new, wound over an older one to make it look like the prop.",
    ] },
    chanhdien: { k: 'anh', t: "Khám chánh điện ~ Search of the main hall", pic: 'dien', p: ["Giá gươm trước bàn thờ có hai thanh. Thanh bên phải rất nhẹ, ấn mũi vào tay thì lưỡi thụt vào cán. Đó là gươm đạo cụ của đoàn. ~ The rack before the altar holds two swords. The one on the right weighs next to nothing: press the point against your hand and the blade disappears. It is the troupe's prop sword.", "Ổ khóa cửa hông không bị phá. ~ The lock of the side door has not been forced."] },
    khogiam: { k: 'bb', t: "Kiểm thùng đạo cụ ~ Check of the prop trunks", p: [
      "Mười một thanh gươm: chín bằng gỗ, hai bằng nhôm. Không có thanh nào bằng thép, và chưa từng có theo sổ của Lộc. ~ Eleven swords: nine of wood, two of aluminium. None of steel, and by Loc's book there never was one.",
      "Trong thùng phục trang mất một cuộn dây đỏ. ~ A roll of red cord is missing from the costume trunk.",
    ] },
    sochia: { k: 'so', t: "Sổ mượn chìa khóa của ông từ ~ The keeper's key book", cols: ["Lúc ~ Time", "Ai ~ Who", "Lý do ~ Reason"], rows: [
      ['17:10', "Cúc ~ Cuc", "Mượn thêm ghế, trả 17:25 ~ To borrow chairs, back at 17:25"], ['19:52', "Ông bầu Nhàn ~ Tu Nhan", "Lộc cần kéo dây điện trong chánh điện ~ Loc has to lay a cable in the main hall"], ['20:14', "Ông bầu Nhàn ~ Tu Nhan", "Trả chìa ~ Key returned"],
    ], note: "Ông từ dặn: chìa chỉ có một chiếc, tôi đeo ở lưng quần. ~ The keeper adds: there is only one key, and it hangs from my belt." },
    nhan2: { k: 'khai', t: "Ông bầu Nhàn khai lại ~ Tu Nhan, second statement", who: 'nhan', at: "9:30 sáng hôm sau ~ 9:30 the next morning", p: [
      "À, chìa khóa. Tôi quên. Tôi mượn giùm thằng Lộc, nó cần điện. Tôi đưa chìa cho nó rồi quay lại quầy vé. ~ Oh, the key. I forgot. I borrowed it for Loc, he needed power. I gave it to him and went back to my booth.",
      "Còn dép lẹp xẹp thì cả đoàn ai không đi dép. ~ And slippers, who in this troupe does not wear slippers.",
    ] },
    den: { k: 'so', t: "Bảng bấm đèn ~ Record of the light board", cols: ["Từ ~ From", "Tới ~ To", "Số lần bấm ~ Cues", "Cách nhau lâu nhất ~ Longest gap"], rows: [
      ['19:30', '19:44', '9', "3 phút ~ 3 minutes"], ['19:45', '20:28', '31', "2 phút ~ 2 minutes"], ['20:33', '20:35', '3', "40 giây ~ 40 seconds"],
    ], note: "Bàn đèn phải bấm bằng tay, không cài sẵn được. Điện của đoàn lấy từ máy phát riêng, không kéo dây qua chánh điện. ~ The board is worked by hand and cannot be programmed. The troupe has its own generator and lays no cable through the main hall." },
    cuc2: { k: 'anh', t: "Ảnh ở phòng hóa trang ~ Photos from the dressing room", pic: 'hoatrang', p: ["Điện thoại của Cúc có sáu tấm từ 19:50 tới 20:29: Phụng mặc đồ tang, Cúc bới tóc cho Phụng, hai cô khán giả vào xin chụp chung lúc 20:05. ~ Cuc's phone has six pictures from 19:50 to 20:29: Phung in mourning dress, Cuc doing her hair, two fans who came in for a photo at 20:05.", "Cúc nói: chị Phụng với anh Thành thân nhau lắm, đang tính mở lớp dạy hát chung. Trên bàn có tờ rơi in tên cả hai. ~ Cuc says: Phung and Thanh are good friends and want to open a singing school. A leaflet with both names lies on the table."] },
    dat2: { k: 'thu', t: "Hợp đồng mới của Đạt ~ Dat's new contract", head: "HỢP ĐỒNG BIỂU DIỄN ~ STAGE CONTRACT", p: [
      "Đoàn Sông Hậu mời Châu Văn Đạt làm kép chính từ mùng 1 tháng sau. Đã ký cách đây mười ngày. ~ The Song Hau troupe engages Chau Van Dat as leading man from the first of next month. Signed ten days ago.",
    ], sign: "Châu Văn Đạt ~ Chau Van Dat" },
    loc2: { k: 'khai', t: "Chú Lộc nói thêm ~ Loc, second statement", who: 'loc', at: "8:50 sáng hôm sau ~ 8:50 the next morning", p: [
      "Con tôi té giàn đèn năm ngoái, anh Thành bán xe máy trả viện phí cho nó. Tôi mang ơn ảnh cả đời. ~ My son fell from the lighting rig last year, and Thanh sold his motorbike to pay the hospital. I owe him for life.",
      "Tối đó không ai đưa chìa khóa nào cho tôi hết. Tôi cần gì vô chánh điện? ~ Nobody gave me any key that night. What would I want in the main hall?",
    ] },
    notien: { k: 'thu', t: "Giấy đòi nợ gửi đoàn ~ A demand for payment", head: "THÔNG BÁO LẦN CUỐI ~ FINAL NOTICE", p: [
      "Đoàn Hương Tràm còn nợ tiền thuê xe, máy phát và âm thanh tổng cộng 280 triệu đồng. Quá hạn cuối tháng này chúng tôi thu lại toàn bộ thiết bị. ~ The Huong Tram troupe owes 280 million dong for trucks, generator and sound. If it is not paid by the end of the month we take everything back.",
    ] },
    baohiem: { k: 'thu', t: "Bảo hiểm tai nạn diễn viên ~ Accident insurance", head: "GIẤY CHỨNG NHẬN BẢO HIỂM ~ INSURANCE CERTIFICATE", p: [
      "Người được bảo hiểm: Lâm Chí Thành. Người nhận tiền: ông Tư Nhàn, chủ đoàn. Mua cách đây ba tuần. ~ Insured: Lam Chi Thanh. Paid to: Tu Nhan, owner of the troupe. Taken out three weeks ago.",
      "Bị thương khi biểu diễn, phải nghỉ từ hai tháng: đền 400 triệu đồng. ~ Injured on stage and off work for two months or more: 400 million dong.",
      "Ghi chú của tổng đài: chiều hôm diễn, người mua có gọi hỏi thủ tục đền mất bao lâu. ~ Note by the hotline: on the afternoon of the show the holder rang to ask how long a payment takes.",
    ] },
  },
  digs: [
    { v: 'hoi', t: 'cuc', gives: ['cuc2'] },
    { v: 'hoi', t: 'dat', gives: ['dat2'] },
    { v: 'hoi', t: 'loc', gives: ['loc2'], from: 2 },
    { v: 'kham', t: 'chanh', n: "Chánh điện ~ Main hall", gives: ['chanhdien'], from: 1 },
    { v: 'kham', t: 'thung', n: "Thùng đạo cụ ~ Prop trunks", gives: ['khogiam'] },
    { v: 'tra', t: 'phim', n: "Phim của khán giả ~ Film by the audience", gives: ['phim'] },
    { v: 'tra', t: 'chia', n: "Sổ chìa khóa của ông từ ~ The keeper's key book", gives: ['sochia'], after: 'chanhdien' },
    { v: 'tra', t: 'den', n: "Bảng bấm đèn ~ Light board", gives: ['den'] },
    { v: 'tra', t: 'bh', n: "Hãng bảo hiểm ~ Insurance company", gives: ['baohiem'], from: 1 },
    { v: 'giam', t: 'guom', n: "Thanh gươm gây án ~ The sword that did it", gives: ['giamguom'] },
    { v: 'kham', t: 'quayve', n: "Quầy vé ngoài cổng ~ Ticket booth at the gate", gives: [], say: "Cuống vé ghi giờ: số 214 bán lúc 19:46, số 215 bán lúc 20:20. Giữa hai lúc đó quầy treo tấm bảng: chờ chút. ~ The stubs carry the time: no. 214 was sold at 19:46, no. 215 at 20:20. In between, a sign hung there: back in a minute.", from: 1 },
    { v: 'kham', t: 'xetai', n: "Xe tải của đoàn ~ The troupe's truck", gives: [], say: "Phông màn và loa thùng. Dưới ghế lái có mấy giấy đòi nợ chưa bóc. ~ Backdrops and loudspeakers. Under the driver's seat a few demands for payment, unopened." },
    { v: 'tra', t: 'dienthoai', n: "Điện thoại của Kim Phụng ~ Kim Phung's phone", gives: [], say: "Toàn tin nhắn hỏi thuê phòng mở lớp dạy hát. ~ Nothing but messages about renting a room for a singing school." },
    { v: 'giam', t: 'thuocdo', n: "Đồ hóa trang ~ The make-up", gives: [], say: "Phấn, son, keo dán râu. Không có gì lạ. ~ Powder, rouge, glue for beards. Nothing unusual." },
    { v: 'tra', t: 'lodoan', n: "Lò rèn trong vùng ~ The smiths of the district", gives: [], say: "Hai năm nay không ai đặt rèn gươm. ~ Nobody has ordered a sword in two years.", from: 1 },
  ],
  clash: [{ who: 'nhan', docs: ['sochia', 'den', 'loc2'], gives: ['nhan2'] }],
  end: [
    "Đoàn Hương Tràm nợ 280 triệu, cuối tháng là mất hết đồ nghề. Ba tuần trước, ông bầu Tư Nhàn lặng lẽ mua bảo hiểm tai nạn cho kép chính, người nhận tiền là chính ông. ~ The Huong Tram troupe owed 280 million and would lose its gear by the end of the month. Three weeks earlier Tu Nhan quietly insured his leading man against accidents, payable to himself.",
    "19:52 ông mượn chìa khóa chánh điện, nói là cho Lộc kéo dây điện. Ông lấy thanh gươm trên giá thờ đã quấn sẵn dây đỏ, đổi với gươm đạo cụ trên bàn, rồi treo gươm đạo cụ lên giá. 20:14 ông trả chìa. ~ At 19:52 he borrowed the key of the main hall, for Loc's cable as he said. He took the altar sword, already wound with red cord, exchanged it for the prop on the table and hung the prop on the rack. At 20:14 he returned the key.",
    "Nhưng Lộc không rời bàn đèn quá hai phút, và đoàn chạy máy phát riêng. Không có sợi dây điện nào hết. Ông chỉ tính cho anh Thành trầy da, mà suýt nữa giết người. ~ But Loc never left the light board for more than two minutes, and the troupe has its own generator. There was no cable. He had only wanted a scratch on Thanh, and came close to killing him.",
  ],
  path: [['tra:phim'], ['kham:chanh', 'kham:thung'], ['hoi:cuc', 'hoi:dat', 'hoi:loc', 'tra:chia', 'tra:bh', 'tra:den']],
};
