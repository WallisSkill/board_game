// The big ones in the victory effects (fx-scenes.js): wings and a galaxy, for the stage in fx-stage.js, put together from
// small painted pieces - feathers, stars - that move on their own. (The dragon and the phoenix are films: fx-films.js.)
import { TAU, RAD, rnd, pick, lerp, clamp, mix, rgba, once, sheet, glow, cloud } from './fx-stage.js';

const across = (g, stops, x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };

/* ---------- Feathers and wings ---------- */
// A feather standing on its quill at the bottom. colours: at the quill, the middle, the tip; line: its shaft.
export const feather = ([base, mid, tip], line = '#ffffff') => once(`feather ${base} ${mid} ${tip}`, () => sheet(120, 420, (g) => {
  const vane = new Path2D('M60 412C52 392 34 372 24 318 8 236 20 120 56 8 62 2 68 8 72 22 104 130 112 240 96 322 88 372 68 392 60 412z');
  g.fillStyle = across(g, [base, mix(base, mid, 0.5), mid, mix(mid, tip, 0.6), tip], 60, 412, 60, 8); g.fill(vane);
  g.save(); g.clip(vane);
  g.lineWidth = 1.6;
  for (let y = 420; y > -40; y -= 5) { g.strokeStyle = `rgba(255,255,255,${(y / 5) % 3 ? 0.06 : 0.22})`; g.beginPath(); g.moveTo(60, y); g.quadraticCurveTo(84, y - 26, 118, y - 66); g.moveTo(60, y); g.quadraticCurveTo(36, y - 26, 2, y - 66); g.stroke(); }
  g.strokeStyle = rgba(mix(tip, '#000000', 0.4), 0.35); g.lineWidth = 2;
  for (const y of [300, 226, 150]) { g.beginPath(); g.moveTo(62, y); g.lineTo(116, y - 72); g.moveTo(58, y - 34); g.lineTo(6, y - 104); g.stroke(); }
  g.fillStyle = across(g, ['rgba(0,0,0,.28)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.22)'], 10, 0, 110, 0); g.fillRect(0, 0, 120, 420);
  g.restore();
  g.strokeStyle = line; g.lineWidth = 3; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(60, 418); g.quadraticCurveTo(56, 220, 63, 18); g.stroke();
}));
export const lay = (g, img, x, y, a, len, wid) => { g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.drawImage(img, -wid / 2, -len, wid, len * 1.01); g.restore(); };
// One wing, growing to the right from 0,0. up: -1 beaten down to 1 raised, open: 0 folded to 1, skins: long, short and cover
// feathers as in feather(). tips: an array that gets the ends of the long feathers.
export function wing(g, { up, open, size, skins, t = 0, tips }) {
  const u = (up + 1) / 2, [A, B, C] = [lerp(8, -60, u), lerp(26, -36, u), lerp(52, -14, u)].map((a) => a * RAD), L = [0.27, 0.34, 0.3].map((l) => l * size * lerp(0.45, 1, open));
  const E = [Math.cos(A) * L[0], Math.sin(A) * L[0]], K = [E[0] + Math.cos(B) * L[1], E[1] + Math.sin(B) * L[1]], Z = [K[0] + Math.cos(C) * L[2], K[1] + Math.sin(C) * L[2]];
  const [long, short, cover] = skins.map((x) => feather(x)), fan = lerp(0.25, 1, open), list = [], between = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  for (let i = 10; i >= 0; i--) { const k = i / 10, a = C + lerp(84, -4, k ** 0.85) * RAD * fan + Math.sin(t * 5 + i) * 0.015; list.push([long, between(K, Z, k), a, size * (0.56 + 0.2 * Math.sin(k * Math.PI * 0.8)), size * 0.105]); }
  for (let i = 10; i >= 0; i--) { const k = i / 10; list.push([short, between(E, K, k), lerp(B + 98 * RAD, C + 84 * RAD, k) + (1 - fan) * 0.3, size * lerp(0.4, 0.52, k), size * 0.1]); }
  for (let i = 6; i >= 0; i--) { const k = i / 6; list.push([short, between([0, 0], E, k), lerp(A + 116 * RAD, B + 98 * RAD, k), size * lerp(0.26, 0.4, k), size * 0.09]); }
  for (const [row, n] of [[0.56, 22], [0.36, 24], [0.2, 26]]) for (let i = n; i >= 0; i--) {
    const k = i / n, q = (k - 0.62) / 0.38, r = (k - 0.26) / 0.36;
    const [p, a] = k > 0.62 ? [between(K, Z, q), C + lerp(80, 4, q ** 0.9) * RAD * fan] : k > 0.26 ? [between(E, K, r), lerp(B + 96 * RAD, C + 80 * RAD, r)] : [between([0, 0], E, k / 0.26), lerp(A + 112 * RAD, B + 96 * RAD, k / 0.26)];
    list.push([cover, p, a, size * 0.5 * row * (0.75 + 0.5 * Math.sin(k * Math.PI)), size * 0.062]);
  }
  for (const [img, p, a, l, w] of list) lay(g, img, p[0], p[1], a, l, w);
  if (tips) for (let i = 0; i < 11; i += 2) { const [, p, a, l] = list[i]; tips.push([p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]); }
  // the arm itself
  g.lineCap = g.lineJoin = 'round';
  const arm = new Path2D(); arm.moveTo(0, 0); arm.quadraticCurveTo(E[0], E[1], (E[0] + K[0]) / 2, (E[1] + K[1]) / 2); arm.quadraticCurveTo(K[0], K[1], Z[0], Z[1]);
  g.strokeStyle = skins[2][1]; g.lineWidth = size * 0.05; g.stroke(arm); g.strokeStyle = skins[2][0]; g.lineWidth = size * 0.022; g.stroke(arm);
}

