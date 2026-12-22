// The dragon and the phoenix of the victory effects, on film (public/art/fx/<name>.webm or .mp4). They are 3D models of our
// own (tools/art/beasts/), flown along a path and painted over by Wan 2.2 on this machine; the model also gives the
// in-between pictures, and where the beast is at each moment (way), so that sparks and fire here come off the right places.
// win-fx.js plays the film over the stage. Where it cannot play, and on the shelf of the shop, a picture out of it is shown.
import { TAU, rnd, pick, lerp, ramp, Fire, actors } from './fx-stage.js';
import { night, while_ } from './fx-scenes-small.js';
import { beast } from './fx-paint.js';

const { flash, shock, rays, mist, bolt } = actors;
const LONG = 6, START = 0.4; // seconds of film, and when it begins
// Twenty steps of the way, as parts of the picture. The dragon: its jaws, a point in front of them, its middle. The phoenix:
// its head, its breast, its tail.
const DRAGON = [[0.87, 0.47, 0.94, 0.61, 0.28, 0.21], [0.89, 0.62, 0.92, 0.8, 0.32, 0.23], [0.81, 0.75, 0.76, 0.91, 0.37, 0.26], [0.7, 0.84, 0.61, 0.97, 0.43, 0.28], [0.57, 0.89, 0.47, 0.98, 0.5, 0.28], [0.39, 0.88, 0.28, 0.92, 0.62, 0.28], [0.24, 0.78, 0.14, 0.77, 0.75, 0.31], [0.17, 0.65, 0.11, 0.6, 0.85, 0.43], [0.18, 0.47, 0.17, 0.39, 0.86, 0.61], [0.25, 0.34, 0.29, 0.27, 0.78, 0.73], [0.35, 0.28, 0.43, 0.26, 0.67, 0.82], [0.46, 0.27, 0.54, 0.28, 0.54, 0.86], [0.56, 0.28, 0.64, 0.32, 0.4, 0.84], [0.64, 0.31, 0.73, 0.38, 0.27, 0.77], [0.69, 0.39, 0.76, 0.52, 0.2, 0.68], [0.69, 0.48, 0.71, 0.64, 0.18, 0.59], [0.62, 0.51, 0.55, 0.63, 0.19, 0.5], [0.55, 0.53, 0.44, 0.63, 0.22, 0.43], [0.49, 0.53, 0.35, 0.62, 0.26, 0.37], [0.43, 0.51, 0.26, 0.6, 0.29, 0.34], [0.35, 0.47, 0.15, 0.52, 0.32, 0.31]];
const PHOENIX = [[0.4, 0.39, 0.4, 0.51, 0.34, 0.81], [0.41, 0.38, 0.41, 0.5, 0.36, 0.8], [0.44, 0.39, 0.43, 0.5, 0.38, 0.81], [0.47, 0.39, 0.46, 0.51, 0.4, 0.81], [0.49, 0.37, 0.49, 0.49, 0.42, 0.8], [0.53, 0.34, 0.52, 0.46, 0.45, 0.78], [0.56, 0.33, 0.55, 0.45, 0.48, 0.77], [0.59, 0.33, 0.58, 0.46, 0.5, 0.78], [0.61, 0.33, 0.6, 0.45, 0.52, 0.78], [0.63, 0.3, 0.62, 0.43, 0.56, 0.76], [0.64, 0.27, 0.63, 0.4, 0.59, 0.74], [0.63, 0.26, 0.63, 0.39, 0.64, 0.74], [0.61, 0.27, 0.61, 0.4, 0.66, 0.76], [0.59, 0.26, 0.59, 0.4, 0.66, 0.77], [0.56, 0.23, 0.57, 0.38, 0.63, 0.76], [0.53, 0.21, 0.54, 0.36, 0.6, 0.75], [0.52, 0.21, 0.52, 0.36, 0.55, 0.76], [0.5, 0.22, 0.5, 0.38, 0.51, 0.78], [0.49, 0.22, 0.49, 0.38, 0.47, 0.79], [0.49, 0.19, 0.48, 0.36, 0.45, 0.78], [0.48, 0.17, 0.48, 0.34, 0.44, 0.77]];

