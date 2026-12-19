// Hướng dẫn chơi Đừng Vào Đó (Don't Go In There). Every rule here mirrors public/games/dung-vao.js; update both together.
// Texts of cards and rooms come from the same table the game uses, so they cannot drift apart.
import { KINDS, ROOMS, DECK } from '../dung-vao-data.js';

// An item may start with {curse:cat haunt:attic}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const cards = (set) => ul(Object.keys(KINDS).filter((k) => KINDS[k].set === set).map((k) => `{curse:${k}} <b>${KINDS[k].n}</b>: ${KINDS[k].d}`));
const rooms = (set) => ul(Object.keys(ROOMS).filter((k) => ROOMS[k].set === set).map((k) => `{haunt:${k}} <b>${ROOMS[k].n}</b>: ${ROOMS[k].d}`));

// html is built when it is shown, not when the file loads: the texts follow the language.
const sections = [
  {
    id: 'muc-tieu',
    h: 'Mục tiêu',
    html: () => `<p>Bạn và bạn bè kẹt trong một ngôi nhà ma. Mỗi lá bài nhặt được là một vật bị nguyền, có từ 1 đến 4 điểm lời nguyền. Hết bài, <b>ai ít điểm nhất thắng</b>.</p>
<p>Gom đúng bộ thì <b>khử</b> được bài: lá bị khử úp xuống, không tính điểm nữa. Chơi 2 đến 5 người, ghế trống có máy ngồi vào.</p>`,
  },
  {
    id: 'mot-luot',
    h: 'Một lượt',
    html: () => `<p>Trên bàn luôn có 3 phòng, mỗi phòng 3 lá bài. Tới lượt, bạn cho <b>một người bạn</b> vào một ô trống ở phòng bất kỳ. Một phòng cho nhiều người của mình vào cũng được.</p>
${ul([
'Ô <b>trên cùng</b> được chọn bài đầu tiên nhưng không có đèn pin nào.',
'Càng xuống dưới càng nhiều <b>đèn pin</b>, và càng chọn sau.',
'Ô nào cũng chỉ một người. Phòng nào cũng có luật riêng, ghi ngay dưới tên phòng.',
])}`,
  },
  {
    id: 'ma-tinh-day',
    h: 'Đủ ba người: ma tỉnh dậy',
    html: () => `<p>Người thứ ba vào phòng thì xử lý phòng đó ngay:</p>
${ul([
'{bone:g bone:v} <b>Gieo xúc xắc.</b> Cộng số xúc xắc in trên 3 lá bài trong phòng: lá 1 và 2 điểm có 2 viên, từ 3 điểm có 1 viên. Mỗi viên có ba mặt trống và ba mặt ma.',
'{foe:g foe:v} <b>Nhận Ma.</b> Ra bao nhiêu Ma thì mỗi người trong phòng nhận bấy nhiêu, trừ đi số đèn pin ở ô của mình. Ai có hai người trong phòng thì nhận hai lần.',
'<b>Lấy bài.</b> Từ ô trên xuống, mỗi người lấy một lá. Bài lấy được đặt ngửa trước mặt và có tác dụng ngay, trừ lá ghi “Cuối ván”.',
'<b>Phòng mới.</b> Tấm phòng lật sang mặt khác và có 3 lá bài mới. Hết bài thì phòng đóng cửa. Người bên trái người vừa vào đi tiếp.',
])}
<p>Số Ma của bạn chỉ mình bạn thấy. Lúc khử, máy tự chọn lá nhiều điểm nhất giùm bạn.</p>`,
  },
  {
    id: 'het-van',
    h: 'Hết ván',
    html: () => `<p>Khi lá bài cuối cùng được lấy, các lá “Cuối ván” mới có tác dụng: Bảng Cầu Cơ trước, rồi tới các lá khác cùng lúc, Con Mắt sau cùng.</p>
${ul([
'Cộng điểm các lá còn ngửa.',
'Ai nhiều Ma nhất, kể cả bằng nhau, cộng thêm <b>1 điểm cho mỗi 2 Ma</b>. Những người khác có bao nhiêu Ma cũng không sao.',
'Ít điểm nhất thắng. Bằng nhau thì ai ít Ma và Dơi hơn thắng, vẫn bằng thì cùng thắng.',
])}`,
  },
  {
    id: 'bo-bai',
    h: 'Bộ bài mỗi ván',
    html: () => `<p>Mỗi ván chỉ dùng vài loại bài, mỗi loại 8 lá. Trước khi chia, một số lá bị bỏ ra mà không ai biết là lá nào.</p>
${ul([2, 3, 4, 5].map((n) => `${n} người: ${DECK[n][0]} loại, bỏ ra ${DECK[n][1]} lá.`))}
<p>Số 2, 3, 4 cạnh một bộ cho biết cần bao nhiêu lá. Đủ bộ thì tác dụng một lần, muốn lần nữa phải gom bộ khác. Bộ bị mất một lá thì gom bù để dùng lại được.</p>`,
  },
  { id: 'bai-nha', h: 'Bài của Nhà Ma', html: () => cards('base') },
  { id: 'phong-nha', h: 'Phòng của Nhà Ma', html: () => rooms('base') },
  { id: 'gioi-han', h: 'Bản giới hạn của Nhà Ma', html: () => cards('le') },
  { id: 'cau-co', h: 'Bảng Cầu Cơ', html: () => cards('ouija') },
  {
    id: 'lau-dai',
    h: 'Lâu Đài Dracula',
    html: () => `<p>Đây là bản mở rộng Don’t Go Back There. Chơi riêng được, hoặc trộn với Nhà Ma. Luật như cũ, chỉ thay Ma bằng <b>Dơi</b>.</p>
${cards('back')}`,
  },
  { id: 'phong-lau-dai', h: 'Phòng của Lâu Đài', html: () => rooms('back') },
  { id: 'gioi-han-2', h: 'Bản giới hạn của Lâu Đài', html: () => cards('le2') },
  {
    id: 'tron',
    h: 'Trộn cả hai nhà',
    html: () => ul([
      'Số loại bài của hai nhà bằng nhau, hoặc lệch một loại. Đủ 18 phòng.',
      'Xúc xắc gieo theo hình in trên bài, nên một lần gieo có thể ra cả Ma lẫn Dơi. Mỗi đèn pin chặn một con, bạn chọn chặn con nào.',
      'Cuối ván phạt hai lần: ai nhiều Ma nhất, và ai nhiều Dơi nhất. Cố giữ cho hai loại đều nhau.',
    ]),
  },
  {
    id: 'meo',
    h: 'Mẹo',
    html: () => ul([
      'Có vài con Ma không sao. Chỉ người nhiều nhất mới khổ.',
      'Lá 1, 2 điểm rẻ nhưng kéo theo nhiều xúc xắc. Phòng toàn lá nhỏ là phòng nguy hiểm.',
      'Vào ô dưới cùng của phòng có lá cuối cùng vẫn hợp với bạn: an toàn mà không mất gì.',
      'Nhìn bài người khác: đừng để họ lấy đúng lá còn thiếu.',
      'Giữ ngón tay trên một lá bài, một phòng hay một người để đọc kỹ.',
    ]),
  },
];

export default {
  title: 'Đừng Vào Đó',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
