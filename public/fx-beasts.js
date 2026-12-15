// The big ones in the victory effects (fx-scenes.js): a dragon, a phoenix, wings, a galaxy. Each is an actor for the stage in
// fx-stage.js, put together from small painted pieces - scales, feathers, stars - that move on their own.
import { TAU, RAD, rnd, pick, lerp, clamp, ramp, inOut, mix, rgba, once, sheet, glow, cloud, art } from './fx-stage.js';

/* ---------- Painted parts ----------
 * The dragon and the phoenix are put together from pieces painted for us (public/art/fx/, loaded by the scene's needs). The
 * gold dragon's pieces make the ice dragon too, and the phoenix's the vermilion bird: only their colour is turned. When a
 * piece is missing (not loaded yet, or offline), the beast is drawn as before, from shapes. */
export const DRAGON_PARTS = ['fx-rong-dau', 'fx-rong-than', 'fx-rong-vuot', 'fx-rong-duoi'];
export const PHOENIX_PARTS = ['fx-phuong-long-dai', 'fx-phuong-long-ngan', 'fx-phuong-duoi', 'fx-phuong-dau', 'fx-phuong-than'];
export const TINTS = { gold: '', ice: 'hue-rotate(168deg) saturate(.75) brightness(1.2)', red: 'hue-rotate(-18deg) saturate(1.25)' };
const part = (name, tint = '') => {
  const src = art(name);
  if (!src?.width || !tint) return src?.width ? src : null;
  return once(`${name} ${tint}`, () => sheet(src.width, src.height, (g) => { g.filter = tint; g.drawImage(src, 0, 0); }));
};
const parts = (names, tint) => { const l = names.map((n) => part(n, TINTS[tint])); return l.every(Boolean) ? l : null; };
// An image laid along a bent line, like a ribbon: its rows (top to bottom) follow the points of the line, wide as w(q).
function ribbon(g, img, pts, w) {
  const n = pts.length - 1, sh = img.height / n;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i], [x2, y2] = pts[i + 1], l = Math.hypot(x2 - x, y2 - y) || 1, q = i / n, wide = w(q);
    g.save(); g.translate(x, y); g.rotate(Math.atan2(y2 - y, x2 - x) - Math.PI / 2);
    g.drawImage(img, 0, i * sh, img.width, sh + 1, -wide / 2, 0, wide, l * 1.15);
    g.restore();
  }
}

const path = (d) => once('path ' + d, () => new Path2D(d));
const across = (g, stops, x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };

