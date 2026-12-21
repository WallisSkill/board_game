// Deck lists and card names for UNO and its optional modes.
// A card is { id, c, v } where c is a colour code ('w' = wild) and v its value.
// Double-sided cards (mode "UNO Flip!") also carry b: { c, v }, the face currently turned down.

import { m, loc } from '../i18n.js';

// Colour names: the day side and classic deck use r/y/g/b, the night side uses v/o/t/p.
export const CN = loc({ r: 'Đỏ', y: 'Vàng', g: 'Xanh lá', b: 'Xanh dương', v: 'Tím', o: 'Cam', t: 'Xanh ngọc', p: 'Hồng' });
export const SIDE_COLS = { L: 'rygb', D: 'votp' };

// Names of coloured cards (shown with their colour) and of wild cards.
export const VN = loc({ skip: 'Skip', rev: 'Reverse', '+1': 'Draw One', '+2': 'Draw Two', '+4': 'Draw Four', '+5': 'Draw Five', skipAll: 'Skip Everyone', flip: 'Flip', dump: 'Discard All' });
export const WVN = loc({ wild: 'Wild', '+4': 'Wild Draw Four', 'w+2': 'Wild Draw Two', wcol: 'Wild Draw Color', 'r+4': 'Wild Reverse Draw 4', '+6': 'Wild Draw 6', '+10': 'Wild Draw 10', roul: 'Wild Color Roulette',
  // Mode "Vô Nhân Đạo": the site's own names.
  wdump: 'Đổi Màu Xả Sạch', 'r+8': 'Quay Đầu +8', fin: 'Đòn Kết Liễu', sd: 'Ngập Bài' });

// Cards that make the next player draw, and how many. Stacking: a draw card may be laid on a
// pending draw whose card draws the same number or fewer.
export const DRAW = { '+1': 1, '+2': 2, 'w+2': 2, '+4': 4, 'r+4': 4, '+5': 5, '+6': 6, '+10': 10, 'r+8': 8 };
// Wild draw cards that may be challenged (only legal without a card of the colour in play).
export const CHALLENGEABLE = ['+4', 'w+2'];
// Wild cards that make the next player draw until the chosen colour turns up.
export const HUNT = ['wcol', 'roul'];
// Wild cards that turn play around.
export const REV = ['r+4', 'r+8'];
// Number cards (0–10): the rest are action cards.
export const isNum = (c) => /^\d+$/.test(c.v);

export const isWild = (c) => c.c === 'w';
export const drawN = (c) => DRAW[c.v] || 0;
// These return messages (see public/i18n.js): "Draw Two Đỏ", "Wild (chọn Đỏ)", "số 7".
export const colName = (k) => m(CN[k]);
export const faceName = (c, col) => (!isWild(c) ? m`${VN[c.v] ? m(VN[c.v]) : c.v} ${colName(c.c)}##lá` : col ? m`${m(WVN[c.v])} (chọn ${colName(col)})` : m(WVN[c.v]));
export const valName = (c) => (VN[c.v] ? m(VN[c.v]) : m`số ${c.v}`);

const NUMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const times = (n, f) => Array.from({ length: n }, f);

// Classic: 108 cards.
export function classicFaces() {
  const d = [];
  for (const c of 'rygb') {
    d.push({ c, v: '0' });
    for (const v of [...NUMS, 'skip', 'rev', '+2']) d.push({ c, v }, { c, v });
  }
  for (let k = 0; k < 4; k++) d.push({ c: 'w', v: 'wild' }, { c: 'w', v: '+4' });
  return d;
}

// "UNO Flip!", day side: 116 faces. Per colour: 0, 1–9 twice, Draw One, Reverse, Skip and
// Flip twice each; plus 4 Wild and 4 Wild Draw Two.
export function dayFaces() {
  const d = [];
  for (const c of SIDE_COLS.L) {
    d.push({ c, v: '0' });
    for (const v of [...NUMS, '+1', 'rev', 'skip', 'flip']) d.push({ c, v }, { c, v });
  }
  for (let k = 0; k < 4; k++) d.push({ c: 'w', v: 'wild' }, { c: 'w', v: 'w+2' });
  return d;
}

