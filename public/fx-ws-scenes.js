// More Ma Sói animations: one scene per moment that fx-werewolf.js does not draw itself.
// fx-werewolf.js calls makeScenes(kit) with its toolkit and merges the result into its table (event k -> scene).
// The village-folklore roles have theirs in fx-ws-village.js, built with the same toolkit.
// Every scene ends on a frame that tells the result by itself: under reduced motion only that frame is shown.
// Painted art (public/img/fx/manifest.js) replaces a drawing when its id exists: medicine, lens, crown, jester,
// medal, fang, orb, ballot, gun, bear_sleep. Same format as the other emblems: one object on black, square.
import { t, loc } from './i18n.js';
import { ROLES } from './ws-roles.js';
import { villageScenes } from './fx-ws-village.js';

const svg = (body, cls = '', vb = '0 0 100 100') => `<svg class="mx-s ${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const ART = {
  medicine: svg('<path d="M14 48h72c0 26-14 42-36 42S14 74 14 48z" fill="#8a5a3a"/><path d="M10 42h80v10H10z" fill="#a8734a"/><path d="M60 44L82 8l8 5-20 33z" fill="#d9b88a"/><path d="M26 42c2-12 12-16 22-12 2-10 14-12 20-2 2 4 0 10-2 14z" fill="#5fbf6a"/><path d="M36 40c2-8 8-11 14-10" stroke="#2f7d45" stroke-width="3" fill="none"/>'),
  lens: svg('<circle cx="50" cy="50" r="44" fill="rgba(150,90,255,.12)" stroke="#b58cff" stroke-width="6"/><circle cx="50" cy="50" r="36" fill="none" stroke="#e9dcff" stroke-width="1.5" stroke-dasharray="4 7"/><path d="M50 2v12M50 86v12M2 50h12M86 50h12" stroke="#e9dcff" stroke-width="4"/>'),
  crown: svg('<path d="M12 74L6 28l24 20 20-34 20 34 24-20-6 46z" fill="#ffd166" stroke="#a86a12" stroke-width="3" stroke-linejoin="round"/><path d="M12 74h76v10H12z" fill="#e2a83a"/><circle cx="50" cy="58" r="6" fill="#e5383b"/><circle cx="27" cy="61" r="4" fill="#5a9bff"/><circle cx="73" cy="61" r="4" fill="#5a9bff"/>'),
  jester: svg('<path d="M18 78C6 60 2 40 12 24c10 10 18 14 24 30z" fill="#e5383b"/><path d="M82 78c12-18 16-38 6-54-10 10-18 14-24 30z" fill="#3d7de0"/><path d="M20 80c0-34 12-60 30-68 18 8 30 34 30 68z" fill="#ffd166"/><path d="M16 76h68v12H16z" fill="#7a3fa0"/><g fill="#fff3c4" stroke="#a86a12" stroke-width="2"><circle cx="12" cy="22" r="7"/><circle cx="50" cy="10" r="7"/><circle cx="88" cy="22" r="7"/></g>'),
  medal: svg('<path d="M30 4h16l10 34H42zM70 4H54L44 38h14z" fill="#c8442f"/><circle cx="50" cy="64" r="30" fill="#ffd166" stroke="#a86a12" stroke-width="4"/><path d="M50 44l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#fff3c4"/>'),
  fang: svg('<path d="M22 10h24c2 24-2 40-12 52C24 50 20 32 22 10z" fill="#fbefe6"/><path d="M56 8h24c2 18 0 30-4 40l-8-6-6 8C56 38 54 24 56 8z" fill="#fbefe6"/><path d="M68 62l8 6-8 26-10-24z" fill="#e8d5c8" transform="rotate(24 68 74)"/><path d="M60 50l8-8 8 6" stroke="#b3001b" stroke-width="3" fill="none"/>'),
  orb: svg('<circle cx="50" cy="50" r="40" fill="#4a3a9a"/><circle cx="50" cy="50" r="40" fill="none" stroke="#c9b8ff" stroke-width="4"/><path d="M16 50c12-18 22-24 34-24s22 6 34 24c-12 18-22 24-34 24S28 68 16 50z" fill="#f4ecd2"/><circle cx="50" cy="50" r="14" fill="#3fa0e0"/><circle cx="50" cy="50" r="6" fill="#141a3a"/><circle cx="36" cy="26" r="6" fill="#fff" opacity=".6"/>'),
  ballot: svg('<path d="M10 46h80v46H10z" fill="#8a5a3a"/><path d="M6 38h88v12H6z" fill="#a8734a"/><path d="M30 42h40v5H30z" fill="#2a140a"/><circle cx="50" cy="72" r="10" fill="none" stroke="#e2c98a" stroke-width="4"/>'),
  gun: svg('<path d="M6 34h66v10H6z" fill="#8d99ae"/><path d="M54 30h26c8 0 14 4 14 12v42H76L70 56H54z" fill="#7a4a2a"/><path d="M50 46c0 12 14 12 16 2" stroke="#c9d1e0" stroke-width="4" fill="none"/><path d="M62 24l10-6v14z" fill="#5a6478"/>'),
  eyes: svg('<path d="M4 50C16 26 32 16 50 16s34 10 46 34C84 74 68 84 50 84S16 74 4 50z" fill="#f4ecd2"/><circle cx="50" cy="50" r="20" fill="#7a4a2a"/><circle cx="50" cy="50" r="10" fill="#1a0b0b"/><circle cx="43" cy="42" r="5" fill="#fff"/>'),
  red: svg('<path d="M4 30c14-4 28 2 38 18-16 6-30 0-38-18zM96 30c-14-4-28 2-38 18 16 6 30 0 38-18z" fill="#ff3b3b"/><path d="M24 34v10M76 34v10" stroke="#2a0008" stroke-width="5" stroke-linecap="round"/>'),
  foot: svg('<ellipse cx="50" cy="62" rx="18" ry="28" fill="#c9cfee"/><g fill="#c9cfee"><circle cx="30" cy="24" r="7"/><circle cx="44" cy="16" r="8"/><circle cx="60" cy="18" r="7"/><circle cx="72" cy="28" r="6"/></g>'),
  heart: svg('<path d="M50 90C18 64 6 48 6 30 6 14 18 6 30 6c10 0 17 6 20 14C53 12 60 6 70 6c12 0 24 8 24 24 0 18-12 34-44 60z" fill="#e5383b" stroke="#ffb3b3" stroke-width="3"/>'),
  bear_sleep: svg('<path d="M8 78C4 50 26 30 54 32c26 2 42 20 40 46z" fill="#6b3f24"/><circle cx="30" cy="62" r="21" fill="#7d4c2c"/><circle cx="15" cy="45" r="8" fill="#6b3f24"/><circle cx="43" cy="43" r="8" fill="#6b3f24"/><ellipse cx="28" cy="71" rx="10" ry="8" fill="#c79a6b"/><ellipse cx="28" cy="67" rx="4" ry="3" fill="#2a140a"/><path d="M14 58q4 4 9 0M34 58q4 4 9 0" stroke="#2a140a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 78h92v6H4z" fill="#4a2a18" opacity=".6"/>'),
  leaf: svg('<path d="M4 50C24 18 62 14 96 50 62 86 24 82 4 50z" fill="#5fbf6a"/><path d="M8 50h80" stroke="#2f7d45" stroke-width="4"/>'),
};
const CSS = `
.mx{background:rgba(6,8,26,.82)}
.mx-s{display:block;width:100%;height:100%;overflow:visible}
.mx-art{position:absolute;pointer-events:none;display:grid;place-items:center}
.mx-art .wfx-pic{-webkit-mask:none;mask:none;filter:url(#wfx-key)}
.mx-low{left:8%;width:84%;bottom:-24%;aspect-ratio:1}
.mx-over{left:50%;top:44%;width:calc(var(--cw)*1.2);height:calc(var(--cw)*1.2);margin:calc(var(--cw)*-.6)}
.mx-side{right:-42%;bottom:10%;width:66%;aspect-ratio:1}.mx-side.l{right:auto;left:-42%}
.mx-hat{left:50%;bottom:86%;width:calc(var(--cw)*.74);height:calc(var(--cw)*.74);margin-left:calc(var(--cw)*-.37)}
.mx-badge{position:absolute;right:-12px;bottom:-10px;min-width:54px;padding:4px 10px;border-radius:999px;background:#b3001b;color:#fff;font:800 26px/1.2 "Baloo 2",sans-serif;box-shadow:0 4px 14px #000}
.mx-stamp{position:absolute;left:50%;top:62%;translate:-50% 0;padding:3px 12px;border-radius:8px;background:#b3001b;color:#fff;font:800 16px/1.15 "Baloo 2",sans-serif;width:max-content;max-width:122%;text-align:center}
.mx-leaf{position:absolute;left:50%;top:46%;width:30px;height:30px;margin:-15px}
/* several player cards side by side */
.mx-row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;max-width:min(92vw,560px)}
.mx-row.n3{--cw:clamp(92px,26vw,130px)}.mx-row.n5{--cw:clamp(74px,20vw,104px)}
.mx-row.n5 .wfx-card{padding:6px;border-radius:12px}.mx-row.n5 .wfx-card>b{font-size:14px}
.mx-duel{--cw:clamp(110px,33vw,160px);display:flex;gap:clamp(22px,9vw,70px);position:relative}
/* a second face laid over a card and revealed */
.mx-face{position:absolute;inset:0}
.mx-face .wfx-card{height:100%}
/* peeking */
.mx-lid{position:absolute;left:-30%;width:160%;height:62%;background:#05030c;pointer-events:none}
.mx-lid.up{top:-6%;border-radius:0 0 50% 50%;border-bottom:6px solid #3a2230}.mx-lid.dn{bottom:-6%;border-radius:50% 50% 0 0;border-top:6px solid #3a2230}
.mx .wfx-mid{z-index:1}.mx-peek .wfx-mid{z-index:auto}.mx-lid{z-index:2}.mx-peek .wfx-cap,.mx-peek .mx-red{z-index:3}.mx-peek .wfx-cap{position:relative}
.mx-red{position:absolute;width:74px;height:74px;opacity:0;filter:drop-shadow(0 0 12px #ff2020)}
.mx-beam{position:absolute;left:50%;top:44%;width:clamp(230px,66vw,320px);aspect-ratio:1;margin:calc(clamp(230px,66vw,320px)/-2);border-radius:50%;box-shadow:0 0 0 200vmax rgba(4,3,12,.93),inset 0 0 50px 14px rgba(255,236,170,.4);pointer-events:none;z-index:1}
.mx-beam~.wfx-mid .wfx-cap,.mx-top{position:relative;z-index:2}
.mx-caught .wfx-cap{z-index:2;position:relative}.mx-caught .wfx-mid{z-index:auto}
/* night watch */
.mx-eyes{display:flex;gap:14px;justify-content:center}.mx-eyes>div{width:clamp(58px,17vw,84px)}
.mx-steps{display:flex;gap:10px;justify-content:center;height:34px}.mx-steps i{width:26px;height:34px;display:block}.mx-steps i:nth-child(even){translate:0 10px}
.mx-z{font:800 34px "Baloo 2",sans-serif;color:#c9cfee;font-style:normal}
.mx-mates .wfx-moon{position:absolute;left:50%;top:-34px;translate:-50% 0;z-index:-1}
.mx-nap{width:clamp(150px,46vw,230px)}.wfx-growl.mx-nap>svg{width:100%}
.mx-ring{position:absolute;left:50%;top:40%;width:120px;height:120px;margin:-60px;border-radius:50%;border:4px solid #f4ecd2;opacity:0}
.mx-hb{left:22%;top:20%;width:56%;aspect-ratio:1}
.mx-half{position:absolute;inset:0}.mx-half.l{clip-path:polygon(0 0,50% 0,42% 30%,58% 55%,48% 100%,0 100%)}.mx-half.r{clip-path:polygon(100% 0,50% 0,42% 30%,58% 55%,48% 100%,100% 100%)}
.mx-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.mx-streak{position:absolute;top:40%;left:26%;width:48%;height:5px;border-radius:3px;background:linear-gradient(90deg,transparent,#fff3b0);opacity:0;transform-origin:0 50%}
.mx-fire{position:absolute;left:78%;top:26%;width:70px;height:70px;opacity:0}
.mx-gun{left:58%;top:38%;width:78px;height:78px;transform:scaleX(-1)}
.mx-tall{height:44vh;display:grid;place-items:end center;position:relative;width:60px}
.mx-ballot{position:absolute;left:50%;bottom:9vh;width:110px;margin-left:-55px;pointer-events:none}
.mx-paper{position:absolute;left:50%;top:-34px;width:52px;height:38px;margin-left:-26px;border-radius:4px;background:#fbefe6;box-shadow:0 3px 8px rgba(0,0,0,.5);display:grid;place-items:center;font:800 12px "Baloo 2",sans-serif;color:#141a3a;overflow:hidden;padding:0 4px;white-space:nowrap}
.mx-box{position:relative;height:100px}.mx-in{inset:0}
.dead .mx-crack{position:absolute;left:18%;top:20%;width:64%;aspect-ratio:1}
`;

export function makeScenes(K) {
  const { A, W, hold, stage, root, fadeIn, card, nameOf, icon, pic, has, rnd, draw, h, TEETH, BOTTLE, ROPE, CROSS, BURST, CCLAW, SCRATCH } = K;
  const art = (id, cls = '') => `<div class="mx-art ${cls}">${pic(id) || ART[id]}</div>`;
  const b = (v, i) => `<b>${nameOf(v, i)}</b>`;
  const names = (v, l) => l.map((i) => b(v, i)).join(', ');
  const one = (v, i, extra = '') => `<div class="wfx-hold">${card(v, i)}${extra}</div>`;
  // A card showing a given role, whatever the viewer's list says about that player right now.
  const face = (v, i, role) => `<div class="wfx-card"><div class="wfx-por">${icon(role)}</div><b>${nameOf(v, i)}</b></div>`;
  const row = (v, l, cls = '') => `<div class="mx-row ${l.length > 6 ? 'n5 n9' : l.length > 4 ? 'n5' : l.length > 2 ? 'n3' : ''} ${cls}">${l.map((i) => one(v, i)).join('')}</div>`;
  const scene = (cls, inner, cap, play, behind = '') => stage('mx ' + cls, `${behind}<div class="wfx-mid">${inner}<p class="wfx-cap">${cap}</p></div>`, play);
  const glow = (el, rgb, ms = 900) => A(el, [{ boxShadow: `0 0 0 0 rgba(${rgb},0)` }, { boxShadow: `0 0 70px 20px rgba(${rgb},.9)`, offset: 0.35 }, { boxShadow: `0 0 36px 8px rgba(${rgb},.7)` }], ms);
  const shake = (el, px = 7, ms = 360) => A(el, [0, -px, px, -px * 0.7, px * 0.6, -px * 0.3, 0].map((x) => ({ transform: `translateX(${x}px)` })), ms);
  const pop = (el, ms = 450) => A(el, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], ms);
  const slam = (el, ms = 500) => A(el, [{ transform: 'scale(2.6) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: ms, easing: 'cubic-bezier(.5,0,.7,1)' });
  // Tip over towards one side and lose colour.
  const fall = (el, dir = 1, ms = 750, back = 30) => {
    const o = dir > 0 ? '100% 100%' : '0 100%';
    return A(el, [{ transform: 'none', filter: 'none', transformOrigin: o }, { transform: `translateX(${-back * dir}%) rotate(${82 * dir}deg)`, filter: 'grayscale(.85) brightness(.7)', transformOrigin: o }], { duration: ms, easing: 'cubic-bezier(.55,0,.9,.6)' });
  };
  const uncover = (el, ms = 800) => A(el, [{ clipPath: 'circle(0% at 50% 45%)' }, { clipPath: 'circle(95% at 50% 45%)' }], { duration: ms, easing: 'ease-in-out' });
  const dropRope = (q) => A(q('.wfx-rope'), [{ transform: 'translate(-50%,-70vh)' }, { transform: 'translate(-50%,0)', offset: 0.75 }, { transform: 'translate(-50%,-12px)', offset: 0.88 }, { transform: 'translate(-50%,0)' }], { duration: 700, easing: 'ease-in' });
  const ropeAway = (q) => A(q('.wfx-rope'), [{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,18px)', offset: 0.2 }, { transform: 'translate(-50%,-75vh) rotate(8deg)' }], { duration: 550, easing: 'ease-in' });
  const halves = (cls) => `<div class="${cls}"><div class="mx-half l">${ART.heart}</div><div class="mx-half r">${ART.heart}</div></div>`;
  const breakHeart = async (el) => {
    const [l, r] = el.querySelectorAll('.mx-half');
    await Promise.all([pop(l, 350), pop(r, 350)]);
    await W(150);
    A(l, [{ transform: 'none' }, { transform: 'translate(-16%,6%) rotate(-16deg)' }], 420);
    await A(r, [{ transform: 'none' }, { transform: 'translate(16%,6%) rotate(16deg)' }], 420);
  };

  const TURNED = loc({ sleeper: 'Một con sói đã chết: bạn tỉnh giấc ngủ đông và nhập bầy', tempted: 'Hai ngày liền không xử được ai: bạn mất niềm tin và hoá sói' });
  const scenes = {
    /* ----- Secret: what your own role does or learns ----- */
    // Thầy lang: herbs circle the patient and settle into a glow.
    doctor: (v, e) => scene('', one(v, e.i, Array.from({ length: 8 }, () => `<i class="mx-leaf">${ART.leaf}</i>`).join('') + art('medicine', 'mx-side l')), t`${b(v, e.i)} đã uống thuốc: đêm nay không gì giết được`, async (st, q, qa) => {
      fadeIn(q('.wfx-card'), 300);
      await pop(q('.mx-side'), 400);
      const R = q('.wfx-hold').offsetWidth;
      const at = (a, r) => `translate(${(Math.cos(a) * R * r).toFixed(1)}px,${(Math.sin(a) * R * r * 1.1).toFixed(1)}px) rotate(${(a * 57.3 + 90).toFixed(0)}deg)`;
      await Promise.all(qa('.mx-leaf').map((el, k) => A(el, Array.from({ length: 9 }, (_, s) => ({ transform: at(k * 0.785 + s * 0.7, s < 2 ? 0.2 + s * 0.28 : 0.76), opacity: s ? 1 : 0 })), { duration: 1300, delay: k * 35, easing: 'ease-in-out' })));
      glow(q('.wfx-card'), '120,220,120');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),

    // Sói tiên tri: a violet lens passes over the card and the true role shows through.
    look: (v, e) => scene('', one(v, e.i, `<div class="mx-face">${face(v, e.i, e.role)}</div>${art('lens', 'mx-over')}`), t`${b(v, e.i)} là <b>${ROLES[e.role]?.n || '?'}</b>`, async (st, q) => {
      A(q('.mx-face'), [{ clipPath: 'circle(0% at 50% 45%)' }, { clipPath: 'circle(0% at 50% 45%)' }], 10);
      fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-over'), [{ transform: 'translate(-60vw,-20vh) scale(.5)', opacity: 0 }, { transform: 'translate(24%,18%) scale(.8)', opacity: 1, offset: 0.55 }, { transform: 'translate(-16%,-10%) scale(.8)', offset: 0.8 }, { transform: 'none', opacity: 1 }], { duration: 1200, easing: 'ease-in-out' });
      uncover(q('.mx-face'), 700);
      await A(q('.mx-over'), [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.35) rotate(40deg)', opacity: 0.35 }], 700);
      glow(q('.mx-face .wfx-card'), '170,110,255');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),

    // Bé tò mò: eyelids open on a wolf; if it turned round, red eyes flare.
    peek: (v, e) => scene('mx-peek', `<div class="mx-top">${one(v, e.i)}</div>`, e.caught ? t`${b(v, e.i)} là sói… và nó đã nhìn thấy bạn!` : t`Hé mắt thấy rồi: ${b(v, e.i)} là sói!`, async (st, q, qa) => {
      const lid = (s) => [{ transform: 'translateY(0)' }, { transform: `translateY(${s * 26}%)`, offset: 0.3 }, { transform: `translateY(${s * 6}%)`, offset: 0.5 }, { transform: `translateY(${s * 74}%)` }];
      A(q('.mx-lid.up'), lid(-1), { duration: 1500, easing: 'ease-in-out' });
      await A(q('.mx-lid.dn'), lid(1), { duration: 1500, easing: 'ease-in-out' });
      glow(q('.wfx-card'), '255,70,60');
      if (e.caught) {
        shake(q('.wfx-hold'), 10, 420);
        qa('.mx-red').forEach((el, k) => A(el, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.5 }, { opacity: 1, transform: 'none' }], { duration: 500, delay: k * 90 }));
      }
      q('.wfx-cap').classList.toggle('bad', !!e.caught);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }, `<div class="mx-lid up"></div><div class="mx-lid dn"></div>${e.caught ? [[8, 14], [70, 10], [12, 78], [72, 74]].map(([x, y]) => `<div class="mx-red" style="left:${x}%;top:${y}%">${ART.red}</div>`).join('') : ''}`),

    // The pack's side of it: a beam sweeps the dark and stops on the girl.
    caught: (v, e) => scene('mx-caught', one(v, e.i), t`Bắt quả tang ${b(v, e.i)} đang nhìn trộm!`, async (st, q) => {
      await A(q('.mx-beam'), [{ transform: 'translate(-60vw,-30vh)' }, { transform: 'translate(50vw,-12vh)', offset: 0.4 }, { transform: 'translate(-26vw,26vh)', offset: 0.7 }, { transform: 'none' }], { duration: 1700, easing: 'ease-in-out' });
      shake(q('.wfx-card'), 8);
      await fadeIn(q('.wfx-cap'), 350);
      await hold(1600);
    }, '<div class="mx-beam"></div>'),

    // Kẻ mất ngủ: eyes open in the dark; footsteps pass the neighbours, or everybody snores.
    awake: (v, e) => scene('', `<div class="mx-eyes"><div>${ART.eyes}</div><div>${ART.eyes}</div></div>${row(v, e.nb)}<div class="mx-steps">${e.up ? Array.from({ length: 6 }, () => `<i>${ART.foot}</i>`).join('') : '<i class="mx-z">z</i><i class="mx-z">z</i><i class="mx-z">Z</i>'}</div>`, e.up ? t`Đêm qua có ít nhất một người thức dậy trong số: ${names(v, e.nb)}` : t`${names(v, e.nb)} ngủ yên cả đêm`, async (st, q, qa) => {
      await Promise.all(qa('.mx-eyes>div').map((el) => A(el, [{ transform: 'scaleY(.04)' }, { transform: 'scaleY(1)', offset: 0.35 }, { transform: 'scaleY(.1)', offset: 0.5 }, { transform: 'scaleY(1)' }], 900)));
      qa('.mx-row .wfx-hold').forEach((el, k) => fadeIn(el, 350, k * 120));
      if (e.up) qa('.mx-row .wfx-card').forEach((el) => glow(el, '255,209,102', 1400));
      await Promise.all(qa('.mx-steps i').map((el, k) => A(el, [{ opacity: 0, transform: e.up ? 'scale(1.5)' : 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 250 + k * 170 })));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }),

    // Già làng: the jaws close and break on him.
    tough: (v, e) => scene('', one(v, e.i, `<div class="wfx-jaw up">${TEETH(false)}</div><div class="wfx-jaw dn">${TEETH(true)}</div>${art('fang', 'mx-side')}`), t('Nanh sói gãy rồi! Bạn vẫn sống, nhưng lần sau thì không'), async (st, q) => {
      A(q('.mx-side'), [{ opacity: 0 }, { opacity: 0 }], 10);
      await fadeIn(q('.wfx-card'), 300);
      const bite = (s) => [{ transform: `translateY(${s * 150}%)`, opacity: 0 }, { transform: `translateY(${s * 60}%)`, opacity: 1, offset: 0.25 }, { transform: 'translateY(0)', opacity: 1, offset: 0.5 }, { transform: `translateY(${s * 14}%) rotate(${s * 6}deg)`, opacity: 1, offset: 0.62 }, { transform: `translateY(${s * 130}%) rotate(${s * 24}deg)`, opacity: 0 }];
      A(q('.wfx-jaw.up'), bite(-1), 1000);
      A(q('.wfx-jaw.dn'), bite(1), 1000);
      await W(520);
      shake(q('.wfx-card'), 9);
      glow(q('.wfx-card'), '255,209,102');
      await pop(q('.mx-side'), 450);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),

    // Kẻ bị nguyền: claws tear through the card from inside and a wolf looks out.
    turn: (v, e) => scene('', `<div class="mx-shk">${`<div class="wfx-hold">${face(v, e.i, e.old || 'unknown')}<div class="mx-face">${face(v, e.i, 'wolf')}</div><div class="wfx-cclaw">${pic('claw') || CCLAW}</div></div>`}</div>`, v.me === e.i ? (TURNED[e.old] || t('Bạn đã hoá sói! Từ đêm sau, đi săn cùng bầy')) : t`${b(v, e.i)} đã hoá sói và nhập bầy!`, async (st, q) => {
      A(q('.mx-face'), [{ clipPath: 'circle(0% at 50% 45%)' }, { clipPath: 'circle(0% at 50% 45%)' }], 10);
      await fadeIn(q('.wfx-card'), 300);
      await shake(q('.mx-shk'), 4, 500);
      shake(q('.mx-shk'), 10, 600);
      await K.drawClaw(q('.wfx-cclaw'), 200, 90);
      A(q('.mx-flash'), [{ opacity: 0 }, { opacity: 0.7, offset: 0.3 }, { opacity: 0 }], 420);
      await uncover(q('.mx-face'), 450);
      A(q('.wfx-cclaw'), [{ opacity: 1 }, { opacity: 0.25 }], 600);
      glow(q('.mx-face .wfx-card'), '255,59,59');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }, '<div class="mx-flash" style="background:#ff3b3b"></div>'),

    // Gã say: the bottle tips over, the blur clears, a new role looks back.
    sober: (v, e) => scene('', `<div class="wfx-hold">${face(v, e.i, 'drunk')}<div class="mx-face">${face(v, e.i, e.role)}</div><div class="mx-art mx-low">${BOTTLE('#e2a83a')}</div></div>`, t`Tỉnh rượu rồi! Bạn là <b>${ROLES[e.role]?.n || '?'}</b>`, async (st, q) => {
      A(q('.mx-face'), [{ opacity: 0 }, { opacity: 0 }], 10);
      await A(q('.wfx-card'), [{ transform: 'rotate(-5deg)', filter: 'blur(5px)', opacity: 0 }, { transform: 'rotate(6deg)', filter: 'blur(3px)', opacity: 1, offset: 0.3 }, { transform: 'rotate(-5deg)', filter: 'blur(4px)', offset: 0.65 }, { transform: 'none', filter: 'blur(2px)', opacity: 1 }], { duration: 1200, easing: 'ease-in-out' });
      A(q('.mx-low'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(40%,10%) rotate(100deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(60%,30%) rotate(120deg)', opacity: 0 }], { duration: 700, easing: 'ease-in' });
      await A(q('.mx-face'), [{ opacity: 0, filter: 'blur(9px)' }, { opacity: 1, filter: 'blur(0)' }], 900);
      glow(q('.mx-face .wfx-card'), '255,209,102');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }),

    // Tiên tri tập sự: the dead seer's orb floats down into the pupil's hands.
    gift: (v, e) => scene('', `<div class="wfx-hold">${face(v, e.i, 'apprentice')}<div class="mx-face">${face(v, e.i, 'seer')}</div>${art('orb', 'mx-over')}</div>`, t('Tiên tri đã mất. Từ đêm nay, bạn soi thay thầy'), async (st, q) => {
      A(q('.mx-face'), [{ clipPath: 'circle(0% at 50% 45%)' }, { clipPath: 'circle(0% at 50% 45%)' }], 10);
      fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-over'), [{ transform: 'translate(0,-60vh) scale(.5)', opacity: 0 }, { transform: 'translate(-30px,-26vh) scale(.6)', opacity: 1, offset: 0.4 }, { transform: 'translate(24px,-10vh) scale(.6)', offset: 0.7 }, { transform: 'scale(.6)', opacity: 1 }], { duration: 1500, easing: 'ease-in-out' });
      uncover(q('.mx-face'), 700);
      await A(q('.mx-over'), [{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], 700);
      glow(q('.mx-face .wfx-card'), '140,120,255');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1900);
    }),

    // Sói con is dead: red eyes open all around and the dark shakes.
    rage: (v, e) => scene('', `<div class="mx-top">${one(v, e.i, '<span class="mx-badge">×2</span>')}</div>`, t`Sói con ${b(v, e.i)} đã chết! Đêm tới bầy cắn HAI người`, async (st, q, qa) => {
      await fadeIn(q('.wfx-card'), 300);
      A(q('.wfx-card'), [{ filter: 'none' }, { filter: 'grayscale(.85) brightness(.7)' }], 500);
      A(q('.mx-badge'), [{ opacity: 0 }, { opacity: 0 }], 10);
      await Promise.all(qa('.mx-red').map((el, k) => A(el, [{ opacity: 0, transform: 'scaleY(.1)' }, { opacity: 1, transform: 'scale(1.3)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 320, delay: k * 110 })));
      shake(st, 10, 520);
      await slam(q('.mx-badge'), 450);
      q('.wfx-cap').classList.add('bad');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1800);
    }, [[6, 12], [70, 8], [38, 3], [4, 46], [76, 42], [10, 80], [68, 78], [40, 88]].map(([x, y]) => `<div class="mx-red" style="left:${x}%;top:${y}%">${ART.red}</div>`).join('')),

    // Night one: who belongs with whom.
    twins: (v, e) => scene('', `<div class="wfx-pair"><div class="wfx-hold">${face(v, v.me, 'twin')}</div><div class="wfx-hold">${face(v, e.i, 'twin')}</div><div class="mx-ring"></div></div>`, t`${b(v, e.i)} là anh em song sinh của bạn`, async (st, q, qa) => {
      await Promise.all(qa('.wfx-hold').map((el, k) => A(el, [{ transform: `translateX(${k ? 45 : -45}vw) scaleX(-1)`, opacity: 0 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.3,1.1,.5,1)' })));
      A(q('.mx-ring'), [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(3.4)', opacity: 0 }], 900);
      qa('.wfx-card').forEach((el) => glow(el, '255,236,170'));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    pack: (v, e) => scene('mx-mates', `<div class="wfx-moon${has('moon') ? ' img' : ''}">${pic('moon')}</div>${row(v, e.list, 'mx-top')}`, t`Bầy của bạn: ${names(v, e.list)}`, howl),
    // Tay sai knows the wolves; they do not know him.
    minion: (v, e) => scene('mx-mates', row(v, e.list, 'mx-top'), t`Chủ nhân của bạn: ${names(v, e.list)}. Chúng không biết bạn`, async (st, q, qa) => {
      await Promise.all(qa('.mx-red').map((el, k) => A(el, [{ opacity: 0, transform: 'scaleY(.1)' }, { opacity: 0.8, transform: 'none' }], { duration: 400, delay: k * 130 })));
      await Promise.all(qa('.wfx-hold').map((el, k) => A(el, [{ opacity: 0, transform: 'translateY(-24px) scale(1.1)', filter: 'brightness(0)' }, { opacity: 1, transform: 'none', filter: 'brightness(1)' }], { duration: 600, delay: k * 160 })));
      qa('.wfx-card').forEach((el) => glow(el, '255,70,60'));
      await fadeIn(q('.wfx-cap'), 400);
      await hold(2000);
    }, [[10, 10], [68, 12], [6, 76], [72, 78]].map(([x, y]) => `<div class="mx-red" style="left:${x}%;top:${y}%">${ART.red}</div>`).join('')),

    // Your own vote: a slip drops into the box. Small and quick, it never covers the page.
    ballot: async (v, e) => {
      const el = h(`<div class="mx-ballot"><div class="mx-paper">${e.i >= 0 ? nameOf(v, e.i) : t('Trắng')}</div><div class="mx-box">${art('ballot', 'mx-in')}</div></div>`);
      root().append(el);
      await A(el, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], 200);
      await A(el.querySelector('.mx-paper'), [{ transform: 'translateY(-26px) rotate(-8deg)', clipPath: 'inset(0 0 0 0)' }, { transform: 'translateY(34px)', clipPath: 'inset(0 0 0 0)', offset: 0.55 }, { transform: 'translateY(72px)', clipPath: 'inset(0 0 100% 0)' }], { duration: 620, easing: 'ease-in' });
      await A(el.querySelector('.mx-box'), [{ transform: 'none' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], 180);
      await A(el, [{ opacity: 1 }, { opacity: 0 }], 260);
      el.remove();
    },

    /* ----- Public: what the whole village sees ----- */
    // Lý trưởng: the medal is stamped on his card; his vote counts twice.
    mayor: (v, e) => scene('', one(v, e.i, `${art('medal', 'mx-side l')}<span class="mx-badge">×2</span>`), t`${b(v, e.i)} là Lý trưởng: lá phiếu tính gấp đôi`, async (st, q) => {
      A(q('.mx-badge'), [{ opacity: 0 }, { opacity: 0 }], 10);
      await fadeIn(q('.wfx-card'), 300);
      await slam(q('.mx-side'), 550);
      glow(q('.wfx-card'), '255,209,102');
      await pop(q('.mx-badge'), 400);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),
    // Cậu ấm: the rope is on him when the crown flares, and it snaps away.
    spared: (v, e) => scene('', one(v, e.i, ROPE + art('crown', 'mx-hat')), t`${b(v, e.i)} là Cậu ấm! Làng tha cho lần này`, async (st, q) => {
      A(q('.mx-hat'), [{ opacity: 0 }, { opacity: 0 }], 10);
      fadeIn(q('.wfx-card'), 300);
      await dropRope(q);
      await shake(q('.wfx-card'), 5, 500);
      glow(q('.wfx-card'), '255,209,102');
      A(q('.mx-flash'), [{ opacity: 0 }, { opacity: 0.6, offset: 0.25 }, { opacity: 0 }], 420);
      ropeAway(q);
      await pop(q('.mx-hat'), 550);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }, '<div class="mx-flash" style="background:#ffd166"></div>'),
    // Thằng khờ: he twirls out of the noose, bells ringing, and loses his vote.
    fool: (v, e) => scene('', one(v, e.i, `${ROPE}${art('jester', 'mx-hat')}<span class="mx-stamp">${t`Mất quyền bỏ phiếu`}</span>`), t`${b(v, e.i)} là Thằng khờ, làng không nỡ treo`, async (st, q) => {
      A(q('.mx-hat'), [{ opacity: 0 }, { opacity: 0 }], 10);
      A(q('.mx-stamp'), [{ opacity: 0 }, { opacity: 0 }], 10);
      fadeIn(q('.wfx-card'), 300);
      await dropRope(q);
      ropeAway(q);
      await A(q('.wfx-card'), [{ transform: 'perspective(700px) rotateY(0)' }, { transform: 'perspective(700px) rotateY(720deg)' }], { duration: 1000, easing: 'ease-in-out' });
      await A(q('.mx-hat'), [{ transform: 'translateY(-80px) rotate(-40deg)', opacity: 0 }, { transform: 'rotate(14deg)', opacity: 1, offset: 0.6 }, { transform: 'rotate(-8deg)', offset: 0.8 }, { transform: 'none', opacity: 1 }], 650);
      await slam(q('.mx-stamp'), 400);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }),
    // The vote ends without a victim: the noose swings empty and goes back up.
    nohang: (v, e) => scene('', `<div class="mx-tall">${ROPE.replace('wfx-rope', 'wfx-rope mx-empty')}</div>`, e.tie ? t('Phiếu hoà: hôm nay không ai bị treo cổ') : t('Làng không treo cổ ai hôm nay'), async (st, q) => {
      await dropRope(q);
      A(q('.wfx-rope'), [0, 9, -8, 6, -4, 2, 0].map((d) => ({ transform: `translate(-50%,0) rotate(${d}deg)` })), { duration: 1500, easing: 'ease-in-out' });
      await fadeIn(q('.wfx-cap'), 400, 300);
      await hold(1500);
      await ropeAway(q);
    }),
    // Xạ thủ liều: one shot in broad daylight. A wrong target costs both lives.
    duel: (v, e) => scene('', `<div class="mx-duel"><div class="wfx-hold">${card(v, e.by)}${art('gun', 'mx-gun')}<div class="mx-fire">${pic('muzzle') || BURST}</div></div><div class="wfx-hold">${card(v, e.i)}</div><div class="mx-streak"></div></div>`, e.hit ? t`${b(v, e.by)} bắn trúng sói: ${b(v, e.i)}!` : t`${b(v, e.by)} bắn nhầm ${b(v, e.i)} và đền mạng`, async (st, q, qa) => {
      const [by, to] = qa('.wfx-hold');
      A(by, [{ transform: 'translateX(-50vw)', opacity: 0 }, { transform: 'none', opacity: 1 }], 500);
      await A(to, [{ transform: 'translateX(50vw)', opacity: 0 }, { transform: 'none', opacity: 1 }], 500);
      await A(q('.mx-gun'), [{ transform: 'scaleX(-1) rotate(-70deg)', opacity: 0 }, { transform: 'scaleX(-1) rotate(8deg)', opacity: 1, offset: 0.7 }, { transform: 'scaleX(-1)', opacity: 1 }], 450);
      await W(450);
      A(q('.mx-fire'), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.6)', offset: 0.3 }, { opacity: 0, transform: 'scale(.6)' }], 300);
      A(q('.mx-flash'), [{ opacity: 0 }, { opacity: 0.6, offset: 0.2 }, { opacity: 0 }], 300);
      await A(q('.mx-streak'), [{ opacity: 1, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)', offset: 0.6 }, { opacity: 0, transform: 'scaleX(1)' }], 260);
      await fall(to.querySelector('.wfx-card'), 1, 650, 84);
      if (!e.hit) {
        await W(250);
        A(q('.mx-gun'), [{ opacity: 1 }, { opacity: 0 }], 300);
        await fall(by.querySelector('.wfx-card'), -1, 650, 84);
      } else glow(by.querySelector('.wfx-card'), '255,209,102');
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1700);
    }, '<div class="mx-flash" style="background:#fff6d6"></div>'),
    // Thợ săn is dying and takes aim.
    aim: (v, e) => scene('', one(v, e.i, art('gun', 'mx-side')) + `<div class="mx-sight">${CROSS}</div>`, v.me === e.i ? t('Bạn là Thợ săn: chọn người để bắn theo!') : t`${b(v, e.i)} là Thợ săn, đang giương súng…`, async (st, q) => {
      fadeIn(q('.wfx-card'), 300);
      A(q('.mx-side'), [{ transform: 'translateY(60px) rotate(40deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 600);
      const p = (x, y, s = 0.8) => `translate(-50%,-50%) translate(${x}vw,${y}vh) scale(${s})`;
      fadeIn(q('.wfx-cap'), 400, 300);
      await A(q('.wfx-cross'), [{ transform: p(-40, -20), opacity: 0 }, { transform: p(34, -24), opacity: 1, offset: 0.25 }, { transform: p(26, 22), offset: 0.5 }, { transform: p(-34, 16), offset: 0.75 }, { transform: p(30, -22, 0.7), opacity: 0.9 }], { duration: 1900, easing: 'ease-in-out' });
      await hold(500);
    }),
    nofire: (v, e) => scene('', one(v, e.i, art('gun', 'mx-side')), t`${b(v, e.i)} hạ súng, không bắn ai`, async (st, q) => {
      await fadeIn(q('.wfx-card'), 300);
      await A(q('.mx-side'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(26px) rotate(-70deg)', opacity: 0.85 }], { duration: 800, easing: 'ease-in-out' });
      A(q('.wfx-card'), [{ filter: 'none' }, { filter: 'grayscale(.85) brightness(.75)' }], 600);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1200);
    }),
    // A lover follows the other into death.
    broken: (v, e) => scene('', `<div class="mx-row">${e.dead.map((i) => one(v, i, halves('mx-art mx-hb'))).join('')}</div>`, t`${names(v, e.dead)} chết theo người yêu`, async (st, q, qa) => {
      await fadeIn(q('.mx-row'), 300);
      for (const el of qa('.wfx-hold')) {
        await breakHeart(el.querySelector('.mx-hb'));
        A(el.querySelector('.wfx-card'), [{ filter: 'none' }, { filter: 'grayscale(.85) brightness(.7)' }], 600);
        A(el, [{ transform: 'none' }, { transform: 'rotate(-5deg) translateY(8px)' }], 600);
      }
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1600);
    }),
    // Morning after the talisman: everybody learns who may not speak.
    muted: (v, e) => scene('', one(v, e.i, `<div class="wfx-emblem">${pic('silence') || icon('silencer')}</div><span class="mx-stamp">${t`Câm hôm nay`}</span>`), t`${b(v, e.i)} bị yểm bùa: không nói, không bỏ phiếu`, async (st, q) => {
      A(q('.mx-stamp'), [{ opacity: 0 }, { opacity: 0 }], 10);
      await fadeIn(q('.wfx-card'), 300);
      await A(q('.wfx-emblem'), [{ transform: 'translateY(-60vh) rotate(-60deg)', opacity: 1 }, { transform: 'translateY(6px) rotate(6deg)', opacity: 1, offset: 0.8 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'ease-in' });
      shake(q('.wfx-card'), 5);
      glow(q('.wfx-card'), '255,170,70');
      await slam(q('.mx-stamp'), 400);
      await fadeIn(q('.wfx-cap'), 400);
      await hold(1500);
    }),
  };

  // The pack gathers under the moon and howls.
  async function howl(st, q, qa) {
    A(q('.wfx-moon'), [{ transform: 'translateY(30vh) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 0.9 }], 900);
    await Promise.all(qa('.wfx-hold').map((el, k) => A(el, [{ opacity: 0, transform: 'translateY(40px) scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 300 + k * 130 })));
    qa('.wfx-card').forEach((el) => A(el, [{ transform: 'none' }, { transform: 'rotate(-7deg) translateY(-8px)', offset: 0.4 }, { transform: 'none' }], 900));
    await fadeIn(q('.wfx-cap'), 400, 300);
    await hold(1800);
  }

  // The sleeping half of the bear's morning report.
  const bearCalm = () => scene('', `<div class="wfx-growl mx-nap">${pic('bear_sleep') || ART.bear_sleep}</div><div class="mx-steps"><i class="mx-z">z</i><i class="mx-z">z</i><i class="mx-z">Z</i></div>`, t('Con gấu nằm im, ngáy khò khò'), async (st, q, qa) => {
    A(q('.wfx-growl'), [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'scale(1.03,.97)', offset: 0.5 }, { opacity: 1, transform: 'none' }], 1500);
    await Promise.all(qa('.mx-z').map((el, k) => A(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 350, delay: 200 + k * 260 })));
    await fadeIn(q('.wfx-cap'), 350);
    await hold(1000);
  });

  const village = villageScenes(K, {
    b, names, one, face, row, scene, glow, shake, pop, slam, fall, uncover, dropRope, ropeAway,
    hide: (el) => A(el, [{ opacity: 0 }, { opacity: 0 }], 10), // until its own entrance
    OWN: (v) => card(v, v.me),
    orb: () => pic('orb') || ART.orb,
  });
  Object.assign(scenes, village.scenes);
  return { scenes, CSS: CSS + village.CSS, bearCalm, heartMark: () => halves('mx-crack'), breakHeart };
}