// Points of the way on the screen now: [[x, y], [x, y], [x, y]]. box: { w, h } of the film.
const where = (s, box, way) => {
  const k = ramp(s.t, START, START + LONG) * 20, i = Math.min(19, Math.floor(k)), v = way[i].map((a, j) => lerp(a, way[i + 1][j], k - i));
  return [0, 2, 4].map((j) => [s.W / 2 + (v[j] - 0.5) * box.w, s.H / 2 + (v[j + 1] - 0.5) * box.h]);
};
const spray = (s, x, y, n, v, colors, more = {}) => { for (let i = 0; i < n * s.q; i++) { const a = rnd(0, TAU), q = rnd(0.15, 1) * v; s.light.emit({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 1.6, life: rnd(0.6, 1.6), size: rnd(1.1, 3), color: pick(colors), trail: 0.05, g: 40, ...more }); } };
const coins = (s, from, to, n) => s.every(from, to, n, () => s.air.emit({ shape: 'coin', x: rnd(0, s.W), y: -30, vy: rnd(0.25, 0.6) * s.H, g: s.H * 0.5, size: rnd(0.032, 0.06) * s.M, flip: rnd(0.8, 2), vr: rnd(-2, 2), shine: '#ffe9a0', floor: 0.45, life: 3.4 }));
// what is left of it at the end: the whole picture goes up in sparks
const ashes = (s, box, colors) => s.every(5.75, 6.35, 900, () => { const a = rnd(0, TAU), r = rnd(0.55, 1), x = s.W / 2 + Math.cos(a) * r * box.w * 0.36, y = s.H / 2 + Math.sin(a) * r * box.h * 0.36; s.light.emit({ x, y, vx: Math.cos(a) * rnd(0, 0.35) * s.M, vy: Math.sin(a) * rnd(0, 0.3) * s.M - rnd(0, 0.15) * s.M, drag: 0.8, life: rnd(0.5, 1.2), size: rnd(1, 2.8), color: pick(colors), g: -50, wind: 90, twinkle: 6 }); });

// o: colours. tint: a filter that turns the film (and its picture) into another beast.
const dragon = (o) => ({
  ...beast({ pic: 'fx-rong-bay', wide: true, tint: o.tint, glow: o.glow, sky: o.sky, sparks: o.sparks, mists: o.mists, dur: 7.2, roar: 3.2, still: 2.75, keys: [[0.4, 1.3, 0.2, 0.8, 0], [1.4, 0.7, 0.42, 0.95, 0], [2.3, 0.5, 0.49, 1.05, 0], [2.6, 0.5, 0.49, 1.05, 0], [5.4, 0.5, 0.49, 1.05, 0], [7.2, -0.6, 0.2, 1.1, 0]] }),
  clip: { name: 'fx-rong-bay', at: START, h: 1.12, w: 1.35, tint: o.tint, run(s, box) {
    const { W, H, M } = s, at = () => where(s, box, DRAGON), roar = 4.75, fire = s.join(new Fire(o.fire || 0));
    mist(s, o.mists, while_(0.1, 7));
    s.join({ z: 2, add: true, draw: () => { const [a, , c] = at(), k = while_(0.4, 6.2, 0.8, 0.6)(s.t); s.glow(a[0], a[1], M * 0.42, o.glow, 0.4 * k, false); s.glow(c[0], c[1], M * 0.6, o.glow, 0.22 * k, false); } });
    // dust comes off it all the way
    s.every(0.5, 6.2, 110, () => { const [x, y] = pick(at()), r = box.h * 0.12; s.light.emit({ x: x + rnd(-r, r), y: y + rnd(-r, r), vx: rnd(-40, 40), vy: rnd(-30, 50), life: rnd(0.7, 1.7), size: rnd(0.9, 2.5), color: pick(o.sparks), g: 24, twinkle: 7 }); });
    for (const [t, x] of [[0.8, 0.16], [1.9, 0.85], [3.1, 0.24], [4.2, 0.7], [roar, 0.06], [roar + 0.2, 0.95]]) s.at(t, () => { bolt(s, x * W, -10, (x + rnd(-0.1, 0.1)) * W, H * rnd(0.55, 0.95), o.bolt, 1.2); flash(s, o.light, 0.2, 0.5); });
    rays(s, o.glow, 18, () => [W / 2, H / 2], ((k) => (q) => 0.45 * k(q))(while_(roar - 0.3, 6.6, 0.6, 0.8)));
    s.at(roar, () => { s.shake(1); flash(s, o.light, 0.28, 0.5); });
    for (let i = 0; i < 2; i++) s.at(roar + i * 0.3, () => shock(s, W / 2, H / 2, o.glow, M * (1 + i * 0.25), 1.2, 0.05));
    // its breath, from in front of the jaws, so that the head stays in sight
    s.every(roar, 6.05, 80, () => { const [a, b] = at(), q = Math.atan2(b[1] - a[1], b[0] - a[0]) + rnd(-0.24, 0.24), v = rnd(0.7, 1.7) * M; fire.emit(lerp(a[0], b[0], 0.45), lerp(a[1], b[1], 0.45), Math.cos(q) * v, Math.sin(q) * v, rnd(0.015, 0.04) * M, 0.8); if (Math.random() < 0.5) s.light.emit({ x: a[0], y: a[1], vx: Math.cos(q) * v * 1.3, vy: Math.sin(q) * v * 1.3, life: rnd(0.4, 0.9), size: rnd(1, 2.6), color: pick(o.sparks), trail: 0.04 }); });
    if (o.coins) coins(s, roar + 0.2, 6.4, 24);
    ashes(s, box, o.sparks);
  } },
});

