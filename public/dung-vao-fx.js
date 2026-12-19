// Đừng Vào Đó effects. The server keeps a short list in view.fx ({ seq, k, who, … }); each event plays once, one after
// another, in one layer outside #app, because every server push redraws #app and would cut a running effect short. Only
// transform and opacity move. While they play, resting() is true and the page asks nothing; then it draws itself again.
// With reduced motion, or in a hidden tab, events are only marked as seen.
import { cardFace, backFace, foeIcon, friend, die, scene, imgsFor } from './dung-vao-art.js';
import { KINDS } from './dung-vao-data.js';
import { t } from './i18n.js';

const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
let lastSeq = null, room = null, view = null, done = null, pictures = null, queue = [], running = false;
// Is something still moving, or about to?
export const resting = () => running;

// The first state after opening a room only tells where the list is.
export function playFx(v, code, then) {
  view = v;
  done = then;
  if (room !== code) pictures = imgsFor(v.kinds).map((src) => Object.assign(new Image(), { src })); // kept, so that they stay decoded
  const max = Math.max(0, ...v.fx.map((f) => f.seq));
  const fresh = room !== code || lastSeq == null ? [] : max < lastSeq ? v.fx : v.fx.filter((f) => f.seq > lastSeq);
  room = code;
  lastSeq = max;
  if (reduced.matches || document.hidden) return clear();
  queue.push(...fresh);
  if (!running && queue.length) next();
}
function clear() {
  queue = [];
  document.getElementById('dvfx')?.replaceChildren();
}
if (typeof document !== 'undefined') document.addEventListener?.('visibilitychange', () => document.hidden && clear());

async function next() {
  running = true;
  while (queue.length) {
    if (!document.querySelector('.dv-table')) { // left the table
      clear();
      break;
    }
    const f = queue.shift();
    let gap = 0;
    try {
      gap = FX[f.k]?.(f) || 0;
    } catch (e) {
      console.error('effect', f.k, e);
    }
    // A long list means we are behind the game: hurry.
    if (gap) await new Promise((r) => setTimeout(r, queue.length > 6 ? gap * 0.4 : gap));
  }
  running = false;
  done?.(); // what had to wait may be asked now
}

