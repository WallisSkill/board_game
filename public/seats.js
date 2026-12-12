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
export const handRoom = (cw) => (side.matches ? { cw: Math.min(78, innerHeight * 0.25), room: innerWidth - 2 * Math.max(170, sideGap() + 160) } : { cw, room: Math.min(innerWidth, 1100) - 32 });
export const turnHint = () => `<p class="turnhint">${t`Quay ngang điện thoại để bàn rộng hơn.`}</p>`;
