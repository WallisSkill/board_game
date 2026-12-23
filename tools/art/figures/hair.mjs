// Hair, strand by strand: locks are combed over the head from near the crown, fall or fly, and each is filled with fine strands.
// All in the space of the head (model.html, inHead): the skull is an ellipsoid round C, the neck at 0.97, the floor near -0.45.
const { sin, cos, PI, hypot, abs, min, max, sign, atan2 } = Math;
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const norm = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// How large the head is set on the body, and how much longer that makes the way down from it than at two thirds.
export const HS = 0.52, K = 0.66 / HS;
export const C = [0, 1.45, -0.02], RAD = [0.45, 0.478, 0.465];
const maker = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// st: { part: where it is parted (x), back: 0 falls to both sides of the face, 1 is combed back from the brow, lift: how high it stands,
//   long: how far down it reaches (head space), knot: gathered at the crown, front: locks before the shoulders, curl, wild }
// fly: 0 standing, 1 in the wind; time: 0 to 1, once round.
export function locks(st, fly, time) {
  const rnd = maker(st.seed || 7), out = [], TAU = PI * 2;
  const grow = (az, y0, o) => {
    // from the scalp (azimuth from the face, height) along the comb, then down or away
    const N = 64, pts = [], e0 = clamp((y0 - C[1]) / RAD[1], -0.98, 0.995), q = Math.sqrt(1 - e0 * e0);
    let p = [C[0] + sin(az) * q * RAD[0], y0, C[2] + cos(az) * q * RAD[2]], side = sign(p[0] - st.part) || 1;
    const n0 = norm([sin(az) * q, e0, cos(az) * q]), ph = rnd() * TAU, amp = (0.5 + rnd()) * (st.curl ?? 1), lay = 0.004 + (o.lay ?? rnd() * 0.03), len = o.len, ds = len / N;
    let d = o.dir ? norm(o.dir) : st.back ? norm([side * 0.25, 0.35 * cos(az) + st.lift * 0.8, -1]) : norm([side * 0.9, 0.1 + 0.2 * max(0, cos(az)), 0.3 * cos(az) - 0.42]);
    if (cos(az) < 0 && !o.dir) d = norm([p[0] * 0.9, -0.35, -0.6]);
    for (let i = 0; i <= N; i++) {
      const t = i / N, below = smooth(1.35, 0.95, p[1]), tuck = smooth(1.72, 1.3, p[1]);
      pts.push(p.slice());
      const hang = o.hug ? [sin(o.hug) * 0.42 - p[0], -1.1, cos(o.hug) * 0.42 - p[2]] : o.front ? [0, -1, 0] : [-p[0] * 2.6 * tuck * smooth(0.1, 0.34, abs(p[0])), -1, (-0.4 * K - p[2]) * 2.2 * tuck];
      const wave = sin(t * 7.5 + ph * 0.35 + (p[0] + p[1]) * 2 - time * TAU), wave2 = cos(t * 11 + ph - time * TAU);
      let f = norm(hang).map((v, k) => v + [0.07, 0, 0.05][k] * wave * amp * (0.4 + below));
      if (fly) { const k = o.front ? 0.62 : clamp(t * 2.4 + 0.12), g = [-0.9 * p[0] * t + 0.07 * wave2 * amp, 0.05 + 0.42 * wave * (0.3 + t) * amp + (1.32 - p[1]) * 0.9 * t, -1.15]; f = f.map((v, j) => mix(v, g[j], k * fly)); }
      const stiff = (o.front ? 0.12 : 0.115) * (fly ? 0.9 : 1) + (t > 0.72 ? 0.03 : 0), nf = norm(f);
      d = norm(d.map((v, k) => mix(v, nf[k], stiff)));
      p = p.map((v, k) => v + d[k] * ds);
      // never into the skull; it lies on it like a cap, higher where it is lifted
      const e = p.map((v, k) => (v - C[k]) / RAD[k]), l = hypot(...e), up = st.lift * 0.22 * smooth(1.5, 1.95, p[1]) * smooth(-0.5, 0.1, p[2]), lim = 1 + lay + up;
      if (l < lim) p = p.map((v, k) => C[k] + (e[k] / l) * lim * RAD[k]);
      // and it clings to it, down to the nape, before it falls: no helmet
      else if (!fly && !o.front && !o.over) { const hold = 0.55 * smooth(1.08, 1.3, p[1]); p = p.map((v, k) => mix(v, C[k] + (e[k] / l) * lim * RAD[k], hold)); d = norm(p.map((v, k) => v - pts[i][k])); }
      // the ones that frame the face lie along temple and cheek down to the jaw
      if (o.hug && !fly && p[1] > 0.98) { const b = abs(o.hug), a = atan2(p[0], p[2]), r = hypot(p[0], p[2]), to = sign(o.hug) * mix(b, b * 0.93, smooth(1.5, 1.1, p[1])), k = 0.22 * smooth(1.84, 1.66, p[1]), q = mix(a, to, k); const e2 = (p[1] - C[1]) / RAD[1], R = Math.sqrt(max(0.1, 1 - e2 * e2)) * 0.455 + lay, rr = mix(r, R, 0.4); p[0] = sin(q) * rr; p[2] = cos(q) * rr; }
      // the face stays free
      if (!o.hug && p[1] > 0.98 && p[1] < 1.9 && p[2] > 0 && !o.over) {
        const a = atan2(p[0], p[2]), least = st.back ? mix(1.25, 0.1, smooth(1.5, 1.86, p[1])) : mix(o.front ? 0.92 : 1.25, 0.02, smooth(1.32, 1.9, p[1]) ** 0.8), r = hypot(p[0], p[2]);
        if (abs(a) < least) { const b = (sign(a) || side) * mix(abs(a), least, 0.5); p[0] = sin(b) * r; p[2] = cos(b) * r; }
      }
      // round the shoulders: before them or behind the back
      if (p[1] < 1.0) { const w = smooth(1.0, 0.8, p[1]), zf = 0.36 * K, zb = (-0.31 - 0.1 * smooth(0.6, -0.3, p[1])) * K; if (o.front) { if (p[2] < zf * w) p[2] = mix(p[2], zf * w, 0.12); } else if (p[2] > zb) p[2] = mix(p[2], zb, 0.12 * w); }
      p[1] = max(p[1], 0.97 - 1.33 * K); // the floor
    }
    out.push({ pts, n0, w: o.w ?? 0.05, many: o.many ?? 34, thin: o.thin ?? 1, front: !!o.front });
  };
  const line = (az) => { const a = abs(az); return a < 0.35 ? mix(1.7, 1.74, a / 0.35) : a < 0.95 ? mix(1.74, 1.57, (a - 0.35) / 0.6) : a < 1.4 ? mix(1.57, 1.4, (a - 0.95) / 0.45) : mix(1.4, 1.12, clamp((a - 1.4) / 0.7)); };
  const reach = (y) => (y - 0.97 + (0.97 - st.long) * K) * 1.02;
  // The crown and the parting first: most of the hair begins high.
  const n = st.count || 230;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, az = (rnd() * 2 - 1) * PI, lo = line(az), y = mix(lo, 1.945, 1 - rnd() ** 1.5 * (abs(az) > 1.5 ? 0.9 : 1));
    const short = st.wild && rnd() < st.wild;
    grow(az, y, { len: (reach(y) + 0.25) * (short ? 0.4 + rnd() * 0.35 : 0.86 + rnd() * 0.2) * (fly ? 1.04 : 1), lay: u * 0.018, w: 0.034 + rnd() * 0.018 });
  }
  // Along the parting or the hairline, close together, so that nothing shows between.
  for (let i = 0; i < 110; i++) { const az = ((i / 109) * 2 - 1) * 1.4; grow(az + (rnd() - 0.5) * 0.05, line(az) - 0.012 + rnd() * 0.03, { len: reach(1.6) * (0.82 + rnd() * 0.22), lay: 0.004 + rnd() * 0.024, w: 0.02, many: 22 }); }
  // Locks that frame the face and fall before the shoulders.
  for (const [s, k] of [[-1, st.front ?? 3], [1, st.front ?? 3]]) for (let i = 0; i < k; i++) grow(s * (0.42 + i * 0.2), 1.74 - i * 0.05, { front: true, dir: [s * 1, 0.1, 0.5 - i * 0.2], len: (st.frontLong ?? 1.25) * (1 + (K - 1) * 0.6) * (0.8 + rnd() * 0.35), lay: 0.032, w: 0.022, many: 24 });
  // The frame of the face, thick at the temple, thinner towards the chin, the ends at different heights.
  for (const s of [-1, 1]) for (let i = 0; i < (st.frame ?? 15); i++) { const u = i / 14, a = mix(0.78, 1.32, u); grow(s * mix(0.2, 0.95, u), line(mix(0.2, 0.95, u)) + 0.02, { front: true, hug: s * (a + (rnd() - 0.5) * 0.06), dir: [s * 0.9, 0.22, 0.35 - u * 0.5], len: ((st.frameLong ?? 1.15) + u * 0.25) * (0.72 + rnd() * 0.4), lay: 0.012 + rnd() * 0.03, w: 0.026, many: 26 }); }
  // A few loose ones over the brow.
  for (let i = 0; i < (st.loose ?? 4); i++) { const s = i % 2 ? 1 : -1; grow(s * (0.12 + rnd() * 0.25), 1.76, { over: true, dir: [s * 0.55, 0.25, 0.9], len: 0.5 + rnd() * 0.35, lay: 0.1, w: 0.014, many: 9 }); }
  if (st.knot) for (let i = 0; i < 26; i++) { // wound round at the crown
    const a = rnd() * TAU, pts = [], h = 0.02 + rnd() * 0.17 * st.knot, R = (0.15 - abs(h - 0.1) * 0.5) * st.knot; for (let k = 0; k <= 64; k++) { const b = a + (k / 64) * 4.4; pts.push([sin(b) * R, 1.93 + h + 0.03 * sin(b * 2 + a), (st.knotZ ?? -0.08) + cos(b) * R]); } out.push({ pts, n0: [0, 1, 0], w: 0.035, many: 26, thin: 1, ring: true }); }
  return out;
}
// Every strand as a band of triangles: place, direction, the way it faces, and { how far along, which one, how deep in its lock }.
export function strands(list, st, place, scale) {
  const rnd = maker(99), P = [], T = [], N = [], A = [], I = [];
  let base = 0;
  for (const L of list) {
    const M = L.pts.length, dir = L.pts.map((p, i) => norm(L.pts[min(M - 1, i + 1)].map((v, k) => v - L.pts[max(0, i - 1)][k])));
    const face = L.pts.map((p, i) => { const inHead = smooth(0.85, 1.2, p[1]), a = p.map((v, k) => (v - C[k]) / RAD[k]), b = L.front ? [p[0] * 0.8, 0.1, 1] : [p[0] * 1.6, 0.15, -1], n = L.ring ? norm([p[0], 0.4, p[2] + 0.08]) : norm(norm(a).map((v, k) => mix(norm(b)[k], v, inHead))), d = dir[i], s = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; return norm(n.map((v, k) => v - d[k] * s)); });
    const wide = L.pts.map((_, i) => cross(dir[i], face[i])), tint = rnd() - 0.5;
    for (let j = 0; j < L.many * (st.dense || 1); j++) {
      const a = rnd() * PI * 2, r = Math.sqrt(rnd()), u = cos(a) * r, v = sin(a) * r, own = rnd(), stray = rnd() < 0.05 ? 2.2 : 1, stop = 1 - 0.22 * rnd() ** 2, w0 = (0.0052 + own * 0.0034) * L.thin, tw = (rnd() - 0.5) * 1.6;
      for (let i = 0; i < M; i++) {
        const t = i / (M - 1), R = L.w * (L.ring ? sin(PI * clamp(t, 0.04, 0.96)) : (0.55 + 0.45 * smooth(0, 0.2, t)) * (1 - 0.82 * smooth(0.35, 1, t))) * mix(1, stray, t), c = cos(tw * t), s = sin(tw * t), uu = u * c - v * s, vv = u * s + v * c;
        const p = L.pts[i].map((x, k) => x + wide[i][k] * uu * R * 1.5 + face[i][k] * vv * R * 0.5), W = w0 * (t > stop ? 0 : 1 - 0.85 * smooth(0.55, 1, t / stop)) * (L.ring ? 1 : 0.25 + 0.75 * smooth(0, 0.035, t)), q = place(p);
        for (const e of [-1, 1]) { P.push(...q, e * W * scale); T.push(...dir[i]); N.push(...norm(face[i].map((x, k) => x + wide[i][k] * uu * 0.75))); A.push(t, own + tint * 0.5, vv, 0); }
        if (i) { const b = base + i * 2; I.push(b - 2, b - 1, b, b, b - 1, b + 1); }
      }
      base += M * 2;
    }
  }
  return { P: new Float32Array(P), T: new Float32Array(T), N: new Float32Array(N), A: new Float32Array(A), I: new Uint32Array(I) };
}
