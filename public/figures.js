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
// The light under the richest of them.
export const halo = (x) => (x?.level > 3 ? `<i class="fg-halo l${x.level}" style="--gl:${x.art}"><u></u></i>` : '');

// What seat i of this game has on: { skin, house, step }, each an item or undefined.
const worn = (S, i) => S.room?.players?.find((p) => p.i === i)?.w;
export const thing = (S, i, kind) => { const id = worn(S, i)?.[kind]; return (id && item(id)) || null; };
// The picture to show in place of the game's own, or null.
export const skinPic = (S, i) => { const x = thing(S, i, 'skin'); return x && painted(picsOf(x)[0]); };
export const housePic = (S, i, n = 1) => { const x = thing(S, i, 'house'); return x && painted(picsOf(x)[n - 1]); };
