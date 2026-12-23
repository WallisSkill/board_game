// Phá Án pictures: people, scenes and covers, painted ones from art/pha-an/manifest.js. Papers are drawn in pha-an-papers.js.
import { PA_IMG } from './art/pha-an/manifest.js';

const img = (src, cls = '', alt = '') => `<img src="${src}" alt="${alt}" decoding="async" draggable="false" class="${cls}">`;
const BLANK = '<svg viewBox="0 0 80 100" aria-hidden="true"><path fill="#e9e1c8" d="M0 0h80v100H0z"/><g fill="none" stroke="#6b6350" stroke-width="2.500"><circle cx="40" cy="38" r="17"/><path d="M10 100c0-24 13-36 30-36s30 12 30 36"/></g></svg>';
// c: the case, k: a person or a scene of it.
export const face = (c, k) => (PA_IMG[`${c}-${k}`] ? img(PA_IMG[`${c}-${k}`], 'mug') : BLANK);
export const scene = (c, k, alt = '') => (PA_IMG[`${c}-${k}`] ? img(PA_IMG[`${c}-${k}`], 'shot', alt) : '');
export const cover = (c) => scene(c, c === 'vang' ? 'tiem' : 'bia');
export const desk = () => PA_IMG.ban || null;
export const homeArt = () => (PA_IMG.bia ? `<img src="${PA_IMG.bia}" alt="">` : '<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#10261f" d="M0 0h400v240H0z"/><path fill="#e9e2c8" d="M150 60h110v140H150z"/></svg>');
