// The beasts of the victory effects, on film (public/art/fx/<name>.webm or .mp4), made on this machine (tools/art/beasts/).
// The dragon is a 3D model of our own, flown along a path and painted over by Wan 2.2; where its jaws are at each moment is
// known (DRAGON), so its fire comes off the right place. The others are paintings that Wan 2.2 brought to life (living).
// win-fx.js plays the film over the stage. Where it cannot play, and on the shelf of the shop, a picture is shown.
import { TAU, rnd, pick, lerp, ramp, Fire, actors } from './fx-stage.js';
import { night, while_ } from './fx-scenes-small.js';
import { PAINTED, beast, along } from './fx-paint.js';

const { flash, shock, rays, mist, bolt } = actors;
const LONG = 6, START = 0.4; // seconds of film, and when it begins
// Twenty steps of the dragon's way, as parts of the picture: its jaws, a point in front of them, its middle.
const DRAGON = [[0.88, 0.5, 0.94, 0.6, 0.16, 0.21], [0.89, 0.65, 0.92, 0.79, 0.2, 0.22], [0.8, 0.77, 0.76, 0.89, 0.24, 0.23], [0.69, 0.84, 0.61, 0.93, 0.31, 0.23], [0.55, 0.88, 0.46, 0.91, 0.38, 0.24], [0.38, 0.87, 0.28, 0.88, 0.46, 0.24], [0.23, 0.79, 0.15, 0.77, 0.56, 0.26], [0.16, 0.65, 0.12, 0.6, 0.66, 0.3], [0.18, 0.46, 0.18, 0.38, 0.77, 0.38], [0.26, 0.32, 0.29, 0.24, 0.84, 0.48], [0.36, 0.25, 0.42, 0.2, 0.87, 0.64], [0.47, 0.24, 0.54, 0.21, 0.77, 0.73], [0.57, 0.27, 0.64, 0.27, 0.65, 0.77], [0.65, 0.33, 0.72, 0.38, 0.53, 0.8], [0.68, 0.43, 0.72, 0.54, 0.42, 0.82], [0.64, 0.49, 0.61, 0.59, 0.34, 0.81], [0.58, 0.54, 0.5, 0.62, 0.27, 0.78], [0.52, 0.61, 0.42, 0.72, 0.22, 0.73], [0.46, 0.67, 0.34, 0.81, 0.18, 0.68], [0.4, 0.73, 0.26, 0.89, 0.15, 0.61], [0.34, 0.78, 0.19, 0.96, 0.15, 0.54]];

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
    rays(s, o.glow, 18, () => at()[0], ((k) => (q) => 0.45 * k(q))(while_(roar - 0.3, 6.6, 0.6, 0.8)));
    s.at(roar, () => { s.shake(1); flash(s, o.light, 0.28, 0.5); });
    for (let i = 0; i < 2; i++) s.at(roar + i * 0.3, () => shock(s, ...at()[0], o.glow, M * (1 + i * 0.25), 1.2, 0.05));
    // its breath: out of the jaws, the way the snout points
    s.every(roar, 6.05, 260, () => {
      const [a, b] = at(), q = Math.atan2(b[1] - a[1], b[0] - a[0]) + rnd(-0.24, 0.24), k = Math.random() ** 1.4, far = M * (0.55 * k * ramp(s.t, roar, roar + 0.5) - 0.07), v = rnd(0.7, 1.8) * M, x = a[0] + Math.cos(q) * far, y = a[1] + Math.sin(q) * far;
      fire.emit(x, y, Math.cos(q) * v, Math.sin(q) * v, (0.022 + 0.06 * k) * M, 0.75);
      if (Math.random() < 0.5) s.light.emit({ x, y, vx: Math.cos(q) * v * 1.4, vy: Math.sin(q) * v * 1.4, life: rnd(0.4, 1), size: rnd(1.2, 3), color: pick(o.sparks), trail: 0.05 });
    });
    if (o.coins) coins(s, roar + 0.2, 6.4, 24);
    ashes(s, box, o.sparks);
  } },
});

