// Ma Sói visual effects. Plays the `fx` list that src/games/ws-fx.js adds to each view: public events reach
// everyone, secret ones arrive only on the devices of the players involved and carry `own: 1`.
// This file has the engine and the main scenes; fx-ws-scenes.js has the scenes for single roles and moments.
// Each event plays once by seq; whatever was already in the list when the page joined is skipped.
// Effects run on a fixed layer above the page, so re-renders underneath never cut them off.
// Captions are translated with the Vietnamese sentence as the key: one whole sentence per string or template,
// only names and numbers in ${}, built inside the function that plays the scene.
// Painted art: an id listed in public/img/fx/manifest.js replaces the SVG drawing of that piece; the rest stay SVG.
//   Backdrops (opaque, fill the screen, calm in the middle): night (no moon), dawn (no sun), lynch (gallows),
//     win_wolf, win_village, win_other (tanner, cult or a draw); cardback (5:7)
//   Glows on black (a luminance mask drops the black): moon, sun, claw, shield, splash_heal, smoke_poison, muzzle
//   Solid pictures on black or transparent (the #wfx-key filter drops only the black and keeps deep colours):
//     candle (beside the dead) and one emblem per rarer role effect: white (white wolf), water (holy water),
//     silence (talisman), lovers (heart), cult (sigil), bear (growling head), jail, refuge, trap, gorge, infect,
//     ghoul, tiger, stab, dream (these nine still use the role icon)
import { t } from './i18n.js';
import { icon } from './art.js';
import { FX_IMG } from './img/fx/manifest.js';
import { endTitle } from './ws-ui.js';
import { makeScenes } from './fx-ws-scenes.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const W = (ms) => sleep(reduced() ? 0 : ms); // motion timing: skipped under reduced motion
const hold = (ms) => sleep(reduced() ? Math.min(ms, 1600) : ms); // time to read the result
const rnd = (a, b) => a + Math.random() * (b - a);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// Animate with Web Animations; under reduced motion jump straight to the final frame.
function A(el, kf, o = {}) {
  if (!el) return Promise.resolve();
  const opts = typeof o === 'number' ? { duration: o } : o;
  const a = el.animate(kf, reduced() ? { duration: 0, fill: 'forwards' } : { fill: 'both', easing: 'ease-out', ...opts });
  return a.finished.catch(() => {});
}

export let portrait = (v, i) => icon(v.players[i]?.role || 'unknown');
export const setPortrait = (fn) => (portrait = fn);
const nameOf = (v, i) => esc(v.players[i]?.name ?? '?');
const has = (id) => !!FX_IMG[id];
const pic = (id, cls = '') => (has(id) ? `<i class="wfx-pic ${cls}" style="--src:url('${FX_IMG[id]}')"></i>` : '');
const bgimg = (id, shade, pos = 'center') => (has(id) ? `background:linear-gradient(${shade}),url(${FX_IMG[id]}) ${pos}/cover` : '');
// Fetch the art while players sit in the lobby, so the first effect does not race its own download.
let warm = null;
const preload = () => (warm ||= Object.values(FX_IMG).map((src) => Object.assign(new Image(), { src })));
const card = (v, i, cls = '') => `<div class="wfx-card ${cls}"><div class="wfx-por">${portrait(v, i)}</div><b>${nameOf(v, i)}</b></div>`;

/* ---------- Layer, queue and stages ---------- */
// Opacity from colour strength: black turns transparent, while a pure red or purple stays solid.
const KEY = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wfx-key" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 1.5 1.5 1.5 0 -.12"/></filter></svg>';
let layer;
function root() {
  if (layer?.isConnected) return layer;
  if (!document.getElementById('wfx-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'wfx-css', textContent: CSS + MORE.CSS }));
  layer = Object.assign(document.createElement('div'), { className: 'wfx' });
  layer.setAttribute('aria-live', 'polite');
  layer.innerHTML = KEY;
  document.body.append(layer);
  return layer;
}
const queue = [];
let running = false;
function enqueue(fn) {
  queue.push(fn);
  if (!running) run();
}
async function run() {
  running = true;
  while (queue.length) {
    try { await queue.shift()(); } catch (e) { console.warn('fx', e); }
  }
  running = false;
}
// A full-screen stage: tap anywhere to skip it.
async function stage(cls, html, play) {
  const st = h(`<div class="wfx-st ${cls}" title="${t`Chạm để bỏ qua`}">${html}</div>`);
  root().append(st);
  let skip;
  const skipped = new Promise((r) => (skip = r));
  st.addEventListener('click', () => skip());
  await Promise.race([play(st, (s) => st.querySelector(s), (s) => [...st.querySelectorAll(s)]), skipped]);
  await A(st, [{ opacity: 1 }, { opacity: 0 }], 350);
  st.remove();
}
const fadeIn = (el, ms = 500, delay = 0) => A(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: ms, delay });
const wipe = (el, ms = 320) => A(el, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: ms, easing: 'ease-in' });
const clawArt = (svg) => pic('claw') || svg;
const drawClaw = (box, ms, gap) => (box.querySelector('.wfx-pic') ? wipe(box.querySelector('.wfx-pic'), ms * 1.6) : draw([...box.querySelectorAll('path')], ms, gap));
const TILT = [{ transform: 'translateY(-22%)' }, { transform: 'none' }]; // painted skies are 130% tall
const draw = (paths, ms = 260, gap = 90) => Promise.all(paths.map((p, k) => A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, delay: k * gap, easing: 'ease-in' })));

/* ---------- Art ---------- */
const STARS = Array.from({ length: 34 }, (_, k) => `<i style="left:${(k * 37) % 100}%;top:${(k * 53) % 62}%;--d:${(k % 7) * 0.25}s"></i>`).join('');
const SCRATCH = `<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${['M22 10C34 48 44 92 58 132', 'M40 6C52 46 62 90 76 128', 'M58 10C68 44 78 82 90 118']
  .map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</svg>`;
