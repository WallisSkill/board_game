// What flies up where somebody sets foot on the board (cosmetics-list.js, STEPS), and round a building that has just been built.
// A layer of its own on <body>, because every push redraws #app; only transform and opacity move. The pieces live in a shadow
// root: the page has rules like body:has(.playing), and every piece added in the open would have all of it styled anew.
import { picture, full } from './wear-art.js';
import { onScreen } from './table3d.js';

const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const MANY = [0, 4, 5, 7, 9, 12], MOST = 70; // pieces by level; as many in the air as a small phone can take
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
const partsOf = (x) => { const [names, colors, glow] = x.art.split('|'); return { pics: names.split(' ').map((n) => picture([n, ...colors.split(' ')])), glow: glow ? full(glow) : null }; };
// at: { x, y } on the screen. size: how wide a square is there. big: they have arrived, and there is more of it.
export function burst(at, x, size, big = false) {
  if (!at || !x || reduced.matches || document.hidden) return;
  const box = layer(), { pics, glow } = partsOf(x), n = Math.round(MANY[x.level] * (big ? 1.5 : 0.7));
  const go = (el, frames, ms) => { box.append(el); el.animate(frames, { duration: ms, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'both' }).finished.then(() => el.remove(), () => el.remove()); };
  const put = (w) => { const el = document.createElement('i'); el.style.cssText = `left:${at.x}px;top:${at.y}px;width:${w}px;height:${w}px;margin:${-w / 2}px 0 0 ${-w / 2}px`; return el; };
  if (glow && big) {
    const el = put(size * 2.4);
    el.className = 'ring';
    el.style.setProperty('--gl', glow);
    go(el, [{ transform: 'scaleY(.55) scale(.2)', opacity: 1 }, { transform: 'scaleY(.55) scale(1)', opacity: 0 }], 650);
  }
  for (let i = 0; i < n && box.childElementCount < MOST; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random(), far = size * (0.35 + Math.random() * (big ? 0.95 : 0.5)), up = size * (0.25 + Math.random() * (big ? 1.3 : 0.6)), turn = (Math.random() - 0.5) * 320;
    const el = put(size * (0.2 + Math.random() * 0.16 + x.level * 0.025)), dx = Math.cos(a) * far, dy = Math.sin(a) * far * 0.5;
    el.style.backgroundImage = pics[i % pics.length];
    go(el, [{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: `translate(${dx * 0.7}px,${dy - up}px) rotate(${turn * 0.6}deg) scale(1)`, opacity: 1, offset: 0.35 }, { transform: `translate(${dx}px,${dy + size * 0.1}px) rotate(${turn}deg) scale(.7)`, opacity: 0 }], 620 + Math.random() * 420);
  }
}
// On the board in front of you: the same at a point of it, in squares, of a board n squares wide.
export function stepAt(p, n, x, big) {
  const flat = x && document.querySelector('.b3-flat');
  if (flat) burst(onScreen(p.x / n, p.y / n), x, (flat.offsetWidth / n) * (n > 12 ? 1.25 : 0.8), big);
}
