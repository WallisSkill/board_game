// Hướng dẫn chơi Dungeon Mayhem. Every rule here mirrors public/games/dungeon-engine.js; update both together.
import { CHARS } from '../dungeon-cards.js';
import { CLASS } from '../lang/vi-dungeon.js';

// An item may start with {hero:barb spell:wiz/fb}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const heroes = (set) => `<ul>${CHARS.filter((c) => c.set === set).map((c) => `<li data-pic="hero:${c.id}"><b>${c.name}</b> (${CLASS[c.kls]}): ${c.note}</li>`).join('')}</ul>`;

// html is built when it is shown, not when the file loads: the hero notes follow the language.
const sections = [
  ['muc-tieu', 'Mục tiêu', () => `<p>Một căn hầm, nhiều kẻ hiếu chiến, không ai cùng phe. Mỗi người cầm một tướng với bộ bài riêng và đánh nhau cho tới khi <b>chỉ còn một kẻ đứng</b>.</p><p>Chơi được 2 đến 6 người. Ghế trống có máy ngồi vào.</p>`],
  ['chuan-bi', 'Chuẩn bị', () => ul([
    'Mỗi người chọn một tướng, không hai người nào trùng nhau. Chơi thường thì cứ thong thả chọn; chủ phòng chốt xong có thể bấm bắt đầu luôn, ai chưa chọn thì máy chọn giùm. Đấu rank có 60 giây.',
    'Mỗi tướng có 10 máu, cũng là mức tối đa, và một bộ 28 thẻ. Xào xong, rút 3 thẻ.',
    'Người đi đầu được chọn ngẫu nhiên.',
  ])],
  ['mot-luot', 'Một lượt', () => `<ol>
<li><b>Rút 1 thẻ.</b></li>
<li><b>Chơi 1 thẻ</b>, bắt buộc. Chạm một thẻ để đọc, chạm lần nữa hoặc bấm Chơi thẻ này để ra thẻ. Cần mục tiêu thì chạm vào tướng hoặc khiên đang sáng viền đỏ.</li>
<li>Mỗi <b>tia chớp</b> trên thẻ cho bạn chơi thêm 1 thẻ nữa. Không dùng hết cũng được: bấm Hết lượt.</li>
</ol>
<p>Chơi xong một thẻ mà <b>hết thẻ trên tay</b>, bạn rút ngay 2 thẻ. Bộ bài cạn thì xào chồng bỏ thành bộ mới. Quá 90 giây không làm gì, máy chơi giùm bạn.</p>`],
  ['ky-hieu', 'Các ký hiệu', () => ul([
    '{spell:barb/swing} <b>Kiếm</b>: mỗi kiếm là 1 sát thương cho một người bạn chọn. Có chữ "mỗi người" thì trúng mọi đối thủ, "cả bàn" thì trúng cả bạn.',
    '{spell:pala/faith} <b>Khiên</b>: thẻ đứng lại trước mặt và đỡ đòn thay bạn.',
    '{spell:pala/loh} <b>Tim</b>: mỗi tim hồi 1 máu, không quá 10.',
    '{spell:wiz/kip} <b>Lá bài</b>: rút thêm thẻ ngay.',
    '{spell:rog/d1} <b>Tia chớp</b>: chơi thêm thẻ trong lượt này.',
    '{spell:wiz/vt} <b>Nhãn cam</b>: tài riêng của tướng. Chạm vào thẻ để đọc đầy đủ.',
  ])],
  ['khien', 'Khiên và sát thương', () => ul([
    'Còn khiên thì máu chưa mất: sát thương vào <b>khiên cũ nhất trước</b>, vỡ rồi mới tràn sang khiên kế tiếp, cuối cùng mới tới máu.',
    'Số trên khiên là sát thương nó còn chịu được. Khiên vỡ thì vào chồng bỏ.',
    '{spell:mimic/trap} Vài khiên nổ ngược vào kẻ làm vỡ nó.',
    '{spell:rog/sneak} Thẻ phá khiên làm vỡ thẳng một khiên, dày mấy cũng vậy.',
  ])],
  ['ket-thuc', 'Bị loại và thắng', () => ul([
    'Về 0 máu là gục: khiên và bài trên tay bỏ hết.',
    'Kẻ cuối cùng còn đứng thắng. Nếu tất cả cùng gục trong một đòn, ván hòa.',
    'Ván dài nhất 40 vòng. Hết vòng 40, ai có tổng máu + khiên lớn nhất thắng, bằng nhau thì ai nhiều máu hơn. Trang báo trước khi còn 10 vòng, 5 vòng và ở vòng cuối. Chơi thường thì chủ phòng tắt được giới hạn này, đấu rank luôn bật.',
  ])],
  ['tuong-goc', 'Tướng bản gốc', () => heroes('base')],
  ['tuong-bg', "Battle for Baldur's Gate", () => heroes('bg')],
  ['tuong-mm', 'Monster Madness', () => heroes('mm')],
  ['luat-them', 'Luật bật tắt trong phòng chờ', () => ul([
    '<b>Vùng ảnh hưởng</b>: bàn 5–6 người, đòn đánh một người chỉ với tới người ngồi sát bên trái hoặc bên phải. Tướng ngoài tầm bị mờ đi.',
    '<b>Hồn ma báo hận</b>: bị loại rồi vẫn có lượt, mỗi lượt gây 1 sát thương cho một người, nhưng không kết liễu được ai.',
    '<b>Máy giỏi cỡ nào</b>: Dễ đánh khá bừa, Khó tính kỹ và thích nhắm vào người thật.',
  ])],
  ['meo', 'Mẹo', () => ul([
    'Chơi thẻ có tia chớp trước, thẻ không có để cuối.',
    'Giữ ít nhất một khiên khi hết lượt, nhất là khi bạn đang nhiều máu nhất bàn.',
    'Để dành thẻ đổi máu cho lúc sắp gục.',
    'Đừng dồn hết vào một người: kẻ đứng ngoài xem mới là kẻ thắng.',
  ])],
];

export default {
  title: 'Loạn Chiến Hầm Ngục',
  sections: sections.map(([id, h, text]) => ({ id, h, get html() { return text(); } })),
};
