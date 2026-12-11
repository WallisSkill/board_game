// Drawings and card faces shared by every screen. Painted art from public/img/manifest.js wins when it exists;
// the SVG drawings below are the fallback.
import { XSYM, cardLabel, emblem } from './cm-cards.js';
import { ROLE_IMG, SCENE_IMG } from './img/manifest.js';

// Painted art: an empty <svg> sized by the existing CSS, painted with a CSS background. Small icons use the
// thumbnail; .rolecard switches to the full portrait (--pf), so the large file is fetched only there.
const thumb = (src) => src.replace('/roles/', '/roles/thumb/');
const rolePic = (src) => `<svg class="ph" viewBox="0 0 64 80" aria-hidden="true" style="--p:url(${thumb(src)});--pf:url(${src})"></svg>`;
const scenePic = (src) => `<svg class="ph scene" viewBox="0 0 400 240" aria-hidden="true" style="--p:url(${src})"></svg>`;
if (typeof document !== 'undefined') {
  const root = document.documentElement;
  for (const [k, src] of Object.entries(SCENE_IMG)) {
    root.style.setProperty(`--art-${k}`, `url(${src})`);
    root.classList.add(`art-${k}`);
  }
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/img/art.css' });
  document.head.append(css);
}
export const ROLES = {
  wolf: { n: 'Ma sói', d: 'Mỗi đêm cùng bầy chọn một người để cắn. Phe sói thắng khi số sói bằng số người còn lại.' },
  seer: { n: 'Tiên tri', d: 'Mỗi đêm chọn một người để biết họ có phải sói hay không.' },
  guard: { n: 'Bảo vệ', d: 'Mỗi đêm che chở một người khỏi nanh sói. Không được chọn cùng một người hai đêm liền.' },
  witch: { n: 'Phù thủy', d: 'Có một bình cứu người bị cắn và một bình độc giết một người. Mỗi bình chỉ dùng một lần.' },
  hunter: { n: 'Thợ săn', d: 'Khi chết được bắn chết theo một người bất kỳ.' },
  villager: { n: 'Dân làng', d: 'Không có năng lực ban đêm. Ban ngày thảo luận và bỏ phiếu để tìm ra sói.' },
};
export const SPECIAL = ['wolf', 'seer', 'guard', 'witch', 'hunter'];
// The full Ma Sói role pool (names, descriptions) lives in ws-roles.js and its icons in ws-icons.js.
import { ROLES as WS_ROLES } from './ws-roles.js';
import { WS_ICONS } from './ws-icons.js';
Object.assign(ROLES, WS_ROLES);

const ICON = {
  ...WS_ICONS,
  wolf: '<path d="M10 8l12 14h20L54 8l2 24c0 13-11 24-24 26C19 56 8 45 8 32z" fill="#3a2230"/><path d="M22 34l6 3-6 2zM42 34l-6 3 6 2z" fill="#ffd166"/><path d="M27 46h10l-5 6z" fill="#1a0b0b"/>',
  seer: '<path d="M4 32C12 18 22 12 32 12s20 6 28 20c-8 14-18 20-28 20S12 46 4 32z" fill="#6b5bb5"/><circle cx="32" cy="32" r="11" fill="#f4ecd2"/><circle cx="32" cy="32" r="5" fill="#141a3a"/>',
  guard: '<path d="M32 5l23 8v17c0 14-10 25-23 29C19 55 9 44 9 30V13z" fill="#2f6fe0"/><path d="M32 13l15 5v12c0 9-6 16-15 19z" fill="#8fb3ff"/>',
  witch: '<path d="M26 6h12v5h-2v11l13 21c3 6-1 13-8 13H23c-7 0-11-7-8-13l13-21V11h-2z" fill="#7b3f9e"/><path d="M18 42h28l3 5c2 4-1 7-5 7H20c-4 0-7-3-5-7z" fill="#46d39a"/><circle cx="28" cy="36" r="2" fill="#46d39a"/>',
  hunter: '<circle cx="32" cy="32" r="22" fill="none" stroke="#c46a2f" stroke-width="6"/><circle cx="32" cy="32" r="6" fill="#c46a2f"/><path d="M32 2v14M32 48v14M2 32h14M48 32h14" stroke="#3a2230" stroke-width="5"/>',
  villager: '<path d="M8 30L32 10l24 20z" fill="#c4553a"/><path d="M13 29h38v25H13z" fill="#e7c99a"/><path d="M27 38h10v16H27z" fill="#6b3a24"/><path d="M17 34h7v6h-7z" fill="#ffd166"/>',
  unknown: '<circle cx="32" cy="32" r="24" fill="#3b4270"/><text x="32" y="42" text-anchor="middle" font-size="30" font-weight="800" fill="#c9cfee" font-family="Baloo 2,sans-serif">?</text>',
};
export const icon = (r) => (ROLE_IMG[r] ? rolePic(ROLE_IMG[r]) : `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[r] || ICON.unknown}</svg>`);

