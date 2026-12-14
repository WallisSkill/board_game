// What a season is and what it brings. The server goes by this (src/season.js) and the pages show it.
import { loc } from './i18n.js';

export const DAYS = 42; // six weeks
export const LEAST = 5; // matches in one game, on all its ladders together, before its season counts for somebody
// The ranks: from which rating on, and the coins for having been that high. Paid for every game.
export const RANKS = [[0, 'iron', 50], [900, 'bronze', 100], [1000, 'silver', 150], [1100, 'gold', 250], [1250, 'plat', 400], [1400, 'gem', 600]];
export const RANK = loc({ iron: 'Sắt', bronze: 'Đồng', silver: 'Bạc', gold: 'Vàng##hạng', plat: 'Bạch kim', gem: 'Kim cương' });
export const rankOf = (elo) => RANKS.findLast(([min]) => elo >= min)[1];
// How many people have to have played a game enough before it names a first, a second and a third.
export const CROWD = [4, 6, 8];
export const TITLES = loc({
  'ma-soi': ['Sói Đầu Đàn', 'Tiên Tri Đại Tài', 'Thợ Săn Lão Luyện'],
  'xep-mau': ['Trùm UNO', 'Cao Thủ Đổi Màu', 'Bậc Thầy Cấm Lượt'],
  'mien-tay': ['Tay Súng Số 1', 'Cảnh Sát Huyền Thoại', 'Tướng Cướp Khét Tiếng'],
  'meo-min': ['Vua Gỡ Bom', 'Mèo Chín Mạng', 'Bậc Thầy Né Bom'],
  'ham-nguc': ['Chúa Tể Hầm Ngục', 'Kẻ Săn Rồng', 'Dũng Sĩ Bất Khuất'],
  coup: ['Vua Bịp', 'Công Tước Giật Dây', 'Sát Thủ Giấu Mặt'],
});
