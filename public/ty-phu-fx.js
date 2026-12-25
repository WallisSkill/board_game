// What moves on the Cờ Tỷ Phú board. The server keeps a short list in view.fx ({ seq, k, who, … }); new events are laid one
// after another on a time line, each as long as the server counts for it (SHOW). Every push redraws #app, so nothing is tied
// to an element: each frame asks where a piece is at this moment and puts it there. With reduced motion, or in a hidden
// tab, there is no time line and everything is at once where it belongs.
import { SHOW, FACES } from './games/ty-phu.js';
import { MAPS, mapOf, LEVELS, GOAL, cash } from './ty-phu-data.js';
import { SEAT, thirdFace } from './ty-phu-art.js';
import { TP_IMG } from './art/ty-phu/manifest.js';
import { painted } from './pics.js';
import { tumble } from './table3d.js';
import { stepAt, wake as wind, gate, volley, awaits } from './step-fx.js';
import { hop, leaps, CATCH, UNDER } from './hop.js';
import { feat, stepsOf } from './feats.js';
import { punish, raise } from './wrath.js';
import { trail as leaves } from './tho.js';
import { t } from './i18n.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let room = null, seen = null, line = [], end = 0, wake = null, redraw = null, running = false, told = new Set(), flies = () => false, ways = () => null;

const span = (f) => ({ roll: SHOW.roll, move: f.fly ? SHOW.fly : Math.abs(f.n || 0) * SHOW.step, card: SHOW.card, pay: SHOW.pay, gain: SHOW.small, buy: SHOW.small, build: SHOW.small, jail: SHOW.pay, div: SHOW.small, goal: SHOW.pay, out: SHOW.pay, win: 2300 })[f.k] || 0; // after a win the server waits for nothing any more
// Called before every drawing. render: called once more after a throw, when a story comes up, and when all has come to rest.
// has(seat, kind): what they have bought and put on (figures.js).
export function follow(v, code, render, has) {
  redraw = render;
  lay(mapOf(v));
  flies = (i) => has?.(i, 'skin')?.fly;
  ways = (i) => has?.(i, 'skin')?.ways;
  const now = Date.now(), max = Math.max(0, ...v.fx.map((f) => f.seq));
  const fresh = room !== code || seen == null ? [] : max < seen ? v.fx : v.fx.filter((f) => f.seq > seen);
  if (room !== code || max < seen) {
    line = [];
    end = 0;
    told = new Set();
  }
  room = code;
  seen = max;
  line = line.filter((e) => e.end > now);
  if (!fresh.length) return;
  if (reduced.matches || document.hidden) return clear();
  for (const f of fresh) {
    const at = Math.max(now, end), ms = Math.max(40, span(f)); // never nothing at all, or the frames would stop before it has been told
    line.push({ f, at, end: at + ms });
    end = at + ms;
    if (f.k === 'card') setTimeout(() => redraw?.(), at - now + 20);
    if (f.k === 'roll') setTimeout(() => redraw?.(), end - now + 20);
  }
  if (end - now > 9000) return clear(); // too far behind the game: catch up at once
  clearTimeout(wake);
  wake = setTimeout(() => redraw?.(), end - now + 30);
}
function clear() {
  line = [];
  end = 0;
  document.getElementById('tpfx')?.replaceChildren();
}
document.addEventListener('visibilitychange', () => document.hidden && clear());
globalThis.addEventListener?.('hashchange', clear); // away from the table: nothing of it stays on the next page
export const resting = () => Date.now() >= end;
// The throw that is still in the air or yet to come, or null.
export const rolling = () => line.find((e) => e.f.k === 'roll' && e.end > Date.now())?.f || null;
// Has this event come up yet?
export const due = (seq) => !line.some((e) => e.f.seq === seq && e.at > Date.now());

/* ---------- Where somebody is ----------
 * The squares run clockwise. The small board is 9 by 9 and starts in the lower left corner. The large one has long and short
 * sides: on a phone held upright it stands and starts there as well, anywhere else it lies and starts in the upper left one. */
