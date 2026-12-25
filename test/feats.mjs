// Everything that is drawn over a board (public/feats.js, wrath.js): each way a cultivator goes, each step, each building's penalty at
// every height, on boards of every width, from the first moment to the last. A canvas that only takes notes stands in for the real one,
// and is as strict: a number that is none, a circle below nought, or a picture that is not there fails. The pictures are the size of
// the files, and none may cover more of the board than it should: a dragon is a body with a head, not a head alone.
// Run: node test/feats.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

/* ---------- As much of a browser as they need ---------- */
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
// How large a picture is, out of the first bytes of its file.
function sizeOf(file) {
  const b = readFileSync(file), k = b.toString('latin1', 12, 16);
  if (k === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  assert.equal(k, 'VP8 ', `${file} is no webp`);
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
let now = 0, drawn = [], where = '', blow = 1; // blow: files that many times larger than they are
const queue = [], fail = (m) => assert.fail(`${where}: ${m}`);
globalThis.Image = class {
  set src(v) {
    this.path = v;
    if (!existsSync('public' + v)) return fail(`no such picture: ${v}`);
    [this.naturalWidth, this.naturalHeight] = sizeOf('public' + v).map((n) => n * blow);
    Object.assign(this, { width: this.naturalWidth, height: this.naturalHeight, complete: true });
  }
  get src() { return this.path; }
};
const stops = { addColorStop(k, c) { if (!(k >= 0 && k <= 1) || /NaN|undefined/.test(c)) fail(`a colour ${c} at ${k}`); } };
function pen(canvas) {
  const first = { m: [1, 0, 0, 1, 0, 0], a: 1 }, old = [];
  let s = { ...first };
  const nums = (name, l) => l.forEach((x) => { if (typeof x === 'number' && !Number.isFinite(x)) fail(`${name}(${l.join(', ')})`); });
  const own = {
    canvas,
    save() { old.push({ ...s, m: [...s.m] }); },
    restore() { if (old.length) s = old.pop(); },
    setTransform(...l) { nums('setTransform', l); s.m = l; },
    getTransform() { const [a, b, c, d, e, f] = s.m; return { a, b, c, d, e, f }; },
    translate(x, y) { nums('translate', [x, y]); s.m = mul(s.m, [1, 0, 0, 1, x, y]); },
    scale(x, y) { nums('scale', [x, y]); s.m = mul(s.m, [x, 0, 0, y, 0, 0]); },
    rotate(a) { nums('rotate', [a]); s.m = mul(s.m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); },
    arc(...l) { nums('arc', l); if (l[2] < 0) fail(`arc of ${l[2]}`); },
    ellipse(...l) { nums('ellipse', l); if (l[2] < 0 || l[3] < 0) fail(`ellipse of ${l[2]}, ${l[3]}`); },
    createRadialGradient(...l) { nums('createRadialGradient', l); if (l[2] < 0 || l[5] < 0) fail('a light of less than nothing'); return stops; },
    createLinearGradient(...l) { nums('createLinearGradient', l); return stops; },
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {},
    drawImage(im, ...l) {
      nums('drawImage', l);
      const [x, y, w, h] = l.length > 4 ? l.slice(4) : [l[0], l[1], l[2] ?? im.width, l[3] ?? im.height], [a, b, c, d, e, f] = s.m, q = own.px || 1;
      if (l.length > 4 && (l[0] < -0.01 || l[1] < -0.01 || l[0] >= im.width || l[2] <= 0)) fail(`a part outside the picture ${im.path}: ${l.slice(0, 4)}`);
      const at = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([X, Y]) => [(a * X + c * Y + e) * q, (b * X + d * Y + f) * q]);
      if (im.path || im.of) drawn.push({ src: im.path || im.of, w: Math.hypot(a * w, b * w) * q, h: Math.hypot(c * h, d * h) * q, at, alpha: s.a });
      if (!own.px && l.length === 2) canvas.of ||= im.path; // a picture in other colours is still that one
    },
  };
  Object.defineProperty(own, 'globalAlpha', { get: () => s.a, set: (v) => { if (!Number.isFinite(v)) fail('globalAlpha ' + v); if (v >= 0 && v <= 1) s.a = v; } });
  for (const k of ['lineWidth', 'fillStyle', 'strokeStyle']) { let v; Object.defineProperty(own, k, { get: () => v, set: (x) => { if (typeof x === 'number' ? !Number.isFinite(x) : /NaN|undefined/.test(x)) fail(`${k} ${x}`); v = x; } }); }
  return new Proxy(own, { get: (o, k) => (k in o || typeof k === 'symbol' || k === 'px' || k === 'reset' ? o[k] : (...l) => nums(String(k), l)) });
}
const element = () => { const el = { style: {}, width: 300, height: 150, setAttribute() {}, remove() {}, append() {} }; let g; el.getContext = () => (g ||= pen(el)); return el; };
const W = 1200, H = 900, flat = { offsetWidth: 900, offsetHeight: 900, offsetLeft: 0, offsetTop: 0, parentElement: { getBoundingClientRect: () => ({ left: 0, top: 0 }) } };
Object.assign(globalThis, {
  innerWidth: W, innerHeight: H, devicePixelRatio: 1, getComputedStyle: () => ({ transform: 'none' }), matchMedia: () => ({ matches: false, addEventListener() {} }),
  DOMMatrix: class { transformPoint(p) { return { x: p.x, y: p.y, w: 1 }; } }, DOMPoint: class { constructor(x, y) { Object.assign(this, { x, y }); } },
  document: { hidden: false, addEventListener() {}, createElement: element, createElementNS: element, querySelector: (q) => (q === '.b3-flat' ? flat : null), getElementById: () => null, body: element(), documentElement: { lang: 'vi' } },
  requestAnimationFrame: (f) => queue.push(f),
});
Object.defineProperty(globalThis, 'performance', { value: { now: () => now } });
let broken = null;
console.error = (...l) => { broken = l; }; // feats.js drops whatever fails and tells the console

const F = await import('../public/feats.js'), R = await import('../public/wrath.js'), { SALE, item } = await import('../public/cosmetics.js'), { flying } = await import('../public/figures.js'), { bigPic } = await import('../public/cut.js');

/* ---------- One of them, from beginning to end ---------- */
const STEP = 45;
let shown = 0;
function play(name, start, look = () => {}) {
  where = name; now += 20000; queue.length = 0; const t0 = now; shown++;
  start();
  assert.ok(queue.length, `${name}: nothing is drawn`);
  for (let i = 0; queue.length; i++) {
    assert.ok(i < 200, `${name}: it never ends`);
    now += STEP; drawn = [];
    queue.shift()(now);
    if (broken) throw Object.assign(new Error(`${name} at ${now - t0} ms: ${broken[1]?.message}`), { cause: broken[1] });
    look(now - t0, drawn);
  }
}
const things = SALE.map(item).filter((x) => (x.kind === 'house' && x.game === 'ty-phu') || x.kind === 'step'), wide = [['small', 9], ['large, lying', 17], ['large, upright', 9]];
const most = {}; // the largest each picture gets, in squares
const measure = (u) => (ms, list) => { for (const d of list) most[d.src] = Math.max(most[d.src] || 0, d.w / u, d.h / u); };

// 1: the ways of the greatest, along a side, round a corner and straight across
const lines = { side: (k) => ({ x: 1 + 6 * k, y: 0.8 }), back: (k) => ({ x: 7 - 6 * k, y: 7.8 }), corner: (k) => (k < 0.5 ? { x: 0.5, y: 7 - 12 * k } : { x: 0.5 + 12 * (k - 0.5), y: 1 }), across: (k) => ({ x: 8 - 7 * k, y: 8 - 7 * k }) };
const him = item('skin:ty-phu:thanh-van'), go = (u) => u * u * (3 - 2 * u);
const ride = (n0, line, kind, T = 1300) => () => F.feat({ kind, n0, line, go, len: 7, n: 7, T, x: him });
for (const [map, n0] of wide) for (const [l, line] of Object.entries(lines)) for (const kind of him.ways) for (const T of [240, 1300]) play(`${kind}, ${l}, ${map}, ${T} ms`, ride(n0, line, kind, T), measure(900 / n0));

// 2: the dragon is all there while he rides it: many pieces of body, longer than the head by far; however large its files are
for (const size of [1, 6]) {
  blow = size;
  const { feat, DRAGON } = await import(`../public/feats.js?${size}`); // with no pictures yet
  for (const [map, n0] of wide) for (const [l, line] of Object.entries(lines)) {
    const u = 900 / n0;
    play(`the dragon, ${l}, ${map}, files ×${size}`, () => feat({ kind: 'long', n0, line, go, len: 7, n: 7, T: 1300, x: him }), (ms, list) => {
      if (ms < 700 || ms > 1400) return;
      const head = list.filter((d) => d.src === DRAGON.head), body = list.filter((d) => d.src === DRAGON.body), at = body.flatMap((d) => d.at), span = Math.max(...[0, 1].map((i) => Math.max(...at.map((p) => p[i])) - Math.min(...at.map((p) => p[i])))) / u;
      assert.equal(head.length, 1, `${where}: one head`);
      assert.ok(head[0].w / u > 1.5 && head[0].w / u < 2.6, `${where}: the head is ${(head[0].w / u).toFixed(1)} squares wide`);
      assert.ok(body.length > 45 && span > 2.4, `${where}: ${body.length} pieces of body over ${span.toFixed(1)} squares at ${ms} ms`);
    });
  }
}
blow = 1;

// 3: Bé Mây (hop.js). Whichever way she goes she sets out from the first square and ends on the last, on the ground, never far from her way,
// without a jump; every moment she shows is one of the sheet, and a sheet is as wide as its moments.
const { hop, leaps, CATCH, UNDER } = await import('../public/hop.js'), her = item('skin:ty-phu:be-may'), sheets = { bay: 5, len: 5, xuong: 5, do: 3, luon: 4, oe: 2, cuoi: 5, dam: 2 };
assert.deepEqual([her.level, her.hop, her.ways], [8, true, ['be', 'luon', 'hang', 'bong', 'cau', 'may', 'rot', 'cuoi', 'mu']]);
for (const [part, n] of Object.entries(sheets)) { const [w, h] = sizeOf(`public/art/nhan-vat/ban/nv-be-may-${part}.webp`), one = { luon: 344 / 330, oe: 250 / 292, cuoi: 300 / 312, dam: 260 / 321 }[part] || 255 / 320; assert.ok(Math.abs(w / n / h - one) < 0.01, `${part}: ${n} moments`); }
for (const part of ['', '-to', '-gan', '-nhay', '-bong', '-may', '-rot', '-mu']) assert.ok(existsSync(`public/art/nhan-vat/ban/nv-be-may${part}.webp`), part);
for (const [l, line] of Object.entries(lines)) for (const way of her.ways) for (const len of [1, 2, 7, 12]) {
  where = `${way}, ${l}, ${len} squares`; shown++;
  let was = null, turned = 0;
  const near = (p, k) => Math.hypot(p.x - line(k).x, p.y - line(k).y);
  for (let i = 0; i <= 200; i++) {
    const u = i / 200, p = hop(way, line, len, u), all = [p.x, p.y, p.lift, p.dx, p.dy, p.k, p.lean ?? 0, p.s ?? 0, p.o ?? 0];
    assert.ok(all.every(Number.isFinite), `${where}: a number that is none at ${u}`);
    assert.ok(p.lift >= -1e-9 && p.lift < 2.1 && p.k >= 0 && p.k <= 100 && (p.s ?? 0) >= 0 && (p.s ?? 0) <= 1 && (p.o ?? 0) >= 0 && (p.o ?? 0) <= 1, `${where}: ${JSON.stringify(p)}`);
    assert.ok(Math.min(...Array.from({ length: 101 }, (_, k) => near(p, k / 100))) < (way === 'cau' ? 2.2 : 0.1), `${where}: off the way at ${u}`);
    if (way === 'luon' ? u >= CATCH : ['be', 'hang', 'cuoi', 'mu'].includes(way)) assert.equal(p.k % 25, 0, `${where}: half a moment`); else assert.ok((way === 'luon' ? [0, 33.3, 66.7, 100] : [0]).includes(p.k), `${where}: ${p.k}`);
    if (was && Math.hypot(p.x - was.x, p.y - was.y) > 0.4) { turned++; assert.ok(['hang', 'mu'].includes(way) && p.s === 1 && was.s === 1 && p.o === 0 && was.o === 0, `${where}: seen to jump at ${u}`); }
    if (way === 'hang' && u > UNDER[0] && u < UNDER[1]) assert.equal(p.s, 1, `${where}: in sight under the ground`);
    was = p;
  }
  assert.equal(turned, ['hang', 'mu'].includes(way) ? 1 : 0, where);
  const a = hop(way, line, len, 0), z = hop(way, line, len, 1);
  assert.ok(near(a, 0) < 0.01 && near(z, 1) < 0.01 && a.lift < 0.01 && z.lift < 0.01 && !z.s, `${where}: from ${JSON.stringify(a)} to ${JSON.stringify(z)}`);
}
// and what she leaves behind
const { trail } = await import('../public/tho.js');
for (const [map, n0] of wide) for (const [l, line] of Object.entries(lines)) for (const way of her.ways.slice(3)) for (const [len, T] of [[4, 600], [12, 1800]]) play(`${way}, what she leaves, ${l}, ${map}, ${len}`, () => trail(way, { line, flat: (p) => p, len, n: n0, T, x: her }), measure(900 / n0));
assert.deepEqual([1, 2, 3, 7, 12].map((n) => leaps(n)), [1, 1, 2, 4, 6]);

assert.ok(things.filter((x) => x.kind === 'house').length >= 10 && things.filter((x) => x.ways).length >= 8, 'the things on sale are here');

// 3: every step and every building there is, wherever they stop and however high it is built
const me = () => ({ im: Object.assign(new Image(), { src: '/art/nhan-vat/tu/nv-thanh-van.webp' }), x: 400, y: 380, w: 60, h: 66, flip: 1 }), home = { x: 60, y: 200 };
for (const [, n] of wide.slice(0, 2)) for (const x of things) {
  const at = { p: { x: n / 2, y: 4.5 }, n }, u = 900 / n, look = measure(u);
  if (x.kind === 'step' && x.ways) {
    play(`${x.id}, a step`, () => R.tread(at, x, { from: { x: n / 2 - 1, y: 4.5 }, seq: 3 }), look);
    for (const way of x.ways) play(`${x.id}, ${way}`, () => R.tread(at, x, { big: true, way, me, seq: 3 }), look);
  }
  if (x.kind === 'house') for (let lv = 0; lv <= 5; lv++) for (const way of (lv && x.ways) || [undefined]) play(`${x.id}, ${way || 'plain'}, level ${lv}, ${n} wide`, () => R.punish(at, x, { lv, way, me, home, seq: 3 }), look);
  if (x.kind === 'house' && x.ways) play(`${x.id} comes up`, () => R.raise(at, x), look);
}

// what the cultivators are made of: Image fails for a picture that is not there
for (const x of SALE.map(item).filter((x) => x.fly)) {
  where = x.id; F.warm(x); new Image().src = flying(x.fly.split(' ')[0]);
  if (x.level > 6) for (const part of ['to', 'gan']) new Image().src = bigPic(x, part);
}

// 4: none is larger than anything on the board should be
for (const [src, size] of Object.entries(most)) assert.ok(size < 4.6, `${src} is ${size.toFixed(1)} squares large`);
console.log(`OK: ${shown} effects, ${Object.keys(most).length} pictures, the largest ${Math.max(...Object.values(most)).toFixed(1)} squares`);
