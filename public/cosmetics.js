// Everything there is to wear. It only looks nice: nothing here changes a game. Shared by the server, which sells it and
// checks what somebody puts on (src/purse.js), and the pages, which show it (wear.js).
//
//   back:<game>:<look>   the back of the cards of one game       felt:<look>   the cloth on the table
//   frame:<look>         round the seat and the name             fx:<look>     what happens when you win
//   hi:<look>            what is said when you sit down             name:<look>   how the letters of the name look
//   skin:<game>:<look>   who you are on the board of Cờ Tỷ Phú or Cá Ngựa      house:<game>:<look>   what stands there for you
//   step:<look>          what flies up at every step on those two boards
// Won in a season, never for sale: frame:s<season>:<rank>, badge:s<season>:<game>:<rank>, title:s<season>:<game>:<place>.
// Worn only while VIP or SVIP lasts (vip.js): frame:vip, badge:vip, name:vip, frame:svip, badge:svip, name:svip, fx:svip.
// Never for sale either: the victory effect of each rank (RANKED), fx:<look> like the others.
//
// What somebody has on is { slot: item id }; the slot is the kind, and for backs, skins and houses also the game ('back:coup').
import { loc } from './i18n.js';
import { MARKS } from './streak.js';
import { RANK, RANKS, TOP, TITLES } from './season-rules.js';
import { FRAMES, BACKS, FELTS, EFFECTS, GREETINGS, NAMES, SKINS, HOUSES, STEPS } from './cosmetics-list.js';
import { VIP_ITEMS } from './vip.js';

// How rare a thing is: the higher, the richer it looks.
export const LEVEL = loc({ 1: 'Thường', 2: 'Đẹp', 3: 'Hiếm', 4: 'Sử thi', 5: 'Huyền thoại', 6: 'Thần thoại', 7: 'Chí tôn', 8: 'Vô thượng' });
const SHELVES = { frame: FRAMES, name: NAMES, back: BACKS, felt: FELTS, fx: EFFECTS, hi: GREETINGS, skin: SKINS, house: HOUSES, step: STEPS };
// Of these there is one for every game: each has a slot of its own.
const PER_GAME = ['back', 'skin', 'house'];
export const BOARDS = ['ty-phu', 'ca-ngua']; // the games with figures on a board
// From the cheapest to the dearest of every level; those in between are spread evenly. The first three come early; somebody
// who plays every day to the cap and does the quests (about 250 coins) takes one to three weeks for an epic thing and
// three to seven for a legendary one (test/season.mjs). A greeting costs about half.
const DEAR = [null, [100, 200], [250, 420], [500, 850], [2000, 5000], [6000, 12000], [20000, 30000], [50000, 80000], [60000, 90000]], WORDS = [null, [30, 70], [90, 150], [180, 300], [1000, 2500], [3000, 6000], [10000, 15000], [25000, 40000], [45000, 45000]];
const ITEMS = {};
for (const [kind, list] of Object.entries(SHELVES)) {
  for (const x of list) {
    const same = list.filter((y) => y.level === x.level && !y.xu), [lo, hi] = (kind === 'hi' ? WORDS : DEAR)[x.level];
    ITEMS[`${kind}:${x.look}`] = { x, price: x.xu || Math.round((lo + ((hi - lo) * same.indexOf(x)) / Math.max(1, same.length - 1)) / 10) * 10 };
  }
}

// The victory effects of the ranks from Bronze up, each with a scene of its own (fx-scenes-rank.js). Whoever has reached a rank
// in any game, this season or in one before, has its effect and keeps it (src/purse.js, ranked). min: from which rating on;
// top: the highest, which also asks to stand first in a game (season-rules.js, TOP).
export const RANKED = loc([
  { look: 'hang-dong', name: 'Lò Rèn Đồng', rank: 'bronze' },
  { look: 'hang-bac', name: 'Trăng Bạc', rank: 'silver' },
  { look: 'hang-vang', name: 'Cúp Vàng', rank: 'gold' },
  { look: 'hang-bach-kim', name: 'Cực Quang Bạch Kim', rank: 'plat' },
  { look: 'hang-kim-cuong', name: 'Kim Cương Tối Thượng', rank: 'gem' },
  { look: 'hang-cao-thu', name: 'Kiếm Khí Cao Thủ', rank: 'master' },
  { look: 'hang-huyen-thoai', name: 'Pháp Trận Huyền Thoại', rank: 'legend' },
  { look: 'hang-thien-ha', name: 'Thiên Hạ Đệ Nhất', rank: 'heaven' },
], ['name']).map((x) => Object.assign(x, { id: `fx:${x.look}`, min: [...RANKS, TOP].find((r) => r[1] === x.rank)[0], top: x.rank === TOP[1] }));
const BY_RANK = Object.fromEntries(RANKED.map((x) => [x.id, x]));

