// What goes with Bé Mây and her rabbit on the board of Cờ Tỷ Phú, all of it drawn on the canvas of feats.js: what she leaves behind on her
// way (TRAILS, for hop.js), what the buildings of Làng Thỏ Bông do to whoever has to pay there (PUNISH), and the steps of the same set (FOOT, STOP).
// The pens are smooth, like the pictures: tools/art/figures/toys.html, packed by tools/art/pack_toys.py.
import { loc } from './i18n.js';
import { show, pic, TAU, clamp, hash, ramp, rgba, glow, star, ring, mix } from './feats.js';
import { hop, leaps, bow } from './hop.js';

const { PI, sin, cos, min, max, abs, floor, hypot, atan2 } = Math;
const BAN = '/art/nhan-vat/ban/', SHEETS = { do: 3, luon: 4, dam: 2, cuoi: 5, oe: 2, mu: 1, bong: 1, may: 1, rot: 1 }; // pictures of hers, and how many moments each file holds
const file = (n) => pic(`${BAN}nv-be-may-${n}.webp`);
export const warmTho = () => { Object.keys(SHEETS).forEach(file); ['hang-ve', 'hang-ve-truoc'].forEach((n) => pic(`${BAN}${n}.webp`)); };
const out = (u) => 1 - (1 - clamp(u)) ** 3, back = (u) => { const v = clamp(u) - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; };
const SWEET = ['#ff6f9f', '#ffb3d1', '#8fdcf5', '#ffe08a', '#c8a6ff', '#ffffff'], BOWS = ['#ff7fa8', '#ffb36b', '#ffe67a', '#8fe39a', '#7fcdf7', '#c3a2ff'];

