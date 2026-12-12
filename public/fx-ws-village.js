// Ma Sói animations for the village-folklore roles (bodyguard, jailer, ghoul, tiger, crier...).
// Same rules as fx-ws-scenes.js, whose toolkit T it uses: one scene per event k, each ending on a frame that
// tells the result by itself, captions built when the scene plays as one whole sentence.
// Painted art replaces a drawing when its id exists in public/img/fx/manifest.js: the keys of ART below. Six more:
//   trap (open jaws) and jail (bars) replace drawings made in code; gorge (lunging wolf), infect (bite mark),
//   ghoul (grasping hand) and tiger (claw marks) are added to their scenes.
import { t } from './i18n.js';
import { ROLES } from './ws-roles.js';

const svg = (body, vb = '0 0 100 100') => `<svg class="mx-s" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const ART = {
  ghoul_head: svg('<g fill="none" stroke="#7dff9a" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M38 52c-10 14 6 20-4 42M50 54c4 14-8 22 2 42M62 52c10 12-4 22 6 38"/></g><path d="M24 34C24 12 36 4 50 4s26 8 26 30c0 16-10 26-26 26S24 50 24 34z" fill="#d7f5d9"/><path d="M22 36C16 10 34 0 50 0s36 8 28 40c-4-12-8-18-12-22-10 6-28 4-36 0-4 6-6 10-8 18z" fill="#12241a"/><path d="M34 34l12 4-11 5zM66 34l-12 4 11 5z" fill="#e5383b"/><path d="M40 50h20l-4 6-3-4-3 5-3-5-3 4z" fill="#3a0008"/>'),
  tiger_head: svg('<circle cx="22" cy="24" r="13" fill="#e08a2a"/><circle cx="78" cy="24" r="13" fill="#e08a2a"/><circle cx="50" cy="52" r="40" fill="#f2a03d"/><path d="M50 12l-5 14h10zM30 18l6 12M70 18l-6 12M12 46l16 4M12 60l16-2M88 46l-16 4M88 60l-16-2" stroke="#2a140a" stroke-width="6" stroke-linecap="round" fill="#2a140a"/><ellipse cx="50" cy="68" rx="22" ry="16" fill="#fbefe6"/><path d="M42 58h16l-8 9z" fill="#2a140a"/><path d="M34 74h32l-4 14-5-8-7 9-7-9-5 8z" fill="#8f1020"/><path d="M36 74l5 10 4-10zM64 74l-5 10-4-10z" fill="#fff"/><path d="M26 42l14 5-13 6zM74 42l-14 5 13 6z" fill="#fff3a0"/><circle cx="33" cy="47" r="3"/><circle cx="67" cy="47" r="3"/>'),
  spear: svg('<path d="M47 24h6v74h-6z" fill="#8a5a3a"/><path d="M50 0l11 22-11 10-11-10z" fill="#dfe7f2" stroke="#8d99ae" stroke-width="2"/><path d="M42 30h16l4 12-6-3-6 5-6-5-6 3z" fill="#c8442f"/>'),
  eye: svg('<path d="M2 50C18 22 32 14 50 14s32 8 48 36C82 78 68 86 50 86S18 78 2 50z" fill="#f4ecd2" stroke="#b5892a" stroke-width="4"/><circle cx="50" cy="50" r="24" fill="#2f7fe0"/><circle cx="50" cy="50" r="11" fill="#0b1130"/><path d="M50 26v-8M50 82v-8M26 50h-8M82 50h-8" stroke="#8fd3ff" stroke-width="3"/><circle cx="42" cy="41" r="5" fill="#fff"/>'),
  sticks: svg('<g stroke="#f2d9a0" stroke-width="5" stroke-linecap="round"><path d="M34 44L24 10M42 44L38 6M58 44L62 8M66 44L78 12"/></g><path d="M24 40h52l-6 54H30z" fill="#b3452a"/><path d="M24 40h52l-1 8H25z" fill="#e2a83a"/><circle cx="50" cy="70" r="11" fill="none" stroke="#ffd166" stroke-width="4"/>'),
  stick: svg('<path d="M46 4h8v92h-8z" fill="#f2d9a0"/><path d="M46 4h8v22h-8z" fill="#e5383b"/>'),
  compass: svg('<circle cx="50" cy="50" r="46" fill="#7a2a1a" stroke="#e2c98a" stroke-width="4"/><circle cx="50" cy="50" r="34" fill="none" stroke="#e2c98a" stroke-width="2" stroke-dasharray="3 5"/><g stroke="#e2c98a" stroke-width="4"><path d="M50 8v8M50 84v8M8 50h8M84 50h8M20 20l6 6M74 74l6 6M80 20l-6 6M26 74l-6 6"/></g><circle cx="50" cy="50" r="20" fill="#f4ecd2"/>'),
  needle: svg('<path d="M50 14l7 36h-14z" fill="#e5383b"/><path d="M50 86l7-36h-14z" fill="#2a3a5a"/><circle cx="50" cy="50" r="5" fill="#ffd166"/>'),
  temple: svg('<path d="M2 44C18 40 30 26 50 16c20 10 32 24 48 28l-6 10H8z" fill="#b3402a"/><path d="M2 44c8 0 12-4 16-8M98 44c-8 0-12-4-16-8" stroke="#ffd166" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 6l6 10H44z" fill="#ffd166"/><path d="M16 54h68v38H16z" fill="#5a2a1a"/><path d="M22 54h7v38h-7zM71 54h7v38h-7z" fill="#c8442f"/><path d="M36 60h28v32H36z" fill="#ffd98a"/><path d="M50 60v32" stroke="#8a5a1a" stroke-width="3"/><path d="M10 92h80v6H10z" fill="#8d99ae"/>'),
  lantern: svg('<path d="M50 0v16" stroke="#c9a46a" stroke-width="4"/><path d="M34 16h32v7H34zM34 77h32v7H34z" fill="#8a5a1a"/><ellipse cx="50" cy="50" rx="32" ry="29" fill="#e5483b"/><g fill="none" stroke="#ffb27a" stroke-width="3"><ellipse cx="50" cy="50" rx="18" ry="29"/><path d="M50 21v58"/></g><path d="M44 84h12l-3 14h-6z" fill="#ffd166"/>'),
  home: svg('<path d="M2 48L50 10l48 38-8 6-40-32-40 32z" fill="#8a6a3a"/><path d="M14 50L50 22l36 28v44H14z" fill="#4a3a5a"/><path d="M42 62h16v32H42z" fill="#2a1a2a"/><path class="mx-win" d="M20 58h16v14H20zM64 58h16v14H64z" fill="#1a1426"/><path d="M28 58v14M20 65h16M72 58v14M64 65h16" stroke="#2a1a2a" stroke-width="2"/>'),
  dagger: svg('<path d="M50 98L41 40h18z" fill="#dfe7f2"/><path d="M50 98V40h9z" fill="#a9b4c6"/><path d="M28 34h44v8H28z" fill="#e2a83a"/><path d="M45 8h10v26H45z" fill="#5a2a1a"/><circle cx="50" cy="7" r="6" fill="#e5383b"/>'),
  cloud: svg('<g fill="#cfd3ff"><circle cx="30" cy="54" r="22"/><circle cx="54" cy="40" r="28"/><circle cx="76" cy="56" r="20"/><circle cx="50" cy="64" r="24"/><circle cx="20" cy="88" r="6"/><circle cx="32" cy="80" r="8"/></g>'),
  cracker: svg('<path d="M50 0c8 12-10 18 0 30" stroke="#f2d9a0" stroke-width="4" fill="none"/><g fill="#e5383b" stroke="#8f1020" stroke-width="2"><path d="M26 28h18v22H26zM56 28h18v22H56zM26 52h18v22H26zM56 52h18v22H56zM26 76h18v22H26zM56 76h18v22H56z"/></g><path d="M50 26v72" stroke="#ffd166" stroke-width="4"/>'),
  tail: svg('<path d="M50 100C20 70 24 30 50 0c26 30 30 70 0 100z" fill="#f2903d"/><path d="M50 0c12 14 18 26 19 38-12-7-26-7-38 0C32 26 38 14 50 0z" fill="#fff3e0"/>'),
  scroll: svg('<path d="M18 14h64v72H18z" fill="#f4e6c0"/><path d="M12 8h76v12H12zM12 80h76v12H12z" fill="#8a5a3a"/><path d="M28 32h44M28 42h44M28 52h30" stroke="#8a6a3a" stroke-width="4"/><circle cx="66" cy="64" r="11" fill="#c8442f"/><path d="M66 57l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z" fill="#ffd166"/>'),
  plate: svg('<ellipse cx="50" cy="70" rx="46" ry="20" fill="#e8ecf5" stroke="#7a8db0" stroke-width="3"/><ellipse cx="50" cy="68" rx="34" ry="13" fill="#c9d1e0"/><g stroke="#8a5a1a" stroke-width="2"><circle cx="36" cy="66" r="8" fill="#e2a83a"/><circle cx="54" cy="70" r="8" fill="#f4ecd2"/><circle cx="66" cy="62" r="8" fill="#e2a83a"/><circle cx="49" cy="59" r="8" fill="#f4ecd2"/></g>'),
  bowl: svg('<path d="M8 66C8 30 28 14 50 14s42 16 42 52z" fill="#3f6fb0" stroke="#e8ecf5" stroke-width="4"/><path d="M36 8h28v10H36z" fill="#e8ecf5"/><path d="M22 52c8-8 14 6 22 0s14 6 22 0 10 4 14 0" stroke="#e8ecf5" stroke-width="4" fill="none"/>'),
  beads: svg(Array.from({ length: 16 }, (_, k) => `<circle cx="${(50 + Math.cos(k / 8 * Math.PI) * 40).toFixed(1)}" cy="${(46 + Math.sin(k / 8 * Math.PI) * 40).toFixed(1)}" r="7.5" fill="${k % 8 ? '#8a4a2a' : '#ffd166'}" stroke="#3a1a0a" stroke-width="1.5"/>`).join('') + '<path d="M46 88h8l3 12H43z" fill="#c8442f"/>'),
  block: svg('<path d="M8 60C8 32 28 18 54 20c24 2 38 18 38 38S76 92 50 92 8 82 8 60z" fill="#b3602a"/><path d="M20 66c18 8 42 8 62-2" stroke="#3a1a0a" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="74" cy="44" r="6" fill="#3a1a0a"/><path d="M20 40c8-8 18-12 28-12" stroke="#e8a060" stroke-width="5" fill="none" stroke-linecap="round"/>'),
  mallet: svg('<path d="M46 34h8v62h-8z" fill="#8a5a3a"/><circle cx="50" cy="22" r="20" fill="#c8442f"/><circle cx="44" cy="16" r="5" fill="#ff9a7a"/>'),
  basket: svg('<path d="M14 46h72l-10 46H24z" fill="#c9a46a"/><path d="M18 58h64M21 70h58M24 82h52M34 46l4 46M50 46v46M66 46l-4 46" stroke="#8a6a3a" stroke-width="3"/><ellipse cx="50" cy="46" rx="38" ry="10" fill="#4a3018"/><path d="M28 42c10 6 34 6 44 0" stroke="#8a6a3a" stroke-width="3" fill="none"/>'),
  cup: svg('<path d="M16 40h54v22c0 18-10 28-27 28S16 80 16 62z" fill="#3f6fb0"/><path d="M70 46c20-4 20 24 0 22" fill="none" stroke="#3f6fb0" stroke-width="7"/><ellipse cx="43" cy="40" rx="27" ry="7" fill="#7a9a3a"/><path d="M32 28c-6-8 6-10 0-20M50 28c-6-8 6-10 0-20" stroke="#e8ecf5" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  fang2: svg('<path d="M18 6h64v16H18z" fill="#5a0d18"/><path d="M24 20h20L36 78zM56 20h20L64 78z" fill="#fbefe6"/><path d="M35 66l3 14-5-4zM63 66l3 14-5-4z" fill="#ff2d4d"/>'),
};
const half = (up) => svg(`<path d="M4 ${up ? 96 : 4}C4 ${up ? 30 : 70} 30 ${up ? 8 : 92} 50 ${up ? 8 : 92}s46 ${up ? 22 : -22} 46 ${up ? 88 : -88}" fill="none" stroke="#8d99ae" stroke-width="9"/><g fill="#dfe7f2">${[14, 28, 44, 60, 76].map((x, k) => { const y = up ? [56, 30, 16, 20, 38][k] : [44, 70, 84, 80, 62][k], d = up ? 22 : -22; return `<path d="M${x - 7} ${y}L${x + 3} ${y + d}L${x + 11} ${y - (up ? 2 : -2)}z"/>`; }).join('')}</g>`);

const CSS = `
.mx-row.n9{--cw:clamp(58px,16vw,84px);gap:8px}.mx-row.n9 .wfx-card{padding:5px;border-radius:10px}.mx-row.n9 .wfx-card>b{font-size:12px;padding-top:4px}
.mx-float{left:50%;top:-26%;width:88%;margin-left:-44%;aspect-ratio:1}
.mx-full{inset:-8% -14%}
.mx-under{left:-16%;width:132%;bottom:-34%;aspect-ratio:1}
.mx-hall{left:-62%;width:224%;bottom:-6%;aspect-ratio:1;z-index:-1}.mx .wfx-hold:has(>.mx-hall){isolation:isolate;margin-top:22%}
.mx-lock{inset:-9% -24% -5%}.mx-grab{left:-12%;width:124%;bottom:-16%;aspect-ratio:1}.mx-rip{inset:-6% -14%}
.mx-tiger{left:50%;top:50%;width:min(86vw,420px);height:min(86vw,420px);margin:calc(min(86vw,420px)/-2)}
/* jail bars, over one card or over the whole screen */
.mx-bars{position:absolute;inset:-6% -8%;display:flex;justify-content:space-around;border:8px solid #4a5468;border-radius:10px;background:rgba(6,8,20,.25);box-shadow:0 6px 18px rgba(0,0,0,.6)}
.mx-bars i{width:9px;background:linear-gradient(90deg,#4a5468,#c9d1e0 45%,#4a5468)}
.mx-cell{position:absolute;inset:0;display:flex;justify-content:space-around;pointer-events:none}
.mx-cell i{width:clamp(14px,4.4vw,30px);background:linear-gradient(90deg,#2a3244,#aab4c8 45%,#2a3244);box-shadow:0 0 18px #000}
.mx-jailed .wfx-cap{background:rgba(6,8,20,.86);padding:14px 18px;border-radius:16px}
.mx-venom{position:absolute;inset:9px 9px 34px;border-radius:12px;background:radial-gradient(circle at 50% 30%,rgba(255,30,60,.9),rgba(120,0,40,.55) 45%,transparent 75%);pointer-events:none}
.mx-drop{position:absolute;top:-16%;width:12px;height:18px;border-radius:50% 50% 50% 50%/70% 70% 40% 40%;background:#ff2d4d}
.mx-gum i{position:absolute;inset:34% 12%;border-radius:40%;background:linear-gradient(#ff9aa8,#c8506a);box-shadow:0 4px 10px rgba(0,0,0,.5)}
.mx-green{position:absolute;inset:0;border-radius:18px;background:radial-gradient(circle,rgba(90,255,140,.15),rgba(20,120,60,.6));box-shadow:0 0 46px 12px rgba(90,255,140,.6);pointer-events:none}
/* scales */
.mx-scale{position:relative;width:min(86vw,430px);--cw:clamp(92px,27vw,136px);padding:56px 0 30px}
.mx-beam2{position:absolute;left:8%;right:8%;top:30px;height:10px;border-radius:6px;background:linear-gradient(#ffe29a,#b5892a);transform-origin:50% 50%}
.mx-beam2::before{content:"";position:absolute;left:50%;top:-24px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#ffd166}
.mx-pans{display:flex;justify-content:space-between}.mx-pans .wfx-hold::before{content:"";position:absolute;left:50%;bottom:100%;width:3px;height:26px;background:#e2c98a}
.mx-count{left:50%;bottom:0;margin-left:-42px;width:84px;height:84px}
.mx-count b{position:absolute;inset:0;display:grid;place-items:center;font:800 30px "Baloo 2",sans-serif;color:#8f1020}
.mx-house{position:relative;width:min(58vw,250px);aspect-ratio:1}
.mx-pane{position:absolute;width:7.6%;height:9.6%;border-radius:2px;background:#120c1a;box-shadow:0 0 3px 1px #120c1a}
.mx-house .mx-lamp{position:absolute;right:-16%;top:24%;width:36%;aspect-ratio:1;transform-origin:50% 0}
.mx-bubble{position:relative;display:grid;place-items:center;width:min(84vw,380px);aspect-ratio:1.1}
.mx-bubble>.mx-art{inset:0}.mx-bubble .wfx-hold{--cw:clamp(96px,26vw,132px);margin-top:-6%}
.mx-dusk{position:absolute;inset:0;background:linear-gradient(180deg,#1a1440,#7a2a4a 55%,#e8793a)}
.mx-dusk+.mx-sink{position:absolute;left:50%;bottom:8%;width:150px;height:150px;margin-left:-75px;border-radius:50%;background:radial-gradient(circle,#ffe29a,#ff8a3a 70%);box-shadow:0 0 90px 30px rgba(255,150,60,.6)}
.mx-band{position:absolute;left:-8%;width:116%;height:17%;background:repeating-linear-gradient(90deg,#fbefe6 0 10px,#eadccd 10px 13px);box-shadow:0 2px 6px rgba(0,0,0,.4);transform-origin:0 50%}
.mx-thread{position:absolute;left:30%;top:44%;width:40%;height:5px;border-radius:3px;background:#e5383b;box-shadow:0 0 12px #ff5a5a;transform-origin:0 50%}
.mx-tails{position:absolute;left:50%;bottom:24%;width:0;height:0}.mx-tails>i{position:absolute;left:-40px;bottom:0;width:80px;height:calc(var(--cw)*1.75);transform-origin:50% 100%}
.mx-tails .mx-s{height:100%}
.mx-knock{position:relative;width:min(46vw,200px);aspect-ratio:1}.mx-knock .mx-mal{position:absolute;right:-34%;top:-34%;width:62%;aspect-ratio:1;transform-origin:60% 100%}
.mx-wave{position:absolute;left:50%;top:56%;width:130px;height:130px;margin:-65px;border-radius:50%;border:5px solid #ffd166;opacity:0}
:is(.mx-jt,.mx-house,.mx-dish,.mx-knock,.mx-cup,.mx-tails,.mx-count) .wfx-pic{-webkit-mask:none;mask:none;filter:url(#wfx-key)}
.mx-dish{position:relative;width:min(52vw,220px);aspect-ratio:1}.mx-dish .mx-lidbowl{position:absolute;inset:6% 8% auto;aspect-ratio:1}
`;

export function villageScenes(K, T) {
  const { A, W, hold, fadeIn, pic, has, rnd, TEETH, BURST, ROPE } = K;
  const { b, names, one, face, row, scene, glow, shake, pop, slam, fall, uncover, dropRope, ropeAway, hide, OWN } = T;
  const art = (id, cls = '') => `<div class="mx-art ${cls}">${pic(id) || ART[id]}</div>`;
  const extra = (id, cls) => (has(id) ? `<div class="mx-art ${cls}">${pic(id)}</div>` : ''); // painted only
  const swing = (el, deg = 14, ms = 1500) => A(el, [0, deg, -deg * 0.8, deg * 0.5, -deg * 0.3, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: ms, easing: 'ease-in-out' });
  const grey = (el) => A(el, [{ filter: 'none' }, { filter: 'grayscale(.85) brightness(.7)' }], 500);
  const puffs = (n, rgb) => Array.from({ length: n }, () => `<i class="mx-puff" style="left:${rnd(5, 85).toFixed(0)}%;top:${rnd(10, 85).toFixed(0)}%;background:radial-gradient(circle,rgba(${rgb},.75),transparent 68%)"></i>`).join('');
  const drift = (els) => els.forEach((el, k) => A(el, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: 0.5 }, { transform: 'scale(1.9) translateY(-14px)', opacity: 0.55 }], { duration: 1500, delay: k * 70 }));
  const bars = () => extra('jail', 'mx-lock') || '<div class="mx-bars">' + '<i></i>'.repeat(5) + '</div>';
  // The painted house has lit windows; dark panes cover them until the watchman knows.
  const house = () => (has('home') ? `${pic('home')}<i class="mx-pane" style="left:28%;top:55.4%"></i><i class="mx-pane" style="left:66.4%;top:57.4%"></i>` : ART.home);
  const drop = (el, ms = 420) => A(el, [{ transform: 'translateY(-80vh)' }, { transform: 'translateY(0)', offset: 0.7 }, { transform: 'translateY(-10px)', offset: 0.84 }, { transform: 'none' }], { duration: ms, easing: 'ease-in' });
  // The communal house comes down around somebody; the village and the sexton see the same picture.
  const shelter = (v, e, cap) => scene('', one(v, e.i, art('temple', 'mx-hall')), cap, async (st, q) => {
    await fadeIn(q('.wfx-card'), 300);
    await A(q('.mx-hall'), [{ transform: 'translateY(40vh) scale(.8)', opacity: 0 }, { transform: 'translateY(-8px)', opacity: 1, offset: 0.8 }, { transform: 'none', opacity: 1 }], 700);
    A(q('.wfx-card'), [{ transform: 'none' }, { transform: 'translateY(19%) scale(.6)' }], 500);
    glow(q('.wfx-card'), '255,205,110');
    await fadeIn(q('.wfx-cap'), 400);
    await hold(1500);
  });
  const cloudOver = (v, e, cap, out) => scene('', `<div class="mx-bubble">${art('cloud')}${one(v, e.i)}</div>`, cap, async (st, q) => {
    A(q('.wfx-hold'), [{ opacity: 0 }, { opacity: 0 }], 10);
    await A(q('.mx-bubble>.mx-art'), [{ transform: `translateY(${out ? -40 : 46}vh) scale(.3)`, opacity: 0 }, { transform: 'none', opacity: 0.95 }], { duration: 1100, easing: 'ease-in-out' });
    await A(q('.wfx-hold'), [{ opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0)' }], 800);
    glow(q('.wfx-card'), '170,170,255');
    await fadeIn(q('.wfx-cap'), 400);
    await hold(1600);
  });

  const scenes = {
    /* ----- Keeping someone alive ----- */
    bodyguard: (v, e) => scene('', one(v, e.i, art('spear', 'mx-side l') + art('spear', 'mx-side')), t`Đêm nay bạn đứng gác cho ${b(v, e.i)}`, async (st, q, qa) => {
      fadeIn(q('.wfx-card'), 300);
      await Promise.all(qa('.mx-side').map((el, k) => A(el, [{ transform: `translateX(${k ? 60 : -60}vw)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.3,1.2,.5,1)' })));
      await Promise.all(qa('.mx-side').map((el, k) => A(el, [{ transform: 'none' }, { transform: `translate(${k ? -76 : 76}%,-22%) rotate(${k ? -30 : 30}deg) scale(2.3)` }], { duration: 350, easing: 'ease-in' })));
      shake(q('.wfx-card'), 3, 240);
      glow(q('.wfx-card'), '200,215,240');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),
    // The bodyguard learns whom his death saved.
    took: (v, e) => scene('', `<div class="wfx-pair"><div class="wfx-hold">${OWN(v)}<div class="wfx-jaw up">${TEETH(false)}</div><div class="wfx-jaw dn">${TEETH(true)}</div></div>${one(v, e.i)}</div>`, t`Bạn đã chết thay ${b(v, e.i)}`, async (st, q, qa) => {
      const [own, other] = qa('.wfx-pair>.wfx-hold');
      fadeIn(other, 300);
      await A(own, [{ transform: 'translateX(-60vw)', opacity: 0 }, { transform: 'translateX(26%)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'ease-out' });
      const bite = (s) => [{ transform: `translateY(${s * 150}%)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.5 }, { transform: `translateY(${s * 130}%)`, opacity: 0 }];
      A(q('.wfx-jaw.up'), bite(-1), 700);
      A(q('.wfx-jaw.dn'), bite(1), 700);
      await W(350);
      await fall(own.querySelector('.wfx-card'), -1, 650, 60);
      glow(other.querySelector('.wfx-card'), '255,209,102');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    jail: (v, e) => scene('', one(v, e.i, bars()), t`${b(v, e.i)} bị nhốt tới sáng`, async (st, q) => {
      await fadeIn(q('.wfx-card'), 300);
      await drop(q('.mx-bars,.mx-lock'));
      shake(q('.wfx-hold'), 5, 260);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),
    // The prisoner sees it from inside the cell.
    jailed: () => scene('mx-jailed', '', t('Bạn bị nhốt tới sáng: không làm được gì, nhưng cũng không ai hại được bạn'), async (st, q, qa) => {
      await Promise.all(qa('.mx-cell i').map((el, k) => A(el, [{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 380, delay: k * 45, easing: 'ease-in' })));
      shake(q('.mx-cell'), 7, 300);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }, '<div class="mx-cell">' + '<i></i>'.repeat(6) + '</div>'),
    refuge: (v, e) => shelter(v, e, t`Bạn mời ${b(v, e.i)} vào đình lánh nạn`),
    sheltered: (v, e) => shelter(v, e, t`${b(v, e.i)} ở trong đình: hôm nay không bỏ phiếu và không bị bỏ phiếu`),

    /* ----- Finding out ----- */
    fortune: (v, e) => scene('', one(v, e.i, art('sticks', 'mx-side l') + art('stick', 'mx-side')), e.hit ? t`Quẻ báo: ${b(v, e.i)} có việc ban đêm` : t`Quẻ báo: ${b(v, e.i)} không có việc ban đêm`, async (st, q, qa) => {
      const [tube, stick] = qa('.mx-side');
      hide(stick);
      fadeIn(q('.wfx-card'), 300);
      await pop(tube, 350);
      await A(tube, [0, 16, -14, 16, -12, 14, -8, 0].map((d) => ({ transform: `rotate(${d}deg) translateY(${d ? -6 : 0}px)` })), 900);
      await A(stick, [{ transform: 'translate(-190%,-20%) rotate(-30deg) scale(.5)', opacity: 0 }, { transform: 'translate(-90%,-110%) rotate(200deg)', opacity: 1, offset: 0.55 }, { transform: 'rotate(372deg)', opacity: 1 }], 800);
      glow(q('.wfx-card'), e.hit ? '255,120,80' : '140,220,180');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    warlock: (v, e) => scene('', one(v, e.i, art('eye', 'mx-over')), e.hit ? t`${b(v, e.i)} có mắt thần!` : t`${b(v, e.i)} không có mắt thần`, async (st, q) => {
      fadeIn(q('.wfx-card'), 300);
      const eye = q('.mx-over');
      await A(eye, [{ transform: 'scale(1,.04)', opacity: 0 }, { transform: 'scale(1,.04)', opacity: 1, offset: 0.2 }, { transform: 'scale(1,1)', opacity: 1, offset: 0.5 }, { transform: 'scale(1,.1)', offset: 0.65 }, { transform: 'none', opacity: 1 }], 1300);
      if (e.hit) {
        glow(q('.wfx-card'), '80,170,255');
        await A(eye, [{ transform: 'none' }, { transform: 'scale(1.25)', offset: 0.4 }, { transform: 'scale(1.05)' }], 500);
      } else await A(eye, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1,.05)', opacity: 0.6 }], 450);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    weigh: (v, e) => scene('', `<div class="mx-scale"><div class="mx-beam2"></div><div class="mx-pans">${one(v, e.i)}${one(v, e.j)}</div></div>`, e.same ? t`${b(v, e.i)} và ${b(v, e.j)} cùng phe` : t`${b(v, e.i)} và ${b(v, e.j)} khác phe`, async (st, q, qa) => {
      await Promise.all(qa('.wfx-hold').map((el) => A(el, [{ transform: 'translateY(-40vh)', opacity: 0 }, { transform: 'none', opacity: 1 }], 500)));
      const end = e.same ? 0 : 9, tilt = [0, 12, -10, 7, -4, end];
      A(q('.mx-beam2'), tilt.map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 1700, easing: 'ease-in-out' });
      await Promise.all(qa('.wfx-hold').map((el, k) => A(el, tilt.map((d) => ({ transform: `translateY(${(k ? 1 : -1) * d * 2.6}px)` })), { duration: 1700, easing: 'ease-in-out' })));
      qa('.wfx-card').forEach((el) => glow(el, e.same ? '120,220,150' : '255,110,80'));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    compass: (v, e) => scene('', `<div style="position:relative;padding-bottom:78px">${row(v, e.list)}<div class="mx-art mx-count">${pic('compass') || ART.compass}<div class="mx-art mx-ndl" style="inset:0">${ART.needle}</div><b>${e.n}</b></div></div>`, t`Quanh nhà ${b(v, e.i)} có ${e.n} con sói`, async (st, q, qa) => {
      hide(q('.mx-count b'));
      qa('.wfx-hold').forEach((el, k) => fadeIn(el, 350, k * 120));
      await pop(q('.mx-count'), 450);
      await A(q('.mx-ndl'), [{ transform: 'rotate(0)' }, { transform: 'rotate(1130deg)', offset: 0.8 }, { transform: 'rotate(1080deg)' }], { duration: 1500, easing: 'cubic-bezier(.2,.6,.2,1)' });
      A(q('.mx-ndl'), [{ opacity: 1 }, { opacity: 0 }], 250);
      await pop(q('.mx-count b'), 350);
      if (e.n) qa('.wfx-card').forEach((el) => glow(el, '255,110,80'));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1900);
    }),
    trap: (v, e) => scene('', `${one(v, e.i)}<div class="mx-tr"><div class="mx-jt">${pic('trap') || half(true)}</div></div>`, t`Bẫy đã đặt trước nhà ${b(v, e.i)}`, async (st, q) => {
      fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-tr'), [{ transform: 'translateY(30vh)', opacity: 0 }, { transform: 'none', opacity: 1 }], 500);
      if (has('trap')) await A(q('.mx-jt'), [{ transform: 'scaleY(.35)' }, { transform: 'scaleY(1.12)', offset: 0.7 }, { transform: 'none' }], 600); // painted open already
      else await A(q('.mx-jt'), [{ transform: 'perspective(500px) rotateX(0)' }, { transform: 'perspective(500px) rotateX(-52deg)' }], { duration: 700, easing: 'ease-in-out' });
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1400);
    }),
    snap: (v, e) => scene('', one(v, e.i, `<div class="mx-art mx-full">${half(true)}</div><div class="mx-art mx-full">${half(false)}</div>`), t`Bẫy kẹp trúng ${b(v, e.i)}: đó là một con sói!`, async (st, q, qa) => {
      const [up, dn] = qa('.mx-full');
      hide(up);
      hide(dn);
      await fadeIn(q('.wfx-card'), 350);
      await W(250);
      const close = (s) => [{ transform: `translateY(${s * 60}%) rotate(${s * 8}deg)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.6 }, { transform: `translateY(${s * 5}%)`, opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }];
      A(up, close(-1), { duration: 320, easing: 'ease-in' });
      await A(dn, close(1), { duration: 320, easing: 'ease-in' });
      shake(q('.wfx-hold'), 11, 480);
      glow(q('.wfx-card'), '255,59,59');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    watch: (v, e) => scene('', `<div class="mx-house">${house()}<div class="mx-lamp">${pic('lantern') || ART.lantern}</div></div>`, t`Đêm nay bạn rình trước nhà ${b(v, e.i)}`, async (st, q) => {
      fadeIn(q('.mx-house'), 400);
      await A(q('.mx-lamp'), [{ opacity: 0, transform: 'translateX(50vw)' }, { opacity: 1, transform: 'none' }], 800);
      swing(q('.mx-lamp'));
      await fadeIn(q('.wfx-cap'), 400, 200);
      await hold(1500);
    }),
    lit: (v, e) => scene('', `<div class="mx-house">${house()}</div>`, e.up ? t`Nhà ${b(v, e.i)} đêm qua có sáng đèn` : t`Nhà ${b(v, e.i)} đêm qua tối om, không ai thức`, async (st, q, qa) => {
      const win = q('.mx-win'), panes = qa('.mx-pane');
      await fadeIn(q('.mx-house'), 400);
      if (e.up && panes.length) await Promise.all(panes.map((el) => A(el, [{ opacity: 1 }, { opacity: 0.1, offset: 0.2 }, { opacity: 0.85, offset: 0.35 }, { opacity: 0 }], 900)));
      else if (e.up) await A(win, [{ fill: '#1a1426' }, { fill: '#ffd98a', offset: 0.2 }, { fill: '#3a2a26', offset: 0.35 }, { fill: '#ffe29a' }], 900);
      else await A(q('.mx-house'), [{ filter: 'none' }, { filter: 'brightness(.55)' }], 900);
      if (e.up) A(win || q('.mx-house'), [{ filter: 'drop-shadow(0 0 0 #ffd166)' }, { filter: 'drop-shadow(0 0 9px #ffd166)' }], 400);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    // What some roles know from the start.
    gossip: (v, e) => scene('', `${row(v, e.list)}<div class="mx-cup">${pic('cup') || ART.cup}</div>`, t`Nghe đồn trong ${names(v, e.list)} có ít nhất một con sói`, async (st, q, qa) => {
      await pop(q('.mx-cup'), 400);
      await Promise.all(qa('.wfx-hold').map((el, k) => A(el, [{ transform: 'translateY(24vh) scale(.2)', opacity: 0 }, { transform: 'translateY(-8px) scale(1.05)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: k * 220 })));
      qa('.wfx-card').forEach((el) => glow(el, '255,150,70', 1200));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }),
    attendant: (v, e) => e.list.length
      ? scene('', `<div style="position:relative">${row(v, e.list)}<div class="mx-art mx-orb">${T.orb()}</div></div>`, t`Một trong hai người này là Tiên tri: ${names(v, e.list)}`, async (st, q, qa) => {
        qa('.wfx-hold').forEach((el, k) => fadeIn(el, 350, k * 150));
        await A(q('.mx-orb'), [{ transform: 'translateX(0) translateY(-30vh)', opacity: 0 }, { transform: 'translateX(-90%)', opacity: 1, offset: 0.25 }, { transform: 'translateX(90%)', offset: 0.5 }, { transform: 'translateX(-90%)', offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 2000, easing: 'ease-in-out' });
        qa('.wfx-card').forEach((el) => glow(el, '140,120,255'));
        await fadeIn(q('.wfx-cap'), 400);
        await hold(1900);
      })
      : scene('', `<div class="mx-dish">${T.orb()}</div>`, t('Làng này không có Tiên tri'), async (st, q) => {
        await A(q('.mx-dish'), [{ opacity: 0, filter: 'none' }, { opacity: 1, filter: 'none', offset: 0.4 }, { opacity: 0.7, filter: 'grayscale(1) brightness(.5)' }], 1300);
        await fadeIn(q('.wfx-cap'), 400);
        await hold(1500);
      }),
    creditor: (v, e) => scene('', `<div class="mx-row">${e.list.map((i) => one(v, i, `<span class="mx-stamp">${t`Con nợ`}</span>`)).join('')}</div>`, t`Hai con nợ của bạn: ${names(v, e.list)}`, async (st, q, qa) => {
      const stamps = qa('.mx-stamp');
      stamps.forEach(hide);
      await Promise.all(qa('.wfx-hold').map((el, k) => fadeIn(el, 350, k * 150)));
      for (const el of stamps) await slam(el, 380);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1900);
    }),

    /* ----- Wolves and things in the dark ----- */
    gorge: (v, e) => scene('', one(v, e.i, `<div class="wfx-jaw up">${TEETH(false)}</div><div class="wfx-jaw dn">${TEETH(true)}</div>${extra('gorge', 'mx-over mx-lunge')}`), t`Bạn cắn thêm ${b(v, e.i)}`, async (st, q) => {
      await fadeIn(q('.wfx-card'), 300);
      if (q('.mx-lunge')) await A(q('.mx-lunge'), [{ transform: 'translateY(-40vh) scale(.3)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 800, easing: 'ease-in' });
      const snap = (s) => [0, 1, 2].flatMap((k) => [{ transform: `translateY(${s * 120}%)`, opacity: k ? 1 : 0, offset: k / 3 }, { transform: 'translateY(0)', opacity: 1, offset: k / 3 + 0.2 }]).concat({ transform: `translateY(${s * 130}%)`, opacity: 0 });
      A(q('.wfx-jaw.up'), snap(-1), 1300);
      A(q('.wfx-jaw.dn'), snap(1), 1300);
      for (const s of [0.8, 0.62, 0.46]) {
        await W(260);
        shake(q('.wfx-hold'), 8, 160);
        await A(q('.wfx-card'), [{ clipPath: `polygon(0 0,100% 0,100% ${Math.min(100, s * 125)}%,0 ${Math.min(100, s * 125)}%)` }, { clipPath: `polygon(0 0,100% 0,100% ${s * 100}%,82% ${s * 100 - 9}%,66% ${s * 100 + 3}%,50% ${s * 100 - 9}%,34% ${s * 100 + 3}%,18% ${s * 100 - 9}%,0 ${s * 100}%)` }], 170);
      }
      await fadeIn(q('.wfx-cap'), 400, 200);
      await hold(1500);
    }),
    infect: (v, e) => scene('', one(v, e.i, `<div class="mx-venom"></div>${[30, 46, 62].map((x) => `<i class="mx-drop" style="left:${x}%"></i>`).join('')}${extra('infect', 'mx-over mx-mark')}${art('fang2', 'mx-float')}`), t`Nọc sói ngấm vào ${b(v, e.i)}`, async (st, q, qa) => {
      hide(q('.mx-venom'));
      if (q('.mx-mark')) hide(q('.mx-mark'));
      qa('.mx-drop').forEach(hide);
      fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-float'), [{ transform: 'translateY(-50vh)', opacity: 0 }, { transform: 'none', opacity: 1 }], 500);
      await Promise.all(qa('.mx-drop').map((el, k) => A(el, [{ transform: 'translateY(0) scale(.4)', opacity: 0 }, { transform: 'translateY(10px)', opacity: 1, offset: 0.3 }, { transform: 'translateY(120px)', opacity: 0 }], { duration: 650, delay: k * 200, easing: 'ease-in' })));
      A(q('.mx-venom'), [{ opacity: 0, clipPath: 'circle(0% at 50% 20%)' }, { opacity: 1, clipPath: 'circle(110% at 50% 20%)' }], 1000);
      if (q('.mx-mark')) slam(q('.mx-mark'), 450);
      await shake(q('.wfx-card'), 4, 700);
      glow(q('.wfx-card'), '255,50,80');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1600);
    }),
    // The head that flies at night with its entrails trailing.
    ghoul: (v, e) => scene('', one(v, e.i, `<div class="mx-green"></div>${extra('ghoul', 'mx-grab')}${art('ghoul_head', 'mx-float')}`), t`Ma cà rồng hút máu ${b(v, e.i)}: cuối ngày mai sẽ gục`, async (st, q) => {
      hide(q('.mx-green'));
      if (q('.mx-grab')) hide(q('.mx-grab'));
      fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-float'), [{ transform: 'translate(-50vw,-30vh) rotate(-20deg) scale(.6)', opacity: 0 }, { transform: 'translate(30vw,-16vh) rotate(16deg) scale(.8)', opacity: 1, offset: 0.45 }, { transform: 'translate(-10vw,-8vh) rotate(-8deg)', offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 1600, easing: 'ease-in-out' });
      A(q('.mx-green'), [{ opacity: 0 }, { opacity: 1 }], 700);
      if (q('.mx-grab')) A(q('.mx-grab'), [{ transform: 'translateY(90%) rotate(14deg)', opacity: 0 }, { transform: 'translateY(-8%)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 600);
      await shake(q('.wfx-card'), 4, 600);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1600);
    }),
    kin: (v, e) => scene('mx-mates', row(v, e.list, 'mx-top'), t`Ma cà rồng cùng hội với bạn: ${names(v, e.list)}`, async (st, q, qa) => {
      await Promise.all(qa('.wfx-hold').map((el, k) => A(el, [{ transform: `translate(${k % 2 ? 40 : -40}vw,-24vh) rotate(${k % 2 ? 24 : -24}deg)`, opacity: 0 }, { transform: 'translateY(-12px)', opacity: 1, offset: 0.8 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: k * 160, easing: 'ease-in-out' })));
      qa('.wfx-card').forEach((el) => glow(el, '90,255,140'));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    // The victim of the ghouls and the mauled wrestler learn how long they have left.
    gutted: (v) => scene('', `<div class="wfx-hold">${OWN(v)}<div class="mx-green"></div>${art('ghoul_head', 'mx-float')}</div>`, t('Ma cà rồng đã ghé nhà bạn: trời tối là bạn gục'), async (st, q) => {
      await fadeIn(q('.wfx-card'), 300);
      A(q('.mx-green'), [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0.6, offset: 0.7 }, { opacity: 1 }], 1400);
      await A(q('.mx-float'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(14px,-18px) rotate(10deg)', opacity: 1, offset: 0.4 }, { transform: 'translate(0,-10vh) scale(.9)', opacity: 0.35 }], 1400);
      q('.wfx-cap').classList.add('bad');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }),
    wounded: (v) => scene('', `<div class="wfx-hold">${OWN(v)}<div class="mx-venom"></div><div class="mx-band" style="top:26%;rotate:-14deg"></div><div class="mx-band" style="top:52%;rotate:9deg"></div></div>`, t('Bạn bị cắn trọng thương, chỉ gượng được tới cuối ngày'), async (st, q, qa) => {
      qa('.mx-band').forEach(hide);
      await fadeIn(q('.wfx-card'), 300);
      shake(q('.wfx-hold'), 9, 420);
      await A(q('.mx-venom'), [{ opacity: 0 }, { opacity: 0.9 }], 420);
      for (const el of qa('.mx-band')) await A(el, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'none', opacity: 1 }], 380);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }),
    tiger: (v, e) => scene('', one(v, e.i, extra('tiger', 'mx-rip')), t`Bạn vồ lấy ${b(v, e.i)}`, async (st, q) => {
      if (q('.mx-rip')) hide(q('.mx-rip'));
      await fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-tiger'), [{ transform: 'scale(.12)', opacity: 0, filter: 'brightness(0)' }, { transform: 'scale(.3)', opacity: 1, filter: 'brightness(.3)', offset: 0.55 }, { transform: 'scale(1.15)', opacity: 1, filter: 'brightness(1)' }], { duration: 1000, easing: 'ease-in' });
      shake(st, 12, 420);
      if (q('.mx-rip')) A(q('.mx-rip'), [{ clipPath: 'inset(0 0 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 300, easing: 'ease-in' });
      A(q('.wfx-card'), [{ transform: 'none', filter: 'none' }, { transform: 'translateY(16px) rotate(-9deg)', filter: 'grayscale(.6) brightness(.8)' }], 400);
      await A(q('.mx-tiger'), [{ transform: 'scale(1.15)', opacity: 1 }, { transform: 'translateY(-34%) scale(.5)', opacity: 1 }], 500);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1600);
    }, art('tiger_head', 'mx-tiger')),
    sick: (v, e) => scene('', one(v, e.i, puffs(9, '150,200,60')), t('Con mồi mang dịch: đêm mai cả bầy không đi săn được'), async (st, q, qa) => {
      await fadeIn(q('.wfx-card'), 300);
      drift(qa('.mx-puff'));
      await shake(q('.wfx-card'), 3, 900);
      glow(q('.wfx-card'), '150,200,60');
      q('.wfx-cap').classList.add('bad');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    // Seen by the dying only: the pyro and the wolf his crackers took along.
    boom: (v, e) => scene('', one(v, e.i, art('cracker', 'mx-side l') + Array.from({ length: 6 }, (_, k) => `<div class="mx-art mx-bang" style="left:${[-30, 40, 0, 66, 14, 50][k]}%;top:${[4, -6, 44, 30, 70, 62][k]}%">${BURST}</div>`).join('')), v.me === e.i ? t('Con mồi giắt đầy pháo: bạn nổ tung theo nó!') : t`Pháo nổ kéo theo một con sói: ${b(v, e.i)}!`, async (st, q, qa) => {
      qa('.mx-bang').forEach(hide);
      await fadeIn(q('.wfx-card'), 300);
      await pop(q('.mx-side'), 300);
      await Promise.all(qa('.mx-bang').map((el, k) => A(el, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.7) rotate(30deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(50deg)', opacity: 0 }], { duration: 380, delay: k * 150 })).concat(shake(st, 9, 1000)));
      A(q('.mx-side'), [{ opacity: 1 }, { opacity: 0 }], 200);
      await fall(q('.wfx-card'), 1, 600, 70);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    // The fox sees why it died: the seer's light burned its disguise away.
    exposed: (v) => scene('', `<div class="wfx-hold"><div class="mx-tails">${Array.from({ length: 9 }, () => `<i>${pic('tail') || ART.tail}</i>`).join('')}</div>${OWN(v)}</div>`, t('Mắt thần soi thấu lốt cáo của bạn'), async (st, q, qa) => {
      await fadeIn(q('.wfx-card'), 300);
      A(q('.mx-flash'), [{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.12 }], 900);
      await Promise.all(qa('.mx-tails>i').map((el, k) => A(el, [{ transform: 'rotate(0) scaleY(.2)', opacity: 0 }, { transform: `rotate(${(k - 4) * 21}deg) scaleY(1.08)`, opacity: 1, offset: 0.8 }, { transform: `rotate(${(k - 4) * 21}deg)`, opacity: 1 }], { duration: 800, delay: k * 40 })));
      await grey(q('.wfx-card'));
      q('.wfx-cap').classList.add('bad');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1900);
    }, '<div class="mx-flash" style="background:#8fd3ff"></div>'),
    // Tiger and fox: the pack's bite does nothing to them.
    shrug: (v) => scene('', `<div class="wfx-hold">${OWN(v)}<div class="wfx-jaw up">${TEETH(false)}</div><div class="wfx-jaw dn">${TEETH(true)}</div></div>`, t('Sói cắn bạn đêm qua nhưng chẳng làm gì được bạn'), async (st, q) => {
      await fadeIn(q('.wfx-card'), 300);
      const bounce = (s) => [{ transform: `translateY(${s * 150}%)`, opacity: 0 }, { transform: `translateY(${s * 14}%)`, opacity: 1, offset: 0.3 }, { transform: `translateY(${s * 60}%) rotate(${s * 8}deg)`, opacity: 1, offset: 0.45 }, { transform: `translateY(${s * 14}%)`, opacity: 1, offset: 0.6 }, { transform: `translate(${s * 60}%,${s * 190}%) rotate(${s * 50}deg)`, opacity: 0 }];
      A(q('.wfx-jaw.up'), bounce(-1), 1200);
      A(q('.wfx-jaw.dn'), bounce(1), 1200);
      await W(720);
      await A(q('.wfx-card'), [{ transform: 'none' }, { transform: 'rotate(-5deg) scale(1.05)' }, { transform: 'rotate(4deg) scale(1.05)' }, { transform: 'none' }], 500);
      glow(q('.wfx-card'), '255,160,60');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }),
    // The last wolf has no teeth: bare gums bump against nothing.
    gummy: (v) => scene('', `<div class="wfx-hold">${OWN(v)}<div class="wfx-jaw up mx-gum"><i></i></div><div class="wfx-jaw dn mx-gum"><i></i></div></div>`, t('Bạn là con sói cuối cùng, mà với hàm răng này thì không cắn nổi ai'), async (st, q) => {
      await fadeIn(q('.wfx-card'), 300);
      const chew = (s) => [{ transform: `translateY(${s * 120}%)`, opacity: 0 }, ...[0.2, 0.5, 0.8].flatMap((o) => [{ transform: `translateY(${s * 4}%) scaleY(.86)`, opacity: 1, offset: o }, { transform: `translateY(${s * 46}%)`, opacity: 1, offset: o + 0.13 }]), { transform: `translateY(${s * 52}%)`, opacity: 1 }];
      A(q('.wfx-jaw.up'), chew(-1), 1700);
      await A(q('.wfx-jaw.dn'), chew(1), 1700);
      grey(q('.wfx-card'));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }),
    // The night after the plague the pack stays in bed.
    bedrest: (v) => scene('', `<div class="wfx-hold">${OWN(v)}${puffs(7, '150,200,60')}</div><div class="mx-steps"><i class="mx-z">z</i><i class="mx-z">z</i><i class="mx-z">Z</i></div>`, t('Cả bầy đổ bệnh: đêm nay không đi săn được'), async (st, q, qa) => {
      await fadeIn(q('.wfx-card'), 300);
      drift(qa('.mx-puff'));
      await A(q('.wfx-card'), [{ transform: 'none' }, { transform: 'rotate(-10deg) translateY(8px)' }], { duration: 900, easing: 'ease-in-out' });
      await Promise.all(qa('.mx-z').map((el, k) => A(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: k * 220 })));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    stab: (v, e) => scene('', one(v, e.i, art('dagger', 'mx-over')), t`Nhát dao đã nhắm vào ${b(v, e.i)}`, async (st, q) => {
      await fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-over'), [{ transform: 'translate(54vw,-40vh) rotate(800deg) scale(.7)', opacity: 0 }, { transform: 'translate(36vw,-26vh) rotate(560deg) scale(.7)', opacity: 1, offset: 0.3 }, { transform: 'translate(22%,-34%) rotate(24deg) scale(.8)', opacity: 1 }], { duration: 750, easing: 'ease-in' });
      shake(q('.wfx-hold'), 8, 320);
      glow(q('.wfx-card'), '220,230,255');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),
    dream: (v, e) => cloudOver(v, e, t`Đêm nay bạn báo mộng về ${b(v, e.i)}`, false),

    /* ----- Promises, bets and inheritances ----- */
    heir: (v, e) => scene('', one(v, e.i, art('scroll', 'mx-side')), t`Khi ${b(v, e.i)} chết, bạn sẽ nhận vai của họ`, async (st, q) => {
      fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-side'), [{ transform: 'scaleY(.12)', opacity: 0 }, { transform: 'scaleY(.12)', opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'ease-in-out' });
      glow(q('.wfx-card'), '226,201,138');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),
    inherit: (v, e) => scene('', `<div class="wfx-pair">${one(v, e.from)}<div class="wfx-hold">${face(v, e.i, 'heir')}<div class="mx-face">${face(v, e.i, e.role)}</div></div>${art('scroll', 'mx-will')}</div>`, t`${b(v, e.from)} đã chết, bạn thừa kế vai <b>${ROLES[e.role]?.n || '?'}</b>`, async (st, q, qa) => {
      const [from] = qa('.wfx-pair>.wfx-hold');
      A(q('.mx-face'), [{ clipPath: 'circle(0% at 50% 45%)' }, { clipPath: 'circle(0% at 50% 45%)' }], 10);
      hide(q('.mx-will'));
      await Promise.all(qa('.wfx-pair>.wfx-hold').map((el) => fadeIn(el, 350)));
      grey(from);
      A(from, [{ transform: 'none' }, { transform: 'rotate(-6deg) translateY(8px)' }], 500);
      await A(q('.mx-will'), [{ transform: 'translateX(-110%) scale(.6)', opacity: 0 }, { transform: 'translateX(-60%) translateY(-60%)', opacity: 1, offset: 0.3 }, { transform: 'translateX(70%)', opacity: 1, offset: 0.85 }, { transform: 'translateX(70%) scale(1.3)', opacity: 0 }], { duration: 1200, easing: 'ease-in-out' });
      await uncover(q('.mx-face'), 600);
      glow(q('.mx-face .wfx-card'), '255,209,102');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2100);
    }),
    bet: (v, e) => scene('', `<div class="mx-dish">${pic('plate') || ART.plate}<div class="mx-lidbowl">${pic('bowl') || ART.bowl}</div></div>`, e.side === 'village' ? t('Bạn đặt cửa: phe dân thắng') : e.side === 'wolf' ? t('Bạn đặt cửa: phe sói thắng') : t('Bạn đặt cửa: một phe riêng thắng'), async (st, q) => {
      await pop(q('.mx-dish'), 400);
      await A(q('.mx-dish'), [0, -14, 14, -14, 12, -8, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 3}deg)` })), 900);
      await A(q('.mx-lidbowl'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(40%,-60%) rotate(24deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(60%,-80%) rotate(30deg)', opacity: 0 }], 700);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),
    pledge: (v, e) => scene('', `<div class="wfx-pair"><div class="wfx-hold">${OWN(v)}</div>${one(v, e.i)}<div class="mx-thread"></div></div>`, t`Nếu hôm nay ${b(v, e.i)} bị treo cổ, bạn chết thay`, async (st, q, qa) => {
      hide(q('.mx-thread'));
      await Promise.all(qa('.wfx-hold').map((el) => fadeIn(el, 350)));
      await A(q('.mx-thread'), [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'ease-in-out' });
      qa('.wfx-card').forEach((el) => glow(el, '255,90,90'));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1600);
    }),

    /* ----- Public: what the whole village sees ----- */
    omen: (v, e) => cloudOver(v, e, t`Cả làng cùng mơ một giấc mơ chỉ vào ${b(v, e.i)}`, true),
    hungry: () => scene('', `<div class="mx-dish">${pic('basket') || ART.basket}</div>`, t('Bà bán xôi không còn: từ nay chỉ được bàn một nửa thời gian'), async (st, q) => {
      await pop(q('.mx-dish'), 400);
      await A(q('.mx-dish'), [{ transform: 'none' }, { transform: 'rotate(-30deg) translateY(-10px)', offset: 0.4 }, { transform: 'rotate(24deg) translateY(-10px)', offset: 0.75 }, { transform: 'none' }], 1100);
      A(q('.mx-dish'), [{ filter: 'none' }, { filter: 'grayscale(.5) brightness(.75)' }], 500);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    crier: (v, e) => scene('', `<div class="mx-knock">${pic('block') || ART.block}<div class="mx-wave"></div><div class="mx-mal">${pic('mallet') || ART.mallet}</div></div>`, t`Cốc! Cốc! Cốc! ${b(v, e.i)} gõ mõ: hôm nay bỏ phiếu hai lượt`, async (st, q) => {
      await pop(q('.mx-knock'), 350);
      for (let k = 0; k < 3; k++) {
        await A(q('.mx-mal'), [{ transform: 'rotate(30deg)' }, { transform: 'rotate(-34deg)', offset: 0.45 }, { transform: 'rotate(0)' }], { duration: 340, easing: 'ease-in-out' });
        A(q('.mx-wave'), [{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(3)', opacity: 0 }], 600);
        shake(q('.mx-knock'), 4, 140);
      }
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    monk: (v, e) => scene('', one(v, e.i, ROPE + art('beads', 'mx-full')), t`Chỉ hơn một phiếu: Sư cụ xin tha cho ${b(v, e.i)}`, async (st, q) => {
      hide(q('.mx-full'));
      fadeIn(q('.wfx-card'), 300);
      await dropRope(q);
      await A(q('.mx-full'), [{ transform: 'translateY(-40vh) scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], 700);
      ropeAway(q);
      A(q('.mx-full'), [{ transform: 'rotate(0)' }, { transform: 'rotate(45deg)' }], 1400);
      glow(q('.wfx-card'), '255,209,102');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    martyr: (v, e) => scene('', `<div class="wfx-pair">${one(v, e.i)}${one(v, e.j, ROPE)}</div>`, t`Người tử vì đạo ${b(v, e.i)} bước lên chết thay ${b(v, e.j)}`, async (st, q, qa) => {
      const [hero, other] = qa('.wfx-pair>.wfx-hold');
      hide(hero);
      fadeIn(other, 300);
      await dropRope(q);
      await W(250);
      await A(hero, [{ transform: 'translateX(-60vw)', opacity: 0 }, { transform: 'translateX(34%)', opacity: 1, offset: 0.7 }, { transform: 'translateX(20%)', opacity: 1 }], 600);
      A(q('.wfx-rope'), [{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-75vh)' }], 400);
      await A(other, [{ transform: 'none' }, { transform: 'translateX(16%) rotate(5deg)' }], 300);
      glow(hero.querySelector('.wfx-card'), '255,209,102');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1600);
    }),
    // Those who voted for the scholar hang their heads.
    shame: (v, e) => scene('', row(v, e.list.slice(0, 12)), t('Ai đã bỏ phiếu cho Thầy đồ phải hổ thẹn: ngày mai không được bỏ phiếu'), async (st, q, qa) => {
      await Promise.all(qa('.wfx-hold').map((el, k) => fadeIn(el, 300, k * 70)));
      await Promise.all(qa('.wfx-card').map((el, k) => A(el, [{ transform: 'perspective(400px) rotateX(0)', filter: 'none' }, { transform: 'perspective(400px) rotateX(-34deg) translateY(6px)', filter: 'grayscale(.7) brightness(.65)' }], { duration: 600, delay: k * 60 })));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    // Wounds from the night before take their toll at nightfall.
    dusk: (v, e) => scene('mx-dk', row(v, e.dead), t`Trời vừa tối, ${names(v, e.dead)} gục chết`, async (st, q, qa) => {
      A(q('.mx-dusk'), [{ opacity: 0 }, { opacity: 0.94 }], 600);
      A(q('.mx-sink'), [{ transform: 'translateY(-30vh)' }, { transform: 'translateY(34vh)' }], { duration: 2400, easing: 'ease-in' });
      await Promise.all(qa('.wfx-hold').map((el, k) => fadeIn(el, 350, 300 + k * 120)));
      for (const [k, el] of qa('.wfx-card').entries()) await A(el, [{ transform: 'none', filter: 'none' }, { transform: `translateY(22px) rotate(${k % 2 ? 13 : -13}deg)`, filter: 'grayscale(.85) brightness(.65)' }], { duration: 500, easing: 'cubic-bezier(.55,0,.9,.6)' });
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1600);
    }, '<div class="mx-dusk"></div><div class="mx-sink"></div>'),
  };
  return { scenes, CSS: CSS + `.mx-puff{position:absolute;width:90px;height:90px;margin:-45px;border-radius:50%;pointer-events:none}.mx-bang{width:84px;height:84px}.mx-cup{width:96px;height:96px}.mx-orb{left:50%;top:-34px;width:78px;height:78px;margin-left:-39px}.mx-will{left:50%;top:26%;width:84px;height:84px;margin-left:-42px}.mx-tr{position:relative;width:150px;height:80px;margin-top:-18px}.mx-jt{position:absolute;left:0;bottom:4px;width:150px;height:120px;transform-origin:50% 100%}` };
}