const slashes = (box, ds) => `<svg viewBox="${box}" preserveAspectRatio="none" aria-hidden="true">${ds.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</svg>`;
const CLAW = slashes('0 0 120 80', ['M30 6Q40 40 52 74', 'M52 4Q62 38 74 72', 'M74 6Q84 38 94 70']); // over a name button
const CCLAW = slashes('0 0 100 100', ['M14 8Q34 46 56 94', 'M34 4Q54 42 76 90', 'M54 4Q74 38 94 80']); // across a card
const SHIELD_L = 'M130 10L15 50V140C15 215 65 270 130 292Z', SHIELD_R = 'M130 10L245 50V140C245 215 195 270 130 292Z';
const shieldHalf = (d, cls) => `<svg class="wfx-sh ${cls}" viewBox="0 0 260 300" aria-hidden="true"><path d="${d}"/></svg>`;
const TEETH = (up) => `<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="${up ? 'M0 60V34H200V60Z' : 'M0 0V26H200V0Z'}" fill="#5a0d18"/><path fill="#fbefe6" d="${Array.from({ length: 8 }, (_, k) => {
  const x = k * 25;
  return up ? `M${x} 36L${x + 12.5} ${k % 3 ? 8 : 0}L${x + 25} 36Z` : `M${x} 24L${x + 12.5} ${k % 3 ? 52 : 60}L${x + 25} 24Z`;
}).join('')}"/></svg>`;
const BITE = `<svg class="wfx-bitemark" viewBox="0 0 100 100" aria-hidden="true">${[...Array(6)].map((_, k) => { const a = Math.PI * (0.15 + k * 0.14); return `<ellipse cx="${50 - Math.cos(a) * 34}" cy="${40 - Math.sin(a) * 18}" rx="4.5" ry="7" transform="rotate(${k * 12 - 30} ${50 - Math.cos(a) * 34} ${40 - Math.sin(a) * 18})"/>`; }).join('')}${[...Array(6)].map((_, k) => { const a = Math.PI * (0.15 + k * 0.14); return `<ellipse cx="${50 - Math.cos(a) * 34}" cy="${62 + Math.sin(a) * 18}" rx="4.5" ry="7" transform="rotate(${30 - k * 12} ${50 - Math.cos(a) * 34} ${62 + Math.sin(a) * 18})"/>`; }).join('')}</svg>`;
const CROSS = '<svg class="wfx-cross" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="40"/><path d="M100 2V62M100 138V198M2 100H62M138 100H198"/><circle cx="100" cy="100" r="5" class="cdot"/></svg>';
const BURST = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#fff3b0" d="M0-48L9-14 40-30 18-4 48 6 14 12 26 42 0 20-26 42-14 12-48 6-18-4-40-30-9-14Z"/><circle r="12" fill="#fff"/></svg>';
const BOTTLE = (liq) => `<svg class="wfx-bottle" viewBox="0 0 60 80" aria-hidden="true"><rect x="23" y="2" width="14" height="9" rx="2" fill="#8a5a3a"/><path d="M24 10h12v14c12 5 18 15 18 27 0 15-11 26-24 26S6 66 6 51c0-12 6-22 18-27z" fill="rgba(220,235,255,.35)" stroke="#e8f1ff" stroke-width="3"/><path d="M9 50c6 4 14-3 21 0s15 4 21-1c1 13-9 24-21 24S8 63 9 50z" fill="${liq}"/><circle cx="20" cy="40" r="3" fill="#fff" opacity=".7"/></svg>`;
const SPLASH = `<svg class="wfx-splash" viewBox="-100 -100 200 200" aria-hidden="true"><g fill="#46d39a">${[[0, 0, 46], [-46, -18, 22], [44, -24, 20], [-30, 40, 18], [38, 36, 24], [0, -58, 14], [-66, 16, 10], [70, 8, 12], [8, 64, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="#c9ffe6">${[[-14, -12, 8], [20, 10, 5], [-40, -20, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></svg>`;
const SUN = '<svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="wfx-rays" fill="#fff0b3">' + Array.from({ length: 12 }, (_, k) => `<path d="M-7-62L0-96 7-62Z" transform="rotate(${k * 30})"/>`).join('') + '</g><circle r="54" fill="#ffd166"/><circle r="54" fill="none" stroke="#fff3c4" stroke-width="6" opacity=".6"/></svg>';
const ROPE = '<svg class="wfx-rope" viewBox="0 0 40 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M20 0V352" stroke="#c9a46a" stroke-width="6"/><path d="M20 0V352" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="6 6"/><ellipse cx="20" cy="372" rx="15" ry="22" fill="none" stroke="#c9a46a" stroke-width="6"/><rect x="12" y="340" width="16" height="14" rx="3" fill="#a5814a"/></svg>';

/* ---------- Effects ---------- */
// Claw slash over the name a wolf taps (only the tapping wolf sees it).
function claw(v, e) {
  const btn = document.querySelector(`#app .pick[data-i="${e.i}"]`);
  if (!btn || reduced()) return;
  const r = btn.getBoundingClientRect();
  const el = h(`<div class="wfx-claw" style="left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px">${clawArt(CLAW)}</div>`);
  root().append(el);
  drawClaw(el, 180, 70)
    .then(() => A(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 250 }))
    .then(() => el.remove());
}

