# Bàn chơi

Board game online cho cả nhóm: mỗi người mở trên điện thoại của mình, nhập mã phòng là vào chơi. Server chạy trên Cloudflare Workers, mỗi phòng là một Durable Object giữ trạng thái ván và nói chuyện với người chơi qua WebSocket.

## Game

- **Ma Sói**: server làm quản trò. Mỗi người xem vai trên máy mình; ban đêm chỉ người có vai được gọi mới thấy lựa chọn, ban ngày đếm giờ thảo luận rồi bỏ phiếu. Có 62 vai chia ba phe (dân, sói, phe riêng), chơi được 4–24 người; chủ phòng bật/tắt từng vai, có bộ vai gợi ý theo số người và thanh cân bằng.
- **Xếp Màu**: bài theo màu hoặc số, có Mất lượt, Đảo chiều, Rút 2, Đổi màu, Đổi màu rút 4. Thêm máy chơi cùng nếu thiếu người. Luật bật/tắt được trong phòng chờ: cộng dồn lá rút, thách thức lá Rút 4, bắt lỗi quên báo 1 lá, cấm kết thúc bằng lá Đổi màu. Lá đánh, lá rút, Báo 1 lá, thách thức và thắng ván đều có hiệu ứng (tắt khi máy bật chế độ giảm chuyển động).
  - Chế độ **Hai mặt**: bộ 116 lá in hai mặt (Mặt Ngày và Mặt Đêm). Đánh Lật mặt là cả ván lật sang mặt kia; ai cũng nhìn thấy mặt sau bài của người khác.
  - Chế độ **Không khoan nhượng**: bộ 142 lá nặng đô hơn (Rút 4, Xả màu, Cấm cả bàn, Ngược rút 4, Đổi màu rút 6/10, Vòng quay màu), luôn cộng dồn, luật 7-0, ôm từ 25 lá là bị loại.
  - `npm test` chạy mô phỏng hàng trăm ván mỗi chế độ (`test/colors-sim.mjs`).

- **Bụi Đỏ**: đấu súng miền Viễn Tây với vai ẩn (Cảnh sát trưởng, Phó cảnh sát, Kẻ cướp, Kẻ phản bội), 3–8 người, máy ngồi ghế trống. Khoảng cách quanh bàn, tầm súng, trang bị, rút kiểm tra cho Song sắt, Bó thuốc nổ, Thùng nước; 24 nhân vật. Bốn bản mở rộng bật/tắt trong phòng chờ: Gió Cát (sự kiện mỗi vòng), Vàng Ròng (vàng và tiệm), Tay Súng Lạ (8 nhân vật), Hàng Lậu (lá bài mới). Kiểm thử bằng mô phỏng: `node test/mien-tay.sim.mjs`.

- **Mèo Mìn** (tiếng Anh: Fuse Cats): ca đêm ở xưởng cá hộp, rút lá tới khi chỉ còn một con mèo chưa nổ; 2–10 người, máy ngồi ghế trống. Cắt ngòi rồi giấu mìn lại vào chồng, đùn ca cho người khác, đánh đôi/bộ ba/bộ năm để lấy bài, và Xì! để chặn bài trong vài giây do server đếm. Bốn bản mở rộng bật/tắt và kết hợp được: Thùng Đỏ (mìn không cắt ngòi được), Gan Lì (nhốt mìn, trùm bao, dồn mìn), Ngõ Sau (gườm nhau, đai đồ nghề, giăng lưới), Chín Mạng (hồn ma quậy người sống và sống lại). Kiểm thử bằng mô phỏng: `node test/meo-min.sim.mjs`.
  - Luật ở `src/games/meo-min.js`, bảng lá bài ở `public/meo-min-cards.js` (dùng chung với trình duyệt và hướng dẫn), hình SVG ở `public/meo-min-art.js`, hiệu ứng ở `public/meo-min-fx.js`. Tranh vẽ thêm vào `public/art/meo-min/manifest.js` thì tự thay cho SVG.

`demo/offline.html` là bản cũ chơi trên một máy, không cần server.

## Chạy trên máy

```
npm install
npm run dev
```

Mở http://127.0.0.1:8787. Mở thêm tab ẩn danh để giả làm người chơi khác.

