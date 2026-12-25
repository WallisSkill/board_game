// What flies up where somebody sets foot on the board (cosmetics-list.js, STEPS), and round a building that has just been built.
// A layer of its own on <body>, because every push redraws #app; only transform and opacity move. The pieces live in a shadow
// root: the page has rules like body:has(.playing), and every piece added in the open would have all of it styled anew.
import { picture, full } from './wear-art.js';
import { onScreen } from './table3d.js';
import { stepPics, flying, more } from './figures.js';
import { tread } from './wrath.js';

const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const MANY = [0, 4, 5, 7, 9, 12, 13, 14, 15], MOST = 70; // pieces by level; as many in the air as a small phone can take
function layer() {
  let el = document.getElementById('stepfx');
  if (!el) {
    el = Object.assign(document.createElement('div'), { id: 'stepfx' });
    el.setAttribute('aria-hidden', 'true');
    el.attachShadow({ mode: 'open' }).innerHTML = '<style>i{position:absolute;background:center/contain no-repeat}.ring{border-radius:50%;border:4px solid var(--gl);background:radial-gradient(closest-side,transparent 55%,color-mix(in srgb,var(--gl) 55%,transparent))}</style><div></div>';
    document.body.append(el);
  }
  return el.shadowRoot.lastElementChild;
}
export const picsAt = (x) => { const [names, colors] = x.art.split('|'), own = stepPics(x); return own.length ? own.map((src) => `url(${src})`) : names.split(' ').map((n) => picture([n, ...colors.split(' ')])); };
const partsOf = (x) => { const [, , glow, way] = x.art.split('|'); return { pics: picsAt(x), glow: glow ? full(glow) : null, way }; };
// Points of a heart round 0,0, reaching 1 to every side.
const HEART = Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * Math.PI * 2; return [Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]; });
let foot = 1; // left and right by turns
// at: { x, y } on the screen. size: how wide a square is there. big: they have arrived, and there is more of it.
const hold = (el, frames, ms, easing) => el.animate(frames, { duration: ms, easing, fill: 'both' }).finished.then(() => el.remove(), () => el.remove());
export function burst(at, x, size, big = false) {
  if (!at || !x || reduced.matches || document.hidden) return;
  if (x.ways) return tread({ free: { ...at, size } }, x, { big });
  const box = layer(), { pics, glow, way } = partsOf(x), n = Math.round(MANY[x.level] * (big ? 1.5 : 0.7));
  const go = (el, frames, ms, easing = 'cubic-bezier(.15,.7,.4,1)') => { box.append(el); hold(el, frames, ms, easing); };
  const put = (w) => { const el = document.createElement('i'); el.style.cssText = `left:${at.x}px;top:${at.y}px;width:${w}px;height:${w}px;margin:${-w / 2}px 0 0 ${-w / 2}px`; return el; };
  if (glow && big) {
    const el = put(size * 2.4);
    el.className = 'ring';
    el.style.setProperty('--gl', glow);
    go(el, [{ transform: 'scaleY(.55) scale(.2)', opacity: 1 }, { transform: 'scaleY(.55) scale(1)', opacity: 0 }], 650);
  }
  if (way === 'in') { // a print on the ground; where they stop, both feet
    for (const side of big ? [1, -1] : [(foot = -foot)]) {
      if (box.childElementCount >= MOST) return;
      const el = put(size * 0.46), lie = `translate(${side * size * 0.2}px,${size * 0.08}px) rotate(${side * 14}deg)`;
      el.style.backgroundImage = pics[0];
      go(el, [{ transform: `${lie} scale(1.5)`, opacity: 0 }, { transform: `${lie} scale(1)`, opacity: 1, offset: 0.12 }, { transform: `${lie} scale(1)`, opacity: 0.9, offset: 0.65 }, { transform: `${lie} scale(.9)`, opacity: 0 }], 1700, 'linear');
    }
    return;
  }
  if (way === 'tim' && big) {
    const r = size * (0.75 + x.level * 0.09), y0 = -size * 1.1;
    HEART.forEach(([hx, hy], i) => {
      if (box.childElementCount >= MOST) return;
      const el = put(size * 0.36), to = (k) => `translate(${hx * r * k}px,${y0 + hy * r * k}px)`;
      el.style.backgroundImage = pics[i % pics.length];
      go(el, [{ transform: 'translate(0,0) scale(.2)', opacity: 0 }, { transform: `${to(1)} scale(1.1)`, opacity: 1, offset: 0.28 }, { transform: `${to(0.92)} scale(.95)`, opacity: 1, offset: 0.5 }, { transform: `${to(1.04)} scale(1.1)`, opacity: 1, offset: 0.68 }, { transform: `${to(1.5)} scale(.5)`, opacity: 0 }], 1500, 'linear');
    });
    return;
  }
  if (way === 'kiem') {
    const m = big ? 10 : 3;
    for (let i = 0; i < m && box.childElementCount < MOST; i++) {
      const el = put(size * (big ? 0.62 : 0.5)), a = (i / m) * 360, dx = (i - 1) * size * 0.3, r = size * 0.72;
      el.style.backgroundImage = big ? pics[i % 2 ? 0 : 2] : pics[i % 3];
      const turn = (k, far, z) => `translate(0,${-size * 0.7}px) rotate(${a + k}deg) translate(0,${-far}px) scale(${z})`;
      if (big) go(el, [{ transform: turn(-60, 0, 0.3), opacity: 0 }, { transform: turn(20, r, 1), opacity: 1, offset: 0.25 }, { transform: turn(150, r, 1), opacity: 1, offset: 0.75 }, { transform: turn(170, r * 2.4, 0.9), opacity: 0 }], 1300, 'linear');
      else go(el, [{ transform: `translate(${dx}px,${size * 0.1}px) scale(.4)`, opacity: 0 }, { transform: `translate(${dx}px,${-size * 0.5}px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(${dx * 1.3}px,${-size * 1.8}px) scale(.8)`, opacity: 0 }], 700 + i * 90);
    }
    return;
  }
  if (way) { // they rise like balloons, swaying
    for (let i = 0; i < n && box.childElementCount < MOST; i++) {
      const el = put(size * (0.3 + Math.random() * 0.16 + x.level * 0.025)), dx = (Math.random() - 0.5) * size * (big ? 1.7 : 1), up = size * (1 + Math.random() * (big ? 1.5 : 0.8)), sway = (Math.random() < 0.5 ? -1 : 1) * size * 0.16;
      const hang = (k, s, z) => `translate(${dx * Math.min(1, k * 1.6) + s * sway}px,${-up * k}px) rotate(${s * 11}deg) scale(${z})`;
      el.style.backgroundImage = pics[i % pics.length];
      go(el, [{ transform: hang(0, 0, 0.2), opacity: 0 }, { transform: hang(0.25, 1, 1.12), opacity: 1, offset: 0.2 }, { transform: hang(0.5, -1, 1), opacity: 1, offset: 0.45 }, { transform: hang(0.78, 1, 1), opacity: 0.95, offset: 0.72 }, { transform: hang(1, -0.4, 0.8), opacity: 0 }].map((k) => ({ ...k, easing: 'ease-in-out' })), 1100 + Math.random() * 600, 'linear');
    }
    return;
  }
  for (let i = 0; i < n && box.childElementCount < MOST; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random(), far = size * (0.35 + Math.random() * (big ? 0.95 : 0.5)), up = size * (0.25 + Math.random() * (big ? 1.3 : 0.6)), turn = (Math.random() - 0.5) * 320;
    const el = put(size * (0.2 + Math.random() * 0.16 + x.level * 0.025)), dx = Math.cos(a) * far, dy = Math.sin(a) * far * 0.5;
    el.style.backgroundImage = pics[i % pics.length];
    go(el, [{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: `translate(${dx * 0.7}px,${dy - up}px) rotate(${turn * 0.6}deg) scale(1)`, opacity: 1, offset: 0.35 }, { transform: `translate(${dx}px,${dy + size * 0.1}px) rotate(${turn}deg) scale(.7)`, opacity: 0 }], 620 + Math.random() * 420);
  }
}
// Behind whoever glides by at p (in squares of a board n wide) on their way (dx, dy): streaks of wind, and a cloud now and then.
let puff = 0;
export function wake(p, n, dx, dy, x) {
  const own = x.glow?.split(' ');
  for (let i = 0; i < (own ? 3 : 1); i++) streak(p, n, dx, dy, own ? own[i % 2] : x.art, !!own);
}
function streak(p, n, dx, dy, color, strong) {
  const flat = document.querySelector('.b3-flat'), at = flat && onScreen(p.x / n, p.y / n), box = layer();
  if (!at || reduced.matches || document.hidden || box.childElementCount >= MOST) return;
  const size = flat.offsetWidth / n, turn = (Math.atan2(dy, dx) * 180) / Math.PI, cloud = ++puff % (strong ? 7 : 3) === 0;
  const el = document.createElement('i'), w = size * (cloud ? 0.5 : 0.7 + Math.random() * 0.5), h = cloud ? w * 0.6 : Math.max(2, size * (strong ? 0.08 : 0.045)), off = (Math.random() - 0.5) * size * (strong ? 0.9 : 0.5);
  el.style.cssText = `left:${at.x}px;top:${at.y - (cloud ? size * 0.12 : size * 0.45 + off)}px;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;${cloud ? 'background-image:url(/art/nhan-vat/buoc/may.webp)' : `border-radius:99px;background:linear-gradient(90deg,transparent,color-mix(in srgb,${color} ${strong ? 85 : 45}%,#fff))`}`;
  box.append(el);
  const back = (k) => `translate(${-dx * size * k}px,${-dy * size * k}px)`;
  if (cloud) hold(el, [{ transform: `${back(0.1)} scale(.4)`, opacity: 0 }, { transform: `${back(0.2)} scale(.9)`, opacity: 0.85, offset: 0.25 }, { transform: `${back(0.5)} translateY(${-size * 0.1}px) scale(1.25)`, opacity: 0 }], 900, 'ease-out');
  else hold(el, [{ transform: `${back(0.2)} rotate(${turn}deg) scaleX(.2)`, opacity: 0 }, { transform: `${back(0.5)} rotate(${turn}deg) scaleX(1)`, opacity: 0.95, offset: 0.3 }, { transform: `${back(1.1)} rotate(${turn}deg) scaleX(.5)`, opacity: 0 }], 520, 'ease-out');
}
// The rabbit of Bé Mây (hop.js) comes up at p, waves, and holds out its arms until she is there. side: the way she comes, 1 to the right;
// w: how wide she stands on the board. The sheet and its place are those of the rabbit in table3d.css.
export function awaits(p, n, x, ms, side, w) {
  const at = point(p, n);
  if (!at || !w) return;
  const W = w * 1.53, H = (W * 320) / 255, el = document.createElement('i'), show = (k, offset) => ({ backgroundPosition: `${k * 50}% 0`, offset, easing: 'step-end' });
  el.style.cssText = `left:${at.x - W / 2}px;top:${at.y - H + w * 0.17}px;width:${W}px;height:${H}px;background:url(${more(x, 'do')}) 0 0/300% 100% no-repeat;transform-origin:50% 93%;scale:${side} 1`;
  layer().append(el);
  el.animate([show(0, 0), show(1, 0.45), show(0, 0.58), show(2, 0.7), show(2, 1)], { duration: ms, fill: 'both' });
  hold(el, [{ transform: 'scale(.2,0)', opacity: 0 }, { transform: 'scale(.2,0)', opacity: 0, offset: 0.2 }, { transform: 'scale(.9,1.12)', opacity: 1, offset: 0.36 }, { transform: 'none', opacity: 1, offset: 0.44 }, { transform: 'none', opacity: 1 }], ms, 'ease-out');
}
const point = (p, n) => { const flat = document.querySelector('.b3-flat'), at = flat && onScreen(p.x / n, p.y / n); return !at || reduced.matches || document.hidden ? null : { ...at, size: flat.offsetWidth / n }; };
const piece = (at, w, h, css) => { const el = document.createElement('i'); el.style.cssText = `left:${at.x}px;top:${at.y}px;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;${css}`; layer().append(el); return el; };
const runes = (x) => { const [a, b] = x.glow.split(' '), m = 'url(/art/nhan-vat/tien/tran.svg) center/contain no-repeat'; return `background:radial-gradient(closest-side,${b},${a} 62%);-webkit-mask:${m};mask:${m}`; }; // in their own colours
// Where somebody vanishes and where they come out (big): the array of runes on the ground, a pillar of soft light, and motes that rise.
export function gate(p, n, x, big = false) {
  const at = point(p, n);
  if (!at || !x?.glow) return;
  const [a, b] = x.glow.split(' '), s = at.size, soft = (c, k) => `color-mix(in srgb,${c} ${k}%,transparent)`;
  hold(piece(at, s * 3, s * 3, runes(x)), [{ transform: 'scaleY(.5) rotate(0deg) scale(.25)', opacity: 0 }, { transform: 'scaleY(.5) rotate(70deg) scale(1)', opacity: 1, offset: 0.3 }, { transform: 'scaleY(.5) rotate(150deg) scale(1.05)', opacity: 0.9, offset: 0.6 }, { transform: `scaleY(.5) rotate(230deg) scale(${big ? 1.6 : 0.4})`, opacity: 0 }], big ? 1250 : 850, 'ease-out');
  const up = { x: at.x, y: at.y - s * 1.9 };
  hold(piece(up, s * 1.5, s * 4.2, `background:radial-gradient(50% 50% at 50% 60%,rgba(255,255,255,.95),${soft(a, 70)} 30%,${soft(b, 30)} 62%,transparent)`), [{ transform: 'scale(.1,.5)', opacity: 0 }, { transform: 'scale(1,1)', opacity: 1, offset: 0.3 }, { transform: 'scale(.55,1.15)', opacity: 0.7, offset: 0.6 }, { transform: 'scale(.05,1.3)', opacity: 0 }], big ? 800 : 620, 'ease-out');
  for (let i = 0; i < (big ? 12 : 8); i++) {
    const w = s * (0.12 + Math.random() * 0.16), dx = (Math.random() - 0.5) * s * 2.1, c = i % 2 ? a : b;
    hold(piece({ x: at.x + dx * 0.5, y: at.y }, w, w, `background:radial-gradient(closest-side,#fff,${c} 35%,transparent)`), [{ transform: 'translateY(0) scale(.4)', opacity: 0 }, { transform: `translate(${dx * 0.3}px,${-s * 0.8}px) scale(1.2)`, opacity: 1, offset: 0.35 }, { transform: `translate(${dx * 0.6}px,${-s * (2 + Math.random() * 1.6)}px) scale(.5)`, opacity: 0 }], 700 + Math.random() * 600, 'ease-out');
  }
}
// Swords that shoot along with whoever crosses the board on one, ms long, with a trail of light behind each.
export function volley(from, to, n, x, ms) {
  const a = point(from, n), b = point(to, n);
  if (!a || !b || !x?.glow) return;
  const s = a.size, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, turn = (Math.atan2(dy, dx) * 180) / Math.PI, [c1, c2] = x.glow.split(' '), sword = x.fly.split(' ')[0];
  hold(piece({ x: a.x, y: a.y }, s * 2.4, s * 2.4, runes(x)), [{ transform: 'scaleY(.5) scale(.3)', opacity: 0 }, { transform: 'scaleY(.5) rotate(60deg) scale(1)', opacity: 0.95, offset: 0.35 }, { transform: 'scaleY(.5) rotate(120deg) scale(1.3)', opacity: 0 }], 800, 'ease-out');
  for (const i of [0, 1, 2, 4, 5, 6]) { // the one in the middle he stands on himself
    const side = (i - 3) * s * 0.42, off = { x: (-dy / l) * side, y: (dx / l) * side - s * 0.7 }, back = Math.abs(i - 3) * s * 0.4, at = { x: a.x + off.x, y: a.y + off.y }, late = 0.12 + Math.abs(i - 3) * 0.035, go = (k) => `translate(${(dx / l) * k}px,${(dy / l) * k}px) rotate(${turn}deg)`;
    const el = piece(at, s * 1.5, s * 0.42, `background:url(${flying(sword)}) no-repeat;background-size:0 0`);
    el.innerHTML = `<i style="left:-90%;top:22%;width:150%;height:56%;border-radius:99px;background:linear-gradient(90deg,transparent,color-mix(in srgb,${i % 2 ? c2 : c1} 75%,transparent) 70%,rgba(255,255,255,.9))"></i><i style="left:36%;top:-130%;width:28%;height:360%;transform:rotate(90deg);background-image:url(${flying(sword)})"></i>`;
    hold(el, [{ transform: `${go(-s * 1.2)} scale(.4)`, opacity: 0 }, { transform: `${go(-back)} scale(1)`, opacity: 1, offset: late }, { transform: `${go(l * 0.5)} scale(1.1)`, opacity: 1, offset: 0.55 }, { transform: `${go(l - back * 0.4)} scale(1)`, opacity: 0.9, offset: 0.86 }, { transform: `${go(l + s * 0.9)} scale(.6)`, opacity: 0 }], Math.max(420, ms * 1.12), 'ease-in-out');
  }
}
// On the board in front of you: the same at a point of it, in squares, of a board n squares wide.
// more: of the dearest ones (wrath.js), where they come from, the number of the event, who, and how to find their picture.
export function stepAt(p, n, x, big, more) {
  if (x?.ways) return tread({ p, n }, x, { big, ...more });
  const flat = x && document.querySelector('.b3-flat');
  if (flat) burst(onScreen(p.x / n, p.y / n), x, (flat.offsetWidth / n) * (n === 15 ? 1.25 : 0.8), big);
}
