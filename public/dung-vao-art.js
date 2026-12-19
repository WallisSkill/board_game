// Đừng Vào Đó pictures: cards, rooms, friends, dice and tokens. Painted ones come from art/dung-vao/manifest.js; whatever has
// none yet shows a plain drawing.
import { DV_IMG } from './art/dung-vao/manifest.js';
import { KINDS, ROOMS, FOE, diceOf } from './dung-vao-data.js';

const svg = (inner, box = '0 0 100 100') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
const GHOST = svg('<path fill="#e9fff6" d="M50 8c-22 0-34 17-34 38v44l12-9 11 9 11-9 11 9 11-9 12 9V46C84 25 72 8 50 8z"/><g fill="#10201c"><circle cx="38" cy="42" r="6"/><circle cx="62" cy="42" r="6"/><ellipse cx="50" cy="60" rx="6" ry="9"/></g>');
const BAT = svg('<path fill="#d2362b" d="M50 30l7-12 4 14c10-9 22-11 37-8-8 8-10 18-8 30-8-5-15-5-21 1-6 5-12 12-19 27-7-15-13-22-19-27-6-6-13-6-21-1 2-12 0-22-8-30 15-3 27-1 37 8l4-14z"/><g fill="#ffe9c8"><circle cx="43" cy="42" r="3"/><circle cx="57" cy="42" r="3"/></g>');
const img = (src, cls = '') => `<img src="${src}" alt="" decoding="async" draggable="false" class="${cls}">`;

// A ghost or a vampire bat, as a token.
export const foeIcon = (f) => `<span class="dv-foe f-${f}">${DV_IMG.foe?.[f] ? img(DV_IMG.foe[f]) : f === 'g' ? GHOST : BAT}</span>`;
export const lamp = svg('<path d="M2 9.500h9l3-2.500v10l-3-2.500H2z" fill="#9fb4c2"/><path d="M14 7h2.500v10H14z" fill="#e8f1f6"/><path d="M17.500 8.500 23 5v14l-5.500-3.500z" fill="#ffe27a"/><path d="M5 10.500h3v1.500H5z" fill="#d6402f"/>', '0 0 24 24');
export const skull = svg('<path d="M12 2C6.5 2 3 5.7 3 10.4c0 3 1.5 5.3 3.6 6.6V21h2.6v-2.4h1.6V21h2.4v-2.4h1.6V21h2.6v-4c2.1-1.3 3.6-3.6 3.6-6.6C21 5.700 17.500 2 12 2zM8.600 13.400a2.200 2.200 0 1 1 0-4.400 2.200 2.200 0 0 1 0 4.400zm6.800 0a2.200 2.200 0 1 1 0-4.400 2.200 2.200 0 0 1 0 4.400z" fill="currentColor"/>', '0 0 24 24');
export const die = (f, hit, attrs = '', tag = 'span') => `<${tag} class="dv-die f-${f}${hit ? ' hit' : ''}" ${attrs}>${hit ? foeIcon(f) : ''}</${tag}>`;

// A card: its points, its dice, its picture, its name and, when there is room, what it does.
export function cardFace(c, attrs = '', cls = '', tag = 'button') {
  const K = KINDS[c.k];
  if (!K) return backFace(attrs, cls, tag);
  const f = FOE[K.set], pic = DV_IMG.card?.[c.k];
  return `<${tag} class="dvc f-${f} ${cls}" data-info="dv:card:${c.k}:${c.v ?? ''}" ${attrs} aria-label="${K.n}${c.v ? ' ' + c.v : ''}: ${K.s}">${pic ? img(pic, 'art') : `<span class="art none">${f === 'g' ? GHOST : BAT}</span>`}${c.v ? `<i class="pt">${c.v}</i><i class="dd">${`<s class="f-${f}"></s>`.repeat(diceOf(c.v))}</i>` : ''}<b>${K.n}<small>${K.s}</small></b></${tag}>`;
}
export const backFace = (attrs = '', cls = '', tag = 'span') => `<${tag} class="dvc dv-back ${cls}" ${attrs}>${DV_IMG.back ? img(DV_IMG.back, 'art') : `<span class="art none">${GHOST}</span>`}</${tag}>`;
export const kindPic = (k) => (DV_IMG.card?.[k] ? img(DV_IMG.card[k]) : FOE[KINDS[k].set] === 'g' ? GHOST : BAT);
export const roomPic = (id) => (DV_IMG.room?.[id] ? img(DV_IMG.room[id], 'art') : `<span class="art none">${FOE[ROOMS[id].set] === 'g' ? GHOST : BAT}</span>`);

// Five friends, one for every seat, each with a colour.
export const SEAT = ['#ff6b57', '#ffc93c', '#4ccf8a', '#58a6ff', '#c084fc'];
export const friend = (i, attrs = '', cls = '') => `<span class="dv-pal ${cls}" style="--pc:${SEAT[i % 5]}" ${attrs}>${DV_IMG.pal?.[i % 5] ? img(DV_IMG.pal[i % 5]) : svg('<circle cx="50" cy="38" r="20" fill="#f3d9b8"/><path d="M14 100c0-28 16-40 36-40s36 12 36 40z" fill="var(--pc)"/>')}</span>`;

export const scene = (k) => DV_IMG.fx?.[k] || null;
export const table = () => DV_IMG.table || null;
export const imgsFor = (kinds) => [...kinds.map((k) => DV_IMG.card?.[k]), DV_IMG.back, ...Object.values(DV_IMG.foe || {}), ...(DV_IMG.pal || [])].filter(Boolean);

// The front page: the house on the hill.
export const homeArt = () => (DV_IMG.home ? `<img src="${DV_IMG.home}" alt="">` : `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#0f1c30" d="M0 0h400v240H0z"/><circle cx="300" cy="60" r="30" fill="#e8f0c8"/><path fill="#060b14" d="M0 200q120-40 220-20l20-70 30-30 30 30v-30h20v50l20 60 60 10v40H0z"/><path fill="#ffc95a" d="M262 130h14v20h-14z"/></svg>`);
