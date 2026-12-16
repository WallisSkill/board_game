// The stage for victory effects: one canvas over the whole screen, and what every scene (fx-scenes.js) is built from -
// light, sparks, fire, things that tumble through the air, lightning, shock waves. Everything is drawn anew each frame from
// its own state, so a scene can also be run silently up to a moment and looked at there: that is how the shop gets its stills.
import { picture } from './wear-art.js';

export const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const ramp = (t, a, b) => clamp((t - a) / (b - a)); // 0 before a, 1 after b
export const out = (k) => 1 - (1 - k) ** 3, inOut = (k) => k * k * (3 - 2 * k), back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
export const mix = (p, q, k) => { const a = parseInt(p.slice(1), 16), b = parseInt(q.slice(1), 16), f = (s) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, k)); return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1); };

/* ---------- Pictures made once ---------- */
const made = new Map();
export const once = (key, make) => { if (!made.has(key)) made.set(key, make()); return made.get(key); };
export function sheet(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
// A soft ball of light; hot: white in the middle.
export const glow = (color, hot = true) => once(`glow ${color} ${hot}`, () => sheet(96, 96, (g) => {
  const r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  if (hot) r.addColorStop(0, 'rgba(255,255,255,1)'), r.addColorStop(0.12, rgba(mix(color, '#ffffff', 0.65), 0.95));
  else r.addColorStop(0, rgba(color, 0.9));
  r.addColorStop(0.3, rgba(color, 0.5));
  r.addColorStop(0.6, rgba(color, 0.13));
  r.addColorStop(1, rgba(color, 0));
  g.fillStyle = r;
  g.fillRect(0, 0, 96, 96);
}));
// A torn cloud, for smoke, nebulas and mist.
export const cloud = (color, seed = 0) => once(`cloud ${color} ${seed}`, () => sheet(256, 256, (g) => {
  const puff = glow(color, false);
  for (let i = 0; i < 46; i++) {
    const a = rnd(0, TAU), d = rnd(0, 78) * Math.sqrt(Math.random()), s = rnd(34, 110);
    g.globalAlpha = rnd(0.05, 0.22);
    g.drawImage(puff, 128 + Math.cos(a) * d - s / 2, 128 + Math.sin(a) * d * 0.8 - s / 2, s, s);
  }
}));
// Motifs have to be read from their SVG first. m: [name, body, shine, lines] as in motifs.js.
const loaded = new Map();
// A name alone is a painting in public/art/fx/ (fx-paint.js), kept as it is.
export const load = (list) => Promise.all(list.map(async (m) => {
  const key = typeof m === 'string' ? m : m.join();
  if (loaded.has(key)) return;
  if (typeof m === 'string') {
    const img = new Image();
    img.src = `/art/fx/${m}.webp`;
    if (!(await img.decode().then(() => true, () => false))) return;
    // Its black background becomes see-through: the dark that reaches the edge of the picture, fading as it gets brighter.
    // Dark inside the beast (a tiger's stripes, a shadow under a wing) is not reached from the edge, and stays.
    return void loaded.set(key, sheet(img.naturalWidth, img.naturalHeight, (g, w, h) => {
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, w, h), p = d.data, DARK = 28, out = new Uint8Array(w * h), todo = new Int32Array(w * h);
      const top = (i) => Math.max(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]);
      let n = 0;
      for (let x = 0; x < w; x++) for (const y of [0, h - 1]) todo[n++] = y * w + x;
      for (let y = 0; y < h; y++) for (const x of [0, w - 1]) todo[n++] = y * w + x;
      while (n) {
        const i = todo[--n];
        if (out[i] || top(i) >= DARK) continue;
        out[i] = 1;
        const x = i % w;
        if (x > 0) todo[n++] = i - 1;
        if (x < w - 1) todo[n++] = i + 1;
        if (i >= w) todo[n++] = i - w;
        if (i < w * (h - 1)) todo[n++] = i + w;
      }
      for (let i = 0; i < w * h; i++) {
        if (!out[i]) continue;
        const v = top(i), a = (v / DARK) * 255;
        if (v < 3) { p[i * 4 + 3] = 0; continue; }
        for (let c = 0; c < 3; c++) p[i * 4 + c] = Math.min(255, (p[i * 4 + c] * 255) / a);
        p[i * 4 + 3] = a;
      }
      g.putImageData(d, 0, 0);
    }));
  }
  const img = new Image();
  img.src = picture(m, false, true).slice(5, -2);
  await img.decode().catch(() => {});
  const full = sheet(160, 160, (g) => { try { g.drawImage(img, 0, 0, 160, 160); } catch {} });
  const tiny = sheet(22, 22, (g) => { g.imageSmoothingQuality = 'high'; g.drawImage(full, 0, 0, 22, 22); });
  loaded.set(key, { full, soft: sheet(120, 120, (g) => { g.imageSmoothingQuality = 'high'; g.drawImage(tiny, 0, 0, 120, 120); }) });
}));
export const art = (m) => loaded.get(typeof m === 'string' ? m : m.join()); // { full, soft }: soft is out of focus; a painting: the image