export const upright = matchMedia('(max-width:760px) and (min-height:561px),(max-width:760px) and (orientation:portrait)'); // as in ty-phu.css
export let G = null; // { M: the map, cols, rows, up: whether the first side leads up }
export function lay(M) {
  const up = M.long === M.wide || upright.matches;
  if (G?.M !== M || G.up !== up) G = { M, up, cols: up ? M.wide : M.long, rows: up ? M.long : M.wide };
  return G;
}
lay(MAPS.small);
export function cell(s) {
  const { long, wide, size } = G.M, a = long - 1, b = wide - 1;
  if (G.up) return s <= a ? { x: 0, y: a - s } : s <= a + b ? { x: s - a, y: 0 } : s <= 2 * a + b ? { x: b, y: s - a - b } : { x: size - s, y: a };
  return s <= a ? { x: s, y: 0 } : s <= a + b ? { x: a, y: s - a } : s <= 2 * a + b ? { x: 2 * a + b - s, y: b } : { x: 0, y: size - s };
}
// A point of the board for those who draw over it (step-fx.js, wrath.js, feats.js): they take it by its width alone.
const flat = (p) => ({ ...p, y: (p.y * G.cols) / G.rows });
// Up to ten stand on one square, each in a place of their own.
const PLACE = [[0.3, 0.74], [0.7, 0.74], [0.5, 0.82], [0.28, 0.92], [0.72, 0.92], [0.5, 0.66], [0.16, 0.8], [0.84, 0.8], [0.4, 0.98], [0.62, 0.7]];
const spot = (s, i) => { const c = cell(s); return { x: c.x + PLACE[i][0], y: c.y + PLACE[i][1] }; };
const mix = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
// Whoever flies does not go square by square: one sweep from the first to the last, slow at both ends, round the corners.
const clamp = (v) => Math.min(1, Math.max(0, v)), glide = (u) => u * u * (3 - 2 * u), when = (x) => 0.5 - Math.sin(Math.asin(1 - 2 * x) / 3); // how far at u, and the other way round
const heading = (a, b) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { dx: (b.x - a.x) / l, dy: (b.y - a.y) / l }; };
function sweep(f, i, u) {
  const n = Math.abs(f.n), dir = Math.sign(f.n), sq = (k) => spot((f.from + dir * k + G.M.size) % G.M.size, i);
  const on = (x) => { const k = Math.min(n - 1, Math.floor(x)); return mix(sq(k), sq(k + 1), x - k); };
  const x = n * glide(u), r = Math.min(0.4, x, n - x), a = on(x - r), b = on(x), c = on(x + r), up = Math.min(1, u * 5, (1 - u) * 5);
  const way = heading(a, c);
  return { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3, lift: up * 0.24, ...way, lean: way.dx * up * 15 };
}
// Those of the highest level take one of several ways, by the number of the event, so that everybody at the table sees the same:
// bay glides on wings of light, kiem shoots straight across the board on a sword, dich is gone here and there again. Of the very
// greatest (feats.js): long rides a dragon, than goes with his doubles, sen takes a few long steps on lotus flowers, xe goes through a
// tear in space, hac turns into cranes, loi comes down with the lightning.
const wayOf = (f) => { const l = ways(f.who); if (l?.[0] === 'be' && f.n && !f.fly && Math.abs(f.n) < 4) return 'be'; return l && (f.n || f.fly) ? l[((f.seq * 2654435761 + f.who * 40503) >>> 7) % l.length] : null; };
function dash(f, i, u) {
  const a = spot(f.from, i), b = spot(f.to, i), up = Math.min(1, u / 0.18), k = Math.max(0, (u - 0.18) / 0.82), e = k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2, d = heading(a, b);
  return { ...mix(a, b, e), lift: 0.42 * up * (1 - Math.max(0, (u - 0.86) / 0.14)), big: 1 + 0.14 * Math.sin(Math.PI * u), lean: d.dx * 20 * Math.sin(Math.PI * k), ...d, way: 'kiem' };
}
const blink = (f, i, u) => ({ ...spot(u < 0.5 ? f.from : f.to, i), way: 'dich', fade: +(u < 0.36 ? 1 - u / 0.36 : u > 0.6 ? (u - 0.6) / 0.4 : 0).toFixed(2) });
// The whole way as a line, k from 0 to 1.
const trail = (f, i) => (k) => { if (f.fly) return mix(spot(f.from, i), spot(f.to, i), k); const n = Math.abs(f.n), dir = Math.sign(f.n), sq = (j) => spot((f.from + dir * j + G.M.size) % G.M.size, i), on = (x) => { const j = Math.min(n - 1, Math.floor(x)); return mix(sq(j), sq(j + 1), x - j); }, x = n * k, r = Math.min(0.4, x, n - x), a = on(x - r), b = on(x), c = on(x + r); return { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 }; };
const far = (f) => (f.fly ? Math.hypot(spot(f.to, 0).x - spot(f.from, 0).x, spot(f.to, 0).y - spot(f.from, 0).y) : Math.abs(f.n));
const HIDE = { xe: [0.16, 0.4, 0.62, 0.9], hac: [0, 0.14, 0.84, 1], loi: [0, 0.1, 0.7, 0.8] }; // from when to when he goes out of sight, and comes back
function greatest(f, i, u, way) {
  const h = HIDE[way], line = trail(f, i);
  if (h) return { ...spot(u < (h[1] + h[2]) / 2 ? f.from : f.to, i), way, fade: +(u < h[1] ? 1 - clamp((u - h[0]) / (h[1] - h[0])) : clamp((u - h[2]) / (h[3] - h[2]))).toFixed(2) };
  if (way === 'sen') { const m = stepsOf(far(f)), x = u * m, j = Math.min(m - 1, Math.floor(x)), go = clamp((x - j - 0.5) / 0.5), k = (j + glide(go)) / m, p = line(k); return { ...p, way, lift: 0.06 + Math.sin(Math.PI * go) * 0.22, ...(go > 0 && go < 1 && heading(line(Math.max(0, k - 0.02)), line(Math.min(1, k + 0.02)))) }; }
  const k = glide(u), up = Math.min(1, u * 5, (1 - u) * 5), d = heading(line(Math.max(0, k - 0.03)), line(Math.min(1, k + 0.03)));
  return { ...line(k), way, lift: (way === 'long' ? 0.5 : 0.24) * up, ...d, lean: d.dx * up * (way === 'long' ? 6 : 15) };
}
const HOPS = ['be', 'luon', 'hang', 'bong', 'cau', 'may', 'rot', 'cuoi', 'mu'], HEARTS = { level: 3, art: 'heart|#ff8fc4 #fff0f6 #c2406f|#ffb0d8|bay' }; // hers, and what flies up where the rabbit lands
function whereNow(v, i) {
  const now = Date.now();
  for (const e of line) {
    const { f } = e;
    if (e.end <= now || f.k !== 'move' || f.who !== i) continue;
    if (e.at > now) return spot(f.from, i); // the dice are still in the air: they stand where they are
    const u = Math.min(1, Math.max(0, (now - e.at) / span(f)));
    const way = wayOf(f);
    if (HOPS.includes(way)) return hop(way, trail(f, i), far(f), u, G.cols / 2);
    if (way === 'kiem') return dash(f, i, u);
    if (way === 'dich') return blink(f, i, u);
    if (way && way !== 'bay') return greatest(f, i, u, way);
    if (f.fly) return { ...(way && { way }), ...mix(spot(f.from, i), spot(f.to, i), u), lift: Math.sin(Math.PI * u) * 1.9, big: 1 + Math.sin(Math.PI * u) * 0.3, ...(flies(i) && heading(spot(f.from, i), spot(f.to, i))) };
    if (f.n && flies(i)) return { ...sweep(f, i, u), ...(way && { way }) };
    const x = u * Math.abs(f.n), k = Math.min(Math.abs(f.n) - 1, Math.floor(x)), dir = Math.sign(f.n), at = (n) => (f.from + dir * n + G.M.size) % G.M.size;
    return { ...mix(spot(at(k), i), spot(at(k + 1), i), x - k), lift: Math.sin(Math.PI * (x - k)) * 0.3 };
  }
  return spot(v.ps[i].at, i);
}
export function placeOf(v, i) {
  const p = whereNow(v, i), pct = (u, n) => `${((u / n) * 100).toFixed(2)}%`;
  return { x: p.x, y: p.y, left: pct(p.x, G.cols), top: pct(p.y, G.rows), lift: +((p.lift || 0) * 1.2).toFixed(3), big: +(p.big || 1).toFixed(3), lean: +(p.lean || 0).toFixed(1), dx: p.dx, dy: p.dy, way: p.way, fade: p.fade, k: p.k, s: p.s, o: p.o, look: Math.abs(p.dx || 0) > 0.2 ? -Math.sign(p.dx) : p.y < 1 ? -1 : 1 }; // along the far side the way goes to the right
}
export const stand = (p) => `left:${p.left};top:${p.top};--z:${p.lift};--b:${p.big};--l:${p.lean}deg;--f:${p.look};${p.fade == null ? '' : `--a:${p.fade};`}${p.k == null ? '' : `--k:${p.k}%;`}${p.s == null ? '' : `--s:${p.s};--o:${p.o};`}z-index:${Math.round((p.y + p.lift) * 10)}`; // who stands lower on the screen stands before the others
// Broke, and not yet off the board: they fall over first.
export const falling = (i) => line.some((e) => e.f.k === 'out' && e.f.who === i && e.end > Date.now());

