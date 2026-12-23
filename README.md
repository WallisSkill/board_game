# WiS BoardGame

Board game online cho cả nhóm: mỗi người mở trên điện thoại của mình, nhập mã phòng là vào chơi. Server chạy trên Cloudflare Workers, mỗi phòng là một Durable Object giữ trạng thái ván và nói chuyện với người chơi qua WebSocket.

## Game

- **Ma Sói**: server làm quản trò. Mỗi người xem vai trên máy mình; ban đêm chỉ người có vai được gọi mới thấy lựa chọn, ban ngày đếm giờ thảo luận rồi bỏ phiếu. Có 62 vai chia ba phe (dân, sói, phe riêng), chơi được 4–24 người; chủ phòng bật/tắt từng vai, có bộ vai gợi ý theo số người và thanh cân bằng.
- **UNO**: bài theo màu hoặc số, có Skip, Reverse, Draw Two, Wild, Wild Draw Four. Thêm máy chơi cùng nếu thiếu người. Luật bật/tắt được trong phòng chờ: cộng dồn lá rút, thách thức Wild Draw Four, bắt lỗi quên hô UNO, cấm kết thúc bằng lá Wild. Lá đánh, lá rút, Hô UNO, thách thức và thắng ván đều có hiệu ứng (tắt khi máy bật chế độ giảm chuyển động).
  - Chế độ **UNO Flip!**: bộ 116 lá in hai mặt (Mặt Sáng và Mặt Tối). Đánh Flip là cả ván lật sang mặt kia; ai cũng nhìn thấy mặt sau bài của người khác.
  - Chế độ **UNO No Mercy**: bộ 142 lá nặng đô hơn (Draw Four, Discard All, Skip Everyone, Wild Reverse Draw 4, Wild Draw 6/10, Wild Color Roulette), luôn cộng dồn, luật 7-0, ôm từ 25 lá là bị loại.
  - `npm test` chạy mô phỏng hàng trăm ván mỗi chế độ (`test/colors-sim.mjs`).

- **Cuộc Chiến Viễn Tây** (tiếng Anh: BANG!): đấu súng miền Viễn Tây với vai ẩn (Cảnh sát trưởng, Phó cảnh sát, Kẻ cướp, Kẻ phản bội), 3–8 người, máy ngồi ghế trống. Khoảng cách quanh bàn, tầm súng, trang bị, rút kiểm tra cho Jail, Dynamite, Barrel; 39 nhân vật với tài đúng như thẻ in. Bốn bản mở rộng bật/tắt trong phòng chờ: High Noon (sự kiện mỗi vòng), Gold Rush (vàng, 24 món đồ, 8 nhân vật), Dodge City chia làm hai công tắc: 15 nhân vật và 40 lá bài. Kiểm thử bằng mô phỏng: `node test/mien-tay.sim.mjs`.

- **Mèo Nổ** (tiếng Anh: Exploding Kittens): rút lá tới khi chỉ còn một con mèo chưa nổ; 2–10 người, máy ngồi ghế trống. Defuse rồi giấu Exploding Kitten lại vào chồng, Attack để đẩy lượt, đánh đôi/bộ ba/bộ năm để lấy bài, và Nope để chặn bài trong vài giây do server đếm. Bốn bản mở rộng bật/tắt và kết hợp được: Imploding Kittens (bom không gỡ được), Streaking Kittens (giữ bom, đánh mò, dồn bom), Barking Kittens (gườm nhau, Tower of Power, I’ll Take That), Zombie Kittens (hồn ma quậy người sống và sống lại). Kiểm thử bằng mô phỏng: `node test/meo-min.sim.mjs`.
- **Loạn Chiến Hầm Ngục** (tiếng Anh: Dungeon Mayhem): mỗi người chọn một trong 12 tướng với bộ 28 thẻ riêng rồi đánh nhau tới khi còn một kẻ đứng; 2–6 người, máy ngồi ghế trống (ba mức). Khiên đứng chắn đòn, tia chớp cho chơi thêm thẻ. Bật tắt được: Battle for Baldur's Gate, Monster Madness, Vùng ảnh hưởng, Hồn ma báo hận. Luật nằm ở `public/games/dungeon-engine.js` (máy trạng thái thuần), `dungeon.js` lo chọn tướng, đồng hồ và phần mỗi người được thấy. Kiểm thử: `node test/dungeon-rules.mjs` và `node test/dungeon.sim.mjs`.
  - Luật ở `public/games/meo-min.js`, bảng lá bài ở `public/meo-min-cards.js` (dùng chung với trình duyệt và hướng dẫn), hình SVG ở `public/meo-min-art.js`, hiệu ứng ở `public/meo-min-fx.js`. Tranh vẽ thêm vào `public/art/meo-min/manifest.js` thì tự thay cho SVG.

