// What each victory effect shows. A scene: { needs: motifs to load first, dur: seconds, dim: how dark the page gets behind it,
// still: the moment shown in the shop, sky: what the dark is made of, run(s): puts everything on the stage }.
import { TAU, RAD, rnd, pick, lerp, clamp, ramp, out, inOut, actors, shell, Fire, COLORS } from './fx-stage.js';
import { Dragon, Phoenix, Galaxy, wing, feather, lay, DRAGON_PARTS, ICE } from './fx-beasts.js';
import { PAINTED } from './fx-paint.js';
import { Crown, Lotus, Peacock, Gathered, sword, meteor, blast, claws, frost, spots } from './fx-things.js';
import { SMALL, night, while_, falling, stars, twinkles, confetti } from './fx-scenes-small.js';
import { RANK_SCENES } from './fx-scenes-rank.js';
import { STREAK } from './fx-scenes-streak.js';
import { SVIP_SCENES } from './fx-scenes-svip.js';
import { MORE } from './fx-scenes-more.js';

const { flash, shock, rays, mist, bolt } = actors;
// A burst of sparks in every direction.
const burst = (s, x, y, n, v, colors, more = {}) => { for (let i = 0; i < n * s.q; i++) { const a = rnd(0, TAU), q = rnd(0.15, 1) * v; s.light.emit({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 1.6, life: rnd(0.6, 1.6), size: rnd(1.1, 3), color: pick(colors), trail: 0.06, g: 60, ...more }); } };
const coins = (s, from, to, n) => s.every(from, to, n, () => s.air.emit({ shape: 'coin', x: rnd(0, s.W), y: -30, vy: rnd(0.25, 0.6) * s.H, g: s.H * 0.5, size: rnd(0.032, 0.065) * s.M, flip: rnd(0.8, 2), vr: rnd(-2, 2), shine: '#ffe9a0', floor: 0.45, life: 3.4 }));
const MASK = ['mask', '#ffd98a', '#ff4f8a', '#3a1060'], BFLY = ['butterfly', '#6affc8', '#f0ffb0', '#0f4a3a'], BFLY2 = ['butterfly', '#8ad0ff', '#ffffff', '#0c3f7a'], FLAKE = ['snow', '#f2fbff', '#ffffff', '#9fd0ff'];

// The dragon flies in, coils round the middle, roars fire and leaves; o: its colours (painted pieces: fx-beasts.js).
const dragon = (o) => ({
  needs: DRAGON_PARTS, dur: 8.2, dim: 0.82, still: 4.5, sky: o.sky,
    run(s) {
      const { W, H, M } = s, R = M * 0.34, cx = W / 2, cy = H * 0.47, wide = M * 0.125;
      mist(s, [[0.2, 0.75, 0.6, o.mists[0], 0.5, 0.1], [0.8, 0.7, 0.65, o.mists[1], 0.45, 0.08], [0.5, 0.15, 0.7, o.mists[2], 0.5, 0.1], [0.1, 0.2, 0.45, o.mists[0], 0.35, 0.1], [0.92, 0.2, 0.5, o.mists[1], 0.4, 0.1]], while_(0.1, 8));
      const d = s.join(new Dragon(s, { wide, long: M * 3.1, roar: [4.05, 5.35], c: o.c, paint: o.paint,
        at: [[-M * 0.5, H * 0.95], [-M * 0.1, H * 0.86], [cx - R * 1.1, cy + R * 1.25], [cx + R * 0.5, cy + R * 1.15], [cx + R * 1.65, cy + R * 0.1], [cx + R * 0.75, cy - R * 1.02], [cx - R * 0.9, cy - R * 0.95], [cx - R * 1.55, cy - R * 0.02], [cx - R * 0.85, cy + R * 0.62], [cx - R * 0.15, cy + R * 0.3], [cx + R * 0.5, cy + R * 0.02], [W * 0.9 + M * 0.2, -M * 0.12], [W + M * 1.6, -M * 1.3], [W + M * 3.2, -M * 2.6], [W + M * 4, -M * 3.2]],
        plan: [[0.2, 0], [4, 9.1], [5.45, 9.75], [8, 13.9]] }));
      const fire = s.join(new Fire(o.fire || 0));
      for (const [t, x] of [[0.9, 0.16], [1.9, 0.86], [3.1, 0.3], [4.1, 0.72], [4.5, 0.12], [6, 0.5]]) s.at(t, () => { bolt(s, x * W, -10, (x + rnd(-0.12, 0.12)) * W, H * rnd(0.6, 0.95), o.bolt, 1.2); flash(s, o.light, 0.22, 0.5); });
      rays(s, o.rays, 16, () => [cx, cy], while_(3.6, 7.4, 0.8, 1.4));
      s.at(4.1, () => { s.shake(1); flash(s, o.light, 0.6, 0.7); });
      for (let i = 0; i < 3; i++) s.at(4.12 + i * 0.28, () => shock(s, d.mouth[0], d.mouth[1], o.rays, M * 0.8, 1.1));
      s.every(4.1, 5.3, 90, () => { const [x, y, a] = d.mouth, q = a + rnd(-0.22, 0.22), v = rnd(1, 2.1) * M; fire.emit(x, y, Math.cos(q) * v, Math.sin(q) * v, rnd(0.03, 0.06) * M, 0.95); s.light.emit({ x, y, vx: Math.cos(q) * v * 1.3, vy: Math.sin(q) * v * 1.3, life: rnd(0.5, 1.2), size: rnd(1.4, 3), color: o.spark[0], to: o.spark[1], drag: 1, trail: 0.05, g: 120 }); });
      if (o.coins) s.every(4.3, 7, 26, () => s.air.emit({ shape: 'coin', x: rnd(0, W), y: -30, vy: rnd(0.25, 0.6) * H, g: H * 0.5, size: rnd(0.032, 0.06) * M, flip: rnd(0.8, 2), vr: rnd(-2, 2), shine: '#ffe9a0', floor: 0.45, life: 3.4 }));
    },
});
const phoenix = (o) => ({
  dur: 7.8, dim: 0.8, still: 3.15, sky: o.sky,
    run(s) {
      const { W, H, M } = s, size = Math.min(W * 0.47, H * 0.53), cx = W / 2, fire = s.join(new Fire());
      mist(s, [[0.3, 0.8, 0.7, '#a82a08', 0.5, 0.1], [0.72, 0.78, 0.7, '#c8400c', 0.45, 0.1], [0.5, 0.35, 0.8, '#7a1408', 0.5, 0.05]], while_(0.1, 7.6));
      s.every(0, 6.2, 60, () => fire.emit(rnd(-0.05, 1.05) * W, H + 10, rnd(-20, 20), -rnd(0.05, 0.3) * M, rnd(0.03, 0.07) * M, 1.1));
      s.every(0.1, 1.3, 190, () => { const a = rnd(0, TAU), d = M * rnd(0.35, 0.8), t = 0.75; s.light.emit({ x: cx + Math.cos(a) * d, y: H * 0.72 + Math.sin(a) * d * 0.6, vx: (-Math.cos(a) * d) / t, vy: (-Math.sin(a) * d * 0.6) / t, life: t, size: rnd(1.2, 2.8), color: '#ffb52e', to: '#fff3c0', swirl: 1.2, trail: 0.05 }); });
      s.at(1.35, () => { s.shake(0.9); flash(s, '#ffdf9a', 0.75, 0.8); shock(s, cx, H * 0.72, '#ff8a1f', M * 0.95, 1.2); for (let i = 0; i < 170 * s.q; i++) { const a = rnd(0, TAU), v = rnd(0.2, 1.3) * M; s.light.emit({ x: cx, y: H * 0.72, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.8, life: rnd(0.7, 1.7), size: rnd(1.4, 3.4), color: '#ffd23c', to: '#e0240a', trail: 0.06, g: 60 }); } });
      const p = s.join(new Phoenix(s, { x: cx, y: H * 0.8, size, plan(t) {
        const rise = out(ramp(t, 1.35, 2.5)), go = ramp(t, 5.9, 7.2) ** 2.4, beat = Math.max(0, t - 2.4);
        return { x: cx + Math.sin(t * 0.9) * size * 0.04, y: lerp(H * 0.8, H * 0.4, rise) - go * H * 1.5 - Math.sin(beat * 3.6) * size * 0.045, open: out(ramp(t, 1.35, 2.35)), up: t < 2.4 ? lerp(-0.9, 1, inOut(ramp(t, 1.5, 2.4))) : 0.28 + 0.72 * Math.cos(beat * 3.6) };
      } }), 1.35);
      rays(s, '#ff8a1f', 18, () => [p.x, p.y], while_(1.5, 7, 0.8, 1));
      for (const t of [3.3, 5]) s.at(t, () => { s.shake(0.45); shock(s, p.x, p.y, '#ffb52e', M * 0.9, 1.1); for (let i = 0; i < 60 * s.q; i++) { const a = rnd(0.1, Math.PI - 0.1); fire.emit(p.x + rnd(-0.5, 0.5) * size, p.y + size * 0.1, Math.cos(a) * rnd(0.2, 0.7) * M, Math.sin(a) * rnd(0.2, 0.8) * M, rnd(0.02, 0.05) * M, 0.9); } });
    },
});

