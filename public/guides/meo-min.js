// Hướng dẫn chơi Mèo Nổ. Every rule here mirrors public/games/meo-min.js; update both together.
// Card texts come from the same table the game uses, so they cannot drift apart.
import { CARDS, GHOSTS, CATS } from '../meo-min-cards.js';
import { SEATS } from '../meo-min-art.js';

// An item may start with {label:tin cat:mun}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const item = (pic, c) => `<li data-pic="${pic}"><b>${c.n}</b>: ${c.d}</li>`;
// Every card of a pack beside its picture. The five crew cats do the same, so they are shown together under the sets.
const list = (p) => `<ul>${Object.entries(CARDS).filter(([k, c]) => c.p === p && !CATS.includes(k)).map(([k, c]) => item('label:' + k, c)).join('')}</ul>`;
const ghosts = () => `<ul>${Object.entries(GHOSTS).map(([k, c]) => item('spook:' + k, c)).join('')}</ul>`;
const CREW = SEATS.map((k) => 'cat:' + k).join(' ');

// html is built when it is shown, not when the file loads: the card texts follow the language.
const sections = [
  {
    id: 'muc-tieu',
    h: 'Mục tiêu',
    html: () => `<p>Cả nhóm lần lượt rút bài, mà trong chồng có vài lá Exploding Kitten. Rút phải mà không có Defuse thì <b>nổ và bị loại</b>. Con mèo cuối cùng còn lại thắng.</p>
<p data-pic="${CREW}">Chơi được 2 đến 10 người. Ghế trống có máy ngồi vào.</p>`,
  },
  {
    id: 'chuan-bi',
    h: 'Chuẩn bị',
    html: () => ul([
      'Mỗi người nhận 6 lá ngẫu nhiên và 1 lá Defuse.',
      'Số bom trong chồng ít hơn số người chơi 1 quả, nên cuối ván luôn còn đúng một con mèo.',
      'Trong chồng còn thêm 2 lá Defuse (3 lá nếu từ 7 người).',
      'Bộ bài lớn dần theo số người. Bật nhiều bản mở rộng thì bài đa dạng hơn chứ ván không dài ra: máy cất bớt ngẫu nhiên một số lá.',
    ]),
  },
  {
    id: 'mot-luot',
    h: 'Một lượt',
    html: () => `<ol>
<li>Đánh bao nhiêu lá tùy thích, hoặc không đánh lá nào. Chạm một lá để đọc nó làm gì, rồi bấm Đánh hoặc chạm vào người bạn nhắm tới.</li>
<li>Rút 1 lá trên cùng của chồng. Không phải bom thì giữ lấy và hết lượt.</li>
</ol>
<p>Ô nhỏ giữa bàn cho biết còn mấy quả bom và khả năng lá kế tiếp là bom. Để quá 75 giây, máy rút giùm bạn.</p>`,
  },
  {
    id: 'rut-phai-min',
    h: 'Rút phải bom',
    html: () => `<p data-pic="label:tin label:snip">Ngòi cháy trong 12 giây. Có lá Defuse (hoặc lá cứu khác của bản mở rộng) thì bấm dùng, rồi <b>giấu Exploding Kitten lại vào chỗ bạn chọn</b>: trên cùng để hại người kế tiếp, hay dưới đáy cho xa. Chỉ bạn biết nó ở đâu.</p>
<p>Quên bấm thì máy dùng Defuse giùm. Không có lá nào để cứu thì nổ ngay, mọi lá trên tay vào chồng bỏ.</p>`,
  },
  {
    id: 'xi',
    h: 'Nope để chặn',
    html: () => `<p>Mỗi khi có người đánh bài, cả bàn có vài giây (3, 5 hoặc 8 giây, chủ phòng chọn) để đánh <b>Nope</b> và chặn nó. Nope lại bị Nope được: số lá Nope lẻ thì bài bị chặn, chẵn thì bài vẫn có tác dụng.</p>
${ul([
'Đồng hồ kết thúc sớm khi không ai chặn được nữa, hoặc khi ai có thể chặn cũng đã bấm Cho qua. Bàn không bao giờ nói ai đang giữ Nope.',
'Lá bị chặn vẫn mất, không quay lại tay.',
'Không chặn được: bom, các lá cứu khi ngòi đang cháy, việc rút bài, đội Tower of Power và bài ma.',
])}`,
  },
  {
    id: 'doi-va-bo',
    h: 'Đôi, bộ ba, bộ năm',
    html: () => `<p>Năm lá mèo không có tác dụng khi đánh lẻ, nhưng lá nào cũng ghép bộ được, không riêng gì mèo.</p>
${ul([
'{label:mun label:mun} <b>Hai lá giống nhau</b>: chọn một người, rút trộm 1 lá ngẫu nhiên trên tay họ.',
'{label:lamp label:lamp label:lamp} <b>Ba lá giống nhau</b>: chọn một người và gọi tên một lá. Họ có thì phải đưa, không có thì bạn mất công.',
'{label:muop label:mun label:tamthe label:xiem label:vang} <b>Năm lá khác nhau</b>: lấy lại 1 lá bất kỳ từ chồng bỏ.',
])}`,
  },
  { id: 'la-co-ban', h: 'Lá cơ bản', html: () => `${list(undefined)}<p>Attack cộng dồn: đang phải chơi 2 lượt do bị Attack mà Attack tiếp ngay thì người sau phải chơi 4 lượt.</p>` },
  {
    id: 'thung-do',
    h: 'Mở rộng: Imploding Kittens',
    html: () => `${list('drum')}<p>Từ 4 người, Imploding Kitten thay cho một Exploding Kitten; ít người hơn thì nó được thêm vào. Khi Imploding Kitten ngửa lên tới đầu chồng, cả bàn đều thấy.</p>`,
  },
  {
    id: 'gan-li',
    h: 'Mở rộng: Streaking Kittens',
    html: () => `${list('cool')}<p>Streaking Kitten đặt ngay trước mặt nên ai cũng thấy. Nếu chồng cạn bài, mọi Exploding Kitten đang được giữ sẽ phải trả lại.</p>`,
  },
  {
    id: 'ngo-sau',
    h: 'Mở rộng: Barking Kittens',
    html: () => `${list('alley')}<h4>Gườm nhau</h4><p data-pic="move:pounce move:feint move:dodge">Hai bên cùng chọn kín một đòn: <b>Vồ</b> thắng Lừa, <b>Lừa</b> thắng Né, <b>Né</b> thắng Vồ. Giống nhau thì ra đòn lại, quá hai lần thì hên xui. Kẻ thua phải chơi 2 lượt.</p>`,
  },
  {
    id: 'chin-mang',
    h: 'Mở rộng: Zombie Kittens',
    html: () => `${list('lives')}<h4>Hồn ma</h4><p data-pic="cat:ma">Nổ rồi, bạn ở lại bàn và nhận 1 lá ma. Mỗi lần lượt chơi đi ngang ghế bạn, bạn nhận thêm 1 lá, giữ tối đa 3. Đánh được khi bàn rảnh tay, mỗi lượt của người sống chỉ một hồn ma được quậy.</p>
${ghosts()}<p>Người được gọi về nhặt 3 lá ngẫu nhiên từ chồng bỏ, và một quả bom đã nổ quay lại chồng.</p>`,
  },
];

export default {
  title: 'Mèo Nổ',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