export { CN, VN } from './cm-cards.js';
const SYM = {
  ...XSYM,
  skip: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 18L18 6" stroke="currentColor" stroke-width="3"/></svg>',
  rev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>',
};
const WILD = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff"/><path d="M12 2a10 10 0 0 1 10 10H12z" fill="#e5383b"/><path d="M22 12a10 10 0 0 1-10 10V12z" fill="#2f6fe0"/></svg>';
const WILD_NIGHT = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#120a1c"/><path d="M12 2a10 10 0 0 1 10 10H12z" fill="#8b5cf6"/><path d="M22 12a10 10 0 0 1-10 10V12z" fill="#14b8a6"/></svg>';
// cls "dk" draws the night face of a double-sided card.
export function cardHTML(c, attrs = '', cls = '') {
  const s = SYM[c.v] || (c.v === 'wild' ? '' : c.v), dark = /\bdk\b/.test(cls);
  return `<button class="card ${c.c} ${cls}" ${attrs} aria-label="${cardLabel(c)}"><i>${s}</i><b>${emblem(c, dark) || (c.v === 'wild' ? (dark ? WILD_NIGHT : WILD) : s)}</b><i>${s}</i></button>`;
}

const stars = [[40, 30], [90, 60], [150, 24], [200, 50], [360, 30], [240, 90], [30, 90], [120, 100]];
const wolfSvg = `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1130"/><stop offset="1" stop-color="#2d3c7c"/></linearGradient></defs>
<rect width="400" height="240" fill="url(#sk)"/><circle cx="300" cy="72" r="62" fill="#f4ecd2" opacity=".1"/><circle cx="300" cy="72" r="38" fill="#f4ecd2"/><circle cx="288" cy="62" r="7" fill="#e4d9b6"/><circle cx="312" cy="84" r="5" fill="#e4d9b6"/>
${stars.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}
<path d="M0 170C60 140 120 150 180 160S320 130 400 150V240H0z" fill="#1e2a5c"/>
${[[210, 150], [240, 146], [275, 142], [330, 138]].map(([x, y]) => `<path d="M${x} ${y}l10-10 10 10v14h-20z" fill="#141c44"/><rect x="${x + 7}" y="${y + 4}" width="6" height="6" fill="#ffd166"/>`).join('')}
<path d="M0 200C80 180 140 190 200 205S330 215 400 200V240H0z" fill="#0f1633"/>
<path d="M30 240C40 200 70 178 120 176S170 200 175 240z" fill="#080c22"/>
<g transform="translate(70 92) scale(1.05)" fill="#080c22"><path d="M10 95C2 92 2 80 12 78s18-6 24-22l16-24 4-14-2-14 8 9 3-4 2 10 18-8 3 3-10 13-6 8c-2 10-2 20-3 30l1 32h-9l-1-26-12 6-2 20H40l1-20c-10 4-20 6-31 8z"/></g></svg>`;

const fanSvg = `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="fe" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#8a2549"/><stop offset="1" stop-color="#3d0d20"/></radialGradient></defs><rect width="400" height="240" fill="url(#fe)"/>
<ellipse cx="200" cy="225" rx="150" ry="18" fill="#000" opacity=".25"/>
${[['#e5383b', '7', -32], ['#f2b705', '+2', -16], ['#22a55b', '3', 0], ['#2f6fe0', '9', 16], ['w', '', 32]]
  .map(([c, v, a]) => `<g transform="rotate(${a} 200 300)"><rect x="166" y="58" width="68" height="102" rx="10" fill="${c === 'w' ? '#24101b' : c}" stroke="#fff" stroke-width="4"/>${
    c === 'w'
      ? '<circle cx="200" cy="109" r="24" fill="#e5383b"/><path d="M200 85a24 24 0 0 1 24 24h-24z" fill="#f2b705"/><path d="M224 109a24 24 0 0 1-24 24v-24z" fill="#22a55b"/><path d="M200 133a24 24 0 0 1-24-24h24z" fill="#2f6fe0"/>'
      : `<circle cx="200" cy="109" r="25" fill="#fff"/><text x="200" y="120" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="30" fill="${c}">${v}</text>`
  }</g>`)
  .join('')}</svg>`;

export const wolfArt = SCENE_IMG.home_masoi ? scenePic(SCENE_IMG.home_masoi) : wolfSvg;
export const fanArt = SCENE_IMG.home_xepmau ? scenePic(SCENE_IMG.home_xepmau) : fanSvg;
