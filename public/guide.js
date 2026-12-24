// "Hướng dẫn chơi": a modal that shows public/guides/<gameId>.js for any game.
// A guide module exports default { title, sections: [{ id, h, html }] }; html is trusted markup written in the repo.
// The English one is guides/en/<gameId>.js with the same section ids. Both load together, so switching the
// language inside an open guide is instant.
import { t, getLang } from './i18n.js';
import { langSwitch } from './lang-switch.js';
import { cardHTML } from './art.js';
import { nightCls } from './cm-cards.js';
import { cardFace as dungeonCard, heroPic } from './dungeon-art.js';
import { cardFace, portrait, roleIcon, evIcon, itemIcon } from './mien-tay-art.js';
import { cardFace as courtFace, sideSign } from './coup-art.js';
import { horse, die, fieldIcon, cardFace as trickFace } from './ca-ngua-art.js';
import { regionIcon, squareIcon, roleIcon as tradeIcon } from './ty-phu-art.js';
import { MAPS } from './ty-phu-data.js';
import { cardFace as curseFace, roomPic, foeIcon, die as ghostDie } from './dung-vao-art.js';
import { cardFace as labelFace, ghostCard, catFace, ghostFace, moveIcon } from './meo-min-art.js';

const STYLE = `
.gd-shade{position:fixed;inset:0;z-index:30;background:rgba(10,3,8,.72);display:grid;place-items:center;padding:12px}
.gd{display:flex;flex-direction:column;width:min(760px,100%);max-height:min(92vh,100%);background:#1b1430;color:var(--ink,#fbefe6);border:1px solid rgba(255,255,255,.16);border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden}
.gd-head{display:flex;align-items:center;gap:10px;padding:14px 16px 10px}
.gd-head h2{flex:1;font-size:clamp(22px,5vw,30px)}
.gd-x{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:transparent;font-size:22px;line-height:1;flex:none}
.gd-nav{display:flex;gap:8px;overflow-x:auto;padding:0 16px 12px;border-bottom:1px solid rgba(255,255,255,.12);scrollbar-width:thin}
.gd-nav button{flex:none;min-height:36px;padding:4px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);font-size:14px;font-weight:600;white-space:nowrap}
.gd-head,.gd-nav,.gd-foot{flex:none}
.gd-foot{display:flex;align-items:center;justify-content:flex-end;gap:12px;padding:8px 16px max(8px,env(safe-area-inset-bottom));border-top:1px solid rgba(255,255,255,.12);font-size:14.5px;color:#cfc8e0}.gd-foot .ghost{min-height:40px;padding:4px 16px}
.gd-body{flex:1;min-height:0;overflow-y:auto;padding:4px 18px 22px;overscroll-behavior:contain;line-height:1.6}
.gd-body section{padding-top:14px}
.gd-body h3{font:700 22px "Baloo 2",sans-serif;color:var(--moon,#f4ecd2);margin:0 0 6px}
.gd-body h4{font-size:17px;margin:14px 0 4px}
.gd-body p,.gd-body li{color:#e2ddf0}
.gd-body ul,.gd-body ol{padding-left:22px;margin:6px 0}
.gd-body .gd-role{display:grid;grid-template-columns:44px 1fr;gap:4px 12px;padding:10px 0;border-top:1px solid rgba(255,255,255,.1)}
.gd-body .gd-role svg{width:44px;height:44px;grid-row:span 2}
.gd-body .gd-role b{font-size:17px}
.gd-body .gd-role p{margin:0;font-size:15px}
.gd-body .gd-tag{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:0 8px;margin-left:6px;vertical-align:2px}
.gd-tag.village{background:#2f6d5a;color:#e8fff4}.gd-tag.wolf{background:#a83232;color:#fff0ec}.gd-tag.solo{background:#6b3f8a;color:#f6e8ff}
.gd-body dt{font-weight:700;margin-top:10px}.gd-body dd{margin:2px 0 0}
.gd-body [data-pic]{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 14px;align-items:center;list-style:none}
.gd-body li[data-pic]{margin-left:-22px;padding:9px 0;border-top:1px solid rgba(255,255,255,.1)}
.gd-body [data-pic].many{grid-template-columns:minmax(0,1fr)}
.gd-pics{display:flex;flex-wrap:wrap;gap:7px}
.gd-pics .card{width:60px;border-width:2.5px;box-shadow:0 3px 8px rgba(0,0,0,.4)}.gd-pics .card b{font-size:21px}.gd-pics .card>i{font-size:11px;top:3px;left:5px}.gd-pics .card>i:last-child{top:auto;left:auto;bottom:3px;right:5px}
.gd-pics .mtc{--cw:78px;box-shadow:0 3px 8px rgba(0,0,0,.4)}.gd-pics .mtc .cr{display:none}.gd-pics .mtc b{font-size:10px}
.gd-pics .gp-char :is(svg,img){display:block;width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid #f6ead0}
/* heroes and spells: Dungeon Mayhem (dungeon.css) */
.gd-pics .gp-hero{display:block;width:72px;height:72px;border-radius:50%;overflow:hidden;border:3px solid #f3e6cb}.gd-pics .gp-hero img{width:100%;height:100%;object-fit:cover}
.gd-pics .dmc{--cw:84px;cursor:default}
.gd-pics .gp-role :is(svg,img){display:block;width:56px;height:56px;border-radius:50%;object-fit:cover}
.gd-pics .gp-event :is(svg,img){display:block;width:72px;height:92px;border-radius:9px;object-fit:cover;border:3px solid #f6ead0;background:#f6ead0}
.gd-pics .gp-item :is(svg,img){display:block;width:56px;height:56px;border-radius:10px;object-fit:cover;background:#f6ead0}
.gd-pics .mmc{--cw:78px;box-shadow:inset 0 0 0 3px var(--cc),0 3px 8px rgba(0,0,0,.4)}
.gd-pics :is(.gp-cat,.gp-move) :is(svg,img){display:block;width:58px;height:58px;border-radius:50%;object-fit:cover}
.gd-pics .coc{--cw:78px;cursor:default}.gd-pics .co-side{width:52px;height:52px}
.gd-pics .gp-horse svg{width:44px}.gd-pics .gp-field{display:block;width:56px;padding:9px;border-radius:50%;background:#fff6dc}.gd-pics .gp-field :is(svg,img){display:block;width:100%;border-radius:50%}.gd-pics .cn-card{--cw:74px}.gd-pics .cn-die{--dz:46px}
.gd-pics :is(.gp-region,.gp-square,.gp-trade) svg{display:block;width:58px;height:58px;border-radius:12px;background:#f8ecd0}.gd-pics :is(.gp-region,.gp-square,.gp-trade) img{display:block;width:72px;height:60px;object-fit:cover;border-radius:10px}
.gd-pics .dvc{--cw:82px;cursor:default}.gd-pics .gp-haunt :is(img,.art){display:block;width:132px;height:76px;object-fit:cover;border-radius:10px}.gd-pics .gp-foe .dv-foe{width:52px;height:52px}.gd-pics .dv-die{--dz:48px}
.gd-pics .gp-move svg{display:block;width:58px;height:58px;padding:6px;border-radius:14px;background:#14505a}
@media (max-width:420px){.gd-shade{padding:0}.gd{max-height:100%;height:100%;border-radius:0}}
`;

