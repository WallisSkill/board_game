// Dungeon Mayhem pictures: symbols, card faces and hero medallions. Painted art from art/dungeon/manifest.js wins when
// there is some; the line symbols below stand in for it. What a card does is put into words in dungeon-text.js.
import { CH, defOf, MAXHP } from './dungeon-cards.js';
import { DM_IMG } from './art/dungeon/manifest.js';
import { TAG } from './dungeon-text.js';
import { t } from './i18n.js';

const ICON = {
  sword: `<path d='M12 2.2 13.4 5v9H10.6V5z'/><path d='M7.8 14h8.4'/><path d='M12 14v4.4'/><path d='M9.9 18.6h4.2'/>`,
  shield: `<path d='M12 2.4 20 5.3v6.1c0 4.6-3.3 8.3-8 10-4.7-1.7-8-5.4-8-10V5.3z'/>`,
  heart: `<path d='M12 20.6S3.4 15 3.4 9.3A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 8.6 2.8c0 5.7-8.6 11.3-8.6 11.3z'/>`,
  scroll: `<path d='M6 3.4h12v17.2H6z'/><path d='M9 8.2h6M9 12h6M9 15.8h4'/>`,
  bolt: `<path d='M13.8 2.2 6.2 13.2h5.1l-1.5 8.6 8-12.2h-5.1z'/>`,
  axe: `<path d='M6.4 21.2 16.4 7.6'/><path d='M12.4 3.2c4.1-.3 7.2 2.6 7.4 6.6-3.7 1.2-6.7-.1-8.8-2.6z'/>`,
  dagger: `<path d='M12 2.6 13.2 6v6.6h-2.4V6z'/><path d='M9.2 12.8h5.6'/><path d='M12 12.8v5.8'/><path d='M10.4 18.8h3.2'/>`,
  daggers: `<path d='M6 20.4 17.6 5.2'/><path d='M18 20.4 6.4 5.2'/><path d='M8.6 6.6 5.4 3.8M15.4 6.6l3.2-2.8'/>`,
  flame: `<path d='M12 21c3.6 0 6-2.4 6-5.5 0-4.4-4.6-5.8-4.2-12.7-3 2-5 5.3-5 8.4 0 1.4.5 2.4 1.3 3.2-1.6.2-2.7 1.2-2.7 2.7C7.4 19.2 9.4 21 12 21z'/>`,
  sun: `<circle cx='12' cy='12' r='4.3'/><path d='M12 1.6v2.6M12 19.8v2.6M1.6 12h2.6M19.8 12h2.6M4.6 4.6l1.9 1.9M17.5 17.5l1.9 1.9M19.4 4.6l-1.9 1.9M6.5 17.5l-1.9 1.9'/>`,
  arcane: `<path d='M12 2.2 14 10l7.8 2-7.8 2-2 7.8-2-7.8L2.2 12 10 10z'/><circle cx='12' cy='12' r='1.5'/>`,
  hammer: `<path d='M4.2 20.4 12.6 12'/><path d='M9.4 5.2h9.4v5.4H9.4z'/><path d='M14.2 10.6 11 13.8'/>`,
  dog: `<path d='M5 9.4 6.8 4.6 10 6.8h4l3.2-2.2L19 9.4v5.2c0 3.1-2.4 5.6-5.4 5.6h-3.2c-3 0-5.4-2.5-5.4-5.6z'/><path d='M9.6 12.6h.02M14.4 12.6h.02'/><path d='M10.6 16.6h2.8'/>`,
  horse: `<path d='M5.4 21v-5.6c0-3.8 2.8-6.8 6.4-6.8l2-4.2 3 1.8-1.2 3 3 3V21'/><path d='M5.4 15.4 3 13.2l1.2-2.8'/>`,
  eye: `<path d='M2.4 12S6 5.8 12 5.8 21.6 12 21.6 12S18 18.2 12 18.2 2.4 12 2.4 12z'/><circle cx='12' cy='12' r='2.7'/>`,
  hand: `<path d='M8.2 21v-4.6L5.6 13a1.8 1.8 0 0 1 2.7-2.4l1.5 1.6V4.2a1.5 1.5 0 0 1 3 0V10'/><path d='M12.8 9.4a1.5 1.5 0 0 1 3 0v3.2'/><path d='M15.8 11.6a1.5 1.5 0 0 1 3 0v4.8c0 2.5-2 4.6-4.6 4.6z'/>`,
  skull: `<path d='M12 2.6c-4.7 0-8 3.3-8 7.5 0 2.6 1.2 4.4 2.8 5.5v3.2h10.4v-3.2c1.6-1.1 2.8-2.9 2.8-5.5 0-4.2-3.3-7.5-8-7.5z'/><path d='M9.2 10.6h.02M14.8 10.6h.02'/><path d='M12 13v2'/>`,
  potion: `<path d='M10 3.4h4v3L17.2 13c1.6 3.2-.7 7-4.2 7h-2c-3.5 0-5.8-3.8-4.2-7L10 6.4z'/><path d='M9 3.4h6'/><path d='M7.8 14.6h8.4'/>`,
  mask: `<path d='M3.6 7.4h16.8v4.2c0 5-3.8 9-8.4 9s-8.4-4-8.4-9z'/><path d='M8 12.2h.02M16 12.2h.02'/><path d='M9.6 16.2h4.8'/>`,
  book: `<path d='M12 5.4C10 3.9 7.6 3.6 4 4.2v14.4c3.6-.6 6-.3 8 1.2 2-1.5 4.4-1.8 8-1.2V4.2c-3.6-.6-6-.3-8 1.2z'/><path d='M12 5.4v14.4'/>`,
  mirror: `<path d='M12 2.6 19 6.8v8.4L12 19.4 5 15.2V6.8z'/><path d='M9.2 5.2v12M14.8 5.2v12'/>`,
  rock: `<path d='M4 10.2 8.2 4h7.6L20 10.2 12 20.4z'/><path d='M8.2 4l3.8 6.2L15.8 4M4 10.2h16'/>`,
  cloud: `<path d='M6.6 16.4h10.8a3.4 3.4 0 0 0 .2-6.8 5.2 5.2 0 0 0-9.8-1.4 3.3 3.3 0 0 0-1.2 8.2z'/><path d='M8.6 20h.02M12 20.8h.02M15.4 20h.02'/>`,
  roar: `<circle cx='12' cy='12' r='2.6'/><path d='M6.8 8.2a6.6 6.6 0 0 0 0 7.6M17.2 8.2a6.6 6.6 0 0 1 0 7.6'/><path d='M3.6 5a11 11 0 0 0 0 14M20.4 5a11 11 0 0 1 0 14'/>`,
  finger: `<path d='M11 21v-6.6L8.2 11.6A1.7 1.7 0 0 1 10.6 9.2L12 10.6V3.4a1.5 1.5 0 0 1 3 0v7.8l2.6 1.5c1 .6 1.6 1.7 1.6 2.9V21z'/>`,
  chalice: `<path d='M6 4.2h12l-1 5.2a5 5 0 0 1-10 0z'/><path d='M12 14.4v5M8.4 19.6h7.2'/>`,
  meat: `<path d='M8.4 15.6 4 20'/><path d='M9.8 13.2a4.6 4.6 0 1 0 6.6-6.6l-1.6 1.6a2.6 2.6 0 1 1-3.4 3.4z'/><path d='M14.6 5.4 20.2 3l-2.6 5.6'/>`,
  deck: `<path d='M8.4 6.6H19v13.2H8.4z'/><path d='M5 4.2h10.6v13.2'/>`,
  crown: `<path d='M3 19.4h18'/><path d='M4 19.4 5.2 6.6l4.2 4.2L12 4.6l2.6 6.2 4.2-4.2L20 19.4z'/>`,
  swap: `<path d='M4 8.4h13.6l-3.4-3.6M20 15.6H6.4l3.4 3.6'/>`,
  people: `<circle cx='9' cy='8' r='3.2'/><path d='M2.8 20.4c0-3.4 2.8-6.2 6.2-6.2s6.2 2.8 6.2 6.2'/><path d='M16.4 5.4a3.2 3.2 0 0 1 0 6.2M17.6 14.6c2.2.8 3.6 2.9 3.6 5.4'/>`,
  hamster: `<path d='M12 20.6c4.2 0 7.2-2.8 7.2-6.6 0-4-3-6.8-7.2-6.8s-7.2 2.8-7.2 6.8c0 3.8 3 6.6 7.2 6.6z'/><circle cx='6.6' cy='6.6' r='2.2'/><circle cx='17.4' cy='6.6' r='2.2'/><path d='M9.8 13.4h.02M14.2 13.4h.02M12 15.6v1.4'/>`,
  bow: `<path d='M5 19c8.4 0 14-5.6 14-14'/><path d='M5 5v14h14'/><path d='M4 20 16 8M13 8h3.4v3.4'/>`,
  paw: `<path d='M12 20.4c2.9 0 5-1.6 5-3.8 0-2-1.9-3.4-5-3.4s-5 1.4-5 3.4c0 2.2 2.1 3.8 5 3.8z'/><circle cx='6.2' cy='10.4' r='2'/><circle cx='10' cy='6.4' r='2'/><circle cx='14' cy='6.4' r='2'/><circle cx='17.8' cy='10.4' r='2'/>`,
  bear: `<circle cx='12' cy='14' r='6.4'/><circle cx='5.4' cy='6.6' r='2.6'/><circle cx='18.6' cy='6.6' r='2.6'/><path d='M9.8 13h.02M14.2 13h.02'/><path d='M12 15.6v1.2M10.4 18h3.2'/>`,
  wolf: `<path d='M4.6 4.2 7 9.6h10L19.4 4.2l1.2 7.6c0 4.6-3.8 8.6-8.6 8.6s-8.6-4-8.6-8.6z'/><path d='M9.6 12.4h.02M14.4 12.4h.02'/><path d='M12 15v2M10 17.6h4'/>`,
  dragon: `<path d='M3 7.4 8.6 5l2.4 3.6h5.4L21 4.8v6.4c0 4.8-4 8.8-9 8.8-3.6 0-6.6-2-8-5z'/><path d='M9.4 11h.02M15 11h.02'/><path d='M12 14.4h3.6'/>`,
  owl: `<path d='M12 21c4 0 7-3 7-7.4V8.6C19 5 15.9 2.6 12 2.6S5 5 5 8.6v5C5 18 8 21 12 21z'/><circle cx='9.2' cy='9.6' r='2'/><circle cx='14.8' cy='9.6' r='2'/><path d='M12 12.4l-1.2 1.8h2.4z'/>`,
  brain: `<path d='M12 4.2c-3 0-5.4 1.8-5.4 4 0 .8.3 1.5.8 2.1-.9.7-1.4 1.7-1.4 2.8 0 2.4 2.6 4.3 5.8 4.3s5.8-1.9 5.8-4.3c0-1.1-.5-2.1-1.4-2.8.5-.6.8-1.3.8-2.1 0-2.2-2.4-4-5.4-4z'/><path d='M12 4.6v13M9 17.4v2.4M15 17.4v2.4'/>`,
  cube: `<path d='M4 7.4 12 3.4l8 4v9.2L12 20.6l-8-4z'/><path d='M4 7.4 12 11.4l8-4M12 11.4v9.2'/>`,
  chest: `<path d='M3.6 10.4h16.8v9.2H3.6z'/><path d='M3.6 10.4c0-3.2 3.8-5.6 8.4-5.6s8.4 2.4 8.4 5.6'/><path d='M10.4 10.4h3.2v3.6h-3.2z'/>`,
  ray: `<circle cx='6.4' cy='12' r='3.2'/><path d='M10.4 12h11M11.4 8.2 20 5.6M11.4 15.8 20 18.4'/>`,
  ghost: `<path d='M4.6 20.4V10a7.4 7.4 0 0 1 14.8 0v10.4l-2.5-2-2.4 2-2.5-2-2.4 2z'/><path d='M9.6 9.6h.02M14.4 9.6h.02'/>`,
  clock: `<circle cx='12' cy='12' r='9'/><path d='M12 6.8V12l4 2.4'/>`,
};
export const sym = (k, cls = '') => `<svg class="dy ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.sword}</svg>`;
const pic = (src) => `<img src="${src}" alt="" decoding="sync" draggable="false">`;
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
export const allImgs = () => [...Object.values(DM_IMG.hero || {}), DM_IMG.back].filter(Boolean);

