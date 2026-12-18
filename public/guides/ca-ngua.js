// Hướng dẫn chơi Cá Ngựa. Every rule here mirrors public/games/ca-ngua.js; update both together.
// The special squares and the cards come from the same table the game uses, so they cannot drift apart.
import { FIELDS, TRICKS } from '../ca-ngua-cards.js';

// An item may start with {horse:0}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const field = (k) => `{field:${k}} <b>${FIELDS[k].n}</b>: ${FIELDS[k].d}`;
const trick = (k) => `{trick:${k}} <b>${TRICKS[k].n}</b>: ${TRICKS[k].d}`;
const before = (when) => Object.keys(TRICKS).filter((k) => TRICKS[k].when === when).map(trick);

// html is built when it is shown, not when the file loads: the texts follow the language.
const sections = [
  {
    id: 'muc-tieu',
    h: 'Mục tiêu',
    html: () => `<p data-pic="horse:0 horse:1 horse:2 horse:3">Mỗi người có <b>4 con ngựa</b>. Đưa ngựa ra đường, chạy hết một vòng bàn cờ rồi leo lên chuồng của mình. Ai có đủ số ngựa ở các bậc cao nhất trước thì thắng.</p>
<p>Chơi được 2 đến 4 người. Ghế trống có máy ngồi vào. Chủ phòng chọn phải đưa lên 1, 2 hay cả 4 ngựa.</p>`,
  },
  {
    id: 'mot-luot',
    h: 'Một lượt',
    html: () => `<p>Bấm <b>Tung xúc xắc</b>, rồi bấm vào con ngựa muốn đi. Chỉ có một nước đi được thì ngựa tự đi, không có nước nào thì mất lượt.</p>
${ul([
'<b>Một xúc xắc</b>: một ngựa đi đúng số ô tung được.',
'<b>Hai xúc xắc</b>: mỗi xúc xắc là một nước. Đi hai ngựa, hoặc một ngựa hai lần.',
'Đi được thì phải đi, không được bỏ lượt.',
'Để quá 25 giây thì máy đi thay.',
])}`,
  },
  {
    id: 'ra-quan',
    h: 'Ra quân',
    html: () => `${ul([
'{die:6 die:1} <b>Một xúc xắc</b>: tung được 6 là ra quân. Bật “Mặt 1 cũng ra quân” thì 1 cũng được.',
'{die:4 die:4} <b>Hai xúc xắc</b>: tung được đôi là ra quân. Bật “Mặt 1 cũng ra quân” thì cặp 1 và 6 cũng được.',
])}
<p>Ra quân dùng hết cả lần tung, và ngựa đứng ở ô có mũi tên. Ngựa của mình còn đứng đó thì chưa ra con khác được.</p>
<p>Tung được số ra quân thì luôn <b>được tung thêm một lần</b>, dù có đưa ngựa ra hay không.</p>`,
  },
  {
    id: 'da-ngua',
    h: 'Đá ngựa và chặn đường',
    html: () => ul([
      'Mỗi ô chỉ có một ngựa. Dừng <b>đúng ô</b> có ngựa đối thủ là đá nó về nhà, nó phải ra quân lại từ đầu.',
      'Ngựa đứng giữa đường là <b>chặn</b>: không ai đi qua được, kể cả ngựa cùng màu. Bật “Được nhảy qua ngựa khác” thì bỏ luật này.',
      'Ra quân cũng đá được ngựa đang đứng ở ô ra quân.',
      'Bật “Đá ngựa được tung thêm” thì mỗi lần đá được tung thêm một lần.',
    ]),
  },
  {
    id: 'len-chuong',
    h: 'Lên chuồng',
    html: () => `<p>Đi hết vòng, ngựa phải dừng <b>đúng cửa chuồng</b>, là ô tròn ngay trước bậc 1. Ở cửa chuồng vẫn bị đá.</p>
${ul([
'Từ cửa chuồng, tung số nào thì lên thẳng bậc số đó.',
'Đã ở trên bậc thì cần số lớn hơn: đang ở bậc 2, tung 5 thì lên bậc 5.',
'Không vượt qua ngựa đang đứng ở bậc thấp hơn bậc muốn lên.',
'Lên chuồng rồi thì không ai đá được.',
])}
<p>Ngựa ở bậc 6 là về đích, rồi tới bậc 5, 4, 3. Cần đủ 4 ngựa thì cả bốn bậc đó phải có ngựa.</p>
<p>Bật “Vào thẳng chuồng” thì không cần dừng ở cửa: đi dư mấy ô lên mấy bậc, trong chuồng tung mấy đi mấy.</p>`,
  },
  {
    id: 'duong-lang',
    h: 'Bản mở rộng: Đường Làng',
    html: () => `<p>Mỗi phần tư đường đua có thêm bốn ô đặc biệt, tác dụng ngay khi ngựa dừng ở đó:</p>
${ul(['gio', 'co', 'dinh', 'bun'].map(field))}
<p>Gió Lốc chỉ thổi một lần, và không thổi nếu chỗ tới có ngựa không đá được hoặc đã quá cửa chuồng.</p>`,
  },
  {
    id: 'the-muu',
    h: 'Bản mở rộng: Thẻ Mưu',
    html: () => `<p>Ai cũng bắt đầu với 1 thẻ, giữ tối đa 3 thẻ, và chỉ mình bạn thấy thẻ của mình. <b>Mỗi lượt dùng một thẻ.</b> Rút thêm thẻ khi dừng ở ô này, hoặc khi ngựa của bạn bị đá:</p>
${ul([field('mua')])}
<h4>Dùng trước khi tung</h4>
${ul(before('roll'))}
<h4>Dùng ngay sau khi tung</h4>
${ul(before('move'))}`,
  },
  {
    id: 'dong-doi',
    h: 'Bản mở rộng: Đồng Đội 2–2',
    html: () => ul([
      'Cần đúng 4 người. Hai người ngồi đối diện là một đội.',
      'Ngựa cùng đội không đá nhau, nhưng vẫn chặn đường nhau.',
      'Ai đưa đủ ngựa lên chuồng rồi thì lượt của mình được đi cả ngựa của bạn cùng đội.',
      'Đội nào có cả hai người đủ ngựa trước thì thắng.',
    ]),
  },
  {
    id: 'roi-ban',
    h: 'Khi có người rời bàn',
    html: () => `<p>Ngựa của người đó rời bàn cờ, những người còn lại chơi tiếp. Không còn đối thủ nào thì người ở lại thắng.</p>`,
  },
  {
    id: 'meo',
    h: 'Mẹo',
    html: () => ul([
      'Đừng dừng ngay trước mũi ngựa đối thủ trong vòng 6 ô, nhất là khi đã đi gần hết vòng.',
      'Dời ngựa khỏi ô ra quân sớm, để con tiếp theo còn ra được.',
      'Với hai xúc xắc, thứ tự đi quan trọng: một con đi trước có thể mở đường cho con kia.',
      'Lên bậc 1 hay bậc 2 sớm quá sẽ chắn ngựa đang chờ ở cửa chuồng.',
    ]),
  },
];

export default {
  title: 'Cá Ngựa',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