const phoenix = (o) => ({
  ...beast({ pic: 'fx-phuong-bay', wide: true, tint: o.tint, glow: o.glow, sky: o.sky, sparks: o.sparks, mists: o.mists, dur: 7.2, roar: 3.2, still: 2.75, keys: [[0.4, 0.5, 1.4, 0.85, 0], [1.4, 0.5, 0.62, 0.97, 0], [2.3, 0.5, 0.49, 1.05, 0], [2.6, 0.5, 0.49, 1.05, 0], [5.4, 0.5, 0.49, 1.05, 0], [7.2, 0.5, -0.8, 1.1, 0]] }),
  clip: { name: 'fx-phuong-bay', at: START, h: 1.14, w: 1.5, tint: o.tint, run(s, box) {
    const { W, H, M } = s, at = () => where(s, box, PHOENIX), cry = 4.5, fire = s.join(new Fire());
    mist(s, o.mists, while_(0.1, 7));
    s.join({ z: 2, add: true, draw: () => { const [, b, c] = at(), k = while_(0.4, 6.2, 0.8, 0.6)(s.t); s.glow(b[0], b[1], M * 0.6, o.glow, 0.42 * k, false); s.glow(c[0], c[1], M * 0.45, o.glow, 0.25 * k, false); } });
    s.every(0, 6, 46, () => fire.emit(rnd(-0.05, 1.05) * W, H + 10, rnd(-20, 20), -rnd(0.05, 0.28) * M, rnd(0.03, 0.06) * M, 1.1)); // the fire it rises from
    s.every(0.5, 6.2, 120, () => { const l = at(), [x, y] = Math.random() < 0.6 ? l[2] : l[1], r = box.h * 0.2; s.light.emit({ x: x + rnd(-r, r) * 1.4, y: y + rnd(-r, r) * 0.7, vx: rnd(-50, 50), vy: rnd(-20, 90), life: rnd(0.8, 1.9), size: rnd(1, 3), color: pick(o.sparks), to: '#8c1206', g: -24, wind: 200 }); });
    rays(s, o.glow, 18, () => at()[1], ((k) => (q) => 0.6 * k(q))(while_(1.2, 6.6, 1, 0.8)));
    for (const t of [START + 0.1, cry]) s.at(t, () => { s.shake(t === cry ? 0.8 : 0.4); flash(s, o.light, 0.5, 0.7); const [, b] = at(); shock(s, ...b, o.glow, M * 0.95, 1.2); spray(s, ...b, 170, M * 1.2, o.sparks); });
    s.at(cry + 0.3, () => shock(s, ...at()[1], '#ffffff', M * 1.1, 1.1));
    ashes(s, box, o.sparks);
  } },
});

const M3 = (a, b, c) => [[0.2, 0.75, 0.7, a, 0.45, 0.1], [0.8, 0.7, 0.75, b, 0.4, 0.08], [0.5, 0.15, 0.7, c, 0.45, 0.1]];
export const FILMS = {
  rong: dragon({ glow: '#ffb52e', sky: night('#4a1c08', '#090306'), mists: M3('#8a3a10', '#a8560f', '#5a1a2a'), bolt: '#ffd98a', light: '#fff0c0', sparks: ['#ffffff', '#ffe9a0', '#ffc23c', '#ff8a1f'], coins: true }),
  'bang-long': dragon({ tint: 'hue-rotate(172deg) saturate(.85) brightness(1.25)', fire: 1, glow: '#7ad4ff', sky: night('#0c2a4a', '#02060e'), mists: M3('#1a5a8a', '#2a7ab0', '#123a6a'), bolt: '#bfe8ff', light: '#e0f6ff', sparks: ['#ffffff', '#d8f6ff', '#8fe0ff', '#3fa8ff'] }),
  phuong: phoenix({ glow: '#ff8a1f', sky: night('#4a0f08', '#0a0204'), mists: M3('#a82a08', '#c8400c', '#7a1408'), light: '#ffdf9a', sparks: ['#fff0a0', '#ffd23c', '#ff8a1f', '#ff5a14'] }),
  'chu-tuoc': phoenix({ tint: 'hue-rotate(-13deg) saturate(1.3) contrast(1.12) brightness(.95)', glow: '#ff3a1f', sky: night('#4a0610', '#0a0103'), mists: M3('#8a0a1a', '#a81428', '#5a0618'), light: '#ffc0a0', sparks: ['#ffe0c0', '#ff8a5a', '#ff3a1f', '#ff1446'] }),
};
