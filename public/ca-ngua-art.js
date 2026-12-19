// Cá Ngựa pictures. The board is 15 by 15 squares, drawn here; riders, squares, cards and grounds are painted
// (art/ca-ngua, art/nhan-vat; tools/art/pack_ngua.py, pack_figures.py), and the drawings stand in for them until they have arrived (pics.js).
import { loc } from './i18n.js';
import { CN_IMG } from './art/ca-ngua/manifest.js';
import { FIG_IMG } from './art/nhan-vat/manifest.js';
import { cube } from './table3d.js';
import { painted } from './pics.js';
import { FIELDS, TRICKS } from './ca-ngua-cards.js';

// The four stables, clockwise from the one whose gate is at the top.
export const SIDES = loc([
  { k: 'do', n: 'Đỏ', c: '#d23b2a', d: '#8c1d14', l: '#f7c9b8' },
  { k: 'cham', n: 'Chàm', c: '#2c67c4', d: '#173c7c', l: '#c5d8f6' },
  { k: 'vang', n: 'Vàng', c: '#e6a313', d: '#946205', l: '#fae3a6' },
  { k: 'luc', n: 'Lục', c: '#2d9455', d: '#135a30', l: '#c3e6c9' },
], ['n']);

// Where things are, in squares from the left and the top, seen with the stable q (0 the one at the top, clockwise).
const turned = ([r, c], q) => { for (; q > 0; q--) [r, c] = [c, 14 - r]; return [r, c]; };
const mid = ([r, c]) => ({ x: c + 0.5, y: r + 0.5 });
// A quarter of the track: down beside the stairs, out to the edge, and the gate of the next stable.
const QUARTER = [...Array.from({ length: 7 }, (_, r) => [r, 8]), ...Array.from({ length: 6 }, (_, i) => [6, 9 + i]), [7, 14]];
export const cellAt = (q, at) => (at > 55 ? mid(turned([at - 55, 7], q)) : mid(turned(QUARTER[at % 14], (q + Math.floor(at / 14)) % 4)));
// The corner of a stable (its yard is 6 by 6 squares) and the four stalls in it, the far two a little to the side, so that
// nobody's number is hidden.
export const yardAt = (q) => [{ x: 9, y: 0 }, { x: 9, y: 9 }, { x: 0, y: 9 }, { x: 0, y: 0 }][q];
export const stallAt = (q, k) => ({ x: yardAt(q).x + (k % 2 ? 4.15 : 1.85) + (k < 2 ? 0.3 : -0.3), y: yardAt(q).y + (k < 2 ? 2.5 : 4.65) });

/* ---------- Pieces ---------- */
// Each rider has a number on a plate at the foot, so that the buttons can name it. The picture looks to the left; --f:-1 turns it.
const plate = (n) => (n === '' ? '' : `<circle class="hn" cx="26" cy="50.6" r="6.6"/><text x="26" y="54" text-anchor="middle">${n}</text>`);
const ridden = (c, n, cls, src) => `<svg class="cn-horse cn${c} ${cls}" viewBox="0 0 52 57" aria-hidden="true"><image href="${src}" width="52" height="57"/>${plate(n)}</svg>`;
// skin: the picture of a rider they have bought (figures.js).
export const horse = (c, n = '', cls = '', skin = null) => (skin ? ridden(c, n, cls, skin) : painted(FIG_IMG.rider[c]) ? ridden(c, n, cls, FIG_IMG.rider[c]) : drawn(c, n, cls));
const drawn = (c, n, cls) => `<svg class="cn-horse cn${c} ${cls}" viewBox="0 0 48 56" aria-hidden="true"><ellipse cx="24" cy="50" rx="18" ry="5" fill="rgba(30,15,5,.35)"/><path class="ho" d="M9 49c-1-4 1-7 5-8 0-7 2-11 6-15-4 1-7 4-10 3-4-1-5-6-2-9l9-11c1-3 2-6 4-7l3 4c10 2 16 10 16 21 0 5-1 9-2 14 4 1 6 4 5 8z"/><path class="hm" d="M24 6c10 2 16 10 16 21 0 5-1 9-2 14h-7c3-5 4-11 2-17-2-7-5-10-9-18z"/><path class="hl" d="M15 41c0-6 2-10 5-14 3 1 6 0 8-2-3 5-5 9-5 16z"/><circle cx="18.5" cy="16" r="2.1" fill="#24120a"/><circle cx="18" cy="15.4" r=".7" fill="#fff"/><path d="M9.5 24.5l2-.8" stroke="#24120a" stroke-width="1.6" stroke-linecap="round"/><path class="hb" d="M9 49c-1-4 1-7 5-8h24c4 1 6 4 5 8z"/>${n === '' ? '' : `<text x="26" y="48.4" text-anchor="middle">${n}</text>`}</svg>`;
// A die shows as many pips as data-n says; the pips are drawn by the style sheet.
export const die = (n, cls = '', attrs = '') => `<span class="cn-die ${cls}" data-n="${n}" ${attrs}>${'<i></i>'.repeat(7)}</span>`;
const side = (n) => `<b class="cn-die" data-n="${n}">${'<i></i>'.repeat(7)}</b>`;
export const block = (n, attrs = '', style = '') => cube(side, n, attrs, style);

