// Copying a link. The pages that Messenger, Zalo and the like open inside themselves often refuse the clipboard, or have none:
// then the old way is tried, and if that fails too the link is shown, marked, to be copied by hand.
import { t } from './i18n.js';
import { confirm } from './rank.js';

export const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Zalo|TikTok|musical_ly|\bLine\//i.test(globalThis.navigator?.userAgent || '');

function oldWay(text) {
  const el = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
  el.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
  document.body.append(el);
  el.select();
  el.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  el.remove();
  return ok;
}
// done: told when it is in the clipboard.
export async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    return done();
  } catch {}
  if (oldWay(text)) return done();
  confirm(t`Chép link này`, t`Máy không cho trang tự chép. Giữ vào link rồi chọn Sao chép.`, null, null, `<p><input class="copyme" readonly aria-label="${t`Chép link này`}"></p>`);
  const el = document.querySelector('.copyme');
  el.value = text;
  el.select();
}
