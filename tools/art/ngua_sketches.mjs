// Cá Ngựa: which drawings of the page are painted over (sketch.mjs, ngua_list.py).
import { SKETCH, horse, homeArt } from '../../public/ca-ngua-art.js';
const big = (svg, bg, w = 1024, pad = 130) => [w, w, `<style>svg{display:block;width:${w - 2 * pad}px;height:${w - 2 * pad}px;overflow:visible}</style><div style="padding:${pad}px;background:${bg};width:${w - 2 * pad}px;height:${w - 2 * pad}px">${svg}</div>`];
const box = (inner) => `<svg viewBox="0 0 100 100">${inner}</svg>`;
const out = {
  horse: big(`<style>.ho{fill:#d23b2a;stroke:#8c1d14;stroke-width:1}.hm,.hb{fill:#8c1d14}.hl{fill:#f7a58f}ellipse{display:none}</style>${horse(0)}`, '#eef1f4', 1024, 90),
  home: [1344, 768, `<style>svg{display:block;width:1344px;height:768px}</style>${homeArt(true)}`],
};
const CARD = { so: '#f3dcae', lai: '#cfe0f0', phi: '#f0d3a0', bua: '#f4d9b0', day: '#dbe6c4', doi: '#e9e2cf', ra: '#f2d6b4' };
for (const k in SKETCH.trick) out['the-' + k] = big(box(SKETCH.trick[k]), CARD[k]);
const FIELD = { gio: '#d3eef8', mua: '#f9dcf1', co: '#e6f3d4', dinh: '#ffe3c2', bun: '#e6d4ba' };
for (const k in SKETCH.field) out['o-' + k] = big(box(SKETCH.field[k]), FIELD[k]);
export default out;
