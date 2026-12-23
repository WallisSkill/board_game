// Ranked play in the browser: signing in with Google, the queue, what a ranked room adds to the table, the ladder,
// the profile and the owner's page. Nothing here decides anything: the server checks every step again.
import { copy, IN_APP } from './copy.js';
import { t, loc, getLang } from './i18n.js';
import { banned, banNames, heroName, KIND } from './bans.js';
import { mailId, passKey, MIN } from './login-key.js';
import { ladderRules, modeInfo } from './rank-rules.js';
import { RANKS, TOP, RANK, rankOf, LEAST, CROWD, TITLES } from './season-rules.js';
import { shield, frameHTML, nameBits, badgeHTML, titleHTML, nameTag, auraHTML } from './wear.js';
import { coinsHTML, profileBox, untilText, bestElo, toEffects } from './shop.js';
import { RANKED } from './cosmetics.js';
import { micHTML } from './mic.js';
import { tierOf, forever } from './vip.js';
import { feedbackView, click as saysClick } from './feedback-admin.js';
import { toolsView, click as toolsClick, forget as toolsForget } from './tools-admin.js';
import { setText } from './patch.js';

let C = null; // { S, GAMES, named, esc, B, toast, render, setToken, fmt }
let me = null; // /api/me: { on, client, dev, user: { name, admin, ratings }, bans, size }; null while loading
let q = null; // the queue: { game: the ladder, n, min, max, at, elo, ws, skew }
const tops = {}; // ladder -> who is on it
const seasons = {}; // game -> how this season stands in it, and how the last one ended (/api/season)
let board = 'ladder'; // which of the three lists is on the ranked page: this ladder, the season of the game, the last season
// A ladder is [solo-]<game>[.<mode>]: one against one or a full table ("party"), by the plain rules or with one
// expansion (src/rank.js). me.size lists those there are.
export const gameOf = (l) => l.replace(/^solo-|\..*$/g, '');
const modeOf = (l) => l.split('.')[1] || '';
const isSolo = (l) => l.startsWith('solo-');
const ladderOf = (solo, game, mode) => (solo ? 'solo-' : '') + game + (mode ? '.' + mode : '');
const modesOf = (game) => [...new Set(Object.keys(me.size).filter((l) => gameOf(l) === game).map(modeOf))];
const both = (game, mode = '') => [ladderOf(true, game, mode), ladderOf(false, game, mode)].filter((l) => me.size[l]);
const modeName = (l) => modeInfo(gameOf(l), modeOf(l))?.n || t`Luật thường`;
const mode = (l) => (isSolo(l) ? t`Solo 1v1` : t`Party`);
export const ladderName = (l) => named(l);
const named = (l) => [C.GAMES[gameOf(l)].n, modesOf(gameOf(l)).length > 1 && modeName(l), me.size['solo-' + gameOf(l)] && mode(l)].filter(Boolean).join(' · ');
// The ladder a game's rank button opens on; null when ranked play is off.
export const firstLadder = (game) => (on() && both(game)[0]) || null;
export const isLadder = (l) => !!C.GAMES[gameOf(l)] && (me?.size ? !!me.size[l] : l !== 'solo-ma-soi');
let history = null, admin = null;
let isReady;
export const ready = new Promise((ok) => (isReady = ok)); // once it is known who is here

export function init(ctx) {
  C = ctx;
  setInterval(clocks, 500);
  setInterval(ask, 15e3);
  addEventListener('hashchange', () => setTimeout(ask, 50));
  load();
}
export const api = async (path, body) => {
  const res = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const x = await res.json().catch(() => null);
  if (!res.ok) {
    const e = new Error(x?.err?.$ || x?.err || 'offline');
    e.msg = x?.err || t`Đang mất kết nối, thử lại sau giây lát.`;
    throw e;
  }
  return x;
};
const say = (e) => C.toast(e.msg || t`Có lỗi xảy ra.`);
export async function load() {
  try {
    me = await api('me');
  } catch {
    me ||= { on: false };
  }
  topButton();
  if (me.user) C.named(me.user.name); // one name everywhere: the account's
  C.signed(me.user?.name || null);
  isReady();
  if (C.S.route !== 'room') C.render();
}
export const on = () => !!me?.on;
export const who = () => me;
// Playing with other people takes an account; the bots do not.
export const needLogin = () => on() && !me.user;
export const myName = () => me?.user?.name || '';

/* ---------- Ranks ---------- */
export const badge = (elo, cls = '') => shield(rankOf(elo), cls);
const eloTag = (elo) => `<b class="rk-elo">${badge(elo)}${elo}</b>`;
const mine = (game) => me?.user?.ratings[game] || { elo: 1000, games: 0, wins: 0 };
const size = (game) => { const [a, b] = me.size[game]; return a === b ? String(a) : `${a}–${b}`; };

/* ---------- Signing in ---------- */
let gsi = null;
const google = () => (gsi ||= new Promise((ok, no) => {
  document.head.append(Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client?hl=' + getLang(), async: true, onload: () => ok(window.google.accounts.id), onerror: () => { gsi = null; no(); } }));
}));
const PERSON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>';
const TALK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 7.2v4M12 14h.01"/></svg>';
export function topButton() {
  const b = document.getElementById('acct');
  b.hidden = !on() || C.S.route === 'room';
  b.innerHTML = `${PERSON}<span>${me?.user ? C.esc(me.user.name) : t`Đăng nhập`}</span>${me?.user ? coinsHTML(me.user.coins) : ''}`;
  b.setAttribute('aria-label', me?.user ? t`Hồ sơ của ${me.user.name}` : t`Đăng nhập`);
  const f = document.getElementById('fb'); // writing to the owner (feedback.js): in a game it waits in the guide and behind "Thông tin"
  f.hidden = b.hidden;
  f.innerHTML = `${TALK}<span>${t`Góp ý`}</span>`;
  f.title = t`Hỗ trợ và góp ý`;
  f.setAttribute('aria-label', t`Hỗ trợ và góp ý`);
}
let then = null; // what to do once signed in
export function login(next) {
  then = next || null;
  const d = dialog(`<h2>${t`Đăng nhập`}</h2>${IN_APP ? `<div class="inapp"><p><b>${t`Bạn đang mở trang bên trong Messenger, Zalo hoặc một ứng dụng khác.`}</b> ${t`Google không cho đăng nhập ở đây. Bấm nút ba chấm ở góc màn hình, chọn Mở bằng trình duyệt, hoặc chép link rồi dán vào Chrome hay Safari.`}</p>${C.B('rk-here', t`Chép link trang này`, { cls: 'btn' })}</div>` : ''}<p>${t`Lần đầu phải đăng nhập bằng Google. Trang không lưu tên thật hay địa chỉ email, chỉ lưu mã nhận ra tài khoản. Người khác chỉ thấy tên bạn tự đặt.`}</p>
   <div id="gbtn" class="rk-google">${me.client ? `<p class="hint">${t`Đang mở nút đăng nhập…`}</p>` : ''}</div>
   ${me.dev ? `<form class="rk-dev"><input name="dev" maxlength="20" placeholder="admin" aria-label="Dev"><button class="btn">${t`Đăng nhập thử trên máy`}</button></form>` : ''}
   <form class="rk-pass"><p class="hint">${t`Google bị chặn, ví dụ khi mở trong Zalo hay Facebook? Đã đặt mật khẩu trong Hồ sơ thì đăng nhập ở đây.`}</p>
    <label class="field">Gmail<input name="mail" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ten@gmail.com" required></label>
    <label class="field">${t`Mật khẩu`}<input name="pass" type="password" autocomplete="current-password" required></label>
    <button class="btn">${t`Đăng nhập bằng mật khẩu`}</button></form>
   <div class="acts">${C.B('rk-close', t`Để sau`, { cls: 'ghost' })}</div>`, t`Đăng nhập`);
  const enter = async (how) => {
    let fresh;
    try {
      ({ fresh } = await api('login', { ...how, name: C.S.name }));
    } catch (e) {
      return say(e);
    }
    closeDialog();
    await load();
    const go = then;
    then = null;
    if (me.user && (fresh || /^Player [0-9a-f]{4}$/.test(me.user.name))) return askName(go);
    if (me.user) C.toast(t`Chào ${me.user.name}!`);
    go?.();
  };
  d.querySelector('.rk-pass').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, b = f.querySelector('button');
    b.disabled = true; // stretching the password takes a phone a second
    const mail = await mailId(f.mail.value);
    await enter({ mail, key: await passKey(mail, f.pass.value) });
    b.disabled = false;
  });
  d.querySelector('.rk-dev')?.addEventListener('submit', (e) => { e.preventDefault(); enter({ dev: e.target.dev.value || 'admin' }); });
  if (me.client) google().then((g) => {
    const box = document.getElementById('gbtn');
    if (!box) return;
    // The browser's own sign-in sheet (FedCM) where it works; Edge's hangs on its spinner, so there it is Google's window.
    g.initialize({ client_id: me.client, callback: (r) => enter({ credential: r.credential }), use_fedcm_for_button: !/\bEdg\//.test(navigator.userAgent) });
    box.textContent = '';
    g.renderButton(box, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: getLang() });
  }, () => { const box = document.getElementById('gbtn'); if (box) box.innerHTML = `<p class="hint">${t`Không tải được nút của Google. Kiểm tra mạng hoặc trình chặn quảng cáo rồi thử lại.`}</p>`; });
}

