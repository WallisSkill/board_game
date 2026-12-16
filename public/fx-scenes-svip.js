// The victory effect of SVIP (vip.js, fx:svip), worn only while it lasts: sparks of every colour gather, a rainbow opens,
// a crown comes down through it, and SVIP is written under it while fireworks go up. What a scene is: see fx-scenes.js.
import { TAU, rnd, pick, ramp, out, lerp, actors, shell } from './fx-stage.js';
import { Crown } from './fx-things.js';
import { night, while_, twinkles, confetti } from './fx-scenes-small.js';

const { flash, shock, rays, mist } = actors;
const RAINBOW = ['#ff4d5e', '#ffb52e', '#ffe45c', '#4fe08a', '#4fb4ff', '#b07cff', '#ff7ac8'];
const burst = (s, x, y, n, v, colors) => { for (let i = 0; i < n * s.q; i++) { const a = rnd(0, TAU), q = rnd(0.15, 1) * v; s.light.emit({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 1.6, life: rnd(0.6, 1.7), size: rnd(1.2, 3.2), color: pick(colors), trail: 0.06, g: 60 }); } };
const coins = (s, from, to, n) => s.every(from, to, n, () => s.air.emit({ shape: 'coin', x: rnd(0, s.W), y: -30, vy: rnd(0.25, 0.6) * s.H, g: s.H * 0.5, size: rnd(0.032, 0.065) * s.M, flip: rnd(0.8, 2), vr: rnd(-2, 2), shine: '#ffe9a0', floor: 0.45, life: 3.4 }));

const svip = {
  dur: 8.6, dim: 0.88, still: 4.6, sky: night('#2a1050', '#05020c'),
  run(s) {
    const { W, H, M } = s, cx = W / 2, cy = H * 0.4, size = Math.min(W * 0.5, H * 0.5);
    mist(s, RAINBOW.map((c, i) => [i / 6, 0.15 + (0.7 * ((i * 3) % 7)) / 7, 0.55, c, 0.26, 0.1]), while_(0.1, 8.4, 1, 1));
    // sparks of every colour, drawn in to where the crown will be
    s.every(0, 1.3, 280, () => { const a = rnd(0, TAU), d = M * rnd(0.5, 1), t = 0.7; s.light.emit({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: (-Math.cos(a) * d) / t, vy: (-Math.sin(a) * d) / t, life: t, size: rnd(1.2, 2.8), color: pick(RAINBOW), to: '#ffffff', trail: 0.07 }); });
    // a rainbow behind it, opening from the top
    s.join({ z: -4, add: true, draw(g) {
      const k = while_(1.3, 8.3, 1, 1)(s.t);
      if (k <= 0.01) return;
      const open = out(ramp(s.t, 1.3, 2.6)), from = Math.PI + ((1 - open) * Math.PI) / 2, to = TAU - ((1 - open) * Math.PI) / 2;
      g.lineWidth = size * 0.055;
      RAINBOW.forEach((c, i) => { g.globalAlpha = k * (0.45 + 0.15 * Math.sin(s.t * 3 + i)); g.strokeStyle = c; g.beginPath(); g.arc(cx, cy + size * 0.6, size * (1.12 - i * 0.065), from, to); g.stroke(); });
    } });
    const c = s.join(new Crown(s, { x: cx, y: -size, size: size * 0.86, k: while_(1.2, 8.4, 0.4, 0.9) }));
    s.join({ z: -99, step() { c.y = lerp(-size, cy, out(ramp(s.t, 1.2, 2.4))) + Math.sin(s.t * 1.7) * size * 0.02; } });
    for (const [i, color] of ['#ff7ac8', '#4fb4ff', '#ffe45c'].entries()) rays(s, color, 7, () => [cx, c.y], while_(1.6 + i * 0.15, 8.2, 0.6, 1));
    s.at(2.35, () => { s.shake(0.9); flash(s, '#ffffff', 0.7, 0.8); burst(s, cx, cy, 230, M * 1.35, RAINBOW); });
    RAINBOW.forEach((color, i) => s.at(2.36 + i * 0.12, () => shock(s, cx, cy, color, M * (0.8 + i * 0.07), 1.2)));
    // SVIP in gold and every colour, under the crown
    s.join({ z: 9, draw(g) {
      const k = while_(2.6, 8.3, 0.6, 0.9)(s.t);
      if (k <= 0.01) return;
      const fs = size * 0.3 * (1 + 0.15 * (1 - out(ramp(s.t, 2.6, 3.3)))), y = cy + size * 0.7, f = g.createLinearGradient(cx - fs * 1.4, 0, cx + fs * 1.4, 0);
      RAINBOW.forEach((col, i) => f.addColorStop(i / (RAINBOW.length - 1), col));
      g.save(); g.globalCompositeOperation = 'lighter'; s.glow(cx, y, fs * 1.7, '#ffd75e', 0.4 * k, false); g.restore();
      g.save(); g.globalAlpha = k; g.font = `800 ${fs}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.lineWidth = fs * 0.12; g.strokeStyle = '#2a0a3a'; g.strokeText('SVIP', cx, y);
      g.fillStyle = f; g.fillText('SVIP', cx, y);
      g.globalAlpha = k * 0.5 * Math.max(0, Math.sin(s.t * 2.2)); g.fillStyle = '#ffffff'; g.fillText('SVIP', cx, y);
      g.restore();
    } });
    for (let i = 0; i < 11; i++) s.at(2.8 + i * 0.45, () => shell(s, pick([rnd(0.05, 0.3), rnd(0.7, 0.95)]) * W, rnd(0.08, 0.35) * H, undefined, pick(RAINBOW)));
    confetti(s, 2.4, 100); confetti(s, 4.8, 70); coins(s, 2.5, 6.6, 22); twinkles(s, 1, 8, 60, RAINBOW);
  },
};

export const SVIP_SCENES = { svip };
