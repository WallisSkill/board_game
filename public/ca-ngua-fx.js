// What moves on the Cá Ngựa board. The server keeps a short list in view.fx ({ seq, k, who, … }); new events are laid one
// after another on a time line, each as long as the server counts for it (SHOW). Every push redraws #app, so nothing is tied
// to an element: each frame asks where a horse is at this moment and puts it there. With reduced motion, or in a hidden
// tab, there is no time line and everything is at once where it belongs.
import { GATE, SHOW } from './games/ca-ngua.js';
import { cellAt, stallAt, cardFace } from './ca-ngua-art.js';
import { CN_IMG } from './art/ca-ngua/manifest.js';
import { painted } from './pics.js';
import { t } from './i18n.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let room = null, seen = null, line = [], end = 0, wake = null, redraw = null, running = false, told = new Set();

// How long an event takes, as the server counts it, and its parts.
function span(f, o) {
  if (f.k === 'roll') return SHOW.roll;
  if (f.k === 'card') return SHOW.card;
  if (f.k === 'swap') return SHOW.kick;
  if (f.k === 'win') return 2300; // the server waits for nothing any more
  if (f.k !== 'move') return 0;
  f.steps = !f.by && f.from >= 0 && !(f.to > GATE && !o.easy); // square by square, or in one leap
  f.way = f.by === 'gio' ? SHOW.kick : f.steps ? (f.to - f.from) * SHOW.step : SHOW.hop * 2;
  return f.way + (f.hit ? SHOW.kick : 0);
}
// Called before every drawing. render: called once more after every throw, and when everything has come to rest.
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
  for (const x of fresh) {
    // Never nothing at all, or the frames would stop before it has been told.
    const f = { ...x }, at = Math.max(now, end), ms = Math.max(40, span(f, v.o));
    line.push({ f, at, end: at + ms });
    end = at + ms;
    if (f.k === 'roll') setTimeout(() => redraw?.(), end - now + 20);
  }
  if (end - now > 6000) return clear(); // too far behind the game: catch up at once
  clearTimeout(wake);
  wake = setTimeout(() => redraw?.(), end - now + 30);
}
function clear() {
  line = [];
  end = 0;
  document.getElementById('cnfx')?.replaceChildren();
}
document.addEventListener('visibilitychange', () => document.hidden && clear());
globalThis.addEventListener?.('hashchange', clear); // away from the table: nothing of it stays on the next page
export const resting = () => Date.now() >= end;
// The throw that is still in the air or yet to come, or null.
export const rolling = () => line.find((e) => e.f.k === 'roll' && e.end > Date.now())?.f || null;

/* ---------- Where a horse is ---------- */
const spot = (c, at, k, rot) => (at < 0 ? { ...stallAt((c + rot) % 4, k), s: 'home' } : { ...cellAt((c + rot) % 4, at), s: at > GATE ? 'up' : 'run' });
const mix = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: u < 0.5 ? a.s : b.s });
const hop = (p, u, high) => ({ ...p, lift: Math.sin(Math.PI * u) * high });
const part = (now, at, ms) => Math.min(1, Math.max(0, (now - at) / ms));
function on({ f, at }, c, k, rot, now) {
  const u = part(now, at, f.way);
  if (!f.steps) return hop(mix(spot(c, f.from, k, rot), spot(c, f.to, k, rot), u), u, f.by === 'gio' ? 3 : 1.6);
  const x = u * (f.to - f.from), n = Math.min(f.to - f.from - 1, Math.floor(x));
  return hop(mix(spot(c, f.from + n, k, rot), spot(c, f.from + n + 1, k, rot), x - n), x - n, 0.45);
}
// The first event still to come, or going on, that moves this horse decides where it is now.
function whereNow(v, i, k, rot) {
  const now = Date.now(), c = v.ps[i].c;
  for (const e of line) {
    const { f } = e;
    if (e.end <= now) continue;
    if (f.k === 'move' && f.who === i && f.h === k) return on(e, c, k, rot, now);
    if (f.k === 'move' && f.hit?.who === i && f.hit.h === k) {
      const u = part(now, e.at + f.way, SHOW.kick);
      return { ...hop(mix(spot(c, f.hit.from, k, rot), spot(c, -1, k, rot), u), u, 3.4), turn: u * 720 };
    }
    if (f.k === 'swap') {
      const ways = f.who === i && f.h === k ? [f.from, f.to] : f.i === i && f.j === k ? [f.jf, f.jt] : null, u = part(now, e.at, SHOW.kick);
      if (ways) return hop(mix(spot(c, ways[0], k, rot), spot(c, ways[1], k, rot), u), u, 2);
    }
  }
  return spot(c, v.ps[i].h[k], k, rot);
}
export function placeOf(v, i, k, rot) {
  const p = whereNow(v, i, k, rot), pct = (u) => `${((u / 15) * 100).toFixed(2)}%`;
  return { cls: p.s, left: pct(p.x), top: pct(p.y - (p.lift || 0)), z: Math.round(p.y * 4) + (p.lift ? 60 : 0), turn: p.turn || 0 };
}