/* ---------- The stage ---------- */
// An actor: { step(dt, s)?, draw(g, s)?, z, add: adds its light to what is below, from, to: when it is there }.
export class Stage {
  constructor(g, W, H, q = 1) {
    Object.assign(this, { g, W, H, q, t: 0, M: Math.min(W, H), U: Math.min(W, H * 1.35) / 100, actors: [], jolt: 0, dim: 0, sky: null });
    this.light = this.join(new Sparks()); // additive, above
    this.air = this.join(new Things()); // solid things
  }
  join(a, from = 0, to = Infinity) {
    a.from = from;
    a.to = to;
    a.z ??= 0;
    this.actors.push(a);
    this.actors.sort((x, y) => x.z - y.z);
    return a;
  }
  // Once, at this moment.
  at(when, run) { this.join({ z: -99, step() { if (!this.gone) { this.gone = true; run(); } } }, when); }
  // again and again, n times a second between two moments.
  every(from, to, n, run) {
    let due = 0;
    this.join({ z: -99, step: (dt) => { for (due += dt * n * this.q; due >= 1; due--) run(); } }, from, to);
  }
  shake(k = 1) { this.jolt = Math.max(this.jolt, k); }
  step(dt) {
    this.t += dt;
    this.jolt = Math.max(0, this.jolt - dt * 1.7);
    for (const a of this.actors) if (this.t >= a.from && this.t <= a.to) { a.step?.(dt, this); a.alive = true; }
    this.actors = this.actors.filter((a) => this.t <= a.to && !a.gone);
  }
  draw(k) {
    const { g, W, H } = this;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    if (this.dim > 0) {
      g.globalAlpha = this.dim;
      g.fillStyle = this.sky ? this.sky(g, W, H) : '#05030a';
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
    }
    const j = this.jolt ** 2 * this.M * 0.03;
    if (j > 0.2) g.translate(rnd(-j, j), rnd(-j, j));
    for (const a of this.actors) {
      if (!a.draw || !a.alive) continue; // nothing is drawn before its first step: until then it does not know where it is
      g.save();
      g.globalCompositeOperation = a.add ? 'lighter' : 'source-over';
      a.draw(g, this);
      g.restore();
    }
  }
  glow(x, y, r, color, a = 1, hot = true) {
    if (a <= 0.004 || r <= 0) return;
    this.g.globalAlpha = Math.min(1, a);
    this.g.drawImage(glow(color, hot), x - r, y - r, r * 2, r * 2);
  }
}

