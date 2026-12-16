// The victory effects won by checking in day after day (streak.js), never sold: a spark caught at three days, seven
// candles lit one a day at seven, a ring of fourteen flames at fourteen, and at thirty the moon going through its month
// to full. What a scene is: see fx-scenes.js, which adds these to the others. All drawn here, by hand.
import { TAU, rnd, pick, lerp, clamp, ramp, out, inOut, back, rgba, once, sheet, actors, Fire } from './fx-stage.js';
import { night, while_, stars, twinkles } from './fx-scenes-small.js';
import { lanterns } from './fx-things.js';

const { flash, shock, rays, mist } = actors;
// The colours of a flame from its heart to its edge.
const HOT = ['#fffbe8', '#ffd25a', '#ff8a1f', '#d8300a'], BLUE = ['#ffffff', '#c8f0ff', '#58b4ff', '#2a4cff'], GOLD = ['#fffdf0', '#ffe9a0', '#ffc24a', '#d88a12'];

// One tongue of fire standing on (x, y), w wide and h high, alive by itself (p: its own phase). k: how much of it.
function flame(g, s, x, y, w, h, p, k = 1, c = HOT) {
  if (k <= 0.01 || h < 1) return;
  const t = s.t, sway = Math.sin(t * 7 + p) * w * 0.28 + Math.sin(t * 13.3 + p * 2) * w * 0.12, hh = h * (1 + 0.09 * Math.sin(t * 11 + p) + 0.05 * Math.sin(t * 23 + p));
  g.globalCompositeOperation = 'lighter';
  s.glow(x, y - hh * 0.3, Math.max(w * 1.4, hh * 0.9), c[2], 0.32 * k, false);
  for (const [sc, a, b, al] of [[1, c[2], c[3], 0.7], [0.7, c[1], c[2], 0.85], [0.4, c[0], c[1], 1]]) {
    const ww = w * sc, H = hh * sc ** 0.75, tip = sway * (1.2 - sc * 0.4), f = g.createLinearGradient(x, y, x + tip, y - H);
    f.addColorStop(0, rgba(a, al)), f.addColorStop(0.55, rgba(b, al * 0.75)), f.addColorStop(1, rgba(b, 0));
    g.globalAlpha = k;
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(x - ww / 2, y);
    g.bezierCurveTo(x - ww * 0.75, y - H * 0.42, x + tip * 0.4 - ww * 0.22, y - H * 0.72, x + tip, y - H);
    g.bezierCurveTo(x + tip * 0.45 + ww * 0.28, y - H * 0.66, x + ww * 0.75, y - H * 0.4, x + ww / 2, y);
    g.quadraticCurveTo(x, y + ww * 0.4, x - ww / 2, y);
    g.fill();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
// Sparks thrown up out of a flame.
const embers = (s, x, y, n, v, colors = ['#ffd25a', '#ff8a1f', '#fff3c4']) => { for (let i = 0; i < n * s.q; i++) s.light.emit({ x: x + rnd(-6, 6), y, vx: rnd(-0.35, 0.35) * v, vy: -rnd(0.4, 1) * v, g: v * 0.6, drag: 1.2, life: rnd(0.6, 1.5), size: rnd(1, 2.6), color: pick(colors), to: '#c8300a', trail: 0.05, twinkle: 9 }); };

/* ---------- Seven candles ---------- */
const WAX = ['#ff5a6a', '#ff9a3c', '#ffd84a', '#5ad88a', '#4fb4ff', '#7a7aff', '#c07aff'];
const candle = (c) => once(`candle ${c}`, () => sheet(64, 256, (g) => {
  const f = g.createLinearGradient(6, 0, 58, 0);
  f.addColorStop(0, rgba(c, 1)), f.addColorStop(0.35, '#fff4e4'), f.addColorStop(0.5, rgba(c, 1)), f.addColorStop(1, '#3a1a2a');
  g.fillStyle = f;
  g.beginPath(); g.moveTo(8, 18); g.lineTo(8, 252); g.lineTo(56, 252); g.lineTo(56, 18); g.ellipse(32, 18, 24, 8, 0, 0, Math.PI, true); g.fill();
  // Wax run down the side, and the rim lit from above.
  g.fillStyle = 'rgba(255,255,255,.35)';
  for (const [x, l] of [[14, 46], [38, 70], [50, 30]]) { g.beginPath(); g.moveTo(x - 4, 16); g.lineTo(x - 4, 16 + l); g.arc(x, 16 + l, 4, Math.PI, 0, true); g.lineTo(x + 4, 16); g.fill(); }
  g.fillStyle = '#fff8ec'; g.beginPath(); g.ellipse(32, 18, 24, 8, 0, 0, TAU); g.fill();
  g.fillStyle = rgba(c, 0.55); g.beginPath(); g.ellipse(32, 19, 18, 5, 0, 0, TAU); g.fill();
  g.strokeStyle = '#2a1a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 18); g.quadraticCurveTo(30, 8, 33, 2); g.stroke();
}));
function sevenCandles(s) {
  const { W, H, M } = s, n = 7, gap = Math.min(W * 0.115, M * 0.19), base = H * 0.86, lit = (i) => 0.75 + i * 0.42, all = lit(n - 1) + 0.5;
  const list = Array.from({ length: n }, (_, i) => { const d = (i - 3) / 3, h = M * (0.34 - 0.12 * d * d); return { x: W / 2 + (i - 3) * gap, top: base - h, h, w: Math.min(gap * 0.5, M * 0.07), p: rnd(0, TAU) }; });
  const up = while_(0, 6.9, 0.6, 0.7), flare = (t) => 1 + 0.9 * out(ramp(t, all, all + 0.4)) * (1 - ramp(t, all + 1.3, all + 2.4));
  mist(s, [[0.5, 0.95, 0.9, '#a8460f', 0.5, 0.04], [0.15, 0.4, 0.6, '#5a1a4a', 0.35, 0.06], [0.85, 0.4, 0.6, '#1a2a6a', 0.35, 0.06]], up);
  s.join({ z: 1, draw(g) {
    const k = up(s.t);
    for (const [i, c] of list.entries()) {
      g.globalAlpha = k;
      g.drawImage(candle(WAX[i]), c.x - c.w / 2, c.top - c.w * 0.38, c.w, c.h + c.w * 0.38);
      const on = out(ramp(s.t, lit(i), lit(i) + 0.3)) * k;
      flame(g, s, c.x, c.top - c.w * 0.3, c.w * 0.55, c.w * 1.5 * flare(s.t) * (0.6 + 0.4 * on), c.p, on);
    }
  } });
  // The light that carries the fire along, from one wick to the next.
  s.join({ z: 11, add: true, draw(g) {
    const t = s.t;
    if (t < 0.3 || t > all) return;
    const i = clamp(Math.ceil((t - lit(0)) / 0.42), 0, n - 1), k = i === 0 ? ramp(t, 0.3, lit(0)) : ramp(t, lit(i - 1), lit(i)), a = i === 0 ? [list[0].x - gap * 1.4, list[0].top - M * 0.25] : [list[i - 1].x, list[i - 1].top - list[0].w * 0.6];
    const b = [list[i].x, list[i].top - list[0].w * 0.3], x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * M * 0.08;
    s.glow(x, y, M * 0.05, '#ffd25a', 0.9);
  } });
  for (const [i, c] of list.entries()) s.at(lit(i), () => { embers(s, c.x, c.top - c.w * 0.5, 22, M * 0.5); flash(s, WAX[i], 0.08, 0.3); });
  s.at(all, () => {
    s.shake(0.45); flash(s, '#fff0c8', 0.4, 0.7); shock(s, W / 2, base - M * 0.3, '#ffb52e', M * 0.9, 1.2);
    for (const [i, c] of list.entries()) for (let j = 0; j < 26 * s.q; j++) s.light.emit({ x: c.x, y: c.top - c.w, vx: rnd(-0.15, 0.15) * M, vy: -rnd(0.6, 1.25) * M, g: M * 0.45, drag: 0.8, life: rnd(1.2, 2.2), size: rnd(1.2, 2.8), color: pick([WAX[i], '#fff3c4', '#ffd25a']), trail: 0.06, twinkle: 6 });
  });
  rays(s, '#ffc24a', 14, () => [W / 2, base - M * 0.3], while_(all - 0.1, 6.6, 0.5, 1.2), 0.9);
  twinkles(s, all, 6.4, 30, ['#fff3c4', '#ffd25a', ...WAX]);
}

/* ---------- A ring of fourteen flames ---------- */
function ringOfFire(s) {
  const { W, H, M } = s, cx = W / 2, cy = H * 0.56, R = Math.min(W * 0.4, M * 0.55), n = 14, born = (i) => 0.35 + i * 0.13, bang = 4.55;
  const spin = (t) => t * 0.5 + 2.2 * ramp(t, 2.4, bang) ** 2 * (t - 2.4), radius = (t) => t < bang ? R * (1 - 0.82 * inOut(ramp(t, 3.7, bang))) : R * (0.18 + 1.25 * out(ramp(t, bang, bang + 0.8)));
  const blue = (t) => ramp(t, bang - 0.05, bang + 0.05), gone = (t) => 1 - ramp(t, 6.4, 7.3), fire = s.join(new Fire(0, 9)), ice = s.join(new Fire(1, 9));
  mist(s, [[0.5, 0.55, 0.9, '#8a2a0a', 0.5, 0.05], [0.2, 0.2, 0.6, '#5a1408', 0.35, 0.08], [0.82, 0.85, 0.6, '#6a200a', 0.35, 0.08]], while_(0, bang + 0.2, 0.6, 0.4));
  mist(s, [[0.5, 0.5, 1, '#1a3a9a', 0.5, 0.05], [0.18, 0.75, 0.6, '#2a1a8a', 0.4, 0.08], [0.85, 0.2, 0.6, '#0a4a8a', 0.4, 0.08]], while_(bang, 7.3, 0.3, 0.9));
  const ps = Array.from({ length: n }, (_, i) => ({ a: (i / n) * TAU - Math.PI / 2, p: rnd(0, TAU) }));
  const at = (q, t) => { const a = q.a + spin(t), r = radius(t); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.46, Math.sin(a)]; };
  s.join({ z: 3, draw(g) {
    const t = s.t, r = radius(t), b = blue(t), k = gone(t);
    // The core, gathering the heat as the ring closes on it.
    g.globalCompositeOperation = 'lighter';
    s.glow(cx, cy, M * (0.08 + 0.25 * ramp(t, 2.4, bang)) * (1 - ramp(t, bang, bang + 0.6)), '#ffb52e', 0.9);
    // Back to front, the near ones bigger.
    const list = ps.map((q, i) => [q, i, ...at(q, t)]).sort((u, v) => u[4] - v[4]);
    for (const [q, i, x, y, d] of list) {
      const on = out(ramp(t, born(i), born(i) + 0.25)) * k, z = 0.7 + 0.35 * d, w = M * 0.075 * z * (r / R) ** 0.3;
      flame(g, s, x, y, w, w * 2.8, q.p, on, b ? BLUE : HOT);
    }
  } });
  // A trail of fire runs round to light them.
  s.every(0.3, born(n - 1) + 0.2, 70, () => { const a = ((s.t - 0.35) / 0.13 / n) * TAU - Math.PI / 2 + spin(s.t), x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.46; fire.emit(x, y, rnd(-20, 20), -rnd(10, 40), rnd(0.025, 0.045) * M, 0.7); });
  s.every(born(n - 1), bang, 40, () => { const q = pick(ps), [x, y] = at(q, s.t); fire.emit(x, y, rnd(-30, 30), -rnd(40, 120), rnd(0.02, 0.04) * M, 0.8); });
  for (const t of [born(n - 1) + 0.1, 3.3]) s.at(t, () => shock(s, cx, cy, '#ff8a1f', R * 1.2, 1, 0.1));
  s.at(bang, () => {
    s.shake(1); flash(s, '#eaf6ff', 0.5, 0.7);
    for (const [i, c] of ['#ffffff', '#58b4ff', '#8ad8ff'].entries()) s.at(bang + i * 0.14, () => shock(s, cx, cy, c, Math.hypot(W, H) * 0.6, 1.3, 0.12));
    for (let i = 0; i < 160 * s.q; i++) { const a = rnd(0, TAU), v = rnd(0.3, 1.5) * M; ice.emit(cx, cy, Math.cos(a) * v, Math.sin(a) * v * 0.7, rnd(0.03, 0.07) * M, 1.1); }
    for (let i = 0; i < 260 * s.q; i++) { const a = rnd(0, TAU), v = rnd(0.25, 1.9) * M; s.light.emit({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.1, g: 90, life: rnd(0.8, 1.8), size: rnd(1, 3), color: pick(['#ffffff', '#c8f0ff', '#58b4ff', '#ffd25a']), trail: 0.08 }); }
  });
  rays(s, '#58b4ff', 18, () => [cx, cy], while_(bang, 7, 0.3, 1));
  s.every(bang + 0.5, 6.6, 30, () => s.light.emit({ x: rnd(0, W), y: -10, vx: rnd(-20, 20), vy: rnd(0.15, 0.35) * H, life: rnd(1.5, 2.6), size: rnd(1, 2.4), color: pick(['#c8f0ff', '#ffffff', '#ffd25a']), twinkle: 8, wind: 40 }));
}

/* ---------- The moon through its month ---------- */
// The moon lit as much as k of it (0 new, 1 full), the light from the right.
function phase(g, x, y, r, k, a) {
  g.globalAlpha = a * 0.16;
  g.fillStyle = '#9aa8d8';
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.globalAlpha = a;
  const f = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  f.addColorStop(0, '#ffffff'), f.addColorStop(0.6, '#fff0c0'), f.addColorStop(1, '#e8c070');
  g.fillStyle = f;
  g.beginPath();
  if (k >= 0.995) g.arc(x, y, r, 0, TAU);
  else { g.arc(x, y, r, -Math.PI / 2, Math.PI / 2); g.ellipse(x, y, r * Math.abs(1 - 2 * k), r, 0, Math.PI / 2, k < 0.5 ? -Math.PI / 2 : Math.PI * 1.5, k < 0.5); }
  g.fill();
}
const fullMoon = () => once('full moon', () => sheet(400, 400, (c) => {
  const f = c.createRadialGradient(150, 140, 10, 200, 200, 200);
  f.addColorStop(0, '#ffffff'), f.addColorStop(0.55, '#fff3cc'), f.addColorStop(0.9, '#f0cf7a'), f.addColorStop(1, '#c89a4a');
  c.fillStyle = f; c.beginPath(); c.arc(200, 200, 196, 0, TAU); c.fill();
  // The seas, and a few craters.
  c.fillStyle = 'rgba(170,140,90,.12)';
  for (const [a, b, rx, ry, q] of [[150, 150, 58, 40, 0.4], [245, 125, 40, 30, -0.3], [270, 235, 62, 44, 0.2], [170, 260, 36, 28, 0.6], [215, 190, 28, 22, 0]]) { c.beginPath(); c.ellipse(a, b, rx, ry, q, 0, TAU); c.fill(); }
  for (const [a, b, q] of [[110, 230, 16], [300, 170, 12], [230, 310, 18], [320, 290, 10], [140, 100, 10]]) { c.strokeStyle = 'rgba(140,100,50,.18)'; c.lineWidth = 3; c.beginPath(); c.arc(a, b, q, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(a, b, q, 3.6, 5.6); c.stroke(); }
}));
function fullMonth(s) {
  const { W, H, M } = s, cx = W / 2, cy = H * 0.42, n = 8, show = (i) => 0.3 + i * 0.26, meet = 2.75, whole = 3.45, r = M * 0.045, big = M * 0.27;
  stars(s, 240, while_(0, 8.4));
  mist(s, [[0.5, 0.42, 0.9, '#3a3a8a', 0.45, 0.04], [0.15, 0.85, 0.7, '#6a3a1a', 0.35, 0.06], [0.85, 0.8, 0.7, '#5a2a5a', 0.35, 0.06]], while_(0, 8.3, 0.6, 0.8));
  const spot = (i) => { const a = Math.PI * (1.12 + (0.76 * i) / (n - 1)); return [cx + Math.cos(a) * W * 0.42, H * 0.52 + Math.sin(a) * H * 0.36]; };
  s.join({ z: 2, draw(g) {
    const t = s.t, go = inOut(ramp(t, meet, whole));
    if (go >= 1) return;
    for (let i = 0; i < n; i++) {
      const a = out(ramp(t, show(i), show(i) + 0.3)) * (1 - go), [x0, y0] = spot(i), x = lerp(x0, cx, go), y = lerp(y0, cy, go), q = r * (1 + 0.15 * (i === n - 1));
      if (a <= 0.01) continue;
      g.globalCompositeOperation = 'lighter'; s.glow(x, y, q * 3, '#ffe9a0', 0.35 * a * ((i + 1) / n), false); g.globalCompositeOperation = 'source-over';
      phase(g, x, y, q, (i + 1) / n, a);
    }
  } });
  for (let i = 0; i < n; i++) s.at(show(i), () => { const [x, y] = spot(i); for (let j = 0; j < 12 * s.q; j++) { const a = rnd(0, TAU), v = rnd(20, 90); s.light.emit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.4, 0.9), size: rnd(0.8, 2), color: '#fff3c4' }); } });
  const grow = (t) => back(ramp(t, whole, whole + 0.9)) * (1 - ramp(t, 7.6, 8.4) ** 2);
  rays(s, '#ffd98a', 20, () => [cx, cy], while_(whole, 8, 0.6, 1), 1.1);
  s.join({ z: 3, draw(g) {
    const k = grow(s.t);
    if (k <= 0.01) return;
    const R = big * k, pulse = 1 + 0.04 * Math.sin(s.t * 2.4);
    g.globalCompositeOperation = 'lighter';
    s.glow(cx, cy, R * 3.6 * pulse, '#ffe2a0', 0.5 * Math.min(1, k), false);
    s.glow(cx, cy, R * 1.8, '#fff6dc', 0.55 * Math.min(1, k), false);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = Math.min(1, k);
    g.drawImage(fullMoon(), cx - R, cy - R, R * 2, R * 2);
    // A halo of light round it, turning slowly.
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = rgba('#ffe9a0', 0.35 * Math.min(1, k)); g.lineWidth = Math.max(1, M * 0.004);
    for (const [q, d] of [[1.28, 1], [1.5, -1]]) { g.setLineDash([M * 0.012, M * 0.03]); g.lineDashOffset = s.t * 30 * d; g.beginPath(); g.arc(cx, cy, R * q, 0, TAU); g.stroke(); }
    g.setLineDash([]);
  } });
  // Thin clouds drift across the lower edge of the moon.
  mist(s, [[0.36, 0.56, 0.22, '#c8a8e8', 0.4, 0.18], [0.64, 0.6, 0.2, '#e8c8a8', 0.35, 0.16]], while_(whole + 0.4, 8.2, 1, 0.8), 4);
  s.at(whole, () => { s.shake(0.7); flash(s, '#fff6dc', 0.7, 0.9); shock(s, cx, cy, '#ffd98a', M * 1.1, 1.4, 0.1); for (let i = 0; i < 220 * s.q; i++) { const a = rnd(0, TAU), v = rnd(0.25, 1.4) * M; s.light.emit({ x: cx + Math.cos(a) * big * 0.5, y: cy + Math.sin(a) * big * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.4, g: 40, life: rnd(0.8, 1.8), size: rnd(1, 2.8), color: pick(['#ffffff', '#ffe9a0', '#ffc24a', '#fff3c4']), trail: 0.07 }); } });
  lanterns(s, 34, whole + 0.2, 6.2);
  s.at(6.6, () => { for (const [i, c] of ['#fff6dc', '#ffd98a', '#ffb06a'].entries()) s.at(6.6 + i * 0.15, () => shock(s, cx, cy, c, Math.hypot(W, H) * 0.55, 1.3, 0.1)); });
  twinkles(s, whole, 7.8, 50, ['#fff3c4', '#ffffff', '#ffd98a']);
}

