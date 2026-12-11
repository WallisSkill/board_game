// How to play Ma Sói. Every rule here mirrors src/games/werewolf.js; role names come from ws-roles.js.
import { ROLES, SIDES, PICKABLE } from '../ws-roles.js';
import { icon } from '../art.js';

const SIDE_TAG = { village: 'Phe Dân làng', wolf: 'Phe Ma sói', solo: 'Phe riêng' };

// When each role is woken, and anything the one-line description leaves out.
const WHEN = {
  villager: 'Không bao giờ được gọi ban đêm.',
  seer: 'Mỗi đêm, sau bầy sói. Dân mặt sói và mọi loại sói (kể cả Sói trắng) hiện là SÓI; Tay sai và Kẻ bị nguyền chưa hoá sói hiện là không phải sói.',
  apprentice: 'Không được gọi cho tới khi Tiên tri chết (bất kể lúc nào). Từ đêm kế tiếp bạn trở thành Tiên tri và được gọi ở lượt của Tiên tri.',
  guard: 'Mỗi đêm, trước bầy sói. Được chọn chính mình. Chỉ chặn răng sói, không chặn thuốc độc, Sói trắng hay nước thánh.',
  doctor: 'Mỗi đêm, trước bầy sói, có thể bỏ qua. Không tự chữa cho mình. Chặn răng sói, thuốc độc và nhát giết của Sói trắng, nhưng không chặn nước thánh hay treo cổ.',
  witch: 'Mỗi đêm, cuối cùng, khi còn ít nhất một bình. Bạn thấy người sói đã chọn cắn (kể cả khi người đó được che chở) và có thể cứu một người trong số đó, kể cả chính mình. Bình độc dùng được cho bất kỳ ai còn sống. Có thể dùng cả hai bình trong một đêm.',
  hunter: 'Không được gọi ban đêm. Khi chết vì bất cứ lý do gì (kể cả chết theo người yêu), bạn được bắn một người hoặc bỏ không bắn.',
  reckless: 'Không được gọi ban đêm. Một lần trong ván, trong lúc thảo luận ban ngày (khi không bị yểm bùa), bạn nổ súng vào một người: người đó chết, và bạn lộ vai. Nếu người đó không phải sói (Dân mặt sói và Tay sai cũng không tính là sói), bạn cũng chết.',
  cupid: 'Chỉ đêm đầu, được gọi đầu tiên. Hai người được se duyên biết tên và vai của nhau.',
  twin: 'Không được gọi ban đêm. Ngay từ đầu hai anh em biết mặt nhau.',
  mayor: 'Không được gọi ban đêm. Khi bạn bỏ phiếu cho ai đó (không phải phiếu trắng), cả làng biết bạn là Lý trưởng và kết quả ghi phiếu của bạn ×2.',
  prince: 'Không được gọi ban đêm.',
  idiot: 'Không được gọi ban đêm. Bị làng xử lần nào bạn cũng được tha, nhưng ngay lần đầu đã mất quyền bỏ phiếu vĩnh viễn.',
  elder: 'Không được gọi ban đêm. Lần bị cắn được Bảo vệ, Thầy lang hay Phù thủy cứu thì không tính. Thuốc độc, Sói trắng, treo cổ vẫn giết bạn ngay.',
  bear: 'Không được gọi ban đêm. Mỗi sáng khi bạn còn sống, cả làng nghe gấu gầm hay nằm im. Hai người ngồi cạnh là người còn sống gần nhất hai bên theo thứ tự vào phòng (vòng tròn). Dân mặt sói và Tay sai không làm gấu gầm.',
  girl: 'Mỗi đêm, ngay trước bầy sói, nếu còn sói. Nhìn trộm thì bạn biết tên một con sói còn sống (Sói trắng cũng hiện là sói). Nếu bị phát hiện, mọi con sói còn sống biết bạn là Bé tò mò.',
  insomniac: 'Không được gọi ban đêm. Mỗi sáng bạn được báo riêng: hai người còn sống ngồi sát bạn có ai được gọi dậy trong đêm hay không (bị gọi là tính, dù họ chọn bỏ qua).',
  priest: 'Ban đêm, sau Trưởng giáo phái, khi bình còn. Có thể để dành. Thầy lang không cứu được ai khỏi nước thánh.',
  silencer: 'Mỗi đêm, sau Ông Tơ, có thể bỏ qua. Sáng ra cả làng được báo ai bị yểm. Người bị yểm không được bỏ phiếu, không được nổ súng, và theo luật bàn chơi thì không được nói trong ngày đó.',
  drunk: 'Không được gọi hai đêm đầu. Đầu đêm thứ ba bạn được báo vai mới, chọn ngẫu nhiên trong các vai phe dân chưa có trong ván: Tiên tri, Bảo vệ, Thầy lang, Phù thủy, Thợ săn, Thầy tu, Già làng, Thầy bùa, Kẻ mất ngủ, hoặc Dân làng. Từ đêm đó bạn hành động như vai mới.',
  lycan: 'Không được gọi ban đêm. Bạn vẫn là dân và thắng cùng dân.',
  cursed: 'Không được gọi ban đêm. Nếu bị sói cắn mà không ai che chở, bạn không chết mà hoá Ma sói, được báo tên bầy và đi săn từ đêm sau. Từ lúc đó bạn thuộc phe sói.',
  wolf: 'Mỗi đêm, sau Bé tò mò. Cả bầy (Ma sói, Sói con, Sói tiên tri, Sói trắng) cùng chạm tên một người không phải sói; chỉ khi mọi con sói còn sống chọn giống nhau thì lượt mới xong.',
  cub: 'Được gọi cùng bầy sói. Nếu bạn chết (bất kể lúc nào), đêm kế tiếp bầy phải chọn hai người để cắn (một người nếu chỉ còn một người để cắn).',
  wolfseer: 'Được gọi cùng bầy sói, rồi có lượt riêng ngay sau Sói trắng để soi vai thật một người. Sói trắng hiện là Ma sói.',
  minion: 'Không được gọi ban đêm. Ngay từ đầu bạn biết tên bầy sói (Sói trắng cũng hiện là sói), và được báo khi Kẻ bị nguyền hoá sói.',
  tanner: 'Không được gọi ban đêm. Bị treo cổ là bạn thắng ngay, ván kết thúc. Chết kiểu khác thì thua.',
  whitewolf: 'Được gọi cùng bầy sói mỗi đêm. Các đêm chẵn (2, 4, 6…) có thêm lượt riêng ngay sau bầy, nếu còn con sói khác: được giết một con sói hoặc tha. Thầy lang cứu được nạn nhân. Khi bạn còn sống, phe sói không thể thắng.',
  cult: 'Mỗi đêm, sau Tiên tri, có thể bỏ qua. Chọn bất kỳ ai còn sống chưa theo đạo (kể cả sói). Người đó được báo ngay tên bạn; các tín đồ nhìn thấy nhau trên danh sách.',
};

