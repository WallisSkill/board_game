// More of what the victory effects are made of (fx-scenes.js): things with a body to them - a crown turning in space, dice, a
// lotus that opens, a peacock's fan, swords, meteors, blasts - and shapes that gather out of sparks.
import { TAU, RAD, rnd, pick, lerp, clamp, ramp, out, inOut, back, mix, rgba, once, sheet, glow, art, actors } from './fx-stage.js';
import { feather, lay } from './fx-beasts.js';

const across = (g, stops, x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };
// Polished gold for a face that looks towards (nx, ny, nz); the light comes from the upper left.
const METAL = { gold: ['#4a2402', '#a8620a', '#f0a81e', '#ffe07a', '#fffdf0'], steel: ['#1c2436', '#56637e', '#a9b7d0', '#e4ecfa', '#ffffff'] };
const shine = (nx, ny, nz, m = 'gold') => { const d = clamp(nx * -0.5 + ny * -0.55 + nz * 0.67), h = clamp(nx * -0.28 + ny * -0.31 + nz * 0.91) ** 22, v = clamp(0.14 + d * 0.72 + h * 0.8) * 3.999, c = METAL[m]; return mix(c[v | 0], c[(v | 0) + 1], v % 1); };

/* ---------- A crown ---------- */
// size: how wide; k: (t) => how far it is there, 0 to 1.
export class Crown {
  constructor(s, { x, y, size, k }) { Object.assign(this, { z: 4, x, y, size, k }); }
  step(dt, s) { this.t = s.t; this.on = this.k(s.t); if (Math.random() < 0.5 * this.on) { const a = rnd(0, TAU), [x, y] = this.at(a, rnd(0.1, 0.8)); s.light.emit({ x, y, vx: rnd(-16, 16), vy: rnd(-30, 10), life: rnd(0.4, 1), size: rnd(1, 2.2), color: '#fff0b0', twinkle: 12 }); } }
  // A point on it: the angle round it and how high up.
  at(a, h, r = 1) { const R = (this.size / 2) * r * (1 + h * 0.16), tilt = 0.3 + 0.07 * Math.sin(this.t * 1.1), x = Math.cos(a) * R, z = Math.sin(a) * R, y = -h * this.size * 0.5; return [this.x + x, this.y + y * Math.cos(tilt) + z * Math.sin(tilt) + this.size * 0.12, z]; }
  draw(g, s) {
    const { size, on, t } = this;
    if (on <= 0.01) return;
    const spin = t * 0.8, N = 160, points = 8, hill = (a) => { const q = (((a - spin) / TAU) * points) % 1, v = Math.abs((q < 0 ? q + 1 : q) - 0.5) * 2; return 0.36 + 0.62 * (1 - v) ** 1.5 + 0.1 * v; };
    g.globalCompositeOperation = 'lighter'; s.glow(this.x, this.y - size * 0.1, size * 1.15, '#ffb52e', 0.5 * on, false); g.globalCompositeOperation = 'source-over'; g.globalAlpha = on;
    const strip = (from, to, inside) => {
      for (let i = from; i < to; i++) {
        const a = (i / N) * TAU, b = ((i + 1.15) / N) * TAU, m = (a + b) / 2, n = inside ? -1 : 1, quad = (h0, h1, g0, g1, r, fill) => { const p = [this.at(a, h0, r), this.at(a, h1, r), this.at(b, g1, r), this.at(b, g0, r)]; g.fillStyle = fill; g.beginPath(); for (const q of p) g.lineTo(q[0], q[1]); g.fill(); };
        const c = shine(Math.cos(m) * n, inside ? 0.25 : -0.1, Math.sin(m) * n), dark = inside ? mix(c, '#3a1602', 0.55) : c;
        quad(0.24, hill(a), 0.24, hill(b), 1, dark);
        if (!inside) { quad(hill(a) - 0.045, hill(a), hill(b) - 0.045, hill(b), 1.01, mix(c, '#ffffff', 0.45)); quad(0, 0.26, 0, 0.26, 1.04, shine(Math.cos(m), 0.05, Math.sin(m))); quad(0.23, 0.275, 0.23, 0.275, 1.07, shine(Math.cos(m), -0.6, Math.sin(m))); quad(-0.015, 0.03, -0.015, 0.03, 1.07, shine(Math.cos(m), 0.3, Math.sin(m))); }
      }
    };
    const gem = (a, h, r, w, color) => {
      const [x, y, z] = this.at(a, h, r); if (z < 0 && r > 1.02) return;
      const f = g.createRadialGradient(x - w * 0.35, y - w * 0.4, 0, x, y, w); f.addColorStop(0, '#ffffff'); f.addColorStop(0.3, mix(color, '#ffffff', 0.45)); f.addColorStop(0.75, color); f.addColorStop(1, mix(color, '#000000', 0.55));
      g.fillStyle = f; g.beginPath(); g.ellipse(x, y, w * (r > 1.02 ? Math.max(0.35, Math.sin(a)) : 1), w, 0, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter'; s.glow(x, y, w * 2.6, color, 0.4 * on * (0.7 + 0.3 * Math.sin(t * 5 + a * 3)), false); g.globalCompositeOperation = 'source-over'; g.globalAlpha = on;
    };
    const tips = Array.from({ length: points }, (_, i) => spin + ((i + 0.5) / points) * TAU);
    for (const a of tips) if (Math.sin(a) < 0) gem(a, 1.02, 1, size * 0.032, '#ff3a5e');
    strip(N / 2, N, true); // the far side, seen from within
    // velvet inside
    g.fillStyle = across(g, ['#7a0a24', '#d0284a', '#5a0618'], this.x - size / 2, 0, this.x + size / 2, 0); g.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = this.at((i / 40) * TAU, 0.2, 0.98); g.lineTo(x, y); } g.fill();
    strip(0, N / 2, false);
    for (let i = 0; i < 16; i++) gem(spin + (i / 16) * TAU, 0.13, 1.06, size * (i % 2 ? 0.026 : 0.038), ['#ff2f55', '#35c8ff', '#4fe08a', '#c06aff'][(i >> 1) % 4]);
    for (const a of tips) if (Math.sin(a) >= 0) { gem(a, 1.02, 1, size * 0.036, '#ff3a5e'); gem(a, 0.56, 1.03, size * 0.03, '#58c8ff'); }
  }
}

