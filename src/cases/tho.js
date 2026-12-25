// Bữa Cơm Mừng Thọ: an old man sleeps for eighteen hours after his birthday meal; meanwhile his thumb has signed away a garden.
export default {
  day: "Sáng thứ Hai, cù lao An Lạc ~ Monday morning, An Lac island",
  people: [
    { id: 'hien', n: "Phan Thị Hiền ~ Phan Thi Hien", age: 52, r: "con gái cả, chăm cụ mỗi ngày ~ eldest daughter, looks after him every day" },
    { id: 'tan', n: "Phan Văn Tấn ~ Phan Van Tan", age: 48, r: "con trai, bán vật liệu xây dựng ~ son, sells building materials" },
    { id: 'hanh', n: "Lê Mỹ Hạnh ~ Le My Hanh", age: 45, r: "vợ Tấn, đứng quầy nhà thuốc ~ Tan's wife, works in a pharmacy" },
    { id: 'bao', n: "Phan Gia Bảo ~ Phan Gia Bao", age: 24, r: "con của Tấn và Hạnh, học luật ~ son of Tan and Hanh, studies law" },
    { id: 'liem', n: "Ngô Thanh Liêm ~ Ngo Thanh Liem", age: 39, r: "y tá trạm xá, đo huyết áp cho cụ ~ nurse, takes his blood pressure" },
  ],
  stages: [
    {
      order: [
        "Cụ Phan Văn Nhường, 80 tuổi, ngủ mê từ trưa Chủ nhật tới bảy giờ sáng nay (7:00). Bệnh viện tìm thấy thuốc ngủ trong người cụ. ~ Phan Van Nhuong, 80, slept from Sunday noon until seven this morning (7:00). The hospital found a sleeping drug in him.",
        "Thuốc nằm trong món nào? ~ What was the drug in?",
      ],
      ask: [{
        k: 'mon', q: "Thuốc ngủ nằm trong đâu? ~ What was the drug in?", ok: 'tra', opts: [
          ['ruou', "Rượu thuốc mời khách ~ The herb liquor for the guests", ['video', 'tan1'], "Cả bàn cùng uống một bình, không ai khác buồn ngủ. ~ The whole table drank from one jar and nobody else fell asleep."],
          ['canh', "Bát canh nhạt nấu riêng cho cụ ~ The saltless soup cooked for him alone", ['video', 'benhvien'], "Cụ ăn hết canh lúc 11:42, tới 12:10 còn đứng hát. Thuốc này ngấm sau 15 tới 30 phút. ~ He finished the soup at 11:42 and was still on his feet singing at 12:10. This drug works within 15 to 30 minutes."],
          ['tra', "Chén trà sen sau bữa ~ The cup of lotus tea after the meal"],
          ['ap', "Viên thuốc huyết áp buổi sáng ~ The blood pressure tablet in the morning", ['benhvien', 'hien1'], "Cụ uống thuốc lúc 6 giờ sáng (6:00), nếu có thuốc ngủ thì cụ đã ngủ trước khi khách tới. ~ He took it at six (6:00); with a sleeping drug in it he would have been asleep before the guests came."],
        ],
      }],
      proof: [['video', 'chen', 'benhvien']],
      hints: [
        "Giấy của bệnh viện có ghi thuốc ngấm sau bao lâu. ~ The hospital paper says how quickly the drug works.",
        "Trong đoạn phim, cụ ngáp lần đầu lúc mấy giờ? Tính ngược lại. ~ When does he yawn for the first time in the video? Count back from there.",
      ],
      gives: ['trinhbao', 'benhvien', 'video', 'hien1', 'tan1', 'hanh1', 'bao1', 'liem1', 'sodo'],
    },
    {
      order: [
        "Sáng nay phòng đất đai huyện nhận một tờ giấy: cụ Nhường tặng mảnh vườn năm công cho con trai, có dấu ngón cái của cụ. Cụ nói chưa hề lăn tay tờ nào. ~ This morning the land office received a deed: old Nhuong gives five cong of garden to his son, with the print of his thumb. He says he never put his thumb on anything.",
        "Dấu tay được lăn lúc nào? ~ When was the print taken?",
      ],
      ask: [{
        k: 'luc', q: "Dấu tay được lăn lúc nào? ~ When was the print taken?", ok: 'giua', opts: [
          ['truoc', "Trước bữa cơm ~ Before the meal", ['liem2'], "Lúc 13:30 y tá kẹp máy vào ngón cái phải của cụ, ngón tay sạch. ~ At 13:30 the nurse put his clip on the right thumb, and it was clean."],
          ['dau', "Từ 12:45 tới 13:30 ~ Between 12:45 and 13:30", ['liem2'], "Lúc 13:30 ngón cái của cụ còn sạch. ~ At 13:30 the thumb was still clean."],
          ['giua', "Từ 13:30 tới 14:10 ~ Between 13:30 and 14:10"],
          ['toi', "Buổi tối, lúc khách đã về ~ In the evening, after the guests had left", ['hien2'], "Lúc 14:10 chị Hiền lau tay cho cha đã thấy vết đỏ trên ngón cái. ~ At 14:10 Hien wiped her father's hands and there was red on the thumb already."],
        ],
      }],
      proof: [['hien2', 'liem2']],
      hints: [
        "Trong lúc cụ ngủ, ai đã chạm vào tay cụ? Hỏi lại từng người. ~ Who touched his hands while he slept? Ask them again.",
        "Y tá kẹp máy đo vào ngón nào? ~ On which finger did the nurse put his clip?",
      ],
      gives: ['giay'],
    },
    {
      order: [
        "Từ 13:30 tới 14:10, một người vào phòng cụ với hộp mực đỏ. Cả nhà ai cũng nói mình ở chỗ khác. ~ Between 13:30 and 14:10 somebody went into his room with a red ink pad. Everybody in the house says they were somewhere else.",
        "Cho tôi tên người, lý do, và chỗ lấy thuốc ngủ. Kèm một tờ bác lời khai của người đó và một tờ cho thấy lý do. ~ Give me a name, a reason, and where the drug came from. Attach one paper that breaks this person's story and one that shows the reason.",
      ],
      ask: [
        {
          k: 'ai', q: "Ai làm? ~ Who did it?", who: true, ok: 'hanh', not: {
            hien: [['bao2', 'tuthuoc'], "Rửa chén sau nhà với hai thím hàng xóm tới 14:10, và thuốc ngủ của chị còn đủ viên. ~ She washed up behind the house with two neighbours until 14:10, and none of her own sleeping tablets is missing."],
            tan: [['anhvong'], "Say, ngủ trên võng trước sân, ảnh chụp lúc 13:45 và 14:05 đều thấy. ~ Drunk and asleep in the hammock in the front yard, as photos at 13:45 and 14:05 show."],
            bao: [['pha'], "Đưa ông Tư ra phà lúc 13:35, vé phà về in lúc 14:12. ~ He took an uncle to the ferry at 13:35; his ticket back was printed at 14:12."],
            liem: [['liem2'], "Rời nhà lúc 13:35, ký sổ trực ở trạm xá lúc 13:50. ~ He left at 13:35 and signed in at the clinic at 13:50."],
          },
        },
        {
          k: 'sao', q: "Vì sao? ~ Why?", ok: 'coc', opts: [
            ['no', "Lấy vườn trả nợ ngân hàng cho Tấn ~ To pay Tan's bank loan with the garden", ['nganhang'], "Tấn đã trả hết nợ từ tháng trước. ~ Tan paid the loan off last month."],
            ['coc', "Lỡ nhận cọc bán vườn, sắp phải đền gấp đôi ~ A deposit had been taken for the garden and would have to be paid back double"],
            ['chia', "Giận cha chia đất không đều ~ Anger at how the land was shared out", ['giay', 'hien2'], "Người thấy thiệt là chị Hiền, mà tờ giấy lại không cho chị gì cả. ~ The one who felt cheated is Hien, and the deed gives her nothing."],
            ['giu', "Giữ vườn khỏi bị bán ra ngoài ~ To keep the garden in the family", ['hopdong'], "Mảnh vườn đã hẹn bán cho người ngoài. ~ The garden had already been promised to an outsider."],
          ],
        },
        {
          k: 'thuoc', q: "Thuốc ngủ ở đâu ra? ~ Where did the drug come from?", ok: 'quay', opts: [
            ['hop', "Hộp thuốc của Hiền ~ Hien's box of tablets", ['tuthuoc'], "Toa mười viên, uống sáu đêm, còn đủ bốn viên. ~ Ten were prescribed, six nights taken, four are left."],
            ['quay', "Quầy thuốc nơi Hạnh làm ~ The pharmacy where Hanh works"],
            ['tram', "Tủ thuốc trạm xá ~ The clinic's cabinet", ['liem2'], "Trạm xá không có loại này. ~ The clinic does not stock it."],
          ],
        },
      ],
      proof: [['da', 'hanh2'], ['hopdong']],
      hints: [
        "Hạnh nói đi mua nước đá tới 14:15. Tiệm nước đá có máy tính tiền ghi giờ. ~ Hanh says that she was out buying ice until 14:15. The ice shop has a till with a clock.",
        "Có người trong nhà nhờ Bảo in giấy. Hỏi lại cậu ấy sau khi đã thấy tờ giấy tặng vườn. ~ Somebody in the family had Bao print a form. Ask him again now that you have seen the deed.",
        "Giấy tặng vườn cho Tấn, nhưng Tấn có cần đất không? Khám xe của hai vợ chồng. ~ The deed is in Tan's favour, but did he need land? Search the couple's car.",
      ],
      gives: ['anhvong'],
    },
  ],
  docs: {
    trinhbao: { k: 'thu', t: "Đơn trình báo của cụ Nhường ~ Old Nhuong's report to the police", head: "ĐƠN TRÌNH BÁO ~ REPORT", p: [
      "Trưa Chủ nhật con cháu làm tiệc mừng thọ tôi. Ăn xong, uống chén trà, tôi díp mắt lại. Mở mắt ra đã là bảy giờ sáng thứ Hai (7:00). ~ On Sunday my family gave a feast for my eightieth birthday. After the meal I drank a cup of tea and my eyes fell shut. When I opened them it was seven on Monday morning (7:00).",
      "Tôi già nhưng chưa bao giờ ngủ như vậy. Bữa nay đầu óc còn quay. Tôi xin công an coi giùm ai cho tôi uống thứ gì. ~ I am old, but I never slept like that. My head is still spinning. Please find out who gave me what.",
    ], sign: "Phan Văn Nhường ~ Phan Van Nhuong" },
    benhvien: { k: 'bb', t: "Phiếu xét nghiệm ~ Hospital test", p: [
      "Trong máu có thuốc ngủ loại kê toa, gấp ba liều người thường. ~ The blood contains a prescription sleeping drug, three times the normal dose.",
      "Thuốc tan nhanh, không màu, vị hơi đắng. Người lớn tuổi bắt đầu buồn ngủ sau 15 tới 30 phút. ~ It dissolves quickly, has no colour and tastes a little bitter. Old people grow sleepy within 15 to 30 minutes.",
      "Tính mạng không nguy hiểm. ~ No danger to life.",
    ] },
    video: { k: 'so', t: "Đoạn phim Bảo quay bữa tiệc ~ The video Bao took at the feast", cols: ["Lúc ~ Time", "Thấy gì ~ What it shows"], rows: [
      ['11:30', "Cả bàn nâng ly rượu thuốc, rót chung một bình ~ The whole table raises its glasses, filled from one jar"],
      ['11:42', "Cụ húp hết bát canh nhạt, khen con gái nấu ngon ~ The old man finishes his saltless soup and praises his daughter's cooking"],
      ['12:10', "Cụ đứng lên hát một câu vọng cổ, mọi người vỗ tay ~ He gets up and sings an old song, everybody claps"],
      ['12:18', "Hạnh bưng khay trà sen lên, cụ uống bằng chén sứt quen dùng ~ Hanh brings the lotus tea; he drinks from the chipped cup he always uses"],
      ['12:36', "Cụ ngáp, dụi mắt ~ He yawns and rubs his eyes"],
      ['12:44', "Hiền và Liêm dìu cụ vào phòng ~ Hien and Liem help him to his room"],
    ] },
    hien1: { k: 'khai', t: "Lời khai chị Hiền ~ Statement of Hien", who: 'hien', at: '9:00', p: [
      "Cha tôi uống viên huyết áp lúc sáu giờ sáng (6:00) như mọi ngày. Canh của cha tôi nấu riêng, không muối. ~ My father took his blood pressure tablet at six (6:00) as always. I cook his soup apart, without salt.",
      "Mười hai giờ rưỡi (12:30) cha than buồn ngủ, tôi với chú Liêm dìu vô phòng. Rồi tôi ra sau nhà rửa chén với hai thím hàng xóm. ~ Around half past twelve (12:30) he said he was sleepy, and Liem and I took him to his room. Then I went behind the house to wash up with two neighbours.",
      "Tôi có toa thuốc ngủ, tôi mất ngủ từ hồi mẹ mất. Tôi nói trước cho khỏi nghi. ~ I do have sleeping tablets on prescription, I sleep badly since my mother died. I would rather tell you myself.",
    ] },
    tan1: { k: 'khai', t: "Lời khai anh Tấn ~ Statement of Tan", who: 'tan', at: '9:20', p: [
      "Tôi uống rượu thuốc với mấy chú tới hơn một giờ (13:00), say quá ra võng nằm. Cả bàn uống chung một bình, có ai sao đâu. ~ I drank herb liquor with my uncles until after one (13:00), then lay down in the hammock, quite drunk. We all drank from the same jar and nobody was the worse for it.",
      "Tôi có vay ngân hàng làm ăn, cái đó cả nhà biết. Nhưng nói tôi hại cha tôi thì không. ~ I did borrow from the bank for my business, the whole family knows. But do not say that I would harm my father.",
    ] },
    hanh1: { k: 'khai', t: "Lời khai chị Hạnh ~ Statement of Hanh", who: 'hanh', at: '9:45', p: [
      "Trà tôi pha một ấm, rót chung cho mọi người. Chén của cha thì để sẵn trên khay từ trước, ai đi ngang cũng đụng được. ~ I made one pot of tea and poured for everybody. My father-in-law's cup had been standing on the tray for a while, anybody passing by could have touched it.",
      "Hơn một giờ (13:00) tôi chạy ra đầu cầu mua nước đá, xe hư dọc đường nên hai giờ mười lăm chiều (14:15) mới về tới. ~ After one (13:00) I went to the bridge to buy ice. My motorbike broke down and I did not get back until a quarter past two in the afternoon (14:15).",
      "Chị Hiền có thuốc ngủ đó. Tôi không có ý gì, tôi chỉ nói vậy thôi. ~ Hien has sleeping tablets, you know. I am not saying anything, I just mention it.",
    ] },
    bao1: { k: 'khai', t: "Lời khai Bảo ~ Statement of Bao", who: 'bao', at: '10:05', p: [
      "Con quay phim cho ông nội làm kỷ niệm. Tầm một giờ rưỡi (13:30) con chở ông Tư ra phà, đợi phà hơi lâu. ~ I filmed the feast as a keepsake for my grandfather. Around half past one (13:30) I drove my great-uncle to the ferry, and we had to wait a while.",
      "Lúc con đi, ba con ngủ ngoài võng, cô Hai với hai thím rửa chén. Mẹ con thì con không thấy. ~ When I left, my father was asleep in the hammock and my aunt was washing up with two neighbours. I did not see my mother.",
    ] },
    liem1: { k: 'khai', t: "Lời khai anh Liêm ~ Statement of Liem", who: 'liem', at: '10:20', p: [
      "Tôi được mời ăn tiệc. Cụ buồn ngủ, tôi nghĩ cụ mệt. Trước khi về tôi có vô đo huyết áp, số bình thường. ~ I was a guest at the feast. The old man was sleepy, I thought he was tired. Before leaving I took his blood pressure; it was normal.",
      "Đáng lẽ tôi phải nghi. Tôi có lỗi chỗ đó. ~ I should have been suspicious. That was my mistake.",
    ] },
    sodo: { k: 'plan', t: "Sơ đồ nhà cụ Nhường ~ Plan of the house", b: [[4, 34, 26, 30, "Phòng cụ ~ His room"], [30, 34, 36, 30, "Nhà trên, bàn tiệc ~ Hall, the feast"], [66, 34, 30, 30, "Bếp ~ Kitchen"], [4, 8, 62, 26, "Sân trước ~ Front yard"], [66, 8, 30, 26, "Sàn nước ~ Washing place"]], pts: [[14, 18, "võng ~ hammock"], [8, 62, "cửa hông ~ side door"], [58, 12, "cổng ~ gate"]], p: ["Phòng cụ có cửa hông mở ra vườn. Từ sàn nước và từ võng đều không thấy cửa này. ~ His room has a side door to the garden. It cannot be seen from the washing place or from the hammock."] },
    giay: { k: 'thu', t: "Giấy tặng cho đất ~ Deed of gift", head: "GIẤY TẶNG CHO QUYỀN SỬ DỤNG ĐẤT ~ DEED OF GIFT", p: [
      "Tôi là Phan Văn Nhường, tự nguyện tặng con trai Phan Văn Tấn mảnh vườn năm công ở ấp Giữa. ~ I, Phan Van Nhuong, freely give my son Phan Van Tan the garden of five cong in Giua hamlet.",
      "Làm tại nhà, ngày Chủ nhật. Bên tặng lăn ngón cái phải. ~ Done at home, on Sunday. The giver signs with his right thumb.",
      "Người làm chứng: chữ ký không đọc được. ~ Witness: a signature nobody can read.",
    ], sign: "(dấu ngón tay đỏ) ~ (a red thumbprint)" },
    hien2: { k: 'khai', t: "Chị Hiền nhớ lại ~ Hien remembers", who: 'hien', at: '13:00', p: [
      "Rửa chén xong tôi vô thăm cha, đồng hồ trên vách chỉ 2 giờ 10 (14:10). Tôi lau mặt lau tay cho cha thì thấy ngón cái phải dính đỏ. Tôi tưởng cha dính phẩm bánh. ~ When the washing-up was done I looked in on my father; the clock on the wall said ten past two (14:10). I wiped his face and hands and saw red on his right thumb. I took it for food colouring from the cakes.",
      "Vườn thì cha nói sau này chia đều. Tôi có buồn vì tôi chăm cha mà cha đâu nhắc, nhưng buồn vậy thôi. ~ He always said that the garden would be shared equally. It did hurt me that he never mentioned my looking after him, but that is all.",
    ] },
    liem2: { k: 'so', t: "Sổ đo của y tá Liêm ~ Liem's record book", cols: ["Lúc ~ Time", "Ghi chép ~ Entry"], rows: [
      ['13:30', "Cụ Nhường ngủ say. Huyết áp 120/70 ~ Old Nhuong fast asleep. Pressure 120/70"], ['13:31', "Kẹp máy đo oxy ngón cái phải, 97%. Ngón tay sạch, đọc tốt ~ Oxygen clip on the right thumb, 97%. Finger clean, good reading"], ['13:35', "Rời nhà cụ ~ Left the house"], ['13:50', "Ký sổ trực trạm xá, chị Mười trực cùng ~ Signed in at the clinic, with nurse Muoi"],
    ], note: "Trạm xá chỉ có thuốc hạ sốt, huyết áp và sát trùng, không có thuốc ngủ. ~ The clinic only stocks fever and blood pressure medicine and antiseptics, no sleeping drugs." },
    bao2: { k: 'khai', t: "Bảo kể thêm ~ Bao, second statement", who: 'bao', at: '14:30', p: [
      "Tuần rồi mẹ nhờ con tải mẫu giấy tặng cho đất, in ra hai bản. Mẹ nói cho người quen. Con đâu có nghĩ gì. ~ Last week my mother asked me to download a form for a gift of land and print two copies. She said it was for a friend. I thought nothing of it.",
      "Lúc con quay về thì gặp hai thím hàng xóm ở đầu ngõ. Hai thím nói rửa chén với cô Hai không rời nhau, tới hai giờ mười (14:10) cô vô thăm ông nội thì hai thím mới về. ~ On my way back I met the two neighbours at the end of the lane. They said they had washed up side by side with my aunt until ten past two (14:10), when she went in to look after my grandfather.",
    ] },
    chen: { k: 'bb', t: "Giám định chén và bát ~ Test of the cup and the bowl", p: [
      "Chén trà sứt miệng của cụ: có cặn thuốc ngủ, cùng loại trong máu. ~ The chipped tea cup: traces of the sleeping drug, the same as in the blood.",
      "Bát canh nhạt, bình rượu thuốc, ấm trà chung: không có gì. ~ The soup bowl, the jar of liquor and the teapot: nothing.",
    ] },
    da: { k: 'phieu', t: "Hóa đơn tiệm nước đá ~ Receipt of the ice shop", head: "NƯỚC ĐÁ ĐẦU CẦU ~ BRIDGE ICE", r: [
      ["Ngày ~ Date", "Chủ nhật ~ Sunday"], ["In lúc ~ Printed", '13:12'], ["Hàng ~ Goods", "2 bao đá ~ 2 bags of ice"], ["Khách ~ Customer", "chị Hạnh, xe máy ~ Hanh, by motorbike"],
    ], big: ["Tiền ~ Total", "30.000 đ ~ 30,000 d"], note: "Chủ tiệm: chị ấy chạy đi liền, xe nổ ngon lành. Từ đây về nhà cụ mười phút. ~ The owner: she drove off at once, nothing wrong with the bike. It is ten minutes to the old man's house." },
    hanh2: { k: 'khai', t: "Chị Hạnh khai lại ~ Hanh, second statement", who: 'hanh', at: '15:20', p: [
      "Thì... tôi về sớm hơn. Tôi vô cửa hông cho mát rồi ngồi nghỉ trong bếp, không ai thấy. ~ Well, I did come back earlier. I went in by the side door where it is cool and sat in the kitchen. Nobody saw me.",
      "Mấy người hỏi hoài. Cha già rồi, vườn trước sau gì cũng về tay chồng tôi, sớm hay muộn vài năm thôi mà. ~ You keep asking. My father-in-law is old, the garden comes to my husband one day anyway, what do a few years matter.",
    ] },
    hopdong: { k: 'thu', t: "Giấy nhận cọc ~ Receipt for a deposit", head: "GIẤY NHẬN CỌC ~ DEPOSIT", p: [
      "Bà Lê Mỹ Hạnh nhận của công ty du lịch vườn 300 triệu đồng tiền cọc, hứa bán mảnh vườn năm công ở ấp Giữa. ~ Le My Hanh has received 300 million dong from a garden tourism company as a deposit on the garden of five cong in Giua hamlet.",
      "Tới cuối tháng này phải có giấy đất đứng tên ông Phan Văn Tấn. Nếu không, bà Hạnh đền gấp đôi. ~ By the end of this month the land must be in the name of Phan Van Tan. If not, she pays back double.",
      "Kẹp bên trong là một mảnh giấy nhớ: đừng cho anh Tấn biết. ~ A note is clipped to it: do not let Tan know.",
    ], sign: "Lê Mỹ Hạnh ~ Le My Hanh" },
    nganhang: { k: 'thu', t: "Thư ngân hàng gửi Tấn ~ A letter from Tan's bank", head: "XÁC NHẬN TẤT TOÁN ~ LOAN CLOSED", p: [
      "Ngân hàng xác nhận ông Phan Văn Tấn đã trả hết khoản vay 450 triệu đồng vào ngày 28 tháng trước. Dư nợ: 0. ~ The bank confirms that Phan Van Tan paid off his loan of 450 million dong on the 28th of last month. Balance: 0.",
    ] },
    tuthuoc: { k: 'bb', t: "Khám bếp và phòng chị Hiền ~ Search of the kitchen and Hien's room", p: [
      "Hộp thuốc ngủ của chị Hiền: toa kê mười viên cách đây sáu đêm, mỗi đêm một viên. Trong hộp còn bốn viên. ~ Hien's sleeping tablets: ten prescribed six nights ago, one a night. Four are left in the box.",
      "Thùng rác bếp có hai tờ khăn ướt dính mực dấu đỏ. ~ In the kitchen bin: two wet wipes with red stamp ink on them.",
    ] },
    kho: { k: 'so', t: "Sổ kho nhà thuốc ~ Stock book of the pharmacy", cols: ["Ngày ~ Day", "Ghi chép ~ Entry", "Người ghi ~ By"], rows: [
      ["Thứ Tư ~ Wednesday", "Nhập thuốc ngủ, 20 vỉ ~ Sleeping tablets in, 20 strips", "Chủ tiệm ~ Owner"], ["Thứ Sáu ~ Friday", "Hủy 1 vỉ thuốc ngủ, lý do: rách vỉ ~ 1 strip of sleeping tablets written off, torn", "Hạnh ~ Hanh"], ["Thứ Bảy ~ Saturday", "Kiểm kho, còn 19 vỉ, không thấy vỉ rách đâu ~ Stock check: 19 strips, the torn one is nowhere", "Chủ tiệm ~ Owner"],
    ] },
    pha: { k: 'phieu', t: "Vé phà của Bảo ~ Bao's ferry ticket", head: "BẾN PHÀ AN LẠC ~ AN LAC FERRY", r: [
      ["Chuyến đi ~ Out", "13:48, xe máy, 2 người ~ 13:48, motorbike, 2 people"], ["Chuyến về ~ Back", "14:12, xe máy, 1 người ~ 14:12, motorbike, 1 person"], ["Tên ~ Name", "Phan Gia Bảo ~ Phan Gia Bao"],
    ], big: ["Tiền ~ Total", "22.000 đ ~ 22,000 d"] },
    anhvong: { k: 'anh', t: "Ảnh chụp ngoài sân ~ Photos from the yard", pic: 'vong', p: ["Một đứa cháu nghịch điện thoại, chụp anh Tấn ngủ há miệng trên võng: tấm đầu lúc 13:45, tấm cuối lúc 14:05, anh vẫn nằm y nguyên. ~ A child playing with a phone took pictures of Tan asleep in the hammock with his mouth open: the first at 13:45, the last at 14:05, and he has not moved."] },
  },
  digs: [
    { v: 'hoi', t: 'hien', gives: ['hien2'] },
    { v: 'hoi', t: 'liem', gives: ['liem2'] },
    { v: 'hoi', t: 'bao', gives: ['bao2'], after: 'giay' },
    { v: 'kham', t: 'bep', n: "Bếp và phòng chị Hiền ~ Kitchen and Hien's room", gives: ['tuthuoc'] },
    { v: 'kham', t: 'xe', n: "Xe của vợ chồng Tấn ~ The couple's car", gives: ['hopdong', 'nganhang'], from: 1 },
    { v: 'tra', t: 'da', n: "Tiệm nước đá đầu cầu ~ Ice shop at the bridge", gives: ['da'] },
    { v: 'tra', t: 'pha', n: "Bến phà ~ Ferry", gives: ['pha'] },
    { v: 'tra', t: 'kho', n: "Nhà thuốc nơi Hạnh làm ~ Hanh's pharmacy", gives: ['kho'] },
    { v: 'giam', t: 'chen', n: "Chén, bát, bình trên bàn tiệc ~ Cups and bowls of the feast", gives: ['chen'] },
    { v: 'kham', t: 'vuon', n: "Mảnh vườn ấp Giữa ~ The garden in Giua hamlet", gives: [], say: "Có người mới cắm cọc đo đất ở bốn góc. ~ Somebody has lately put surveyor's pegs in the four corners.", from: 1 },
    { v: 'tra', t: 'lang', n: "Sổ khám bệnh của cụ ~ The old man's medical record", gives: [], say: "Cụ khỏe, chỉ có huyết áp hơi cao. Chưa bao giờ được kê thuốc ngủ. ~ He is in good health but for his blood pressure. He was never given sleeping tablets." },
    { v: 'tra', t: 'khach', n: "Khách dự tiệc ~ The other guests", gives: [], say: "Mười hai người, ai về nhà cũng khỏe. Không ai để ý người bưng trà. ~ Twelve people, all well when they got home. Nobody paid attention to who served the tea." },
    { v: 'giam', t: 'muc', n: "Mực đỏ trên tờ giấy ~ The red ink on the deed", gives: [], say: "Mực dấu loại thường, chưa khô quá một ngày. Khăn ướt lau được, nên trong nhà phải còn vết. ~ Common stamp ink, less than a day old. It comes off with a wet wipe, so there should be traces in the house.", from: 1 },
    { v: 'kham', t: 'phongcu', n: "Phòng của cụ Nhường ~ The old man's room", gives: [], say: "Cửa hông gài hờ, bản lề mới tra dầu. Trên chiếu có một vệt đỏ nhỏ. ~ The side door is only on the latch and its hinges were oiled lately. A small red smear on the mat." },
  ],
  clash: [
    { who: 'hanh', docs: ['da'], gives: ['hanh2'] },
    { who: 'bao', docs: ['giay'], gives: ['bao2'], from: 1 },
  ],
  end: [
    "Hạnh giấu chồng nhận 300 triệu tiền cọc bán mảnh vườn của cha chồng. Cuối tháng không có giấy đất thì phải đền gấp đôi, mà cụ Nhường thì nhất định không bán. ~ Behind her husband's back Hanh had taken a deposit of 300 million on her father-in-law's garden. Without the title by the end of the month she would owe double, and the old man would never sell.",
    "Chị khai hủy một vỉ thuốc ngủ ở nhà thuốc, nghiền ra bỏ vào chén sứt mà chỉ mình cụ dùng. Mua nước đá xong lúc 13:12, chị về ngay, vào bằng cửa hông, lăn ngón tay cụ lên tờ giấy con trai mình in giùm. ~ She wrote off a strip of sleeping tablets at the pharmacy and crushed them into the chipped cup nobody else used. After buying ice at 13:12 she came straight back, went in by the side door, and pressed his thumb on the form her own son had printed for her.",
    "Lúc 13:31 ngón tay cụ còn sạch, 14:10 đã dính đỏ. Bốn mươi phút đó, chỉ mình Hạnh không có ai làm chứng, và tờ hóa đơn nước đá cho thấy chị nói dối. ~ At 13:31 his thumb was clean, at 14:10 it was red. For those forty minutes Hanh alone has no witness, and the receipt for the ice shows that she lied.",
  ],
  path: [[], ['hoi:hien', 'hoi:liem'], ['hoi:bao', 'tra:da', 'tra:pha', 'kham:xe', 'kham:bep', 'tra:kho']],
};
