// How to play Ma Sói. Every rule here mirrors public/games/werewolf.js; role names come from ws-roles.js,
// so sections that show them are getters: they are built when read, in the language of that moment.
import { ROLES, SIDES, NIGHT, PICKABLE } from '../ws-roles.js';
import { icon } from '../art.js';

const SIDE_TAG = { village: 'Phe Dân làng', wolf: 'Phe Ma sói', solo: 'Phe riêng' };

// When each role is woken, and anything the one-line description leaves out.
const WHEN = {
  villager: 'Không bao giờ được gọi ban đêm.',
  seer: 'Mỗi đêm, sau bầy sói. Lycan và mọi con sói biết cắn (kể cả Sói trắng) hiện là SÓI, trừ Sói lốt cừu. Tay sai, Pháp sư hắc ám, Sói ngủ đông, Ma cà rồng, Ông Ba Mươi và Bán sói chưa hoá sói hiện là không phải sói. Soi trúng Hồ ly thì sáng ra Hồ ly chết.',
  apprentice: 'Không được gọi cho tới khi Tiên tri chết (bất kể lúc nào). Từ đêm kế tiếp bạn trở thành Tiên tri và được gọi ở lượt của Tiên tri.',
  guard: 'Mỗi đêm, trước bầy sói. Được chọn chính mình. Chỉ chặn răng sói, không chặn các cái chết khác.',
  doctor: 'Mỗi đêm, trước bầy sói, có thể bỏ qua. Không tự chữa cho mình. Chặn răng sói, thuốc độc, Sói trắng, Ông Ba Mươi, Thích khách và Ma cà rồng, nhưng không chặn nước thánh, pháo nổ hay treo cổ.',
  witch: 'Mỗi đêm, cuối cùng, khi còn ít nhất một bình. Bạn thấy người sói đã chọn cắn (kể cả khi người đó được che chở) và có thể cứu một người trong số đó, kể cả chính mình. Bình độc dùng được cho bất kỳ ai còn sống. Có thể dùng cả hai bình trong một đêm.',
  hunter: 'Không được gọi ban đêm. Khi chết vì bất cứ lý do gì (kể cả chết theo người yêu), bạn được bắn một người hoặc bỏ không bắn.',
  reckless: 'Không được gọi ban đêm. Một lần trong ván, trong lúc thảo luận ban ngày (khi không bị yểm bùa), bạn nổ súng vào một người: người đó chết, và bạn lộ vai. Nếu người đó không phải sói (Lycan và Tay sai cũng không tính là sói), bạn cũng chết.',
  cupid: 'Chỉ đêm đầu, được gọi đầu tiên. Hai người được se duyên biết tên và vai của nhau.',
  twin: 'Không được gọi ban đêm. Ngay từ đầu hai chị em biết mặt nhau.',
  mayor: 'Không được gọi ban đêm. Khi bạn bỏ phiếu cho ai đó (không phải phiếu trắng), cả làng biết bạn là Thị trưởng và kết quả ghi phiếu của bạn ×2.',
  prince: 'Không được gọi ban đêm.',
  idiot: 'Không được gọi ban đêm. Bị làng xử lần nào bạn cũng được tha, nhưng ngay lần đầu đã mất quyền bỏ phiếu vĩnh viễn.',
  elder: 'Không được gọi ban đêm. Lần bị cắn được Bảo vệ, Bác sĩ hay Phù thủy cứu thì không tính. Thuốc độc, Sói trắng, treo cổ vẫn giết bạn ngay.',
  bear: 'Không được gọi ban đêm. Mỗi sáng khi bạn còn sống, cả làng nghe gấu gầm hay nằm im. Hai người ngồi cạnh là người còn sống gần nhất hai bên theo thứ tự vào phòng (vòng tròn). Lycan và Tay sai không làm gấu gầm.',
  girl: 'Mỗi đêm, ngay trước bầy sói, nếu còn sói. Nhìn trộm thì bạn biết tên một con sói còn sống (Sói trắng cũng hiện là sói). Nếu bị phát hiện, mọi con sói còn sống biết bạn là Cô bé.',
  insomniac: 'Không được gọi ban đêm. Mỗi sáng bạn được báo riêng: hai người còn sống ngồi sát bạn có ai được gọi dậy trong đêm hay không (bị gọi là tính, dù họ chọn bỏ qua).',
  priest: 'Ban đêm, sau Trưởng giáo phái, khi bình còn. Có thể để dành. Bác sĩ không cứu được ai khỏi nước thánh.',
  silencer: 'Mỗi đêm, sau Thần tình yêu, có thể bỏ qua. Sáng ra cả làng được báo ai bị yểm. Người bị yểm không được bỏ phiếu, không được dùng năng lực ban ngày, và theo luật bàn chơi thì không được nói trong ngày đó.',
  drunk: 'Không được gọi hai đêm đầu. Đầu đêm thứ ba bạn được báo vai mới, chọn ngẫu nhiên trong các vai phe dân chưa có trong ván: Tiên tri, Bảo vệ, Bác sĩ, Phù thủy, Thợ săn, Linh mục, Già làng, Pháp sư câm lặng, Kẻ mất ngủ, Vệ sĩ, Thợ bẫy, Tuần đinh, Tiên tri hào quang, hoặc Dân làng. Từ đêm đó bạn hành động như vai mới.',
  lycan: 'Không được gọi ban đêm. Bạn vẫn là dân và thắng cùng dân.',
  cursed: 'Không được gọi ban đêm. Nếu bị sói cắn mà không ai che chở, bạn không chết mà hoá Ma sói, được báo tên bầy và đi săn từ đêm sau. Từ lúc đó bạn thuộc phe sói.',
  wolf: 'Mỗi đêm, sau Cô bé. Cả bầy (mọi con sói biết cắn, kể cả Sói trắng) cùng chạm tên một người không phải sói; chỉ khi mọi con sói còn sống chọn giống nhau thì lượt mới xong.',
  cub: 'Được gọi cùng bầy sói. Nếu bạn chết (bất kể lúc nào), đêm kế tiếp bầy phải chọn hai người để cắn (một người nếu chỉ còn một người để cắn).',
  wolfseer: 'Được gọi cùng bầy sói, rồi có lượt riêng ngay sau Sói trắng để soi vai thật một người. Sói trắng hiện là Ma sói.',
  minion: 'Không được gọi ban đêm. Ngay từ đầu bạn biết tên bầy sói (Sói trắng cũng hiện là sói), và được báo khi Bán sói hoá sói.',
  tanner: 'Không được gọi ban đêm. Bị treo cổ là bạn thắng ngay, ván kết thúc. Chết kiểu khác thì thua.',
  whitewolf: 'Được gọi cùng bầy sói mỗi đêm. Các đêm chẵn (2, 4, 6…) có thêm lượt riêng ngay sau bầy, nếu còn con sói khác: được giết một con sói hoặc tha. Bác sĩ cứu được nạn nhân. Khi bạn còn sống, phe sói không thể thắng.',
  cult: 'Mỗi đêm, sau Tiên tri, có thể bỏ qua. Chọn bất kỳ ai còn sống chưa theo đạo (kể cả sói). Người đó được báo ngay tên bạn; các tín đồ nhìn thấy nhau trên danh sách.',
  attendant: 'Không được gọi ban đêm. Hai cái tên có ngay từ đầu trong mục Điều chỉ bạn biết. Nếu ván không có Tiên tri, bạn cũng được báo.',
  gossip: 'Không được gọi ban đêm. Ba cái tên có ngay từ đầu và không gồm bạn. Trong đó có ít nhất một con sói biết cắn; có thể là hai hay ba.',
  fortune: 'Mỗi đêm, sau Tiên tri. Các vai tính là "có việc ban đêm": mọi vai từng được gọi dậy, kể cả Thần tình yêu, Kẻ nhân bản, Con bạc, Hồn ma và mọi con sói biết cắn.',
  weigher: 'Mỗi đêm, sau Tiên tri hào quang. Chọn hai người khác. Mỗi vai phe riêng là một phe riêng; tín đồ tính theo giáo phái, đôi tình nhân khác phe tính là phe của hai người. Tay sai, Pháp sư hắc ám và Sói ngủ đông tính là phe sói.',
  geomancer: 'Ban đêm, sau Thám tử, cho tới khi dùng đủ hai lần; có thể để dành. Đếm sói biết cắn, kể cả Sói trắng và Sói lốt cừu. Không đếm Tay sai, Pháp sư hắc ám, Sói ngủ đông chưa tỉnh hay Lycan.',
  watchman: 'Mỗi đêm, trước bầy sói, có thể bỏ qua. Sáng ra bạn được báo riêng người đó có được gọi dậy trong đêm hay không (bị gọi là tính, dù họ chọn bỏ qua).',
  trapper: 'Mỗi đêm, trước bầy sói, có thể bỏ qua. Được đặt ở nhà mình. Bẫy sập cả khi người bị cắn được che chở.',
  dreamer: 'Chỉ được gọi sau khi chết, cuối đêm, trong hai đêm; mỗi đêm có thể bỏ qua. Cả làng chỉ biết giấc mơ chỉ vào ai, không biết lý do.',
  bodyguard: 'Mỗi đêm, sau Bảo vệ, có thể bỏ qua. Chỉ đỡ răng sói. Nếu người bạn gác đã được Bảo vệ, Bác sĩ hay Phù thủy cứu thì bạn không phải chết. Bác sĩ cũng cứu được bạn.',
  jailer: 'Mỗi đêm, trước gần hết các vai, có thể bỏ qua. Người bị nhốt được báo riêng, không được gọi dậy đêm đó và thoát mọi cái chết ban đêm, trừ nước thánh, pháo nổ, bị Tiên tri soi (Hồ ly) và chết theo người yêu. Nhốt một con sói thì những con còn lại vẫn đi săn.',
  martyr: 'Không được gọi ban đêm. Nút chọn hiện trong lúc thảo luận ban ngày, mỗi ngày một lần, không ai khác thấy. Nếu bị yểm bùa thì hôm đó không chọn được.',
  assassin: 'Từ đêm thứ hai, sau Trưởng giáo phái, cho tới khi ra tay; có thể để dành. Bác sĩ và Cai ngục cứu được nạn nhân, Bảo vệ thì không.',
  pyro: 'Không được gọi ban đêm. Chỉ nổ khi chết vì răng sói trong đêm, không nổ khi bị treo cổ, trúng độc hay chết theo người yêu.',
  plague: 'Không được gọi ban đêm. Chỉ lây khi chết vì răng sói. Đêm nghỉ chỉ ngăn lượt cắn chung; Sói trắng và Sói tiên tri vẫn có lượt riêng. Nếu Sói con vừa chết, cơn điên để dành tới đêm sau nữa.',
  crier: 'Không được gọi ban đêm. Nút Gõ mõ hiện trong lúc thảo luận ban ngày. Xong lượt một, chủ phòng mở lượt hai ngay trong ngày.',
  sexton: 'Mỗi đêm, trước bầy sói, có thể bỏ qua. Sáng ra cả làng được báo ai ở trong đình. Ở trong đình vẫn được nói, và vẫn có thể bị bắn.',
  scholar: 'Không được gọi ban đêm. Chỉ có tác dụng khi bạn bị treo cổ.',
  monk: 'Không được gọi ban đêm. Phiếu của Thị trưởng tính là hai. Cả làng biết Sư cụ đã xin tha nhưng không biết Sư cụ là ai.',
  cook: 'Không được gọi ban đêm. Mỗi sáng sau khi bạn chết, cả làng được báo là không còn xôi.',
  heir: 'Chỉ đêm đầu. Khi người bạn chọn chết, bạn được báo riêng và nhận vai mới ngay, kèm những gì vai đó được biết (sói biết bầy, Ma cà rồng biết nhau…). Nếu Tiên tri chết mà bạn là người thừa kế, bạn thành Tiên tri, còn Tiên tri tập sự phải chờ tiếp.',
  wrestler: 'Không được gọi ban đêm. Bạn được báo riêng khi trọng thương, và gục ngay sau khi kết thúc bỏ phiếu hôm đó.',
  tempted: 'Không được gọi ban đêm. Đếm từng ngày: ngày nào có người bị treo cổ chết thì đếm lại từ đầu. Khi hoá sói, bạn biết tên bầy và thuộc phe sói.',
  sheepwolf: 'Được gọi cùng bầy sói. Thám tử siêu nhiên, Người thuần gấu, Cô bé và nước thánh vẫn nhận ra bạn là sói.',
  alpha: 'Được gọi cùng bầy sói, rồi có lượt riêng ngay sau khi bầy chọn mồi, cho tới khi dùng xong. Dùng lên người được che chở hoặc không thuộc phe dân thì mất lượt mà không có tác dụng biến đổi.',
  glutton: 'Được gọi cùng bầy sói, rồi có lượt riêng ngay sau khi bầy chọn mồi, cho tới khi dùng xong. Người ngồi sát là người còn sống gần nhất hai bên. Phù thủy thấy cả hai nạn nhân.',
  toothless: 'Được gọi cùng bầy sói khi còn ít nhất một con sói biết cắn khác.',
  sleeper: 'Không được gọi cho tới khi một con sói biết cắn chết. Từ đó bạn là Ma sói: biết tên bầy, đi săn cùng bầy, và Tiên tri soi thấy là sói.',
  warlock: 'Mỗi đêm, sau Sói tiên tri. Bạn không biết bầy sói là ai, và bầy cũng không biết bạn.',
  ghoul: 'Mỗi đêm, sau bầy sói. Tối đa ba Ma cà rồng, phải chọn giống nhau; chọn được cả sói. Nạn nhân được báo riêng vào buổi sáng và gục sau khi bỏ phiếu. Bác sĩ và Cai ngục cứu được, Bảo vệ thì không. Tiên tri soi Ma cà rồng thấy không phải sói.',
  tiger: 'Các đêm 3, 5, 7…, sau bầy sói, có thể bỏ qua. Bác sĩ và Cai ngục cứu được nạn nhân. Khi bạn còn sống, dân, sói và Ma cà rồng đều chưa thể thắng.',
  huli: 'Không được gọi ban đêm. Vẫn chết vì treo cổ, thuốc độc, súng và các đòn khác. Chỉ Tiên tri soi mới làm bạn chết; Sói tiên tri, Tiên tri hào quang hay Thám tử thì không.',
  creditor: 'Không được gọi ban đêm. Hai cái tên do máy chọn ngẫu nhiên.',
  bettor: 'Chỉ đêm đầu. "Phe riêng" gồm mọi kết cục không phải dân thắng hay sói thắng; ván hoà thì không ai thắng cược.',
};

