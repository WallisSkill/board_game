// "Hướng dẫn chơi" for Xếp Màu. Every rule here mirrors src/games/colors.js (and colors-decks.js);
// change both together. Rendered by the shared guide viewer.
export default {
  title: 'Xếp Màu',
  sections: [
    {
      id: 'muc-tieu',
      h: 'Mục tiêu',
      html: `<p>Đánh hết bài trên tay trước mọi người. Mỗi lượt bạn đặt một lá <b>cùng màu</b> hoặc <b>cùng số/ký hiệu</b> với lá trên cùng của chồng bài giữa bàn. Các lá đặc biệt giúp bạn chặn lượt, đảo chiều, bắt người khác rút bài hay đổi màu.</p>
<p>Ở chế độ <b>Không khoan nhượng</b> còn một cách thắng nữa: là người cuối cùng chưa bị loại.</p>`,
    },
    {
      id: 'chuan-bi',
      h: 'Chuẩn bị và chia bài',
      html: `<ul>
<li>Một người tạo phòng (chủ phòng) rồi gửi mã hoặc link cho bạn bè. Phòng nhận tối đa 8 người. Chủ phòng có thể thêm 0–5 máy chơi cùng. Cần ít nhất 2 người chơi tính cả máy.</li>
<li>Chủ phòng chọn số lá chia mỗi người (5–10, mặc định 7), chế độ chơi và các luật thêm, rồi bấm <b>Bắt đầu ván</b>.</li>
<li>Bộ bài được xáo. Máy lật lá số đầu tiên làm lá giữa bàn; màu của lá đó là màu đang chơi. Người đi trước được chọn ngẫu nhiên. Lượt đi theo thứ tự chỗ ngồi cho tới khi có lá Đảo chiều.</li>
<li>Bộ bài thường có 108 lá. Mỗi màu Đỏ, Vàng, Lá, Dương gồm một lá 0, hai lá mỗi số từ 1 đến 9, hai Mất lượt, hai Đảo chiều, hai Rút 2. Ngoài ra có 4 Đổi màu và 4 Đổi màu rút 4.</li>
</ul>`,
    },
    {
      id: 'mot-luot',
      h: 'Một lượt chơi',
      html: `<ol>
<li><b>Đánh một lá hợp lệ</b>: cùng màu đang chơi, hoặc cùng số/ký hiệu với lá trên cùng (ví dụ 7 Đỏ đè lên 7 Dương, Rút 2 Vàng đè lên Rút 2 Lá). Lá Đổi màu đánh lúc nào cũng được, trừ khi đang bị phạt rút. Lá đánh được sẽ sáng viền trên tay bạn.</li>
<li><b>Hoặc rút bài</b>: bấm vào nọc bài. Được rút cả khi trên tay vẫn có lá đánh được.
<ul><li>Bài thường và Hai mặt: rút 1 lá. Nếu lá đó đánh được, bạn có thể đánh ngay đúng lá đó hoặc bấm <b>Bỏ lượt</b>. Nếu không đánh được thì tự qua lượt.</li>
<li>Không khoan nhượng: rút liên tục tới khi được một lá đánh được, rồi đánh lá đó hoặc bỏ lượt.</li></ul></li>
<li>Khi nọc hết bài, chồng bài giữa bàn (trừ lá trên cùng) được xáo lại làm nọc mới.</li>
<li>Nếu hết sạch bài để rút mà cả bàn liên tiếp không ai đánh được (mỗi người hai lượt), ván dừng lại và người ít bài nhất thắng.</li>
</ol>`,
    },
    {
      id: 'la-dac-biet',
      h: 'Các lá đặc biệt',
      html: `<p><b>Bài thường</b></p>
<ul>
<li data-pic="r.skip"><b>Mất lượt</b>: người kế tiếp bị bỏ qua.</li>
<li data-pic="y.rev"><b>Đảo chiều</b>: đổi chiều đi của lượt. Khi chỉ còn 2 người chơi, lá này giống Mất lượt: bạn được đi tiếp.</li>
<li data-pic="g.+2"><b>Rút 2</b>: người kế tiếp phải rút 2 lá và mất lượt, trừ khi được đè tiếp (xem luật Cộng dồn).</li>
<li data-pic="w.wild"><b>Đổi màu</b>: bạn chọn màu mới.</li>
<li data-pic="w.+4"><b>Đổi màu rút 4</b>: bạn chọn màu mới, người kế tiếp rút 4 và mất lượt. Chỉ đúng luật khi bạn không còn lá nào <i>cùng màu</i> đang chơi; người bị phạt có thể thách thức.</li>
</ul>
<p data-pic="r.+1 b.flip w.w+2 t.+5 v.skipAll w.wcol"><b>Chế độ Hai mặt</b>: Rút 1, Lật mặt, Đổi màu rút 2 (Mặt Ngày); Rút 5, Cấm cả bàn, Săn màu (Mặt Đêm).</p>
<p data-pic="b.+4 r.dump y.skipAll w.r+4 w.+6 w.+10 w.roul"><b>Chế độ Không khoan nhượng</b>: Rút 4, Xả màu, Cấm cả bàn, Ngược rút 4, Đổi màu rút 6, Đổi màu rút 10, Vòng quay màu. Cách dùng từng lá nằm ở mục của mỗi chế độ bên dưới.</p>
<p>Lá đặc biệt đánh ra làm lá cuối cùng thì bạn thắng luôn, hiệu ứng của lá không xảy ra.</p>`,
    },
    {
      id: 'bao-1-la',
      h: 'Báo 1 lá và bắt lỗi',
      html: `<ul>
<li>Đến lượt mà bạn còn 2 lá: bấm <b>Báo 1 lá</b> trước khi đánh lá áp chót.</li>
<li>Nếu quên báo mà luật <b>Bắt lỗi quên báo</b> đang bật, người khác thấy nút <b>Bắt lỗi … quên báo!</b>. Ai bấm trước thì bạn phải rút 2 lá. Bạn vẫn có thể tự cứu bằng nút <b>Báo 1 lá!</b> nếu bấm kịp trước khi bị bắt.</li>
<li>Cơ hội bắt lỗi hết khi người kế tiếp bắt đầu lượt của họ. Máy cũng biết bắt lỗi người chơi quên báo.</li>
<li>Nếu tắt luật bắt lỗi, ai quên báo sẽ tự động bị phạt rút 2.</li>
</ul>`,
    },
    {
      id: 'luat-them',
      h: 'Luật bật/tắt trong phòng chờ',
      html: `<ul>
<li><b>Cộng dồn lá rút</b> (mặc định bật): khi bị bắt rút, bạn được đè thêm một lá rút có số rút <i>bằng hoặc lớn hơn</i> lá vừa đánh (không cần cùng màu). Tổng số lá cộng dồn và người cuối cùng không đè được phải rút hết, rồi mất lượt. Bài thường: Rút 2 đè Rút 2; Đổi màu rút 4 đè Rút 2 hoặc Đổi màu rút 4; Rút 2 không đè được Rút 4. Khi đang bị phạt, chỉ lá rút mới đánh được. Lá Đổi màu thường thì không. Tắt luật này thì bị phạt là phải rút (hoặc thách thức, nếu được).</li>
<li><b>Thách thức lá Rút 4</b> (mặc định bật): khi bạn bị phạt bởi Đổi màu rút 4 (hoặc Đổi màu rút 2 ở Mặt Ngày), bạn có thể bấm <b>Thách thức</b> thay vì rút.
<ul><li>Nếu người đánh còn lá cùng màu đang chơi lúc đánh, họ thua: họ phải rút đúng số lá của lá đó, tiền phạt của bạn giảm đi bấy nhiêu. Hết phạt thì bạn đi lượt bình thường; nếu vẫn còn phạt (do cộng dồn) thì bạn rút phần còn lại hoặc đè tiếp.</li>
<li>Nếu họ đánh đúng luật, bạn thua: rút toàn bộ số phạt cộng thêm 2 lá, rồi mất lượt.</li>
<li>Mỗi lá chỉ bị thách thức một lần. Chỉ lá đánh cuối cùng mới thách thức được.</li></ul></li>
<li><b>Bắt lỗi quên báo</b> (mặc định bật): xem mục Báo 1 lá.</li>
<li><b>Cấm kết thúc bằng lá Đổi màu</b> (mặc định bật): lá cuối cùng trên tay không được là một lá Đổi màu bất kỳ (Đổi màu, Đổi màu rút 4…). Nếu chỉ còn đúng lá đó, bạn phải rút bài.</li>
</ul>
<p>Mỗi chế độ ghi rõ ngay trong phòng chờ những luật nào vẫn áp dụng.</p>`,
    },
    {
      id: 'hai-mat',
      h: 'Chế độ Hai mặt',
      html: `<p>Mỗi lá có hai mặt: <b>Mặt Ngày</b> (Đỏ, Vàng, Lá, Dương) và <b>Mặt Đêm</b> (Tím, Cam, Ngọc, Hồng). Bộ bài có 116 lá. Ván bắt đầu ở Mặt Ngày, rút 1 lá khi không đánh được như bài thường.</p>
<p><b>Mặt Ngày</b>: mỗi màu có một lá 0, hai lá mỗi số 1–9, hai Rút 1, hai Đảo chiều, hai Mất lượt, hai Lật mặt. Ngoài ra có 4 Đổi màu và 4 Đổi màu rút 2.</p>
<p><b>Mặt Đêm</b>: mỗi màu có một lá 0, hai lá mỗi số 1–9, hai Rút 5, hai Đảo chiều, hai Cấm cả bàn, hai Lật mặt. Ngoài ra có 4 Đổi màu và 4 Săn màu.</p>
<ul>
<li data-pic="r.+1 t.+5"><b>Rút 1 / Rút 5</b>: người kế tiếp rút 1 / 5 lá và mất lượt. Cộng dồn: Rút 1 đè Rút 1, Đổi màu rút 2 đè Rút 1 hoặc Đổi màu rút 2, Rút 5 đè Rút 5.</li>
<li data-pic="w.w+2"><b>Đổi màu rút 2</b>: chọn màu, người kế tiếp rút 2 và mất lượt. Khi bật luật thách thức, lá này bị thách thức được như Đổi màu rút 4.</li>
<li data-pic="v.skipAll"><b>Cấm cả bàn</b>: mọi người khác mất lượt, bạn đánh tiếp ngay.</li>
<li data-pic="w.wcol"><b>Săn màu</b>: bạn chọn một màu. Người kế tiếp rút liên tục tới khi rút được lá màu đó (lá Đổi màu không tính), giữ hết số bài đã rút và mất lượt. Lá này không cộng dồn và không đánh được khi đang bị phạt rút.</li>
<li data-pic="b.flip o.flip"><b>Lật mặt</b>: cả ván lật sang mặt kia. Mặt kia của lá Lật mặt cũng là một lá Lật mặt, nên lá giữa bàn sau khi lật vẫn là Lật mặt, và màu của nó là màu đang chơi. Nọc bài, chồng bài giữa bàn và bài trên tay mọi người đều lật theo, rồi lượt chuyển cho người kế tiếp như thường.</li>
</ul>
<p><b>Nhìn mặt sau</b>: bạn thấy mặt kia của bài trên tay người khác và của lá trên cùng nọc bài, nhưng không thấy mặt kia của bài chính mình. Hãy để ý: người sắp hết bài có thể đang giữ toàn lá mạnh ở mặt kia.</p>`,
    },
    {
      id: 'khong-khoan-nhuong',
      h: 'Chế độ Không khoan nhượng',
      html: `<p>Bộ 142 lá nặng đô. Mỗi màu (Đỏ, Vàng, Lá, Dương) có hai lá mỗi số 0–9, hai Mất lượt, hai Đảo chiều, hai Rút 2, hai Rút 4, hai Xả màu, một Cấm cả bàn. Ngoài ra có 6 Ngược rút 4, 4 Đổi màu rút 6, 2 Đổi màu rút 10 và 6 Vòng quay màu.</p>
<ul>
<li><b>Luôn cộng dồn</b>, không có thách thức: đè lá rút bằng lá rút có số rút bằng hoặc lớn hơn. Rút 2 → Rút 4 / Ngược rút 4 → Đổi màu rút 6 → Đổi màu rút 10.</li>
<li><b>Rút tới khi đánh được</b>: không đánh được thì rút liên tục cho tới khi được lá đánh được.</li>
<li data-pic="b.+4"><b>Rút 4</b> (có màu): người kế tiếp rút 4 và mất lượt.</li>
<li data-pic="w.r+4"><b>Ngược rút 4</b>: chọn màu, đảo chiều đi, rồi người kế tiếp <i>theo chiều mới</i> rút 4.</li>
<li data-pic="w.+6 w.+10"><b>Đổi màu rút 6 / rút 10</b>: chọn màu, người kế tiếp rút 6 / 10.</li>
<li data-pic="r.dump"><b>Xả màu</b>: bỏ luôn mọi lá cùng màu với lá Xả màu trên tay bạn. Hết bài là thắng.</li>
<li data-pic="y.skipAll"><b>Cấm cả bàn</b>: mọi người khác mất lượt, bạn đánh tiếp.</li>
<li data-pic="w.roul"><b>Vòng quay màu</b>: bạn chọn màu. Người kế tiếp rút tới khi gặp lá màu đó (lá Đổi màu không tính) hoặc tới khi đủ 25 lá và bị loại, giữ hết và mất lượt.</li>
<li data-pic="g.7 r.0"><b>Lá 7</b>: đổi cả tay bài với một người bạn chọn (nếu chỉ còn một đối thủ thì tự động đổi với người đó). <b>Lá 0</b>: mọi người chưa bị loại chuyền cả tay bài cho người kế tiếp theo chiều đang đi. Nếu 7 hoặc 0 là lá cuối cùng thì bạn thắng luôn, không đổi bài.</li>
<li><b>Luật bị loại</b>: ai ôm từ <b>25 lá</b> trở lên (vì rút, bị đổi hay được chuyền bài) là bị loại ngay. Bài của họ được xáo vào nọc. Người bị loại ở lại xem tiếp. Khi chỉ còn một người, người đó thắng.</li>
</ul>`,
    },
    {
      id: 'thang-van',
      h: 'Thắng ván',
      html: `<ul>
<li>Người đầu tiên đánh hết bài thắng ván ngay lập tức.</li>
<li>Không khoan nhượng: người cuối cùng chưa bị loại cũng thắng.</li>
<li>Nếu hết bài để rút và không ai đánh được, người ít bài nhất thắng.</li>
<li>Chủ phòng bấm <b>Ván mới</b> để chơi tiếp với cùng luật, hoặc <b>Về phòng chờ</b> để đổi luật.</li>
</ul>`,
    },
    {
      id: 'meo',
      h: 'Mẹo',
      html: `<ul>
<li>Giữ lá Đổi màu và lá rút lớn cho lúc nguy cấp: để phòng thủ khi bị cộng dồn, hoặc khi người kế tiếp sắp hết bài.</li>
<li>Còn 2 lá là bấm Báo ngay, đừng để bị bắt lỗi.</li>
<li>Khi chọn màu, hãy chọn màu bạn đang giữ nhiều nhất.</li>
<li>Hai mặt: nhìn mặt sau bài đối thủ để biết nên lật hay không. Lật mặt có thể biến tay bài xấu của bạn thành tay bài tốt.</li>
<li>Không khoan nhượng: dùng lá 7 để đổi với người ít bài nhất. Xả màu khi đang giữ nhiều lá cùng màu. Coi chừng con số 25.</li>
</ul>`,
    },
    {
      id: 'hoi-dap',
      h: 'Câu hỏi thường gặp',
      html: `<dl>
<dt>Còn lá đánh được thì có được rút không?</dt><dd>Được. Sau khi rút, bạn chỉ được đánh lá vừa rút (nếu nó hợp lệ) hoặc bỏ lượt.</dd>
<dt>Đổi màu thường có đỡ được Rút 2 không?</dt><dd>Không. Khi đang bị phạt, chỉ lá rút đủ lớn mới đè được.</dd>
<dt>Chơi 2 người thì Đảo chiều làm gì?</dt><dd>Như Mất lượt: bạn đi tiếp.</dd>
<dt>Lá cuối cùng là lá đặc biệt thì sao?</dt><dd>Vẫn thắng, trừ lá Đổi màu khi luật Cấm kết thúc bằng lá Đổi màu đang bật.</dd>
<dt>Hai chế độ có bật cùng lúc được không?</dt><dd>Không. Bật chế độ này thì chế độ kia tự tắt.</dd>
<dt>Bị loại rồi thì làm gì?</dt><dd>Ở lại xem tới hết ván. Chủ phòng mở ván mới thì bạn được chơi lại.</dd>
<dt>Mất kết nối giữa ván?</dt><dd>Mở lại link phòng trên cùng máy và trình duyệt, bạn sẽ quay về đúng chỗ. Không ai đánh hộ bạn: tới lượt bạn thì cả bàn chờ bạn quay lại.</dd>
</dl>`,
    },
  ],
};