/* ---------- Places and building blocks ---------- */
function layer() {
  let el = document.getElementById('dvfx');
  if (!el) {
    el = Object.assign(document.createElement('div'), { id: 'dvfx' });
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}
const q = (s) => document.querySelector(s);
const centre = (el) => {
  const r = el?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : { x: innerWidth / 2, y: innerHeight / 2, w: 80 };
};
const seat = (i) => centre(q(`[data-seat="${i}"]>.dv-pal`) || q(`[data-seat="${i}"]`));
const heaps = (i) => centre(q(`[data-seat="${i}"] .dv-heaps`) || q(`[data-seat="${i}"]`));
const spot = (r, s) => centre(q(`[data-h="${r}${s}"]`));
const place = (r) => centre(q(`[data-sq="${r}"] .dv-place`) || q(`[data-sq="${r}"]`));
const slot = (r, x) => centre(x === 'deck' ? q('.dv .status') : q(`[data-sq="${r}"] .dv-cards`)?.children[x] || q(`[data-sq="${r}"]`));
const small = () => innerWidth < 760 || innerHeight < 560;
const big = () => (small() ? 84 : 124);

function put(html, p, w, cls = '') {
  const el = Object.assign(document.createElement('div'), { className: 'dvx ' + cls, innerHTML: html });
  Object.assign(el.style, { left: p.x + 'px', top: p.y + 'px', ...(w && { width: w + 'px' }) });
  layer().append(el);
  return el;
}
const T = (x = 0, y = 0, s = 1, r = 0) => `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
function go(el, frames, duration, opt = {}) {
  el.animate(frames, { duration, easing: 'ease-out', fill: 'both', ...opt }).finished.then(() => el.remove(), () => el.remove());
}
function fly(html, a, b, { w = 30, dur = 560, delay = 0, lift = 46, cls = '', to = 0.9 } = {}) {
  const dx = b.x - a.x, dy = b.y - a.y;
  go(put(html, a, w, cls), [{ transform: T(0, 0, 0.6), opacity: 0 }, { transform: T(dx * 0.12, dy * 0.12 - lift * 0.5, 1), opacity: 1, offset: 0.15 }, { transform: T(dx * 0.6, dy * 0.6 - lift, 1.1), opacity: 1, offset: 0.6 }, { transform: T(dx, dy, to), opacity: 1, offset: 0.94 }, { transform: T(dx, dy, to * 0.8), opacity: 0 }], dur, { delay, easing: 'cubic-bezier(.3,.6,.3,1)' });
}
function word(s, p, cls = '', { dur = 1150, delay = 0 } = {}) {
  const el = put('', { x: Math.max(70, Math.min(innerWidth - 70, p.x)), y: p.y }, 0, 'word ' + cls);
  el.innerHTML = s;
  go(el, [{ transform: T(0, 14, 0.5), opacity: 0 }, { transform: T(0, 0, 1.12), opacity: 1, offset: 0.16 }, { transform: T(0, -10), opacity: 1, offset: 0.72 }, { transform: T(0, -34), opacity: 0 }], dur, { delay });
}
// A painted scene that swells up and is gone.
function flash(k, p, w, { dur = 900, delay = 0 } = {}) {
  const src = scene(k);
  if (src) go(put(`<img src="${src}" alt="">`, p, w, 'lit'), [{ transform: T(0, 0, 0.3), opacity: 0 }, { transform: T(0, 0, 1), opacity: 1, offset: 0.35 }, { transform: T(0, 0, 1.25), opacity: 0 }], dur, { delay });
}
// Dice tumble in over a place, and show at last what the server rolled.
function throwDice(dice, p, ms) {
  const w = small() ? 34 : 50, gap = w + 8, row = Math.min(dice.length, small() ? 6 : 6);
  dice.forEach((d, i) => {
    const x = (i % row - (Math.min(row, dice.length) - 1) / 2) * gap, spin = 540 + (i % 3) * 200, at = { x: p.x + x, y: p.y };
    const roll = put(die(d.f, i % 2 === 0), at, w, 'die'), face = put(die(d.f, d.hit), at, w, 'die');
    go(roll, [{ transform: T(-x * 0.4, -150, 0.7, -spin), opacity: 0 }, { transform: T(-x * 0.2, 10, 1.1, -spin * 0.4), opacity: 1, offset: 0.35 }, { transform: T(0, -34, 1.05, -spin * 0.15), opacity: 1, offset: 0.65 }, { transform: T(0, 0, 1, 0), opacity: 1 }], ms * 0.42, { delay: i * 45 });
    go(face, [{ transform: T(0, 0, 0.8), opacity: 0 }, { transform: T(0, 0, 1.16), opacity: 1, offset: 0.12 }, { transform: T(0, 0, 1), opacity: 1, offset: 0.86 }, { transform: T(0, 0, 0.9), opacity: 0 }], ms * 0.56, { delay: ms * 0.42 + i * 45 });
  });
}
const toks = (f, n, a, b) => { for (let i = 0; i < Math.min(n, 6); i++) fly(foeIcon(f), { x: a.x + (Math.random() - 0.5) * 30, y: a.y }, { x: b.x + (Math.random() - 0.5) * 16, y: b.y }, { w: small() ? 26 : 36, delay: i * 70, lift: 26 + Math.random() * 30 }); };
const at = () => (view.ask?.r != null ? place(view.ask.r) : { x: innerWidth / 2, y: innerHeight * 0.42, w: 100 });

/* ---------- What each event looks like ---------- */
const FX = {
  deal() {
    [0, 1, 2].forEach((r) => [0, 1, 2].forEach((x) => fly(backFace(), { x: innerWidth / 2, y: innerHeight * 0.1 }, slot(r, x), { w: small() ? 40 : 70, delay: r * 120 + x * 60, lift: 20, to: 1 })));
    return 900;
  },
  place: ({ who, r, s }) => (fly(friend(who), seat(who), spot(r, s), { w: small() ? 34 : 48, dur: 480, lift: 30, to: 1 }), 380),
  peek: ({ who }) => (who === view.me ? (word(t`Bạn đã xem lá úp`, at(), 'good'), 300) : 100),
  roll({ r, dice }) {
    const p = place(r), f = dice.some((d) => d.f === 'g' && d.hit) ? 'ma' : dice.some((d) => d.f === 'v' && d.hit) ? 'doi' : null;
    throwDice(dice, p, 1900);
    if (f) flash(f, p, small() ? 190 : 330, { delay: 900, dur: 1000 });
    return 1850;
  },
  reroll: ({ r, dice }) => (throwDice(dice, place(r), 1500), 1450),
  flip: () => 250,
  die({ who, dice, card }) {
    const p = heaps(who);
    throwDice(dice.map((hit) => ({ f: 'v', hit })), { x: Math.max(120, Math.min(innerWidth - 120, p.x)), y: p.y }, 1000);
    word(KINDS[card].n, { x: p.x, y: p.y - (small() ? 34 : 50) }, 'dim');
    return 950;
  },
  tok: ({ who, f, n }) => (toks(f, n, at(), seat(who)), word(`+${n}${foeIcon(f)}`, seat(who), f === 'g' ? 'ghost' : 'bat', { delay: 220 }), 320),
  shed: ({ who, f, n }) => (toks(f, n || 3, seat(who), { x: seat(who).x, y: -30 }), word(`−${n || '½'}${foeIcon(f)}`, seat(who), 'good'), 280),
  pass: ({ who, t: to, f, n }) => (toks(f, n, seat(who), seat(to)), word(`${n}${foeIcon(f)}`, seat(to), f === 'g' ? 'ghost' : 'bat', { delay: 260 }), 380),
  ward: ({ who }) => (word(t`Tỏi chặn lại!`, seat(who), 'good'), 350),
  take: ({ who, r, x, card }) => (fly(cardFace(card, '', '', 'span'), slot(r, x), heaps(who), { w: big() * 0.8, dur: 640, lift: 24, to: 0.45 }), 560),
  dispel({ who, cards }) {
    const p = heaps(who), w = small() ? 56 : 84, step = Math.min(w + 6, (innerWidth * 0.8) / cards.length);
    const mid = Math.max((step * cards.length) / 2, Math.min(innerWidth - (step * cards.length) / 2, p.x));
    flash('giai', { x: mid, y: p.y }, small() ? 170 : 260, { dur: 800 });
    cards.forEach((c, i) => go(put(cardFace(c, '', '', 'span'), { x: mid + (i - (cards.length - 1) / 2) * step, y: p.y }, w), [{ transform: T(0, 0, 0.6), opacity: 0 }, { transform: T(0, -8, 1.06), opacity: 1, offset: 0.3 }, { transform: T(0, -14, 1), opacity: 1, offset: 0.55 }, { transform: T(0, -60, 0.5, 14), opacity: 0 }], 900, { delay: i * 50 }));
    word(t`Khử!`, { x: mid, y: p.y - w * 0.8 }, 'good', { delay: 150 });
    return 620;
  },
  swap({ who, r, x, out, in: got }) {
    const a = r == null ? { x: innerWidth / 2, y: innerHeight * 0.3 } : slot(r, x), b = view && heaps(who);
    fly(cardFace(got, '', '', 'span'), a, b, { w: big() * 0.7, lift: 40, to: 0.5 });
    fly(cardFace(out, '', '', 'span'), b, a, { w: big() * 0.7, lift: -30, to: 0.7 });
    return 560;
  },
  steal: ({ who, t: from, card }) => (fly(cardFace(card, '', '', 'span'), heaps(from), heaps(who), { w: big() * 0.8, dur: 700, to: 0.5 }), 560),
  copy: ({ who, card }) => (word(t`Hộp Khóa thành ${KINDS[card].n}`, heaps(who), 'dim'), 420),
  room({ r, gone }) {
    const p = place(r);
    if (gone) word(t`Cửa đã đóng`, p, 'dim');
    else [0, 1, 2].forEach((x) => fly(backFace(), { x: p.x, y: -20 }, slot(r, x), { w: small() ? 40 : 70, delay: x * 70, dur: 460, lift: 10, to: 1 }));
    return 480;
  },
  out: ({ who }) => (word(t`Bỏ chạy!`, seat(who), 'bat'), 300),
  end: () => (word(t`Tính điểm cuối ván`, { x: innerWidth / 2, y: innerHeight * 0.4 }, 'huge', { dur: 1300 }), 900),
  win: () => (flash('thoat', { x: innerWidth / 2, y: innerHeight * 0.42 }, Math.min(innerWidth * 0.9, 560), { dur: 1500 }), 900),
};
