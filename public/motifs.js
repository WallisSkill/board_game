// Small pictures that the things to wear are made of (wear-art.js, win-fx.js): frames carry them on their corners, cards on
// their backs, cloths in their weave, and victory effects throw them about. Each is drawn round 0,0 and reaches about 30
// in every direction, in three colours: a the body, b what shines on it, c the lines.
export const ring = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${((i * 360) / n).toFixed(1)})">${typeof f === 'string' ? f : f(i)}</g>`).join('');
export const star = (n, r, q, turn = -90) => Array.from({ length: n * 2 }, (_, i) => { const t = ((turn + (i * 180) / n) * Math.PI) / 180, d = i % 2 ? q : r; return `${(Math.cos(t) * d).toFixed(1)},${(Math.sin(t) * d).toFixed(1)}`; }).join(' ');
const poly = (pts, fill, more = '') => `<polygon points="${pts}" fill="${fill}" ${more}/>`;
const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const L = (d, stroke, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const O = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const both = (s) => `${s}<g transform="scale(-1 1)">${s}</g>`; // the same on the other side
const HEART = 'M0 27C-34 4-31-24-13-24-4-24 0-17 0-12 0-17 4-24 13-24 31-24 34 4 0 27z';

export const MOTIFS = {
  star: (a, b) => poly(star(5, 30, 13), a) + poly(star(5, 17, 7), b),
  spark: (a, b) => poly(star(4, 31, 6), a) + poly(star(4, 14, 4, -45), b),
  badge: (a, b, c) => poly(star(6, 28, 15), a, `stroke="${c}" stroke-width="1.5"`) + ring(6, O(0, -28, 4, a)) + O(0, 0, 9, b, `stroke="${c}" stroke-width="2"`),
  sun: (a, b) => ring(12, (i) => P(i % 2 ? 'M-3-16h6L0-25z' : 'M-4-16h8L0-31z', a)) + O(0, 0, 14, a) + O(0, 0, 9, b),
  moon: (a, b) => P('M8-29A29 29 0 1 0 29 11 23 23 0 0 1 8-29z', a) + O(-9, 4, 3.5, b) + O(-2, 15, 2.5, b) + poly(star(4, 7, 1.8), b, 'transform="translate(17 -13)"'),
  cloud: (a, b) => P('M-18 18a12 12 0 0 1-2-24 17 17 0 0 1 32-4 14 14 0 0 1 8 28z', a) + L('M-14 8a8 8 0 0 1 8-8M2-6a9 9 0 0 1 9 5', b, 2.5),
  bolt: (a, b, c) => P('M8-32L-20 5h15L-10 32 21-7H5z', a, `stroke="${b}" stroke-width="2" stroke-linejoin="round"`),
  snow: (a, b) => ring(6, L('M0 0V-29M-7-24l7 7 7-7M-5-13l5 5 5-5', a, 3)) + O(0, 0, 4, b),
  drop: (a, b) => P('M0-31C15-10 21 0 21 10a21 21 0 0 1-42 0C-21 0-15-10 0-31z', a) + L('M-12 11a12 12 0 0 0 9 11', b, 3.5),
  flame: (a, b) => P('M3-32C6-16 24-8 22 12 20 26 10 31 0 31S-21 25-22 10C-22 0-16-6-13-14c3 6 6 8 9 9C-6-16-3-26 3-32z', a) + P('M0 31c-9 0-13-8-10-16 2 3 4 4 6 4 0-7 3-11 7-14 0 7 8 10 8 17 0 6-5 9-11 9z', b),
  wave: (a, b) => [28, 20, 12].map((r, i) => `<path d="M${-r} 14a${r} ${r} 0 0 1 ${2 * r} 0" fill="none" stroke="${i % 2 ? b : a}" stroke-width="5"/>`).join('') + P('M-4 14a4 4 0 0 1 8 0z', a),
  leaf: (a, b) => P('M-25 27C-30-6-8-28 28-28 29 8 8 28-15 21z', a) + L('M-25 27C-12 8 2-6 18-18M-10 10l-2-14M-1 1l14 1M4-5l-1-11', b, 2),
  clover: (a, b) => L('M0 4c2 12 6 18 12 25', a, 4) + ring(4, `<g transform="translate(0 -14) scale(.5)">${P(HEART, a)}${L('M0 20V-4', b, 3)}</g>`),
  blossom: (a, b) => ring(5, P('M0-3C-17-9-15-27-6-29L0-24 6-29C15-27 17-9 0-3z', a)) + O(0, 0, 6, b) + ring(5, O(0, -11, 1.6, b)),
  rose: (a, b, c) => P('M4 14c8-6 18-4 22 4-8 6-17 5-22-4zM-5 15c-8-5-17-2-20 6 8 5 16 3 20-6z', c) + ring(5, P('M0 0C-17-5-17-24 0-27 17-24 17-5 0 0z', a, `stroke="${b}" stroke-width="1.5"`)) + ring(3, P('M0 1C-9-3-9-13 0-14 9-13 9-3 0 1z', a, `stroke="${b}" stroke-width="1.5"`)),
  lotus: (a, b) => [-62, 62, -34, 34, 0].map((r, i) => `<g transform="translate(0 20) rotate(${r})">${P('M0 0C-12-14-9-34 0-44 9-34 12-14 0 0z', i > 3 ? b : a, `stroke="${b}" stroke-width="1.2"`)}</g>`).join('') + L('M-26 24q26 9 52 0', a, 3),
  tulip: (a, b, c) => L('M0 0v30M0 28C-4 14-14 12-20 12-18 22-10 28 0 28zM0 28C4 16 12 13 18 14 17 23 10 28 0 28z', c, 3) + P('M-16-26l8 9 8-13 8 13 8-9c4 18-2 30-16 30S-20-8-16-26z', a) + L('M-7-15C-8-6-5 0 0 3 5 0 8-6 7-15', b, 2),
  cactus: (a, b) => L('M0 29V-20M-20-8v5q0 11 12 11h8M20-15v7q0 11-12 11H0', a, 12) + L('M0 25V-18M-20-7v3M20-14v4', b, 1.6, 'stroke-dasharray="2 5"') + O(0, -27, 4.5, b),
  mushroom: (a, b) => P('M-8 2h16l3 22q0 6-11 6t-11-6z', b) + P('M-30 4C-30-18-15-29 0-29S30-18 30 4q-30 8-60 0z', a) + O(-13, -10, 5, b) + O(6, -17, 4.5, b) + O(17, -5, 4, b) + O(-1, -2, 3, b),
  heart: (a, b) => P(HEART, a) + L('M-21-6c0-6 3-10 8-11', b, 4),
  gem: (a, b, c) => P('M0 30L-30-8l13-17h34L30-8z', a) + P('M-10-8L-17-25H17L10-8z', b, 'opacity=".8"') + L('M-30-8h60M-10-8L0 30 10-8M-17-25l7 17M17-25l-7 17', c, 1.5),
  crown: (a, b, c) => P('M-24 16l-6-34L-14-7 0-28 14-7l16-11-6 34z', a, `stroke="${c}" stroke-width="1.5" stroke-linejoin="round"`) + P('M-24 19h48v8h-48z', a) + O(-30, -20, 4, b) + O(0, -29, 4.5, b) + O(30, -20, 4, b) + O(-12, 8, 3, b) + O(0, 7, 3.8, b) + O(12, 8, 3, b),
  coin: (a, b, c) => O(0, 0, 29, a, `stroke="${c}" stroke-width="2"`) + O(0, 0, 22, 'none', `stroke="${c}" stroke-width="2"`) + poly(star(5, 15, 6.5), b),
  jewel: (a, b, c) => O(0, 10, 18, 'none', `stroke="${a}" stroke-width="6"`) + P('M0-5L-12-20l5-9H7l5 9z', b, `stroke="${c}" stroke-width="1.5" stroke-linejoin="round"`) + L('M-12-20h24', c, 1.5),
  key: (a, b) => O(0, -17, 11, 'none', `stroke="${a}" stroke-width="6"`) + O(0, -17, 4, b) + L('M0-5v33M0 27h11M0 17h8', a, 6, 'style="stroke-linecap:butt"'),
  sword: (a, b, c) => `<g transform="rotate(45)">${P('M-5 10V-26L0-34l5 8v36z', b, `stroke="${c}" stroke-width="1"`)}${L('M0-26V8', c, 1.5)}${P('M-15 9h30v6h-30zM-3 15h6v14h-6z', a)}${O(0, 31, 5, a)}</g>`,
  blades: (a, b, c) => both(`<g transform="rotate(40)">${P('M-4 10V-27L0-34l4 7v37z', b, `stroke="${c}" stroke-width="1"`)}${P('M-12 9h24v5h-24zM-3 14h6v11h-6z', a)}${O(0, 27, 4, a)}</g>`),
  shield: (a, b, c) => P('M0-30l26 9v15C26 12 14 25 0 31-14 25-26 12-26-6v-15z', a, `stroke="${b}" stroke-width="3"`) + P('M0-22v44C10 17 18 8 18-5v-11z', b, 'opacity=".45"') + poly(star(5, 10, 4.5), c),
  wings: (a, b) => both(P('M2 14C10-2 20-18 32-22 33-14 31-9 27-5 29-3 28 2 23 5 24 8 21 12 16 13 11 19 6 20 2 14z', a) + L('M6 11C13 1 20-8 28-15M9 14c6-5 11-9 17-12', b, 1.6)) + O(0, 14, 5, b),
  feather: (a, b) => P('M-22 29C-30-4-4-30 25-31 30 0 10 24-14 22z', a) + L('M-27 31C-12 10 4-8 21-26', b, 2.4) + L('M-12 13l-6-9M-3 3L-9-7M6-6L1-17M-6 14l12 1M4 3l12-1M12-7l9-3', b, 1.4),
  eye: (a, b, c) => P('M-31 0C-18-19 18-19 31 0 18 19-18 19-31 0z', b, `stroke="${a}" stroke-width="3"`) + O(0, 0, 12, a) + O(0, 0, 6, c) + O(-4, -4, 2.5, b) + L('M0-20v-9M-14-17l-5-7M14-17l5-7', a, 3),
  skull: (a, b, c) => P('M0-29C-18-29-27-16-26-2c0 8 4 12 10 14v9q0 7 7 7H9q7 0 7-7v-9C22 10 26 6 26-2 27-16 18-29 0-29z', a) + P('M-17-3a7 7 0 1 1 14 0q0 7-8 7-6-1-6-7zM3-3a7 7 0 1 1 14 0q0 6-6 7-8 0-8-7zM0 6l4 7h-8z', c) + L('M-5 19v7M0 19v7M5 19v7', c, 2),
  bull: (a, b, c) => P('M-11-13C-28-11-38-18-40-32c7 7 16 9 29 7h22c13 2 22 0 29-7-2 14-12 21-29 19l4 11-8 10-4 20-3 4-3-4-4-20-8-10z', a, `transform="scale(.8)" stroke="${c}" stroke-width="2" stroke-linejoin="round"`) + P('M-9-5l6 3-4 5zM9-5L3-2l4 5z', c),
  shoe: (a, b, c) => P('M-27-25c-9 28 0 53 27 55 27-2 36-27 27-55l-12 3c6 22 1 37-15 39-16-2-21-17-15-39z', a, `stroke="${c}" stroke-width="1.5" stroke-linejoin="round"`) + both(O(22, -8, 2.4, b) + O(21, 6, 2.4, b) + O(13, 18, 2.4, b)),
  hat: (a, b, c) => P('M-17 8C-19-12-13-26-6-22q6 5 12 0c7-4 13 10 11 30z', a) + P('M-18 2q18 7 36 0v7q-18 7-36 0z', c) + P('M-32 4c5 10 12 8 32 8s27 2 32-8c2 14-12 21-32 21S-34 18-32 4z', a) + L('M-27 14q27 12 54 0', b, 2),
  wheel: (a, b) => ring(8, L('M0 0V-24', a, 3.5)) + O(0, 0, 25, 'none', `stroke="${a}" stroke-width="6"`) + O(0, 0, 7, b, `stroke="${a}" stroke-width="3"`) + ring(8, O(0, -25, 1.6, b)),
  dynamite: (a, b, c) => [-12, 0, 12].map((x) => `<rect x="${x - 5.5}" y="-12" width="11" height="42" rx="3" fill="${a}"/><rect x="${x - 3.5}" y="-9" width="2.5" height="36" rx="1" fill="${b}" opacity=".5"/>`).join('') + P('M-19 3h38v9h-38z', c) + L('M0-12c0-8 9-6 10-14', c, 2.5) + poly(star(8, 8, 3.5), b, 'transform="translate(11 -27)"'),
  paw: (a) => P('M0 2c10 0 19 8 19 17 0 8-8 10-19 10s-19-2-19-10C-19 10-10 2 0 2z', a) + both(`<ellipse cx="-22" cy="-5" rx="6.5" ry="9.5" transform="rotate(-24 -22 -5)" fill="${a}"/><ellipse cx="-9" cy="-18" rx="6.5" ry="10" fill="${a}"/>`),
  cat: (a, b, c) => P('M-25-28l15 9q10-3 20 0l15-9c3 14 4 24 1 34-3 13-13 21-26 21s-23-8-26-21c-3-10-2-20 1-34z', a) + both(P('M-15-2q5-7 10 0-5 6-10 0z', b)) + P('M-3 9h6l-3 4z', b) + L('M0 13q-5 6-9 2M0 13q5 6 9 2', c, 1.8) + both(L('M14 9l14-3M14 13l13 3', b, 1.5)),
  yarn: (a, b) => O(-2, -2, 25, a) + L('M-25-11C-10-22 8-22 22-11M-27 0C-12-12 10-12 23 0M-25 10C-12 0 8 0 21 10', b, 2.4) + L('M-13-24C-5-8-5 8-13 20M0-27C8-10 8 8 0 23', b, 2.4) + L('M17 17c12 5 15 14 3 14S-4 26-18 30', a, 3.5),
  fish: (a, b, c) => P('M14 0c7-9 12-13 18-14-3 9-3 19 0 28-6-1-11-5-18-14z', a) + P('M-31 0C-20-18 4-20 18 0 4 20-20 18-31 0z', a) + O(-18, -4, 3.5, c) + L('M-9-10q6 10 0 20M0-9q5 9 0 18M8-6q3 6 0 12', b, 2),
  bell: (a, b, c) => P('M0-28c-14 0-17 12-18 26-1 9-5 11-9 16h54c-4-5-8-7-9-16C17-16 14-28 0-28z', a) + O(0, 21, 7, c) + O(0, -29, 4, a) + L('M-10-4c0-9 3-14 8-16', b, 3) + L('M-24 14h48', b, 2.5),
  bomb: (a, b, c) => O(-3, 7, 23, a) + P('M4-20h13v9H4z', a, 'transform="rotate(25 10 -15)"') + L('M15-17c4-9 10-7 12-2', c, 3) + poly(star(8, 9, 4), b, 'transform="translate(26 -22)"') + L('M-18 4a15 15 0 0 1 9-11', b, 4),
  mask: (a, b, c) => P('M-31-6C-22-16-9-15 0-8 9-15 22-16 31-6 31 11 19 19 9 14 4 12 3 7 0 7s-4 5-9 7C-19 19-31 11-31-6z', a, `stroke="${c}" stroke-width="1.5"`) + both(P('M-24-2c5-5 13-5 17 1-5 6-13 6-17-1z', c)) + P('M0-8C-4-20 1-28 0-34 8-28 8-18 0-8zM-5-11c-10-6-12-14-17-19 12 1 18 9 17 19zM5-11c10-6 12-14 17-19C10-29 4-21 5-11z', b),
  chalice: (a, b, c) => P('M-18-27h36c0 20-6 29-15 31v14q11 2 12 9h-30q1-7 12-9V4C-12 2-18-7-18-27z', a) + P('M-14-21h28q-1 7-3 11h-22q-2-4-3-11z', b) + L('M-19-27h38', b, 3) + O(0, 11, 4, c),
  hourglass: (a, b, c) => P('M-17-22h34C17-6 5-4 5 0s12 6 12 22h-34C-17 6-5 4-5 0s-12-6-12-22z', b, 'opacity=".5"') + P('M-11-10h22L1 0v9l11 13h-24L-1 9V0z', a) + P('M-21-30h42v7h-42zM-21 23h42v7h-42z', c),
  candle: (a, b, c) => P('M-9-4h18v33H-9z', b) + P('M-9-4c5 8 6-2 9 8 2 6 4-3 9-8z', a) + L('M0-4v-5', c, 2.5) + P('M0-33C8-22 8-9 0-8-8-9-8-22 0-33z', a) + P('M0-21c3 5 3 10 0 11-3-1-3-6 0-11z', b) + P('M-17 27h34v4h-34z', a),
  dice: (a, b, c) => `<g transform="rotate(-12)"><rect x="-24" y="-24" width="48" height="48" rx="10" fill="${a}" stroke="${c}" stroke-width="2"/>${[[-12, -12], [12, 12], [0, 0], [12, -12], [-12, 12]].map(([x, y]) => O(x, y, 5, b)).join('')}</g>`,
  note: (a, b) => L('M-9 18v-38l27-7v36', a, 5) + P('M-11-22l31-8v11l-31 8z', a) + `<ellipse cx="-16" cy="20" rx="10" ry="8" fill="${a}" transform="rotate(-18 -16 20)"/><ellipse cx="11" cy="11" rx="10" ry="8" fill="${a}" transform="rotate(-18 11 11)"/>` + L('M-20 17q3-4 7-3M7 8q3-4 7-3', b, 2),
  rocket: (a, b, c) => `<g transform="rotate(40)">${P('M-9 12l-11 12V8l9-10zM9 12l11 12V8L11-2z', b)}${P('M0-33c12 10 14 26 10 46h-20C-14-7-12-23 0-33z', a)}${O(0, -9, 5.5, b, `stroke="${c}" stroke-width="2"`)}${P('M-7 16h14L0 33z', c)}</g>`,
  balloon: (a, b, c) => P('M0-31c15 0 21 12 20 22C18 5 8 14 0 16-8 14-18 5-20-9-21-19-15-31 0-31z', a) + P('M-4 20L0 15l4 5z', a) + L('M-11-12c0-7 3-11 8-12', b, 4) + L('M0 20c-5 4 5 7 0 12', c, 1.8),
  candy: (a, b) => P('M-3 10h6v22h-6z', b) + O(0, -8, 22, b) + `<g transform="translate(0 -8)">${ring(6, P('M0 0C8-5 13-12 8-20.5A22 22 0 0 0-3-21.8C3-15 3-7 0 0z', a))}</g>` + O(0, -8, 22, 'none', `stroke="${a}" stroke-width="2"`),
  pinwheel: (a, b, c) => ring(4, P('M0 0C-4-16 6-28 24-28 22-14 12-6 0 0z', a) + P('M0 0C-1-13 4-22 12-25 12-13 8-5 0 0z', b)) + O(0, 0, 4, c),
  butterfly: (a, b, c) => both(P('M2-2C6-22 20-30 30-25 33-10 22 2 2 3zM2 3c14-1 23 4 22 14C20 27 8 24 2 8z', a) + P('M9-8c4-8 10-12 15-11 0 7-6 12-15 11zM9 8c6 0 9 3 9 7-5 1-9-2-9-7z', b)) + P('M0-13c3 0 3 32 0 35-3-3-3-35 0-35z', c) + both(L('M1-13C3-20 7-23 10-25', c, 1.6)),
  swallow: (a, b) => P('M-31-13C-18-17-9-12-4-5 4-18 17-27 32-27 24-19 18-9 13 0c6 2 11 7 13 15-8-4-14-5-20-4C-1 22-14 27-25 25c6-5 10-11 12-18C-16-1-22-8-31-13z', a) + L('M-4-5C1 2 6 5 13 5', b, 2),
  phoenix: (a, b, c) => both(Array.from({ length: 7 }, (_, i) => `<g transform="translate(3 -2) rotate(${22 + i * 14})">${P(`M0 0C-5-9-4-${22 - i} 0-${33 - i * 2.6} 4-${22 - i} 5-9 0 0z`, i % 2 ? b : a, `stroke="${c}" stroke-width=".6"`)}</g>`).reverse().join('')) + both(`<g transform="translate(0 8) rotate(28)">${P('M0 0C-4 8-3 15 0 22 3 15 4 8 0 0z', a, `stroke="${c}" stroke-width=".6"`)}${O(0, 18, 2.6, b)}</g>`) + `<g transform="translate(0 8)">${P('M0 0C-4 9-4 17 0 25 4 17 4 9 0 0z', a, `stroke="${c}" stroke-width=".6"`)}${O(0, 20, 3, b)}${O(0, 20, 1.3, c)}</g>` + P('M0-22C7-21 7-14 5-10 9-3 7 8 0 14-7 8-9-3-5-10-7-14-7-21 0-22z', a, `stroke="${c}" stroke-width=".7"`) + P('M0-6C4-2 4 5 0 10-4 5-4-2 0-6z', b) + P('M-1-21C-3-27-1-31 3-33 2-29 3-27 5-26 3-24 3-22 2-20zM-2-20C-7-23-9-27-8-31-5-28-3-26 0-24z', b) + P('M4-18l7 2-7 2z', b) + O(1.5, -17, 1.2, c),
  bat: (a, b) => both(P('M0-6l5-7 2 6C13-18 22-21 32-19 27-11 28-3 30 5 24 1 19 2 16 8 12 3 6 4 0 15z', a)) + both(O(2.6, -3, 1.5, b)),
  koi: (a, b, c) => `<g transform="rotate(-35)">${P('M0-31c11 6 13 20 8 32C6 9 8 14 16 27 8 26 3 23 0 18-3 23-8 26-16 27-8 14-6 9-8 1-13-11-11-25 0-31z', a)}${P('M9-12l13 5-12 5zM-9-12l-13 5 12 5z', b)}${P('M-5-19q5-4 9 1-2 7-9-1zM-3-4q6-3 7 4-5 6-7-4z', b)}${O(-5, -24, 1.8, c)}${O(5, -24, 1.8, c)}</g>`,
  planet: (a, b) => O(0, 0, 18, a) + P('M-17-5q17 7 34 0v5q-17 7-34 0z', b, 'opacity=".55"') + `<ellipse rx="31" ry="9" fill="none" stroke="${b}" stroke-width="3.5" transform="rotate(-20)" stroke-dasharray="62 24" stroke-dashoffset="-2"/>`,
  lantern: (a, b) => L('M0-32v8M0 18v13', b, 2.5) + `<ellipse cy="-3" rx="24" ry="19" fill="${a}"/><ellipse cy="-3" rx="13" ry="19" fill="none" stroke="${b}" stroke-width="1.6"/>` + L('M0-22v38', b, 1.6) + P('M-11-25h22v5h-22zM-11 14h22v5h-22z', b) + L('M-4 19v10M4 19v10', b, 2),
  anchor: (a, b) => O(0, -23, 6, 'none', `stroke="${a}" stroke-width="4"`) + L('M0-17v45M-12-9h24M-25 6c0 14 11 22 25 22S25 20 25 6', a, 5) + P('M-32 12l7-14 8 13zM32 12L25-2l-8 13z', a) + O(0, -9, 3, b),
  shell: (a, b) => P('M0 24L-10 28-8 20C-25 14-32-2-27-15-15-31 15-31 27-15 32-2 25 14 8 20l2 8z', a) + L('M0 21V-25M-4 20L-15-21M4 20l11-41M-7 18L-26-9M7 18L26-9', b, 2),
  cherry: (a, b, c) => L('M-11 10C-9-8 0-20 12-28 14-12 14-4 13 6', c, 3) + P('M12-28C22-32 30-26 31-17 21-14 14-19 12-28z', c) + O(-13, 17, 12, a) + O(13, 14, 12, a) + O(-17, 13, 3, b) + O(9, 10, 3, b),
  fan: (a, b) => `<g transform="translate(0 22)">${[-66, -44, -22, 0, 22, 44, 66].map((r, i) => `<g transform="rotate(${r})">${P('M0 0L-9-46Q0-52 9-46z', i % 2 ? b : a)}</g>`).join('')}${O(0, 0, 5, b)}</g>`,
  compass: (a, b, c) => O(0, 0, 29, 'none', `stroke="${a}" stroke-width="3"`) + poly(star(4, 27, 6), a) + poly(star(4, 17, 5, -45), b) + O(0, 0, 4, c),
  spade: (a, b) => P('M0-30C6-18 27-8 27 7 27 19 11 22 3 13 4 21 7 26 12 29h-24c5-3 8-8 9-16-8 9-24 6-24-6C-27-8-6-18 0-30z', a) + L('M-18 6c1-6 6-10 11-14', b, 3),
  king: (a, b, c) => P('M-3-33h6v5h5v6H3v5h-6v-5h-5v-6h5z', b) + P('M-11-2C-27-14-13-25 0-16c13-9 27 2 11 14l3 18h-28z', a) + P('M-19 16h38v6h-38zM-22 23h44v7h-44z', a) + L('M-8 4h16M-9 10H9', c, 2),
  peacock: (a, b, c) => P('M0-31c19 2 23 23 12 37C7 13 3 20 0 32-3 20-7 13-12 6-23-8-19-29 0-31z', a) + `<ellipse cy="-10" rx="12" ry="14" fill="${b}"/><ellipse cy="-8" rx="7.5" ry="9" fill="${c}"/><circle cy="-6" r="3.5" fill="${a}"/>`,
  rune: (a, b) => O(0, 0, 29, 'none', `stroke="${a}" stroke-width="2.5"`) + poly(star(3, 28, 14), 'none', `stroke="${a}" stroke-width="2.5"`) + poly(star(3, 28, 14, 90), 'none', `stroke="${b}" stroke-width="2.5"`) + O(0, 0, 6, b),
  dragon: (a, b, c) => {
    // A long body rolled up, thickening from the tail in the middle to the head on top.
    const N = 64, part = [[], []], at = (t) => { const r = 3 + 18 * t, d = ((80 + 550 * t) * Math.PI) / 180; return [Math.cos(d), Math.sin(d), r, 0.9 + 4.4 * t ** 0.6]; };
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), [x, y, r, w] = at(t), f = (v) => v.toFixed(1), turn = f(170 + 550 * t);
      if (i % 4 === 2) part[0].push(`<path d="M${f(-w * 0.5)} 0L0 ${f(-w * 1.15 - 1.4)} ${f(w * 0.8)} 0z" transform="translate(${f(x * (r + w * 0.7))} ${f(y * (r + w * 0.7))}) rotate(${turn})" fill="${b}"/>`);
      part[1].push(O(f(x * r), f(y * r), f(w), a, `stroke="${c}" stroke-width=".5" stroke-opacity=".55"`), O(f(x * (r - w * 0.5)), f(y * (r - w * 0.5)), f(w * 0.4), b));
    }
    const leg = (t) => { const [x, y, r] = at(t); return `<g transform="translate(${(x * (r + 3)).toFixed(1)} ${(y * (r + 3)).toFixed(1)}) rotate(${(170 + 550 * t).toFixed(0)})">${P('M-2 1C-4-3-2-5 1-5l4-3-1 4 4-1-3 3 3 2H2z', a, `stroke="${c}" stroke-width=".5"`)}</g>`; };
    const head = P('M-3 3C-12 6-17 3-20-3-14-2-12-4-9-6-14-8-16-11-17-15-11-13-7-12-4-9z', b) + L('M-1-6C-6-12-12-14-18-13M-8-11l-4-6M2-7C0-13-4-17-9-20M-2-14l0-6', b, 1.8) + P('M-6-6C-1-10 6-9 10-5l8 1q4 1 4 4l-5 2 2 3-5 0C9 8 2 9-4 5z', a, `stroke="${c}" stroke-width=".8"`) + P('M9 2l9-1-2 3-7 1z', c) + P('M11 1l1.5 2.5L14 1zM15 1l1 2 1.200-2z', '#fff') + O(4, -3.5, 2, '#fff') + O(4.6, -3.5, 1, c) + O(19, -2, 0.9, c) + L('M19-4C24-9 28-8 31-12M18 4c4 4 8 3 11 7', b, 1.2);
    return `<g transform="translate(-3 8) scale(.94)">${part[0].join('')}${leg(0.5)}${leg(0.8)}${part[1].join('')}<g transform="translate(1 -21) rotate(-6)">${head}</g></g>`;
  },
  tiger: (a, b, c) => O(-20, -19, 8, a) + O(20, -19, 8, a) + P('M0-27C-20-27-28-12-27 2-26 18-14 28 0 28S26 18 27 2C28-12 20-27 0-27z', a) + P('M-4-26h8l-4 13zM-15-23l5 1-1 8zM15-23l-5 1 1 8zM-27-3l11 2-10 4zM27-3L16-1l10 4zM-25 9l11-1-8 6zM25 9L14 8l8 6z', c) + both(O(-10, -2, 4, b) + O(-10, -2, 2, c)) + `<ellipse cy="13" rx="11" ry="8" fill="${b}"/>` + P('M-4 8h8l-4 5z', c) + L('M0 13v4M0 17q-4 3-7 1M0 17q4 3 7 1', c, 1.6),
};
// One of them, ready to stand anywhere: [name, body, shine, lines].
export const motif = ([name, a, b = '#fff', c = '#2a1020']) => MOTIFS[name](a, b, c);
