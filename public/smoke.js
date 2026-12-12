// The language switch effect: old words come apart into white smoke that curls upward, and the new words
// gather out of it, line by line down the page in about a second.
//
// Everything is drawn on one fixed canvas outside #app, so redrawing the page never cuts it off and it never
// catches a click. The page itself already holds the new words from the first frame; they only fade in. If the
// page is redrawn while the smoke is up (bots keep playing), smokeAgain() picks the fade up where it was.
const STAGGER = 260; // ms from the top of the screen to the bottom
const FADE_OUT = 300; // old ink
const FORM_AT = 210; // when the new ink of the same line starts to show
const FORM = 430;
const TOTAL = 1120;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let run = null; // { t0, kept, canvas, anims }
const rnd = (a, b) => a + Math.random() * (b - a);
const delayAt = (x, y) => STAGGER * Math.min(1, Math.max(0, y / innerHeight)) + 50 * (x / innerWidth);

// Swap the words with swap(), which must change the page at once.
export function smokeSwap(swap) {
  stop();
  if (reduced.matches || document.hidden) return swap();
  const old = textNodes();
  const ink = old.flatMap(wordsOf); // measured before the swap: these nodes are about to go
  swap();
  const now = textNodes();
  // Names and numbers read the same in both languages: they stay put.
  const was = new Set(old.map((n) => n.said)), is = new Set(now.map((n) => n.said));
  const kept = new Set([...was].filter((s) => is.has(s)));
  const gone = ink.filter((w) => !kept.has(w.said));
  const fresh = now.filter((n) => !kept.has(n.said));
  run = { t0: performance.now(), kept, canvas: null, anims: [] };
  form(fresh, 0);
  draw(gone, fresh.flatMap(wordsOf));
}

// After any redraw of the page while the smoke is up.
export function smokeAgain() {
  if (!run) return;
  const at = performance.now() - run.t0;
  if (at < STAGGER + FORM_AT + FORM) form(textNodes().filter((n) => !run.kept.has(n.said)), at);
}

function stop() {
  if (!run) return;
  run.anims.forEach((a) => a.cancel());
  run.canvas?.remove();
  run = null;
}

