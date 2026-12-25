// The people, riders and buildings on sale for Cá Ngựa and Cờ Tỷ Phú (cosmetics-list.js, SKINS and HOUSES), and who has which
// of them on at this table. Painted: art/nhan-vat/ban, tools/art/pack_figures.py. Until a picture has arrived (pics.js),
// and for whoever wears none, the game shows its own.
import { item } from './cosmetics.js';
import { painted } from './pics.js';

// The cultivators, their swords and their dragon are drawn in pixels and have a folder of their own (tu). A picture that is drawn anew
// always gets a new address: browsers keep the old one for weeks (public/_headers, test/art.mjs).
const at = (name, dir = 'ban') => `/art/nhan-vat/${dir}/${name}.webp`;
// Every picture of a thing: one, or the four buildings of Cờ Tỷ Phú from the smallest to the greatest.
const SORT = { 'skin ty-phu': 'nv', 'skin ca-ngua': 'ky', 'house ty-phu': 'nha', 'house ca-ngua': 'chuong' };
export function picsOf(x) {
  const name = `${SORT[`${x.kind} ${x.game}`]}-${x.look.split(':')[1]}`;
  return name.startsWith('nha-') ? [1, 2, 3, 4].map((n) => at(`${name}-${n}`)) : [at(name, x.fly ? 'tu' : 'ban')];
}
export const flying = (n) => at(n, n.startsWith('kiem-') ? 'tu' : 'buoc'); // what flies up at a step, or a sword
// The painted things among what flies up at a step (cosmetics-list.js, STEPS).
export const stepPics = (x) => (x?.art || '').split('|')[0].split(' ').filter((n) => n[0] === '@').map((n) => flying(n.slice(1)));
// The light under the richest of them.
export const halo = (x) => (x?.level > 3 && x.level < 7 ? `<i class="fg-halo l${x.level}" style="--gl:${x.art}"><u></u></i>` : '');

// Some have pictures of their own in flight: to the side (wider than the others, to leave room for the hair and the robe behind
// them; mirrored for the other side), up the board, seen from behind, and down it, towards you.
const HERS = ['luon', 'bong', 'oe', 'may', 'rot', 'cuoi']; // of Bé Mây (hop.js): one for each of her other ways
const WAYS = ['bay', 'len', 'xuong'], inFlight = (x) => WAYS.map((w) => picsOf(x)[0].replace('.webp', `-${w}.webp`));
export const more = (x, part) => picsOf(x)[0].replace('.webp', `-${part}.webp`);
// Whoever flies, with all that is about them: swords in a fan behind their back, the one they stand on, and the wind. body:
// their picture as the page draws it. Everybody else is only that. The style is in table3d.css.
export function rider(x, body) {
  if (x?.hop) return `<span class="fg-rider poses cute l${x.level}" style="--gl:${x.art};--p:${x.glow.split(' ')[0]};--q:${x.glow.split(' ')[1]}"><span class="fg-mist"><u></u><u></u><u></u></span><i class="fg-hole"></i>${body}${[...WAYS, ...HERS].map((w) => `<img class="fg-fly fg-${w}" src="${more(x, w)}" alt="" loading="lazy" draggable="false">`).join('')}<i class="fg-hole near"></i><i class="fg-hat" style="background-image:url(${more(x, 'mu')})"></i><span class="fg-motes">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<i style="--i:${i}"></i>`).join('')}</span></span>`;
  if (!x?.fly) return body;
  const [sword, many] = x.fly.split(' '), n = +many, wide = n > 5 ? 220 : n > 3 ? 170 : 90;
  const fan = Array.from({ length: n }, (_, i) => `<i style="--a:${(wide * (i / (n - 1) - 0.5)).toFixed(0)}deg;--i:${i}"></i>`).join('');
  const [c1, c2] = (x.glow || '').split(' '), light = x.glow ? `<span class="fg-aura" style="--p:${c1};--q:${c2}"><u></u><u></u>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<i style="--i:${i}"></i>`).join('')}</span>` : '';
  const bay = x.pose ? inFlight(x).map((src, i) => `<img class="fg-fly fg-${WAYS[i]}" src="${src}" alt="" loading="lazy" draggable="false">`).join('') : '';
  // Of the highest level: no swords at all. A soft light like mist, and the array of runes behind the back.
  if (x.level > 6) return `<span class="fg-rider${bay && ' poses'} myth l${x.level}" style="--gl:${x.art};--p:${c1};--q:${c2}"><span class="fg-mist"><u></u><u></u><u></u></span><i class="fg-seal"></i>${body}${bay}<span class="fg-motes">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<i style="--i:${i}"></i>`).join('')}</span></span>`;
  // Of the one below it: wings of light in their own colours for when they glide (w-bay on the piece, ty-phu-fx.js).
  const wings = x.ways ? `<span class="fg-wings" style="--p:${c1};--q:${c2}"><u></u><u></u></span>` : '';
  return `<span class="fg-rider${bay && ' poses'} l${x.level}" style="--gl:${x.art};--sw:url(${flying(sword)})">${light}${wings}<span class="fg-swords">${fan}</span><i class="fg-ride"></i>${body}${bay}<span class="fg-wind"><u></u><u></u><u></u></span></span>`;
}

// What seat i of this game has on: { skin, house, step }, each an item or undefined.
const worn = (S, i) => S.room?.players?.find((p) => p.i === i)?.w;
export const thing = (S, i, kind) => { const id = worn(S, i)?.[kind]; return (id && item(id)) || null; };
// The picture to show in place of the game's own, or null. What flies up at their steps is fetched along with it, to be there at the first one.
export const skinPic = (S, i) => { stepPics(thing(S, i, 'step')).forEach(painted); const x = thing(S, i, 'skin'); if (x?.pose) inFlight(x).forEach(painted); if (x?.hop) [...HERS, 'do', 'mu'].map((w) => more(x, w)).concat('/art/nhan-vat/ban/hang-tho.svg', '/art/nhan-vat/ban/hang-tho-truoc.svg').forEach(painted); return x && painted(picsOf(x)[0]); };
// What is about a building of the two highest levels while it stands there: light on the ground, motes that rise, and for the highest
// an array of runes and a beam into the sky. calm: there are so many of them that they keep still.
export const glory = (x, calm) => (x?.ways ? `<span class="tp-glory l${x.level}${calm ? ' calm' : ''}" style="--p:${x.glow.split(' ')[0]};--q:${x.glow.split(' ')[1]}"><u></u>${x.level > 6 ? '<b></b><s></s>' : ''}${calm ? '' : '<i></i><i></i><i></i>'}</span>` : '');
export const housePic = (S, i, n = 1) => { const x = thing(S, i, 'house'); return x && painted(picsOf(x)[Math.min(n, 4) - 1]); }; // a skyscraper is the last of them, taller
