// Card animations for Xếp Màu. The server keeps a short event list in view.fx ({seq, k, who, ...});
// each event plays once. Flying cards, bubbles and banners live in a fixed overlay so re-rendering #app
// never cuts them off. While a card is in flight the rendered page is "held" one step behind (old top
// card on the pile, old count on a chip, freshly drawn cards hidden) and caught up when the card lands.
import { cardHTML } from './art.js';
import { nightCls } from './cm-cards.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $app = document.getElementById('app');

let primed = false; // false until the first state after (re)connecting: that one only syncs lastSeq
let lastSeq = 0;
let gen = 0; // bumped on reset so stale timers do nothing
let latest = null; // the view currently rendered
let queueEnd = 0;
let playsPending = 0;
const hold = { top: null, counts: {}, drawsLeft: {}, hide: new Set(), over: 0 };

/* ---------- Public API ---------- */
export function cardFxReset() {
  primed = false;
  clearHolds();
}

// Drop every hold and flying element at once, e.g. when the tab is hidden and timers stop running.
function clearHolds() {
  gen++;
  queueEnd = 0;
  playsPending = 0;
  Object.assign(hold, { top: null, counts: {}, drawsLeft: {}, hide: new Set(), over: 0 });
  document.body.classList.remove('fx-hold-over');
  layer().replaceChildren();
  glowLayer().replaceChildren();
  applyHolds();
}
document.addEventListener('visibilitychange', () => document.hidden && clearHolds());

// Call with the old and new view before rendering the new one; call the returned function after rendering.
export function cardFx(prev, next) {
  latest = next;
  if (!next || !Array.isArray(next.fx)) {
    primed = true;
    lastSeq = 0;
    return null;
  }
  const maxSeq = next.fx.reduce((m, e) => Math.max(m, e.seq), 0);
  if (!primed) {
    primed = true;
    lastSeq = maxSeq;
    return null;
  }
  if (maxSeq < lastSeq) lastSeq = 0; // a new round restarted the counter
  const evs = next.fx.filter((e) => e.seq > lastSeq);
  lastSeq = maxSeq;
  if (!evs.length) return null;
  if (reduced.matches || document.hidden) return clearHolds(), null;

  const me = next.me;
  if (evs.some((e) => e.k === 'deal')) clearHolds(); // a fresh deal: drop holds left from the last round
  const g = gen;
  const prevHand = new Set((prev?.hand || []).map((c) => c.id));
  const newIds = next.hand.filter((c) => !prevHand.has(c.id)).map((c) => c.id);
  const plan = [];
  let under = prev?.top || null;
  for (const e of evs) {
    const x = { ...e };
    if (e.k === 'play') {
      if (e.who === me) x.from = handCardRect(prev, e.card.id); // measured now, before the card leaves the hand
      x.under = under;
      under = e.card;
      x.col = next.color;
      if (!playsPending++ && x.under) hold.top = x.under;
    } else if (e.k === 'draw' || e.k === 'deal') {
      const targets = e.k === 'deal' ? next.ps.map((p, i) => [i, p.n]) : [[e.who, e.n]];
      x.mine = [];
      for (const [who, n] of targets) {
        if (who === me) {
          const ids = e.k === 'deal' ? next.hand.map((c) => c.id) : newIds.splice(0, n);
          ids.forEach((id) => hold.hide.add(id));
          x.mine = ids;
        } else {
          if (hold.counts[who] == null) hold.counts[who] = Math.max(0, next.ps[who].n - n);
          hold.drawsLeft[who] = (hold.drawsLeft[who] || 0) + n;
        }
      }
    } else if (e.k === 'win') {
      hold.over++;
      document.body.classList.add('fx-hold-over');
    }
    plan.push(x);
  }
  return () => {
    applyHolds();
    const now = performance.now();
    let t = Math.max(now, queueEnd);
    if (t - now > 2500) t = now; // too far behind: catch up rather than lag the table
    for (const x of plan) {
      const step = DUR[x.k]?.(x, next) ?? 0;
      later(t - now, g, () => RUN[x.k]?.(x, next, g));
      t += step;
    }
    queueEnd = t;
  };
}

