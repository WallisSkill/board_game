# Bàn chơi

Board game online cho cả nhóm: mỗi người mở trên điện thoại của mình, nhập mã phòng là vào chơi. Server chạy trên Cloudflare Workers, mỗi phòng là một Durable Object giữ trạng thái ván và nói chuyện với người chơi qua WebSocket.

## Game

- **Ma Sói**: server làm quản trò. Mỗi người xem vai trên máy mình; ban đêm chỉ người có vai được gọi mới thấy lựa chọn, ban ngày đếm giờ thảo luận rồi bỏ phiếu. Vai: Ma sói, Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Dân làng.
- **Xếp Màu**: bài theo màu hoặc số, có Mất lượt, Đảo chiều, Rút 2, Đổi màu, Đổi màu rút 4. Thêm máy chơi cùng nếu thiếu người. Luật bật/tắt được trong phòng chờ: cộng dồn lá rút, thách thức lá Rút 4, bắt lỗi quên báo 1 lá.

- **Bụi Đỏ**: đấu súng miền Viễn Tây với vai ẩn (Cảnh sát trưởng, Phó cảnh sát, Kẻ cướp, Kẻ phản bội), 3–8 người, máy ngồi ghế trống. Khoảng cách quanh bàn, tầm súng, trang bị, rút kiểm tra cho Song sắt, Bó thuốc nổ, Thùng nước; 24 nhân vật. Bốn bản mở rộng bật/tắt trong phòng chờ: Gió Cát (sự kiện mỗi vòng), Vàng Ròng (vàng và tiệm), Tay Súng Lạ (8 nhân vật), Hàng Lậu (lá bài mới). Kiểm thử bằng mô phỏng: `node test/mien-tay.sim.mjs`.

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

## Cấu trúc

- `src/worker.js`: định tuyến `/ws/<MÃ>` tới phòng, phục vụ file tĩnh trong `public/`; lớp `Room` quản lý người chơi, chủ phòng, tuỳ chọn luật và chạy luật game.
- `src/games/*.js`: luật từng game, thuần JavaScript. Mỗi module có `defaults`, `cleanOpts`, `create`, `act`, `view` (mỗi người chỉ thấy phần của mình) và tuỳ chọn `nextTick`/`tick` cho máy chơi và hẹn giờ.
- `public/`: giao diện (`app.js`, `art.js`, `style.css`).

Thêm game mới: viết một module trong `src/games/`, đăng ký trong `GAMES` ở `src/worker.js` và thêm màn hình trong `public/app.js`.