## Đưa lên Cloudflare

```
npx wrangler login
npm run deploy
```

Gói miễn phí của Workers chạy được Durable Objects (loại dùng SQLite, đã khai báo trong `wrangler.jsonc`).

Trang chạy ở https://board-game.wis237.online. Tên miền khai báo trong `routes` của `wrangler.jsonc` (custom domain). Vì `wis237.online` đã dùng DNS của Cloudflare, lần deploy đầu sẽ tự tạo bản ghi DNS và chứng chỉ HTTPS. Tài khoản đăng nhập bằng `wrangler login` phải là tài khoản sở hữu zone đó.

## Cấu trúc

- `src/worker.js`: định tuyến `/ws/<MÃ>` tới phòng, phục vụ file tĩnh trong `public/`; lớp `Room` quản lý người chơi, chủ phòng, tuỳ chọn luật và chạy luật game.
- `src/games/*.js`: luật từng game, thuần JavaScript. Mỗi module có `defaults`, `cleanOpts`, `create`, `act`, `view` (mỗi người chỉ thấy phần của mình) và tuỳ chọn `nextTick`/`tick` cho máy chơi và hẹn giờ.
- `public/`: giao diện (`app.js`, `art.js`, `style.css`). Dữ liệu vai Ma Sói ở `public/ws-roles.js`, dùng chung cho server và trình duyệt.
- `public/guide.js`: khung "Hướng dẫn chơi" dùng chung; nội dung từng game nằm ở `public/guides/<mã game>.js`.
- `public/i18n.js`: hai ngôn ngữ, dùng chung cho server và trình duyệt. Câu tiếng Việt trong code là khoá; bản tiếng Anh nằm ở `public/lang/en-*.js`. Nút VI / EN ở đầu trang, hiệu ứng khói khi đổi ở `public/smoke.js`.
- `test/`: `npm test` kiểm tra mọi câu đều có đủ hai ngôn ngữ (`test/i18n.mjs`), chạy các kịch bản luật và mô phỏng hàng trăm ván Ma Sói ngẫu nhiên.

### Viết chữ cho người chơi đọc

Mỗi người trong phòng có thể dùng một ngôn ngữ khác nhau, nên server không gửi câu đã ghép sẵn mà gửi câu gốc kèm giá trị, trình duyệt tự dịch:

```js
import { m, fail } from '../../public/i18n.js';
g.msg = m`${p.name} rút ${n} lá và bỏ lượt.`;      // trong src/: gửi đi được, lưu lại được
fail('Chưa tới lượt bạn.');                        // báo lỗi cho một người
say(g, m`${p.name} trang bị ${m(CARDS[k].n)}.`);   // tên lá lấy từ bảng thì bọc thêm m()
```

Trong `public/` dùng `t` với cùng cách viết để có chữ ngay; bảng dữ liệu bọc bằng `loc({...})`. Mỗi `m` hoặc `t` là một câu trọn vẹn, chỉ chứa đúng những giá trị câu đó hiện ra. Rồi thêm bản tiếng Anh vào `public/lang/en-*.js`: `'{0} rút {1} lá và bỏ lượt.': '{0} draws {1} {1?card:cards} and passes.'`. Hướng dẫn chơi bản tiếng Anh là file cùng tên trong `public/guides/en/`. Thiếu câu nào thì `npm test` báo lỗi.

Thêm game mới: viết một module trong `src/games/`, đăng ký trong `GAMES` ở `src/worker.js`, thêm màn hình trong `public/app.js`, và viết hướng dẫn chơi ở `public/guides/<mã game>.js` (mã game giống khoá trong `GAMES`, ví dụ `ma-soi`). Nút "Hướng dẫn chơi" tự hiện cho mọi game; chưa có file thì hiện "Chưa có hướng dẫn".

```js
// public/guides/<mã game>.js
export default {
  title: 'Tên game',
  sections: [
    { id: 'muc-tieu', h: 'Mục tiêu', html: '<p>…</p>' },
    { id: 'chuan-bi', h: 'Chuẩn bị', html: '<ol><li>…</li></ol>' },
    // id: chữ thường, số, gạch ngang; h: tiêu đề mục; html: nội dung (HTML viết sẵn trong repo)
  ],
};
```
