// Victory effects with a painted beast (public/art/fx/, painted for us with ComfyUI on black; fx-stage.js makes the
// black see-through when it loads them): the tiger, the qilin and the koi. The beast leaps, gallops or swims in along a
// path of its own, moves while it is there - the koi's tail swings - roars once with everything at once, and leaves.
// (The dragon and the phoenix that fly about are films: fx-films.js.)
import { TAU, rnd, pick, ramp, art, once, sheet, actors } from './fx-stage.js';
import { night, while_ } from './fx-scenes-small.js';

const { flash, shock, rays, mist, bolt } = actors;

/* ---------- The beast ---------- */
// body: how it moves within itself.
//   tint: a filter over its picture
//   wave: { from, amp, len, speed } - rows of the picture below `from` (0 top, 1 bottom) swing sideways in a running wave
// plan(t) -> { x, y, h: height in pixels, a: 0..1, r: turn, hot: extra light }.
class Painted {
  constructor(pic, body, plan) { Object.assign(this, { pic, body, plan, add: true, z: 3 }); }
  step(dt, s) { this.p = this.plan(s.t); this.t = s.t; }
  draw(g) {
    const p = this.p, b = this.body, pic = art(this.pic);
    const src = b.tint && pic?.width ? once(`${this.pic} ${b.tint}`, () => sheet(pic.width, pic.height, (q) => { q.filter = b.tint; q.drawImage(pic, 0, 0); })) : pic;
    if (!src?.width || !p || p.a <= 0.01) return;
    const h = p.h, w = (h * src.width) / src.height, x0 = -w / 2, y0 = -h / 2;
    g.translate(p.x, p.y);
    g.rotate(p.r || 0);
    const paint = () => {
      if (b.wave) {
        const { from, amp, len, speed } = b.wave, n = 44, sh = src.height / n, dh = h / n;
        for (let i = 0; i < n; i++) {
          const v = (i + 0.5) / n, k = ramp(v, from, from + 0.25), dx = k ? amp * h * k * Math.sin((v / len) * TAU - this.t * speed) : 0;
          g.drawImage(src, 0, i * sh, src.width, sh + 1, x0 + dx, y0 + i * dh, w, dh + 1);
        }
      } else g.drawImage(src, x0, y0, w, h);
    };
    // laid on again for more light: once, and a part of once more
    for (let k = 1 + (p.hot || 0); k > 0.02; k--) {
      g.globalAlpha = Math.min(1, p.a * Math.min(1, k));
      paint();
    }
  }
}

// Where it is at time t, from moments [t, x, y, size, turn] (x and y parts of the screen): a smooth curve through them.
export function along(keys, t) {
  if (t <= keys[0][0]) return keys[0].slice(1);
  const last = keys.length - 1;
  if (t >= keys[last][0]) return keys[last].slice(1);
  let i = 0;
  while (keys[i + 1][0] < t) i++;
  const u = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(last, i + 2)];
  return [1, 2, 3, 4].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u));
}

const burst = (s, x, y, n, v, colors, more = {}) => { for (let i = 0; i < n * s.q; i++) { const a = rnd(0, TAU), q = rnd(0.15, 1) * v; s.light.emit({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 1.6, life: rnd(0.6, 1.6), size: rnd(1.1, 3), color: pick(colors), trail: 0.06, g: 60, ...more }); } };
const coins = (s, from, to, n) => s.every(from, to, n, () => s.air.emit({ shape: 'coin', x: rnd(0, s.W), y: -30, vy: rnd(0.25, 0.6) * s.H, g: s.H * 0.5, size: rnd(0.032, 0.06) * s.M, flip: rnd(0.8, 2), vr: rnd(-2, 2), shine: '#ffe9a0', floor: 0.45, life: 3.4 }));

