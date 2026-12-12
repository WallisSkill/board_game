// Dungeon Mayhem effects. The server keeps a short list in view.fx ({ seq, k, i, v, by, c }); each event plays once, one
// after another. Everything is drawn in a layer outside #app, because every server push redraws #app.
import { cardFace, sym } from './dungeon-art.js';
import { t } from './i18n.js';

let seen = null, room = null, busy = 0;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function layer() {
  let el = document.getElementById('dm-fx');
  if (!el) {
    el = Object.assign(document.createElement('div'), { id: 'dm-fx' });
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}
const mid = (el) => {
  const r = el?.getBoundingClientRect();
  return r && { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
};
const seat = (i) => mid(document.querySelector(`[data-seat="${i}"] .dm-medal`));
const stage = () => mid(document.querySelector('.dm-stage'));

function put(html, at, frames, ms, cls = '') {
  if (!at) return;
  const el = Object.assign(document.createElement('div'), { className: 'dm-f ' + cls, innerHTML: html });
  el.style.left = at.x + 'px';
  el.style.top = at.y + 'px';
  layer().append(el);
  const a = el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
  a.onfinish = () => el.remove();
  setTimeout(() => el.remove(), ms + 400); // a hidden tab may never finish the animation
}
const C0 = 'translate(-50%,-50%)';
const word = (txt, at, cls, dy = -46) => put(txt, at, [{ transform: `${C0} scale(.4)`, opacity: 0 }, { transform: `${C0} translateY(-8px) scale(1.25)`, opacity: 1, offset: 0.2 }, { transform: `${C0} translateY(${dy * 0.6}px) scale(1)`, opacity: 1, offset: 0.7 }, { transform: `${C0} translateY(${dy}px) scale(1)`, opacity: 0 }], 1250, 'word ' + cls);
function shake(i, cls) {
  const el = document.querySelector(`[data-seat="${i}"] .dm-medal`);
  el?.classList.add(cls);
  setTimeout(() => el?.classList.remove(cls), 460);
}
// A streak of light from one point to another.
function slash(a, b, cls) {
  if (!a || !b) return;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  if (len < 20) return;
  put('', { x: a.x, y: a.y }, [{ transform: `rotate(${ang}rad) scaleX(0)`, opacity: 1 }, { transform: `rotate(${ang}rad) scaleX(1)`, opacity: 1, offset: 0.5 }, { transform: `rotate(${ang}rad) translateX(${len}px) scaleX(0)`, opacity: 0.6 }], 420, 'slash ' + cls);
  layer().lastChild.style.width = len + 'px';
}
function shards(at, n, cls) {
  for (let k = 0; k < n; k++) {
    const a = (Math.PI * 2 * k) / n + 0.4, d = 46 + (k % 3) * 16;
    put('', at, [{ transform: `${C0} scale(1)`, opacity: 1 }, { transform: `${C0} translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 22}px) rotate(${(k % 2 ? 1 : -1) * 220}deg) scale(.4)`, opacity: 0 }], 720, 'shard ' + cls);
  }
}

// How long to wait before the next event starts, so that a chain of cards can be followed.
const RUN = {
  start: () => (word(t`Vào hầm ngục!`, stage(), 'big', -20), 500),
  play: (f) => {
    const a = seat(f.i), b = stage();
    if (a && b) put(cardFace(f.c, '', 'sm', 'span'), a, [{ transform: `${C0} scale(.3)`, opacity: 0.2 }, { transform: `${C0} translate(${(b.x - a.x) * 0.55}px,${(b.y - a.y) * 0.55 - 34}px) scale(1.15) rotate(-5deg)`, opacity: 1, offset: 0.55 }, { transform: `${C0} translate(${b.x - a.x}px,${b.y - a.y}px) scale(1.35)`, opacity: 0 }], 460);
    return 330;
  },
  dmg: (f) => {
    const at = seat(f.i);
    if (f.by != null && f.by !== f.i) slash(seat(f.by), at, 'red');
    setTimeout(() => {
      word(`−${f.v}`, at, 'dmg');
      shake(f.i, 'hit');
    }, 170);
    return 240;
  },
  block: (f) => {
    const at = seat(f.i);
    if (f.by != null && f.by !== f.i) slash(seat(f.by), at, 'blue');
    setTimeout(() => {
      word(sym('shield') + `−${f.v}`, at, 'ward');
      shake(f.i, 'guard');
    }, 170);
    return 240;
  },
  break: (f) => (shards(seat(f.i), 9, 'steel'), 160),
  ward: (f) => (word(sym('shield') + `+${f.v}`, seat(f.i), 'ward'), 120),
  heal: (f) => (word(`+${f.v}`, seat(f.i), 'heal'), 160),
  draw: (f) => (word(sym('deck') + `+${f.v}`, seat(f.i), 'small', -60), 60),
  discard: (f) => (word(sym('deck') + `−${f.v}`, seat(f.i), 'small down', 40), 60),
  die: (f) => {
    const at = seat(f.i);
    word(sym('skull'), at, 'die', -70);
    shards(at, 14, 'bone');
    return 420;
  },
  win: (f) => (f.i >= 0 && shards(seat(f.i), 18, 'gold'), 0),
};

export function playFx(v, code) {
  const last = v.seq || 0;
  if (room !== code || seen == null || last < seen) { // joined or came back: what already happened stays quiet
    room = code;
    seen = last;
    return;
  }
  const news = v.fx.filter((f) => f.seq > seen);
  seen = last;
  if (!news.length || still() || document.hidden) return;
  let at = Math.min(busy, 600); // effects of two quick pushes may overlap a little but never pile up
  for (const f of news) {
    if (!RUN[f.k]) continue;
    const go = at;
    setTimeout(() => RUN[f.k](f), go);
    at += { start: 500, play: 330, dmg: 220, block: 220, break: 140, ward: 120, heal: 150, draw: 60, discard: 60, die: 380 }[f.k] || 0;
  }
  busy = at;
  setTimeout(() => (busy = 0), at);
}
