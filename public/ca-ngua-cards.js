// Cá Ngựa: the special squares and the trick cards in one table each, shared by the server (public/games/ca-ngua.js)
// and the browser.
import { loc } from './i18n.js';

// Đường Làng: which square of every quarter of the track (0 is where horses come out) is what.
export const FIELDS = loc({
  gio: { at: 3, n: 'Gió Lốc', d: 'Bay thẳng tới ô Gió Lốc kế tiếp, nhanh hơn 14 ô. Ở đó có ngựa đối thủ thì đá luôn.' },
  mua: { at: 5, n: 'Hộp Mưu', d: 'Rút 1 Thẻ Mưu.' },
  co: { at: 6, n: 'Cỏ Non', d: 'Ngựa no nê: được tung xúc xắc thêm lần nữa.' },
  dinh: { at: 8, n: 'Đình Làng', d: 'Chỗ trú: ngựa đứng ở đây không bị đá.' },
  mua2: { at: 10, n: 'Hộp Mưu', d: 'Rút 1 Thẻ Mưu.' },
  bun: { at: 11, n: 'Vũng Bùn', d: 'Ngựa mắc kẹt, lượt sau không đi được.' },
}, ['n', 'd']);

// Thẻ Mưu. when: before the dice are thrown ('roll') or after ('move'). w: how often it comes.
export const TRICKS = loc({
  so: { n: 'Gieo Theo Ý', when: 'roll', w: 3, d: 'Tự chọn mặt của một viên xúc xắc rồi mới tung.' },
  lai: { n: 'Tung Lại', when: 'move', w: 4, d: 'Vừa tung xong mà không ưng thì tung lại.' },
  phi: { n: 'Phi Nước Đại', when: 'roll', w: 4, d: 'Một ngựa của bạn chạy ngay 4 ô, rồi bạn vẫn được tung.' },
  bua: { n: 'Bùa Hộ Mệnh', when: 'roll', w: 3, d: 'Một ngựa của bạn không bị đá, bị kéo hay đổi chỗ cho tới lượt sau của bạn.' },
  day: { n: 'Dây Thừng', when: 'roll', w: 3, d: 'Kéo một ngựa đối thủ trên đường lùi tối đa 5 ô.' },
  doi: { n: 'Đổi Chỗ', when: 'roll', w: 2, d: 'Một ngựa của bạn trên đường đổi chỗ với một ngựa đối thủ.' },
  ra: { n: 'Lệnh Ra Quân', when: 'roll', w: 3, d: 'Ra quân ngay, không cần tung được số.' },
}, ['n', 'd']);
export const HOLD = 3; // cards in a hand, at most