/* ---------- Sparks ---------- */
// p: { x, y, vx, vy, life, size, color, g: gravity, drag, trail: seconds of tail, twinkle, to: the colour it cools to, swirl }
export class Sparks {
  constructor() { Object.assign(this, { list: [], z: 10, add: true }); }
  emit(p) { if (this.list.length < 2600) this.list.push({ age: 0, vx: 0, vy: 0, g: 0, drag: 0, size: 2, trail: 0, life: 1, color: '#ffffff', ...p }); }
  step(dt, s) {
    for (const p of this.list) {
      p.age += dt;
      if (p.age < 0) continue;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vy = p.vy * k + p.g * dt;
      if (p.swirl) { const c = Math.cos(p.swirl * dt), n = Math.sin(p.swirl * dt), vx = p.vx; p.vx = vx * c - p.vy * n; p.vy = vx * n + p.vy * c; }
      if (p.wind) p.vx += Math.sin(p.age * 3 + p.x * 0.01) * p.wind * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.floor && p.y > s.H - p.size) { p.y = s.H - p.size; p.vy *= -p.floor; p.vx *= 0.7; }
      p.tick?.(p, dt, s);
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }
  draw(g, s) {
    g.lineCap = 'round';
    for (const p of this.list) {
      if (p.age < 0) continue;
      const k = p.age / p.life, fade = p.in ? Math.min(1, p.age / p.in) : 1;
      let a = (k < 0.6 ? 1 : (1 - k) / 0.4) * fade * (p.a ?? 1);
      if (p.twinkle) a *= 0.45 + 0.55 * Math.sin(p.age * p.twinkle + p.x);
      if (a <= 0.01) continue;
      const color = p.to ? once(`mix ${p.color} ${p.to} ${(k * 8) | 0}`, () => mix(p.color, p.to, ((k * 8) | 0) / 8)) : p.color, size = p.size * (p.grow ? 1 + p.grow * k : 1);
      if (p.trail) {
        g.globalAlpha = a * 0.75;
        g.strokeStyle = color;
        g.lineWidth = size * 0.8;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * p.trail, p.y - p.vy * p.trail);
        g.stroke();
      }
      s.glow(p.x, p.y, size * 3.2, color, a);
    }
  }
}
// Fire: from white through yellow and orange to dark red, rising and growing.
const FIRE = [['#fff6d0', '#ffd76a', '#ff9a2a', '#ff5a14', '#b3200a', '#4a0c08'], ['#f2fbff', '#b0e6ff', '#58b4ff', '#2a6cff', '#1a2fb0', '#0c1450']];
export class Fire {
  constructor(kind = 0, z = 9) { Object.assign(this, { list: [], z, add: true, ramp: FIRE[kind] }); }
  emit(x, y, vx, vy, size, life = 0.9) { if (this.list.length < 1400) this.list.push({ x, y, vx, vy, size, life: life * rnd(0.7, 1.3), age: 0, w: rnd(0, TAU) }); }
  step(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.vx *= 1 - 1.6 * dt;
      p.vy = p.vy * (1 - 1.6 * dt) - p.size * 5 * dt;
      p.x += (p.vx + Math.sin(p.w + p.age * 9) * p.size * 0.9) * dt;
      p.y += p.vy * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }
  draw(g, s) {
    for (const p of this.list) {
      const k = p.age / p.life;
      s.glow(p.x, p.y, p.size * (0.75 + 1.1 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.6)), this.ramp[Math.min(5, (k * 6) | 0)], (1 - k) * 0.55, k < 0.3);
    }
  }
}