/* ---------- Special squares and trick cards ---------- */
// Each in a box of 100 by 100, and still clear at fourteen pixels.
const FIELD = {
  gio: '<path d="M14 60c0-26 20-42 42-40 18 2 30 15 28 31-2 15-15 24-28 21-11-2-17-12-14-21 3-8 12-11 18-7" fill="none" stroke="#2b7fa8" stroke-width="11" stroke-linecap="round"/>',
  mua: '<path d="M14 40h72v46H14z" fill="#b5399a"/><path d="M8 26h84v18H8z" fill="#8c2276"/><path d="M42 26h16v60H42z" fill="#ffd75e"/><path d="M50 26C30 26 26 8 36 8c8 0 14 10 14 18 0-8 6-18 14-18 10 0 6 18-14 18z" fill="#ffd75e"/>',
  co: '<path d="M50 90C46 60 48 34 54 8c10 26 10 54 4 82zM38 90C22 72 14 52 14 28c20 14 30 36 32 62zM64 90c2-24 10-42 24-54 2 24-4 42-14 54z" fill="#2f9a3f"/>',
  dinh: '<path d="M50 8c8 12 24 20 44 24l-8 12H14L6 32C26 28 42 20 50 8z" fill="#b8321f"/><path d="M18 48h64v8H18z" fill="#7a1d10"/><path d="M22 56h10v30H22zM45 56h10v30H45zM68 56h10v30H68z" fill="#a0692c"/><path d="M14 84h72v9H14z" fill="#6b4a2a"/>',
  bun: '<path d="M10 62c-6-16 10-22 20-20 2-16 26-20 32-6 12-8 30 2 24 16 12 6 6 26-8 24-6 14-26 14-32 4-12 8-34 0-36-18z" fill="#6e4524"/><ellipse cx="42" cy="56" rx="12" ry="5" fill="#9a6a3c"/><circle cx="68" cy="64" r="5" fill="#9a6a3c"/>',
};
export const fieldIcon = (k) => (painted(CN_IMG.field[k]) ? `<img class="cn-fi" src="${CN_IMG.field[k]}" alt="" draggable="false">` : `<svg class="cn-fi" viewBox="0 0 100 100" aria-hidden="true">${FIELD[k]}</svg>`);
const TRICK = {
  so: '<rect x="22" y="30" width="50" height="50" rx="10" fill="#fff" stroke="#3a1d0c" stroke-width="4" transform="rotate(-10 47 55)"/><g fill="#c22a1c"><circle cx="36" cy="45" r="5"/><circle cx="58" cy="41" r="5"/><circle cx="47" cy="55" r="5"/><circle cx="38" cy="69" r="5"/><circle cx="60" cy="65" r="5"/></g><path d="M80 10l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#e8a413"/>',
  lai: '<path d="M78 40A32 32 0 0 0 22 38M22 62a32 32 0 0 0 56 2" fill="none" stroke="#2c67c4" stroke-width="9" stroke-linecap="round"/><path d="M10 26l10 20 20-10zM90 76L80 56 60 66z" fill="#2c67c4"/><circle cx="50" cy="51" r="8" fill="#c22a1c"/>',
  phi: '<path d="M6 34h26M2 52h24M8 70h26" stroke="#c98a3a" stroke-width="6" stroke-linecap="round"/><path d="M40 88c0-14 3-21 10-28-7 2-13 6-18 4-6-2-7-9-3-14l17-20c2-6 4-11 7-13l6 8c18 4 29 18 29 37 0 10-2 17-4 26z" fill="#d23b2a" stroke="#3a1d0c" stroke-width="4"/><circle cx="51" cy="38" r="3.4" fill="#1c0d05"/>',
  bua: '<path d="M50 6l34 12v28c0 22-14 38-34 48C30 84 16 68 16 46V18z" fill="#e8b21a" stroke="#7a4a05" stroke-width="4"/><path d="M50 24v46M34 36h32M38 54h24" stroke="#b5271a" stroke-width="7" stroke-linecap="round"/>',
  day: '<ellipse cx="56" cy="34" rx="32" ry="20" fill="none" stroke="#a36a2c" stroke-width="8"/><path d="M28 44C14 58 26 68 38 64c14-4 20 8 8 20-6 6-16 8-26 6" fill="none" stroke="#a36a2c" stroke-width="8" stroke-linecap="round"/><path d="M34 22l8 6M52 13l4 8M74 18l-3 8M86 34l-8 0" stroke="#e0b070" stroke-width="3"/>',
  doi: '<path d="M16 36h50M16 36l16-16M16 36l16 16" fill="none" stroke="#2d9455" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 66H34M84 66L68 50M84 66L68 82" fill="none" stroke="#d23b2a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
  ra: '<path d="M24 8v86" stroke="#6b4320" stroke-width="8" stroke-linecap="round"/><path d="M28 12c20-8 34 10 58 0l-8 22 8 22c-24 10-38-8-58 0z" fill="#d23b2a" stroke="#7c150d" stroke-width="3"/><path d="M52 24l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd75e"/>',
};
// For tools/art/ngua_sketches.mjs, which has them painted over.
export const SKETCH = { field: FIELD, trick: TRICK };
export const trickIcon = (c) => (painted(CN_IMG.card[c]) ? `<img src="${CN_IMG.card[c]}" alt="" draggable="false">` : `<svg viewBox="0 0 100 100" aria-hidden="true">${TRICK[c]}</svg>`);
export const cardFace = (c, attrs = '', cls = '', tag = 'button') => `<${tag} class="cn-card ${painted(CN_IMG.card[c]) ? 'paint ' : ''}${cls}" data-info="cn:trick:${c}" ${attrs} title="${TRICKS[c].n}: ${TRICKS[c].d}"><span class="pic">${trickIcon(c)}</span><b>${TRICKS[c].n}</b></${tag}>`;