- **Cuộc Chiến Vương Quyền** (tiếng Anh: Coup): mỗi người hai lá úp, nhận mình là ai cũng được miễn đừng bị Challenge; 2–10 người, máy ngồi ghế trống. Hai tùy chọn trong phòng chờ: Reformation (hai phe, Conversion, Embezzle) và Inquisitor thay Ambassador. Luật ở `public/games/coup.js`, bảng nhân vật và hành động ở `public/coup-cards.js`, hình ở `public/coup-art.js` (tranh vẽ trong `public/art/coup/manifest.js` tự thay cho SVG). Nút bấm không bao giờ phụ thuộc vào bài đang cầm, và máy chỉ dùng những gì nó được thấy. Kiểm thử: `node test/coup-rules.mjs` và `node test/coup.sim.mjs`.

- **Cá Ngựa** (tiếng Anh: Horse Race): trò dân gian Việt Nam, 2–4 người, mỗi người 4 ngựa, máy ngồi ghế trống. Chọn một hay hai xúc xắc, cần đưa 1, 2 hay 4 ngựa lên chuồng, và năm công tắc luật (mặt 1 cũng ra quân, đá được tung thêm, nhảy qua ngựa, vào thẳng chuồng, ra sẵn một ngựa). Ba bản mở rộng: **Đường Làng** (ô đặc biệt), **Thẻ Mưu** (7 loại thẻ giữ kín) và **Đồng Đội 2–2**. Luật ở `public/games/ca-ngua.js`, bảng ô và thẻ ở `public/ca-ngua-cards.js`, hình vẽ ở `public/ca-ngua-art.js`, tranh AI ở `public/art/ca-ngua` (câu lệnh vẽ và cách đóng gói: `tools/art/ngua_list.py`, `pack_ngua.py`; tranh chưa tải xong thì hiện hình SVG, `public/pics.js`), chuyển động ở `public/ca-ngua-fx.js`. Kiểm thử: `node test/ca-ngua-rules.mjs` và `node test/ca-ngua.sim.mjs`.

- **Cờ Tỷ Phú** (tiếng Anh: Tycoon Road): game mua đất tự thiết kế, 2–6 người, máy ngồi ghế trống. Bàn 32 ô đi xuyên Việt theo bảy vùng, ba khu chợ, bốn góc là Sân Nhà, Trại Giam, Lễ Hội và Sân Bay. Có đấu giá, trao đổi, xây nhà bốn cấp, cầm đất, phá sản; chơi 12, 20, 30 vòng hoặc tới cùng, hết vòng ai giàu nhất thắng. Ba bản mở rộng: **Bản Tin**, **Nghề Nghiệp** và **Nhiệm Vụ Mật**. Luật ở `public/games/ty-phu.js`; bàn cờ, giá, chuyện dọc đường và mọi phép tính tiền ở `public/ty-phu-data.js` (server và trình duyệt dùng chung); hình vẽ ở `public/ty-phu-art.js`, tranh AI ở `public/art/ty-phu` (câu lệnh vẽ và cách đóng gói: `tools/art/typhu_list.py`, `pack_typhu.py`; tranh chưa tải xong thì hiện hình SVG, `public/pics.js`), chuyển động ở `public/ty-phu-fx.js`. Kiểm thử: `node test/ty-phu-rules.mjs` và `node test/ty-phu.sim.mjs`.

