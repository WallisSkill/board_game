// The cases of Phá Án as everybody may know them: title, where it happens, how hard. Everything else about a case is on the
// server (src/cases/) and reaches a page only when somebody has the paper in hand.
import { loc } from './i18n.js';

export const LEVEL = loc(['Dễ', 'Vừa##độ khó', 'Khó']);
export const CASES = loc({
  tho: { n: 'Bữa Cơm Mừng Thọ', d: 'Cụ ông ngủ mê mười tám tiếng sau tiệc mừng thọ. Sáng hôm sau, mảnh vườn của cụ đã có người đứng tên khác.', lv: 0 },
  vang: { n: 'Đêm Trước Vía Thần Tài', d: 'Sáu mươi hai chiếc nhẫn vàng trong két hóa thành đồng xi, mà két không có một vết cạy.', lv: 0 },
  dien: { n: 'Tám Giờ Mất Điện', d: 'Đêm bão, biệt thự trên đồi mất điện, đường xuống núi sạt lở. Chủ nhà nằm chết trong phòng đồng hồ.', lv: 1 },
  guom: { n: 'Thanh Gươm Thật', d: 'Cảnh ba, đào chính đâm kép chính bằng gươm đạo cụ. Lần này lưỡi gươm không thụt vào.', lv: 1 },
  tau: { n: 'Toa Số 7', d: 'Đạo sắc phong hai trăm năm lên tàu đêm về làng. Sáng ra trong ống chỉ còn một tờ báo.', lv: 2 },
  den: { n: 'Ngọn Hải Đăng Tắt', d: 'Đèn biển tắt đúng bốn mươi hai phút giữa đêm sương, và một tàu cá đâm vào bãi cạn.', lv: 2 },
}, ['n', 'd']);
