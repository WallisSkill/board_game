// Hướng dẫn chơi Cờ Tỷ Phú. Every rule here mirrors public/games/ty-phu.js; update both together.
// Names, prices and stories come from the same tables the game uses, so they cannot drift apart.
import { SQUARES, MAPS, REGIONS, EVENTS, ROLES, GOALS, GOAL, LEVELS, SHARES, LOT, TAX, TRAINS, rent, money } from '../ty-phu-data.js';
import { CASH, WAGE, FINE, FLIGHT, TOLL, POT, PASSES } from '../games/ty-phu.js';

// An item may start with {tproom:0}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const regionsOf = (M) => ul(M.regions.map((k) => `{region:${k}} <b>${REGIONS[k].n}</b>: ${M.in(k).map((s) => `${M.squares[s].n} ${M.squares[s].p}`).join(', ')}`));
const SMALL = MAPS.small, BIG = MAPS.big, big = (k) => `${BIG.squares.findIndex((q) => q.k === k || q.pic === k)}/big`;
const base = (s, lv) => rent({ own: { [s]: { o: 0, lv } }, ps: [{}] }, s);

// html is built when it is shown, not when the file loads: the texts follow the language.
const sections = [
  {
    id: 'muc-tieu',
    h: 'Mục tiêu',
    html: () => `<p>Đi một vòng Việt Nam từ Mộc Châu tới Sài Gòn, mua đất, xây nhà và thu tiền thuê của người dừng chân. <b>Hết số vòng đã chọn, ai có tổng tài sản lớn nhất thì thắng.</b> Chọn “Đến cùng” thì chơi tới khi chỉ còn một người; sau ${SMALL.late} vòng, mỗi vòng tiền thuê tăng thêm 10%.</p>
<p>Tổng tài sản là tiền mặt, cộng giá đất (đất đang cầm tính một nửa), cộng tiền đã xây nhà.</p>
<p>Bàn thường chơi được 2 đến 6 người, <b>Bàn lớn</b> tới 10 người (xem mục riêng bên dưới). Ghế trống có máy ngồi vào. Mỗi người bắt đầu với ${money(CASH)}, người đi sau được thêm một chút.</p>`,
  },
  {
    id: 'mot-luot',
    h: 'Một lượt',
    html: () => ul([
      'Trước khi tung, bạn có thể xây nhà, bán nhà, cầm hoặc chuộc đất, và đề nghị trao đổi.',
      'Tung hai xúc xắc, đi theo chiều kim đồng hồ rồi làm theo ô mình dừng.',
      `Đi qua hoặc dừng ở Sân Nhà thì nhận ${money(WAGE)}.`,
      'Tung được đôi thì được tung thêm. Đôi ba lần liền thì vào Trại Giam.',
      'Để quá 45 giây thì máy tung thay.',
    ]),
  },
  {
    id: 'mua-dat',
    h: 'Mua đất và đấu giá',
    html: () => `<p>Dừng ở đất chưa có chủ thì được mua với giá ghi trên ô. Không mua thì cả bàn <b>đấu giá</b> mảnh đó, khởi điểm bằng nửa giá. Cứ sau mỗi lần trả giá có thêm 7 giây, ai trả cao nhất thì được. Người vừa từ chối cũng đấu được.</p>
<p>Bảy vùng, giá rẻ ở miền núi phía Bắc và đắt dần về hai thành phố lớn:</p>
${regionsOf(SMALL)}`,
  },
  {
    id: 'tien-thue',
    h: 'Tiền thuê và xây nhà',
    html: () => `<p>Dừng ở đất của người khác thì trả tiền thuê. Mỗi mảnh đất xây được bốn cấp, mỗi cấp tốn nửa giá đất. Ví dụ Huế, giá ${money(SQUARES[13].p)}:</p>
${ul(LEVELS.slice(0, SMALL.top + 1).map((n, lv) => `<b>${n}</b>: thuê ${money(base(13, lv))}`))}
${ul([
'Không cần có trọn vùng vẫn xây được. Mỗi vòng chỉ xây thêm một cấp trên mỗi mảnh đất.',
'Có <b>trọn một vùng</b> thì tiền thuê cả vùng gấp đôi, và mới xây được Khu Nghỉ Dưỡng.',
'{square:5} Chợ không xây nhà. Tiền thuê là số nút xúc xắc nhân 6, có 2 chợ thì nhân 14, có 3 chợ thì nhân 28.',
])}`,
  },
  {
    id: 'o-dac-biet',
    h: 'Các ô đặc biệt',
    html: () => ul([
      `{square:0} <b>Sân Nhà</b>: nơi xuất phát, đi qua nhận ${money(WAGE)}.`,
      `{square:8} <b>Trại Giam</b>: dừng ở đây là bị giữ. Trước khi tung, nộp ${money(FINE)} hoặc dùng Giấy Bảo Lãnh để ra. Không thì tung được đôi mới ra; lần thứ ba vẫn không được thì phải nộp tiền rồi đi.`,
      '{square:16} <b>Lễ Hội</b>: chọn một mảnh đất của bạn, tiền thuê ở đó gấp đôi tới khi có Lễ Hội ở nơi khác.',
      `{square:24} <b>Sân Bay</b>: trả ${money(FLIGHT)} để bay tới ô nào cũng được. Bay qua Sân Nhà vẫn nhận lương.`,
      `{square:10} <b>Trạm Thu Phí</b>: trả ${money(TOLL)} vào hũ Xổ Số.`,
      `{square:22} <b>Xổ Số</b>: ôm trọn cái hũ. Hũ luôn có ít nhất ${money(POT)}, cộng mọi khoản phạt và phí của cả bàn.`,
      '{square:3} <b>Chuyện Dọc Đường</b>: rút một câu chuyện và làm theo.',
    ]),
  },
  {
    id: 'chuyen-doc-duong',
    h: 'Chuyện Dọc Đường',
    html: () => ul(Object.keys(EVENTS).filter((k) => !EVENTS[k].big).map((k) => `<b>${EVENTS[k].n}</b>: ${EVENTS[k].d}`)),
  },
  {
    id: 'thieu-tien',
    h: 'Cầm đất, thiếu tiền và phá sản',
    html: () => ul([
      '<b>Bán nhà</b>: mỗi cấp bán lại được một nửa tiền xây.',
      '<b>Cầm đất</b>: đất không có nhà cầm được nửa giá. Đất đang cầm không thu tiền thuê. Chuộc lại thì trả thêm một phần năm.',
      'Không đủ tiền trả thì phải bán nhà hoặc cầm đất cho đủ. Nút “Tự bán cho đủ” làm giúp bạn, bắt đầu từ thứ ít giá trị nhất.',
      'Bán hết mà vẫn thiếu thì <b>phá sản</b>: toàn bộ tài sản về tay người được trả. Nếu nợ hũ Xổ Số thì đất lại vô chủ.',
    ]),
  },
  {
    id: 'trao-doi',
    h: 'Trao đổi',
    html: () => `<p>Tới lượt mình, bấm <b>Trao đổi</b>, chọn người, chọn đất và tiền hai bên đưa. Người kia có 30 giây để trả lời. Mỗi lượt đề nghị được hai lần. Đất đang có nhà thì phải bán nhà trước.</p>
<p>Máy cũng biết tính: nó chỉ đồng ý khi có lợi, và đòi giá cao nếu mảnh đất giúp bạn trọn vùng.</p>`,
  },
  {
    id: 'ban-lon',
    h: 'Bàn lớn: 48 ô, tới 10 người',
    html: () => `<p>Chủ phòng chọn <b>Bàn lớn</b> trong phần luật. Mọi luật ở trên vẫn đúng, thêm những điều sau. Mỗi người bắt đầu với ${money(BIG.cash)}, qua Sân Nhà nhận ${money(BIG.wage)}. Chơi “Đến cùng” thì tiền thuê bắt đầu tăng sau ${BIG.late} vòng.</p>
${regionsOf(BIG)}
${ul([
`{square:${big('rail')}} <b>Nhà ga</b>, giá ${money(220)}: có 1, 2, 3, 4 ga thì thu ${TRAINS.slice(1).join(', ')} triệu. Dừng ở ga của mình thì được đi tàu ngay sang ga khác của mình.`,
`{square:${big('dien-gio')}} <b>Điện Gió</b> và <b>Nhà Máy Nước</b>, giá ${money(180)}: thu số nút xúc xắc nhân 10, có cả hai thì nhân 24.`,
'<b>Cao Ốc</b>: cấp nhà thứ năm, chỉ xây được khi có trọn vùng.',
'Bốn khu chợ: có đủ cả bốn thì tiền thuê là số nút xúc xắc nhân 44.',
`{square:${big('tax')}} <b>Thuế Nhà Đất</b>: nộp vào hũ Xổ Số ${money(TAX.flat)} hoặc một phần mười tiền mặt, tùy bạn chọn.`,
`<b>Vé ở miễn phí</b>: trong trao đổi, mỗi bên tặng được tới ${PASSES} vé. Ai có vé thì dừng ở đất của người tặng mà không mất tiền, mỗi lần dùng một vé.`,
])}
<p>Ba luật sau chủ phòng tắt được:</p>
${ul([
'<b>Xúc xắc thứ ba</b>: hai mặt Xe Khách, một mặt trống, ba mặt cho đi thêm 1, 2 hoặc 3 ô. Ra Xe Khách thì sau khi xong ô vừa dừng, xe chở bạn tới mảnh đất chưa ai mua gần nhất phía trước. Hết đất trống thì xe không chạy. Chỉ hai xúc xắc trắng tính đôi.',
`{square:${big('stock')}} <b>Sàn Chứng Khoán</b>: đi qua hoặc dừng ở Sàn thì được mua tối đa ${LOT} cổ phiếu của một vùng. Mỗi vùng có ${SHARES} cổ phiếu. Có người trả tiền thuê ở vùng đó thì mỗi cổ phiếu được chia một phần mười, trừ vào phần của chủ đất. Cổ phiếu tính vào tài sản; bán lại được nửa giá.`,
'<b>Khan hiếm nhà</b>: cả bàn chỉ có 14 cấp nhà, cộng 5 cấp cho mỗi người chơi. Số còn lại hiện ở giữa bàn. Hết thì phải chờ có người bán bớt.',
])}
<p>Chuyện Dọc Đường có thêm <b>${EVENTS.tau.n}</b>: ${EVENTS.tau.d} Bản Nghề Nghiệp có thêm hai nghề:</p>
${ul(Object.keys(ROLES).filter((k) => ROLES[k].big).map((k) => `{trade:${k}} <b>${ROLES[k].n}</b>: ${ROLES[k].d}`))}`,
  },
  {
    id: 'ban-tin',
    h: 'Bản mở rộng: Bản Tin',
    html: () => `<p>Đầu mỗi vòng có một vùng lên tin. Vùng có mũi tên xanh: tiền thuê <b>tăng một nửa</b>. Vùng có mũi tên đỏ: tiền thuê <b>giảm một nửa</b>. Tin chỉ có tác dụng trong vòng đó.</p>`,
  },
  {
    id: 'nghe-nghiep',
    h: 'Bản mở rộng: Nghề Nghiệp',
    html: () => `<p>Mỗi người được chia một nghề, không ai trùng ai, và ai cũng thấy nghề của nhau.</p>
${ul(Object.keys(ROLES).filter((k) => !ROLES[k].big).map((k) => `{trade:${k}} <b>${ROLES[k].n}</b>: ${ROLES[k].d}`))}`,
  },
  {
    id: 'nhiem-vu-mat',
    h: 'Bản mở rộng: Nhiệm Vụ Mật',
    html: () => `<p>Mỗi người giữ kín một nhiệm vụ. Làm xong thì được thưởng <b>${money(GOAL)}</b>, cả bàn biết bạn vừa làm gì, và bạn nhận nhiệm vụ mới.</p>
${ul(Object.keys(GOALS).map((k) => `<b>${GOALS[k].n}</b>: ${GOALS[k].d}${GOALS[k].map === 'big' ? ' (Bàn lớn)' : ''}`))}`,
  },
  {
    id: 'roi-ban',
    h: 'Khi có người rời bàn',
    html: () => `<p>Đất của người đó lại vô chủ, những người còn lại chơi tiếp. Chỉ còn một người thì người đó thắng.</p>`,
  },
  {
    id: 'meo',
    h: 'Mẹo',
    html: () => ul([
      'Nhà Nghỉ là cấp đáng tiền nhất: tiền thuê tăng vọt so với Quán Nước.',
      'Giữ lại ít tiền mặt trước khi đi vào khu có nhiều nhà của người khác.',
      'Từ chối mua rồi đấu giá có khi rẻ hơn, nếu cả bàn đang cạn tiền.',
      'Sắp hết vòng thì đất và nhà đều tính vào tài sản, nên đừng ngại mua.',
    ]),
  },
];

export default {
  title: 'Cờ Tỷ Phú',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