/* ---------- Cards ---------- */
// The row of signs at the foot of a card, as printed: one sign per point, and a tag for anything that needs words.
const many = (k, n, cls) => Array.from({ length: n }, () => sym(k, cls)).join('');
export function signs(fx) {
  const out = [];
  if (fx.dmg) out.push(many('sword', fx.dmg, 's-dmg'));
  if (fx.dmgEach) out.push(`<span class="dy-grp">${many('sword', fx.dmgEach, 's-dmg')}<i>${TAG.each}</i></span>`);
  if (fx.dmgAll) out.push(`<span class="dy-grp">${many('sword', fx.dmgAll, 's-dmg')}<i>${TAG.all}</i></span>`);
  if (fx.dmgBare) out.push(`<span class="dy-grp">${many('sword', fx.dmgBare, 's-dmg')}<i>${TAG.bare}</i></span>`);
  if (fx.ward) out.push(many('shield', fx.ward, 's-ward'));
  if (fx.heal) out.push(many('heart', fx.heal, 's-heal'));
  if (fx.draw) out.push(many('deck', fx.draw, 's-draw'));
  if (fx.bolt) out.push(many('bolt', fx.bolt, 's-bolt'));
  for (const k of Object.keys(TAG)) if (fx[k] && !['each', 'all', 'bare', 'bear', 'wolf'].includes(k)) out.push(`<em>${TAG[k]}</em>`);
  if (fx.form) out.push(`<em>${TAG[fx.form]}</em>`);
  return out.join('');
}
// attrs may bring its own style="…" (the tilt of a fanned card); it joins the hero's colour.
export function cardFace(c, attrs = '', cls = '', tag = 'button') {
  let own = '';
  attrs = attrs.replace(/style="([^"]*)"/, (_, x) => ((own = x), ''));
  const d = defOf(c), src = DM_IMG.card?.[`${c.cid}/${c.id}`];
  return `<${tag} class="dmc ${src ? 'pic' : ''} ${cls}" data-info="dm:card:${c.cid}/${c.id}" style="--hc:${CH[c.cid].hue};${own}" ${attrs} title="${attr(d.name)}"><b>${d.name}</b><span class="dmc-art">${src ? pic(src) : sym(d.ic)}</span><span class="dmc-fx">${signs(d.fx)}</span></${tag}>`;
}
export const backFace = (cid, cls = '') => `<span class="dmc dmc-back ${cls}" style="--hc:${CH[cid].hue}">${DM_IMG.back ? pic(DM_IMG.back) : sym(CH[cid].emb)}</span>`;