/* ---------- Pens ---------- */
const put = (g, x, y, turn, zx, zy, a, f) => { if (a <= 0 || !zx || !zy) return; g.save(); g.globalAlpha *= clamp(a); g.translate(x, y); g.rotate(turn); g.scale(zx, zy); f(); g.restore(); };
// The picture i of a sheet, its foot at x, y, h high; flip: looking to the right; sx, sy: pressed or drawn out
function cell(g, name, i, x, y, h, { a = 1, flip = false, turn = 0, sx = 1, sy = 1, middle = false, down = false } = {}) {
  const im = file(name); if (!im || h <= 0) return;
  const w0 = im.naturalWidth / SHEETS[name], w = (h * w0) / im.naturalHeight;
  put(g, x, y, turn, (flip ? -1 : 1) * sx, (down ? -1 : 1) * sy, a, () => g.drawImage(im, i * w0, 0, w0, im.naturalHeight, -w / 2, middle ? -h / 2 : down ? 0 : -h, w, h));
}
function heart(g, x, y, r, c, a = 1, turn = 0) {
  if (r <= 0) return;
  put(g, x, y, turn, r, r, a, () => {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, 0.92); g.bezierCurveTo(-1.35, 0, -1.05, -0.95, -0.5, -0.92); g.bezierCurveTo(-0.2, -0.9, -0.04, -0.7, 0, -0.5); g.bezierCurveTo(0.04, -0.7, 0.2, -0.9, 0.5, -0.92); g.bezierCurveTo(1.05, -0.95, 1.35, 0, 0, 0.92); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-0.52, -0.52, 0.2, 0.13, -0.6, 0, TAU); g.fill();
  });
}
function carrot(g, x, y, l, turn = 0, a = 1) { // its tip downwards
  put(g, x, y, turn, l, l, a, () => {
    g.fillStyle = '#4fb84a'; for (const e of [-0.5, 0, 0.5]) { g.save(); g.translate(0, -0.48); g.rotate(e); g.beginPath(); g.ellipse(0, -0.2, 0.08, 0.24, 0, 0, TAU); g.fill(); g.restore(); }
    const q = g.createLinearGradient(-0.24, 0, 0.24, 0); q.addColorStop(0, '#ffb053'); q.addColorStop(0.6, '#ff8a24'); q.addColorStop(1, '#e06a10'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0.52); g.bezierCurveTo(-0.14, 0.3, -0.3, -0.2, -0.22, -0.42); g.quadraticCurveTo(0, -0.58, 0.22, -0.42); g.bezierCurveTo(0.3, -0.2, 0.14, 0.3, 0, 0.52); g.fill();
    g.strokeStyle = 'rgba(190,80,10,.6)'; g.lineWidth = 0.035; g.beginPath(); for (const [u, v, w] of [[-0.2, -0.24, 0.17], [0.04, -0.04, 0.14], [-0.12, 0.14, 0.12]]) { g.moveTo(u, v); g.lineTo(u + w, v + 0.02); } g.stroke();
  });
}
function puff(g, x, y, r, a, c = '#ffffff', shade = '#ffd9ea') { put(g, x, y, 0, r, r, a, () => { for (const [k, dy] of [[shade, 0.12], [c, 0]]) { g.fillStyle = k; g.beginPath(); for (const [u, v, w] of [[-0.62, 0.1, 0.42], [0, -0.16, 0.6], [0.6, 0.08, 0.44], [0, 0.22, 0.5]]) { g.moveTo(u + w, v + dy); g.arc(u, v + dy, w, 0, TAU); } g.fill(); } }); }
function flower(g, x, y, r, c = '#ffffff', a = 1, turn = 0) { put(g, x, y, turn, r, r, a, () => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 5; i++) { const d = (i / 5) * TAU, u = cos(d) * 0.56, v = sin(d) * 0.56; g.moveTo(u + 0.42, v); g.arc(u, v, 0.42, 0, TAU); } g.fill(); g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(0, 0, 0.36, 0, TAU); g.fill(); }); }
function balloon(g, x, y, r, c, a = 1, love = false) { g.save(); g.globalAlpha *= clamp(a); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = max(0.8, r * 0.06); g.beginPath(); g.moveTo(x, y + r); g.quadraticCurveTo(x + r * 0.3, y + r * 1.7, x, y + r * 2.4); g.stroke(); g.restore(); if (love) return heart(g, x, y, r, c, a); put(g, x, y, 0, r, r, a, () => { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 0.84, 1, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-0.32, -0.42, 0.16, 0.26, 0.4, 0, TAU); g.fill(); }); }
function bubble(g, x, y, r, a, tint = '#ffd3e8') { if (r <= 0 || a <= 0) return; g.save(); g.globalAlpha *= clamp(a); const q = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.12)'); q.addColorStop(0.75, rgba(tint, 0.14)); q.addColorStop(1, rgba(tint, 0.75)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = max(0.8, r * 0.05); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - r * 0.42, y - r * 0.46, r * 0.2, r * 0.11, -0.7, 0, TAU); g.fill(); g.restore(); }
// Hearts, flowers and stars that fly off and fall
function burst(g, c, s, age, ms, seed, n, far = 1.5) {
  const l = age / ms; if (l < 0 || l >= 1) return;
  for (let i = 0; i < n; i++) { const d = hash(seed + i) * TAU, v = s * far * (0.35 + 0.65 * hash(seed + i + 3)) * out(l), x = c.x + cos(d) * v, y = c.y + sin(d) * v * 0.75 + l * l * s * 0.7, r = s * (0.07 + 0.07 * hash(seed + i + 8)) * (1 - l * 0.5), a = 1 - l * l; if (i % 5 === 4) star(g, x, y, r * 2, SWEET[i % 5], a); else if (i % 5 === 3) flower(g, x, y, r, i % 2 ? '#ffffff' : '#ffc6de', a, l * 4 + i); else heart(g, x, y, r, SWEET[i % 5], a, sin(l * 5 + i) * 0.6); }
}
function confetti(g, c, s, age, ms, seed, n) { const l = age / ms; if (l < 0 || l >= 1) return; for (let i = 0; i < n; i++) { const d = -PI / 2 + (hash(seed + i) - 0.5) * 2, v = s * (1.2 + 1.6 * hash(seed + i + 2)); put(g, c.x + cos(d) * v * out(l), c.y + sin(d) * v * out(l) + l * l * s * 2, l * 12 + i, 1, abs(cos(l * 14 + i)) + 0.15, 1 - l * l, () => { g.fillStyle = SWEET[i % 5]; g.fillRect(-s * 0.05, -s * 0.03, s * 0.1, s * 0.06); }); } }
const flash = (g, x, y, r, a) => glow(g, x, y, r, '#ffffff', a);
// The bands of a rainbow along points of the page, the first n of them; w: how wide it is altogether
// out: which way it is bent; the bands lie on the other side of the points, so that she slides along its edge
function bands(g, P, w, a, out = { x: 0, y: -1 }) {
  if (P.length < 2 || a <= 0) return; g.save(); g.globalAlpha *= a; g.lineCap = 'round'; g.lineJoin = 'round';
  const N = P.map((p, i) => { const q = P[max(0, i - 1)], r = P[min(P.length - 1, i + 1)], l = hypot(r.x - q.x, r.y - q.y) || 1; let nx = -(r.y - q.y) / l, ny = (r.x - q.x) / l; if (nx * out.x + ny * out.y > 0) nx = -nx, ny = -ny; return { nx, ny }; });
  BOWS.forEach((c, k) => { const d = (w * (k + 0.5)) / BOWS.length; g.strokeStyle = c; g.lineWidth = (w / BOWS.length) * 1.12; g.beginPath(); P.forEach((p, i) => { const x = p.x + N[i].nx * d, y = p.y + N[i].ny * d; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); });
  g.restore();
}
function burrow(g, x, y, r, open, near) { const im = pic(`${BAN}hang-ve${near ? '-truoc' : ''}.webp`); if (!im || open <= 0.02) return; const w = r * 2, h = w * 0.4; put(g, x, y, 0, open, open, 1, () => g.drawImage(im, -w / 2, -h * 0.55, w, h)); }

/* ---------- What she leaves behind on her way ---------- */
// o.at(k): the way on the page; o.way, o.line, o.len as hop.js has them. Where she is in the picture: her foot, or the middle of what she sits on.
const LIFT = 1.2; // ty-phu-fx.js, placeOf
const her = (o, u) => { const p = hop(o.way, o.line, o.len, clamp(u), o.mid), q = o.put(p); return { ...p, x: q.x, y: q.y - p.lift * LIFT * o.size }; };
const TRAILS = {
  cau: [520, (g, o, ms) => { // the rainbow grows before her and goes after she is down
    const s = o.size, u = ms / o.T, late = ramp(ms, o.T, o.T + 480), n = 40, to = clamp(u / 0.3), P = [];
    for (let i = 0; i <= n * to; i++) P.push({ x: o.arc(i / n).x, y: o.arc(i / n).y + s * 0.05 });
    bands(g, P, s * 0.42, 0.95 * (1 - late), o.out); for (const k of [0, 1]) if (to >= k) { const e = o.arc(k); puff(g, e.x, e.y + s * 0.2, s * 0.34 * back((u - k * 0.28) / 0.16), 0.95 * (1 - late)); }
    const p = her(o, u); if (u < 1) for (let i = 0; i < 9; i++) { const l = (ms * 0.002 + hash(i)) % 1, q = her(o, u - 0.02 - l * 0.12); star(g, q.x + (hash(i + 3) - 0.5) * s * 0.4, q.y - s * 0.2 * hash(i + 5), s * 0.16 * (1 - l), SWEET[i % 5], (1 - l) * ramp(u, 0.3, 0.4)); } return p;
  }],
  rot: [620, (g, o, ms) => {
    const s = o.size, u = ms / o.T; for (let i = 0; i < 30; i++) { const born = 0.02 + (i / 30) * 0.86, l = (ms - born * o.T) / 620; if (l < 0 || l >= 1) continue; const p = her(o, born), d = p.dx * 0.62 * s, e = p.dy * 0.4 * s; puff(g, p.x - d + (hash(i) - 0.5) * s * 0.16, p.y - s * 0.36 - e - l * s * 0.16, s * (0.1 + 0.2 * l), 0.85 * (1 - l), i % 3 ? '#ffffff' : '#ffe3f0'); }
    if (u >= 0.92) return; const p = her(o, u), dx = p.dx, dy = p.dy, X = p.x - dx * s * 0.72, Y = p.y - s * 0.38 - dy * s * 0.6, turn = atan2(-dy, -dx), L = s * (0.42 + 0.1 * sin(ms * 0.05)) * (0.5 + 0.5 * ramp(u, 0.08, 0.2));
    for (const [z, c] of [[1, '#ff5fa0'], [0.7, '#ffb347'], [0.4, '#fff6c0']]) put(g, X, Y, turn, L * z, s * 0.17 * z, 0.95, () => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(0.9, -0.7, 1.3, 0); g.quadraticCurveTo(0.9, 0.7, 0, 1); g.quadraticCurveTo(-0.5, 0, 0, -1); g.fill(); });
  }],
  may: [700, (g, o, ms) => { const s = o.size; for (let i = 0; i < 26; i++) { const born = (i / 26) * 0.94, l = (ms - born * o.T) / 700; if (l < 0 || l >= 1) continue; const p = her(o, born), x = p.x + (hash(i) - 0.5) * s * 0.9, y = p.y + s * 0.12 + l * s * 0.5; if (i % 3 === 0) puff(g, x, y - l * s * 0.3, s * 0.12 * (1 + l), 0.8 * (1 - l)); else if (i % 3 === 1) heart(g, x, y, s * 0.08, SWEET[i % 5], 1 - l, sin(l * 6 + i)); else star(g, x, y, s * 0.17 * (1 - l), SWEET[i % 5], 1 - l); } }],
  bong: [900, (g, o, ms) => { // when she is down they fly away
    const s = o.size, age = ms - o.T * 0.93, e = o.pt(1); for (let i = 0; i < 12; i++) { const l = (ms - (i / 12) * o.T) / 600; if (l < 0 || l >= 1) continue; const p = her(o, i / 12); heart(g, p.x + (hash(i) - 0.5) * s * 0.6, p.y - s * (0.2 + hash(i + 2)) - l * s * 0.3, s * 0.08, SWEET[i % 5], 1 - l, sin(l * 5 + i) * 0.5); }
    if (age > 0) for (let i = 0; i < 5; i++) { const l = age / 960; if (l < 1) balloon(g, e.x + (i - 2) * s * (0.17 + 0.3 * l) + sin(ms * 0.006 + i) * s * 0.06, e.y - s * (1.25 + 0.2 * (i % 2)) - l * l * s * 2.4, s * 0.17, ['#ff6f9f', '#7fcdf7', '#ffb3d1', '#ffe08a', '#c8a6ff'][i], 1 - l * l, i % 2 === 0); }
  }],
  cuoi: [600, (g, o, ms) => { const s = o.size, m = leaps(o.len, 3); for (let k = 0; k <= m; k++) { const age = ms - (k / m) * o.T; if (age < 0 || age > 600) continue; const c = o.pt(k / m), l = age / 600; ring(g, c, s * (0.3 + 1.1 * out(l)), k % 2 ? o.q : o.p, 1 - l, 0.07); for (let i = 0; i < 10; i++) { const d = (i / 10) * TAU, r = s * (0.3 + 0.8 * out(l)); puff(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.42 - sin(l * PI) * s * 0.12, s * 0.13 * (1 - l * 0.4), 0.8 * (1 - l), i % 3 ? '#ffffff' : '#ffd0e4'); } } }],
  mu: [700, (g, o, ms) => { const s = o.size, T = o.T, a = o.pt(0), b = o.pt(1); for (const [t, c] of [[0, a], [0.4, a], [0.56, b], [0.95, b]]) { const l = (ms - t * T) / 520; if (l < 0 || l >= 1) continue; for (let i = 0; i < 9; i++) { const d = (i / 9) * TAU, r = s * (0.25 + 0.6 * out(l)); puff(g, c.x + cos(d) * r, c.y - s * 0.2 + sin(d) * r * 0.6, s * 0.16 * (1 - l * 0.5), 0.9 * (1 - l), i % 2 ? '#ffffff' : '#e6d2ff'); } } const c = { x: b.x, y: b.y - s * 0.5 }; confetti(g, c, s, ms - T * 0.7, 900, 5, 34); burst(g, c, s, ms - T * 0.7, 800, 11, 14); }],
};
// Called at the start of a move: line(k) and len as for hop.js, n: how many squares wide the board is, flat(p): the point as onScreen wants it
export function trail(way, { line, flat, len, n, T, x }) {
  const it = TRAILS[way]; if (!it) return;
  const rain = bow(line, n / 2);
  show({ out: rain.out, mid: n / 2, kind: way, way, smooth: true, line: (k) => flat(line(k)), len, n, n0: n, T, tail: it[0], x, draw(g, o, ms) {
    o.put = (p) => { const f = flat(p); return o.spot(f); }; o.arc = (k) => o.put(rain.at(k));
    it[1](g, { ...o, line }, ms);
  } });
}

