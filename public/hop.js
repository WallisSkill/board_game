// How Bé Mây crosses the board of Cờ Tỷ Phú (cosmetics-list.js, hop): each time one of nine ways.
//   be    a white rabbit takes her in its arms and leaps, two squares at a time
//   luon  she flies by herself on two small wings, turns over once, winks with her tongue out, and the rabbit catches her where she comes down
//   hang  the rabbit jumps into its burrow with her, and out of another one where they are going
//   bong  heart balloons carry her over        cau   she slides down a rainbow
//   may   on a cloud, with the rabbit beside her   rot   on a carrot that flies like a rocket
//   cuoi  on the back of a large rabbit, three squares at a leap   mu   into a hat, and out of the hat again over there
// Only numbers here, and what is drawn about them in tho.js: ty-phu-fx.js puts her there, table3d.css (.cute) shows the picture of that moment.
const clamp = (v) => Math.min(1, Math.max(0, v)), part = (u, a, b) => clamp((u - a) / (b - a)), glide = (u) => u * u * (3 - 2 * u);
export const LEAP = 5; // moments in a sheet of the rabbit's leap: crouching, off, in the air, coming down, landed
const frame = (k, of = LEAP) => +((k * 100) / (of - 1)).toFixed(1); // which one shows, as object-position
export const leaps = (len, far = 2) => Math.max(1, Math.round(len / far));
// The rainbow: straight from the first square to the last, and bent upwards, or towards the middle of the board (mid) where the way leads up or
// down. A point of it at k, and out: which way it is bent.
export function bow(line, mid = 4.5) {
  const a = line(0), b = line(1), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, high = Math.min(2.1, 0.5 + 0.3 * l);
  let nx = dy / l, ny = -dx / l;
  if (Math.abs(dx) > Math.abs(dy) * 0.5 ? ny > 0 : nx * (mid - (a.x + b.x) / 2) < 0) [nx, ny] = [-nx, -ny];
  return { out: { x: nx, y: ny }, at: (k) => ({ x: a.x + dx * k + nx * high * Math.sin(Math.PI * k), y: a.y + dy * k + ny * high * Math.sin(Math.PI * k) }) };
}
export const CATCH = 0.86; // when she is in its arms, as a part of the way
export const UNDER = [0.32, 0.62]; // from when to when they are under the ground
// line: the way, k from 0 to 1, as { x, y }; len: how many squares; u: how much of the time is over; mid: the middle of the board, across.
export function hop(way, line, len, u, mid) {
  const ahead = (k, d = 0.04) => { const a = line(clamp(k - d)), b = line(clamp(k + d)), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { dx: (b.x - a.x) / l, dy: (b.y - a.y) / l }; };
  if (way === 'luon' && u < CATCH) {
    const g = u / CATCH, k = glide(g), d = ahead(k), side = Math.sign(d.dx) || 1;
    return { ...line(k), ...d, way, lift: 0.95 * Math.sin(Math.PI * g) + 0.36 * g, lean: side * (14 * Math.sin(Math.PI * g) + 360 * glide(part(g, 0.1, 0.4))), k: frame((g > 0.42 && g < 0.88 ? 2 : 0) + (Math.floor(g * (4 + len)) % 2), 4) }; // her wings beat all the way
  }
  if (way === 'luon') return { ...line(1), ...turned(ahead(1)), way: 'be', lift: 0, k: frame(u < 0.93 ? 0 : 4) };
  const up = Math.min(1, u * 6, (1 - u) * 6), soft = up * up * (3 - 2 * up);
  if (way === 'bong') { const k = glide(u); return { ...line(k), ...ahead(k), way, lift: 0.75 * soft + 0.1 * soft * Math.sin(u * 14), lean: 7 * soft * Math.sin(u * 9 + 1), k: 0 }; }
  if (way === 'may') { const k = glide(u); return { ...line(k), ...ahead(k), way, lift: 0.42 * soft + 0.05 * soft * Math.sin(u * 16), lean: 3 * soft * Math.sin(u * 8), k: 0 }; }
  if (way === 'cau') { const k = glide(part(u, 0.16, 0.96)), { at } = bow(line, mid), p = at(k), q = at(clamp(k + 0.03)), o = at(clamp(k - 0.03)), l = Math.hypot(q.x - o.x, q.y - o.y) || 1, dx = (q.x - o.x) / l, dy = (q.y - o.y) / l; return { ...p, dx: Math.sign(dx || 1) * Math.max(0.6, Math.abs(dx)), dy: 0, way, lift: 0.12 * soft, lean: tilt(dx > 0.2 ? dx : Math.min(-0.5, dx), dy, 40), k: 0 }; }
  if (way === 'rot') { const k = part(u, 0.18, 0.96), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, d = ahead(e, 0.06), wait = 1 - part(u, 0.14, 0.2); return { ...line(e), ...d, way, lift: 0.45 * soft, lean: tilt(d.dx, d.dy, 62) + wait * soft * 3 * Math.sin(u * 260), k: 0 }; }
  if (way === 'cuoi') { const m = leaps(len, 3), x = Math.min(u, 0.9999) * m, j = Math.floor(x), h = x - j, air = part(h, 0.08, 0.94), k = (j + air) / m; return { ...line(k), ...ahead(k), way, lift: 0.5 * Math.sin(Math.PI * air), lean: 0, k: frame(h < 0.08 ? 0 : air < 0.34 ? 1 : air < 0.62 ? 2 : air < 0.97 ? 3 : 4) }; }
  if (way === 'mu') { // it opens under her; she leaps up, drops in, and the other way round where it stands next
    const there = u > 0.5, s = there ? 1 - glide(part(u, 0.64, 0.78)) : part(u, 0.24, 0.34) ** 1.5, rim = 0.36;
    return { ...line(there ? 1 : 0), ...ahead(there ? 1 : 0), way, s: +s.toFixed(3), o: +(there ? part(u, 0.55, 0.62) * (1 - part(u, 0.92, 1)) : part(u, 0, 0.08) * (1 - part(u, 0.38, 0.45))).toFixed(3), lean: 0, k: 100,
      lift: there ? rim * (1 - part(u, 0.86, 0.94)) + 0.5 * Math.sin(Math.PI * part(u, 0.78, 0.94)) : rim * part(u, 0, 0.12) + 0.6 * Math.sin(Math.PI * part(u, 0.04, 0.26)) };
  }
  if (way === 'hang') {
    const there = u > (UNDER[0] + UNDER[1]) / 2, up = part(u, 0.66, 0.84);
    const s = there ? 1 - glide(up) : part(u, 0.16, 0.3) ** 1.6; // how much of them the ground hides
    return { ...line(there ? 1 : 0), ...ahead(there ? 1 : 0), way, s: +s.toFixed(3), o: +(there ? part(u, 0.56, 0.64) * (1 - part(u, 0.9, 1)) : part(u, 0, 0.1) * (1 - part(u, 0.34, 0.42))).toFixed(3), // o: how wide the burrow is open
      lift: there ? 0.3 * Math.sin(Math.PI * part(u, 0.72, 0.9)) : 0.26 * Math.sin(Math.PI * part(u, 0.06, 0.2)), k: frame(there ? (u > 0.9 ? 4 : 1) : u < 0.07 ? 0 : 3) };
  }
  const m = leaps(len), x = Math.min(u, 0.9999) * m, j = Math.floor(x), h = x - j, air = part(h, 0.1, 0.9), k = (j + air) / m;
  return { ...line(k), ...ahead(k), way: 'be', lift: 0.55 * Math.sin(Math.PI * air), k: frame(h < 0.1 ? 0 : air < 0.3 ? 1 : air < 0.66 ? 2 : air < 0.97 ? 3 : 4) };
}
// How far a picture that looks to the left (or, mirrored, to the right) is turned to point along dx, dy; no further than most.
const tilt = (dx, dy, most) => { const right = dx > 0.2, a = (Math.atan2(right ? dy : -dy, right ? dx : Math.max(0.001, -dx)) * 180) / Math.PI; return Math.max(-most, Math.min(most, a)); };
const turned = ({ dx, dy }) => ({ dx: -dx, dy: Math.abs(dy) > Math.abs(dx) ? Math.abs(dy) : 0 }); // it caught her facing her, and looks at whoever plays rather than away
