// Hướng dẫn chơi BANG!. Every rule here mirrors src/games/mien-tay.js; update both together.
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
  title: 'BANG!',
  sections: [
    {
      id: 'muc-tieu',
      h: 'Mục tiêu và các vai',
      html: `<p>BANG! là trò đấu súng miền Viễn Tây với vai ẩn, cho 3 đến 8 người. Mỗi người nhận một vai bí mật; chỉ <b>Cảnh sát trưởng</b> lộ mặt. Ai bị hạ thì lật vai.</p>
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
  'Chủ phòng bật/tắt bốn bản mở rộng trong phòng chờ: High Noon, Gold Rush, Dodge City (nhân vật), Dodge City (lá bài).',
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
  '<b>Mustang</b> trước mặt một người: mọi người nhìn họ xa hơn 1.',
  '<b>Scope</b> trước mặt bạn: bạn nhìn mọi người gần hơn 1.',
  'Khoảng cách không bao giờ nhỏ hơn 1.',
  '<b>Tầm súng</b> là 1 nếu chưa có súng; súng cho tầm 1 đến 5. Bạn chỉ đánh Bang! được người có khoảng cách không lớn hơn tầm súng của mình.',
  'Knife và Panic! chỉ dùng với người cách đúng 1. Duel, Cat Balou, Jail, Bẫy thú, Đổi chác nhắm được người ở bất kỳ đâu.',
])}
<p>Trên bàn, mỗi ghế ghi sẵn "cách N" tính từ bạn. Khi bạn chọn một lá cần nhắm, các ghế nhắm được sẽ sáng viền cam.</p>`,
    },
    {
      id: 'mot-luot',
      h: 'Một lượt chơi',
      html: `<ol>
<li><b>Đầu lượt</b>, theo thứ tự: lật thẻ sự kiện (chỉ khi có High Noon, ở lượt Cảnh sát trưởng từ vòng 2); Rắn chuông nếu đang có sự kiện đó; Dynamite; Bẫy thú; Jail; tài Vera Custer. Xem mục Rút kiểm tra.</li>
<li><b>Rút 2 lá</b> (có thể nhiều hơn nhờ sự kiện hoặc tài nhân vật). Có Gold Rush thì nhận thêm 1 vàng.</li>
<li><b>Đánh bài</b> bao nhiêu lá tùy thích, theo thứ tự tùy ý. Giới hạn duy nhất: <b>Bang! chỉ 1 lần mỗi lượt</b> (Volcanic, sự kiện Shootout, Willy the Kid và Đinh thúc ngựa nới giới hạn này). Missed! và Escape chỉ dùng khi bị tấn công.</li>
<li><b>Hết lượt</b>: bấm "Hết lượt". Nếu số lá trên tay nhiều hơn số máu hiện có, bạn phải chọn bỏ bớt cho vừa.</li>
</ol>
<p><b>Trang bị</b> (viền xanh lục hoặc nâu) đặt trước mặt và nằm đó tới khi bị lấy hay phá. Mỗi người không thể có hai món cùng tên. Chỉ được có một khẩu súng: đặt súng mới thì súng cũ bị bỏ. Jail và Bẫy thú đặt trước mặt người khác; Dynamite đặt trước mặt chính bạn.</p>
<p>Chồng bài hết thì chồng bỏ được xào lại làm chồng bài mới.</p>`,
    },
    {
      id: 'phan-ung',
      h: 'Phản ứng khi bị tấn công',
      html: `<p>Khi bị nhắm, một khung hiện ngay trên bài của bạn để chọn cách phản ứng. Nếu bạn không có lá nào cứu được thì game tự tính là trúng, không cần bấm.</p>
${ul([
  '<b>Bang!, Knife</b>: đánh Missed! để né, hoặc chịu mất 1 máu. Nếu có Barrel, game rút kiểm tra trước: ra ♥ thì coi như đã né một lần.',
  '<b>Gatling</b>: lần lượt từng người khác phải đánh Missed! (hoặc Escape), không thì mất 1 máu. Barrel vẫn dùng được.',
  '<b>Indians!</b>: lần lượt từng người khác phải bỏ 1 lá Bang! (hoặc Escape), không thì mất 1 máu.',
  '<b>Duel</b>: người bị thách bỏ 1 lá Bang! trước, rồi tới người thách, cứ thế luân phiên. Ai không bỏ được (hoặc chọn chịu thua) mất 1 máu. Escape chấm dứt Duel, không ai mất máu.',
  'Có lúc cần <b>2 lá Missed!</b> mới né được một phát Bang! (Đạn bạc, High Noon). Barrel ra ♥ tính là một lá. Không đủ số lá cần thì phát đó trúng, bạn không mất lá Missed! nào.',
  '<b>Sắp gục</b>: khi máu về 0 hoặc thấp hơn, bạn được uống Beer (hoặc Whisky) ngay lúc đó, kể cả ngoài lượt, cho tới khi máu lên lại ít nhất 1. Chỉ uống được nếu bài trên tay đủ để cứu sống. Bia vô dụng khi chỉ còn 2 người sống, và khi đang có sự kiện The Reverend.',
])}
<p>Trong lúc chờ một người phản ứng, ghế của họ có viền xanh đứt nét và dòng trạng thái ghi "Đang chờ …".</p>`,
    },
    {
      id: 'rut-kiem-tra',
      h: 'Rút kiểm tra',
      html: `<p>"Rút kiểm tra" là lật lá trên cùng của chồng bài xuống chồng bỏ và xem chất của nó. Mỗi lá bài có chất (♥ ♦ ♣ ♠) và số ở góc trái trên.</p>
${ul([
  '<b>Jail</b>: đầu lượt người bị nhốt rút kiểm tra. Ra ♥ thì thoát và chơi bình thường; chất khác thì mất trọn lượt đó. Dù thế nào Jail cũng bị bỏ sau lần kiểm tra. Không thể nhốt Cảnh sát trưởng.',
  '<b>Dynamite</b>: đầu lượt người đang giữ rút kiểm tra. Ra ♠ từ 2 tới 9 thì nổ: mất 3 máu, thuốc nổ bị bỏ. Không thì chuyền sang người còn sống kế tiếp theo chiều kim đồng hồ.',
  '<b>Barrel</b>: mỗi khi bị Bang!, Knife hoặc Gatling, rút kiểm tra; ra ♥ thì coi như đã né một lần.',
  '<b>Bẫy thú</b> (Dodge City): đầu lượt rút kiểm tra; ra ♣ thì mất 1 máu. Bẫy bị bỏ sau đó.',
  '<b>Rắn chuông</b> (sự kiện): đầu lượt rút kiểm tra; ra ♠ thì mất 1 máu.',
  '<b>Blessing</b> (sự kiện): mọi lá rút kiểm tra đều coi như ♥.',
])}`,
    },
    {
      id: 'ha-nguoi',
      h: 'Hạ người và thưởng phạt',
      html: `${ul([
  'Người gục lật vai. Toàn bộ bài trên tay và trước mặt họ bị bỏ; đồ mua ở tiệm trả về tiệm.',
  'Hạ được một <b>Kẻ cướp</b>: người hạ rút 3 lá thưởng.',
  '<b>Cảnh sát trưởng hạ nhầm Phó cảnh sát</b>: Cảnh sát trưởng phải bỏ hết bài trên tay và trước mặt.',
  'Thưởng khác: sự kiện Treo thưởng cho thêm 2 lá, Vulture Sam hồi 1 máu, Gold Rush cho 2 vàng.',
  'Mất máu vì Dynamite, Bẫy thú hay Rắn chuông thì không ai được tính là người hạ.',
  'Game kiểm tra thắng thua ngay khi có người gục; nếu ván kết thúc thì không phát thưởng nữa.',
])}`,
    },
    {
      id: 'la-bai',
      h: 'Tất cả lá bài',
      html: `<p>Bộ bài cơ bản có 79 lá. Màu viền: đỏ là tấn công, xanh dương là phòng thủ, cam là hồi máu, tím là hành động, xanh lục là trang bị, nâu là súng.</p>
${ul([
  '{card:shot} <b>Bang!</b> (24 lá): bắn một người trong tầm súng; họ phải đánh Missed!, không thì mất 1 máu. Mỗi lượt 1 lần.',
  '{card:dodge} <b>Missed!</b> (12): chỉ dùng khi bị Bang!, Knife hoặc Gatling.',
  '{card:beer} <b>Beer</b> (6): hồi 1 máu. Chỉ đánh được khi đang mất máu. Dùng được lúc sắp gục. Vô dụng khi chỉ còn 2 người.',
  '{card:saloon} <b>Saloon</b> (1): mọi người còn sống hồi 1 máu. Đánh được khi có ít nhất một người đang mất máu.',
  '{card:store} <b>General Store</b> (2): lật số lá bằng số người còn sống. Lần lượt từ bạn theo chiều kim đồng hồ, mỗi người chọn 1 lá.',
  '{card:duel} <b>Duel</b> (3): thách một người bất kỳ (xem Phản ứng khi bị tấn công).',
  '{card:volley} <b>Gatling</b> (1): bắn mọi người khác, ai không né được mất 1 máu.',
  '{card:ambush} <b>Indians!</b> (2): mọi người khác phải bỏ 1 Bang!, không thì mất 1 máu.',
  '{card:steal} <b>Panic!</b> (4): lấy 1 lá của người cách 1: hoặc 1 lá ngẫu nhiên trên tay, hoặc một món bạn chọn trước mặt họ.',
  '{card:sabot} <b>Cat Balou</b> (4): như Panic! nhưng nhắm ai cũng được, và lá đó bị bỏ chứ không về tay bạn.',
  '{card:mail card:coach} <b>Stagecoach</b> (2): rút 2 lá. <b>Wells Fargo</b> (1): rút 3 lá.',
  '{card:jail} <b>Jail</b> (3): đặt trước mặt người khác (trừ Cảnh sát trưởng).',
  '{card:dyn} <b>Dynamite</b> (1): đặt trước mặt bạn, chuyền dần quanh bàn tới khi nổ.',
  '{card:barrel card:scope card:horse} <b>Barrel</b> (2), <b>Scope</b> (1), <b>Mustang</b> (2): trang bị cho bạn (xem các mục trên).',
  '{card:w1 card:w2 card:w3 card:w4 card:w5} <b>Súng</b>: Volcanic (2 lá, tầm 1, Bang! không giới hạn), Schofield (3 lá, tầm 2), Remington (tầm 3), Rev. Carabine (tầm 4), Winchester (tầm 5).',
])}`,
    },
    {
      id: 'nhan-vat',
      h: 'Nhân vật',
      html: `<p>Nhân vật có 4 máu, trừ những người ghi 3 máu. Bấm giữ hoặc rê chuột lên tên nhân vật trên bàn để xem tài. Tên lấy theo BANG!, còn tài là của riêng bàn này, nên hãy đọc lại kể cả khi bạn đã quen bản gốc.</p>
${ul([
  '{char:ba-rau} <b>Kit Carlson</b>: rút bài đầu lượt mà chưa có súng thì rút thêm 1 lá.',
  '{char:co-sao} <b>Molly Stark</b>: mỗi lần né được Bang!, Knife hay Gatling (bằng Missed! hoặc Barrel), rút 1 lá.',
  '{char:lao-tho} <b>Sean Mallory</b>: cuối lượt được giữ số lá bằng máu tối đa, không phải máu hiện tại.',
  '{char:bay-tia} <b>Slab the Killer</b>: Bang! của bạn không bị Barrel chặn.',
  '{char:sau-bac} <b>Black Jack</b>: lá rút kiểm tra của bạn có chất ♦ thật thì bạn lấy luôn lá đó lên tay (kết quả kiểm tra vẫn tính như bình thường).',
  '{char:tam-thuoc} <b>Tequila Joe</b> (3 máu): Beer và Whisky hồi cho bạn thêm 1 máu.',
  '{char:chin-bai} <b>Suzy Lafayette</b>: mỗi lượt một lần, bỏ 1 lá bất kỳ để rút 1 lá (nút "Tài: bỏ 1 rút 1").',
  '{char:mat-ung} <b>Rose Doolan</b>: dùng Panic! được với người ở bất kỳ khoảng cách nào.',
  '{char:ut-gan} <b>Calamity Janet</b>: trong Duel và Indians! được bỏ Missed! thay cho Bang!',
  '{char:bon-thep} <b>Paul Regret</b> (3 máu): Gatling và Indians! không ảnh hưởng tới bạn.',
  '{char:tu-nhan} <b>Sid Ketchum</b>: hết lượt mà cả lượt không đánh lá nào thì hồi 1 máu (bán bài, mua đồ, dùng tài không tính là đánh).',
  '{char:hong-quan} <b>Madam Yto</b>: mỗi khi có người uống Beer hoặc Whisky (kể cả bạn), bạn rút 1 lá.',
  '{char:thay-dong} <b>Lucky Duke</b>: thuốc nổ không bao giờ nổ ở chỗ bạn, luôn chuyền đi; thoát Jail khi rút ra ♥ hoặc ♦.',
  '{char:chi-dao} <b>Jesse Jones</b>: Bang! của bạn trúng người đang không còn lá nào trên tay thì gây 2 máu.',
  '{char:hai-lua} <b>Vulture Sam</b>: mỗi khi hạ được một người, hồi 1 máu.',
  '{char:be-le} <b>Willy the Kid</b> (3 máu): mỗi lượt được đánh 2 lá Bang!',
])}
<p>Bản mở rộng <b>Dodge City</b> thêm 8 người:</p>
${ul([
  '{char:ong-mo} <b>Elena Fuente</b>: dùng được Missed! như Beer (hồi 1 máu), trong lượt mình hay lúc sắp gục. Lá này không làm Madam Yto rút bài và không được Tequila Joe cộng thêm.',
  '{char:co-dan} <b>Greg Digger</b> (3 máu): mỗi khi có người khác bị loại, hồi 1 máu.',
  '{char:lao-san} <b>Herb Hunter</b>: mỗi khi Bang! hay Knife của bạn bị né (cả bằng Barrel), rút 1 lá.',
  '{char:chu-tiem} <b>Pixie Pete</b>: 2 lá đầu tiên rút đầu lượt cùng chất thì rút thêm 1 lá.',
  '{char:ke-la} <b>Apache Kid</b>: không ai dùng được Panic!, Cat Balou hay Đổi chác với bạn.',
  '{char:ba-goa} <b>Belle Star</b>: ai dùng Bang! làm bạn mất máu phải bỏ 1 lá ngẫu nhiên trên tay.',
  '{char:cuoi-khay} <b>Chuck Wengam</b>: mỗi khi Bang! của bạn làm người khác mất máu, rút 1 lá.',
  '{char:so-hien} <b>Vera Custer</b>: đầu lượt, nếu đang mất máu, rút kiểm tra; ra ♥ thì hồi 1 máu.',
])}`,
    },
    {
      id: 'ban-mo-rong',
      h: 'Bản mở rộng',
      html: `<h3>High Noon: bộ sự kiện</h3>
<p>Bộ gồm 9 thẻ rút ngẫu nhiên trong 12 thẻ dưới đây, cộng thẻ High Noon luôn nằm cuối. Từ vòng 2, mỗi khi tới lượt Cảnh sát trưởng thì lật một thẻ. Thẻ đó có hiệu lực với mọi người tới khi lật thẻ tiếp theo. High Noon giữ tới hết ván.</p>
${ul([
  '{event:calm} <b>Trời yên gió lặng</b>: không có gì đặc biệt.',
  '{event:heat} <b>The Reverend</b>: Beer và Whisky không có tác dụng, kể cả lúc sắp gục.',
  '{event:rain} <b>Train Arrival</b>: rút bài đầu lượt thêm 1 lá.',
  '{event:dust} <b>Ambush</b>: mọi khoảng cách đều bằng 1.',
  '{event:fest} <b>Shootout</b>: Bang! không giới hạn số lần mỗi lượt.',
  '{event:moon} <b>Blessing</b>: mọi lá rút kiểm tra coi như ♥.',
  '{event:sunday} <b>The Sermon</b>: không ai được đánh Bang! hay đấu Duel.',
  '{event:rail} <b>Lasso</b>: Mustang, Scope, Binocular và Boots mất tác dụng.',
  '{event:snake} <b>Rắn chuông</b>: đầu lượt rút kiểm tra; ra ♠ thì mất 1 máu.',
  '{event:brew} <b>Rượu lậu</b>: Beer và Whisky hồi thêm 1 máu.',
  '{event:drought} <b>Hạn hán</b>: cuối lượt chỉ được giữ tối đa 3 lá.',
  '{event:bounty} <b>Treo thưởng</b>: ai hạ được người khác rút thêm 2 lá.',
  '{event:dusk} <b>High Noon</b> (thẻ cuối): cần 2 lá Missed! để né một phát Bang!',
])}
<h3>Gold Rush: vàng và tiệm tạp hóa</h3>
${ul([
  'Mỗi người bắt đầu với 1 vàng và nhận thêm 1 vàng mỗi khi rút bài đầu lượt. Hạ được một người: thêm 2 vàng.',
  'Trong lượt của mình, mỗi lượt được bán 1 lá trên tay lấy 1 vàng.',
  'Tiệm luôn bày 3 món. Mua trong lượt của mình bao nhiêu tùy túi tiền; món đã mua được thay ngay bằng món mới.',
  '{item:whistle item:tonic item:map item:bullet} Dùng ngay: <b>Union Pacific</b> (1 vàng, rút 1 lá), <b>Rhum</b> (2 vàng, hồi 1 máu), <b>Bản đồ kho báu</b> (2 vàng, rút 2 lá), <b>Đạn bạc</b> (2 vàng, lượt này mỗi phát Bang! của bạn cần thêm 1 Missed! mới né được).',
  '{item:spurs item:charm item:lens item:boots item:vest} Giữ trước mặt (không có hai món cùng tên): <b>Đinh thúc ngựa</b> (3 vàng, đánh Bang! thêm 1 lần mỗi lượt), <b>Horseshoe</b> (3 vàng, lần đầu sắp gục thì Horseshoe vỡ và bạn còn 1 máu), <b>Binocular</b> (3 vàng, nhìn mọi người gần hơn 1), <b>Boots</b> (3 vàng, mọi người nhìn bạn xa hơn 1), <b>Áo da bò</b> (4 vàng, +1 máu tối đa và hồi 1 máu).',
])}
<h3>Dodge City (nhân vật): 8 nhân vật mới</h3>
<p>Thêm Elena Fuente, Greg Digger, Herb Hunter, Pixie Pete, Apache Kid, Belle Star, Chuck Wengam, Vera Custer vào nhóm nhân vật được chia (xem mục Nhân vật).</p>
<h3>Dodge City (lá bài): 14 lá mới</h3>
${ul([
  '{card:whiskey} <b>Whisky</b> (2 lá): hồi 2 máu, dùng như Beer (cả lúc sắp gục).',
  '{card:trap} <b>Bẫy thú</b> (2): đặt trước mặt người khác; đầu lượt họ rút kiểm tra, ra ♣ thì mất 1 máu. Bẫy bị bỏ sau đó.',
  '{card:hide} <b>Escape</b> (3): khi bị tấn công, thoát Gatling, Indians! hoặc chấm dứt Duel.',
  '{card:knife} <b>Knife</b> (3): tấn công người cách 1, không tính vào giới hạn Bang!, né bằng Missed!',
  '{card:shotgun} <b>Shotgun</b> (1): tầm 2; Bang! của bạn không bị Barrel chặn.',
  '{card:swap} <b>Đổi chác</b> (2): lấy 1 lá ngẫu nhiên trên tay một người, rồi trả họ 1 lá ngẫu nhiên trên tay bạn (có thể đúng lá vừa lấy).',
  '{card:fire} <b>Brawl</b> (1): mọi người khác bỏ 1 lá ngẫu nhiên trên tay.',
])}`,
    },
    {
      id: 'het-gio',
      h: 'Hết giờ và máy tự đánh',
      html: `${ul([
  'Bị tấn công mà 45 giây không phản ứng: game tự chọn thay bạn như máy (có Missed! thì né, có bia thì uống…).',
  'Tới lượt mà 150 giây không làm gì: lượt tự kết thúc; nếu thừa bài, game tự bỏ những lá ít giá trị nhất.',
  'Máy chỉ biết vai của chính nó và vai Cảnh sát trưởng. Nó đoán phe người khác qua việc ai bắn ai.',
  'Người đã gục vẫn xem được cả ván nhưng không thao tác được.',
])}`,
    },
    {
      id: 'meo',
      h: 'Mẹo',
      html: `${ul([
  'Giữ lại ít nhất một lá Missed! và một Beer nếu được.',
  'Đừng vội lộ phe. Bắn Cảnh sát trưởng là cách nhanh nhất để mọi người biết bạn là Kẻ cướp.',
  'Kẻ phản bội nên giúp Cảnh sát trưởng lúc đầu, và chỉ trở mặt khi bàn chỉ còn hai người.',
  'Cảnh sát trưởng cẩn thận với Gatling và Indians!: chúng trúng cả Phó cảnh sát.',
  'Súng tầm xa và Mustang quyết định ai bắn tới ai. Panic! hoặc Cat Balou món đó của đối thủ thường đáng giá hơn một phát súng.',
])}`,
    },
    {
      id: 'hoi-dap',
      h: 'Câu hỏi thường gặp',
      html: `<dl>
<dt>Sao tôi không bấm được lá Bang!?</dt><dd>Hoặc lượt này bạn đã bắn đủ số lần, hoặc không ai trong tầm, hoặc đang có sự kiện The Sermon. Chạm vào lá sẽ hiện lý do.</dd>
<dt>Tôi có bao nhiêu Missed! thì phải dùng hết không?</dt><dd>Không. Mỗi phát chỉ tốn đúng số lá cần để né.</dd>
<dt>Có hai lá Jail trước mặt cùng lúc được không?</dt><dd>Không. Mỗi người không thể có hai món cùng tên trước mặt.</dd>
<dt>Dynamite chuyền sang người đã gục không?</dt><dd>Không, nó luôn chuyền sang người còn sống kế tiếp.</dd>
<dt>Còn 2 người thì Beer có cứu được không?</dt><dd>Không. Khi chỉ còn 2 người sống, bia và Whisky không có tác dụng (Saloon và Rhum vẫn hồi máu).</dd>
<dt>Phó cảnh sát gục rồi thì có thắng không?</dt><dd>Có, nếu phe luật pháp thắng. Tương tự, Kẻ cướp đã gục vẫn thắng nếu Cảnh sát trưởng gục mà Kẻ phản bội chưa là người cuối cùng.</dd>
</dl>`,
    },
  ],
};