// A new account: what should the others call you?
function askName(go) {
  const d = dialog(`<h2>${t`Bạn tên gì?`}</h2><p>${t`Mọi người thấy tên này trong phòng và trên bảng xếp hạng. Đổi lại lúc nào cũng được trong Hồ sơ.`}</p>
   <form class="rk-pass"><label class="field">${t`Tên của bạn`}<input name="nick" maxlength="20" autocomplete="nickname" value="${/^Player /.test(me.user.name) ? '' : C.esc(me.user.name)}" placeholder="${t`Ví dụ: Minh`}" required></label><button class="btn">${t`Xong`}</button></form>`, t`Bạn tên gì?`);
  d.querySelector('input').focus();
  d.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try { await api('name', { name: e.target.nick.value }); } catch (x) { return say(x); }
    closeDialog();
    await load();
    go?.();
  });
}

/* ---------- Dialogs (outside #app, which every server push redraws) ---------- */
let box = null, yes = null;
function dialog(html, label) {
  closeDialog();
  box = Object.assign(document.createElement('div'), { className: 'shade rk-shade', innerHTML: `<div class="dlg" role="dialog" aria-modal="true" aria-label="${label}">${html}</div>` });
  box.addEventListener('click', (e) => e.target === box && closeDialog());
  document.body.append(box);
  box.querySelector('button')?.focus({ preventScroll: true });
  return box;
}
export function closeDialog() {
  box?.remove();
  box = yes = null;
}
addEventListener('keydown', (e) => e.key === 'Escape' && box && closeDialog());
// more: something to choose from instead of a yes.
export function confirm(title, text, ok, run, more = '') {
  dialog(`<h2>${title}</h2><p>${text}</p>${more}<div class="acts">${ok ? C.B('rk-yes', ok, { cls: 'btn' }) : ''}${C.B('rk-close', t`Thôi`, { cls: 'ghost' })}</div>`, title);
  yes = run;
}

