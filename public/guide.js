// "Hướng dẫn chơi": a modal that shows public/guides/<gameId>.js for any game.
// A guide module exports default { title, sections: [{ id, h, html }] }; html is trusted markup written in the repo.
// The English one is guides/en/<gameId>.js with the same section ids. Both load together, so switching the
// language inside an open guide is instant.
import { t, getLang } from './i18n.js';
import { langSwitch } from './lang-switch.js';

const STYLE = `
.gd-shade{position:fixed;inset:0;z-index:30;background:rgba(10,3,8,.72);display:grid;place-items:center;padding:12px}
.gd{display:flex;flex-direction:column;width:min(760px,100%);max-height:min(92vh,100%);background:#1b1430;color:var(--ink,#fbefe6);border:1px solid rgba(255,255,255,.16);border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden}
.gd-head{display:flex;align-items:center;gap:10px;padding:14px 16px 10px}
.gd-head h2{flex:1;font-size:clamp(22px,5vw,30px)}
.gd-x{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:transparent;font-size:22px;line-height:1;flex:none}
.gd-nav{display:flex;gap:8px;overflow-x:auto;padding:0 16px 12px;border-bottom:1px solid rgba(255,255,255,.12);scrollbar-width:thin}
.gd-nav button{flex:none;min-height:36px;padding:4px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);font-size:14px;font-weight:600;white-space:nowrap}
.gd-head,.gd-nav{flex:none}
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
@media (max-width:420px){.gd-shade{padding:0}.gd{max-height:100%;height:100%;border-radius:0}}
`;

let open = null;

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
  </div>`;
}

export async function openGuide(gameId) {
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
