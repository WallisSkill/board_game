// More victory effects: the northern lights, an eclipse, a circle of magic, a whirlwind and a black hole. Drawn by hand
// on the stage, like the rest (what a scene is: fx-scenes.js).
import { TAU, rnd, pick, lerp, ramp, out, inOut, rgba, once, sheet, actors, COLORS } from './fx-stage.js';
import { night, while_, stars, twinkles, confetti } from './fx-scenes-small.js';

const { flash, shock, rays, mist } = actors;
const burst = (s, x, y, n, v, colors, more = {}) => { for (let i = 0; i < n * s.q; i++) { const a = rnd(0, TAU), q = rnd(0.15, 1) * v; s.light.emit({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 1.6, life: rnd(0.6, 1.6), size: rnd(1.1, 3), color: pick(colors), trail: 0.06, g: 60, ...more }); } };

// A strip of curtain light: bright at its foot, fading upwards, gone just below the foot.
const curtain = (color) => once(`curtain ${color}`, () => sheet(4, 160, (g) => {
  const f = g.createLinearGradient(0, 0, 0, 160);
  f.addColorStop(0, rgba(color, 0)); f.addColorStop(0.55, rgba(color, 0.22)); f.addColorStop(0.86, rgba(color, 0.85)); f.addColorStop(0.9, 'rgba(255,255,255,.9)'); f.addColorStop(1, rgba(color, 0));
  g.fillStyle = f; g.fillRect(0, 0, 4, 160);
}));

// A circle drawn with light, k of it so far (0..1).
const ring = (g, x, y, r, k, a0 = -Math.PI / 2) => { if (k <= 0) return; g.beginPath(); g.arc(x, y, r, a0, a0 + TAU * Math.min(1, k)); g.stroke(); };

