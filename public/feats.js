// How the greatest of the cultivators goes from square to square on the Cờ Tỷ Phú board (ty-phu-fx.js decides which way it is this time):
// a dragon that carries him, his doubles, lotus flowers under his steps, a tear in space, cranes, and lightning. All of it is drawn on
// one canvas over the page, there only while something moves. x.glow: his two colours, p and q. What the dearest steps and buildings do
// (wrath.js) is drawn on the same canvas with the same pens.
// He is drawn in pixels (tools/art/pixel), and so is what he does: his feats go on a small canvas of their own (its context has .px),
// FINE pixels to a square of the board, which is then laid on the large one enlarged, with hard edges. He himself goes on the large one.
import { onScreen } from './table3d.js';
import { picsOf } from './figures.js';

const { PI, sin, cos, min, max, hypot, atan2, abs, floor } = Math;
export const TAU = PI * 2;
const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = (u) => u * u * (3 - 2 * u);
export const ramp = (u, a, b) => ease(clamp((u - a) / (b - a)));
export const hash = (i) => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const pics = new Map();
export const TIEN = '/art/nhan-vat/tien/', pic = (src) => { if (!pics.has(src)) pics.set(src, Object.assign(new Image(), { src })); const im = pics.get(src); return im.complete && im.naturalWidth ? im : null; };
export const DRAGON = { head: '/art/nhan-vat/tu/rong-dau.webp', body: '/art/nhan-vat/tu/rong-than.webp' };
const posesOf = (x) => ['-bay', '-len', '-xuong', ''].map((k) => picsOf(x)[0].replace('.webp', `${k}.webp`));
const SHEET = { sen: 116, hac: 72, xe: 84, 'may-set': 190 }; // pictures side by side in one file, and how wide each is
export function warm(x) { [...Object.values(DRAGON), ...Object.keys(SHEET).map((n) => `${TIEN}${n}.webp`), ...posesOf(x)].forEach(pic); } // fetched before the first step

export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const dots = new Map(); // a soft round light of each colour, drawn once: a gradient made anew for every spark is slow
function dot(c) {
  if (!dots.has(c)) { const el = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), d = el.getContext('2d'), q = d.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgba(c, 1)); q.addColorStop(0.45, rgba(c, 0.38)); q.addColorStop(1, rgba(c, 0)); d.fillStyle = q; d.fillRect(0, 0, 128, 128); dots.set(c, el); }
  return dots.get(c);
}
/* The pens of the small canvas: whole pixels, colours in steps. */
const FINE = 57, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], SIZES = [2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128];
const discs = new Map();
function disc(c, r) { // light that fades in five steps, one running into the next by a pattern
  const id = c + r;
  if (!discs.has(id)) {
    const n = r * 2, el = Object.assign(document.createElement('canvas'), { width: n, height: n }), d = el.getContext('2d'), im = d.createImageData(n, n), v = parseInt(c.slice(1), 16);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = max(0, 1 - hypot(x + 0.5 - r, y + 0.5 - r) / r) ** 1.5 * 5; im.data.set([v >> 16, (v >> 8) & 255, v & 255, min(5, floor(k + (BAYER[(y % 4) * 4 + (x % 4)] / 16) * 0.9)) * 47], (y * n + x) * 4); }
    d.putImageData(im, 0, 0); discs.set(id, el);
  }
  return discs.get(id);
}
const plain = (g, a, f) => { const k = g.globalAlpha; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k * clamp(a); f(); g.restore(); };
const spotOf = (g, x, y) => { const m = g.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, hypot(m.a, m.b)]; };
// One picture of a file of several, its foot or its middle at a point; flip: the other way round; turn: in radians.
function sprite(g, name, i, x, y, { up = 0.5, flip = false, turn = 0, a = 1 } = {}) {
  const im = pic(`${TIEN}${name}.webp`); if (!im || a <= 0) return;
  const w = SHEET[name], h = im.naturalHeight, [X, Y] = spotOf(g, x, y);
  plain(g, a, () => { g.translate(Math.round(X), Math.round(Y)); if (flip) g.scale(-1, 1); if (turn) g.rotate(turn); g.drawImage(im, i * w, 0, w, h, -Math.round(w / 2), -Math.round(h * up), w, h); });
}
const dash = (g, L, w, c) => { g.fillStyle = c; const o = floor(w / 2); for (let i = 1; i < L.length; i++) { const [x0, y0] = L[i - 1], [x1, y1] = L[i], n = max(1, Math.ceil(max(abs(x1 - x0), abs(y1 - y0)))); for (let j = 0; j <= n; j++) g.fillRect(Math.round(mix(x0, x1, j / n)) - o, Math.round(mix(y0, y1, j / n)) - o, w, w); } };