let open = null;
let asked = 0; // counts the presses: while a guide is still loading, only the latest one may open

/* ---------- Pictures ---------- */
// data-pic on a list item or paragraph names what to show beside it, separated by spaces:
//   r.skip, w.+4, t.flip            a UNO card: colour and value (night colours get the night face)
//   card:shot, char:ba-rau, role:…  a BANG! card, character, role, event or item
//   hero:barb, spell:wiz/fb        a Dungeon Mayhem hero or card
//   label:tin, spook:chill, cat:mun, move:pounce  a Mèo Nổ card, ghost card, cat (cat:ma is a ghost) or duel move
//   court:duke, side:0              a Coup character or a side of Reformation
//   horse:0, die:6, field:gio, trick:so  a Cá Ngựa horse, die, special square or trick card
//   region:0, square:5, trade:kts   a Cờ Tỷ Phú region, square or profession
//   curse:cat, haunt:attic, foe:g, bone:v  a Đừng Vào Đó card, room, token or die
const KINDS = { hero: heroPic, spell: (k) => dungeonCard({ cid: k.split('/')[0], id: k.split('/')[1] }, '', 'xs'), card: (k) => cardFace({ k, r: 2, s: 's' }), char: portrait, role: roleIcon, event: evIcon, item: itemIcon,
  label: (k) => labelFace({ k }), spook: (k) => ghostCard({ k }), cat: (k) => (k === 'ma' ? ghostFace() : catFace(k)), move: moveIcon,
  court: (k) => courtFace(k), side: sideSign,
  horse: (k) => horse(+k, +k + 1), die: (k) => die(+k), field: fieldIcon, trick: (k) => trickFace(k),
  region: (k) => regionIcon(+k), square: (k) => squareIcon(MAPS[k.split('/')[1] || 'small'].squares[+k.split('/')[0]]), trade: tradeIcon,
  curse: (k) => curseFace({ k }), haunt: roomPic, foe: foeIcon, bone: (f) => ghostDie(f, true) };
function picture(id) {
  const [, kind, k] = id.match(/^(\w+):(.+)$/) || [];
  if (kind) return `<span class="gp-${kind}">${KINDS[kind](k)}</span>`;
  const c = { c: id[0], v: id.slice(2) };
  return cardHTML(c, '', nightCls(c));
}
// Buttons become plain boxes: nothing here can be pressed, and the dialog's Tab order stays short.
const still = (html) => html.replace(/<(\/?)button\b/g, '<$1span');
function illustrate(el) {
  for (const x of el.querySelectorAll('[data-pic]')) {
    const ids = x.dataset.pic.split(' ');
    x.classList.toggle('many', ids.length > 2);
    x.innerHTML = `<span class="gd-pics" aria-hidden="true">${still(ids.map(picture).join(''))}</span><div>${x.innerHTML}</div>`;
  }
}

