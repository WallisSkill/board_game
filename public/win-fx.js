// What fills the screen for a few seconds when somebody wins who has bought it. An effect is a few layers played together
// (cosmetics-list.js), joined by ' + ', each of them one word and what it needs:
//   cannon fall rain rise gale flutter twinkle spiral trail launch comet   <motif> <colours> <how many>
//   burst <motif> <colours> <how many times> <pieces each>                 works <how many fireworks>    bolts <how many>
//   emblem <motif> <colours> <glow>: the big one in the middle, with rays  halo <motif> <colours> <how many>: a ring round it
//   wave <colour> <how many>: rings running outwards                       shake: a flash and a jolt of the whole effect
// Colours: body,shine,lines; several sets with ; between them. Besides the motifs: paper, petal, glow, bubble.
// It lies over everything and takes no clicks.
import { picture, full } from './wear-art.js';

const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const still = matchMedia('(prefers-reduced-motion:reduce)');
const BRIGHT = ['#ff5d5d', '#ffb52e', '#ffe14d', '#5fd68a', '#5ab8ff', '#b98bff', '#ff8fcf'];
let layer = null, done = 0, W = 0, H = 0, few = 1;

const T = (x, y, r = 0, s = 1) => `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) rotate(${r.toFixed(0)}deg) scale(${s})`;
function bit(css, frames, opts) {
  const el = document.createElement('i');
  el.style.cssText = css;
  layer.append(el);
  el.animate(frames, { fill: 'both', ...opts }).onfinish = () => el.remove();
  return el;
}
// How a piece looks: the size it wants, and its background.
function skin(name, sets, cast) {
  const c = pick(sets);
  if (name === 'paper') return (s) => `width:${(s * 0.5).toFixed(0)}px;height:${(s * 0.75).toFixed(0)}px;background:${pick(BRIGHT)};border-radius:2px`;
  if (name === 'petal') return (s) => `width:${s.toFixed(0)}px;height:${(s * 0.75).toFixed(0)}px;border-radius:90% 10% 70% 30%;background:linear-gradient(135deg,#fff0f6,${c[0]})`;
  if (name === 'glow') return () => `width:8px;height:8px;border-radius:50%;background:${c[0]};box-shadow:0 0 12px 5px ${c[0]}88`;
  if (name === 'bubble') return (s) => `width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;border-radius:50%;border:2px solid ${c[0]}aa;background:radial-gradient(circle at 32% 28%,#ffffffcc,${c[0]}33 40%,transparent)`;
  const image = picture([name, ...c], false, cast);
  return (s) => `width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;background:${image} center/contain no-repeat`;
}
const many = (n, f) => { for (let i = 0; i < Math.round(n * few); i++) f(i); };