/* ---------- The board ---------- */
const PAPER = '#f6e7c4', INK = '#5a3a1c';
// The special squares of this game: { k, at (of a quarter) }.
export const fieldsOf = (o) => Object.keys(FIELDS).filter((k) => (k.startsWith('mua') ? o.tricks : o.fields)).map((k) => ({ k: k.replace('2', ''), at: FIELDS[k].at }));
const TINT = { gio: '#d3eef8', mua: '#f9dcf1', co: '#dcf3c8', dinh: '#ffe3c2', bun: '#dcc4a4' };
// rot: how far the board is turned, so that your own stable is the one at the foot. o: the rules, for the special squares.
export function board(rot, o = {}) {
  const paper = painted(CN_IMG.giay), straw = painted(CN_IMG.rom);
  const special = Object.fromEntries(fieldsOf(o).map((f) => [f.at, f.k]));
  const side = (q) => SIDES[(q - rot + 8) % 4], at = (p) => `cx="${p.x * 10}" cy="${p.y * 10}"`;
  const yard = (q) => {
    const { x, y } = yardAt(q), s = side(q);
    return `<rect x="${x * 10 + 1}" y="${y * 10 + 1}" width="58" height="58" rx="6" fill="${s.c}"/><rect x="${x * 10 + 4}" y="${y * 10 + 15.5}" width="52" height="40.5" rx="4" fill="${s.l}"/>${straw ? `<svg x="${x * 10 + 4}" y="${y * 10 + 15.5}" width="52" height="40.5" viewBox="0 0 52 40.5" opacity=".5" style="mix-blend-mode:multiply"><image href="${straw}" width="52" height="52" preserveAspectRatio="xMidYMid slice" clip-path="inset(0 round 4px)"/></svg>` : ''}${[0, 1, 2, 3].map((k) => { const p = stallAt(q, k); return `<ellipse cx="${p.x * 10}" cy="${p.y * 10 + 5}" rx="8.2" ry="3.4" fill="${s.c}" opacity=".32"/>`; }).join('')}`;
  };
  const lane = (q) => {
    const s = side(q);
    return Array.from({ length: 14 }, (_, r) => {
      const p = cellAt(q, r), next = side((q + 1) % 4);
      if (r === 0) return `<circle ${at(p)} r="4.7" fill="${s.c}" stroke="#fff" stroke-width=".7"/>`;
      if (r === 13) return `<circle ${at(p)} r="4.7" fill="${next.l}" stroke="${next.c}" stroke-width="1.5"/>`;
      if (special[r]) return `<circle ${at(p)} r="4.7" fill="${TINT[special[r]]}" stroke="${INK}" stroke-width=".7"/>${painted(CN_IMG.field[special[r]]) ? `<image href="${CN_IMG.field[special[r]]}" x="${p.x * 10 - 4.35}" y="${p.y * 10 - 4.35}" width="8.7" height="8.7" clip-path="circle(50%)"/>` : `<svg x="${p.x * 10 - 3.4}" y="${p.y * 10 - 3.4}" width="6.8" height="6.8" viewBox="0 0 100 100">${FIELD[special[r]]}</svg>`}`;
      return `<circle ${at(p)} r="4.2" fill="#fffaf0" stroke="${INK}" stroke-width=".55"/>`;
    }).join('');
  };
  // An arrow from the stable onto the square its horses come out on.
  const arrow = (q) => {
    const p = cellAt(q, 0);
    return `<path transform="translate(${p.x * 10} ${p.y * 10}) rotate(${q * 90 + 90})" d="M-2.6 -1.9L2 0l-4.6 1.9z" fill="#fff"/>`;
  };
  const stairs = (q) => {
    const s = side(q);
    return Array.from({ length: 6 }, (_, i) => {
      const p = cellAt(q, 56 + i);
      return `<rect x="${p.x * 10 - 4.4}" y="${p.y * 10 - 4.4}" width="8.8" height="8.8" rx="1.6" fill="${s.c}" fill-opacity="${(0.42 + i * 0.11).toFixed(2)}" stroke="${s.d}" stroke-width=".5"/><text x="${p.x * 10}" y="${p.y * 10 + 2}" text-anchor="middle" font-size="5.6" font-weight="800" fill="#fff" stroke="${s.d}" stroke-width=".9" paint-order="stroke">${i + 1}</text>`;
    }).join('');
  };
  const all = (f) => [0, 1, 2, 3].map(f).join('');
  return `<svg class="cn-map" viewBox="0 0 150 150" aria-hidden="true"><rect width="150" height="150" rx="8" fill="${PAPER}"/>${paper ? `<image href="${paper}" width="150" height="150" clip-path="inset(0 round 8px)"/>` : ''}<path d="M61 1h28v60h60v28H89v60H61V89H1V61h60z" fill="#dcb56c" fill-opacity="${paper ? 0.38 : 0.7}"/>${all(yard)}${all(lane)}${all(arrow)}${all(stairs)}<circle cx="75" cy="75" r="4.9" fill="#fff3c9" stroke="${INK}" stroke-width=".7"/><path d="M75 71.2l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#d98a12"/></svg>`;
}