// A painting that came to life: Wan 2.2 made the film out of it, both halves of the model (tools/art/beasts/live.py). base: the
// scene of the painting itself, for where the film cannot play. keys: its flight over the screen, in moments [t, x, y, size,
// turn], from the middle, as parts of the screen (none: it stays in the middle). roar: when it roars. more(s, at): what is its own.
const living = (base, o) => {
  const from = o.at || START, to = from + LONG, way = o.keys ? (t) => along(o.keys, t) : null;
  return { ...base, clip: { name: o.name, at: from, h: o.h, w: o.w, tint: o.tint, way, run(s, box) {
    const { W, H, M } = s, at = () => { const [x, y, z] = way ? way(s.t) : [0, 0, 1]; return { x: W * (0.5 + x), y: H * (0.5 + y), h: box.h * z, w: box.w * z }; };
    mist(s, o.mists, while_(0.1, to + 0.6));
    s.join({ z: 2, add: true, draw: () => { const a = at(); s.glow(a.x, a.y, Math.max(a.h, a.w) * 0.55, o.glow, 0.24 * while_(from, to - 0.2, 0.8, 0.6)(s.t), false); } });
    rays(s, o.glow, 18, () => { const a = at(); return [a.x, a.y]; }, ((k) => (q) => 0.24 * k(q))(while_(o.roar - 0.8, to + 0.1, 0.9, 0.8)));
    s.every(from, to - 0.2, 110, () => { const a = at(); s.light.emit({ x: a.x + rnd(-0.45, 0.45) * a.w, y: a.y + rnd(-0.4, 0.45) * a.h, vx: rnd(-40, 40), vy: rnd(-60, 30), life: rnd(0.7, 1.8), size: rnd(1, 2.8), color: pick(o.sparks), g: -20, wind: 80, twinkle: 6 }); });
    s.at(o.roar, () => { const a = at(); s.shake(1); flash(s, o.light, 0.2, 0.5); spray(s, a.x, a.y, 200, M * 1.3, o.sparks); });
    for (let i = 0; i < 3; i++) s.at(o.roar + i * 0.26, () => { const a = at(); shock(s, a.x, a.y, i % 2 ? '#ffffff' : o.glow, M * (0.9 + i * 0.2), 1.1); });
    o.more?.(s, at);
    // what is left of it at the end goes up in sparks
    s.every(to - 0.65, to - 0.05, 900, () => { const b = at(), a = rnd(0, TAU), r = rnd(0.3, 1), x = b.x + Math.cos(a) * r * b.w * 0.36, y = b.y + Math.sin(a) * r * b.h * 0.36; s.light.emit({ x, y, vx: Math.cos(a) * rnd(0, 0.35) * M, vy: Math.sin(a) * rnd(0, 0.3) * M - rnd(0, 0.15) * M, drag: 0.8, life: rnd(0.5, 1.2), size: rnd(1, 2.8), color: pick(o.sparks), g: -50, wind: 90, twinkle: 6 }); });
  } } };
};

// The phoenix comes in from afar in one wide bend, beating its wings, grows as it nears, and stays before us.
const phoenix = (o) => living(beast({ pic: o.name, wide: o.wide, glow: o.glow, sky: o.sky, sparks: o.sparks, mists: o.mists, dur: 7.2, roar: 3.2, still: 2.75, keys: [[0.4, 0.5, 1.4, 0.85, 0], [1.4, 0.5, 0.62, 0.97, 0], [2.3, 0.5, 0.49, 1.05, 0], [2.6, 0.5, 0.49, 1.05, 0], [5.4, 0.5, 0.49, 1.05, 0], [7.2, 0.5, -0.8, 1.1, 0]] }), {
  roar: 4.3, ...o,
  // side: 1 comes in from the right, -1 from the left: the way it looks
  keys: [[0.4, 0.52, 0.3, 0.34, -0.16], [1.3, 0.16, 0.12, 0.46, -0.12], [2.2, -0.14, -0.04, 0.62, 0.02], [3.1, -0.1, -0.05, 0.82, 0.08], [4, 0, 0, 1, 0], [5.4, 0, 0, 1.03, 0], [6.6, 0, -0.03, 1.06, 0]].map(([t, x, y, z, r]) => [t, x * o.side, y, z, r * o.side]),
  more(s, at) {
    const fire = s.join(new Fire()), { W, H, M } = s;
    s.every(0, 6, 46, () => fire.emit(rnd(-0.05, 1.05) * W, H + 10, rnd(-20, 20), -rnd(0.05, 0.28) * M, rnd(0.03, 0.06) * M, 1.1)); // the fire it rises from
    s.every(0.5, 6.1, 60, () => { const a = at(); s.light.emit({ x: a.x + rnd(0, 0.45) * a.w, y: a.y + rnd(0, 0.45) * a.h, vx: rnd(20, 160), vy: rnd(-10, 90), life: rnd(0.8, 1.9), size: rnd(1, 3), color: pick(o.sparks), to: '#8c1206', g: -24, wind: 120 }); }); // off its tail
  },
});