const PLAY = {
  // Shot up from both corners, then floating down.
  cannon: (look, n) => many(n, (i) => {
    const left = i % 2, x = rnd(0.1, 0.64) * W * (left ? 1 : -1), up = -rnd(0.42, 1) * H, spin = rnd(-900, 900);
    bit(`left:${left ? 0 : 100}%;top:100%;${look()(rnd(16, 28))}`, [{ transform: T(0, 0), easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: T(x, up, spin / 2), offset: 0.32, easing: 'ease-in' }, { transform: T(x * 1.25 + rnd(-40, 40), 70, spin) }], { duration: rnd(2600, 3900), delay: rnd(0, 350) });
  }),
  fall: (look, n) => many(n, () => {
    const s = rnd(15, 32), x = rnd(40, 200) * pick([-1, 1]), r = rnd(0, 360);
    bit(`left:${rnd(0, 100)}%;top:${-s - 10}px;${look()(s)}`, [{ transform: T(0, 0, r), opacity: 0 }, { transform: T(x * 0.5, H * 0.25, r + 90), opacity: 1, offset: 0.25 }, { transform: T(-x * 0.2, H * 0.6, r + 190), opacity: 1, offset: 0.6 }, { transform: T(x * 0.6, H + s * 2, r + 320), opacity: 0.9 }], { duration: rnd(3000, 4800), delay: rnd(0, 1500) });
  }),
  rain: (look, n) => many(n, () => {
    const s = rnd(16, 32), turn = rnd(720, 1800);
    bit(`left:${rnd(0, 100)}%;top:${-s - 10}px;${look()(s)}`, [{ transform: `${T(0, 0)} rotateY(0)`, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: `${T(rnd(-30, 30), H + s * 2)} rotateY(${turn.toFixed(0)}deg)` }], { duration: rnd(1300, 2300), delay: rnd(0, 2000) });
  }),
  rise: (look, n) => many(n, () => {
    const s = rnd(24, 52), x = rnd(20, 90) * pick([-1, 1]);
    bit(`left:${rnd(0, 96)}%;top:100%;${look()(s)}`, [{ transform: T(0, 0, -8), opacity: 0 }, { transform: T(x, -H * 0.3, 8), opacity: 1, offset: 0.3 }, { transform: T(-x * 0.6, -H * 0.7, -8), opacity: 1, offset: 0.7 }, { transform: T(x * 0.5, -H - s * 2, 8), opacity: 0.8 }], { duration: rnd(3000, 4800), delay: rnd(0, 1400), easing: 'ease-in-out' });
  }),
  // A storm from the side.
  gale: (look, n) => many(n, () => {
    const s = rnd(12, 34);
    bit(`left:${rnd(20, 130)}%;top:${rnd(-30, 70)}%;${look()(s)}`, [{ transform: T(0, 0), opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: T(-W * rnd(1, 1.5), H * rnd(0.35, 0.7), rnd(-700, -300)), opacity: 1 }], { duration: rnd(1000, 1900), delay: rnd(0, 2600) });
  }),
  // Across the screen, each on its own wavy way.
  flutter: (look, n) => many(n, () => {
    const s = rnd(26, 54), way = pick([1, -1]), y = rnd(0.05, 0.85) * H, amp = rnd(30, 110), run = W + s * 4;
    const go = [0, 0.2, 0.4, 0.6, 0.8, 1].map((o, i) => ({ transform: `${T(way * run * o, (i % 2 ? -amp : amp * 0.5), way * (i % 2 ? -10 : 12))} scaleX(${way})`, offset: o, easing: 'ease-in-out' }));
    bit(`left:${way > 0 ? -s * 2 : W + s}px;top:${y}px;${look()(s)}`, go, { duration: rnd(2800, 4600), delay: rnd(0, 1500) });
  }),
  twinkle: (look, n) => many(n, () => {
    const s = rnd(14, 34);
    bit(`left:${rnd(2, 96)}%;top:${rnd(4, 92)}%;${look()(s)}`, [{ transform: T(0, 0, 0, 0), opacity: 0 }, { transform: T(0, -6, 40, 1), opacity: 1, offset: 0.4 }, { transform: T(rnd(-20, 20), -20, 90, 0), opacity: 0 }], { duration: rnd(700, 1500), delay: rnd(0, 3000), iterations: 2, easing: 'ease-in-out' });
  }),
  // Out of the middle in a widening spiral.
  spiral: (look, n) => many(n, (i) => {
    const a0 = i * 0.62, far = Math.hypot(W, H) * 0.55, s = rnd(18, 34);
    const go = [0, 0.25, 0.5, 0.75, 1].map((o) => { const a = a0 + o * 4.2, d = far * o ** 1.3; return { transform: T(Math.cos(a) * d, Math.sin(a) * d, o * 540, 0.3 + o), opacity: o === 0 ? 0 : o === 1 ? 0 : 1, offset: o }; });
    bit(`left:50%;top:42%;margin:${-s / 2}px;${look()(s)}`, go, { duration: 2400, delay: i * 42 });
  }),
  // Steps that appear one after the other, from one side to the other.
  trail: (look, n) => many(n, (i) => {
    const k = Math.round(n * few), x = (i + 0.5) / k, y = 0.62 - Math.sin(x * 5) * 0.16 + (i % 2 ? 0.045 : -0.045), s = Math.max(26, Math.min(46, W / 22));
    bit(`left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%;rotate:${(80 + Math.cos(x * 5) * 34).toFixed(0)}deg;${look()(s)}`, [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'scale(1)', offset: 0.08 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 2600, delay: i * 85 });
  }),
  launch: (look, n) => many(n, (i) => {
    const s = rnd(40, 66), x = rnd(0.06, 0.94) * W, at = i * 190;
    bit(`left:${x}px;top:100%;margin-left:${-s / 2}px;${look()(s)}`, [{ transform: T(0, 0, -40), easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: T(rnd(-60, 60), -H - s * 3, -40) }], { duration: rnd(1000, 1500), delay: at });
    for (let j = 0; j < 5; j++) bit(`left:${x - 5}px;top:100%;width:11px;height:11px;border-radius:50%;background:#ffd9a0;box-shadow:0 0 14px 5px #ff8a1f99`, [{ transform: T(0, -H * 0.12 * j, 0, 1), opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: T(rnd(-18, 18), -H * 0.12 * j + 40, 0, 2.4), opacity: 0 }], { duration: 900, delay: at + 200 + j * 130 });
  }),
  comet: (look, n, more) => many(n, (i) => {
    const s = rnd(20, 40), x = rnd(-0.25, 0.85) * W, len = rnd(120, 260), tail = more[0] || '#ffffff', go = Math.max(W, H) * 0.85;
    const path = [{ transform: 'rotate(38deg) translateX(0)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { transform: `rotate(38deg) translateX(${go.toFixed(0)}px)`, opacity: 0 }], t = { duration: rnd(800, 1300), delay: i * 150 + rnd(0, 120), easing: 'cubic-bezier(.4,0,.8,.8)' };
    bit(`left:${x}px;top:${rnd(-0.2, 0.3) * H}px;width:${len}px;height:${(s * 0.36).toFixed(0)}px;transform-origin:100% 50%;border-radius:99px;background:linear-gradient(90deg,transparent,${tail});filter:drop-shadow(0 0 8px ${tail})`, path, t)
      .append(Object.assign(document.createElement('i'), { style: `right:${-s / 2}px;top:50%;margin-top:${-s / 2}px;${look()(s)}` }));
  }),
  burst(look, times, [pieces]) {
    for (let k = 0; k < times; k++) {
      const x = rnd(0.16, 0.84) * W, y = rnd(0.16, 0.66) * H, far = rnd(90, 190) * Math.min(1.4, Math.max(0.8, W / 900));
      many(+pieces, (i) => {
        const a = (i / (pieces * few)) * 2 * Math.PI + rnd(-0.2, 0.2), d = far * rnd(0.55, 1.1), s = rnd(18, 34);
        bit(`left:${x}px;top:${y}px;margin:${-s / 2}px;${look()(s)}`, [{ transform: T(0, 0, 0, 0.2), opacity: 0 }, { opacity: 1, offset: 0.05, easing: 'cubic-bezier(.1,.7,.3,1)' }, { transform: T(Math.cos(a) * d, Math.sin(a) * d, rnd(-200, 200)), opacity: 1, offset: 0.55, easing: 'ease-in' }, { transform: T(Math.cos(a) * d * 1.1, Math.sin(a) * d + 120, rnd(-400, 400), 0.5), opacity: 0 }], { duration: 1700, delay: 200 + k * 480 });
      });
    }
  },
  works(n) {
    const sparks = Math.round((n > 8 ? 18 : 24) * few);
    for (let k = 0; k < n; k++) {
      const x = rnd(0.1, 0.9) * W, y = rnd(0.1, 0.52) * H, at = k * (n > 8 ? 330 : 420) + rnd(0, 120), color = pick(BRIGHT), far = rnd(80, 160) * Math.min(1.3, Math.max(0.75, W / 900));
      bit(`left:${x}px;top:100%;width:4px;height:22px;border-radius:4px;background:linear-gradient(#fff,${color},transparent)`, [{ transform: T(0, 0), opacity: 1 }, { transform: T(0, y - H), opacity: 0.4 }], { duration: 520, delay: at, easing: 'cubic-bezier(.2,.6,.4,1)' });
      for (let i = 0; i < sparks; i++) {
        const a = (i / sparks) * 2 * Math.PI, d = far * (i % 2 ? 1 : 0.6), tint = i % 3 ? color : '#fff';
        bit(`left:${x}px;top:${y}px;width:7px;height:7px;margin:-3px;border-radius:50%;background:${tint};box-shadow:0 0 10px 2px ${color}`,
          [{ transform: T(0, 0, 0, 0.4), opacity: 0 }, { transform: T(0, 0, 0, 1.2), opacity: 1, offset: 0.01, easing: 'cubic-bezier(.1,.7,.3,1)' }, { transform: T(Math.cos(a) * d, Math.sin(a) * d), opacity: 1, offset: 0.55 }, { transform: T(Math.cos(a) * d * 1.08, Math.sin(a) * d + 46, 0, 0.2), opacity: 0 }], { duration: 1350, delay: at + 500 });
      }
    }
  },
  bolts(n) {
    for (let k = 0; k < n; k++) {
      const at = [0, 380, 900, 1500, 2100][k % 5], x = rnd(0.12, 0.88) * W, pts = [];
      for (let i = 0; i <= 9; i++) pts.push(`${(i && i < 9 ? rnd(-46, 46) : 0).toFixed(0)},${((i * H * 0.82) / 9).toFixed(0)}`);
      const mid = pts[4].split(',').map(Number), side = `${pts[4]} ${mid[0] + rnd(30, 60)},${mid[1] + 50} ${mid[0] + rnd(50, 110)},${mid[1] + 130}`;
      const line = (p, c, sw) => `<polyline points="${p}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      // One soft glow of the whole sky with each bolt, never a hard blink.
      bit('inset:0;background:radial-gradient(ellipse at 50% 0,rgba(190,205,255,.5),rgba(80,90,200,.1) 70%)', [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 700, delay: at });
      bit(`left:${x}px;top:0;width:1px;height:${H}px;filter:drop-shadow(0 0 12px #8fa8ff)`, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.6, offset: 0.4 }, { opacity: 0 }], { duration: 760, delay: at }).innerHTML = `<svg width="1" height="${H}" style="overflow:visible">${line(pts.join(' '), '#a9bcff', 9)}${line(side, '#a9bcff', 5)}${line(pts.join(' '), '#fff', 3.5)}${line(side, '#fff', 2)}</svg>`;
    }
  },
  // The big one: light turning behind it, then the thing itself comes down, stays, and goes up in light.
  emblem(look, n, more, c) {
    const s = Math.min(W * 0.56, H * 0.46, 360), glow = more.at(-1) || c[0], at = `left:50%;top:40%;margin:${-s / 2}px 0 0 ${-s / 2}px;`, wide = s * 2.6;
    const hold = { duration: 3600, delay: 150 };
    bit(`left:50%;top:40%;width:${wide}px;height:${wide}px;margin:${-wide / 2}px 0 0 ${-wide / 2}px;border-radius:50%;background:repeating-conic-gradient(${glow}77 0 7deg,transparent 7deg 22.5deg);-webkit-mask:radial-gradient(closest-side,#000 10%,transparent);mask:radial-gradient(closest-side,#000 10%,transparent)`, [{ transform: T(0, 0, 0, 0.2), opacity: 0 }, { transform: T(0, 0, 30, 1), opacity: 1, offset: 0.16 }, { transform: T(0, 0, 130, 1.05), opacity: 1, offset: 0.82 }, { transform: T(0, 0, 160, 1.5), opacity: 0 }], hold);
    bit(`${at}width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(closest-side,${glow}cc,${glow}33 60%,transparent)`, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.2 }, { opacity: 0.8, transform: 'scale(1.3)', offset: 0.5 }, { opacity: 1, transform: 'scale(1.5)', offset: 0.8 }, { opacity: 0, transform: 'scale(2.4)' }], hold);
    bit(`${at}${look()(s)};filter:drop-shadow(0 0 ${(s / 14).toFixed(0)}px ${glow}) drop-shadow(0 8px 10px rgba(0,0,0,.6))`, [{ transform: T(0, -H * 0.7, -14, 1.5), opacity: 0, easing: 'cubic-bezier(.3,0,.8,.6)' }, { transform: T(0, 0, 0, 1), opacity: 1, offset: 0.16, easing: 'ease-out' }, { transform: T(0, -s * 0.09, 3, 1.04), offset: 0.23 }, { transform: T(0, 0, 0, 1), offset: 0.3, easing: 'ease-in-out' }, { transform: T(0, -s * 0.04, -2, 1.05), offset: 0.56, easing: 'ease-in-out' }, { transform: T(0, 0, 0, 1), opacity: 1, offset: 0.82 }, { transform: T(0, -s * 0.3, 0, 1.5), opacity: 0 }], hold);
  },
  halo(look, n) {
    const far = Math.min(W * 0.4, H * 0.36, 300), s = Math.max(30, far * 0.32);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360 - 90;
      bit(`left:50%;top:40%;margin:${-s / 2}px;${look()(s)}`, [{ transform: `rotate(${a}deg) translateX(0) rotate(90deg) scale(0)`, opacity: 0 }, { transform: `rotate(${a + 40}deg) translateX(${far}px) rotate(90deg) scale(1)`, opacity: 1, offset: 0.25 }, { transform: `rotate(${a + 170}deg) translateX(${far}px) rotate(90deg) scale(1)`, opacity: 1, offset: 0.8 }, { transform: `rotate(${a + 230}deg) translateX(${far * 2.6}px) rotate(90deg) scale(.6)`, opacity: 0 }], { duration: 3500, delay: 450 + i * 18, easing: 'ease-in-out' });
    }
  },
  wave(look, n, more, c) {
    const d = Math.max(W, H) * 1.1;
    for (let i = 0; i < n; i++) bit(`left:50%;top:40%;width:${d}px;height:${d}px;margin:${-d / 2}px;border-radius:50%;box-shadow:inset 0 0 0 ${i % 2 ? 5 : 12}px ${c[0]}aa,inset 0 0 60px ${c[0]}66`, [{ transform: 'scale(.04)', opacity: 0 }, { opacity: 0.9, offset: 0.1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 1500, delay: 600 + i * 420, easing: 'cubic-bezier(.2,.6,.4,1)' });
  },
  shake() {
    layer.animate([0, -12, 10, -8, 6, -3, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? 7 : -5}px)` })), { duration: 520, delay: 620 });
    bit('inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(255,244,214,.75),rgba(255,170,60,.12) 75%)', [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 800, delay: 560 });
  },
};

// 'fall snow #fff,#eee 30' -> what to play. Throws on anything it does not know, for the tests.
export function layers(art) {
  return art.split(' + ').map((part) => {
    const [kind, ...rest] = part.split(' ');
    if (!PLAY[kind]) throw new Error(part);
    if (['works', 'bolts'].includes(kind)) return () => PLAY[kind](+rest[0]);
    if (kind === 'shake') return PLAY.shake;
    const name = kind === 'wave' ? 'glow' : rest.shift(), sets = rest[0]?.startsWith('#') ? rest.shift().split(';').map((s) => s.split(',').map(full)) : [['#ffffff']];
    if (!['paper', 'petal', 'glow', 'bubble'].includes(name)) picture([name, ...sets[0]]);
    // A number says how many; emblem has none, and comet names the colour of its tail before it.
    const i = rest.findIndex((x) => !x.startsWith('#')), n = i < 0 ? 1 : +rest.splice(i, 1)[0];
    if (!(n > 0)) throw new Error(part);
    return () => PLAY[kind](() => skin(name, sets, kind === 'emblem' || kind === 'halo'), n, rest, sets[0]);
  });
}

export function celebrate(x) {
  if (!x?.art || still.matches || document.hidden) return;
  layer?.remove();
  clearTimeout(done);
  layer = Object.assign(document.createElement('div'), { id: 'win-fx' });
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  W = innerWidth;
  H = innerHeight;
  few = W < 700 || H < 500 ? 0.65 : 1; // a small screen is as full with less
  for (const play of layers(x.art)) play();
  done = setTimeout(() => { layer.remove(); layer = null; }, 8000);
}
