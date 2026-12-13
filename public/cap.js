// Games that stop after a while (view.cap = { at, max }): 40 rounds in Dungeon Mayhem, 7 reshuffles in UNO and BANG!.
// The count stands on the table, and a banner comes up when the end is near. It lives outside #app, because every server
// push redraws that.
import { t } from './i18n.js';

let room = null, seen = null, timer = 0;
// How many are still to come, the running round included.
const left = (c, rounds) => c.max - c.at + (rounds ? 1 : 0);
export const capHot = (c, rounds) => !!c && left(c, rounds) <= (rounds ? 5 : 2);
export const mixCount = (c) => (c?.at ? `<small class="capn${capHot(c) ? ' hot' : ''}" title="${t`Xào đủ ${c.max} lần thì ván dừng`}">${t`Xào ${c.at}/${c.max}`}</small>` : '');

// Call it after every draw. how: what decides when the game stops, as one sentence.
export function capWarn(v, code, how, rounds) {
  const c = v.phase === 'play' && v.cap, before = seen;
  if (!c) return void (seen = null, hide());
  const same = room === code && before != null && before <= c.at;
  room = code;
  seen = c.at;
  if (!same || before === c.at) return; // joined or came back: the count on the table says enough
  const n = left(c, rounds);
  if (rounds ? n === 10 || n === 5 || n === 1 : n === 2 || n === 1) show(rounds ? (n === 1 ? t('Vòng cuối!') : t`Còn ${n} vòng`) : t`Còn ${n} lần xào bài`, how);
}
function hide() {
  clearTimeout(timer);
  document.getElementById('capwarn')?.remove();
}
function show(title, text) {
  hide();
  const el = Object.assign(document.createElement('div'), { id: 'capwarn', innerHTML: `<b>${title}</b><span>${text}</span>` });
  el.setAttribute('role', 'status');
  el.onclick = hide;
  document.body.append(el);
  timer = setTimeout(hide, 5000);
}