/* ---------- Things: motifs, petals, paper, coins, turning in the air ---------- */
// p: { m: motif | shape: 'coin' 'paper' 'petal', x, y, vx, vy, size, rot, vr, flip: turns a second about its own axis, sway, depth, life, shine }
export class Things {
  constructor() { Object.assign(this, { list: [], z: 5 }); }
  emit(p) { if (this.list.length < 420) this.list.push({ age: 0, vx: 0, vy: 0, g: 0, drag: 0, rot: rnd(0, TAU), vr: 0, flip: 0, f0: rnd(0, TAU), w: rnd(0, TAU), life: 9, size: 30, a: 1, ...p }); }
  step(dt, s) {
    for (const p of this.list) {
      p.age += dt;
      if (p.age < 0) continue;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vy = p.vy * k + p.g * dt;
      p.x += (p.vx + (p.sway ? Math.cos(p.w + p.age * (p.pace || 2)) * p.sway : 0)) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.floor && p.y > s.H - p.size * 0.5 && p.vy > 0) { p.y = s.H - p.size * 0.5; p.vy *= -p.floor; p.vr *= 0.7; p.vx *= 0.85; }
      p.tick?.(p, dt, s);
    }
    this.list = this.list.filter((p) => p.age < p.life && p.y < s.H + p.size * 3 + 900 * (p.vy < 0) && p.y > -s.H - p.size * 3);
  }
  draw(g, s) {
    g.save();
    for (const p of this.list) {
      if (p.age < 0) continue;
      const left = p.life - p.age, a = p.a * Math.min(1, p.age * 5) * Math.min(1, left * 2);
      const turn = p.flip ? Math.cos(p.f0 + p.age * p.flip * TAU) : p.beat ? 0.25 + 0.75 * Math.abs(Math.sin(p.f0 + p.age * p.beat * Math.PI)) : 1;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.globalAlpha = a;
      (SHAPES[p.shape] || SHAPES.motif)(g, p, turn, s);
      g.restore();
      if (p.glow) { g.globalCompositeOperation = 'lighter'; s.glow(p.x, p.y, p.size * 1.3, p.glow, a * (p.lit ?? 0.5), false); g.globalCompositeOperation = 'source-over'; }
      // A glint when a face turns to the light.
      if (p.shine && Math.abs(turn) > 0.97) { g.globalCompositeOperation = 'lighter'; s.glow(p.x, p.y, p.size * 0.9, p.shine, a * 0.8); g.globalCompositeOperation = 'source-over'; }
    }
    g.restore();
  }
}
const SHAPES = {
  bubble(g, p) {
    const r = p.size / 2, f = g.createRadialGradient(-r * 0.3, -r * 0.35, 0, 0, 0, r);
    f.addColorStop(0, 'rgba(255,255,255,.85)'); f.addColorStop(0.25, 'rgba(200,240,255,.2)'); f.addColorStop(0.8, 'rgba(160,225,255,.12)'); f.addColorStop(1, 'rgba(220,248,255,.8)');
    g.fillStyle = f;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  },
  motif(g, p, turn) {
    const i = art(p.m), w = p.size, h = p.size;
    if (!i) return;
    g.scale(p.beat ? turn * (p.way || 1) : turn, 1);
    g.drawImage(p.far ? i.soft : i.full, -w / 2, -h / 2, w, h);
  },
  paper(g, p, turn) {
    g.fillStyle = turn > 0 ? p.color : mix(p.color, '#000000', 0.35);
    g.scale(1, turn);
    g.fillRect(-p.size * 0.28, -p.size * 0.45, p.size * 0.56, p.size * 0.9);
  },
  petal(g, p, turn) {
    const i = once(`petal ${p.color}`, () => sheet(64, 64, (c) => {
      const r = c.createLinearGradient(10, 54, 54, 10);
      r.addColorStop(0, mix(p.color, '#7a1040', 0.35)), r.addColorStop(0.45, p.color), r.addColorStop(1, '#fff4f8');
      c.fillStyle = r;
      c.beginPath(); c.moveTo(8, 56); c.bezierCurveTo(4, 26, 22, 6, 46, 8); c.quadraticCurveTo(50, 14, 56, 18); c.bezierCurveTo(60, 42, 38, 60, 8, 56); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2;
      for (const k of [0.35, 0.5, 0.65]) { c.beginPath(); c.moveTo(10, 54); c.quadraticCurveTo(22 + k * 10, 30, 30 + k * 26, 12 + k * 14); c.stroke(); }
    }));
    g.scale(1, 0.25 + 0.75 * Math.abs(turn));
    g.drawImage(i, -p.size / 2, -p.size / 2, p.size, p.size);
  },
  // A coin with an edge to it.
  coin(g, p, turn) {
    const r = p.size / 2, e = r * 0.16 * Math.sqrt(1 - turn * turn) * Math.sign(turn || 1), w = Math.max(0.04, Math.abs(turn));
    g.fillStyle = '#8a5206';
    for (const x of [e, e * 0.5]) { g.beginPath(); g.ellipse(x, 0, r * w, r, 0, 0, TAU); g.fill(); }
    g.scale(w, 1);
    g.drawImage(once('coin', () => sheet(128, 128, (c) => {
      const f = c.createLinearGradient(20, 10, 108, 118);
      f.addColorStop(0, '#fffbe0'), f.addColorStop(0.3, '#ffd75e'), f.addColorStop(0.55, '#e09a14'), f.addColorStop(0.8, '#ffe28a'), f.addColorStop(1, '#a8680a');
      c.fillStyle = f; c.beginPath(); c.arc(64, 64, 63, 0, TAU); c.fill();
      c.strokeStyle = '#9c5f08'; c.lineWidth = 4; c.beginPath(); c.arc(64, 64, 50, 0, TAU); c.stroke();
      c.fillStyle = '#a8680a'; c.beginPath();
      for (let i = 0; i < 10; i++) { const q = i % 2 ? 15 : 36, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(64 + Math.cos(a) * q, 66 + Math.sin(a) * q); }
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(44, 36, 30, 15, -0.7, 0, TAU); c.fill();
    })), -r, -r, p.size, p.size);
  },
};