/* ---------- Frames ---------- */
let shown = null;
export function animate(v, has) {
  shown = { v, has };
  if (!running && !resting()) frame();
}
function frame() {
  running = false;
  const table = document.querySelector('.tp-table');
  if (!shown || !table || resting()) return;
  const { v, has } = shown;
  running = true;
  const now = Date.now();
  // First what asks where things are on the page, then what moves them: the other way round everything is worked out twice in a frame.
  for (const e of line) {
    if (e.at > now || told.has(e.f.seq)) continue;
    told.add(e.f.seq);
    tell(e.f, v, has);
  }
  for (const el of table.querySelectorAll('[data-pc]')) {
    const i = +el.dataset.pc;
    if (!v.ps[i]) continue;
    const p = placeOf(v, i);
    const at = stand(p), way = (p.dx == null ? '' : Math.abs(p.dy) <= Math.abs(p.dx) ? 'go' : p.dy < 0 ? 'go up' : 'go dn') + (p.fade != null && p.way !== 'dich' ? ' w-hide' : p.way ? ` w-${p.way}` : '');
    for (const c of ['go', 'up', 'dn', 'w-bay', 'w-kiem', 'w-dich', 'w-long', 'w-than', 'w-sen', ...HOPS.map((w) => `w-${w}`), 'w-hide']) if (el.classList.contains(c) !== way.split(' ').includes(c)) el.classList.toggle(c);
    if (el.was === at) continue; // it stands still
    el.was = at;
    el.style.cssText = `--pc:${SEAT[i]};${at}`;
    if (p.dx != null && (!HOPS.includes(p.way) || p.way === 'luon') && now - (el.blew || 0) > 55) { el.blew = now; wind(flat(p), G.cols, p.dx, p.dy, has(i, 'skin')); }
  }
  const roll = line.find((e) => e.f.k === 'roll' && e.end > now);
  // The last part of the time shows what the dice came to.
  if (roll) for (const el of table.querySelectorAll('[data-die]')) tumble(el, Math.min(1, Math.max(0, (now - roll.at) / (SHOW.roll * 0.78))), roll.f.d[+el.dataset.die], +el.dataset.die);
  if (roll) for (const el of table.querySelectorAll('[data-third]')) {
    const over = now - roll.at > SHOW.roll * 0.78, k = over ? roll.f.t : FACES[Math.floor(now / 80) % FACES.length];
    if (el.was !== k) el.innerHTML = thirdFace((el.was = k));
  }
  requestAnimationFrame(frame);
}