/* ---------- Holding the page one step behind ---------- */
new MutationObserver(() => applyHolds()).observe($app, { childList: true });

function applyHolds() {
  if (!latest?.fx || !$app.querySelector('.cm.playing')) return;
  const nowCard = $app.querySelector('.now .card');
  if (nowCard) {
    const want = hold.top || (nowCard.dataset.fxId ? latest.top : null);
    if (want && nowCard.dataset.fxId !== String(want.id)) {
      nowCard.outerHTML = cardHTML(want, `tabindex="-1" aria-disabled="true" data-fx-id="${want.id}"`, 'lg' + nightCls(want, latest.side));
    }
  }
  latest.ps.forEach((p, i) => setCount(i, hold.counts[i] ?? p.n));
  $app.querySelectorAll('.hand .card[data-i]').forEach((el) => {
    const c = latest.hand[+el.dataset.i];
    el.classList.toggle('fx-hide', !!c && hold.hide.has(c.id));
  });
}

function setCount(i, n) {
  const opp = $app.querySelector(`.opp[data-p="${i}"]`);
  if (!opp) return;
  const cnt = opp.querySelector('.cnt'), fan = opp.querySelector('.fan');
  if (cnt) cnt.textContent = cnt.textContent.replace(/^\d+/, n);
  if (fan && fan.children.length !== Math.min(n, 9)) fan.innerHTML = '<i></i>'.repeat(Math.min(n, 9));
}

