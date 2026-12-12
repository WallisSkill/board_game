// Mèo Nổ effects. The server keeps a short list in view.fx ({ seq, k, who, ... }); each event plays once, one after
// another, in a layer outside #app, because every server push redraws #app and would cut a running effect short.
// With reduced motion, or in a hidden tab, events are only marked as seen.
import { cardFace, ghostCard, backFace, catFace, moveIcon, fxImg, allImgs, PIECE, SEATS } from './meo-min-art.js';
import { GHOSTS } from './meo-min-cards.js';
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
  document.getElementById('mmfx')?.replaceChildren();
}
document.addEventListener('visibilitychange', () => document.hidden && clear());

async function next() {
  running = true;
  while (queue.length) {
    if (!document.querySelector('.mm-table')) { // left the table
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

/* ---------- Places ---------- */
function layer() {
  let el = document.getElementById('mmfx');
  if (!el) {
    el = document.createElement('div');
    el.id = 'mmfx';
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}
const centre = (el) => {
  const r = el?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : { x: innerWidth / 2, y: innerHeight / 2, w: 80, h: 80 };
};
const q = (s) => document.querySelector(s);
const seatEl = (i) => q(`.mms[data-seat="${i}"]`);
const seat = (i) => centre(seatEl(i));
const deck = () => centre(q('.mm-deck .mmc'));
const bin = () => centre(q('.mm-bin>:first-child'));
const mid = () => centre(q('.mm-mid'));
// Your own cards come from and go to the fan at the bottom.
const paws = (i) => (i === view.me ? { x: innerWidth / 2, y: innerHeight - 60, w: 90, h: 120 } : seat(i));
const unit = () => Math.min(innerWidth, innerHeight * 1.5) / 100;

/* ---------- Building blocks ---------- */
function put(html, p, w, cls = '') {
  const el = document.createElement('div');
  el.className = 'mmx ' + cls.split(' ').filter(Boolean).map((c) => 'mmx-' + c).join(' '); // plain names such as card or ring belong to other style sheets
  el.innerHTML = html;
  Object.assign(el.style, { left: p.x + 'px', top: p.y + 'px', ...(w && { width: w + 'px' }) });
  layer().append(el);
  return el;
}
const T = (x = 0, y = 0, s = 1, r = 0) => `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
function go(el, frames, duration, opt = {}) {
  const a = el.animate(frames, { duration, easing: 'ease-out', fill: 'both', ...opt });
  a.finished.then(() => el.remove(), () => el.remove());
  return a;
}
const card = (k, cls = '') => (k ? cardFace({ k }, 'tabindex="-1"', cls) : backFace('', cls));
function fly(html, a, b, { w = 62, dur = 520, delay = 0, spin = 0, lift = 60, end = 1, keep = 0 } = {}) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const el = put(html, a, w, 'card');
  go(el, [
    { transform: T(0, 0, 0.8, -spin), opacity: 0 },
    { transform: T(dx * 0.1, dy * 0.1 - lift * 0.4, 1, -spin * 0.6), opacity: 1, offset: 0.12 },
    { transform: T(dx * 0.55, dy * 0.55 - lift, 1.12, spin * 0.3), opacity: 1, offset: 0.55 },
    { transform: T(dx, dy, end, 0), opacity: 1, offset: keep ? 0.8 : 0.92 },
    { transform: T(dx, dy, end * 0.96, 0), opacity: 0 },
  ], dur + keep, { delay, easing: 'cubic-bezier(.3,.7,.3,1)' });
  return el;
}
// A picture that pops up, holds and fades. key: a painted one from the manifest, if there is any.
function pop(html, p, { w = 120, dur = 800, delay = 0, from = 0.3, to = 1.1, rise = 0, spin = 0, key = null, cls = '' } = {}) {
  const el = put(key && fxImg(key) ? `<img src="${fxImg(key)}" alt="">` : html, p, w, cls);
  go(el, [
    { transform: T(0, 0, from, -spin), opacity: 0 },
    { transform: T(0, -rise * 0.4, to, spin * 0.3), opacity: 1, offset: 0.25 },
    { transform: T(0, -rise * 0.7, 1, 0), opacity: 1, offset: 0.7 },
    { transform: T(0, -rise, 1.08, spin), opacity: 0 },
  ], dur, { delay });
  return el;
}
function word(s, p, cls = '', { dur = 1150, delay = 0, rise = 46 } = {}) {
  const el = put('', p, 0, 'word ' + cls);
  el.textContent = s;
  go(el, [{ transform: T(0, 12, 0.6), opacity: 0 }, { transform: T(0, 0, 1.12), opacity: 1, offset: 0.2 }, { transform: T(0, -rise * 0.5), opacity: 1, offset: 0.7 }, { transform: T(0, -rise), opacity: 0 }], dur, { delay });
}
function ring(p, color, { size = 160, dur = 600, delay = 0, width = 8, inward = false } = {}) {
  const el = put('', p, size, 'ring');
  Object.assign(el.style, { height: size + 'px', borderColor: color, borderWidth: width + 'px' });
  const f = [{ transform: T(0, 0, 0.2), opacity: 0.95 }, { transform: T(0, 0, 1), opacity: 0 }];
  go(el, inward ? f.reverse() : f, dur, { delay });
}
function bits(p, colors, n, { spread = 120, dur = 800, size = 9, up = 0, delay = 0, shape = '' } = {}) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, d = spread * (0.35 + Math.random() * 0.65), s = size * (0.5 + Math.random());
    const el = put('', p, s, 'bit ' + shape);
    Object.assign(el.style, { height: s * (shape === 'shard' ? 1.7 : 1) + 'px', background: colors[i % colors.length] });
    go(el, [{ transform: T(0, 0, 1), opacity: 1 }, { transform: T(Math.cos(a) * d * 0.8, Math.sin(a) * d * 0.8 - up, 1, 200), opacity: 1, offset: 0.55 }, { transform: T(Math.cos(a) * d, Math.sin(a) * d - up * 0.5 + 34, 0.2, 420), opacity: 0 }], dur * (0.7 + Math.random() * 0.5), { delay });
  }
}
function beam(a, b, color, { dur = 420, delay = 0, width = 7 } = {}) {
  const len = Math.hypot(b.x - a.x, b.y - a.y), rot = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const el = put('', { x: a.x, y: a.y }, len, 'beam');
  Object.assign(el.style, { height: width + 'px', background: `linear-gradient(90deg,transparent,${color})`, transformOrigin: '0 50%' });
  go(el, [{ transform: `translateY(-50%) rotate(${rot}deg) scaleX(0)`, opacity: 1 }, { transform: `translateY(-50%) rotate(${rot}deg) scaleX(1)`, opacity: 1, offset: 0.5 }, { transform: `translateY(-50%) rotate(${rot}deg) scaleX(1)`, opacity: 0 }], dur, { delay });
}
function flash(color, dur = 420) {
  const el = put('', { x: innerWidth / 2, y: innerHeight / 2 }, 0, 'flash');
  el.style.background = color;
  go(el, [{ transform: T(), opacity: 0 }, { transform: T(), opacity: 0.75, offset: 0.12 }, { transform: T(), opacity: 0 }], dur);
}
// Shakes a thing on the page without touching its own transform.
const shake = (el, power = 6, dur = 420) => el?.animate([0, -1, 1, -0.7, 0.6, -0.3, 0].map((k) => ({ translate: `${k * power}px ${k * power * 0.4}px` })), { duration: dur });
const nudge = (el) => el?.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 360 });
function backs(p, draw) {
  for (let i = 0; i < 6; i++) draw(put(backFace(), p, 54, 'card'), i);
}

/* ---------- One effect per event ---------- */
const AMBER = '#ffb52e', RED = '#ff5a43', TEAL = '#4fd0c8', GREEN = '#63d991', SKY = '#bfe6ff', CREAM = '#fff3d9', PLUM = '#c39be6';
const FX = {
  deal() {
    const d = deck();
    view.ps.forEach((p, i) => [0, 1].forEach((k) => fly(backFace(), d, paws(i), { w: 46, delay: i * 70 + k * 130, dur: 480, spin: 20 })));
    return 700;
  },
  play(f) {
    const a = paws(f.who), b = bin(), m = mid();
    nudge(seatEl(f.who));
    // Shown large on the way, so everybody can read it.
    const el = put(card(f.card), a, 96, 'card');
    go(el, [{ transform: T(0, 0, 0.5, -12), opacity: 0 }, { transform: T(m.x - a.x, m.y - a.y - 16, 1.25, 0), opacity: 1, offset: 0.35 }, { transform: T(m.x - a.x, m.y - a.y - 16, 1.2, 0), opacity: 1, offset: 0.72 }, { transform: T(b.x - a.x, b.y - a.y, 0.6, 8), opacity: 0.2 }], 1150);
    if (f.t != null) beam(m, seat(f.t), AMBER, { delay: 420, dur: 620 });
    if (f.card === 'belt') pop(PIECE.belt, seat(f.who), { w: 90, delay: 600, key: 'belt' });
    return 850;
  },
  combo(f) {
    const a = paws(f.who), m = mid(), n = f.cards.length;
    f.cards.forEach((k, i) => {
      const off = (i - (n - 1) / 2) * Math.min(58, (innerWidth - 110) / n);
      const el = put(card(k), a, 84, 'card');
      go(el, [{ transform: T(0, 0, 0.5), opacity: 0 }, { transform: T(m.x - a.x + off, m.y - a.y - 10, 1.05, off * 0.12), opacity: 1, offset: 0.4 }, { transform: T(m.x - a.x + off, m.y - a.y - 10, 1.05, off * 0.12), opacity: 1, offset: 0.78 }, { transform: T(m.x - a.x, m.y - a.y, 0.5), opacity: 0 }], 1250, { delay: i * 60 });
    });
    if (f.t != null) beam(m, seat(f.t), PLUM, { delay: 560, dur: 620 });
    return 950;
  },
  waste(f) {
    const b = bin();
    fly(card(f.card), paws(f.who), b, { w: 84, dur: 900, spin: 30 });
    word(t('Đánh hụt!'), seat(f.who), 'dim');
    return 650;
  },
  hiss(f) {
    const a = seat(f.who), m = mid(), w = Math.min(230, 34 * unit());
    pop(PIECE.hiss, { x: (a.x + m.x * 2) / 3, y: (a.y + m.y * 2) / 3 }, { w, dur: 950, from: 0.1, to: 1.2, spin: 10, key: 'hiss' });
    ring(m, f.lv % 2 ? RED : GREEN, { size: w * 1.5, dur: 600, delay: 120 });
    word(t('Nope!'), { x: a.x, y: a.y - 20 }, 'hot', { rise: 60 });
    shake(q('.mm-mid'), 8);
    return 800;
  },
  fizzle(f) {
    const b = bin();
    pop(card(null), b, { w: 60, dur: 600, from: 1, to: 1 });
    bits(b, ['#8aa0a8', '#5d7680'], 12, { spread: 70, size: 14, up: 30 });
    word(t('Hụt!'), f.who == null ? b : seat(f.who), 'dim');
    return 500;
  },
  draw(f) {
    const d = deck(), to = paws(f.who), mine = f.who === view.me && f.card;
    if (f.bottom) d.y += d.h * 0.45;
    fly(card(mine ? f.card : null), d, to, { w: mine ? 92 : 56, dur: mine ? 700 : 480, spin: 14, lift: mine ? 80 : 40, keep: mine ? 350 : 0 });
    ring(seat(f.who), GREEN, { size: 110, delay: 380, width: 5 });
    return mine ? 600 : 360;
  },
  netted(f) {
    const a = seat(f.who), b = paws(f.t);
    pop(PIECE.net, a, { w: 130, dur: 800, from: 1.6, to: 1, key: 'net' });
    fly(card(f.card || null), a, b, { w: 66, dur: 700, delay: 420, spin: 20 });
    word(t('Bị lấy mất!'), a, 'teal');
    return 950;
  },
  fuse(f) {
    const d = deck(), s = seat(f.who), m = mid(), w = Math.min(170, 26 * unit());
    const el = put(fxImg('tin') ? `<img src="${fxImg('tin')}" alt="">` : PIECE.tin, d, w);
    go(el, [{ transform: T(0, 0, 0.3), opacity: 0 }, { transform: T(m.x - d.x, m.y - d.y - 10, 1.15, -6), opacity: 1, offset: 0.25 }, { transform: T(m.x - d.x, m.y - d.y - 10, 1.1, 6), offset: 0.45 }, { transform: T(m.x - d.x, m.y - d.y - 10, 1.16, -5), offset: 0.62 }, { transform: T(s.x - d.x, s.y - d.y, 0.55), opacity: 1, offset: 0.92 }, { transform: T(s.x - d.x, s.y - d.y, 0.5), opacity: 0 }], 1300);
    for (let i = 0; i < 4; i++) bits({ x: m.x, y: m.y - w * 0.5 }, [AMBER, CREAM, RED], 5, { spread: 50, size: 6, delay: 250 + i * 170, dur: 420 });
    flash('rgba(228,65,47,.35)', 700);
    word(t('Exploding Kitten!'), { x: m.x, y: m.y - w * 0.75 }, 'hot', { dur: 1200 });
    shake(q('.mm-table'), 5, 600);
    return 1150;
  },
  snip(f) {
    const s = seat(f.who), w = 120, piece = { sand: PIECE.bucket, ninth: catFace('kem', { eyes: 'shut' }) }[f.use];
    if (piece) pop(piece, s, { w, dur: 950, from: 0.4, rise: 12, key: f.use });
    else {
      const el = put(fxImg('snip') ? `<img src="${fxImg('snip')}" alt="">` : PIECE.scissors, s, w);
      go(el, [{ transform: T(60, 0, 1), opacity: 0 }, { transform: T(16, 0, 1), opacity: 1, offset: 0.3 }, { transform: T(0, 0, 1, 0), offset: 0.42 }, { transform: T(0, 0, 1.15, -8), offset: 0.5 }, { transform: T(0, 0, 1, 0), opacity: 1, offset: 0.75 }, { transform: T(-20, -10, 0.9), opacity: 0 }], 850);
    }
    bits(s, f.use === 'sand' ? ['#e8c680', '#f3d99c'] : [GREEN, CREAM], 16, { delay: 360, spread: 100 });
    ring(s, GREEN, { size: 190, delay: 360 });
    word(f.use === 'sand' ? t('Giữ được rồi!') : t('Gỡ kịp!'), s, 'good', { delay: 320 });
    return 850;
  },
  drum(f) {
    const d = deck(), m = mid(), w = Math.min(190, 30 * unit());
    const el = put(fxImg('drum') ? `<img src="${fxImg('drum')}" alt="">` : PIECE.drum, d, w);
    go(el, [{ transform: T(0, -60, 0.4), opacity: 0 }, { transform: T(m.x - d.x, m.y - d.y - 60, 1.1), opacity: 1, offset: 0.25 }, { transform: T(m.x - d.x, m.y - d.y, 1), offset: 0.42, easing: 'ease-in' }, { transform: T(m.x - d.x, m.y - d.y, 1.04, 3), offset: 0.6 }, { transform: T(m.x - d.x, m.y - d.y, 1, -2), opacity: 1, offset: 0.82 }, { transform: T(m.x - d.x, m.y - d.y, 0.9), opacity: 0 }], 1300);
    ring(m, RED, { size: 260, delay: 520, width: 12 });
    flash('rgba(160,20,20,.45)', 800);
    word(f.up ? t('Hết cứu!') : t('Imploding Kitten!'), { x: m.x, y: m.y - w * 0.7 }, 'hot');
    setTimeout(() => shake(q('.mm-table'), 9, 500), 520);
    return 1150;
  },
  boom(f) {
    const s = seat(f.who), big = Math.min(420, 62 * unit());
    flash(f.drum ? '#c62f28' : '#fff3d9', 520);
    pop('<span class="mm-fire"></span>', s, { w: big, dur: 900, from: 0.1, to: 1.1, key: 'boom', cls: 'glow' });
    ring(s, AMBER, { size: big * 1.5, width: 16, dur: 750 });
    ring(s, RED, { size: big * 1.1, width: 10, dur: 900, delay: 90 });
    bits(s, [AMBER, RED, CREAM, '#b9c9cf'], 34, { spread: big * 0.75, size: 13, dur: 1200, up: 40, shape: 'shard' });
    bits(s, ['#33464e', '#50666f'], 14, { spread: big * 0.4, size: 42, dur: 1500, up: 80 });
    word(t('BÙM!'), { x: s.x, y: s.y - 30 }, 'boom', { dur: 1500, rise: 70 });
    shake(q('.mm-table'), 14, 700); // not #app: moving it would drag the fixed hand and prompts along
    const hat = put(catFace(SEATS[f.who % SEATS.length], { eyes: 'out' }), s, 64);
    go(hat, [{ transform: T(0, 0, 1), opacity: 1 }, { transform: T(50, -130, 1.1, 260), opacity: 1, offset: 0.5 }, { transform: T(90, 40, 0.5, 620), opacity: 0 }], 1300, { easing: 'ease-in-out' });
    return 1350;
  },
  hide(f) {
    const d = deck(), a = f.why === 'bury' ? { ...d, y: d.y - 70 } : seat(f.who);
    // The stack opens, the card goes in somewhere nobody can read, and it closes again.
    for (const s of [-1, 1]) go(put(backFace(), d, 58, 'card'), [{ transform: T(), opacity: 1 }, { transform: T(s * 34, 0, 1, s * 10), opacity: 1, offset: 0.4 }, { transform: T(s * 34, 0, 1, s * 10), opacity: 1, offset: 0.62 }, { transform: T(), opacity: 1, offset: 0.92 }, { transform: T(), opacity: 0 }], 1000);
    go(put(card(f.why === 'drum' ? 'drum' : null), a, 56, 'card'), [{ transform: T(0, 0, 1), opacity: 0 }, { transform: T(0, 0, 1), opacity: 1, offset: 0.1 }, { transform: T(d.x - a.x, d.y - a.y - 50, 1), opacity: 1, offset: 0.5 }, { transform: T(d.x - a.x, d.y - a.y, 0.8), opacity: 0.9, offset: 0.68 }, { transform: T(d.x - a.x, d.y - a.y, 0.6), opacity: 0 }], 1000);
    pop(PIECE.paw, { x: d.x, y: d.y - 40 }, { w: 60, dur: 700, delay: 420 });
    return 900;
  },
  skip(f) {
    const s = seat(f.who);
    for (let i = 0; i < 4; i++) pop(PIECE.paw, { x: s.x + (i - 1.5) * 40, y: s.y + (i % 2 ? 14 : -14) }, { w: 34, dur: 620, delay: i * 110, from: 0.6, to: 1 });
    word(f.all ? t('Super Skip!') : t('Skip!'), s, 'teal');
    return 600;
  },
  attack(f) {
    const a = seat(f.who), b = seat(f.t);
    beam(a, b, RED, { dur: 600, width: 12 });
    for (let i = 0; i < f.n && i < 6; i++) fly(`<span class="mm-clock">${f.n > 6 ? f.n : i + 1}</span>`, a, b, { w: 40, dur: 620, delay: i * 90, lift: 70 });
    word(t`×${f.n} lượt`, b, 'hot', { delay: 560 });
    setTimeout(() => shake(seatEl(f.t), 8), 620);
    return 950;
  },
  reverse() {
    const loop = q('.mm-loop');
    loop?.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], { duration: 900 });
    const m = mid(), el = put('<span class="mm-turn">⟲</span>', m, 150);
    go(el, [{ transform: T(0, 0, 0.4, view.dir < 0 ? 180 : -180), opacity: 0 }, { transform: T(0, 0, 1.1, 0), opacity: 1, offset: 0.5 }, { transform: T(0, 0, 1, view.dir < 0 ? -180 : 180), opacity: 0 }], 950);
    word(t('Reverse!'), { x: m.x, y: m.y - 60 }, 'teal');
    return 700;
  },
  shuffle() {
    backs(deck(), (el, i) => {
      const a = (i / 6) * Math.PI * 2;
      go(el, [{ transform: T(), opacity: 1 }, { transform: T(Math.cos(a) * 62, Math.sin(a) * 40, 1, i * 60), opacity: 1, offset: 0.35 }, { transform: T(Math.cos(a + 2.4) * 62, Math.sin(a + 2.4) * 40, 1, i * 60 + 180), opacity: 1, offset: 0.65 }, { transform: T(0, 0, 1, 360), opacity: 1, offset: 0.93 }, { transform: T(0, 0, 1, 360), opacity: 0 }], 950);
    });
    return 800;
  },
  peek(f) {
    const d = deck();
    for (const i of [f.who, f.t]) {
      if (i == null) continue;
      beam(seat(i), d, '#ffe9a8', { dur: 900, width: 26 });
    }
    pop(PIECE.eyes, { x: d.x, y: d.y - 14 }, { w: 84, dur: 1000, key: 'peek' });
    ring(d, '#ffe9a8', { size: 150, dur: 800 });
    return 750;
  },
  sort() {
    const d = deck();
    for (let i = 0; i < 3; i++) go(put(backFace(), d, 54, 'card'), [{ transform: T(), opacity: 1 }, { transform: T((i - 1) * 60, -30), opacity: 1, offset: 0.35 }, { transform: T((((i + 1) % 3) - 1) * 60, -30), opacity: 1, offset: 0.65 }, { transform: T(), opacity: 1, offset: 0.93 }, { transform: T(), opacity: 0 }], 900);
    return 750;
  },
  flip() {
    const d = deck();
    for (const s of [-1, 1]) go(put(backFace(), { x: d.x, y: d.y + s * 10 }, 56, 'card'), [{ transform: T(), opacity: 1 }, { transform: T(s * 70, 0, 1.05), opacity: 1, offset: 0.35 }, { transform: T(s * 70, -s * 30, 1.05, s * 180), opacity: 1, offset: 0.65 }, { transform: T(0, -s * 20, 1, s * 180), opacity: 0 }], 900);
    return 750;
  },
  rig() {
    const d = deck();
    for (let i = 0; i < 3; i++) go(put(PIECE.tin, { x: d.x + (i - 1) * 46, y: d.y }, 64), [{ transform: T(0, 120, 0.6), opacity: 0 }, { transform: T(0, -50, 1.1, (i - 1) * 8), opacity: 1, offset: 0.5 }, { transform: T(-(i - 1) * 46, 0, 0.7), opacity: 0 }], 1000, { delay: i * 120 });
    ring(d, RED, { size: 200, delay: 700 });
    word(t('Catomic Bomb!'), { x: d.x, y: d.y - 70 }, 'hot', { delay: 200 });
    return 1000;
  },
  beg(f) {
    const a = seat(f.who), b = seat(f.t);
    pop(PIECE.eyes, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, { w: Math.min(220, 34 * unit()), dur: 1150, key: 'beg' });
    bits(b, ['#f29a94', CREAM], 8, { spread: 60, up: 40, delay: 300 });
    return 800;
  },
  steal(f) {
    const a = paws(f.t), b = paws(f.who);
    pop(PIECE.paw, seat(f.t), { w: 70, dur: 620, from: 1.4, to: 1, key: 'paw' });
    fly(card(f.card || null), a, b, { w: f.card ? 88 : 58, dur: 760, delay: 220, spin: 24, lift: 80, keep: f.card ? 350 : 0 });
    return f.card ? 1050 : 750;
  },
  dab(f) {
    const s = seat(f.t);
    beam(seat(f.who), s, RED, { width: 10 });
    pop(PIECE.splat, s, { w: 130, dur: 1000, delay: 260, from: 0.1, to: 1.15, key: 'splat' });
    pop(card(f.card), { x: s.x, y: s.y - 26 }, { w: 74, dur: 1400, delay: 420, from: 0.6, to: 1 });
    return 1250;
  },
  sack(f) {
    const s = seat(f.t);
    go(put(fxImg('sack') ? `<img src="${fxImg('sack')}" alt="">` : PIECE.sack, s, 130), [{ transform: T(0, -150, 1.1), opacity: 0 }, { transform: T(0, 6, 1), opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: T(0, 0, 1.06, 4), offset: 0.6 }, { transform: T(0, 0, 1, -3), opacity: 1, offset: 0.8 }, { transform: T(0, 0, 0.7), opacity: 0 }], 1100);
    bits(s, ['#c99a5b', '#e0bd86'], 10, { delay: 480, spread: 80 });
    word(t('Tối thui!'), s, 'dim', { delay: 450 });
    return 900;
  },
  unsack(f) {
    go(put(PIECE.sack, seat(f.who), 90), [{ transform: T(), opacity: 1 }, { transform: T(40, -110, 0.8, 40), opacity: 0 }], 650);
    return 250;
  },
  net(f) {
    const a = seat(f.who), b = seat(f.t);
    go(put(fxImg('net') ? `<img src="${fxImg('net')}" alt="">` : PIECE.net, a, 120), [{ transform: T(0, 0, 0.3), opacity: 0 }, { transform: T((b.x - a.x) * 0.5, (b.y - a.y) * 0.5 - 70, 1.1, 180), opacity: 1, offset: 0.5 }, { transform: T(b.x - a.x, b.y - a.y, 1, 360), opacity: 1, offset: 0.85 }, { transform: T(b.x - a.x, b.y - a.y, 0.8, 360), opacity: 0 }], 1000);
    return 850;
  },
  recall() {
    const d = deck();
    view.ps.forEach((p, i) => p.alive && fly(backFace(), paws(i), d, { w: 50, dur: 700, delay: i * 60 }));
    return 900;
  },
  bury(f) {
    const d = deck();
    go(put(backFace(), d, 60, 'card'), [{ transform: T(), opacity: 1 }, { transform: T(0, -70, 1.1), opacity: 1, offset: 0.6 }, { transform: T(0, -70, 1), opacity: 0 }], 800);
    if (f.who !== view.me) beam(seat(f.who), { x: d.x, y: d.y - 60 }, '#ffe9a8', { dur: 800, width: 14 });
    return 600;
  },
  duel(f) {
    const a = seat(f.who), b = seat(f.t), m = mid(), w = Math.min(130, 22 * unit());
    for (const [p, i, s] of [[a, f.who, -1], [b, f.t, 1]]) go(put(catFace(SEATS[i % SEATS.length], { eyes: 'angry', mouth: 'hiss' }), p, w), [{ transform: T(0, 0, 0.5), opacity: 0 }, { transform: T(m.x - p.x + s * w * 0.7, m.y - p.y, 1.1, s * 4), opacity: 1, offset: 0.4 }, { transform: T(m.x - p.x + s * w * 0.6, m.y - p.y, 1.1, -s * 4), opacity: 1, offset: 0.8 }, { transform: T(m.x - p.x + s * w, m.y - p.y, 0.8), opacity: 0 }], 1500);
    pop(PIECE.bolt, m, { w: w * 0.9, dur: 900, delay: 520, key: 'duel' });
    word(t('Gâu gâu!'), { x: m.x, y: m.y - w * 0.75 }, 'hot', { dur: 1400 });
    return 1300;
  },
  clash(f) {
    const m = mid(), w = Math.min(110, 20 * unit());
    for (const [k, s] of [[f.ma, -1], [f.mb, 1]]) go(put(`<span class="mm-move">${moveIcon(k)}</span>`, m, w), [{ transform: T(s * 150, 0, 0.7), opacity: 0 }, { transform: T(s * w * 0.7, 0, 1.1), opacity: 1, offset: 0.35 }, { transform: T(s * w * 0.45, 0, 1.15), opacity: 1, offset: 0.5 }, { transform: T(s * w * 0.6, 0, 1), opacity: 1, offset: 0.8 }, { transform: T(s * w * 0.6, 20, 0.8), opacity: 0 }], 1350);
    bits(m, [AMBER, CREAM], 18, { delay: 620, spread: 110 });
    if (f.loser == null) word(t('Hòa!'), { x: m.x, y: m.y - w * 0.8 }, 'dim', { delay: 620 });
    else word(t('Chớp mắt!'), seat(f.loser), 'hot', { delay: 900 });
    return 1500;
  },
  dive(f) {
    const b = bin();
    bits(b, ['#8fa8b1', CREAM, '#5f7a84'], 14, { spread: 80, up: 60, shape: 'shard' });
    fly(card(f.card), b, paws(f.who), { w: 80, dur: 950, spin: 24, lift: 100 });
    return 850;
  },
  revive(f) {
    const s = seat(f.who), w = 110;
    const el = put('<span class="mm-ray"></span>', { x: s.x, y: s.y }, w * 1.4);
    go(el, [{ transform: T(0, 0, 0.4), opacity: 0 }, { transform: T(0, 0, 1.2, 60), opacity: 1, offset: 0.4 }, { transform: T(0, 0, 1.4, 140), opacity: 0 }], 1500);
    go(put(fxImg('ninth') ? `<img src="${fxImg('ninth')}" alt="">` : catFace(SEATS[f.who % SEATS.length], { eyes: 'big' }), s, w), [{ transform: T(0, 90, 0.5), opacity: 0 }, { transform: T(0, -20, 1.15), opacity: 1, offset: 0.5 }, { transform: T(0, 0, 0.8), opacity: 0 }], 1400);
    bits(s, [AMBER, CREAM, GREEN], 20, { up: 70, delay: 350 });
    word(t('Sống lại!'), s, 'good', { delay: 400, dur: 1400 });
    return 1200;
  },
  haunt(f) {
    const a = seat(f.who), b = seat(f.t);
    flash('rgba(90,150,200,.35)', 700);
    go(put(fxImg('ghost') ? `<img src="${fxImg('ghost')}" alt="">` : PIECE.ghost, a, 120, 'spirit'), [{ transform: T(0, 0, 0.5), opacity: 0 }, { transform: T((b.x - a.x) * 0.4, (b.y - a.y) * 0.4 - 50, 1.15, -8), opacity: 0.95, offset: 0.4 }, { transform: T(b.x - a.x, b.y - a.y, 1.3, 8), opacity: 0.8, offset: 0.8 }, { transform: T(b.x - a.x, b.y - a.y - 40, 1.6), opacity: 0 }], 1300);
    pop(ghostCard({ k: f.g }, 'tabindex="-1"'), mid(), { w: 92, dur: 1500, from: 0.5, to: 1.05 });
    word(GHOSTS[f.g].n, b, 'spirit', { delay: 620 });
    if (f.g === 'rattle' || f.g === 'chill') setTimeout(() => shake(seatEl(f.t), 8, 600), 820);
    if (f.g === 'gust' || f.g === 'nudge') setTimeout(() => shake(q('.mm-deck'), 8, 600), 820);
    return 1250;
  },
  win(f) {
    const m = { x: innerWidth / 2, y: innerHeight * 0.38 };
    for (let i = 0; i < 4; i++) bits({ x: m.x + (i - 1.5) * innerWidth * 0.2, y: m.y }, [AMBER, TEAL, RED, CREAM, GREEN], 14, { delay: i * 160, spread: 190, dur: 1500, up: 90, size: 11, shape: 'shard' });
    pop(PIECE.star, m, { w: 190, dur: 1300, spin: 40, key: 'win' });
    ring(seat(f.who), AMBER, { size: 260, dur: 900 });
    return 900;
  },
};
