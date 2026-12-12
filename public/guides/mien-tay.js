// Hướng dẫn chơi Bụi Đỏ. Every rule here mirrors src/games/mien-tay.js; update both together.
const seats = [
  ['Bạn', 50, 88, ''],
  ['1', 14, 66, 'A'],
  ['2', 14, 26, 'B'],
  ['3', 50, 8, 'C'],
  ['2', 86, 26, 'D'],
  ['1', 86, 66, 'E'],
];
const diagram = `<svg viewBox="0 0 100 100" width="260" height="260" role="img" aria-label="Sáu người ngồi quanh bàn. Hai người ngồi sát bạn cách 1, hai người kế tiếp cách 2, người đối diện cách 3." style="display:block;margin:12px auto;max-width:100%">
<ellipse cx="50" cy="48" rx="34" ry="32" fill="#7a3420" stroke="#4a2412" stroke-width="3"/>
${seats.map(([d, x, y, n]) => `<circle cx="${x}" cy="${y}" r="9" fill="${n ? '#3a140e' : '#ffd166'}" stroke="#f6ead0" stroke-width="1.5"/><text x="${x}" y="${y + 1.5}" text-anchor="middle" font-size="${n ? 7 : 5.5}" font-weight="700" fill="${n ? '#ffd166' : '#3a140e'}">${n ? d : 'Bạn'}</text>${n ? `<text x="${x}" y="${y + 15}" text-anchor="middle" font-size="5" fill="#f6ead0">${n}</text>` : ''}`).join('')}
</svg>`;

// An item may start with {kind:id …}: the pictures guide.js draws beside it.
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;