const WIN = {
  village: 'Thắng cùng phe Dân làng.',
  wolf: 'Thắng cùng phe Ma sói.',
  tanner: 'Thắng một mình khi bị treo cổ.',
  whitewolf: 'Thắng một mình khi là người duy nhất còn sống.',
  cult: 'Thắng khi mọi người còn sống đều là tín đồ (bạn cũng tính).',
};

const roleEntry = (r) => {
  const R = ROLES[r];
  const win = R.side === 'solo' ? WIN[r] : WIN[R.side];
  return `<div class="gd-role">${icon(r)}<b>${R.n}<span class="gd-tag ${R.side}">${SIDE_TAG[R.side]}</span></b>
    <div><p><b>Năng lực:</b> ${R.d}</p><p><b>Khi nào:</b> ${WHEN[r]}</p><p><b>Thắng:</b> ${win}</p></div></div>`;
};
const roleList = ['villager', ...PICKABLE];
const bySide = (s) => roleList.filter((r) => ROLES[r].side === s).map(roleEntry).join('');

export default {
  title: 'Ma Sói',
  sections: [
    {
      id: 'muc-tieu',
      h: 'Mục tiêu',
      html: `<p>Một ngôi làng có sói đội lốt người. Ban đêm sói ăn thịt dân, ban ngày cả làng bàn bạc và bỏ phiếu treo cổ kẻ bị nghi là sói. Server đóng vai quản trò: mỗi người chơi trên điện thoại của mình và chỉ thấy những gì vai của mình được biết.</p>
      <p><b>Dân làng</b> muốn diệt hết sói. <b>Sói</b> muốn đông bằng số người còn lại. Một số vai <b>phe riêng</b> có cách thắng của riêng họ.</p>`,
    },
    {
      id: 'chuan-bi',
      h: 'Chuẩn bị',
      html: `<ol>
        <li>Cần 4–18 người, mỗi người một điện thoại. Chủ phòng bấm <b>Tạo phòng mới</b> rồi gửi mã phòng hoặc link mời.</li>
        <li>Thứ tự vào phòng chính là thứ tự chỗ ngồi (vòng tròn). Người dắt gấu và Kẻ mất ngủ dựa vào thứ tự này.</li>
        <li>Chủ phòng chọn vai: bấm một <b>bộ gợi ý</b> theo số người, rồi bật/tắt từng vai. Chỗ còn trống tự thành Dân làng.</li>
        <li><b>Thanh cân bằng</b> cộng trọng số các vai (số dương giúp dân, số âm giúp sói). Gần 0 là cân bằng.</li>
        <li>Phải có ít nhất một Ma sói, Sói con hoặc Sói tiên tri, và số sói (tính cả Sói trắng) phải ít hơn một nửa số người.</li>
        <li>Tuỳ chọn: <b>Lật vai người chết</b> (người chết lộ vai cho cả làng) và thời gian thảo luận ban ngày.</li>
      </ol>`,
    },
    {
      id: 'dien-bien',
      h: 'Diễn biến một ván',
      html: `<h4>Nhận vai</h4><p>Mỗi người xem kín vai của mình và những điều vai đó biết (ví dụ: sói thấy tên đồng bọn), rồi bấm <b>Tôi đã nhớ vai</b>. Khi mọi người sẵn sàng, đêm đầu bắt đầu.</p>
      <h4>Ban đêm</h4><p>Ai cũng úp điện thoại. Máy rung khi tới lượt bạn; chỉ người được gọi mới thấy lựa chọn. Thứ tự gọi:</p>
      <ol><li>Ông Tơ (chỉ đêm đầu)</li><li>Thầy bùa</li><li>Bảo vệ</li><li>Thầy lang</li><li>Bé tò mò</li><li>Bầy sói</li><li>Sói trắng (đêm chẵn)</li><li>Sói tiên tri</li><li>Tiên tri</li><li>Trưởng giáo phái</li><li>Thầy tu</li><li>Phù thủy</li></ol>
      <p>Vai nào không có trong ván, đã chết hoặc không còn gì để làm thì bị bỏ qua. Nếu có người mất kết nối, chủ phòng bấm <b>Bỏ qua bước đang chờ</b>; nếu bỏ qua lượt bầy sói thì đêm đó sói không cắn ai.</p>
      <h4>Buổi sáng</h4><p>Cả làng nghe ai đã chết đêm qua, gấu có gầm không, và ai bị yểm bùa câm. Thông tin riêng (kết quả soi, ai thức dậy…) nằm trong mục <b>Điều chỉ bạn biết</b> trên máy bạn.</p>
      <h4>Ban ngày</h4><p>Cả làng thảo luận trong thời gian đã chọn. Chủ phòng có thể thêm hoặc bớt 30 giây, hoặc bấm <b>Bỏ phiếu ngay</b>. Hết giờ thì tự chuyển sang bỏ phiếu.</p>`,
    },
    {
      id: 'bo-phieu',
      h: 'Bỏ phiếu',
      html: `<ul>
        <li>Mỗi người còn sống chọn một người khác hoặc bỏ phiếu trắng. Không bỏ phiếu cho chính mình.</li>
        <li>Người bị yểm bùa câm hôm đó và Thằng khờ đã lộ vai không được bỏ phiếu.</li>
        <li>Phiếu của Lý trưởng tính gấp đôi.</li>
        <li>Ai nhiều phiếu nhất bị treo cổ. Hoà phiếu hoặc toàn phiếu trắng thì hôm đó không ai chết.</li>
        <li>Ngoại lệ: Gã chán đời bị treo là thắng ngay; Cậu ấm được tha lần đầu; Thằng khờ luôn được tha nhưng mất quyền bỏ phiếu.</li>
        <li>Kết quả công khai ai bỏ cho ai. Chủ phòng bấm <b>Đi ngủ</b> để sang đêm kế tiếp.</li>
      </ul>`,
    },
    {
      id: 'thang',
      h: 'Điều kiện thắng',
      html: `<p>Server kiểm tra sau mỗi lần có người chết, theo thứ tự:</p>
      <ol>
        <li><b>Gã chán đời</b> thắng ngay khi bị treo cổ.</li>
        <li>Không còn ai sống: <b>hoà</b>.</li>
        <li><b>Đôi tình nhân khác phe</b> thắng nếu họ là hai người cuối cùng còn sống.</li>
        <li><b>Giáo phái</b> thắng nếu mọi người còn sống đều là tín đồ.</li>
        <li><b>Sói trắng</b> thắng nếu chỉ còn mình hắn.</li>
        <li><b>Dân làng</b> thắng khi không còn con sói nào biết cắn (Ma sói, Sói con, Sói tiên tri, Sói trắng, Kẻ bị nguyền đã hoá sói) và Trưởng giáo phái đã chết. Tay sai, Gã chán đời hay tín đồ còn sống không cản dân thắng.</li>
        <li><b>Phe Ma sói</b> thắng khi Sói trắng đã chết và phe sói còn sống (gồm Tay sai, không tính người đã theo giáo phái hay đang yêu người khác phe) đông bằng hoặc hơn số người còn lại, và trong đó còn ít nhất một con sói biết cắn.</li>
        <li>Ba đêm và ba ngày liên tiếp không ai chết: làng bế tắc, <b>hoà</b>.</li>
      </ol>
      <p>Người thắng là mọi người thuộc phe thắng, kể cả người đã chết. Người theo giáo phái chuyển sang phe giáo phái; đôi tình nhân khác phe chuyển sang phe riêng của hai người.</p>`,
    },
    { id: 'vai-dan', h: 'Vai phe Dân làng', html: `<p>${SIDES.village.d}</p>${bySide('village')}` },
    { id: 'vai-soi', h: 'Vai phe Ma sói', html: `<p>${SIDES.wolf.d}</p>${bySide('wolf')}` },
    { id: 'vai-rieng', h: 'Vai phe riêng', html: `<p>${SIDES.solo.d}</p>${bySide('solo')}` },
    {
      id: 'meo',
      h: 'Mẹo cho người mới',
      html: `<ul>
        <li>Ván đầu nên dùng bộ gợi ý 6 hoặc 8 người, ít vai lạ.</li>
        <li>Giữ điện thoại úp và ngồi yên khi chờ ban đêm: ai cầm máy lâu dễ bị nghi là có vai ban đêm.</li>
        <li>Mở mục <b>Điều chỉ bạn biết</b> để xem lại kết quả soi hay tin nhắn riêng, nhưng đừng để người khác nhìn.</li>
        <li>Tiên tri đừng lộ diện quá sớm; Bảo vệ và Thầy lang nên đoán xem sói sẽ cắn ai.</li>
        <li>Sói nên bỏ phiếu ban ngày giống người thường, đừng luôn bênh nhau.</li>
        <li>Không chắc thì bỏ phiếu trắng: treo nhầm dân làm làng yếu đi.</li>
      </ul>`,
    },
    {
      id: 'hoi-dap',
      h: 'Câu hỏi thường gặp',
      html: `<dl>
        <dt>Sao đêm qua không ai chết?</dt><dd>Có thể Bảo vệ, Thầy lang hoặc Phù thủy đã cứu, Già làng sống sót lần cắn đầu, hoặc Kẻ bị nguyền đã hoá sói.</dd>
        <dt>Sói có cắn được đồng bọn không?</dt><dd>Không. Bầy chỉ chọn được người không phải sói. Riêng Sói trắng lén giết sói vào đêm chẵn.</dd>
        <dt>Bầy sói chọn khác nhau thì sao?</dt><dd>Lượt chưa xong cho tới khi mọi con sói còn sống chạm cùng một người (hoặc cùng hai người khi Sói con vừa chết). Cả bầy thấy ai đang chọn ai.</dd>
        <dt>Tôi lỡ thoát trang hoặc mất mạng?</dt><dd>Mở lại link phòng trên cùng trình duyệt là vào lại đúng chỗ. Trong lúc đó chủ phòng có thể bỏ qua lượt của bạn.</dd>
        <dt>Thợ săn chết theo người yêu có được bắn không?</dt><dd>Có. Thợ săn chết vì bất cứ lý do gì cũng được bắn.</dd>
        <dt>Người bị yểm bùa có nói được không?</dt><dd>Máy không chặn được tiếng nói, nên cả bàn tự giữ luật: người bị yểm im lặng cả ngày đó. Máy chặn họ bỏ phiếu và nổ súng.</dd>
        <dt>Tắt "Lật vai người chết" thì sao?</dt><dd>Người chết không lộ vai cho tới cuối ván, trừ khi vai đó tự lộ (Lý trưởng, Cậu ấm, Thằng khờ, Xạ thủ liều).</dd>
      </dl>`,
    },
  ],
};