// One scene. o: { pic, wide: a landscape picture, body (see Painted), keys: its way, in moments [t, x, y, size, turn],
// near: at the end it comes at you and fades, bob: (t) => up and down as a part of its height,
// sky, mists, glow: its colour, sparks: colours, roar: when it roars, more(s, at, times): what is its own }.
export function beast(o) {
  const dur = o.dur || 7.8, roar = o.roar || 3.3, go = dur - 1.8;
  return {
    needs: [o.pic], dur, dim: o.dim || 0.86, still: o.still || roar + 0.25, sky: o.sky,
    run(s) {
      const { W, H, M } = s, src = art(o.pic), k = src?.width ? src.width / src.height : o.wide ? 1.46 : 0.68;
      // as large as the screen lets it be; a wide one may stick out a little on a phone held upright
      const h = Math.min(H * (o.wide ? 0.72 : 0.9), (W * (o.wide ? 1.15 : 0.98)) / k);
      const at = { x: W / 2, y: H / 2, h };
      mist(s, o.mists, while_(0.1, dur - 0.2));
      s.join(new Painted(o.pic, { ...o.body, tint: o.tint }, (t) => {
        const [fx, fy, size, turn] = along(o.keys, t), hit = t > roar - 0.3 ? Math.exp(-((t - roar) ** 2) / 0.02) : 0, still = ramp(t, o.keys[1][0], o.keys[2][0]) * (1 - ramp(t, go - 0.3, go));
        const leave = o.near ? ramp(t, go, dur - 0.1) : 0, a = ramp(t, o.keys[0][0], o.keys[0][0] + 0.5) * (1 - leave ** 1.5) * (1 - ramp(t, dur - 0.35, dur));
        // where it stays a while it floats: a slow figure of eight
        const x = fx * W + still * Math.sin(t * 1.3) * M * 0.03, y = fy * H + still * Math.sin(t * 2.6) * M * 0.015 + (o.bob ? o.bob(t) * h : 0);
        const big = size * (1 + 0.02 * Math.sin(t * 2.1)) * (1 + 0.08 * hit) * (1 + leave ** 2 * 1.5);
        Object.assign(at, { x, y, h: h * big });
        return { x, y, h: h * big, a, r: turn + still * Math.sin(t * 1.3) * 0.025, hot: 0.2 + hit * 1.2 + (o.hot || 0) };
      }));
      // a soft light behind it, so that its darker parts are not holes
      s.join({ z: 2, add: true, draw: () => s.glow(at.x, at.y, at.h * 0.6, o.glow, 0.38 * ramp(s.t, o.keys[0][0], o.keys[1][0]) * (1 - ramp(s.t, go, dur))) });
      // light trailing behind it as it moves
      let px = null, py = null;
      s.join({ z: -1, step: () => { if (px != null) { const v = Math.hypot(at.x - px, at.y - py); for (let i = 0; i < Math.min(6, v / 6) * s.q; i++) s.light.emit({ x: at.x + rnd(-0.25, 0.25) * at.h, y: at.y + rnd(-0.3, 0.3) * at.h, vx: rnd(-30, 30), vy: rnd(-30, 30), life: rnd(0.4, 0.9), size: rnd(1, 2.6), color: pick(o.sparks), trail: 0.05 }); } px = at.x; py = at.y; } });
      rays(s, o.glow, 16, () => [at.x, at.y], while_(o.keys[2][0], go + 0.6, 0.8, 1.2));
      s.at(roar, () => { s.shake(1); flash(s, '#ffffff', 0.45, 0.6); burst(s, at.x, at.y, 220, M * 1.4, o.sparks); });
      for (let i = 0; i < 3; i++) s.at(roar + i * 0.26, () => shock(s, at.x, at.y, i % 2 ? '#ffffff' : o.glow, M * (0.9 + i * 0.2), 1.1));
      o.more?.(s, at, { roar, go, dur });
    },
  };
}

/* ---------- What each one brings ---------- */
const spot = (at, dx, dy) => ({ get x() { return at.x + dx * at.h; }, get y() { return at.y + dy * at.h; }, get h() { return at.h; } });
const drops = (s, at, n, v) => { for (let i = 0; i < n * s.q; i++) { const a = -Math.PI / 2 + rnd(-1.2, 1.2), q = rnd(0.4, 1) * v; s.light.emit({ x: at.x + rnd(-0.2, 0.2) * at.h, y: at.y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: s.H * 1.1, drag: 0.3, life: rnd(0.9, 1.7), size: rnd(1.2, 3), color: pick(['#ffffff', '#bfefff', '#7fd8ff', '#ffe9a0']), trail: 0.05 }); } };

