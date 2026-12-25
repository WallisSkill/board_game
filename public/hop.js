// How Bé Mây crosses the board of Cờ Tỷ Phú (cosmetics-list.js, hop): each time one of three ways.
//   be    a white rabbit takes her in its arms and leaps, two squares at a time
//   luon  she flies by herself on two small wings, turns over once, winks with her tongue out, and the rabbit catches her where she comes down
//   hang  the rabbit jumps into its burrow with her, and out of another one where they are going
// Only numbers here: ty-phu-fx.js puts her there, table3d.css (.cute) shows the picture of that moment.
const clamp = (v) => Math.min(1, Math.max(0, v)), part = (u, a, b) => clamp((u - a) / (b - a)), glide = (u) => u * u * (3 - 2 * u);
export const LEAP = 5; // moments in a sheet of the rabbit's leap: crouching, off, in the air, coming down, landed
const frame = (k, of = LEAP) => +((k * 100) / (of - 1)).toFixed(1); // which one shows, as object-position
export const leaps = (len) => Math.max(1, Math.round(len / 2));
export const CATCH = 0.86; // when she is in its arms, as a part of the way
export const UNDER = [0.32, 0.62]; // from when to when they are under the ground
// line: the way, k from 0 to 1, as { x, y }; len: how many squares; u: how much of the time is over.
export function hop(way, line, len, u) {
  const ahead = (k, d = 0.04) => { const a = line(clamp(k - d)), b = line(clamp(k + d)), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { dx: (b.x - a.x) / l, dy: (b.y - a.y) / l }; };
  if (way === 'luon' && u < CATCH) {
    const g = u / CATCH, k = glide(g), d = ahead(k), side = Math.sign(d.dx) || 1;
    return { ...line(k), ...d, way, lift: 0.95 * Math.sin(Math.PI * g) + 0.36 * g, lean: side * (14 * Math.sin(Math.PI * g) + 360 * glide(part(g, 0.1, 0.4))), k: frame((g > 0.42 && g < 0.88 ? 2 : 0) + (Math.floor(g * (4 + len)) % 2), 4) }; // her wings beat all the way
  }
  if (way === 'luon') return { ...line(1), ...turned(ahead(1)), way: 'be', lift: 0, k: frame(u < 0.93 ? 0 : 4) };
  if (way === 'hang') {
    const there = u > (UNDER[0] + UNDER[1]) / 2, up = part(u, 0.66, 0.84);
    const s = there ? 1 - glide(up) : part(u, 0.16, 0.3) ** 1.6; // how much of them the ground hides
    return { ...line(there ? 1 : 0), ...ahead(there ? 1 : 0), way, s: +s.toFixed(3), o: +(there ? part(u, 0.56, 0.64) * (1 - part(u, 0.9, 1)) : part(u, 0, 0.1) * (1 - part(u, 0.34, 0.42))).toFixed(3), // o: how wide the burrow is open
      lift: there ? 0.3 * Math.sin(Math.PI * part(u, 0.72, 0.9)) : 0.26 * Math.sin(Math.PI * part(u, 0.06, 0.2)), k: frame(there ? (u > 0.9 ? 4 : 1) : u < 0.07 ? 0 : 3) };
  }
  const m = leaps(len), x = Math.min(u, 0.9999) * m, j = Math.floor(x), h = x - j, air = part(h, 0.1, 0.9), k = (j + air) / m;
  return { ...line(k), ...ahead(k), way: 'be', lift: 0.55 * Math.sin(Math.PI * air), k: frame(h < 0.1 ? 0 : air < 0.3 ? 1 : air < 0.66 ? 2 : air < 0.97 ? 3 : 4) };
}
const turned = ({ dx, dy }) => ({ dx: -dx, dy: Math.abs(dy) > Math.abs(dx) ? Math.abs(dy) : 0 }); // it caught her facing her, and looks at whoever plays rather than away