/* ---------- Dice ---------- */
const SPOTS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const FACES = [[[1, 0, 0], [0, 1, 0], [0, 0, 1], 1], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 4], [[0, 1, 0], [0, 0, 1], [1, 0, 0], 2], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 3], [[0, 0, 1], [1, 0, 0], [0, 1, 0], 0], [[0, 0, -1], [0, 1, 0], [1, 0, 0], 5]];
export class Dice {
  constructor(list) { Object.assign(this, { z: 5, list }); }
  step(dt, s) {
    for (const d of this.list) {
      if ((d.wait -= dt) > 0) continue;
      d.vy += s.H * 1.9 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      for (const i of [0, 1, 2]) d.a[i] += d.w[i] * dt;
      if (d.y > s.H - d.size * 0.8 && d.vy > 0) { d.y = s.H - d.size * 0.8; d.vy *= -0.55; d.vx *= 0.85; d.w = d.w.map((w) => w * 0.72); if (Math.abs(d.vy) > s.H * 0.25) for (let i = 0; i < 7; i++) s.light.emit({ x: d.x + rnd(-1, 1) * d.size, y: s.H - 4, vx: rnd(-160, 160), vy: rnd(-260, -40), g: 500, life: rnd(0.3, 0.7), size: 1.5, color: '#ffe9a8' }); }
      if (d.x < d.size && d.vx < 0 || d.x > s.W - d.size && d.vx > 0) d.vx *= -0.8;
    }
  }
  draw(g, s) {
    for (const d of this.list) {
      if (d.wait > 0) continue;
      const [cx, sx, cy, sy, cz, sz] = d.a.flatMap((a) => [Math.cos(a), Math.sin(a)]), turn = ([x, y, z]) => { [y, z] = [y * cx - z * sx, y * sx + z * cx]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; return [x * cz - y * sz, x * sz + y * cz, z]; }, h = d.size / 2;
      for (const [n, u, v, spots] of FACES) {
        const N = turn(n); if (N[2] <= 0.02) continue;
        const U = turn(u), V = turn(v), light = clamp(0.4 + N[2] * 0.4 + N[1] * -0.35 + N[0] * -0.2), p = (a, b, o = 1) => [d.x + (N[0] * o + U[0] * a + V[0] * b) * h, d.y + (N[1] * o + U[1] * a + V[1] * b) * h];
        g.fillStyle = mix(mix(d.color, '#000000', 0.55), mix(d.color, '#ffffff', 0.15), light); g.strokeStyle = g.fillStyle; g.lineJoin = 'round'; g.lineWidth = h * 0.3;
        g.beginPath(); for (const [a, b] of [[-0.88, -0.88], [0.88, -0.88], [0.88, 0.88], [-0.88, 0.88]]) g.lineTo(...p(a, b)); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = d.spot;
        for (const [a, b] of SPOTS[spots]) { g.beginPath(); for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU; g.lineTo(...p(a * 0.52 + Math.cos(q) * 0.17, b * 0.52 + Math.sin(q) * 0.17, 1.02)); } g.fill(); }
      }
    }
  }
}

