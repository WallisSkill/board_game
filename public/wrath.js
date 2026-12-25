// What the steps and the buildings of the two highest levels do on a board, and what a building does to whoever has to pay there
// (cosmetics-list.js, STEPS and HOUSES). Drawn on the canvas of feats.js, with its pens. A thing has several ways (x.ways); which one
// it is comes from the number of the event, so that everybody at the table sees the same. x.glow: its two colours, p and q.
import { loc } from './i18n.js';
import { flying } from './figures.js';
import { PUNISH as THO, STEPS as VUON, NAMES as CUTE, risen as risenTho, warmTho } from './tho.js';
import { show, pic, DRAGON, TAU, clamp, hash, ramp, rgba, glow, star, ring, bolt, cloud, lotus } from './feats.js';

const { PI, sin, cos, min, max, abs, floor, hypot, atan2 } = Math, mix = (a, b, k) => a + (b - a) * k;
const DARK = '#1a1030';
const out = (u) => 1 - (1 - clamp(u)) ** 3, back = (u) => { const v = clamp(u) - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; }; // it comes fast and settles; it goes a little too far and returns
const lay = (g, x, y, turn, zx, zy, f) => { g.save(); g.translate(x, y); g.scale(zx, zy); g.rotate(turn); f(); g.restore(); };

/* ---------- Pens ---------- */
// The canvas lies over the board, so what is drawn on the ground would hide the legs of whoever stands there: their own picture
// (o.me) is cut out of it. Without o.me, about as much as a figure takes up; where it gives null, nothing. A guest, in the shop, is
// drawn on this canvas and so drawn once more.
const GUEST = '/art/nhan-vat/nv-di.webp';
function man(g, o) {
  const m = o.me?.(), s = o.size0 || o.size; if (o.guest) return stand(g, pic(GUEST), o.c.x, o.c.y + s * 0.06, s * 0.95); if (m === null) return; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';
  if (m && hypot(m.x + m.w / 2 - o.c.x, m.y + m.h - o.c.y) < s * 0.7) { g.translate(m.x + m.w / 2, 0); g.scale(m.flip, 1); g.drawImage(m.im, -m.w / 2, m.y, m.w, m.h); } else if (!m) { g.translate(o.c.x, o.c.y - s * 0.4); g.scale(0.5, 1); glow(g, 0, 0, s * 0.62, '#ffffff', 1); glow(g, 0, 0, s * 0.62, '#ffffff', 1); }
  g.restore();
}
const even = (i, k = 0.618034) => (0.5 + i * k) % 1; // spread evenly, however many there are
function flame(g, x, y, w, h, ph, a, [c1, c2, c3]) {
  if (a <= 0 || h <= 1) return;
  const k = g.globalAlpha; g.globalAlpha = k * a;
  for (const [z, c] of [[1, c1], [0.68, c2], [0.36, c3]]) {
    const W = w * z, H = h * z * (0.92 + 0.12 * sin(ph * 1.7)), s = sin(ph) * W * 0.34;
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - W * 0.95, y - H * 0.04, x - W * 0.62, y - H * 0.48, x + s * 0.4 - W * 0.12, y - H * 0.66); g.quadraticCurveTo(x + s * 0.6, y - H * 0.8, x + s, y - H); g.quadraticCurveTo(x + s * 0.5 + W * 0.3, y - H * 0.7, x + W * 0.36, y - H * 0.5); g.bezierCurveTo(x + W * 0.8, y - H * 0.3, x + W * 0.8, y - H * 0.02, x, y); g.fill();
  }
  g.globalAlpha = k;
}
const heat = (o) => [o.p, '#ff9a1f', '#fff2a8'];
// A crystal that stands up out of the ground: a lit side, a shaded one, and a bright edge
function gem(g, x, y, w, h, lean, a, o) {
  if (h <= 1 || a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(lean);
  const L = [[-w / 2, 0], [-w * 0.5, -h * 0.66], [w * 0.08, -h], [w * 0.05, 0]], R = [[w * 0.05, 0], [w * 0.08, -h], [w / 2, -h * 0.58], [w / 2, 0]];
  for (const [pts, c1, c2] of [[L, '#ffffff', o.q], [R, o.p, mixed(o.p, '#0b2a6a', 0.35)]]) { const f = g.createLinearGradient(0, -h, 0, 0); f.addColorStop(0, c1); f.addColorStop(1, c2); g.fillStyle = f; g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = max(0.7, w * 0.05); g.lineJoin = 'round'; g.beginPath(); [...L.slice(0, 3), ...R.slice(2)].forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.moveTo(w * 0.05, 0); g.lineTo(w * 0.08, -h); g.stroke(); g.restore();
}
const mixed = (a, b, k) => { const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = n(a), B = n(b); return `#${A.map((v, i) => Math.round(mix(v, B[i], k)).toString(16).padStart(2, '0')).join('')}`; };
function bits(g, c, s, age, ms, seed, n, colors, far = 1.6) { // splinters fly off
  const l = age / ms; if (l < 0 || l >= 1) return;
  for (let i = 0; i < n; i++) { const d = hash(seed + i) * TAU, r = s * (0.2 + far * out(l) * (0.35 + 0.65 * hash(seed + i + 3))), w = s * (0.05 + 0.1 * hash(seed + i + 8)) * (1 - l); g.save(); g.translate(c.x + cos(d) * r, c.y + sin(d) * r * 0.62 + l * l * s * 0.9 - l * s * 0.5); g.rotate(d + l * 9 * (i % 2 ? 1 : -1)); g.globalAlpha *= 1 - l * l; g.fillStyle = colors[i % colors.length]; g.beginPath(); g.moveTo(-w, -w * 0.5); g.lineTo(w, 0); g.lineTo(-w * 0.3, w); g.fill(); g.restore(); }
}
function sparks(g, c, s, age, ms, seed, n, o, up = 1.4) { const l = age / ms; if (l < 0 || l >= 1) return; for (let i = 0; i < n; i++) { const d = hash(seed + i) * TAU, r = s * (0.25 + 1.3 * out(l) * hash(seed + i + 5)); star(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.45 - out(l) * s * up * hash(seed + i + 9), s * 0.13 * (1 - l), i % 2 ? o.p : o.q, 1 - l); } }
const flash = (g, c, s, a) => { if (a > 0) { glow(g, c.x, c.y - s * 0.4, s * 1.9, '#ffffff', 0.9 * a); } };
// Lines of a spell on the ground: two rings, a star of n points between them, and marks round the rim
function array(g, c, r, turn, a, o, n = 6) {
  if (a <= 0 || r <= 1) return;
  glow(g, c.x, c.y, r * 1.25, o.p, 0.4 * a);
  lay(g, c.x, c.y, turn, 1, 0.5, () => {
    g.globalAlpha *= a; g.lineJoin = 'round';
    for (const [w, col] of [[0.075, rgba(o.p, 0.55)], [0.026, '#ffffff']]) {
      g.lineWidth = max(1, r * w); g.strokeStyle = col; g.beginPath(); for (const k of [1, 0.84, 0.36]) { g.moveTo(r * k, 0); g.arc(0, 0, r * k, 0, TAU); }
      for (const h of [0, PI / n]) for (let i = 0; i <= n; i++) { const d = ((i * 2) / n) * TAU / 2 * (n % 2 ? 1 : 1) + h; if (i) g.lineTo(cos(d) * r * 0.84, sin(d) * r * 0.84); else g.moveTo(cos(d) * r * 0.84, sin(d) * r * 0.84); }
      for (let i = 0; i < n * 4; i++) { const d = (i / n / 4) * TAU, k = i % 4 ? 0.93 : 0.9; g.moveTo(cos(d) * r, sin(d) * r); g.lineTo(cos(d + 0.05) * r * k, sin(d + 0.05) * r * k); }
      g.stroke();
    }
  });
  man(g, o);
}
// A picture standing at x, y (its foot, or its middle), h high
function stand(g, im, x, y, h, a = 1, turn = 0, middle = false) { if (!im || a <= 0) return; const w = (h * im.naturalWidth) / im.naturalHeight; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(turn); g.drawImage(im, -w / 2, middle ? -h / 2 : -h, w, h); g.restore(); }
function coin(g, x, y, r, turn, a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); const k = max(0.14, abs(cos(turn))), f = g.createLinearGradient(0, -r, 0, r); f.addColorStop(0, '#fff6c0'); f.addColorStop(0.45, '#ffc93a'); f.addColorStop(1, '#c97a08');
  g.scale(k, 1); g.fillStyle = '#9a5a04'; g.beginPath(); g.arc(r * 0.16, r * 0.04, r, 0, TAU); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = '#a8650a'; g.lineWidth = r * 0.11; g.beginPath(); g.arc(0, 0, r * 0.74, 0, TAU); g.stroke(); g.strokeRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48); g.restore();
}