export const MORE = {
  // Ribbons of green and violet light rippling across a night full of stars, and a burst of them at the height of it.
  'cuc-quang': {
    dur: 7.4, dim: 0.88, still: 3.4, sky: night('#0a2a3a', '#01050a'),
    run(s) {
      const { W, H, M } = s, there = while_(0.2, 7.2, 1.2, 1.2);
      stars(s, 200, while_(0, 7.3));
      mist(s, [[0.2, 0.9, 0.8, '#0f5a4a', 0.4, 0.05], [0.8, 0.9, 0.8, '#2a1a6a', 0.4, 0.05]], while_(0, 7.3));
      const bands = [['#3affa0', 0.42, 0.34, 2.2, 0.5, 0], ['#7a5aff', 0.3, 0.26, 3.1, -0.4, 1.7], ['#3ad8ff', 0.55, 0.22, 1.6, 0.7, 3.1], ['#ff5ac8', 0.24, 0.16, 2.7, -0.6, 4.4]];
      s.join({ z: -4, add: true, draw(g) {
        const k = there(s.t), n = Math.round(90 * Math.max(0.5, s.q)), w = W / n;
        if (k <= 0.01) return;
        for (const [color, y0, h0, f, v, p] of bands) {
          const img = curtain(color);
          for (let i = 0; i <= n; i++) {
            const u = i / n, y = H * (y0 + 0.07 * Math.sin(u * f * 3 + s.t * v + p) + 0.025 * Math.sin(u * f * 9 - s.t * v * 2.3)), h = H * h0 * (0.55 + 0.45 * Math.sin(u * 13 + s.t * 1.9 + p));
            g.globalAlpha = k * (0.35 + 0.35 * Math.sin(u * 7 - s.t * 2.4 + p)) * (0.4 + 0.6 * Math.sin(Math.PI * u));
            g.drawImage(img, i * w, y - h, w + 1.5, h * 1.1);
          }
        }
      } });
      s.every(0.5, 6.6, 30, () => s.light.emit({ x: rnd(0, W), y: rnd(0.15, 0.6) * H, vy: -rnd(5, 25), life: rnd(1, 2), in: 0.4, size: rnd(1, 2.4), color: pick(['#bfffe0', '#d8c8ff', '#ffffff']), twinkle: 4 }));
      s.at(3.3, () => { flash(s, '#bfffe0', 0.4, 0.9); s.shake(0.4); burst(s, W / 2, H * 0.4, 260, M * 1.3, ['#ffffff', '#3affa0', '#7a5aff', '#3ad8ff']); });
      for (const [i, c] of ['#3affa0', '#7a5aff', '#ffffff'].entries()) s.at(3.32 + i * 0.2, () => shock(s, W / 2, H * 0.4, c, M * 1.1, 1.4, 0.1));
      twinkles(s, 3.4, 6.8, 40, ['#ffffff', '#bfffe0']);
    },
  },

  // The moon slides over the sun: the light goes out but for its crown, a diamond on the ring, and day again.
  'nhat-thuc': {
    dur: 7.6, dim: 0.9, still: 4.2, sky: night('#2a1608', '#040204'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.45, R = M * 0.2;
      const moonX = (t) => cx + lerp(-R * 2.6, 0, inOut(ramp(t, 0.6, 3.4))) + lerp(0, R * 0.12, ramp(t, 4.3, 4.6)) + lerp(0, R * 2.8, inOut(ramp(t, 5.6, 7.2)));
      const covered = (t) => 1 - Math.min(1, Math.abs(moonX(t) - cx) / (R * 2));
      stars(s, 140, (t) => covered(t) ** 2 * while_(0, 7.4)(t));
      // the sun, and its light dimming as it is covered
      s.join({ z: -3, add: true, draw() { const c = covered(s.t), k = while_(0, 7.4, 0.4)(s.t); s.glow(cx, cy, R * (5.5 - c * 3.5), '#ff9a2a', k * (0.75 - c * 0.55)); s.glow(cx, cy, R * 1.25, '#fff3c0', k); } });
      // its crown: streamers round the dark
      const crown = Array.from({ length: 28 }, (_, i) => [(i / 28) * TAU + rnd(-0.08, 0.08), rnd(1.3, 2.6), rnd(0.03, 0.09), rnd(0, TAU)]);
      s.join({ z: -2, add: true, draw(g) {
        const k = ramp(covered(s.t), 0.75, 0.98) * (1 - ramp(s.t, 6.4, 7.2));
        if (k <= 0.01) return;
        s.glow(cx, cy, R * 2.6, '#cfe4ff', k * 0.7, false);
        g.fillStyle = '#e8f2ff';
        for (const [a0, l, w, p] of crown) {
          const a = a0 + s.t * 0.04, len = R * l * (0.85 + 0.15 * Math.sin(s.t * 1.7 + p));
          g.globalAlpha = k * 0.35;
          g.beginPath(); g.moveTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); g.quadraticCurveTo(cx + Math.cos(a) * len * 0.8, cy + Math.sin(a) * len * 0.8, cx + Math.cos(a + w * 0.2) * len, cy + Math.sin(a + w * 0.2) * len); g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); g.fill();
        }
      } });
      // the moon, dark against it
      s.join({ z: -1, draw(g) {
        const x = moonX(s.t), f = g.createRadialGradient(x - R * 0.3, cy - R * 0.3, R * 0.1, x, cy, R);
        f.addColorStop(0, '#16121e'); f.addColorStop(1, '#050308');
        g.globalAlpha = while_(0.4, 7.4, 0.4)(s.t); g.fillStyle = f; g.beginPath(); g.arc(x, cy, R * 1.01, 0, TAU); g.fill();
      } });
      // the diamond on the ring, where the sun comes back
      s.join({ z: 2, add: true, draw() { const k = Math.exp(-((s.t - 4.65) ** 2) / 0.03); if (k > 0.01) { s.glow(cx - R * 0.96, cy, R * 1.6 * k, '#ffffff', k); s.glow(cx - R * 0.96, cy, R * 4, '#cfe4ff', k * 0.5, false); } } });
      s.at(4.62, () => { flash(s, '#ffffff', 0.6, 0.8); s.shake(0.7); burst(s, cx - R, cy, 220, M * 1.2, ['#ffffff', '#cfe4ff', '#ffe9a0']); });
      for (let i = 0; i < 3; i++) s.at(4.64 + i * 0.22, () => shock(s, cx, cy, i % 2 ? '#ffd27a' : '#cfe4ff', M * 1.1, 1.3, 0.1));
      rays(s, '#ffd27a', 18, () => [cx, cy], while_(4.6, 7.4, 0.4, 1));
      twinkles(s, 2.6, 6.8, 30, ['#ffffff', '#cfe4ff']);
    },
  },

  // A circle of runes draws itself round the winner, turns, and sends a pillar of light up into the sky.
  'vong-phep': {
    dur: 7.2, dim: 0.86, still: 3.6, sky: night('#14083a', '#02010a'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.5, R = Math.min(W * 0.42, H * 0.4), c1 = '#7af0ff', c2 = '#c08aff';
      const marks = Array.from({ length: 24 }, () => Array.from({ length: 3 }, () => [rnd(-1, 1), rnd(-1, 1)]));
      mist(s, [[0.3, 0.6, 0.8, '#3a1a8a', 0.45, 0.05], [0.7, 0.4, 0.8, '#0a4a7a', 0.45, 0.05]], while_(0, 7));
      const k = while_(0.2, 7, 0.4, 0.9);
      s.join({ z: 3, add: true, draw(g) {
        const t = s.t, a = k(t), draw = (from, to) => ramp(t, from, to);
        if (a <= 0.01) return;
        g.globalAlpha = a; g.lineCap = 'round'; g.shadowBlur = M * 0.03;
        g.translate(cx, cy);
        g.strokeStyle = c1; g.shadowColor = c1; g.lineWidth = M * 0.006;
        ring(g, 0, 0, R, draw(0.3, 1.3)); ring(g, 0, 0, R * 0.9, draw(0.5, 1.5), Math.PI / 2);
        g.save(); g.rotate(t * 0.5);
        // the marks between the two outer circles
        g.lineWidth = M * 0.004;
        for (const [i, m] of marks.entries()) {
          if (draw(0.9, 2.1) * 24 < i) break;
          const q = (i / 24) * TAU, x = Math.cos(q) * R * 0.95, y = Math.sin(q) * R * 0.95, z = R * 0.03;
          g.beginPath(); for (const [u, v] of m) g.lineTo(x + u * z, y + v * z); g.stroke();
        }
        g.restore();
        // a star of two triangles inside, turning the other way
        g.save(); g.rotate(-t * 0.35); g.strokeStyle = c2; g.shadowColor = c2; g.lineWidth = M * 0.005;
        const d = draw(1.3, 2.4);
        for (const off of [0, Math.PI]) { g.beginPath(); for (let i = 0; i <= 3 * d; i++) { const q = off - Math.PI / 2 + (i * TAU) / 3; g.lineTo(Math.cos(q) * R * 0.78, Math.sin(q) * R * 0.78); } g.stroke(); }
        ring(g, 0, 0, R * 0.4, draw(2, 2.8)); ring(g, 0, 0, R * 0.32, draw(2.2, 3));
        g.restore();
        g.shadowBlur = 0;
      } });
      // light rising off the circle
      s.every(1, 6.4, 50, () => { const q = rnd(0, TAU), r = R * rnd(0.3, 1); s.light.emit({ x: cx + Math.cos(q) * r, y: cy + Math.sin(q) * r, vy: -rnd(0.1, 0.4) * H, life: rnd(0.8, 1.6), size: rnd(1, 2.6), color: pick([c1, c2, '#ffffff']), twinkle: 6 }); });
      // the pillar
      const beam = once('magic pillar', () => sheet(64, 256, (b) => {
        const f = b.createLinearGradient(0, 0, 64, 0); f.addColorStop(0, rgba(c2, 0)); f.addColorStop(0.3, rgba(c1, 0.4)); f.addColorStop(0.5, 'rgba(255,255,255,.85)'); f.addColorStop(0.7, rgba(c1, 0.4)); f.addColorStop(1, rgba(c2, 0));
        b.fillStyle = f; b.fillRect(0, 0, 64, 256);
        const v = b.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#000'); v.addColorStop(0.75, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)');
        b.globalCompositeOperation = 'destination-in'; b.fillStyle = v; b.fillRect(0, 0, 64, 256);
      }));
      s.join({ z: 1, add: true, draw(g) { const p = ramp(s.t, 3.2, 3.5) * (1 - ramp(s.t, 6.2, 7)), w = R * (0.32 + 0.04 * Math.sin(s.t * 9)); if (p <= 0.01) return; g.globalAlpha = p; g.drawImage(beam, cx - w, -10, w * 2, cy + R * 0.25 + 10); s.glow(cx, cy, R * 0.6, c1, p * 0.6); } });
      s.at(3.2, () => { s.shake(0.9); flash(s, '#e0f8ff', 0.6, 0.8); burst(s, cx, cy, 240, M * 1.3, ['#ffffff', c1, c2]); });
      for (let i = 0; i < 3; i++) s.at(3.22 + i * 0.24, () => shock(s, cx, cy, i % 2 ? c2 : c1, R * 2.2, 1.2, 0.1));
      s.every(3.3, 6, 60, () => s.light.emit({ x: cx + rnd(-0.25, 0.25) * R, y: cy, vy: -rnd(0.8, 1.6) * H, life: rnd(0.4, 0.8), size: rnd(1.4, 3), color: pick(['#ffffff', c1]), trail: 0.08 }));
    },
  },

  // A whirlwind of sparks and paper rises from the floor, spins faster and faster, and bursts.
  'loc-xoay': {
    dur: 6.2, dim: 0.7, still: 2.8, sky: night('#203a2a', '#030806'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, base = H * 0.95, top = H * 0.08, spin = (t) => 2.2 + 3 * ramp(t, 0.5, 3.6);
      const swirl = (p, dt) => { const x0 = p.x, y0 = p.y; p.th += spin(s.t) * dt * (1 + (1 - p.hh) * 0.6); p.hh = Math.min(1, p.hh + dt * p.up); const r = M * (0.04 + 0.42 * p.hh ** 1.3) * p.wide; p.x = cx + Math.cos(p.th) * r + Math.sin(s.t * 2 + p.hh * 4) * M * 0.03; p.y = lerp(base, top, p.hh) + Math.sin(p.th) * r * 0.18; if (dt && x0 != null) { p.vx = (p.x - x0) / dt; p.vy = (p.y - y0) / dt; } };
      s.every(0.2, 3.7, 220, () => s.light.emit({ x: null, th: rnd(0, TAU), hh: rnd(0, 0.1), up: rnd(0.25, 0.5), wide: rnd(0.7, 1.15), life: rnd(1.6, 2.8), size: rnd(1, 2.6), trail: 0.035, color: pick(['#ffffff', '#bfffd8', '#ffe9a0', '#7affc8']), tick: swirl }));
      s.every(0.4, 3.5, 16, () => s.air.emit({ shape: 'paper', color: pick(COLORS), th: rnd(0, TAU), hh: rnd(0, 0.1), up: rnd(0.2, 0.4), wide: rnd(0.8, 1.2), size: rnd(0.018, 0.035) * M, flip: rnd(1, 3), vr: rnd(-6, 6), life: 6, tick: swirl }));
      mist(s, [[0.5, 0.9, 0.6, '#3a8a5a', 0.5, 0.02], [0.5, 0.5, 0.5, '#2a6a4a', 0.35, 0.03]], while_(0, 6));
      s.at(3.8, () => {
        s.shake(0.8); flash(s, '#e8fff0', 0.45, 0.7);
        for (const p of [...s.light.list, ...s.air.list]) if (p.tick === swirl) { const a = Math.atan2(p.y - H * 0.5, p.x - cx), v = rnd(0.4, 1.2) * M; p.tick = null; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.drag = 1.2; p.g = H * 0.4; p.age = Math.min(p.age, p.life - 1.8); }
        burst(s, cx, H * 0.5, 200, M * 1.2, ['#ffffff', '#7affc8', '#ffe9a0']);
        shock(s, cx, H * 0.5, '#7affc8', M * 1.1, 1.2);
      });
      confetti(s, 3.9, 60);
    },
  },

  // A black hole: a disc of fire spirals into the dark, the stars bend round it, and all of it comes back out at once.
  'ho-den': {
    dur: 8.4, dim: 0.95, still: 4.4, sky: night('#1a0a2a', '#010003'),
    run(s) {
      const { W, H, M } = s, cx = W / 2, cy = H * 0.47, R = M * 0.11, there = while_(0.3, 6.1, 0.8, 0.15), grow = (t) => out(ramp(t, 0.3, 2)) * (1 - ramp(t, 5.7, 6.1) ** 2);
      // stars, drawn towards the dark as it grows
      const far = Array.from({ length: Math.round(240 * s.q) }, () => [rnd(0, TAU), rnd(0.15, 1) * Math.hypot(W, H) * 0.6, rnd(0.6, 1.9), rnd(0, TAU)]);
      s.join({ z: -6, add: true, draw(g) { const k = while_(0, 8.2)(s.t), pull = grow(s.t); g.fillStyle = '#dfe8ff'; for (const [a0, d, r, p] of far) { const dd = d * (1 - 0.25 * pull * Math.exp(-d / (M * 0.6))), a = a0 + pull * 0.6 * Math.exp(-d / (M * 0.4)); g.globalAlpha = k * (0.3 + 0.6 * Math.abs(Math.sin(s.t * 1.3 + p))); g.fillRect(cx + Math.cos(a) * dd, cy + Math.sin(a) * dd * 0.9, r, r); } } });
      mist(s, [[0.3, 0.35, 0.8, '#4a1a7a', 0.45, 0.04], [0.7, 0.6, 0.8, '#7a2a1a', 0.4, 0.04]], while_(0, 8.2));
      // the disc: sparks spiralling in, hotter as they fall
      const fall = (p, dt) => { const r = p.r; p.th += dt * p.w * (R * 6 / Math.max(r, R)) ** 1.2; p.r = Math.max(R * 0.9, r - dt * p.in * (R * 8 / Math.max(r, R))); p.x = cx + Math.cos(p.th) * p.r; p.y = cy + Math.sin(p.th) * p.r * 0.28; if (p.r <= R * 0.95) p.age = p.life; };
      s.every(0.3, 5.7, 260, () => { const r = R * rnd(2.5, 7) * grow(s.t) + R; s.light.emit({ th: rnd(0, TAU), r, w: rnd(1.6, 2.4), in: rnd(0.3, 0.8), life: 4, size: rnd(1, 2.6), color: pick(['#ffb04a', '#ff6a1a', '#ffe9a0']), to: '#ffffff', tick: fall }); });
      s.join({ z: 6, add: true, draw(g) {
        const k = there(s.t) * grow(s.t);
        if (k <= 0.01) return;
        // the far side of the disc, bent up over the top of the hole
        g.globalAlpha = k * 0.7; g.strokeStyle = '#ffc070'; g.lineWidth = R * 0.25; g.shadowBlur = R; g.shadowColor = '#ff8a2a';
        g.beginPath(); g.ellipse(cx, cy, R * 2.1, R * 1.5, 0, Math.PI, TAU); g.stroke();
        g.shadowBlur = 0;
        s.glow(cx, cy, R * 4, '#ff8a2a', k * 0.5, false);
      } });
      // the dark itself, with its thin bright ring
      s.join({ z: 11, draw(g) {
        const k = there(s.t) * grow(s.t), r = R * (0.3 + 0.7 * k);
        if (k <= 0.01) return;
        g.globalAlpha = Math.min(1, k * 1.5); g.fillStyle = '#000000'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffe2b0'; g.lineWidth = Math.max(1, R * 0.06); g.globalAlpha = k * (0.7 + 0.3 * Math.sin(s.t * 6)); g.beginPath(); g.arc(cx, cy, r * 1.06, 0, TAU); g.stroke();
      } });
      // the near side of the disc, in front of the hole
      s.join({ z: 12, add: true, draw(g) { const k = there(s.t) * grow(s.t); if (k <= 0.01) return; g.globalAlpha = k * 0.8; g.strokeStyle = '#ffd08a'; g.lineWidth = R * 0.18; g.beginPath(); g.ellipse(cx, cy, R * 2.3, R * 0.55, 0, 0, Math.PI); g.stroke(); } });
      s.every(4.6, 6.1, 1 / 0.12, () => s.shake(0.3));
      s.at(6.1, () => {
        s.shake(1); flash(s, '#ffffff', 1, 1.1);
        for (const p of s.light.list) if (p.tick === fall) { const a = Math.atan2(p.y - cy, p.x - cx), v = rnd(0.6, 1.8) * M; p.tick = null; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.drag = 1; p.trail = 0.05; p.age = Math.min(p.age, p.life - 1.6); }
        burst(s, cx, cy, 650, M * 2.4, ['#ffffff', '#ffe9a0', '#ff8a2a', '#c08aff', '#7af0ff'], { drag: 0.7 });
      });
      for (const [i, c] of ['#ffffff', '#ffb04a', '#c08aff', '#7af0ff'].entries()) s.at(6.12 + i * 0.15, () => shock(s, cx, cy, c, Math.hypot(W, H) * 0.65, 1.4, 0.12));
      rays(s, '#ffc070', 22, () => [cx, cy], while_(6.1, 8.3, 0.1, 1.4));
      twinkles(s, 6.3, 8.2, 60, ['#ffffff', '#ffe9a0', '#c08aff']);
    },
  },
};
