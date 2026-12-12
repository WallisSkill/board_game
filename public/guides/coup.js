// Hướng dẫn chơi Coup. Every rule here mirrors public/games/coup.js; update both together.
// Texts of characters and actions come from the same table the game uses, so they cannot drift apart.
import { ROLES, ACTS } from '../coup-cards.js';

// An item may start with {court:duke side:0}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const role = (k) => `{court:${k}} <b>${ROLES[k].n}</b> (${ROLES[k].vi}): ${ROLES[k].d}`;
const act = (a) => `<b>${ACTS[a].n}</b>: ${ACTS[a].d}`;

// html is built when it is shown, not when the file loads: the texts follow the language.
const sections = [
  {
    id: 'muc-tieu',
    h: 'Mục tiêu',
    html: () => `<p>Mỗi người giữ <b>2 lá úp</b>, là thế lực của mình trong triều. Mất một lá thì lật nó lên, mất cả hai thì <b>bị loại</b>. Người cuối cùng còn bài thắng.</p>
<p>Chơi được 2 đến 10 người. Ghế trống có máy ngồi vào.</p>`,
  },
  {
    id: 'chuan-bi',
    h: 'Chuẩn bị',
    html: () => ul([
      'Mỗi người nhận 2 lá và 2 xu. Bàn 2 người thì người đi trước chỉ có 1 xu.',
      'Có 5 nhân vật. Mỗi nhân vật 3 lá (4 lá khi có 7 hoặc 8 người, 5 lá khi có 9 hoặc 10 người).',
      'Bài còn lại úp thành chồng giữa bàn, gọi là Court.',
    ]),
  },
  {
    id: 'mot-luot',
    h: 'Một lượt',
    html: () => `<p>Tới lượt, bạn chọn đúng <b>một</b> hành động. Ba hành động này ai cũng làm được, không cần nhận vai:</p>
${ul([act('income'), act('aid'), act('coup')])}
<p>Các hành động còn lại thuộc về một nhân vật. Bạn được nhận mình là nhân vật đó <b>dù có lá hay không</b>. Trên nút có chữ “thật” hoặc “nói dối”, chỉ mình bạn thấy.</p>
<p>Để quá 60 giây, máy lấy Income giùm bạn. Có từ 10 xu thì máy dùng Coup.</p>`,
  },
  {
    id: 'nhan-vat',
    h: 'Năm nhân vật',
    html: () => ul(['duke', 'assassin', 'captain', 'ambassador', 'contessa'].map(role)),
  },
  {
    id: 'challenge',
    h: 'Challenge: bắt bài',
    html: () => `<p>Khi có người nhận vai, ai cũng bấm được <b>Challenge</b>, kể cả người không liên quan.</p>
${ul([
'Người kia <b>không có</b> lá đó: họ mất 1 lá, hành động bị hủy và được trả lại xu đã bỏ ra.',
'Người kia <b>có</b> lá đó: bạn mất 1 lá. Lá vừa chứng minh được trả về Court, xáo lại và rút lá khác. Hành động vẫn tiếp tục.',
'Nhiều người cùng nghi thì tính người bấm trước.',
])}
<p>Cả bàn có 5, 8 hoặc 12 giây để trả lời, chủ phòng chọn. Ai cũng bấm rồi thì đi tiếp ngay. Im lặng là bỏ qua.</p>`,
  },
  {
    id: 'block',
    h: 'Block: chặn lại',
    html: () => `<p>Vài hành động chặn được, bằng cách nhận mình là nhân vật chặn được nó:</p>
${ul([
'{court:duke} <b>Foreign Aid</b>: ai cũng chặn được, bằng Duke.',
'{court:contessa} <b>Assassinate</b>: chỉ người bị nhắm chặn được, bằng Contessa. 3 xu đã trả thì mất luôn.',
'{court:captain court:ambassador} <b>Steal</b>: chỉ người bị nhắm chặn được, bằng Captain hoặc Ambassador.',
])}
<p>Chặn cũng là nhận vai, nên cũng có thể là nói dối, và ai cũng Challenge được. Nếu vừa có người muốn Challenge vừa có người muốn Block thì Challenge được xử trước.</p>`,
  },
  {
    id: 'mat-hai-la',
    h: 'Mất hai lá trong một lượt',
    html: () => `<p>Cẩn thận khi bị Assassinate:</p>
${ul([
'Bạn Challenge mà họ đúng là Assassin: mất 1 lá vì Challenge sai, rồi mất thêm 1 lá vì Assassinate.',
'Bạn nói dối là Contessa và bị bắt: mất 1 lá vì nói dối, rồi mất thêm 1 lá vì Assassinate.',
])}`,
  },
  {
    id: 'reformation',
    h: 'Reformation: hai phe',
    html: () => `<p data-pic="side:0 side:1">Mỗi người thuộc phe <b>Loyalist</b> hoặc <b>Reformist</b>, xen kẽ quanh bàn. Hợp nhất khi có từ 5 người.</p>
${ul([
'Không được Coup, Assassinate, Steal hay Examine người cùng phe, cũng không được chặn Foreign Aid của họ. Challenge thì vẫn được.',
'Khi mọi người còn lại đều cùng một phe thì hết kiêng: đánh ai cũng được. Vẫn chỉ một người thắng.',
act('conv'),
act('emb') + ' Ai cũng Challenge được. Bạn không có Duke thì người Challenge mất 1 lá, còn bạn đổi hết bài trên tay. Bạn có Duke thì bạn mất 1 lá và xu ở lại quỹ.',
])}`,
  },
  {
    id: 'inquisitor',
    h: 'Inquisitor',
    html: () => ul([role('inquisitor'), 'Bật tùy chọn này thì Inquisitor thay hết Ambassador.', 'Khi bị Examine, bạn tự chọn lá đưa cho họ xem. Cả bàn chỉ biết là bạn có bị đổi lá hay không.']),
  },
  {
    id: 'meo',
    h: 'Mẹo',
    html: () => ul([
      'Dấu tròn nhỏ cạnh tên mỗi người là những nhân vật họ đã nhận. Ai nhận quá nhiều vai thì chắc chắn có lúc nói dối.',
      'Đếm bài đã lật: cả ba lá Duke đều lật rồi mà còn có người nhận là Duke thì cứ Challenge.',
      'Nói thật vài lần đầu. Lúc cần nói dối, người ta sẽ tin bạn hơn.',
      'Đừng để ai tích đủ 7 xu: Steal của họ, hoặc Assassinate trước.',
    ]),
  },
];

export default {
  title: 'Cuộc Chiến Vương Quyền',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
