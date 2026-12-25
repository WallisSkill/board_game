// Ngọn Hải Đăng Tắt: a lighthouse goes dark for forty-two minutes in the fog, and a trawler runs on the reef.
export default {
  day: "Đảo Hòn Én, sáng 15 tháng 11 ~ Hon En island, morning of 15 November",
  people: [
    { id: 'thuan', n: "Đoàn Văn Thuận ~ Doan Van Thuan", age: 55, r: "trưởng trạm hải đăng ~ head of the lighthouse" },
    { id: 'dong', n: "Lý Hải Đông ~ Ly Hai Dong", age: 34, r: "gác đèn ca đêm ~ keeper on the night watch" },
    { id: 'man', n: "Tô Thị Mận ~ To Thi Man", age: 40, r: "nấu ăn cho trạm ~ cook at the station" },
    { id: 'dung', n: "Kiều Anh Dũng ~ Kieu Anh Dung", age: 45, r: "chủ bè cá ngoài vịnh ~ owns the fish farm in the bay" },
    { id: 'viet', n: "Phùng Quốc Việt ~ Phung Quoc Viet", age: 30, r: "kỹ sư đo sóng, ở nhờ trạm ~ wave engineer, a guest at the station" },
  ],
  stages: [
    {
      order: [
        "Đêm qua đèn biển Hòn Én tắt từ 1:10 tới 1:52. Trong sương mù, tàu cá Hai Thành đâm vào bãi cạn. Ba người bị thương, tàu hư phải bỏ. ~ Last night the light of Hon En was out from 1:10 to 1:52. In the fog the trawler Hai Thanh ran on the reef. Three men are hurt, the boat is lost.",
        "Tai nạn máy móc, hay có người làm? Vì sao đèn tắt? ~ A fault, or somebody's doing? Why did the light go out?",
      ],
      ask: [{
        k: 'sao', q: "Vì sao đèn tắt? ~ Why did the light go out?", ok: 'tay', opts: [
          ['bong', "Cháy bóng đèn ~ The lamp burnt out", ['phongden'], "Bóng vẫn là bóng cũ, thay từ tháng 8, đang sáng tốt. ~ It is still the old lamp, fitted in August, and it burns well."],
          ['may', "Máy phát hết dầu ~ The generator ran out of fuel", ['nhatkymay'], "Máy phát chạy suốt đêm, không ngắt phút nào. ~ The generator ran all night without a break."],
          ['chap', "Chập điện, cầu dao tự nhảy ~ A short circuit, the breaker tripped", ['caudao'], "Cầu dao tự nhảy thì cần gạt nằm ở giữa. Đêm qua nó được gạt hẳn xuống bằng tay. ~ When a breaker trips by itself its lever stops halfway. Last night it had been pushed all the way down by hand."],
          ['tay', "Có người gạt cầu dao ~ Somebody pulled a breaker"],
        ],
      }],
      proof: [['caudao']],
      hints: [
        "Máy phát chạy suốt đêm và bóng đèn còn tốt. Vậy điện bị chặn ở giữa. ~ The generator ran all night and the lamp is good. So the current was stopped in between.",
        "Cầu dao tự nhảy và cầu dao bị gạt tay để lại dấu khác nhau. Đưa đi giám định. ~ A breaker that trips and one that is pulled look different afterwards. Have it examined.",
      ],
      gives: ['bienban', 'nhatkymay', 'vhf', 'thuan1', 'dong1', 'man1', 'dung1', 'viet1', 'sododien'],
    },
    {
      order: [
        "Trạm có bốn chỗ ngắt được điện của đèn. Tôi cần biết đúng chỗ nào để biết kẻ đó đã đứng ở đâu. ~ There are four places on this station where the lamp can be cut off. I need to know which one, so that I know where that person stood.",
        "Coi thử cái gì tắt cùng lúc với đèn, cái gì vẫn chạy. ~ See what went out together with the lamp, and what kept running.",
      ],
      ask: [{
        k: 'cho', q: "Cầu dao nào bị gạt? ~ Which breaker was pulled?", ok: 'kho', opts: [
          ['thap', "Cầu dao trên đỉnh tháp ~ The one at the top of the tower", ['phao', 'vhf'], "Cầu dao đó chỉ ngắt riêng bóng đèn, mà trạm thu phao sóng cũng tắt theo. ~ That one only cuts the lamp, but the receiver of the wave buoy went off as well."],
          ['kho', "Tủ điện ở kho dầu ~ The box in the fuel store"],
          ['bep', "Tủ điện nhà bếp ~ The box in the kitchen", ['man2'], "Tủ này nối với tủ đông, mà tủ đông chạy suốt đêm. ~ That one also feeds the freezer, and the freezer ran all night."],
          ['tong', "Cầu dao tổng ở nhà máy phát ~ The main switch beside the generator", ['vhf', 'man2'], "Gạt cầu dao tổng thì máy bộ đàm và tủ đông cũng phải tắt. ~ The main switch would have silenced the radio and the freezer too."],
        ],
      }],
      proof: [['phao', 'sododien']],
      hints: [
        "Đặt sơ đồ điện cạnh nhật ký của phao đo sóng. ~ Lay the wiring plan beside the log of the wave buoy.",
        "Bộ đàm trên tháp có tắt không? Tủ đông trong bếp có tắt không? ~ Did the radio in the tower go off? Did the freezer in the kitchen?",
      ],
      gives: ['phao'],
    },
    {
      order: [
        "Kẻ đó đứng trong kho dầu lúc 1:10, và một lần nữa lúc 1:52. Kho dầu nằm sát cầu tàu. ~ That person stood in the fuel store at 1:10 and again at 1:52. The store is right beside the jetty.",
        "Ai, và vì sao cần bóng tối bốn mươi phút? Kèm một tờ bác lời khai của người đó, một tờ cho thấy lý do. ~ Who, and why did they need forty minutes of darkness? Attach one paper that breaks this person's story and one that shows the reason.",
      ],
      ask: [
        {
          k: 'ai', q: "Ai gạt cầu dao? ~ Who pulled the breaker?", who: true, ok: 'thuan', not: {
            dong: [['vhf'], "Nói bộ đàm từ đỉnh tháp với đài duyên hải liên tục từ 1:11 tới 1:55. ~ He was on the radio at the top of the tower, talking to the coast station from 1:11 to 1:55."],
            man: [['man2'], "Gọi hình cho bác sĩ vì con sốt, từ 1:02 tới 1:47, bác sĩ xác nhận. ~ Her child had a fever and she was on a video call with a doctor from 1:02 to 1:47, as he confirms."],
            dung: [['thuytrieu'], "0:35 còn trả lời bộ đàm trên bè, mà nước ròng tới 2:20, ghe từ bè cá không vào được đảo. ~ At 0:35 he answered the radio on his raft, and until 2:20 the tide was too low for his boat to reach the island."],
            viet: [['viet2'], "Nhắn tin với phòng thí nghiệm suốt từ 1:05 tới 1:50, cách nhau không quá ba phút. ~ He was exchanging messages with his laboratory from 1:05 to 1:50, never more than three minutes apart."],
          },
        },
        {
          k: 'visao', q: "Vì sao? ~ Why?", ok: 'dau', opts: [
            ['luoi', "Trả thù chủ tàu Hai Thành ~ Revenge on the owner of the trawler", ['bienphong', 'thuytrieu'], "Tàu Hai Thành đổi đường vì sương mù, không ai trên đảo biết trước nó sẽ đi ngang. ~ The Hai Thanh changed course because of the fog; nobody on the island could know that it would pass."],
            ['dau', "Giấu chiếc ghe tới lấy dầu ăn cắp của trạm ~ To hide a boat that came for fuel stolen from the station"],
            ['dong', "Muốn trạm bị thay bằng đèn tự động ~ To have the station replaced by an automatic light", ['viet2'], "Đề án đèn tự động đã bị bác từ tháng 9. ~ The plan for an automatic light was turned down in September."],
            ['ngu', "Che việc ngủ quên trong ca trực ~ To cover up having slept on watch", ['vhf'], "Người trực đêm thức và nói bộ đàm suốt. ~ The keeper on watch was awake and on the radio."],
          ],
        },
      ],
      proof: [['ung', 'thuan2', 'suachua'], ['bienphong', 'khodau']],
      hints: [
        "Sổ dầu và que đo dầu trong bồn có khớp nhau không? Khám kho dầu. ~ Do the fuel book and the dipstick agree? Search the fuel store.",
        "Đêm qua biên phòng có giữ một chiếc ghe lạ không? ~ Did the border guard stop a strange boat last night?",
        "Có người nói bị sốt, nằm trong phòng cả đêm. Đôi ủng của người đó nói gì? ~ Somebody says he lay in his room with a fever all night. What do his boots say?",
      ],
      gives: ['thuytrieu'],
    },
  ],
  docs: {
    bienban: { k: 'bb', t: "Biên bản tai nạn ~ Report of the accident", p: [
      "Tàu Hai Thành về bến trong sương, tầm nhìn dưới trăm mét. Thuyền trưởng nhìn đèn Hòn Én mà lái, đèn mất lúc 1:10. ~ The Hai Thanh was on her way home in fog, with less than a hundred metres of sight. The skipper steered by the light of Hon En until it vanished at 1:10.",
      "1:31 tàu mắc bãi cạn Ông Đồ. 1:52 đèn sáng lại. ~ At 1:31 she struck the Ong Do reef. At 1:52 the light came back.",
      "Một thuyền viên nói trước đó có thấy một ghe nhỏ không đèn chạy về phía cầu tàu đảo. ~ One of the crew says he had seen a small boat without lights making for the island's jetty.",
    ] },
    nhatkymay: { k: 'so', t: "Nhật ký máy phát ~ Generator log", cols: ["Lúc ~ Time", "Tải ~ Load", "Ghi chú ~ Note"], rows: [
      ['0:00', "6,4 kW ~ 6.4 kW", ""], ['1:09', "6,4 kW ~ 6.4 kW", ""], ['1:10', "4,1 kW ~ 4.1 kW", "Tải giảm đột ngột ~ Load drops at once"], ['1:52', "6,4 kW ~ 6.4 kW", "Tải trở lại ~ Load is back"], ['6:00', "6,2 kW ~ 6.2 kW", "Máy chạy liên tục cả đêm ~ Ran all night without a stop"],
    ] },
    vhf: { k: 'so', t: "Bộ đàm trên đỉnh tháp ~ Radio at the top of the tower", cols: ["Lúc ~ Time", "Nội dung ~ Message"], rows: [
      ['1:11', "Đông: Hòn Én gọi đài duyên hải, đèn tôi mất điện, báo tàu bè coi chừng ~ Dong: Hon En to coast station, my light has no power, warn all shipping"], ['1:14', "Đài hỏi, Đông trả lời, nói chuyện liên tục ~ The station asks, Dong answers, they keep talking"], ['1:33', "Tàu Hai Thành kêu cứu, Đông chuyển lời ~ The Hai Thanh calls for help, Dong passes it on"], ['1:55', "Đông: đèn sáng lại rồi ~ Dong: the light is back"],
    ], note: "Máy đặt cố định trên tháp, 94 bậc thang. Máy không mất điện phút nào. ~ The set is fixed at the top of the tower, 94 steps up. It never lost power." },
    thuan1: { k: 'khai', t: "Lời khai ông Thuận ~ Statement of Thuan", who: 'thuan', at: '7:00', p: [
      "Tôi sốt từ chiều, uống thuốc rồi nằm trong phòng từ chín giờ tối (21:00). Sáng nay tôi mới biết chuyện. ~ I had a fever since the afternoon, took a tablet and lay in my room from nine in the evening (21:00). I only heard of it this morning.",
      "Trạm này cũ rồi, dây nhợ mục hết. Tôi xin sửa hoài mà trên không duyệt. Chắc là chập điện. ~ This station is old and the wiring is rotten. I keep asking for repairs and nobody listens. It must have been a short circuit.",
    ] },
    dong1: { k: 'khai', t: "Lời khai Đông ~ Statement of Dong", who: 'dong', at: '7:15', p: [
      "Đèn phụt tắt là tôi chộp bộ đàm liền. Tôi thử cầu dao trên tháp, nó vẫn đang mở điện, mà đèn không lên. ~ The moment the light went out I grabbed the radio. I tried the breaker up there: it was on, and still no light.",
      "Hồi tháng 6 tôi có ngủ quên một lần, bị kỷ luật. Đêm qua thì không. Tôi thức trắng. ~ In June I did fall asleep once and was punished for it. Not last night. I never closed my eyes.",
    ] },
    man1: { k: 'khai', t: "Lời khai chị Mận ~ Statement of Man", who: 'man', at: '7:30', p: [
      "Con tôi sốt cao, tôi thức với nó trong bếp cho ấm. Tôi không để ý đèn ngoài kia. ~ My child had a high fever and I sat up with him in the kitchen, where it is warm. I did not notice the light.",
      "Có nghe tiếng chân ai đi ngang, về phía cầu tàu. Bước nặng, đi ủng. Tôi tưởng anh Việt đi coi máy. ~ I did hear steps going past towards the jetty. Heavy ones, in boots. I took it for Viet checking his instruments.",
    ] },
    dung1: { k: 'khai', t: "Lời khai Dũng ~ Statement of Dung", who: 'dung', at: '8:00', p: [
      "Tôi ở ngoài bè cả đêm. Sương dày, ngồi trên bè không thấy đảo. ~ I was out on my raft all night. The fog was so thick that I could not see the island.",
      "Tôi có gây với chủ tàu Hai Thành vì họ kéo rách lưới tôi. Nhưng ai đời hại cả tàu người ta. ~ I did quarrel with the owner of the Hai Thanh, they tore my nets. But who would wreck a whole crew for that.",
    ] },
    viet1: { k: 'khai', t: "Lời khai Việt ~ Statement of Viet", who: 'viet', at: '8:10', p: [
      "Tôi làm việc trong phòng khách của trạm. 1:10 trạm thu của phao đo sóng mất tín hiệu, tôi tưởng phao hỏng. ~ I was working in the guest room. At 1:10 the receiver of my wave buoy went silent and I thought the buoy had failed.",
      "Gần hai giờ (2:00) tôi định ra coi thì nó chạy lại. Tôi không gạt cái cầu dao nào hết. ~ Shortly before two (2:00) I was about to go and look when it started again. I did not touch any breaker.",
      "Tôi từng viết đề án thay đèn này bằng đèn tự động, nên ông Thuận không ưa tôi. ~ I once wrote a plan to replace this light by an automatic one, so Thuan does not like me.",
    ] },
    sododien: { k: 'plan', t: "Sơ đồ điện của trạm ~ Wiring plan of the station", b: [[4, 6, 24, 14, "Nhà máy phát, cầu dao tổng ~ Generator, main switch"], [38, 6, 24, 14, "Tủ kho dầu ~ Box, fuel store"], [38, 28, 24, 14, "Tủ nhà bếp ~ Box, kitchen"], [38, 50, 24, 14, "Tủ tháp ~ Box, tower"], [72, 2, 24, 10, "Đường dây đèn biển ~ Line to the lamp"], [72, 14, 24, 10, "Trạm thu phao sóng ~ Buoy receiver"], [72, 28, 24, 14, "Bếp, tủ đông ~ Kitchen, freezer"], [72, 50, 24, 14, "Bộ đàm, đèn cầu thang ~ Radio, stair lights"]], l: [[28, 13, 38, 13], [28, 13, 38, 35], [28, 13, 38, 57], [62, 13, 72, 7], [62, 13, 72, 19], [62, 35, 72, 35], [62, 57, 72, 57]], p: [
      "Đèn biển lấy điện từ tủ kho dầu, đi qua một cầu dao riêng trên đỉnh tháp. Tủ nhà bếp có nút ngắt khẩn cấp cho cả bếp lẫn đèn biển. ~ The lamp is fed from the box in the fuel store and has a breaker of its own at the top of the tower. The kitchen box has an emergency switch that cuts both the kitchen and the lamp.",
    ] },
    caudao: { k: 'bb', t: "Giám định các cầu dao ~ Examination of the breakers", p: [
      "Loại cầu dao này khi tự nhảy thì cần gạt dừng ở nấc giữa, bên trong có vết cháy. ~ When a breaker of this type trips by itself, its lever stops halfway and there are burn marks inside.",
      "Không cầu dao nào trên đảo có vết cháy. Đèn mất điện vì có người gạt hẳn xuống, sau đó gạt lên lại. ~ No breaker on the island shows any. The lamp lost its power because somebody pushed a lever all the way down and later up again.",
      "Cầu dao nào cũng dính dầu mỡ sẵn, không lấy được dấu tay. ~ All of them are greasy; no fingerprints could be taken.",
    ] },
    phongden: { k: 'bb', t: "Khám đỉnh tháp ~ Search of the tower top", p: [
      "Bóng đèn thay hồi tháng 8, còn tốt. Đồng hồ đếm giờ sáng thiếu đúng 42 phút so với đêm thường. ~ The lamp was fitted in August and is good. Its hour meter is exactly 42 minutes short of an ordinary night.",
      "Cầu dao riêng trên tháp phủ một lớp muối mỏng, lâu rồi không ai đụng tới, trừ một dấu tay mới của Đông. ~ The breaker up here is covered with a thin crust of salt and has not been used for long, except for one fresh print of Dong's.",
    ] },
    phao: { k: 'so', t: "Trạm thu phao đo sóng ~ Receiver of the wave buoy", cols: ["Lúc ~ Time", "Sóng ~ Waves", "Nguồn điện ~ Power"], rows: [
      ['1:05', "0,6 m ~ 0.6 m", "Có ~ On"], ['1:10', '', "MẤT ~ LOST"], ['1:52', "0,6 m ~ 0.6 m", "Có lại ~ Back"], ['2:00', "0,7 m ~ 0.7 m", "Có ~ On"],
    ], note: "Trạm thu mất điện và có điện lại cùng lúc với đèn biển. ~ The receiver went off and came back together with the lamp." },
    man2: { k: 'so', t: "Điện thoại và tủ đông của chị Mận ~ Man's phone and freezer", cols: ["Lúc ~ Time", "Ghi lại ~ Record"], rows: [
      ['1:02', "Gọi hình cho bác sĩ trực trong đất liền ~ Video call to the doctor on duty on the mainland"], ['1:47', "Kết thúc cuộc gọi. Bác sĩ: chị ấy ngồi cạnh con suốt ~ Call ends. The doctor: she sat beside the child all the time"], ['0:00 - 6:00', "Tủ đông giữ âm 18 độ, không mất điện lần nào ~ Freezer steady at minus 18, never without power"],
    ], note: "Đèn trong bếp cũng không chớp. ~ The kitchen lights did not even flicker." },
    viet2: { k: 'chat', t: "Tin nhắn của Việt ~ Viet's messages", m: [
      [1, "Việt ~ Viet", '1:05', "Số liệu tối nay đẹp lắm. ~ Lovely data tonight."], [0, "Phòng thí nghiệm ~ Laboratory", '1:08', "Gửi tiếp đi, bọn em đang vẽ biểu đồ. ~ Keep it coming, we are drawing the chart."], [1, "Việt ~ Viet", '1:11', "Ủa, mất tín hiệu rồi. ~ Odd, the signal is gone."], [0, "Phòng thí nghiệm ~ Laboratory", '1:14', "Anh coi lại dây chưa? ~ Did you check the cable?"], [1, "Việt ~ Viet", '1:16', "Đang thử lại từ máy tính đây... ~ Trying again from the laptop..."], [1, "Việt ~ Viet", '1:50', "Thử hoài không được, chắc ra coi phao. (giữa hai giờ này còn 14 tin nữa, cách nhau không quá 3 phút) ~ No luck, I will go and look at the buoy. (14 more messages in between, never more than 3 minutes apart)"],
      [0, "Phòng thí nghiệm ~ Laboratory", '7:40', "À, đề án đèn tự động của anh bị bác từ tháng 9 rồi, anh thôi nhắc với ông Thuận đi. ~ By the way, your automatic light was turned down in September. Do stop teasing Thuan with it."],
    ] },
    thuytrieu: { k: 'so', t: "Bảng thủy triều đêm qua ~ Last night's tides", cols: ["Lúc ~ Time", "Mực nước ~ Water", "Ghe vào được ~ Boats can land"], rows: [
      ['22:50', "1,9 m ~ 1.9 m", "Cầu tàu và bãi bè cá ~ Jetty and fish farm beach"], ['0:20', "1,1 m ~ 1.1 m", "Chỉ cầu tàu ~ Jetty only"], ['1:30', "0,7 m ~ 0.7 m", "Chỉ cầu tàu ~ Jetty only"], ['2:20', "1,2 m ~ 1.2 m", "Cầu tàu và bãi bè cá ~ Jetty and fish farm beach"],
    ], note: "Từ bè cá ra tới luồng nước sâu phải qua bãi cạn: nước dưới 1,2 m thì ghe của Dũng mắc cạn. Lúc 0:35 biên phòng gọi điểm danh, Dũng còn trả lời từ máy bộ đàm gắn cứng trên bè. ~ From the fish farm to deep water a boat has to cross a bank: below 1.2 m Dung's boat runs aground. At 0:35 the border guard made its radio round, and Dung answered from the set bolted to his raft." },
    khodau: { k: 'bb', t: "Khám kho dầu ~ Search of the fuel store", p: [
      "Sổ dầu, ông Thuận ghi: tồn 2.400 lít. Que đo trong bồn: 1.180 lít. ~ Fuel book in Thuan's hand: 2,400 litres in stock. Dipstick in the tank: 1,180 litres.",
      "Ống bơm còn ướt, kéo dài về phía cầu tàu. Dầu của trạm pha màu xanh để chống bán ra ngoài. ~ The hose is still wet and leads towards the jetty. The station's fuel is dyed blue so that it cannot be sold.",
      "Kho cách khu nhà ở năm phút đi bộ. Ổ khóa nguyên vẹn. Có hai chìa: một của trưởng trạm, một treo ở phòng khách của trạm. ~ The store is five minutes on foot from the living quarters. The lock is intact. There are two keys: one is Thuan's, one hangs in the guest room.",
    ] },
    ung: { k: 'anh', t: "Phòng ông Thuận ~ Thuan's room", pic: 'ung', p: ["Dưới gầm giường có đôi ủng còn ướt, đế dính cát cầu tàu và dầu màu xanh. ~ Under the bed a pair of boots, still wet, with sand from the jetty and blue fuel on the soles.", "Vỉ thuốc hạ sốt trên bàn còn nguyên, chưa bóc viên nào. ~ On the table a strip of fever tablets, not one of them taken out."] },
    bienphong: { k: 'thu', t: "Biên phòng báo về ~ Message from the border guard", head: "ĐỒN BIÊN PHÒNG CỬA LẠCH ~ CUA LACH BORDER POST", p: [
      "3:40 sáng chúng tôi giữ một ghe không đèn, chở 600 lít dầu màu xanh, không giấy tờ. ~ At 3:40 we stopped a boat without lights carrying 600 litres of blue fuel and no papers.",
      "Trong sổ tay chủ ghe có dòng: Hòn Én, 1 giờ 15 (1:15), 600 lít, chờ tắt đèn mới vào, đưa 9 triệu. Tháng trước cũng có một dòng y vậy. ~ The owner's notebook says: Hon En, 1:15, 600 litres, wait until the light is out, pay 9 million. There is a line just like it last month.",
      "Tàu Hai Thành đổi đường lúc 0:50 vì sương, chỉ báo cho chúng tôi. ~ The Hai Thanh changed course at 0:50 because of the fog and told nobody but us.",
    ] },
    suachua: { k: 'so', t: "Sổ xin sửa chữa của trạm ~ The station's repair requests", cols: ["Lúc ~ Time", "Xin gì ~ Request", "Trả lời ~ Answer"], rows: [
      ["tháng 3 ~ March", "Sơn lại lan can tháp ~ New paint for the tower railing", "Duyệt ~ Granted"], ["tháng 8 ~ August", "Bóng đèn biển mới ~ New lamp for the light", "Duyệt, đã thay ~ Granted and fitted"],
    ], note: "Hai năm nay không có đơn nào xin sửa đường điện. Người ký mọi đơn: ông Thuận. ~ No request about the wiring in two years. All requests are signed by Thuan." },
    thuan2: { k: 'khai', t: "Ông Thuận khai lại ~ Thuan, second statement", who: 'thuan', at: '13:00', p: [
      "Ừ thì tôi có dậy một lúc, ra cầu tàu coi neo ghe. Người sốt nằm hoài cũng khó chịu. ~ All right, I did get up for a while to look at the moorings. Lying there with a fever is no fun either.",
      "Hai lần rồi có sao đâu. Ai mà biết đêm đó có tàu đi ngang. Tôi đâu muốn ai bị thương. ~ Nothing happened the other times. Who could know that a boat would pass that night. I never wanted anybody to get hurt.",
    ] },
  },
  digs: [
    { v: 'hoi', t: 'man', gives: ['man2'] },
    { v: 'hoi', t: 'viet', gives: ['viet2'] },
    { v: 'kham', t: 'thap', n: "Đỉnh tháp ~ Tower top", gives: ['phongden'] },
    { v: 'kham', t: 'kho', n: "Kho dầu ~ Fuel store", gives: ['khodau'], from: 1 },
    { v: 'kham', t: 'phong', n: "Phòng ông Thuận ~ Thuan's room", gives: ['ung'], after: 'khodau' },
    { v: 'tra', t: 'bien', n: "Đồn biên phòng ~ Border guard", gives: ['bienphong'], from: 1 },
    { v: 'giam', t: 'caudao', n: "Các cầu dao trên đảo ~ The breakers", gives: ['caudao'] },
    { v: 'hoi', t: 'dong', gives: [], say: "Đông: đêm nào có sương là ông Thuận lại hỏi tôi có định xuống dưới không. ~ Dong: whenever there is fog, Thuan asks me whether I mean to come down at all." },
    { v: 'kham', t: 'be', n: "Bè cá của Dũng ~ Dung's fish farm", gives: [], say: "Lưới rách một mảng lớn, đang vá dở. Ghe nằm trên bùn. ~ A big hole in the nets, half mended. The boat lies in the mud." },
    { v: 'kham', t: 'phongviet', n: "Phòng khách nơi Việt ở ~ The guest room", gives: [], say: "Dây cáp, máy tính, mì gói. Chìa khóa kho dầu treo trên đinh, phủ bụi. ~ Cables, a laptop, instant noodles. The key of the fuel store hangs on its nail, covered in dust.", from: 1 },
    { v: 'tra', t: 'thoitiet', n: "Đài khí tượng ~ Weather office", gives: [], say: "Sương dày từ 23:00 tới 5:00, không sét, không gió giật. ~ Thick fog from 23:00 to 5:00, no lightning, no squalls." },
    { v: 'tra', t: 'tau', n: "Chủ tàu Hai Thành ~ The owner of the trawler", gives: [], say: "Chuyện rách lưới đã đền xong tuần trước. ~ The torn nets were paid for last week." },
    { v: 'giam', t: 'bong', n: "Dây điện của trạm ~ The wiring of the station", gives: [], say: "Dây cũ nhưng còn tốt, không có chỗ nào chập. ~ Old but sound. No short circuit anywhere." },
    { v: 'tra', t: 'luong', n: "Sổ xin sửa chữa của trạm ~ The station's repair requests", gives: ['suachua'], from: 1 },
  ],
  clash: [{ who: 'thuan', docs: ['khodau', 'bienphong', 'ung', 'suachua'], gives: ['thuan2'] }],
  end: [
    "Trưởng trạm Thuận bán dầu của trạm từ nhiều tháng nay. Mỗi lần ghe tới lấy hàng, ông tắt đèn biển để không ai thấy nó dưới cầu tàu. ~ Thuan, head of the station, had been selling its fuel for months. Whenever the boat came for it he put out the light, so that nobody would see her at the jetty.",
    "Đêm 14, ông khai sốt để khỏi ra ngoài, rồi xỏ ủng đi xuống kho dầu. 1:10 ông gạt cầu dao, bơm 600 lít xuống ghe, 1:52 gạt lên lại. ~ On the night of the 14th he claimed a fever, then put on his boots and went down to the fuel store. At 1:10 he pulled the breaker, pumped 600 litres into the boat, and at 1:52 pushed it up again.",
    "Ông không biết cùng một cầu dao đó còn nuôi trạm thu phao sóng của Việt. Cái máy nhỏ ấy ghi đúng chỗ ông đã đứng. Và ông cũng không biết đêm đó có một chiếc tàu đang nhìn ngọn đèn của ông mà về nhà. ~ He did not know that the same breaker also fed Viet's receiver, and that little machine recorded exactly where he had stood. Nor did he know that a boat was steering home by his light that night.",
  ],
  path: [['giam:caudao', 'kham:thap'], ['hoi:man'], ['hoi:viet', 'kham:kho', 'kham:phong', 'tra:bien']],
};