/* ---------- Words over the table ---------- */
function layer() {
  let el = document.getElementById('tpfx');
  if (!el) {
    el = Object.assign(document.createElement('div'), { id: 'tpfx' });
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}
const centre = (el) => { const r = el?.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
const seat = (i) => centre(document.querySelector(`[data-seat="${i}"] .tp-cash`) || document.querySelector(`[data-seat="${i}"]`));
const square = (s) => centre(document.querySelector(`[data-sq="${s}"]`));
const T = (y, s) => `translate(-50%,-50%) translateY(${y}px) scale(${s})`;
function word(s, p, cls = '', delay = 0) {
  if (!p) return;
  const el = Object.assign(document.createElement('div'), { className: 'tp-word ' + cls, textContent: s });
  Object.assign(el.style, { left: Math.max(50, Math.min(innerWidth - 50, p.x)) + 'px', top: Math.max(30, p.y) + 'px' });
  layer().append(el);
  el.animate([{ transform: T(8, 0.4), opacity: 0 }, { transform: T(-4, 1.15), opacity: 1, offset: 0.18 }, { transform: T(-8, 1), opacity: 1, offset: 0.7 }, { transform: T(-26, 1), opacity: 0 }], { duration: 1300, delay, fill: 'both', easing: 'ease-out' }).finished.then(() => el.remove(), () => el.remove());
}
// A painted scene over the board, for what matters most.
function scene(k, size, ms) {
  const r = document.querySelector('.tp-board')?.getBoundingClientRect();
  if (!r || !painted(TP_IMG.fx[k])) return;
  const el = Object.assign(document.createElement('div'), { className: 'tp-scene', innerHTML: `<img src="${TP_IMG.fx[k]}" alt="">` });
  Object.assign(el.style, { left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px', width: r.width * size + 'px' });
  layer().append(el);
  el.animate([{ transform: T(16, 0.3), opacity: 0 }, { transform: T(0, 1.08), opacity: 1, offset: 0.18 }, { transform: T(0, 1), opacity: 1, offset: 0.75 }, { transform: T(-18, 1.1), opacity: 0 }], { duration: ms, fill: 'both', easing: 'ease-out' }).finished.then(() => el.remove(), () => el.remove());
}
// The picture of player i and where it is on the page now; null in flight, and nothing at all where it is no picture.
const picture = (i) => () => {
  const el = document.querySelector(`[data-pc="${i}"]`), im = el?.querySelector('.b3-fig img:not(.fg-fly)');
  if (!im?.naturalWidth) return;
  if (el.classList.contains('go')) return null;
  const r = im.getBoundingClientRect();
  return { im, x: r.left, y: r.top, w: r.width, h: r.height, flip: +el.style.getPropertyValue('--f') || 1 };
};
// Somebody pays at a square: the building there strikes them, the harder the greater it is and the higher its level, and the money goes over.
function rentDue(f, v, x) {
  const lv = v.own[f.sq]?.lv || 0, hop = (el, frames, ms, delay) => el?.animate(frames, { duration: ms, delay, easing: 'ease-out' });
  punish({ p: flat(spot(f.sq, f.who)), n: G.cols }, x, { lv, me: picture(f.who), home: seat(f.to), seq: f.seq, who: f.who });
  if (!lv) return;
  hop(document.querySelector(`[data-b="${f.sq}"] .tpi`), [{ transform: 'none' }, { transform: 'scale(1.14,.84)', offset: 0.2 }, { transform: 'scale(.92,1.22)', offset: 0.45 }, { transform: 'scale(1.05,.95)', offset: 0.75 }, { transform: 'none' }], 520, 0);
  if (x.level > 2) hop(document.querySelector(`[data-pc="${f.who}"] .b3-fig>*`), [0, -7, 7, -6, 5, -3, 0].map((k) => ({ transform: `translateX(${k}%) rotate(${k * 0.7}deg)` })), 420, x.ways ? 340 : 260);
}
const quake = () => document.querySelector('.tp-board')?.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'translateY(-2px)' }, { transform: 'none' }], { duration: 170 });
// Dust, petals or sparks under whoever has bought some, at every square and more of it where they stop.
function tracks(f, x, skin) {
  const way = wayOf(f), n9 = G.cols, at = (s) => flat(spot(s, f.who)), line = trail(f, f.who);
  if (way === 'kiem') volley(at(f.from), at(f.to), n9, skin, span(f));
  if (way === 'dich') gate(at(f.from), n9, skin), setTimeout(() => gate(at(f.to), n9, skin, true), span(f) * 0.5);
  if (way && !['bay', 'kiem', 'dich', ...HOPS].includes(way)) feat({ kind: way, n0: n9, line: (k) => flat(line(k)), go: glide, len: far(f), n: far(f), T: span(f), x: skin });
  if (HOPS.includes(way)) {
    const T = span(f), later = (u, what) => setTimeout(what, T * u), end = flat(line(1)), m = leaps(far(f));
    if (way === 'be' && !x) for (let k = 1; k <= m; k++) later(k / m, () => stepAt(flat(line(k / m)), n9, HEARTS, k === m));
    if (way === 'luon') awaits(end, n9, skin, T * CATCH, Math.sign(end.x - line(0).x) || 1, document.querySelector(`[data-pc="${f.who}"] .b3-fig`)?.offsetWidth), later(CATCH, () => stepAt(end, n9, HEARTS, true));
    if (way === 'hang') for (let k = 1; k < 6; k++) later(UNDER[0] + ((UNDER[1] - UNDER[0]) * k) / 6, () => stepAt(flat(line(k / 6)), n9, { level: 1, art: 'cloud|#c99a66 #f0d2a8 #7a4a28' })); // the earth moves above them
    leaves(way, { line, flat, len: far(f), n: n9, T, x: skin });
    if (way === 'cuoi') for (let k = 1, j = leaps(far(f), 3); k <= j; k++) later(k / j, quake); // it is heavy
    if (!x && !['be', 'luon', 'hang', 'mu'].includes(way)) later(0.97, () => stepAt(end, n9, HEARTS, true));
    if (way === 'hang' && !x) later(0.76, () => stepAt(end, n9, HEARTS, true));
  }
  if (!x) return;
  const more = { seq: f.seq, who: f.who, me: picture(f.who) };
  if ((way && way !== 'bay' && way !== 'be') || f.fly) return stepAt(at(f.from), n9, x, false, more), void setTimeout(() => stepAt(at(f.to), n9, x, true, more), span(f));
  const on = (k) => at((f.from + Math.sign(f.n) * k + G.M.size) % G.M.size);
  for (let k = 1, n = Math.abs(f.n || 0); k <= n; k++) setTimeout(() => stepAt(on(k), n9, x, k === n, { ...more, from: on(k - 1) }), (flies(f.who) ? when(k / n) * n : k) * SHOW.step);
}
// A building comes up out of the ground.
function rise(f, x) {
  const el = document.querySelector(`[data-b="${f.sq}"] .tpi`), c = cell(f.sq);
  el?.animate([{ transform: 'scale(.7,0)' }, { transform: 'scale(.92,1.16)', offset: 0.55 }, { transform: 'scale(1.06,.94)', offset: 0.78 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
  if (x?.ways) return raise({ p: flat({ x: c.x + 0.5, y: c.y + 0.46 }), n: G.cols }, x);
  if (x?.level > 2) stepAt(flat({ x: c.x + 0.5, y: c.y + 0.4 }), G.cols, { level: x.level, art: `star spark|${x.art} #ffffff ${x.art}|${x.art}` }, true);
}
function tell(f, v, has) {
  const me = seat(f.who);
  switch (f.k) {
    case 'pay': {
      const x = Number.isInteger(f.to) && f.sq != null && has(f.to, 'house');
      word(`−${cash(f.n)}`, me, 'bad');
      if (Number.isInteger(f.to)) word(`+${cash(f.n)}`, seat(f.to), 'good', x?.ways ? 1300 : x ? 700 : 260);
      return void (x && setTimeout(() => document.querySelector('.tp-table') && rentDue(f, v, x), has(f.who, 'step')?.ways ? 550 : 0)); // what they do where they stop is over first
    }
    case 'gain': return word(`+${cash(f.n)}`, me, 'good');
    case 'div': return f.list.forEach((x) => word(`+${cash(x.n)}`, seat(x.who), 'good', 260));
    case 'goal': return word(t`Xong nhiệm vụ! +${cash(GOAL)}`, me, 'gold');
    case 'buy': return word(G.M.squares[f.sq].n, square(f.sq), 'good');
    case 'move': return tracks(f, has(f.who, 'step'), has(f.who, 'skin'));
    case 'build':
      rise(f, has(f.who, 'house'));
      return word(LEVELS[f.lv], square(f.sq), 'gold');
    case 'fest': return word(t`Lễ Hội ×2`, square(f.sq), 'gold');
    case 'jail':
      scene('giam', 0.42, 1300);
      return word(t`Vào Trại Giam!`, square(G.M.at.jail), 'bad');
    case 'out':
      scene('pha-san', 0.5, 1900);
      return word(t`Phá sản`, me, 'bad');
    case 'deal': return word(t`Trao đổi xong`, me, 'good');
    case 'win':
      scene('thang', 0.72, 2700);
      return word(t`Tỷ phú!`, me, 'gold');
  }
}