/* ---------- Light and force ---------- */
export const actors = {
  flash: (s, color, a = 0.7, dur = 0.5) => s.join({ z: 20, add: true, t: 0, step(dt) { this.t += dt; this.gone = this.t > dur; }, draw(g) { const k = this.t / dur; g.globalAlpha = a * (k < 0.15 ? k / 0.15 : (1 - k) ** 2 / 0.72); g.fillStyle = color; g.fillRect(-50, -50, s.W + 100, s.H + 100); } }, s.t),
  shock: (s, x, y, color, r, dur = 1, width = 0.16) => s.join({ z: 8, add: true, t: 0, step(dt) { this.t += dt; this.gone = this.t > dur; }, draw(g) {
    const k = out(this.t / dur), R = Math.max(1, r * k), w = R * width * (1.4 - k), f = g.createRadialGradient(x, y, Math.max(0, R - w), x, y, R + w * 0.35);
    f.addColorStop(0, rgba(color, 0)), f.addColorStop(0.72, rgba(color, 0.75)), f.addColorStop(0.85, 'rgba(255,255,255,.9)'), f.addColorStop(1, rgba(color, 0));
    g.globalAlpha = 1 - k; g.fillStyle = f; g.beginPath(); g.arc(x, y, R + w, 0, TAU); g.fill();
  } }, s.t),
  // Beams out of one point, each breathing for itself. at: () => [x, y], strength: (t) => 0..1
  rays: (s, color, n, at, strength, len = 1, z = -5) => {
    const list = Array.from({ length: n }, (_, i) => ({ a: (i / n) * TAU + rnd(-0.1, 0.1), w: rnd(0.04, 0.15), f: rnd(0.5, 1.6), p: rnd(0, TAU), l: rnd(0.6, 1) }));
    return s.join({ z, add: true, draw(g) {
      const k = strength(s.t);
      if (k <= 0.01) return;
      const [x, y] = at(), R = Math.hypot(s.W, s.H) * 0.62 * len, f = g.createRadialGradient(x, y, 0, x, y, R);
      f.addColorStop(0, rgba(mix(color, '#ffffff', 0.5), 0.75)), f.addColorStop(0.25, rgba(color, 0.34)), f.addColorStop(1, rgba(color, 0));
      g.fillStyle = f;
      for (const b of list) {
        const a = b.a + s.t * 0.09, w = b.w * (0.7 + 0.5 * Math.sin(s.t * b.f + b.p));
        g.globalAlpha = k * (0.4 + 0.35 * Math.sin(s.t * b.f * 1.7 + b.p));
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - w) * R * b.l, y + Math.sin(a - w) * R * b.l); g.lineTo(x + Math.cos(a + w) * R * b.l, y + Math.sin(a + w) * R * b.l); g.fill();
      }
    } });
  },
  // Drifting clouds of light: list of [x, y, size, colour, alpha, drift].
  mist: (s, list, strength, z = -8) => s.join({ z, add: true, draw(g) {
    const k = strength(s.t);
    for (const [i, [x, y, r, color, a, drift]] of list.entries()) {
      g.save(); g.translate(x * s.W + Math.sin(s.t * 0.3 + i) * drift * s.M, y * s.H); g.rotate(i + s.t * 0.05 * (i % 2 ? 1 : -1)); g.globalAlpha = k * a;
      g.drawImage(cloud(color, i % 3), -r * s.M, -r * s.M, 2 * r * s.M, 2 * r * s.M); g.restore();
    }
  } }),
  // One stroke of lightning with its branches; it trembles while it lasts.
  bolt(s, x0, y0, x1, y1, color = '#9db4ff', wide = 1, dur = 0.42) {
    const grow = () => {
      const lines = [], run = (ax, ay, bx, by, w, deep) => {
        let pts = [[ax, ay], [bx, by]];
        for (let amp = Math.hypot(bx - ax, by - ay) * 0.17; amp > 3; amp *= 0.52) pts = pts.flatMap((p, i) => { if (!i) return [p]; const q = pts[i - 1], nx = p[1] - q[1], ny = q[0] - p[0], l = Math.hypot(nx, ny) || 1, o = rnd(-amp, amp); return [[(p[0] + q[0]) / 2 + (nx / l) * o, (p[1] + q[1]) / 2 + (ny / l) * o], p]; });
        lines.push([pts, w]);
        if (deep < 2) for (let i = 4; i < pts.length - 4; i++) if (Math.random() < (deep ? 0.04 : 0.1)) { const [px, py] = pts[i], a = Math.atan2(by - ay, bx - ax) + rnd(-0.9, 0.9), l = Math.hypot(bx - ax, by - ay) * rnd(0.12, 0.34); run(px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, w * 0.45, deep + 1); }
      };
      run(x0, y0, x1, y1, 1, 0);
      return lines;
    };
    s.join({ z: 12, add: true, t: 0, lines: grow(), step(dt) { this.t += dt; if (Math.random() < dt * 14) this.lines = grow(); this.gone = this.t > dur; }, draw(g) {
      const a = (1 - this.t / dur) ** 0.7;
      g.lineJoin = g.lineCap = 'round';
      for (const [w, c, k] of [[16, color, 0.12], [7, color, 0.35], [2.4, '#ffffff', 1]]) for (const [pts, n] of this.lines) { g.globalAlpha = a * k; g.strokeStyle = c; g.lineWidth = w * n * wide * Math.max(0.7, s.U / 8); g.beginPath(); for (const p of pts) g.lineTo(p[0], p[1]); g.stroke(); }
      s.glow(x1, y1, s.M * 0.16 * wide, color, a * 0.9);
      s.glow(x0, y0, s.M * 0.2 * wide, color, a * 0.6);
    } }, s.t);
  },
};
// A shell of fireworks, from the ground to the last spark.
export const COLORS = ['#ff4d5e', '#ffb52e', '#ffe45c', '#4fe08a', '#4fb4ff', '#b07cff', '#ff7ac8'];
export function shell(s, x = rnd(0.12, 0.88) * s.W, y = rnd(0.12, 0.48) * s.H, kind = pick(['ball', 'ball', 'willow', 'ring', 'double', 'crackle']), color = pick(COLORS), size = 1) {
  const up = 0.75, x0 = x + rnd(-0.06, 0.06) * s.W;
  s.light.emit({ x: x0, y: s.H, vx: (x - x0) / up, vy: (y - s.H) / up, life: up, size: 2.6, color: '#ffe6b0', trail: 0.12, tick: (p) => { if (Math.random() < 0.7) s.light.emit({ x: p.x, y: p.y, vx: rnd(-14, 14), vy: rnd(0, 40), life: 0.5, size: 1.1, color: '#ffc46a', g: 60 }); } });
  s.at(s.t + up, () => {
    const v = s.M * 0.62 * size, n = Math.round((kind === 'willow' ? 64 : 84) * s.q), other = pick(COLORS);
    s.join({ z: 7, add: true, t: 0, step(dt) { this.t += dt; this.gone = this.t > 0.5; }, draw() { s.glow(x, y, v * 0.7, color, (1 - this.t / 0.5) ** 2); } }, s.t);
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU), d = kind === 'ring' ? 1 : Math.sqrt(Math.random()), inner = kind === 'double' && i % 2, k = v * (inner ? 0.5 : 1) * (kind === 'ring' ? 1 : 0.35 + 0.65 * d);
      const flat = kind === 'ring' ? 0.45 : 1;
      s.light.emit({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k * flat, drag: kind === 'willow' ? 1.5 : 2.1, g: kind === 'willow' ? 130 : 74, life: kind === 'willow' ? rnd(1.8, 2.5) : rnd(1, 1.6), size: 1.9, color: kind === 'willow' ? '#ffcf6a' : inner ? other : color, to: kind === 'willow' ? '#c8560a' : undefined, trail: kind === 'willow' ? 0.2 : 0.085, twinkle: kind === 'crackle' ? 30 : 0 });
    }
    if (kind === 'crackle') s.at(s.t + 0.8, () => { for (let i = 0; i < 40 * s.q; i++) { const a = rnd(0, TAU), d = v * 0.42 * Math.sqrt(Math.random()); s.light.emit({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 24, age: -rnd(0, 0.5), vx: rnd(-50, 50), vy: rnd(-50, 50), life: 0.3, size: 2, color: '#fff3c4' }); } });
  });
}
