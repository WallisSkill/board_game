// Deck lists and card names for Xếp Màu and its two optional modes.
// A card is { id, c, v } where c is a colour code ('w' = wild) and v its value.
// Double-sided cards (mode "Hai mặt") also carry b: { c, v }, the face currently turned down.

import { m, loc } from '../../public/i18n.js';

// Colour names: the day side and classic deck use r/y/g/b, the night side uses v/o/t/p.
export const CN = loc({ r: 'Đỏ', y: 'Vàng', g: 'Lá', b: 'Dương', v: 'Tím', o: 'Cam', t: 'Ngọc', p: 'Hồng' });
export const SIDE_COLS = { L: 'rygb', D: 'votp' };

// Names of coloured cards (shown with their colour) and of wild cards.
export const VN = loc({ skip: 'Mất lượt', rev: 'Đảo chiều', '+1': 'Rút 1', '+2': 'Rút 2', '+4': 'Rút 4', '+5': 'Rút 5', skipAll: 'Cấm cả bàn', flip: 'Lật mặt', dump: 'Xả màu' });
export const WVN = loc({ wild: 'Đổi màu', '+4': 'Đổi màu rút 4', 'w+2': 'Đổi màu rút 2', wcol: 'Săn màu', 'r+4': 'Ngược rút 4', '+6': 'Đổi màu rút 6', '+10': 'Đổi màu rút 10', roul: 'Vòng quay màu' });

// Cards that make the next player draw, and how many. Stacking: a draw card may be laid on a
// pending draw whose card draws the same number or fewer.
export const DRAW = { '+1': 1, '+2': 2, 'w+2': 2, '+4': 4, 'r+4': 4, '+5': 5, '+6': 6, '+10': 10 };
// Wild draw cards that may be challenged (only legal without a card of the colour in play).
export const CHALLENGEABLE = ['+4', 'w+2'];
// Wild cards that make the next player draw until the chosen colour turns up.
export const HUNT = ['wcol', 'roul'];

export const isWild = (c) => c.c === 'w';
export const drawN = (c) => DRAW[c.v] || 0;
// These return messages (see public/i18n.js): "Rút 2 Đỏ", "Đổi màu (chọn Đỏ)", "số 7".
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

// "Hai mặt", day side: 116 faces. Per colour: 0, 1–9 twice, Rút 1, Đảo chiều, Mất lượt and
// Lật mặt twice each; plus 4 Đổi màu and 4 Đổi màu rút 2.
export function dayFaces() {
  const d = [];
  for (const c of SIDE_COLS.L) {
    d.push({ c, v: '0' });
    for (const v of [...NUMS, '+1', 'rev', 'skip', 'flip']) d.push({ c, v }, { c, v });
  }
  for (let k = 0; k < 4; k++) d.push({ c: 'w', v: 'wild' }, { c: 'w', v: 'w+2' });
  return d;
}

// "Hai mặt", night side: 116 faces in Tím, Cam, Ngọc, Hồng. Per colour: 0, 1–9 twice, Rút 5,
// Đảo chiều, Cấm cả bàn and Lật mặt twice each; plus 4 Đổi màu and 4 Săn màu.
export function nightFaces() {
  const d = [];
  for (const c of SIDE_COLS.D) {
    d.push({ c, v: '0' });
    for (const v of [...NUMS, '+5', 'rev', 'skipAll', 'flip']) d.push({ c, v }, { c, v });
  }
  for (let k = 0; k < 4; k++) d.push({ c: 'w', v: 'wild' }, { c: 'w', v: 'wcol' });
  return d;
}

// "Không khoan nhượng": 142 cards. Per colour: 0–9 twice, Mất lượt, Đảo chiều, Rút 2, Rút 4 and
// Xả màu twice each, one Cấm cả bàn; plus 6 Ngược rút 4, 4 Đổi màu rút 6, 2 Đổi màu rút 10 and
// 6 Vòng quay màu.
export function mercyFaces() {
  const d = [];
  for (const c of 'rygb') {
    for (const v of ['0', ...NUMS, 'skip', 'rev', '+2', '+4', 'dump']) d.push({ c, v }, { c, v });
    d.push({ c, v: 'skipAll' });
  }
  d.push(...times(6, () => ({ c: 'w', v: 'r+4' })), ...times(4, () => ({ c: 'w', v: '+6' })), ...times(2, () => ({ c: 'w', v: '+10' })), ...times(6, () => ({ c: 'w', v: 'roul' })));
  return d;
}

// Pair day and night faces into physical cards. Lật mặt is a flip on both sides, so the card
// that turns the game over shows a flip of the other side's colour; the rest pair at random.
export function pairFaces(day, night, shuffle) {
  const fl = (f) => f.v === 'flip';
  const dF = shuffle(day.filter(fl)), nF = shuffle(night.filter(fl));
  const dR = shuffle(day.filter((f) => !fl(f))), nR = shuffle(night.filter((f) => !fl(f)));
  return [...dF.map((f, i) => [f, nF[i]]), ...dR.map((f, i) => [f, nR[i]])].map(([a, b]) => ({ c: a.c, v: a.v, b: { c: b.c, v: b.v } }));
}

export function buildDeck(o, shuffle) {
  const faces = o.flip ? pairFaces(dayFaces(), nightFaces(), shuffle) : o.nomercy ? mercyFaces() : classicFaces();
  return shuffle(faces.map((f, id) => ({ ...f, id })));
}