/* ---------- A dragon that winds up round somebody ---------- */
const dyed = new Map();
function dye(name, color) { // the azure dragon of feats.js in another colour
  const im = pic(name); if (!im || !color) return im;
  const key = name + color; if (!dyed.has(key)) { const el = Object.assign(document.createElement('canvas'), { width: im.naturalWidth, height: im.naturalHeight }), d = el.getContext('2d'); d.drawImage(im, 0, 0); d.globalCompositeOperation = 'color'; d.fillStyle = color; d.fillRect(0, 0, el.width, el.height); d.globalCompositeOperation = 'color-dodge'; d.globalAlpha = 0.42; d.fillStyle = '#b98a3a'; d.fillRect(0, 0, el.width, el.height); d.globalAlpha = 1; d.globalCompositeOperation = 'destination-in'; d.drawImage(im, 0, 0); el.naturalWidth = el.width; el.naturalHeight = el.height; dyed.set(key, el); }
  return dyed.get(key);
}
export const warmDragon = () => Object.values(DRAGON).forEach(pic);
function coil(g, o, ms, color, T = 1700) {
  const body = dye(DRAGON.body, color), head = dye(DRAGON.head, color), s = o.size, c = o.c, LEN = 5.4, nose = out(ms / T) * 6.6 + ms * 0.0006, gone = ramp(ms, T * 0.72, T); if (!body || !head) return;
  const spot = (d) => { const a = d * 1.62 + 0.6, r = s * (0.86 - 0.05 * d) * (0.6 + 0.4 * ramp(d, 0, 1)); return { x: c.x + cos(a) * r, y: c.y + sin(a) * r * 0.42 - d * s * 0.29, back: sin(a) < 0 }; };
  const N = 78, w0 = body.width / N, tall = s; g.imageSmoothingEnabled = false; // drawn in pixels: their edges stay hard
  glow(g, c.x, c.y - s * 0.7, s * 1.7, o.p, 0.34 * (1 - gone)); g.globalAlpha = 1 - gone;
  for (const over of [true, false]) for (let i = 0; i < N; i++) {
    const d = nose - LEN * (1 - (i + 0.5) / N); if (d < 0) continue;
    const a = spot(d - LEN / N / 2), b = spot(d + LEN / N / 2), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    if (a.back !== over || (a.back && abs(x - c.x) < s * 0.3 && y > c.y - s)) continue; // behind them, not over them
    g.save(); g.translate(x, y); g.rotate(atan2(b.y - a.y, b.x - a.x)); g.scale(1, a.back ? 1 : -1); g.globalAlpha = (1 - gone) * clamp(d / 0.3) * (a.back ? 0.8 : 1); const l = max(1.2, hypot(b.x - a.x, b.y - a.y)) * 1.5; g.drawImage(body, i * w0, 0, min(w0 * 1.35, body.width - i * w0), body.height, -l / 2, -tall / 2, l, tall); g.restore();
  }
  const a = spot(nose - 0.08), b = spot(nose + 0.08), hw = s * 1.8, hh = (hw * head.height) / head.width;
  g.save(); g.translate(b.x, b.y); g.rotate(atan2(b.y - a.y, b.x - a.x)); g.scale(-1, b.x >= a.x ? 1 : -1); g.drawImage(head, -hw * 0.47, -hh * 0.5, hw, hh); g.restore(); g.globalAlpha = 1;
  for (let i = 0; i < 20; i++) { const d = nose - LEN * hash(i); if (d < 0) continue; const e = spot(d), l = (ms * 0.0012 + hash(i + 40)) % 1; star(g, e.x + (hash(i + 7) - 0.5) * s * 0.6, e.y - l * s * 0.6, s * 0.12 * (1 - l), i % 3 ? o.p : o.q, (1 - l) * (1 - gone)); }
}

/* ---------- Fire ---------- */
function pillar(g, o, ms, T, h = 2.5, wide = 0.62) {
  const s = o.size, c = o.c, going = ramp(ms, T * 0.72, T), up = back(ms / (T * 0.3)) * (1 - 0.45 * going); if (up <= 0 || going >= 1) return; g.globalAlpha *= 1 - going;
  glow(g, c.x, c.y - s * 0.8, s * 1.8 * up, o.p, 0.55);
  const H = s * h * up; for (const [dx, z, w] of [[-0.42, 0.62, 0.62], [0.44, 0.7, 0.6], [-0.2, 0.9, 0.72], [0.22, 0.84, 0.7], [0, 1.05, 0.86]]) flame(g, c.x + dx * s * wide * 1.3, c.y + s * (0.16 - 0.24 * abs(dx)), s * w * wide * 1.35, H * z * (0.94 + 0.08 * sin(ms * 0.021 + dx * 9)), ms * 0.013 + dx * 11, 0.93, heat(o));
  for (let i = 0; i < 9; i++) { const f = (i / 9 + ms * 0.0016) % 1, a = i * 2.4 + ms * 0.004; flame(g, c.x + cos(a) * s * wide * (0.9 - 0.7 * f), c.y - f * H * 0.95, s * 0.2 * (1 - f * 0.5), s * 0.42 * up, ms * 0.016 + i, 1 - f, heat(o)); }
  for (let i = 0; i < 16; i++) { const l = (ms * 0.0011 + hash(i)) % 1; star(g, c.x + (hash(i + 3) - 0.5) * s * 1.5 * (0.5 + l), c.y - l * s * h * 1.15, s * 0.1 * (1 - l), i % 2 ? o.q : o.p, (1 - l) * min(1, up)); }
}
function fireRing(g, o, ms, T) {
  const s = o.size, c = o.c, l = out(ms / T), r = s * (0.25 + 1.35 * l), a = 1 - ramp(ms, T * 0.55, T), n = 26;
  glow(g, c.x, c.y, r * 1.2, o.p, 0.45 * a);
  for (let k = 0; k < n; k++) { const i = k % 2 ? n - 1 - (k >> 1) : k >> 1, d = -PI / 2 + ((i + 0.5) / n - (i >= n / 2 ? 1 : 0)) * TAU + 0.0001, y = sin(d) * r * 0.46; flame(g, c.x + cos(d) * r, c.y + y, s * 0.24, s * (0.78 - 0.25 * l) * (0.8 + 0.3 * hash(i)), ms * 0.014 + i * 1.9, a, heat(o)); }
  ring(g, c, r, o.q, a * 0.9, 0.04);
}
const lava = (g, o, ms, T) => { const s = o.size, c = o.c, a = ramp(ms, 0, 160) * (1 - ramp(ms, T * 0.8, T)); // the ground breaks open
  g.save(); g.lineCap = g.lineJoin = 'round'; for (const [w, col] of [[0.16, rgba('#2a0806', 0.9 * a)], [0.075, rgba(o.p, a)], [0.028, rgba('#fff0a0', a)]]) { g.strokeStyle = col; g.lineWidth = s * w * (o.thin || 1); g.beginPath(); for (let i = 0; i < 8; i++) { let d = (i / 8) * TAU + hash(i) * 0.5, x = c.x, y = c.y; g.moveTo(x, y); for (let j = 0; j < 4; j++) { d += (hash(i * 9 + j) - 0.5) * 1.1; x += cos(d) * s * 0.33 * out(ms / 240); y += sin(d) * s * 0.33 * 0.5 * out(ms / 240); g.lineTo(x, y); } } g.stroke(); } g.restore(); };

