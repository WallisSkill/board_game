// Hướng dẫn chơi BANG!. Every rule here mirrors public/games/mien-tay.js; update both together.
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
  title: 'Cuộc Chiến Viễn Tây',
  sections: [
    {
      id: 'muc-tieu',
      h: 'Mục tiêu và các vai',
      html: `<p>Cuộc Chiến Viễn Tây (tên gốc: BANG!) là trò đấu súng miền Viễn Tây với vai ẩn, cho 3 đến 8 người. Mỗi người nhận một vai bí mật; chỉ <b>Cảnh sát trưởng</b> lộ mặt. Ai bị hạ thì lật vai.</p>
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
  'Mọi người ngồi theo thứ tự trong phòng chờ, máy ngồi xen vào bất kỳ chỗ nào. Vai và nhân vật được chia ngẫu nhiên. Mỗi nhân vật có 3 hoặc 4 máu và một tài riêng.',
  'Mỗi người rút số lá bằng số máu tối đa của mình (Cảnh sát trưởng có thêm 1 máu nên rút thêm 1 lá).',
  'Chủ phòng bật/tắt bốn bản mở rộng trong phòng chờ: High Noon, Gold Rush, Dodge City (nhân vật), Dodge City (lá bài).',
  'Cảnh sát trưởng đi trước, rồi lần lượt theo chiều kim đồng hồ.',
  'Rank solo 1v1 không có trong luật gốc: Cảnh sát trưởng đấu với Kẻ cướp. Cảnh sát trưởng không có thêm máu và cũng có thể bị Jail; Kẻ cướp đi sau nên được thêm 1 lá. Beer không có tác dụng vì chỉ có hai người.',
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
  'Panic!, Punch, Knife và Derringer chỉ dùng với người cách đúng 1. Duel, Cat Balou và Jail nhắm được người ở bất kỳ đâu.',
])}
<p>Trên bàn, mỗi ghế ghi sẵn "cách N" tính từ bạn. Khi bạn chọn một lá cần nhắm, các ghế nhắm được sẽ sáng viền cam.</p>`,
    },
    {
      id: 'mot-luot',
      h: 'Một lượt chơi',
      html: `<ol>
<li><b>Đầu lượt</b>, theo thứ tự: lật thẻ sự kiện (chỉ khi có High Noon, ở lượt Cảnh sát trưởng từ vòng 2); mất 1 máu nếu đang có sự kiện High Noon; Dynamite; Jail; Vera Custer chọn tài. Xem mục Rút kiểm tra.</li>
<li><b>Rút 2 lá</b> (sự kiện và tài nhân vật có thể đổi số lá hoặc chỗ rút).</li>
<li><b>Đánh bài</b> bao nhiêu lá tùy thích, theo thứ tự tùy ý. Giới hạn duy nhất: <b>Bang! chỉ 1 lần mỗi lượt</b> (Volcanic, sự kiện Shootout và Willy the Kid nới giới hạn này; các lá bắn khác không tính). Missed! chỉ dùng khi bị tấn công.</li>
<li><b>Hết lượt</b>: bấm "Hết lượt". Nếu số lá trên tay nhiều hơn số máu hiện có, bạn phải chọn bỏ bớt cho vừa.</li>
</ol>
<p><b>Trang bị</b> (viền xanh lục hoặc nâu) đặt trước mặt và nằm đó tới khi bị lấy hay phá. Mỗi người không thể có hai món cùng tên. Chỉ được có một khẩu súng: đặt súng mới thì súng cũ bị bỏ. Jail đặt trước mặt người khác; Dynamite đặt trước mặt chính bạn.</p>
<p>Chồng bài hết thì chồng bỏ được xào lại làm chồng bài mới. <b>Xào lại đủ 7 lần</b> thì ván dừng khi hết lượt đó: cộng số máu còn lại của từng phe, phe nào giữ được nhiều nhất so với lúc đầu thì thắng (mỗi Kẻ phản bội tự tính riêng), bằng nhau thì hòa. Đấu một đấu một thì ai nhiều máu hơn thắng. Trang báo trước khi còn 2 lần và 1 lần. Chơi thường thì chủ phòng tắt được giới hạn này, đấu rank luôn bật.</p>`,
    },
    {
      id: 'phan-ung',
      h: 'Phản ứng khi bị tấn công',
      html: `<p>Khi bị nhắm, một khung hiện ngay trên bài của bạn để chọn cách phản ứng. Nếu bạn không có lá nào cứu được thì game tự tính là trúng, không cần bấm.</p>
${ul([
  '<b>Bang! và các lá bắn khác</b>: đánh Missed! để né, hoặc chịu mất 1 máu. Nếu có Barrel, game rút kiểm tra trước: ra ♥ thì coi như đã né một lần.',
  '<b>Gatling</b>: lần lượt từng người khác phải đánh Missed!, không thì mất 1 máu. Barrel vẫn dùng được.',
  '<b>Indians!</b>: lần lượt từng người khác phải bỏ 1 lá Bang!, không thì mất 1 máu.',
  '<b>Duel</b>: người bị thách bỏ 1 lá Bang! trước, rồi tới người thách, cứ thế luân phiên. Ai không bỏ được (hoặc chọn chịu thua) mất 1 máu.',
  'Có lúc cần <b>2 lá Missed!</b> mới né được một phát Bang! (Slab the Killer). Barrel ra ♥ tính là một lá. Không đủ số lá cần thì phát đó trúng, bạn không mất lá Missed! nào.',
  '<b>Sắp gục</b>: khi máu về 0 hoặc thấp hơn, bạn được uống Beer ngay lúc đó, kể cả ngoài lượt, cho tới khi máu lên lại ít nhất 1. Chỉ uống được nếu bài trên tay đủ để cứu sống. Bia vô dụng khi chỉ còn 2 người sống, và khi đang có sự kiện The Reverend.',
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
  '<b>Barrel</b>: mỗi khi bị bắn, rút kiểm tra; ra ♥ thì coi như đã né một lần.',
  '<b>Lucky Duke</b> lật thêm 1 lá mỗi lần rút kiểm tra, Horseshoe (Gold Rush) cũng vậy, rồi lấy lá có lợi nhất.',
  '<b>Blessing</b> và <b>The Curse</b> (sự kiện): mọi lá đều coi như ♥, hoặc đều coi như ♠.',
])}`,
    },
    {
      id: 'ha-nguoi',
      h: 'Hạ người và thưởng phạt',
      html: `${ul([
  'Người gục lật vai. Toàn bộ bài trên tay và trước mặt họ bị bỏ; đồ mua ở tiệm trả về tiệm.',
  'Hạ được một <b>Kẻ cướp</b>: người hạ rút 3 lá thưởng.',
  '<b>Cảnh sát trưởng hạ nhầm Phó cảnh sát</b>: Cảnh sát trưởng phải bỏ hết bài trên tay và trước mặt.',
  'Có Vulture Sam trên bàn thì bài của người gục về tay Vulture Sam.',
  'Mất máu vì Dynamite hay High Noon thì không ai được tính là người hạ.',
  'Game kiểm tra thắng thua ngay khi có người gục; nếu ván kết thúc thì không phát thưởng nữa.',
])}`,
    },
    {
      id: 'la-bai',
      h: 'Tất cả lá bài',
      html: `<p>Bộ bài cơ bản có 80 lá, đúng chất và số như bộ in. Màu viền: đỏ là tấn công, xanh dương là phòng thủ, cam là hồi máu, tím là hành động, xanh lục là trang bị, nâu là súng.</p>
${ul([
  '{card:shot} <b>Bang!</b> (25 lá): bắn một người trong tầm súng; họ phải đánh Missed!, không thì mất 1 máu. Mỗi lượt 1 lần.',
  '{card:dodge} <b>Missed!</b> (12): chỉ dùng khi bị bắn.',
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
      html: `<p>Nhân vật có 4 máu, trừ những người ghi 3 máu. Bấm giữ hoặc rê chuột lên tên nhân vật trên bàn để xem tài. Máu và tài theo đúng thẻ nhân vật của BANG!</p>
${ul([
  "{char:ba-rau} <b>Kit Carlson</b>: Đầu lượt: xem 3 lá trên cùng của chồng bài, chọn 2 lá để rút, lá còn lại đặt lại lên trên.",
  "{char:bart} <b>Bart Cassidy</b>: Mỗi khi mất 1 máu, rút 1 lá.",
  "{char:gringo} <b>El Gringo</b> (3 máu): Mỗi khi mất 1 máu vì lá bài của người khác, lấy 1 lá ngẫu nhiên trên tay người đó.",
  "{char:jour} <b>Jourdonnais</b>: Luôn có sẵn một Barrel. Có thêm Barrel thật thì được rút kiểm tra hai lần.",
  "{char:pedro} <b>Pedro Ramirez</b>: Đầu lượt được rút lá đầu tiên từ chồng bỏ thay vì chồng bài.",
  "{char:bay-tia} <b>Slab the Killer</b>: Người bị bạn bắn phải đánh 2 lá Missed! mới né được một phát Bang!",
  "{char:sau-bac} <b>Black Jack</b>: Đầu lượt, lật cho mọi người xem lá thứ hai vừa rút: ♥ hoặc ♦ thì rút thêm 1 lá.",
  "{char:chin-bai} <b>Suzy Lafayette</b>: Hễ hết bài trên tay là rút ngay 1 lá.",
  "{char:mat-ung} <b>Rose Doolan</b>: Luôn nhìn mọi người gần hơn 1, như có sẵn một Scope.",
  "{char:ut-gan} <b>Calamity Janet</b>: Dùng được Bang! thay cho Missed!, và Missed! thay cho Bang!",
  "{char:bon-thep} <b>Paul Regret</b> (3 máu): Mọi người luôn nhìn bạn xa hơn 1, như có sẵn một Mustang.",
  "{char:tu-nhan} <b>Sid Ketchum</b>: Trong lượt mình hoặc lúc sắp gục, bỏ 2 lá để hồi 1 máu, bao nhiêu lần cũng được.",
  "{char:thay-dong} <b>Lucky Duke</b>: Mỗi khi rút kiểm tra, lật 2 lá và lấy lá có lợi hơn.",
  "{char:chi-dao} <b>Jesse Jones</b>: Đầu lượt được rút lá đầu tiên từ tay một người khác (ngẫu nhiên).",
  "{char:hai-lua} <b>Vulture Sam</b>: Khi có người bị loại, lấy hết bài trên tay và trước mặt họ.",
  "{char:be-le} <b>Willy the Kid</b>: Đánh bao nhiêu lá Bang! trong lượt cũng được.",
])}
<p>Bản mở rộng <b>Dodge City</b> thêm 15 người:</p>
${ul([
  "{char:co-sao} <b>Molly Stark</b>: Mỗi khi dùng Missed!, Beer hoặc Bang! ngoài lượt mình, rút 1 lá.",
  "{char:lao-tho} <b>Sean Mallory</b> (3 máu): Cuối lượt được giữ tới 10 lá trên tay.",
  "{char:tam-thuoc} <b>Tequila Joe</b>: Mỗi lá Beer hồi cho bạn 2 máu thay vì 1.",
  "{char:ong-mo} <b>Elena Fuente</b> (3 máu): Dùng được bất kỳ lá nào trên tay làm Missed!",
  "{char:co-dan} <b>Greg Digger</b>: Mỗi khi có người khác bị loại, hồi 2 máu.",
  "{char:lao-san} <b>Herb Hunter</b>: Mỗi khi có người khác bị loại, rút 2 lá.",
  "{char:chu-tiem} <b>Pixie Pete</b> (3 máu): Đầu lượt rút 3 lá thay vì 2.",
  "{char:ke-la} <b>Apache Kid</b> (3 máu): Lá ♦ của người khác không có tác dụng với bạn, trừ trong Duel.",
  "{char:ba-goa} <b>Belle Star</b>: Trong lượt của bạn, mọi lá trước mặt người khác mất tác dụng.",
  "{char:cuoi-khay} <b>Chuck Wengam</b>: Trong lượt mình, chịu mất 1 máu để rút 2 lá, bao nhiêu lần cũng được, trừ máu cuối cùng.",
  "{char:so-hien} <b>Vera Custer</b> (3 máu): Đầu lượt, chọn một người còn sống và dùng tài của họ tới lượt sau.",
  "{char:bill} <b>Bill Noface</b>: Đầu lượt rút 1 lá, cộng 1 lá cho mỗi máu đang mất.",
  "{char:doc} <b>Doc Holyday</b>: Mỗi lượt một lần, bỏ 2 lá để bắn một người trong tầm. Không tính là lá Bang! của lượt.",
  "{char:jose} <b>Jose Delgado</b>: Trong lượt, bỏ 1 lá trang bị viền xanh dương để rút 2 lá, nhiều nhất 2 lần mỗi lượt.",
  "{char:pat} <b>Pat Brennan</b>: Đầu lượt, thay vì rút bài, được lấy 1 lá đang nằm trước mặt một người bất kỳ.",
])}
<p>Bản mở rộng <b>Gold Rush</b> thêm 8 người:</p>
${ul([
  "{char:hong-quan} <b>Madam Yto</b>: Mỗi khi có người uống Beer, kể cả bạn, rút 1 lá.",
  "{char:don} <b>Don Bell</b>: Cuối lượt rút kiểm tra: ra ♥ hoặc ♦ thì chơi thêm một lượt.",
  "{char:dutch} <b>Dutch Will</b>: Đầu lượt rút 2 lá, bỏ 1 trong 2 lá đó và lấy 1 vàng.",
  "{char:jacky} <b>Jacky Murieta</b>: Trong lượt, trả 2 vàng để bắn một người trong tầm, bao nhiêu lần cũng được.",
  "{char:josh} <b>Josh McCloud</b>: Trong lượt, trả 2 vàng để lật món đồ trên cùng của chồng đồ và dùng ngay.",
  "{char:luzena} <b>Pretty Luzena</b>: Mỗi lượt, món đồ đầu tiên bạn mua rẻ hơn 1 vàng.",
  "{char:raddie} <b>Raddie Snake</b>: Trong lượt, trả 1 vàng để rút 1 lá, nhiều nhất 2 lần mỗi lượt.",
  "{char:simeon} <b>Simeon Picos</b>: Mỗi khi mất 1 máu, lấy 1 vàng.",
])}`,
    },
    {
      id: 'ban-mo-rong',
      h: 'Bản mở rộng',
      html: `<h3>High Noon: bộ sự kiện</h3>
<p>Bộ gồm 9 thẻ rút ngẫu nhiên trong 12 thẻ dưới đây, cộng thẻ High Noon luôn nằm cuối. Từ vòng 2, mỗi khi tới lượt Cảnh sát trưởng thì lật một thẻ. Thẻ đó có hiệu lực với mọi người tới khi lật thẻ tiếp theo. High Noon giữ tới hết ván.</p>
${ul([
  "{event:calm} <b>The Doctor</b>: Lúc lật thẻ: những người ít máu nhất hồi 1 máu.",
  "{event:heat} <b>The Reverend</b>: Beer không có tác dụng.",
  "{event:rain} <b>Train Arrival</b>: Đầu lượt mỗi người rút thêm 1 lá.",
  "{event:dust} <b>Ambush</b>: Mọi khoảng cách đều bằng 1.",
  "{event:fest} <b>Shootout</b>: Mỗi lượt được đánh thêm 1 lá Bang!",
  "{event:moon} <b>Blessing</b>: Mọi lá bài đều coi như ♥.",
  "{event:sunday} <b>The Sermon</b>: Không ai được dùng Bang! trong lượt của mình.",
  "{event:rail} <b>Lasso</b>: Mọi lá trước mặt mọi người mất tác dụng.",
  "{event:snake} <b>The Curse</b>: Mọi lá bài đều coi như ♠.",
  "{event:brew} <b>Hangover</b>: Mọi nhân vật mất tài riêng.",
  "{event:drought} <b>Thirst</b>: Đầu lượt mỗi người chỉ rút 1 lá.",
  "{event:bounty} <b>The Daltons</b>: Lúc lật thẻ: ai có lá trước mặt thì mất 1 lá ngẫu nhiên trong số đó.",
  "{event:dusk} <b>High Noon</b>: Thẻ cuối, giữ tới hết ván: đầu lượt mỗi người mất 1 máu.",
])}
<h3>Gold Rush: vàng và đồ nghề</h3>
${ul([
  'Đầu ván không ai có vàng. Cứ làm người khác mất 1 máu, bằng cách nào cũng được, bạn nhận <b>1 vàng</b>.',
  'Trong lượt mình, bạn cũng có thể đổi một lá <b>Beer</b> lấy 1 vàng thay vì uống, bao nhiêu lá tùy ý.',
  'Luôn có 3 món đồ bày ra. Trong lượt mình mua bao nhiêu tùy túi tiền; món đã mua được thay ngay bằng món mới.',
  'Có món dùng ngay, có món nằm lại trước mặt bạn. Không ai có hai món cùng tên; Panic! và Cat Balou không đụng tới đồ được.',
  'Trong lượt mình, trả <b>nhiều hơn giá gốc 1 vàng</b> để phá một món trước mặt người khác.',
  'Ai gục thì mất hết đồ và vàng. Vulture Sam không nhặt được những thứ này.',
])}
<p>Dùng ngay:</p>
${ul([
  "{item:sip} <b>Shot</b> (1 vàng, 3 món): Một người bất kỳ, kể cả bạn, hồi 1 máu.",
  "{item:bottle} <b>Bottle</b> (2 vàng, 3 món): Dùng như một Panic!, một Beer hoặc một Bang!. Không tính là lá Bang! của lượt.",
  "{item:pard} <b>Pardner</b> (2 vàng, 3 món): Dùng như một General Store, một Duel hoặc một Cat Balou.",
  "{item:tonic} <b>Rhum</b> (3 vàng, 2 món): Lật 4 lá: mỗi chất khác nhau hồi cho bạn 1 máu.",
  "{item:whistle} <b>Union Pacific</b> (4 vàng): Rút 4 lá.",
  "{item:rush} <b>Gold Rush</b> (5 vàng): Hết lượt ngay, hồi đầy máu rồi chơi lại một lượt mới.",
])}
<p>Nằm lại trước mặt bạn:</p>
${ul([
  "{item:belt} <b>Gun Belt</b> (2 vàng): Cuối lượt được giữ tới 8 lá trên tay.",
  "{item:charm} <b>Horseshoe</b> (2 vàng): Mỗi khi rút kiểm tra, lật thêm 1 lá và lấy lá có lợi hơn.",
  "{item:wanted} <b>Wanted</b> (2 vàng, 3 món): Treo lên một người bất kỳ. Ai hạ được họ rút thêm 2 lá và lấy 1 vàng.",
  "{item:calumet} <b>Calumet</b> (3 vàng): Lá ♦ của người khác không có tác dụng với bạn, trừ trong Duel.",
  "{item:pan} <b>Gold Pan</b> (3 vàng): Trong lượt mình, trả 1 vàng để rút 1 lá, nhiều nhất 2 lần mỗi lượt.",
  "{item:boots} <b>Boots</b> (3 vàng): Mỗi khi mất 1 máu, rút 1 lá. Không tính máu cuối cùng.",
  "{item:luck} <b>Lucky Charm</b> (3 vàng): Mỗi khi mất 1 máu, lấy 1 vàng. Không tính máu cuối cùng.",
  "{item:sack} <b>Rucksack</b> (3 vàng): Trả 2 vàng để hồi 1 máu, trong lượt mình hoặc lúc sắp gục.",
  "{item:pick} <b>Pickaxe</b> (4 vàng): Đầu lượt rút thêm 1 lá.",
])}
<h3>Dodge City (nhân vật): 15 nhân vật mới</h3>
<p>Xem mục Nhân vật.</p>
<h3>Dodge City (lá bài): thêm 40 lá</h3>
<p>Mười sáu lá là lá cũ in thêm: 4 Bang!, 2 Beer và mỗi thứ 1 lá Missed!, Panic!, Cat Balou, General Store, Indians!, Barrel, Dynamite, Mustang, Remington, Rev. Carabine. Còn lại là lá mới.</p>
${ul([
  "{card:bino} <b>Binocular</b>: Bạn nhìn mọi người gần hơn 1. Cộng được với Scope.",
  "{card:hideout} <b>Hideout</b>: Mọi người nhìn bạn xa hơn 1. Cộng được với Mustang.",
  "{card:punch} <b>Punch</b>: Bắn một người ở khoảng cách 1. Không tính là lá Bang! của lượt.",
  "{card:duck} <b>Dodge</b> (2 lá): Dùng như Missed!, rồi rút 1 lá.",
  "{card:spring} <b>Springfield</b>: Bỏ kèm 1 lá khác trên tay để bắn một người ở bất kỳ khoảng cách nào.",
  "{card:rag} <b>Rag Time</b>: Bỏ kèm 1 lá khác trên tay để lấy 1 lá của một người bất kỳ, xa mấy cũng được.",
  "{card:fire} <b>Brawl</b>: Bỏ kèm 1 lá khác trên tay: mỗi người khác mất 1 lá do bạn chọn, trên tay (ngẫu nhiên) hoặc trước mặt.",
  "{card:tequila} <b>Tequila</b>: Bỏ kèm 1 lá khác trên tay để một người bất kỳ, kể cả bạn, hồi 1 máu.",
  "{card:whiskey} <b>Whisky</b>: Bỏ kèm 1 lá khác trên tay để hồi 2 máu. Không cứu được lúc sắp gục.",
])}
<p><b>Lá xanh lá</b> đặt trước mặt và nằm chờ ở đó. Không dùng được ngay trong lượt vừa đặt; từ sau lượt đó, bỏ lá ra lúc nào có tác dụng: lá dùng như Missed! thì khi bị bắn, các lá khác thì trong lượt của bạn. Không ai có hai lá cùng tên, và người khác lấy hay phá được.</p>
${ul([
  "{card:bible} <b>Bible</b>: Bỏ ra như một Missed!, rồi rút 1 lá.",
  "{card:hat} <b>Ten Gallon Hat</b>: Bỏ ra như một Missed!",
  "{card:plate} <b>Iron Plate</b> (2 lá): Bỏ ra như một Missed!",
  "{card:sombrero} <b>Sombrero</b>: Bỏ ra như một Missed!",
  "{card:knife} <b>Knife</b>: Bỏ ra để bắn một người ở khoảng cách 1.",
  "{card:derr} <b>Derringer</b>: Bỏ ra để bắn một người ở khoảng cách 1, rồi rút 1 lá.",
  "{card:pepper} <b>Pepperbox</b>: Bỏ ra để bắn một người trong tầm súng.",
  "{card:buffalo} <b>Buffalo Rifle</b>: Bỏ ra để bắn một người ở bất kỳ khoảng cách nào.",
  "{card:howit} <b>Howitzer</b>: Bỏ ra để bắn mọi người khác, như Gatling.",
  "{card:canteen} <b>Canteen</b>: Bỏ ra để hồi 1 máu.",
  "{card:cancan} <b>Can Can</b>: Bỏ ra để bắt một người bất kỳ bỏ 1 lá, như Cat Balou.",
  "{card:cone} <b>Conestoga</b>: Bỏ ra để lấy 1 lá của một người bất kỳ, xa mấy cũng được.",
  "{card:pony} <b>Pony Express</b>: Bỏ ra để rút 3 lá.",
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
<dt>Còn 2 người thì Beer có cứu được không?</dt><dd>Không. Khi chỉ còn 2 người sống, Beer không có tác dụng (Saloon, Whisky và Rhum vẫn hồi máu).</dd>
<dt>Phó cảnh sát gục rồi thì có thắng không?</dt><dd>Có, nếu phe luật pháp thắng. Tương tự, Kẻ cướp đã gục vẫn thắng nếu Cảnh sát trưởng gục mà Kẻ phản bội chưa là người cuối cùng.</dd>
</dl>`,
    },
  ],
};