- **Đừng Vào Đó** (tiếng Anh: Don't Go In There): vào nhà ma lấy bài nguyền, 2–5 người, máy ngồi ghế trống. Ba người một phòng thì gieo xúc xắc, nhận Ma rồi lấy bài; gom đúng bộ thì khử được bài, ít điểm nhất thắng. Có đủ những gì đã phát hành, bật tắt trong phòng chờ: bản giới hạn (5 loại bài), **Don't Go Back There** (12 loại bài, 12 phòng, xúc xắc Dơi; chơi riêng hoặc trộn), bản giới hạn của nó (5 loại) và Bảng Cầu Cơ. Tổng cộng 35 loại bài, 18 phòng. Luật ở `public/games/dung-vao.js` (một danh sách việc phải làm, dừng lại khi có người phải chọn); bài, phòng và chữ trên bài ở `public/dung-vao-data.js` (server và trình duyệt dùng chung); màn hình ở `public/dung-vao.js`, hình ở `public/dung-vao-art.js`, tranh AI ở `public/art/dung-vao` (câu lệnh vẽ và cách đóng gói: `tools/art/dungvao_list.py`, `pack_dungvao.py`), hiệu ứng ở `public/dung-vao-fx.js`. Nguồn luật và những chỗ phải đoán: `docs/dung-vao-luat.md`. Kiểm thử: `node test/dung-vao-rules.mjs` và `node test/dung-vao.sim.mjs`.

- **Phá Án** (tiếng Anh: Case Files): game phá án tự viết, 1–6 người cùng một đội, không có máy và không có đấu rank. Mỗi người giữ một phần hồ sơ, người khác chỉ thấy tên tờ giấy; cả đội có 48 giờ trong truyện để hỏi, khám, tra, giám định và đối chất, rồi quá nửa đội ký tên thì báo cáo được nộp. Sáu vụ án, vụ nào cũng ba chặng.
  - Luật ở `src/pha-an.js`, vụ án ở `src/cases/` (cách viết một vụ mới nằm đầu file `src/cases/index.js`). Hai chỗ này **không** nằm trong `public/`, vì trong đó có lời giải. Vì vậy trò này chơi một mình cũng qua máy chủ và cần đăng nhập.
  - `node test/pha-an-cases.mjs` đi hết từng vụ theo đường tác giả định, và đòi mỗi đáp án sai phải có một tờ giấy bác nó.

- Bàn Cá Ngựa nằm nghiêng trước mặt, bàn Cờ Tỷ Phú phẳng nhìn thẳng từ trên xuống (`.tp-stage` trong `public/ty-phu.css`); quân và nhà đứng trên bàn, xúc xắc là khối sáu mặt: `public/table3d.js` và `table3d.css` (dùng chung). Đổi độ nghiêng của bàn Cá Ngựa thì tính lại các số đi kèm bằng `node tools/tilt.mjs <độ nghiêng> <độ kéo dài>`. Nhân vật và nhà ở `public/art/nhan-vat`. Shop bán nhân vật (`skin:<game>:<look>`), tòa nhà (`house:<game>:<look>`) và hiệu ứng bước đi (`step:<look>`) cho hai trò này: danh sách ở `SKINS`, `HOUSES`, `STEPS` trong `public/cosmetics-list.js`, ai đang mặc gì ở `public/figures.js`, hiệu ứng ở `public/step-fx.js`. Thêm món mới thì phải có tranh trong `public/art/nhan-vat/ban`. Tiền Cờ Tỷ Phú tính bằng triệu; từ 1000 triệu thì `money()` và `cash()` trong `ty-phu-data.js` đọc thành tỷ.

## Trang bìa và trang chọn trò

- `#` là trang bìa WiS BoardGame, `#tro-choi` là trang chọn trò (mở ra trò xem lần trước), `#<mã game>` là trang chọn trò với đúng trò đó. Link phòng `#phong-XXXX` vào thẳng phòng, không qua trang bìa.
- Cả hai trang ở `public/home.js` và `public/home.css`. Thêm game mới thì thêm một mục vào bảng `SHOW` trong `home.js` (số người, hình bìa, màu nền, câu giới thiệu) và chữ tiếng Anh trong `public/lang/en-home.js`; không có chỗ nào đếm số game.

## Phòng chơi

- **Vào xem**: chủ phòng bật ở phòng chờ hoặc bấm con mắt trong ván (mặc định tắt, phòng rank không có). Người xem vào bằng link `#xem-XXXX` hoặc nút Vào xem, thấy đúng những gì người đang được chọn thấy, và đổi sang người khác lúc nào cũng được. Họ không có ghế, không đánh, không nhắn, không giữ phòng mở. Ai đang có ghế trong phòng thì không xem bài người khác được. Máy chủ ở `src/worker.js` (`peer`, `eyed`, `show`), giao diện ở `public/eyes.js`, kiểm thử: `node test/watch.mjs`.

- Chủ phòng bấm **Đóng phòng** là phòng bị xóa ngay. Chủ phòng mất kết nối quá 5 phút thì phòng tự xóa. Phòng không ai đụng tới trong 24 giờ và chủ phòng không còn mở thì cũng xóa.
- Cloudflare tính tiền theo thời gian phòng thức, không theo số người. Phòng im lặng 10 giây là ngủ, mọi người vẫn giữ kết nối; có thao tác, tin nhắn hoặc hết giờ thì phòng dậy và đọc lại ván từ bộ nhớ lưu. Vì vậy trạng thái ván chỉ được nằm trong `g`, không để trong biến của module.
- Kiểm thử: `node test/room.mjs` (phòng thật trên máy: ngủ, dậy, vào lại, đóng) và `node --import ./test/twin.mjs test/<game>.sim.mjs` (ván đọc lại từ bộ nhớ lưu phải chạy y như cũ).

## Bạn bè

- Nút hai người ở góc trên (cần đăng nhập): kết bạn bằng tên, bằng mã 7 ký tự hoặc link `#ban-<mã>`, hoặc bấm **Kết bạn** cạnh tên người cùng phòng. Bấm vào một người bạn để nhắn tin, xem Elo từng trò và các trận gần đây.
- **Rủ chơi**: chọn trò là phòng mở ngay và người kia hiện lời mời, bấm **Vào ngay** là vào phòng, không gõ mã. Người kia chưa mở trang thì lời mời chờ 10 phút.
- Server ở `src/friends.js`: bảng `friends` và `dms` trong D1, một Durable Object `Friends` giữ kết nối của mọi người đang mở trang (ngủ được như phòng). Trình duyệt chỉ biết nhau qua mã, không bao giờ qua id tài khoản. Giao diện ở `public/friends.js`. Kiểm thử: `node test/friends.mjs`.

## Chơi với máy

Chưa đăng nhập thì chơi với máy ở `#may-<mã game>`: luật trong `public/games/` chạy ngay trong trình duyệt (`public/solo.js`), không mở phòng và không tốn gì của server. Lập phòng hay vào phòng thì phải đăng nhập Google. Kiểm thử: `node test/solo.mjs`.

## Đấu rank

- Mỗi game có hai kiểu: **Chơi thường** (phòng riêng như trên) và **Đấu rank**. Đấu rank cần đăng nhập Google, vào hàng chờ từng người một, server ghép người gần Elo rồi tự mở phòng. Đủ số người mới bắt đầu: Ma Sói 8–16, UNO 4, BANG! 8, Mèo Nổ 4–8, Dungeon Mayhem 4 (có bản mở rộng thì tới 5 hoặc 6), Coup 4–6, Cá Ngựa 4 (cần 2 ngựa), Cờ Tỷ Phú 4–6 (12 vòng, không trao đổi). Trừ Ma Sói, game nào cũng có thêm **rank solo 1v1** với hàng chờ, Elo và bảng xếp hạng riêng (khóa `solo-<game>` trong database); kiểu đủ bàn gọi là **Party**. Mỗi bản mở rộng có bảng riêng, tách khỏi luật thường (khóa `<game>.<mode>` và `solo-<game>.<mode>`, khai báo ở `ranked.modes` của từng game). Trang rank hiện luật của đúng bảng đó trước nút Tìm trận (`public/rank-rules.js`, lấy từ tùy chọn thật server gửi về) và số người đang tìm ở mỗi bảng.
- Ai cũng bắt đầu ở 1000 Elo, mỗi loại rank của mỗi game một bảng riêng. Bỏ trận hoặc mất kết nối quá 2 phút là tính thua (khoảng −20). Đã bị loại trong ván thì rời được, điểm tính khi ván xong. Cách ghép và cách tính điểm ở `src/rank.js`, hàng chờ ở `src/lobby.js`, phòng rank nằm trong `Room` của `src/worker.js`.
- Tài khoản, Elo và kết quả trận lưu ở D1 (SQL), bảng ở `migrations/`. Chỉ lưu mã số tài khoản Google, không lưu email hay tên thật. Đăng nhập Google một lần rồi thì đặt được mật khẩu trong Hồ sơ, để vào bằng Gmail + mật khẩu khi Google bị chặn; Gmail và mật khẩu chỉ gửi đi dưới dạng mã một chiều (`public/login-key.js`). Trang quản trị luôn cần Google.
- **Trang quản trị** `#quan-tri`: chủ trang cấm lá, tướng, nhân vật, vai trong đấu rank. Chỉ tài khoản Google có email trùng secret `ADMIN_EMAIL` mới vào được.
- Game mới muốn có rank thì thêm `ranked`, `outcome`, `isOut`, `gone` (xem đầu `src/worker.js`).
- Kiểm thử: `node test/rank.mjs` (ghép trận, Elo, ván rank có người bỏ) và `node test/ranked-room.mjs` (đăng nhập, hàng chờ, phòng rank trên server thật ở máy).

Bật đấu rank trên trang thật (thiếu một trong ba thì trang vẫn chạy, chỉ là không hiện đấu rank):

1. `npx wrangler d1 create ban-choi`, chép `database_id` vào `wrangler.jsonc`.
2. Tạo OAuth client loại *Web application* ở https://console.cloud.google.com/auth/clients, mục *Authorized JavaScript origins* điền `https://board-game.wis237.online`. Chép Client ID vào `GOOGLE_CLIENT_ID` trong `wrangler.jsonc` (mã này công khai, không cần client secret).
3. `npx wrangler secret put ADMIN_EMAIL` rồi nhập email Google của chủ trang.

Ở máy, `npm run dev` tự tạo database và cho đăng nhập thử không cần Google; tên `admin` là quản trị viên.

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
- `public/games/*.js`: luật từng game, thuần JavaScript. Mỗi module có `defaults`, `cleanOpts`, `create`, `act`, `view` (mỗi người chỉ thấy phần của mình) và tuỳ chọn `nextTick`/`tick` cho máy chơi và hẹn giờ.
- `public/`: giao diện (`app.js`, `art.js`, `style.css`). Dữ liệu vai Ma Sói ở `public/ws-roles.js`, dùng chung cho server và trình duyệt.
- `public/guide.js`: khung "Hướng dẫn chơi" dùng chung; nội dung từng game nằm ở `public/guides/<mã game>.js`.
- `public/i18n.js`: hai ngôn ngữ, dùng chung cho server và trình duyệt. Câu tiếng Việt trong code là khoá; bản tiếng Anh nằm ở `public/lang/en-*.js`. Nút VI / EN ở đầu trang, hiệu ứng khói khi đổi ở `public/smoke.js`.
- `npm run test:fast` chạy đủ các file test đó tám file một lúc, khoảng một phút. Trên GitHub chúng được chia ra tám máy (`test/shard.mjs`, `.github/workflows/ci.yml`); gộp vào main mà code y hệt bản PR vừa xanh thì không test lại, deploy luôn.
- `test/`: `npm test` kiểm tra mọi câu đều có đủ hai ngôn ngữ (`test/i18n.mjs`), chạy các kịch bản luật và mô phỏng hàng trăm ván Ma Sói ngẫu nhiên.

### Viết chữ cho người chơi đọc

Mỗi người trong phòng có thể dùng một ngôn ngữ khác nhau, nên server không gửi câu đã ghép sẵn mà gửi câu gốc kèm giá trị, trình duyệt tự dịch:

```js
import { m, fail } from '../i18n.js';
g.msg = m`${p.name} rút ${n} lá và bỏ lượt.`;      // trong public/games/: gửi đi được, lưu lại được
fail('Chưa tới lượt bạn.');                        // báo lỗi cho một người
say(g, m`${p.name} trang bị ${m(CARDS[k].n)}.`);   // tên lá lấy từ bảng thì bọc thêm m()
```

Trong `public/` dùng `t` với cùng cách viết để có chữ ngay; bảng dữ liệu bọc bằng `loc({...})`. Mỗi `m` hoặc `t` là một câu trọn vẹn, chỉ chứa đúng những giá trị câu đó hiện ra. Rồi thêm bản tiếng Anh vào `public/lang/en-*.js`: `'{0} rút {1} lá và bỏ lượt.': '{0} draws {1} {1?card:cards} and passes.'`. Hướng dẫn chơi bản tiếng Anh là file cùng tên trong `public/guides/en/`. Thiếu câu nào thì `npm test` báo lỗi.

Thêm game mới: viết một module trong `public/games/`, đăng ký trong `GAMES` ở `src/worker.js`, thêm màn hình trong `public/app.js`, và viết hướng dẫn chơi ở `public/guides/<mã game>.js` (mã game giống khoá trong `GAMES`, ví dụ `ma-soi`). Nút "Hướng dẫn chơi" tự hiện cho mọi game; chưa có file thì hiện "Chưa có hướng dẫn".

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