export const KINDS = ['frame', 'name', 'title', 'badge', 'back', 'felt', 'fx', 'hi', 'skin', 'house', 'step'];
// Everything on sale, in the order of the shelves.
export const SALE = Object.keys(ITEMS);
// Victory effects for checking in day after day (streak.js): they have no price, so nobody can buy them.
for (const x of MARKS) ITEMS[`fx:${x.look}`] = { x };

// What an id stands for: { id, kind, slot, name, price?, level?, art?, game?, look?, season?, rank?, place? }, or null.
export function item(id) {
  const [kind, a, b, c, more] = String(id || '').split(':');
  if (Object.hasOwn(ITEMS, id)) {
    const { x, price } = ITEMS[id], game = PER_GAME.includes(kind) ? a : null;
    return { id, kind, slot: game ? `${kind}:${game}` : kind, look: x.look, level: x.level, art: x.art, ...(game && { game }), ...(x.fly && { fly: x.fly }), ...(x.glow && { glow: x.glow }), ...(x.pose && { pose: true }), ...(x.hop && { hop: true }), ...(x.ways && { ways: x.ways.split(' ') }), get name() { return x.name; }, price };
  }
  if (Object.hasOwn(VIP_ITEMS, id)) {
    const x = VIP_ITEMS[id];
    return { id, kind, slot: kind, vip: true, tier: x.tier, level: x.level, art: x.art, look: a, get name() { return x.name; } };
  }
  if (Object.hasOwn(BY_RANK, id)) { const x = BY_RANK[id]; return { id, kind, slot: kind, look: x.look, rank: x.rank, min: x.min, ...(x.top && { top: true }), get name() { return x.name; } }; }
  const season = /^s[1-9]\d{0,3}$/.test(a) ? +a.slice(1) : 0;
  if (!season || more !== undefined) return null;
  if (kind === 'frame' && Object.hasOwn(RANK, b) && c === undefined) return { id, kind, slot: kind, season, rank: b };
  if (kind === 'badge' && Object.hasOwn(TITLES, b) && Object.hasOwn(RANK, c || '')) return { id, kind, slot: kind, season, game: b, rank: c };
  if (kind === 'title' && Object.hasOwn(TITLES, b) && /^[123]$/.test(c)) return { id, kind, slot: kind, season, game: b, place: +c, get name() { return TITLES[b][c - 1]; } };
  return null;
}

// The colours somebody has given their greeting: one to five, '#rrggbb #rrggbb …', and after a | those of its words; either may be left
// out and is then as it always was. Worn in a slot of its own (tint).
// Only greetings from Sử thi up take them.
export const tintable = (x) => x?.kind === 'hi' && x.level > 3;
export const TINT = /^(?=.)(#[0-9a-f]{6}( #[0-9a-f]{6}){0,4})?(\|#[0-9a-f]{6}( #[0-9a-f]{6}){0,4})?$/;
export const tintOf = (s) => (typeof s === 'string' && TINT.test(s) ? s : '').split('|').concat('').slice(0, 2).map((x) => x.split(' ').filter(Boolean)); // [ground, words]
export const TINTS = loc([
  { name: 'Cầu vồng', c: '#ff5f6d #ffb84a #fff36b #5fe08a #4fc3ff' }, { name: 'Kẹo bông', c: '#ff9ad0 #c8a6ff #8fdcf5' }, { name: 'Hoàng hôn', c: '#ff5a3c #ffb04a #c2457f' },
  { name: 'Cực quang', c: '#2fe0b0 #4fc3ff #9a6bff' }, { name: 'Đại dương', c: '#0a4fa8 #2ab8ff #8ff5e8' }, { name: 'Rừng xanh', c: '#1f6b3a #5fc46a #d6f07a' },
  { name: 'Lửa cháy', c: '#8c0f12 #ff4a1f #ffc23a' }, { name: 'Thiên hà', c: '#1a1050 #6a3fd6 #ff6ad5' }, { name: 'Hoàng kim', c: '#c98d12 #ffe9a0 #e0a514' },
  { name: 'Neon', c: '#19f0ff #ff3df0 #fff36b' }, { name: 'Hồng phấn', c: '#ffd0e4 #ff8fc4' }, { name: 'Đêm đỏ', c: '#17141c #8c0f2c' },
], ['name']);

// What of it shows at a table of this game: the back, the figure and the house only of this game, and short enough to travel with every state.
export function atTable(wear, game) {
  const { frame, name, title, badge, felt, fx, hi } = wear || {}, tint = hi && wear.tint, back = wear?.['back:' + game], skin = wear?.['skin:' + game], house = wear?.['house:' + game], step = BOARDS.includes(game) && wear?.step;
  const out = Object.fromEntries(Object.entries({ frame, name, title, badge, felt, fx, hi, tint, back, skin, house, step }).filter(([, v]) => v));
  return Object.keys(out).length ? out : null;
}
// What of it goes with somebody's name on a list.
export function byName(wear) {
  const { frame, name, title, badge } = wear || {};
  return frame || name || title || badge ? Object.fromEntries(Object.entries({ frame, name, title, badge }).filter(([, v]) => v)) : null;
}