export const SCENES = {
  ...PAINTED, // beasts that are a painting (fx-paint.js)
  rong: dragon({ paint: 'gold', sky: night('#4a1c08', '#090306'), mists: ['#8a3a10', '#a8560f', '#5a1a2a'], bolt: '#ffd98a', light: '#fff0c0', rays: '#ffc23c', spark: ['#ffe06a', '#ff3a0a'], coins: true }),
  'bang-long': dragon({ paint: 'ice', c: ICE, fire: 1, sky: night('#0c2a4a', '#02060e'), mists: ['#1a5a8a', '#2a7ab0', '#123a6a'], bolt: '#bfe8ff', light: '#e0f6ff', rays: '#7ad4ff', spark: ['#ffffff', '#3fa8ff'] }),
  phuong: phoenix({ paint: 'gold', sky: night('#4a0f08', '#0a0204') }),
  'chu-tuoc': phoenix({ paint: 'red', sky: night('#4a0610', '#0a0103') }),
  'ngan-ha': {
    dur: 8, dim: 0.94, still: 3.6, sky: night('#141040', '#020108'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.46, size = Math.max(M * 0.62, Math.min(W * 0.5, H * 0.85));
      mist(s, [[0.2, 0.3, 0.8, '#3a1a8a', 0.55, 0.06], [0.82, 0.65, 0.85, '#7a1a6a', 0.45, 0.06], [0.75, 0.15, 0.6, '#10408a', 0.5, 0.06], [0.2, 0.85, 0.6, '#0a4a7a', 0.4, 0.06]], while_(0.2, 7.8, 1.2, 1));
      const far = Array.from({ length: Math.round(260 * s.q) }, () => [rnd(0, W), rnd(0, H), rnd(0.6, 1.9), rnd(0, TAU), pick(['#ffffff', '#bcd0ff', '#ffe0c0'])]), there = while_(0.1, 7.9);
      s.join({ z: -6, add: true, draw(g) { const k = there(s.t); for (const [x, y, r, p, c] of far) { g.globalAlpha = k * (0.35 + 0.6 * Math.abs(Math.sin(s.t * 1.7 + p))); g.fillStyle = c; g.fillRect(x, y, r, r); } } });
      s.at(0.55, () => { flash(s, '#d8c8ff', 0.8, 0.9); s.shake(0.6); shock(s, cx, cy, '#b08aff', M * 1.1, 1.6, 0.1); });
      s.join(new Galaxy(s, { x: cx, y: cy, size, grow: (t) => out(ramp(t, 0.5, 2.6)) * (1 - ramp(t, 5.3, 6.05) ** 3) * (1 + 0.05 * Math.sin(t)) }));
      s.every(2, 5, 2.4, () => s.light.emit({ x: rnd(-0.1, 0.8) * W, y: rnd(-0.05, 0.35) * H, vx: W * 0.9, vy: W * 0.36, life: 0.8, size: 2.6, color: '#cfe4ff', trail: 0.16 }));
      s.every(5.3, 6, 260, () => { const a = rnd(0, TAU), d = size * rnd(0.6, 1.2), t = 0.5; s.light.emit({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.6, vx: (-Math.cos(a) * d) / t, vy: (-Math.sin(a) * d * 0.6) / t, life: t, size: 1.7, color: pick(['#b08aff', '#7af0ff', '#ff9ae0']), trail: 0.08 }); });
      s.at(6.05, () => {
        s.shake(1); flash(s, '#ffffff', 1, 1);
        for (let i = 0; i < 620 * s.q; i++) { const a = rnd(0, TAU), v = rnd(0.25, 2.4) * M; s.light.emit({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.7, life: rnd(0.9, 1.9), size: rnd(1, 3), color: pick(['#ffffff', '#b08aff', '#7af0ff', '#ff8ae0', '#ffe0a0']), trail: 0.11 }); }
      });
      for (const [i, c] of ['#ffffff', '#7af0ff', '#b08aff', '#ff8ae0'].entries()) s.at(6.06 + i * 0.16, () => shock(s, cx, cy, c, Math.hypot(W, H) * 0.62, 1.4, 0.12));
    },
  },

  'dai-tiec': {
    dur: 8.4, dim: 0.86, still: 3.42, sky: night('#1a1440', '#03030c'),
    run(s) {
      const { W, H } = s;
      stars(s, 160, while_(0, 8.2));
      for (let i = 0; i < 9; i++) s.at(0.05 + i * 0.3, () => shell(s));
      for (let i = 0; i < 7; i++) s.at(2.7 + i * 0.09, () => shell(s, W * (0.08 + i * 0.14), H * (0.36 - Math.sin((i / 6) * Math.PI) * 0.2), 'double', COLORS[i], 0.8));
      for (let i = 0; i < 4; i++) s.at(3.7 + i * 0.16, () => shell(s, W * [0.2, 0.8, 0.4, 0.6][i], H * 0.3, 'ring', COLORS[i + 2], 1.15));
      confetti(s, 4.2, 80);
      for (let i = 0; i < 7; i++) s.at(4.55 + i * 0.05, () => shell(s, W * (0.06 + i * 0.147), H * rnd(0.1, 0.24), 'willow', '#ffcf6a', 1.35));
      s.at(5.4, () => { s.shake(0.8); flash(s, '#fff0d0', 0.5, 0.8); });
      for (let i = 0; i < 9; i++) s.at(5.7 + i * 0.09, () => shell(s, undefined, undefined, pick(['ball', 'crackle', 'double']), undefined, 1.1));
      s.every(0, 5, 9, () => { const x = pick([0.03, 0.97]) * W; for (let i = 0; i < 9; i++) s.light.emit({ x, y: H, vx: rnd(-110, 110), vy: -rnd(0.4, 1) * H, g: H * 0.8, life: rnd(0.6, 1.3), size: rnd(1, 2.4), color: '#ffd98a', trail: 0.05 }); });
    },
  },
  'thien-thach': {
    dur: 8, dim: 0.86, still: 2.45, sky: (g, W, H) => { const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#12040a'); f.addColorStop(0.6, '#4a1006'); f.addColorStop(1, '#a8360a'); return f; },
    run(s) {
      const { W, H, M } = s, fire = s.join(new Fire());
      stars(s, 120, while_(0, 5));
      mist(s, [[0.2, 0.92, 0.9, '#c8400c', 0.6, 0.12], [0.75, 0.95, 0.95, '#a82a08', 0.6, 0.12], [0.5, 0.2, 0.9, '#5a1408', 0.5, 0.1]], while_(0, 7.8));
      for (let i = 0; i < 13; i++) { const x = ((i * 0.618) % 1) * W, d = rnd(0.28, 0.5) * W, dur = rnd(0.95, 1.4); s.at(0.1 + i * 0.3, () => meteor(s, fire, x - d, -M * 0.25, x, H * rnd(0.84, 0.97), rnd(0.04, 0.095) * M, dur)); }
      // the great one
      s.at(3.9, () => meteor(s, fire, W * 0.05, -H * 0.5, W * 0.52, H * 0.62, M * 0.26, 1.7, false));
      s.every(4.2, 5.6, 1 / 0.09, () => s.shake(0.35));
      s.at(5.6, () => { s.shake(1); flash(s, '#ffffff', 1, 1.1); blast(s, fire, W * 0.52, H * 0.62, 1.9); burst(s, W * 0.52, H * 0.62, 260, M * 2.2, ['#ffffff', '#ffe08a', '#ff8a1f'], { to: '#e02a06', drag: 0.9 }); });
      for (const [i, c] of ['#ffffff', '#ffb04a', '#ff5a14'].entries()) s.at(5.62 + i * 0.17, () => shock(s, W * 0.52, H * 0.62, c, Math.hypot(W, H) * 0.65, 1.3, 0.16));
      s.every(0.5, 7.4, 70, () => s.light.emit({ x: rnd(0, W), y: H * rnd(0.5, 1), vx: rnd(-30, 60), vy: -rnd(20, 200), life: rnd(0.8, 2.2), size: rnd(0.9, 2.4), color: '#ffb04a', to: '#c81e06', wind: 180 }));
    },
  },
  'dang-quang': {
    dur: 8.4, dim: 0.84, still: 4.4, sky: night('#3a1252', '#08020e'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.4, size = Math.min(W * 0.62, H * 0.6), c = s.join(new Crown(s, { x: cx, y: -size, size, k: while_(0.7, 8.2, 0.4, 0.9) }));
      mist(s, [[0.2, 0.3, 0.8, '#6a2a9a', 0.5, 0.06], [0.82, 0.35, 0.8, '#8a2a7a', 0.5, 0.06], [0.5, 0.95, 0.9, '#a8661a', 0.45, 0.05]], while_(0, 8.2));
      spots(s, ['#ffd75e', '#c08aff', '#ff8ac8', '#ffd75e', '#8ab8ff'], while_(0.1, 8, 0.6));
      s.join({ z: -99, step() { const k = ramp(s.t, 0.7, 2.2); c.y = lerp(-size, cy, out(k)) + Math.sin(s.t * 1.7) * size * 0.02; } });
      // a pillar of light it comes down in
      s.join({ z: -3, add: true, draw(g) { const k = while_(0.4, 7.8, 0.8)(s.t), w = size * (0.62 + 0.04 * Math.sin(s.t * 5)), f = g.createLinearGradient(cx - w, 0, cx + w, 0); f.addColorStop(0, 'rgba(255,200,90,0)'); f.addColorStop(0.35, 'rgba(255,214,120,.35)'); f.addColorStop(0.5, 'rgba(255,248,220,.7)'); f.addColorStop(0.65, 'rgba(255,214,120,.35)'); f.addColorStop(1, 'rgba(255,200,90,0)'); g.globalAlpha = k * 0.8; g.fillStyle = f; g.fillRect(cx - w, -10, w * 2, H + 20); } });
      s.at(2.15, () => { s.shake(0.8); flash(s, '#fff0c0', 0.7, 0.8); burst(s, cx, cy, 200, M * 1.3, ['#ffffff', '#ffd75e', '#ffb0e0']); });
      for (let i = 0; i < 3; i++) s.at(2.16 + i * 0.22, () => shock(s, cx, cy, ['#ffe9a0', '#ffc23c', '#c08aff'][i], M * 1.05, 1.2));
      rays(s, '#ffd04a', 20, () => [cx, c.y], while_(1.8, 8, 0.6, 1));
      // swords of honour on both sides
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) s.join({ z: 1, t: 0, step(dt) { this.t += dt; }, draw(g) { const k = out(ramp(this.t, 0, 0.5)) * (1 - ramp(s.t, 7.4, 8)), l = H * 0.6, x = cx + side * (size * 0.62 + i * Math.min(W * 0.085, size * 0.2)), y = H * 1.02 + l * 0.62 * (1 - k); g.globalAlpha = k; g.save(); g.translate(x, y); g.rotate(-side * 0.14); g.drawImage(sword(), -l * 0.111, -l, l * 0.222, l); g.restore(); g.globalCompositeOperation = 'lighter'; s.glow(x + side * l * 0.13, y - l * 0.97, M * 0.05, '#dfeaff', k * (0.4 + 0.6 * Math.max(0, Math.sin(s.t * 3 - i)))); } }, 2.5 + i * 0.16);
      for (let i = 0; i < 9; i++) s.at(2.7 + i * 0.42, () => shell(s, pick([rnd(0.05, 0.27), rnd(0.73, 0.95)]) * W, rnd(0.1, 0.36) * H));
      confetti(s, 2.3, 80); confetti(s, 4.6, 60); coins(s, 2.4, 6.4, 18); twinkles(s, 1, 7.6, 50, ['#fff3c4', '#ffd0f0', '#ffffff']);
    },
  },

  /* ---------- Epic ---------- */
  'vuong-mien': {
    dur: 6.8, dim: 0.74, still: 2.9, sky: night('#4a3008', '#0e0802'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.44, size = Math.min(W * 0.58, H * 0.58), c = s.join(new Crown(s, { x: cx, y: cy, size, k: while_(1.1, 6.6, 0.5, 0.8) }));
      s.every(0, 1.15, 320, () => { const a = rnd(0, TAU), d = M * rnd(0.5, 1), t = 0.7, k = rnd(0, TAU), x = cx + Math.cos(k) * size * 0.45, y = cy + Math.sin(k) * size * 0.2; s.light.emit({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: (-Math.cos(a) * d) / t, vy: (-Math.sin(a) * d) / t, life: t, size: rnd(1, 2.6), color: '#ffc23c', to: '#fff6d0', trail: 0.06 }); });
      s.at(1.2, () => { s.shake(0.7); flash(s, '#fff0c0', 0.65, 0.7); shock(s, cx, cy, '#ffc23c', M * 0.95, 1.2); burst(s, cx, cy, 170, M * 1.2, ['#ffffff', '#ffd75e', '#ff9a1e']); });
      s.join({ z: -99, step() { c.y = cy + Math.sin(s.t * 1.8) * size * 0.025; } });
      rays(s, '#ffc23c', 18, () => [cx, cy], while_(1, 6.6, 0.6, 0.9)); coins(s, 1.4, 4.8, 26); twinkles(s, 0.8, 6, 36, ['#fff3c4', '#ffffff']);
    },
  },
  'thien-than': {
    dur: 7, dim: 0.72, still: 3.1, sky: night('#3a4a7a', '#070a18'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.47, size = Math.min(W * 0.48, H * 0.6), white = [['#ffffff', '#f4f7ff', '#b8c8ee'], ['#ffffff', '#eef2ff', '#a8bce8'], ['#ffffff', '#fbfcff', '#d8e2fa']];
      mist(s, [[0.3, 0.2, 0.9, '#6a8ad8', 0.4, 0.06], [0.75, 0.25, 0.9, '#8a7ac8', 0.4, 0.06], [0.5, 0.95, 1, '#c8a05a', 0.35, 0.05]], while_(0, 6.8));
      rays(s, '#fff0c0', 20, () => [cx, cy - size * 0.2], while_(0.4, 6.8, 1, 1));
      s.join({ z: 3, draw(g) {
        const open = out(ramp(s.t, 0.7, 2.1)), gone = ramp(s.t, 5.8, 6.8), k = ramp(s.t, 0.5, 1) * (1 - gone), beat = s.t - 2.1, up = beat < 0 ? lerp(-0.5, 0.75, inOut(ramp(s.t, 0.7, 2.1))) : 0.38 + 0.4 * Math.cos(beat * 2.5), y = cy - gone * gone * H * 0.7 - Math.sin(beat * 2.5) * size * 0.03;
        if (k <= 0) return;
        g.globalCompositeOperation = 'lighter'; s.glow(cx, y, size * 1.35, '#8fb0ff', 0.4 * k, false); s.glow(cx, y, size * 0.6, '#ffe0a0', 0.4 * k, false); g.globalCompositeOperation = 'source-over';
        for (const side of [-1, 1]) { g.save(); g.globalAlpha = k; g.translate(cx + side * size * 0.03, y); g.scale(side, 1); wing(g, { up, open, size, skins: white, t: s.t }); g.restore(); }
        g.globalCompositeOperation = 'lighter'; s.glow(cx, y, size * 0.3, '#ffe9b8', 0.75 * k);
        // the halo
        const r = size * 0.23, hy = y - size * 0.4; for (const [w, c, a] of [[0.07, '#ffc23c', 0.25], [0.035, '#ffd75e', 0.6], [0.013, '#ffffff', 1]]) { g.globalAlpha = a * k * open; g.strokeStyle = c; g.lineWidth = w * size; g.beginPath(); g.ellipse(cx, hy, r, r * 0.3, 0, 0, TAU); g.stroke(); }
      } });
      s.at(1.05, () => { flash(s, '#ffffff', 0.5, 0.9); shock(s, cx, cy, '#cfe0ff', M * 0.95, 1.3); });
      for (let i = 0; i < 30 * s.q; i++) { const l = rnd(0.09, 0.2) * M, x0 = rnd(0, W), p = rnd(0, TAU), v = rnd(0.12, 0.24) * H; s.join({ z: 6, t: 0, step(dt) { this.t += dt; }, draw(g) { const q = this.t * 1.5 + p, y = -l + v * this.t; if (y > H + l) return; g.globalAlpha = 0.9 * (1 - ramp(s.t, 6.2, 6.9)); lay(g, feather(white[0]), x0 + Math.sin(q) * 70, y, -0.5 + Math.cos(q) * 0.9, l, l * 0.26); } }, rnd(1, 4)); }
      twinkles(s, 0.6, 6.2, 60, ['#ffffff', '#fff0c0', '#d0e0ff']);
    },
  },
  'song-kiem': {
    dur: 6.4, dim: 0.76, still: 1.75, sky: night('#1c2c50', '#04060f'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.45, L = Math.min(H * 1.02, W * 0.95), hit = 1.35;
      mist(s, [[0.25, 0.7, 0.9, '#2a4a8a', 0.45, 0.08], [0.78, 0.65, 0.9, '#3a3a8a', 0.45, 0.08]], while_(0, 6.2));
      s.join({ z: 4, draw(g) {
        const k = ramp(s.t, 0.15, hit) ** 2.6, gone = ramp(s.t, 5.5, 6.2), shiver = s.t > hit ? Math.exp(-(s.t - hit) * 4) * Math.sin(s.t * 70) * 0.05 : 0; if (s.t < 0.15 || gone >= 1) return;
        for (const side of [-1, 1]) { const d = (1 - k) * (W * 0.72 + L * 0.4), a = side * (0.82 + (1 - k) * 2.4 + shiver); g.save(); g.globalAlpha = 1 - gone; g.translate(cx + side * -d, cy + (1 - k) * H * 0.15 + gone * H * 0.2); g.rotate(a); g.drawImage(sword(), -L * 0.111, -L * 0.46, L * 0.222, L); g.restore(); if (k < 1 && k > 0.02) for (let i = 0; i < 3; i++) s.light.emit({ x: cx + side * -d + rnd(-20, 20), y: cy + rnd(-0.3, 0.3) * L * 0.5, vx: side * -60, life: 0.5, size: rnd(1, 2), color: '#bfd4ff' }); }
        g.globalCompositeOperation = 'lighter'; if (k >= 1) { s.glow(cx, cy, M * 0.34 * (1 + 0.08 * Math.sin(s.t * 9)), '#9fc4ff', 0.85 * (1 - gone)); for (const side of [-1, 1]) { const q = ((s.t * 0.55 + side * 0.2) % 1), a = side * 0.82 - Math.PI / 2; s.glow(cx + Math.cos(a) * L * (0.45 * q), cy + Math.sin(a) * L * (0.45 * q), M * 0.07, '#ffffff', Math.sin(q * Math.PI) * 0.9 * (1 - gone)); } }
      } });
      s.at(hit, () => { s.shake(1); flash(s, '#ffffff', 0.9, 0.6); burst(s, cx, cy, 330, M * 2, ['#ffffff', '#ffe9b0', '#9fc4ff', '#ffc24a'], { g: 420, drag: 1, floor: 0.4 }); });
      for (let i = 0; i < 4; i++) s.at(hit + 0.02 + i * 0.17, () => shock(s, cx, cy, ['#ffffff', '#9fc4ff', '#5a8aff', '#9fc4ff'][i], M * (1.2 - i * 0.12), 1.1));
      for (const t of [2.5, 3.3, 4.2]) s.at(t, () => { for (let i = 0; i < 3; i++) { const a = rnd(0, TAU); bolt(s, cx, cy, cx + Math.cos(a) * M * 0.62, cy + Math.sin(a) * M * 0.5, '#8fb0ff', 0.8, 0.4); } burst(s, cx, cy, 70, M * 1.1, ['#ffffff', '#9fc4ff'], { g: 300 }); s.shake(0.35); });
      rays(s, '#7aa4ff', 16, () => [cx, cy], while_(hit, 6.2, 0.3, 1));
    },
  },
  'ho-gam': {
    dur: 6.6, dim: 0.95, still: 2.25, sky: night('#2a1204', '#040100'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.38, gap = Math.min(W * 0.2, M * 0.27), r = M * 0.105;
      mist(s, [[0.3, 0.85, 0.9, '#8a3a08', 0.35, 0.1], [0.75, 0.85, 0.9, '#a84a0a', 0.35, 0.1]], while_(0.8, 6.4));
      // eyes in the dark
      s.join({ z: 2, draw(g) {
        const blink = 1 - ramp(s.t, 1.25, 1.32) * (1 - ramp(s.t, 1.36, 1.44)), k = out(ramp(s.t, 0.35, 0.95)) * blink, rage = ramp(s.t, 1.75, 1.95), gone = ramp(s.t, 5.4, 6.2); if (k <= 0.02) return;
        for (const side of [-1, 1]) {
          const x = cx + side * gap, w = r * (1.3 + rage * 0.15);
          g.globalCompositeOperation = 'lighter'; s.glow(x, cy, r * 3.4, '#ff7a0a', (0.5 + rage * 0.35) * k * (1 - gone), false); g.globalCompositeOperation = 'source-over';
          g.save(); g.globalAlpha = 1 - gone; g.translate(x, cy); g.rotate(side * (0.2 + rage * 0.14)); g.scale(side, 1);
          const lid = new Path2D(); lid.moveTo(-w, r * 0.12); lid.quadraticCurveTo(-w * 0.1, -r * 0.95 * k, w, -r * 0.36 * k); lid.quadraticCurveTo(w * 0.1, r * 0.92 * k, -w, r * 0.12);
          const f = g.createRadialGradient(0, 0, r * 0.05, 0, 0, r * 1.1); f.addColorStop(0, '#fffbd0'); f.addColorStop(0.35, '#ffd21e'); f.addColorStop(0.75, '#f07a08'); f.addColorStop(1, '#7a2402'); g.fillStyle = f; g.fill(lid); g.save(); g.clip(lid);
          g.strokeStyle = 'rgba(140,50,0,.35)'; g.lineWidth = r * 0.025; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); }
          g.fillStyle = '#080200'; g.beginPath(); g.ellipse(0, 0, r * lerp(0.3, 0.12, rage), r * 0.62, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * 0.26, -r * 0.26, r * 0.13, r * 0.09, -0.5, 0, TAU); g.fill(); g.restore();
          g.strokeStyle = '#140600'; g.lineWidth = r * 0.16; g.stroke(lid);
          // the stripes round it, only just lit
          g.lineCap = 'round'; for (const [a, l, q] of [[-100, 1.15, 0.2], [-76, 1.4, 0.24], [-52, 1.25, 0.2], [60, 0.95, 0.16], [84, 1.2, 0.2], [110, 1, 0.16]]) { const b = a * RAD, x0 = Math.cos(b) * w * 1.1, y0 = Math.sin(b) * r * 1.15, x1 = x0 + Math.cos(b) * r * l, y1 = y0 + Math.sin(b) * r * l, f2 = g.createLinearGradient(x0, y0, x1, y1); f2.addColorStop(0, 'rgba(255,140,30,.75)'); f2.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = f2; g.beginPath(); g.moveTo(x0 - r * q * 0.5, y0); g.quadraticCurveTo((x0 + x1) / 2 + r * q, (y0 + y1) / 2, x1, y1); g.quadraticCurveTo((x0 + x1) / 2 - r * q * 0.4, (y0 + y1) / 2, x0 + r * q * 0.6, y0); g.fill(); }
          g.restore();
        }
      } });
      for (const [t, x, y, a, k] of [[1.95, 0.46, 0.5, 0.95, 1.15], [2.75, 0.56, 0.48, 2.2, 1.2], [3.6, 0.5, 0.52, 1.57, 1.35]]) s.at(t, () => { claws(s, x * W, y * H, M * k, a); shock(s, cx, cy + M * 0.1, '#ff8a1f', M * 1.1, 1, 0.1); });
      for (let i = 0; i < 6; i++) s.at(4.3 + i * 0.12, () => { shock(s, cx, cy + M * 0.16, '#ff9a3c', M * 1.2, 1.1, 0.08); s.shake(0.6); });
      s.every(1.9, 5.8, 60, () => s.light.emit({ x: rnd(0, W), y: H, vx: rnd(-30, 30), vy: -rnd(0.15, 0.6) * H, life: rnd(0.9, 2.2), size: rnd(0.9, 2.6), color: '#ffb04a', to: '#c82a04', wind: 180 }));
    },
  },
  'sen-no': {
    dur: 7, dim: 0.76, still: 3.3, sky: night('#143f4a', '#030d12'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.66, size = Math.min(W * 0.74, H * 0.86);
      mist(s, [[0.25, 0.3, 0.9, '#8a2a6a', 0.35, 0.07], [0.78, 0.35, 0.9, '#2a6a8a', 0.4, 0.07], [0.5, 0.95, 1, '#1a7a7a', 0.45, 0.06]], while_(0, 6.8));
      // rings on the water
      s.join({ z: 0, add: true, draw(g) { const k = while_(0.2, 6.6)(s.t); for (let i = 0; i < 6; i++) { const q = ((s.t * 0.22 + i / 6) % 1), r = q * Math.max(W, size) * 0.62; g.globalAlpha = k * (1 - q) * 0.6; g.strokeStyle = '#9fe8e0'; g.lineWidth = 2.5 * (1 - q) + 0.6; g.beginPath(); g.ellipse(cx, cy + size * 0.06, r, r * 0.26, 0, 0, TAU); g.stroke(); } } });
      const f = s.join(new Lotus(s, { x: cx, y: cy, size, open: (t) => ramp(t, 0.3, 2.9) * (1 - ramp(t, 6, 6.8)) })), small = [[0.12, 0.84, 0.3, 0.9], [0.89, 0.8, 0.34, 1.2], [0.26, 0.93, 0.2, 1.5]].map(([x, y, k, t]) => s.join(new Lotus(s, { x: x * W, y: y * H, size: size * k, open: (q) => ramp(q, t, t + 1.8) * (1 - ramp(q, 6, 6.8)), colors: ['#ffffff', '#ffd0e8', '#e87ab8'] })));
      f.z = 4; for (const q of small) q.z = 5;
      rays(s, '#ffb0d8', 16, () => [cx, cy - size * 0.16], while_(1.4, 6.6, 1.2, 1));
      s.at(2.5, () => { flash(s, '#ffe0f0', 0.4, 0.9); shock(s, cx, cy - size * 0.1, '#ffb0d8', M * 0.95, 1.4); for (let i = 0; i < 60 * s.q; i++) { const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(0.25, 0.95) * M; s.air.emit({ shape: 'petal', color: pick(['#ff9cc8', '#ffc2dc', '#f06aa8']), x: cx, y: cy - size * 0.15, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, drag: 1.1, size: rnd(0.02, 0.05) * M, flip: rnd(0.4, 1.2), vr: rnd(-3, 3), sway: 50, life: rnd(2.4, 4) }); } });
      s.every(0.6, 6.2, 54, () => s.light.emit({ x: cx + rnd(-0.6, 0.6) * size, y: cy + rnd(-0.1, 0.1) * size, vx: rnd(-20, 20), vy: -rnd(0.08, 0.4) * H, life: rnd(1.2, 2.8), in: 0.3, size: rnd(0.9, 2.6), color: pick(['#ffe9a0', '#ffc0e0', '#b0fff0']), wind: 90, twinkle: 6 }));
    },
  },
  'da-hoi': {
    needs: [MASK], dur: 7, dim: 0.82, still: 3, sky: night('#3a1060', '#07020f'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.44, size = Math.min(W * 0.8, H * 0.92), r = M * 0.1;
      spots(s, ['#ff5ab0', '#5ab8ff', '#ffd04a', '#a06aff', '#4affc0', '#ff7a5a'], while_(0, 6.8, 0.5));
      // the mirror ball and what it throws about
      s.join({ z: 1, draw(g) { const k = while_(0.1, 6.8)(s.t), y = r * 1.5 - (1 - out(ramp(s.t, 0, 0.8))) * r * 3; g.globalAlpha = k; g.strokeStyle = '#8a8a9a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, y); g.stroke(); for (let i = -6; i < 6; i++) for (let j = 0; j < 22; j++) { const la = (i + 0.5) * 15 * RAD, lo = (j / 22) * TAU + s.t * 0.9, z = Math.cos(la) * Math.cos(lo); if (z <= 0.05) continue; const c = Math.sin(i * 3.1 + j * 5.7 + s.t * 5) * 0.5 + 0.5, x = cx + Math.cos(la) * Math.sin(lo) * r, yy = y + Math.sin(la) * r; g.fillStyle = `hsl(${(j * 37 + i * 50 + s.t * 60) % 360},${60 * c}%,${30 + 60 * c * z}%)`; g.fillRect(x - r * 0.115 * z, yy - r * 0.11, r * 0.23 * z, r * 0.22); } } });
      s.join({ z: 0, add: true, draw() { const k = while_(0.6, 6.6)(s.t); for (let i = 0; i < 64 * s.q; i++) { const a = i * 2.4 + s.t * 0.7, d = ((i * 0.618) % 1) * 0.95 + 0.1; s.glow(cx + Math.cos(a) * d * W * 0.62, H * 0.45 + Math.sin(a) * d * H * 0.6, M * 0.028, COLORS[i % 7], 0.5 * k, false); } } });
      s.join(new Gathered(s, { m: MASK, x: cx, y: cy + M * 0.06, size, from: 0.3, hold: 1.8, to: 4.9, n: 3000, color: '#ffc46a' }));
      for (const t of [1.9, 3.4]) s.at(t, () => { flash(s, '#ffd0f0', 0.28, 0.5); shock(s, cx, cy, '#ff8ad8', M, 1.1); }); s.at(4.95, () => { s.shake(0.5); flash(s, '#fff0c0', 0.4, 0.6); });
      confetti(s, 0.4, 70); confetti(s, 2.2, 70); confetti(s, 4.9, 60);
    },
  },
  'dom-dom': {
    needs: [BFLY, BFLY2], dur: 7.2, dim: 0.9, still: 3.3, sky: (g, W, H) => { const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#04121a'); f.addColorStop(0.6, '#0a3a30'); f.addColorStop(1, '#041a12'); return f; },
    run(s) {
      const { W, H, M } = s;
      mist(s, [[0.5, 0.55, 1, '#2aa87a', 0.5, 0.05], [0.2, 0.7, 0.8, '#1a7a8a', 0.4, 0.08], [0.8, 0.72, 0.8, '#3a8a3a', 0.4, 0.08]], while_(0, 7)); rays(s, '#a8ffd0', 9, () => [W * 0.62, -H * 0.2], while_(0.3, 6.9, 1), 1.6);
      // trees on both sides, the nearer the darker
      const trees = Array.from({ length: 11 }, (_, i) => { const z = i / 10, side = i % 2 ? 1 : -1; return { z, x: W / 2 + side * lerp(0.24, 0.53, z) * W + rnd(-20, 20), w: lerp(0.022, 0.085, z) * M, p: rnd(0, TAU), b: Array.from({ length: 5 }, () => [rnd(0.1, 0.75), rnd(0.16, 0.4) * M * (0.5 + z), pick([-1, 1]), rnd(0.5, 1.1)]) }; });
      s.join({ z: 1, draw(g) { g.globalAlpha = while_(0, 7.1, 0.7)(s.t); g.lineCap = 'round'; for (const t of trees) { g.fillStyle = g.strokeStyle = ['#0d3a30', '#0a2c26', '#07201c', '#041612', '#020c0a'][Math.min(4, (t.z * 5) | 0)]; const q = Math.sin(s.t * 0.6 + t.p) * 4; g.beginPath(); g.moveTo(t.x - t.w, H); g.bezierCurveTo(t.x - t.w * 0.5, H * 0.6, t.x - t.w * 0.6 + q, H * 0.3, t.x - t.w * 0.4 + q, -10); g.lineTo(t.x + t.w * 0.4 + q, -10); g.bezierCurveTo(t.x + t.w * 0.5 + q, H * 0.3, t.x + t.w * 0.5, H * 0.6, t.x + t.w, H); g.fill(); for (const [h, l, d, a] of t.b) { g.lineWidth = t.w * 0.34; g.beginPath(); g.moveTo(t.x, h * H); g.quadraticCurveTo(t.x + d * l * 0.5, h * H - l * 0.1, t.x + d * l * Math.cos(a) + q, h * H - l * Math.sin(a)); g.stroke(); } } } });
      for (let i = 0; i < 90 * s.q; i++) { const x0 = rnd(0, W), y0 = rnd(0.12, 0.98) * H, p = [rnd(0, TAU), rnd(0, TAU), rnd(0.5, 1.3), rnd(0.4, 1.1)], r = rnd(0.05, 0.17) * M, trail = []; s.join({ z: 6, add: true, step() { const a = s.t * p[2] + p[0]; trail.unshift([x0 + Math.sin(a) * r * 1.6 + Math.sin(a * 2.3) * r * 0.5, y0 + Math.cos(s.t * p[3] + p[1]) * r - ramp(s.t, 5, 7) * H * 0.4]); trail.length = Math.min(trail.length, 22); }, draw() { const k = while_(0.2 + (i % 12) * 0.12, 7, 0.6, 0.9)(s.t) * (0.35 + 0.65 * Math.max(0, Math.sin(s.t * 2.6 + p[1]))); for (let j = 0; j < trail.length; j += 3) s.glow(...trail[j], M * (j ? 0.011 * (1 - j / 24) : 0.03), '#d8ff6a', k * (j ? 0.32 * (1 - j / 22) : 1)); } }); }
      for (let i = 0; i < 15 * s.q; i++) s.at(0.6 + i * 0.22, () => { const y0 = rnd(0.2, 0.85) * H, way = i % 2 ? 1 : -1, p = rnd(0, TAU); s.air.emit({ m: pick([BFLY, BFLY2]), x: way > 0 ? -40 : W + 40, y: y0, vx: way * rnd(0.16, 0.3) * W, size: rnd(0.08, 0.17) * M, rot: 0, way, beat: 3.6, glow: '#5affc8', lit: 0.9, life: 6, tick(q, dt, st) { q.y = y0 + Math.sin(q.age * 1.9 + p) * H * 0.09; if (Math.random() < 0.4) st.light.emit({ x: q.x, y: q.y, vx: rnd(-10, 10), vy: rnd(4, 30), life: rnd(0.6, 1.4), size: rnd(0.8, 1.8), color: '#aaffe0', twinkle: 8 }); } }); });
    },
  },
  'bao-tuyet': {
    needs: [FLAKE], dur: 7, dim: 0.78, still: 3.4, sky: night('#1f4a70', '#040c18'),
    run(s) {
      const { W, H, M } = s;
      mist(s, [[0.2, 0.3, 0.9, '#5aa0d0', 0.4, 0.2], [0.8, 0.6, 0.9, '#3a7ab0', 0.4, 0.2], [0.5, 0.9, 1, '#a0d0f0', 0.35, 0.2]], while_(0, 6.8));
      s.every(0, 5.4, 210, () => { const z = Math.random() ** 1.5; s.light.emit({ x: W * rnd(0.2, 1.5), y: -H * 0.05 + rnd(-0.4, 0.8) * H, vx: -lerp(0.5, 1.5, z) * W, vy: lerp(0.15, 0.5, z) * H, life: 1.7, size: lerp(0.6, 2.8, z), color: '#eaf8ff', trail: 0.018 + z * 0.02, wind: 400 }); });
      s.every(0, 5.2, 17, () => { const z = Math.random(); s.air.emit({ m: FLAKE, x: W * rnd(0.5, 1.4), y: rnd(-0.3, 0.6) * H, vx: -lerp(0.4, 1.1, z) * W, vy: lerp(0.12, 0.4, z) * H, size: lerp(0.03, 0.14, z) * M, far: z > 0.88, a: z > 0.88 ? 0.6 : 1, vr: rnd(-4, 4), glow: '#bfe6ff', lit: 0.35, sway: 60, life: 4 }); });
      frost(s, 0.5, 3.2, 5.9);
      s.at(3.2, () => { flash(s, '#dff4ff', 0.5, 0.9); shock(s, W / 2, H * 0.45, '#bfe8ff', M * 1.15, 1.5); s.shake(0.4); }); s.at(5.9, () => { flash(s, '#ffffff', 0.5, 0.6); s.shake(0.6); for (let i = 0; i < 190 * s.q; i++) { const c = pick([[0, 0], [W, 0], [0, H], [W, H]]), a = Math.atan2(H / 2 - c[1], W / 2 - c[0]) + rnd(-0.7, 0.7), v = rnd(0.2, 1.1) * M; s.light.emit({ x: c[0] + Math.cos(a) * rnd(0, 0.4) * M, y: c[1] + Math.sin(a) * rnd(0, 0.4) * M, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, life: rnd(0.5, 1.1), size: rnd(1, 2.8), color: '#dff4ff', twinkle: 14 }); } });
      twinkles(s, 2.6, 5.9, 50, ['#ffffff', '#bfe8ff']);
    },
  },
  cong: {
    dur: 7, dim: 0.8, still: 3.1, sky: night('#0a3a44', '#020a10'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.9, size = Math.min(W * 0.53, H * 0.82);
      mist(s, [[0.25, 0.4, 0.9, '#0f7a6a', 0.45, 0.06], [0.78, 0.4, 0.9, '#1a4a9a', 0.45, 0.06]], while_(0, 6.8)); rays(s, '#5affd8', 18, () => [cx, cy - size * 0.3], while_(1, 6.7, 1, 1));
      s.join(new Peacock(s, { x: cx, y: cy, size, open: (t) => (t < 4 ? out(ramp(t, 0.4, 2.1)) * 0.985 + 0.015 * ramp(t, 0.3, 0.5) : 1) * (1 - ramp(t, 6, 6.8)) }));
      s.at(1.9, () => { flash(s, '#bfffee', 0.35, 0.8); s.shake(0.35); for (let i = 0; i < 150 * s.q; i++) { const a = rnd(-Math.PI, 0), v = rnd(0.3, 1.2) * M; s.light.emit({ x: cx + Math.cos(a) * size * 0.9, y: cy + Math.sin(a) * size * 0.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.8, g: 50, life: rnd(0.8, 1.8), size: rnd(1, 2.8), color: pick(['#5affd8', '#5a9aff', '#ffe06a', '#ffffff']), trail: 0.05 }); } });
      for (const t of [1.95, 3.3, 4.6]) s.at(t, () => shock(s, cx, cy - size * 0.35, '#5affd8', M * 1.05, 1.3, 0.09)); twinkles(s, 1, 6.2, 60, ['#8affe8', '#ffe9a0', '#a8c8ff']);
    },
  },
  ...SMALL,
  ...RANK_SCENES,
  ...STREAK,
  ...SVIP_SCENES,
  ...MORE,
};