/* ---------- The dragon ---------- */
export const ICE = { hi: '#f2fbff', main: '#9ad8ff', mid: '#3f8fe0', low: '#16408a', line: '#0a1a3a', belly: ['#ffffff', '#cdeeff', '#6aa8e0'], fin: ['#3a7aff', '#7ad4ff', '#e8fbff'], eye: '#7af0ff' };
const GOLD = { hi: '#fff3b0', main: '#ffc531', mid: '#e08a0e', low: '#8c3d06', line: '#4a1a04', belly: ['#fff6d8', '#f2c877', '#b86a1c'], fin: ['#ff3c1a', '#ff8a1f', '#ffe06a'], eye: '#ff3a1a' };
// One ring of the body, looking towards the head (+x): a row of scales pointing to the tail, and a plate of the belly. Rings
// are laid over each other from the tail on, so that only the points of the scales show.
const ringOf = (c, odd) => once(`ring ${c.main} ${odd}`, () => sheet(150, 220, (g, w, h) => {
  g.lineJoin = 'round';
  const scale = (x, y, r, k) => {
    const f = g.createRadialGradient(x + r * 0.5, y - r * 0.35, r * 0.1, x + r * 0.2, y, r * 1.5);
    f.addColorStop(0, mix(c.hi, c.main, k * 0.7)); f.addColorStop(0.45, mix(c.main, c.mid, k)); f.addColorStop(1, mix(c.mid, c.low, 0.35 + k * 0.6));
    g.beginPath(); g.moveTo(x + r * 1.6, y - r * 0.72); g.quadraticCurveTo(x, y - r, x - r * 0.95, y); g.quadraticCurveTo(x, y + r, x + r * 1.6, y + r * 0.72); g.closePath();
    g.fillStyle = f; g.fill(); g.strokeStyle = rgba(c.line, 0.85); g.lineWidth = 3; g.stroke();
    g.strokeStyle = rgba(c.hi, 0.8 - k * 0.6); g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - r * 0.55, y - r * 0.18); g.quadraticCurveTo(x + r * 0.2, y - r * 0.62, x + r, y - r * 0.5); g.stroke();
  };
  // the plate first, the scales over its edge
  g.fillStyle = across(g, c.belly, 0, h * 0.66, 0, h * 0.97); g.strokeStyle = rgba(c.line, 0.8); g.lineWidth = 3;
  g.beginPath(); g.moveTo(w * 0.95, h * 0.62); g.lineTo(30, h * 0.64); g.quadraticCurveTo(4, h * 0.8, 34, h * 0.96); g.quadraticCurveTo(w * 0.5, h * 0.995, w * 0.95, h * 0.94); g.closePath(); g.fill(); g.stroke();
  const n = 5, top = h * 0.06, room = h * 0.64;
  for (let i = n; i >= 0; i--) {
    const y = top + ((i + (odd ? 0.5 : 0)) / n) * room, k = Math.abs(y - h * 0.26) / (h * 0.6);
    if (y < h * 0.72) scale(48, y, 21, clamp(k * 1.5));
  }
}));
const finOf = (c) => once(`fin ${c.fin[0]}`, () => sheet(150, 150, (g) => {
  g.fillStyle = across(g, c.fin, 60, 150, 10, 10); g.strokeStyle = rgba(c.line, 0.55); g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(128, 150); g.bezierCurveTo(110, 96, 72, 52, 6, 8); g.bezierCurveTo(34, 52, 30, 70, 14, 88); g.bezierCurveTo(40, 92, 44, 116, 40, 150); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,240,170,.6)'; g.lineWidth = 3;
  for (const [a, b] of [[100, 24], [80, 22], [60, 34]]) { g.beginPath(); g.moveTo(a, 146); g.quadraticCurveTo(a - 18, 90, b, b + 14); g.stroke(); }
}));
// The head, looking right. The neck joins at 0,0. The lower jaw is a piece of its own, turning at (46, 14).
const HEAD = 'M-40-34C-24-50-2-58 20-57 30-72 54-76 66-60 78-58 84-50 92-45 108-42 118-42 128-46 134-60 156-62 163-48 171-45 174-34 170-25 166-14 152-10 138-11 122-5 106-5 92 0 78 6 66 14 52 14 36 20 24 34 4 38-14 42-30 40-44 36z';
const JAW = 'M36 8C52 16 72 20 92 17 112 15 126 10 140 7 148 6 152 14 147 21 134 38 106 46 80 42 58 39 42 30 34 20z';
const EAR = 'M8-50C-12-62-34-62-52-74-46-52-30-40-6-38z', BROW = 'M100-36C86-50 70-52 54-44 40-52 22-62 6-60 16-54 22-48 26-40 40-36 62-40 100-36z';
const headOf = (c) => once(`head ${c.main}`, () => sheet(560, 460, (g) => {
  g.translate(170, 270); g.scale(1.9, 1.9); g.lineJoin = g.lineCap = 'round';
  // horns, swept back like a stag's
  const horn = (d, w) => { for (const [k, col] of [[w + 3.4, c.line], [w, '#e8cf9a'], [w * 0.4, '#fffbe6']]) { g.strokeStyle = col; g.lineWidth = k; g.stroke(path(d)); } };
  for (const dx of [14, 0]) { g.save(); g.translate(dx, dx * -0.3); horn('M24-52C10-78-14-88-46-92', 7.5); horn('M-4-80C-6-94-2-104 4-112', 5); horn('M-24-88C-32-100-34-108-32-118', 4.4); horn('M-46-92C-58-94-66-100-72-108', 4); g.restore(); }
  g.fillStyle = across(g, [c.mid, c.hi], -40, -60, 10, -40); g.strokeStyle = c.line; g.lineWidth = 2.6; g.fill(path(EAR)); g.stroke(path(EAR));
  // skull
  const f = g.createLinearGradient(20, -72, 50, 46);
  f.addColorStop(0, c.hi); f.addColorStop(0.3, c.main); f.addColorStop(0.68, c.mid); f.addColorStop(1, c.low);
  g.fillStyle = f; g.lineWidth = 3.4; g.fill(path(HEAD)); g.stroke(path(HEAD));
  g.save(); g.clip(path(HEAD));
  // scales of the cheek, the ridges of the nose, shade under the brow
  g.lineWidth = 1.7; g.strokeStyle = rgba(c.low, 0.75);
  for (let y = -40; y < 44; y += 11) for (let x = -46; x < 40 - y * 0.2; x += 14) { g.beginPath(); g.arc(x + ((y / 11) & 1) * 7, y, 8, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); }
  g.strokeStyle = rgba(c.low, 0.6); for (const x of [96, 106, 116]) { g.beginPath(); g.moveTo(x, -44); g.quadraticCurveTo(x - 6, -32, x - 2, -20); g.stroke(); }
  g.fillStyle = rgba(c.low, 0.55); g.fill(path('M48-30C62-44 86-40 98-24 84-12 60-10 48-30z'));
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(path('M26-52C40-62 56-64 64-54 50-56 38-52 28-46zM130-50C138-57 152-56 158-47 148-50 138-48 130-44z'));
  g.restore();
  // brow, like a flame
  g.fillStyle = across(g, [c.fin[0], c.fin[2]], 90, -40, 10, -80); g.lineWidth = 2.4; g.strokeStyle = c.line; g.fill(path(BROW)); g.stroke(path(BROW));
  // eye
  g.fillStyle = '#2a0600'; g.beginPath(); g.ellipse(72, -27, 15, 9.5, 0.2, 0, TAU); g.fill();
  const e = g.createRadialGradient(74, -28, 1, 74, -28, 12); e.addColorStop(0, '#fffbd0'); e.addColorStop(0.45, '#ffd23c'); e.addColorStop(1, c.eye);
  g.fillStyle = e; g.beginPath(); g.ellipse(73, -27, 11.5, 8, 0.2, 0, TAU); g.fill();
  g.fillStyle = '#1a0500'; g.beginPath(); g.ellipse(76, -27, 2.6, 7.2, 0.1, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(71, -30.5, 2.2, 0, TAU); g.fill();
  // nostril and teeth
  g.fillStyle = '#3a0c02'; g.beginPath(); g.ellipse(153, -34, 6.5, 4.4, -0.5, 0, TAU); g.fill();
  g.fillStyle = '#fffdf0'; g.strokeStyle = rgba(c.line, 0.7); g.lineWidth = 1.3;
  for (const [x, l, y] of [[158, 13, -13], [146, 24, -11], [130, 12, -8], [117, 13, -5], [104, 12, -3], [91, 10, 1], [79, 9, 6]]) { const t = `M${x - 5} ${y}L${x - 1.5} ${y + l}L${x + 4} ${y - 1}z`; g.fill(path(t)); g.stroke(path(t)); }
}));
const jawOf = (c) => once(`jaw ${c.main}`, () => sheet(400, 200, (g) => {
  g.translate(20, 60); g.scale(1.9, 1.9); g.lineJoin = 'round';
  g.fillStyle = '#5a0a06'; g.fill(path('M38 4C70 14 110 12 142 4L140 16C110 26 70 28 40 18z'));
  g.fillStyle = across(g, ['#ff8a7a', '#c81e1e'], 60, 0, 130, 16); g.fill(path('M48 10C74 4 104 14 134-2 128 14 96 22 50 18z'));
  g.fillStyle = '#fffdf0'; for (const [x, l] of [[138, 19], [124, 11], [112, 11], [100, 10], [88, 9]]) g.fill(path(`M${x - 5} 14L${x} ${14 - l}L${x + 4} 14z`));
  g.fillStyle = across(g, [c.main, c.mid, c.low], 60, 8, 70, 44); g.strokeStyle = c.line; g.lineWidth = 3.2; g.fill(path(JAW)); g.stroke(path(JAW));
}));

export class Dragon {
  // at: the way it goes, [x, y] in pixels. plan: [[time, which point of it, 2.5 being halfway from the third to the fourth]...]
  // for the head. roar: from when to when.
  // paint: which colour of the painted pieces to use (TINTS), or nothing for shapes only.
  constructor(s, { at, plan, wide, long, c = GOLD, roar = [0, 0], paint }) {
    Object.assign(this, { z: 3, c, wide, long, plan, roar, t: 0, paint });
    const P = [];
    for (let i = 0; i < at.length - 1; i++) {
      const [a, b, d, e] = [at[Math.max(0, i - 1)], at[i], at[i + 1], at[Math.min(at.length - 1, i + 2)]];
      for (let k = 0; k < 60; k++) {
        const u = k / 60, f = (n) => 0.5 * (2 * b[n] + (d[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * u * u + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * u ** 3);
        P.push([f(0), f(1)]);
      }
    }
    // the same way again in even steps
    this.gap = 5;
    this.way = [P[0]];
    const far = [0]; // how far along each sixtieth of the way between two points is
    for (let [x, y] = P[0], i = 1; i < P.length; ) {
      const dx = P[i][0] - x, dy = P[i][1] - y, d = Math.hypot(dx, dy);
      if (d < this.gap) { far[i] = this.way.length * this.gap; i++; continue; }
      x += (dx / d) * this.gap; y += (dy / d) * this.gap;
      this.way.push([x, y]);
    }
    this.plan = plan.map(([t, p]) => [t, far[Math.min(far.length - 1, Math.round(p * 60))]]);
    this.strands = Array.from({ length: 13 }, (_, i) => ({ a: lerp(-0.95, 0.9, i / 12), l: rnd(0.8, 1.25), p: rnd(0, TAU) }));
  }
  step(dt, s) {
    this.t = s.t;
    const i = this.plan.findIndex(([t]) => t > s.t), b = i < 0 ? this.plan.at(-1) : this.plan[i], a = i < 0 ? b : this.plan[Math.max(0, i - 1)], k = a === b ? 1 : ramp(s.t, a[0], b[0]);
    this.head = lerp(a[1], b[1], inOut(k) * 0.6 + k * 0.4);
    const open = ramp(s.t, this.roar[0], this.roar[0] + 0.25) * (1 - ramp(s.t, this.roar[1], this.roar[1] + 0.3));
    this.open = 0.12 + 0.06 * Math.sin(s.t * 5) + open * 0.5;
    this.parts = this.paint ? parts(DRAGON_PARTS, this.paint) : null;
    const [hx, hy, ha] = this.spot(this.head), z = this.parts ? this.wide * 3.4 : (this.wide / 62) * 150;
    this.mouth = [hx + Math.cos(ha) * z, hy + Math.sin(ha) * z, ha];
    // Gold dust comes off all along the body.
    for (let n = 0; n < 2; n++) if (Math.random() < 0.8 * s.q) {
      const [x, y] = this.spot(this.head - rnd(0, this.long)), w = this.wide * 0.5;
      s.light.emit({ x: x + rnd(-w, w), y: y + rnd(-w, w), vx: rnd(-20, 20), vy: rnd(-10, 40), life: rnd(0.6, 1.5), size: rnd(0.8, 2.1), color: pick([this.c.main, this.c.hi]), g: 30, twinkle: 9 });
    }
  }
  // Where the body is at this point of the way: x, y and the direction; it sways as it goes.
  spot(d) {
    const n = this.way.length - 1, get = (j) => {
      if (j >= 0 && j <= n) { const a = this.way[Math.floor(j)], b = this.way[Math.min(n, Math.floor(j) + 1)], k = j % 1; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
      const e = j < 0 ? 0 : n, p = this.way[e], q = this.way[j < 0 ? 1 : n - 1], far = Math.abs(j - e);
      return [p[0] + (p[0] - q[0]) * far, p[1] + (p[1] - q[1]) * far];
    };
    const [x, y] = get(d / this.gap), [x2, y2] = get(d / this.gap + 3), l = Math.hypot(x2 - x, y2 - y) || 1, tx = (x2 - x) / l, ty = (y2 - y) / l;
    const o = Math.sin(d / (this.wide * 1.9) - this.t * 5) * this.wide * 0.3 * clamp((this.head - d) / (this.wide * 3));
    return [x + ty * o, y - tx * o, Math.atan2(ty, tx)];
  }
  girth(k) { return this.wide * (k < 0.55 ? 0.1 + 0.9 * Math.sin((k / 0.55) * Math.PI * 0.5) ** 0.9 : k < 0.84 ? 1 : lerp(1, 0.74, (k - 0.84) / 0.16)); }
  leg(g, x, y, a, swing, far) {
    const { c, wide } = this, u = wide / 60;
    g.save(); g.translate(x, y); g.rotate(a); g.translate(0, wide * 0.3); g.rotate(swing); g.lineJoin = g.lineCap = 'round';
    const limb = (d, k) => { for (const [w, col] of [[(k + 6) * u, c.line], [k * u, far ? c.mid : c.main], [k * 0.3 * u, far ? c.main : c.hi]]) { g.lineWidth = w; g.strokeStyle = col; g.stroke(d); } };
    const one = new Path2D(), two = new Path2D();
    one.moveTo(0, 0); one.quadraticCurveTo(-30 * u, 18 * u, -26 * u, 46 * u); two.moveTo(-26 * u, 46 * u); two.quadraticCurveTo(-8 * u, 62 * u, 16 * u, 60 * u);
    limb(one, 24); limb(two, 16);
    g.translate(18 * u, 60 * u); g.fillStyle = '#fff8e0'; g.strokeStyle = c.line; g.lineWidth = 2 * u;
    for (const q of [-0.75, -0.25, 0.25, 0.8]) { g.save(); g.rotate(q); g.beginPath(); g.moveTo(0, -6 * u); g.quadraticCurveTo(24 * u, -8 * u, 34 * u, 8 * u); g.quadraticCurveTo(16 * u, 2 * u, 0, 6 * u); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    g.restore();
  }
  draw(g, s) {
    if (this.parts) return this.drawPainted(g, s);
    const { c, wide, long, head, t } = this, seen = (x, y, r) => x > -r && x < s.W + r && y > -r && y < s.H + r, step = wide * 0.235;
    // light under it
    g.globalCompositeOperation = 'lighter';
    for (let d = head - long * 0.95; d < head; d += wide * 1.1) { const [x, y] = this.spot(d); if (seen(x, y, wide * 3)) s.glow(x, y, wide * 2.1, c.mid, 0.28, false); }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    const rows = [ringOf(c, 0), ringOf(c, 1)], fin = finOf(c), n = Math.floor(long / step);
    for (let i = 0; i <= n; i++) {
      const d = head - long + i * step, k = i / n, w = this.girth(k), [x, y, a] = this.spot(d);
      if (!seen(x, y, wide * 2)) continue;
      const here = (q) => Math.abs(k - q) < 0.5 / n;
      if (here(0.4) || here(0.74)) this.leg(g, x, y, a, -0.5 + Math.sin(t * 4 + k * 9) * 0.35, true);
      g.save(); g.translate(x, y); g.rotate(a);
      if (i % 3 === 0 && k < 0.97) { const f = w * (0.8 + 0.2 * Math.sin(t * 7 - i * 0.5)) * (k < 0.1 ? 1.7 : 1); g.drawImage(fin, -f * 0.62, -w * 0.4 - f * 0.86, f, f); }
      g.drawImage(rows[i & 1], -w * 0.34, -w * 0.53, w * 0.72, w * 1.06);
      g.restore();
      if (here(0.43) || here(0.77)) this.leg(g, x, y, a, 0.15 + Math.sin(t * 4 + k * 9 + 2) * 0.4, false);
    }
    const [x, y, a] = this.spot(head), z = wide / 62;
    if (!seen(x, y, wide * 5)) return;
    g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 3) * 0.05); g.scale(z, z); g.lineCap = 'round';
    // mane
    for (const m of this.strands) {
      const l = 118 * m.l, w = Math.sin(t * 6 + m.p) * 16, q = m.a * 46, d = new Path2D();
      d.moveTo(6, q * 0.75 - 9); d.bezierCurveTo(-40, q * 1.2 + w, -80, q * 1.6 - w, -l, q * 2 + w * 1.5); d.bezierCurveTo(-84, q * 1.6 - w + 14, -40, q * 1.2 + w + 18, 6, q * 0.75 + 10); d.closePath();
      g.fillStyle = across(g, c.fin, 0, 0, -l, 0); g.fill(d); g.strokeStyle = rgba(c.line, 0.35); g.lineWidth = 1.5; g.stroke(d);
    }
    g.save(); g.translate(46, 14); g.rotate(this.open); g.translate(-46, -14); g.drawImage(jawOf(c), -20 / 1.9, -60 / 1.9, 400 / 1.9, 200 / 1.9); g.restore();
    g.drawImage(headOf(c), -170 / 1.9, -270 / 1.9, 560 / 1.9, 460 / 1.9);
    // whiskers and beard
    for (const [sx, sy, l, p, w] of [[156, -30, 210, 0, 4.6], [150, -22, 170, 2, 3.6], [80, 40, 90, 1, 5], [66, 38, 76, 2.4, 4.6], [94, 40, 70, 3.3, 4]]) {
      const v = Math.sin(t * 4.5 + p) * 26, d = new Path2D(), up = sy < 0 ? -1 : 1;
      d.moveTo(sx, sy); d.bezierCurveTo(sx + (up < 0 ? 46 : -10), sy + up * 50 + v, sx - l * 0.4, sy + up * 64 - v, sx - l, sy + up * 34 + v * 1.4);
      g.strokeStyle = rgba(c.line, 0.6); g.lineWidth = w + 2.4; g.stroke(d); g.strokeStyle = up < 0 ? c.hi : c.fin[1]; g.lineWidth = w; g.stroke(d);
    }
    g.globalCompositeOperation = 'lighter';
    s.glow(74, -28, 34 + 8 * Math.sin(t * 9), c.eye, 0.85);
    g.restore();
  }
  // With the painted pieces: the body is the painted strip of scales laid along the way, a slice at a time, so it bends
  // and ripples as the shapes did; the head, claws and tail are pictures; the whiskers still wave, drawn as lines.
  drawPainted(g, s) {
    const { c, wide, long, head, t } = this, [HEAD, BODY, CLAW, TAIL] = this.parts, seen = (x, y, r) => x > -r && x < s.W + r && y > -r && y < s.H + r;
    g.globalCompositeOperation = 'lighter';
    for (let d = head - long * 0.95; d < head; d += wide * 1.1) { const [x, y] = this.spot(d); if (seen(x, y, wide * 3)) s.glow(x, y, wide * 2.2, c.mid, 0.3, false); }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    // the strip: its fins and scales (rows 9% to 70%), not the belly, which looks like a ladder from so far
    const step = wide * 0.3, n = Math.floor(long / step), top = BODY.height * 0.09, tall = BODY.height * 0.61, per = (BODY.width / tall) * wide * 1.3; // per: one round of the strip on screen
    const claw = (x, y, a, swing, far) => { const z = wide * 1.5; g.save(); g.translate(x, y); g.rotate(a); g.translate(0, wide * 0.25); g.rotate(swing); if (far) g.globalAlpha = 0.8; g.drawImage(CLAW, -z * 0.12, -z * 0.12, z, z); g.restore(); };
    // the tail: its tuft at the very end, pointing back
    { const [x, y, a] = this.spot(head - long), w = this.girth(0.03) * 2.6; if (seen(x, y, wide * 4)) { g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 4) * 0.15); g.drawImage(TAIL, -w * 2, -w / 2, w * 2, w); g.restore(); } }
    for (let i = 0; i <= n; i++) {
      const d = head - long + i * step, k = i / n, w = this.girth(k), [x, y, a] = this.spot(d);
      if (!seen(x, y, wide * 2)) continue;
      const here = (q) => Math.abs(k - q) < 0.5 / n;
      if (here(0.4) || here(0.74)) claw(x, y, a, -0.5 + Math.sin(t * 4 + k * 9) * 0.35, true);
      // which part of the strip: it runs with the body, so the scales do not slide along it
      const u = (((head - d) % per) + per) % per, sx = (u / per) * BODY.width, sw = (step * 1.35 / per) * BODY.width, h = w * 1.3;
      g.save(); g.translate(x, y); g.rotate(a);
      g.drawImage(BODY, Math.min(sx, BODY.width - sw), top, sw, tall, -step * 0.68, -h / 2, step * 1.35, h);
      g.restore();
      if (here(0.43) || here(0.77)) claw(x, y, a, 0.15 + Math.sin(t * 4 + k * 9 + 2) * 0.4, false);
    }
    const [x, y, a] = this.spot(head);
    if (!seen(x, y, wide * 6)) return;
    // the painted head: its neck at 6% across and 54% down, the eye at 62%, 40%, the snout at 86%
    const W = wide * 4.6 * (1 + this.open * 0.12), H = (W * HEAD.height) / HEAD.width, X0 = -W * 0.07, Y0 = -H * 0.54;
    g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 3) * 0.05);
    g.drawImage(HEAD, X0, Y0, W, H);
    // whiskers from the snout, waving back
    g.lineCap = 'round';
    for (const [sx, sy, l, p, wd] of [[0.8, 0.42, 2.6, 0, 0.06], [0.78, 0.46, 2.1, 2, 0.05], [0.7, 0.62, 1.3, 1, 0.07]]) {
      const v = Math.sin(t * 4.5 + p) * wide * 0.45, d = new Path2D(), X = X0 + sx * W, Y = Y0 + sy * H, L = l * wide;
      d.moveTo(X, Y); d.bezierCurveTo(X - L * 0.2, Y - wide * 0.6 + v, X - L * 0.6, Y + wide * 0.3 - v, X - L, Y + wide * 0.2 + v * 1.4);
      g.strokeStyle = rgba(c.line, 0.5); g.lineWidth = wide * (wd + 0.03); g.stroke(d); g.strokeStyle = c.hi; g.lineWidth = wide * wd; g.stroke(d);
    }
    g.globalCompositeOperation = 'lighter';
    s.glow(X0 + W * 0.62, Y0 + H * 0.4, wide * (0.45 + 0.1 * Math.sin(t * 9)), c.eye, 0.8);
    g.restore();
  }
}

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
// feathers as in feather(), or imgs: painted long, short and cover feathers. tips: an array that gets the ends of the long feathers.
export function wing(g, { up, open, size, skins, t = 0, tips, imgs }) {
  const u = (up + 1) / 2, [A, B, C] = [lerp(8, -60, u), lerp(26, -36, u), lerp(52, -14, u)].map((a) => a * RAD), L = [0.27, 0.34, 0.3].map((l) => l * size * lerp(0.45, 1, open));
  const E = [Math.cos(A) * L[0], Math.sin(A) * L[0]], K = [E[0] + Math.cos(B) * L[1], E[1] + Math.sin(B) * L[1]], Z = [K[0] + Math.cos(C) * L[2], K[1] + Math.sin(C) * L[2]];
  const [long, short, cover] = imgs || skins.map((x) => feather(x)), fan = lerp(0.25, 1, open), list = [], between = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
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
  if (imgs) return; // painted feathers hide the arm well enough
  // the arm itself
  g.lineCap = g.lineJoin = 'round';
  const arm = new Path2D(); arm.moveTo(0, 0); arm.quadraticCurveTo(E[0], E[1], (E[0] + K[0]) / 2, (E[1] + K[1]) / 2); arm.quadraticCurveTo(K[0], K[1], Z[0], Z[1]);
  g.strokeStyle = skins[2][1]; g.lineWidth = size * 0.05; g.stroke(arm); g.strokeStyle = skins[2][0]; g.lineWidth = size * 0.022; g.stroke(arm);
}

