import { t } from './i18n.js';

// Where players sit round a table. Every seat gets two spots as plain numbers from -1 to 1, and the style sheet
// picks one and scales it to the table: --x/--y on a full circle with you at the bottom, and --ax/--ay on an arc
// over the top, for tables whose bottom edge is taken by your own hand. Both run clockwise from your left.
export function seatVars(k, n) {
  const f = (v) => v.toFixed(3), rad = Math.PI / 180;
  const ring = (90 + (k * 360) / n) * rad; // k = 0 is you
  const m = n - 1, span = m < 2 ? 0 : Math.min(212, 60 + 50 * (m - 1));
  const arc = (k ? 270 - span / 2 + (m < 2 ? 0 : ((k - 1) * span) / (m - 1)) : 90) * rad;
  return `--x:${f(Math.cos(ring))};--y:${f(Math.sin(ring))};--ax:${f(Math.cos(arc))};--ay:${f(Math.sin(arc))}`;
}

// A phone lying on its side keeps the corners beside your hand for messages and buttons.
const sideGap = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe')) || 0; // beside the notch
const side = matchMedia('(max-height:560px) and (orientation:landscape)');
const handRoom = (cw) => (side.matches ? { cw: Math.min(78, innerHeight * 0.25), room: innerWidth - 2 * Math.max(170, sideGap() + 160) } : { cw, room: Math.min(innerWidth, 1100) - 32 });

// How your hand lies. A fan while every card has room; on a phone with too many for that, rows of smaller cards, each with
// enough of it uncovered to read and to tap (hand.css). wide: a card's width, ratio: height over width, share: how much of
// a card its neighbour may leave uncovered, trim: room to keep free. attr goes inside the table's class="…" and closes it.
const phone = matchMedia('(max-width:760px),(max-height:560px) and (orientation:landscape)');
const STRIP = 30; // the narrowest strip a finger hits
export function layHand(h, wide, { ratio = 1.4, share = 0.66, tight = 0.5, trim = 0 } = {}) {
  const { cw, room: all } = handRoom(wide), room = all - trim, mid = (h - 1) / 2;
  const step = h > 1 ? Math.min(cw * share, (room - cw) / (h - 1)) : cw;
  if (!phone.matches || step >= cw * tight) {
    const spread = Math.min(5, 44 / Math.max(h, 1)), drop = Math.min(14, mid ** 2 * spread * 0.35);
    return { attr: '"', card: (i) => `--a:${((i - mid) * spread).toFixed(1)}deg;--dy:${(mid ? ((i - mid) / mid) ** 2 * drop : 0).toFixed(1)}px;--ov:${Math.max(0, cw - step).toFixed(1)}px` };
  }
  const w = side.matches ? Math.min(56, innerHeight * 0.16) : 66, fit = Math.floor((room - w) / STRIP) + 1;
  const rows = Math.max(2, Math.min(side.matches ? 2 : 3, Math.ceil(h / fit))), per = Math.ceil(h / rows);
  const x = Math.min(w + 4, (room - w) / Math.max(1, per - 1)), up = w * ratio * (side.matches ? 0.46 : rows > 2 ? 0.54 : 0.64);
  return {
    attr: ` stacked" style="--hw:${w.toFixed(1)}px;--hh:${(w * ratio + up * (rows - 1)).toFixed(1)}px"`,
    card: (i) => {
      const row = Math.floor(i / per), n = Math.min(per, h - row * per);
      return `--a:0deg;--px:${(((i % per) - (n - 1) / 2) * x).toFixed(1)}px;--up:${((rows - 1 - row) * up).toFixed(1)}px`;
    },
  };
}
export const turnHint = () => `<p class="turnhint">${t`Quay ngang điện thoại để bàn rộng hơn.`}</p>`;
