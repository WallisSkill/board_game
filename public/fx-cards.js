// Card animations for UNO. The server keeps a short event list in view.fx ({seq, k, who, ...});
// each event plays once. Flying cards, bubbles and banners live in a fixed overlay so re-rendering #app
// never cuts them off. While a card is in flight the rendered page is "held" one step behind (old top
// card on the pile, old count on a chip, freshly drawn cards hidden) and caught up when the card lands.
import { cardHTML } from './art.js';
import { t } from './i18n.js';
import { nightCls, CN } from './cm-cards.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $app = document.getElementById('app');

let primed = false; // false until the first state after (re)connecting: that one only syncs lastSeq
let lastSeq = 0;
let gen = 0; // bumped on reset so stale timers do nothing
let latest = null; // the view currently rendered
let queueEnd = 0;
let playsPending = 0;
// moves: opponents waiting for a swapped/passed hand; out: players whose knock-out has not been shown yet.
const noHolds = () => ({ top: null, counts: {}, drawsLeft: {}, hide: new Set(), over: 0, moves: {}, out: new Set() });
const hold = noHolds();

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
  Object.assign(hold, noHolds());
  document.querySelectorAll('.fx-snap').forEach((el) => el.remove());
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
  preload(next);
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
  const flips = evs.some((e) => e.k === 'flip');
  // Events that change the whole table keep a copy of the old table on screen until they run.
  const bigEv = evs.find((e) => e.k === 'flip' || e.k === 'swap' || e.k === 'pass');
  const snap = bigEv && prev ? snapshot(prev, evs.find((e) => e.k === 'play' && e.who === me)?.card.id) : null;
  const newHand = evs.some((e) => (e.k === 'swap' && (e.who === me || e.with === me)) || (e.k === 'pass' && !prev?.ps[me]?.out));
  const cur = (prev?.ps || next.ps).map((p) => p.n); // hand sizes as the events go by
  let paint = null; // colours of the last card played: one for a coloured card, all four for a wild
  let dir = prev?.dir ?? next.dir, owed = prev?.pending?.n || 0; // turn direction and cards to draw, as the events go by
  const lastPlay = evs.findLast((e) => e.k === 'play');
  let under = prev?.top ? { ...prev.top, side: prev.side } : null;
  for (const e of evs) {
    const x = { ...e };
    if (e === bigEv) x.snap = snap;
    if (e.k === 'play') paint = e.card.c === 'w' ? [...((flips ? prev : next)?.cols || 'rygb')] : [e.card.c];
    x.paint = paint;
    if (e.k === 'play') {
      if (e.who === me) x.from = handCardRect(prev, e.card.id); // measured now, before the card leaves the hand
      x.card = { ...e.card, side: flips ? prev?.side : next.side };
      x.under = under;
      under = x.card;
      x.more = evs.some((f) => MODE_EVENTS.includes(f.k));
      cur[e.who]--;
      const v = e.card.v, dbl = evs.find((f) => f.k === 'x2' && f.who === e.who && f.seq > e.seq), n = dbl ? dbl.n : DRAWS[v] || 0;
      if (v === 'rev' || REV.includes(v)) dir = -dir;
      if (n) owed += n;
      x.dir = dir;
      x.n = n;
      x.owed = owed;
      x.hit = nextSeat(prev || next, e.who, dir);
      x.duel = (prev || next).ps.filter((p) => !p.out).length === 2; // with two players a reverse skips the other one
      if (e === lastPlay) x.col = next.color;
      if (!playsPending++ && x.under) hold.top = x.under;
    } else if (e.k === 'draw' || e.k === 'deal') {
      const targets = e.k === 'deal' ? next.ps.map((p, i) => [i, p.n]) : [[e.who, e.n]];
      x.mine = [];
      for (const [who, n] of targets) {
        if (who === me) {
          const ids = e.k === 'deal' ? next.hand.map((c) => c.id) : newHand ? [] : newIds.splice(0, n);
          ids.forEach((id) => hold.hide.add(id));
          x.mine = ids;
        } else {
          if (hold.counts[who] == null) hold.counts[who] = e.k === 'deal' ? 0 : cur[who];
          hold.drawsLeft[who] = (hold.drawsLeft[who] || 0) + n;
        }
        if (e.k === 'draw') cur[who] += n, (owed = 0);
      }
    } else if (e.k === 'swap' || e.k === 'pass') {
      const seats = next.ps.map((p, i) => i).filter((i) => !prev?.ps[i]?.out);
      x.sizes = [...cur];
      x.routes = e.k === 'swap' ? [[e.who, e.with], [e.with, e.who]] : seats.map((s, i) => [s, seats[(i + (e.dir < 0 ? -1 : 1) + seats.length) % seats.length]]);
      x.old = prev && newHand ? prev.hand.map((c) => ({ card: { ...c, side: prev.side }, at: handCardRect(prev, c.id) })).filter((o) => o.at && !evs.some((f) => f.k === 'play' && f.card.id === o.card.id)) : [];
      x.mine = newHand ? next.hand.map((c) => c.id) : [];
      x.mine.forEach((id) => hold.hide.add(id));
      for (const [from, to] of x.routes) {
        cur[to] = x.sizes[from];
        if (to === me) continue;
        hold.counts[to] ??= x.sizes[to];
        hold.moves[to] = (hold.moves[to] || 0) + 1;
      }
    } else if (e.k === 'dump') {
      if (e.who === me) x.src = e.cards.map((c) => handCardRect(prev, c.id));
      cur[e.who] -= e.n;
    } else if (e.k === 'mercy') {
      cur[e.who] = e.got;
    } else if (e.k === 'out') {
      hold.out.add(e.who);
      if (e.who !== me) hold.counts[e.who] ??= cur[e.who];
      cur[e.who] = 0;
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
    if (t - now > 1600) t = now; // too far behind: catch up rather than lag the table
    for (const x of plan) {
      const step = DUR[x.k]?.(x, next) ?? 0;
      // Your own dumped cards are picked up at once and wait in place for their turn to fly.
      const wait = x.src ? t - now : 0;
      later(t - now - wait, g, () => RUN[x.k]?.(x, next, g, wait));
      t += step;
    }
    queueEnd = t;
  };
}

