// Plays what somebody has bought for the moment they win (cosmetics.js, fx:…) over the whole screen. The scenes themselves
// (fx-scenes.js, fx-stage.js) are only fetched when one is wanted.
const still = matchMedia('(prefers-reduced-motion:reduce)');
let scenes = null, stage = null, now = 0; // now: the number of the one playing
export const ready = () => (scenes ||= Promise.all([import('./fx-scenes.js'), import('./fx-stage.js')]).then(([a, b]) => ({ ...a, ...b }), (e) => { scenes = null; throw e; }));

// It starts slowly and ends slowly: the darkness behind it, and the whole picture at the very end.
const ease = (k) => (k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k));
const dark = (S, t) => S.dim * ease(t / 0.5) * ease((S.dur - t) / 0.8);

// asked: they pressed a button to see it, so it plays even where motion is kept low.
// A film of the beast (public/art/fx/<name>.webm or .mp4), ready to play, or null when it cannot be: no such film, or a
// device that does not play it in time.
function film(name) {
  const v = Object.assign(document.createElement('video'), { id: 'win-fx-clip', muted: true, playsInline: true, preload: 'auto' });
  v.setAttribute('aria-hidden', 'true');
  v.setAttribute('playsinline', '');
  for (const [ext, type] of [['webm', 'video/webm'], ['mp4', 'video/mp4']]) v.append(Object.assign(document.createElement('source'), { src: `/art/fx/${name}.${ext}`, type }));
  return new Promise((ok) => {
    const done = (r) => { clearTimeout(late); v.oncanplaythrough = v.onerror = null; ok(r); };
    const late = setTimeout(() => done(null), 6000);
    v.oncanplaythrough = () => done(v);
    v.querySelector('source:last-child').onerror = () => done(null);
    v.load();
  });
}

export async function celebrate(x, asked = false) {
  if (!x?.look || (still.matches && !asked) || document.hidden) return;
  const me = ++now;
  let X;
  try { X = await ready(); } catch { return; } // offline: no show
  const S = X.SCENES[x.look];
  if (!S) return;
  // A scene with a film plays it over the stage; where it cannot, the scene is drawn without it (S.run).
  const [, v] = await Promise.all([X.load(S.needs || []), S.clip ? film(S.clip.name) : null]);
  if (me !== now) return;
  document.getElementById('win-fx')?.remove();
  document.getElementById('win-fx-clip')?.remove();
  const c = Object.assign(document.createElement('canvas'), { id: 'win-fx' }), W = innerWidth, H = innerHeight, small = W < 700 || H < 500, k = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.35);
  c.setAttribute('aria-hidden', 'true');
  c.width = W * k;
  c.height = H * k;
  document.body.append(c);
  stage = new X.Stage(c.getContext('2d'), W, H, small ? 0.6 : 1);
  stage.sky = S.sky;
  if (v) {
    // as tall as the screen lets it be, keeping its shape
    const r = v.videoWidth / v.videoHeight || 0.7, h = Math.min(H * S.clip.h, (W * (S.clip.w || 1.05)) / r);
    Object.assign(v.style, { height: h + 'px', width: h * r + 'px', filter: S.clip.tint || '' });
    document.body.append(v);
    S.clip.run(stage, { w: h * r, h });
  } else S.run(stage);
  let last = performance.now(), slow = 0, rolling = false;
  const gone = () => { c.remove(); v?.remove(); };
  const frame = (t) => {
    if (me !== now || !c.isConnected) return gone();
    if (v && !rolling && stage.t >= S.clip.at) { rolling = true; v.play().catch(() => {}); v.style.opacity = 1; }
    // gone a little before the film runs out, so that it never stands still on its last picture
    if (v && rolling && (stage.t >= S.dur - 0.5 || v.currentTime >= v.duration - 0.45)) v.style.opacity = 0;
    // a film that flies about: how far from the middle, how large, how far turned
    if (v && S.clip.way) { const [x, y, z, r] = S.clip.way(stage.t); v.style.transform = `translate(-50%,-50%) translate(${x * W}px,${y * H}px) rotate(${r}rad) scale(${z})`; }
    const gap = (t - last) / 1000;
    last = t;
    // A device that cannot keep up gets fewer sparks from here on.
    slow = slow * 0.9 + (gap > 0.03 ? 0.1 : 0);
    if (slow > 0.6 && stage.q > 0.3) stage.q *= 0.8, slow = 0;
    for (let d = Math.min(gap, 0.1); d > 0; d -= 1 / 60) stage.step(Math.min(d, 1 / 60));
    if (stage.t >= S.dur) return gone();
    stage.dim = dark(S, stage.t);
    try { stage.draw(k); } catch (e) { gone(); throw e; } // rather no show than a dead one
    c.style.opacity = ease((S.dur - stage.t) / 0.6);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame((t) => { last = t; frame(t); });
}

// A still of it for the shop, as an address for an image. Each is made once.
const stills = new Map();
export const stillOf = (look) => stills.get(look);
export async function poster(look) {
  if (stills.has(look)) return stills.get(look);
  const X = await ready(), S = X.SCENES[look], W = 900, H = 520, k = 0.4, c = document.createElement('canvas');
  await X.load(S.needs || []);
  c.width = W * k;
  c.height = H * k;
  const s = new X.Stage(c.getContext('2d'), W, H, 0.8);
  s.sky = S.sky;
  S.run(s);
  while (s.t < S.still) s.step(1 / 40);
  s.dim = Math.max(0.55, S.dim); // on a shelf of its own it needs its night
  s.jolt = 0;
  s.draw(k);
  stills.set(look, c.toDataURL('image/webp', 0.85));
  return stills.get(look);
}