/* ---------- A galaxy ---------- */
export class Galaxy {
  // grow: (t) => its size, 0 to 1
  constructor(s, { x, y, size, grow, n = 4200 }) {
    Object.assign(this, { z: 2, add: true, x, y, size, grow, k: 0, t: 0 });
    const tint = ['#fff2d0', '#ffd9a0', '#ffc0e0', '#c8b0ff', '#8fb8ff', '#6ad8ff'], curl = (r) => Math.log(r * 9 + 1) * 2.35;
    this.stars = Array.from({ length: Math.round(n * s.q) }, (_, i) => {
      const r = 0.04 + 0.96 * Math.random() ** 0.72, loose = (Math.random() + Math.random() - 1) * (0.16 + 0.34 * r), dust = Math.random() < 0.16;
      return { r, a: (i % 4) * (TAU / 4) + curl(r) + (dust ? rnd(0, TAU) : loose / (0.35 + r)), z: (Math.random() + Math.random() - 1) * 0.07 * (1.25 - r), c: tint[clamp(Math.floor(r * 5 + rnd(-0.8, 1.4)), 0, 5)], w: rnd(0.5, 1.7) * (Math.random() < 0.05 ? 2 : 1), b: rnd(0.35, 1), p: rnd(0, TAU) };
    });
    this.fog = Array.from({ length: Math.round(74 * s.q) }, (_, i) => { const r = 0.1 + 0.85 * Math.random() ** 0.85; return { r, a: (i % 4) * (TAU / 4) + curl(r) + rnd(-0.18, 0.18), c: pick(r < 0.35 ? ['#ffb070', '#ff8ac0'] : ['#b04aff', '#5a5cff', '#ff4fb0', '#2fa0ff']), s: rnd(0.16, 0.34), p: i % 3, o: rnd(0.14, 0.3) }; });
  }
  step(dt, s) { this.t = s.t; this.k = this.grow(s.t); }
  draw(g, s) {
    const { k, t } = this;
    if (k <= 0.002) return;
    const R = this.size * k, tilt = 1.08 + 0.1 * Math.sin(t * 0.5), ct = Math.cos(tilt), st = Math.sin(tilt), spin = (r) => t * (0.34 + 0.2 / (r + 0.18));
    g.translate(this.x, this.y); g.rotate(-0.32);
    for (const f of this.fog) { const a = f.a + spin(f.r), x = Math.cos(a) * f.r * R, y = Math.sin(a) * f.r * R * ct, w = f.s * R * 1.5; g.globalAlpha = f.o; g.drawImage(cloud(f.c, f.p), x - w, y - w * 0.55, w * 2, w * 1.1); }
    for (const p of this.stars) {
      const a = p.a + spin(p.r), y0 = Math.sin(a) * p.r, x = Math.cos(a) * p.r * R, y = (y0 * ct - p.z * st) * R, w = p.w * (1 + y0 * 0.25) * Math.max(1, s.M / 620);
      g.globalAlpha = p.b * (0.65 + 0.35 * Math.sin(t * 3 + p.p));
      if (p.w > 1.9) { const q = w * 5; g.drawImage(glow(p.c), x - q, y - q, q * 2, q * 2); } else { g.fillStyle = p.c; g.fillRect(x - w / 2, y - w / 2, w, w); }
    }
    // the core, flattened like the rest
    for (const [r, c, a, hot] of [[0.6, '#ff8a5a', 0.5, false], [0.32, '#ffc890', 0.55, false], [0.13, '#fff0d0', 0.9, true]]) { g.globalAlpha = a; g.drawImage(glow(c, hot), -R * r, -R * r * 0.6, R * r * 2, R * r * 1.2); }
    g.globalAlpha = 0.3; g.drawImage(glow('#ffe0b8'), -R * 0.8, -R * 0.03, R * 1.6, R * 0.06);
  }
}
