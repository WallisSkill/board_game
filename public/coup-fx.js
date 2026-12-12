// Coup effects. The server keeps a short list in view.fx ({ seq, k, who, … }); each event plays once, one after
// another, in a layer outside #app, because every server push redraws #app and would cut a running effect short.
// With reduced motion, or in a hidden tab, events are only marked as seen.
import { cardFace, backFace, sideSign, coin, allImgs } from './coup-art.js';
import { ROLES, SIDES } from './coup-cards.js';
import { t } from './i18n.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let lastSeq = null, room = null, view = null, pictures = null;
let queue = [], running = false;

// The first state after opening a room only tells where the list is.
export function playFx(v, code) {
  view = v;
  pictures ||= allImgs().map((src) => Object.assign(new Image(), { src }));
  const max = Math.max(0, ...v.fx.map((f) => f.seq));
  const fresh = room !== code || lastSeq == null ? [] : max < lastSeq ? v.fx : v.fx.filter((f) => f.seq > lastSeq);
  room = code;
  lastSeq = max;
  if (reduced.matches || document.hidden) return clear();
  queue.push(...fresh);
  if (!running) next();
}
function clear() {
  queue = [];
  document.getElementById('cofx')?.replaceChildren();
}
document.addEventListener('visibilitychange', () => document.hidden && clear());

