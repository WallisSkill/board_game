// Tám Giờ Mất Điện: a stormy night in a villa on a hill, the road gone, and the owner dead among his clocks.
export default {
  day: "Biệt thự Đồi Thông, xã Lạc Sương, sau đêm bão ~ Pine Hill villa, Lac Suong, the morning after the storm",
  people: [
    { id: 'khoi', n: "Hoàng Minh Khôi ~ Hoang Minh Khoi", age: 38, r: "cháu ruột, người thừa kế ~ nephew and heir" },
    { id: 'van', n: "Tạ Bích Vân ~ Ta Bich Van", age: 44, r: "quản gia ~ housekeeper" },
    { id: 'phuc', n: "Đinh Quang Phúc ~ Dinh Quang Phuc", age: 58, r: "bạn cũ, thợ sửa đồng hồ ~ old friend, clock repairer" },
    { id: 'kha', n: "Lưu Thế Kha ~ Luu The Kha", age: 31, r: "thư ký, chép hồi ký cho ông Vỹ ~ secretary, writes down his memoirs" },
    { id: 'sau', n: "Trịnh Văn Sáu ~ Trinh Van Sau", age: 50, r: "làm vườn, coi máy phát điện ~ gardener, looks after the generator" },
  ],
  stages: [
    {
      order: [
        "Ông Hoàng Đình Vỹ, 66 tuổi, nhà sưu tập đồng hồ, chết trong phòng đồng hồ trên lầu. Vân thấy ông lúc 22:30. Đường sạt lở nên tối đó không ai ra vào được. ~ Hoang Dinh Vy, 66, a collector of clocks, was killed in his clock room upstairs. Van found him at 22:30. The road had slid away, so nobody could come or go.",
        "Cái đồng hồ bàn vỡ dưới sàn dừng ở 21:20. Lúc đó cả năm người đều ngồi dưới phòng khách. Tôi không tin cái đồng hồ. Ông Vỹ chết lúc nào? ~ A broken table clock on the floor stopped at 21:20. At that time all five were sitting downstairs. I do not trust that clock. When did he die?",
      ],
      ask: [{
        k: 'luc', q: "Ông Vỹ chết lúc nào? ~ When did he die?", ok: 'giua', opts: [
          ['truoc', "Trước 20:00, trước khi mất điện ~ Before 20:00, before the power went", ['tongdai'], "Lúc 20:15 ông còn gọi điện thoại bàn, tới 20:24 mới gác máy. ~ At 20:15 he made a call on the old telephone and did not hang up until 20:24."],
          ['giua', "Từ 20:30 tới 21:00 ~ Between 20:30 and 21:00"],
          ['dung', "Đúng 21:20 như đồng hồ chỉ ~ At 21:20, as the clock says", ['donghobe'], "Kim bị vặn tới sau khi máy đã dừng. Lần đánh chuông cuối cùng là tám giờ rưỡi (20:30). ~ The hands were pushed on after the works had stopped. The last thing it struck was half past eight (20:30)."],
          ['sau', "Sau 22:00 ~ After 22:00", ['phapy'], "Pháp y tính ông đã chết trước 21:30. ~ The doctor puts his death before 21:30."],
        ],
      }],
      proof: [['donghobe', 'tongdai']],
      hints: [
        "Đồng hồ cổ đánh chuông bằng một bộ máy riêng, vặn kim không làm nó chạy theo. Đưa cái đồng hồ vỡ đi giám định. ~ An old clock strikes with works of its own; pushing the hands does not move them along. Have the broken clock examined.",
        "Điện thoại bàn vẫn chạy khi mất điện. Tổng đài có ghi lại. ~ The old telephone works without power, and the exchange keeps a record.",
      ],
      gives: ['bienban', 'phapy', 'khoi1', 'van1', 'phuc1', 'kha1', 'sau1', 'sodo'],
    },
    {
      order: [
        "Vậy là có người vặn kim để tạo chứng cớ vắng mặt. ~ So somebody pushed the hands on to give themselves an alibi.",
        "Trong phòng không có hung khí. Pháp y nói vật đó tròn, nặng, bằng kim loại. Nó là cái gì? ~ There is no weapon in the room. The doctor says it was round, heavy and made of metal. What was it?",
      ],
      ask: [{
        k: 'vat', q: "Hung khí là gì? ~ What was the weapon?", ok: 'ta', opts: [
          ['gay', "Cây gậy của ông Phúc ~ Phuc's walking stick", ['phapy2'], "Vết thương tròn, rộng sáu phân. Cây gậy bằng gỗ, đầu chỉ hai phân. ~ The wound is round and six centimetres wide. The stick is wood and two centimetres at the tip."],
          ['nen', "Chân nến đồng ~ A brass candlestick", ['phapy2', 'phong'], "Chân nến có đế vuông, bụi còn nguyên. ~ The candlesticks have square feet and their dust is undisturbed."],
          ['ta', "Quả tạ của đồng hồ cây ~ A weight from the tall clock"],
          ['bua', "Cái búa của Sáu ~ Sau's hammer", ['phapy2'], "Đầu búa vuông, không khớp. ~ A hammer head is square and does not fit."],
        ],
      }],
      proof: [['phong', 'phapy2']],
      hints: [
        "Căn phòng có 27 cái đồng hồ. Khám lại xem cái nào có gì khác thường. ~ There are 27 clocks in that room. Search it again and see which one is not quite right.",
        "Đồng hồ cây chạy bằng ba quả tạ đồng hình trụ. ~ A tall clock runs on three brass weights, shaped like cylinders.",
      ],
      gives: ['phapy2'],
    },
    {
      order: [
        "Người này lên lầu từ 20:30 tới 21:00, nhấc nổi quả tạ bốn ký, và không rành máy móc bên trong đồng hồ cổ. ~ This person went upstairs between 20:30 and 21:00, could lift a weight of four kilos, and does not know how old clocks work inside.",
        "Cho tôi tên và lý do. Kèm một tờ bác lời khai của người đó, một tờ cho thấy lý do. ~ Give me the name and the reason. Attach one paper that breaks this person's story and one that shows the reason.",
      ],
      ask: [
        {
          k: 'ai', q: "Ai làm? ~ Who did it?", who: true, ok: 'kha', not: {
            khoi: [['camera'], "Ngồi trong xe ở nhà để xe từ 20:26 tới 21:04, camera hành trình ghi cả tiếng anh chửi trời mưa. ~ He sat in his car in the garage from 20:26 to 21:04; the dash camera recorded him cursing the rain."],
            van: [['tongdai'], "Gọi xã báo sạt lở từ 20:28 tới 21:01, máy đặt trong bếp. ~ She was on the kitchen telephone to the commune office from 20:28 to 21:01."],
            phuc: [['phuc2'], "Tay phải bó bột, không nhấc nổi quả tạ. Và ông thừa biết vặn kim thì chuông không theo. ~ His right arm is in plaster, he could not lift the weight. And he knows very well that the strike does not follow the hands."],
            sau: [['tongdai'], "Đứng cạnh Vân soi đèn, cán bộ xã nghe rõ tiếng anh trong cuộc gọi. ~ He stood beside Van with a torch; the officer at the commune heard his voice during the call."],
          },
        },
        {
          k: 'sao', q: "Vì sao? ~ Why?", ok: 'trao', opts: [
            ['thua', "Muốn sớm được thừa kế ~ To inherit sooner", ['dichuc'], "Di chúc mới để cả nhà và bộ sưu tập cho bảo tàng, Khôi biết từ tháng trước. ~ The new will leaves house and collection to a museum, and Khoi has known for a month."],
            ['trao', "Giấu việc tráo đồng hồ thật đem bán ~ To hide that real clocks had been swapped for copies and sold"],
            ['duoi', "Trả thù vì bị cho nghỉ việc ~ Revenge for being dismissed", ['sau1', 'dichuc'], "Sáu chỉ bị trừ lương, và ông Vỹ còn để lại cho anh một khoản tiền. ~ Sau only had his pay cut, and Vy left him some money."],
            ['nocu', "Món nợ cũ giữa hai người bạn ~ An old debt between two friends", ['phuc2'], "Nợ đã xóa từ lâu, có giấy ông Vỹ viết. ~ The debt was forgiven long ago, in Vy's own hand."],
          ],
        },
      ],
      proof: [['dien', 'phong', 'maytinh', 'kha2'], ['kygui']],
      hints: [
        "Đọc kỹ từng lời khai về quãng 20:30. Có một chuyện không thể xảy ra khi nhà mất điện. ~ Read what each of them says about half past eight (20:30). One of those things cannot happen in a house without power.",
        "Ông Vỹ gọi cho ai lúc 20:15? Hỏi nơi đó xem ông muốn biết chuyện gì. ~ Whom did Vy ring at 20:15? Ask there what he wanted to know.",
      ],
      gives: ['dichuc'],
    },
  ],
  docs: {
    bienban: { k: 'bb', t: "Biên bản hiện trường ~ Report from the scene", p: [
      "Phòng đồng hồ trên lầu, cửa khép, không khóa. Nạn nhân nằm sấp cạnh bàn, bị đánh một cái từ phía sau. ~ The clock room upstairs, door closed but not locked. The victim lies face down beside the table, struck once from behind.",
      "Dưới sàn có một đồng hồ bàn lên dây cót, mặt kính vỡ, kim dừng ở 21:20. ~ On the floor a wind-up table clock, its glass broken, the hands at 21:20.",
      "Dấu giày bùn: không có. Người vào phòng đi từ trong nhà. ~ Muddy footprints: none. Whoever came in came from inside the house.",
    ] },
    phapy: { k: 'bb', t: "Pháp y, bản đầu ~ Doctor's first report", p: [
      "Chết vì một cú đánh vào sau đầu. Thời điểm: khoảng 20:00 tới 21:30. ~ Killed by one blow to the back of the head. Time: roughly between 20:00 and 21:30.",
      "Bản chi tiết về vết thương sẽ gửi sau. ~ Details of the wound will follow.",
    ] },
    phapy2: { k: 'bb', t: "Pháp y, bản chi tiết ~ Doctor's detailed report", p: [
      "Vết lõm tròn, đường kính sáu phân, mép đều. Vật bằng kim loại, hình trụ, nặng khoảng bốn ký. ~ A round dent, six centimetres across, with an even edge. A cylinder of metal, about four kilos.",
      "Phải nhấc bằng hai tay hoặc một tay khỏe. Có vết dầu máy đồng hồ trên tóc. ~ It takes two hands or one strong arm. There is clock oil in the hair.",
    ] },
    khoi1: { k: 'khai', t: "Lời khai Khôi ~ Statement of Khoi", who: 'khoi', at: '6:30', p: [
      "Mất điện chừng nửa tiếng là tôi hết chịu nổi. Tôi ra nhà để xe, ngồi trong xe tính chạy xuống núi, mà mưa lớn quá. Hơn chín giờ (21:00) tôi vô phòng khách. ~ After half an hour without light I could not stand it. I sat in my car in the garage and wanted to drive down, but the rain was too heavy. After nine (21:00) I came into the living room.",
      "Tôi có xin chú tiền mấy lần. Chú không cho. Nhưng giết chú thì tôi được gì? ~ I asked my uncle for money a few times and he refused. But what would I gain by killing him?",
    ] },
    van1: { k: 'khai', t: "Lời khai Vân ~ Statement of Van", who: 'van', at: '6:45', p: [
      "Đúng tám giờ (20:00) thì tắt đèn. Chú Sáu chạy máy phát, nhưng máy nhỏ, chỉ đủ cho bếp với hành lang dưới. ~ The lights went out at eight sharp (20:00). Sau started the generator, but it is small and only feeds the kitchen and the corridor downstairs.",
      "Tám rưỡi (20:30) tôi gọi lên xã báo đường sạt. Gọi lâu lắm vì họ hỏi đủ thứ, chú Sáu đứng soi đèn cho tôi đọc số. ~ At half past eight (20:30) I rang the commune about the road. It took ages, they asked all sorts of things, and Sau held the torch so that I could read out the numbers.",
      "Chín giờ mười (21:10) có điện lại. Tôi bưng trà ra phòng khách, ai cũng ở đó. Mười rưỡi (22:30) tôi lên mời ông uống thuốc thì... ~ At ten past nine (21:10) the power was back. I took tea to the living room and everybody was there. At half past ten (22:30) I went up with his medicine, and then...",
    ] },
    phuc1: { k: 'khai', t: "Lời khai ông Phúc ~ Statement of Phuc", who: 'phuc', at: '7:00', p: [
      "Từ lúc mất điện tôi nằm nghỉ ở phòng khách, một mình, hơn chín giờ (21:00) mọi người mới ra. Tôi bị té tuần trước, còn đau. ~ From the moment the lights went out I was lying down in the living room, alone; the others only came after nine (21:00). I had a fall last week and am still in pain.",
      "Vỹ với tôi chơi với nhau bốn chục năm. Có lúc giận, vì tiền, nhưng hết từ lâu rồi. ~ Vy and I were friends for forty years. We did quarrel once, over money, but that is long past.",
      "Mấy hôm nay ổng cứ kêu tôi lên coi giùm mấy cái đồng hồ. Ổng nói: Phúc, mày nghe nó chạy có lạ không? ~ These last days he kept asking me up to look at his clocks. He said: Phuc, do they not sound strange to you?",
    ] },
    kha1: { k: 'khai', t: "Lời khai Kha ~ Statement of Kha", who: 'kha', at: '7:20', p: [
      "Lúc mất điện tôi ở phòng làm việc cạnh cầu thang, gõ hồi ký bằng máy tính xách tay, còn pin. ~ When the power went I was in the study beside the stairs, typing the memoirs on my laptop, which still had some charge.",
      "Khoảng tám rưỡi (20:30) tôi nghe tiếng dàn máy hát trên lầu. Ông Vỹ hay bật đĩa nhạc cũ khi buồn. Tôi nghe hết một bài rồi mới gõ tiếp. ~ Around half past eight (20:30) I heard the record player upstairs. Vy often put on old records when he was low. I listened to one whole song before I went on typing.",
      "Vậy lúc đó ông còn sống. Chín giờ hơn (hơn 21:00) tôi ra phòng khách ngồi với mọi người. ~ So he was still alive then. After nine (21:00) I joined the others in the living room.",
    ] },
    sau1: { k: 'khai', t: "Lời khai Sáu ~ Statement of Sau", who: 'sau', at: '7:40', p: [
      "Tôi chạy máy phát rồi vô bếp với chị Vân. Chị gọi điện, tôi soi đèn, tới khi chị gác máy thì hơn chín giờ (21:00). ~ I started the generator and went to the kitchen. Van was on the phone and I held the torch; when she hung up it was past nine (21:00).",
      "Tuần rồi ông chủ trừ lương tôi vì để mưa dột ướt tủ. Tôi có cằn nhằn, chớ đâu có gì. ~ Last week he cut my pay because rain had got into a cupboard. I grumbled, that was all.",
    ] },
    sodo: { k: 'plan', t: "Sơ đồ biệt thự ~ Plan of the villa", b: [[4, 6, 44, 26, "LẦU: phòng đồng hồ ~ UPSTAIRS: clock room"], [48, 6, 48, 26, "LẦU: phòng ngủ ~ UPSTAIRS: bedrooms"], [4, 38, 26, 28, "Phòng làm việc ~ Study"], [30, 38, 26, 28, "Phòng khách ~ Living room"], [56, 38, 20, 28, "Bếp ~ Kitchen"], [76, 38, 20, 28, "Nhà để xe ~ Garage"]], pts: [[26, 35, "cầu thang ~ stairs"], [66, 62, "điện thoại ~ telephone"]], p: ["Cầu thang nằm ngay cạnh cửa phòng làm việc. Từ bếp và nhà để xe không thấy cầu thang. ~ The stairs start right beside the door of the study. They cannot be seen from the kitchen or the garage."] },
    donghobe: { k: 'bb', t: "Giám định đồng hồ vỡ ~ Examination of the broken clock", p: [
      "Đồng hồ Pháp, lên dây cót, đánh chuông mỗi giờ và mỗi nửa giờ. Bộ đánh chuông có bánh đếm riêng, không theo kim. ~ A French wind-up clock that strikes the hours and the half hours. The strike has a counting wheel of its own and does not follow the hands.",
      "Bánh đếm đang nằm ở khấc sau tám giờ rưỡi (20:30). Vậy máy dừng trong khoảng từ 20:30 tới 21:00. ~ The counting wheel rests just after half past eight (20:30). So the works stopped between 20:30 and 21:00.",
      "Kim bị vặn tay tới 21:20 sau khi máy đã dừng. Người trong nghề không ai làm vậy, vì tiếng chuông sẽ tố cáo ngay. ~ The hands were turned to 21:20 after it had stopped. Nobody in the trade would do that, since the strike gives it away at once.",
    ] },
    tongdai: { k: 'so', t: "Tổng đài điện thoại ~ Telephone exchange", cols: ["Từ ~ From", "Tới ~ To", "Máy ~ Handset", "Gọi đi đâu ~ Called"], rows: [
      ['20:15', '20:24', "Phòng đồng hồ ~ Clock room", "Nhà đấu giá Lam Kiều ~ Lam Kieu auction house"], ['20:28', '21:01', "Bếp ~ Kitchen", "Ủy ban xã Lạc Sương ~ Lac Suong commune office"], ['22:34', '22:41', "Bếp ~ Kitchen", "Công an huyện ~ District police"],
    ], note: "Cán bộ xã kể: nói chuyện với chị Vân suốt, có tiếng anh Sáu đứng cạnh đọc số cột mốc. ~ The officer at the commune says: he spoke to Van all the time, and Sau beside her read out the numbers of the milestones." },
    phong: { k: 'bb', t: "Khám lại phòng đồng hồ ~ Second search of the clock room", p: [
      "Đồng hồ cây sát cửa có ba quả tạ đồng hình trụ, đường kính sáu phân, mỗi quả 4,2 ký. Hai quả phủ bụi, một quả sạch bóng và móc ngược chiều. ~ The tall clock by the door has three brass weights, cylinders six centimetres across, 4.2 kilos each. Two are dusty; one is wiped clean and hangs the wrong way round.",
      "Hai chân nến đồng trên bàn: đế vuông, bụi còn nguyên. ~ Two brass candlesticks on the table: square feet, dust undisturbed.",
      "Dàn máy hát cắm điện tường, không có pin. ~ The record player runs from the wall socket and has no battery.",
      "Bốn đồng hồ trong tủ số 3 là đồ nhái mới làm. ~ Four clocks in cabinet 3 are newly made copies.",
    ] },
    dien: { k: 'so', t: "Nhật ký điện lực ~ Power company log", cols: ["Lúc ~ Time", "Tuyến Đồi Thông ~ Pine Hill line"], rows: [
      ['20:00', "Mất điện, cây đổ vào dây ~ Power lost, a tree on the line"], ['21:10', "Có điện lại ~ Power back"],
    ], note: "Máy phát của biệt thự chỉ nối vào bếp và hành lang tầng dưới. Trên lầu không có điện suốt 70 phút. ~ The villa's generator only feeds the kitchen and the corridor downstairs. Upstairs there was no power for 70 minutes." },
    camera: { k: 'so', t: "Camera hành trình xe Khôi ~ Dash camera in Khoi's car", cols: ["Lúc ~ Time", "Ghi được ~ Recorded"], rows: [
      ['20:26', "Mở cửa xe. Tiếng Khôi thở dài ~ The car door opens. Khoi sighs"], ['20:41', "Khôi nói một mình: mưa gì mưa hoài ~ Khoi to himself: will it never stop raining"], ['20:58', "Khôi hát nho nhỏ ~ Khoi hums a tune"], ['21:04', "Đóng cửa xe, đi vô nhà ~ The car door closes, he walks to the house"],
    ] },
    phuc2: { k: 'thu', t: "Giấy tờ ông Phúc đưa ~ Papers Phuc hands over", head: "GIẤY RA VIỆN VÀ GIẤY XÓA NỢ ~ HOSPITAL PAPER AND A CANCELLED DEBT", p: [
      "Giấy ra viện, năm ngày trước: gãy xương cẳng tay phải, bó bột sáu tuần, không được cầm vật nặng. ~ Hospital paper, five days ago: right forearm broken, six weeks in plaster, must not lift anything heavy.",
      "Thư tay ông Vỹ, ba năm trước: chuyện tiền nong giữa tôi với Phúc coi như xong, từ nay không nhắc nữa. ~ A note by Vy, three years old: the money between Phuc and me is settled, not another word about it.",
    ] },
    dichuc: { k: 'thu', t: "Di chúc mới ~ The new will", head: "DI CHÚC ~ LAST WILL", p: [
      "Nhà và bộ sưu tập để cho bảo tàng tỉnh. Cháu Khôi được 50 triệu, tôi đã nói thẳng với nó hôm đầu tháng trước. ~ House and collection go to the provincial museum. My nephew Khoi gets 50 million; I told him so to his face early last month.",
      "Chị Vân và anh Sáu mỗi người 100 triệu, vì đã ở với tôi mười lăm năm. ~ Van and Sau get 100 million each, for fifteen years with me.",
    ], sign: "Hoàng Đình Vỹ ~ Hoang Dinh Vy" },
    kygui: { k: 'chat', t: "Nhà đấu giá Lam Kiều trả lời ~ The auction house replies", m: [
      [0, "Lam Kiều ~ Lam Kieu", '8:05', "Đúng là tối qua ông Vỹ có gọi. Ông thấy trong cuốn danh mục của chúng tôi cái đồng hồ số 14 giống hệt cái trong tủ nhà ông. ~ Yes, Mr Vy rang last night. He had seen clock no. 14 in our catalogue, the very image of one in his own cabinet."],
      [1, "Đội điều tra ~ Squad", '8:06', "Ai ký gửi cái đồng hồ đó? ~ Who put it up for sale?"],
      [0, "Lam Kiều ~ Lam Kieu", '8:09', "Người ký gửi tên Lưu Thế Kha. Bốn cái trong ba tháng, tiền đã chuyển vào tài khoản anh ấy. Tôi có đọc tên đó cho ông Vỹ nghe. ~ The seller is Luu The Kha. Four clocks in three months, the money went to his account. I read that name out to Mr Vy."],
      [0, "Lam Kiều ~ Lam Kieu", '8:10', "Ông im lặng một lúc rồi nói: để tôi hỏi nó. ~ He was silent for a while and then said: I will ask him myself."],
    ] },
    kha2: { k: 'khai', t: "Kha khai lại ~ Kha, second statement", who: 'kha', at: '11:30', p: [
      "Mất điện thì máy hát đâu chạy... Ờ, vậy chắc tôi nghe nhầm tiếng mưa. ~ No power, no record player... Well, then I must have mistaken the rain for it.",
      "Tôi có lên lầu một chút. Ông hỏi chuyện mấy cái đồng hồ, tôi nói tôi không biết gì. Tôi xuống thì ông vẫn bình thường. ~ I did go up for a moment. He asked about some clocks and I said that I knew nothing. When I left he was fine.",
    ] },
    maytinh: { k: 'so', t: "Máy tính của Kha ~ Kha's laptop", cols: ["Lưu lúc ~ Saved at", "Số chữ ~ Words"], rows: [['19:52', '41.206'], ['20:11', '41.580'], ['20:29', '41.874'], ['21:03', '41.874'], ['21:07', '41.881']], note: "Từ 20:29 tới 21:03 không gõ thêm chữ nào. ~ Not one word was typed between 20:29 and 21:03." },
  },
  digs: [
    { v: 'hoi', t: 'phuc', gives: ['phuc2'] },
    { v: 'kham', t: 'phong', n: "Phòng đồng hồ ~ Clock room", gives: ['phong'] },
    { v: 'kham', t: 'maytinh', n: "Máy tính của Kha ~ Kha's laptop", gives: ['maytinh'], from: 2 },
    { v: 'tra', t: 'tongdai', n: "Tổng đài điện thoại ~ Telephone exchange", gives: ['tongdai'] },
    { v: 'tra', t: 'dien', n: "Điện lực ~ Power company", gives: ['dien'] },
    { v: 'tra', t: 'xe', n: "Camera xe của Khôi ~ Khoi's dash camera", gives: ['camera'] },
    { v: 'tra', t: 'daugia', n: "Nhà đấu giá Lam Kiều ~ Lam Kieu auction house", gives: ['kygui'], after: 'tongdai' },
    { v: 'giam', t: 'dongho', n: "Đồng hồ bàn bị vỡ ~ The broken table clock", gives: ['donghobe'] },
    { v: 'kham', t: 'bep', n: "Bếp và nhà kho ~ Kitchen and store room", gives: [], say: "Đủ dao, đủ búa, đều sạch và khô. Búa của Sáu treo đúng chỗ. ~ All knives and hammers are there, clean and dry. Sau's hammer hangs in its place." },
    { v: 'kham', t: 'vuon', n: "Vườn và cổng ~ Garden and gate", gives: [], say: "Bùn quanh nhà không có dấu chân nào trừ lối ra nhà để xe. ~ No footprints in the mud around the house except on the path to the garage." },
    { v: 'tra', t: 'no', n: "Nợ nần của Khôi ~ Khoi's debts", gives: [], say: "Anh nợ ba chỗ, nhưng đã thỏa thuận trả dần từ tháng trước. ~ He owes money in three places, but agreed last month to pay by instalments." },
    { v: 'giam', t: 'dauvet', n: "Dấu tay trên cửa phòng đồng hồ ~ Fingerprints on the clock room door", gives: [], say: "Có dấu tay cả năm người. Ai cũng từng vào phòng này. ~ All five have left prints. Everybody has been in this room at some time." },
    { v: 'tra', t: 'duong', n: "Đội cứu hộ đường núi ~ Road rescue team", gives: [], say: "Đường sạt từ 19:35, tới sáng mới thông. Không xe nào lên hay xuống. ~ The road was gone from 19:35 until morning. No vehicle went up or down." },
  ],
  clash: [{ who: 'kha', docs: ['dien', 'maytinh', 'phong'], gives: ['kha2'] }],
  end: [
    "Suốt ba tháng, thư ký Lưu Thế Kha lén thay bốn đồng hồ cổ bằng đồ nhái rồi đem bán. Đúng đêm bão, ông Vỹ thấy một cái của mình trong cuốn danh mục đấu giá, gọi hỏi, và nghe đọc tên Kha. ~ For three months the secretary Luu The Kha had been swapping old clocks for copies and selling them. On the night of the storm Vy found one of his own in an auction catalogue, rang up, and was given Kha's name.",
    "Ông gọi Kha lên. Lúc ông quay lưng mở tủ, Kha gỡ một quả tạ của đồng hồ cây. Xong việc anh ta lau sạch, móc lại, vặn cái đồng hồ vỡ tới 21:20 rồi xuống phòng khách ngồi chung với mọi người. ~ He called Kha up. When he turned his back to open the cabinet, Kha took a weight off the tall clock. Then he wiped it, hung it back, turned the broken clock to 21:20 and went down to sit with the others.",
    "Anh ta sai hai chỗ. Chuông đồng hồ cổ không chạy theo kim. Và để chứng tỏ ông Vỹ còn sống lúc tám rưỡi (20:30), anh ta kể đã nghe máy hát, trong khi cả lầu trên không có điện. ~ He made two mistakes. The strike of an old clock does not follow its hands. And to prove that Vy was alive at half past eight (20:30) he claimed to have heard the record player, when the whole upper floor was without power.",
  ],
  path: [['giam:dongho', 'tra:tongdai'], ['kham:phong'], ['hoi:phuc', 'tra:dien', 'tra:xe', 'tra:daugia']],
};
