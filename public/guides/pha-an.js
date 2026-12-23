// Hướng dẫn chơi Phá Án. Every rule here mirrors src/pha-an.js; update both together.
const ul = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;

const sections = [
  { id: 'muc-tieu', h: 'Mục tiêu', html: `<p>Cả nhóm là một đội điều tra, <b>cùng thắng hoặc cùng thua</b>. Đọc hồ sơ, điều tra thêm, rồi nộp báo cáo: ai làm, vì sao, bằng cách nào, chứng cứ đâu. Tất cả phải xong trước khi hết <b>48 giờ</b> trong truyện.</p>
<p>Chơi được 1 đến 6 người. Một mình thì bạn giữ hết hồ sơ. Không có máy ngồi thay.</p>` },
  { id: 'ho-so', h: 'Hồ sơ', html: `<p>Giấy tờ chia đều cho mọi người. Tờ bạn không giữ thì chỉ thấy <b>tên tờ giấy và người giữ</b>. Muốn biết trong đó viết gì thì hỏi người ta, bằng kênh thoại, khung chat hay ngồi cạnh nhau.</p>` + ul([
    'Bấm một tờ để mở ra bàn. Máy tính đọc được hai tờ cạnh nhau, điện thoại một tờ.',
    'Bấm một dòng để tô vàng. Chỉ bạn thấy chỗ mình tô.',
    '<b>Bàn chung</b> để được 3 tờ, ai cũng đọc được. Chỉ đưa lên được tờ của mình, còn cất xuống thì ai cũng cất được.',
    'Giấy tờ mới tìm được sẽ vào tay người đang giữ ít tờ nhất.',
  ]) },
  { id: 'dieu-tra', h: 'Điều tra', html: `<p>Ai cũng ra lệnh điều tra được. Giờ là của chung, nên bàn nhau trước đã.</p><table><tr><th>Việc</th><th>Giờ</th><th>Được gì</th></tr>
<tr><td>Hỏi lại</td><td>1</td><td>Một người kể thêm, hoặc đưa giấy tờ của họ.</td></tr>
<tr><td>Đối chất</td><td>2</td><td>Chọn một người và một tờ giấy bạn đọc được. Người đó đã nói khác tờ giấy thì phải khai lại.</td></tr>
<tr><td>Khám</td><td>3</td><td>Xem tận nơi một chỗ.</td></tr>
<tr><td>Tra dữ liệu</td><td>4</td><td>Camera, sổ sách, cuộc gọi.</td></tr>
<tr><td>Giám định</td><td>6</td><td>Phòng thí nghiệm xem một món đồ.</td></tr></table>
<p>Không phải việc nào cũng ra manh mối. Làm hết mọi việc thì không đủ giờ. Có việc chỉ hiện ra khi đã sang chặng sau hoặc đã có một tờ giấy khác.</p>` },
  { id: 'bao-cao', h: 'Báo cáo', html: `<p>Mỗi vụ có ba chặng. Đội trưởng hỏi một câu, cả đội trả lời bằng báo cáo, rồi mới có lệnh tiếp theo và giấy tờ mới. Báo cáo cuối hỏi đủ: ai làm, vì sao, thêm một câu nếu vụ đó cần, và hai tờ chứng cứ.</p>` + ul([
    'Chọn câu trả lời và kẹp chứng cứ lấy từ hồ sơ, kể cả tờ người khác giữ.',
    'Quá nửa đội <b>ký tên</b> thì báo cáo tự nộp. Ai sửa một mục là mọi chữ ký bị xóa.',
    'Sai thì mất <b>8 giờ</b>. Đội trưởng chỉ nói đúng mấy mục, không nói mục nào.',
    'Còn dưới 8 giờ thì đó là lần nộp cuối: sai nữa là mất vụ án.',
  ]) },
  { id: 'goi-y', h: 'Gợi ý và huy chương', html: `<p>Bí quá thì xin đội trưởng gợi ý, mỗi lần mất <b>4 giờ</b>. Phá xong vụ án, số giờ còn lại đổi ra huy chương:</p>` + ul(['Vàng: còn từ 20 giờ.', 'Bạc: còn từ 10 giờ.', 'Đồng: còn ít hơn.']) + `<p>Thua thì cả đội làm lại từ đầu được, hoặc xem lời giải.</p>` },
  { id: 'meo', h: 'Mẹo', html: ul([
    'Lập một mốc giờ chung: ai ở đâu, lúc nào, tờ nào chứng minh.',
    'Hai tờ giấy ghi cùng một chuyện mà lệch nhau thì chỗ lệch đó đáng hỏi.',
    'Người nói dối chưa chắc là thủ phạm. Có người chỉ giấu chuyện xấu hổ.',
    'Trước khi chỉ tên ai, thử loại bốn người còn lại.',
  ]) + `<p>Các vụ án, người và nơi chốn trong trò này đều là chuyện bịa.</p>` },
];
export default { title: 'Phá Án', sections };
