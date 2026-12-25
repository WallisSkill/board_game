// Toa Số 7: a royal scroll two hundred years old goes home by night train; in the morning its tube holds a newspaper.
export default {
  day: "Tàu đêm TN8, Nam Giang tới Bắc Hải, 6:10 sáng ~ Night train TN8 from Nam Giang to Bac Hai, 6:10 in the morning",
  people: [
    { id: 'hung', n: "Mai Thế Hùng ~ Mai The Hung", age: 47, r: "buôn đồ cổ, giường 2 ~ dealer in antiques, berth 2" },
    { id: 'tram', n: "Bùi Ngọc Trâm ~ Bui Ngoc Tram", age: 31, r: "người phục chế của bảo tàng, giường 3 ~ museum restorer, berth 3" },
    { id: 'an', n: "Vũ Hoài An ~ Vu Hoai An", age: 22, r: "sinh viên, giường 4 ~ student, berth 4" },
    { id: 'luc', n: "Dương Công Lực ~ Duong Cong Luc", age: 35, r: "tiếp viên toa 7 ~ attendant of carriage 7" },
    { id: 'sang', n: "Nguyễn Thị Sang ~ Nguyen Thi Sang", age: 54, r: "đi buôn chuyến, buồng bên cạnh ~ trader, next compartment" },
  ],
  stages: [
    {
      order: [
        "Ông Cao Xuân Trạc, 63 tuổi, đem đạo sắc phong về làng Hà Lộc sau gần một năm phục chế. Tối qua ông mở ống cho cả buồng xem. Sáng nay trong ống chỉ có một tờ báo cuộn tròn. ~ Cao Xuan Trac, 63, was taking a royal scroll home to Ha Loc village after almost a year of restoration. Last night he opened the tube and showed it to the whole compartment. This morning there was only a rolled-up newspaper in it.",
        "Tàu dừng ba ga trong đêm. Tôi nghĩ kẻ trộm có xuống ga. Ga nào? ~ The train stopped at three stations in the night. I think the thief got off at one of them. Which one?",
      ],
      ask: [{
        k: 'ga', q: "Kẻ trộm đã xuống ga nào? ~ At which station did the thief get off?", ok: 'contre', opts: [
          ['dadung', "Ga Đá Dựng, 23:48 ~ Da Dung, 23:48", ['giaobao'], "Tờ báo trong ống là số mới, 2:18 mới giao tới Cồn Tre. Lúc 23:48 nó còn chưa in xong. ~ The newspaper in the tube is the new issue, delivered to Con Tre at 2:18. At 23:48 it was not even printed."],
          ['contre', "Ga Cồn Tre, 2:16 ~ Con Tre, 2:16"],
          ['suoivang', "Ga Suối Vàng, 4:05 ~ Suoi Vang, 4:05", ['trac1', 'giaobao'], "Ông Trạc thức từ 3:50, ôm ống tới sáng. Báo cũng không giao xuống ga này. ~ Trac was awake from 3:50 and held the tube in his arms until morning. No papers are delivered there either."],
          ['khong', "Không xuống ga nào ~ None of them", ['giaobao', 'luc1'], "Trên tàu không bán báo. Phải xuống sân ga mới có tờ báo đó. ~ No newspapers are sold on the train. You have to step down to get one."],
        ],
      }],
      proof: [['giaobao', 'ongbao']],
      hints: [
        "Nhìn ngày in trên tờ báo trong ống. Số báo đó tới tay người bán lúc mấy giờ, ở đâu? ~ Look at the date of the newspaper in the tube. When and where did that issue go on sale?",
        "Hỏi nơi phát hành báo xem đêm qua họ giao cho những ga nào. ~ Ask the newspaper's office which stations they delivered to last night.",
      ],
      gives: ['ongbao', 'trac1', 'giotau', 'hung1', 'tram1', 'an1', 'luc1', 'sang1', 'sodo'],
    },
    {
      order: [
        "Tàu dừng ở Cồn Tre mười lăm phút để đổi đầu máy. Khi tàu tới Bắc Hải, chúng tôi đã soát mọi hành lý. Không có sắc phong. ~ The train stood at Con Tre for fifteen minutes to change engines. At Bac Hai we searched every bag. No scroll.",
        "Nó rời tàu bằng cách nào? ~ How did it leave the train?",
      ],
      ask: [{
        k: 'cach', q: "Sắc phong rời tàu bằng cách nào? ~ How did the scroll leave the train?", ok: 'buu', opts: [
          ['cua', "Ném qua cửa sổ cho người chờ bên đường ~ Thrown out of a window to somebody waiting", ['luc1'], "Toa máy lạnh, cửa sổ kính liền, không mở được. ~ The carriage is air-conditioned and its windows do not open."],
          ['nguoi', "Đưa tận tay người chờ ở sân ga ~ Handed to somebody on the platform", ['camera'], "Camera không thấy ai trao đồ cho ai, và người ngoài không được vào sân ga ban đêm. ~ The camera shows nothing changing hands, and outsiders are not let on the platform at night."],
          ['chan', "Giấu trong bao chăn ga đem đi giặt ~ Hidden in a sack of bed linen for the laundry", ['changa'], "Bao chăn ga đã đếm và cân, không dư món nào. ~ The sacks were counted and weighed, nothing extra in them."],
          ['buu', "Gửi bưu điện ngay tại ga ~ Posted at the station"],
        ],
      }],
      proof: [['buucuc']],
      hints: [
        "Mười lăm phút lúc hai giờ sáng (2:00), trong ga Cồn Tre có gì còn mở cửa? ~ Fifteen minutes at two in the morning (2:00): what is still open at Con Tre?",
        "Camera sân ga thấy một người mặc áo mưa đi tới một quầy sáng đèn. ~ The platform camera shows somebody in a raincoat walking to a lit counter.",
      ],
      gives: ['changa'],
    },
    {
      order: [
        "Người mặc áo mưa của tiếp viên đã gửi một ống dài 55 phân lúc 2:24, ghi tên người gửi giả. ~ At 2:24 somebody in an attendant's raincoat posted a tube 55 centimetres long under a false name.",
        "Ai, và vì sao? Kèm một tờ bác lời khai của người đó, một tờ cho thấy lý do. ~ Who, and why? Attach one paper that breaks this person's story and one that shows the reason.",
      ],
      ask: [
        {
          k: 'ai', q: "Ai lấy sắc phong? ~ Who took the scroll?", who: true, ok: 'tram', not: {
            hung: [['camera'], "Đứng hút thuốc cuối sân ga từ 2:18 tới 2:29, camera thấy suốt. ~ He stood smoking at the end of the platform from 2:18 to 2:29, in full view of the camera."],
            an: [['camera'], "Ngồi ăn mì ở quầy từ 2:19 tới 2:28. ~ He sat at the noodle stall from 2:19 to 2:28."],
            luc: [['camera'], "Cầm đèn đứng ở cửa toa 7 đúng lúc người áo mưa đứng ở quầy bưu điện. ~ He stood at the door of carriage 7 with his lamp while the person in the raincoat was at the post counter."],
            sang: [['phat'], "Lúc 2:25 đang cãi nhau với thanh tra tàu ở toa 6, có biên lai phạt. ~ At 2:25 she was arguing with the inspector in carriage 6; there is a receipt for the fine."],
          },
        },
        {
          k: 'sao', q: "Vì sao? ~ Why?", ok: 'giau', opts: [
            ['ban', "Bán cho người sưu tập ~ To sell it to a collector", ['hung2', 'sophuche'], "Hùng nhìn là biết: đạo sắc trong ống là bản chép, không bán được cho ai. ~ Hung saw it at once: the scroll in the tube was a copy that nobody would buy."],
            ['giau', "Giấu chuyện đạo sắc trong ống là bản chép ~ To hide that the scroll in the tube was only a copy"],
            ['lang', "Phá lễ hội vì mâu thuẫn trong làng ~ To spoil the festival over a village quarrel", ['trac2'], "Bốn người kia đều không dính gì tới làng Hà Lộc. ~ None of them has anything to do with Ha Loc village."],
            ['thuong', "Lấy tiền chuộc ~ To ask for a ransom", ['buucuc'], "Ống được gửi về một hộp thư, không ai đòi tiền. ~ The tube was sent to a post box and nobody asked for money."],
          ],
        },
      ],
      proof: [['hopthu', 'tram2', 'chuviet'], ['sophuche', 'trac2']],
      hints: [
        "Người gửi ghi hộp thư 214. Hộp thư đó của ai? ~ The parcel went to box 214. Whose box is that?",
        "So kích thước của đạo sắc trước và sau khi phục chế. Giấy cũ không tự co lại. ~ Compare the size of the scroll before and after the restoration. Old paper does not shrink by itself.",
        "Hùng là dân trong nghề. Tối đó anh ta nhìn đạo sắc rồi cười. Vì sao? ~ Hung knows the trade. That evening he looked at the scroll and smiled. Why?",
      ],
      gives: ['phat'],
    },
  ],
  docs: {
    ongbao: { k: 'anh', t: "Cái ống và tờ báo ~ The tube and the newspaper", pic: 'ong', p: ["Ống tre sơn đen dài 60 phân, nắp vặn, không khóa. Bên trong là báo Tin Sáng, số ra đúng ngày hôm nay, chưa ai đọc. ~ A black bamboo tube, 60 centimetres long, with a screw lid and no lock. Inside, a copy of the morning paper Tin Sang, dated today, unread."] },
    trac1: { k: 'khai', t: "Lời khai ông Trạc ~ Statement of Trac", at: '6:30', p: [
      "Mười giờ tối (22:00) tôi mở ống cho mọi người coi. Ai cũng khen. Rồi tôi gối đầu lên ống mà ngủ. ~ At ten (22:00) I opened the tube for everybody to see. They all admired it. Then I put the tube under my head and slept.",
      "Ba giờ năm mươi (3:50) tôi giật mình dậy, thấy ống lăn xuống chân giường. Từ đó tôi ôm chặt, không ngủ nữa. Lúc đó lắc nghe có giấy nên tôi yên tâm. ~ At ten to four (3:50) I woke with a start and the tube had rolled to the foot of the berth. From then on I held it tight and did not sleep again. I shook it, heard paper, and thought all was well.",
      "Sáu giờ (6:00) tôi mở ra. Trời ơi, tờ báo. ~ At six (6:00) I opened it. Heavens, a newspaper.",
    ] },
    giotau: { k: 'so', t: "Giờ tàu đêm qua ~ Last night's stops", cols: ["Ga ~ Station", "Tới ~ Arrives", "Đi ~ Leaves", "Ghi chú ~ Note"], rows: [
      ["Nam Giang ~ Nam Giang", '', '20:30', ""], ["Đá Dựng ~ Da Dung", '23:48', '23:55', ""], ["Cồn Tre ~ Con Tre", '2:16', '2:31', "Đổi đầu máy ~ Engine change"], ["Suối Vàng ~ Suoi Vang", '4:05', '4:10', ""], ["Bắc Hải ~ Bac Hai", '6:05', '', "Giữ mọi hành khách toa 7 ~ Passengers of carriage 7 held"],
    ] },
    hung1: { k: 'khai', t: "Lời khai Hùng ~ Statement of Hung", who: 'hung', at: '6:45', p: [
      "Tôi buôn đồ cổ nên mấy anh nghi tôi trước, tôi hiểu. Tôi có xuống Cồn Tre hút thuốc. Ai cũng xuống được mà. ~ I deal in antiques, so you suspect me first, I understand. I got off at Con Tre for a smoke. So could anybody.",
      "Còn đạo sắc của ông già... thôi, để ông ấy vui. ~ As for the old man's scroll... never mind, let him be happy.",
    ] },
    tram1: { k: 'khai', t: "Lời khai Trâm ~ Statement of Tram", who: 'tram', at: '7:00', p: [
      "Tôi phục chế đạo sắc đó gần một năm, giờ đi theo để bàn giao cho làng. Mất nó tôi đau như mất đồ của mình. ~ I worked on that scroll for almost a year and came along to hand it over to the village. Losing it hurts me as if it were my own.",
      "Tôi uống thuốc say tàu, ngủ từ mười một giờ (23:00) tới sáng. Tôi không xuống ga nào hết. ~ I took something for travel sickness and slept from eleven (23:00) until morning. I did not get off anywhere.",
    ] },
    an1: { k: 'khai', t: "Lời khai An ~ Statement of An", who: 'an', at: '7:10', p: [
      "Em xuống Cồn Tre ăn tô mì. Lúc em leo xuống thì chú Hùng đã đi rồi, bác Trạc đang ngáy, còn giường 3 kéo rèm kín. ~ I got off at Con Tre for a bowl of noodles. When I climbed down, Hung had gone already, Trac was snoring, and the curtain of berth 3 was drawn.",
      "Lúc em lên lại, trên móc cửa buồng có cái áo mưa xanh ướt nhẹp. Em tưởng của anh tiếp viên. ~ When I came back, a blue raincoat was hanging on the hook by our door, dripping wet. I thought it was the attendant's.",
    ] },
    luc1: { k: 'khai', t: "Lời khai Lực ~ Statement of Luc", who: 'luc', at: '7:20', p: [
      "Tàu dừng thì tôi phải đứng ở cửa toa, cầm đèn. Áo mưa của tôi treo ở phòng tiếp viên, ai đi ngang cũng lấy được. ~ When the train stops I have to stand at the carriage door with my lamp. My raincoat hangs in the attendants' room, anybody passing can take it.",
      "Toa này máy lạnh, cửa sổ kính liền. Trên tàu có bán nước, bán mì, chứ báo thì không bán. ~ This carriage is air-conditioned, the windows do not open. We sell water and noodles on board, but no newspapers.",
    ] },
    sang1: { k: 'khai', t: "Lời khai cô Sang ~ Statement of Sang", who: 'sang', at: '7:30', p: [
      "Tôi nằm buồng kế bên, có qua coi ké đạo sắc hồi mười giờ (22:00). Đẹp thì đẹp mà tôi đâu biết gì. ~ I was next door and came over at ten (22:00) to have a look at the scroll. Very pretty, but I know nothing about such things.",
      "Nửa đêm tôi có chuyện bực mình với ông thanh tra, thôi khỏi kể. ~ In the night I had some trouble with the inspector, never mind that.",
    ] },
    sodo: { k: 'plan', t: "Sơ đồ toa 7 và ga Cồn Tre ~ Carriage 7 and Con Tre station", b: [[4, 6, 22, 20, "Phòng tiếp viên ~ Attendants"], [26, 6, 30, 20, "Buồng 3: Trạc, Hùng, Trâm, An ~ Compartment 3: Trac, Hung, Tram, An"], [56, 6, 22, 20, "Buồng 4: Sang ~ Compartment 4: Sang"], [4, 34, 92, 14, "Sân ga ~ Platform"], [4, 50, 22, 14, "Quầy mì ~ Noodles"], [40, 50, 22, 14, "Bưu điện 24 giờ ~ Post, 24 hours"], [70, 50, 22, 14, "Sạp báo ~ Newspapers"]], pts: [[15, 30, "cửa toa ~ door"], [92, 38, "chỗ hút thuốc ~ smoking area"]], p: ["Muốn xuống sân ga phải đi ngang phòng tiếp viên. ~ To get down to the platform you pass the attendants' room."] },
    giaobao: { k: 'so', t: "Phiếu giao báo Tin Sáng ~ Delivery slip of the Tin Sang", cols: ["Lúc ~ Time", "Giao cho ~ Delivered to", "Số tờ ~ Copies"], rows: [
      ['1:20', "Nhà in xong, xe rời xưởng ~ Printing done, the van leaves", '6.000'], ['2:18', "Sạp báo ga Cồn Tre ~ Newsstand, Con Tre station", '40'], ['5:30', "Chợ và trường học Bắc Hải ~ Market and schools of Bac Hai", '900'],
    ], note: "Đêm qua không giao cho Đá Dựng và Suối Vàng, đường ngập. ~ No delivery to Da Dung and Suoi Vang last night, the road was flooded." },
    changa: { k: 'bb', t: "Kiểm bao chăn ga ~ Check of the bed linen", p: [
      "Toa 7 có 28 giường. Trong bao có 28 ga, 28 vỏ gối, 28 chăn, cân đúng trọng lượng chuẩn. ~ Carriage 7 has 28 berths. The sacks hold 28 sheets, 28 pillowcases and 28 blankets and weigh what they should.",
      "Mọi va li và giỏ xách của hành khách toa 7 đã mở ra xem, không có sắc phong. ~ Every suitcase and bag of the passengers in carriage 7 was opened. No scroll.",
    ] },
    camera: { k: 'so', t: "Camera sân ga Cồn Tre ~ Platform camera at Con Tre", cols: ["Lúc ~ Time", "Thấy gì ~ What it shows"], rows: [
      ['2:17', "Lực cầm đèn đứng ở cửa toa 7, đứng yên tới lúc tàu đi ~ Luc with his lamp at the door of carriage 7, where he stays until the train leaves"], ['2:18', "Hùng ra cuối sân hút thuốc, 2:29 mới quay lại ~ Hung walks to the end of the platform to smoke, back at 2:29"], ['2:19', "An ngồi vào quầy mì, 2:28 đứng dậy ~ An sits down at the noodle stall, gets up at 2:28"], ['2:22', "Một người mặc áo mưa xanh trùm đầu, ôm một ống dài, đi tới bưu điện ~ Somebody in a blue raincoat, hood up, walks to the post counter with a long tube"], ['2:27', "Người đó mua một tờ báo rồi lên toa 7 ~ The same person buys a newspaper and boards carriage 7"],
    ], note: "Không ai trao đồ cho ai. Ban đêm chỉ khách có vé được vào sân ga. ~ Nothing changes hands. At night only ticket holders are let on the platform." },
    buucuc: { k: 'phieu', t: "Phiếu gửi bưu điện ~ Post office slip", head: "BƯU ĐIỆN GA CỒN TRE ~ CON TRE STATION POST OFFICE", r: [
      ["Lúc ~ Time", '2:24'], ["Món gửi ~ Item", "Ống giấy dài 55 cm ~ Paper tube, 55 cm"], ["Người gửi ~ Sender", "Trần Văn Ba ~ Tran Van Ba"], ["Điện thoại ~ Phone", '09xx 717 270'], ["Nơi nhận ~ To", "Hộp thư 214, thành phố Nam Giang ~ Box 214, Nam Giang city"],
    ], big: ["Cước ~ Postage", "47.000 đ ~ 47,000 d"], note: "Khách mua ống giấy tại quầy, đeo khẩu trang, tự điền phiếu. Các số 7 viết có gạch ngang. ~ The customer bought the tube at the counter, wore a mask and filled in the slip by hand. The sevens are written with a bar." },
    hopthu: { k: 'thu', t: "Ai thuê hộp thư 214 ~ Who rents box 214", head: "BƯU ĐIỆN NAM GIANG ~ NAM GIANG POST OFFICE", p: [
      "Hộp thư 214 do xưởng phục chế của bảo tàng tỉnh thuê. Người ký nhận chìa khóa duy nhất: cô Bùi Ngọc Trâm. ~ Box 214 is rented by the restoration workshop of the provincial museum. Only one key was handed out, to Bui Ngoc Tram.",
      "Ống giấy từ Cồn Tre đang trên đường, mai mới tới. ~ The tube from Con Tre is on its way and arrives tomorrow.",
    ] },
    sophuche: { k: 'so', t: "Sổ xưởng phục chế ~ Book of the restoration workshop", cols: ["Tháng ~ Month", "Ghi chép của Trâm ~ Tram's entry"], rows: [
      ["Tháng 2 ~ February", "Nhận sắc phong Hà Lộc: 128 × 51 cm, 24 con dấu mây ~ Ha Loc scroll received: 128 × 51 cm, 24 cloud marks"], ["Tháng 5 ~ May", "Ống nước vỡ trong đêm, tủ số 7 ngập ~ A pipe burst in the night, cabinet 7 flooded"], ["Tháng 6 ~ June", "Đặt giấy dó mới, bột vàng, 3 tấm ~ Ordered new bark paper and gold powder, 3 sheets"], ["Tháng 12 ~ December", "Giao sắc phong Hà Lộc: 124 × 50 cm ~ Ha Loc scroll delivered: 124 × 50 cm"],
    ], note: "Các số 7 trong sổ đều viết có gạch ngang. ~ All the sevens in this book are written with a bar." },
    trac2: { k: 'thu', t: "Ông Trạc đưa sổ làng ~ Trac shows the village register", head: "SỔ ĐÌNH HÀ LỘC, NĂM 1938 ~ REGISTER OF HA LOC TEMPLE, 1938", p: [
      "Đạo sắc dài 128 phân, rộng 51 phân, nền vàng, 24 dấu mây, góc trái có vết cháy nhỏ. ~ The scroll is 128 centimetres long and 51 wide, on gold, with 24 cloud marks and a small burn in the left corner.",
      "Ông Trạc nói: tối qua tôi mừng quá nên không để ý. Đúng là không thấy vết cháy. Lễ tuần sau có thầy ở viện Hán Nôm về đọc sắc. Còn mấy người trên tàu thì làng tôi không quen ai. ~ Trac says: I was so happy last night that I did not look. It is true, there was no burn. Next week a scholar is coming to read the scroll at the festival. And nobody on this train has ever had anything to do with our village.",
    ] },
    phat: { k: 'phieu', t: "Biên lai phạt của cô Sang ~ Sang's receipt for a fine", head: "THANH TRA TÀU TN8 ~ INSPECTOR, TRAIN TN8", r: [
      ["Lập lúc ~ Written", "2:21 tới 2:30 ~ 2:21 to 2:30"], ["Tại ~ Where", "Toa 6 ~ Carriage 6"], ["Người bị phạt ~ Fined", "Nguyễn Thị Sang ~ Nguyen Thi Sang"], ["Lỗi ~ For", "Gửi ba giỏ gà trong toa khách ~ Three baskets of chickens in a passenger carriage"],
    ], big: ["Tiền phạt ~ Fine", "200.000 đ ~ 200,000 d"], note: "Người bị phạt cãi rất lâu. ~ The passenger argued for a long time." },
    hung2: { k: 'khai', t: "Hùng nói thật ~ Hung speaks plainly", who: 'hung', at: '9:00', p: [
      "Tôi nhìn là biết. Giấy dó trong ống còn trắng ở mép, bột vàng mới rắc. Đồ hai trăm năm không ai thấy như vậy. Bản chép, khéo, nhưng không đáng một đồng với dân sưu tập. ~ I saw it at once. The paper in that tube is still white at the edge, the gold was put on lately. A thing of two hundred years does not look like that. A copy, a clever one, and not worth a penny to a collector.",
      "Cô Trâm thấy tôi cười. Cả buổi tối cô ấy không nói thêm câu nào. ~ Tram saw me smile. She did not say another word all evening.",
    ] },
    tram2: { k: 'khai', t: "Trâm khai lại ~ Tram, second statement", who: 'tram', at: '10:10', p: [
      "Hộp thư đó... nhiều người biết số. Ai cũng ghi được. ~ That box... many people know the number. Anybody could have written it.",
      "Thôi được, tôi có xuống Cồn Tre một chút cho dễ thở. Tôi không nói vì sợ mấy anh nghi. ~ All right, I did get off at Con Tre for some air. I kept quiet because I was afraid that you would suspect me.",
    ] },
    chuviet: { k: 'bb', t: "Giám định chữ viết ~ Examination of the handwriting", p: [
      "So phiếu bưu điện với bản khai tay của năm người. Số 7 có gạch ngang, số 4 hở đầu và nét chữ B: trùng với cô Bùi Ngọc Trâm. ~ The post office slip was compared with the handwriting of all five. The barred seven, the open four and the letter B match Bui Ngoc Tram.",
    ] },
  },
  digs: [
    { v: 'hoi', t: 'hung', gives: ['hung2'], from: 1 },
    { v: 'hoi', t: 'trac', n: "Ông Trạc ~ Trac", gives: ['trac2'], from: 1 },
    { v: 'tra', t: 'bao', n: "Nơi phát hành báo Tin Sáng ~ Office of the Tin Sang", gives: ['giaobao'] },
    { v: 'tra', t: 'camera', n: "Camera sân ga Cồn Tre ~ Platform camera, Con Tre", gives: ['camera'], from: 1 },
    { v: 'tra', t: 'buu', n: "Bưu điện ga Cồn Tre ~ Station post office, Con Tre", gives: ['buucuc'], from: 1 },
    { v: 'tra', t: 'hop', n: "Hộp thư 214, Nam Giang ~ Box 214, Nam Giang", gives: ['hopthu'], after: 'buucuc' },
    { v: 'tra', t: 'baotang', n: "Xưởng phục chế của bảo tàng ~ Museum workshop", gives: ['sophuche'], from: 1 },
    { v: 'giam', t: 'chu', n: "Chữ viết trên phiếu bưu điện ~ Handwriting on the post slip", gives: ['chuviet'], after: 'buucuc' },
    { v: 'hoi', t: 'luc', gives: [], say: "Lực: áo mưa treo ở móc ngoài, sáng ra tôi thấy nó bị treo nhầm chỗ. ~ Luc: my raincoat hangs on the outer hook, and this morning it was in the wrong place.", from: 1 },
    { v: 'kham', t: 'buong', n: "Buồng 3 ~ Compartment 3", gives: [], say: "Dưới giường 3 có vỉ thuốc say tàu, chưa bóc viên nào. ~ Under berth 3 a strip of travel sickness tablets, not one of them used.", from: 1 },
    { v: 'kham', t: 'toi', n: "Đường ray hai bên ga Cồn Tre ~ The tracks near Con Tre", gives: [], say: "Không có gì ngoài vỏ mì và lon nước. ~ Nothing but noodle cups and cans." },
    { v: 'tra', t: 'daugia', n: "Giới buôn đồ cổ ~ The antiques trade", gives: [], say: "Không ai rao bán hay hỏi mua sắc phong nào trong tháng này. ~ Nobody has offered or asked for a royal scroll this month." },
    { v: 'tra', t: 'suoivang', n: "Ga Suối Vàng ~ Suoi Vang station", gives: [], say: "Đêm qua chỉ có hai công nhân lên tàu, không ai xuống. ~ Last night only two workmen got on there, and nobody got off." },
    { v: 'giam', t: 'ong', n: "Dấu tay trên ống ~ Fingerprints on the tube", gives: [], say: "Dấu tay của cả buồng, vì tối đó ai cũng cầm lên xem. ~ Everybody's fingerprints: they had all held it that evening." },
    { v: 'giam', t: 'ao', n: "Áo mưa xanh ~ The blue raincoat", gives: [], say: "Trong mũ có mùi dầu gội, không có sợi tóc nào. ~ The hood smells of shampoo. Not a single hair.", from: 1 },
    { v: 'kham', t: 'hang', n: "Toa hàng ~ The goods van", gives: [], say: "Niêm chì còn nguyên từ Nam Giang. ~ The seals from Nam Giang are unbroken.", from: 1 },
  ],
  clash: [
    { who: 'tram', docs: ['hopthu', 'chuviet', 'sophuche', 'hung2'], gives: ['tram2'] },
    { who: 'hung', docs: ['sophuche', 'trac2'], gives: ['hung2'] },
  ],
  end: [
    "Tháng 5, một ống nước vỡ trong bảo tàng làm hỏng đạo sắc phong thật. Trâm không dám báo. Cô đặt giấy dó mới, chép lại một bản, và giao cho làng một đạo sắc ngắn hơn bốn phân. ~ In May a burst pipe in the museum ruined the real scroll. Tram did not dare to say so. She ordered new paper, made a copy, and handed the village a scroll four centimetres too short.",
    "Tối trên tàu, Hùng nhìn bản chép và cười. Tuần sau lại có người của viện về đọc sắc. Trâm hiểu rằng chỉ còn cách cho nó biến mất. ~ On the train that evening Hung looked at the copy and smiled. And next week a scholar would come to read it. Tram saw only one way out: it had to disappear.",
    "Ở Cồn Tre, cô khoác áo mưa của tiếp viên, gửi đạo sắc về hộp thư của chính mình, mua tờ báo nhét vào ống cho có tiếng giấy. Tờ báo mới ra lò lúc 2:18 đã chỉ đúng cái ga cô nói mình không hề xuống. ~ At Con Tre she put on the attendant's raincoat, posted the scroll to her own box and bought a newspaper so that the tube would still rustle. That paper, delivered at 2:18, points to the very station where she claims not to have got off.",
  ],
  path: [['tra:bao'], ['tra:buu', 'tra:camera'], ['hoi:hung', 'hoi:trac', 'tra:hop', 'tra:baotang']],
};
