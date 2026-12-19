// Watching a game (src/worker.js): the bar under the header that says whose view this is and changes it, the number of people
// who watch, and the host's switch that lets them in. Whoever watches sees what that player sees, and nothing they press
// reaches the game.
import { t } from './i18n.js';

const $bar = document.getElementById('eyes');
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5c5 0 8.8 3.6 10.4 7-1.6 3.4-5.4 7-10.4 7S3.2 15.4 1.6 12C3.2 8.6 7 5 12 5z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/></svg>';
let C = null; // { S, esc, B, send, confirm, close, isHost }
let shown = '';
export const init = (ctx) => (C = ctx);

const on = () => C.S.route === 'room' && !C.S.gone && C.S.eye;
// Called after every drawing.
export function draw() {
  const { S, esc } = C, e = on(), html = !e ? '' : !e.seats.length ? `${EYE}<span>${t`Bạn đang xem. Vào ván mới thì thấy bài.`}</span>`
    : `${EYE}<span class="lab">${t`Đang xem`}</span><div class="who">${e.seats.map((p, i) => `<button data-a="eye" data-id="${p.id}" class="${S.view?.turn === i && S.view.phase === 'play' ? 'turn' : ''}" aria-pressed="${p.id === e.of}">${esc(p.name)}</button>`).join('')}</div>`;
  document.body.classList.toggle('watching', !!e);
  if (html === shown) return; // it keeps its place when scrolled sideways
  shown = html;
  $bar.hidden = !html;
  $bar.innerHTML = html;
  const me = $bar.querySelector('[aria-pressed=true]'), row = me?.parentElement;
  if (row) row.scrollLeft = me.offsetLeft - (row.clientWidth - me.offsetWidth) / 2;
}
// In the line above the table, and in the waiting room: how many watch. The host sees it even when nobody may.
export function badge() {
  const R = C.S.room;
  if (!R || R.solo || R.rank || !(R.watch || C.isHost())) return '';
  const n = R.eyes?.length || 0, say = R.watch ? t`${n} người đang xem` : t`Chưa cho ai vào xem`;
  return `<button class="eyeb${R.watch ? '' : ' off'}" data-a="eyes" title="${say}" aria-label="${say}">${EYE}<b>${R.watch ? n : '–'}</b></button>`;
}
// In the waiting room: the host's switch, and a word about it for the others.
export function lobby() {
  const R = C.S.room, host = C.isHost();
  if (!host && !R.watch) return '';
  return `<div class="eyeset">${host ? `<label class="chk"><input type="checkbox" id="watch-on" ${R.watch ? 'checked' : ''}><span>${t`Cho người khác vào xem`}<small class="hint" style="display:block">${t`Người xem thấy bài và vai của từng người. Ai có link xem, và bạn bè của người trong phòng, đều vào được. Chỉ bật khi bạn tin họ không mách nước.`}</small></span></label>` : `<p class="hint">${t`Phòng này cho vào xem: người xem thấy bài của từng người.`}</p>`}
   ${R.watch ? `<div class="row">${C.B('eye-link', t`Chép link xem`, { cls: 'ghost' })}${host || C.S.eye ? '' : C.B('stand', t`Chỉ xem, không chơi`, { cls: 'ghost' })}</div>` : ''}${names()}</div>`;
}
const names = () => { const l = C.S.room.eyes || []; return l.length ? `<p class="hint">${t`Đang xem: ${l.map(C.esc).join(', ')}`}</p>` : ''; };
export function dialog() {
  const R = C.S.room, host = C.isHost();
  C.confirm(t`Người xem`, R.watch ? t`Người xem thấy ván này qua mắt của từng người chơi, kể cả bài trên tay.` : t`Bật lên thì ai có link xem, và bạn bè của người trong phòng, đều vào xem được, kể cả bài trên tay của từng người.`,
    !host ? null : R.watch ? t`Tắt và mời họ ra` : t`Cho vào xem`, () => C.send({ t: 'watch', on: !R.watch }), `${names()}${R.watch ? `<div class="acts">${C.B('eye-link', t`Chép link xem`, { cls: 'ghost' })}</div>` : ''}`);
}