/* ---------- A lotus on the water ---------- */
export class Lotus {
  constructor(s, { x, y, size, open, colors = ['#fff2f8', '#ff9cc8', '#d83a86'] }) { Object.assign(this, { z: 4, x, y, size, open, colors }); }
  step(dt, s) { this.t = s.t; this.k = this.open(s.t); }
  petal() {
    const [a, b, c] = this.colors;
    return once(`petal ${a}${b}${c}`, () => sheet(200, 360, (g) => {
      const p = new Path2D('M100 356C40 330 4 250 18 160 30 84 70 34 100 4 130 34 170 84 182 160 196 250 160 330 100 356z'), f = g.createLinearGradient(0, 356, 0, 4);
      f.addColorStop(0, '#fff6c8'); f.addColorStop(0.16, a); f.addColorStop(0.55, b); f.addColorStop(1, c); g.fillStyle = f; g.fill(p); g.save(); g.clip(p);
      g.strokeStyle = rgba(mix(c, '#ffffff', 0.4), 0.4); g.lineWidth = 2; for (let i = -7; i <= 7; i++) { g.beginPath(); g.moveTo(100 + i * 3, 356); g.bezierCurveTo(100 + i * 16, 240, 100 + i * 15, 130, 100 + i * 2, 4); g.stroke(); }
      g.fillStyle = across(g, ['rgba(120,10,70,.38)', 'rgba(255,255,255,.28)', 'rgba(255,255,255,0)', 'rgba(120,10,70,.32)'], 0, 0, 200, 0); g.fillRect(0, 0, 200, 360); g.restore();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.stroke(p);
    }));
  }
  draw(g, s) {
    const { x, y, size, k, t } = this, img = this.petal();
    if (k <= 0.01) return;
    g.globalCompositeOperation = 'lighter'; s.glow(x, y - size * 0.15, size * 1.25 * k, this.colors[1], 0.55 * k, false); g.globalCompositeOperation = 'source-over'; g.globalAlpha = clamp(k * 4);
    // Rings from the outside in; the petals at the back of each first.
    for (const [ring, n, len, flat, at] of [[0, 14, 1, 0.28, 0], [1, 12, 0.94, 0.46, 0.12], [2, 10, 0.82, 0.68, 0.26], [3, 8, 0.66, 0.9, 0.4]]) {
      const o = clamp((k - at) / (1 - at)), lean = lerp(0.1, 1.28 - ring * 0.3, back(o) * 0.9 + 0.1 * o), list = Array.from({ length: n }, (_, i) => ((i + (ring % 2) * 0.5) / n) * TAU + t * 0.05).sort((p, q) => Math.sin(p) - Math.sin(q));
      for (const a of list) {
        // a petal leaning out by `lean` in the direction a, seen from a little above
        const dx = Math.cos(a) * Math.sin(lean), dz = Math.sin(a) * Math.sin(lean), up = Math.cos(lean), l = size * 0.62 * len * lerp(0.6, 1, o), ex = dx * l, ey = (-up * 0.86 + dz * 0.5) * l, length = Math.hypot(ex, ey), w = size * 0.27 * len * lerp(0.5, 1, o) * (0.55 + 0.45 * Math.abs(Math.sin(a) * 0.7 + up * 0.6));
        g.globalAlpha = clamp(k * 4) * (0.82 + 0.18 * Math.sin(a) + 0.02 * flat); lay(g, img, x + dx * size * 0.08, y + dz * size * 0.04, Math.atan2(ey, ex), length, w);
      }
    }
    g.globalCompositeOperation = 'lighter'; s.glow(x, y - size * 0.12, size * 0.2, '#ffd98a', 0.8 * k, false); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, r = size * 0.075; s.glow(x + Math.cos(a) * r, y - size * 0.16 + Math.sin(a) * r * 0.5, size * 0.03, '#ffd23c', k); }
  }
}