/* ---------- Ice ---------- */
function crystals(g, o, ms, T, tall = 1.25, n = 15) {
  const s = o.size, c = o.c, hit = T * 0.62, age = ms - hit; glow(g, c.x, c.y, s * 1.5, o.p, 0.5 * (1 - ramp(age, 0, 400)));
  if (age < 0) for (let k = 0; k < n; k++) { const f = (k + 0.5) / n - 0.5, behind = k % 2 === 0, h = s * tall * (1 - abs(f) * 1.25) * (0.62 + 0.45 * hash(k)); gem(g, c.x + f * s * 1.55, c.y + (behind ? -0.1 : 0.12) * s + abs(f) * s * -0.08, s * (0.2 + 0.1 * hash(k + 5)), h * back((ms - k * 16) / 240), f * 1.05, behind ? 0.92 : 0.8, o); }
  bits(g, { x: c.x, y: c.y - s * 0.45 }, s, age, 760, 21, 34, ['#ffffff', o.q, o.p]); flash(g, c, s * 0.8, age >= 0 ? 1 - ramp(age, 0, 260) : 0);
}
function flake(g, x, y, r, turn, a, col, w = 0.09) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(turn); g.strokeStyle = col; g.lineWidth = max(0.8, r * w); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 6; i++) { const d = (i / 6) * TAU, X = cos(d), Y = sin(d); g.moveTo(0, 0); g.lineTo(X * r, Y * r); for (const k of [0.45, 0.72]) for (const e of [0.75, -0.75]) { g.moveTo(X * r * k, Y * r * k); g.lineTo(X * r * k + cos(d + e) * r * 0.27, Y * r * k + sin(d + e) * r * 0.27); } } g.stroke(); g.restore(); }
function snow(g, o, ms, T) {
  const s = o.size, c = o.c, a = ramp(ms, 0, 200) * (1 - ramp(ms, T * 0.7, T)), r = s * 1.45 * out(ms / 420); glow(g, c.x, c.y, r * 1.2, o.p, 0.6 * a);
  lay(g, c.x, c.y, ms * 0.0011, 1, 0.5, () => { flake(g, 0, 0, r, 0, a, rgba(o.p, 0.6), 0.13); flake(g, 0, 0, r, 0, a, '#ffffff', 0.05); }); ring(g, c, r * 1.02, '#ffffff', a, 0.03); man(g, o);
  for (let i = 0; i < 20; i++) { const l = (ms * 0.0006 + hash(i)) % 1; flake(g, c.x + (hash(i + 4) - 0.5) * s * 2.3 + sin(l * 6 + i) * s * 0.1, c.y - s * 2 * (1 - l), s * (0.07 + 0.07 * hash(i + 9)), l * 4 + i, a * sin(l * PI), i % 3 ? '#ffffff' : o.p, 0.16); }
}
function gale(g, o, ms, T) {
  const s = o.size, c = o.c, a = ramp(ms, 0, 180) * (1 - ramp(ms, T * 0.7, T)); glow(g, c.x, c.y - s * 0.6, s * 1.6, o.p, 0.4 * a); g.lineCap = 'round';
  for (let i = 0; i < 11; i++) { const f = i / 11, r = s * (0.36 + 0.55 * f), y = c.y - f * s * 1.75, d = ms * 0.011 + i * 1.3; g.strokeStyle = i % 2 ? rgba(o.p, 0.75 * a) : `rgba(255,255,255,${0.9 * a})`; g.lineWidth = s * 0.055 * (1 - f * 0.4); g.beginPath(); g.ellipse(c.x, y, r, r * 0.36, 0, d, d + 2.3); g.stroke(); }
  for (let i = 0; i < 30; i++) { const f = (ms * 0.0009 + hash(i)) % 1, d = ms * 0.01 + i * 2.1, r = s * (0.4 + 0.65 * f); flake(g, c.x + cos(d) * r, c.y - f * s * 1.9 + sin(d) * r * 0.36, s * 0.09, d, a * (1 - f), '#ffffff', 0.16); }
}

/* ---------- Lightning ---------- */
function strike(g, o, ms, high = 3, times = [0, 120, 250]) {
  const s = o.size, c = o.c; times.forEach((t, k) => { const l = ms - t; if (l >= 0 && l < 200) bolt(g, c.x + (hash(k + 1) - 0.5) * s * 1.2, max(2, c.y - s * high), c.x + (k ? (hash(k + 7) - 0.5) * s * 0.8 : 0), c.y, s, k * 13 + floor(l / 50), 1 - ramp(l, 90, 200), o, k ? 0.8 : 1.2); });
  flash(g, c, s, 1 - ramp(ms, 0, 360)); for (const [v, col] of [[0.0032, o.p], [0.0022, o.q]]) ring(g, c, s * (0.2 + ms * v), col, 1 - ms / 760, 0.05); sparks(g, c, s, ms, 800, 3, 16, o);
}
function ball(g, o, ms, T) {
  const s = o.size, a = ramp(ms, 0, 160) * (1 - ramp(ms, T * 0.78, T)), r = s * 0.86 * back(ms / 300) * (1 + 0.5 * ramp(ms, T * 0.78, T)), c = { x: o.c.x, y: o.c.y - s * 0.46 }; if (r <= 1) return;
  const q = g.createRadialGradient(c.x, c.y, r * 0.2, c.x, c.y, r); q.addColorStop(0, rgba(o.p, 0.05)); q.addColorStop(0.72, rgba(o.p, 0.3 * a)); q.addColorStop(0.94, rgba(o.q, 0.85 * a)); q.addColorStop(1, rgba(o.p, 0)); glow(g, c.x, c.y, r * 1.6, o.p, 0.45 * a); g.fillStyle = q; g.beginPath(); g.arc(c.x, c.y, r, 0, TAU); g.fill();
  const k = floor(ms / 60); for (let i = 0; i < 7; i++) { const d = hash(k * 7 + i) * TAU, e = d + 1.5 + hash(k + i) * 2.4; bolt(g, c.x + cos(d) * r * 0.95, c.y + sin(d) * r * 0.95, c.x + cos(e) * r * 0.95, c.y + sin(e) * r * 0.95, s * 0.6, k * 5 + i * 17, a, o, 0.42); }
}
function cage(g, o, ms, T) {
  const s = o.size, c = o.c, a = ramp(ms, 0, 200) * (1 - ramp(ms, T * 0.74, T)), r = s * 1.28 * out(ms / 380), k = floor(ms / 65); array(g, c, r, ms * 0.0012, a, o);
  for (let i = 0; i < 8; i++) { const d = (i / 8) * TAU + ms * 0.0012, x = c.x + cos(d) * r, y = c.y + sin(d) * r * 0.5, up = ramp(ms, 160 + i * 45, 320 + i * 45); if (up > 0) { bolt(g, x, y, x + (hash(k + i) - 0.5) * s * 0.2, y - s * 1.5 * up, s * 0.6, k * 3 + i * 11, a, o, 0.5); star(g, x, y, s * 0.2, o.q, a); } }
}