/* ---------- The queue ---------- */
const searching = (l) => q && q.game === l;
function find(game) {
  if (!me?.user) return login(() => find(game));
  cancel();
  q = { game, at: Date.now(), skew: 0, elo: mine(game).elo };
  if (location.hash !== '#rank-' + game) location.hash = 'rank-' + game;
  connect();
  C.render();
}
function connect() {
  const me_ = q, ws = (q.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/rank?game=${q.game}`));
  ws.onopen = () => ws.send('go');
  ws.onmessage = (e) => {
    if (q !== me_) return;
    const m = JSON.parse(e.data);
    if (m.t === 'queue') {
      const first = !q.max;
      Object.assign(q, { n: m.n, min: m.min, max: m.max, at: m.at, elo: m.elo, skew: m.now - Date.now() });
      first || C.S.route !== 'rank' ? C.render() : draw();
    } else if (m.t === 'match') {
      const game = q.game;
      q = null;
      pill();
      C.setToken(m.code, m.token);
      if (!m.back) {
        C.toast(t`Đã tìm được trận!`);
        if (navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([200, 100, 200]); } catch {}
        if (document.hidden) document.title = t`Đã tìm được trận!`;
      } else if ((m.ladder || m.game) !== game) C.toast(t`Bạn còn một trận đang đấu.`);
      location.hash = 'phong-' + m.code;
    } else if (m.t === 'busy') {
      cancel();
      C.render();
      confirm(t`Bạn đang chơi dở một ván`, t`Chơi xong hoặc rời ván ${C.GAMES[m.busy.game].n} ở phòng ${C.esc(m.busy.code)} rồi mới tìm trận được.`, t`Về ván đang chơi`, () => (location.hash = 'phong-' + m.busy.code));
    } else if (m.t === 'err') C.toast(m.msg);
  };
  ws.onclose = (e) => {
    if (q !== me_) return;
    if (e.code === 4005 || e.code === 4006) return cancel(), C.render(); // sat down in a room on another device, or banned from ranked play
    if (e.code === 4000) { // looking for a match in another tab
      cancel();
      C.toast(t`Bạn đang tìm trận ở một tab khác.`);
      return C.render();
    }
    setTimeout(async () => {
      if (q !== me_) return;
      if (!q.max) await load(); // never got in: perhaps the session has ended
      if (q !== me_) return;
      if (me.user) return connect();
      cancel();
      C.render();
    }, 2000);
  };
}
export function cancel() {
  const ws = q?.ws;
  q = null;
  if (ws) { ws.onclose = null; ws.close(); }
  pill();
}
const waited = () => C.fmt(Math.max(0, Math.round((Date.now() + q.skew - q.at) / 1000)));
// The search goes on while looking around elsewhere: a small reminder at the edge of the screen.
function pill() {
  let el = document.getElementById('rk-pill');
  const show = q && !['rank', 'room'].includes(C.S.route);
  if (!show) return el?.remove();
  if (!el) document.body.append((el = Object.assign(document.createElement('div'), { id: 'rk-pill' })));
  el.innerHTML = `<a href="#rank-${q.game}"><i class="rk-spin"></i>${t`Đang tìm trận ${named(q.game)}`} <b data-rkwait>${waited()}</b></a>${C.B('rk-cancel', t`Hủy`, { cls: 'ghost' })}`;
}
function searchBox(game) {
  const need = Math.max(0, (q.min || 0) - (q.n || 0)), k = Math.min(q.max || 4, Math.max(q.min || 4, q.n || 1));
  return `<div class="rk-search" id="rk-search"><div class="rk-seats" aria-hidden="true">${Array.from({ length: k }, (_, i) => `<i class="${i < (q.n || 1) ? 'on' : ''}">${PERSON}</i>`).join('')}</div>
   <h2>${t`Đang tìm đối thủ ngang sức`}</h2><p class="rk-time" data-rkwait>${waited()}</p>
   <p>${!q.max ? t`Đang vào hàng chờ…` : need ? t`Có ${q.n} người đang tìm, cần thêm ${need} người nữa.` : t`Đủ người rồi, đang xếp những người có Elo gần nhau.`}</p>
   <p class="hint">${t`Chờ càng lâu, khoảng Elo được ghép càng rộng. Đủ người là tự vào phòng.`}</p>${C.B('rk-cancel', t`Hủy tìm trận`, { cls: 'ghost big' })}</div>`;
}
function draw() {
  const el = document.getElementById('rk-search');
  if (el && q) el.outerHTML = searchBox(q.game);
}

/* ---------- Pages ---------- */
const lost = (d) => `<span class="rk-d ${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}</span>`;
const bans = (l, game = gameOf(l)) => (me.bans[game].length ? `<p class="rk-bans"><b>${t`Đang cấm:`}</b> ${C.esc(banNames(game, me.bans[game]))}</p>` : '');
export function rankView(game) {
  const g = C.GAMES[gameOf(game)];
  if (!me) return page(`<p class="wait">${t`Đang tải…`}</p>`);
  if (!on()) return page(`<h1>${g.n}</h1><p>${t`Đấu rank chưa được bật.`}</p>`);
  if (!me.size[game]) game = gameOf(game); // an old link
  const r = mine(game), top = tops[game], g0 = gameOf(game), m0 = modeOf(game), R = ladderRules(g0, me.rules[game], isSolo(game), me.bans[g0]), M = modeInfo(g0, m0);
  const busy = (l) => (waiting[l] ? `<i title="${t`Đang tìm trận`}">${waiting[l]}</i>` : '');
  const tab = (l, n, count) => `<a href="#rank-${l}" ${l === game ? 'aria-current="page"' : ''}>${n}${count}</a>`;
  if (!top) loadTop(game);
  if (!seasons[g0]) loadSeason(g0);
  return page(`<div class="rk-head"><h1>${t`Đấu rank ${g.n}`}</h1><nav class="rk-tabs">${Object.entries(C.GAMES).filter(([k]) => isLadder(k)).map(([k, x]) => `<a href="#rank-${isSolo(game) && me.size['solo-' + k] ? 'solo-' : ''}${k}" ${k === g0 ? 'aria-current="page"' : ''}>${x.n}</a>`).join('')}</nav>
    ${modesOf(g0).length > 1 ? `<div class="rk-pick"><span>${t`Luật`}</span><nav class="rk-tabs small" aria-label="${t`Luật`}">${modesOf(g0).map((k) => { const l = ladderOf(isSolo(game), g0, k); return `<a href="#rank-${me.size[l] ? l : ladderOf(false, g0, k)}" ${k === m0 ? 'aria-current="page"' : ''}>${modeName(l)}${busy(l)}</a>`; }).join('')}</nav></div>` : ''}
    ${both(g0, m0).length > 1 ? `<div class="rk-pick"><span>${t`Số người`}</span><nav class="rk-tabs small" aria-label="${t`Loại rank`}">${both(g0, m0).map((l) => tab(l, mode(l), busy(l))).join('')}</nav></div>` : ''}
    ${seasonBox(g0)}</div>
   <div class="rk-cols"><div class="panel">${searching(game) ? searchBox(game) : `
    ${me.user ? `<div class="rk-big">${badge(r.elo, 'xl')}<div><b>${r.elo}</b><span>${RANK[rankOf(r.elo)]} · ${r.games ? t`${r.games} trận, thắng ${r.wins}` : t`Chưa đấu trận nào`}</span></div></div>` : ''}
    ${rulesBox(R, M, g0)}
    <ul class="rk-rules"><li>${isSolo(game) ? t`Một đấu một với người thật. Elo tính riêng, không ảnh hưởng rank Party.` : t`Cần đủ ${size(game)} người thật, không có máy.`}</li>${isSolo(game) && SOLO_NOTE[gameOf(game)] ? `<li>${SOLO_NOTE[gameOf(game)]}</li>` : ''}<li>${t`Tìm trận một mình. Không mời bạn vào cùng được.`}</li><li>${t`Đã vào phòng mà thoát thì bị tính thua và trừ Elo. Mất mạng quá 2 phút cũng vậy.`}</li></ul>${bans(game)}
    ${C.B('rk-find', me.user ? t`Tìm trận` : t`Đăng nhập và tìm trận`, { cls: 'btn big', data: `data-g="${game}"` })}${q ? `<p class="hint">${t`Bạn đang tìm trận ${named(q.game)}. Bấm Tìm trận thì chuyển sang đây.`}</p>` : ''}`}</div>
   <div class="panel"><h3>${t`Bảng xếp hạng`}</h3><nav class="rk-tabs small" aria-label="${t`Bảng xếp hạng`}">${[['ladder', t`Bảng này`], ['now', t`Mùa này`], ['last', t`Mùa trước`]].map(([k, n]) => `<button data-a="rk-board" data-k="${k}" ${k === board ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav>${boardHTML(top, g0)}</div></div>`);
}
const line = (p, i, shown, more = nameBits(p.w, (g) => C.GAMES[g]?.n || '')) => `<li class="${p.w?.frame || p.w?.name ? 'worn' : ''}"><i>${i}</i>${shown}<span class="nm">${nameTag(C.esc(p.name), p.w?.name)}</span>${more}<small>${t`${p.games} trận, thắng ${p.wins}`}</small><b>${p.elo}</b>${frameHTML(p.w?.frame)}${auraHTML(p.w?.name)}</li>`;
function boardHTML(top, g0) {
  const wait = `<p class="hint">${t`Đang tải…`}</p>`, s = seasons[g0];
  if (board === 'ladder') return !top ? wait : top.length ? `<ol class="rk-top">${top.map((p, i) => line(p, i + 1, badge(p.elo))).join('')}</ol>` : `<p class="hint">${t`Chưa ai đấu rank trò này. Trận đầu tiên có thể là của bạn.`}</p>`;
  if (!s) return wait;
  const list = s[board];
  const rows = list?.length ? `<ol class="rk-top season">${list.map((r) => line(r, r.place, shield(r.tier || (r.title === 1 && r.elo >= TOP[0] ? TOP[1] : rankOf(r.elo))), r.title ? titleHTML(`title:s${board === 'last' ? s.n - 1 : s.n}:${g0}:${r.title}`) : '')).join('')}</ol>` : '';
  if (board === 'last') return s.n < 2 ? `<p class="hint">${t`Đây là mùa đầu tiên. Hết mùa, kết quả sẽ ở lại đây.`}</p>` : rows ? `<p class="hint">${t`Kết quả mùa ${s.n - 1}.`}</p>${rows}` : `<p class="hint">${t`Mùa ${s.n - 1} không ai đấu đủ ${LEAST} trận trò này.`}</p>`;
  return `<p class="hint">${t`Điểm cao nhất mỗi người đạt được trong mùa, ở bảng tốt nhất của trò này. Đấu đủ ${LEAST} trận mới có tên.`}</p>${rows || `<p class="hint">${t`Chưa ai đủ ${LEAST} trận. Chỗ đầu bảng còn trống.`}</p>`}`;
}
// The season: which one, how long it still lasts, how you are doing in this game, and what it brings.
let gifts = false;
function seasonBox(g0) {
  const s = me.season;
  if (!s) return '';
  const days = Math.max(0, Math.ceil((s.until - Date.now()) / 864e5)), mineNow = Object.entries(me.user?.ratings || {}).filter(([l, r]) => gameOf(l) === g0 && r.sgames).map(([, r]) => r);
  const n = mineNow.reduce((a, r) => a + r.sgames, 0), best = Math.max(0, ...mineNow.map((r) => r.peak || 0));
  return `<section class="rk-season"><div><b>${t`Mùa ${s.n}`}</b><span>${days > 1 ? t`còn ${days} ngày` : t`sắp hết mùa`}</span>${me.user ? `<span class="mine">${best ? shield(rankOf(best)) : ''}${n >= LEAST ? t`Mùa này trò này: cao nhất ${best} Elo` : t`Đã đấu ${n}/${LEAST} trận để có quà mùa`}</span>` : ''}<button class="ghost" data-a="rk-gifts" aria-expanded="${gifts}">${t`Quà mùa giải`}</button></div>
   ${gifts ? `<div class="rk-gifts"><p>${t`Quà tính riêng từng trò, theo Elo cao nhất bạn đạt trong mùa ở bảng tốt nhất của trò đó. Cần đấu ít nhất ${LEAST} trận.`}</p><ul>${RANKS.map(([from, r, coins], i) => `<li>${badgeHTML(`badge:s${s.n}:${g0}:${r}`, (g) => C.GAMES[g].n, 'hd')}<b>${RANK[r]}</b><small>${i ? t`từ ${from} Elo` : t`dưới ${RANKS[1][0]} Elo`}</small>${coinsHTML('+' + coins)}</li>`).join('')}<li>${badgeHTML(`badge:s${s.n}:${g0}:${TOP[1]}`, (g) => C.GAMES[g].n, 'hd')}<b>${RANK[TOP[1]]}</b><small>${t`hạng nhất, từ ${TOP[0]} Elo`}</small>${coinsHTML('+' + TOP[2])}</li></ul>
    <p>${t`Ai cũng có huy hiệu và khung tên ghi hạng cùng số mùa, không bán lại ở mùa sau. Khung theo hạng cao nhất của bạn trong tất cả các trò.`}</p>
    <p>${t`Mỗi bậc từ Đồng trở lên còn có một hiệu ứng thắng riêng, không bán ở cửa hàng: chạm bậc ở trò bất kỳ là có ngay và giữ mãi.`} ${C.B('rk-gift', t`Xem`, { cls: 'ghost' })}</p>
    <p>${t`Đứng đầu trò này được danh hiệu ${TITLES[g0][0]}, hạng nhì ${TITLES[g0][1]}, hạng ba ${TITLES[g0][2]}. Trao hạng nhất khi có từ ${CROWD[0]} người đủ trận, thêm hạng nhì từ ${CROWD[1]} người, thêm hạng ba từ ${CROWD[2]} người.`}</p>
    <p>${t`Hết mùa, Elo mọi bảng kéo về gần 1000 một nửa. Ví dụ 1200 còn 1100.`}</p></div>` : ''}</section>`;
}
async function loadSeason(game) {
  seasons[game] = { n: me.season?.n || 1 };
  try {
    seasons[game] = await api('season?game=' + game);
  } catch {
    setTimeout(() => delete seasons[game], 5000);
  }
  if (C.S.route === 'rank') C.render();
}
// What will be played here, before anybody looks for a match.
const rulesBox = (R, M, game) => `<section class="rk-law"><h3>${t`Luật của bảng này: ${M ? M.n : t`Luật thường`}`}</h3>${M ? `<p>${M.d}</p>` : modesOf(game).length > 1 ? `<p>${t`Bộ gốc, không có bản mở rộng nào.`}</p>` : ''}
   <ul>${R.set.map((x) => `<li>${x}</li>`).join('')}</ul><details><summary>${t`Cách chơi tóm tắt`}</summary><ul>${R.play.map((x) => `<li>${x}</li>`).join('')}</ul></details>
   <button class="rk-more" data-a="guide" data-g="${game}">${t`Đọc hướng dẫn đầy đủ`}</button></section>`;
// How many are looking for a match right now, by ladder; asked for while the page is open.
let waiting = {};
async function ask() {
  if (!C || C.S.route !== 'rank' || document.hidden || !on()) return;
  try {
    const was = JSON.stringify(waiting);
    waiting = await api('queue');
    if (C.S.route === 'rank' && JSON.stringify(waiting) !== was) C.render();
  } catch {}
}
const SOLO_NOTE = loc({ 'mien-tay': 'Cảnh sát trưởng đấu với Kẻ cướp: hai bên máu như nhau, ai cũng có thể bị Jail, người đi sau được thêm 1 lá.', coup: 'Người đi trước chỉ có 1 xu, người đi sau có 2 xu.' });
const page = (html) => `<section class="band rk"><div class="wrap">${html}</div></section>`;
async function loadTop(game) {
  try {
    tops[game] = await api('top?game=' + game);
  } catch {
    tops[game] = [];
  }
  if (C.S.route === 'rank') C.render();
}
// A password of one's own, for where Google cannot be reached. The old one is asked for unless they came with Google.
function passPanel() {
  const u = me.user, field = (id, label, auto) => `<label class="field">${label}<input id="${id}" type="password" autocomplete="${auto}"></label>`;
  return `<div class="panel"><h3>${u.pass ? t`Đổi mật khẩu` : t`Đặt mật khẩu`}</h3><p>${t`Dùng Gmail của bạn và mật khẩu này để đăng nhập khi nút Google bị chặn.`}</p>
   ${u.mail ? `${u.pass && !u.google ? field('rkold', t`Mật khẩu cũ`, 'current-password') : ''}${field('rknew', t`Mật khẩu mới, ít nhất ${MIN} ký tự`, 'new-password')}${field('rkagain', t`Nhập lại mật khẩu mới`, 'new-password')}${C.B('rk-setpass', u.pass ? t`Đổi mật khẩu` : t`Đặt mật khẩu`, { cls: 'btn' })}` : `<p class="hint">${t`Hãy đăng nhập lại bằng Google một lần rồi đặt mật khẩu.`}</p>`}</div>`;
}
async function setPass(b) {
  const val = (id) => document.getElementById(id)?.value || '', next = val('rknew');
  if (next.length < MIN) return C.toast(t`Mật khẩu cần ít nhất ${MIN} ký tự.`);
  if (next !== val('rkagain')) return C.toast(t`Hai lần nhập mật khẩu mới chưa giống nhau.`);
  b.disabled = true;
  try {
    const { mail } = me.user, old = val('rkold');
    await api('password', { key: await passKey(mail, next), ...(old && { old: await passKey(mail, old) }) });
    for (const id of ['rkold', 'rknew', 'rkagain']) if (document.getElementById(id)) document.getElementById(id).value = '';
    C.toast(t`Đã lưu mật khẩu.`);
    await load();
  } catch (e) {
    say(e);
  }
  b.disabled = false;
}
const when = (at) => new Date(at).toLocaleString(getLang() === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
export function profileView() {
  if (!me) return page(`<p class="wait">${t`Đang tải…`}</p>`);
  if (!me.user) return page(`<h1>${t`Hồ sơ`}</h1><p>${t`Đăng nhập để đấu rank và xem thành tích của bạn.`}</p>${on() ? C.B('rk-login', t`Đăng nhập`, { cls: 'btn big' }) : ''}`);
  if (!history) api('history').then((x) => { history = x; if (C.S.route === 'profile') C.render(); }, say);
  const how = (x) => (x.won === 1 ? t`Thắng` : x.won === 0 ? t`Thua` : x.won === -1 ? t`Bỏ trận` : t`Không phân thắng bại`);
  return page(`<h1>${t`Hồ sơ`}</h1><div class="rk-cols"><div>
    <div class="panel"><label class="field">${t`Tên hiện trong phòng và trên bảng xếp hạng`}<input id="rkname" maxlength="20" autocomplete="nickname" value="${C.esc(me.user.name)}"></label>
     <div class="row">${C.B('rk-name', t`Đổi tên`, { cls: 'btn' })}${C.B('rk-logout', t`Đăng xuất`, { cls: 'ghost' })}${me.user.admin || me.user.mod ? `<a class="ghost rk-link" href="#quan-tri">${t`Trang quản trị`}${me.user.unread ? ` <i class="fb-n">${me.user.unread}</i>` : ''}</a>` : ''}</div></div>
    ${profileBox()}
    <div class="panel"><ul class="rk-games">${(Object.keys(me.user.ratings).filter(isLadder).length ? Object.keys(C.GAMES).flatMap((g) => modesOf(g).flatMap((m) => both(g, m))).filter((l) => me.user.ratings[l]) : Object.keys(C.GAMES).filter(isLadder).map((g) => both(g)[0])).map((k) => { const r = mine(k); return `<li><a href="#rank-${k}">${badge(r.elo)}<span><b>${named(k)}</b><small>${r.games ? t`${r.games} trận, thắng ${r.wins}` : t`Chưa đấu trận nào`}</small></span><strong>${r.elo}</strong></a></li>`; }).join('')}</ul></div>
    ${passPanel()}
    <div class="panel"><h3>${t`Mic khi nói chuyện`}</h3>${micHTML()}</div></div>
   <div class="panel"><h3>${t`Các trận gần đây`}</h3>${!history ? `<p class="hint">${t`Đang tải…`}</p>` : history.length ? `<ul class="rk-hist">${history.map((x) => `<li><span><b>${isLadder(x.game) ? named(x.game) : ''}</b><small>${when(x.at)}</small></span><em>${how(x)}</em>${lost(x.delta)}</li>`).join('')}</ul>` : `<p class="hint">${t`Chưa có trận nào.`}</p>`}</div></div>`);
}

/* ---------- The owner's page: what ranked matches do without ---------- */
let shelf = 'says', hero = null;
let purses = null; // /api/admin/coins: { list: [{ k, name, coins }], log }, once the page shows them
// The owner sees all of it; a helper (me.user.mod, src/staff.js) only bans and VIP.
const owner = () => !!me?.user?.admin;
export function adminView() {
  if (!me) return page(`<p class="wait">${t`Đang tải…`}</p>`);
  if (!me.user?.admin && !me.user?.mod) return page(`<h1>${t`Trang quản trị`}</h1><p>${t`Chỉ quản trị viên vào được trang này.`}</p>${on() && !me.user ? C.B('rk-login', t`Đăng nhập`, { cls: 'btn big' }) : ''}`);
  if (!owner() && !['vip', 'punish'].includes(shelf)) shelf = 'punish';
  if (owner() && !admin) {
    api('admin/bans').then((x) => { admin = x; if (C.S.route === 'admin') C.render(); }, say);
    return page(`<p class="wait">${t`Đang tải…`}</p>`);
  }
  const tab = (g, name, n = 0) => `<button data-a="rk-shelf" data-g="${g}" ${shelf === g ? 'aria-current="page"' : ''}>${name}${n ? `<i>${n}</i>` : ''}</button>`;
  const tabs = `<nav class="rk-tabs">${owner() ? tab('says', t`Góp ý`, me.user.unread) + tab('tools', t`Công cụ test`) + tab('coins', t`Xu của người chơi`) : ''}${tab('vip', 'VIP')}${tab('punish', t`Cấm người chơi`)}${owner() ? tab('mods', t`Quản trị viên`) + Object.entries(C.GAMES).map(([k, g]) => tab(k, g.n, admin.bans[k].length)).join('') : ''}</nav>`;
  const head = `<div class="rk-head"><h1>${t`Trang quản trị`}</h1>${tabs}</div>${owner() ? '' : `<p class="hint">${t`Bạn là quản trị viên tạm thời đến ${new Date(me.user.mod).toLocaleString('vi-VN')}: được cấm người chơi và cấp VIP.`}</p>`}`;
  if (shelf === 'says') return page(head + feedbackView({ C, api, when, seen: (n) => { if (me?.user && n != null) me.user.unread = n; } }));
  if (shelf === 'tools') return page(head + toolsPage());
  if (shelf === 'coins') return page(head + pursesView());
  if (shelf === 'vip') return page(head + vipView());
  if (shelf === 'punish') return page(head + punishView());
  if (shelf === 'mods') return page(head + modsView());
  const ban = admin.bans[shelf], groups = {};
  for (const id of admin.cards[shelf]) (groups[id.slice(0, id.indexOf(':'))] ||= []).push(id);
  hero = groups.spell && (groups.hero.includes('hero:' + hero) ? hero : groups.hero[0].slice(5));
  const tile = (id) => {
    const b = banned(shelf, id), is = ban.includes(id);
    return `<div class="rk-ban${is ? ' on' : ''}" role="button" tabindex="0" data-a="rk-ban" data-id="${id}" aria-pressed="${is}" title="${C.esc(b.text)}">${b.pic}<b>${b.name}</b>${b.note ? `<em>${b.note}</em>` : ''}<small>${is ? t`Đang cấm` : t`Được dùng`}</small></div>`;
  };
  return page(`<div class="rk-head"><h1>${t`Trang quản trị`}</h1>${tabs}</div>
   <p>${t`Bấm để cấm hoặc cho dùng lại trong đấu rank. Lưu ngay, áp dụng từ trận sau. Phòng chơi thường không bị ảnh hưởng.`}${shelf === 'ma-soi' ? ' ' + t`Vai bị cấm được thay bằng Dân làng.` : ''}</p>
   ${Object.entries(groups).map(([kind, ids]) => `<h2>${KIND[kind]}</h2>${kind === 'spell' ? `<nav class="rk-tabs small">${groups.hero.map((h) => { const c = h.slice(5), n = ban.filter((x) => x.startsWith(`spell:${c}/`)).length; return `<button data-a="rk-hero" data-c="${c}" ${c === hero ? 'aria-current="page"' : ''}>${heroName(c)}${n ? `<i>${n}</i>` : ''}</button>`; }).join('')}</nav>` : ''}
    <div class="rk-shelf">${(kind === 'spell' ? ids.filter((x) => x.startsWith(`spell:${hero}/`)) : ids).map(tile).join('')}</div>`).join('') || `<p class="hint">${t`Trò này không có gì để cấm: thiếu một nhân vật là không chơi được.`}</p>`}`);
}
// Everything an account can have (tools-admin.js). Whoever is found is listed only while somebody is being looked for.
function toolsPage() {
  if (!purses) return findPurses(), `<p class="wait">${t`Đang tải…`}</p>`;
  const found = looked ? people((p) => `<button class="btn rk-vgive" data-a="rk-tool" data-do="pick" data-k="${p.k}">${t`Chọn`}</button>`) : '';
  const self = `<button class="ghost tl-self" data-a="rk-tool" data-do="pick" data-k="">${t`Tài khoản của tôi`}</button>`;
  return toolsView({ C, api, confirm, when, coinsHTML, ladderName, ladders: () => Object.keys(me.size), season: () => me.season?.n || 1, changed: () => { vips = null; findPurses(); load(); } }, `${finder(t`Chọn người chơi`)}${found}${self}`);
}
// Giving and taking coins by hand.
let looked = ''; // what was searched for
async function findPurses(q = looked) {
  looked = q;
  try {
    const x = await api('admin/coins?q=' + encodeURIComponent(q));
    if (q !== looked) return; // typed on meanwhile
    purses = x;
    if (C.S.route === 'admin') C.render();
  } catch (e) {
    say(e);
  }
}
function pursesView() {
  if (!purses) return findPurses(), `<p class="wait">${t`Đang tải…`}</p>`;
  return `<div class="rk-cols"><div class="panel"><h3>${t`Cộng hoặc trừ xu`}</h3><form class="rk-find" data-form="purse"><input id="rkwho" maxlength="20" autocomplete="off" placeholder="${t`Tên hoặc mã người chơi`}" aria-label="${t`Tên hoặc mã người chơi`}" value="${C.esc(looked)}"><button class="btn">${t`Tìm`}</button></form>
    ${purses.list.length ? `<ul class="rk-purses">${purses.list.map((p) => `<li><span><b>${C.esc(p.name)}</b><small>${t`Mã ${p.k}`}</small></span>${coinsHTML(p.coins)}<div><input id="rkn-${p.k}" inputmode="numeric" maxlength="6" placeholder="100" aria-label="${t`Số xu cho ${C.esc(p.name)}`}"><button class="ghost" data-a="rk-coins" data-k="${p.k}" data-by="-1" aria-label="${t`Trừ xu của ${C.esc(p.name)}`}">−</button><button class="btn" data-a="rk-coins" data-k="${p.k}" data-by="1" aria-label="${t`Cộng xu cho ${C.esc(p.name)}`}">+</button></div></li>`).join('')}</ul>${purses.list.length === 50 ? `<p class="hint">${t`Chỉ hiện 50 người đầu. Gõ tên hoặc mã để tìm tiếp.`}</p>` : ''}` : `<p class="hint">${t`Không tìm thấy ai.`}</p>`}</div>
   <div class="panel"><h3>${t`Các lần chỉnh gần đây`}</h3>${purses.log.length ? `<ul class="rk-hist">${purses.log.map((x) => `<li><span><b>${C.esc(x.name)}</b><small>${when(x.at)}</small></span>${lost(x.coins)}</li>`).join('')}</ul>` : `<p class="hint">${t`Chưa có lần nào.`}</p>`}</div></div>`;
}
// Somebody found on the page: who they are, and what they have.
const finder = (title) => `<h3>${title}</h3><form class="rk-find" data-form="purse"><input id="rkwho" maxlength="20" autocomplete="off" placeholder="${t`Tên hoặc mã người chơi`}" aria-label="${t`Tên hoặc mã người chơi`}" value="${C.esc(looked)}"><button class="btn">${t`Tìm`}</button></form>`;
const badges = (p) => {
  const now = Date.now(), out = [];
  if (p.owner) out.push(t`Chủ trang`);
  else if (p.mod > now) out.push(t`Quản trị viên tạm thời`);
  for (const k of ['svip', 'vip']) if (p[k] > now) out.push(untilText(k, p[k]));
  if (p.banned > now) out.push(t`Bị khóa tài khoản`);
  if (p.rank_ban > now) out.push(t`Bị cấm rank`);
  return out.join(' · ');
};
const people = (row) => (purses.list.length ? `<ul class="rk-purses">${purses.list.map((p) => `<li><span><b>${C.esc(p.name)}</b><small>${t`Mã ${p.k}`}${badges(p) ? ' · ' + badges(p) : ''}</small></span><div>${row(p)}</div></li>`).join('')}</ul>` : `<p class="hint">${t`Không tìm thấy ai.`}</p>`);
const options = (list) => list.map(([v, name]) => `<option value="${v}">${name}</option>`).join('');
const days = (v) => (v === 'forever' ? v : +v);

// VIP and SVIP: giving them by hand, and the orders paid through payOS (src/vip.js). Helpers give, the owner also for good.
let vips = null; // /api/admin/vip: { list: orders, now, svip, paid, money }
const NAME = { vip: 'VIP', svip: 'SVIP' };
const vipState = (o) => (o.state === 'paid' ? (o.amount ? t`Đã trả` : o.giver ? t`${o.giver} cấp` : t`Quản trị cấp`) : o.state === 'cancel' ? t`Đã hủy` : t`Chờ trả`);
const vnd = (n) => new Intl.NumberFormat('vi-VN').format(n);
async function findVips() {
  if (!owner()) return;
  try {
    vips = await api('admin/vip?q=' + encodeURIComponent(looked));
    if (C.S.route === 'admin') C.render();
  } catch (e) {
    say(e);
  }
}
function vipView() {
  if (!purses) return findPurses(), `<p class="wait">${t`Đang tải…`}</p>`;
  if (owner() && !vips) return findVips(), `<p class="wait">${t`Đang tải…`}</p>`;
  const spans = [[30, t`${30} ngày`], [7, t`${7} ngày`], [90, t`${90} ngày`], [365, t`${365} ngày`], ...(owner() ? [['forever', t`Vĩnh viễn`]] : []), [0, t`Bỏ`]];
  const give = `<div class="panel">${finder(t`Cấp VIP hoặc SVIP`)}
    ${people((p) => `<select id="rkt-${p.k}" aria-label="${t`Gói`}">${options([['vip', 'VIP'], ['svip', 'SVIP']])}</select><select id="rkv-${p.k}" aria-label="${t`Thời hạn`}">${options(spans)}</select><button class="btn rk-vgive" data-a="rk-vip" data-k="${p.k}">${t`Cấp`}</button>`)}
    <p class="hint">${owner() ? t`Người chơi chỉ mua được theo tháng. Vĩnh viễn chỉ cấp được ở đây.` : t`Quản trị viên tạm thời không tự cấp cho mình và không cấp vĩnh viễn được.`}</p></div>`;
  if (!owner()) return `<div class="rk-cols">${give}</div>`;
  return `<div class="rk-cols">${give}
   <div class="panel"><h3>${t`Đơn VIP`}</h3><p>${t`Đang có ${vips.now} người VIP, trong đó ${vips.svip} SVIP. ${30} ngày qua: ${vips.paid} đơn, ${vnd(vips.money)} đồng.`}</p>
    ${vips.list.length ? `<ul class="rk-hist rk-vips">${vips.list.map((o) => `<li><span><b>${C.esc(o.name)}</b><small>${t`Đơn ${o.code}`} · ${NAME[o.tier] || 'VIP'} · ${when(o.at)}${o.until ? ' · ' + untilText(o.tier || 'vip', o.until) : ''}</small></span><em>${C.esc(vipState(o))}${o.amount ? ' · ' + vnd(o.amount) : ''}</em>${o.state !== 'paid' && o.amount ? `<button class="ghost" data-a="rk-vok" data-code="${o.code}" data-days="${o.days}" data-tier="${o.tier || 'vip'}">${t`Duyệt`}</button>` : ''}</li>`).join('')}</ul>` : `<p class="hint">${t`Chưa có đơn nào.`}</p>`}
    <p class="hint">${t`Chỉ duyệt tay khi bạn đã thấy tiền về tài khoản mà đơn vẫn chờ.`}</p></div></div>`;
}
async function giveVip(b) {
  const { k } = b.dataset, tier = document.getElementById('rkt-' + k).value, d = days(document.getElementById('rkv-' + k).value);
  b.disabled = true;
  try {
    const x = await api('admin/vip', { k, tier, days: d });
    C.toast(x[tier] > Date.now() ? `${x.name}: ${untilText(tier, x[tier])}.` : t`${x.name} không còn ${NAME[tier]}.`);
    await Promise.all([findPurses(), findVips(), load()]); // perhaps it is the owner
  } catch (e) {
    say(e);
  }
  b.disabled = false;
}
function approveVip(b) {
  const { code, tier } = b.dataset;
  confirm(t`Duyệt đơn ${code}?`, t`Chỉ duyệt khi bạn đã thấy tiền của đơn này về tài khoản. Người chơi sẽ được cộng ${+b.dataset.days} ngày ${NAME[tier]}.`, t`Duyệt`, async () => {
    try {
      const x = await api('admin/vip', { code: +code });
      C.toast(`${x.name}: ${untilText(x.tier, x.until)}.`);
      await findVips();
    } catch (e) {
      say(e);
    }
  });
}

// Bans (src/staff.js): the whole account, or ranked play only.
let punished = null; // /api/admin/punish: { list, log }
const KINDS = () => ({ all: t`Khóa tài khoản`, rank: t`Cấm đấu rank`, mod: t`Quản trị viên tạm thời` });
const till = (u) => (forever(u) ? t`vĩnh viễn` : t`đến ${new Date(u).toLocaleString('vi-VN')}`);
async function findBans() {
  try {
    punished = await api('admin/punish');
    if (C.S.route === 'admin') C.render();
  } catch (e) {
    say(e);
  }
}
function punishView() {
  if (!purses) return findPurses(), `<p class="wait">${t`Đang tải…`}</p>`;
  if (!punished) return findBans(), `<p class="wait">${t`Đang tải…`}</p>`;
  const spans = [[1, t`${1} ngày`], [7, t`${7} ngày`], [30, t`${30} ngày`], ['forever', t`Vĩnh viễn`]];
  return `<div class="rk-cols"><div class="panel">${finder(t`Cấm người chơi`)}
    <label class="field">${t`Lý do (người bị cấm sẽ đọc được)`}<input id="rkwhy" maxlength="200" autocomplete="off" placeholder="${t`Ví dụ: chửi bới trong phòng`}"></label>
    ${people((p) => p.owner ? '' : `<select id="rkk-${p.k}" aria-label="${t`Cấm gì`}">${options([['all', KINDS().all], ['rank', KINDS().rank]])}</select><select id="rkd-${p.k}" aria-label="${t`Thời hạn`}">${options(spans)}</select><button class="btn rk-vgive danger" data-a="rk-ban-user" data-k="${p.k}" data-name="${C.esc(p.name)}">${t`Cấm`}</button>`)}
    <p class="hint">${t`Khóa tài khoản: bị đăng xuất ngay, không đăng nhập được, vẫn chơi với máy được. Cấm đấu rank: vẫn chơi phòng thường.`}${owner() ? '' : ' ' + t`Bạn không cấm được chủ trang hay quản trị viên khác.`}</p></div>
   <div class="panel"><h3>${t`Đang bị cấm`}</h3>${punished.list.length ? `<ul class="rk-hist rk-vips">${punished.list.map((u) => ['all', 'rank'].filter((kind) => u[kind === 'all' ? 'banned' : 'rank_ban']).map((kind) => `<li><span><b>${C.esc(u.name)}</b><small>${KINDS()[kind]} ${till(u[kind === 'all' ? 'banned' : 'rank_ban'])}${u[kind === 'all' ? 'ban_why' : 'rank_why'] ? ' · ' + C.esc(u[kind === 'all' ? 'ban_why' : 'rank_why']) : ''}</small></span><button class="ghost" data-a="rk-unban" data-k="${u.k}" data-kind="${kind}">${t`Bỏ cấm`}</button></li>`).join('')).join('')}</ul>` : `<p class="hint">${t`Không có ai bị cấm.`}</p>`}
    <h3>${t`Gần đây`}</h3>${punished.log.length ? `<ul class="rk-hist">${punished.log.map((x) => `<li><span><b>${C.esc(x.name)}</b><small>${KINDS()[x.kind] || ''} · ${x.until ? till(x.until) : t`bỏ`} · ${t`bởi ${C.esc(x.giver || '?')}`} · ${when(x.at)}</small></span></li>`).join('')}</ul>` : `<p class="hint">${t`Chưa có lần nào.`}</p>`}</div></div>`;
}
async function banUser(b, unban) {
  const { k, kind = document.getElementById('rkk-' + b.dataset.k)?.value } = b.dataset, d = unban ? 0 : days(document.getElementById('rkd-' + k).value);
  const go = async () => {
    b.disabled = true;
    try {
      const x = await api('admin/punish', { k, kind, days: d, why: document.getElementById('rkwhy')?.value || '' });
      C.toast(x.until ? `${x.name}: ${KINDS()[kind]} ${till(x.until)}.` : t`Đã bỏ cấm ${x.name}.`);
      await Promise.all([findPurses(), findBans()]);
    } catch (e) {
      say(e);
    }
    b.disabled = false;
  };
  if (unban) return go();
  confirm(t`Cấm ${b.dataset.name}?`, `${KINDS()[kind]} ${d === 'forever' ? t`vĩnh viễn` : t`${d} ngày`}.`, t`Cấm`, go);
}

// Helpers of the owner (src/staff.js): for a day, a week or a month.
let helpers = null; // /api/admin/mods: { list }
async function findMods() {
  try {
    helpers = await api('admin/mods');
    if (C.S.route === 'admin') C.render();
  } catch (e) {
    say(e);
  }
}
function modsView() {
  if (!purses) return findPurses(), `<p class="wait">${t`Đang tải…`}</p>`;
  if (!helpers) return findMods(), `<p class="wait">${t`Đang tải…`}</p>`;
  const spans = [[1, t`${1} ngày`], [7, t`${7} ngày`], [30, t`${30} ngày`]];
  return `<div class="rk-cols"><div class="panel">${finder(t`Cho làm quản trị viên tạm thời`)}
    ${people((p) => (p.owner ? '' : `<select id="rkm-${p.k}" aria-label="${t`Thời hạn`}">${options(spans)}</select><button class="btn rk-vgive" data-a="rk-mod" data-k="${p.k}">${t`Cho quyền`}</button>`))}
    <p class="hint">${t`Quản trị viên tạm thời được cấm người chơi và cấp VIP, SVIP (không vĩnh viễn, không cho chính mình). Không đổi xu, không cấm lá bài, không cho người khác làm quản trị viên.`}</p></div>
   <div class="panel"><h3>${t`Quản trị viên tạm thời`}</h3>${helpers.list.length ? `<ul class="rk-hist rk-vips">${helpers.list.map((u) => `<li><span><b>${C.esc(u.name)}</b><small>${t`Mã ${u.k}`} · ${till(u.mod)}</small></span><button class="ghost" data-a="rk-unmod" data-k="${u.k}">${t`Thu hồi`}</button></li>`).join('')}</ul>` : `<p class="hint">${t`Chưa có ai.`}</p>`}</div></div>`;
}
async function setMod(b, off) {
  const { k } = b.dataset;
  b.disabled = true;
  try {
    const x = await api('admin/mods', { k, days: off ? 0 : +document.getElementById('rkm-' + k).value });
    C.toast(x.mod ? `${x.name}: ${KINDS().mod} ${till(x.mod)}.` : t`${x.name} không còn là quản trị viên.`);
    await Promise.all([findPurses(), findMods()]);
  } catch (e) {
    say(e);
  }
  b.disabled = false;
}
async function giveCoins(b) {
  const { k, by } = b.dataset, el = document.getElementById('rkn-' + k), n = /^\d{1,6}$/.test(el.value.trim()) ? +el.value : 0;
  if (!n) return C.toast(t`Gõ số xu muốn cộng hoặc trừ.`), el.focus();
  b.disabled = true; // pressed twice would count twice
  try {
    const x = await api('admin/coins', { k, add: n * by });
    el.value = '';
    C.toast(t`${x.name} giờ có ${x.coins} xu.`);
    await Promise.all([findPurses(), load()]); // perhaps it is the owner's own purse
  } catch (e) {
    say(e);
  }
  b.disabled = false;
}
addEventListener('submit', (e) => {
  if (e.target.dataset.form !== 'purse') return;
  e.preventDefault();
  findPurses(e.target.querySelector('input').value.trim()).then(() => shelf === 'vip' && findVips());
});
let saving = Promise.resolve();
function toggle(id) {
  const game = shelf, list = admin.bans[game], at = list.indexOf(id);
  at < 0 ? list.push(id) : list.splice(at, 1);
  C.render();
  const want = list.slice();
  saving = saving.then(() => api('admin/bans', { game, ban: want })).then((x) => { me.bans = x.bans; }, async (e) => {
    say(e);
    admin = await api('admin/bans').catch(() => admin);
    C.render();
  });
}

/* ---------- In a ranked room ---------- */
const room = () => (C.S.room?.rank ? C.S.room : null);
export const inRank = () => !!room();
// Before the game: waiting for everybody to arrive.
export function waitView(cls) {
  const R = room();
  return `<section class="band ${cls}"><div class="wrap"><div class="scene rk-wait"><h2>${t`Đã ghép xong trận ${me?.size ? named(R.rank.ladder) : C.GAMES[R.game].n}`}</h2><p class="say">${t`Chờ mọi người vào phòng…`} <b data-rkuntil="${R.rank.until}"></b></p>
   <ul class="rk-players">${R.players.map((p) => `<li class="${p.online ? 'on' : ''}${p.w?.frame || p.w?.name ? ' worn' : ''}">${badge(p.elo)}<span class="nm">${nameTag(C.esc(p.name), p.w?.name)}${p.id === C.S.me ? ` (${t`bạn`})` : ''}</span>${nameBits(p.w, (g) => C.GAMES[g]?.n || '')}<b>${p.elo}</b>${frameHTML(p.w?.frame)}${auraHTML(p.w?.name)}</li>`).join('')}</ul>
   ${me?.rules?.[R.rank.ladder] ? rulesBox(ladderRules(R.game, me.rules[R.rank.ladder], isSolo(R.rank.ladder), me.bans[R.game]), modeInfo(R.game, modeOf(R.rank.ladder)), R.game) : ''}
   <p class="hint">${t`Đủ người là ván bắt đầu ngay. Rời phòng lúc này bị tính là bỏ trận.`}</p></div></div></section>`;
}
// The victory effects a match has just brought (src/purse.js, ranked), worked out once for every match, while the page still
// knows only the best ratings from before it.
const unlocked = new Map();
const giftsOf = (R, elo, key = R.code) => {
  if (!unlocked.has(key)) unlocked.set(key, RANKED.filter((x) => !x.top && elo >= x.min && bestElo() < x.min));
  return unlocked.get(key);
};
// Where a room among friends says "waiting for the host to start a new game".
export function endBox() {
  const R = room(), p = R.players.find((x) => x.id === C.S.me);
  if (!R.rank.over || !p) return `<p class="hint">${t`Đang tính điểm…`}</p>`;
  const elo = Math.max(100, p.elo + p.d), got = giftsOf(R, elo);
  return `<div class="rk-end"><p>${eloTag(elo)}${lost(p.d)}</p>${got.length ? `<p class="rk-gift">${got.map((x) => shield(x.rank)).join('')}<span>${t`Mở khóa hiệu ứng thắng: ${got.map((x) => x.name).join(', ')}`}</span>${C.B('rk-gift', t`Xem`, { cls: 'ghost' })}</p>` : ''}<div>${C.B('rk-again', t`Tìm trận khác`, { cls: 'btn big', data: `data-g="${R.rank.ladder}"` })}${C.B('rk-home', t`Về trang chủ`, { cls: 'ghost' })}</div></div>`;
}
// The match is over because the others walked out: the game itself has no final screen then.
export const early = () => (room()?.rank.over && C.S.view && !['over', 'end'].includes(C.S.view.phase) ? `<div class="shade rk-shade"><div class="dlg" role="dialog" aria-label="${t`Kết thúc ván`}"><h2>${room().players.find((p) => p.id === C.S.me)?.won ? t`Bạn thắng!` : t`Kết thúc ván`}</h2><p>${t`Những người còn lại đã bỏ trận.`}</p>${endBox()}</div></div>` : '');
// In the header: the turn clock of games that show none themselves, and the way out.
export function header() {
  const R = room(), v = C.S.view, out = document.getElementById('rk-leave'), clock = document.getElementById('rk-clock');
  const show = R && C.S.route === 'room' && !C.S.gone;
  out.hidden = !show || R.rank.over;
  out.textContent = t`Bỏ trận`;
  const until = show && !R.rank.over && ['ma-soi', 'xep-mau', 'mien-tay'].includes(R.game) && v && v.phase !== 'day' ? v.until : null;
  clock.hidden = !until;
  clock.dataset.rkuntil = until || '';
  clocks();
  pill();
  topButton();
}
// A room has sent us away. Looks for the next match by itself when the last one never started.
export function gone(m) {
  if (!m.rank) return false;
  load();
  if (!m.again) return false;
  C.toast(m.msg);
  setTimeout(() => find(m.rank));
  return true;
}
let wasOver = null;
export function seen() {
  const R = room();
  if (!R?.rank.over || wasOver === R.code) return;
  wasOver = R.code;
  history = null;
  delete tops[R.rank.ladder];
  delete seasons[R.game];
  setTimeout(load, 1500); // the points are in the table a moment later
}
function clocks() {
  if (!C) return;
  if (q) for (const el of document.querySelectorAll('[data-rkwait]')) setText(el, waited());
  for (const el of document.querySelectorAll('[data-rkuntil]')) {
    const s = Math.max(0, Math.ceil((+el.dataset.rkuntil - (Date.now() + C.S.skew)) / 1000));
    if (!el.dataset.rkuntil) continue;
    setText(el, s);
    el.classList.toggle('low', s <= 8);
  }
}

/* ---------- Clicks ---------- */
export async function click(a, b) {
  const g = b.dataset.g;
  switch (a) {
    case 'rk-close': return closeDialog();
    case 'rk-here': return void copy(location.origin + '/' + location.hash, () => C.toast(t`Đã chép link trang này.`));
    case 'rk-yes': { const run = yes; closeDialog(); return run?.(); }
    case 'rk-board': board = b.dataset.k; return C.render();
    case 'rk-gifts': gifts = !gifts; return C.render();
    case 'rk-acct': return me?.user ? void (location.hash = 'ho-so') : login();
    case 'rk-login': return login();
    case 'rk-find': return find(g);
    case 'rk-again': return find(g);
    case 'rk-cancel': cancel(); return C.render();
    case 'rk-home': location.hash = 'tro-choi'; return;
    case 'rk-gift': return toEffects();
    case 'rk-leave': {
      const p = room()?.players.find((x) => x.id === C.S.me), v = C.S.view;
      const dead = v && (v.alive === false || v.ps?.[v.me]?.alive === false || v.ps?.[v.me]?.out);
      return dead ? confirm(t`Rời trận?`, t`Bạn đã bị loại nên rời bây giờ không bị trừ thêm. Elo tính theo kết quả khi ván xong.`, t`Rời trận`, C.leave)
        : p && confirm(t`Bỏ trận?`, t`Bỏ trận bị tính là thua và trừ Elo, không quay lại được.`, t`Bỏ trận`, C.leave);
    }
    case 'rk-setpass': return setPass(b);
    case 'rk-name': {
      const name = document.getElementById('rkname').value.trim();
      try { await api('name', { name }); } catch (e) { return say(e); }
      C.toast(t`Đã đổi tên.`);
      for (const k in tops) delete tops[k];
      for (const k in seasons) delete seasons[k];
      return load();
    }
    case 'rk-logout':
      try { await api('logout', {}); } catch (e) { return say(e); }
      cancel();
      history = admin = purses = vips = punished = helpers = null;
      toolsForget();
      return load();
    case 'rk-shelf': shelf = g; return C.render();
    case 'rk-says': return saysClick(b);
    case 'rk-tool': if (b.dataset.do === 'pick') findPurses(''), document.getElementById('rkwho').value = ''; return toolsClick(b);
    case 'rk-coins': return giveCoins(b);
    case 'rk-vip': return giveVip(b);
    case 'rk-vok': return approveVip(b);
    case 'rk-ban-user': return banUser(b, false);
    case 'rk-unban': return banUser(b, true);
    case 'rk-mod': return setMod(b, false);
    case 'rk-unmod': return setMod(b, true);
    case 'rk-hero': hero = b.dataset.c; return C.render();
    case 'rk-ban': return toggle(b.dataset.id);
  }
}
