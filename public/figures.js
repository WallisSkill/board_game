// The people, riders and buildings on sale for Cá Ngựa and Cờ Tỷ Phú (cosmetics-list.js, SKINS and HOUSES), and who has which
// of them on at this table. Painted: art/nhan-vat/ban, tools/art/pack_figures.py. Until a picture has arrived (pics.js),
// and for whoever wears none, the game shows its own.
import { item } from './cosmetics.js';
import { painted } from './pics.js';

const at = (name) => `/art/nhan-vat/ban/${name}.webp`;
// Every picture of a thing: one, or the four buildings of Cờ Tỷ Phú from the smallest to the greatest.
const SORT = { 'skin ty-phu': 'nv', 'skin ca-ngua': 'ky', 'house ty-phu': 'nha', 'house ca-ngua': 'chuong' };
export function picsOf(x) {
  const name = `${SORT[`${x.kind} ${x.game}`]}-${x.look.split(':')[1]}`;
  return name.startsWith('nha-') ? [1, 2, 3, 4].map((n) => at(`${name}-${n}`)) : [at(name)];
}
// The painted things among what flies up at a step (cosmetics-list.js, STEPS).
export const stepPics = (x) => (x?.art || '').split('|')[0].split(' ').filter((n) => n[0] === '@').map((n) => `/art/nhan-vat/buoc/${n.slice(1)}.webp`);
// The light under the richest of them.
export const halo = (x) => (x?.level > 3 && !x.ways ? `<i class="fg-halo l${x.level}" style="--gl:${x.art}"><u></u></i>` : '');

// Some have pictures of their own in flight: to the side (wider than the others, to leave room for the hair and the robe behind
// them; mirrored for the other side), up the board, seen from behind, and down it, towards you.
const WAYS = ['bay', 'len', 'xuong'], inFlight = (x) => WAYS.map((w) => picsOf(x)[0].replace('.webp', `-${w}.webp`));
// Whoever flies, with all that is about them: swords in a fan behind their back, the one they stand on, and the wind. body:
// their picture as the page draws it. Everybody else is only that. The style is in table3d.css.
export function rider(x, body) {
  if (!x?.fly) return body;
  const [sword, many] = x.fly.split(' '), n = +many, wide = n > 5 ? 220 : n > 3 ? 170 : 90;
  const fan = Array.from({ length: n }, (_, i) => `<i style="--a:${(wide * (i / (n - 1) - 0.5)).toFixed(0)}deg;--i:${i}"></i>`).join('');
  const [c1, c2] = (x.glow || '').split(' '), light = x.glow ? `<span class="fg-aura" style="--p:${c1};--q:${c2}"><u></u><u></u>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<i style="--i:${i}"></i>`).join('')}</span>` : '';
  const bay = x.pose ? inFlight(x).map((src, i) => `<img class="fg-fly fg-${WAYS[i]}" src="${src}" alt="" loading="lazy" draggable="false">`).join('') : '';
  // Of the highest level: no swords while standing. A soft light like mist, the array of runes behind the back, wings of light for
  // gliding, and the swords only when that is the way taken (w-bay, w-kiem, w-dich on the piece, ty-phu-fx.js).
  if (x.ways) return `<span class="fg-rider myth l${x.level}" style="--gl:${x.art};--p:${c1};--q:${c2};--sw:url(/art/nhan-vat/buoc/${sword}.webp)"><span class="fg-mist"><u></u><u></u><u></u></span><i class="fg-seal"></i><span class="fg-wings"><u></u><u></u></span><span class="fg-swords">${fan}</span><i class="fg-ride"></i>${body}${bay}<span class="fg-motes">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<i style="--i:${i}"></i>`).join('')}</span></span>`;
  return `<span class="fg-rider l${x.level}" style="--gl:${x.art};--sw:url(/art/nhan-vat/buoc/${sword}.webp)">${light}<span class="fg-swords">${fan}</span><i class="fg-ride"></i>${body}${bay}<span class="fg-wind"><u></u><u></u><u></u></span></span>`;
}

// What seat i of this game has on: { skin, house, step }, each an item or undefined.
const worn = (S, i) => S.room?.players?.find((p) => p.i === i)?.w;
export const thing = (S, i, kind) => { const id = worn(S, i)?.[kind]; return (id && item(id)) || null; };
// The picture to show in place of the game's own, or null. What flies up at their steps is fetched along with it, to be there at the first one.
export const skinPic = (S, i) => { stepPics(thing(S, i, 'step')).forEach(painted); const x = thing(S, i, 'skin'); if (x?.pose) inFlight(x).forEach(painted); return x && painted(picsOf(x)[0]); };
export const housePic = (S, i, n = 1) => { const x = thing(S, i, 'house'); return x && painted(picsOf(x)[n - 1]); };