// "UNO Flip!", night side: 116 faces in Tím, Cam, Xanh ngọc, Hồng. Per colour: 0, 1–9 twice, Draw Five,
// Reverse, Skip Everyone and Flip twice each; plus 4 Wild and 4 Wild Draw Color.
export function nightFaces() {
  const d = [];
  for (const c of SIDE_COLS.D) {
    d.push({ c, v: '0' });
    for (const v of [...NUMS, '+5', 'rev', 'skipAll', 'flip']) d.push({ c, v }, { c, v });
  }
  for (let k = 0; k < 4; k++) d.push({ c: 'w', v: 'wild' }, { c: 'w', v: 'wcol' });
  return d;
}

// "UNO No Mercy": 168 cards. Per colour: 0–9 twice, Draw Two, Skip, Reverse and Discard All three times each, Draw Four
// and Skip Everyone twice each; plus 8 Wild Reverse Draw 4, 4 Wild Draw 6, 4 Wild Draw 10 and 8 Wild Color Roulette.
// plus ("Vô Nhân Đạo"): 24 more. Per colour a 10 twice (play again); plus 8 Đổi Màu Xả Sạch, 4 Quay Đầu +8,
// 2 Đòn Kết Liễu and 2 Ngập Bài.
export function mercyFaces(plus = false) {
  const d = [];
  for (const c of 'rygb') {
    for (const v of ['0', ...NUMS]) d.push({ c, v }, { c, v });
    for (const v of ['+2', 'skip', 'rev', 'dump']) d.push(...times(3, () => ({ c, v })));
    for (const v of ['+4', 'skipAll', ...(plus ? ['10'] : [])]) d.push({ c, v }, { c, v });
  }
  const w = (n, v) => d.push(...times(n, () => ({ c: 'w', v })));
  w(8, 'r+4'), w(4, '+6'), w(4, '+10'), w(8, 'roul');
  if (plus) w(8, 'wdump'), w(4, 'r+8'), w(2, 'fin'), w(2, 'sd');
  return d;
}

// "Hỗn Mang Quái Dị" (Monstrous Chaos): 200 double-sided cards. The light side is the whole Vô Nhân Đạo deck and a
// Flip twice in each colour. The dark side, in Tím/Cam/Xanh ngọc/Hồng: per colour 0–9 twice, Draw Five, Reverse and
// Skip Everyone three times each, Discard All, 10 and Flip twice each; plus 8 each of Wild Draw Color, Wild Color
// Roulette, Wild Draw 6, Wild Draw 10, Quay Đầu +8 and Đổi Màu Xả Sạch, and 4 each of Wild Reverse Draw 4, Đòn Kết Liễu
// and Ngập Bài.
export function chaosDay() {
  const d = mercyFaces(true);
  for (const c of SIDE_COLS.L) d.push({ c, v: 'flip' }, { c, v: 'flip' });
  return d;
}
export function chaosNight() {
  const d = [];
  for (const c of SIDE_COLS.D) {
    for (const v of ['0', ...NUMS]) d.push({ c, v }, { c, v });
    for (const v of ['+5', 'rev', 'skipAll']) d.push(...times(3, () => ({ c, v })));
    for (const v of ['dump', '10', 'flip']) d.push({ c, v }, { c, v });
  }
  for (const v of ['wcol', 'roul', '+6', '+10', 'r+8', 'wdump']) d.push(...times(8, () => ({ c: 'w', v })));
  for (const v of ['r+4', 'fin', 'sd']) d.push(...times(4, () => ({ c: 'w', v })));
  return d;
}

// Pair day and night faces into physical cards. Flip is a flip on both sides, so the card
// that turns the game over shows a flip of the other side's colour; the rest pair at random.
export function pairFaces(day, night, shuffle) {
  const fl = (f) => f.v === 'flip';
  const dF = shuffle(day.filter(fl)), nF = shuffle(night.filter(fl));
  const dR = shuffle(day.filter((f) => !fl(f))), nR = shuffle(night.filter((f) => !fl(f)));
  return [...dF.map((f, i) => [f, nF[i]]), ...dR.map((f, i) => [f, nR[i]])].map(([a, b]) => ({ c: a.c, v: a.v, b: { c: b.c, v: b.v } }));
}

// ban: card values left out of the deck, in ranked matches.
export function buildDeck(o, shuffle, ban = []) {
  const faces = o.chaos ? pairFaces(chaosDay(), chaosNight(), shuffle) : o.flip ? pairFaces(dayFaces(), nightFaces(), shuffle) : o.nomercy ? mercyFaces(o.plus) : classicFaces().filter((f) => !ban.includes(f.v));
  return shuffle(faces.map((f, id) => ({ ...f, id })));
}
