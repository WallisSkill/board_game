// "Hướng dẫn chơi" for UNO. Every rule here mirrors public/games/colors.js (and colors-decks.js);
// change both together. Rendered by the shared guide viewer.
export default {
  title: 'UNO',
  sections: [
    {
      id: 'muc-tieu',
      h: 'Mục tiêu',
      html: `<p>Đánh hết bài trên tay trước mọi người. Mỗi lượt bạn đặt một lá <b>cùng màu</b> hoặc <b>cùng số/ký hiệu</b> với lá trên cùng của chồng bài giữa bàn. Các lá đặc biệt giúp bạn chặn lượt, đảo chiều, bắt người khác rút bài hay đổi màu.</p>
<p>Ở chế độ <b>UNO No Mercy</b> còn một cách thắng nữa: là người cuối cùng chưa bị loại.</p>`,
    },
    {
      id: 'chuan-bi',
      h: 'Chuẩn bị và chia bài',
      html: `<ul>
<li>Một người tạo phòng (chủ phòng) rồi gửi mã hoặc link cho bạn bè. Phòng nhận tối đa 8 người, riêng chế độ Vô Nhân Đạo và Hỗn Mang Quái Dị nhận 10. Đổi sang chế độ ít chỗ hơn thì những người vào sau cùng chuyển sang xem, khi có chỗ thì bấm Vào chơi để ngồi lại. Chủ phòng có thể thêm 0–5 máy chơi cùng. Cần ít nhất 2 người chơi tính cả máy.</li>
<li>Chủ phòng chọn số lá chia mỗi người (5–10, mặc định 7), chế độ chơi và các luật thêm, rồi bấm <b>Bắt đầu ván</b>.</li>
<li>Bộ bài được xáo. Máy lật lá số đầu tiên làm lá giữa bàn; màu của lá đó là màu đang chơi. Người đi trước được chọn ngẫu nhiên. Lượt đi theo thứ tự chỗ ngồi cho tới khi có lá Reverse.</li>
<li>Bộ bài thường có 108 lá. Mỗi màu Đỏ, Vàng, Xanh lá, Xanh dương gồm một lá 0, hai lá mỗi số từ 1 đến 9, hai Skip, hai Reverse, hai Draw Two. Ngoài ra có 4 Wild và 4 Wild Draw Four.</li>
</ul>`,
    },
    {
      id: 'mot-luot',
      h: 'Một lượt chơi',
      html: `<ol>
<li><b>Đánh một lá hợp lệ</b>: cùng màu đang chơi, hoặc cùng số/ký hiệu với lá trên cùng (ví dụ 7 Đỏ đè lên 7 Xanh dương, Draw Two Vàng đè lên Draw Two Xanh lá). Lá Wild đánh lúc nào cũng được, trừ khi đang bị phạt rút. Lá đánh được sẽ sáng viền trên tay bạn.</li>
<li><b>Hoặc rút bài</b>: bấm vào nọc bài. Được rút cả khi trên tay vẫn có lá đánh được.
<ul><li>Bài thường và UNO Flip!: rút 1 lá. Nếu lá đó đánh được, bạn có thể đánh ngay đúng lá đó hoặc bấm <b>Bỏ lượt</b>. Nếu không đánh được thì tự qua lượt.</li>
<li>UNO No Mercy: rút liên tục tới khi được một lá đánh được, rồi đánh lá đó hoặc bỏ lượt.</li></ul></li>
<li>Khi nọc hết bài, chồng bài giữa bàn (trừ lá trên cùng) được xáo lại làm nọc mới. Xáo lại đủ <b>7 lần</b> thì ván dừng ngay: ai còn ít lá nhất thắng, bằng nhau thì so điểm trên tay (lá số tính theo số, lá chức năng 20, lá Wild 50), ít điểm hơn thắng. Chơi thường thì chủ phòng tắt được giới hạn này, đấu rank luôn bật.</li>
<li>Nếu hết sạch bài để rút mà cả bàn liên tiếp không ai đánh được (mỗi người hai lượt), ván dừng lại và người ít bài nhất thắng.</li>
</ol>`,
    },
    {
      id: 'la-dac-biet',
      h: 'Các lá đặc biệt',
      html: `<p><b>Bài thường</b></p>
<ul>
<li data-pic="r.skip"><b>Skip</b>: người kế tiếp bị bỏ qua.</li>
<li data-pic="y.rev"><b>Reverse</b>: đổi chiều đi của lượt. Khi chỉ còn 2 người chơi, lá này giống Skip: bạn được đi tiếp.</li>
<li data-pic="g.+2"><b>Draw Two</b>: người kế tiếp phải rút 2 lá và mất lượt, trừ khi được đè tiếp (xem luật Cộng dồn).</li>
<li data-pic="w.wild"><b>Wild</b>: bạn chọn màu mới.</li>
<li data-pic="w.+4"><b>Wild Draw Four</b>: bạn chọn màu mới, người kế tiếp rút 4 và mất lượt. Chỉ đúng luật khi bạn không còn lá nào <i>cùng màu</i> đang chơi; người bị phạt có thể thách thức.</li>
</ul>
<p data-pic="r.+1 b.flip w.w+2 t.+5 v.skipAll w.wcol"><b>Chế độ UNO Flip!</b>: Draw One, Flip, Wild Draw Two (Mặt Sáng); Draw Five, Skip Everyone, Wild Draw Color (Mặt Tối).</p>
<p data-pic="b.+4 r.dump y.skipAll w.r+4 w.+6 w.+10 w.roul"><b>Chế độ UNO No Mercy</b>: Draw Four, Discard All, Skip Everyone, Wild Reverse Draw 4, Wild Draw 6, Wild Draw 10, Wild Color Roulette. Cách dùng từng lá nằm ở mục của mỗi chế độ bên dưới.</p>
<p data-pic="r.10 w.wdump w.r+8 w.fin w.sd"><b>Chế độ Vô Nhân Đạo</b>: số 10, Đổi Màu Xả Sạch, Quay Đầu +8, Đòn Kết Liễu, Ngập Bài, và mỗi người một xu.</p>
<p>Lá đặc biệt đánh ra làm lá cuối cùng thì bạn thắng luôn, hiệu ứng của lá không xảy ra.</p>`,
    },
    {
      id: 'bao-1-la',
      h: 'Hô UNO và bắt lỗi',
      html: `<ul>
<li>Đến lượt mà bạn còn 2 lá: bấm <b>Hô UNO</b> trước khi đánh lá áp chót.</li>
<li>Nếu quên hô mà luật <b>Bắt lỗi quên hô UNO</b> đang bật, người khác thấy nút <b>Bắt lỗi … quên hô UNO!</b>. Ai bấm trước thì bạn phải rút 2 lá. Bạn vẫn có thể tự cứu bằng nút <b>UNO!</b> nếu bấm kịp trước khi bị bắt.</li>
<li>Cơ hội bắt lỗi hết khi người kế tiếp bắt đầu lượt của họ. Máy cũng biết bắt lỗi người chơi quên hô UNO.</li>
<li>Nếu tắt luật bắt lỗi, ai quên hô UNO sẽ tự động bị phạt rút 2.</li>
</ul>`,
    },
    {
      id: 'luat-them',
      h: 'Luật bật/tắt trong phòng chờ',
      html: `<ul>
<li><b>Cộng dồn lá rút</b> (mặc định bật): khi bị bắt rút, bạn được đè thêm một lá rút có số rút <i>bằng hoặc lớn hơn</i> lá vừa đánh (không cần cùng màu). Tổng số lá cộng dồn và người cuối cùng không đè được phải rút hết, rồi mất lượt. Bài thường: Draw Two đè Draw Two; Wild Draw Four đè Draw Two hoặc Wild Draw Four; Draw Two không đè được Wild Draw Four. Khi đang bị phạt, chỉ lá rút mới đánh được. Lá Wild thường thì không. Tắt luật này thì bị phạt là phải rút (hoặc thách thức, nếu được).</li>
<li><b>Thách thức Wild Draw Four</b> (mặc định bật): khi bạn bị phạt bởi Wild Draw Four (hoặc Wild Draw Two ở Mặt Sáng), bạn có thể bấm <b>Thách thức</b> thay vì rút.
<ul><li>Nếu người đánh còn lá cùng màu đang chơi lúc đánh, họ thua: họ phải rút đúng số lá của lá đó, tiền phạt của bạn giảm đi bấy nhiêu. Hết phạt thì bạn đi lượt bình thường; nếu vẫn còn phạt (do cộng dồn) thì bạn rút phần còn lại hoặc đè tiếp.</li>
<li>Nếu họ đánh đúng luật, bạn thua: rút toàn bộ số phạt cộng thêm 2 lá, rồi mất lượt.</li>
<li>Mỗi lá chỉ bị thách thức một lần. Chỉ lá đánh cuối cùng mới thách thức được.</li></ul></li>
<li><b>Bắt lỗi quên hô UNO</b> (mặc định bật): xem mục Hô UNO.</li>
<li><b>Cấm kết thúc bằng lá Wild</b> (mặc định bật): lá cuối cùng trên tay không được là một lá Wild bất kỳ (Wild, Wild Draw Four…). Nếu chỉ còn đúng lá đó, bạn phải rút bài.</li>
</ul>
<p>Mỗi chế độ ghi rõ ngay trong phòng chờ những luật nào vẫn áp dụng.</p>`,
    },
    {
      id: 'hai-mat',
      h: 'Chế độ UNO Flip!',
      html: `<p>Mỗi lá có hai mặt: <b>Mặt Sáng</b> (Đỏ, Vàng, Xanh lá, Xanh dương) và <b>Mặt Tối</b> (Tím, Cam, Xanh ngọc, Hồng). Bộ bài có 116 lá. Ván bắt đầu ở Mặt Sáng, rút 1 lá khi không đánh được như bài thường.</p>
<p><b>Mặt Sáng</b>: mỗi màu có một lá 0, hai lá mỗi số 1–9, hai Draw One, hai Reverse, hai Skip, hai Flip. Ngoài ra có 4 Wild và 4 Wild Draw Two.</p>
<p><b>Mặt Tối</b>: mỗi màu có một lá 0, hai lá mỗi số 1–9, hai Draw Five, hai Reverse, hai Skip Everyone, hai Flip. Ngoài ra có 4 Wild và 4 Wild Draw Color.</p>
<ul>
<li data-pic="r.+1 t.+5"><b>Draw One / Draw Five</b>: người kế tiếp rút 1 / 5 lá và mất lượt. Cộng dồn: Draw One đè Draw One, Wild Draw Two đè Draw One hoặc Wild Draw Two, Draw Five đè Draw Five.</li>
<li data-pic="w.w+2"><b>Wild Draw Two</b>: chọn màu, người kế tiếp rút 2 và mất lượt. Khi bật luật thách thức, lá này bị thách thức được như Wild Draw Four.</li>
<li data-pic="v.skipAll"><b>Skip Everyone</b>: mọi người khác mất lượt, bạn đánh tiếp ngay.</li>
<li data-pic="w.wcol"><b>Wild Draw Color</b>: bạn chọn một màu. Người kế tiếp rút liên tục tới khi rút được lá màu đó (lá Wild không tính), giữ hết số bài đã rút và mất lượt. Lá này không cộng dồn và không đánh được khi đang bị phạt rút.</li>
<li data-pic="b.flip o.flip"><b>Flip</b>: cả ván lật sang mặt kia. Mặt kia của lá Flip cũng là một lá Flip, nên lá giữa bàn sau khi lật vẫn là Flip, và màu của nó là màu đang chơi. Nọc bài, chồng bài giữa bàn và bài trên tay mọi người đều lật theo, rồi lượt chuyển cho người kế tiếp như thường.</li>
</ul>
<p><b>Nhìn mặt sau</b>: bạn thấy mặt kia của bài trên tay người khác và của lá trên cùng nọc bài, nhưng không thấy mặt kia của bài chính mình. Hãy để ý: người sắp hết bài có thể đang giữ toàn lá mạnh ở mặt kia.</p>`,
    },
    {
      id: 'khong-khoan-nhuong',
      h: 'Chế độ UNO No Mercy',
      html: `<p>Bộ 168 lá nặng đô. Mỗi màu (Đỏ, Vàng, Xanh lá, Xanh dương) có hai lá mỗi số 0–9, ba Draw Two, ba Skip, ba Reverse, ba Discard All, hai Draw Four, hai Skip Everyone. Ngoài ra có 8 Wild Reverse Draw 4, 4 Wild Draw 6, 4 Wild Draw 10 và 8 Wild Color Roulette.</p>
<ul>
<li><b>Luôn cộng dồn</b>, không có thách thức: đè lá rút bằng lá rút có số rút bằng hoặc lớn hơn. Draw Two → Draw Four / Wild Reverse Draw 4 → Wild Draw 6 → Wild Draw 10.</li>
<li><b>Rút tới khi đánh được</b>: không đánh được thì rút liên tục cho tới khi được lá đánh được.</li>
<li data-pic="b.+4"><b>Draw Four</b> (có màu): người kế tiếp rút 4 và mất lượt.</li>
<li data-pic="w.r+4"><b>Wild Reverse Draw 4</b>: chọn màu, đảo chiều đi, rồi người kế tiếp <i>theo chiều mới</i> rút 4.</li>
<li data-pic="w.+6 w.+10"><b>Wild Draw 6 / Wild Draw 10</b>: chọn màu, người kế tiếp rút 6 / 10.</li>
<li data-pic="r.dump"><b>Discard All</b>: bỏ luôn mọi lá cùng màu với lá Discard All trên tay bạn. Hết bài là thắng.</li>
<li data-pic="y.skipAll"><b>Skip Everyone</b>: mọi người khác mất lượt, bạn đánh tiếp.</li>
<li data-pic="w.roul"><b>Wild Color Roulette</b>: người kế tiếp <i>tự chọn</i> một màu, rồi rút tới khi gặp lá màu đó (lá Wild không tính) hoặc tới khi đủ 25 lá và bị loại, giữ hết và mất lượt. Màu họ chọn thành màu đang chơi.</li>
<li data-pic="g.7 r.0"><b>Lá 7</b>: đổi cả tay bài với một người bạn chọn (nếu chỉ còn một đối thủ thì tự động đổi với người đó). <b>Lá 0</b>: mọi người chưa bị loại chuyền cả tay bài cho người kế tiếp theo chiều đang đi. Nếu 7 hoặc 0 là lá cuối cùng thì bạn thắng luôn, không đổi bài.</li>
<li><b>Luật bị loại</b>: ai ôm từ <b>25 lá</b> trở lên (vì rút, bị đổi hay được chuyền bài) là bị loại ngay. Bài của họ được xáo vào nọc. Người bị loại ở lại xem tiếp. Khi chỉ còn một người, người đó thắng.</li>
</ul>`,
    },
    {
      id: 'khong-khoan-nhuong-plus',
      h: 'Chế độ Vô Nhân Đạo',
      html: `<p>Mọi luật của chế độ bên trên, thêm 24 lá (bộ 192 lá) và mỗi người một xu.</p>
<ul>
<li><b>Luật bị loại</b>: ôm từ <b>35 lá</b> trở lên mới bị loại (chế độ bên trên là 25). Roulette và rút tới khi đánh được cũng dừng ở 35 lá.</li>
<li data-pic="r.10 b.10"><b>Số 10</b> (hai lá mỗi màu): là lá số, khớp màu hoặc khớp số 10. Đánh xong bạn được đi thêm một lượt.</li>
<li data-pic="w.wdump"><b>Đổi Màu Xả Sạch</b> (8 lá): đánh lúc nào cũng được. Chọn một màu để bỏ mọi lá màu đó trên tay xuống dưới lá này, rồi chọn màu đánh tiếp.</li>
<li data-pic="w.r+8"><b>Quay Đầu +8</b> (4 lá): chọn màu, đảo chiều đi, người kế tiếp theo chiều mới rút 8 và mất lượt. Cộng dồn như các lá rút khác: đè được lên +2, +4, Wild Reverse Draw 4, +6 và +8, nhưng <i>không</i> đè được lên +10 (trừ khi dùng Xu Nhân Đôi để thành +16). +10 thì đè được lên +8.</li>
<li data-pic="w.fin"><b>Đòn Kết Liễu</b> (2 lá): chọn màu và lật bài trên tay cho cả bàn xem. Người kế tiếp rút 1 lá cho mỗi lá chức năng hay lá đổi màu bạn đang cầm (lá số, kể cả số 10, không tính) và mất lượt. Từ <b>7 lá</b> như vậy trở lên thì người kế tiếp rút 25 lá và mọi người khác rút 5. Lá này không cộng dồn.</li>
<li data-pic="w.sd"><b>Ngập Bài</b> (2 lá): chọn màu. Mọi người chưa bị loại, kể cả bạn, rút cho đủ 24 lá.</li>
<li><b>Xu</b>: trước khi hết lượt đầu tiên, mỗi người chọn một mặt xu cho cả ván; chưa chọn thì xu thành Xu Cứu. Cả bàn thấy ai chọn mặt nào. Mỗi xu dùng được một lần.
<ul><li><b>Xu Cứu</b>: trong lượt của bạn, bỏ cả tay bài xuống đáy chồng bỏ rồi rút 7 lá mới, bạn vẫn đi tiếp lượt đó. Đang bị phạt rút mà dùng xu thì khỏi rút lá phạt, nhưng mất lượt. Nếu bạn ôm từ 35 lá mà xu còn, xu tự cứu bạn thay vì bị loại.</li>
<li><b>Xu Nhân Đôi</b>: đánh kèm một lá rút (+2, +4, Wild Reverse Draw 4, +6, +10, Quay Đầu +8) để nhân đôi lá đó: +8 thành +16. Giá trị mới tính cả khi cộng dồn, nên người sau phải đè bằng lá rút từ 16 trở lên, hoặc dùng Xu Nhân Đôi của chính họ.</li></ul></li>
</ul>`,
    },
    {
      id: 'hon-mang',
      h: 'Chế độ Hỗn Mang Quái Dị',
      html: `<p>Mọi chế độ trộn vào nhau: bộ <b>200 lá hai mặt</b> như UNO Flip!, mang luật của Vô Nhân Đạo, mỗi người một xu, phòng nhận 10 người.</p>
<ul>
<li data-pic="r.flip w.wdump w.fin"><b>Mặt Sáng</b> (Đỏ, Vàng, Xanh lá, Xanh dương): cả bộ Vô Nhân Đạo (192 lá) cộng 2 lá Flip mỗi màu.</li>
<li data-pic="v.+5 o.skipAll t.dump p.10"><b>Mặt Tối</b> (Tím, Cam, Xanh ngọc, Hồng): mỗi màu 0–9 hai lá, Draw Five, Reverse, Skip Everyone ba lá, Discard All, số 10, Flip hai lá; thêm 8 lá mỗi loại Wild Draw Color, Wild Color Roulette, Wild Draw 6, Wild Draw 10, Quay Đầu +8, Đổi Màu Xả Sạch và 4 lá mỗi loại Wild Reverse Draw 4, Đòn Kết Liễu, Ngập Bài.</li>
<li><b>Siêu cấp cộng</b>: lá rút luôn cộng dồn ở cả hai mặt, theo thứ tự +2 &lt; +4 = Wild Reverse Draw 4 &lt; +5 &lt; +6 &lt; +8 &lt; +10. Đang bị phạt vẫn đánh được <b>Flip</b>: cả ván lật, chồng lá rút giữ nguyên và chuyển cho người kế tiếp, họ phải đè bằng lá rút của mặt mới hoặc rút hết.</li>
<li><b>Xu</b>: như Vô Nhân Đạo, dùng ở cả hai mặt. Xu Nhân Đôi nhân đôi mọi lá rút, kể cả Draw Five thành +10.</li>
<li><b>Roulette</b>: người bị phạt chọn một màu của mặt đang lên. <b>Wild Draw Color</b>: người đánh chọn màu, như UNO Flip!.</li>
<li>Lá 7 đổi bài, lá 0 chuyền bài ở cả hai mặt. Không đánh được thì rút tới khi đánh được. Không có thách thức. Ôm từ <b>55 lá</b> mới bị loại. Đòn Kết Liễu vẫn bắt rút 25, Ngập Bài vẫn rút tới 24.</li>
<li>Bạn nhìn thấy mặt sau bài của người khác, như UNO Flip!.</li>
</ul>`,
    },
    {
      id: 'thang-van',
      h: 'Thắng ván',
      html: `<ul>
<li>Người đầu tiên đánh hết bài thắng ván ngay lập tức.</li>
<li>UNO No Mercy, Vô Nhân Đạo và Hỗn Mang Quái Dị: người cuối cùng chưa bị loại cũng thắng.</li>
<li>Nếu hết bài để rút và không ai đánh được, người ít bài nhất thắng.</li>
<li>Chủ phòng bấm <b>Ván mới</b> để chơi tiếp với cùng luật, hoặc <b>Về phòng chờ</b> để đổi luật. Giữa ván thì bấm <b>Đổi luật</b> ở thanh trên cùng, ván đang chơi sẽ dừng.</li>
</ul>`,
    },
    {
      id: 'meo',
      h: 'Mẹo',
      html: `<ul>
<li>Giữ lá Wild và lá rút lớn cho lúc nguy cấp: để phòng thủ khi bị cộng dồn, hoặc khi người kế tiếp sắp hết bài.</li>
<li>Còn 2 lá là bấm Hô UNO ngay, đừng để bị bắt lỗi.</li>
<li>Khi chọn màu, hãy chọn màu bạn đang giữ nhiều nhất.</li>
<li>UNO Flip!: nhìn mặt sau bài đối thủ để biết nên lật hay không. Flip có thể biến tay bài xấu của bạn thành tay bài tốt.</li>
<li>UNO No Mercy: dùng lá 7 để đổi với người ít bài nhất. Discard All khi đang giữ nhiều lá cùng màu. Coi chừng con số 25.</li>
<li>Vô Nhân Đạo: Đòn Kết Liễu mạnh nhất khi bạn giữ nhiều lá chức năng. Ngập Bài chỉ đáng đánh khi bạn đang ôm nhiều bài hơn hẳn người khác. Giữ Xu Nhân Đôi cho lúc đè một chồng lá rút lớn.</li>
</ul>`,
    },
    {
      id: 'hoi-dap',
      h: 'Câu hỏi thường gặp',
      html: `<dl>
<dt>Còn lá đánh được thì có được rút không?</dt><dd>Được. Sau khi rút, bạn chỉ được đánh lá vừa rút (nếu nó hợp lệ) hoặc bỏ lượt.</dd>
<dt>Wild thường có đỡ được Draw Two không?</dt><dd>Không. Khi đang bị phạt, chỉ lá rút đủ lớn mới đè được.</dd>
<dt>Chơi 2 người thì Reverse làm gì?</dt><dd>Như Skip: bạn đi tiếp.</dd>
<dt>Lá cuối cùng là lá đặc biệt thì sao?</dt><dd>Vẫn thắng, trừ lá Wild khi luật Cấm kết thúc bằng lá Wild đang bật.</dd>
<dt>Hai chế độ có bật cùng lúc được không?</dt><dd>Không. Bật chế độ này thì chế độ kia tự tắt.</dd>
<dt>Bị loại rồi thì làm gì?</dt><dd>Ở lại xem tới hết ván. Chủ phòng mở ván mới thì bạn được chơi lại.</dd>
<dt>Mất kết nối giữa ván?</dt><dd>Mở lại link phòng trên cùng máy và trình duyệt, bạn sẽ quay về đúng chỗ. Không ai đánh hộ bạn: tới lượt bạn thì cả bàn chờ bạn quay lại.</dd>
</dl>`,
    },
  ],
};
