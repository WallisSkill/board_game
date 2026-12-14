// What a card does, for anything on the table. Whatever names itself with data-info="game:kind:key" is read by holding
// it, or with the right mouse button; a tap keeps its own meaning. The box lies outside #app, because every server push
// redraws that.
import { t } from './i18n.js';

const HOLD = 450, SLIP = 12; // how long to hold, and how far a finger may wander meanwhile
const TELL = {};
// Each game says what its things are: tell(kind, key) -> { pic, name, sub, text } or a list of them, the first one on top.
export const explain = (game, tell) => (TELL[game] = tell);

let box = null, back = null;
// info: "game:kind:key".
export function read(info) {
  const [game, kind, ...rest] = info.split(':'), said = TELL[game]?.(kind, rest.join(':'));
  const list = [].concat(said || []).filter(Boolean);
  if (!list.length) return false;
  close();
  back = document.activeElement;
  const row = (x, i) => `<div class="rd-row${i ? '' : ' first'}"><div class="rd-pic">${x.pic || ''}</div><div><h${i ? 3 : 2}>${x.name}</h${i ? 3 : 2}>${x.sub ? `<p class="rd-sub">${x.sub}</p>` : ''}${x.text ? `<div class="rd-text">${x.text}</div>` : ''}</div></div>`;
  box = Object.assign(document.createElement('div'), { className: 'rd', innerHTML: `<div class="rd-box${list.length > 1 ? ' list' : ''}" role="dialog" aria-modal="true" aria-label="${t`Xem lá bài`}"><button class="rd-x" aria-label="${t`Đóng`}">×</button>${list.map(row).join('')}</div>` });
  box.addEventListener('click', (e) => (e.target === box || e.target.closest('.rd-x')) && close());
  document.body.append(box);
  box.querySelector('.rd-x').focus({ preventScroll: true });
  return true;
}
export function close() {
  if (!box) return;
  box.remove();
  box = null;
  back?.focus?.({ preventScroll: true });
}
export const holdHint = () => `<small class="holdhint">${t`Giữ một lá để đọc công dụng.`}</small>`;

const at = (e) => (e.target.closest?.('.rd') ? null : e.target.closest?.('[data-info]'));
let held = null, swallow = false;
const let_go = () => { clearTimeout(held?.timer); held = null; };
// Once, by the page (the tests load this file without one).
export function init() {
  addEventListener('pointerdown', (e) => {
    let_go();
    swallow = false;
    const el = e.button ? null : at(e);
    if (!el) return;
    const info = el.dataset.info;
    held = { x: e.clientX, y: e.clientY, timer: setTimeout(() => {
      held = null;
      if (!read(info)) return;
      getSelection()?.removeAllRanges();
      swallow = true; // the finger still comes up, and that is not a tap on the card
      if (navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.(15); } catch {}
    }, HOLD) };
  }, true);
  addEventListener('pointermove', (e) => held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > SLIP && let_go(), true);
  for (const k of ['pointerup', 'pointercancel', 'scroll', 'blur']) addEventListener(k, let_go, true);
  addEventListener('contextmenu', (e) => {
    const el = at(e);
    if (!el) return;
    e.preventDefault();
    if (!box) read(el.dataset.info);
  }, true);
  addEventListener('click', (e) => {
    if (!swallow) return;
    swallow = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !box) return;
    e.stopPropagation();
    close();
  }, true);
}
