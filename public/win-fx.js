// What fills the screen for a few seconds when somebody wins who has bought it (cosmetics.js, fx:…). It lies over
// everything and takes no clicks.
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const still = matchMedia('(prefers-reduced-motion:reduce)');
let layer = null, done = 0;

function bit(css, frames, opts, html = '') {
  const el = document.createElement('i');
  el.style.cssText = css;
  el.innerHTML = html;
  layer.append(el);
  el.animate(frames, { fill: 'both', ...opts }).onfinish = () => el.remove();
}
const T = (x, y, r = 0, s = 1) => `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) rotate(${r.toFixed(0)}deg) scale(${s})`;
const BRIGHT = ['#ff5d5d', '#ffb52e', '#ffe14d', '#5fd68a', '#5ab8ff', '#b98bff', '#ff8fcf'];

const SHOW = {
  // Paper shot up from both corners, then floating down.
  'hoa-giay'(w, h) {
    for (let i = 0; i < 110; i++) {
      const left = i % 2, x = rnd(0.12, 0.62) * w * (left ? 1 : -1), up = -rnd(0.45, 1) * h, spin = rnd(-900, 900);
      bit(`left:${left ? 0 : 100}%;top:100%;width:${rnd(7, 12)}px;height:${rnd(10, 18)}px;background:${pick(BRIGHT)};border-radius:2px`,
        [{ transform: T(0, 0), easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: T(x, up, spin / 2), offset: 0.32, easing: 'ease-in' }, { transform: T(x * 1.25 + rnd(-40, 40), 60, spin) }], { duration: rnd(2600, 3800), delay: rnd(0, 300) });
    }
  },
  'mua-vang'(w, h) {
    for (let i = 0; i < 64; i++) {
      const s = rnd(16, 34);
      bit(`left:${rnd(0, 100)}%;top:${-s - 10}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b8,#f7c948 45%,#b9770a);box-shadow:inset 0 0 0 2px #c98d12`,
        [{ transform: `${T(0, 0)} rotateY(0)`, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: `${T(rnd(-30, 30), h + s * 2)} rotateY(${rnd(720, 1800)}deg)` }], { duration: rnd(1300, 2300), delay: rnd(0, 1700) });
    }
  },
  'canh-hoa'(w, h) {
    for (let i = 0; i < 56; i++) {
      const s = rnd(12, 22), x = rnd(60, 260);
      bit(`left:${rnd(-15, 95)}%;top:-30px;width:${s}px;height:${s * 0.78}px;border-radius:90% 10% 70% 30%;background:linear-gradient(135deg,#fff0f6,${pick(['#ff9cc2', '#ffb7d2', '#f77fb0'])})`,
        [{ transform: T(0, 0, rnd(0, 90)), opacity: 0 }, { transform: T(x * 0.2 + 30, h * 0.3, 200), opacity: 1, offset: 0.3 }, { transform: T(x * 0.8 - 40, h * 0.65, 330), opacity: 1, offset: 0.65 }, { transform: T(x, h + 50, rnd(400, 700)), opacity: 0.9 }], { duration: rnd(3000, 4600), delay: rnd(0, 1200), easing: 'linear' });
    }
  },
  'phao-hoa'(w, h) {
    for (let k = 0; k < 7; k++) {
      const x = rnd(0.14, 0.86) * w, y = rnd(0.14, 0.5) * h, at = k * 420 + rnd(0, 120), color = pick(BRIGHT), far = rnd(80, 150) * Math.min(1.3, Math.max(0.75, w / 900));
      bit(`left:${x}px;top:100%;width:4px;height:22px;border-radius:4px;background:linear-gradient(#fff,${color},transparent)`, [{ transform: T(0, 0), opacity: 1 }, { transform: T(0, y - h), opacity: 0.4 }], { duration: 520, delay: at, easing: 'cubic-bezier(.2,.6,.4,1)' });
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 2 * Math.PI, d = far * (i % 2 ? 1 : 0.6), tint = i % 3 ? color : '#fff';
        bit(`left:${x}px;top:${y}px;width:7px;height:7px;margin:-3px;border-radius:50%;background:${tint};box-shadow:0 0 10px 2px ${color}`,
          [{ transform: T(0, 0, 0, 0.4), opacity: 0, offset: 0 }, { transform: T(0, 0, 0, 1.2), opacity: 1, offset: 0.01, easing: 'cubic-bezier(.1,.7,.3,1)' }, { transform: T(Math.cos(a) * d, Math.sin(a) * d), opacity: 1, offset: 0.55 }, { transform: T(Math.cos(a) * d * 1.08, Math.sin(a) * d + 46, 0, 0.2), opacity: 0 }], { duration: 1350, delay: at + 500 });
      }
    }
  },
  'sam-set'(w, h) {
    for (let k = 0; k < 4; k++) {
      const at = [0, 380, 900, 1500][k], x = rnd(0.12, 0.88) * w, n = 9, pts = [];
      for (let i = 0; i <= n; i++) pts.push(`${(i && i < n ? rnd(-46, 46) : 0).toFixed(0)},${((i * h * 0.82) / n).toFixed(0)}`);
      const mid = pts[4].split(',').map(Number), side = `${pts[4]} ${mid[0] + rnd(30, 60)},${mid[1] + 50} ${mid[0] + rnd(50, 110)},${mid[1] + 130}`;
      const line = (p, c, sw) => `<polyline points="${p}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      // One soft flash for the whole sky with each bolt, never a hard blink.
      bit('inset:0;background:radial-gradient(ellipse at 50% 0,rgba(190,205,255,.55),rgba(80,90,200,.12) 70%)', [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], { duration: 620, delay: at });
      bit(`left:${x}px;top:0;width:1px;height:${h}px;filter:drop-shadow(0 0 12px #8fa8ff)`, [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 0.35, offset: 0.3 }, { opacity: 1, offset: 0.42 }, { opacity: 0 }], { duration: 720, delay: at },
        `<svg width="1" height="${h}" style="overflow:visible">${line(pts.join(' '), '#a9bcff', 9)}${line(side, '#a9bcff', 5)}${line(pts.join(' '), '#fff', 3.5)}${line(side, '#fff', 2)}</svg>`);
      for (let i = 0; i < 9; i++) {
        const a = rnd(Math.PI, 2 * Math.PI), d = rnd(40, 130);
        bit(`left:${x}px;top:${h * 0.82}px;width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:0 0 8px 2px #8fa8ff`, [{ transform: T(0, 0), opacity: 0 }, { transform: T(0, 0), opacity: 1, offset: 0.05 }, { transform: T(Math.cos(a) * d, Math.sin(a) * d + 30, 0, 0.3), opacity: 0 }], { duration: 800, delay: at + 60, easing: 'cubic-bezier(.1,.6,.5,1)' });
      }
    }
  },
};
export const LOOKS = Object.keys(SHOW); // for the tests

export function celebrate(look) {
  if (!SHOW[look] || still.matches || document.hidden) return;
  layer?.remove();
  clearTimeout(done);
  layer = Object.assign(document.createElement('div'), { id: 'win-fx' });
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  SHOW[look](innerWidth, innerHeight);
  done = setTimeout(() => { layer.remove(); layer = null; }, 6500);
}