const FLAME = [['#fff2b0', '#ff9a1e', '#d8180a'], ['#ffe68a', '#ff7414', '#a80e0a'], ['#fffbe0', '#ffcf4a', '#ff6a12']];
export class Phoenix {
  // plan: (t) => { x, y, up, open }
  // paint: which colour of the painted pieces to use (TINTS), or nothing for shapes only.
  constructor(s, { x, y, size, plan, paint }) { Object.assign(this, { z: 3, x, y, size, plan, paint, open: 0, up: -1, tips: [], vy: 0, tails: Array.from({ length: 9 }, (_, i) => ({ a: lerp(-0.62, 0.62, i / 8), l: 1 - Math.abs(i - 4) * 0.085, p: rnd(0, TAU) })) }); }
  step(dt, s) {
    const p = this.plan(s.t);
    this.parts = this.paint ? parts(PHOENIX_PARTS, this.paint) : null;
    this.vy = lerp(this.vy, (p.y - this.y) / Math.max(dt, 0.001), 0.15);
    Object.assign(this, p);
    for (const [x, y] of this.tips) if (Math.random() < 0.5 * s.q * p.open) s.light.emit({ x, y, vx: rnd(-50, 50), vy: rnd(10, 110), life: rnd(0.7, 1.7), size: rnd(1.1, 3), color: pick(['#ffd23c', '#ff8a1f', '#ff5a14']), to: '#8c1206', g: -30, wind: 260 });
  }
  draw(g, s) {
    const { x, y, size, up, open } = this, { t } = s, k = size / 100;
    this.tips = [];
    g.globalCompositeOperation = 'lighter';
    s.glow(x, y, size * 1.5, '#ff5a14', 0.5 * open, false); s.glow(x, y - size * 0.1, size * 0.7, '#ffb52e', 0.5 * open);
    g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(x, y); g.globalAlpha = clamp(open * 3);
    // the long tail, each feather a ribbon with an eye at its end
    for (const f of this.tails) {
      const len = size * 1.25 * f.l * open, n = 24, L = [], R = [], at = (q) => [Math.sin(f.a) * len * q + Math.sin(t * 3.4 + f.p - q * 4.6) * size * 0.11 * q, size * 0.2 + Math.cos(f.a) * len * q + this.vy * -0.1 * q * q];
      for (let i = 0; i <= n; i++) { const q = i / n, [px, py] = at(q), [nx, ny] = at(q + 0.02), l = Math.hypot(nx - px, ny - py) || 1, w = size * (0.035 * (1 - q) + 0.012 + 0.012 * Math.sin(q * 26 - t * 8)); L.push([px + ((ny - py) / l) * w, py - ((nx - px) / l) * w]); R.push([px - ((ny - py) / l) * w, py + ((nx - px) / l) * w]); }
      const [ex, ey] = at(1), [bx, by] = at(0.9), a = Math.atan2(ey - by, ex - bx);
      if (this.parts) ribbon(g, this.parts[2], Array.from({ length: n + 1 }, (_, i) => at(i / n)), (q) => size * (0.16 - 0.06 * q));
      else {
        g.fillStyle = across(g, ['#fff0a0', '#ffa51f', '#f03c0c', '#b0120a'], 0, 0, Math.sin(f.a) * len, len); g.beginPath(); for (const p of [...L, ...R.reverse()]) g.lineTo(p[0], p[1]); g.fill();
        for (const o of [-0.5, 0.5, 0]) lay(g, feather(o ? FLAME[1] : FLAME[0]), bx, by, a + o, size * (o ? 0.2 : 0.3), size * 0.1);
      }
      g.globalCompositeOperation = 'lighter'; s.glow(ex, ey, size * 0.1, '#ffd23c', 0.9 * open); g.globalCompositeOperation = 'source-over'; g.globalAlpha = clamp(open * 3);
    }
    for (const side of [-1, 1]) {
      const tips = [];
      g.save(); g.scale(side, 1); g.translate(size * 0.07, -size * 0.1);
      wing(g, { up: up + Math.sin(t * 2) * 0.03, open, size, skins: FLAME, t, tips, imgs: this.parts && [this.parts[0], this.parts[1], this.parts[1]] });
      g.restore();
      for (const [a, b] of tips) this.tips.push([x + side * (a + size * 0.07), y + b - size * 0.1]);
    }
    // body, neck and head
    if (this.parts) {
      const [, , , HEAD, BODY] = this.parts, sway = Math.sin(t * 2.2) * size * 0.02, bw = size * 0.4, hw = size * 0.46;
      g.drawImage(BODY, -bw / 2, -size * 0.26, bw, (bw * BODY.height) / BODY.width);
      g.translate(sway, -size * 0.2); g.rotate(Math.sin(t * 1.7) * 0.06);
      g.drawImage(HEAD, -hw / 2, -hw * 0.98, hw, (hw * HEAD.height) / HEAD.width);
      g.restore();
      g.globalCompositeOperation = 'lighter'; s.glow(x, y - size * 0.06, size * 0.4, '#ff7a14', 0.3 * open, false);
      return;
    }
    g.scale(k, k); g.lineJoin = g.lineCap = 'round';
    const sway = Math.sin(t * 2.2) * 2, neck = new Path2D(`M-8.5-12C-9-20-8-24 ${-5 + sway}-33L${6.5 + sway}-32C6.5-24 8.5-18 8.5-12z`);
    g.fillStyle = across(g, ['#ffd75e', '#ff9a1e', '#f0500c', '#a8120a'], 0, -36, 0, 34); g.fill(neck); g.fill(path('M0-22C12-20 15-2 9 14 6 24 2 30 0 34-2 30-6 24-9 14-15-2-12-20 0-22z'));
    for (let r = 0; r < 12; r++) { const v = 1 - r / 11, wide = r < 5 ? 2.1 + r * 0.35 : 3.5 - (r - 5) * 0.28; for (let i = -2; i <= 2; i++) lay(g, feather(FLAME[r < 4 ? 0 : 1]), i * wide + (r & 1) * wide * 0.5 - wide * 0.25 + sway * v * 0.6, -31 + r * 4.9, Math.PI / 2 + i * 0.14, 11, 5.4); }
    g.translate(1 + sway, -36);
    for (let i = 0; i < 7; i++) lay(g, feather(FLAME[i & 1 ? 1 : 0]), -2, -3, (-162 + i * 14 + Math.sin(t * 5 + i) * 5) * RAD, 27 - Math.abs(i - 3) * 3, 6);
    g.fillStyle = across(g, ['#fffbe0', '#ffb52e', '#ff6a12'], -4, -8, 4, 8); g.beginPath(); g.ellipse(1, 0, 7.4, 6.6, 0.1, 0, TAU); g.fill();
    g.fillStyle = across(g, ['#fff3b8', '#d8860a'], 7, -3, 16, 4); g.beginPath(); g.moveTo(6.6, -3); g.quadraticCurveTo(14, -3, 17, 4.4); g.quadraticCurveTo(11, 2.6, 7, 3.6); g.fill();
    g.fillStyle = '#3a0600'; g.beginPath(); g.ellipse(3.6, -1.2, 1.9, 1.5, 0.2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(4.2, -1.7, 0.6, 0, TAU); g.fill();
    g.restore();
    // its own light over everything
    g.globalCompositeOperation = 'lighter'; s.glow(x, y - size * 0.06, size * 0.4, '#ff7a14', 0.3 * open, false);
  }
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