/* ---------- The heavens ---------- */
function galaxy(g, o, ms, T) {
  const s = o.size, c = o.c, a = ramp(ms, 0, 260) * (1 - ramp(ms, T * 0.76, T)), R = s * 1.75 * out(ms / 560) * (1 - 0.55 * ramp(ms, T * 0.76, T));
  lay(g, c.x, c.y, ms * 0.0016, 1, 0.52, () => { glow(g, 0, 0, R * 1.25, DARK, 0.95 * a); glow(g, 0, 0, R * 1.05, '#3a1f8a', 0.75 * a); for (let i = 0; i < 132; i++) { const f = hash(i) ** 0.7, arm = ((i % 3) / 3) * TAU, d = arm + f * 4.1 + (hash(i + 200) - 0.5) * 0.62 * (1.2 - f), r = R * f; star(g, cos(d) * r, sin(d) * r, s * (0.045 + 0.085 * hash(i + 90)) * (1.25 - f * 0.5), ['#ffffff', o.p, o.q, '#ff9ae0'][i % 4], a * (0.65 + 0.35 * sin(ms * 0.012 + i))); } glow(g, 0, 0, R * 0.42, '#fff3c8', a); }); man(g, o);
  for (let i = 0; i < 14; i++) { const l = (ms * 0.0008 + hash(i + 30)) % 1; star(g, c.x + (hash(i) - 0.5) * s * 2, c.y - l * s * 1.7, s * 0.12 * (1 - l), i % 2 ? o.p : o.q, a * (1 - l)); }
}
function meteors(g, o, ms) {
  const s = o.size, c = o.c; for (let i = 0; i < 18; i++) { const t = ms + 120 - i * 52, l = t / 330, e = { x: c.x + (i ? (even(i) - 0.5) * s * 2.6 : 0), y: c.y + (i ? (even(i, 0.7549) - 0.45) * s * 1.05 : 0) }; if (l < 0) continue; const big = i ? 1 : 1.7;
    if (l < 1) { const b = { x: e.x + s * 2.6 * (1 - l), y: e.y - s * 3 * (1 - l) }, t2 = { x: b.x + s * 1.2 * big * min(1, l * 3), y: b.y - s * 1.4 * big * min(1, l * 3) }, q = g.createLinearGradient(b.x, b.y, t2.x, t2.y); q.addColorStop(0, '#ffffff'); q.addColorStop(0.25, rgba(i % 2 ? o.q : o.p, 0.85)); q.addColorStop(1, rgba(o.p, 0)); g.strokeStyle = q; g.lineCap = 'round'; g.lineWidth = s * 0.12 * big; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(t2.x, t2.y); g.stroke(); star(g, b.x, b.y, s * 0.3 * big, i % 2 ? o.q : o.p, 1); }
    else { const k = (l - 1) * 330; ring(g, e, s * (0.1 + k * 0.0016) * big, i % 2 ? o.q : o.p, 1 - k / 420, 0.07); glow(g, e.x, e.y, s * 0.6 * big, '#ffffff', 0.9 * (1 - k / 260)); bits(g, e, s * 0.55 * big, k, 420, i * 5, 7, ['#ffffff', o.p, o.q]); } }
}
function eclipse(g, o, ms, T) {
  const s = o.size, a = ramp(ms, 0, 260) * (1 - ramp(ms, T * 0.8, T)), c = { x: o.c.x, y: o.c.y - s * 1.75 }, r = s * 0.62 * out(ms / 420), shut = ramp(ms, 120, T * 0.42), beam = ramp(ms, T * 0.4, T * 0.5); if (r <= 1) return;
  glow(g, c.x, c.y, r * 3.1, DARK, 0.75 * a); glow(g, c.x, c.y, r * 2.5, o.q, 0.85 * a);
  g.save(); g.translate(c.x, c.y); g.rotate(ms * 0.0005); for (let i = 0; i < 28; i++) { const l = r * (1.45 + 0.75 * hash(i) + 0.18 * sin(ms * 0.01 + i * 2)); g.rotate(TAU / 28); g.fillStyle = rgba(i % 2 ? o.q : o.p, 0.6 * a); g.beginPath(); g.moveTo(r * 0.9, -r * 0.1); g.lineTo(l, 0); g.lineTo(r * 0.9, r * 0.1); g.fill(); } g.restore();
  g.globalAlpha = a; g.fillStyle = '#fff4c4'; g.beginPath(); g.arc(c.x, c.y, r, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(c.x, c.y, r * 1.01, 0, TAU); g.clip(); g.fillStyle = '#120a26'; g.beginPath(); g.arc(c.x + r * 2.1 * (1 - shut), c.y, r * 0.96, 0, TAU); g.fill(); g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = s * 0.03; g.beginPath(); g.arc(c.x, c.y, r, 0, TAU); g.stroke(); g.globalAlpha = 1;
  star(g, c.x + r * 0.72, c.y - r * 0.7, r * 1.1 * beam, '#ffffff', a * beam);
  if (beam > 0) { const q = g.createLinearGradient(0, c.y, 0, o.c.y); q.addColorStop(0, rgba(o.q, 0.75 * a * beam)); q.addColorStop(1, rgba(o.q, 0.18 * a)); g.fillStyle = q; g.beginPath(); g.moveTo(c.x - r * 0.5, c.y + r * 0.8); g.lineTo(c.x + r * 0.5, c.y + r * 0.8); g.lineTo(c.x + s * 0.95, o.c.y); g.lineTo(c.x - s * 0.95, o.c.y); g.fill(); ring(g, o.c, s * (0.95 + 0.08 * sin(ms * 0.02)), o.q, a * beam, 0.05); }
}
const sword = (k) => pic(flying(`kiem-${k}`));
function swordRing(g, o, ms, T, kind = 'vang') {
  const s = o.size, c = o.c, im = sword(kind), a = ramp(ms, 0, 200) * (1 - ramp(ms, T * 0.84, T)), r = s * 1.12 * out(ms / 400), fly = ramp(ms, T * 0.6, T) ** 2; array(g, c, r * 1.12, ms * 0.001, a, o, 8);
  for (let i = 0; i < 12; i++) { const d = (i / 12) * TAU + ms * 0.0024, x = c.x + cos(d) * r, y = c.y + sin(d) * r * 0.46, up = back((ms - 120 - i * 22) / 260); glow(g, x, y - s * 0.5, s * 0.42, i % 2 ? o.p : o.q, 0.6 * a); stand(g, im, x, y - s * (0.12 + fly * 2.6), s * 1.02 * max(0, up), a); }
}
// Swords that rain down round somebody and stay in the ground
function swordRain(g, o, ms, T, n = 22, draw) {
  const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.78, T); array(g, c, s * 1.35 * out(ms / 350), ms * 0.0009, 0.85 * a * ramp(ms, 0, 150), o, 8);
  const list = Array.from({ length: n }, (_, i) => ({ i, x: (even(i) - 0.5) * 2.7, y: (even(i, 0.7549) - 0.5) * 1.15 })).filter((e) => hypot(e.x, e.y * 2) > 0.45).sort((e, f) => e.y - f.y);
  for (const { i, x, y } of list) { const l = clamp((ms - 60 - i * 30) / 190), e = { x: c.x + x * s, y: c.y + y * s }; if (l <= 0) continue; draw(e.x + (1 - l) * s * 0.5, e.y - (1 - l) * s * 3.2, i, a * min(1, l * 4), l); if (l >= 1) { const k = ms - 250 - i * 30; ring(g, e, s * (0.1 + k * 0.0012), i % 2 ? o.p : o.q, 1 - k / 330, 0.07); glow(g, e.x, e.y, s * 0.42, '#ffffff', 0.8 * (1 - k / 220)); } }
}

/* ---------- Under every step, and where they stop ---------- */
const FOOT = {
  ...VUON.FOOT,
  'hoa-lien': (g, o, ms) => { const s = o.size, a = 1 - ramp(ms, 330, 700); glow(g, o.c.x, o.c.y, s * 0.6, o.p, 0.6 * a); for (let i = 0; i < 5; i++) flame(g, o.c.x + (i - 2) * s * 0.17, o.c.y + s * (0.03 - 0.05 * abs(i - 2)), s * 0.2, s * (0.62 - 0.12 * abs(i - 2)) * back(ms / 170), ms * 0.013 + i * 2, a, heat(o)); },
  'bang-phach': (g, o, ms) => { const s = o.size, a = 1 - ramp(ms, 420, 760); glow(g, o.c.x, o.c.y, s * 0.7, o.p, 0.5 * a); for (let i = 0; i < 5; i++) { const f = i - 2; gem(g, o.c.x + f * s * 0.17, o.c.y + s * 0.05 * (i % 2), s * 0.14, s * (0.5 - 0.1 * abs(f)) * back((ms - i * 12) / 170), f * 0.24, a, o); } },
  'loi-dinh': (g, o, ms) => { const s = o.size, a = 1 - ramp(ms, 160, 420), k = floor(ms / 50); if (o.c0) bolt(g, o.c0.x, o.c0.y - s * 0.12, o.c.x, o.c.y - s * 0.12, s * 0.7, k * 3, a, o, 0.5); for (let i = 0; i < 4; i++) { const d = hash(k + i * 3) * TAU; bolt(g, o.c.x, o.c.y, o.c.x + cos(d) * s * 0.55, o.c.y + sin(d) * s * 0.28, s * 0.5, k + i * 7, a, o, 0.36); } glow(g, o.c.x, o.c.y, s * 0.55, o.p, 0.7 * a); },
  'tinh-ha': (g, o, ms) => { const s = o.size, a = 1 - ramp(ms, 700, 1150), c = { x: o.c.x, y: o.c.y - s * 0.06 }; if (o.c0) { g.strokeStyle = rgba(o.p, 0.9 * a); g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(o.c0.x, o.c0.y - s * 0.06); g.lineTo(mix(o.c0.x, c.x, out(ms / 150)), mix(o.c0.y - s * 0.06, c.y, out(ms / 150))); g.stroke(); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = s * 0.016; g.stroke(); } glow(g, c.x, c.y, s * 0.62, '#3a1f8a', 0.7 * a); star(g, c.x, c.y, s * 0.34 * back(ms / 200), o.q, a); shine(g, c, s * 0.46 * back(ms / 200), a); sparks(g, c, s * 0.6, ms, 700, o.seq || 1, 6, o, 0.9); },
};
function shine(g, c, r, a) { if (r <= 0) return; g.save(); g.globalAlpha *= a; g.translate(c.x, c.y); g.fillStyle = '#ffffff'; for (const z of [1, 0.5]) { g.beginPath(); for (let i = 0; i < 8; i++) { const d = (i / 8) * TAU, k = i % 2 ? 0.1 : z; g.lineTo(cos(d) * r * k, sin(d) * r * k); } g.fill(); g.rotate(PI / 4); } g.restore(); }
const bloom = (cols) => (g, o, ms, T) => { const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.72, T); ring(g, c, s * (0.4 + ms * 0.0013), o.q, a, 0.04); lotus(g, c.x, c.y, s * 1.22, out(ms / 420), a, o, cols); man(g, o); return { s, c, a }; };
const STOP = {
  ...VUON.STOP,
  lien: [1250, (g, o, ms, T) => { const { s, c, a } = bloom(['#ff8a2a', '#ffd23c', '#ffe9b0'])(g, o, ms, T); for (let i = 0; i < 11; i++) { const d = PI * (i / 10); flame(g, c.x + cos(d) * s * 1.08, c.y + sin(d) * s * 0.5, s * 0.22, s * 0.62 * out(ms / 380), ms * 0.013 + i, a, heat(o)); } sparks(g, c, s, ms, 1100, 2, 16, o, 1.9); }],
  cot: [1250, (g, o, ms, T) => pillar(g, o, ms, T)], vong: [900, fireRing],
  tinh: [1250, (g, o, ms) => crystals(g, o, ms, 900)], hoa: [1400, snow], gio: [1150, gale],
  set: [850, (g, o, ms) => strike(g, o, ms)], cau: [1100, ball], tran: [1300, cage],
  ngan: [1600, galaxy], rong: [1700, (g, o, ms, T) => coil(g, o, ms, '#ffc22e', T)], sao: [1500, meteors], nhat: [1700, eclipse], kiem: [1300, swordRing],
  sen: [1500, (g, o, ms, T) => { const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.72, T); glow(g, c.x, c.y, s * 1.9, DARK, 0.55 * a); lotus(g, c.x, c.y, s * 1.65, out(ms / 520), a * 0.92, o, ['#b79aff', '#ffd76a', '#efe6ff']); lotus(g, c.x, c.y - s * 0.05, s * 0.95, out((ms - 160) / 520), a, { p: o.q, q: o.p }, ['#ffe9a8', '#ffc83c', '#fff8dc']); man(g, o); for (let i = 0; i < 18; i++) { const l = (ms * 0.0007 + hash(i)) % 1, d = i * 2.4 + ms * 0.002; star(g, c.x + cos(d) * s * (0.5 + l), c.y + sin(d) * s * 0.3 - l * s * 1.6, s * 0.13 * (1 - l), i % 2 ? o.p : o.q, a * (1 - l)); } }],
};

