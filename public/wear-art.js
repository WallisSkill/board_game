// How the things to wear look (cosmetics-list.js says what they are made of): the rings of frames, the backs of cards and the
// cloths on the table, all put together from motifs.js. The higher the level, the more there is of it. A picture from
// art/cosmetic/ takes the place of a drawing as soon as its file is listed in PICTURES.
import { MOTIFS, motif, ring, star } from './motifs.js';

const PICTURES = new Set(['back-coup-an', 'back-coup-hong', 'back-coup-mat-na', 'back-meo-min-chan', 'back-meo-min-len', 'back-meo-min-trang', 'back-mien-tay-mong', 'back-mien-tay-sao', 'back-mien-tay-xuong', 'back-xep-mau-cau-vong', 'back-xep-mau-keo', 'back-xep-mau-set', 'felt-anh-dao', 'felt-bien', 'felt-hoang-gia', 'felt-sao', 'felt-xanh']); // art/cosmetic/<name>.webp
const HERE = new URL('.', import.meta.url).href; // also right under /v/<version>/
const made = new Map();
const once = (key, make) => made.get(key) ?? (made.set(key, make()), made.get(key));
const url = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const svg = (box, inner, more = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${more}>${inner}</svg>`;
const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${inner}</g>`;
// Colours in full, so that two digits more make them see-through.
export const full = (c) => (/^#...$/.test(c) ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c);
const words = (s) => (s ? s.split(' ').map(full) : []);

// Light from the top left on whatever is inside, as if it were cast in metal.
const CAST = '<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="a"/><feSpecularLighting in="a" surfaceScale="3.5" specularConstant=".75" specularExponent="26" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="38"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s"/><feComposite in="SourceGraphic" in2="s" operator="arithmetic" k1="0" k2=".94" k3=".8" k4="0"/></filter>';
// One motif by itself, as a background. m: [name, body, shine, lines]; flip: the mirror image; cast: in metal.
export const picture = (m, flip = false, cast = false) => once(`${m.join()} ${flip} ${cast}`, () => url(svg('-37 -37 74 74', `${cast ? CAST : ''}<g transform="scale(${flip ? -1 : 1} 1)"${cast ? ' filter="url(#b)"' : ''}>${motif(m)}</g>`)));

/* ---------- Frames ---------- */
// What the style sheet needs (wear.css): the ring, what sits on its corners and its top, and the light around it.
export const frameOf = (x) => once(x.id, () => {
  const [name, colors, own, glow] = x.art.split('|'), c = words(colors), m = name && [name, ...words(own)];
  const run = x.level > 3 ? `conic-gradient(from var(--spin),${[...c, ...c, c[0]].join()})` : `linear-gradient(125deg,${[...c, ...c, c[0]].join()})`;
  return `--ring:${run};${m ? `--m1:${picture(m, false, x.level > 3)};--m2:${picture(m, true, x.level > 3)};` : ''}${glow ? `--glow:${glow};` : ''}`;
});

/* ---------- The backs of cards, 100 x 140 ---------- */
// Pictures that are more than one motif.
const MADE = {
  rainbow: () => [['#e5383b', 34], ['#ff9f1c', 28], ['#f2b705', 22], ['#22a55b', 16], ['#2f6fe0', 10]].map(([c, r]) => `<path d="M${-r} 12a${r} ${r} 0 0 1 ${2 * r} 0" fill="none" stroke="${c}" stroke-width="6"/>`).join('') + '<g fill="#fff"><circle cx="-31" cy="15" r="7"/><circle cx="-23" cy="12" r="8"/><circle cx="-16" cy="16" r="6"/><circle cx="31" cy="15" r="7"/><circle cx="23" cy="12" r="8"/><circle cx="16" cy="16" r="6"/></g>',
  mooncat: (a, b, c) => `<circle r="32" fill="${a}"/><circle cx="-13" cy="-14" r="4" fill="${b}"/><circle cx="16" cy="-17" r="3" fill="${b}"/><path d="M-13 32c-3-14-2-23 3-28-3-5-4-11-3-19l8 6h10l8-6c1 8 0 14-3 19 5 5 6 14 3 28 8 1 14-3 13-10 5 9-2 16-13 16z" transform="translate(0 -5)" fill="${c}"/><path d="M-7-7l5 2M7-7L2-5" stroke="${a}" stroke-width="2" stroke-linecap="round"/>`,
  catqueen: (a, b, c) => at(0, 9, 0.9, motif(['cat', a, b, c])) + at(0, -24, 0.52, motif(['crown', '#ffd24a', '#ff4f9c', '#7a4a06'])),
};
const draw = (name, colors) => (MADE[name] ? MADE[name](...colors) : motif([name, ...colors]));
const corners = (x, y, inner) => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => `<g transform="translate(${sx > 0 ? x : 100 - x} ${sy > 0 ? y : 140 - y}) scale(${sx} ${sy})">${inner}</g>`).join('');
function backSvg(level, name, [top, low, ink], colors) {
  const pic = draw(name, colors), tiny = MOTIFS[name] ? motif([name, ink, ink, low]) : `<polygon points="${star(5, 26, 11)}" fill="${ink}"/>`, foil = level > 3 ? 'url(#f)' : ink;
  const curl = `<path d="M0 26C0 9 9 0 26 0M0 17c6 1 9-2 8-8M17 0c1 6-2 9-8 8M26 0c4 4 8 4 12 0M0 26c4 4 4 8 0 12" fill="none" stroke="${foil}" stroke-width="1.6" stroke-linecap="round"/><circle cx="11" cy="11" r="2.2" fill="${foil}"/>`;
  const petal = (r, w) => `<path d="M0 ${-r}C${w} ${-r - 7} ${w * 0.6} ${-r - 13} 0 ${-r - 16} ${-w * 0.6} ${-r - 13} ${-w} ${-r - 7} 0 ${-r}z" fill="none" stroke="${foil}" stroke-width="1"/>`;
  const layers = [
    `<rect width="100" height="140" fill="url(#g)"/>`,
    level === 1 ? `<rect width="100" height="140" fill="url(#d)" opacity=".22"/>` : `<rect width="100" height="140" fill="url(#p)" opacity="${level > 3 ? 0.16 : 0.24}"/>`,
    level > 3 && `<g transform="translate(50 70)" fill="${ink}" opacity="${level > 4 ? 0.2 : 0.14}">${ring(level > 4 ? 32 : 24, '<path d="M0-18L-3-92H3z"/>')}</g>`,
    `<circle cx="50" cy="70" r="${level > 2 ? 60 : 48}" fill="url(#h)"/>`,
    `<rect x="4.5" y="4.5" width="91" height="131" rx="7" fill="none" stroke="${foil}" stroke-width="${level > 3 ? 3 : 2.2}"/>`,
    level > 1 && `<rect x="9" y="9" width="82" height="122" rx="4" fill="none" stroke="${foil}" stroke-width=".8"/>`,
    level === 2 && corners(17, 17, at(0, 0, 0.17, tiny)),
    level === 3 && corners(13, 13, `<path d="M0 15A15 15 0 0 0 15 0M0 9A9 9 0 0 0 9 0" fill="none" stroke="${ink}" stroke-width="1.3"/><circle cx="3" cy="3" r="1.8" fill="${ink}"/>`),
    level > 3 && corners(13, 13, curl),
    level > 2 && `<g transform="translate(50 70)">${ring(level > 4 ? 16 : 12, petal(30, 5.5))}${level > 4 ? ring(16, petal(38, 4)) : ''}<circle r="${level > 3 ? 31 : 33}" fill="none" stroke="${foil}" stroke-width="1.4" ${level === 3 ? 'stroke-dasharray="3 2.5"' : ''}/></g>`,
    level > 3 && [22, 118].map((y) => at(50, y, level > 4 ? 0.26 : 0.2, level > 4 ? motif(['gem', colors[0], '#fff', low]) : tiny)).join(''),
    level > 4 && [[24, 46], [76, 46], [24, 94], [76, 94], [14, 70], [86, 70]].map(([x, y], i) => `<polygon points="${star(4, i > 3 ? 6 : 4.5, 1.2)}" transform="translate(${x} ${y})" fill="${foil}"/>`).join(''),
    at(50, 70, [0, 0.95, 0.95, 0.78, 0.82, 0.86][level], level > 3 ? `<g filter="url(#s)"><g filter="url(#b)">${pic}</g></g>` : pic),
  ];
  return svg('0 0 100 140', `<defs>${level > 3 ? CAST : ''}<linearGradient id="g" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient><radialGradient id="h"><stop stop-color="${top}"/><stop offset=".55" stop-color="${top}" stop-opacity=".8"/><stop offset="1" stop-color="${top}" stop-opacity="0"/></radialGradient>
    <linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="140" spreadMethod="reflect"><stop stop-color="${ink}"/><stop offset=".22" stop-color="#fff"/><stop offset=".4" stop-color="${ink}"/><stop offset=".62" stop-color="${ink}" stop-opacity=".65"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="${ink}"/></linearGradient><filter id="s" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${ink}" flood-opacity=".7"/></filter>
    <pattern id="d" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="5.5" cy="5.5" r="1.3" fill="${ink}"/></pattern><pattern id="p" width="19" height="19" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">${at(9.5, 9.5, 0.16, tiny, -45)}</pattern></defs>${layers.filter(Boolean).join('')}`, 'preserveAspectRatio="xMidYMid slice"');
}
const file = (name) => `url("${HERE}art/cosmetic/${name}.webp")`;
export const backOf = (x) => once(x.id, () => {
  const name = `back-${x.game}-${x.look.split(':')[1]}`, [pic, ground, colors] = x.art.split('|');
  return PICTURES.has(name) ? file(name) : url(backSvg(x.level, pic, words(ground), words(colors)));
});

/* ---------- Cloths ---------- */
const tile = (w, h, inner) => url(svg(`0 0 ${w} ${h}`, inner, `width="${w}" height="${h}"`));
const line = (c, o, w = 1.5) => `fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}"`;
const WEAVE = {
  lozenge: (c) => tile(40, 40, `<path d="M0 20L20 0l20 20-20 20z" ${line(c, 0.13)}/><path d="M20 15l5 5-5 5-5-5z" fill="${c}" fill-opacity=".13"/>`),
  dots: (c) => tile(36, 36, `<circle cx="9" cy="9" r="4" fill="${c}" fill-opacity=".2"/><circle cx="27" cy="27" r="4" fill="${c}" fill-opacity=".2"/>`),
  cross: (c) => tile(32, 32, `<path d="M8 4v8M4 8h8M24 20v8M20 24h8" ${line(c, 0.22, 2)} stroke-linecap="round"/>`),
  stripe: (c) => tile(34, 10, `<path d="M8 0v10" ${line(c, 0.14, 9)}/><path d="M20 0v10M25 0v10" ${line(c, 0.16, 1.4)}/>`),
  check: (c) => tile(52, 52, `<path d="M0 0h26v26H0zM26 26h26v26H26z" fill="${c}" fill-opacity=".09"/><path d="M0 0h52v52H0z" ${line(c, 0.08)}/>`),
  weave: (c) => tile(16, 16, `<path d="M1 4h6M9 12h6M4 9v6M12 1v6" ${line(c, 0.24, 3.4)} stroke-linecap="round"/>`),
  zig: (c) => tile(40, 24, `<path d="M0 18L10 6l10 12L30 6l10 12" ${line(c, 0.2, 2.4)}/><path d="M0 26L10 14l10 12 10-12 10 12M0 2l10-12L20 2 30-10 40 2" ${line(c, 0.1, 1.4)}/>`),
  hex: (c) => tile(36, 62.4, `<path d="M18 0v10.4L36 20.8v20.8L18 52v10.4M18 10.4L0 20.8v20.8L18 52" ${line(c, 0.22, 2)}/>`),
  scale: (c) => tile(40, 40, `<path d="M0 0a20 20 0 0 0 40 0M-20 20a20 20 0 0 0 40 0M20 20a20 20 0 0 0 40 0M8 0a12 12 0 0 0 24 0M-12 20a12 12 0 0 0 24 0M28 20a12 12 0 0 0 24 0" ${line(c, 0.17)}/>`),
  seigaiha: (c) => tile(60, 30, `<path d="M0 30a30 30 0 0 1 60 0M10 30a20 20 0 0 1 40 0M20 30a10 10 0 0 1 20 0M-30 15a30 30 0 0 1 60 0M-20 15a20 20 0 0 1 40 0M-10 15a10 10 0 0 1 20 0M30 15a30 30 0 0 1 60 0M40 15a20 20 0 0 1 40 0M50 15a10 10 0 0 1 20 0" ${line(c, 0.3)}/>`),
};
// Two motifs in turn on a diagonal, small stars between them.
const strewn = (names, colors, o) => tile(120, 120, `<g opacity="${o}">${at(30, 30, 0.56, motif([names[0], ...colors]), -14)}${at(90, 90, 0.56, motif([names[1] || names[0], ...colors]), 14)}<g fill="${colors[0]}"><polygon points="${star(4, 7, 1.6)}" transform="translate(90 30)"/><polygon points="${star(4, 7, 1.6)}" transform="translate(30 90)"/></g></g>`);
// The rosette in the middle of a rich one.
const rosette = (name, [a, b, c], rich) => url(svg('-112 -112 224 224', `<g opacity="${rich ? 0.62 : 0.5}"><g fill="none" stroke="${a}"><circle r="104" stroke-width="2"/><circle r="98" stroke-width=".8"/><circle r="48" stroke-width="1.6"/>${ring(rich ? 24 : 16, `<path d="M0-50C9-64 8-82 0-96-8-82-9-64 0-50z" stroke-width="1.2"/>`)}${rich ? ring(12, '<path d="M0-98C18-84 18-66 0-52-18-66-18-84 0-98z" stroke-width=".8"/><circle cy="-104" r="3.5" stroke-width="1.4"/>') : ''}</g>${ring(8, at(0, -74, rich ? 0.36 : 0.3, motif([rich ? 'gem' : 'spark', a, b, c])))}${at(0, 0, 1.25, motif([name, a, b, c]))}</g>`));
// A line all along the edge, however the table is shaped: the ellipse follows its box.
const rim = (a, b, from, w) => `radial-gradient(ellipse closest-side,transparent ${from}%,${a} ${from + 0.6}% ${from + w}%,transparent ${from + w + 0.6}% ${from + w + 2.4}%,${b} ${from + w + 3}% ${from + w + 3.6}%,transparent ${from + w + 4.2}%)`;
const LIGHT = 'radial-gradient(ellipse at 50% 38%,rgba(255,255,255,.13),rgba(0,0,0,.42) 88%)';
// The table in the middle (--felt), and the rest of the cloth around it, as far as the screen goes (--cloth).
export const feltOf = (x) => once(x.id, () => {
  const [name, cloth, colors, second] = x.art.split('|'), [mid, edge] = words(cloth), [a, b = '#ffffff', c = edge] = words(colors), names = words(name), ground = `radial-gradient(ellipse at 50% 42%,${mid},${edge} 92%)`;
  if (PICTURES.has('felt-' + x.look)) return `${LIGHT},${file('felt-' + x.look)} center/cover,${edge}`;
  const pattern = WEAVE[names[0]] ? WEAVE[names[0]](a) : strewn(names, [a, b, c], [0, 0, 0.42, 0.4, 0.15, 0.17][x.level]), size = WEAVE[names[0]] ? '' : x.level > 3 ? '/84px' : '/108px';
  return [
    LIGHT,
    x.level > 2 && rim(`${a}88`, `${b}66`, x.level > 4 ? 82 : 86, x.level > 4 ? 2.2 : 1.2),
    x.level > 3 && `${rosette(names[0], [a, b, c], x.level > 4)} center/auto ${x.level > 4 ? 78 : 64}% no-repeat`,
    second && `radial-gradient(ellipse at 22% 30%,${second}55,transparent 46%)`, second && `radial-gradient(ellipse at 80% 72%,${a}4d,transparent 48%)`,
    `${pattern} center${size}`, ground,
  ].filter(Boolean).join();
});
// Darker than the middle, so that the seats and the words on it stay easy to read. The richer ones have a quarter of a
// rosette in every corner, the richest ones light of their own as well.
export const clothOf = (x) => once('cloth ' + x.id, () => {
  const [name, cloth, colors, second] = x.art.split('|'), [mid, edge] = words(cloth), [a, b = '#ffffff', c = edge] = words(colors), names = words(name);
  const shade = 'radial-gradient(ellipse at 50% 40%,rgba(0,0,0,.18),rgba(0,0,0,.58) 95%)', ground = `radial-gradient(ellipse at 50% 38%,${mid},${edge} 82%)`;
  if (PICTURES.has('felt-' + x.look)) return `${shade},${file('felt-' + x.look)} center/cover,${edge}`;
  const woven = !!WEAVE[names[0]], pattern = woven ? WEAVE[names[0]](a) : strewn(names, [a, b, c], [0, 0, 0.4, 0.4, 0.26, 0.26][x.level]), big = x.level > 4 ? 460 : 360;
  const corner = x.level > 3 && rosette(names[0], [a, b, c], x.level > 4);
  return [
    shade,
    ...(corner ? ['left', 'right'].flatMap((h) => ['top', 'bottom'].map((v) => `${corner} ${h} ${-big / 2}px ${v} ${-big / 2}px/${big}px no-repeat`)) : []),
    second && `radial-gradient(ellipse at 12% 18%,${second}4d,transparent 42%)`, second && `radial-gradient(ellipse at 88% 78%,${a}40,transparent 44%)`,
    `${pattern} center${woven ? '' : '/132px'}`, ground,
  ].filter(Boolean).join();
});
