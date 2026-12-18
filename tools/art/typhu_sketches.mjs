// Cờ Tỷ Phú: which drawings of the page are painted over (sketch.mjs, typhu_list.py).
import { SKETCH } from '../../public/ty-phu-art.js';
const big = (inner, bg, pad = 130, w = 1024) => [w, w, `<style>svg{display:block;width:${w - 2 * pad}px;height:${w - 2 * pad}px;overflow:visible}</style><div style="padding:${pad}px;background:${bg};width:${w - 2 * pad}px;height:${w - 2 * pad}px"><svg viewBox="0 0 100 100">${inner}</svg></div>`];
const out = {};
for (const k in SKETCH.token) out['quan-' + k] = big(SKETCH.token[k], '#dfe6ea', 110);
for (const k in SKETCH.special) if (k !== 'market') out['o-' + k] = big(SKETCH.special[k], '#f3e3bd');
export default out;