/* ---------- What a building does to whoever pays ---------- */
function chains(g, o, ms, T) {
  const s = o.size, c = { x: o.c.x, y: o.c.y - s * 0.42 }, hit = T * 0.6, age = ms - hit, a = 1 - ramp(age, 0, 260); array(g, o.c, s * 1.3 * out(ms / 300), -ms * 0.0012, 0.9 * a, o);
  for (let i = 0; i < 6; i++) { const d = (i / 6) * TAU + 0.4, A = { x: o.c.x + cos(d) * s * 1.45, y: o.c.y + sin(d) * s * 0.7 - (sin(d) < 0 ? s * 0.3 : 0) }, k = out((ms - i * 45) / 230), n = 13, sag = sin(ms * 0.03 + i) * s * 0.05; if (k <= 0) continue; glow(g, A.x, A.y, s * 0.4, o.p, a);
    for (let j = 0; j < n * k; j++) { const f = j / n, x = mix(A.x, c.x, f), y = mix(A.y, c.y, f) + sin(f * PI) * (s * 0.14 + sag), t = atan2(c.y - A.y, c.x - A.x); g.save(); g.globalAlpha = a; g.translate(x + (age > 0 ? (hash(i * 13 + j) - 0.5) * age * 0.006 * s : 0), y + (age > 0 ? age * 0.002 * s * hash(j) : 0)); g.rotate(t); g.lineWidth = s * 0.05; for (const [col, w] of [['#3a0a08', 0.085], [o.p, 0.05], ['#ffd98a', 0.016]]) { g.strokeStyle = col; g.lineWidth = s * w; g.beginPath(); g.ellipse(0, 0, s * 0.085, j % 2 ? s * 0.05 : s * 0.012, 0, 0, TAU); g.stroke(); } g.restore(); } }
  glow(g, c.x, c.y, s * (0.8 + 0.1 * sin(ms * 0.03)), o.p, 0.6 * ramp(ms, 260, hit) * a); flash(g, o.c, s * 0.9, age >= 0 ? 1 - ramp(age, 0, 260) : 0); bits(g, c, s, age, 700, 9, 26, ['#3a0a08', o.p, o.q]);
}
function claws(g, o, ms) {
  const s = o.size, c = { x: o.c.x, y: o.c.y - s * 0.5 }; glow(g, c.x, c.y, s * 1.7, '#2a0508', 0.7 * ramp(ms, 0, 120) * (1 - ramp(ms, 700, 1050)));
  for (const [set, t0, turn] of [[0, 60, 0.95], [1, 330, PI - 0.95]]) for (let i = 0; i < 4; i++) { const l = ms - t0 - i * 22, u = out(l / 150), a = 1 - ramp(l, 260, 620); if (l <= 0 || a <= 0) continue;
    g.save(); g.translate(c.x, c.y); g.rotate(turn); g.translate(0, (i - 1.5) * s * 0.34); const L = s * 2.5, x0 = -L / 2, x1 = x0 + L * u; for (const [w, col] of [[0.3, rgba('#3a0508', 0.85 * a)], [0.2, rgba(o.p, a)], [0.11, rgba(o.q, a)], [0.045, `rgba(255,255,255,${a})`]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo((x0 + x1) / 2, -s * (w + 0.16), x1, 0); g.quadraticCurveTo((x0 + x1) / 2, s * (w - 0.16), x0, 0); g.fill(); } g.restore(); }
  for (const [t, k] of [[180, 1], [450, 7]]) { bits(g, c, s, ms - t, 620, k, 18, [o.q, o.p, '#fff0b0']); if (ms > t) flash(g, o.c, s * 0.7, 0.8 * (1 - ramp(ms - t, 0, 200))); }
}
function wave(g, o, ms, T) {
  const s = o.size, c = o.c, u = ms / (T * 0.72), x = c.x + s * (2.6 - 4.4 * u), h = s * 1.75 * sin(clamp(u) * PI) ** 0.6, y = c.y + s * 0.4, a = 1 - ramp(u, 0.86, 1.04), W = s * 1.9;
  if (a > 0 && h > 2) {
    g.save(); g.globalAlpha = a; const q = g.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, '#d8fbff'); q.addColorStop(0.28, o.q); q.addColorStop(0.62, o.p); q.addColorStop(0.84, mixed(o.p, '#04244e', 0.3)); q.addColorStop(1, rgba(o.p, 0)); g.fillStyle = q; // it curls over to the left
    const body = () => { g.beginPath(); g.moveTo(x + W, y); g.bezierCurveTo(x + W * 0.55, y - h * 0.2, x + W * 0.45, y - h * 1.05, x - W * 0.02, y - h); g.bezierCurveTo(x - W * 0.42, y - h * 0.96, x - W * 0.5, y - h * 0.52, x - W * 0.28, y - h * 0.42); g.bezierCurveTo(x - W * 0.3, y - h * 0.68, x + W * 0.02, y - h * 0.72, x + W * 0.08, y - h * 0.45); g.bezierCurveTo(x + W * 0.12, y - h * 0.2, x - W * 0.12, y - h * 0.05, x - W * 0.55, y); g.closePath(); }; body(); g.fill();
    g.save(); body(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = s * 0.045; for (let i = 0; i < 6; i++) { g.beginPath(); const k = 0.14 + i * 0.14; g.moveTo(x + W * (1 - k * 0.6), y); g.bezierCurveTo(x + W * (0.55 - k * 0.3), y - h * 0.2, x + W * (0.42 - k * 0.2), y - h * (1 - k * 0.5), x - W * 0.1, y - h * (0.98 - k * 0.45)); g.stroke(); } g.restore();
    for (let i = 0; i < 30; i++) { const f = i / 29, px = x + W * (0.34 - 0.72 * f), py = y - h * (0.93 + 0.1 * sin(f * PI) - 0.5 * max(0, f - 0.55)), r = s * (0.08 + 0.1 * hash(i)); g.fillStyle = i % 3 ? '#ffffff' : '#e2fbff'; g.beginPath(); g.arc(px + (hash(i + 5) - 0.5) * s * 0.16, py + sin(ms * 0.02 + i) * s * 0.04, r, 0, TAU); g.fill(); } g.restore();
  }
  const age = ms - T * 0.4; if (age > 0) for (let i = 0; i < 40; i++) { const l = age / 760, d = -PI * (0.08 + 0.84 * hash(i)), v = s * (1.1 + 1.3 * hash(i + 6)); if (l < 1) { g.fillStyle = i % 3 ? rgba(o.p, 1 - l) : `rgba(255,255,255,${1 - l})`; g.beginPath(); g.arc(c.x + cos(d) * v * l, c.y - s * 0.3 + sin(d) * v * l + l * l * s * 1.5, s * 0.075 * (1 - l * 0.6) * (0.5 + hash(i + 2)), 0, TAU); g.fill(); } }
  for (const t of [0, 180]) if (age > t) ring(g, c, s * (0.3 + (age - t) * 0.0021), '#ffffff', 1 - (age - t) / 700, 0.06);
}
function whirl(g, o, ms, T) {
  const s = o.size, c = o.c, a = ramp(ms, 0, 200) * (1 - ramp(ms, T * 0.78, T)), R = s * 1.5 * out(ms / 420);
  lay(g, c.x, c.y, 0, 1, 0.5, () => { g.globalAlpha = a; const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, '#03204a'); q.addColorStop(0.35, mixed(o.p, '#04244e', 0.4)); q.addColorStop(0.85, o.p); q.addColorStop(1, rgba(o.q, 0)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.85)' : o.q; g.lineWidth = s * 0.06; g.beginPath(); for (let j = 0; j <= 16; j++) { const f = j / 16, d = (i / 9) * TAU + ms * 0.012 - f * 3.4, r = R * (0.14 + 0.82 * f); g.lineTo(cos(d) * r, sin(d) * r); } g.stroke(); } }); man(g, o);
  const up = ramp(ms, T * 0.3, T * 0.55) * (1 - ramp(ms, T * 0.78, T)); if (up > 0) { g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const f = i / 13, r = s * (0.62 - 0.22 * sin(f * PI)), d = ms * 0.017 + i; g.strokeStyle = i % 3 ? rgba(i % 2 ? o.p : o.q, 0.82 * up) : `rgba(255,255,255,${0.9 * up})`; g.lineWidth = s * 0.11; g.beginPath(); g.ellipse(c.x, c.y - f * s * 1.7 * up, r, r * 0.34, 0, d, d + 2.7); g.stroke(); } } drops(g, o, ms, T, 22);
}
function drops(g, o, ms, T, n) { const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.8, T); for (let i = 0; i < n; i++) { const l = (ms * 0.0013 + hash(i)) % 1, d = hash(i + 3) * TAU, r = s * (0.5 + 0.9 * l); g.fillStyle = i % 2 ? rgba(o.p, (1 - l) * a) : `rgba(255,255,255,${(1 - l) * a})`; g.beginPath(); g.arc(c.x + cos(d) * r, c.y + sin(d) * r * 0.4 - sin(l * PI) * s * 1.1, s * 0.06, 0, TAU); g.fill(); } }
function crescent(g, x, y, r, turn, a, o) { if (a <= 0 || r <= 0) return; g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha *= a; glow(g, 0, 0, r * 1.7, o.p, 0.6); const q = g.createLinearGradient(-r, 0, r * 0.4, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.5, '#fff0b0'); q.addColorStop(1, o.q); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 1.024, TAU - 1.024); g.arc(r * 0.42, 0, r * 0.86, TAU - 1.454, 1.454, true); g.fill(); g.restore(); }
function moonfall(g, o, ms, T) {
  const s = o.size, c = o.c, a = ramp(ms, 0, 180) * (1 - ramp(ms, T * 0.78, T)), k = out(ms / (T * 0.36)), y = c.y - s * (3 - 1.15 * k), beam = ramp(ms, T * 0.26, T * 0.4); glow(g, c.x, y, s * 1.9, '#1b1450', 0.75 * a);
  if (beam > 0) { const q = g.createLinearGradient(0, y, 0, c.y); q.addColorStop(0, `rgba(255,244,190,${0.9 * a})`); q.addColorStop(1, rgba(o.p, 0.4 * a)); g.fillStyle = q; g.beginPath(); g.moveTo(c.x - s * 0.22, y); g.lineTo(c.x + s * 0.22, y); g.lineTo(c.x + s * 0.95 * beam, c.y); g.ellipse(c.x, c.y, s * 0.95 * beam, s * 0.44 * beam, 0, 0, PI); g.fill(); array(g, c, s * 1.15 * beam, ms * 0.001, a, o); }
  crescent(g, c.x, y, s * 0.82 * k, -0.5 + 0.12 * sin(ms * 0.004), a, o); for (let i = 0; i < 20; i++) { const l = (ms * 0.0009 + hash(i)) % 1; star(g, c.x + (hash(i + 5) - 0.5) * s * 1.5, mix(y, c.y, l), s * 0.12, i % 2 ? o.p : '#fff0b0', a * sin(l * PI) * beam); }
}
function wrathOfHeaven(g, o, ms, T) {
  const s = o.size, c = o.c, hit = 300, age = ms - hit, top = max(s * 0.6, c.y - s * 3); cloud(g, c.x, top, s * 1.15, ramp(ms, 0, 240) * (1 - ramp(ms, T * 0.76, T)), ms); if (age < 0 && hash(floor(ms / 50)) > 0.5) glow(g, c.x + (hash(floor(ms / 50) + 3) - 0.5) * s * 2, top, s * 0.9, o.q, 0.85);
  if (age >= 0) { for (const [k, t] of [[1, 0], [2, 210], [3, 420]]) { const e = { x: c.x + (k === 1 ? 0 : (k === 2 ? -1 : 1) * s * 0.55), y: c.y + (k === 1 ? 0 : s * 0.18) }; strike(g, { ...o, c: e, ...(k % 2 && { p: o.q, q: o.p }) }, age - t < 0 ? 1e4 : age - t, 2.6, [0, 90, 170]); } }
}
function sealDown(g, o, ms, T) {
  const s = o.size, c = o.c, hit = 360, age = ms - hit, l = clamp(ms / hit), a = 1 - ramp(ms, T * 0.8, T), w = s * 1.05, h = s * 1.0, y = c.y + s * 0.16 - (1 - l * l * l) * s * 3.4 - (age > 0 ? back(age / 260) * 0 : 0), sq = age > 0 ? 1 - 0.16 * max(0, 1 - age / 150) : 1; array(g, c, s * 1.45 * out(ms / 300), -ms * 0.0011, 0.9 * a, o, 8);
  const lift = age > 520 ? out((age - 520) / 420) : 0, Y = y - lift * s * 1.5, A = a * (1 - lift * 0.9);
  if (age > 0) { ring(g, c, s * (0.6 + age * 0.0026), o.q, 1 - age / 620, 0.08); ring(g, c, s * (0.4 + age * 0.0018), '#ffffff', 1 - age / 520, 0.05); lay(g, c.x, c.y + s * 0.1, 0, 1, 0.55, () => { g.globalAlpha = a; g.fillStyle = '#c8191f'; const r = w * 0.52; g.fillRect(-r, -r, r * 2, r * 2); g.strokeStyle = '#fff1d0'; g.lineWidth = s * 0.05; g.strokeRect(-r * 0.86, -r * 0.86, r * 1.72, r * 1.72); g.fillStyle = '#fff1d0'; g.font = `900 ${r * 1.35}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('罰', 0, r * 0.06); }); }
  if (A > 0.01) { g.save(); g.globalAlpha = A; g.translate(c.x, Y); g.scale(1 + (1 - sq) * 0.6, sq); glow(g, 0, -h * 0.5, s * 1.3, o.q, 0.6); const gold = g.createLinearGradient(-w / 2, 0, w / 2, 0); gold.addColorStop(0, '#fff3b0'); gold.addColorStop(0.5, '#ffc93a'); gold.addColorStop(1, '#c47a08'); g.fillStyle = '#a86206'; g.fillRect(-w / 2, -h * 0.12, w, h * 0.14); g.fillStyle = gold; g.fillRect(-w / 2, -h * 0.56, w, h * 0.46); g.fillStyle = '#fff6cf'; g.beginPath(); g.moveTo(-w / 2, -h * 0.56); g.lineTo(-w * 0.38, -h * 0.74); g.lineTo(w * 0.38, -h * 0.74); g.lineTo(w / 2, -h * 0.56); g.fill();
    g.strokeStyle = '#9a5604'; g.lineWidth = s * 0.03; g.strokeRect(-w * 0.43, -h * 0.5, w * 0.86, h * 0.34); g.beginPath(); for (let i = 0; i < 5; i++) { const x = -w * 0.34 + i * w * 0.17; g.moveTo(x - w * 0.05, -h * 0.25); g.lineTo(x - w * 0.05, -h * 0.42); g.lineTo(x + w * 0.05, -h * 0.42); g.lineTo(x + w * 0.05, -h * 0.32); g.lineTo(x, -h * 0.32); } g.stroke(); // a ball of jade on top, held by two curls of gold
    g.lineCap = 'round'; for (const [col, w1] of [['#a86206', 0.12], ['#ffd55a', 0.07]]) { g.strokeStyle = col; g.lineWidth = s * w1; for (const e of [1, -1]) { g.beginPath(); g.moveTo(e * w * 0.12, -h * 0.76); g.bezierCurveTo(e * w * 0.44, -h * 0.82, e * w * 0.42, -h * 1.14, e * w * 0.22, -h * 1.12); g.stroke(); } }
    const jade = g.createRadialGradient(-w * 0.06, -h * 1.04, 0, 0, -h * 0.96, w * 0.23); jade.addColorStop(0, '#ffffff'); jade.addColorStop(0.35, '#8ff5dc'); jade.addColorStop(1, '#138a78'); g.fillStyle = jade; g.beginPath(); g.arc(0, -h * 0.96, w * 0.21, 0, TAU); g.fill(); g.restore(); }
  flash(g, c, s * 1.1, age >= 0 ? 0.8 * (1 - ramp(age, 0, 240)) : 0); bits(g, c, s, age, 640, 31, 24, [o.q, '#fff3b0', o.p], 1.9);
}
function palm(g, o, ms, T) {
  const s = o.size, c = o.c, hit = 380, age = ms - hit, l = clamp(ms / hit), a = ramp(ms, 0, 140) * (1 - ramp(ms, T * 0.62, T * 0.86)), z = s * (1.5 + 0.35 * (1 - l)), y = c.y - s * 0.35 - (1 - l * l) * s * 2.5 + (age > 0 ? -sin(min(1, age / 160) * PI) * s * 0.08 : 0); glow(g, c.x, y, s * 2.4, o.q, 0.6 * a);
  if (age > 0) for (const [v, col] of [[0.0032, o.q], [0.0022, '#ffffff'], [0.0014, o.p]]) ring(g, c, s * (0.7 + age * v), col, 1 - age / 640, 0.06);
  if (age > 0) lava(g, { ...o, p: o.q, size: s * 1.4, thin: 0.42 }, age, 900);
  g.save(); g.globalAlpha = a; g.translate(c.x, y); g.scale(1, 0.92); const q = g.createLinearGradient(-z * 0.4, -z, z * 0.4, z * 0.5); q.addColorStop(0, '#fffbe0'); q.addColorStop(0.5, '#ffd24a'); q.addColorStop(1, '#e08a10');
  const F = [[-0.34, -0.12, -0.47, -0.72, 0.125], [-0.12, -0.2, -0.17, -0.98, 0.135], [0.11, -0.2, 0.14, -1.0, 0.135], [0.32, -0.12, 0.43, -0.82, 0.12], [-0.38, 0.22, -0.78, -0.16, 0.14]]; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w, col] of [[0.05, '#b86a08'], [0, q]]) { g.strokeStyle = g.fillStyle = col; for (const [x0, y0, x1, y1, r] of F) { g.lineWidth = z * (r * 1.72 + w); g.beginPath(); g.moveTo(x0 * z, y0 * z); g.lineTo(x1 * z, y1 * z); g.stroke(); } g.beginPath(); g.ellipse(0, z * 0.12, z * (0.46 + w / 2), z * (0.48 + w / 2), 0, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(168,90,6,.7)'; g.lineWidth = z * 0.022; for (const [x0, y0, x1, y1, r] of F) for (const k of [0.4, 0.72]) { const X = mix(x0, x1, k) * z, Y = mix(y0, y1, k) * z, d = atan2(y1 - y0, x1 - x0) + PI / 2; g.beginPath(); g.moveTo(X - cos(d) * r * z * 0.6, Y - sin(d) * r * z * 0.6); g.lineTo(X + cos(d) * r * z * 0.6, Y + sin(d) * r * z * 0.6); g.stroke(); }
  g.translate(0, z * 0.12); g.rotate(ms * 0.002); g.strokeStyle = '#d2360c'; g.lineWidth = z * 0.035; g.beginPath(); g.arc(0, 0, z * 0.27, 0, TAU); g.moveTo(z * 0.2, 0); g.arc(0, 0, z * 0.2, 0, TAU); for (let i = 0; i < 8; i++) { const d = (i / 8) * TAU; g.moveTo(cos(d) * z * 0.05, sin(d) * z * 0.05); g.lineTo(cos(d) * z * 0.2, sin(d) * z * 0.2); } g.stroke(); g.restore();
  flash(g, c, s * 1.3, age >= 0 ? 0.7 * (1 - ramp(age, 0, 240)) : 0); bits(g, c, s, age, 700, 44, 30, ['#e8d8b0', o.q, o.p], 2.1);
}
function pagoda(g, o, ms, T) {
  const s = o.size, c = o.c, im = pic(o.tower), hit = 340, age = ms - hit, l = clamp(ms / hit), a = 1 - ramp(ms, T * 0.8, T), y = c.y + s * 0.34 - (1 - l * l) * s * 3, h = s * 2.7 * (0.55 + 0.45 * l) * (1 - 0.45 * ramp(ms, T * 0.78, T)); array(g, c, s * 1.4 * out(ms / 300), ms * 0.0014, 0.95 * a, o, 8); glow(g, c.x, y - h * 0.45, s * 1.5, o.p, 0.65 * a);
  stand(g, im, c.x, y, h, a * min(1, l * 3)); if (age <= 0) return; ring(g, c, s * (0.6 + age * 0.0025), o.q, 1 - age / 640, 0.07); flash(g, c, s, 0.75 * (1 - ramp(age, 0, 260)));
  g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const f = i / 4, d = ms * 0.006 + i * 1.7; g.strokeStyle = rgba(i % 2 ? o.p : o.q, 0.95 * a); g.lineWidth = s * 0.07; g.beginPath(); g.ellipse(c.x, c.y - f * s * 1.7, s * (1.02 - 0.42 * f), s * (0.4 - 0.18 * f), 0, d, d + 3.6); g.stroke(); } sparks(g, c, s * 1.2, age % 700, 700, floor(age / 700) * 20, 16, o, 2.2);
}
const PUNISH = {
  ...THO,
  dung: [1450, (g, o, ms, T) => { lava(g, o, ms, T); pillar(g, o, ms - 120, T - 160, 3, 0.8); const s = o.size; for (let i = 0; i < 16; i++) { const l = (ms - 220 - i * 26) / 720; if (l < 0 || l > 1) continue; const d = hash(i) * TAU, v = s * (0.8 + 1.1 * hash(i + 4)), x = o.c.x + cos(d) * v * l, y = o.c.y + sin(d) * v * l * 0.4 - sin(l * PI) * s * (1.2 + hash(i + 7)); glow(g, x, y, s * 0.24, o.p, 1); g.fillStyle = '#fff0a0'; g.beginPath(); g.arc(x, y, s * 0.065, 0, TAU); g.fill(); } }],
  xich: [1400, chains], vuot: [1150, claws], song: [1350, wave], xoay: [1450, whirl], rong: [1700, (g, o, ms, T) => { coil(g, o, ms, o.dye, T); if (!o.dye) drops(g, o, ms, T, 18); ring(g, o.c, o.size * (0.4 + ms * 0.0014), o.q, 1 - ms / 900, 0.05); }],
  trang: [1500, moonfall], bang: [1500, (g, o, ms) => crystals(g, o, ms, 1050, 1.7, 19)], nguyet: [1350, (g, o, ms, T) => swordRain(g, o, ms, T, 15, (x, y, i, a, l) => crescent(g, x, y - o.size * 0.18, o.size * 0.26, l < 1 ? ms * 0.02 + i : -0.9 + hash(i), a, o))],
  loi: [1500, wrathOfHeaven], an: [1600, sealDown], tay: [1450, palm], kiem: [1500, (g, o, ms, T) => swordRain(g, o, ms, T, 26, (x, y, i, a, l) => { glow(g, x, y - o.size * 0.4, o.size * 0.36, i % 2 ? o.p : o.q, 0.6 * a); g.save(); g.translate(x, y); g.rotate(PI - (l < 1 ? 0.15 : (hash(i) - 0.5) * 0.3)); stand(g, sword(i % 3 ? 'vang' : 'lam'), 0, o.size * 0.22, o.size * 1.0, a); g.restore(); })], thap: [1650, pagoda],
};
// Of the levels below: a ring of its colour from Hiếm on, a pillar of light from Sử thi on, and a great coin on the head at Huyền thoại.
function toll(g, o, ms, T) {
  const s = o.size, c = o.c, L = o.x.level, a = 1 - ramp(ms, T * 0.6, T);
  if (L > 2) { ring(g, c, s * (0.25 + ms * 0.0016), o.p, 1 - ms / 620, 0.08); sparks(g, c, s, ms, 760, 5, 6 + L * 3, o); }
  if (L > 3) { const w = s * 0.62 * back(ms / 220) * a, q = g.createLinearGradient(c.x - w, 0, c.x + w, 0); q.addColorStop(0, rgba(o.p, 0)); q.addColorStop(0.3, rgba(o.p, 0.7 * a)); q.addColorStop(0.5, `rgba(255,255,255,${0.9 * a})`); q.addColorStop(0.7, rgba(o.p, 0.7 * a)); q.addColorStop(1, rgba(o.p, 0)); g.fillStyle = q; if (w > 1) g.fillRect(c.x - w, c.y - s * 2.6, w * 2, s * 2.65); array(g, c, s * 1.05 * out(ms / 300), ms * 0.001, 0.85 * a, o); }
  if (L > 4) { const l = clamp(ms / 300), age = ms - 300, y = c.y - s * (0.78 + 2.3 * (1 - l * l)) - (age > 0 ? sin(min(1, age / 420) * PI) * s * 0.7 : 0); coin(g, c.x + (age > 0 ? age * 0.0009 * s : 0), y, s * 0.52, ms * 0.012, 1 - ramp(age, 420, 700)); if (age > 0) { flash(g, { x: c.x, y: c.y - s * 0.2 }, s * 0.7, 0.8 * (1 - ramp(age, 0, 200))); for (let i = 0; i < 14; i++) { const k = age / 760; if (k < 1) coin(g, c.x + (hash(i) - 0.5) * s * 2.6 * k, c.y - s * 0.6 - sin(k * PI) * s * (0.5 + hash(i + 3)) + k * s * 0.6, s * 0.1, age * 0.02 + i, 1 - k); } } }
}
// The money goes over to whoever is owed it. o.home: where that is on the page.
function purse(g, o, ms) {
  const s = o.size, A = { x: o.c.x, y: o.c.y - s * 0.4 }, B = o.home;
  for (let i = 0; i < o.many; i++) { const l = clamp((ms - o.late - i * o.gap) / 620); if (l <= 0 || l >= 1) continue; const u = l * l * (3 - 2 * l), side = (hash(i) - 0.5) * s * 1.7, x = mix(A.x, B.x, u) + sin(l * PI) * side, y = mix(A.y, B.y, u) - sin(l * PI) * s * (0.7 + 0.6 * hash(i + 3)); glow(g, x, y, s * 0.3, o.p, 0.5); coin(g, x, y, s * (0.15 - 0.03 * l), ms * 0.016 + i); }
  const n = ms - o.late - 620; if (n > 0) glow(g, B.x, B.y, s * 0.9, o.q, 0.7 * (1 - ramp(n, o.many * o.gap - 100, o.many * o.gap + 260)));
}

/* ---------- When a building comes up ---------- */
function risen(g, o, ms, T) {
  const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.7, T), top = o.x.level > 6, w = s * (top ? 0.85 : 0.62) * out(ms / 260) * a; array(g, c, s * (top ? 1.7 : 1.3) * out(ms / 420), ms * 0.0013, a, o, top ? 8 : 6);
  if (w > 1) { const q = g.createLinearGradient(c.x - w, 0, c.x + w, 0); q.addColorStop(0, rgba(o.p, 0)); q.addColorStop(0.28, rgba(o.p, 0.6 * a)); q.addColorStop(0.5, `rgba(255,255,255,${0.85 * a})`); q.addColorStop(0.72, rgba(o.q, 0.6 * a)); q.addColorStop(1, rgba(o.q, 0)); g.fillStyle = q; g.fillRect(c.x - w, c.y - s * (top ? 4 : 2.6), w * 2, s * (top ? 4.05 : 2.65)); }
  for (const t of top ? [0, 200, 400] : [0, 240]) if (ms > t) ring(g, c, s * (0.3 + (ms - t) * 0.0021), t ? o.q : o.p, 1 - (ms - t) / 720, 0.05); for (let i = 0; i < (top ? 34 : 20); i++) { const l = (ms * 0.0009 + hash(i)) % 1, d = i * 2.4 + ms * 0.003, r = s * (1.1 - 0.6 * l); star(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.45 - l * s * (top ? 2.8 : 1.9), s * 0.15 * (1 - l), i % 2 ? o.p : o.q, (1 - l) * a); }
}

/* ---------- Called by the boards and the shop ---------- */
export const wayAt = (x, seq = 0, who = 0) => x.ways[((seq * 2654435761 + who * 40503) >>> 7) % x.ways.length];
export const knows = (x, way) => way in (x.kind === 'house' ? PUNISH : STOP) && (x.kind === 'house' || x.look in FOOT); // for test/season.mjs
const place = (at) => (at.free ? { free: at.free, guest: at.guest } : { at0: at.p, n0: at.n });
const first = (g, o) => o.guest && man(g, o);
// Fetched before they are needed: the pictures that some of the ways are made of.
export function warmWays(x) {
  if (!x?.ways) return;
  if (x.level > 7) return warmTho();
  if (x.ways.includes('rong')) warmDragon();
  if (x.ways.includes('kiem')) ['vang', 'lam'].forEach(sword);
  if (x.ways.includes('thap')) pic(towerOf(x));
}
// What the ways are called, for the shop.
export const NAMES = {
  step: loc({ ngan: 'Ngân hà: dải sao xoay dưới chân', rong: 'Kim long: rồng vàng cuộn quanh người bay lên', sao: 'Mưa sao băng: sao rơi quanh chỗ đứng', nhat: 'Nhật thực: mặt trời bị nuốt rồi lóe sáng', kiem: 'Kiếm trận: mười hai thanh kiếm vàng dựng quanh', sen: 'Vạn cánh sen: đóa sen sao nở dưới chân' }),
  house: loc({ loi: 'Thiên lôi: mây kéo tới, sét giáng ba đợt', an: 'Ngọc tỷ: ấn vàng từ trời đóng xuống', tay: 'Phật thủ: bàn tay vàng úp xuống', kiem: 'Vạn kiếm: mưa kiếm cắm kín xung quanh', thap: 'Trấn yêu tháp: tháp rơi xuống nhốt lại', rong: 'Kim long: rồng vàng cuốn lấy người trả tiền' }),
};
for (const k of ['step', 'house']) Object.defineProperties(NAMES[k], Object.getOwnPropertyDescriptors(CUTE[k]));
const towerOf = (x) => `/art/nhan-vat/ban/nha-${x.look.split(':')[1]}-3.webp`;
// at: { p, n } on a board n squares wide, or { free: { x, y, size } } on the page. big: they stop here. me(): the picture of whoever
// stands there and where it is on the page now, { im, x, y, w, h, flip }.
export function tread(at, x, { big = false, me, from, seq = 0, who = 0, way } = {}) {
  if (!big) return show({ ...place(at), from, seq, x, T: 760, tail: x.level > 6 ? 390 : 0, draw: FOOT[x.look] });
  const [T, draw] = STOP[way || wayAt(x, seq, who)];
  show({ ...place(at), x, me, T, tail: 0, draw: (g, o, ms) => { first(g, o); draw(g, o, ms, T); } });
}
// lv: how great the building is, 1 to 5, or 0 for bare land: then only the money moves. home: { x, y } on the page.
export function punish(at, x, { lv = 1, me, home, seq = 0, who = 0, way } = {}) {
  const k = [1, 0.84, 0.95, 1.08, 1.22, 1.36][lv], big = (o) => ({ ...o, size0: o.size, size: o.size * k });
  if (lv && x.ways) { const [T, draw] = PUNISH[way || wayAt(x, seq, who)]; show({ ...place(at), x, me, T, tail: 0, tower: x.level > 6 && towerOf(x), dye: x.level > 6 ? '#ffc22e' : '', draw: (g, o, ms) => { first(g, o); draw(g, big(o), ms, T); } }); }
  else if (lv && x.level > 2) show({ ...place(at), x, me, T: 1100, tail: 0, draw: (g, o, ms) => { first(g, o); toll(g, big(o), ms, 1100); } });
  const many = lv ? [0, 5, 6, 8, 11, 15, 20, 26, 32][x.level] : 4, gap = 340 / many;
  if (home) show({ ...place(at), x, home, many, gap, late: lv && x.ways ? 560 : 120, T: 1900, tail: 0, draw: purse });
}
export const raise = (at, x) => show({ ...place(at), x, T: 1500, tail: 0, draw: (g, o, ms) => (x.level > 7 ? risenTho : risen)(g, o, ms, 1500) });