export function glow(g, x, y, r, c, a) {
  if (r <= 0 || a <= 0) return;
  if (g.px) { const [X, Y, k] = spotOf(g, x, y), n = SIZES.reduce((p, q) => (abs(q - r * k) < abs(p - r * k) ? q : p)); if (r * k >= 1) plain(g, a, () => g.drawImage(disc(c, n), Math.round(X) - n, Math.round(Y) - n)); return; }
  const k = g.globalAlpha; g.globalAlpha = k * min(1, a); g.drawImage(dot(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = k;
}
export const star = (g, x, y, r, c, a) => {
  if (g.px) { // a cross with a white heart
    const [X, Y, k] = spotOf(g, x, y), n = min(5, Math.round(r * k * 0.42)), u = Math.round(X), v = Math.round(Y); if (r * k < 0.5 || a <= 0) return;
    plain(g, Math.ceil(clamp(a) * 4) / 4, () => { g.fillStyle = c; g.fillRect(u - n, v, n * 2 + 1, 1); g.fillRect(u, v - n, 1, n * 2 + 1); if (n > 2) g.fillRect(u - 1, v - 1, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(u, v, 1, 1); if (n > 3) { g.fillRect(u - 1, v, 3, 1); g.fillRect(u, v - 1, 1, 3); } });
    return;
  }
  glow(g, x, y, r, c, a); glow(g, x, y, r * 0.4, '#ffffff', a);
};

/* ---------- 1: the azure dragon ---------- */
// He stands on its back behind the head. Its body follows the way he goes (o.line), sways, and winds round him where he comes down.
const LONG = 5.6, LEAD = 1.15, HEAD = 2.1; // in squares: how long it is, how far its head is before him, and how wide the head is
function dragon(g, o, ms) {
  const head = pic(DRAGON.head), body = pic(DRAGON.body), s = o.size, after = max(0, ms - o.T), u = clamp(ms / o.T);
  if (!head || !body) return;
  const him = o.len * o.go(u), nose = him + LEAD * ramp(u, 0, 0.25) + after * 0.0052, gone = ramp(after, 780, 1250), end = o.pt(1), up = s * 0.36;
  // where its back is at a way of d squares: below nought it has not come out yet, past the end it winds round him
  const spot = (d) => {
    if (d <= o.len) { const p = o.at(d / max(0.01, o.len)); return { x: p.x, y: p.y - up, back: false }; }
    const e = d - o.len, a = (e / 0.92) * o.turn + o.a0, r = s * (0.62 + 0.3 * min(1, e / 3)) * ramp(e, 0, 0.5);
    return { x: end.x + cos(a) * r - cos(o.a0) * r * (1 - ramp(e, 0, 1.2)), y: end.y - up + sin(a) * r * 0.42 - e * s * 0.14, back: sin(a) < -0.1 };
  };
  const sway = (d) => { const p = spot(d), q = spot(d + 0.06), a = atan2(q.y - p.y, q.x - p.x), w = sin(d * 3.1 - ms * 0.0085) * s * 0.17 * clamp(abs(d - him) / 1.1) * (d > o.len ? 0.35 : 1); return { x: p.x - sin(a) * w, y: p.y + cos(a) * w, back: p.back }; };
  const heads = (d) => { const a = spot(d - 0.05), b = spot(d + 0.05), l = hypot(b.x - a.x, b.y - a.y) || 1, x = (b.x - a.x) / l; return abs(x) > 0.4 ? Math.sign(x) : d > o.len ? 0 : o.hand; };
  const roll = (d) => { let v = 0; for (let i = -3; i <= 3; i++) v += heads(d + i * 0.11); v = clamp(v / 7, -1, 1); return abs(v) < 0.3 ? (v < 0 ? -0.3 : 0.3) : v; };
  g.globalAlpha = 1 - gone;
  const N = 107, k = (LONG * s) / body.naturalWidth, tall = body.naturalHeight * k, sw = body.naturalWidth / N;
  for (const over of [false, true]) for (let i = 0; i < N; i++) {
    const d = nose - LONG * (1 - (i + 0.5) / N);
    if (d < 0.02) continue;
    const a = sway(d - LONG / N / 2), b = sway(d + LONG / N / 2), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, t = atan2(b.y - a.y, b.x - a.x);
    if (a.back === over || (a.back && abs(m.x - end.x) < s * 0.3)) continue; // the far side of the coil passes behind him
    g.save(); g.translate(m.x, m.y); g.rotate(t); g.scale(1, roll(d));
    g.globalAlpha = (1 - gone) * clamp(d / 0.4) * (a.back ? 0.75 : 1);
    const w = max(1.2, hypot(b.x - a.x, b.y - a.y)) * 1.4; g.drawImage(body, i * sw, 0, sw * 1.35, body.naturalHeight, -w / 2, -tall * 0.5, w * 1.02, tall); g.restore();
  }
  const a = sway(nose - 0.1), b = sway(nose + 0.05), t = atan2(b.y - a.y, b.x - a.x), hw = s * HEAD, hh = (hw * head.naturalHeight) / head.naturalWidth;
  glow(g, b.x, b.y, s * 1.1, o.p, 0.35 * (1 - gone));
  g.save(); g.translate(b.x, b.y); g.rotate(t); g.scale(-1, roll(nose) < 0 ? -1 : 1); g.globalAlpha = 1 - gone; g.drawImage(head, -hw * 0.47, -hh * 0.5, hw, hh); g.restore(); // the picture looks to the left
  if (u < 1) { const k = o.go(u), h = o.at(k); drawHim(g, o, { x: h.x, y: h.y - s * 0.6 * min(1, u * 5, (1 - u) * 5) }, o.dir(k), 1, s * 0.84); } // on its back, before it: his own picture is under this canvas
  g.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const d = nose - LONG * hash(i), l = (ms * 0.0011 + hash(i + 40)) % 1; if (d < 0) continue; const p = sway(d); star(g, p.x + (hash(i + 7) - 0.5) * s * 0.8, p.y - l * s * 0.8, s * 0.13 * (1 - l), i % 3 ? o.p : o.q, 0.9 * (1 - l)); }
  if (gone > 0) for (let i = 0; i < 40; i++) { const r = s * (0.5 + 1.7 * gone) * (0.5 + hash(i)), q = hash(i + 9) * TAU; star(g, end.x + cos(q) * r, end.y - up + sin(q) * r * 0.6 - gone * s * 0.7, s * 0.14 * (1 - gone), i % 2 ? o.p : o.q, 1 - gone); }
}

/* ---------- 2: his doubles ---------- */
function drawHim(g, o, p, dir, a, tall, stand = false) {
  const side = abs(dir.dx) >= abs(dir.dy), im = pic(o.poses[stand ? 3 : side ? 0 : dir.dy < 0 ? 1 : 2]);
  if (!im) return;
  if (g.px) { g.lay(); const m = g.getTransform(), k = g.globalAlpha; g.big.save(); g.big.setTransform(m.a * g.px, m.b * g.px, m.c * g.px, m.d * g.px, m.e * g.px, m.f * g.px); g.big.globalAlpha = k; g = g.big; } else g.save();
  const h = tall, w = (h * im.naturalWidth) / im.naturalHeight; g.globalAlpha *= a; g.translate(p.x, p.y); if (!stand && side && dir.dx > 0) g.scale(-1, 1); g.drawImage(im, side && !stand ? -w * 0.3125 : -w / 2, -h, w, h); g.restore();
}
function doubles(g, o, ms) {
  const u = clamp(ms / o.T), late = ms - o.T, s = o.size;
  if (late > 420) return;
  for (const light of [true, false]) for (let i = 0; i < 6; i++) { // all the light first: he goes on another canvas
    const n = i < 3 ? i - 3 : i - 2, k = clamp(o.go(clamp(u - abs(n) * 0.045))), out = ramp(u, 0, 0.22) * (1 - ramp(ms / o.T, 0.8, 1.02)), p = o.at(k), d = o.dir(k), w = n * s * 0.5 * out, q = { x: p.x - d.dy * w, y: p.y + d.dx * w - s * 0.2 };
    if (out <= 0.01) continue;
    if (!light) { drawHim(g, o, q, d, (1 - abs(n) * 0.2) * out, s * 0.92); continue; }
    glow(g, q.x, q.y - s * 0.4, s * 0.62, abs(n) % 2 ? o.p : o.q, 0.4 * out);
    for (let j = 1; j < 5; j++) { const b = o.at(clamp(k - j * 0.035)); glow(g, b.x - d.dy * w, b.y + d.dx * w - s * 0.5, s * 0.16, o.p, 0.34 * out * (1 - j / 5)); }
  }
  const f = ramp(ms, o.T * 0.86, o.T) * (1 - ramp(late, 0, 420)), e = o.pt(1); // they are one again
  if (f > 0) { glow(g, e.x, e.y - s * 0.45, s * 1.5, '#ffffff', 0.85 * f); ring(g, e, s * (0.5 + 1.2 * ramp(late, -80, 400)), o.p, f); }
}
export function ring(g, p, r, c, a, w = 0.06) {
  if (g.px) { const [X, Y, k] = spotOf(g, p.x, p.y), n = Math.ceil(r * k * 2.2) + 8; if (a > 0) plain(g, Math.ceil(clamp(a) * 5) / 5, () => dash(g, Array.from({ length: n + 1 }, (_, i) => [X + cos((i / n) * TAU) * r * k, Y + sin((i / n) * TAU) * r * k * 0.46]), clamp(Math.round(r * k * w * 0.7), 1, 4), c)); return; }
  g.save(); g.globalAlpha = clamp(a); g.strokeStyle = c; g.lineWidth = max(1.5, r * w); g.beginPath(); g.ellipse(p.x, p.y, r, r * 0.46, 0, 0, TAU); g.stroke(); g.restore();
}

/* ---------- 3: a lotus under every step ---------- */
export function lotus(g, x, y, r, open, a, o, [mid, heart, pale] = ['#ffb7dc', '#ff9ccb', '#e9fffb']) {
  if (a <= 0 || open <= 0) return;
  if (g.px) { glow(g, x, y, r * 1.5, o.p, 0.5 * a); sprite(g, 'sen', min(r > o.size * 0.8 ? 4 : 3, floor(open * 5)), x, y, { up: 0.6, a: Math.ceil(a * 5) / 5 }); return; }
  g.save(); g.translate(x, y); g.scale(1, 0.52); g.globalAlpha = a; glow(g, 0, 0, r * 1.7, o.p, 0.55);
  for (const [n, len, wide, turn, c1, c2] of [[11, 1.12, 0.3, 0, o.p, pale], [9, 0.84, 0.29, 0.35, mid, '#ffffff'], [7, 0.56, 0.25, 0.1, heart, '#fff6e2']]) for (let i = 0; i < n; i++) {
    const l = r * len * open; g.save(); g.rotate((i / n) * TAU + turn + (1 - open) * 1.2);
    const q = g.createLinearGradient(0, 0, l, 0); q.addColorStop(0, c2); q.addColorStop(0.55, c2); q.addColorStop(1, c1); g.fillStyle = q; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = max(0.7, r * 0.022);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.35, -r * wide * open, l * 0.8, -r * wide * 0.8 * open, l, 0); g.bezierCurveTo(l * 0.8, r * wide * 0.8 * open, l * 0.35, r * wide * open, 0, 0); g.fill(); g.stroke(); g.restore();
  }
  star(g, 0, 0, r * 0.34 * open, o.q, 1); g.restore();
}
export const stepsOf = (n) => clamp(Math.ceil(n / 4) + 1, 2, 4); // how many it takes him
function lotuses(g, o, ms) {
  const m = stepsOf(o.n), s = o.size;
  for (let i = 0; i <= m; i++) {
    const born = (i / m) * o.T - (i ? 90 : 0), age = ms - born; if (age < 0) continue;
    const p = o.pt(i / m), open = ramp(age, 0, 260), a = 1 - ramp(age, 620, i === m ? 1350 : 1050);
    lotus(g, p.x, p.y, s * (i === m ? 0.95 : 0.72), open, a, o); ring(g, p, s * (0.4 + age * 0.0016), o.q, a * 0.7, 0.03);
    for (let j = 0; j < 9; j++) { const l = clamp(age / 950), q = hash(i * 31 + j) * TAU; star(g, p.x + cos(q) * s * 0.7 * (0.4 + l), p.y + sin(q) * s * 0.3 - l * s * (0.6 + hash(j + i)), s * 0.12 * (1 - l), j % 2 ? '#ffb7dc' : o.q, 1 - l); }
  }
}

/* ---------- 4: a tear in space ---------- */
function rift(g, p, s, open, seed, o, a = 1) {
  if (open <= 0 || a <= 0) return;
  if (g.px) { glow(g, p.x, p.y - s * 0.52, s * 1.25 * open, o.p, 0.5); sprite(g, 'xe', open < 0.98 ? min(4, floor(open * 5)) : 4 + (floor(performance.now() / 110) % 3), p.x, p.y - s * 0.52); return; }
  const h = s * 1.5, N = 9, L = [], R = []; for (let i = 0; i <= N; i++) { const v = i / N, w = sin(v * PI) ** 0.75 * s * 0.42 * open, j = (k) => (hash(seed + i * 3 + k) - 0.5) * s * 0.17 * sin(v * PI) * open; L.push([-w + j(0), (v - 0.5) * h + j(1) * 0.6]); R.push([w + j(2), (v - 0.5) * h + j(3) * 0.6]); }
  g.save(); g.translate(p.x, p.y - s * 0.52); g.rotate(0.2); g.globalAlpha = a; glow(g, 0, 0, s * 1.25 * open, o.p, 0.6);
  const edge = new Path2D(); L.forEach(([x, y], i) => (i ? edge.lineTo(x, y) : edge.moveTo(x, y))); R.reverse().forEach(([x, y]) => edge.lineTo(x, y)); edge.closePath();
  const q = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.6); q.addColorStop(0, '#3b1f7a'); q.addColorStop(0.5, '#170a3d'); q.addColorStop(1, '#04020f'); g.fillStyle = q; g.fill(edge);
  g.save(); g.clip(edge); for (let i = 0; i < 34; i++) star(g, (hash(seed + i) - 0.5) * s * 0.95, (hash(seed + i + 60) - 0.5) * h, s * (0.02 + 0.05 * hash(i + 5)), i % 3 ? '#ffffff' : i % 2 ? o.p : o.q, 0.95); glow(g, 0, 0, s * 0.42, '#a45cff', 0.55); g.restore();
  g.lineJoin = 'round'; g.lineWidth = s * 0.1; g.strokeStyle = rgba(o.p, 0.55); g.stroke(edge); g.lineWidth = s * 0.035; g.strokeStyle = '#ffffff'; g.stroke(edge);
  g.lineWidth = max(1, s * 0.02); g.strokeStyle = 'rgba(255,255,255,.9)'; // cracks run from it into the air
  for (let i = 0; i < 9; i++) { let x = (i % 2 ? 1 : -1) * s * 0.36 * open, y = (i / 8 - 0.5) * h * 0.8, d = (i % 2 ? 0 : PI) + (hash(seed + i * 7) - 0.5) * 1.1; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { d += (hash(seed + i * 5 + j) - 0.5) * 1.3; x += cos(d) * s * 0.17 * open; y += sin(d) * s * 0.17 * open; g.lineTo(x, y); } g.stroke(); }
  g.restore();
}
function slash(g, p, s, u, o) { if (u <= 0 || u >= 1) return; const l = s * 2.3 * ramp(u, 0, 0.45), a = 1 - ramp(u, 0.5, 1); g.save(); g.translate(p.x, p.y - s * 0.52); g.rotate(-PI / 2 + 0.2); g.globalAlpha = a; for (const [w, c] of [[0.2, rgba(o.p, 0.55)], [0.07, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(0, -s * w, l / 2, 0); g.quadraticCurveTo(0, s * w, -l / 2, 0); g.fill(); } g.restore(); }
function shards(g, p, s, age, seed, o) { const l = clamp(age / 620); if (age < 0 || l >= 1) return; for (let i = 0; i < 16; i++) { const d = hash(seed + i) * TAU, r = s * (0.3 + 1.5 * l * (0.4 + hash(i + 3))), w = s * 0.13 * (0.5 + hash(i + 8)) * (1 - l); g.save(); g.translate(p.x + cos(d) * r, p.y - s * 0.52 + sin(d) * r * 0.85 + l * l * s * 0.5); g.rotate(d + l * 7 * (i % 2 ? 1 : -1)); g.globalAlpha = 1 - l; g.fillStyle = i % 3 ? '#dffcff' : rgba(i % 2 ? o.p : o.q, 1); g.beginPath(); g.moveTo(-w, -w * 0.4); g.lineTo(w, 0); g.lineTo(-w * 0.3, w * 0.9); g.fill(); g.restore(); } }
function tear(g, o, ms) {
  const T = max(o.T, 620), a = o.pt(0), b = o.pt(1), s = o.size;
  slash(g, a, s, ms / 260, o); rift(g, a, s, ramp(ms, 90, 90 + T * 0.18) * (1 - ramp(ms, o.T * 0.46, o.T * 0.46 + 170)), 3, o); shards(g, a, s, ms - o.T * 0.46 - 90, 5, o);
  // he steps into the one and out of the other, before them: his own picture is under this canvas
  const u = ms / o.T, gone = ramp(u, 0.16, 0.4), here = ramp(u, 0.62, 0.9), him = (p, k, side) => { g.save(); g.translate(p.x + side * s * 0.1 * (1 - k), p.y - s * 0.02); g.scale(0.25 + 0.75 * k, 0.55 + 0.45 * k); drawHim(g, o, { x: 0, y: -s * 0.2 * (1 - k) }, { dx: 1, dy: 0 }, k, s * 0.84, true); g.restore(); };
  if (gone > 0 && gone < 1) him(a, 1 - gone, 1);
  slash(g, b, s, (ms - o.T * 0.36) / 260, o); rift(g, b, s, ramp(ms, o.T * 0.42, o.T * 0.62) * (1 - ramp(ms, o.T + 160, o.T + 420)), 11, o); shards(g, b, s, ms - o.T - 300, 17, o);
  if (here > 0 && ms < o.T + 420) him(b, here, -1);
}

/* ---------- 5: cranes ---------- */
function crane(g, x, y, s, dir, flap, a, o) {
  if (g.px) { const left = cos(dir) < 0, t = left ? PI - dir : dir; glow(g, x, y, s * 0.7, o.p, 0.3 * a); sprite(g, 'hac', clamp(Math.round((1 - (flap - 0.35) / 0.65) * 2), 0, 4), x, y, { up: 0.56, flip: left, turn: Math.round(clamp(atan2(sin(t), cos(t)), -0.6, 0.6) * 5) / 5, a: Math.ceil(a * 5) / 5 }); return; }
  g.save(); g.translate(x, y); g.globalAlpha = a; glow(g, 0, 0, s * 0.8, o.p, 0.32); if (cos(dir) < 0) { g.scale(-1, 1); dir = PI - dir; } g.rotate(clamp(atan2(sin(dir), cos(dir)), -0.9, 0.9)); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
  const wing = (far) => { const f = flap * (far ? 0.85 : 1); g.save(); g.translate(far ? 0.05 : 0, -0.03); g.beginPath(); g.moveTo(0.16, 0); g.bezierCurveTo(0.1, -0.3 * f, -0.12, -0.62 * f, -0.36, -0.78 * f); g.bezierCurveTo(-0.32, -0.55 * f, -0.36, -0.3 * f, -0.24, 0.02); g.closePath(); g.fillStyle = far ? '#cfe6ee' : '#ffffff'; g.strokeStyle = 'rgba(40,90,110,.55)'; g.lineWidth = 0.018; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-0.36, -0.78 * f); g.bezierCurveTo(-0.32, -0.55 * f, -0.36, -0.3 * f, -0.24, 0.02); g.lineTo(-0.15, -0.08 * f); g.bezierCurveTo(-0.24, -0.34 * f, -0.2, -0.5 * f, -0.36, -0.78 * f); g.fillStyle = '#1d2b36'; g.fill(); g.restore(); };
  wing(true); g.strokeStyle = '#2b3a44'; g.lineWidth = 0.022; g.beginPath(); g.moveTo(-0.22, 0.04); g.lineTo(-0.62, 0.1); g.moveTo(-0.22, 0.06); g.lineTo(-0.6, 0.14); g.stroke();
  g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(40,90,110,.55)'; g.lineWidth = 0.018; g.beginPath(); g.ellipse(0, 0.02, 0.27, 0.1, -0.06, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 0.075; g.beginPath(); g.moveTo(0.22, 0); g.bezierCurveTo(0.36, -0.02, 0.4, -0.12, 0.56, -0.1); g.stroke(); g.strokeStyle = '#1d2b36'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(0.36, -0.06); g.quadraticCurveTo(0.44, -0.11, 0.54, -0.095); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0.58, -0.1, 0.05, 0, TAU); g.fill(); g.fillStyle = '#e8303a'; g.beginPath(); g.arc(0.585, -0.135, 0.032, 0, TAU); g.fill(); g.strokeStyle = '#d9a441'; g.lineWidth = 0.026; g.beginPath(); g.moveTo(0.62, -0.095); g.lineTo(0.78, -0.07); g.stroke(); wing(false); g.restore();
}
function cranes(g, o, ms) {
  const s = o.size, u = ms / o.T; if (u > 1.5) return;
  for (let i = 0; i < 9; i++) {
    const late = hash(i) * 0.16, k = clamp((u - 0.05 - late) / (0.8 - 0.05)), e = ease(k), p = o.at(e), d = o.dir(e), wide = sin(k * PI) * s * 1.15, w = (hash(i + 20) - 0.5) * 2 * wide, up = s * 0.5 + sin(k * PI) * s * (0.5 + hash(i + 4) * 0.8);
    const a = ramp(u, late, late + 0.1) * (1 - ramp(k, 0.9, 1)); if (a <= 0) continue;
    crane(g, p.x - d.dy * w, p.y + d.dx * w - up, s * (0.62 + 0.24 * hash(i + 11)), atan2(d.dy, d.dx) + sin(k * 9 + i) * 0.16, 0.35 + 0.65 * sin(ms * 0.017 + i * 1.7), a, o);
  }
  for (const [p, f] of [[o.pt(0), ramp(ms, 0, 90) * (1 - ramp(ms, 160, 480))], [o.pt(1), ramp(u, 0.74, 0.88) * (1 - ramp(ms - o.T, 40, 420))]]) { glow(g, p.x, p.y - s * 0.45, s * 1.25, '#ffffff', 0.9 * f); for (let i = 0; i < 12; i++) { const q = hash(i + 50) * TAU, r = s * (0.3 + (1 - f) * 0.9); g.save(); g.globalAlpha = f; g.translate(p.x + cos(q) * r, p.y - s * 0.45 + sin(q) * r * 0.8); g.rotate(q * 3 + ms * 0.003); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, s * 0.13, s * 0.035, 0, 0, TAU); g.fill(); g.restore(); } }
}