const DRAWS = { '+1': 1, '+2': 2, 'w+2': 2, '+4': 4, 'r+4': 4, '+5': 5, '+6': 6, '+10': 10, 'r+8': 8 };
const REV = ['r+4', 'r+8'];
const SPECIAL = new Set(['skip', 'rev', 'wild', ...Object.keys(DRAWS)]);
// The next player still in the game, going round in direction d.
function nextSeat(v, from, d) {
  const n = v.ps.length;
  for (let k = 1; k < n; k++) {
    const i = (((from + d * k) % n) + n) % n;
    if (!v.ps[i].out) return i;
  }
  return from;
}

/* ---------- Pictures ---------- */
// Fetch the painted effects when a game starts: they are short, so loading on first use would miss them.
const asked = new Set();
function preload(v) {
  const keys = ['burst', 'crack', 'clash', 'ring_r', 'ring_y', 'ring_g', 'ring_b', 'skipAll', 'splash'];
  if (v.o?.flip) keys.push('flip', 'roulette-dk');
  if (v.o?.nomercy) keys.push('swap', 'pass', 'dump', 'roulette', 'out');
  if (v.o?.plus) keys.push('burst', 'splash');
  if (v.o?.chaos) keys.push('chaos');
  for (const k of keys) {
    if (asked.has(k) || reduced.matches) continue;
    const url = getComputedStyle(document.documentElement).getPropertyValue('--art-fx_' + k).match(/url\(["']?(.+?)["']?\)/)?.[1];
    if (!url) continue;
    asked.add(k);
    new Image().src = url;
  }
}

/* ---------- Holding the page one step behind ---------- */
// A still copy of the table, shown above the freshly rendered one until a flip, swap or pass plays.
function snapshot(view, playedId) {
  const sec = $app.querySelector('.cm.playing');
  if (!sec) return null;
  const r = sec.getBoundingClientRect(), el = sec.cloneNode(true), wrap = document.createElement('div');
  el.querySelectorAll('.shade').forEach((d) => d.remove());
  const i = playedId == null ? -1 : view.hand.findIndex((c) => c.id === playedId);
  if (i >= 0) el.querySelector(`.hand .card[data-i="${i}"]`)?.style.setProperty('visibility', 'hidden');
  Object.assign(el.style, { position: 'absolute', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  wrap.className = 'fx-snap';
  wrap.inert = true;
  wrap.setAttribute('aria-hidden', 'true');
  wrap.append(el);
  document.body.append(wrap);
  return wrap;
}
new MutationObserver(() => applyHolds()).observe($app, { childList: true });

function applyHolds() {
  if (!latest?.fx || !$app.querySelector('.cm.playing')) return;
  const nowCard = $app.querySelector('.now .card');
  if (nowCard) {
    const want = hold.top || (nowCard.dataset.fxId ? latest.top : null);
    if (want && nowCard.dataset.fxId !== String(want.id)) {
      nowCard.outerHTML = cardHTML(want, `tabindex="-1" aria-disabled="true" data-fx-id="${want.id}"`, 'lg' + nightCls(want, want.side ?? latest.side));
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
  const cnt = opp.querySelector('.cnt'), fan = opp.querySelector('.fan'), falling = hold.out.has(i);
  opp.classList.toggle('fx-hold-out', falling);
  if (cnt) cnt.textContent = latest.ps[i].out ? (falling ? t`${n} lá` : '') : cnt.textContent.replace(/^\d+/, n);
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
  return box($app.querySelector(`.opp[data-p="${who}"] :is(.fan, .backs)`)) || box($app.querySelector(`.opp[data-p="${who}"]`)) || { x: innerWidth / 2, y: 120, w: 40, h: 30 };
}
// Where a small card heading for this player ends up.
function seatSpot(who) {
  const s = seatBox(who);
  return who === latest?.me ? s : { x: s.x, y: s.y, w: Math.min(28, Math.max(18, s.h * 0.8)), r: 8 };
}
const above = (who) => {
  const s = seatBox(who);
  return { x: s.x, y: s.y - (who === latest?.me ? s.h * 0.55 : 26) };
};
const nameOf = (v, i) => (i === v.me ? t('Bạn') : v.ps[i]?.name || '');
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
  t.innerHTML = cardHTML(c, 'tabindex="-1"', 'lg fx-card' + nightCls(c, c.side ?? latest?.side));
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
// With `paint` (a list of colour keys) the picture is recoloured: its light and shade stay, its hues do not.
function art(key, at, size, dur = 900, paint = null) {
  const el = document.createElement('div');
  el.className = `fx-art fx-art-${key}`;
  Object.assign(el.style, { left: at.x + 'px', top: at.y + 'px', width: size + 'px', height: size + 'px', animationDuration: dur + 'ms' });
  if (paint) {
    const pic = `var(--art-fx_${key === 'ring ring-all' ? 'ring_b' : key})`, at4 = (c, k) => `var(--${c}) ${k * 25}% ${k * 25 + 19}%`;
    const fill = paint.length > 1 ? `conic-gradient(${paint.map(at4).join(',')},var(--${paint[0]}))` : `linear-gradient(var(--${paint[0]}),var(--${paint[0]}))`;
    Object.assign(el.style, { backgroundImage: `${pic},${fill}`, backgroundBlendMode: 'luminosity', webkitMask: `${pic} center/contain no-repeat` });
  }
  glowLayer().append(el);
  setTimeout(() => el.remove(), dur + 50);
  return el;
}

/* ---------- Events ---------- */
const MODE_EVENTS = ['flip', 'swap', 'pass', 'dump', 'skipAll', 'roulette', 'out', 'again', 'reveal', 'flood', 'mercy', 'x2'];
const drawGap = (x) => Math.min(150, 1000 / Math.max(1, Math.min(x.n || 1, 12)));
const DUR = {
  deal: (x, v) => dealCount(v) * dealGap(v) + 500,
  play: (x) => (SPECIAL.has(x.card.v) ? 1000 : x.more ? 620 : 470),
  draw: (x) => Math.min(x.n || 1, 12) * drawGap(x) + 280,
  call: () => 150,
  caught: () => 650,
  challenge: () => 1500,
  win: () => 0,
  flip: () => 900,
  swap: () => 1000,
  pass: () => 1050,
  dump: (x) => Math.min(x.n, 10) * 60 + 420,
  skipAll: () => 600,
  roulette: () => 1050,
  out: () => 700,
  again: () => 500,
  reveal: (x) => 900 + Math.min(x.cards.length, 12) * 50,
  flood: () => 900,
  mercy: () => 900,
  x2: () => 450,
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
      document.querySelectorAll('.fx-snap .now .card').forEach((c) => (c.outerHTML = cardHTML(x.card, '', 'lg' + nightCls(x.card, x.card.side))));
      landGlow(P, x.paint);
      if (SPECIAL.has(x.card.v)) special(x, v, P, g);
    });
  },
  draw(x, v, g) {
    const D = deckBox(), n = Math.min(x.n || 1, 12), gap = drawGap(x), mine = [...x.mine];
    for (let k = 0; k < n; k++) sendBack(D, x.who, x.who === v.me ? mine.shift() : null, k * gap, g, 440);
    // Cards beyond the visual cap still count.
    for (let k = n; k < (x.n || 0); k++) later(n * gap + 440, g, () => landOne(x.who, x.who === v.me ? mine.shift() : null));
  },
  call(x) {
    const s = seatBox(x.who);
    pop('fx-bubble', t('UNO!'), { x: s.x, y: s.y - (x.who === latest.me ? s.h * 0.55 : 26) });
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
    pop('fx-bubble bad', t('Quên hô UNO! +2'), { x: s.x, y: s.y - (x.who === latest.me ? s.h * 0.55 : 26) }, { dur: 1500 });
    if (x.by != null && x.by !== x.who) {
      const b = seatBox(x.by);
      pop('fx-bubble', t('Bắt được!'), { x: b.x, y: b.y - (x.by === latest.me ? b.h * 0.55 : 26) }, { dur: 1300 });
    }
  },
  challenge(x, v) {
    const P = pileBox(), name = (i) => (i === v.me ? t('Bạn') : v.ps[i]?.name || '');
    const banner = pop('fx-banner', t('Thách thức!'), { x: innerWidth / 2, y: P.y }, { dur: 1750, sub: t`${name(x.who)} thách ${name(x.against)} về lá Wild Draw Four` });
    art('clash', { x: innerWidth / 2, y: P.y }, Math.min(innerWidth, 560), 1700);
    setTimeout(() => {
      if (!x.won) art('crack', { x: innerWidth / 2, y: P.y + 20 }, Math.min(innerWidth, 380), 850);
      const st = document.createElement('div');
      st.className = 'fx-stamp ' + (x.won ? 'win' : 'lose');
      st.textContent = x.won ? t('Thành công!') : t('Thất bại!');
      banner.append(st);
    }, 850);
  },
  win(x, v) {
    const s = seatBox(x.who), mine = x.who === v.me;
    // The last one standing still holds cards.
    const what = v.ps[x.who].n ? (mine ? t('Bạn chiến thắng!') : t('Chiến thắng!')) : mine ? t('Bạn hết bài!') : t('Hết bài!');
    pop('fx-bubble big', what, { x: s.x, y: s.y - (x.who === v.me ? s.h * 0.55 : 26) }, { dur: 2200 });
    art('burst', { x: s.x, y: s.y - (x.who === v.me ? s.h * 0.4 : 0) }, Math.min(innerWidth, 520), 2000);
    confetti();
    setTimeout(() => {
      if (--hold.over <= 0) {
        hold.over = 0;
        document.body.classList.remove('fx-hold-over');
      }
    }, 1200);
  },

  // "UNO Flip!" and "UNO No Mercy".
  flip(x, v) {
    const P = pileBox(), night = x.side === 'D';
    if (v?.o?.chaos) art('chaos', P, Math.min(innerWidth, 640), 1300); // "Hỗn Mang Quái Dị": the storm turns the table over
    // The old side is sucked into the flip card, uncovering the other side.
    const shut = x.snap?.animate(
      [{ clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${P.x}px ${P.y}px)` }, { clipPath: `circle(0px at ${P.x}px ${P.y}px)` }],
      { duration: 750, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' },
    );
    if (shut) setTimeout(() => x.snap.remove(), 750);
    art('flip', P, Math.min(innerWidth, 600), 1300, x.paint);
    pop('fx-banner' + (night ? ' night' : ' sun'), night ? t('Mặt Tối') : t('Mặt Sáng'), { x: innerWidth / 2, y: P.y }, { dur: 1500, sub: t('Mọi lá bài lật sang mặt kia') });
    $app.querySelectorAll('.hand .card, .backs .mini, .deck .dface').forEach((el, k) => {
      el.animate([{ scale: '0 1' }, { scale: '1 1' }], { duration: 320, delay: 120 + (k % 24) * 22, easing: 'ease-out', fill: 'backwards' });
    });
  },
  swap(x, v, g) {
    const P = pileBox();
    x.snap?.remove();
    art('swap', P, Math.min(innerWidth, 480), 1200, x.paint);
    pop('fx-banner', t('Đổi bài!'), { x: innerWidth / 2, y: P.y }, { dur: 1350, sub: `${nameOf(v, x.who)} ⇄ ${nameOf(v, x.with)}` });
    moveHands(x, g);
  },
  pass(x, v, g) {
    const P = pileBox();
    x.snap?.remove();
    const el = art('pass', P, Math.min(innerWidth, 520), 1300, x.paint);
    if (x.dir < 0) el.style.scale = '-1 1'; // the painted swirl turns the other way
    pop('fx-banner', t('Chuyền bài!'), { x: innerWidth / 2, y: P.y }, { dur: 1400, sub: t('Mỗi người đưa cả tay bài cho người kế tiếp') });
    moveHands(x, g);
  },
  dump(x, v, g, wait = 0) {
    const n = Math.min(x.n, 10), P = pileBox(), seat = { ...seatBox(x.who), r: -20 };
    x.cards.slice(0, n).forEach((c, k) => {
      const el = faceEl(c), at = x.src?.[k];
      const to = { x: P.x + (Math.random() - 0.5) * 30, y: P.y + (Math.random() - 0.5) * 30, w: P.w, r: (Math.random() - 0.5) * 50 };
      const t = fly(el, at || seat, to, { dur: 420, delay: wait + k * 60, spin: 40, lift: at ? 60 : 10, bounce: false, fadeEnd: true });
      later(t, g, () => el.remove());
    });
    later(wait, g, () => {
      pop('fx-bubble', t`Xả ${x.n} lá ${CN[x.col] || ''}!`, above(x.who));
      art('dump', P, Math.min(innerWidth, 420), 1000, x.paint);
    });
  },
  skipAll(x, v) {
    const P = pileBox();
    art('skipAll', P, Math.min(innerWidth, 420), 1100, x.paint);
    pop('fx-bang', t('Skip Everyone!'), P, { dur: 1100 });
    v.ps.forEach((p, i) => {
      if (i !== x.who && !p.out) pop('fx-ban', '⊘', chipBox(i) || seatBox(i), { dur: 1000 });
    });
  },
  // "Vô Nhân Đạo".
  again(x) {
    pop('fx-bubble', t('Thêm lượt!'), above(x.who), { dur: 1200 });
  },
  x2(x) {
    const P = pileBox();
    art('burst', P, Math.min(innerWidth, 360), 900, ['r']);
    pop('fx-bang', t`×2 = +${x.n}!`, P, { dur: 1100, sub: t('Xu Nhân Đôi') });
  },
  mercy(x, v) {
    art('burst', seatSpot(x.who), Math.min(innerWidth, 320), 1000, ['y']);
    pop('fx-bubble', t`Xu Cứu: ${x.n} lá → ${x.got} lá`, above(x.who), { dur: 1700 });
    if (x.who === v.me) pop('fx-banner sun', t('Xu Cứu!'), { x: innerWidth / 2, y: pileBox().y }, { dur: 1400, sub: t('Bỏ cả tay, rút 7 lá mới') });
  },
  flood(x, v) {
    const P = pileBox();
    art('splash', P, Math.min(innerWidth, 560), 1200, ['b']);
    pop('fx-banner', t('Ngập Bài!'), { x: innerWidth / 2, y: P.y }, { dur: 1500, sub: t('Mọi người rút cho đủ 24 lá') });
  },
  reveal(x, v, g) {
    // The hand is fanned out over the table for a moment, then the next player pays.
    const P = pileBox(), seat = { ...seatSpot(x.who), w: P.w * 0.4, r: 0 }, cards = x.cards.slice(0, 12), n = cards.length;
    const w = Math.min(P.w * 0.62, (innerWidth * 0.9) / Math.max(1, n));
    pop('fx-banner', x.big ? t`${x.n} lá chức năng: rút 25!` : t`${x.n} lá chức năng`, { x: innerWidth / 2, y: P.y - P.h * 0.9 }, { dur: 1700, sub: nameOf(v, x.who) });
    cards.forEach((c, k) => {
      const el = faceEl(c);
      const to = { x: innerWidth / 2 + (k - (n - 1) / 2) * w, y: P.y, w: P.w * 0.62, r: (k - (n - 1) / 2) * 3 };
      const end = fly(el, seat, to, { dur: 380, delay: k * 45, spin: 0, lift: 30, bounce: false });
      later(end + 700, g, () => {
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
        setTimeout(() => el.remove(), 260);
      });
    });
  },
  roulette(x, v) {
    const P = pileBox(), cols = v.cols || 'rygb', i = Math.max(0, cols.indexOf(x.col)), d = Math.max(P.w, P.h) * 1.15;
    art(v.side === 'D' ? 'roulette-dk' : 'roulette', P, d * 2.4, 1600);
    // The wheel stops with the chosen colour under the pointer.
    const w = document.createElement('div');
    w.className = 'fx-wheel';
    w.innerHTML = '<i></i>';
    Object.assign(w.style, { left: P.x + 'px', top: P.y + 'px', width: d + 'px', height: d + 'px' });
    w.firstChild.style.background = `conic-gradient(${[...cols].map((c, k) => `var(--${c}) ${k * 25}% ${k * 25 + 25}%`).join(',')})`;
    layer().append(w);
    w.firstChild.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${1440 - (i * 90 + 45)}deg)` }], { duration: 1100, easing: 'cubic-bezier(.15,.6,.2,1)', fill: 'both' });
    setTimeout(() => w.remove(), 1600);
    setTimeout(() => pop('fx-bubble bad', t`Rút tới màu ${CN[x.col] || ''}!`, above(x.who), { dur: 1600 }), 500);
  },
  out(x, v, g) {
    const D = deckBox(), me = x.who === v.me, from = { ...seatSpot(x.who), r: 0 }, c = chipBox(x.who);
    hold.out.delete(x.who);
    delete hold.counts[x.who];
    delete hold.drawsLeft[x.who];
    applyHolds();
    art('out', c || { x: innerWidth / 2, y: pileBox().y }, me ? Math.min(innerWidth, 520) : 240, 1300);
    if (me) {
      const f = document.createElement('div');
      f.className = 'fx-vignette';
      layer().append(f);
      setTimeout(() => f.remove(), 900);
      pop('fx-banner', t('Bạn bị loại!'), { x: innerWidth / 2, y: pileBox().y }, { dur: 1700, sub: t`Ôm tới ${x.n} lá` });
    } else pop('fx-bubble bad', t`Ôm ${x.n} lá, bị loại!`, above(x.who), { dur: 1900 });
    for (let k = 0; k < Math.min(x.n, 10); k++) {
      const el = backEl();
      later(fly(el, from, { x: D.x, y: D.y, w: D.w, r: 0 }, { dur: 460, delay: 250 + k * 45, spin: 30, lift: 20, bounce: false, fadeEnd: true }), g, () => el.remove());
    }
  },
};

// Whole hands change seats (7 and 0 in "UNO No Mercy"): x.routes is [[from, to], ...].
function moveHands(x, g) {
  const me = latest.me;
  for (const [from, to] of x.routes) {
    const a = { ...seatSpot(from), r: 0 }, b = seatSpot(to);
    let end = 0;
    const go = (el, p, q, k, n, done) => {
      const t = fly(el, p, q, { dur: 640, delay: 150 + k * Math.min(45, 360 / n), spin: 15, lift: 50, bounce: false, fadeEnd: to !== me });
      end = Math.max(end, t);
      later(t, g, () => (el.remove(), done?.()));
    };
    if (from === me) x.old.forEach((o, k) => go(faceEl(o.card), o.at, b, k, x.old.length));
    else if (to === me) x.mine.forEach((id, k) => go(backEl(), a, handSlot(id) || b, k, x.mine.length, () => landOne(me, id)));
    else for (let k = 0, n = Math.min(x.sizes[from], 7); k < n; k++) go(backEl(), a, b, k, n);
    if (to !== me)
      later(end, g, () => {
        if (--hold.moves[to] > 0) return;
        delete hold.moves[to];
        if (!hold.out.has(to)) delete hold.counts[to];
        applyHolds();
        bumpCount(to);
      });
  }
}

function sendBack(D, who, id, delay, g, dur) {
  const el = backEl();
  let to;
  const slot = id != null ? handSlot(id) : null;
  if (slot) to = slot;
  else to = seatSpot(who);
  fly(el, { x: D.x, y: D.y, w: D.w, r: 0 }, to, { dur, delay, spin: who === latest.me ? 0 : 20, lift: 20, bounce: false, fadeEnd: who !== latest.me });
  later(dur + delay, g, () => {
    el.remove();
    landOne(who, id);
  });
}

function landOne(who, id) {
  if (!latest) return; // left the table while a card was in the air
  if (who === latest.me) {
    if (id == null) return;
    hold.hide.delete(id);
    applyHolds();
    handSlot(id)?.el.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], { duration: 300 });
    return;
  }
  if (hold.counts[who] != null) {
    hold.counts[who]++;
    const waiting = hold.moves[who] || hold.out.has(who); // the count still has to change again
    if (--hold.drawsLeft[who] <= 0 || (!waiting && hold.counts[who] >= latest.ps[who].n)) {
      if (!waiting) delete hold.counts[who];
      delete hold.drawsLeft[who];
    }
    applyHolds();
    bumpCount(who);
  }
}
const bumpCount = (who) =>
  $app.querySelector(`.opp[data-p="${who}"] .cnt`)?.animate([{ transform: 'scale(1.35)', color: 'var(--moon)' }, { transform: 'none' }], { duration: 260 });

// Skip, reverse, draw and wild cards each act out what they do, and to whom.
function special(x, v, P, g) {
  const k = x.card.v, tint = x.paint.length > 1 ? '#fff' : `var(--${x.paint[0]})`, mine = x.hit === v.me;
  const tone = (el, c) => (el.style.setProperty('--tone', c), el);
  if (k === 'skip' || (k === 'rev' && x.duel)) {
    if (k === 'skip') art('skipAll', P, Math.min(innerWidth, 330), 800, x.paint);
    else turnArrows(P, x.dir, tint);
    // The sign is thrown from the pile and stamps the player who loses the turn.
    const at = chipBox(x.hit) || seatBox(x.hit), el = document.createElement('div');
    el.className = 'fx-nope';
    el.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5.8 18.2L18.2 5.8"/></svg>';
    Object.assign(el.style, { left: at.x + 'px', top: at.y + 'px' });
    layer().append(el);
    const T = (dx, dy, s, r) => `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${s}) rotate(${r}deg)`;
    el.animate(
      [
        { transform: T(P.x - at.x, P.y - at.y, 0.3, -200), opacity: 0 },
        { transform: T(P.x - at.x, P.y - at.y, 1.9, -120), opacity: 1, offset: 0.2, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: T(0, 0, 0.85, 0), opacity: 1, offset: 0.45 },
        { transform: T(0, 0, 1, 0), opacity: 1, offset: 0.52 },
        { transform: T(0, 0, 1, 0), opacity: 1, offset: 0.85 },
        { transform: T(0, 0, 1.15, 0), opacity: 0 },
      ],
      { duration: 1300, fill: 'both' },
    );
    setTimeout(() => el.remove(), 1320);
    later(580, g, () => {
      jolt(x.hit);
      pop('fx-bubble bad', mine ? t('Bạn mất lượt!') : t('Mất lượt!'), above(x.hit), { dur: 1300 });
    });
    return;
  }
  if (k === 'rev' || REV.includes(k)) {
    turnArrows(P, x.dir, tint);
    // Players light up one after another in the new direction.
    let i = x.who;
    for (let n = 0; n < v.ps.length; n++, i = nextSeat(v, i, x.dir)) {
      const seat = i;
      if (n && seat === x.who) break;
      later(120 + n * 130, g, () => {
        const b = chipBox(seat) || seatBox(seat), el = tone(document.createElement('div'), tint);
        el.className = 'fx-spot';
        Object.assign(el.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 10 + 'px', height: b.h + 10 + 'px' });
        layer().append(el);
        setTimeout(() => el.remove(), 520);
      });
    }
    if (k === 'rev') tone(pop('fx-bang', t('Reverse!'), { x: P.x, y: P.y }, { dur: 1100 }), tint);
  }
  if (x.n) {
    const big = x.n >= 4, notes = [x.owed > x.n ? t`Cộng dồn ${x.owed} lá` : '', x.card.c === 'w' && x.col ? t`Màu ${CN[x.col]}` : ''].filter(Boolean);
    if (big) art('splash', P, Math.min(innerWidth, 320 + x.n * 14), 1000, x.paint);
    tone(pop('fx-bang', `+${x.n}!`, P, { dur: 1100, sub: notes.join(' · ') }), tint);
    // Sparks race to the player who has to draw.
    const to = seatBox(x.hit);
    for (let n = 0; n < 9; n++) {
      const el = tone(document.createElement('div'), `var(--${x.paint[n % x.paint.length]})`), r = 26 - n * 2;
      el.className = 'fx-spark';
      Object.assign(el.style, { left: to.x + 'px', top: to.y + 'px', width: r + 'px', height: r + 'px' });
      layer().append(el);
      const dx = P.x - to.x, dy = P.y - to.y, bend = 50 * Math.sign(dx || 1);
      el.animate(
        [
          { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.4)`, opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${dx / 2 + bend}px,${dy / 2}px) scale(1.2)`, opacity: 1, offset: 0.5 },
          { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0.9 },
        ],
        { duration: 420, delay: 260 + n * 28, fill: 'both', easing: 'ease-in' },
      );
      setTimeout(() => el.remove(), 720 + n * 28);
    }
    later(700, g, () => {
      jolt(x.hit);
      art('crack', { x: to.x, y: to.y - (mine ? to.h * 0.2 : 0) }, mine ? Math.min(innerWidth, 380) : 130 + x.n * 8, 700, x.paint);
      pop('fx-bubble bad', mine ? t`Bạn bị +${x.owed}!` : t`Bị +${x.owed}!`, above(x.hit), { dur: 1400 });
    });
  }
  if (k === 'wild' && x.col) {
    // The four colours settle into the chosen one.
    later(420, g, () => {
      const el = tone(document.createElement('div'), `var(--${x.col})`);
      el.className = 'fx-wave';
      Object.assign(el.style, { left: P.x + 'px', top: P.y + 'px' });
      layer().append(el);
      setTimeout(() => el.remove(), 900);
      tone(pop('fx-bang', t`Màu ${CN[x.col]}!`, P, { dur: 1200 }), `var(--${x.col})`);
    });
  }
}
// Two arrows sweeping round the pile the way play now goes (1 is clockwise on screen).
function turnArrows(P, dir, tint) {
  const el = document.createElement('div'), d = Math.min(Math.max(P.w, P.h) * 2.1, innerWidth * 0.9);
  el.className = 'fx-turn';
  el.innerHTML = '<svg viewBox="0 0 100 100"><g><path d="M14 50A36 36 0 0 1 80 30"/><path class="h" d="M88 41L86 20L69 32Z"/><path d="M86 50A36 36 0 0 1 20 70"/><path class="h" d="M12 59L14 80L31 68Z"/></g></svg>';
  Object.assign(el.style, { left: P.x + 'px', top: P.y + 'px', width: d + 'px', height: d + 'px' });
  el.style.setProperty('--tone', tint);
  layer().append(el);
  const T = (s, r) => `translate(-50%,-50%) scale(${s * dir},${s}) rotate(${r}deg)`;
  el.animate(
    [
      { transform: T(0.5, -160), opacity: 0 },
      { transform: T(1.08, 40), opacity: 1, offset: 0.3 },
      { transform: T(1, 300), opacity: 1, offset: 0.8 },
      { transform: T(1.15, 380), opacity: 0 },
    ],
    { duration: 1150, easing: 'ease-in-out', fill: 'both' },
  );
  setTimeout(() => el.remove(), 1170);
}
// A player's seat (or your hand) shakes when something hits it.
function jolt(who) {
  const el = who === latest?.me ? $app.querySelector('.hand') : $app.querySelector(`.opp[data-p="${who}"]`);
  el?.animate([0, -9, 8, -6, 4, 0].map((d) => ({ translate: d + 'px 0' })), { duration: 380 });
}
// The flash when a card lands: rings of light in the card's own colour, or in all four for a wild.
function landGlow(P, paint) {
  const wild = paint.length > 1, d = Math.max(P.w, P.h), edge = paint.map((c) => `var(--${c})`).join(' ');
  const el = document.createElement('div');
  el.className = 'fx-puff';
  Object.assign(el.style, { left: P.x + 'px', top: P.y + 'px', width: P.w * 1.1 + 'px', height: P.h * 1.1 + 'px', borderColor: edge });
  layer().append(el);
  setTimeout(() => el.remove(), 500);
  if (wild) art('ring ring-all', P, d * 2.5, 1500, paint);
  else art('ring ring-' + paint[0], P, d * 2.6, 1000);
  for (let k = 0; k < (wild ? 3 : 1); k++) {
    const r = document.createElement('div');
    r.className = 'fx-ring';
    // Four border colours make four equal arcs.
    Object.assign(r.style, { left: P.x + 'px', top: P.y + 'px', width: d * 1.25 + 'px', height: d * 1.25 + 'px', borderColor: edge, color: wild ? '#fff' : edge, animationDelay: k * 260 + 'ms' });
    layer().append(r);
    setTimeout(() => r.remove(), 1100 + k * 260);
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
