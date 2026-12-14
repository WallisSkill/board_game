// Everything there is to wear. It only looks nice: nothing here changes a game. Shared by the server, which sells it and
// checks what somebody puts on (src/purse.js), and the pages, which show it (wear.js).
//
//   back:<game>:<look>   the back of the cards of one game       felt:<look>   the cloth on the table
//   frame:<look>         round the seat and the name             fx:<look>     what happens when you win
//   hi:<look>            what is said when you sit down
// Won in a season, never for sale: frame:s<season>:<rank>, badge:s<season>:<game>:<rank>, title:s<season>:<game>:<place>.
//
// What somebody has on is { slot: item id }; the slot is the kind, and for backs also the game ('back:coup').
import { loc } from './i18n.js';
import { RANK, TITLES } from './season-rules.js';

const ITEMS = loc({
  'frame:la': { name: 'Dây Leo', price: 300 },
  'frame:bang': { name: 'Băng Giá', price: 450 },
  'frame:hoa': { name: 'Hoa Anh Đào', price: 450 },
  'frame:lua': { name: 'Lửa Rực', price: 700 },
  'frame:neon': { name: 'Đèn Neon', price: 700 },
  'frame:rong': { name: 'Rồng Vàng', price: 1200 },

  'back:xep-mau:cau-vong': { name: 'Cầu Vồng', price: 350 },
  'back:xep-mau:set': { name: 'Tia Sét', price: 350 },
  'back:xep-mau:keo': { name: 'Kẹo Ngọt', price: 500 },
  'back:mien-tay:sao': { name: 'Sao Cảnh Sát', price: 350 },
  'back:mien-tay:mong': { name: 'Móng Ngựa', price: 350 },
  'back:mien-tay:xuong': { name: 'Đầu Trâu Sa Mạc', price: 500 },
  'back:meo-min:chan': { name: 'Dấu Chân Mèo', price: 350 },
  'back:meo-min:len': { name: 'Cuộn Len', price: 350 },
  'back:meo-min:trang': { name: 'Mèo Trăng Rằm', price: 500 },
  'back:coup:an': { name: 'Ấn Vàng', price: 350 },
  'back:coup:hong': { name: 'Hoa Hồng Đen', price: 350 },
  'back:coup:mat-na': { name: 'Mặt Nạ Dạ Hội', price: 500 },

  'felt:xanh': { name: 'Nỉ Xanh Cổ Điển', price: 250 },
  'felt:hoang-gia': { name: 'Nhung Hoàng Gia', price: 400 },
  'felt:bien': { name: 'Biển Đêm', price: 400 },
  'felt:anh-dao': { name: 'Vườn Anh Đào', price: 550 },
  'felt:sao': { name: 'Trời Sao', price: 550 },

  'fx:hoa-giay': { name: 'Hoa Giấy', price: 300 },
  'fx:mua-vang': { name: 'Mưa Vàng', price: 500 },
  'fx:canh-hoa': { name: 'Cánh Hoa Bay', price: 500 },
  'fx:phao-hoa': { name: 'Pháo Hoa', price: 800 },
  'fx:sam-set': { name: 'Sấm Sét', price: 800 },

  'hi:chao': { name: 'Chào cả nhà!', price: 60 },
  'hi:tra': { name: 'Ai thua thì pha trà nhé.', price: 120 },
  'hi:nhe-tay': { name: 'Nhẹ tay thôi mọi người ơi.', price: 120 },
  'hi:that': { name: 'Hôm nay mình không nói dối đâu.', price: 120 },
  'hi:mot-van': { name: 'Chơi đúng một ván rồi đi ngủ.', price: 120 },
  'hi:nga-mu': { name: 'Ngả mũ chào các đối thủ.', price: 150 },
  'hi:trum': { name: 'Trùm tới rồi đây!', price: 250 },
}, ['name']);

export const KINDS = ['frame', 'title', 'badge', 'back', 'felt', 'fx', 'hi'];
// Everything on sale, in the order of the shelves.
export const SALE = Object.keys(ITEMS);

// What an id stands for: { id, kind, slot, name, price?, game?, look?, season?, rank?, place? }, or null.
export function item(id) {
  const [kind, a, b, c, more] = String(id || '').split(':');
  if (Object.hasOwn(ITEMS, id)) {
    const game = kind === 'back' ? a : null;
    return { id, kind, slot: game ? `back:${game}` : kind, look: game ? b : a, ...(game && { game }), get name() { return ITEMS[id].name; }, price: ITEMS[id].price };
  }
  const season = /^s[1-9]\d{0,3}$/.test(a) ? +a.slice(1) : 0;
  if (!season || more !== undefined) return null;
  if (kind === 'frame' && Object.hasOwn(RANK, b) && c === undefined) return { id, kind, slot: kind, season, rank: b };
  if (kind === 'badge' && Object.hasOwn(TITLES, b) && Object.hasOwn(RANK, c || '')) return { id, kind, slot: kind, season, game: b, rank: c };
  if (kind === 'title' && Object.hasOwn(TITLES, b) && /^[123]$/.test(c)) return { id, kind, slot: kind, season, game: b, place: +c, get name() { return TITLES[b][c - 1]; } };
  return null;
}

// What of it shows at a table of this game: the back only for its own cards, and short enough to travel with every state.
export function atTable(wear, game) {
  const { frame, title, badge, felt, fx, hi } = wear || {}, back = wear?.['back:' + game];
  const out = Object.fromEntries(Object.entries({ frame, title, badge, felt, fx, hi, back }).filter(([, v]) => v));
  return Object.keys(out).length ? out : null;
}
// What of it goes with somebody's name on a list.
export function byName(wear) {
  const { frame, title, badge } = wear || {};
  return frame || title || badge ? { frame, title, badge } : null;
}