// The gold dragon on film (public/art/fx/fx-than-long.webm or .mp4, made with Wan 2.2 out of the painting fx-rong-vang):
// the film plays over the stage, which brings the sky, mist, lightning and coins round it (clip.run). Where the film
// cannot play, the painting itself comes up and roars, as the other painted beasts do.
const FILM = { glow: '#ffc23c', sky: night('#4a1c08', '#090306'), sparks: ['#ffffff', '#ffe9a0', '#ffc23c', '#ff8a1f'], mists: [[0.2, 0.8, 0.8, '#8a3a10', 0.5, 0.1], [0.8, 0.75, 0.8, '#a8560f', 0.45, 0.1], [0.5, 0.15, 0.7, '#5a1a2a', 0.5, 0.1]] };
const lightning = (s, times) => { for (const t of times) s.at(t, () => { const x = rnd(0.08, 0.92) * s.W; bolt(s, x, -10, x + rnd(-0.1, 0.1) * s.W, s.H * rnd(0.55, 0.95), '#ffd98a', 1.2); flash(s, '#fff0c0', 0.2, 0.5); }); };
const filmed = {
  ...beast({ pic: 'fx-rong-vang', ...FILM, dur: 7.4, roar: 3.4,
    // it rises from below, stays, and goes up and away
    keys: [[0.5, 0.5, 1.35, 0.85, 0], [1.5, 0.5, 0.56, 0.97, 0], [2.3, 0.5, 0.48, 1, 0], [2.6, 0.5, 0.48, 1, 0], [5.6, 0.5, 0.48, 1, 0], [7.4, 0.5, -0.9, 1.05, 0]],
    more(s, at, { roar, go }) { lightning(s, [0.9, 1.8, roar, 4.6]); coins(s, roar + 0.3, go + 1, 22); },
  }),
  // in the film it opens its jaws 1.5 seconds in, and roars for a second
  clip: { name: 'fx-than-long', at: 0.45, h: 0.98, run(s) {
    const { W, H, M } = s, cx = W / 2, cy = H * 0.47, roar = 2;
    mist(s, FILM.mists, while_(0.1, 7.2));
    s.join({ z: 2, add: true, draw: () => s.glow(cx, cy, M * 0.55, FILM.glow, 0.3 * while_(0.4, 6.8, 1, 0.8)(s.t)) });
    rays(s, FILM.glow, 18, () => [cx, cy], while_(1, 6.9, 1, 1.2));
    s.every(0.5, 6.4, 60, () => s.light.emit({ x: cx + rnd(-0.5, 0.5) * M, y: H * rnd(0.6, 1), vy: -rnd(0.1, 0.35) * H, life: rnd(0.8, 1.8), size: rnd(1, 2.6), color: pick(FILM.sparks), wind: 50, twinkle: 5 }));
    lightning(s, [0.7, 1.4, roar, roar + 0.25, 4.4]);
    s.at(roar, () => { s.shake(1); flash(s, '#fff0c0', 0.45, 0.7); burst(s, cx, cy, 240, M * 1.4, FILM.sparks); });
    for (let i = 0; i < 3; i++) s.at(roar + i * 0.26, () => shock(s, cx, cy, i % 2 ? '#ffffff' : FILM.glow, M * (0.9 + i * 0.2), 1.1));
    coins(s, roar + 0.3, 6.6, 22);
  } },
};