export function closeGuide() {
  close();
}
function close() {
  if (!open) return;
  const { el, back, onKey } = open;
  open = null;
  document.removeEventListener('keydown', onKey, true);
  el.remove();
  back?.focus?.();
}

// Switch the open guide to the current language, keeping the place: the same section, equally far down.
export function redrawGuide() {
  if (!open) return;
  const old = open.el.querySelector('.gd-body');
  const secs = [...old.querySelectorAll('section')];
  const at = Math.max(0, secs.findLastIndex((s) => s.offsetTop - old.offsetTop <= old.scrollTop + 8));
  const part = secs[at] ? (old.scrollTop + old.offsetTop - secs[at].offsetTop) / secs[at].offsetHeight : 0;
  const nav = open.el.querySelector('.gd-nav')?.scrollLeft;
  const focus = document.activeElement?.dataset?.l ? `[data-l="${document.activeElement.dataset.l}"]` : null;
  draw(open.el, open.guides);
  const body = open.el.querySelector('.gd-body'), sec = body.querySelectorAll('section')[at];
  if (sec) body.scrollTop = sec.offsetTop - body.offsetTop + part * sec.offsetHeight;
  if (nav) open.el.querySelector('.gd-nav').scrollLeft = nav;
  if (focus) open.el.querySelector(focus)?.focus();
}

function draw(el, guides) {
  const g = guides[getLang()] || guides.vi;
  const secs = g?.sections || [];
  el.innerHTML = `<div class="gd" role="dialog" aria-modal="true" aria-labelledby="gd-t">
    <div class="gd-head"><h2 id="gd-t">${g?.title ? t`Hướng dẫn chơi ${g.title}` : t`Hướng dẫn chơi`}</h2>${langSwitch()}<button class="gd-x" data-gd="x" aria-label="${t`Đóng hướng dẫn`}">×</button></div>
    ${secs.length > 1 ? `<nav class="gd-nav" aria-label="${t`Mục lục`}">${secs.map((s) => `<button data-gd="${s.id}">${s.h}</button>`).join('')}</nav>` : ''}
    <div class="gd-body" tabindex="-1">${secs.length ? secs.map((s) => `<section id="gd-${s.id}" aria-labelledby="gd-h-${s.id}"><h3 id="gd-h-${s.id}" tabindex="-1">${s.h}</h3>${s.html}</section>`).join('') : `<p>${t`Chưa có hướng dẫn cho trò này.`}</p>`}</div>
    <div class="gd-foot"><span>${t`Gặp lỗi hay có góp ý?`}</span><button class="ghost" data-a="feedback">${t`Góp ý`}</button></div>
  </div>`;
  illustrate(el);
}

export async function openGuide(gameId) {
  const turn = ++asked;
  close();
  if (!document.getElementById('gd-css')) {
    const st = document.createElement('style');
    st.id = 'gd-css';
    st.textContent = STYLE;
    document.head.append(st);
  }
  const load = async (path) => {
    if (!/^[a-z0-9-]+$/.test(String(gameId))) return null;
    return import(path).then((x) => x.default, () => null);
  };
  const [vi, en] = await Promise.all([load(`./guides/${gameId}.js`), load(`./guides/en/${gameId}.js`)]);
  // Pressed twice: without this a second window would lie over the first, and that one could never be closed.
  if (turn !== asked) return;
  const el = document.createElement('div');
  el.className = 'gd-shade';
  draw(el, { vi, en });
  el.addEventListener('click', (e) => {
    if (e.target === el) return close();
    const b = e.target.closest('[data-gd]');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.gd === 'x') return close();
    // Scroll inside the dialog; links with #hash would change the app's route.
    const body = el.querySelector('.gd-body');
    const sec = body.querySelector(`#gd-${CSS.escape(b.dataset.gd)}`);
    if (!sec) return;
    body.scrollTop = sec.offsetTop - body.offsetTop;
    sec.querySelector('h3').focus({ preventScroll: true });
  });
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      return close();
    }
    if (e.key === 'Tab') {
      // Keep focus inside the dialog.
      const f = [...el.querySelectorAll('button,[href],[tabindex="0"],.gd-body')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) (e.preventDefault(), f.at(-1).focus());
      else if (!e.shiftKey && i === f.length - 1) (e.preventDefault(), f[0].focus());
    }
  };
  document.addEventListener('keydown', onKey, true);
  open = { el, guides: { vi, en }, back: document.activeElement, onKey };
  document.body.append(el);
  el.querySelector('.gd-x').focus();
}