/* ---------- 6: he comes down with the lightning ---------- */
export function bolt(g, x0, y0, x1, y1, s, seed, a, o, w = 1) {
  const P = []; const N = 17; for (let i = 0; i <= N; i++) { const v = i / N, k = sin(v * PI) ** 0.5; P.push([mix(x0, x1, v) + (hash(seed + i * 2.3) - 0.5) * s * 0.5 * k, mix(y0, y1, v) + (hash(seed + i * 5.1) - 0.5) * s * 0.18 * k]); }
  if (g.px) { const L = P.map(([x, y]) => spotOf(g, x, y)); plain(g, a, () => { for (const [n, c] of w > 0.6 ? [[7, rgba(o.p, 0.12)], [3, o.p], [1, '#ffffff']] : [[2, o.p], [1, '#ffffff']]) dash(g, L, n, c); if (w > 1) dash(g, L.map(([x, y]) => [x + 1, y]), 1, '#ffffff'); }); }
  g.save(); g.globalAlpha = a; g.lineJoin = 'round'; if (!g.px) for (const [lw, c] of [[0.3, rgba(o.p, 0.2)], [0.12, rgba(o.p, 0.7)], [0.045, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = s * lw * w; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  if (w > 0.6) for (const i of [4, 8, 12]) { const [x, y] = P[i], d = hash(seed + i) > 0.5 ? 1 : -1; bolt(g, x, y, x + d * s * (0.5 + hash(i + seed)), y + s * (0.5 + 0.4 * hash(i)), s * 0.6, seed + i * 11, a * 0.9, o, 0.4); }
  g.restore();
}
export function cloud(g, x, y, s, a, ms, lit = false) { if (a <= 0) return; if (g.px) { sprite(g, 'may-set', lit ? 1 : 0, x + sin(ms * 0.0016) * s * 0.09, y, { a: Math.ceil(a * 6) / 6 }); return; } g.save(); g.globalAlpha = a; for (let i = 0; i < 15; i++) { const q = ((i * 0.618034) % 1) - 0.5, r = s * (0.42 + 0.34 * hash(i + 9)), px = x + q * s * 3 + sin(ms * 0.0016 + i) * s * 0.09, py = y + (hash(i + 30) - 0.5) * s * 0.5 - (0.25 - q * q) * s * 0.6, c = g.createRadialGradient(px, py - r * 0.35, 0, px, py, r); c.addColorStop(0, i % 3 ? '#5b6b8c' : '#8093b5'); c.addColorStop(0.55, '#2a3350'); c.addColorStop(1, 'rgba(20,24,44,0)'); g.fillStyle = c; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); } g.restore(); }
function thunder(g, o, ms) {
  const s = o.size, a = o.pt(0), b = o.pt(1), hit = o.T * 0.72, top = max(s * 0.55, b.y - s * 3), age = ms - hit, in0 = 1 - ramp(ms, 0, 300);
  if (in0 > 0) { bolt(g, a.x, a.y, a.x + s * 0.2, a.y - s * 3, s, floor(ms / 45), in0, o, 0.8); glow(g, a.x, a.y - s * 0.4, s * 1.1, o.p, 0.8 * in0); }
  cloud(g, b.x, top, s, ramp(ms, 0, min(320, hit * 0.7)) * (1 - ramp(age, 420, 950)), ms, (age < -40 && ms > hit * 0.35 && hash(floor(ms / 55)) > 0.6) || (age >= 0 && age < 300 && age % 110 < 60));
  if (!g.px && age < -40 && ms > hit * 0.35 && hash(floor(ms / 55)) > 0.6) glow(g, b.x + (hash(floor(ms / 55) + 3) - 0.5) * s * 2, top, s * 0.8, o.p, 0.75); // it flickers inside before it strikes
  for (const [t, w, seed] of [[0, 1.25, 1], [110, 0.7, 7], [230, 0.95, 13]]) { const l = age - t; if (l >= 0 && l < 190) bolt(g, b.x + (hash(seed) - 0.5) * s, top + s * 0.2, b.x + (t ? (hash(seed + 2) - 0.5) * s * 0.9 : 0), b.y, s, seed * 10 + floor(l / 48), 1 - ramp(l, 90, 190), o, w); }
  const f = age >= 0 ? 1 - ramp(age, 0, 420) : 0; if (f > 0) { glow(g, b.x, b.y - s * 0.4, s * 2.3, '#ffffff', 0.9 * f); }
  if (age >= 0 && age < 800) { ring(g, b, s * (0.4 + age * 0.003), o.p, 1 - age / 800); ring(g, b, s * (0.2 + age * 0.0021), o.q, 1 - age / 800, 0.04); for (let i = 0; i < 18; i++) { const l = age / 800, q = hash(i) * TAU, r = s * (0.25 + 1.5 * l * (0.4 + hash(i + 2))); star(g, b.x + cos(q) * r, b.y - s * 0.12 + sin(q) * r * 0.5 - sin(l * PI) * s * 0.6 * hash(i + 6), s * 0.14 * (1 - l), i % 2 ? o.p : o.q, 1 - l); } }
}

/* ---------- The canvas ---------- */
// A small canvas under a large one: q pixels of the page to each of its own.
let small = null;
function pixels(big, q, r) {
  small ??= document.createElement('canvas').getContext('2d');
  const w = Math.ceil(innerWidth / q), h = Math.ceil(innerHeight / q), c = small.canvas;
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  small.setTransform(1, 0, 0, 1, 0, 0); small.clearRect(0, 0, w, h); small.setTransform(1 / q, 0, 0, 1 / q, 0, 0); small.imageSmoothingEnabled = false;
  const lay = (wipe = true) => { big.save(); big.setTransform(r, 0, 0, r, 0, 0); big.globalAlpha = 1; big.imageSmoothingEnabled = false; big.drawImage(c, 0, 0, w * q, h * q); big.restore(); if (wipe) { small.save(); small.setTransform(1, 0, 0, 1, 0, 0); small.clearRect(0, 0, w, h); small.restore(); } };
  return Object.assign(small, { px: q * r, big, lay });
}
const KINDS = { long: [dragon, 1300], than: [doubles, 430], sen: [lotuses, 1360], xe: [tear, 960], hac: [cranes, 480], loi: [thunder, 960] };
let live = [], cv = null, running = false;
// o: { kind, line(k): where on the board he is at k of the way, go(u): how far he is at u of the time, len: the way in squares, n, T, x }
export function feat(o) { if (KINDS[o.kind]) show({ ...o, draw: KINDS[o.kind][0], tail: KINDS[o.kind][1], poses: posesOf(o.x) }); }
// draw(g, o, ms) for o.T + o.tail. It goes along a line, or stays at one point: o.at0, of the board in squares, or o.free, of the
// page { x, y, size }. o.n0: how many squares wide the board is.
export function show(o) {
  if (reduced.matches || document.hidden || (!o.free && !document.querySelector('.b3-flat')) || live.length > 26) return;
  const [p, q] = (o.x.glow || `${o.x.art} #ffffff`).split(' '); live.push(Object.assign(o, { p, q, t0: performance.now() }));
  if (!cv) { cv = Object.assign(document.createElement('canvas'), { id: 'featfx' }); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none'; document.body.append(cv); }
  if (!running) { running = true; requestAnimationFrame(frame); }
}
function frame(now) {
  const flat = document.querySelector('.b3-flat'), g = cv?.getContext('2d');
  live = live.filter((o) => now - o.t0 < o.T + o.tail && (flat || o.free));
  if (!live.length || document.hidden) { live = []; cv?.remove(); cv = null; running = false; return; }
  const r = min(2, devicePixelRatio || 1), W = Math.round(innerWidth * r), H = Math.round(innerHeight * r);
  if (cv.width !== W || cv.height !== H) Object.assign(cv, { width: W, height: H });
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  for (const o of live) try {
    if (o.free || o.at0) {
      const n = o.n0 || 9; Object.assign(o, { c: o.free || onScreen(o.at0.x / n, o.at0.y / n), size: o.free?.size || (flat.offsetWidth / n) * (n === 15 ? 1.5 : 1) });
      if (o.from) o.c0 = onScreen(o.from.x / n, o.from.y / n);
      if (now >= o.t0) { g.save(); o.draw(g, o, now - o.t0); g.restore(); }
      continue;
    }
    const n = o.n0 || 9; o.size = flat.offsetWidth / n; o.pt = (k) => { const b = o.line(k); return onScreen(b.x / n, b.y / n); };
    // the way on the screen, worked out once a frame: the dragon asks for it hundreds of times
    const M = 48, L = Array.from({ length: M + 1 }, (_, i) => o.pt(i / M)); o.at = (k) => { const v = clamp(k) * M, i = min(M - 1, floor(v)), f = v - i; return { x: mix(L[i].x, L[i + 1].x, f), y: mix(L[i].y, L[i + 1].y, f) }; };
    o.dir = (k) => { const a = o.at(clamp(k - 0.03)), b = o.at(clamp(k + 0.03)), l = hypot(b.x - a.x, b.y - a.y) || 1; return { dx: (b.x - a.x) / l, dy: (b.y - a.y) / l }; };
    const d = o.dir(1), run = o.at(1).x - o.at(0).x; o.hand = abs(run) > o.size * 0.5 ? Math.sign(run) : o.at(0).x < innerWidth / 2 ? 1 : -1; o.turn = d.dx >= 0 ? 1 : -1; o.a0 = atan2(d.dy, d.dx) - (o.turn * PI) / 2;
    if (o.smooth) { o.spot = (b) => onScreen(b.x / n, b.y / n); g.save(); o.draw(g, o, max(0, now - o.t0)); g.restore(); continue; }
    const lo = pixels(g, o.size / FINE, r); lo.save(); o.draw(lo, o, max(0, now - o.t0)); lo.restore(); lo.lay(false);
  } catch (e) { console.error(o.kind || 'fx', e); o.T = o.tail = 0; g.reset?.(); g.setTransform(r, 0, 0, r, 0, 0); } // one that fails goes, the others play on
  requestAnimationFrame(frame);
}