/* ---------- A peacock opens its tail ---------- */
const eyeFeather = () => once('peacock', () => sheet(150, 560, (g) => {
  g.lineCap = 'round'; g.strokeStyle = '#d8c070'; g.lineWidth = 4; g.beginPath(); g.moveTo(75, 558); g.lineTo(75, 90); g.stroke();
  for (let y = 520; y > 90; y -= 7) { const w = 20 + (520 - y) * 0.11, h = ((520 - y) / 430); g.strokeStyle = mix(mix('#0a6a4a', '#19c08a', h), '#c8b040', (y / 7) % 4 ? 0 : 0.5); g.globalAlpha = 0.85; g.lineWidth = 2.6; g.beginPath(); g.moveTo(75, y); g.quadraticCurveTo(75 + w * 0.6, y - 18, 75 + w, y - 44); g.moveTo(75, y); g.quadraticCurveTo(75 - w * 0.6, y - 18, 75 - w, y - 44); g.stroke(); }
  g.globalAlpha = 1;
  for (const [rx, ry, dy, c1, c2] of [[70, 84, 0, '#2fd39a', '#0a5a44'], [54, 64, 5, '#e8b840', '#8a5a0a'], [42, 49, 9, '#20c8d8', '#0a6a9a'], [28, 32, 14, '#3a4af0', '#12106a'], [13, 14, 20, '#150a3a', '#05020f']]) { const f = g.createRadialGradient(64, 70 + dy, 2, 75, 88 + dy, ry); f.addColorStop(0, mix(c1, '#ffffff', 0.35)); f.addColorStop(0.5, c1); f.addColorStop(1, c2); g.fillStyle = f; g.beginPath(); g.ellipse(75, 88 + dy, rx, ry, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(56, 58, 15, 7, -0.6, 0, TAU); g.fill();
}));
export class Peacock {
  constructor(s, { x, y, size, open }) { Object.assign(this, { z: 3, x, y, size, open }); }
  step(dt, s) { this.t = s.t; this.k = this.open(s.t); }
  draw(g, s) {
    const { x, y, size, k, t } = this;
    if (k <= 0.01) return;
    g.globalCompositeOperation = 'lighter'; s.glow(x, y - size * 0.4, size * 1.2, '#12a07a', 0.45 * k, false); g.globalCompositeOperation = 'source-over'; g.globalAlpha = clamp(k * 4);
    for (const [n, len, wide] of [[25, 1, 102], [22, 0.83, 98], [19, 0.66, 92], [15, 0.48, 84]]) for (let i = 0; i < n; i++) {
      const q = n > 1 ? i / (n - 1) : 0.5, a = -90 + lerp(-4, 4, q) + (q - 0.5) * 2 * wide * k + Math.sin(t * 6 + i * 0.8) * 1.1, l = size * len * lerp(0.75, 1, k);
      lay(g, eyeFeather(), x, y, a * RAD, l, l * 0.26);
    }
    // the bird in front of it
    const u = size / 100, sway = Math.sin(t * 2) * 1.4;
    g.save(); g.translate(x, y); g.scale(u, u); g.globalAlpha = clamp(k * 4);
    g.fillStyle = across(g, ['#6ae8ff', '#1a6af0', '#1a2a9a', '#0a1048'], 0, -42, 0, 14);
    g.beginPath(); g.moveTo(-11, 12); g.bezierCurveTo(-17, -6, -8, -16, -5 + sway, -32); g.bezierCurveTo(-4 + sway, -40, 6 + sway, -41, 6.5 + sway, -33); g.bezierCurveTo(8, -18, 17, -8, 11, 12); g.closePath(); g.fill();
    for (let r = 0; r < 7; r++) for (let i = -2; i <= 2; i++) lay(g, feather(['#8af0ff', '#1f7af0', '#10207a']), i * (1.2 + r * 0.45) + sway * (1 - r / 7), -29 + r * 5, Math.PI / 2 + i * 0.15, 7.5, 3.6);
    g.translate(1 + sway, -36);
    for (let i = 0; i < 5; i++) { const a = (-112 + i * 11) * RAD; g.strokeStyle = '#bfe8ff'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, -3); g.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); g.stroke(); g.fillStyle = '#2fd3e8'; g.beginPath(); g.arc(Math.cos(a) * 13.5, Math.sin(a) * 13.5, 1.4, 0, TAU); g.fill(); }
    g.fillStyle = across(g, ['#7af0ff', '#1a5ae0'], -3, -5, 3, 5); g.beginPath(); g.ellipse(0.5, -1, 5, 4.6, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(2, -1.6, 2.6, 1.5, 0, 0, TAU); g.fill(); g.fillStyle = '#0a0a20'; g.beginPath(); g.arc(2.4, -1.5, 1, 0, TAU); g.fill();
    g.fillStyle = '#e8c070'; g.beginPath(); g.moveTo(5, -2); g.lineTo(10.5, 0.8); g.lineTo(4.8, 1.4); g.fill(); g.restore();
    g.globalCompositeOperation = 'lighter'; // light running over the eyes
    for (const [n, len, wide] of [[25, 0.845, 102], [22, 0.7, 98], [19, 0.556, 92]]) for (let i = 0; i < n; i++) { const a = (-90 + lerp(-4, 4, i / (n - 1)) + (i / (n - 1) - 0.5) * 2 * wide * k) * RAD, w = Math.sin(t * 4 - i * 0.55 - len * 6); if (w > 0.55) s.glow(x + Math.cos(a) * size * len, y + Math.sin(a) * size * len, size * 0.085, '#8affe8', (w - 0.55) * 1.7 * k); }
  }
}

/* ---------- Swords ---------- */
export const sword = () => once('sword', () => sheet(200, 900, (g) => {
  g.lineJoin = 'round';
  g.fillStyle = across(g, ['#f8fbff', '#b9c6de', '#8897b5', '#dfe8f8'], 62, 0, 138, 0); g.beginPath(); g.moveTo(100, 6); g.lineTo(134, 78); g.lineTo(130, 640); g.lineTo(70, 640); g.lineTo(66, 78); g.closePath(); g.fill();
  g.fillStyle = 'rgba(50,66,104,.5)'; g.beginPath(); g.moveTo(100, 6); g.lineTo(134, 78); g.lineTo(130, 640); g.lineTo(100, 640); g.fill();
  g.fillStyle = across(g, ['#6a7a9c', '#eaf1ff', '#6a7a9c'], 90, 0, 110, 0); g.fillRect(93, 110, 14, 500);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(70, 640); g.lineTo(66, 78); g.lineTo(100, 6); g.stroke();
  g.fillStyle = across(g, ['#fff6c8', '#f0b020', '#8a4a06', '#ffd75e'], 10, 630, 190, 700); g.strokeStyle = '#5a2c02'; g.lineWidth = 3;
  const guard = new Path2D('M100 628C140 640 168 628 194 606 196 640 176 676 128 676L100 690 72 676C24 676 4 640 6 606 32 628 60 640 100 628z'); g.fill(guard); g.stroke(guard);
  g.fillStyle = '#7a1024'; g.fillRect(86, 684, 28, 150); g.strokeStyle = '#f0c040'; g.lineWidth = 5; for (let y = 694; y < 834; y += 19) { g.beginPath(); g.moveTo(86, y + 12); g.lineTo(114, y); g.stroke(); }
  const ball = (x, y, r, c) => { const f = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r); f.addColorStop(0, '#ffffff'); f.addColorStop(0.4, c); f.addColorStop(1, mix(c, '#000000', 0.6)); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  ball(100, 862, 32, '#f0b020'); ball(100, 862, 15, '#ff3050'); ball(100, 655, 15, '#38b8ff');
}));

/* ---------- Meteors, blasts ---------- */
export function blast(s, fire, x, y, k = 1, up = false) {
  const { M } = s;
  s.shake(0.75 * k); actors.flash(s, '#ffd08a', 0.4 * k, 0.5); actors.shock(s, x, y, '#ff9a3c', M * 0.75 * k, 0.9, 0.2);
  for (let i = 0; i < 46 * s.q * k; i++) { const a = up ? rnd(Math.PI * 1.04, Math.PI * 1.96) : rnd(0, TAU), v = rnd(0.1, 0.75) * M * k; fire.emit(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.04, 0.1) * M * k, 1.05); }
  for (let i = 0; i < 70 * s.q * k; i++) { const a = up ? rnd(Math.PI * 1.02, Math.PI * 1.98) : rnd(0, TAU), v = rnd(0.4, 1.7) * M * k; s.light.emit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: M * 0.9, drag: 0.7, life: rnd(0.6, 1.6), size: rnd(1.2, 3), color: '#ffe08a', to: '#ff3a0a', trail: 0.06, floor: 0.4 }); }
}
const rock = () => once('rock', () => sheet(160, 160, (g) => {
  g.beginPath(); for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, r = rnd(58, 76); g.lineTo(80 + Math.cos(a) * r, 80 + Math.sin(a) * r); } g.closePath();
  const f = g.createRadialGradient(54, 108, 4, 80, 80, 84); f.addColorStop(0, '#fff0b0'); f.addColorStop(0.3, '#ff8a1f'); f.addColorStop(0.6, '#7a2408'); f.addColorStop(1, '#1c0d0a'); g.fillStyle = f; g.fill(); g.clip();
  for (let i = 0; i < 12; i++) { const x = rnd(20, 140), y = rnd(20, 140), r = rnd(6, 18); g.fillStyle = 'rgba(20,6,2,.5)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,160,70,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0.6, 2.8); g.stroke(); }
}));
// Falls from (x0, y0) to (x1, y1) in dur seconds and goes off there.
export function meteor(s, fire, x0, y0, x1, y1, size, dur, hit = true) {
  const a = Math.atan2(y1 - y0, x1 - x0), turn = rnd(-4, 4);
  s.join({ z: 7, t: 0, step(dt) {
    this.t += dt; const k = (this.t / dur) ** 1.35; this.x = lerp(x0, x1, k); this.y = lerp(y0, y1, k);
    for (let i = 0; i < 3 * s.q; i++) fire.emit(this.x - Math.cos(a) * size * rnd(0, 1.2) + rnd(-0.35, 0.35) * size, this.y - Math.sin(a) * size * rnd(0, 1.2) + rnd(-0.35, 0.35) * size, -Math.cos(a) * rnd(10, 90), -Math.sin(a) * rnd(10, 90), size * rnd(0.35, 0.75), 0.62);
    if (Math.random() < 0.6) s.light.emit({ x: this.x, y: this.y, vx: rnd(-70, 70), vy: rnd(-70, 70), life: rnd(0.4, 1.1), size: rnd(1, 2.4), color: '#ffc24a', to: '#e02a06', g: 80 });
    if (this.t >= dur) { this.gone = true; if (hit) blast(s, fire, x1, y1, clamp(size / (s.M * 0.09), 0.45, 1.25), true); }
  }, draw(g) {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const d = i * size * 0.75; s.glow(this.x - Math.cos(a) * d, this.y - Math.sin(a) * d, size * (1.5 - i * 0.13), i < 3 ? '#ffb04a' : '#ff5a14', 0.5 - i * 0.045, i < 3); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.translate(this.x, this.y); g.rotate(a + this.t * turn * 0.3 - 0.8); g.drawImage(rock(), -size * 0.62, -size * 0.62, size * 1.24, size * 1.24);
    g.rotate(-(this.t * turn * 0.3) + 0.8); g.globalCompositeOperation = 'lighter'; s.glow(size * 0.35, 0, size * 0.9, '#ffe0a0', 0.75);
  } }, s.t);
}