/* ---------- Frames ---------- */
let shown = null; // what is on the screen: { v, rot }
export function animate(v, rot) {
  shown = { v, rot };
  if (!running && !resting()) frame();
}
function frame() {
  running = false;
  const table = document.querySelector('.cn-table');
  if (!shown || !table || resting()) return;
  running = true;
  const { v, rot } = shown, now = Date.now();
  for (const el of table.querySelectorAll('[data-h]')) {
    const [i, k] = el.dataset.h.split('-').map(Number);
    if (!v.ps[i]) continue;
    const p = placeOf(v, i, k, rot);
    Object.assign(el.style, { left: p.left, top: p.top, zIndex: p.z, rotate: p.turn ? `${p.turn}deg` : '' });
    for (const s of ['home', 'run', 'up']) el.classList.toggle(s, p.cls === s);
  }
  const roll = line.find((e) => e.f.k === 'roll' && e.end > now);
  if (roll) for (const el of table.querySelectorAll('[data-die]')) {
    // Faces change while it tumbles, and the last part of the time shows what it came to.
    const x = +el.dataset.die, u = part(now, roll.at, SHOW.roll * 0.78);
    el.dataset.n = u < 1 ? 1 + ((Math.floor(now / 75) * 5 + x * 3) % 6) : roll.f.d[x];
    el.style.transform = u < 1 && u > 0 ? `translateY(${-Math.abs(Math.sin(u * 9)) * (1 - u) * 34}px) rotate(${(1 - u) * (x ? -620 : 560)}deg)` : '';
  }
  for (const e of line) {
    if (e.at > now || told.has(e.f.seq)) continue;
    told.add(e.f.seq);
    tell(e.f, v, rot);
  }
  requestAnimationFrame(frame);
}

/* ---------- Words and cards over the board ---------- */
function layer() {
  let el = document.getElementById('cnfx');
  if (!el) {
    el = Object.assign(document.createElement('div'), { id: 'cnfx' });
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}
function put(html, p, cls, frames, opt, size = 0) {
  const r = document.querySelector('.cn-board')?.getBoundingClientRect();
  if (!r) return;
  const el = Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  Object.assign(el.style, { left: Math.max(60, Math.min(innerWidth - 60, r.left + (p.x / 15) * r.width)) + 'px', top: r.top + (p.y / 15) * r.height + 'px' });
  if (size) el.style.width = size * r.width + 'px';
  layer().append(el);
  el.animate(frames, { fill: 'both', easing: 'ease-out', ...opt }).finished.then(() => el.remove(), () => el.remove());
}
const T = (y, s) => `translate(-50%,-50%) translateY(${y}px) scale(${s})`;
const word = (s, p, cls = '', delay = 0) => put(s, p, 'cn-word ' + cls, [{ transform: T(10, 0.4), opacity: 0 }, { transform: T(-6, 1.15), opacity: 1, offset: 0.2 }, { transform: T(-12, 1), opacity: 1, offset: 0.7 }, { transform: T(-30, 1), opacity: 0 }], { duration: 1200, delay });
const ring = (p, delay = 0) => put('', p, 'cn-ring', [{ transform: T(0, 0.2), opacity: 1 }, { transform: T(0, 1), opacity: 0 }], { duration: 600, delay });
// A painted scene over the board, for what matters most.
const scene = (k, p, size, ms, delay = 0) => painted(CN_IMG.fx[k]) && put(`<img src="${CN_IMG.fx[k]}" alt="">`, p, 'cn-scene ' + k, [{ transform: T(16, 0.3), opacity: 0 }, { transform: T(0, 1.08), opacity: 1, offset: 0.18 }, { transform: T(0, 1), opacity: 1, offset: 0.72 }, { transform: T(-18, 1.12), opacity: 0 }], { duration: ms, delay }, size);
function tell(f, v, rot) {
  if (!v.ps[f.who]) return;
  const c = v.ps[f.who].c, yard = { x: (stallAt((c + rot) % 4, 0).x + stallAt((c + rot) % 4, 3).x) / 2, y: stallAt((c + rot) % 4, 0).y + 1 };
  if (f.k === 'move') {
    const p = spot(c, f.to, f.h, rot);
    if (f.hit) {
      scene('da', p, 0.42, 1250, f.way - 60);
      word(t`Đá!`, { x: p.x, y: p.y + 1.6 }, 'hot', f.way + 80);
      ring(p, f.way);
    } else if (f.to > GATE) scene('chuong', { x: 7.5, y: 7.5 }, 0.5, 1500, f.way - 100), word(t`Lên bậc ${f.to - GATE}!`, p, 'good', f.way);
    else if (f.by === 'gio') word(t`Gió Lốc!`, p, 'blue');
  }
  if (f.k === 'draw') word(t`+1 Thẻ Mưu`, yard, 'good');
  if (f.k === 'stuck') word(t`Không đi được`, yard, 'dim');
  if (f.k === 'card') put(cardFace(f.c, '', '', 'span'), { x: 7.5, y: 7.5 }, 'cn-show', [{ transform: T(30, 0.4) + ' rotate(-12deg)', opacity: 0 }, { transform: T(0, 1.06), opacity: 1, offset: 0.25 }, { transform: T(0, 1), opacity: 1, offset: 0.75 }, { transform: T(-30, 0.8), opacity: 0 }], { duration: 1300 });
  if (f.k === 'win') scene('thang', { x: 7.5, y: 7.5 }, 0.62, 2600);
  if (f.k === 'win') for (let i = 0; i < 4; i++) ring(yard, i * 160);
}