const bite = (v, e) => stage('bite', `<div class="wfx-mid"><div class="wfx-hold">${card(v, e.i)}<div class="wfx-cclaw">${clawArt(CCLAW)}</div><div class="wfx-jaw up">${TEETH(false)}</div><div class="wfx-jaw dn">${TEETH(true)}</div>${BITE}</div><p class="wfx-cap">${t`Cả bầy đã chọn <b>${nameOf(v, e.i)}</b>`}</p></div>`, async (st, q, qa) => {
  await fadeIn(q('.wfx-card'), 300);
  await drawClaw(q('.wfx-cclaw'), 180, 70); // the slash first, in case the tapped name was already gone
  const shut = [{ transform: 'translateY(-150%)', opacity: 0 }, { transform: 'translateY(-60%)', opacity: 1, offset: 0.2 }, { transform: 'translateY(0)', opacity: 1, offset: 0.45 }, { transform: 'translateY(0)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-150%)', opacity: 0 }];
  A(q('.wfx-jaw.up'), shut, { duration: 900, easing: 'ease-in-out' });
  A(q('.wfx-jaw.dn'), shut.map((k) => ({ ...k, transform: k.transform.replace('-', '') })), { duration: 900, easing: 'ease-in-out' });
  await W(420);
  A(q('.wfx-card'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px) rotate(-2deg)' }, { transform: 'translateX(6px) rotate(1.5deg)' }, { transform: 'none' }], 300);
  A(q('.wfx-bitemark'), [{ opacity: 0, transform: 'scale(1.4)' }, { opacity: 1, transform: 'scale(1)' }], 260);
  await fadeIn(q('.wfx-cap'), 400, 200);
  await hold(1500);
});

const guard = (v, e) => stage('guard', `<div class="wfx-mid"><div class="wfx-hold">${card(v, e.i)}<div class="wfx-shw">${shieldHalf(SHIELD_L, 'l')}${shieldHalf(SHIELD_R, 'r')}${pic('shield', 'wfx-sh full') || `<svg class="wfx-sh full" viewBox="0 0 260 300" aria-hidden="true"><path d="${SHIELD_L}"/><path d="${SHIELD_R}"/></svg>`}</div></div><p class="wfx-cap">${t`Đêm nay bạn che chở <b>${nameOf(v, e.i)}</b>`}</p></div>`, async (st, q) => {
  fadeIn(q('.wfx-card'), 300);
  const close = (x, r) => [{ transform: `translateX(${x}vw) rotate(${r}deg)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }];
  A(q('.wfx-sh.l'), close(-60, -25), { duration: 800, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  await A(q('.wfx-sh.r'), close(60, 25), { duration: 800, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  A(q('.wfx-sh.full'), [{ opacity: 0, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.4 }, { opacity: 0.85, transform: 'scale(1)' }], 700);
  await fadeIn(q('.wfx-cap'), 400);
  await hold(1500);
});

const seer = (v, e) => stage('seer', `<div class="wfx-mid"><div class="wfx-flip"><div class="wfx-in"><div class="wfx-face bk" style="${bgimg('cardback', '#0000,#0000')}">${has('cardback') ? '' : icon('seer')}</div>${card(v, e.i, 'wfx-face fr ' + (e.wolf ? 'bad' : 'good'))}</div></div><p class="wfx-cap ${e.wolf ? 'bad' : 'good'}">${e.wolf ? t`${nameOf(v, e.i)} LÀ MA SÓI` : t`${nameOf(v, e.i)} không phải sói`}</p></div>`, async (st, q) => {
  await A(q('.wfx-flip'), [{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], 350);
  await W(350);
  await A(q('.wfx-in'), [{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg)' }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' });
  const c = e.wolf ? '255,59,59' : '63,224,192';
  A(q('.fr'), [{ boxShadow: `0 0 0 0 rgba(${c},0)` }, { boxShadow: `0 0 60px 18px rgba(${c},.95)`, offset: 0.4 }, { boxShadow: `0 0 34px 8px rgba(${c},.8)` }], 900);
  await fadeIn(q('.wfx-cap'), 400);
  await hold(1600);
});

function potion(v, e) {
  const heal = e.k === 'heal';
  const smoke = Array.from({ length: 8 }, (_, k) => `<i style="--x:${rnd(-60, 60).toFixed(0)}px;--y:${rnd(-120, -40).toFixed(0)}px;--s:${rnd(1.6, 2.6).toFixed(2)}"></i>`).join('');
  const shards = Array.from({ length: 9 }, () => '<i></i>').join('');
  return stage('witch', `<div class="wfx-mid"><div class="wfx-hold">${card(v, e.i)}<div class="wfx-tint ${heal ? 'heal' : 'poison'}"></div>${pic(heal ? 'splash_heal' : 'smoke_poison', 'wfx-burst') || (heal ? SPLASH : '')}${heal ? '' : `<div class="wfx-smoke">${smoke}</div>`}<div class="wfx-shards">${shards}</div>${BOTTLE(heal ? '#46d39a' : '#9b4dff')}</div><p class="wfx-cap">${heal ? t`Bình cứu: <b>${nameOf(v, e.i)}</b> được cứu sống` : t`Bình độc: <b>${nameOf(v, e.i)}</b> sẽ không qua khỏi đêm nay`}</p></div>`, async (st, q, qa) => {
    fadeIn(q('.wfx-card'), 300);
    // Throw the bottle along a parabola from the lower left corner onto the card.
    const sx = -Math.min(innerWidth * 0.42, 360), sy = innerHeight * 0.42, top = innerHeight * 0.32;
    const path = Array.from({ length: 11 }, (_, k) => { const t = k / 10; return { transform: `translate(${(sx * (1 - t)).toFixed(1)}px,${(sy * (1 - t) - 4 * top * t * (1 - t)).toFixed(1)}px) rotate(${(t * 620).toFixed(0)}deg)`, opacity: 1 }; });
    path.push({ transform: 'translate(0,0) rotate(620deg) scale(.4)', opacity: 0 });
    await A(q('.wfx-bottle'), path, { duration: 1000, easing: 'cubic-bezier(.35,.1,.6,1)' });
    qa('.wfx-shards i').forEach((s, k) => { const a = (k / 9) * Math.PI * 2 + rnd(-0.3, 0.3), d = rnd(70, 140); A(s, [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 40}px) rotate(${rnd(-400, 400)}deg)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.4,1)' }); });
    A(q('.wfx-card'), [{ transform: 'none' }, { transform: 'scale(.95)' }, { transform: 'none' }], 300);
    A(q('.wfx-burst'), [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 0.6 }], 1100);
    if (heal) {
      A(q('.wfx-splash'), [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 0.95, offset: 0.4 }, { transform: 'scale(1)', opacity: 0.55 }], 900);
      A(q('.wfx-tint'), [{ opacity: 0 }, { opacity: 1 }], 700);
    } else {
      qa('.wfx-smoke i').forEach((s, k) => A(s, [{ transform: 'translate(0,0) scale(.3)', opacity: 0.95 }, { transform: 'translate(var(--x),var(--y)) scale(var(--s))', opacity: 0.4 }], { duration: 1700, delay: k * 70, easing: 'ease-out' }));
      A(q('.wfx-tint'), [{ opacity: 0 }, { opacity: 1 }], 900);
    }
    await fadeIn(q('.wfx-cap'), 400, 300);
    await hold(1800);
  });
}

// The moon rises; with the painted village the camera also tilts up from the roofs to the sky.
const night = (v, e) => stage(`night${has('night') ? ' img' : ''}`, `<div class="wfx-sky" style="${bgimg('night', 'rgba(4,6,22,.1),rgba(4,6,22,.6)', '50% 0')}"></div>${has('night') ? '' : `<div class="wfx-stars">${STARS}</div>`}<div class="wfx-col"><div class="wfx-moon${has('moon') ? ' img' : ''}">${pic('moon')}</div><h2 class="wfx-big">${t`Đêm thứ ${e.n}`}</h2><p class="wfx-sub">${t`Trời tối rồi, cả làng đi ngủ…`}</p></div>`, async (st, q, qa) => {
  A(q('.wfx-sky'), [{ opacity: 0 }, { opacity: 1 }], 900);
  if (has('night')) A(q('.wfx-sky'), TILT, { duration: 2600, easing: 'cubic-bezier(.3,.1,.2,1)' });
  qa('.wfx-stars i').forEach((s, k) => A(s, [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0.5 }], { duration: 1400, delay: 400 + (k % 9) * 120 }));
  A(q('.wfx-moon'), [{ transform: 'translateY(60vh) scale(.6)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 1700, easing: 'cubic-bezier(.2,.7,.2,1)' });
  fadeIn(q('.wfx-big'), 600, 900);
  await fadeIn(q('.wfx-sub'), 600, 1200);
  await hold(1000);
});

function deadRow(v, list, hb = []) {
  return `<div class="wfx-row">${list.map((i) => `<div class="wfx-hold dead">${card(v, i)}${hb.includes(i) ? MORE.heartMark() : `<div class="wfx-scr">${clawArt(SCRATCH)}</div>`}${pic('candle', 'wfx-candle')}<span class="wfx-tag">${hb.includes(i) ? t('Chết theo') : t('Đã chết')}</span></div>`).join('')}</div>`;
}
// Show the dead one by one: card in, scratch across it, card fades to grey.
async function showDead(q, qa) {
  for (const el of qa('.wfx-row .dead')) {
    await A(el, [{ opacity: 0, transform: 'translateY(30px) scale(.9)' }, { opacity: 1, transform: 'none' }], 450);
    const heart = el.querySelector('.mx-crack');
    await (heart ? MORE.breakHeart(heart) : drawClaw(el.querySelector('.wfx-scr'), 230, 110));
    A(el.querySelector('.wfx-candle'), [{ opacity: 0 }, { opacity: 1 }], 600);
    A(el.querySelector('.wfx-card'), [{ filter: 'none' }, { filter: 'grayscale(.85) brightness(.75)' }], 600);
    A(el, [{ transform: 'none' }, { transform: 'rotate(-3deg)' }], 600);
    await A(el.querySelector('.wfx-tag'), [{ opacity: 0, transform: 'scale(1.6) rotate(-8deg)' }, { opacity: 1, transform: 'rotate(-8deg)' }], 300);
    await hold(700);
  }
}

const dawn = (v, e) => stage(`dawn${has('dawn') ? ' img' : ''}`, `<div class="wfx-dark"></div><div class="wfx-warm" style="${bgimg('dawn', 'rgba(40,12,40,.1),rgba(40,12,40,.6)', '50% 0')}"></div><div class="wfx-col"><div class="wfx-sun">${pic('sun') || SUN}</div><h2 class="wfx-big">${t`Trời sáng`}</h2><p class="wfx-sub">${e.dead.length > 1 ? t`Đêm qua làng mất ${e.dead.length} người…` : e.dead.length ? t('Đêm qua làng mất một người…') : t('Đêm qua không ai chết.')}</p>${deadRow(v, e.dead, e.hb)}</div>`, async (st, q, qa) => {
  A(q('.wfx-dark'), [{ opacity: 1 }, { opacity: 0 }], { duration: 1600, delay: 300 });
  A(q('.wfx-warm'), [{ opacity: 0 }, { opacity: 1 }], { duration: 1600, delay: 300 });
  if (has('dawn')) A(q('.wfx-warm'), TILT, { duration: 2600, easing: 'cubic-bezier(.3,.1,.2,1)' });
  A(q('.wfx-sun'), [{ transform: 'translateY(55vh) scale(.7)' }, { transform: 'none' }], { duration: 1800, easing: 'cubic-bezier(.2,.7,.2,1)' });
  if (!reduced()) q('.wfx-rays')?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 16000, iterations: Infinity });
  fadeIn(q('.wfx-big'), 600, 900);
  await fadeIn(q('.wfx-sub'), 600, 1300);
  await showDead(q, qa);
  await hold(e.dead.length ? 900 : 1500);
});

const die = (v, e) => stage('hang', `<div class="wfx-col">${deadRow(v, e.dead, e.hb)}</div>`, async (st, q, qa) => { await showDead(q, qa); await hold(900); });

const hang = (v, e) => stage('hang', `<div class="wfx-bgimg" style="${bgimg('lynch', 'rgba(10,4,12,.45),rgba(10,4,12,.7)')}"></div><div class="wfx-mid"><div class="wfx-hold">${ROPE}${card(v, e.i)}</div><p class="wfx-cap">${t`Làng đã treo cổ <b>${nameOf(v, e.i)}</b>`}</p></div>`, async (st, q) => {
  fadeIn(q('.wfx-card'), 300);
  await A(q('.wfx-rope'), [{ transform: 'translate(-50%,-70vh)' }, { transform: 'translate(-50%,0)', offset: 0.7 }, { transform: 'translate(-50%,-14px)', offset: 0.85 }, { transform: 'translate(-50%,0)' }], { duration: 900, easing: 'ease-in' });
  await A(q('.wfx-card'), [{ transform: 'rotate(0)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' });
  await A(q('.wfx-card'), [{ transform: 'translateX(0) rotate(0)', filter: 'none', transformOrigin: '100% 100%' }, { transform: 'translateX(-44%) rotate(80deg) translate(10px,-6px)', filter: 'grayscale(.85) brightness(.75)', transformOrigin: '100% 100%' }], { duration: 750, easing: 'cubic-bezier(.55,0,.9,.6)' });
  A(q('.wfx-rope'), [{ transform: 'translate(-50%,0) rotate(0)' }, { transform: 'translate(-50%,0) rotate(4deg)' }, { transform: 'translate(-50%,0) rotate(-3deg)' }, { transform: 'translate(-50%,0) rotate(0)' }], { duration: 1400, easing: 'ease-in-out' });
  await fadeIn(q('.wfx-cap'), 400);
  await hold(1600);
});

const shot = (v, e) => stage('shot', `<div class="wfx-flash"></div><div class="wfx-muzzle">${pic('muzzle') || BURST}</div><div class="wfx-mid"><div class="wfx-hold">${card(v, e.i)}${CROSS}</div><p class="wfx-cap">${t`Thợ săn <b>${nameOf(v, e.by)}</b> bắn <b>${nameOf(v, e.i)}</b>`}</p></div>`, async (st, q) => {
  fadeIn(q('.wfx-card'), 300);
  await A(q('.wfx-cross'), [{ transform: 'translate(-50%,-50%) scale(2.4) rotate(-120deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)' });
  await A(q('.wfx-cross'), [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(.86)' }, { transform: 'translate(-50%,-50%) scale(.92)' }], { duration: 260 });
  await W(250);
  A(q('.wfx-muzzle'), [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1.3) rotate(20deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(.4) rotate(40deg)', opacity: 0 }], 260);
  A(q('.wfx-flash'), [{ opacity: 0 }, { opacity: 0.75, offset: 0.2 }, { opacity: 0 }], 320);
  A(q('.wfx-cross'), [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 200 });
  await A(q('.wfx-card'), [{ transform: 'none', filter: 'none', transformOrigin: '0 100%' }, { transform: 'translateX(-10px) rotate(-4deg)', offset: 0.15, transformOrigin: '0 100%' }, { transform: 'translateX(44%) rotate(-84deg) translate(-12px,10px)', filter: 'grayscale(.85) brightness(.75)', transformOrigin: '0 100%' }], { duration: 900, easing: 'cubic-bezier(.5,0,.8,.6)' });
  await fadeIn(q('.wfx-cap'), 400);
  await hold(1600);
});

// Wolf-side wins get the red moon, village and lovers the sunrise, anyone else (tanner, cult, nobody) a quiet purple.
function win(v, e) {
  const kind = ['wolf', 'whitewolf'].includes(e.side) ? 'wolf' : ['village', 'lovers'].includes(e.side) ? 'village' : 'other';
  const wolf = kind === 'wolf';
  const [title, sub] = v.winner ? endTitle(v) : wolf ? [t('Phe Ma sói thắng'), t('Sói đã áp đảo cả làng.')] : [t('Dân làng thắng'), t('Mọi mối nguy đã bị diệt trừ.')];
  const confetti = kind !== 'village' ? '' : `<div class="wfx-conf">${Array.from({ length: 36 }, (_, k) => `<i style="left:${rnd(0, 100).toFixed(1)}%;background:${['#ffd166', '#ff7a59', '#46d39a', '#8fb3ff', '#fbefe6'][k % 5]}"></i>`).join('')}</div>`;
  const back = 'win_' + kind;
  const claws = `<div class="wfx-slash">${clawArt(slashes('0 0 400 300', ['M40 20L240 290', 'M120 10L320 280', 'M200 20L380 260']))}</div>`;
  const art = {
    wolf: (has(back) ? '' : `<div class="wfx-wolf">${icon(e.side)}</div>`) + claws,
    village: has(back) ? '' : `<div class="wfx-sun">${pic('sun') || SUN}</div><div class="wfx-houses">${icon('villager').repeat(3)}</div>`,
    other: `<div class="wfx-wolf">${(e.side === 'cult' && pic('cult')) || icon(e.side)}</div>`,
  }[kind];
  return stage(`win ${kind}${has(back) ? ' img' : ''}`, `<div class="wfx-bgimg" style="${bgimg(back, 'rgba(0,0,0,.2),rgba(0,0,0,.5)')}"></div>${confetti}<div class="wfx-col">${art}<h2 class="wfx-big">${title}</h2><p class="wfx-sub">${sub}</p></div>`, async (st, q, qa) => {
    A(st, [{ opacity: 0 }, { opacity: 1 }], 500);
    if (kind !== 'village') {
      A(q('.wfx-wolf'), [{ transform: 'scale(.4) translateY(40px)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.3,1.4,.5,1)' });
      await W(700);
      if (q('.wfx-slash')) await drawClaw(q('.wfx-slash'), 220, 110);
      if (has(back)) A(q('.wfx-slash'), [{ opacity: 1 }, { opacity: 0 }], 900);
    } else {
      A(q('.wfx-sun'), [{ transform: 'translateY(40vh) scale(.6)' }, { transform: 'none' }], { duration: 1400, easing: 'cubic-bezier(.2,.7,.2,1)' });
      if (!reduced()) q('.wfx-rays')?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 14000, iterations: Infinity });
      A(q('.wfx-houses'), [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 500 });
      qa('.wfx-conf i').forEach((c) => A(c, [{ transform: `translateY(-10vh) rotate(0)` }, { transform: `translateY(110vh) rotate(${rnd(360, 900).toFixed(0)}deg)` }], { duration: rnd(2200, 3600), delay: rnd(0, 1400), easing: 'linear' }));
    }
    fadeIn(q('.wfx-big'), 600, 300);
    await fadeIn(q('.wfx-sub'), 600, 600);
    await hold(3800);
  });
}

// The role card flips from its back to its face when the game starts. Other players pressing
// "ready" re-render the page mid-flip, so the flip resumes on the new card where it left off.
const FLIP = 1600;
let flipAt = 0;
function flipRole(at = 0) {
  const el = document.querySelector('#app .rolecard');
  if (!el || reduced() || el.classList.contains('wfx-rc')) return;
  root(); // makes sure the styles are in
  el.classList.add('wfx-rc');
  const back = h(`<div class="wfx-rcback" aria-hidden="true" style="${bgimg('cardback', '#0000,#0000')}">${has('cardback') ? '' : '<div class="wfx-moonlet"></div>'}</div>`);
  el.append(back);
  const o = { duration: FLIP, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' };
  const turn = el.animate([{ transform: 'perspective(900px) rotateY(180deg) scale(.92)' }, { transform: 'perspective(900px) rotateY(180deg) scale(.92)', offset: 0.35 }, { transform: 'perspective(900px) rotateY(0) scale(1)' }], o);
  const hide = back.animate([{ opacity: 1 }, { opacity: 1, offset: 0.675 }, { opacity: 0, offset: 0.675 }, { opacity: 0 }], o);
  turn.currentTime = hide.currentTime = at;
  hide.finished.then(() => back.remove(), () => {});
}

// One target and one emblem for the rarer roles: the painted sprite, or the role's icon without it.
const me = (v, e) => v.me === e.i;
const SPELLS = {
  white: { role: 'whitewolf', rgb: '120,190,255', cap: (v, e) => t`Bạn lén kết liễu <b>${nameOf(v, e.i)}</b>` },
  water: { role: 'priest', rgb: '130,200,255', cap: (v, e) => t`Nước thánh hắt trúng <b>${nameOf(v, e.i)}</b>` },
  silence: { role: 'silencer', rgb: '255,170,70', cap: (v, e) => t`<b>${nameOf(v, e.i)}</b> bị yểm bùa câm` },
  jail: { role: 'jailer', rgb: '190,200,220', cap: (v, e) => t`<b>${nameOf(v, e.i)}</b> bị nhốt tới sáng` },
  refuge: { role: 'sexton', rgb: '255,205,110', cap: (v, e) => t`<b>${nameOf(v, e.i)}</b> được mời vào đình` },
  trap: { role: 'trapper', rgb: '200,150,90', cap: (v, e) => t`Bẫy đã đặt trước nhà <b>${nameOf(v, e.i)}</b>` },
  gorge: { role: 'glutton', rgb: '255,90,70', cap: (v, e) => t`Bạn cắn thêm <b>${nameOf(v, e.i)}</b>` },
  infect: { role: 'alpha', rgb: '255,70,90', cap: (v, e) => t`Nọc sói ngấm vào <b>${nameOf(v, e.i)}</b>` },
  ghoul: { role: 'ghoul', rgb: '150,255,120', cap: (v, e) => t`Ma lai đã ghé nhà <b>${nameOf(v, e.i)}</b>` },
  tiger: { role: 'tiger', rgb: '255,160,60', cap: (v, e) => t`Bạn vồ lấy <b>${nameOf(v, e.i)}</b>` },
  stab: { role: 'assassin', rgb: '220,230,255', cap: (v, e) => t`Nhát dao nhắm vào <b>${nameOf(v, e.i)}</b>` },
  dream: { role: 'dreamer', rgb: '170,170,255', cap: (v, e) => t`Giấc mơ đêm nay chỉ vào <b>${nameOf(v, e.i)}</b>` },
  cult: { role: 'cult', rgb: '210,80,255', cap: (v, e) => (me(v, e) ? t('Bạn đã bị lôi kéo vào giáo phái') : t`<b>${nameOf(v, e.i)}</b> đã thành tín đồ`) },
};
const emblem = (id, role) => `<div class="wfx-emblem">${pic(id) || icon(role)}</div>`;
const spell = (v, e) => {
  const s = SPELLS[e.k];
  return stage('spell', `<div class="wfx-mid"><div class="wfx-hold">${card(v, e.i)}${emblem(e.k, s.role)}</div><p class="wfx-cap">${s.cap(v, e)}</p></div>`, async (st, q) => {
    await fadeIn(q('.wfx-card'), 300);
    await A(q('.wfx-emblem'), [{ transform: 'scale(2.6) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.5,0,.7,1)' });
    A(q('.wfx-card'), [{ transform: 'none' }, { transform: 'translateX(-6px) rotate(-2deg)' }, { transform: 'translateX(5px) rotate(1deg)' }, { transform: 'none' }], 280);
    A(q('.wfx-card'), [{ boxShadow: `0 0 0 0 rgba(${s.rgb},0)` }, { boxShadow: `0 0 70px 20px rgba(${s.rgb},.9)`, offset: 0.3 }, { boxShadow: `0 0 36px 8px rgba(${s.rgb},.7)` }], 900);
    await fadeIn(q('.wfx-cap'), 400);
    await hold(1600);
  });
};
// Cupid and both lovers see the two cards drawn together by a heart.
const lovers = (v, e) => stage('spell lovers', `<div class="wfx-mid"><div class="wfx-pair"><div class="wfx-hold">${card(v, e.i)}</div><div class="wfx-hold">${card(v, e.j)}</div>${emblem('lovers', 'cupid')}</div><p class="wfx-cap">${t`<b>${nameOf(v, e.i)}</b> và <b>${nameOf(v, e.j)}</b> đã nên duyên`}</p></div>`, async (st, q, qa) => {
  await Promise.all(qa('.wfx-pair .wfx-hold').map((el, k) => A(el, [{ transform: `translateX(${k ? 30 : -30}vw) rotate(${k ? 12 : -12}deg)`, opacity: 0 }, { transform: `rotate(${k ? 4 : -4}deg)`, opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.3,1.2,.5,1)' })));
  await A(q('.wfx-emblem'), [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], 600);
  await fadeIn(q('.wfx-cap'), 400);
  await hold(1800);
});
// The bear trainer's bear growls at dawn: a wolf sits next to its owner.
const bear = (v, e) => e.asleep ? MORE.bearCalm() : stage('bear', `<div class="wfx-mid"><div class="wfx-growl">${pic('bear') || icon('bear')}</div><p class="wfx-cap">${t`Con gấu gầm gừ dữ dội!`}</p></div>`, async (st, q) => {
  await A(q('.wfx-growl'), [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 600);
  A(q('.wfx-growl'), [0, -8, 7, -6, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 520);
  await fadeIn(q('.wfx-cap'), 400);
  await hold(1500);
});

const MORE = makeScenes({ A, W, hold, stage, root, fadeIn, card, nameOf, icon, pic, has, rnd, draw, drawClaw, h, TEETH, BOTTLE, ROPE, CROSS, BURST, CCLAW, SCRATCH });
const PLAY = { ...MORE.scenes, ...Object.fromEntries(Object.keys(SPELLS).map((k) => [k, spell])), lovers, bear, claw, bite, guard, seer, heal: potion, poison: potion, night, dawn, die, hang, shot, win };
// Play one event by hand (handy for tuning effects from the console).
export const playFx = (e, v) => (e.k === 'claw' ? claw(v, e) : enqueue(() => PLAY[e.k]?.(v, e)));

/* ---------- Entry point: call after every render of a Ma Sói room ---------- */
let seen = null, lastView, lastPhase, lastCode;
export function wsFx(v, code) {
  preload();
  if (code !== lastCode) { lastCode = code; seen = null; lastPhase = undefined; lastView = undefined; }
  if (!v) { seen = { pub: 0, own: 0 }; lastPhase = null; lastView = null; return; } // lobby: the next game starts from zero
  if (v.phase === 'reveal' && lastPhase !== 'reveal' && v !== lastView) flipAt = performance.now();
  if (v.phase === 'reveal' && performance.now() - flipAt < FLIP) flipRole(performance.now() - flipAt);
  if (v === lastView) return;
  lastView = v;
  lastPhase = v.phase;
  const list = v.fx || [];
  const top = (own) => Math.max(0, ...list.filter((e) => !!e.own === own).map((e) => e.seq));
  if (!seen) { seen = { pub: top(false), own: top(true) }; return; } // joined mid-game: never replay
  if (top(false) < seen.pub) seen.pub = 0; // a new game began while we were away
  if (top(true) < seen.own) seen.own = 0;
  for (const e of list) {
    const key = e.own ? 'own' : 'pub';
    if (e.seq <= seen[key]) continue;
    seen[key] = e.seq;
    const fn = PLAY[e.k];
    if (!fn) continue;
    if (e.k === 'claw') fn(v, e);
    else enqueue(() => fn(v, e));
  }
}

const CSS = `
.wfx{position:fixed;inset:0;z-index:12;pointer-events:none;--cw:clamp(120px,34vw,168px)}
.wfx-st{position:absolute;inset:0;display:grid;place-items:center;pointer-events:auto;overflow:hidden;cursor:pointer;padding:16px}
.wfx-mid,.wfx-col{position:relative;display:grid;justify-items:center;gap:16px;text-align:center}
.wfx-hold{position:relative;width:var(--cw);aspect-ratio:5/7}
.wfx-card{position:relative;width:100%;height:100%;display:grid;grid-template-rows:1fr auto;padding:9px;border-radius:18px;background:linear-gradient(160deg,#f4ecd2,#d9cfae);color:#141a3a;box-shadow:0 14px 40px rgba(0,0,0,.55)}
.wfx-por{display:grid;place-items:center;border-radius:12px;background:#1a2350 var(--por,none) center/cover;overflow:hidden}
.wfx-por>svg{width:62%;height:auto}
.wfx-por>svg.ph{width:100%;height:100%;background:var(--pf) center 20%/cover} /* painted portrait */
.wfx-card>b{font:800 clamp(17px,4.4vw,21px)/1.1 "Baloo 2",sans-serif;padding-top:7px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wfx-cap{margin:0;font:800 clamp(22px,5vw,32px)/1.15 "Baloo 2",sans-serif;color:#fbefe6;text-shadow:0 2px 14px #000;max-width:22ch}
.wfx-cap b{color:#ffd166}.wfx-cap.bad{color:#ff8a7a}.wfx-cap.good{color:#7af0d4}
.wfx-big{font:800 clamp(40px,9vw,68px)/1 "Baloo 2",sans-serif;margin:0;text-shadow:0 3px 18px rgba(0,0,0,.5)}
.wfx-sub{margin:0;font-size:clamp(18px,3vw,22px)}
.wfx-cap,.wfx-big,.wfx-sub,.wfx-houses,.wfx-wolf{opacity:0} /* faded in by script */
/* night and dawn */
.night{color:#fbefe6}
.wfx-sky{position:absolute;inset:0;background:radial-gradient(circle at 50% 28%,rgba(36,48,112,.9),rgba(4,6,22,.97) 70%)}
.wfx-stars{position:absolute;inset:0}
.wfx-stars i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff}
.wfx-moon{width:clamp(110px,26vw,160px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 34% 34%,#e4d9b6 0 9%,transparent 10%),radial-gradient(circle at 64% 62%,#e4d9b6 0 7%,transparent 8%),#f4ecd2;box-shadow:0 0 80px 30px rgba(244,236,210,.25)}
.dawn{color:#2a0d12}
.wfx-dark{position:absolute;inset:0;background:rgba(6,9,30,.96)}
.wfx-warm{position:absolute;inset:0;background:linear-gradient(180deg,#ffe3a3,#ffb27a 55%,#c96a6a)}
.wfx-sun{width:clamp(120px,28vw,170px)}
.wfx-sun svg{width:100%;display:block;overflow:visible}
.wfx-rays{transform-origin:0 0}
.wfx-row{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin-top:6px;--cw:clamp(104px,28vw,150px)}
.wfx-row .dead{opacity:0}
.wfx-scr{position:absolute;inset:4%;pointer-events:none}.wfx-scr svg{width:100%;height:100%}
.wfx-scr path,.wfx-claw path,.wfx-cclaw path,.wfx-slash path{fill:none;stroke:#b3001b;stroke-width:7;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 0 3px rgba(0,0,0,.6))}
.wfx-tag{position:absolute;left:50%;top:38%;translate:-50% 0;padding:3px 12px;border-radius:8px;background:#b3001b;color:#fff;font:800 16px "Baloo 2",sans-serif;opacity:0;width:max-content;max-width:112%;line-height:1.15;text-align:center}
.hang,.shot,.bite,.guard,.seer,.witch,.spell,.bear{background:rgba(6,8,26,.78)}
.bite{background:rgba(40,2,10,.8)}.witch{background:rgba(22,6,32,.78)}.shot{background:rgba(26,10,4,.8)}
/* claw and bite */
.wfx-claw{position:fixed;pointer-events:none}
.wfx-claw svg{width:100%;height:100%;overflow:visible}
.wfx-claw path{stroke-width:6}
.wfx-cclaw{position:absolute;inset:6% 4% 14%;pointer-events:none}.wfx-cclaw svg{width:100%;height:100%;overflow:visible}
.wfx-jaw{position:absolute;left:-14%;width:128%;height:48%;pointer-events:none;opacity:0}
.wfx-jaw.up{top:2%;transform:translateY(-150%)}.wfx-jaw.dn{bottom:2%;transform:translateY(150%)}
.wfx-jaw svg{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6))}
.wfx-bitemark{position:absolute;left:10%;top:22%;width:80%;opacity:0;fill:#9b0018;stroke:#3a0008;stroke-width:1.5}
/* guard */
.wfx-shw{position:absolute;left:50%;top:50%;width:calc(100% + 70px);aspect-ratio:26/30;translate:-50% -50%;pointer-events:none}
.wfx-sh{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.wfx-sh path{fill:rgba(90,150,255,.22);stroke:#8fb3ff;stroke-width:7;stroke-linejoin:round}
.wfx-sh.full{opacity:0;filter:drop-shadow(0 0 18px #5a9bff)}.wfx-sh.full path{fill:rgba(143,179,255,.12)}
/* seer */
.wfx-flip{width:var(--cw);aspect-ratio:5/7;perspective:1000px}
.wfx-in{position:relative;width:100%;height:100%;transform-style:preserve-3d}
.wfx-in>.wfx-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px}
.wfx-face.bk{display:grid;place-items:center;background:repeating-linear-gradient(45deg,#2b2260 0 10px,#3a2f7a 10px 20px);border:4px solid #c9b8ff}
.wfx-face.bk svg{width:60%}
.wfx-face.fr{transform:rotateY(180deg)}
/* witch */
.wfx-bottle{position:absolute;left:50%;top:50%;width:54px;margin:-36px 0 0 -27px;z-index:2}
.wfx-shards i{position:absolute;left:50%;top:50%;width:10px;height:14px;margin:-7px -5px;background:rgba(220,240,255,.85);clip-path:polygon(50% 0,100% 70%,20% 100%);opacity:0}
.wfx-splash{position:absolute;left:-20%;top:-10%;width:140%;opacity:0;mix-blend-mode:screen;pointer-events:none}
.wfx-tint{position:absolute;inset:0;border-radius:18px;opacity:0;pointer-events:none}
.wfx-tint.heal{box-shadow:0 0 50px 14px rgba(70,211,154,.8);background:rgba(70,211,154,.18)}
.wfx-tint.poison{box-shadow:0 0 50px 14px rgba(155,77,255,.8);background:rgba(90,20,140,.45)}
.wfx-smoke i{position:absolute;left:50%;top:50%;width:90px;height:90px;margin:-45px;border-radius:50%;background:radial-gradient(circle,rgba(170,90,255,.85),rgba(90,30,150,.5) 55%,transparent 70%);filter:blur(4px);opacity:0}
/* hang and hunter */
.wfx-rope{position:absolute;left:50%;bottom:calc(100% - 26px);width:40px;height:62vh;transform:translate(-50%,-70vh);transform-origin:50% 0;overflow:visible}
.wfx-cross{position:absolute;left:50%;top:50%;width:calc(var(--cw) * 1.5);transform:translate(-50%,-50%);opacity:0;overflow:visible;pointer-events:none}
.wfx-cross circle,.wfx-cross path{fill:none;stroke:#ff4d3a;stroke-width:5}
.wfx-cross .cdot{fill:#ff4d3a}
.wfx-flash{position:absolute;inset:0;background:#fff6d6;opacity:0}
.wfx-muzzle{position:absolute;left:4vw;bottom:6vh;width:clamp(90px,20vw,150px);opacity:0}
.wfx-muzzle svg{width:100%;display:block;filter:drop-shadow(0 0 20px #ffd166)}
/* victory */
.win.wolf{background:radial-gradient(circle at 50% 40%,#8a1426,#1a0308 75%);color:#ffe1d6}
.win.other{background:radial-gradient(circle at 50% 40%,#4a2a6a,#120820 75%);color:#efe2ff}
.win.village{background:linear-gradient(180deg,#ffe29a,#ffae7a 55%,#7a4a7a);color:#2a0d12}
.wfx-wolf{width:clamp(140px,34vw,220px);filter:drop-shadow(0 0 40px rgba(255,80,80,.55))}
.wfx-wolf svg{width:100%;display:block}
.wfx-slash{position:absolute;left:50%;top:50%;width:min(92vw,560px);height:min(70vh,440px);translate:-50% -50%;pointer-events:none}.wfx-slash svg{width:100%;height:100%}
.wfx-slash path{stroke-width:9;stroke:#ff2d3d}
.wfx-houses{display:flex;gap:6px}.wfx-houses svg{width:clamp(56px,12vw,80px)}
.wfx-conf i{position:absolute;top:0;width:10px;height:16px;border-radius:2px;transform:translateY(-10vh)}
/* role card flip */
.wfx-rc{position:relative;transform-style:preserve-3d}
.wfx-rcback{position:absolute;inset:0;border-radius:inherit;display:grid;place-items:center;background:repeating-linear-gradient(45deg,#1a2350 0 12px,#243068 12px 24px);border:4px solid #f4ecd2;pointer-events:none}
.wfx-moonlet{width:42%;aspect-ratio:1;border-radius:50%;background:#f4ecd2;box-shadow:0 0 40px 10px rgba(244,236,210,.35)}
/* rarer roles */
.wfx-emblem{position:absolute;left:50%;top:44%;width:calc(var(--cw)*1.35);aspect-ratio:1;margin:calc(var(--cw)*-.675) 0 0 calc(var(--cw)*-.675);display:grid;place-items:center;opacity:0;pointer-events:none}
.wfx-emblem>svg{width:46%;filter:drop-shadow(0 4px 10px #000)}
.wfx-pair{position:relative;display:flex;gap:10px;--cw:clamp(110px,32vw,160px)}
.wfx-pair .wfx-emblem{top:50%}
.wfx-growl{width:clamp(200px,60vw,320px);aspect-ratio:1;display:grid;place-items:center}
.wfx-growl>svg{width:60%;height:auto}
/* painted art (public/img/fx): the luminance mask drops the black around sprites */
.wfx-pic{display:block;width:100%;height:100%;background:var(--src) center/contain no-repeat;-webkit-mask:var(--src) center/contain no-repeat luminance;mask:var(--src) center/contain no-repeat luminance;pointer-events:none}
.wfx-candle.wfx-pic,.wfx-emblem .wfx-pic,.wfx-growl .wfx-pic,.wfx-wolf .wfx-pic{-webkit-mask:none;mask:none;filter:url(#wfx-key)}
.wfx-moon.img{background:none;box-shadow:none}.wfx-moon .wfx-pic{width:160%;height:160%;margin:-30%}
.wfx-sun .wfx-pic{width:140%;height:auto;aspect-ratio:1;margin:-20%}
.wfx-bgimg{position:absolute;inset:0}
.night.img .wfx-sky,.dawn.img .wfx-warm{height:130%;bottom:auto}
.dawn.img,.win.village.img{color:#fff3d9}
.dawn.img .wfx-big,.win.img .wfx-big,.night.img .wfx-big{text-shadow:0 3px 20px rgba(0,0,0,.85)}
.dawn.img .wfx-sub,.win.img .wfx-sub,.night.img .wfx-sub{text-shadow:0 1px 10px #000}
.wfx-slash .wfx-pic,.wfx-claw .wfx-pic,.wfx-cclaw .wfx-pic,.wfx-scr .wfx-pic{background-size:100% 100%;-webkit-mask-size:100% 100%;mask-size:100% 100%}
.wfx-pic.wfx-candle{position:absolute;right:-24%;bottom:-8%;width:68%;height:auto;aspect-ratio:1;opacity:0}
.wfx-pic.wfx-burst{position:absolute;left:-40%;top:-14%;width:180%;height:auto;aspect-ratio:1;opacity:0}
.wfx-muzzle .wfx-pic{width:180%;height:auto;aspect-ratio:1;margin:-40%}
.wfx-wolf .wfx-pic{height:auto;aspect-ratio:1}
.wfx-pic.wfx-sh.full{inset:-12%;width:124%;height:124%}
.win.img{background:#000}
.wfx-face.bk[style*=url],.wfx-rcback[style*=url]{border-color:#e2c98a}
@media (prefers-reduced-motion:reduce){.wfx-st{cursor:default}}
`;
