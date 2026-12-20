// The cards thrown on the cover's table (home.js). Every visit throws them anew: where each lies, which way it is turned and
// which one is on top. A card may lie on the edge of another's picture, but never on words, on the middle of the page or
// over the side of the table. The cards keep their places in the grid, so the table is always high enough for them; this
// only moves them away from there (--x, --y) and turns them (--r). Without it, or without room, they lie in the grid.

let seed = 1, put = {}, size = '';
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// A box: middle, half of width and height, turn in degrees.
const corners = ({ x, y, w, h, r }) => { const a = (r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([p, q]) => [x + p * c - q * s, y + p * s + q * c]); };
const inner = (b, dx, dy, w, h) => { const a = (b.r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return { x: b.x + dx * c - dy * s, y: b.y + dx * s + dy * c, w, h, r: b.r }; }; // a part of a box, turned with it
function touch(a, b) {
  const A = corners(a), B = corners(b);
  for (const r of [a.r, a.r + 90, b.r, b.r + 90]) {
    const c = Math.cos((r * Math.PI) / 180), s = Math.sin((r * Math.PI) / 180), on = (p) => p.map(([x, y]) => x * c + y * s), p = on(A), q = on(B);
    if (Math.max(...p) <= Math.min(...q) || Math.max(...q) <= Math.min(...p)) return false;
  }
  return true;
}

// Four ways to lie, one for each card: far over to the left, a little to the left, a little to the right, far over to the right.
const WAYS = [-42, -15, 17, 40];
// One throw of all cards, or null when one of them finds no place. turn: how much of those ways there is room for.
function cast(cards, walls, { W, H }, turn, rand) {
  const lie = [], ways = WAYS.map((w) => [rand(), w]).sort((a, b) => a[0] - b[0]);
  for (const [i, c] of cards.entries()) {
    const r = (ways[i % 4][1] + (rand() - 0.5) * 14) * turn, a = Math.abs((r * Math.PI) / 180);
    let b = null;
    for (let n = 0; n < 90 && !b; n++) {
      const bw = c.w * Math.cos(a) + c.h * Math.sin(a) + 4, bh = c.w * Math.sin(a) + c.h * Math.cos(a) + 4; // half the room it takes when turned
      if (2 * bw > W || 2 * bh > H) continue;
      const t = { ...c, r, x: bw + rand() * (W - 2 * bw), y: bh + rand() * (H - 2 * bh) };
      if (walls.some((w) => touch(t, w))) continue;
      if (lie.some((o) => touch(t, inner(o, 0, o.h - o.txt, o.w, o.txt)) || touch(t, inner(o, 0, -o.txt, o.w * 0.6, (o.h - o.txt) * 0.55)))) continue;
      b = t;
    }
    if (!b) return null;
    lie.push(b);
  }
  return lie;
}
// How far a throw is from rows and columns: the two cards nearest to lying side by side, and the two nearest to lying one
// right under the other.
const stray = (lie, { W, H }) => { const near = (k) => { const p = lie.map((b) => b[k]).sort((a, b) => a - b); return Math.min(...p.slice(1).map((v, i) => v - p[i])); }; return Math.min(near('x') / W, 0.14) + Math.min(near('y') / H, 0.16); };
// Whether all cards keep to one side of the middle.
const lopsided = (lie, { W, H }) => { const n = lie.filter((b) => (W > H ? b.x < W / 2 : b.y < H / 2)).length; return n === 0 || n === lie.length; };

// For the page text: what is known of where a card lies, so that a redrawing leaves it there.
export const place = (k) => put[k] || '';
export function throwAnew() { seed = (Math.random() * 2 ** 31) | 0; put = {}; size = ''; }
export function scatter(again = false) {
  const table = document.querySelector('.hm-table'), els = [...(table?.querySelectorAll('.hm-card') || [])];
  if (!els.length) return;
  const W = table.clientWidth, H = table.clientHeight, [w0, h0] = size.split('x');
  if (!W) return;
  const at = table.getBoundingClientRect(), room = { W, H };
  const walls = [...document.querySelectorAll('.hm-hero h1 svg,.hm-hero>:not(h1),.top>*,.top>#joinbar>*')].map((e) => e.getBoundingClientRect()).filter((b) => b.width).map((b) => ({ x: b.x - at.x + b.width / 2, y: b.y - at.y + b.height / 2, w: b.width / 2 + 6, h: b.height / 2 + 5, r: 0 }));
  const cards = els.map((e) => ({ e, gx: e.offsetLeft + e.offsetWidth / 2, gy: e.offsetTop + e.offsetHeight / 2, w: e.offsetWidth / 2, h: e.offsetHeight / 2, txt: e.lastElementChild.offsetHeight / 2 + 4 }));
  // Thrown once. A phone's address bar comes and goes, and that is no reason to move; a button or a line that has come to lie
  // under a card (signed in, a game to go back to) is.
  const now = (c) => { const [x, y, r] = put[c.e.dataset.k].match(/-?[\d.]+(?=px|deg)/g).map(Number); return { ...c, x: c.gx + x, y: c.gy + y, w: c.w - 3, h: c.h - 3, r }; };
  if (!again && +w0 === W && Math.abs(h0 - H) < 120 && cards.every((c) => put[c.e.dataset.k]) && !cards.some((c) => { const b = now(c); return walls.some((w) => touch(b, { ...w, w: w.w - 6, h: w.h - 5 })); })) return;
  size = `${W}x${H}`;
  const rand = rng(seed), t0 = performance.now();
  let best = null, top = -1; // of the throws that fit, the one least like a grid; with less room the cards are turned less
  for (let turn = 1, good = 0; turn > 0.08 && good < 4 && performance.now() - t0 < (best ? 45 : 160); turn *= 0.9) {
    for (let n = 0; n < 45; n++) {
      const lie = cast(cards, walls, room, turn, rand);
      if (!lie || lopsided(lie, room)) continue;
      good++;
      const s = stray(lie, room) + turn * 0.1;
      if (s > top) top = s, best = lie;
    }
  }
  put = {};
  for (const [i, c] of cards.entries()) {
    const b = best?.[i];
    put[c.e.dataset.k] = b ? `--x:${Math.round(b.x - c.gx)}px;--y:${Math.round(b.y - c.gy)}px;--r:${b.r.toFixed(1)}deg` : `--x:0px;--y:0px;--r:${i % 2 ? 2 : -2}deg`;
    for (const [k, v] of put[c.e.dataset.k].split(';').map((s) => s.split(':'))) c.e.style.setProperty(k, v);
  }
}
if (globalThis.addEventListener && globalThis.document) {
  let due = 0;
  addEventListener('resize', () => { cancelAnimationFrame(due); due = requestAnimationFrame(() => scatter()); });
  document.fonts?.ready.then(() => scatter(true)); // the letters may have come after the first throw, and cards are as high as their words
}