/* ---------- Geometry ---------- */
const overlay = (cls) => () => {
  let el = document.querySelector('.' + cls);
  if (!el) {
    el = document.createElement('div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
};
const layer = overlay('fx-layer');
// Painted glows sit in their own layer, screen-blended as a whole so their black background disappears.
const glowLayer = overlay('fx-glow');
const box = (el) => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null;
};
const pileBox = () => box($app.querySelector('.now .card')) || { x: innerWidth / 2 + 60, y: innerHeight * 0.45, w: 96, h: 144 };
const deckBox = () => box($app.querySelector('.deck .back, .deck .dface')) || { x: innerWidth / 2 - 60, y: innerHeight * 0.45, w: 86, h: 129 };
function seatBox(who) {
  if (who === latest?.me) {
    const h = box($app.querySelector('.hand'));
    return h ? { x: h.x, y: h.y + h.h * 0.1, w: 90, h: 135 } : { x: innerWidth / 2, y: innerHeight - 70, w: 90, h: 135 };
  }
  return box($app.querySelector(`.opp[data-p="${who}"] .fan`)) || box($app.querySelector(`.opp[data-p="${who}"]`)) || { x: innerWidth / 2, y: 120, w: 40, h: 30 };
}
const chipBox = (who) => (who === latest?.me ? null : box($app.querySelector(`.opp[data-p="${who}"]`)));
function handCardRect(view, id) {
  const i = view?.hand?.findIndex((c) => c.id === id);
  const el = i >= 0 ? $app.querySelector(`.hand .card[data-i="${i}"]`) : null;
  const b = box(el);
  return b && { ...b, r: parseFloat(el.style.getPropertyValue('--a')) || 0, w: el.offsetWidth, h: el.offsetHeight };
}
function handSlot(id) {
  const i = latest?.hand.findIndex((c) => c.id === id);
  const el = i >= 0 ? $app.querySelector(`.hand .card[data-i="${i}"]`) : null;
  const b = box(el);
  return b && { ...b, r: parseFloat(el.style.getPropertyValue('--a')) || 0, w: el.offsetWidth, h: el.offsetHeight, el };
}

/* ---------- Primitives ---------- */
function later(ms, g, fn) {
  setTimeout(() => g === gen && fn(), Math.max(0, ms));
}

// Moves el (sized like the pile card) from one centre/scale/angle to another.
function fly(el, from, to, { dur = 520, delay = 0, spin = 0, lift = 60, bounce = true, fadeEnd = false } = {}) {
  const P = pileBox();
  Object.assign(el.style, { left: to.x - P.w / 2 + 'px', top: to.y - P.h / 2 + 'px', width: P.w + 'px', height: P.h + 'px' });
  layer().append(el);
  const s0 = from.w / P.w, s1 = to.w / P.w, r0 = from.r || 0, r1 = to.r || 0;
  const dx = from.x - to.x, dy = from.y - to.y;
  const T = (x, y, r, s, o = 1) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`, opacity: o });
  const frames = [
    { ...T(dx, dy, r0, s0), offset: 0, easing: 'cubic-bezier(.3,.6,.4,1)' },
    { ...T(dx * 0.4, dy * 0.4 - lift, (r0 + r1) / 2 + spin, Math.max(s0, s1) * 1.12), offset: 0.45, easing: 'cubic-bezier(.5,0,.7,1)' },
    { ...T(0, 0, r1, s1, fadeEnd ? 0.2 : 1), offset: bounce ? 0.8 : 1 },
  ];
  if (bounce) frames.push({ ...T(0, -s1 * 10, r1, s1 * 1.06), offset: 0.9 }, { ...T(0, 0, r1, s1), offset: 1 });
  el.animate(frames, { duration: dur, delay, fill: 'both' });
  return dur + delay;
}

function faceEl(c) {
  const t = document.createElement('template');
  t.innerHTML = cardHTML(c, 'tabindex="-1"', 'lg fx-card' + nightCls(c, latest?.side));
  return t.content.firstElementChild;
}
function backEl() {
  const el = document.createElement('div');
  el.className = 'fx-card fx-back' + (latest?.side === 'D' ? ' dk' : '');
  return el;
}
function pop(cls, text, at, { dur = 1600, sub = '' } = {}) {
  const el = document.createElement('div');
  el.className = cls;
  el.innerHTML = `<b></b>${sub ? '<small></small>' : ''}`;
  el.firstChild.textContent = text;
  if (sub) el.lastChild.textContent = sub;
  if (at) Object.assign(el.style, { left: at.x + 'px', top: at.y + 'px' });
  layer().append(el);
  setTimeout(() => el.remove(), dur);
  return el;
}

// Painted light effect (fx_<key> in the art manifest). Hidden by CSS unless html.art-fx_<key> is set,
// so without the pictures this adds an invisible element and nothing else.
function art(key, at, size, dur = 900) {
  const el = document.createElement('div');
  el.className = `fx-art fx-art-${key}`;
  Object.assign(el.style, { left: at.x + 'px', top: at.y + 'px', width: size + 'px', height: size + 'px', animationDuration: dur + 'ms' });
  glowLayer().append(el);
  setTimeout(() => el.remove(), dur + 50);
  return el;
}

/* ---------- Events ---------- */
const DUR = {
  deal: (x, v) => dealCount(v) * dealGap(v) + 500,
  play: () => 470,
  draw: (x) => Math.min(x.n || 1, 12) * 150 + 280,
  call: () => 150,
  caught: () => 650,
  challenge: () => 1500,
  win: () => 0,
};
const dealCount = (v) => v.ps.reduce((a, p) => a + p.n, 0);
const dealGap = (v) => Math.min(60, 1600 / Math.max(1, dealCount(v)));

const RUN = {
  deal(x, v, g) {
    const D = deckBox(), gap = dealGap(v), n = v.ps.length;
    const left = v.ps.map((p) => p.n);
    const mine = [...x.mine];
    let k = 0;
    for (let round = 0; left.some((m) => m > 0); round++) {
      for (let j = 0; j < n; j++) {
        const who = (v.me + 1 + j) % n;
        if (left[who]-- <= 0) continue;
        sendBack(D, who, who === v.me ? mine.shift() : null, k++ * gap, g, 420);
      }
    }
  },
  play(x, v, g) {
    const P = pileBox();
    const from = x.from || { ...seatBox(x.who), r: -25 };
    const el = faceEl(x.card);
    hold.top = x.under || hold.top;
    applyHolds();
    const spin = (x.who === v.me ? 1 : -1) * (150 + Math.random() * 60);
    const t = fly(el, from, { x: P.x, y: P.y, w: P.w, r: 0 }, { dur: 560, spin, lift: x.from ? 90 : 30 });
    later(t, g, () => {
      if (--playsPending <= 0) {
        playsPending = 0;
        hold.top = null;
      } else hold.top = x.card;
      applyHolds();
      el.remove();
      landPuff(P);
      if (x.card.c === 'w') ring(x.col);
    });
  },
  draw(x, v, g) {
    const D = deckBox(), n = Math.min(x.n || 1, 12), mine = [...x.mine];
    for (let k = 0; k < n; k++) sendBack(D, x.who, x.who === v.me ? mine.shift() : null, k * 150, g, 440);
    // Cards beyond the visual cap still count.
    for (let k = n; k < (x.n || 0); k++) later(n * 150 + 440, g, () => landOne(x.who, x.who === v.me ? mine.shift() : null));
  },
  call(x) {
    const s = seatBox(x.who);
    pop('fx-bubble', 'Báo 1 lá!', { x: s.x, y: s.y - (x.who === latest.me ? s.h * 0.55 : 26) });
  },
  caught(x) {
    const c = chipBox(x.who);
    if (c) {
      const f = document.createElement('div');
      f.className = 'fx-flash';
      Object.assign(f.style, { left: c.x - c.w / 2 + 'px', top: c.y - c.h / 2 + 'px', width: c.w + 'px', height: c.h + 'px' });
      layer().append(f);
      setTimeout(() => f.remove(), 900);
      art('crack', c, Math.max(c.w, 140) * 1.2, 800);
    } else {
      const f = document.createElement('div');
      f.className = 'fx-vignette';
      layer().append(f);
      setTimeout(() => f.remove(), 900);
      const s = seatBox(x.who);
      art('crack', { x: s.x, y: s.y - s.h * 0.3 }, Math.min(innerWidth, 420), 800);
    }
    const s = seatBox(x.who);
    pop('fx-bubble bad', 'Quên báo! +2', { x: s.x, y: s.y - (x.who === latest.me ? s.h * 0.55 : 26) }, { dur: 1500 });
    if (x.by != null && x.by !== x.who) {
      const b = seatBox(x.by);
      pop('fx-bubble', 'Bắt được!', { x: b.x, y: b.y - (x.by === latest.me ? b.h * 0.55 : 26) }, { dur: 1300 });
    }
  },
  challenge(x, v) {
    const P = pileBox(), name = (i) => (i === v.me ? 'Bạn' : v.ps[i]?.name || '');
    const banner = pop('fx-banner', 'Thách thức!', { x: innerWidth / 2, y: P.y }, { dur: 1750, sub: `${name(x.who)} thách ${name(x.against)} về lá Rút 4` });
    art('clash', { x: innerWidth / 2, y: P.y }, Math.min(innerWidth, 560), 1700);
    setTimeout(() => {
      if (!x.won) art('crack', { x: innerWidth / 2, y: P.y + 20 }, Math.min(innerWidth, 380), 850);
      const st = document.createElement('div');
      st.className = 'fx-stamp ' + (x.won ? 'win' : 'lose');
      st.textContent = x.won ? 'Thành công!' : 'Thất bại!';
      banner.append(st);
    }, 850);
  },
  win(x, v) {
    const s = seatBox(x.who);
    pop('fx-bubble big', x.who === v.me ? 'Bạn hết bài!' : 'Hết bài!', { x: s.x, y: s.y - (x.who === v.me ? s.h * 0.55 : 26) }, { dur: 2200 });
    art('burst', { x: s.x, y: s.y - (x.who === v.me ? s.h * 0.4 : 0) }, Math.min(innerWidth, 520), 2000);
    confetti();
    setTimeout(() => {
      if (--hold.over <= 0) {
        hold.over = 0;
        document.body.classList.remove('fx-hold-over');
      }
    }, 1200);
  },
};

function sendBack(D, who, id, delay, g, dur) {
  const el = backEl();
  let to;
  const slot = id != null ? handSlot(id) : null;
  if (slot) to = slot;
  else if (who === latest.me) to = seatBox(who);
  else {
    const s = seatBox(who);
    to = { x: s.x, y: s.y, w: Math.max(18, s.h * 0.8), r: 8 };
  }
  fly(el, { x: D.x, y: D.y, w: D.w, r: 0 }, to, { dur, delay, spin: who === latest.me ? 0 : 20, lift: 20, bounce: false, fadeEnd: who !== latest.me });
  later(dur + delay, g, () => {
    el.remove();
    landOne(who, id);
  });
}

function landOne(who, id) {
  if (who === latest?.me) {
    if (id == null) return;
    hold.hide.delete(id);
    applyHolds();
    handSlot(id)?.el.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], { duration: 300 });
    return;
  }
  if (hold.counts[who] != null) {
    hold.counts[who]++;
    if (--hold.drawsLeft[who] <= 0 || hold.counts[who] >= latest.ps[who].n) {
      delete hold.counts[who];
      delete hold.drawsLeft[who];
    }
    applyHolds();
    $app.querySelector(`.opp[data-p="${who}"] .cnt`)?.animate([{ transform: 'scale(1.35)', color: 'var(--moon)' }, { transform: 'none' }], { duration: 260 });
  }
}

function landPuff(P) {
  const el = document.createElement('div');
  el.className = 'fx-puff';
  Object.assign(el.style, { left: P.x + 'px', top: P.y + 'px', width: P.w * 1.1 + 'px', height: P.h * 1.1 + 'px' });
  layer().append(el);
  setTimeout(() => el.remove(), 500);
  art('puff', P, P.h * 2, 600);
}

function ring(col) {
  const P = pileBox();
  art('ring ring-' + col, P, Math.max(P.w, P.h) * 2.3, 1500);
  for (let k = 0; k < 3; k++) {
    const el = document.createElement('div');
    el.className = 'fx-ring';
    const d = Math.max(P.w, P.h) * 1.25;
    Object.assign(el.style, { left: P.x + 'px', top: P.y + 'px', width: d + 'px', height: d + 'px', borderColor: `var(--${col})`, animationDelay: k * 260 + 'ms' });
    layer().append(el);
    setTimeout(() => el.remove(), 1100 + k * 260);
  }
}

function confetti() {
  const L = layer(), cols = ['--r', '--y', '--g', '--b', '--moon'];
  for (let k = 0; k < 90; k++) {
    const el = document.createElement('i');
    el.className = 'fx-confetti';
    const x = Math.random() * innerWidth, dur = 1800 + Math.random() * 1400;
    Object.assign(el.style, { left: x + 'px', background: `var(${cols[k % cols.length]})` });
    L.append(el);
    const drift = (Math.random() - 0.5) * 240, rot = (Math.random() - 0.5) * 1080;
    el.animate(
      [{ transform: `translate(0,-20px) rotate(0)` }, { transform: `translate(${drift}px,${innerHeight + 40}px) rotate(${rot}deg)` }],
      { duration: dur, delay: Math.random() * 500, easing: 'cubic-bezier(.25,.5,.5,1)', fill: 'both' },
    );
    setTimeout(() => el.remove(), dur + 600);
  }
}