/* ---------- Reading the page ---------- */
const LETTER = /\p{L}/u;
// Text on screen: { node, el, said, box }. With a dialog open only the dialog counts; the page behind it just swaps.
function textNodes() {
  const root = document.querySelector('.gd-shade') || document.body;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange(), out = [];
  for (let node; (node = walk.nextNode()); ) {
    const said = node.data.trim(), el = node.parentElement;
    if (!LETTER.test(said) || el.closest('script,style,option,textarea,.langs,.toast')) continue;
    range.selectNodeContents(node);
    const box = range.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    out.push({ node, el, said, box });
  }
  return out;
}
function wordsOf({ node, el, said }) {
  const st = getComputedStyle(el), range = document.createRange(), out = [];
  const look = { said, font: `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`, color: rgb(st.color), up: st.textTransform === 'uppercase' };
  for (const w of node.data.matchAll(/\S+/g)) {
    range.setStart(node, w.index);
    range.setEnd(node, w.index + w[0].length);
    const r = range.getBoundingClientRect();
    if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) out.push({ ...look, text: look.up ? w[0].toUpperCase() : w[0], x: r.left, y: r.top, w: r.width, h: r.height });
  }
  return out;
}
const rgb = (c) => (c.match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map(Number);

/* ---------- New words: the page's own text, fading in from white ---------- */
function form(nodes, at) {
  for (const el of new Set(nodes.map((n) => n.el))) {
    const r = el.getBoundingClientRect();
    const a = el.animate([{ color: 'rgba(255,255,255,0)' }, { color: 'rgba(255,255,255,.8)', offset: 0.55 }, {}], { duration: FORM, delay: delayAt(Math.max(0, r.left), Math.max(0, r.top)) + FORM_AT, fill: 'backwards', easing: 'ease-out' });
    a.currentTime = at;
    run.anims.push(a);
  }
}

/* ---------- Smoke ---------- */
// Smoke pictures, made once: cloudy noise, bent by more noise so it folds into curls, fading to nothing at the
// edge. Half are round billows, half are tall thin wisps.
let wisps = null;
function makeWisps() {
  const N = 112, grid = Float32Array.from({ length: 4096 }, Math.random);
  const at = (x, y) => grid[((y & 63) << 6) | (x & 63)];
  const smooth = (q) => q * q * (3 - 2 * q);
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
  const cloud = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
  return [0, 1, 2, 3, 4, 5].map((k) => {
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const x = c.getContext('2d'), img = x.createImageData(N, N), thin = k % 2 ? 2.3 : 1.15, off = k * 11.3;
    for (let py = 0; py < N; py++)
      for (let px = 0; px < N; px++) {
        const u = (px / N) * 2 - 1, v = (py / N) * 2 - 1;
        const bx = cloud(u * 1.6 + off, v * 1.6) - 0.5, by = cloud(u * 1.6, v * 1.6 + off) - 0.5;
        // A wisp also leans from side to side on its way up.
        const d = Math.hypot((u + bx * 0.9 + (k % 2 ? 0.28 * Math.sin(v * 3.4 + off) : 0)) * thin, v + by * 0.5);
        const body = Math.max(0, 1 - d), fold = cloud(u * 2.4 + bx * 3 + off, v * 2.4 + by * 3);
        const i = (py * N + px) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = 255 * Math.min(1, smooth(body) * Math.max(0, fold - 0.3) * 3.2);
      }
    x.putImageData(img, 0, 0);
    return c;
  });
}

function draw(gone, fresh) {
  wisps ||= makeWisps();
  const me = run, scale = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight;
  const canvas = Object.assign(document.createElement('canvas'), { className: 'smoke', width: W * scale, height: H * scale });
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  me.canvas = canvas;
  const g = canvas.getContext('2d');
  const most = W < 700 ? 260 : 520;
  const puffs = [];
  // rise: smoke leaving an old word, going up. Otherwise it drifts in from below and closes on a new word.
  const puff = (w, rise, wide) => {
    const x = w.x + Math.random() * w.w, y = w.y + w.h * rnd(0.3, 0.8), d = delayAt(w.x, w.y), big = Math.min(2, w.h / 24);
    const k = (Math.random() * 6) | 0, wisp = k % 2;
    puffs.push({
      rise, x, y, at: d + (rise ? rnd(0, 190) : FORM_AT - 140 + rnd(0, 170)), life: rise ? rnd(520, 760) : rnd(340, 470),
      up: rise ? rnd(30, 84) * big : rnd(10, 28) * big, sway: rnd(5, 15) * big * (Math.random() < 0.5 ? -1 : 1), phase: rnd(0, 6.28), curl: rnd(2.5, 5),
      size: rnd(13, 21) * big * wide, grow: rise ? rnd(1.1, 2.2) : -0.35, tall: wisp ? rnd(1.3, 1.9) : 1,
      turn: wisp ? rnd(-0.5, 0.5) : rnd(0, 6.28), spin: wisp ? rnd(-0.7, 0.7) : rnd(-1.6, 1.6), a: rise ? rnd(0.5, 0.95) : rnd(0.4, 0.7), img: wisps[k],
    });
  };
  const wanted = (list, per) => list.reduce((n, w) => n + Math.max(1, w.w / per), 0);
  const spread = (list, per, cap, rise) => {
    // A page full of text gets fewer, bigger puffs.
    const keep = Math.min(1, cap / Math.max(1, wanted(list, per))), wide = Math.min(1.9, keep ** -0.5);
    for (const w of list) for (let k = Math.max(1, w.w / per) * keep; k > 0; k--) if (k >= 1 || Math.random() < k) puff(w, rise, wide);
  };
  spread(gone, 13, most * 0.68, true);
  spread(fresh, 24, most * 0.32, false);
  g.textBaseline = 'alphabetic';
  for (const w of gone) {
    g.font = w.font;
    const b = g.measureText(w.text), asc = b.fontBoundingBoxAscent ?? w.h * 0.8, desc = b.fontBoundingBoxDescent ?? w.h * 0.2;
    w.base = w.y + (w.h - asc - desc) / 2 + asc;
    w.at = delayAt(w.x, w.y);
    w.lean = rnd(-5, 5);
  }
  const frame = (now) => {
    if (run !== me) return;
    const at = now - me.t0;
    if (at > TOTAL || document.hidden) return stop();
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, W, H);
    // Old ink: turns white, loosens and lifts.
    for (const w of gone) {
      const q = Math.max(0, (at - w.at) / FADE_OUT);
      if (q >= 1) continue;
      const mix = w.color.map((c) => Math.round(c + (255 - c) * Math.min(1, q * 1.6)));
      g.globalAlpha = (1 - q) ** 1.4;
      g.fillStyle = `rgb(${mix})`;
      if (g.font !== w.font) g.font = w.font;
      g.fillText(w.text, w.x + w.lean * q * q, w.base - 12 * q * q, w.w * (1 + 0.06 * q));
    }
    for (const p of puffs) {
      const q = (at - p.at) / p.life;
      if (q <= 0 || q >= 1) continue;
      const left = p.rise ? q : 1 - q; // how far from the word
      const ease = p.rise ? 1 - (1 - q) ** 1.7 : left * left;
      const x = p.x + Math.sin(p.phase + p.curl * q) * p.sway * left, y = p.y + (p.rise ? -1 : 1) * p.up * ease;
      const s = Math.max(2, p.size * (1 + p.grow * q)), r = p.turn + p.spin * q;
      g.globalAlpha = p.a * (p.rise ? Math.min(1, q * 6) * (1 - q) ** 1.3 : Math.sin(Math.PI * q));
      const cos = Math.cos(r) * scale, sin = Math.sin(r) * scale;
      g.setTransform(cos, sin, -sin, cos, x * scale, y * scale);
      g.drawImage(p.img, -s, -s * p.tall, 2 * s, 2 * s * p.tall);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  setTimeout(() => run === me && stop(), TOTAL + 400); // no frames come while the page is out of sight
}
