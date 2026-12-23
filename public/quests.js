// Coins for playing with real people, and the three quests of the day. Everybody has the same three, so that friends can
// do them together. The server decides (src/purse.js); the pages read the same rules.
import { loc } from './i18n.js';

export const WIN = 20, PLAY = 8; // coins for a game won, and for one played to the end
export const CAP = 150; // per day, quests not counted
export const SHORTEST = 90e3; // a shorter game brings nothing
// Games with the very same people on one day: the first five count in full, then less and less.
export const fade = (met) => (met < 5 ? 1 : met < 8 ? 0.5 : met < 10 ? 0.25 : 0);
export const dayOf = (at) => Math.floor((at + 7 * 3600e3) / 864e5); // Vietnam's day
export const dayEnd = (day) => (day + 1) * 864e5 - 7 * 3600e3;

const wins = (rows) => rows.filter((r) => r.won === 1), sum = (rows, what) => rows.reduce((a, r) => a + (r.did[what] || 0), 0);
const ANY = loc([
  { id: 'play3', text: 'Chơi 3 ván, trò nào cũng được', need: 3, coins: 30 },
  { id: 'win1', text: 'Thắng 1 ván, trò nào cũng được', need: 1, coins: 30 },
  { id: 'two', text: 'Chơi 2 trò khác nhau', need: 2, coins: 35 },
  { id: 'win2', text: 'Thắng 2 ván, trò nào cũng được', need: 2, coins: 45 },
], ['text']);
const WINS = loc([
  { id: 'win:xep-mau', game: 'xep-mau', text: 'Thắng 1 ván UNO', need: 1, coins: 35 },
  { id: 'win:coup', game: 'coup', text: 'Thắng 1 ván Cuộc Chiến Vương Quyền', need: 1, coins: 35 },
  { id: 'win:meo-min', game: 'meo-min', text: 'Thắng 1 ván Mèo Nổ', need: 1, coins: 35 },
  { id: 'win:ham-nguc', game: 'ham-nguc', text: 'Thắng 1 ván Loạn Chiến Hầm Ngục', need: 1, coins: 35 },
  { id: 'win:mien-tay', game: 'mien-tay', text: 'Thắng 1 ván Cuộc Chiến Viễn Tây', need: 1, coins: 35 },
  { id: 'win:ca-ngua', game: 'ca-ngua', text: 'Thắng 1 ván Cá Ngựa', need: 1, coins: 35 },
  { id: 'win:ty-phu', game: 'ty-phu', text: 'Thắng 1 ván Cờ Tỷ Phú', need: 1, coins: 35 },
  { id: 'win:dung-vao', game: 'dung-vao', text: 'Thắng 1 ván Đừng Vào Đó', need: 1, coins: 35 },
  { id: 'win:pha-an', game: 'pha-an', text: 'Phá xong 1 vụ trong Phá Án', need: 1, coins: 35 },
], ['text']);
// did: what the games note about a player (public/games/deeds.js).
const DEEDS = loc([
  { id: 'did:ca-ngua', game: 'ca-ngua', did: 'kick', text: 'Đá 3 con ngựa trong Cá Ngựa', need: 3, coins: 30 },
  { id: 'did:meo-min', game: 'meo-min', did: 'defuse', text: 'Gỡ 1 quả bom trong Mèo Nổ', need: 1, coins: 30 },
  { id: 'did:mien-tay', game: 'mien-tay', did: 'hit', text: 'Bắn trúng 3 lần trong Cuộc Chiến Viễn Tây', need: 3, coins: 30 },
  { id: 'did:coup', game: 'coup', did: 'caught', text: 'Bắt 1 người nói dối trong Cuộc Chiến Vương Quyền', need: 1, coins: 35 },
  { id: 'did:xep-mau', game: 'xep-mau', did: 'wild', text: 'Đánh 3 lá đổi màu trong UNO', need: 3, coins: 30 },
  { id: 'did:ty-phu', game: 'ty-phu', did: 'rent', text: 'Thu 400 triệu tiền thuê trong Cờ Tỷ Phú', need: 400, coins: 30 },
  { id: 'did:dung-vao', game: 'dung-vao', did: 'dispel', text: 'Khử 8 lá bài nguyền trong Đừng Vào Đó', need: 8, coins: 30 },
  { id: 'did:pha-an', game: 'pha-an', did: 'dig', text: 'Điều tra 5 lần trong Phá Án', need: 5, coins: 30 },
  { id: 'did:ham-nguc', game: 'ham-nguc', did: 'dmg', text: 'Gây 20 sát thương trong Loạn Chiến Hầm Ngục', need: 20, coins: 30 },
], ['text']);
const count = (q, rows) => {
  if (q.did) return sum(rows.filter((r) => r.game === q.game), q.did);
  if (q.game) return wins(rows).filter((r) => r.game === q.game).length;
  return q.id === 'two' ? new Set(rows.map((r) => r.game)).size : q.id.startsWith('win') ? wins(rows).length : rows.length;
};
export const QUESTS = [...ANY, ...WINS, ...DEEDS];
// Both lists about one game have one for each game, in such an order that the two of a day are never about the same one.
export const questsOf = (day) => [ANY[day % ANY.length], WINS[day % WINS.length], DEEDS[day % DEEDS.length]];
// rows: the games of one day, [{ game, won, did }]. How far somebody is with a quest, at most what it needs.
export const progress = (q, rows) => Math.min(q.need, count(q, rows));
