// The owner reading what players wrote (src/feedback.js): how much there is of what, and the messages, filtered.
import { t } from './i18n.js';
import { KINDS, SPANS } from './feedback-kinds.js';
import { kindName } from './feedback.js';

let C = null, api = null, when = null, seen = null; // seen(n): how many are unread now
const F = { state: 'new', kind: '', game: '', days: 0, q: '' };
let got = null, turn = 0, busy = false; // got: { list, more, kinds, games, unread }
const redraw = () => C.S.route === 'admin' && C.render();
async function load(more) {
  const mine = ++turn;
  busy = true;
  try {
    const x = await api('admin/feedback?' + new URLSearchParams({ ...F, ...(more && { before: got.list.at(-1).id }) }));
    if (mine !== turn) return; // another filter was pressed meanwhile
    got = more ? { ...x, list: [...got.list, ...x.list] } : x;
    seen(x.unread);
  } catch (e) {
    if (mine !== turn) return;
    got ||= { list: [], kinds: [], games: [] };
    C.toast(e.msg || t`Có lỗi xảy ra.`);
  }
  busy = false;
  redraw();
}
const SYSTEMS = [[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android ([\d.]+)(?:; (?!K\))([^;)]+))?/, 'Android'], [/Windows/, 'Windows'], [/Macintosh/, 'Mac'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux']];
const BROWSERS = [[/Zalo/i, 'Zalo'], [/FBAN|FBAV/, 'Facebook'], [/Instagram/, 'Instagram'], [/TikTok|musical_ly/i, 'TikTok'], [/SamsungBrowser/, 'Samsung Internet'], [/Edg/, 'Edge'], [/OPR|OPT\//, 'Opera'], [/coc_coc/i, 'CocCoc'], [/FxiOS|Firefox/, 'Firefox'], [/CriOS|Chrome/, 'Chrome'], [/Safari/, 'Safari']];
// "390×844 @3 · 1a2b3c4d · Mozilla/5.0 …" as "iPhone · Safari · 390×844 @3 · 1a2b3c4d"
export function deviceName(s = '') {
  const [size, version, ...ua] = String(s).split(' · '), line = ua.join(' · '), sys = SYSTEMS.map(([re, n]) => [line.match(re), n]).find(([m]) => m);
  return [sys && [sys[1], sys[0][1], sys[0][2]].filter(Boolean).join(' '), BROWSERS.find(([re]) => re.test(line))?.[1], size, version].filter(Boolean).join(' · ');
}
const gameName = (k) => (k === '-' ? t`Không về trò nào` : C.GAMES[k]?.n || k);

export function feedbackView(ctx) {
  ({ C, api, when, seen } = ctx);
  if (!got) return busy || load(), `<p class="wait">${t`Đang tải…`}</p>`;
  const sum = (rows, k) => rows.reduce((n, r) => n + r[k], 0);
  const table = (key, title, ids, name, rows) => {
    const line = (id, label, fresh, done) => `<tr class="${F[key] === id ? 'on' : ''}"><th scope="row"><button data-a="rk-says" data-do="${key}" data-v="${id}" aria-pressed="${F[key] === id}">${label}</button></th><td>${fresh ? `<b>${fresh}</b>` : 0}</td><td>${done}</td><td>${fresh + done}</td></tr>`;
    const of = (id) => rows.find((r) => r.of === id) || { fresh: 0, done: 0 };
    return `<table class="fb-sum"><thead><tr><th scope="col">${title}</th><th scope="col">${t`Mới`}</th><th scope="col">${t`Xong`}</th><th scope="col">${t`Tổng`}</th></tr></thead><tbody>${line('', t`Tất cả`, sum(rows, 'fresh'), sum(rows, 'done'))}${ids.map((id) => line(id, name(id), of(id).fresh, of(id).done)).join('')}</tbody></table>`;
  };
  const games = table('game', t`Trò`, [...Object.keys(C.GAMES), '-'], gameName, got.games), wide = matchMedia('(min-width:821px)').matches;
  const states = [['new', t`Mới`], ['done', t`Đã xong`], ['', t`Tất cả`]], span = (d) => (d ? t`${d} ngày qua` : t`Từ trước tới nay`);
  const item = (x) => `<li class="${x.done ? 'done' : ''}"><div class="fb-top"><em class="fb-k ${x.kind}">${kindName(x.kind)}</em>${x.game ? `<span>${gameName(x.game)}</span>` : ''}<small>${when(x.at)}</small></div>
    <p>${C.esc(x.text)}</p>
    <div class="fb-foot"><small>${x.name ? `<b>${C.esc(x.name)}</b> · ${t`Mã ${C.esc(x.k || '?')}`}` : t`Chưa đăng nhập`}${x.device ? `<br><span title="${C.esc(x.device)}">${C.esc(deviceName(x.device))}</span>` : ''}</small><button class="ghost" data-a="rk-says" data-do="done" data-id="${x.id}" data-v="${x.done ? '' : 1}">${x.done ? t`Mở lại` : t`Xong`}</button></div></li>`;
  return `<div class="fb-page"><div class="panel">${table('kind', t`Loại`, KINDS, kindName, got.kinds)}
     ${wide ? games : `<details ${F.game || openGames ? 'open' : ''}><summary>${t`Theo từng trò`}</summary>${games}</details>`}
     <p class="hint">${t`Bấm vào một dòng để chỉ xem loại đó hoặc trò đó.`}</p></div>
    <div class="panel"><div class="fb-filter"><div class="rk-tabs small" role="group" aria-label="${t`Trạng thái`}">${states.map(([v, n]) => `<button data-a="rk-says" data-do="state" data-v="${v}" ${F.state === v ? 'aria-current="true"' : ''}>${n}</button>`).join('')}</div>
      <select id="fbdays" aria-label="${t`Thời gian`}">${SPANS.map((d) => `<option value="${d}" ${d === F.days ? 'selected' : ''}>${span(d)}</option>`).join('')}</select>
      <form class="rk-find" data-form="says"><input id="fbq" type="search" maxlength="50" autocomplete="off" placeholder="${t`Tìm trong nội dung, tên hoặc mã`}" aria-label="${t`Tìm trong nội dung, tên hoặc mã`}" value="${C.esc(F.q)}"><button class="btn">${t`Tìm`}</button></form></div>
     ${F.kind || F.game || F.q || F.days ? `<p class="fb-on">${[F.kind && kindName(F.kind), F.game && gameName(F.game), F.days && span(F.days), F.q && `“${C.esc(F.q)}”`].filter(Boolean).join(' · ')} <button class="ghost" data-a="rk-says" data-do="clear">${t`Bỏ lọc`}</button></p>` : ''}
     ${got.list.length ? `<ul class="fb-list">${got.list.map(item).join('')}</ul>` : `<p class="hint">${F.state === 'new' ? t`Không có góp ý mới nào.` : t`Không có góp ý nào.`}</p>`}
     ${got.more ? `<div class="acts"><button class="ghost" data-a="rk-says" data-do="more">${t`Xem thêm`}</button></div>` : ''}</div></div>`;
}
let openGames = false; // on a phone the list of games is folded away
export function click(b) {
  const { do: what, v = '', id } = b.dataset;
  if (what === 'more') return b.disabled = true, load(true);
  if (what === 'done') return mark(b, +id, !!v);
  openGames = !!document.querySelector('.fb-page details[open]');
  if (what === 'clear') Object.assign(F, { kind: '', game: '', q: '', days: 0 });
  else F[what] = F[what] === v && what !== 'state' ? '' : v; // pressed again: all of them
  load();
}
async function mark(b, id, done) {
  b.disabled = true;
  try {
    const x = await api('admin/feedback', { id, done }), it = got.list.find((y) => y.id === id);
    seen(x.unread);
    if (!it) return redraw();
    it.done = done ? Date.now() : 0;
    for (const r of [got.kinds.find((y) => y.of === it.kind), got.games.find((y) => y.of === (it.game || '-'))]) if (r) r.fresh += done ? -1 : 1, r.done += done ? 1 : -1;
    if (F.state) got.list = got.list.filter((y) => y !== it);
    if (!got.list.length && got.more) return load();
    redraw();
  } catch (e) {
    C.toast(e.msg || t`Có lỗi xảy ra.`);
    b.disabled = false;
  }
}
globalThis.addEventListener?.('change', (e) => { // not when the tests read this file
  if (e.target.id !== 'fbdays') return;
  F.days = +e.target.value;
  load();
});
globalThis.addEventListener?.('submit', (e) => {
  if (e.target.dataset?.form !== 'says') return;
  e.preventDefault();
  F.q = e.target.querySelector('input').value.trim();
  load();
});
