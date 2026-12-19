import { t } from './i18n.js';

// The others at the table, clockwise from your left. Whoever got up in the middle of the game has no seat any more, and
// the rest close up.
export const around = (v, me) => Array.from({ length: v.ps.length - 1 }, (_, k) => (me + k + 1) % v.ps.length).filter((i) => !v.ps[i].gone);

// Where players sit round a table. Every seat gets two spots as plain numbers from -1 to 1, and the style sheet
// picks one and scales it to the table: --x/--y on a full circle with you at the bottom, and --ax/--ay on an arc
// over the top, for tables whose bottom edge is taken by your own hand. Both run clockwise from your left.
export function seatVars(k, n) {
  const f = (v) => v.toFixed(3), rad = Math.PI / 180;
  const ring = (90 + (k * 360) / n) * rad; // k = 0 is you
  const m = n - 1, span = m < 2 ? 0 : Math.min(212, 60 + 50 * (m - 1));
  const arc = (k ? 270 - span / 2 + (m < 2 ? 0 : ((k - 1) * span) / (m - 1)) : 90) * rad;
  const s = sides(m), [col, row] = k <= s ? [1, s - k + 1] : m % 2 && k === s + 1 ? [2, 1] : [3, k - s - (m % 2)];
  return `--x:${f(Math.cos(ring))};--y:${f(Math.sin(ring))};--ax:${f(Math.cos(arc))};--ay:${f(Math.sin(arc))};--gc:${col};--gr:${row}`;
}

// A phone lying on its side keeps the corners beside your hand for messages and buttons.
const sideGap = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe')) || 0; // beside the notch
const side = matchMedia('(max-height:560px) and (orientation:landscape)');
const upright = matchMedia('(max-width:760px) and (min-height:561px),(max-width:760px) and (orientation:portrait)'); // as in upright.css
// innerWidth grows on phones while something sticks out of the page, which would make the hand stick out as well.
const pageWidth = () => document.documentElement.clientWidth;
const handRoom = (cw) => (upright.matches ? { cw: Math.max(68, Math.min(104, innerHeight * 0.12)), room: pageWidth() - 24 } : side.matches ? { cw: Math.min(78, innerHeight * 0.25), room: pageWidth() - 2 * Math.max(170, sideGap() + 160) } : { cw, room: Math.min(pageWidth(), 1100) - 32 });

// How your hand lies. A fan while every card has room; on a phone with too many for that, rows of smaller cards, each with
// enough of it uncovered to read and to tap (hand.css). wide: a card's width, ratio: height over width, share: how much of
// a card its neighbour may leave uncovered, trim: room to keep free. attr goes inside the table's class="…" and closes it.
const phone = matchMedia('(max-width:760px),(max-height:560px) and (orientation:landscape)');
// How far a tilted card reaches past its own place: the fans turn round a point 1.8 card heights down (transform-origin).
const lean = (w, h, deg) => {
  const s = Math.sin((deg * Math.PI) / 180);
  return 1.3 * h * s + (h * s - w * (1 - Math.cos((deg * Math.PI) / 180))) / 2;
};
const STRIP = 30; // the narrowest strip a finger hits
export function layHand(h, wide, { ratio = 1.4, share = 0.66, tight = 0.5, trim = 0 } = {}) {
  const { cw: most, room: all } = handRoom(wide), mid = (h - 1) / 2;
  const tilt = Math.min(upright.matches ? 7 : 22, mid * 5); // degrees, of the outermost card
  const room = all - trim;
  let free = room, cw = most;
  if (upright.matches) {
    const smaller = (r) => Math.min(most, Math.max(78, r / (1 + tight * (h - 1)))); // smaller cards before rows
    cw = smaller(room);
    free -= 2 * lean(cw, cw * ratio, tilt);
    cw = smaller(free);
  }
  const step = h > 1 ? Math.min(cw * share, (free - cw) / (h - 1)) : cw;
  if (!phone.matches || step >= cw * tight) {
    const spread = mid ? tilt / mid : 0, drop = Math.min(14, mid ** 2 * spread * 0.35);
    return { attr: upright.matches ? `" style="--hw:${cw.toFixed(1)}px"` : '"', card: (i) => `--a:${((i - mid) * spread).toFixed(1)}deg;--dy:${(mid ? ((i - mid) / mid) ** 2 * drop : 0).toFixed(1)}px;--ov:${Math.max(0, cw - step).toFixed(1)}px` };
  }
  const w = side.matches ? Math.min(56, innerHeight * 0.16) : 66, fit = Math.floor((room - w) / STRIP) + 1;
  const rows = Math.max(2, Math.min(side.matches || innerHeight < 620 ? 2 : 3, Math.ceil(h / fit))), per = Math.ceil(h / rows);
  // The lower rows take the odd cards: above them they would stick out on both sides.
  const spots = Array.from({ length: rows }, (_, r) => Array.from({ length: Math.floor((h + r) / rows) }, (_, k, n = Math.floor((h + r) / rows)) => [r, k - (n - 1) / 2])).flat();
  const x = Math.min(w + 4, (room - w) / Math.max(1, per - 1)), up = w * ratio * (side.matches ? 0.46 : rows > 2 ? 0.54 : 0.64);
  return {
    attr: ` stacked" style="--hw:${w.toFixed(1)}px;--hh:${(w * ratio + up * (rows - 1)).toFixed(1)}px"`,
    card: (i) => {
      const [row, at] = spots[i];
      return `--a:0deg;--px:${(at * x).toFixed(1)}px;--up:${((rows - 1 - row) * up).toFixed(1)}px`;
    },
  };
}
// Upright phones have no room for a ring, so upright.css sets the others in a U around the cards: up the left side from
// you, over the top when their number is odd, down the right. --gc/--gr in seatVars are that column and row.
const sides = (m) => Math.floor(m / 2);
export function tableVars(n) {
  const m = n - 1, s = sides(m), low = m % 2 && s < 2; // one or three others: the cards get a row of their own
  const rows = low ? 2 : Math.max(1, s);
  return `--rows:${rows};--mid:${low ? '2/1/3/4' : `${m % 2 ? 2 : 1}/2/${rows + 1}/3`}`;
}
// What a wide screen shows below the table: on upright phones a sheet behind a button (body.more-open).
export const moreBtn = (label, at = '') => `<button class="ghost morebtn" data-a="more" data-v="${at}">${label}</button>`;
export const moreBox = (inner) => `<div class="moreshade" data-a="more"></div><div class="more"><button class="ghost moreend" data-a="more" aria-label="${t`Đóng`}">×</button>${inner}<p class="fb-more"><button class="ghost" data-a="feedback">${t`Báo lỗi, góp ý`}</button></p></div>`;
