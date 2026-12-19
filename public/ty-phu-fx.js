// What moves on the Cờ Tỷ Phú board. The server keeps a short list in view.fx ({ seq, k, who, … }); new events are laid one
// after another on a time line, each as long as the server counts for it (SHOW). Every push redraws #app, so nothing is tied
// to an element: each frame asks where a piece is at this moment and puts it there. With reduced motion, or in a hidden
// tab, there is no time line and everything is at once where it belongs.
import { SHOW } from './games/ty-phu.js';
import { SIZE, SQUARES, LEVELS, GOAL } from './ty-phu-data.js';
import { TP_IMG } from './art/ty-phu/manifest.js';
import { painted } from './pics.js';
import { t } from './i18n.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let room = null, seen = null, line = [], end = 0, wake = null, redraw = null, running = false, told = new Set();

const span = (f) => ({ roll: SHOW.roll, move: f.fly ? SHOW.fly : Math.abs(f.n || 0) * SHOW.step, card: SHOW.card, pay: SHOW.pay, gain: SHOW.small, buy: SHOW.small, build: SHOW.small, jail: SHOW.pay, goal: SHOW.pay, out: SHOW.pay, win: 2300 })[f.k] || 0; // after a win the server waits for nothing any more
// Called before every drawing. render: called once more after a throw, when a story comes up, and when all has come to rest.
export function follow(v, code, render) {
  redraw = render;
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

/* ---------- Where a piece is ----------
 * The squares run clockwise from the lower left corner of a board of 9 by 9. */
export const cell = (s) => (s <= 8 ? { x: 0, y: 8 - s } : s <= 16 ? { x: s - 8, y: 0 } : s <= 24 ? { x: 8, y: s - 16 } : { x: 32 - s, y: 8 });
// Up to six stand on one square, each in a place of their own.
const PLACE = [[0.27, 0.27], [0.73, 0.27], [0.5, 0.46], [0.27, 0.66], [0.73, 0.66], [0.5, 0.2]];
const spot = (s, i) => { const c = cell(s); return { x: c.x + PLACE[i][0], y: c.y + PLACE[i][1] }; };
const mix = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
function whereNow(v, i) {
  const now = Date.now();
  for (const e of line) {
    const { f } = e;
    if (e.end <= now || f.k !== 'move' || f.who !== i) continue;
    const u = Math.min(1, Math.max(0, (now - e.at) / span(f)));
    if (f.fly) return { ...mix(spot(f.from, i), spot(f.to, i), u), lift: Math.sin(Math.PI * u) * 1.6, big: 1 + Math.sin(Math.PI * u) * 0.6 };
    const x = u * Math.abs(f.n), k = Math.min(Math.abs(f.n) - 1, Math.floor(x)), dir = Math.sign(f.n), at = (n) => (f.from + dir * n + SIZE) % SIZE;
    return { ...mix(spot(at(k), i), spot(at(k + 1), i), x - k), lift: Math.sin(Math.PI * (x - k)) * 0.3 };
  }
  return spot(v.ps[i].at, i);
}
export function placeOf(v, i) {
  const p = whereNow(v, i), pct = (u) => `${((u / 9) * 100).toFixed(2)}%`;
  return { left: pct(p.x), top: pct(p.y - (p.lift || 0)), z: p.lift ? 20 : 5 + i, big: p.big || 1 };
}

/* ---------- Frames ---------- */
let shown = null;
export function animate(v) {
  shown = v;
  if (!running && !resting()) frame();
}
function frame() {
  running = false;
  const table = document.querySelector('.tp-table'), v = shown;
  if (!v || !table || resting()) return;
  running = true;
  const now = Date.now();
  for (const el of table.querySelectorAll('[data-pc]')) {
    const i = +el.dataset.pc;
    if (!v.ps[i]) continue;
    const p = placeOf(v, i);
    const now = `${p.left} ${p.top} ${p.z} ${p.big}`;
    if (el.was === now) continue; // it stands still
    el.was = now;
    Object.assign(el.style, { left: p.left, top: p.top, zIndex: p.z, scale: p.big });
  }
  const roll = line.find((e) => e.f.k === 'roll' && e.end > now);
  if (roll) for (const el of table.querySelectorAll('[data-die]')) {
    // Faces change while it tumbles, and the last part of the time shows what it came to.
    const x = +el.dataset.die, u = Math.min(1, Math.max(0, (now - roll.at) / (SHOW.roll * 0.78)));
    el.dataset.n = u < 1 ? 1 + ((Math.floor(now / 75) * 5 + x * 3) % 6) : roll.f.d[x];
    el.style.transform = u < 1 && u > 0 ? `translateY(${-Math.abs(Math.sin(u * 9)) * (1 - u) * 26}px) rotate(${(1 - u) * (x ? -620 : 560)}deg)` : '';
  }
  for (const e of line) {
    if (e.at > now || told.has(e.f.seq)) continue;
    told.add(e.f.seq);
    tell(e.f, v);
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
function tell(f, v) {
  const me = seat(f.who);
  switch (f.k) {
    case 'pay':
      word(`−${f.n}`, me, 'bad');
      if (Number.isInteger(f.to)) word(`+${f.n}`, seat(f.to), 'good', 260);
      return;
    case 'gain': return word(`+${f.n}`, me, 'good');
    case 'goal': return word(t`Xong nhiệm vụ! +${GOAL}`, me, 'gold');
    case 'buy': return word(SQUARES[f.sq].n, square(f.sq), 'good');
    case 'build': return word(LEVELS[f.lv], square(f.sq), 'gold');
    case 'fest': return word(t`Lễ Hội ×2`, square(f.sq), 'gold');
    case 'jail':
      scene('giam', 0.42, 1300);
      return word(t`Vào Trại Giam!`, square(8), 'bad');
    case 'out':
      scene('pha-san', 0.5, 1900);
      return word(t`Phá sản`, me, 'bad');
    case 'deal': return word(t`Trao đổi xong`, me, 'good');
    case 'win':
      scene('thang', 0.72, 2700);
      return word(t`Tỷ phú!`, me, 'gold');
  }
}