// The front page: four horses round the last bend, on folk-print paper.
// sketch: the drawing that was painted over (tools/art/ngua_sketches.mjs).
export const homeArt = (sketch = false) => {
  if (!sketch && CN_IMG.home) return `<img src="${CN_IMG.home}" alt="">`;
  const runner = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})" stroke-linejoin="round"><path d="M4 62c18-14 34-18 58-17 14 0 22-4 30-13l10-16 4-11 6 8c9 3 15 10 18 19l8 9c2 4-1 8-6 8-6 0-10-3-15-3-2 10-7 18-15 24l14 12 20-4 2 6-24 8-26-14c-12 3-24 3-34 1L38 92l10 20-7 3-16-24 14-18c-14 0-24 4-35 14 2-10 0-18 0-25z" fill="${c}" stroke="#2c170b" stroke-width="3"/><path d="M102 5c-12 8-18 18-22 30-5 8-12 11-22 11 10 4 24 2 31-5 7-8 10-20 17-28z" fill="${d}" stroke="#2c170b" stroke-width="2"/><circle cx="120" cy="22" r="2.6" fill="#1c0d05"/><path d="M60 45c4 10 4 20-2 30 10 3 20 2 27-2 3-9 2-20-3-28-7 1-14 1-22 0z" fill="#fff0c2" stroke="#2c170b" stroke-width="2"/></g>`;
  return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="cnsky" x2="0" y2="1"><stop stop-color="#f4b84a"/><stop offset=".55" stop-color="#f3dca0"/><stop offset="1" stop-color="#b9c96a"/></linearGradient></defs><path fill="url(#cnsky)" d="M0 0h400v240H0z"/><circle cx="290" cy="62" r="34" fill="#e4502f"/><path d="M0 118c50-34 92-20 130-34s70 22 120 8 96-24 150 12v60H0z" fill="#4e8a5a"/><path d="M0 138c70-22 130 4 200-8s140-12 200 6v30H0z" fill="#2f6b48"/><path d="M0 152h400v88H0z" fill="#c98a45"/><path d="M0 152h400v7H0z" fill="#7d4a20"/><g fill="#e9bd78" opacity=".7"><ellipse cx="60" cy="226" rx="58" ry="7"/><ellipse cx="210" cy="232" rx="70" ry="6"/><ellipse cx="340" cy="222" rx="60" ry="7"/></g>${runner(188, 74, 0.74, '#2d9455', '#135a30')}${runner(290, 84, 0.78, '#2c67c4', '#173c7c')}${runner(116, 104, 0.95, '#e6a313', '#946205')}${runner(232, 112, 1.08, '#d23b2a', '#7c150d')}<g fill="#f6e0ac" opacity=".85"><circle cx="112" cy="206" r="9"/><circle cx="98" cy="198" r="6"/><circle cx="228" cy="226" r="10"/><circle cx="212" cy="216" r="7"/><circle cx="176" cy="180" r="6"/></g></svg>`;
};