/* ---------- What the buildings of Làng Thỏ Bông do to whoever pays: her nine ways once more, in earnest ---------- */
const shade = (g, c, r, a) => put(g, c.x, c.y, 0, r, r * 0.42, a, () => { g.fillStyle = 'rgba(60,20,50,.5)'; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); });
export const PUNISH = {
  dap: [1500, (g, o, ms) => { // the rabbit comes down on them, twice
    const s = o.size, c = o.c, H = s * 2.3, hits = [330, 880], gone = ms > 1180, l0 = ms < 330 ? clamp(ms / 330) : 1, mid = ms > 520 && ms < 880 ? sin(((ms - 520) / 360) * PI) : 0, y = gone ? ((ms - 1180) / 320) ** 2 * s * 4.4 : ms < 330 ? (1 - l0 * l0) * s * 4 : mid * s * 1.1, sit = hits.some((t) => ms >= t && ms < t + 190), q = hits.map((t) => (ms >= t ? max(0, 1 - (ms - t) / 200) : 0)).reduce((a, b) => max(a, b), 0);
    shade(g, c, s * (0.95 - 0.12 * min(4, y / s)), 0.8 * (1 - (gone ? (ms - 1180) / 320 : 0))); cell(g, 'dam', sit || (ms >= 330 && ms < 560) || (ms > 1010 && !gone) ? 1 : 0, c.x, c.y + s * 0.3 - y, H, { sx: 1 + 0.18 * q, sy: 1 - 0.2 * q });
    for (const t of hits) { const age = ms - t; if (age < 0) continue; ring(g, c, s * (0.6 + age * 0.0026), o.p, 1 - age / 560, 0.08); ring(g, c, s * (0.4 + age * 0.0019), '#ffffff', 1 - age / 480, 0.05); burst(g, { x: c.x, y: c.y - s * 0.1 }, s, age, 760, t, 16, 1.9); const l = age / 520; if (l < 1) for (let i = 0; i < 12; i++) { const d = (i / 12) * TAU, r = s * (0.6 + 1.1 * out(l)); puff(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.42, s * 0.18 * (1 - l * 0.4), 0.9 * (1 - l)); } }
  }],
  may: [1600, (g, o, ms) => { // she flies by, winks, and her heart hits them
    const s = o.size, c = o.c, come = out(ms / 430), go = ramp(ms, 1180, 1600), x = c.x + s * (1.25 + 2.6 * (1 - come) + 1.8 * go), y = c.y - s * (1.15 + 1.6 * (1 - come) + 2.4 * go) + sin(ms * 0.008) * s * 0.06, wink = ms > 430 && ms < 1180, hit = 860, l = ramp(ms, 560, hit), A = { x: x - s * 0.5, y: y - s * 0.5 }, B = { x: c.x, y: c.y - s * 0.45 };
    cell(g, 'luon', (wink ? 2 : 0) + (floor(ms / 90) % 2), x, y + s * 0.4, s * 1.5, { a: 1 - go, turn: -0.12 });
    if (ms > 480 && ms < hit) { const r = s * (0.12 + 0.4 * l), X = mix(A.x, B.x, l), Y = mix(A.y, B.y, l) - sin(l * PI) * s * 0.3; glow(g, X, Y, r * 2.2, o.p, 0.7); heart(g, X, Y, r, '#ff4f86', 1, sin(ms * 0.02) * 0.2); for (let i = 1; i < 5; i++) heart(g, mix(A.x, X, 1 - i * 0.16), mix(A.y, Y, 1 - i * 0.16), r * 0.3, SWEET[i % 2], 0.8 - i * 0.15); }
    const age = ms - hit; if (age > 0) { flash(g, B.x, B.y, s * 1.6, 0.85 * (1 - ramp(age, 0, 260))); heart(g, B.x, B.y, s * (0.55 + age * 0.0024), '#ff6f9f', 0.75 * (1 - age / 420)); ring(g, c, s * (0.4 + age * 0.0024), o.p, 1 - age / 600, 0.06); burst(g, B, s, age, 740, 7, 30, 2); }
  }],
  vay: [1650, (g, o, ms) => { // out of three burrows round them, each with a carrot to throw
    const s = o.size, c = o.c, B = [[-1.15, -0.28, 1], [1.15, -0.28, 0], [0, 0.72, 0]].map(([x, y, f], i) => ({ x: c.x + x * s, y: c.y + y * s, f, t: 80 + i * 130 }));
    for (const b of B) { const open = back((ms - b.t) / 220) * (1 - ramp(ms, 1380, 1600)), up = out((ms - b.t - 130) / 240) * (1 - ramp(ms, 1150, 1380)), h = s * 1.35, thrown = ms > 760; burrow(g, b.x, b.y, s * 0.62, open, false);
      if (up > 0) { g.save(); g.beginPath(); g.rect(b.x - s, b.y - s * 2, s * 2, s * 2.02); g.clip(); cell(g, 'do', thrown ? 2 : floor(ms / 130) % 2, b.x, b.y + h * (1.06 - 0.86 * up), h, { flip: !!b.f }); g.restore(); } burrow(g, b.x, b.y, s * 0.62, open, true);
      const l = clamp((ms - 740 - (b.t - 80) * 0.5) / 300), hit = ms - 1040 - (b.t - 80) * 0.5; if (l > 0 && l < 1) carrot(g, mix(b.x, c.x, l), mix(b.y - s * 0.8, c.y - s * 0.4, l) - sin(l * PI) * s * 0.7, s * 0.55, l * 13 * (b.f ? 1 : -1)); burst(g, { x: c.x, y: c.y - s * 0.4 }, s, hit, 560, b.t, 11, 1.5); if (hit > 0) flash(g, c.x, c.y - s * 0.4, s * 0.8, 0.7 * (1 - hit / 180)); }
  }],
  bay: [1700, (g, o, ms, T) => { // balloons that carry the money off, and burst one after another
    const s = o.size, c = o.c, n = 9; for (let i = 0; i < n; i++) { const pop = 1000 + i * 65, k = i - (n - 1) / 2, r = s * 0.3 * back((ms - i * 38) / 260), up = ramp(ms, 330, 1300) * s * 0.9, x = c.x + k * s * 0.27 + sin(ms * 0.005 + i) * s * 0.07, y = c.y - s * (1.35 + 0.42 * cos(k * 0.7) + 0.2 * (i % 2)) - up; if (ms < pop) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = max(1, s * 0.016); g.beginPath(); g.moveTo(c.x, c.y - s * 0.45 - up * 0.25); g.lineTo(x, y + r); g.stroke(); balloon(g, x, y, r, SWEET[i % 5], 1, i % 2 === 0); } else { const age = ms - pop; flash(g, x, y, s * 0.5, 0.8 * (1 - age / 120)); burst(g, { x, y }, s, age, T - pop, i * 9, 7, 0.9); } }
    ring(g, c, s * (0.4 + ms * 0.0012), o.q, 1 - ms / 760, 0.05);
  }],
  cau: [1500, (g, o, ms) => { // a rainbow comes down on them, and their coins roll away along it
    const s = o.size, c = o.c, l = out(ms / 420), off = ramp(ms, 1080, 1480), P = [], n = 26, X = (k) => ({ x: c.x - s * 2.9 + s * 2.9 * k, y: c.y - s * 0.32 - sin(k * PI * 0.5 + PI * 0.5) * s * 2.3 }); for (let i = floor(n * off); i <= n * l; i++) P.push(X(i / n)); bands(g, P, s * 0.75, 1);
    if (off < 1) puff(g, c.x - s * 2.9, c.y - s * 2.1, s * 0.5 * back(ms / 220), 1 - off); const age = ms - 400; if (age > 0) { puff(g, c.x - s * 0.2, c.y + s * 0.1, s * 0.6 * back(age / 200), 1 - ramp(ms, 1080, 1480)); puff(g, c.x + s * 0.35, c.y + s * 0.16, s * 0.42 * back(age / 260), 1 - ramp(ms, 1080, 1480)); flash(g, c.x, c.y - s * 0.4, s * 1.5, 0.8 * (1 - ramp(age, 0, 260))); ring(g, c, s * (0.5 + age * 0.0025), o.p, 1 - age / 600, 0.07); burst(g, { x: c.x, y: c.y - s * 0.4 }, s, age, 900, 3, 20, 1.9); }
    for (let i = 0; i < 9; i++) { const k = (ms - 560 - i * 55) / 480; if (k <= 0 || k >= 1) continue; const p = X(1 - k); put(g, p.x, p.y - s * 0.12, k * 9, 1, 1, 1, () => { g.fillStyle = '#c97a08'; g.beginPath(); g.arc(0, 0, s * 0.13, 0, TAU); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(0, 0, s * 0.105, 0, TAU); g.fill(); heart(g, 0, 0, s * 0.055, '#c97a08'); }); }
  }],
  mua: [1650, (g, o, ms, T) => { // sweets out of a pink cloud
    const s = o.size, c = o.c, a = ramp(ms, 0, 200) * (1 - ramp(ms, T * 0.82, T)), y = c.y - s * 2.35; for (let i = 0; i < 30; i++) { const l = (ms - 230 - i * 34) / 330, x = c.x + (((i * 0.618034) % 1) - 0.5) * s * 2.2; if (l <= 0) continue; if (l < 1) { const Y = mix(y + s * 0.2, c.y - s * 0.1, l * l); i % 3 === 0 ? carrot(g, x, Y, s * 0.3, 0.2) : heart(g, x, Y, s * 0.13, SWEET[i % 5], 1, 0.2); } else { const k = (l - 1) * 330 / 380; if (k < 1) { const d = x < c.x ? -1 : 1; heart(g, x + d * k * s * 0.4, c.y - s * 0.1 - sin(k * PI) * s * 0.35, s * 0.1, SWEET[i % 5], 1 - k, k * 5); } } }
    glow(g, c.x, y, s * 1.7, o.p, 0.45 * a); for (const [x, r] of [[-0.75, 0.55], [0.75, 0.55], [0, 0.85]]) puff(g, c.x + x * s, y + sin(ms * 0.012 + x) * s * 0.05, s * r, a, '#ffd9ea', '#ff9ac6'); ring(g, c, s * 1.1, o.p, 0.6 * a, 0.04);
  }],
  lua: [1500, (g, o, ms) => { // three carrots out of the sky, and the last is the largest
    const s = o.size, c = o.c; [[90, -0.5, 0.05, 0.9], [330, 0.5, 0.14, 0.9], [640, 0, 0, 1.7]].forEach(([t, dx, dy, z], i) => { const l = (ms - t) / 300, e = { x: c.x + dx * s, y: c.y + dy * s - s * 0.2 }; if (l <= 0) return; const v = i === 1 ? -1 : 1;
      if (l < 1) { const X = e.x + v * s * 2.3 * (1 - l), Y = e.y - s * 3.2 * (1 - l), turn = atan2(-3.2, v * 2.3) + PI / 2; for (let j = 1; j < 9; j++) puff(g, X + v * s * 0.17 * j * z, Y - s * 0.24 * j * z, s * 0.1 * z * (1 + j * 0.08), 0.85 - j * 0.09, j < 3 ? '#ffd27a' : '#ffffff', j < 3 ? '#ff8a5a' : '#ffe0ee'); carrot(g, X, Y, s * 0.72 * z, turn); }
      else { const age = (l - 1) * 300; flash(g, e.x, e.y, s * 1.3 * z, 0.9 * (1 - ramp(age, 0, 240))); ring(g, { x: e.x, y: e.y + s * 0.2 }, s * (0.3 + age * 0.0026) * z, i % 2 ? o.q : o.p, 1 - age / 560, 0.08); burst(g, e, s * z * 0.9, age, 720, i * 31, 10 + i * 8, 1.7); } });
  }],
  tim: [1500, (g, o, ms) => { // shut up in a heart that beats, until it bursts
    const s = o.size, c = { x: o.c.x, y: o.c.y - s * 0.5 }, end = 1080, age = ms - end, beat = 1 + 0.09 * max(0, sin(ms * 0.021)) ** 3, r = s * 0.98 * back(ms / 320) * beat; if (age < 0 && r > 1) { glow(g, c.x, c.y, r * 1.7, o.p, 0.5); heart(g, c.x, c.y, r, 'rgba(255,111,159,.42)'); put(g, c.x, c.y, 0, r, r, 1, () => { g.strokeStyle = '#ffffff'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(0, 0.92); g.bezierCurveTo(-1.35, 0, -1.05, -0.95, -0.5, -0.92); g.bezierCurveTo(-0.2, -0.9, -0.04, -0.7, 0, -0.5); g.bezierCurveTo(0.04, -0.7, 0.2, -0.9, 0.5, -0.92); g.bezierCurveTo(1.05, -0.95, 1.35, 0, 0, 0.92); g.stroke(); }); for (let i = 0; i < 8; i++) { const d = (i / 8) * TAU + ms * 0.003; heart(g, c.x + cos(d) * r * 1.35, c.y + sin(d) * r * 0.6, s * 0.12, SWEET[i % 5], 1, sin(ms * 0.01 + i) * 0.4); } }
    if (age >= 0) { flash(g, c.x, c.y, s * 1.8, 0.9 * (1 - ramp(age, 0, 240))); burst(g, c, s, age, 420, 41, 40, 2.4); ring(g, o.c, s * (0.6 + age * 0.004), o.p, 1 - age / 400, 0.07); }
  }],
  mu: [1700, (g, o, ms) => { // under the hat; it shakes, and the rabbit comes out of the top
    const s = o.size, c = o.c, hit = 300, l = clamp(ms / hit), fly = ramp(ms, 1080, 1700), age = ms - hit, shake = age > 60 && ms < 1080 ? sin(ms * 0.05) * 0.09 * ramp(ms, 380, 1000) : 0, y = c.y + s * 0.2 - (1 - l * l) * s * 3 - fly * s * 3; const pop = ms - 1080;
    if (pop > 0 && pop < 620) cell(g, 'do', floor(ms / 120) % 2, c.x, c.y + s * 0.25, s * 1.7 * back(pop / 200), { a: 1 - ramp(pop, 420, 620) }); put(g, c.x, y, shake + fly * 1.1, 1, 1, 1 - ramp(fly, 0.6, 1), () => { const im = file('mu'); if (!im) return; const w = s * 1.75, h = (w * im.naturalHeight) / im.naturalWidth; g.scale(1, -1); g.drawImage(im, -w / 2, 0, w, h); });
    if (age > 0) { ring(g, c, s * (0.6 + age * 0.0024), o.q, 1 - age / 520, 0.07); const k = age / 460; if (k < 1) for (let i = 0; i < 10; i++) { const d = (i / 10) * TAU, r = s * (0.7 + 0.8 * out(k)); puff(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.42, s * 0.16, 0.9 * (1 - k), '#ffffff', '#e6d2ff'); } } confetti(g, { x: c.x, y: c.y - s * 0.6 }, s, pop, 620, 3, 40); burst(g, { x: c.x, y: c.y - s * 0.6 }, s, pop, 600, 17, 20, 2);
  }],
};
// When one of them comes up
export function risen(g, o, ms, T) {
  const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.72, T), P = Array.from({ length: 31 }, (_, i) => { const d = PI * (1 - i / 30); return { x: c.x + cos(d) * s * 1.35, y: c.y + s * 0.15 - sin(d) * s * 1.9 }; }).slice(0, max(2, floor(31 * out(ms / 520)))); bands(g, P, s * 0.42, 0.9 * a);
  for (const t of [0, 220, 440]) if (ms > t) ring(g, c, s * (0.3 + (ms - t) * 0.0021), t === 220 ? o.q : o.p, 1 - (ms - t) / 720, 0.05); for (let i = 0; i < 12; i++) { const d = (i / 12) * TAU, r = s * 1.1; flower(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.46, s * 0.13 * back((ms - i * 40) / 240), i % 2 ? '#ffffff' : '#ffb3d1', a, ms * 0.002 + i); }
  for (let i = 0; i < 24; i++) { const l = (ms * 0.0008 + hash(i)) % 1; heart(g, c.x + (hash(i + 4) - 0.5) * s * 2.2, c.y - l * s * 2.6, s * (0.07 + 0.07 * hash(i + 7)), SWEET[i % 5], (1 - l) * a, sin(l * 6 + i) * 0.5); }
}