/* ---------- The spark caught ---------- */
function caught(s) {
  const { W, H, M } = s, cx = W / 2, base = H * 0.78, meet = 1.45, fire = s.join(new Fire(0, 4));
  const from = [[-0.1 * W, H * 0.2], [1.1 * W, H * 0.3], [0.5 * W, -0.1 * H]];
  mist(s, [[0.5, 0.85, 0.8, '#8a2a0a', 0.5, 0.04], [0.2, 0.3, 0.5, '#4a1408', 0.3, 0.08], [0.8, 0.3, 0.5, '#4a1a08', 0.3, 0.08]], while_(0.3, 5.4, 0.8, 0.8));
  // Three sparks, one a day, come in on curves and meet where the fire will be.
  s.join({ z: 11, add: true, draw(g) {
    const t = s.t;
    if (t > meet) return;
    for (const [i, [x0, y0]] of from.entries()) {
      const k = inOut(ramp(t, 0.1 + i * 0.12, meet)), bend = Math.sin(k * Math.PI) * M * 0.25 * (i - 1 || 0.6);
      const x = lerp(x0, cx, k) + bend, y = lerp(y0, base - M * 0.05, k) - Math.sin(k * Math.PI) * M * 0.12;
      s.glow(x, y, M * 0.06, '#ffb52e', 0.7, false);
      s.glow(x, y, M * 0.03, '#fff3c4', 1);
      s.light.emit({ x, y, vx: rnd(-25, 25), vy: rnd(-10, 40), life: rnd(0.4, 0.9), size: rnd(1, 2.4), color: pick(['#ffb52e', '#ffd25a']), g: 50, trail: 0.04 });
    }
  } });
  const size = (t) => out(ramp(t, meet, meet + 0.9)) * (1 - ramp(t, 4.6, 5.5)) * (1 + 0.25 * ramp(t, 2.6, 3));
  s.join({ z: 3, draw(g) {
    const k = size(s.t);
    if (k <= 0.01) return;
    // Three tongues side by side, the middle one the tallest: one for each day.
    for (const [dx, w, h, p] of [[-0.075, 0.09, 0.3, 1], [0.075, 0.09, 0.33, 2], [0, 0.13, 0.52, 3]]) flame(g, s, cx + dx * M * k, base, M * w * k, M * h * k, p, Math.min(1, k * 1.4));
  } });
  s.every(meet, 5, 50, () => fire.emit(cx + rnd(-0.05, 0.05) * M, base - M * 0.05, rnd(-15, 15), -rnd(40, 120), rnd(0.02, 0.045) * M * size(s.t), 0.9));
  s.at(meet, () => { s.shake(0.5); flash(s, '#ffe0a0', 0.25, 0.5); shock(s, cx, base, '#ff8a1f', M * 0.8, 1.1, 0.12); embers(s, cx, base - M * 0.05, 70, M * 0.9); });
  for (const t of [2.6, 3.4]) s.at(t, () => { embers(s, cx, base - M * 0.2, 40, M * 1.1); shock(s, cx, base - M * 0.15, '#ffb52e', M * 0.6, 0.9, 0.1); });
  rays(s, '#ff9a2a', 12, () => [cx, base - M * 0.12], while_(meet, 5.2, 0.6, 0.8), 0.8);
  // The smoke left when it is gone.
  s.every(4.7, 5.6, 16, () => s.light.emit({ x: cx + rnd(-10, 10), y: base - M * 0.05, vx: rnd(-15, 15), vy: -rnd(40, 80), life: rnd(1, 1.6), size: rnd(3, 6), color: '#6a5a5a', a: 0.35, wind: 30 }));
}

export const STREAK = {
  'moi-lua': { dur: 6, dim: 0.62, still: 2.75, sky: night('#3a1408', '#080204'), run: caught },
  'bay-nen': { dur: 7.2, dim: 0.76, still: 4.4, sky: night('#2a1438', '#06030a'), run: sevenCandles },
  'vong-lua': { dur: 7.6, dim: 0.82, still: 3.3, sky: night('#3a0e06', '#060104'), run: ringOfFire },
  'trang-ram': { dur: 8.6, dim: 0.9, still: 4.9, sky: night('#1a1c4a', '#02030c'), run: fullMonth },
};
