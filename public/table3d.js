// A board seen from your chair (Cá Ngựa), with figures that stand up on it, and dice with six sides: Cá Ngựa and Cờ Tỷ Phú.
// How it is made to lean is in table3d.css.
export function init() {
  const css = new URL('./table3d.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
}

// side(n): the game's own drawing of one side, a <b> with data-n.
export const cube = (side, n, attrs = '', style = '') => `<span class="cube" data-n="${n}" ${attrs} style="${style}"><s>${[1, 2, 3, 4, 5, 6].map(side).join('')}</s></span>`;
const LIE = { 1: '', 2: 'rotateY(-90deg)', 3: 'rotateX(-90deg)', 4: 'rotateX(90deg)', 5: 'rotateY(90deg)', 6: 'rotateY(180deg)' };
// A die in the air. u: how much of the throw is over, 0 to 1; it comes to rest with n on top. x: which of the two. far: how
// far off it starts, in its own widths.
export function tumble(el, u, n, x, far = 2.4) {
  if (el.dataset.n !== String(n)) el.dataset.n = n;
  const inner = el.firstElementChild;
  if (u <= 0 || u >= 1) return void (inner.style.transform && (inner.style.transform = ''));
  const left = (1 - u) ** 1.6, turn = left * (x ? -700 : 640), up = Math.abs(Math.sin(u * 8.5)) * left * 1.5;
  inner.style.transform = `translate3d(${(left * far * (x ? 60 : -60)).toFixed(1)}%,${(left * far * 40).toFixed(1)}%,calc(var(--d)*${up.toFixed(3)})) rotateX(${turn.toFixed(1)}deg) rotateY(${(turn * 0.7).toFixed(1)}deg) ${LIE[n]}`;
}

// Where a point of the board (in parts of its width and height) is on the screen now, or null. Worked out, not measured on an
// element put there: that would have the whole page styled anew at every step.
// Where the board lies is asked for at most a few times a second: after anything on the page has moved, every such question has it all
// worked out at once, and the effects ask for hundreds of points in one frame.
let lies = null;
const KEEP = 160; // ms
export function board() { // { flat, w, h, x, y: its middle, at: how it leans }, or null
  const now = performance.now();
  if (lies?.flat.isConnected && now - lies.when < KEEP && now >= lies.when) return lies;
  const flat = document.querySelector('.b3-flat');
  if (!flat) return (lies = null);
  const w = flat.offsetWidth, h = flat.offsetHeight, r = flat.parentElement.getBoundingClientRect(), old = lies?.flat === flat && lies.w === w;
  return (lies = { flat, w, h, x: r.left + flat.offsetLeft + w / 2, y: r.top + flat.offsetTop + h / 2, at: old ? lies.at : new DOMMatrix(getComputedStyle(flat).transform), when: now });
}
globalThis.addEventListener?.('resize', () => (lies = null));
export function onScreen(x, y) {
  const b = board();
  if (!b) return null;
  if (b.at.isIdentity) return { x: b.x + (x - 0.5) * b.w, y: b.y + (y - 0.5) * b.h }; // flat, as in Cờ Tỷ Phú
  const p = b.at.transformPoint(new DOMPoint((x - 0.5) * b.w, (y - 0.5) * b.h));
  return { x: b.x + p.x / p.w, y: b.y + p.y / p.w };
}
// The figure that stands at a covers b (both in squares): b lies behind it, no further than it is tall.
export const covers = (a, b, tall) => Math.abs(a.x - b.x) < 0.85 && b.y < a.y - 0.25 && b.y > a.y - tall;
