// Đêm Trước Vía Thần Tài: 62 plain rings in the safe of a small gold shop have turned into plated brass.
export default {
  day: "Sáng mùng 10 tháng Giêng, chợ Rạch Sậy ~ Morning of the God of Wealth's day, Rach Say market",
  people: [
    { id: 'thoai', n: "Bảy Thoại ~ Bay Thoai", age: 61, r: "chủ tiệm ~ owner of the shop" },
    { id: 'le', n: "Hồ Thị Lệ ~ Ho Thi Le", age: 57, r: "vợ ông Thoại, coi két ~ his wife, looks after the safe" },
    { id: 'quan', n: "Đỗ Quốc Quân ~ Do Quoc Quan", age: 35, r: "con rể ~ son-in-law" },
    { id: 'khanh', n: "Trần Út Khánh ~ Tran Ut Khanh", age: 33, r: "thợ bạc ~ goldsmith" },
    { id: 'diem', n: "Võ Ngọc Diễm ~ Vo Ngoc Diem", age: 26, r: "bán hàng ~ shop assistant" },
  ],
  stages: [
    {
      order: [
        "Sáu mươi hai chiếc nhẫn trơn trong két sáng nay toàn đồng xi. Két không có dấu cạy. ~ The sixty-two plain rings in the safe are all plated brass this morning. Nobody forced the safe.",
        "Trước hết trả lời tôi: vàng bị tráo vào lúc nào? ~ First of all, tell me this: when was the gold swapped?",
      ],
      ask: [{
        k: 'luc', q: "Vàng bị tráo lúc nào? ~ When was the gold swapped?", ok: 'toi', opts: [
          ['sang', "Trước 17:40 chiều mùng 9 ~ Before 17:40 on the 9th", ['nhan'], "Chiếc nhẫn bán lúc 17:40, lấy từ chính khay đó, là vàng thật. ~ The ring sold at 17:40 came from that very tray and was real gold."],
          ['toi', "Từ 17:40 tới 21:02 mùng 9 ~ Between 17:40 and 21:02 on the 9th"],
          ['dem', "Trong đêm, lúc két đang khóa ~ In the night, while the safe was locked", ['ket', 'phieu21'], "Két không mở lần nào từ 21:15 tới 5:38, mà lúc 21:02 khay đã nhẹ đi rồi. ~ The safe never opened between 21:15 and 5:38, and the tray was already too light at 21:02."],
          ['mo', "Sáng mùng 10, lúc mở hàng ~ On the 10th, when the shop opened", ['phieu21'], "Khay đã nhẹ đi từ 21:02 tối hôm trước. ~ The tray was already too light at 21:02 the evening before."],
        ],
      }],
      proof: [['phieu21', 'nhan']],
      hints: [
        "Có người mua một chiếc nhẫn từ đúng khay đó lúc 17:40. Nó là vàng thật hay giả? ~ Somebody bought a ring from that very tray at 17:40. Was it real?",
        "Tối đó khay được cân thêm một lần trước khi cất. Phiếu cân còn nằm đâu đó ở quầy. ~ The tray was weighed once more that evening before it was put away. The slip must still be somewhere at the counter.",
      ],
      gives: ['thoai1', 'le1', 'diem1', 'khanh1', 'quan1', 'phieu12', 'ket', 'anh', 'sodo'],
    },
    {
      order: [
        "Vậy là khay đã bị tráo trước khi vào két. ~ So the tray was swapped before it went into the safe.",
        "Nhưng phiếu cân tối vẫn ghi 232,6 gam vàng tịnh, đủ 62 chỉ. Làm cách nào? ~ Yet the evening slip still says 232.6 grams of gold net, all 62 rings. How was that done?",
      ],
      ask: [{
        k: 'can', q: "Vì sao phiếu cân tối vẫn ra đủ vàng? ~ Why did the evening slip still show all the gold?", ok: 'bi', opts: [
          ['hong', "Cân bị hỏng ~ The scale was broken", ['baotri'], "Cân vừa được kiểm định sáng hôm đó, sai số chưa tới 0,1 gam. ~ The scale had been tested that very morning and was right to a tenth of a gram."],
          ['bi', "Người cân cố ý gõ sai số trừ bì ~ Whoever weighed it keyed in a false tray weight on purpose"],
          ['giay', "Phiếu bị in lại bằng máy khác ~ The slip was printed on another machine", ['baotri'], "Số thứ tự và mã máy trên phiếu khớp với bộ nhớ của cân. ~ The serial number and machine code on the slip match the memory of the scale."],
          ['khay', "Nhẫn đồng nặng đúng bằng nhẫn vàng ~ The brass rings weigh the same as gold ones", ['phieu21'], "Cả khay tối đó chỉ nặng 187,3 gam, nhẹ hơn buổi trưa 130 gam. ~ The whole tray weighed only 187.3 grams that evening, 130 grams less than at noon."],
        ],
      }],
      proof: [['phieu21', 'phieu12', 'baotri']],
      hints: [
        "Đặt hai phiếu cân cạnh nhau. Cả khay trừ vàng tịnh thì ra khay rỗng nặng bao nhiêu? ~ Lay the two slips side by side. The whole tray less the net gold gives the weight of the empty tray.",
        "Vàng tịnh mà nặng hơn cả khay thì số trừ bì phải là số âm. Số đó do người bấm máy gõ vào. ~ When the net is more than the whole, the tray weight must have been below zero. A person keys that number in.",
      ],
      gives: ['baotri'],
    },
    {
      order: [
        "Người bấm cân tối đó chính là người tráo vàng. Phiếu ghi mã 02, nhưng mã thì ai mượn cũng được. ~ Whoever worked the scale that evening swapped the gold. The slip says code 02, but a code can be borrowed.",
        "Tôi cần tên người, lý do, và nhẫn đồng ở đâu ra. Kèm hai tờ: một tờ bác lời khai của người đó, một tờ cho thấy lý do. ~ I want a name, a reason, and where the brass rings came from. Attach two papers: one that breaks this person's story, one that shows the reason.",
      ],
      ask: [
        {
          k: 'ai', q: "Ai làm? ~ Who did it?", who: true, ok: 'diem', not: {
            thoai: [['dinh'], "Dự lễ ở đình từ 17:00 tới 21:10, có ảnh chụp chung. ~ At the temple feast from 17:00 to 21:10, as the group photo shows."],
            le: [['goi'], "Trên lầu, nói điện thoại bàn với con gái từ 20:41 tới 21:09. ~ Upstairs, on the house phone with her daughter from 20:41 to 21:09."],
            quan: [['quan2', 'bai'], "Tới ngõ sau lúc 2:10 sáng để trả sổ đất. Lúc đó vàng đã bị tráo từ lâu. ~ He came to the back lane at 2:10 to return a land title. The gold had long been swapped by then."],
            khanh: [['bai'], "Dắt xe ra lúc 20:50 và không quay lại, mà khay được cân lúc 21:02. ~ He took his motorbike out at 20:50 and did not come back; the tray was weighed at 21:02."],
          },
        },
        {
          k: 'sao', q: "Vì sao? ~ Why?", ok: 'thu', opts: [
            ['no', "Trả nợ cá độ ~ To pay gambling debts", ['camdo'], "Khánh có nợ, nhưng giấy cầm đồ cho thấy anh đã chuộc xe và trả hết từ tháng Chạp. ~ Khanh had debts, but the pawn slip shows that he paid them all off last month."],
            ['bh', "Lấy tiền bảo hiểm ~ For the insurance money", ['baohiem'], "Bảo hiểm chỉ đền khi có dấu cạy phá, mà két thì nguyên vẹn. ~ The insurance only pays when something was forced, and the safe is untouched."],
            ['thu', "Đòi lại món vàng thiếu tuổi tiệm từng bán ~ To get even for underweight gold the shop once sold"],
            ['von', "Gom vốn mở tiệm riêng ~ To open a shop of their own", ['khanh2'], "Khánh đã ký hợp đồng thuê mặt bằng bằng tiền vay của anh ruột, có giấy tờ rõ ràng. ~ Khanh is renting a place with money lent by his brother, all in writing."],
          ],
        },
        {
          k: 'dau', q: "Nhẫn đồng ở đâu ra? ~ Where did the brass rings come from?", ok: 'mang', opts: [
            ['xuong', "Đúc trong xưởng của tiệm ~ Cast in the workshop of the shop", ['xuong'], "Sổ xưởng và nồi nấu không có vết đồng. ~ Neither the workshop book nor the crucibles show any brass."],
            ['mang', "Đặt mua trên mạng ~ Ordered online"],
            ['nha', "Nhà cung cấp giao nhầm ~ Delivered by mistake by the supplier", ['nhan', 'phieu12'], "Chiều mùng 9 trong khay vẫn là vàng thật. ~ On the afternoon of the 9th the tray still held real gold."],
          ],
        },
      ],
      proof: [['bai', 'diem2', 'gui'], ['khieunai', 'donxin']],
      hints: [
        "Diễm nói Khánh đứng cân giùm. Bãi giữ xe đầu chợ có camera ghi giờ. ~ Diem says that Khanh did the weighing for her. The parking lot at the market gate has a camera with a clock.",
        "Sáu mươi hai chiếc nhẫn đồng cùng cỡ thì phải có người đặt. Bưu cục giữ phiếu gửi hàng. ~ Sixty-two brass rings of one size: somebody ordered them. The post office keeps its slips.",
        "Mở tủ hồ sơ của tiệm, so tên và số điện thoại trong đơn xin việc với những giấy tờ khác. ~ Open the filing cabinet of the shop and compare names and phone numbers on the job application with the other papers.",
      ],
      gives: ['baohiem'],
    },
  ],
  docs: {
    thoai1: { k: 'khai', t: "Lời khai Bảy Thoại ~ Statement of Bay Thoai", who: 'thoai', at: '7:15', p: [
      "Chiều mùng 9 tôi ra đình dự lễ từ năm giờ (17:00), hơn chín giờ tối (21:00) mới về. Vợ tôi nói hàng đã cất két, tôi đi ngủ luôn. ~ On the 9th I was at the temple feast from five (17:00) and came home after nine (21:00). My wife said everything was in the safe, so I went to bed.",
      "Sáng nay 5:38 tôi mở két lấy khay nhẫn trơn ra bày. Chị khách đầu tiên cà thử lên đá, thấy đỏ quạch. Tôi cà thêm chục chiếc, chiếc nào cũng vậy. ~ At 5:38 this morning I opened the safe and put the tray of plain rings out. The first customer rubbed one on the touchstone and it came out red. I tried ten more, all the same.",
      "Két này hai người biết mã: tôi với vợ. Không ai cạy gì hết. ~ Two people know the code of the safe: my wife and I. Nothing was forced.",
    ] },
    le1: { k: 'khai', t: "Lời khai bà Lệ ~ Statement of Mrs Le", who: 'le', at: '7:40', p: [
      "Khay nhẫn trơn lúc nào cũng bày đủ 62 chiếc, bán chiếc nào tôi bù chiếc đó. Hôm qua chỉ bán một chiếc trong khay, lúc 17:40. ~ The tray of plain rings always holds 62; whenever one is sold I put another in. Yesterday only one was sold from it, at 17:40.",
      "Tối qua tôi ở trên lầu nói chuyện điện thoại với con gái. Hơn chín giờ (21:00) con Diễm gọi vọng lên là cân xong rồi. ~ Last night I was upstairs on the phone with my daughter. A little after nine (21:00) Diem called up that the weighing was done.",
      "Tôi xuống thấy khay nằm trên quầy, đậy khăn nhung, phiếu cân kẹp bên trên ghi 232,6 gam vàng, đủ 62 chỉ. Tôi cất vô két rồi bấm khóa. ~ I came down and found the tray on the counter under its velvet cloth, the slip on top: 232.6 grams of gold, all 62 rings. I put it in the safe and locked it.",
      "Tôi có nhìn phiếu, chứ không giở khăn ra đếm. Lúc đó trong tiệm chỉ còn mình con Diễm. ~ I looked at the slip, I did not lift the cloth to count. Only Diem was left in the shop then.",
    ] },
    diem1: { k: 'khai', t: "Lời khai Ngọc Diễm ~ Statement of Ngoc Diem", who: 'diem', at: '8:20', p: [
      "Tôi làm ở tiệm được bảy tháng. Hôm qua khách đông tới tối vì mai là vía. Khay nhẫn trơn trưa cân một lần, đóng cửa cân thêm một lần. ~ I have worked here for seven months. Yesterday was busy until night because of the feast. The tray of plain rings is weighed at noon and again at closing time.",
      "Tối qua anh Khánh cân giùm tôi. Tôi đưa mã 02 của tôi cho ảnh bấm, còn tôi ra kéo cửa cuốn. Cân xong tôi gọi cô Lệ xuống cất. ~ Last night Khanh did the weighing for me. I gave him my code 02 to key in while I pulled down the shutter. Then I called Mrs Le to put the tray away.",
      "Xong tôi về liền, trời mưa. ~ Then I went straight home, it was raining.",
    ] },
    khanh1: { k: 'khai', t: "Lời khai Út Khánh ~ Statement of Ut Khanh", who: 'khanh', at: '8:45', p: [
      "Tôi ngồi xưởng phía sau từ trưa, gò cho xong hai bộ kiềng. Gần chín giờ tối (21:00) tôi tắt đèn khò rồi về. ~ I sat in the workshop at the back from noon on, finishing two necklaces. A little before nine (21:00) I turned off the torch and left.",
      "Khay nhẫn trơn không phải việc của tôi. Tôi không đụng tới cái cân ngoài quầy. ~ The tray of plain rings is not my job. I never touch the scale at the counter.",
      "Ra giêng tôi nghỉ, tôi thuê được chỗ mở tiệm riêng rồi. Chú Bảy biết, chú đang giận. ~ I am leaving after the holidays, I have rented a place for a shop of my own. Bay Thoai knows and is angry about it.",
    ] },
    quan1: { k: 'khai', t: "Lời khai Quốc Quân ~ Statement of Quoc Quan", who: 'quan', at: '9:10', p: [
      "Tôi ở nhà riêng bên kia chợ. Tối qua tôi ngủ sớm, không ghé tiệm. ~ I live on the other side of the market. I went to bed early last night and did not come by the shop.",
      "Tiệm có mua bảo hiểm hàng hóa, giấy tờ tôi làm. Mất thì có người đền, ba vợ tôi khỏi lo. ~ The shop has its goods insured, I did the paperwork. If something is stolen it is paid for, my father-in-law need not worry.",
    ] },
    phieu12: { k: 'phieu', t: "Phiếu cân 12:05 ~ Scale slip 12:05", head: "TIỆM VÀNG BẢY THOẠI ~ BAY THOAI GOLD SHOP", r: [
      ["Ngày ~ Date", "mùng 9 ~ the 9th"], ["Giờ ~ Time", '12:05'], ["Mã người cân ~ Code", '02'], ["Khay ~ Tray", "Nhẫn trơn 1 chỉ ~ Plain rings, 1 chi"], ["Số chiếc ~ Pieces", '62'], ["Cả khay ~ Whole tray", "317,5 g ~ 317.5 g"],
    ], big: ["Vàng tịnh ~ Net gold", "232,5 g ~ 232.5 g"], note: "1 chỉ = 3,75 g ~ 1 chi = 3.75 g" },
    phieu21: { k: 'phieu', t: "Phiếu cân 21:02 ~ Scale slip 21:02", head: "TIỆM VÀNG BẢY THOẠI ~ BAY THOAI GOLD SHOP", r: [
      ["Ngày ~ Date", "mùng 9 ~ the 9th"], ["Giờ ~ Time", '21:02'], ["Mã người cân ~ Code", '02'], ["Khay ~ Tray", "Nhẫn trơn 1 chỉ ~ Plain rings, 1 chi"], ["Số chiếc ~ Pieces", '62'], ["Cả khay ~ Whole tray", "187,3 g ~ 187.3 g"],
    ], big: ["Vàng tịnh ~ Net gold", "232,6 g ~ 232.6 g"], note: "1 chỉ = 3,75 g ~ 1 chi = 3.75 g" },
    ket: { k: 'so', t: "Nhật ký két điện tử ~ Log of the electronic safe", cols: ["Lúc ~ Time", "Việc ~ Event", "Mã ~ Code"], rows: [
      ["mùng 9, 5:52 ~ 9th, 5:52", "Mở ~ Opened", "Ông Thoại ~ Bay Thoai"], ["mùng 9, 6:03 ~ 9th, 6:03", "Đóng ~ Locked", "Ông Thoại ~ Bay Thoai"], ["mùng 9, 21:13 ~ 9th, 21:13", "Mở ~ Opened", "Bà Lệ ~ Mrs Le"], ["mùng 9, 21:15 ~ 9th, 21:15", "Đóng ~ Locked", "Bà Lệ ~ Mrs Le"], ["mùng 10, 5:38 ~ 10th, 5:38", "Mở ~ Opened", "Ông Thoại ~ Bay Thoai"],
    ], note: "Không có lần bấm sai mã nào trong tuần. ~ No wrong code was entered all week." },
    anh: { k: 'anh', t: "Ảnh hiện trường ~ Photo of the scene", pic: 'tiem', p: ["Tiệm lúc 6:40. Khay nhung trống trên quầy, 62 chiếc nhẫn đã niêm phong. Két mở sẵn, không vết xước. ~ The shop at 6:40. The velvet tray lies empty on the counter, the 62 rings are sealed as evidence. The safe stands open without a scratch."] },
    sodo: { k: 'plan', t: "Sơ đồ tiệm ~ Plan of the shop", b: [[4, 30, 44, 36, "Quầy bán ~ Counter"], [48, 30, 22, 36, "Két ~ Safe"], [70, 30, 26, 36, "Xưởng ~ Workshop"], [48, 8, 48, 22, "Cầu thang, lầu trên ~ Stairs, upper floor"]], pts: [[14, 60, "cân ~ scale"], [26, 66, "cửa cuốn ~ shutter"], [92, 66, "ngõ sau ~ back lane"]], p: ["Cân đặt sát cửa cuốn. Từ lầu không nhìn thấy quầy. ~ The scale stands beside the shutter. The counter cannot be seen from upstairs."] },
    nhan: { k: 'bb', t: "Giám định chiếc nhẫn bán lúc 17:40 ~ Test of the ring sold at 17:40", p: [
      "Chị Sáu Lài mua một chiếc nhẫn trơn lúc 17:40 mùng 9, chính tay cô Diễm lấy từ khay ra. Bà Lệ bù ngay một chiếc khác cho đủ 62. ~ Mrs Sau Lai bought a plain ring at 17:40 on the 9th; Diem took it from the tray herself. Mrs Le put another one in at once to make it 62 again.",
      "Kết quả: vàng 9999, nặng 3,75 gam. ~ Result: 9999 gold, weight 3.75 grams.",
      "Một chiếc lấy từ khay sáng mùng 10: đồng thau xi vàng, nặng 1,65 gam. ~ A ring from the tray on the morning of the 10th: gold-plated brass, weight 1.65 grams.",
    ] },
    baotri: { k: 'bb', t: "Biên bản kiểm định cân ~ Test report of the scale", p: [
      "Kiểm định lúc 9:00 sáng mùng 9, thử lại sáng mùng 10. Cả hai lần sai số dưới 0,1 gam. ~ Tested at 9:00 on the 9th and again on the 10th. Both times it was right to a tenth of a gram.",
      "Phiếu 12:05 và 21:02 đều có trong bộ nhớ, đúng số thứ tự và mã máy. ~ The slips of 12:05 and 21:02 are both in its memory, with the right serial number and machine code.",
      "Cách cân: đặt cả khay lên, người cân gõ số trừ bì (khay rỗng) rồi máy tự tính vàng tịnh. Máy nhận cả số âm mà không báo lỗi. ~ How it works: the whole tray goes on, the person weighing keys in the weight of the empty tray and the machine works out the net gold. It accepts even a number below zero without a warning.",
    ] },
    baohiem: { k: 'thu', t: "Hợp đồng bảo hiểm hàng hóa ~ Insurance policy for goods", head: "ĐIỀU 6. TRƯỜNG HỢP ĐƯỢC ĐỀN ~ ARTICLE 6. WHAT IS COVERED", p: [
      "Mức đền tối đa 900 triệu đồng cho vàng cất trong két. ~ Up to 900 million dong for gold kept in the safe.",
      "Chỉ đền khi két hoặc cửa có dấu cạy phá, được công an xác nhận. Mất do người trong nhà hoặc nhân viên thì không đền. ~ Paid only when the safe or a door was forced and the police confirm it. Nothing is paid for what family or staff have taken.",
    ], sign: "Người ký: Đỗ Quốc Quân ~ Signed: Do Quoc Quan" },
    bai: { k: 'so', t: "Camera bãi giữ xe ~ Camera of the parking lot", cols: ["Lúc ~ Time", "Thấy gì ~ What it shows"], rows: [
      ['17:02', "Ông Thoại đi bộ về phía đình ~ Bay Thoai walks towards the temple"], ['20:50', "Khánh dắt xe ra, chạy hướng cầu ~ Khanh takes his motorbike out and rides towards the bridge"], ['21:12', "Ông Thoại đi bộ về ~ Bay Thoai walks home"], ['21:19', "Diễm dắt xe ra, mang ba lô trước ngực ~ Diem takes her motorbike out, a backpack held in front of her"], ['2:10', "Quân đi bộ vào ngõ sau, cầm một phong bì ~ Quan walks into the back lane with an envelope"], ['2:16', "Quân đi ra, tay không ~ Quan comes out empty-handed"],
    ], note: "Đây là lối duy nhất ra vào khu tiệm và ngõ sau, đi xe hay đi bộ cũng phải qua. ~ This is the only way to the shop and the back lane, on wheels or on foot." },
    diem2: { k: 'khai', t: "Diễm trả lời về chuyện cân ~ Diem on the weighing", who: 'diem', at: '15:30', p: [
      "Xem camera rồi, cô Diễm im lặng một lúc. ~ Diem looked at the camera log and said nothing for a while.",
      "Chắc tôi nhớ lộn hôm khác. Vậy tối qua chắc tôi tự cân. Tôi mệt quá nên bấm đại, sao tôi biết số trừ bì là gì. ~ I must have mixed up the days. Then I suppose I did the weighing myself. I was so tired that I just pressed the keys; how should I know what a tray weight is.",
      "Sáu mươi hai chiếc nhẫn đó đâu phải của người ta làm lụng ra. Có người để dành cả đời mới mua được một chiếc. ~ Those sixty-two rings were not made by honest work. Some people save all their lives to buy a single one.",
    ] },
    gui: { k: 'phieu', t: "Phiếu gửi hàng ~ Parcel slip", head: "BƯU CỤC CHỢ RẠCH SẬY ~ RACH SAY POST OFFICE", r: [
      ["Ngày nhận ~ Collected", "18 tháng Chạp ~ three weeks earlier"], ["Đặt hàng ~ Ordered", "Qua mạng ~ Online"], ["Hàng ~ Goods", "Nhẫn đồng xi vàng, cỡ 1 chỉ ~ Plated brass rings, 1 chi size"], ["Số lượng ~ Quantity", '62'], ["Người gửi ~ Sender", "Xưởng nữ trang giả Kim Phát ~ Kim Phat costume jewellery"], ["Người nhận ~ Receiver", "chị Hai ~ Sister Hai"], ["Điện thoại ~ Phone", '09xx 417 226'],
    ], big: ["Trả tiền mặt ~ Paid in cash", "1.240.000 đ ~ 1,240,000 d"] },
    donxin: { k: 'thu', t: "Đơn xin việc của Diễm ~ Diem's job application", head: "ĐƠN XIN VIỆC ~ JOB APPLICATION", p: [
      "Võ Ngọc Diễm, 26 tuổi. Đã bán hàng ở tiệm trang sức hai năm. ~ Vo Ngoc Diem, 26. Two years as an assistant in a jewellery shop.",
      "Người thân khi cần báo tin: mẹ, bà Nguyễn Thị Hai, điện thoại 09xx 417 226. ~ In case of need call: my mother, Mrs Nguyen Thi Hai, phone 09xx 417 226.",
      "Lý do xin vào tiệm: gần nhà, quen với nghề vàng. ~ Why this shop: close to home, and I know the gold trade.",
    ], sign: "Võ Ngọc Diễm ~ Vo Ngoc Diem" },
    khieunai: { k: 'thu', t: "Đơn khiếu nại sáu năm trước ~ A complaint from six years ago", head: "ĐƠN KHIẾU NẠI ~ COMPLAINT", p: [
      "Tôi mua của tiệm Bảy Thoại mười chỉ vàng, để dành cho con gái ăn học. Khi đem bán, nơi khác thử ra vàng thiếu tuổi, mất gần một nửa tiền. ~ I bought ten chi of gold from Bay Thoai for my daughter's schooling. When I sold it, another shop found it was far below grade, and almost half the money was lost.",
      "Tôi quay lại thì tiệm nói không có hóa đơn, không giải quyết. Con tôi phải nghỉ học năm đó. ~ I went back and was told: no receipt, no refund. My daughter had to leave school that year.",
      "Bên lề có chữ của ông Thoại: Cất, khỏi trả lời. ~ In the margin, in Bay Thoai's hand: File it, no answer.",
    ], sign: "Nguyễn Thị Hai ~ Nguyen Thi Hai" },
    camdo: { k: 'phieu', t: "Giấy cầm đồ của Khánh ~ Khanh's pawn slip", head: "CẦM ĐỒ TƯ HÊN ~ TU HEN PAWNSHOP", r: [
      ["Người cầm ~ Customer", "Trần Út Khánh ~ Tran Ut Khanh"], ["Món cầm ~ Item", "Xe máy ~ Motorbike"], ["Ngày cầm ~ Pawned", "tháng 9 ~ September"], ["Đã chuộc ~ Redeemed", "20 tháng Chạp ~ 20 days before the holidays"],
    ], big: ["Còn nợ ~ Still owed", '0'], note: "Khách nói thua độ banh, từ nay chừa. ~ The customer said he lost it on football and was done with betting." },
    khanh2: { k: 'khai', t: "Khánh nói thêm ~ Khanh, second statement", who: 'khanh', at: '14:00', p: [
      "Tiền thuê mặt bằng là anh ruột tôi cho mượn, có giấy viết tay, có chuyển khoản. Nợ cũ thì tôi trả hết rồi, giấy cầm đồ đây. ~ My brother lent me the money for the shop. It is in writing and went through the bank. My old debts are paid, here is the pawn slip.",
      "Tối qua tôi về trước chín giờ (21:00). Lúc tôi đi, con Diễm còn ngồi lau khay. Nó dặn tôi khóa cửa sau giùm, nó nói tối nay nó tự cân. ~ Last night I left before nine (21:00). When I went, Diem was still wiping the tray. She asked me to lock the back door and said that she would do the weighing herself.",
    ] },
    quan2: { k: 'khai', t: "Quân khai lại ~ Quan, second statement", who: 'quan', at: '14:40', p: [
      "Dạ, tôi có tới. Hai tháng trước tôi lén lấy sổ đất của ba vợ đi vay. Hôm qua tôi trả xong nợ, nên nửa đêm tôi nhét sổ lại dưới khe cửa sau. ~ Yes, I was there. Two months ago I secretly took my father-in-law's land title to borrow on it. I paid the loan off yesterday, so in the night I pushed the title back under the rear door.",
      "Tôi không vào trong. Cửa sau khóa, tôi đâu có chìa. ~ I did not go in. The back door was locked and I have no key.",
    ] },
    goi: { k: 'so', t: "Cuộc gọi của điện thoại bàn ~ Calls on the house phone", cols: ["Bắt đầu ~ From", "Kết thúc ~ To", "Số bên kia ~ Other end"], rows: [
      ['11:20', '11:24', "Chành xe ~ Freight office"], ['20:41', '21:09', "Con gái, ở tỉnh ~ Daughter, in the city"], ['6:02', '6:03', "Công an phường ~ Police station"],
    ], note: "Máy bàn đặt trên lầu, không có máy phụ. Con gái xác nhận nói chuyện với mẹ suốt cuộc gọi. ~ The phone is upstairs and has no second handset. The daughter confirms that she spoke with her mother all that time." },
    dinh: { k: 'anh', t: "Ảnh lễ ở đình ~ Photo of the temple feast", pic: 'dinh', p: ["Ban lễ chụp chung lúc 20:55, đồng hồ trên vách thấy rõ. Ông Thoại đứng giữa hàng đầu, 21:10 mới xin về. ~ The committee at 20:55, the clock on the wall is easy to read. Bay Thoai stands in the middle of the front row; he took his leave at 21:10."] },
    xuong: { k: 'bb', t: "Khám xưởng phía sau ~ Search of the workshop", p: [
      "Hai bộ kiềng đang gò dở. Nồi nấu, cối cán và bụi trên bàn thợ: chỉ có vàng, bạc và hàn the. Không có vết đồng thau. ~ Two unfinished necklaces. Crucibles, rolling mill and the dust on the bench: only gold, silver and borax. No trace of brass.",
      "Sổ xưởng ghi việc từng ngày, không có nhẫn trơn. ~ The workshop book lists every day's work, no plain rings among it.",
    ] },
  },
  digs: [
    { v: 'hoi', t: 'khanh', gives: ['khanh2', 'camdo'] },
    { v: 'hoi', t: 'le', gives: ['goi'] },
    { v: 'hoi', t: 'thoai', gives: ['dinh'] },
    { v: 'hoi', t: 'quan', gives: ['quan2'], after: 'bai' },
    { v: 'kham', t: 'quay', n: "Quầy bán ~ Sales counter", gives: ['phieu21'] },
    { v: 'kham', t: 'xuong', n: "Xưởng thợ bạc ~ Workshop", gives: ['xuong'] },
    { v: 'kham', t: 'tu', n: "Tủ hồ sơ của tiệm ~ Filing cabinet", gives: ['donxin', 'khieunai'], from: 1 },
    { v: 'tra', t: 'bai', n: "Camera bãi giữ xe ~ Parking lot camera", gives: ['bai'] },
    { v: 'tra', t: 'buu', n: "Bưu cục chợ ~ Post office", gives: ['gui'], from: 1 },
    { v: 'giam', t: 'nhan', n: "Chiếc nhẫn chị khách mua hôm qua ~ The ring sold yesterday", gives: ['nhan'] },
    { v: 'kham', t: 'nha', n: "Phòng trọ của Diễm ~ Diem's rented room", gives: [], say: "Phòng gọn gàng, không có vàng. Trên tường treo tấm ảnh một bà mẹ tóc bạc. ~ A tidy room, no gold. A photo of a grey-haired mother hangs on the wall." },
    { v: 'kham', t: 'nhaquan', n: "Nhà riêng của Quân ~ Quan's house", gives: [], say: "Một xấp giấy vay ngân hàng, tờ trên cùng đóng dấu đã tất toán. ~ A stack of bank papers, the top one stamped paid in full." },
    { v: 'tra', t: 'online', n: "Các tiệm vàng quanh chợ ~ Other gold shops near the market", gives: [], say: "Hai ngày nay không ai đem nhẫn trơn số lượng lớn tới bán. ~ Nobody has tried to sell a lot of plain rings in the last two days." },
    { v: 'tra', t: 'thoitiet', n: "Đồng hồ điện của tiệm ~ The shop's electricity meter", gives: [], say: "Đèn quầy tắt lúc 21:16, bật lại 5:35. Trong đêm không dùng điện. ~ The lights at the counter went off at 21:16 and on again at 5:35. No power was used in the night." },
    { v: 'giam', t: 'ket', n: "Ổ khóa két ~ The lock of the safe", gives: [], say: "Không vết cạy, không vết khoan, không dấu nam châm. ~ Not forced, not drilled, no trace of a magnet." },
  ],
  clash: [
    { who: 'diem', docs: ['bai', 'khanh2'], gives: ['diem2'] },
    { who: 'quan', docs: ['bai'], gives: ['quan2'] },
  ],
  end: [
    "Sáu năm trước, bà Hai mua mười chỉ vàng của tiệm Bảy Thoại cho con gái ăn học. Vàng thiếu tuổi, đơn khiếu nại bị nhét vào tủ. Cô con gái phải nghỉ học là Võ Ngọc Diễm. ~ Six years ago Mrs Hai bought ten chi of gold from Bay Thoai for her daughter's schooling. It was far below grade, and her complaint was stuffed into a cabinet. The daughter who had to leave school was Vo Ngoc Diem.",
    "Diễm xin vào làm, đợi bảy tháng. Cô đặt 62 chiếc nhẫn đồng bằng số điện thoại của mẹ. Tối mùng 9, khi Khánh đã về và bà Lệ nói chuyện trên lầu, cô đổi cả khay. ~ Diem took a job there and waited seven months. She ordered 62 brass rings under her mother's phone number. On the evening of the 9th, with Khanh gone and Mrs Le on the phone upstairs, she changed the whole tray.",
    "Nhẫn đồng nhẹ hơn nhiều nên cô gõ số trừ bì âm 45,3 gam để phiếu vẫn ra 232,6. Cô chỉ quên rằng cả khay không thể nhẹ hơn vàng nằm trong nó. ~ Brass is much lighter, so she keyed in a tray weight of minus 45.3 grams to make the slip say 232.6. She only forgot that a whole tray cannot weigh less than the gold in it.",
  ],
  path: [['kham:quay', 'giam:nhan'], [], ['hoi:khanh', 'hoi:le', 'hoi:thoai', 'tra:bai', 'tra:buu', 'kham:tu', 'kham:xuong']],
};
