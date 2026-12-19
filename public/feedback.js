// "Góp ý": a player writes to the owner of the site. Loaded when somebody presses the button.
// What is written stays here until it is sent, also when the window is closed in between.
import { t } from './i18n.js';
import { KINDS, MOST, LEAST } from './feedback-kinds.js';

export const kindName = (k) => ({ bug: t`Báo lỗi`, lag: t`Giật, lag`, idea: t`Góp ý tính năng`, pay: t`VIP, xu, thanh toán`, report: t`Tố cáo người chơi`, other: t`Chuyện khác` })[k] || k;
const ask = (k) => ({
  bug: t`Bạn đang làm gì, và chuyện gì xảy ra?`,
  lag: t`Lag lúc nào: giật hình, bấm lâu mới ăn, hay rớt mạng?`,
  idea: t`Bạn muốn có thêm gì, hay muốn đổi gì?`,
  pay: t`Bạn mua gì, lúc nào, và đang gặp chuyện gì?`,
  report: t`Tên hoặc mã người đó, và họ đã làm gì?`,
  other: t`Bạn muốn nói gì?`,
})[k] || t`Chọn loại ở trên rồi viết ở đây.`;

const draft = { kind: '', game: '', text: '' };
let box = null, back = null;
export function closeFeedback() {
  box?.remove();
  box = null;
  back?.focus?.({ preventScroll: true });
}
const onKey = (e) => {
  if (!box) return;
  if (e.key === 'Escape') return e.preventDefault(), closeFeedback();
  if (e.key !== 'Tab') return;
  const f = [...box.querySelectorAll('button:not(:disabled),input,select,textarea')], i = f.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) e.preventDefault(), f.at(-1).focus();
  else if (!e.shiftKey && i === f.length - 1) e.preventDefault(), f[0].focus();
};
globalThis.addEventListener?.('keydown', onKey); // not when the tests read this file

// GAMES: id -> { n }. game: the one on the screen, if any. api, toast, esc: of the page. name: their account, or ''.
export function openFeedback({ GAMES, game, api, toast, esc, name, version }) {
  closeFeedback();
  back = document.activeElement;
  if (!draft.text) draft.game = GAMES[game] ? game : '';
  box = Object.assign(document.createElement('div'), { className: 'shade fb-shade' });
  box.innerHTML = `<form class="dlg fb" role="dialog" aria-modal="true" aria-labelledby="fb-t">
   <div class="fb-head"><h2 id="fb-t">${t`Hỗ trợ và góp ý`}</h2><button type="button" class="ghost fb-x" aria-label="${t`Đóng`}">×</button></div>
   <fieldset class="fb-kinds"><legend>${t`Bạn muốn nói về chuyện gì?`}</legend>${KINDS.map((k) => `<label><input type="radio" name="kind" value="${k}" ${k === draft.kind ? 'checked' : ''}><span>${kindName(k)}</span></label>`).join('')}</fieldset>
   <label class="field">${t`Trò nào?`}<select name="game"><option value="">${t`Không về trò nào`}</option>${Object.entries(GAMES).map(([k, g]) => `<option value="${k}" ${k === draft.game ? 'selected' : ''}>${g.n}</option>`).join('')}</select></label>
   <label class="field">${t`Nội dung`}<textarea name="text" rows="5" maxlength="${MOST}" placeholder="${ask(draft.kind)}">${esc(draft.text)}</textarea></label>
   <p class="hint">${name ? t`Gửi bằng tài khoản ${`<b>${esc(name)}</b>`}, kèm loại máy, trình duyệt và cỡ màn hình để dễ tìm lỗi.` : t`Gửi kèm loại máy, trình duyệt và cỡ màn hình để dễ tìm lỗi. Bạn chưa đăng nhập, nên nếu cần thì ghi thêm tên trong game.`}</p>
   <div class="acts"><button class="btn big">${t`Gửi`}</button></div></form>`;
  const f = box.querySelector('form'), text = f.elements.text;
  f.addEventListener('input', () => {
    Object.assign(draft, { kind: f.elements.kind.value, game: f.elements.game.value, text: text.value });
    text.placeholder = ask(draft.kind);
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!draft.kind) return toast(t`Hãy chọn loại góp ý.`), f.querySelector('[name=kind]').focus();
    if (draft.text.trim().length < LEAST) return toast(t`Viết thêm một chút để mình hiểu nhé.`), text.focus();
    const b = f.querySelector('.btn');
    b.disabled = true;
    try {
      await api('feedback', { ...draft, device: `${innerWidth}×${innerHeight} @${+devicePixelRatio.toFixed(2)} · ${version || 'dev'} · ${navigator.userAgent}` });
      Object.assign(draft, { kind: '', game: '', text: '' });
      closeFeedback();
      toast(t`Đã gửi. Cảm ơn bạn đã góp ý!`);
    } catch (x) {
      toast(x.msg || t`Có lỗi xảy ra.`); // what they wrote is still there
      b.disabled = false;
    }
  });
  let down = null; // a press that began on the text and ended outside closes nothing
  box.addEventListener('pointerdown', (e) => (down = e.target));
  box.addEventListener('click', (e) => ((e.target === box && down === box) || e.target.closest('.fb-x')) && closeFeedback());
  document.body.append(box);
  f.querySelector(draft.kind ? 'textarea' : '[name=kind]').focus({ preventScroll: true });
}