async function next() {
  running = true;
  while (queue.length) {
    if (!document.querySelector('.co-table')) { // left the table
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
    if (gap) await new Promise((r) => setTimeout(r, queue.length > 4 ? gap * 0.35 : gap));
  }
  running = false;
}

/* ---------- Places and building blocks ---------- */
function layer() {
  let el = document.getElementById('cofx');
  if (!el) {
    el = Object.assign(document.createElement('div'), { id: 'cofx' });
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}
const centre = (el) => {
  const r = el?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
};
const q = (s) => document.querySelector(s);
const seat = (i) => centre(q(`[data-seat="${i}"]`));
const purse = (i) => centre(q(`[data-seat="${i}"] .co-money`) || q(`[data-seat="${i}"]`));
const cards = (i) => centre(q(`[data-seat="${i}"] :is(.co-hand,.co-cards)`));
const bank = () => centre(q('.co-piles'));
const fund = () => centre(q('.co-fund') || q('.co-piles'));
const court = () => centre(q('.co-court'));
const big = () => (innerWidth < 760 || innerHeight < 560 ? 84 : 120);

function put(html, p, w, cls = '') {
  const el = Object.assign(document.createElement('div'), { className: 'cox ' + cls, innerHTML: html });
  Object.assign(el.style, { left: p.x + 'px', top: p.y + 'px', ...(w && { width: w + 'px' }) });
  layer().append(el);
  return el;
}
const T = (x = 0, y = 0, s = 1, r = 0) => `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
function go(el, frames, duration, opt = {}) {
  el.animate(frames, { duration, easing: 'ease-out', fill: 'both', ...opt }).finished.then(() => el.remove(), () => el.remove());
}
function fly(html, a, b, { w = 30, dur = 560, delay = 0, lift = 46, cls = '' } = {}) {
  const dx = b.x - a.x, dy = b.y - a.y;
  go(put(html, a, w, cls), [{ transform: T(0, 0, 0.6), opacity: 0 }, { transform: T(dx * 0.12, dy * 0.12 - lift * 0.5, 1), opacity: 1, offset: 0.15 }, { transform: T(dx * 0.6, dy * 0.6 - lift, 1.15), opacity: 1, offset: 0.6 }, { transform: T(dx, dy, 0.9), opacity: 1, offset: 0.94 }, { transform: T(dx, dy, 0.7), opacity: 0 }], dur, { delay, easing: 'cubic-bezier(.3,.6,.3,1)' });
}
function word(s, p, cls = '', { dur = 1250, delay = 0 } = {}) {
  const el = put('', { x: Math.max(90, Math.min(innerWidth - 90, p.x)), y: p.y }, 0, 'word ' + cls);
  el.textContent = s;
  go(el, [{ transform: T(0, 14, 0.5), opacity: 0 }, { transform: T(0, 0, 1.14), opacity: 1, offset: 0.16 }, { transform: T(0, -10), opacity: 1, offset: 0.72 }, { transform: T(0, -34), opacity: 0 }], dur, { delay });
}
// A card turned over for everybody: back first, then its face.
function reveal(k, p, { dur = 1500, delay = 0, w = big(), fade = false } = {}) {
  const back = put(backFace(), p, w), face = put(cardFace(k, 'tabindex="-1"', '', 'span'), p, w, fade ? 'spent' : '');
  go(back, [{ transform: T(0, 10, 0.6), opacity: 0 }, { transform: T(0, 0, 1), opacity: 1, offset: 0.5 }, { transform: T(0, 0, 1) + ' rotateY(90deg)', opacity: 1 }], dur * 0.3, { delay });
  go(face, [{ transform: T(0, 0, 1) + ' rotateY(-90deg)', opacity: 1 }, { transform: T(0, 0, 1.12), opacity: 1, offset: 0.2 }, { transform: T(0, 0, 1.06), opacity: 1, offset: 0.8 }, { transform: T(0, fade ? 26 : -20, 0.9), opacity: 0 }], dur * 0.7, { delay: delay + dur * 0.3 });
}
function ring(p, color, { size = 170, dur = 620, delay = 0 } = {}) {
  const el = put('', p, size, 'ring');
  Object.assign(el.style, { height: size + 'px', borderColor: color });
  go(el, [{ transform: T(0, 0, 0.2), opacity: 0.95 }, { transform: T(), opacity: 0 }], dur, { delay });
}
function beam(a, b, color, { dur = 460, delay = 0, width = 8 } = {}) {
  const len = Math.hypot(b.x - a.x, b.y - a.y), rot = `translateY(-50%) rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`;
  const el = put('', a, len, 'beam');
  Object.assign(el.style, { height: width + 'px', background: `linear-gradient(90deg,transparent,${color})` });
  go(el, [{ transform: rot + ' scaleX(0)', opacity: 1 }, { transform: rot + ' scaleX(1)', opacity: 1, offset: 0.5 }, { transform: rot + ' scaleX(1)', opacity: 0 }], dur, { delay });
}
function shake(i) {
  q(`[data-seat="${i}"]`)?.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '6px' }, { translate: '-4px' }, { translate: '0' }], 380);
}
function coins(a, b, n) {
  const k = Math.min(n, 7);
  for (let i = 0; i < k; i++) fly(coin, a, { x: b.x + (Math.random() - 0.5) * 14, y: b.y }, { w: 26, delay: i * 75, lift: 30 + Math.random() * 34 });
  return 420 + k * 75;
}

/* ---------- What each event looks like ---------- */
const FX = {
  deal() {
    view.ps.forEach((_, i) => [0, 1].forEach((x) => fly(backFace(), court(), cards(i), { w: 44, delay: i * 60 + x * 180, lift: 20 })));
    return 900;
  },
  act: ({ a, who, t: to, as }) => {
    if (a === 'coup') return 0;
    if (as) ring(seat(who), '#e8bd55', { size: 130 });
    if (to != null && to !== who) beam(seat(who), seat(to), '#e8bd55', { width: 5, dur: 620 });
    return 260;
  },
  block: ({ who }) => (word('Block!', seat(who), 'blue'), ring(seat(who), '#7fb4ff'), 420),
  stop: ({ who }) => (word(t`Bị chặn`, seat(who), 'dim'), 300),
  chal({ who, t: to, as, not, ok, cards: up }) {
    word('Challenge!', seat(who), 'hot');
    beam(seat(who), seat(to), '#ff7a4a', { delay: 120 });
    const p = seat(to);
    if (up.length) {
      up.forEach((k, i) => reveal(k, { x: p.x + (i - (up.length - 1) / 2) * (big() + 8), y: p.y }, { delay: 380 }));
      word(t`Nói thật!`, { x: p.x, y: p.y - big() * 0.85 }, 'good', { delay: 900 });
      return 1700;
    }
    word(not ? t`Có ${ROLES[as].n}!` : t`Nói dối!`, p, 'hot', { delay: 500, dur: 1400 });
    setTimeout(() => shake(to), 500);
    return 1250;
  },
  lose({ who, card }) {
    reveal(card, seat(who), { fade: true });
    ring(seat(who), '#e4412f', { delay: 450, size: 210 });
    setTimeout(() => shake(who), 450);
    return 1250;
  },
  out: ({ who }) => (word(t`Bị loại`, seat(who), 'hot', { dur: 1500 }), 500),
  coin: ({ who, t: from, n }) => (word(`+${n}`, purse(who), 'good', { delay: 320, dur: 1000 }), coins(from == null ? bank() : purse(from), purse(who), n)),
  kill: ({ who, t: to }) => (beam(seat(who), seat(to), '#e4412f', { width: 6, dur: 380 }), ring(seat(to), '#e4412f', { delay: 200 }), 420),
  coup({ who, t: to }) {
    const p = seat(to);
    coins(purse(who), bank(), 7);
    word('Coup!', { x: innerWidth / 2, y: innerHeight * 0.36 }, 'huge', { dur: 1300 });
    beam(seat(who), p, '#ffd27a', { width: 14, delay: 240, dur: 560 });
    [0, 110, 220].forEach((d) => ring(p, '#ff7a4a', { delay: 420 + d, size: 240 }));
    setTimeout(() => shake(to), 480);
    return 1000;
  },
  swap: ({ who }) => ([0, 1].forEach((x) => fly(backFace(), cards(who), court(), { w: 44, delay: x * 120 })), 420),
  show: ({ who, t: to }) => (fly(backFace(), cards(who), cards(to), { w: 50, dur: 700 }), 420),
  redraw: ({ who }) => (fly(backFace(), cards(who), court(), { w: 44 }), fly(backFace(), court(), cards(who), { w: 44, delay: 320 }), 640),
  side({ who, by, side }) {
    coins(purse(by), fund(), who === by ? 1 : 2);
    const p = seat(who);
    go(put(sideSign(side), p, 84), [{ transform: T(0, 0, 0.3, -180), opacity: 0 }, { transform: T(0, 0, 1.15), opacity: 1, offset: 0.45 }, { transform: T(0, -14, 1), opacity: 0 }], 1100, { delay: 260 });
    word(SIDES[side].n, { x: p.x, y: p.y + 40 }, side ? 'blue' : 'hot', { delay: 420 });
    return 760;
  },
  win({ who }) {
    const p = seat(who);
    for (let i = 0; i < 22; i++) fly(coin, { x: p.x + (Math.random() - 0.5) * 60, y: p.y }, { x: p.x + (Math.random() - 0.5) * innerWidth * 0.7, y: p.y + 120 + Math.random() * 160 }, { w: 18 + Math.random() * 16, delay: i * 28, dur: 900, lift: 160 + Math.random() * 160 });
    return 900;
  },
};
