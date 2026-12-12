# Hình cần vẽ theo tên thật

Hình phải là tranh tự vẽ: lấy ý từ tên và tác dụng của lá, không chép hay vẽ lại tranh, logo, khung bài của bản in
(Mattel, dV Giochi, Exploding Kittens). Khoá giữ nguyên để file mới nằm đúng chỗ cũ. Cách vẽ: `tools/art/README.md`.

Hiện không còn hình nào phải vẽ cho cả năm game.

- **UNO**: mặt bài vẽ bằng code (`public/art.js`, `public/cm-cards.js`), không cần tranh.
- **BANG!** (`public/art/mien-tay/`): đủ tranh đúng tên. Bốn chân dung hoán chỗ cho hợp tên trong bảng `SWAP` của
  `public/mien-tay-art.js`: `chi-dao` với `mat-ung`, `co-dan` với `ong-mo`.
- **Ma Sói** (`public/img/roles/`, `public/img/fx/`): đủ chân dung và hiệu ứng đúng tên.
- **Mèo Nổ** (`public/art/meo-min/`): đủ 36 lá, 5 lá ma, mặt sau và hình trang đầu. Mặt mèo quanh bàn (`cat`) và các
  mảnh hiệu ứng (`fx`) vẫn vẽ bằng SVG; có tranh thì thêm vào `manifest.js` qua `pack.py`.
- **Dungeon Mayhem** (`public/art/dungeon/`): đủ 12 chân dung, 141 lá, mặt sau và hình trang đầu. Tướng do mình tự thiết kế từ
  tên và nghề, không theo tranh của Wizards of the Coast.