/* ---------- Heroes ---------- */
export const heroPic = (cid) => (DM_IMG.hero?.[cid] ? pic(DM_IMG.hero[cid]) : `<span class="dm-emb">${sym(CH[cid].emb)}</span>`);
// A hero in a ring of ten marks, one per health point.
const RING = Array.from({ length: MAXHP }, (_, i) => -90 + (360 / MAXHP) * (i + 0.5));
export function medal(cid, hp, cls = '') {
  const r = 46, half = (Math.PI * r) / MAXHP - 2.2;
  const marks = RING.map((a, i) => `<path d="M${50 - half} ${50 - r}A${r} ${r} 0 0 1 ${50 + half} ${50 - r}" transform="rotate(${a + 90} 50 50)" class="${i < hp ? 'on' : ''}"/>`).join('');
  return `<span class="dm-medal ${cls} ${hp <= 3 ? 'low' : hp <= 6 ? 'mid' : ''}" style="--hc:${CH[cid].hue}"><span class="dm-face">${heroPic(cid)}</span><svg class="dm-ring" viewBox="0 0 100 100" role="img" aria-label="${t`${hp} trên ${MAXHP} máu`}">${marks}</svg><span class="dm-hp">${hp}</span></span>`;
}
// The front page door, and the floor under the cards.
export const runes = `<svg class="dm-runes" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="200" cy="200" r="192" stroke-width="3"/><circle cx="200" cy="200" r="158" stroke-width="2"/><circle cx="200" cy="200" r="104" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 200 200)"><path d="M200 96V42" stroke-width="1.5"/><g transform="translate(191 16) scale(.76)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${[ICON.axe, ICON.sun, ICON.arcane, ICON.daggers, ICON.hamster, ICON.paw, ICON.dragon, ICON.owl, ICON.brain, ICON.cube, ICON.eye, ICON.chest][i]}</g></g>`).join('')}<path d="M200 96L290 252H110zM200 304L110 148H290z" stroke-width="2"/></g></svg>`;
export const homeArt = () => (DM_IMG.home ? pic(DM_IMG.home) : `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="dmg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#8a5a3a"/><stop offset=".45" stop-color="#40304a"/><stop offset="1" stop-color="#1c1726"/></radialGradient></defs><rect width="400" height="400" fill="url(#dmg)"/><g color="#ffb765" opacity=".5">${runes.replace('<svg', '<svg x="40" y="10" width="320" height="320"')}</g><g transform="translate(118 78) scale(7)" fill="none" stroke="#f3e6cb" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${ICON.daggers}</g></svg>`);