/* ---------- A shape that gathers out of sparks, stands there alive, and comes apart ---------- */
// m: a motif (loaded) whose outline it takes. from, hold, to: when it starts, is complete, and breaks.
export class Gathered {
  constructor(s, { m, x, y, size, from, hold, to, n = 1500, color, tint, solid = 0.8 }) {
    Object.assign(this, { z: 4, add: true, x, y, size, from_: from, hold, to_: to, color, solid });
    const img = (this.img = art(m)?.full), dots = [];
    let px = null;
    try { px = img.getContext('2d').getImageData(0, 0, 160, 160).data; } catch {}
    for (let tries = 0; dots.length < n * s.q && tries < n * 14; tries++) {
      const ix = (Math.random() * 160) | 0, iy = (Math.random() * 160) | 0, i = (iy * 160 + ix) * 4;
      if (px ? px[i + 3] < 120 : Math.hypot(ix - 80, iy - 80) > 60) continue;
      const a = rnd(0, TAU), d = rnd(0.5, 1.5) * s.M, c = px && !tint ? '#' + ((1 << 24) | (px[i] << 16) | (px[i + 1] << 8) | px[i + 2]).toString(16).slice(1) : tint || color;
      dots.push({ x: (ix / 160 - 0.5) * size, y: (iy / 160 - 0.5) * size, sx: Math.cos(a) * d, sy: Math.sin(a) * d, w: rnd(0, 0.45), p: rnd(0, TAU), c: mix(c, '#ffffff', 0.12), r: rnd(0.8, 2) * Math.max(1, s.M / 600), bx: rnd(-1, 1) * s.M, by: rnd(-1.1, 0.5) * s.M });
    }
    this.dots = dots;
  }
  draw(g, s) {
    const { t } = s, whole = ramp(t, this.from_, this.hold), gone = ramp(t, this.to_, this.to_ + 1.1);
    if (gone >= 1 || whole <= 0) return;
    s.glow(this.x, this.y, this.size * 0.85, this.color, 0.4 * whole * (1 - gone), false);
    const beat = 1 + 0.025 * Math.sin(t * 5), w = this.size * beat;
    // once the sparks are in their places, the thing itself glows through them
    if (this.img && gone < 0.5) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = ramp(whole, 0.75, 1) * (1 - gone * 2) * this.solid; g.drawImage(this.img, this.x - w / 2, this.y - w / 2, w, w); g.globalCompositeOperation = 'lighter'; }
    for (const d of this.dots) {
      const k = inOut(clamp((whole - d.w) / 0.55)), q = out(gone), x = this.x + lerp(d.sx, d.x * beat, k) + Math.sin(t * 3 + d.p) * 1.4 + d.bx * q, y = this.y + lerp(d.sy, d.y * beat, k) + Math.cos(t * 2.6 + d.p) * 1.4 + d.by * q + q * q * s.M * 0.3, r = d.r * (0.8 + 0.4 * Math.sin(t * 7 + d.p));
      g.globalAlpha = (0.25 + 0.75 * k) * (1 - gone); g.fillStyle = d.c; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
}

/* ---------- Claws ---------- */
// Three slashes tearing the picture open, with fire behind them.
export function claws(s, x, y, size, angle, color = '#ff8a1f') {
  s.shake(1); actors.flash(s, color, 0.35, 0.4);
  const cuts = [-1, 0, 1].map((i) => ({ o: i * size * 0.24, l: size * (1 - Math.abs(i) * 0.16), w: size * 0.062, d: 0.05 * (i + 1) }));
  for (const c of cuts) for (let i = 0; i < 26 * s.q; i++) { const q = rnd(-0.5, 0.5) * c.l, px = x + Math.cos(angle) * q - Math.sin(angle) * c.o, py = y + Math.sin(angle) * q + Math.cos(angle) * c.o; s.light.emit({ x: px, y: py, vx: Math.cos(angle) * rnd(0.2, 1.3) * size + rnd(-90, 90), vy: Math.sin(angle) * rnd(0.2, 1.3) * size + rnd(-90, 90), g: 260, drag: 1.2, life: rnd(0.4, 1.2), size: rnd(1.2, 2.8), color: '#ffe08a', to: '#ff3a0a', trail: 0.06 }); }
  s.join({ z: 11, t: 0, step(dt) { this.t += dt; this.gone = this.t > 1.5; }, draw(g) {
    g.translate(x, y); g.rotate(angle);
    for (const c of cuts) {
      const k = out(clamp((this.t - c.d) / 0.16)), a = 1 - ramp(this.t, 0.75, 1.5), x1 = -c.l / 2 + c.l * k, w = c.w * a; if (k <= 0) continue;
      const gash = (m) => { g.beginPath(); g.moveTo(-c.l / 2, c.o); g.quadraticCurveTo((x1 - c.l / 2) / 2, c.o - w * m * 1.2, x1, c.o); g.quadraticCurveTo((x1 - c.l / 2) / 2, c.o + w * m, -c.l / 2, c.o); g.fill(); };
      g.globalCompositeOperation = 'lighter'; g.fillStyle = color; for (const [m, al] of [[3.4, 0.14], [2.2, 0.28], [1.45, 0.55]]) { g.globalAlpha = al * a; gash(m); }
      g.globalAlpha = a; g.fillStyle = '#fff3c8'; gash(1); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#1a0500'; gash(0.42);
    }
  } }, s.t);
}

/* ---------- Small lights ---------- */
// A paper lantern lit from inside, rising.
const lantern = (c) => once(`lantern ${c}`, () => sheet(140, 180, (g) => {
  const f = g.createRadialGradient(70, 128, 6, 70, 92, 88); f.addColorStop(0, '#fffbe0'); f.addColorStop(0.3, '#ffd878'); f.addColorStop(0.7, c); f.addColorStop(1, mix(c, '#3a0802', 0.55));
  const p = new Path2D('M24 34Q70 6 116 34Q136 92 108 158Q70 172 32 158Q4 92 24 34z'); g.fillStyle = f; g.fill(p); g.save(); g.clip(p); g.strokeStyle = 'rgba(110,30,4,.28)'; g.lineWidth = 3; for (const x of [-34, 0, 34]) { g.beginPath(); g.moveTo(70 + x * 0.6, 8); g.quadraticCurveTo(70 + x * 1.5, 92, 70 + x * 0.7, 172); g.stroke(); } g.restore();
  g.fillStyle = '#5a2404'; g.beginPath(); g.ellipse(70, 160, 38, 7, 0, 0, TAU); g.fill();
}));
export function lanterns(s, n, from, to) {
  for (let i = 0; i < n * s.q; i++) {
    const z = Math.random() ** 1.5, size = lerp(0.045, 0.19, z) * s.M, x = rnd(-0.05, 1.05) * s.W, t0 = rnd(from, to), v = lerp(0.1, 0.3, z) * s.H, c = pick(['#ff7a2a', '#ff5a24', '#ff9a3c', '#f0483a']), p = rnd(0, TAU), y0 = s.H + size + rnd(-0.75, 0.2) * s.H * (t0 < from + 0.4);
    s.join({ z: 2 + z * 4, t: 0, step(dt) { this.t += dt; }, draw(g) {
      const y = y0 - v * this.t, cx = x + Math.sin(this.t * 0.8 + p) * size * 0.5, a = clamp(this.t * 1.5), f = 0.85 + 0.15 * Math.sin(this.t * 11 + p); if (y < -size * 2) return;
      g.globalCompositeOperation = 'lighter'; s.glow(cx, y, size * 1.7, '#ff8a2a', 0.42 * a * f, false); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.save(); g.translate(cx, y); g.rotate(Math.sin(this.t * 0.9 + p) * 0.12); g.drawImage(lantern(c), -size / 2, -size * 0.64, size, size * 1.28); g.restore();
      g.globalCompositeOperation = 'lighter'; s.glow(cx, y + size * 0.3, size * 0.6, '#ffe08a', 0.6 * a * f);
    } }, t0);
  }
}
// Ice growing in from the corners.
export function frost(s, from, to, melt) {
  const lines = [], grow = (x, y, a, l, w, t, deep) => {
    const n = Math.max(3, Math.round(l / (s.M * 0.022)));
    let [px, py] = [x, y];
    for (let i = 1; i <= n; i++) { const qx = x + Math.cos(a) * l * (i / n), qy = y + Math.sin(a) * l * (i / n), at = t + (i / n) * 0.35 * (1 - deep * 0.25); lines.push([px, py, qx, qy, w * (1 - (i / n) * 0.7), at]); [px, py] = [qx, qy]; if (deep < 2 && i < n && i % (deep ? 2 : 1) === 0) for (const side of [-1, 1]) grow(qx, qy, a + side * 60 * RAD, l * (1 - i / n) * (deep ? 0.34 : 0.46), w * 0.6, at, deep + 1); }
  };
  for (const [cx, cy, a] of [[0, 0, 45], [s.W, 0, 135], [0, s.H, -45], [s.W, s.H, -135]]) for (const da of [-38, -19, 0, 19, 38]) grow(cx, cy, (a + da + rnd(-4, 4)) * RAD, s.M * rnd(0.34, 0.6) * (da ? 0.85 : 1.1), 3.2 * Math.max(1, s.M / 700), rnd(0, 0.2), 0);
  s.join({ z: 13, add: true, draw(g) {
    const k = ramp(s.t, from, to), m = 1 - ramp(s.t, melt, melt + 0.9); if (m <= 0) return;
    const paint = (g, m) => { g.lineCap = 'round'; for (const [c, w, a] of [['#4fb4ff', 3.4, 0.2], ['#e8f8ff', 1, 0.9]]) { g.strokeStyle = c; g.globalAlpha = a * m; for (const [x0, y0, x1, y1, lw, at] of lines) { const q = clamp((k - at * 0.8) * 9); if (q <= 0) continue; g.lineWidth = lw * w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, q), lerp(y0, y1, q)); g.stroke(); } } };
    // Grown out, it is kept as a picture: there are many lines to it.
    if (k < 1) paint(g, m); else { this.done ||= sheet(Math.round(s.W), Math.round(s.H), (c) => { c.globalCompositeOperation = 'lighter'; paint(c, 1); }); g.globalAlpha = m; g.drawImage(this.done, 0, 0, s.W, s.H); }
    for (const [x, y] of [[0, 0], [s.W, 0], [0, s.H], [s.W, s.H]]) s.glow(x, y, s.M * 0.6, '#7ad0ff', 0.4 * k * m, false);
  } });
}
// Beams from above that sweep, as on a stage.
export function spots(s, colors, strength) {
  const list = colors.map((c, i) => ({ c, x: ((i + 0.5) / colors.length) * s.W, f: rnd(0.8, 1.5), p: rnd(0, TAU) }));
  s.join({ z: -4, add: true, draw(g) { const k = strength(s.t); if (k <= 0) return; for (const b of list) { const a = Math.PI / 2 + Math.sin(s.t * b.f + b.p) * 0.5, R = s.H * 1.5, f = g.createRadialGradient(b.x, -20, 0, b.x, -20, R); f.addColorStop(0, rgba(mix(b.c, '#ffffff', 0.5), 0.8)); f.addColorStop(0.5, rgba(b.c, 0.25)); f.addColorStop(1, rgba(b.c, 0)); g.fillStyle = f; g.globalAlpha = k * 0.75; g.beginPath(); g.moveTo(b.x - 8, -20); g.lineTo(b.x + Math.cos(a - 0.11) * R, Math.sin(a - 0.11) * R); g.lineTo(b.x + Math.cos(a + 0.11) * R, Math.sin(a + 0.11) * R); g.fill(); s.glow(b.x, 0, s.M * 0.13, b.c, k); } } });
}