const WIN = {
  village: 'Thắng cùng phe Dân làng.',
  wolf: 'Thắng cùng phe Ma sói.',
  tanner: 'Thắng một mình khi bị treo cổ.',
  whitewolf: 'Thắng một mình khi là người duy nhất còn sống.',
  cult: 'Thắng khi mọi người còn sống đều là tín đồ (bạn cũng tính).',
  ghoul: 'Thắng khi không còn sói biết cắn, Ông Ba Mươi hay Trưởng giáo phái, và Ma cà rồng đông bằng hoặc hơn số người còn lại.',
  tiger: 'Thắng một mình khi chỉ còn nhiều nhất hai người sống, tính cả bạn.',
  huli: 'Cướp chiến thắng nếu còn sống lúc dân, sói hay Ma cà rồng đáng lẽ thắng.',
  creditor: 'Thắng chung với phe thắng cuộc nếu bạn còn sống và cả hai con nợ đã chết. Ván hoà thì không tính.',
  bettor: 'Thắng chung nếu cược trúng phe thắng, dù đã chết.',
};

const CALLED = {
  cupid: 'Thần tình yêu (chỉ đêm đầu)', heir: 'Kẻ nhân bản (chỉ đêm đầu)', bettor: 'Con bạc (chỉ đêm đầu)', wolf: 'Bầy sói', whitewolf: 'Sói trắng (đêm chẵn)',
  tiger: 'Ông Ba Mươi (đêm lẻ, từ đêm 3)', assassin: 'Thích khách (từ đêm 2)', dreamer: 'Hồn ma (sau khi chết)',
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
        <li>Cần 4–24 người, mỗi người một điện thoại. Chủ phòng bấm <b>Tạo phòng mới</b> rồi gửi mã phòng hoặc link mời.</li>
        <li>Thứ tự trong phòng chờ chính là thứ tự chỗ ngồi (vòng tròn). Người thuần gấu và Kẻ mất ngủ dựa vào thứ tự này. Hai người đồng ý thì đổi chỗ cho nhau được.</li>
        <li>Chủ phòng chọn vai: bấm một <b>bộ gợi ý</b> theo số người, rồi bật/tắt từng vai. Có ô tìm và các nút lọc theo loại vai; chạm vào tên vai để đọc đủ mô tả. Chỗ còn trống tự thành Dân làng.</li>
        <li><b>Thanh cân bằng</b> cộng trọng số các vai (số dương giúp dân, số âm giúp sói). Gần 0 là cân bằng.</li>
        <li>Phải có ít nhất một con sói thật sự (Sói trắng, Sói móm, Sói ngủ đông không tính), và tổng số sói cùng Ma cà rồng phải ít hơn một nửa số người.</li>
        <li>Tuỳ chọn: <b>Lật vai người chết</b> (người chết lộ vai cho cả làng) và thời gian thảo luận ban ngày.</li>
      </ol>`,
    },
    {
      id: 'dien-bien',
      h: 'Diễn biến một ván',
      get html() {
        return `<h4>Nhận vai</h4><p>Mỗi người xem kín vai của mình và những điều vai đó biết (ví dụ: sói thấy tên đồng bọn), rồi bấm <b>Tôi đã nhớ vai</b>. Khi mọi người sẵn sàng, đêm đầu bắt đầu.</p>
      <h4>Ban đêm</h4><p>Ai cũng úp điện thoại. Máy rung khi tới lượt bạn; chỉ người được gọi mới thấy lựa chọn. Thứ tự gọi:</p>
      <ol>${NIGHT.map((r) => `<li>${CALLED[r] || ROLES[r].n}</li>`).join('')}</ol>
      <p>Vai nào không có trong ván, đã chết hoặc không còn gì để làm thì bị bỏ qua. Nếu có người mất kết nối, chủ phòng bấm <b>Bỏ qua bước đang chờ</b>; nếu bỏ qua lượt bầy sói thì đêm đó sói không cắn ai.</p>
      <h4>Buổi sáng</h4><p>Cả làng nghe ai đã chết đêm qua, gấu có gầm không, ai bị yểm bùa câm, ai ở trong đình và giấc mơ chỉ vào ai. Thông tin riêng (kết quả soi, ai thức dậy…) nằm trong mục <b>Điều chỉ bạn biết</b> trên máy bạn.</p>
      <h4>Ban ngày</h4><p>Cả làng thảo luận trong thời gian đã chọn. Chủ phòng có thể thêm hoặc bớt 30 giây, hoặc bấm <b>Bỏ phiếu ngay</b>. Hết giờ thì tự chuyển sang bỏ phiếu. Xạ thủ, Người tử vì đạo và Kẻ gây rối dùng năng lực trong lúc này. Khi Bà bán xôi đã chết, thời gian chỉ còn một nửa.</p>
      <h4>Cuối ngày</h4><p>Bỏ phiếu xong, người bị Ma cà rồng hút máu và Gã cứng cỏi bị sói cắn đêm trước sẽ gục chết.</p>`;
      },
    },
    {
      id: 'bo-phieu',
      h: 'Bỏ phiếu',
      html: `<ul>
        <li>Mỗi người còn sống chọn một người khác hoặc bỏ phiếu trắng. Không bỏ phiếu cho chính mình.</li>
        <li>Người bị yểm bùa câm hôm đó, người đang ở trong đình, Kẻ ngốc đã lộ vai, và những ai đã treo cổ Thầy đồ hôm trước không được bỏ phiếu.</li>
        <li>Không ai bỏ phiếu được cho người đang ở trong đình.</li>
        <li>Phiếu của Thị trưởng tính gấp đôi.</li>
        <li>Ai nhiều phiếu nhất bị treo cổ. Hoà phiếu hoặc toàn phiếu trắng thì hôm đó không ai chết.</li>
        <li>Ngoại lệ: Kẻ chán đời bị treo là thắng ngay; Hoàng tử được tha lần đầu; Kẻ ngốc luôn được tha nhưng mất quyền bỏ phiếu; Người tử vì đạo có thể chết thay; Sư cụ xin tha nếu người bị xử chỉ hơn đúng một phiếu.</li>
        <li>Hôm Kẻ gây rối gõ mõ, làng bỏ phiếu hai lượt.</li>
        <li>Kết quả công khai ai bỏ cho ai. Chủ phòng bấm <b>Đi ngủ</b> để sang đêm kế tiếp.</li>
      </ul>`,
    },
    {
      id: 'thang',
      h: 'Điều kiện thắng',
      html: `<p>Server kiểm tra sau mỗi lần có người chết, theo thứ tự:</p>
      <ol>
        <li><b>Kẻ chán đời</b> thắng ngay khi bị treo cổ.</li>
        <li>Không còn ai sống: <b>hoà</b>.</li>
        <li><b>Đôi tình nhân khác phe</b> thắng nếu họ là hai người cuối cùng còn sống.</li>
        <li><b>Giáo phái</b> thắng nếu mọi người còn sống đều là tín đồ.</li>
        <li><b>Sói trắng</b> thắng nếu chỉ còn mình hắn.</li>
        <li><b>Ông Ba Mươi</b> thắng nếu chỉ còn nhiều nhất hai người sống, trong đó có hắn.</li>
        <li><b>Dân làng</b> thắng khi không còn con sói nào biết cắn, và Trưởng giáo phái, Ma cà rồng, Ông Ba Mươi đều đã chết. Tay sai, Pháp sư hắc ám, Kẻ chán đời hay tín đồ còn sống không cản dân thắng.</li>
        <li><b>Phe Ma sói</b> thắng khi Sói trắng, Ma cà rồng, Ông Ba Mươi đều đã chết và phe sói còn sống (gồm Tay sai, Pháp sư hắc ám, Sói ngủ đông; không tính người đã theo giáo phái hay đang yêu người khác phe) đông bằng hoặc hơn số người còn lại, và trong đó còn ít nhất một con sói biết cắn.</li>
        <li><b>Ma cà rồng</b> thắng khi không còn sói biết cắn, Ông Ba Mươi hay Trưởng giáo phái, và Ma cà rồng đông bằng hoặc hơn số người còn lại.</li>
        <li>Nếu <b>Hồ ly</b> còn sống đúng lúc dân, sói hay Ma cà rồng thắng, Hồ ly thắng thay họ.</li>
        <li>Ba đêm và ba ngày liên tiếp không ai chết: làng bế tắc, <b>hoà</b>.</li>
      </ol>
      <p>Người thắng là mọi người thuộc phe thắng, kể cả người đã chết. Người theo giáo phái chuyển sang phe giáo phái; đôi tình nhân khác phe chuyển sang phe riêng của hai người. <b>Chủ nợ</b> và <b>Con bạc</b> có thể thắng chung với bất kỳ phe nào.</p>`,
    },
    { id: 'vai-dan', h: 'Vai phe Dân làng', get html() { return `<p>${SIDES.village.d}</p>${bySide('village')}`; } },
    { id: 'vai-soi', h: 'Vai phe Ma sói', get html() { return `<p>${SIDES.wolf.d}</p>${bySide('wolf')}`; } },
    { id: 'vai-rieng', h: 'Vai phe riêng', get html() { return `<p>${SIDES.solo.d}</p>${bySide('solo')}`; } },
    {
      id: 'meo',
      h: 'Mẹo cho người mới',
      html: `<ul>
        <li>Ván đầu nên dùng bộ gợi ý 6 hoặc 8 người, ít vai lạ.</li>
        <li>Giữ điện thoại úp và ngồi yên khi chờ ban đêm: ai cầm máy lâu dễ bị nghi là có vai ban đêm.</li>
        <li>Mở mục <b>Điều chỉ bạn biết</b> để xem lại kết quả soi hay tin nhắn riêng, nhưng đừng để người khác nhìn.</li>
        <li>Tiên tri đừng lộ diện quá sớm; Bảo vệ và Bác sĩ nên đoán xem sói sẽ cắn ai.</li>
        <li>Sói nên bỏ phiếu ban ngày giống người thường, đừng luôn bênh nhau.</li>
        <li>Không chắc thì bỏ phiếu trắng: treo nhầm dân làm làng yếu đi.</li>
      </ul>`,
    },
    {
      id: 'hoi-dap',
      h: 'Câu hỏi thường gặp',
      html: `<dl>
        <dt>Sao đêm qua không ai chết?</dt><dd>Có thể Bảo vệ, Bác sĩ hoặc Phù thủy đã cứu, Cai ngục đã nhốt người đó, Già làng sống sót lần cắn đầu, Gã cứng cỏi đang gượng, con mồi đã hoá sói, hoặc sói cắn phải Hồ ly hay Ông Ba Mươi.</dd>
        <dt>Sói có cắn được đồng bọn không?</dt><dd>Không. Bầy chỉ chọn được người không phải sói. Riêng Sói trắng lén giết sói vào đêm chẵn.</dd>
        <dt>Bầy sói chọn khác nhau thì sao?</dt><dd>Lượt chưa xong cho tới khi mọi con sói còn sống chạm cùng một người (hoặc cùng hai người khi Sói con vừa chết). Cả bầy thấy ai đang chọn ai.</dd>
        <dt>Tôi lỡ thoát trang hoặc mất mạng?</dt><dd>Mở lại link phòng trên cùng trình duyệt là vào lại đúng chỗ. Trong lúc đó chủ phòng có thể bỏ qua lượt của bạn. Riêng chủ phòng thì có 5 phút để quay lại, quá giờ là phòng đóng.</dd>
        <dt>Thợ săn chết theo người yêu có được bắn không?</dt><dd>Có. Thợ săn chết vì bất cứ lý do gì cũng được bắn.</dd>
        <dt>Người bị yểm bùa có nói được không?</dt><dd>Máy không chặn được tiếng nói, nên cả bàn tự giữ luật: người bị yểm im lặng cả ngày đó. Máy chặn họ bỏ phiếu và nổ súng.</dd>
        <dt>Tắt "Lật vai người chết" thì sao?</dt><dd>Người chết không lộ vai cho tới cuối ván, trừ khi vai đó tự lộ (Thị trưởng, Hoàng tử, Kẻ ngốc, Xạ thủ, Kẻ gây rối).</dd>
      </dl>`,
    },
  ],
};