const M3 = (a, b, c) => [[0.2, 0.75, 0.7, a, 0.45, 0.1], [0.8, 0.7, 0.75, b, 0.4, 0.08], [0.5, 0.15, 0.7, c, 0.45, 0.1]];
export const FILMS = {
  rong: dragon({ glow: '#ffb52e', sky: night('#4a1c08', '#090306'), mists: M3('#8a3a10', '#a8560f', '#5a1a2a'), bolt: '#ffd98a', light: '#fff0c0', sparks: ['#ffffff', '#ffe9a0', '#ffc23c', '#ff8a1f'], coins: true }),
  'bang-long': dragon({ tint: 'hue-rotate(172deg) saturate(.85) brightness(1.25)', fire: 1, glow: '#7ad4ff', sky: night('#0c2a4a', '#02060e'), mists: M3('#1a5a8a', '#2a7ab0', '#123a6a'), bolt: '#bfe8ff', light: '#e0f6ff', sparks: ['#ffffff', '#d8f6ff', '#8fe0ff', '#3fa8ff'] }),
  phuong: phoenix({ name: 'fx-phuong-bay', side: 1, h: 1.16, w: 1.3, glow: '#ff8a1f', sky: night('#4a0f08', '#0a0204'), mists: M3('#a82a08', '#c8400c', '#7a1408'), light: '#ffdf9a', sparks: ['#fff0a0', '#ffd23c', '#ff8a1f', '#ff5a14'] }),
  'chu-tuoc': phoenix({ name: 'fx-chu-tuoc', side: -1, h: 1.14, w: 1.22, glow: '#ff3a1f', sky: night('#4a0610', '#0a0103'), mists: M3('#8a0a1a', '#a81428', '#5a0618'), light: '#ffc0a0', sparks: ['#ffe0c0', '#ff8a5a', '#ff3a1f', '#ff1446'] }),
  'bach-ho': living({ ...PAINTED['bach-ho'], still: 2.55 }, { name: 'fx-bach-ho', at: 0.7, h: 0.92, w: 1.3, roar: 2.9, glow: '#9fc8ff', light: '#c8d8ff', sparks: ['#ffffff', '#d8e8ff', '#8fb8ff'], mists: [[0.25, 0.85, 0.8, '#2a3a8a', 0.45, 0.1], [0.75, 0.8, 0.8, '#3a4a9a', 0.45, 0.1]], more(s, at) {
    for (const t of [0.6, 1.3, 2.2, 2.9, 3.05, 3.5, 4.4, 5.4]) s.at(t, () => { const a = at(), x = rnd(0.05, 0.95) * s.W; bolt(s, x, -10, a.x + rnd(-0.55, 0.55) * a.w, a.y + rnd(0, 0.45) * a.h, '#9db4ff', 1.3); flash(s, '#c8d8ff', 0.2, 0.4); });
  } }),
  'ky-lan': living({ ...PAINTED['ky-lan'], still: 2.85 }, { name: 'fx-ky-lan', at: 0.7, h: 0.98, w: 1.35, roar: 3.6, keys: [[0.7, 0.55, 0.02, 0.82, 0], [1.6, 0.24, 0, 0.92, 0], [2.6, 0.03, 0, 1, 0], [3.8, 0, 0, 1.02, 0], [5.2, -0.02, 0, 1.03, 0], [6.7, -0.3, 0, 1.05, 0]], glow: '#3affb0', light: '#d8ffe8', sparks: ['#e0fff0', '#7affc8', '#2fd08a', '#ffe9a0'], mists: [[0.25, 0.8, 0.8, '#1a8a5a', 0.5, 0.1], [0.75, 0.75, 0.8, '#0f6a4a', 0.5, 0.1], [0.5, 0.15, 0.7, '#2a5a1a', 0.4, 0.08]], more(s) {
    s.every(1.2, 6, 6, () => shock(s, rnd(0.1, 0.9) * s.W, rnd(0.15, 0.85) * s.H, pick(['#7affc8', '#ffe9a0']), s.M * rnd(0.08, 0.16), 0.9, 0.3));
  } }),
  'ca-chep': living({ ...PAINTED['ca-chep'], still: 3.2 }, { name: 'fx-ca-chep', at: 0.9, h: 1, w: 1.1, roar: 4, glow: '#ff8a3c', light: '#fff3c0', sparks: ['#ffffff', '#bfefff', '#ffd23c', '#ff8a3c'], mists: [[0.25, 0.9, 0.8, '#1a6a8a', 0.5, 0.1], [0.75, 0.9, 0.8, '#2a7aa0', 0.5, 0.1], [0.5, 0.2, 0.7, '#8a4a10', 0.4, 0.08]],
    // it leaps out of the water below
    keys: [[0.9, -0.12, 0.75, 0.8, 0.3], [1.7, -0.05, 0.1, 0.9, 0.12], [2.5, 0.01, -0.03, 0.97, -0.06], [3.3, 0.02, 0.01, 1, 0.05], [4.1, -0.01, -0.02, 1.02, -0.05], [4.9, -0.02, 0.01, 1, 0.04], [5.7, 0.01, -0.03, 1, -0.05], [6.9, 0.04, -0.14, 1.02, 0.06]], more(s) {
      const splash = (n, v) => { for (let i = 0; i < n * s.q; i++) { const a = -Math.PI / 2 + rnd(-1.2, 1.2), q = rnd(0.4, 1) * v; s.light.emit({ x: s.W * (0.4 + rnd(-0.12, 0.12)), y: s.H, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: s.H * 1.1, drag: 0.3, life: rnd(0.9, 1.7), size: rnd(1.2, 3), color: pick(['#ffffff', '#bfefff', '#7fd8ff', '#ffe9a0']), trail: 0.05 }); } };
      s.at(1, () => splash(200, s.H * 1.15));
      s.at(1.25, () => splash(120, s.H * 0.8));
      coins(s, 4.3, 6.8, 18);
    } }),
};