export const PAINTED = {
  'than-long': filmed,
  'bach-ho': beast({
    pic: 'fx-bach-ho', wide: true, glow: '#9fc8ff', dur: 7.4, roar: 2.9, sky: night('#18224a', '#03040c'),
    sparks: ['#ffffff', '#d8e8ff', '#8fb8ff'],
    mists: [[0.25, 0.85, 0.8, '#2a3a8a', 0.45, 0.1], [0.75, 0.8, 0.8, '#3a4a9a', 0.45, 0.1]],
    // one leap in from the right, landing in the middle; one leap out to the left
    keys: [[0.7, 1.45, 0.75, 0.85, 0.2], [1.25, 0.95, 0.3, 0.95, 0.06], [1.8, 0.5, 0.48, 1, -0.04], [2.2, 0.5, 0.47, 1, 0], [5.6, 0.5, 0.47, 1, 0], [6.3, 0.15, 0.25, 1.05, -0.12], [7.4, -0.75, 0.6, 1.1, -0.2]],
    bob: (t) => Math.max(0, Math.sin(t * 2.4)) * -0.012,
    more(s, at, { roar, go }) {
      s.at(1.85, () => { s.shake(0.8); shock(s, at.x, at.y + at.h * 0.4, '#cfe0ff', s.M * 0.9, 0.9, 0.12); });
      for (const t of [1, 1.6, roar, roar + 0.15, roar + 0.5, 4.4, 5.1]) s.at(t, () => { const x = rnd(0.1, 0.9) * s.W; bolt(s, x, -10, at.x + rnd(-0.4, 0.4) * at.h, at.y + rnd(-0.2, 0.3) * at.h, '#9db4ff', 1.3); flash(s, '#c8d8ff', 0.2, 0.4); });
      s.every(roar, go, 3, () => { const a = rnd(0, TAU), r = at.h * 0.6; bolt(s, at.x + Math.cos(a) * r * 0.3, at.y + Math.sin(a) * r * 0.3, at.x + Math.cos(a) * r, at.y + Math.sin(a) * r * 0.7, '#cfe0ff', 0.6, 0.3); });
    },
  }),
  'ky-lan': beast({
    pic: 'fx-ky-lan', wide: true, glow: '#3affb0', dur: 7.6, roar: 3.2, sky: night('#0a3a2a', '#020a07'), hot: 0.1,
    sparks: ['#e0fff0', '#7affc8', '#2fd08a', '#ffe9a0'],
    mists: [[0.25, 0.8, 0.8, '#1a8a5a', 0.5, 0.1], [0.75, 0.75, 0.8, '#0f6a4a', 0.5, 0.1], [0.5, 0.15, 0.7, '#2a5a1a', 0.4, 0.08]],
    // it gallops in from the right, stops in the middle, and gallops on out to the left
    keys: [[0.7, 1.5, 0.5, 0.9, 0], [1.6, 0.9, 0.48, 0.96, -0.03], [2.5, 0.5, 0.47, 1, 0], [2.8, 0.5, 0.47, 1, 0], [5.8, 0.5, 0.47, 1, 0], [7.6, -0.7, 0.47, 1, 0.03]],
    bob: (t) => (t < 2.6 || t > 5.8 ? -Math.abs(Math.sin(t * 6)) * 0.04 : 0),
    more(s, at, { go }) {
      s.every(0.7, go + 1.8, 70, () => s.light.emit({ x: at.x + rnd(-0.45, 0.45) * at.h * 1.4, y: at.y + at.h * 0.42, vx: rnd(-20, 20), vy: -rnd(0.1, 0.35) * s.H, life: rnd(0.7, 1.5), size: rnd(1.2, 3), color: pick(['#7affc8', '#d8ffe8', '#ffe9a0']), wind: 60, twinkle: 5 }));
      s.every(1.2, go, 6, () => shock(s, rnd(0.1, 0.9) * s.W, rnd(0.15, 0.85) * s.H, pick(['#7affc8', '#ffe9a0']), s.M * rnd(0.08, 0.16), 0.9, 0.3));
    },
  }),
  'ca-chep': beast({
    pic: 'fx-ca-chep', glow: '#ff8a3c', dur: 8, roar: 3.6, sky: night('#0c3048', '#02080e'),
    sparks: ['#ffffff', '#bfefff', '#ffd23c', '#ff8a3c'],
    mists: [[0.25, 0.9, 0.8, '#1a6a8a', 0.5, 0.1], [0.75, 0.9, 0.8, '#2a7aa0', 0.5, 0.1], [0.5, 0.2, 0.7, '#8a4a10', 0.4, 0.08]],
    // it leaps out of the water below, hangs in the air a while as a dragon, and goes on up
    keys: [[0.8, 0.32, 1.35, 0.8, 0.5], [1.7, 0.45, 0.62, 0.95, 0.2], [2.6, 0.52, 0.45, 1, 0.02], [3.6, 0.5, 0.46, 1, 0], [6.2, 0.5, 0.46, 1, 0], [8, 0.7, -0.7, 1, 0.35]],
    body: { wave: { from: 0.45, amp: 0.04, len: 0.7, speed: 6 } },
    more(s, at, { roar, go }) {
      s.at(0.85, () => drops(s, { x: at.x, y: s.H * 0.98, h: at.h }, 160, s.H * 1.1));
      s.every(1, go, 40, () => drops(s, spot(at, 0.05, 0.4), 1, s.H * 0.5));
      s.at(roar, () => { drops(s, at, 200, s.H * 1.2); flash(s, '#fff3c0', 0.6, 0.8); });
      coins(s, roar + 0.3, go + 1, 18);
    },
  }),
};