export default {
  title: 'Bụi Đỏ',
  sections: [
    {
      id: 'muc-tieu',
      h: 'Mục tiêu và các vai',
      html: `<p>Bụi Đỏ là trò đấu súng miền Viễn Tây với vai ẩn, cho 3 đến 8 người. Mỗi người nhận một vai bí mật; chỉ <b>Cảnh sát trưởng</b> lộ mặt. Ai bị hạ thì lật vai.</p>
${ul([
  '{role:sheriff} <b>Cảnh sát trưởng</b>: lộ mặt, có thêm 1 máu và đi trước. Thắng cùng phe luật pháp khi mọi Kẻ cướp và Kẻ phản bội đều bị loại.',
  '{role:deputy} <b>Phó cảnh sát</b>: bảo vệ Cảnh sát trưởng, thắng cùng phe luật pháp (kể cả khi Phó đã gục).',
  '{role:outlaw} <b>Kẻ cướp</b>: thắng khi Cảnh sát trưởng gục (kể cả khi Kẻ cướp đã gục), trừ trường hợp người duy nhất còn sống là Kẻ phản bội.',
  '{role:traitor} <b>Kẻ phản bội</b>: chỉ thắng khi Cảnh sát trưởng gục và mình là người duy nhất còn sống. Nghĩa là phải dọn sạch mọi người, hạ Cảnh sát trưởng sau cùng.',
])}
<p>Số vai theo số người:</p>
${ul([
  '3 người: Cảnh sát trưởng, 1 Kẻ cướp, 1 Kẻ phản bội.',
  '4 người: Cảnh sát trưởng, 1 Kẻ phản bội, 2 Kẻ cướp.',
  '5 người: Cảnh sát trưởng, 1 Phó, 1 Kẻ phản bội, 2 Kẻ cướp.',
  '6 người: Cảnh sát trưởng, 1 Phó, 1 Kẻ phản bội, 3 Kẻ cướp.',
  '7 người: Cảnh sát trưởng, 2 Phó, 1 Kẻ phản bội, 3 Kẻ cướp.',
  '8 người: Cảnh sát trưởng, 2 Phó, 2 Kẻ phản bội, 3 Kẻ cướp.',
])}`,
    },
    {
      id: 'chuan-bi',
      h: 'Chuẩn bị',
      html: `${ul([
  'Chủ phòng chọn số ghế quanh bàn (3 đến 8). Ghế nào chưa có người thì máy ngồi vào. Nếu số người trong phòng nhiều hơn số ghế đã chọn, mỗi người vẫn có một ghế.',
  'Chỗ ngồi, vai và nhân vật được chia ngẫu nhiên. Mỗi nhân vật có 3 hoặc 4 máu và một tài riêng.',
  'Mỗi người rút số lá bằng số máu tối đa của mình (Cảnh sát trưởng có thêm 1 máu nên rút thêm 1 lá).',
  'Chủ phòng bật/tắt bốn bản mở rộng trong phòng chờ: Gió Cát, Vàng Ròng, Tay Súng Lạ, Hàng Lậu.',
  'Cảnh sát trưởng đi trước, rồi lần lượt theo chiều kim đồng hồ.',
])}`,
    },
    {
      id: 'khoang-cach',
      h: 'Khoảng cách và tầm súng',
      html: `<p><b>Khoảng cách</b> từ bạn tới một người là số ghế ít nhất phải đi qua để tới họ, đi theo chiều nào ngắn hơn và chỉ tính người còn sống. Người gục thì ghế của họ bị bỏ qua, nên khoảng cách co lại.</p>
${diagram}
<p>Ví dụ 6 người: A và E ngồi sát bạn (cách 1), B và D cách 2, C ngồi đối diện cách 3.</p>
${ul([
  '<b>Ngựa ô</b> trước mặt một người: mọi người nhìn họ xa hơn 1.',
  '<b>Ống nhòm</b> trước mặt bạn: bạn nhìn mọi người gần hơn 1.',
  'Khoảng cách không bao giờ nhỏ hơn 1.',
  '<b>Tầm súng</b> là 1 nếu chưa có súng; súng cho tầm 1 đến 5. Bạn chỉ Nổ súng được người có khoảng cách không lớn hơn tầm súng của mình.',
  'Phi dao và Móc túi chỉ dùng với người cách đúng 1. Tay đôi, Phá bĩnh, Song sắt, Bẫy thú, Đổi chác nhắm được người ở bất kỳ đâu.',
])}
<p>Trên bàn, mỗi ghế ghi sẵn "cách N" tính từ bạn. Khi bạn chọn một lá cần nhắm, các ghế nhắm được sẽ sáng viền cam.</p>`,
    },
    {
      id: 'mot-luot',
      h: 'Một lượt chơi',
      html: `<ol>
<li><b>Đầu lượt</b>, theo thứ tự: lật thẻ sự kiện (chỉ khi có Gió Cát, ở lượt Cảnh sát trưởng từ vòng 2); Rắn chuông nếu đang có sự kiện đó; Bó thuốc nổ; Bẫy thú; Song sắt; tài Sơ Hiền. Xem mục Rút kiểm tra.</li>
<li><b>Rút 2 lá</b> (có thể nhiều hơn nhờ sự kiện hoặc tài nhân vật). Có Vàng Ròng thì nhận thêm 1 vàng.</li>
<li><b>Đánh bài</b> bao nhiêu lá tùy thích, theo thứ tự tùy ý. Giới hạn duy nhất: <b>Nổ súng chỉ 1 lần mỗi lượt</b> (Súng kíp liên thanh, sự kiện Hội chợ, Bé Lẹ và Đinh thúc ngựa nới giới hạn này). Lăn né và Ẩn nấp chỉ dùng khi bị tấn công.</li>
<li><b>Hết lượt</b>: bấm "Hết lượt". Nếu số lá trên tay nhiều hơn số máu hiện có, bạn phải chọn bỏ bớt cho vừa.</li>
</ol>
<p><b>Trang bị</b> (viền xanh lục hoặc nâu) đặt trước mặt và nằm đó tới khi bị lấy hay phá. Mỗi người không thể có hai món cùng tên. Chỉ được có một khẩu súng: đặt súng mới thì súng cũ bị bỏ. Song sắt và Bẫy thú đặt trước mặt người khác; Bó thuốc nổ đặt trước mặt chính bạn.</p>
<p>Chồng bài hết thì chồng bỏ được xào lại làm chồng bài mới.</p>`,
    },
    {
      id: 'phan-ung',
      h: 'Phản ứng khi bị tấn công',
      html: `<p>Khi bị nhắm, một khung hiện ngay trên bài của bạn để chọn cách phản ứng. Nếu bạn không có lá nào cứu được thì game tự tính là trúng, không cần bấm.</p>
${ul([
  '<b>Nổ súng, Phi dao</b>: đánh Lăn né để né, hoặc chịu mất 1 máu. Nếu có Thùng nước, game rút kiểm tra trước: ra ♥ thì coi như đã né một lần.',
  '<b>Mưa đạn</b>: lần lượt từng người khác phải Lăn né (hoặc Ẩn nấp), không thì mất 1 máu. Thùng nước vẫn dùng được.',
  '<b>Phục kích</b>: lần lượt từng người khác phải bỏ 1 lá Nổ súng (hoặc Ẩn nấp), không thì mất 1 máu.',
  '<b>Tay đôi</b>: người bị thách bỏ 1 lá Nổ súng trước, rồi tới người thách, cứ thế luân phiên. Ai không bỏ được (hoặc chọn chịu thua) mất 1 máu. Ẩn nấp chấm dứt Tay đôi, không ai mất máu.',
  'Có lúc cần <b>2 lá Lăn né</b> mới né được một phát Nổ súng (Đạn bạc, Hoàng hôn đỏ). Thùng nước ra ♥ tính là một lá. Không đủ số lá cần thì phát đó trúng, bạn không mất lá Lăn né nào.',
  '<b>Sắp gục</b>: khi máu về 0 hoặc thấp hơn, bạn được uống Vại bia (hoặc Rượu mạnh) ngay lúc đó, kể cả ngoài lượt, cho tới khi máu lên lại ít nhất 1. Chỉ uống được nếu bài trên tay đủ để cứu sống. Bia vô dụng khi chỉ còn 2 người sống, và khi đang có sự kiện Nắng cháy da.',
])}
<p>Trong lúc chờ một người phản ứng, ghế của họ có viền xanh đứt nét và dòng trạng thái ghi "Đang chờ …".</p>`,
    },
    {
      id: 'rut-kiem-tra',
      h: 'Rút kiểm tra',
      html: `<p>"Rút kiểm tra" là lật lá trên cùng của chồng bài xuống chồng bỏ và xem chất của nó. Mỗi lá bài có chất (♥ ♦ ♣ ♠) và số ở góc trái trên.</p>
${ul([
  '<b>Song sắt</b>: đầu lượt người bị nhốt rút kiểm tra. Ra ♥ thì thoát và chơi bình thường; chất khác thì mất trọn lượt đó. Dù thế nào Song sắt cũng bị bỏ sau lần kiểm tra. Không thể nhốt Cảnh sát trưởng.',
  '<b>Bó thuốc nổ</b>: đầu lượt người đang giữ rút kiểm tra. Ra ♠ từ 2 tới 9 thì nổ: mất 3 máu, thuốc nổ bị bỏ. Không thì chuyền sang người còn sống kế tiếp theo chiều kim đồng hồ.',
  '<b>Thùng nước</b>: mỗi khi bị Nổ súng, Phi dao hoặc Mưa đạn, rút kiểm tra; ra ♥ thì coi như đã né một lần.',
  '<b>Bẫy thú</b> (Hàng Lậu): đầu lượt rút kiểm tra; ra ♣ thì mất 1 máu. Bẫy bị bỏ sau đó.',
  '<b>Rắn chuông</b> (sự kiện): đầu lượt rút kiểm tra; ra ♠ thì mất 1 máu.',
  '<b>Trăng máu</b> (sự kiện): mọi lá rút kiểm tra đều coi như ♥.',
])}`,
    },
    {
      id: 'ha-nguoi',
      h: 'Hạ người và thưởng phạt',
      html: `${ul([
  'Người gục lật vai. Toàn bộ bài trên tay và trước mặt họ bị bỏ; đồ mua ở tiệm trả về tiệm.',
  'Hạ được một <b>Kẻ cướp</b>: người hạ rút 3 lá thưởng.',
  '<b>Cảnh sát trưởng hạ nhầm Phó cảnh sát</b>: Cảnh sát trưởng phải bỏ hết bài trên tay và trước mặt.',
  'Thưởng khác: sự kiện Treo thưởng cho thêm 2 lá, Hai Lúa hồi 1 máu, Vàng Ròng cho 2 vàng.',
  'Mất máu vì Bó thuốc nổ, Bẫy thú hay Rắn chuông thì không ai được tính là người hạ.',
  'Game kiểm tra thắng thua ngay khi có người gục; nếu ván kết thúc thì không phát thưởng nữa.',
])}`,
    },
    {
      id: 'la-bai',
      h: 'Tất cả lá bài',
      html: `<p>Bộ bài cơ bản có 79 lá. Màu viền: đỏ là tấn công, xanh dương là phòng thủ, cam là hồi máu, tím là hành động, xanh lục là trang bị, nâu là súng.</p>
${ul([
  '{card:shot} <b>Nổ súng</b> (24 lá): bắn một người trong tầm súng; họ phải Lăn né, không thì mất 1 máu. Mỗi lượt 1 lần.',
  '{card:dodge} <b>Lăn né</b> (12): chỉ dùng khi bị Nổ súng, Phi dao hoặc Mưa đạn.',
  '{card:beer} <b>Vại bia</b> (6): hồi 1 máu. Chỉ đánh được khi đang mất máu. Dùng được lúc sắp gục. Vô dụng khi chỉ còn 2 người.',
  '{card:saloon} <b>Tiệc quán</b> (1): mọi người còn sống hồi 1 máu. Đánh được khi có ít nhất một người đang mất máu.',
  '{card:store} <b>Chợ phiên</b> (2): lật số lá bằng số người còn sống. Lần lượt từ bạn theo chiều kim đồng hồ, mỗi người chọn 1 lá.',
  '{card:duel} <b>Tay đôi</b> (3): thách một người bất kỳ (xem Phản ứng khi bị tấn công).',
  '{card:volley} <b>Mưa đạn</b> (1): bắn mọi người khác, ai không né được mất 1 máu.',
  '{card:ambush} <b>Phục kích</b> (2): mọi người khác phải bỏ 1 Nổ súng, không thì mất 1 máu.',
  '{card:steal} <b>Móc túi</b> (4): lấy 1 lá của người cách 1: hoặc 1 lá ngẫu nhiên trên tay, hoặc một món bạn chọn trước mặt họ.',
  '{card:sabot} <b>Phá bĩnh</b> (4): như Móc túi nhưng nhắm ai cũng được, và lá đó bị bỏ chứ không về tay bạn.',
  '{card:mail card:coach} <b>Bưu kiện</b> (2): rút 2 lá. <b>Xe thư</b> (1): rút 3 lá.',
  '{card:jail} <b>Song sắt</b> (3): đặt trước mặt người khác (trừ Cảnh sát trưởng).',
  '{card:dyn} <b>Bó thuốc nổ</b> (1): đặt trước mặt bạn, chuyền dần quanh bàn tới khi nổ.',
  '{card:barrel card:scope card:horse} <b>Thùng nước</b> (2), <b>Ống nhòm</b> (1), <b>Ngựa ô</b> (2): trang bị cho bạn (xem các mục trên).',
  '{card:w1 card:w2 card:w3 card:w4 card:w5} <b>Súng</b>: Súng kíp liên thanh (2 lá, tầm 1, Nổ súng không giới hạn), Súng lục nòng bạc (3 lá, tầm 2), Súng trường ngắn (tầm 3), Súng săn (tầm 4), Súng bắn tỉa (tầm 5).',
])}`,
    },
    {
      id: 'nhan-vat',
      h: 'Nhân vật',
      html: `<p>Nhân vật có 4 máu, trừ những người ghi 3 máu. Bấm giữ hoặc rê chuột lên tên nhân vật trên bàn để xem tài.</p>
${ul([
  '{char:ba-rau} <b>Ba Râu</b>: rút bài đầu lượt mà chưa có súng thì rút thêm 1 lá.',
  '{char:co-sao} <b>Cô Sáo</b>: mỗi lần né được Nổ súng, Phi dao hay Mưa đạn (bằng Lăn né hoặc Thùng nước), rút 1 lá.',
  '{char:lao-tho} <b>Lão Thồ</b>: cuối lượt được giữ số lá bằng máu tối đa, không phải máu hiện tại.',
  '{char:bay-tia} <b>Bảy Tỉa</b>: Nổ súng của bạn không bị Thùng nước chặn.',
  '{char:sau-bac} <b>Sáu Bạc</b>: lá rút kiểm tra của bạn có chất ♦ thật thì bạn lấy luôn lá đó lên tay (kết quả kiểm tra vẫn tính như bình thường).',
  '{char:tam-thuoc} <b>Tám Thuốc</b> (3 máu): Vại bia và Rượu mạnh hồi cho bạn thêm 1 máu.',
  '{char:chin-bai} <b>Cô Chín Bài</b>: mỗi lượt một lần, bỏ 1 lá bất kỳ để rút 1 lá (nút "Tài: bỏ 1 rút 1").',
  '{char:mat-ung} <b>Mắt Ưng</b>: Móc túi được người ở bất kỳ khoảng cách nào.',
  '{char:ut-gan} <b>Út Gan</b>: trong Tay đôi và Phục kích được bỏ Lăn né thay cho Nổ súng.',
  '{char:bon-thep} <b>Bốn Thép</b> (3 máu): Mưa đạn và Phục kích không ảnh hưởng tới bạn.',
  '{char:tu-nhan} <b>Ông Tư Nhàn</b>: hết lượt mà cả lượt không đánh lá nào thì hồi 1 máu (bán bài, mua đồ, dùng tài không tính là đánh).',
  '{char:hong-quan} <b>Bà Hồng Quán</b>: mỗi khi có người uống Vại bia hoặc Rượu mạnh (kể cả bạn), bạn rút 1 lá.',
  '{char:thay-dong} <b>Thầy Đồng</b>: thuốc nổ không bao giờ nổ ở chỗ bạn, luôn chuyền đi; thoát Song sắt khi rút ra ♥ hoặc ♦.',
  '{char:chi-dao} <b>Chị Dao</b>: Nổ súng của bạn trúng người đang không còn lá nào trên tay thì gây 2 máu.',
  '{char:hai-lua} <b>Hai Lúa</b>: mỗi khi hạ được một người, hồi 1 máu.',
  '{char:be-le} <b>Bé Lẹ</b> (3 máu): mỗi lượt được Nổ súng 2 lần.',
])}
<p>Bản mở rộng Tay Súng Lạ thêm 8 người:</p>
${ul([
  '{char:ong-mo} <b>Ông Mỏ</b>: dùng được Lăn né như Vại bia (hồi 1 máu), trong lượt mình hay lúc sắp gục. Lá này không làm Bà Hồng Quán rút bài và không được Tám Thuốc cộng thêm.',
  '{char:co-dan} <b>Cô Đàn</b> (3 máu): mỗi khi có người khác bị loại, hồi 1 máu.',
  '{char:lao-san} <b>Lão Săn</b>: mỗi khi Nổ súng hay Phi dao của bạn bị né (cả bằng Thùng nước), rút 1 lá.',
  '{char:chu-tiem} <b>Chủ Tiệm</b>: 2 lá đầu tiên rút đầu lượt cùng chất thì rút thêm 1 lá.',
  '{char:ke-la} <b>Kẻ Lạ</b>: không ai Móc túi, Phá bĩnh hay Đổi chác được với bạn.',
  '{char:ba-goa} <b>Bà Góa Đen</b>: ai dùng Nổ súng làm bạn mất máu phải bỏ 1 lá ngẫu nhiên trên tay.',
  '{char:cuoi-khay} <b>Cười Khẩy</b>: mỗi khi Nổ súng của bạn làm người khác mất máu, rút 1 lá.',
  '{char:so-hien} <b>Sơ Hiền</b>: đầu lượt, nếu đang mất máu, rút kiểm tra; ra ♥ thì hồi 1 máu.',
])}`,
    },
    {
      id: 'ban-mo-rong',
      h: 'Bản mở rộng',
      html: `<h3>Gió Cát: bộ sự kiện</h3>
<p>Bộ gồm 9 thẻ rút ngẫu nhiên trong 12 thẻ dưới đây, cộng thẻ Hoàng hôn đỏ luôn nằm cuối. Từ vòng 2, mỗi khi tới lượt Cảnh sát trưởng thì lật một thẻ. Thẻ đó có hiệu lực với mọi người tới khi lật thẻ tiếp theo. Hoàng hôn đỏ giữ tới hết ván.</p>
${ul([
  '{event:calm} <b>Trời yên gió lặng</b>: không có gì đặc biệt.',
  '{event:heat} <b>Nắng cháy da</b>: Vại bia và Rượu mạnh không có tác dụng, kể cả lúc sắp gục.',
  '{event:rain} <b>Mưa đầu mùa</b>: rút bài đầu lượt thêm 1 lá.',
  '{event:dust} <b>Bão cát</b>: mọi khoảng cách đều bằng 1.',
  '{event:fest} <b>Hội chợ</b>: Nổ súng không giới hạn số lần mỗi lượt.',
  '{event:moon} <b>Trăng máu</b>: mọi lá rút kiểm tra coi như ♥.',
  '{event:sunday} <b>Ngày nghỉ</b>: không ai được Nổ súng hay đấu Tay đôi.',
  '{event:rail} <b>Đường ray mới</b>: Ngựa ô, Ống nhòm, Kính ngắm và Ủng da rắn mất tác dụng.',
  '{event:snake} <b>Rắn chuông</b>: đầu lượt rút kiểm tra; ra ♠ thì mất 1 máu.',
  '{event:brew} <b>Rượu lậu</b>: Vại bia và Rượu mạnh hồi thêm 1 máu.',
  '{event:drought} <b>Hạn hán</b>: cuối lượt chỉ được giữ tối đa 3 lá.',
  '{event:bounty} <b>Treo thưởng</b>: ai hạ được người khác rút thêm 2 lá.',
  '{event:dusk} <b>Hoàng hôn đỏ</b> (thẻ cuối): cần 2 lá Lăn né để né một phát Nổ súng.',
])}
<h3>Vàng Ròng: vàng và tiệm tạp hóa</h3>
${ul([
  'Mỗi người bắt đầu với 1 vàng và nhận thêm 1 vàng mỗi khi rút bài đầu lượt. Hạ được một người: thêm 2 vàng.',
  'Trong lượt của mình, mỗi lượt được bán 1 lá trên tay lấy 1 vàng.',
  'Tiệm luôn bày 3 món. Mua trong lượt của mình bao nhiêu tùy túi tiền; món đã mua được thay ngay bằng món mới.',
  '{item:whistle item:tonic item:map item:bullet} Dùng ngay: <b>Còi tàu</b> (1 vàng, rút 1 lá), <b>Thuốc bổ</b> (2 vàng, hồi 1 máu), <b>Bản đồ kho báu</b> (2 vàng, rút 2 lá), <b>Đạn bạc</b> (2 vàng, lượt này mỗi phát Nổ súng của bạn cần thêm 1 Lăn né mới né được).',
  '{item:spurs item:charm item:lens item:boots item:vest} Giữ trước mặt (không có hai món cùng tên): <b>Đinh thúc ngựa</b> (3 vàng, Nổ súng thêm 1 lần mỗi lượt), <b>Bùa móng ngựa</b> (3 vàng, lần đầu sắp gục thì bùa vỡ và bạn còn 1 máu), <b>Kính ngắm</b> (3 vàng, nhìn mọi người gần hơn 1), <b>Ủng da rắn</b> (3 vàng, mọi người nhìn bạn xa hơn 1), <b>Áo da bò</b> (4 vàng, +1 máu tối đa và hồi 1 máu).',
])}
<h3>Tay Súng Lạ: 8 nhân vật mới</h3>
<p>Thêm Ông Mỏ, Cô Đàn, Lão Săn, Chủ Tiệm, Kẻ Lạ, Bà Góa Đen, Cười Khẩy, Sơ Hiền vào nhóm nhân vật được chia (xem mục Nhân vật).</p>
<h3>Hàng Lậu: 14 lá mới</h3>
${ul([
  '{card:whiskey} <b>Rượu mạnh</b> (2 lá): hồi 2 máu, dùng như Vại bia (cả lúc sắp gục).',
  '{card:trap} <b>Bẫy thú</b> (2): đặt trước mặt người khác; đầu lượt họ rút kiểm tra, ra ♣ thì mất 1 máu. Bẫy bị bỏ sau đó.',
  '{card:hide} <b>Ẩn nấp</b> (3): khi bị tấn công, thoát Mưa đạn, Phục kích hoặc chấm dứt Tay đôi.',
  '{card:knife} <b>Phi dao</b> (3): tấn công người cách 1, không tính vào giới hạn Nổ súng, né bằng Lăn né.',
  '{card:shotgun} <b>Súng hai nòng</b> (1): tầm 2; Nổ súng của bạn không bị Thùng nước chặn.',
  '{card:swap} <b>Đổi chác</b> (2): lấy 1 lá ngẫu nhiên trên tay một người, rồi trả họ 1 lá ngẫu nhiên trên tay bạn (có thể đúng lá vừa lấy).',
  '{card:fire} <b>Cháy kho</b> (1): mọi người khác bỏ 1 lá ngẫu nhiên trên tay.',
])}`,
    },
    {
      id: 'het-gio',
      h: 'Hết giờ và máy tự đánh',
      html: `${ul([
  'Bị tấn công mà 45 giây không phản ứng: game tự chọn thay bạn như máy (có Lăn né thì né, có bia thì uống…).',
  'Tới lượt mà 150 giây không làm gì: lượt tự kết thúc; nếu thừa bài, game tự bỏ những lá ít giá trị nhất.',
  'Máy chỉ biết vai của chính nó và vai Cảnh sát trưởng. Nó đoán phe người khác qua việc ai bắn ai.',
  'Người đã gục vẫn xem được cả ván nhưng không thao tác được.',
])}`,
    },
    {
      id: 'meo',
      h: 'Mẹo',
      html: `${ul([
  'Giữ lại ít nhất một lá Lăn né và một Vại bia nếu được.',
  'Đừng vội lộ phe. Bắn Cảnh sát trưởng là cách nhanh nhất để mọi người biết bạn là Kẻ cướp.',
  'Kẻ phản bội nên giúp Cảnh sát trưởng lúc đầu, và chỉ trở mặt khi bàn chỉ còn hai người.',
  'Cảnh sát trưởng cẩn thận với Mưa đạn và Phục kích: chúng trúng cả Phó cảnh sát.',
  'Súng tầm xa và Ngựa ô quyết định ai bắn tới ai. Móc túi hoặc Phá bĩnh món đó của đối thủ thường đáng giá hơn một phát súng.',
])}`,
    },
    {
      id: 'hoi-dap',
      h: 'Câu hỏi thường gặp',
      html: `<dl>
<dt>Sao tôi không bấm được lá Nổ súng?</dt><dd>Hoặc lượt này bạn đã bắn đủ số lần, hoặc không ai trong tầm, hoặc đang có sự kiện Ngày nghỉ. Chạm vào lá sẽ hiện lý do.</dd>
<dt>Tôi có bao nhiêu Lăn né thì phải dùng hết không?</dt><dd>Không. Mỗi phát chỉ tốn đúng số lá cần để né.</dd>
<dt>Có hai lá Song sắt trước mặt cùng lúc được không?</dt><dd>Không. Mỗi người không thể có hai món cùng tên trước mặt.</dd>
<dt>Bó thuốc nổ chuyền sang người đã gục không?</dt><dd>Không, nó luôn chuyền sang người còn sống kế tiếp.</dd>
<dt>Còn 2 người thì Vại bia có cứu được không?</dt><dd>Không. Khi chỉ còn 2 người sống, bia và Rượu mạnh không có tác dụng (Tiệc quán và Thuốc bổ vẫn hồi máu).</dd>
<dt>Phó cảnh sát gục rồi thì có thắng không?</dt><dd>Có, nếu phe luật pháp thắng. Tương tự, Kẻ cướp đã gục vẫn thắng nếu Cảnh sát trưởng gục mà Kẻ phản bội chưa là người cuối cùng.</dd>
</dl>`,
    },
  ],
};
