// The victory effects nobody can buy: each rank from Bronze up has one of its own, given to whoever has reached it in any
// game, this season or before (cosmetics.js, RANKED). The higher the rank, the greater the show, and every one of them ends
// on the shield of its rank. What a scene is: see fx-scenes.js.
import { TAU, rnd, pick, lerp, clamp, ramp, out, inOut, back, mix, rgba, once, sheet, actors, shell } from './fx-stage.js';
import { night, while_, stars, twinkles, confetti, falling, moon } from './fx-scenes-small.js';

const { flash, shock, rays, mist, bolt } = actors;
const burst = (s, x, y, n, v, colors, more = {}) => { for (let i = 0; i < n * s.q; i++) { const a = rnd(0, TAU), q = rnd(0.15, 1) * v; s.light.emit({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 1.6, life: rnd(0.6, 1.6), size: rnd(1.1, 3), color: pick(colors), trail: 0.06, g: 60, ...more }); } };
// Sparks drawn in from all round to one point.
const gather = (s, x, y, from, to, n, colors, far = [0.5, 1]) => s.every(from, to, n, () => { const a = rnd(0, TAU), d = s.M * rnd(...far), t = 0.6; s.light.emit({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: (-Math.cos(a) * d) / t, vy: (-Math.sin(a) * d) / t, life: t, size: rnd(1, 2.6), color: pick(colors), trail: 0.07 }); });
// 0 to 1 while a light runs over something, starting at any of these moments; -1 in between.
const glint = (t, ...at) => { for (const a of at) if (t > a && t < a + 0.7) return (t - a) / 0.7; return -1; };
const across = (g, stops, x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };

/* ---------- The shield of a rank ---------- */
// The same shape and colours as the badges on the ranked pages (wear.js shield, rank.css): rim, field, star, and a light.
export const TIERS = {
  bronze: { o: '#7a4422', i: '#c07a42', s: '#ffe0c2', light: '#ff9a4a' },
  silver: { o: '#6f7f93', i: '#c3d0de', s: '#ffffff', light: '#cfe0ff' },
  gold: { o: '#a36b06', i: '#f2b705', s: '#fff6d6', light: '#ffc23c' },
  plat: { o: '#16706c', i: '#54cfc2', s: '#eafffb', light: '#5affe0' },
  gem: { o: '#35429c', i: '#7ea2ff', s: '#ffffff', light: '#9ab4ff' },
};
const SHAPE = ['M20 1l17 7v15c0 11-7 18-17 22C10 41 3 34 3 23V8z', 'M20 7l11 5v11c0 8-4 13-11 16C13 36 9 31 9 23V12z', 'M20 13l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z'];
const crestArt = (tier) => once(`crest ${tier}`, () => sheet(240, 276, (g) => {
  const c = TIERS[tier], [O, I, S] = SHAPE.map((d) => new Path2D(d));
  g.scale(6, 6);
  g.fillStyle = across(g, [c.s, c.i, c.o, c.i, mix(c.o, '#000000', 0.3)], 3, 1, 37, 45); g.fill(O);
  g.lineWidth = 0.9; g.strokeStyle = mix(c.o, '#000000', 0.45); g.stroke(O);
  const f = g.createRadialGradient(16, 14, 1, 20, 23, 21); f.addColorStop(0, mix(c.i, '#ffffff', 0.4)); f.addColorStop(0.55, c.i); f.addColorStop(1, mix(c.o, '#000000', 0.15)); g.fillStyle = f; g.fill(I);
  g.lineWidth = 0.6; g.strokeStyle = mix(c.s, c.i, 0.35); g.stroke(I);
  g.fillStyle = across(g, ['#ffffff', c.s, mix(c.s, c.i, 0.45)], 14, 13, 27, 30); g.fill(S);
  g.lineWidth = 0.45; g.strokeStyle = mix(c.o, '#000000', 0.2); g.stroke(S);
  g.save(); g.clip(O); g.globalAlpha = 0.22; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(13, 9, 11, 5, -0.5, 0, TAU); g.fill(); g.restore();
}));
// h: how tall; turn: -1 to 1, its face turned away and back like a coin; glint: 0 to 1, a light running over it, or -1.
function crest(g, s, tier, x, y, h, a = 1, turn = 1, glint = -1, rot = 0) {
  if (a <= 0.01 || h <= 0) return;
  const w = (h * 40) / 46;
  g.save(); g.globalCompositeOperation = 'lighter'; s.glow(x, y, h * 1.05, TIERS[tier].light, 0.45 * a, false); g.restore();
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(Math.max(0.03, Math.abs(turn)), 1);
  g.drawImage(crestArt(tier), -w / 2, -h / 2, w, h);
  if (turn < 0) { g.globalAlpha = a * 0.35; g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#000000'; g.fillRect(-w / 2, -h / 2, w, h); }
  g.restore();
  if (glint >= 0 && glint <= 1) { g.save(); g.globalCompositeOperation = 'lighter'; s.glow(x + lerp(-0.45, 0.45, glint) * w, y + lerp(-0.4, 0.3, glint) * h, h * 0.28, '#ffffff', 0.7 * a * Math.sin(glint * Math.PI)); g.restore(); }
}
// The shield as a lasting actor: where (t) => [x, y, h, alpha, turn, glint].
const Crest = (s, tier, where, z = 6) => s.join({ z, draw(g) { const [x, y, h, a, turn = 1, glint = -1, rot = 0] = where(s.t); crest(g, s, tier, x, y, h, a, turn, glint, rot); } });

/* ---------- Bronze: the forge ---------- */
// A hammer of bronze and wood; a is its angle, the head at the far end.
const hammerArt = () => once('hammer', () => sheet(360, 120, (g) => {
  g.fillStyle = across(g, ['#3a1c08', '#8a5426', '#5a3012', '#2a1204'], 0, 48, 0, 72); g.beginPath(); g.roundRect(0, 50, 280, 20, 8); g.fill();
  g.fillStyle = across(g, ['#5a2c10', '#ffd0a0', '#c07a42', '#7a4422', '#3a1a08'], 0, 2, 0, 118); g.beginPath(); g.roundRect(262, 2, 92, 116, 12); g.fill();
  g.fillStyle = 'rgba(255,240,220,.5)'; g.fillRect(270, 10, 76, 6);
  g.strokeStyle = '#3a1a08'; g.lineWidth = 4; g.strokeRect(262, 30, 92, 0.1); g.strokeRect(262, 90, 92, 0.1);
}));
const dong = {
  dur: 5.6, dim: 0.72, still: 3.4, sky: night('#3a1a0a', '#070302'),
  run(s) {
    const { W, H, M } = s, cx = W / 2, cy = H * 0.47, h = Math.min(H * 0.44, W * 0.42), hits = [1, 1.6, 2.3], fire = '#ff9a4a';
    mist(s, [[0.3, 0.9, 0.8, '#8a3a10', 0.45, 0.08], [0.75, 0.9, 0.8, '#a8560f', 0.4, 0.08], [0.5, 0.3, 0.7, '#4a1a08', 0.4, 0.05]], while_(0, 5.4));
    // red hot at first, cooling with every blow
    const heat = (t) => clamp(1 - ramp(t, 0.4, 3.2)) * 0.9 + 0.1, squash = (t) => Math.max(0, ...hits.map((q) => (t > q ? Math.exp(-(t - q) * 9) : 0)));
    Crest(s, 'bronze', (t) => [cx, lerp(-h, cy, out(ramp(t, 0.15, 0.75))), h * (1 - squash(t) * 0.06), while_(0.15, 5.4, 0.2, 0.7)(t), 1, glint(t, 3)]);
    s.join({ z: 7, add: true, draw() { const k = heat(s.t) * while_(0.15, 5, 0.3)(s.t); s.glow(cx, cy, h * 0.75, '#ff5a14', k * 0.75, false); s.glow(cx, cy, h * 0.4, '#ffd07a', k * 0.5); } });
    // the hammer swings in from the right, strikes three times and is gone
    const reach = h * 1.05, px = cx + h * 1.12, py = cy - h * 0.12;
    s.join({ z: 8, draw(g) {
      const t = s.t, k = while_(0.45, 3.1, 0.25, 0.4)(t); if (k <= 0) return;
      let a = -1.25;
      for (const q of hits) { if (t > q - 0.4 && t <= q) a = lerp(-1.25, 0, ramp(t, q - 0.4, q) ** 2.2); else if (t > q && t < q + 0.25) a = -0.35 * Math.sin(ramp(t, q, q + 0.25) * Math.PI * 0.5); }
      if (t > hits[2] + 0.25) a = lerp(-0.35, -1.6, ramp(t, hits[2] + 0.25, 3.1));
      g.globalAlpha = k; g.translate(px, py); g.rotate(Math.PI - a);
      const l = reach * 1.12; g.drawImage(hammerArt(), -l * 0.02, -l * 0.17, l, l / 3);
    } });
    for (const [i, q] of hits.entries()) s.at(q, () => {
      s.shake(0.45 + i * 0.25); flash(s, '#ffb070', 0.18 + i * 0.1, 0.35); shock(s, cx + h * 0.08, cy - h * 0.1, fire, M * (0.55 + i * 0.2), 0.9);
      burst(s, cx + h * 0.12, cy - h * 0.12, 60 + i * 40, M * (0.8 + i * 0.25), ['#ffffff', '#ffd07a', '#ff9a4a', '#ff6a1f'], { g: 700, drag: 0.8, floor: 0.35, to: '#c03a08' });
    });
    s.at(2.9, () => { s.shake(0.6); flash(s, '#ffe0b0', 0.4, 0.7); burst(s, cx, cy, 160, M * 1.15, ['#ffffff', '#ffe0c2', '#ffb070', '#c07a42'], { g: 140 }); });
    for (let i = 0; i < 2; i++) s.at(2.92 + i * 0.22, () => shock(s, cx, cy, ['#ffe0c2', '#c07a42'][i], M * 0.95, 1.2));
    rays(s, '#ff9a4a', 14, () => [cx, cy], while_(2.85, 5.4, 0.4, 0.9));
    s.every(0.3, 5, 40, () => s.light.emit({ x: rnd(0.1, 0.9) * W, y: H * rnd(0.85, 1.02), vx: rnd(-30, 30), vy: -rnd(0.12, 0.45) * H, life: rnd(1, 2.2), size: rnd(0.9, 2.3), color: '#ffb04a', to: '#c82a04', wind: 160 }));
  },
};

/* ---------- Silver: moonlight and wind ---------- */
// Long ribbons of silver wind crossing the screen, each a little behind the one before.
const winds = (s, from, list) => s.join({ z: 3, add: true, draw(g) {
  g.lineCap = 'round';
  for (const [i, r] of list.entries()) {
    const k = ramp(s.t, from + r.t, from + r.t + 2.2); if (k <= 0 || k >= 1) continue;
    const head = lerp(-0.3, 1.3, inOut(k)) * s.W * r.way + (r.way < 0 ? s.W : 0), n = 26;
    for (let j = 0; j < n; j++) {
      const x0 = head - r.way * j * s.W * 0.024, x1 = x0 - r.way * s.W * 0.024, y = (x) => r.y * s.H + Math.sin(x * r.f + s.t * 2 + i) * r.amp * s.H;
      g.globalAlpha = (1 - j / n) ** 1.6 * 0.7; g.strokeStyle = j < 3 ? '#ffffff' : r.c; g.lineWidth = r.w * s.M * (1 - j / n) + 0.6;
      g.beginPath(); g.moveTo(x0, y(x0)); g.lineTo(x1, y(x1)); g.stroke();
    }
    if (Math.random() < 0.5) s.light.emit({ x: head, y: r.y * s.H + Math.sin(head * r.f + s.t * 2 + i) * r.amp * s.H, vx: r.way * 60, vy: rnd(-20, 20), life: rnd(0.5, 1), size: rnd(0.8, 1.8), color: '#eef4ff', twinkle: 10 });
  }
} });
const bac = {
  dur: 6.2, dim: 0.8, still: 2.9, sky: night('#1c2638', '#03050a'),
  run(s) {
    const { W, H, M } = s, cx = W / 2, cy = H * 0.46, h = Math.min(H * 0.42, W * 0.4), land = 1.85;
    stars(s, 150, while_(0, 6));
    mist(s, [[0.2, 0.3, 0.8, '#3a4a6a', 0.45, 0.06], [0.8, 0.7, 0.8, '#4a5a7a', 0.4, 0.06], [0.5, 0.95, 0.9, '#2a3a5a', 0.4, 0.05]], while_(0, 6));
    moon(s, cx + Math.min(W * 0.3, h * 0.95), cy - h * 0.42, h * 0.42, while_(0.1, 6, 1.2, 0.8), '#e6ecf6');
    winds(s, 0.2, Array.from({ length: 7 }, (_, i) => ({ t: i * 0.32 + rnd(0, 0.15), y: rnd(0.15, 0.85), amp: rnd(0.02, 0.06), f: rnd(0.004, 0.009), w: rnd(0.012, 0.024), way: i % 2 ? -1 : 1, c: pick(['#c3d0de', '#dfe8ff', '#a8b8d8']) })));
    // it comes in spinning out of the wind and settles before the moon
    Crest(s, 'silver', (t) => { const k = out(ramp(t, 0.7, land)); return [cx, cy + (1 - k) * h * 0.4, h * lerp(0.2, 1, k), while_(0.7, 6, 0.3, 0.7)(t), t < land ? Math.cos((1 - k) * TAU * 2.5) : 1, glint(t, 2.6, 4.2)]; });
    gather(s, cx, cy, 0.5, land, 150, ['#ffffff', '#c3d0de', '#cfe0ff']);
    s.at(land, () => { s.shake(0.5); flash(s, '#e8f0ff', 0.55, 0.8); burst(s, cx, cy, 170, M * 1.2, ['#ffffff', '#dfe8ff', '#a8b8d8'], { g: 40, twinkle: 12 }); });
    for (let i = 0; i < 2; i++) s.at(land + 0.02 + i * 0.25, () => shock(s, cx, cy, ['#ffffff', '#a8b8d8'][i], M * 1, 1.3, 0.12));
    rays(s, '#cfe0ff', 16, () => [cx, cy], while_(land - 0.2, 6, 0.4, 0.9));
    // silver stars falling past it
    s.every(2.2, 4.8, 3, () => s.light.emit({ x: rnd(0.1, 1) * W, y: rnd(-0.05, 0.25) * H, vx: -W * 0.7, vy: H * 0.4, life: 0.9, size: 2.2, color: '#eef4ff', trail: 0.14 }));
    twinkles(s, 1.9, 5.6, 40, ['#ffffff', '#dfe8ff']);
  },
};

/* ---------- Gold: the cup ---------- */
const cupArt = () => once('cup', () => sheet(400, 520, (g) => {
  const gold = (x0, x1) => across(g, ['#6a3a02', '#e0a010', '#fff6d0', '#ffd75e', '#c8840a', '#5a3002'], x0, 0, x1, 0);
  g.fillStyle = across(g, ['#3a2410', '#6a4420', '#2a180a'], 0, 450, 0, 520); g.beginPath(); g.roundRect(80, 455, 240, 60, 10); g.fill();
  g.fillStyle = gold(80, 320); g.fillRect(80, 470, 240, 7);
  g.fillStyle = gold(120, 280); g.beginPath(); g.roundRect(120, 420, 160, 40, 8); g.fill();
  g.fillStyle = gold(170, 230); g.beginPath(); g.moveTo(180, 425); g.quadraticCurveTo(200, 360, 188, 300); g.lineTo(212, 300); g.quadraticCurveTo(200, 360, 220, 425); g.fill();
  g.beginPath(); g.ellipse(200, 352, 22, 11, 0, 0, TAU); g.fill();
  // handles, then the bowl over them
  g.lineWidth = 20; g.strokeStyle = gold(10, 390); g.lineCap = 'round';
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(200 + k * 128, 70); g.bezierCurveTo(200 + k * 215, 60, 200 + k * 205, 200, 200 + k * 92, 228); g.stroke(); }
  g.fillStyle = gold(60, 340); g.beginPath(); g.moveTo(58, 52); g.bezierCurveTo(60, 200, 130, 290, 200, 304); g.bezierCurveTo(270, 290, 340, 200, 342, 52); g.closePath(); g.fill();
  g.fillStyle = across(g, ['#3a1e02', '#8a5a0a', '#3a1e02'], 60, 0, 340, 0); g.beginPath(); g.ellipse(200, 52, 142, 24, 0, 0, TAU); g.fill();
  g.lineWidth = 7; g.strokeStyle = gold(56, 344); g.beginPath(); g.ellipse(200, 52, 142, 24, 0, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(112, 150, 16, 70, 0.25, 0, TAU); g.fill();
  g.drawImage(crestArt('gold'), 150, 104, 100, 115);
}));
const leaf = () => once('laurel', () => sheet(80, 40, (g) => { g.fillStyle = across(g, ['#7a4a04', '#ffd75e', '#fff2b8'], 0, 30, 70, 10); g.beginPath(); g.moveTo(2, 20); g.quadraticCurveTo(36, -4, 78, 20); g.quadraticCurveTo(36, 44, 2, 20); g.fill(); g.strokeStyle = 'rgba(122,74,4,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 20); g.lineTo(72, 20); g.stroke(); }));
const vang = {
  dur: 7, dim: 0.8, still: 3.2, sky: night('#4a3006', '#0c0702'),
  run(s) {
    const { W, H, M } = s, cx = W / 2, h = Math.min(H * 0.62, W * 0.5), cy = H * 0.5, up = 1.6, w = (h * 400) / 520, top = () => [cx, cupY() - h * 0.4];
    const cupY = () => lerp(H + h * 0.6, cy, back(ramp(s.t, 0.3, up))) + Math.sin(s.t * 1.6) * h * 0.012;
    mist(s, [[0.25, 0.35, 0.8, '#8a5a0a', 0.45, 0.06], [0.75, 0.35, 0.8, '#a8660a', 0.45, 0.06], [0.5, 0.95, 0.9, '#6a3a04', 0.45, 0.05]], while_(0, 6.8));
    rays(s, '#ffc23c', 20, () => [cx, cupY() - h * 0.12], while_(up - 0.2, 6.8, 0.5, 1));
    // a wreath round it, leaf by leaf
    const leaves = 13;
    s.join({ z: 5, draw(g) {
      const k = ramp(s.t, up, up + 1.1) * leaves, gone = 1 - ramp(s.t, 6, 6.8), y0 = cupY() - h * 0.05, R = h * 0.6;
      if (k <= 0 || gone <= 0) return;
      g.globalAlpha = gone;
      for (const side of [-1, 1]) for (let i = 0; i < leaves; i++) {
        const e = clamp(k - i); if (e <= 0) break;
        const a = Math.PI / 2 + side * (0.45 + (i / leaves) * 2.2), x = cx + Math.cos(a) * R * 0.82, y = y0 + Math.sin(a) * R, l = h * 0.13 * back(e) * (1 - i / leaves * 0.35);
        for (const o of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + side * Math.PI / 2 + o * 0.6 * side + (side < 0 ? Math.PI : 0)); g.drawImage(leaf(), 0, -l * 0.25, l, l * 0.5); g.restore(); }
      }
    } });
    s.join({ z: 6, draw(g) { const k = while_(0.3, 6.8, 0.2, 0.8)(s.t); if (k <= 0) return; const y = cupY(); g.save(); g.globalCompositeOperation = 'lighter'; s.glow(cx, y - h * 0.1, h * 0.8, '#ffb52e', 0.5 * k, false); g.restore(); g.globalAlpha = k; g.drawImage(cupArt(), cx - w / 2, y - h / 2, w, h); const q = glint(s.t, 2.6, 4.6); if (q >= 0) { g.globalCompositeOperation = 'lighter'; s.glow(cx - w * 0.3 + q * w * 0.6, y - h * 0.3 + q * h * 0.2, h * 0.2, '#ffffff', 0.7 * Math.sin(q * Math.PI)); } } });
    s.at(up, () => { s.shake(0.8); flash(s, '#fff0c0', 0.6, 0.8); burst(s, ...top(), 200, M * 1.3, ['#ffffff', '#ffd75e', '#ffb52e']); });
    for (let i = 0; i < 3; i++) s.at(up + 0.02 + i * 0.2, () => shock(s, cx, cy - h * 0.1, ['#fff6d6', '#ffc23c', '#f2b705'][i], M * 1.05, 1.2));
    // coins spill up out of it
    s.every(up + 0.1, 4.6, 34, () => { const [x, y] = top(), a = -Math.PI / 2 + rnd(-0.55, 0.55), v = rnd(0.7, 1.25) * H; s.air.emit({ shape: 'coin', x: x + rnd(-0.3, 0.3) * w, y, vx: Math.cos(a) * v * 0.6, vy: Math.sin(a) * v, g: H * 1.3, size: rnd(0.03, 0.055) * M, flip: rnd(0.8, 2), vr: rnd(-2, 2), shine: '#ffe9a0', floor: 0.4, life: 3.4 }); });
    confetti(s, up + 0.1, 70);
    for (let i = 0; i < 6; i++) s.at(2.8 + i * 0.4, () => shell(s, pick([rnd(0.05, 0.25), rnd(0.75, 0.95)]) * W, rnd(0.1, 0.32) * H, pick(['willow', 'ball', 'crackle']), pick(['#ffd75e', '#ffb52e', '#fff6d6']), 0.9));
    twinkles(s, up, 6.4, 40, ['#fff3c4', '#ffd75e', '#ffffff']);
  },
};

/* ---------- Platinum: the northern lights and the crystals ---------- */
const curtain = (color) => once(`curtain ${color}`, () => sheet(8, 256, (g) => { g.fillStyle = across(g, [rgba(color, 0), rgba(color, 0.15), rgba(mix(color, '#ffffff', 0.35), 0.9), rgba(color, 0)], 0, 0, 0, 256); g.fillRect(0, 0, 8, 256); }));
const shardArt = (color) => once(`shard ${color}`, () => sheet(40, 140, (g) => {
  const p = [[20, 0], [36, 30], [36, 110], [20, 140], [4, 110], [4, 30]];
  g.fillStyle = across(g, [mix(color, '#000000', 0.35), color, mix(color, '#ffffff', 0.75), color], 4, 0, 36, 0); g.beginPath(); for (const [x, y] of p) g.lineTo(x, y); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.moveTo(20, 0); g.lineTo(20, 140); g.moveTo(4, 30); g.lineTo(20, 46); g.lineTo(36, 30); g.stroke();
}));
const bachKim = {
  dur: 7.4, dim: 0.9, still: 3.15, sky: (g, W, H) => { const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#02080c'); f.addColorStop(0.55, '#062026'); f.addColorStop(1, '#0a2a30'); return f; },
  run(s) {
    const { W, H, M } = s, cx = W / 2, cy = H * 0.5, h = Math.min(H * 0.4, W * 0.38), fuse = 2.4, blow = 5.3;
    stars(s, 170, while_(0, 7.2));
    // the curtains of light over the top of the sky
    const bands = [['#3affc8', 0.18, 0], ['#6a8aff', 0.26, 2], ['#c06aff', 0.12, 4]];
    s.join({ z: -5, add: true, draw(g) {
      const k = while_(0.1, 7.2, 1.2, 1)(s.t), n = 110;
      for (const [c, y0, p] of bands) for (let i = 0; i < n; i++) {
        const x = (i / n) * W * 1.2 - W * 0.1, wave = Math.sin(x * 0.005 + s.t * 0.7 + p) + 0.5 * Math.sin(x * 0.013 - s.t * 1.1 + p), y = H * (y0 + 0.07 * wave), l = H * (0.22 + 0.08 * Math.sin(x * 0.008 + s.t + p));
        g.globalAlpha = k * clamp(0.25 + 0.35 * Math.sin(x * 0.012 + s.t * 2.2 + p * 3) + 0.25 * wave) * 0.5; g.drawImage(curtain(c), x, y - l * 0.3, (W / n) * 3.2, l);
      }
    } });
    mist(s, [[0.25, 0.85, 0.8, '#0f6a6a', 0.4, 0.06], [0.75, 0.85, 0.8, '#1a4a7a', 0.4, 0.06]], while_(0, 7.2));
    // crystals fly in from every side, then circle the shield until they break away
    const many = Math.round(22 * Math.max(0.6, s.q)), list = Array.from({ length: many }, (_, i) => ({ a: (i / many) * TAU + rnd(-0.1, 0.1), d: rnd(0.9, 1.4) * Math.hypot(W, H) * 0.5, l: rnd(0.3, 0.48) * h, c: pick(['#54cfc2', '#b5fff4', '#9ab4ff', '#eafffb']), w: rnd(0, 0.5), o: rnd(0.95, 1.25), spin: rnd(-6, 6), v: rnd(0.6, 1.4) }));
    s.join({ z: 7, draw(g) {
      const t = s.t, gone = ramp(t, blow, blow + 0.8); if (t < 0.6 || gone >= 1) return;
      const sorted = list.map((c) => {
        const k = inOut(clamp((t - 0.6 - c.w) / (fuse - 0.6 - 0.5))), orbit = t * 0.9 + c.a, R = h * 0.95 * c.o * (1 + out(gone) * 4), ox = Math.cos(orbit) * R, oy = Math.sin(orbit) * R * 0.32, z = Math.sin(orbit);
        return { c, z: k < 1 ? 1 : z, x: lerp(cx + Math.cos(c.a) * c.d, cx + ox, k), y: lerp(cy + Math.sin(c.a) * c.d, cy + oy + h * 0.05, k), r: k < 1 ? c.a + t * c.spin : Math.atan2(Math.sin(orbit) * 0.32, Math.cos(orbit)) + Math.PI / 2, s: k < 1 ? 1 : 0.75 + 0.25 * z };
      }).sort((a, b) => a.z - b.z);
      for (const p of sorted) { if (p.z < 0 && t > fuse) continue; g.globalAlpha = 1 - gone; g.save(); g.translate(p.x, p.y); g.rotate(p.r); const l = p.c.l * p.s; g.drawImage(shardArt(p.c.c), -l * 0.14, -l / 2, l * 0.28, l); g.restore(); }
    } });
    s.join({ z: 5, draw(g) { const t = s.t; if (t < fuse) return; for (const c of list) { const orbit = t * 0.9 + c.a, z = Math.sin(orbit); if (z >= 0) continue; const R = h * 0.95 * c.o * (1 + out(ramp(t, blow, blow + 0.8)) * 4), l = c.l * (0.75 + 0.25 * z); g.globalAlpha = (0.6 + 0.4 * z) * (1 - ramp(t, blow, blow + 0.8)); g.save(); g.translate(cx + Math.cos(orbit) * R, cy + Math.sin(orbit) * R * 0.32 + h * 0.05); g.rotate(Math.atan2(Math.sin(orbit) * 0.32, Math.cos(orbit)) + Math.PI / 2); g.drawImage(shardArt(c.c), -l * 0.14, -l / 2, l * 0.28, l); g.restore(); } } });
    Crest(s, 'plat', (t) => [cx, cy + Math.sin(t * 1.5) * h * 0.02, h * (0.85 + 0.15 * out(ramp(t, fuse, fuse + 0.5))), while_(fuse, 7.2, 0.15, 0.8)(t), 1, glint(t, 3.4, blow + 0.3)], 6);
    s.at(fuse, () => { s.shake(0.7); flash(s, '#dffff8', 0.7, 0.8); burst(s, cx, cy, 220, M * 1.4, ['#ffffff', '#b5fff4', '#54cfc2', '#9ab4ff']); });
    for (let i = 0; i < 3; i++) s.at(fuse + 0.02 + i * 0.2, () => shock(s, cx, cy, ['#ffffff', '#5affe0', '#6a8aff'][i], M * 1.1, 1.3, 0.12));
    rays(s, '#5affe0', 18, () => [cx, cy], while_(fuse - 0.2, 7.2, 0.4, 1));
    s.at(blow, () => { s.shake(0.8); flash(s, '#ffffff', 0.55, 0.7); burst(s, cx, cy, 260, M * 1.9, ['#ffffff', '#b5fff4', '#c06aff', '#5affe0'], { drag: 1, trail: 0.1 }); for (let i = 0; i < 3; i++) bolt(s, cx, cy, cx + Math.cos(i * 2.1 + 0.4) * M * 0.6, cy + Math.sin(i * 2.1 + 0.4) * M * 0.45, '#8affe8', 0.7, 0.45); });
    for (let i = 0; i < 2; i++) s.at(blow + 0.02 + i * 0.2, () => shock(s, cx, cy, ['#eafffb', '#c06aff'][i], Math.hypot(W, H) * 0.6, 1.3, 0.12));
    twinkles(s, fuse, 6.8, 46, ['#ffffff', '#b5fff4', '#c8b8ff']);
  },
};

/* ---------- Diamond: every rank comes together ---------- */
// A cut stone turning about its upright axis: crown facets above the girdle, pavilion facets down to the point.
function diamond(g, s, x, y, r, spin, a) {
  const n = 10, tilt = 0.2, girdle = [], table = [];
  for (let i = 0; i < n; i++) { const f = spin + (i / n) * TAU; girdle.push([x + Math.cos(f) * r, y + Math.sin(f) * r * tilt, Math.sin(f), f]); table.push([x + Math.cos(f) * r * 0.56, y - r * 0.36 + Math.sin(f) * r * 0.56 * tilt]); }
  const tip = [x, y + r * 1.05], faces = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, m = spin + ((i + 0.5) / n) * TAU, z = Math.sin(m), lit = clamp(0.5 + 0.5 * Math.cos(m * 2 + s.t * 2.2)), hue = ['#7ea2ff', '#c8b8ff', '#8ae8ff', '#ffd0f0', '#b8ffe8'][i % 5];
    faces.push({ z, pts: [girdle[i], girdle[j], tip], c: mix(mix('#1a2470', hue, 0.55), '#ffffff', lit * 0.55 * (0.5 + 0.5 * z)) });
    faces.push({ z: z + 0.01, pts: [girdle[i], girdle[j], table[j], table[i]], c: mix(mix('#3a4aa8', hue, 0.45), '#ffffff', lit * 0.75 * (0.5 + 0.5 * z)) });
  }
  g.save(); g.globalAlpha = a; g.lineJoin = 'round';
  for (const f of faces.sort((p, q) => p.z - q.z)) { g.fillStyle = f.c; g.globalAlpha = a * (f.z < 0 ? 0.55 : 1); g.beginPath(); for (const p of f.pts) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, r * 0.012); g.stroke(); }
  g.globalAlpha = a; g.fillStyle = across(g, ['#dfe8ff', '#ffffff', '#b8c8ff', '#ffffff'], x - r * 0.56, y - r * 0.4, x + r * 0.56, y - r * 0.3); g.beginPath(); for (const p of table) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); g.stroke();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const q = (s.t * 0.7 + i * 0.27) % 1, p = girdle[(i * 3) % n]; if (p[2] > 0) s.glow(p[0], p[1] - r * 0.15 * q, r * 0.18, '#ffffff', a * Math.sin(q * Math.PI)); }
  g.restore();
}
const GEM1 = ['gem', '#7ea2ff', '#ffffff', '#35429c'], GEM2 = ['gem', '#c8b8ff', '#ffffff', '#5a3a9c'], GEM3 = ['gem', '#8ae8ff', '#ffffff', '#1d62c8'];
const kimCuong = {
  needs: [GEM1, GEM2, GEM3], dur: 8.6, dim: 0.94, still: 5.6, sky: night('#141a4a', '#02020a'),
  run(s) {
    const { W, H, M } = s, cx = W / 2, cy = H * 0.47, r = Math.min(H * 0.24, W * 0.22), born = 1.6, merge = [3.1, 3.4, 3.7, 4], crack = 4.7;
    stars(s, 220, while_(0, 8.4));
    mist(s, [[0.2, 0.3, 0.85, '#3a2a9a', 0.5, 0.06], [0.82, 0.65, 0.85, '#6a2a8a', 0.45, 0.06], [0.75, 0.15, 0.6, '#1a3a9a', 0.45, 0.06], [0.2, 0.85, 0.6, '#1a4a8a', 0.4, 0.06]], while_(0.1, 8.4, 1, 1));
    // power drawn in, lightning round the point it gathers at
    gather(s, cx, cy, 0, born, 300, ['#ffffff', '#9ab4ff', '#c8b8ff', '#8ae8ff'], [0.4, 1.1]);
    for (let i = 0; i < 6; i++) s.at(0.4 + i * 0.2, () => { const a = rnd(0, TAU); bolt(s, cx + Math.cos(a) * M * 0.55, cy + Math.sin(a) * M * 0.4, cx, cy, '#9ab4ff', 0.8, 0.35); });
    s.at(born, () => { s.shake(1); flash(s, '#e8eeff', 0.85, 0.9); burst(s, cx, cy, 220, M * 1.5, ['#ffffff', '#9ab4ff', '#c8b8ff']); });
    for (let i = 0; i < 3; i++) s.at(born + 0.02 + i * 0.2, () => shock(s, cx, cy, ['#ffffff', '#9ab4ff', '#c8b8ff'][i], M * 1.1, 1.3, 0.12));
    // the colours a stone throws about
    for (const [i, c] of ['#ff6a8a', '#ffd75e', '#6affb0', '#6ac8ff', '#b07cff'].entries()) rays(s, c, 4, () => [cx, cy], while_(born + i * 0.06, crack + 0.1, 0.6, 0.2), 0.95);
    s.join({ z: 6, draw(g) { const t = s.t, k = out(ramp(t, born, born + 0.5)) * (1 - ramp(t, crack, crack + 0.05)); if (k <= 0) return; const q = 1 + 0.12 * Math.max(0, ...merge.map((m) => (t > m ? Math.exp(-(t - m) * 7) : 0))); g.save(); g.globalCompositeOperation = 'lighter'; s.glow(cx, cy, r * 2.4, '#7ea2ff', 0.55 * k, false); g.restore(); diamond(g, s, cx, cy - r * 0.2 + Math.sin(t * 1.8) * r * 0.04, r * k * q, t * 0.9, k); } });
    // the four lower ranks circle the stone and fall into it one by one
    for (const [i, tier] of ['bronze', 'silver', 'gold', 'plat'].entries()) {
      const a0 = (i / 4) * TAU, m = merge[i];
      Crest(s, tier, (t) => { const k = ramp(t, m - 0.45, m) ** 2, orbit = a0 + t * 1.4, R = r * 1.9 * (1 - k); return [cx + Math.cos(orbit) * R, cy + Math.sin(orbit) * R * 0.45, r * 0.62 * (1 - k * 0.7), while_(born + 0.2 + i * 0.12, m, 0.4, 0.05)(t), Math.cos(t * 2 + i), -1]; }, Math.sin(a0) > 0 ? 7 : 5);
      s.at(m, () => { s.shake(0.3); shock(s, cx, cy, TIERS[tier].light, M * 0.6, 0.8); burst(s, cx, cy, 50, M * 0.7, [TIERS[tier].light, '#ffffff']); });
    }
    // it breaks, and the shield of the highest rank stands where it was
    s.at(crack, () => {
      s.shake(1); flash(s, '#ffffff', 1, 1);
      for (let i = 0; i < 520 * s.q; i++) { const a = rnd(0, TAU), v = rnd(0.25, 2.3) * M; s.light.emit({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.8, life: rnd(0.9, 1.9), size: rnd(1, 3), color: pick(['#ffffff', '#9ab4ff', '#c8b8ff', '#8ae8ff', '#ffd0f0']), trail: 0.1 }); }
      for (let i = 0; i < 40 * s.q; i++) { const a = rnd(0, TAU), v = rnd(0.3, 1.1) * M; s.air.emit({ m: pick([GEM1, GEM2, GEM3]), x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - M * 0.3, g: M * 0.9, drag: 0.6, size: rnd(0.03, 0.07) * M, vr: rnd(-6, 6), glow: '#9ab4ff', lit: 0.5, life: rnd(2, 3.2) }); }
    });
    for (const [i, c] of ['#ffffff', '#ff8ac8', '#ffd75e', '#6affb0', '#6ac8ff', '#b07cff'].entries()) s.at(crack + 0.02 + i * 0.12, () => shock(s, cx, cy, c, Math.hypot(W, H) * 0.62, 1.4, 0.1));
    rays(s, '#9ab4ff', 22, () => [cx, cy], while_(crack, 8.4, 0.3, 1), 1.1);
    // a slow ring of light behind the shield, the colours running round it
    s.join({ z: 4, add: true, draw(g) { const k = while_(crack, 8.4, 0.5, 1)(s.t); if (k <= 0) return; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU + s.t * 0.6, R = r * 1.55; s.glow(cx + Math.cos(a) * R, cy + Math.sin(a) * R, r * 0.16, ['#ff8ac8', '#ffd75e', '#6affb0', '#6ac8ff', '#b07cff', '#ffffff'][i % 6], k * (0.35 + 0.35 * Math.sin(a * 3 - s.t * 4)), false); } } });
    Crest(s, 'gem', (t) => [cx, cy + Math.sin(t * 1.5) * r * 0.04, r * 1.7 * back(ramp(t, crack, crack + 0.6)), while_(crack, 8.4, 0.1, 0.9)(t), 1, glint(t, crack + 0.9, 7)], 6);
    // five stars over it, one for every rank
    s.join({ z: 7, add: true, draw() { const k = ramp(s.t, crack + 0.6, crack + 1.4) * (1 - ramp(s.t, 7.6, 8.4)); for (let i = 0; i < 5; i++) { const e = clamp(k * 5 - i), a = -Math.PI / 2 + (i - 2) * 0.32, R = r * 1.25; if (e > 0) { s.glow(cx + Math.cos(a) * R, cy - r * 0.15 + Math.sin(a) * R, r * 0.22 * back(e), Object.values(TIERS)[i].light, 0.9); s.glow(cx + Math.cos(a) * R, cy - r * 0.15 + Math.sin(a) * R, r * 0.1, '#ffffff', e); } } } });
    falling(s, { m: [GEM1, GEM2, GEM3], n: 16, from: crack + 0.4, to: 7.4, size: [0.025, 0.07], v: 0.35, vr: 3, glow: '#9ab4ff', lit: 0.4, shine: '#ffffff', flip: 0.6 });
    for (let i = 0; i < 6; i++) s.at(crack + 1 + i * 0.35, () => shell(s, pick([rnd(0.05, 0.25), rnd(0.75, 0.95)]) * W, rnd(0.08, 0.3) * H, pick(['ring', 'double', 'crackle']), pick(['#9ab4ff', '#c8b8ff', '#ffffff', '#8ae8ff']), 1));
    twinkles(s, born, 8, 60, ['#ffffff', '#c8d8ff', '#ffd0f0']);
  },
};

export const RANK_SCENES = { 'hang-dong': dong, 'hang-bac': bac, 'hang-vang': vang, 'hang-bach-kim': bachKim, 'hang-kim-cuong': kimCuong };
