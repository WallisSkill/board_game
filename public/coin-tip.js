// The coins of "Vô Nhân Đạo": hold one (or point at it with a mouse) to read what its side does and whether it is spent.
// One box, made once and reused; it goes when the finger lifts or the pointer leaves. A hold never turns into a tap.
import { t } from './i18n.js';
import { COIN_NAME, COIN_TEXT } from './cm-cards.js';

const HOLD = 350, SLIP = 12;
let tip = null, held = null, shownBy = null, swallow = false;

function text(el) {
  const side = el.dataset.coin, used = el.dataset.used === '1';
  if (!side) return { name: t('Chưa chọn xu'), body: t('Chưa chọn thì hết lượt đầu xu thành Xu Cứu.'), state: '' };
  return { name: COIN_NAME[side], body: COIN_TEXT[side], state: el.dataset.used == null ? '' : used ? t('Đã dùng') : t('Chưa dùng') };
}
function show(el) {
  if (!tip) {
    tip = Object.assign(document.createElement('div'), { className: 'coin-tip', role: 'tooltip' });
    tip.innerHTML = '<b></b><span></span><small></small>';
    document.body.append(tip);
  }
  const x = text(el), [b, s, sm] = tip.children;
  b.textContent = x.name;
  s.textContent = x.body;
  sm.textContent = x.state;
  sm.hidden = !x.state;
  tip.classList.add('on');
  const r = el.getBoundingClientRect(), w = Math.min(280, innerWidth - 16);
  tip.style.width = w + 'px';
  const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const h = tip.offsetHeight, above = r.top - h - 10 > 4;
  tip.style.left = left + 'px';
  tip.style.top = (above ? r.top - h - 10 : r.bottom + 10) + 'px';
  shownBy = el;
}
export function hideCoinTip() {
  clearTimeout(held?.timer);
  held = null;
  shownBy = null;
  tip?.classList.remove('on');
}
const coinAt = (e) => e.target.closest?.('[data-coin]');

export function initCoinTip() {
  addEventListener('pointerdown', (e) => {
    const el = coinAt(e);
    hideCoinTip();
    swallow = false;
    if (!el || e.pointerType === 'mouse') return;
    held = { x: e.clientX, y: e.clientY, timer: setTimeout(() => {
      held = null;
      show(el);
      swallow = true; // the finger still comes up: that is not a tap on the coin
      getSelection()?.removeAllRanges();
    }, HOLD) };
  }, true);
  addEventListener('pointermove', (e) => held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > SLIP && hideCoinTip(), true);
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => e.pointerType !== 'mouse' && hideCoinTip(), true);
  addEventListener('scroll', hideCoinTip, true);
  // A mouse: point at it.
  addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = coinAt(e);
    if (el && el !== shownBy) show(el);
    else if (!el && shownBy) hideCoinTip();
  }, true);
  addEventListener('contextmenu', (e) => coinAt(e) && e.preventDefault(), true);
  addEventListener('click', (e) => {
    if (!swallow) return;
    swallow = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
}