/* ---------- The steps of the set ---------- */
const FOOT = { 'vuon-tim': (g, o, ms) => { // a paw of the rabbit, and a flower and a heart come up out of it
  const s = o.size, c = o.c, a = 1 - ramp(ms, 700, 1140), z = back(ms / 200); glow(g, c.x, c.y, s * 0.55, o.p, 0.5 * a); put(g, c.x, c.y, 0, s * 0.2 * z, s * 0.12 * z, 0.95 * a, () => { g.fillStyle = '#ff9ac8'; g.beginPath(); g.ellipse(0, 0.25, 0.75, 0.62, 0, 0, TAU); for (const [x, y] of [[-0.85, -0.45], [-0.3, -0.85], [0.3, -0.85], [0.85, -0.45]]) { g.moveTo(x + 0.27, y); g.arc(x, y, 0.27, 0, TAU); } g.fill(); });
  for (let i = 0; i < 3; i++) flower(g, c.x + (i - 1) * s * 0.3, c.y - s * (0.05 + 0.03 * (i % 2)), s * 0.09 * back((ms - 60 - i * 50) / 200), i % 2 ? '#ffc6de' : '#ffffff', a, ms * 0.002 + i); const l = ms / 1000; if (l < 1) for (let i = 0; i < 3; i++) heart(g, c.x + (i - 1) * s * 0.22 + sin(l * 6 + i) * s * 0.05, c.y - s * (0.2 + l * (0.7 + 0.2 * i)), s * 0.09 * back(ms / 220), SWEET[(o.seq + i) % 5 | 0], 1 - l, sin(l * 5 + i) * 0.4);
} };
const fade = (ms, T) => ramp(ms, 0, 140) * (1 - ramp(ms, T * 0.76, T));
const STOP = {
  vuon: [1500, (g, o, ms, T) => { const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.76, T); glow(g, c.x, c.y, s * 1.7, '#a8f0a0', 0.5 * a); for (let k = 0; k < 3; k++) for (let i = 0; i < 6 + k * 5; i++) { const d = (i / (6 + k * 5)) * TAU + k * 0.4, r = s * (0.55 + 0.38 * k), z = back((ms - k * 130 - i * 14) / 240); if ((i + k) % 4 === 3) carrot(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.46 - s * 0.08 * z, s * 0.3 * z, 0, a); else flower(g, c.x + cos(d) * r, c.y + sin(d) * r * 0.46, s * 0.12 * z, ['#ffffff', '#ffb3d1', '#ffe9a0', '#d9c4ff'][(i + k) % 4], a, ms * 0.001 + i); } }],
  cong: [1450, (g, o, ms, T) => { const s = o.size, c = o.c, a = 1 - ramp(ms, T * 0.74, T), n = max(2, floor(31 * out(ms / 480))), P = Array.from({ length: 31 }, (_, i) => { const d = PI * (1 - i / 30); return { x: c.x + cos(d) * s * 1.3, y: c.y + s * 0.1 - sin(d) * s * 1.75 }; }).slice(0, n); bands(g, P, s * 0.42, a); for (const [e, t] of [[-1, 0], [1, 400]]) { puff(g, c.x + e * s * 1.14, c.y + s * 0.12, s * 0.42 * back((ms - t) / 220), a); } for (let i = 0; i < 16; i++) { const l = (ms * 0.0008 + hash(i)) % 1; star(g, c.x + (hash(i + 3) - 0.5) * s * 2.2, c.y - l * s * 2, s * 0.15 * (1 - l), SWEET[i % 5], a * (1 - l)); } }],
  xa: [1500, (g, o, ms, T) => { const s = o.size, c = o.c, a = fade(ms, T); for (let i = 0; i < 24; i++) { const l = (ms - i * 34) / 900; if (l <= 0 || l >= 1) continue; const x = c.x + (hash(i) - 0.5) * s * 2.2 + sin(l * 7 + i) * s * 0.12, y = c.y - l * s * 2.2; bubble(g, x, y, s * (0.09 + 0.15 * hash(i + 4)) * min(1, l * 5), a * (1 - l ** 4), i % 2 ? '#ffc6de' : '#bfeaff'); if (l > 0.93) star(g, x, y, s * 0.3, '#ffffff', 1); } }],
  vtim: [1500, (g, o, ms, T) => { const s = o.size, c = o.c, a = fade(ms, T), n = 14; glow(g, c.x, c.y, s * 1.5, o.p, 0.4 * a); for (let i = 0; i < n; i++) { const d = (i / n) * TAU + ms * 0.0035, r = s * 1.05 * out(ms / 380) * (1 + 0.7 * ramp(ms, T * 0.76, T)); heart(g, c.x + cos(d) * r, c.y - s * 0.35 + sin(d) * r * 0.46 - sin(ms * 0.006 + i) * s * 0.08, s * 0.15, SWEET[i % 5], a, sin(ms * 0.008 + i) * 0.35); } }],
  mua: [1600, (g, o, ms, T) => { const s = o.size, c = o.c, n = 5, a = fade(ms, T); ring(g, c, s * 1.2 * out(ms / 300), o.p, 0.8 * a, 0.04); Array.from({ length: n }, (_, i) => (i / n) * TAU + ms * 0.0024).sort((d, e) => sin(d) - sin(e)).forEach((d, i) => cell(g, 'do', floor(ms / 150 + i) % 2, c.x + cos(d) * s * 1.2, c.y + sin(d) * s * 0.5 - abs(sin(ms * 0.012 + i)) * s * 0.18, s * 0.95 * back((ms - i * 40) / 260), { a, flip: cos(d) < 0 })); }], // rabbits that dance round them
  phao: [1500, (g, o, ms) => { const s = o.size, c = o.c; [[0, -0.8, 1.7], [260, 0.85, 1.95], [520, 0, 2.45]].forEach(([t, x, y], k) => { const l = (ms - t) / 260, e = { x: c.x + x * s, y: c.y - y * s }; if (l <= 0) return; if (l < 1) { star(g, mix(c.x, e.x, l), mix(c.y, e.y, l), s * 0.26, SWEET[k], 1); return; } const age = (l - 1) * 260, u = age / 720; if (u >= 1) return; flash(g, e.x, e.y, s * 0.9, 0.8 * (1 - age / 200)); for (let i = 0; i < 26; i++) { const q = (i / 26) * TAU, X = 1.0 * sin(q) ** 3, Y = -(13 * cos(q) - 5 * cos(2 * q) - 2 * cos(3 * q) - cos(4 * q)) / 16, r = s * 0.75 * out(u); star(g, e.x + X * r, e.y + Y * r + u * u * s * 0.25, s * 0.17 * (1 - u * 0.6), i % 3 ? SWEET[k] : '#ffffff', 1 - u * u); } }); }], // fireworks that open as hearts
  keo: [1500, (g, o, ms) => { const s = o.size, c = o.c; for (let i = 0; i < 34; i++) { const l = (ms - i * 24) / 520; if (l <= 0) continue; const x = c.x + (((i * 0.618034) % 1) - 0.5) * s * 2.6, y0 = c.y + (((i * 0.7549) % 1) - 0.5) * s * 0.9, y = l < 1 ? y0 - (1 - l * l) * s * 2.8 : y0 - abs(sin(min(1, (l - 1) * 2) * PI)) * s * 0.16, a = 1 - ramp(ms, 1180, 1490); if (i % 4 === 0) put(g, x, y, i + l * 2, s * 0.13, s * 0.13, a, () => { g.fillStyle = SWEET[i % 5]; g.beginPath(); g.arc(0, 0, 0.62, 0, TAU); g.moveTo(0.55, 0); g.lineTo(1.25, -0.5); g.lineTo(1.25, 0.5); g.moveTo(-0.55, 0); g.lineTo(-1.25, -0.5); g.lineTo(-1.25, 0.5); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.16; g.beginPath(); g.arc(0, 0, 0.34, 0.4, 3.4); g.stroke(); }); else heart(g, x, y, s * 0.11, SWEET[i % 5], a, sin(i) * 0.5); } }],
  canh: [1450, (g, o, ms, T) => { const s = o.size, c = o.c, a = fade(ms, T); g.lineCap = 'round'; for (let i = 0; i < 44; i++) { const f = (ms * 0.0007 + hash(i)) % 1, d = ms * 0.008 + i * 2.1, r = s * (0.45 + 0.65 * f), x = c.x + cos(d) * r, y = c.y - f * s * 1.9 + sin(d) * r * 0.36; i % 3 ? put(g, x, y, d, s * 0.09, s * 0.055, a * (1 - f), () => { g.fillStyle = i % 2 ? '#ffb3d1' : '#ffe3ef'; g.beginPath(); g.ellipse(0, 0, 1, 1, 0, 0, TAU); g.fill(); }) : heart(g, x, y, s * 0.09, SWEET[i % 5], a * (1 - f), d); } for (let i = 0; i < 6; i++) { const f = i / 6, r = s * (0.45 + 0.6 * f), d = ms * 0.009 + i; g.strokeStyle = `rgba(255,255,255,${0.75 * a})`; g.lineWidth = s * 0.035; g.beginPath(); g.ellipse(c.x, c.y - f * s * 1.8, r, r * 0.36, 0, d, d + 1.7); g.stroke(); } }],
  nha: [1650, (g, o, ms, T) => { const s = o.size, c = o.c, a = fade(ms, T), y = c.y - s * 1.75; glow(g, c.x, y, s * 1.4, o.p, 0.45 * a); cell(g, 'may', 0, c.x + sin(ms * 0.003) * s * 0.2, y + s * 0.62 + sin(ms * 0.006) * s * 0.06, s * 1.35 * back(ms / 320), { a }); for (let i = 0; i < 26; i++) { const l = (ms - 180 - i * 40) / 620; if (l <= 0 || l >= 1) continue; const x = c.x + (((i * 0.618034) % 1) - 0.5) * s * 1.9; i % 3 ? heart(g, x, mix(y + s * 0.6, c.y, l), s * 0.1, SWEET[i % 5], a * (1 - l ** 3), sin(l * 6 + i) * 0.5) : star(g, x, mix(y + s * 0.6, c.y, l), s * 0.17, SWEET[i % 5], a * (1 - l)); } }], // the two on their cloud, and what they strew
};
export const STEPS = { FOOT, STOP };
export const NAMES = {
  step: loc({ vuon: 'Vườn hoa: hoa và cà rốt mọc quanh chân', cong: 'Cầu vồng: cổng cầu vồng dựng trên đầu', xa: 'Bong bóng: bong bóng xà phòng bay lên', vtim: 'Vòng tim: trái tim kẹo xoay quanh người', mua: 'Thỏ nhảy: năm chú thỏ nắm tay múa vòng', phao: 'Pháo hoa: pháo nổ thành hình trái tim', keo: 'Mưa kẹo: kẹo và tim rơi nảy tưng tưng', canh: 'Gió hoa: cánh hoa cuốn thành lốc', nha: 'Mây ghé thăm: Bé Mây và thỏ ngồi mây rải tim' }),
  house: loc({ dap: 'Thỏ dậm: thỏ bông từ trời nhảy xuống, dậm hai phát', may: 'Nháy mắt: Bé Mây bay tới, nháy mắt bắn trái tim', vay: 'Vây hang: ba hang thỏ mở ra, thỏ ném cà rốt', bay: 'Bóng bay: chùm bóng kéo tiền lên rồi nổ', cau: 'Cầu vồng: cầu vồng đổ xuống, xu lăn đi hết', mua: 'Mưa kẹo: đám mây hồng trút kẹo tim', lua: 'Tên lửa cà rốt: ba quả nối nhau lao xuống', tim: 'Nhốt tim: nhốt vào trái tim đập thình thịch rồi nổ', mu: 'Mũ ảo thuật: mũ úp xuống, thỏ chui ra' }),
};
