// Coup pictures: cards, the sign of every character, coins and the two sides. Painted pictures come from
// art/coup/manifest.js; a card without one shows its sign, large.
import { CO_IMG } from './art/coup/manifest.js';
import { ROLES, SIDES } from './coup-cards.js';
import { getLang } from './i18n.js';

const svg = (inner, box = 100) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">${inner}</svg>`;
// One flat shape each, so that they still read at 14 pixels.
const SIGN = {
  duke: '<path d="M12 78h76v12H12zM10 26l20 18 20-32 20 32 20-18-9 44H19z"/>',
  assassin: '<path d="M50 4l11 12v46H39V16zM24 62h52v10H24zM44 72h12v16H44zM50 98a7 7 0 1 0 0-14 7 7 0 0 0 0 14z"/>',
  captain: '<path d="M50 6l40 24v16L50 22 10 46V30zM50 34l40 24v16L50 50 10 74V58zM50 62l40 24v10H74L50 80 26 96H10V86z"/>',
  ambassador: '<path d="M50 2l14 34 34 14-34 14-14 34-14-34L2 50l34-14zM50 40a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" fill-rule="evenodd"/>',
  contessa: '<path d="M50 4l38 12v34c0 24-16 38-38 46C28 88 12 74 12 50V16zM50 22v56c13-6 22-15 22-30V28z" fill-rule="evenodd"/>',
  inquisitor: '<path d="M50 20c24 0 40 18 48 30-8 12-24 30-48 30S10 62 2 50c8-12 24-30 48-30zm0 12a18 18 0 1 0 0 36 18 18 0 0 0 0-36zm0 10a8 8 0 1 1 0 16 8 8 0 0 1 0-16z" fill-rule="evenodd"/>',
};
export const sign = (k) => `<span class="co-sign r-${k}">${svg(SIGN[k])}</span>`;
export const coin = `<span class="co-coin">${svg('<circle cx="50" cy="50" r="46" fill="#8a6420"/><circle cx="50" cy="46" r="44" fill="#e8bd55"/><circle cx="50" cy="46" r="33" fill="none" stroke="#a87a26" stroke-width="5"/><path d="M50 22l7 16 17 8-17 8-7 16-7-16-17-8 17-8z" fill="#a87a26"/>')}</span>`;
// A gear for the government, a fist of rays for the resistance.
const SIDE = [
  '<path d="M44 4h12l3 12 10 4 11-6 8 8-6 11 4 10 12 3v12l-12 3-4 10 6 11-8 8-11-6-10 4-3 12H44l-3-12-10-4-11 6-8-8 6-11-4-10-12-3V46l12-3 4-10-6-11 8-8 11 6 10-4zm6 28a18 18 0 1 0 0 36 18 18 0 0 0 0-36z" fill-rule="evenodd"/>',
  '<path d="M50 2l9 27 23-17-12 26 28 2-26 13 22 18-28-3 6 28-22-18-22 18 6-28-28 3 22-18L2 40l28-2L18 12l23 17z"/>',
];
export const sideSign = (s) => `<span class="co-side s-${SIDES[s].k}" data-info="co:side:${s}" title="${SIDES[s].n}">${svg(SIDE[s])}</span>`;

const pic = (k) => (CO_IMG.card[k] ? `<img src="${CO_IMG.card[k]}" alt="" decoding="sync" draggable="false">` : '');
// The Vietnamese page shows both names, the printed one first.
const sub = (k) => (getLang() === 'vi' ? `<small>${ROLES[k].vi}</small>` : '');
export function cardFace(k, attrs = '', cls = '', tag = 'button') {
  const p = pic(k);
  return `<${tag} class="coc r-${k}${p ? ' pic' : ''} ${cls}" data-info="co:role:${k}" ${attrs} title="${ROLES[k].n}: ${ROLES[k].d}">${p || `<span class="art">${svg(SIGN[k])}</span>`}${p ? `<span class="em">${svg(SIGN[k])}</span>` : ''}<b>${ROLES[k].n}${sub(k)}</b></${tag}>`;
}
export const backFace = (attrs = '', cls = '', tag = 'span') => `<${tag} class="coc co-back ${cls}" ${attrs}>${CO_IMG.back ? `<img src="${CO_IMG.back}" alt="">` : svg('<path d="M50 14l36 36-36 36-36-36zM50 28L28 50l22 22 22-22z" fill-rule="evenodd"/><circle cx="50" cy="50" r="9"/>')}</${tag}>`;
export const allImgs = () => [...Object.values(CO_IMG.card), CO_IMG.back].filter(Boolean);

// The front page: a long table under a low sun, five figures behind it.
export const homeArt = () => (CO_IMG.home ? `<img src="${CO_IMG.home}" alt="">` : `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="cosky" x2="0" y2="1"><stop stop-color="#1a1424"/><stop offset="1" stop-color="#8a5a24"/></linearGradient></defs><path fill="url(#cosky)" d="M0 0h400v240H0z"/><circle cx="200" cy="120" r="54" fill="#f0c25a" opacity=".55"/><path d="M0 0h44v240H0zM356 0h44v240h-44zM70 0h22v200H70zM308 0h22v200h-22z" fill="#140f1a"/>${[[110, '#5d3a86'], [155, '#3a4450'], [200, '#8f2a22'], [245, '#285c96'], [290, '#75702a']].map(([x, c], i) => `<g transform="translate(${x} ${i === 2 ? 96 : 106})" fill="${c}"><circle r="15"/><path d="M-30 78c0-40 12-58 30-58s30 18 30 58z"/></g>`).join('')}<path d="M40 178h320l26 62H14z" fill="#0f0b12"/><path d="M40 178h320l3 8H37z" fill="#c9973a"/>${[130, 152, 176, 232, 258].map((x, i) => `<ellipse cx="${x}" cy="${206 - (i % 2) * 6}" rx="11" ry="5" fill="#e8bd55" stroke="#8a6420" stroke-width="2"/>`).join('')}</svg>`);
