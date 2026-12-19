// Friends in the browser: a button in the header and a panel (a sheet on phones) with the list, one friend's ranks and
// the messages with them, and invitations that open a room without a code. Like the chat it lives outside #app, which
// is redrawn all the time. The server decides everything (src/friends.js); people are named by their code, k.
import { t, tr, m, getLang } from './i18n.js';
import { frameHTML, titleHTML, badgeHTML, nameTag, auraHTML } from './wear.js';
import { badge, gameOf, isLadder, ladderName, needLogin, login, confirm, inRank } from './rank.js';

let C = null; // { S, GAMES, esc, toast, render, newRoom }
let user = null; // signed in as, or null
let L = null, got = 0; // { code, friends: [{ k, name, on, play: { g, rk } while in a game, watch: { r, g } where one may watch, unread }], asks, sent }; null until loaded. got: when
let ws = null, retry = 0;
let open = false, who = null, tab = 'chat'; // the panel: the list, or one friend
let lines = null, info = null; // of the friend on screen; null while loading
let bring = null; // k of the friend to invite once the new room stands
const $btn = document.getElementById('pals'), $box = document.getElementById('friends');
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-7 2.200-7 5.200V20.500h14v-1.800c0-3-3-5.200-7-5.200zm7.500-2a3.300 3.300 0 1 0-1.700-6.100 6 6 0 0 1-.5 5.500 3.300 3.300 0 0 0 2.200.6zm1 1.900c-.6 0-1.200.1-1.800.2 1.500 1.200 2.300 2.900 2.300 5v1.900h4v-1.500c0-2.700-1.900-5.600-4.500-5.600z" fill="currentColor"/></svg>';

const api = async (path, body) => {
  const res = await fetch('/api/friends' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const x = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error('friends'), { msg: x?.err || t`Đang mất kết nối, thử lại sau giây lát.` });
  return x;
};
const oops = (e) => { e.msg || console.error(e); C.toast(e.msg || t`Có lỗi xảy ra.`); };
const one = (k) => L?.friends.find((f) => f.k === k);

export function init(ctx) {
  C = ctx;
  $box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'Enter' && !e.isComposing && ['fradd', 'frsay'].includes(e.target.id)) click(e.target.id === 'fradd' ? 'fr-add' : 'fr-send');
  });
}

/* ---------- Signed in or out ---------- */
export function signed(name) {
  if (name === user) return drawButton();
  user = name;
  clearTimeout(retry);
  retry = 0;
  if (ws) { ws.onclose = null; ws.close(); ws = null; }
  L = null;
  if (user) connect(), load();
  else close();
  drawButton();
}
async function load() {
  got = Date.now();
  try {
    take(await api(''));
  } catch {} // tried again when the line is back
}
// A new list from the server: everything that shows friends follows.
function take(x) {
  L = { code: x.code, friends: x.friends, asks: x.asks, sent: x.sent };
  if (who && !one(who)) who = null;
  changed();
}
function changed() {
  drawButton();
  if (open) draw();
  lobbyAgain();
}
function connect() {
  const s = (ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/friends`));
  let up = false;
  s.onopen = () => {
    if (retry) load(); // things may have happened while the line was down
    up = true;
    retry = 0;
  };
  s.onmessage = (e) => ws === s && receive(JSON.parse(e.data));
  s.onclose = () => {
    if (ws !== s) return;
    const n = up ? 1 : Math.min(7, (retry?.n || 0) + 1);
    retry = { n };
    setTimeout(() => ws === s && user && connect(), 1500 * 2 ** n);
  };
}
function receive(x) {
  if (x.t === 'on') {
    const f = one(x.k);
    if (f) (f.on = x.on), x.on || (delete f.play, delete f.watch), changed();
  } else if (x.t === 'friends') {
    if (x.ask) peek(t`${C.esc(x.ask)} muốn kết bạn với bạn.`);
    if (x.yes) peek(t`${C.esc(x.yes)} và bạn đã là bạn bè.`);
    load();
  } else if (x.t === 'invite') invited(x);
  else if (x.t === 'say') {
    if (open && who === x.k && tab === 'chat' && !document.hidden) {
      lines?.push(x.line);
      drawLines();
      if (!x.line.me) api('', { do: 'read', k: x.k }).catch(() => {});
      return;
    }
    if (who === x.k) lines = null; // loaded anew when it comes back on screen
    if (x.line.me) return;
    const f = one(x.k);
    if (f) f.unread++;
    peek(`<b>${C.esc(x.name)}</b> ${C.esc(x.line.text)}`, x.k);
    changed();
  }
}

/* ---------- The button and short notices ---------- */
export function drawButton() {
  invitesNow();
  const n = L ? L.asks.length + L.friends.reduce((a, f) => a + f.unread, 0) : 0;
  $btn.hidden = !C || (needLogin() ? C.S.route === 'room' : !user) || !!C.S.view;
  $btn.setAttribute('aria-expanded', open);
  $btn.setAttribute('aria-label', n ? t`Bạn bè, ${n} tin mới` : t`Bạn bè`);
  $btn.title = t`Bạn bè`;
  $btn.innerHTML = ICON + (n ? `<i>${n > 9 ? '9+' : n}</i>` : '');
}
let peekTimer;
function peek(html, k) {
  document.querySelector('.frpeek')?.remove();
  const el = Object.assign(document.createElement('button'), { className: 'chatpeek frpeek', innerHTML: html });
  el.dataset.a = 'fr-open';
  if (k) el.dataset.k = k;
  document.body.append(el);
  clearTimeout(peekTimer);
  peekTimer = setTimeout(() => el.remove(), 5000);
}

/* ---------- Invitations ----------
 * All of them in one box at the top, newest first, one per friend. In the middle of a game they wait quietly and come up
 * once it is over. One goes after 10 minutes, or once its room has closed, started or filled up. */
const WAIT = 10 * 60e3;
let invs = [], buzzed = 0, sweeping = null, every = 0; // invs: [{ k, name, room, game, at }]
const midGame = () => C.S.route === 'room' && !!C.S.view && !C.S.room?.won && !C.S.gone;
const hereNow = (x) => C.S.route === 'room' && C.S.code === x.room;
function invited(x) {
  if (!C.GAMES[x.game] || hereNow(x)) return;
  invs = [{ k: x.k, name: x.name, room: x.room, game: x.game, at: Date.now() }, ...invs.filter((y) => y.k !== x.k)].slice(0, 5);
  showInvites(true);
}
// Can one still sit down there? When the room cannot be asked, it may.
async function seats(room) {
  try {
    const r = await (await fetch('/api/room/' + room)).json();
    return r.open && !r.playing && !r.full && !r.rank;
  } catch { return true; }
}
function sweep() {
  return (sweeping ||= (async () => {
    const list = invs, now = Date.now(), ok = await Promise.all(list.map((x) => now - x.at < WAIT && !hereNow(x) && seats(x.room))), gone = new Set(list.filter((x, i) => !ok[i]));
    invs = invs.filter((x) => !gone.has(x));
  })().finally(() => (sweeping = null)));
}
// fresh: one just came in, so the phone may buzz (not more than once in half a minute).
function showInvites(fresh) {
  let box = document.getElementById('invites');
  clearInterval(every);
  if (!invs.length || midGame()) return void box?.remove(); // kept for later
  every = setInterval(() => sweep().then(() => showInvites()), 30e3);
  const ranked = inRank(), html = `<div class="frinv" role="alert"><ul>${invs.map((x) => `<li><p>${t`${`<b>${C.esc(x.name)}</b>`} rủ bạn chơi ${`<b>${C.GAMES[x.game].n}</b>`}`}</p>${ranked ? '' : `<button class="btn" data-a="fr-join" data-room="${C.esc(x.room)}">${t`Vào ngay`}</button>`}</li>`).join('')}</ul>
   <div>${ranked ? `<small>${t`Bạn đang đấu rank, rời trận bây giờ là bị tính thua.`}</small>` : ''}<button class="ghost" data-a="fr-later">${invs.length > 1 ? t`Để sau cả` : t`Để sau`}</button></div></div>`;
  if (!box) document.body.append((box = Object.assign(document.createElement('div'), { id: 'invites' })));
  if (box.dataset.html !== html) (box.innerHTML = html), (box.dataset.html = html);
  if (fresh && Date.now() - buzzed > 30e3 && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([120, 80, 120]), (buzzed = Date.now()); } catch {}
}
// After every drawing of the page: a game that started hides them, one that is over brings them back.
function invitesNow() {
  if (!invs.length) return;
  const box = document.getElementById('invites');
  if (midGame()) return void (box && showInvites());
  if (!box) sweep().then(() => showInvites());
}
const playing = (f) => (f.play && C.GAMES[f.play.g] ? `${t`Đang chơi ${C.GAMES[f.play.g].n}`} · ${f.play.rk ? t`đấu rank` : t`chơi thường`}` : '');
// Their host lets people watch: straight to their table. Not for the room one sits in.
const watchBtn = (f) => (f.watch && C.GAMES[f.watch.g] && !hereNow({ room: f.watch.r }) ? `<button class="btn" data-a="fr-watch" data-k="${f.k}" title="${t`Xem ${C.esc(f.name)} chơi ${C.GAMES[f.watch.g].n}`}">${t`Vào xem`}</button>` : '');
const askCls = (f) => (f.on && !watchBtn(f) ? 'btn' : 'ghost');
// k: whom to bring along. In a lobby they are invited there; elsewhere a game is chosen and a room opened first.
function play(k) {
  const { S } = C, f = one(k);
  if (!f) return;
  if (S.route === 'room' && S.room && !S.room.solo && !S.room.rank && !S.gone) return send(k, S.code);
  if (inRank()) return C.toast(t`Bạn đang đấu rank, chơi xong rồi rủ nhé.`);
  const games = Object.entries(C.GAMES).map(([g, x]) => `<button class="ghost" data-a="fr-game" data-k="${k}" data-g="${g}">${x.n}</button>`).join('');
  confirm(t`Rủ ${C.esc(f.name)} chơi gì?`, t`Chọn trò là phòng mở ngay và lời mời được gửi đi.`, null, null, `<div class="frgames">${games}</div>`);
}
async function send(k, room) {
  const f = one(k);
  try {
    const x = await api('', { do: 'invite', k, room });
    if (f && (x.play || f.play)) (f.play = x.play), x.play || delete f.play, changed();
    C.toast(x.play ? t`${f.name} đang chơi dở một ván ${C.GAMES[x.play.g]?.n || ''}. Lời mời sẽ hiện khi ván đó xong.` : x.again ? t`Bạn vừa rủ ${f.name} rồi. Chờ một phút hãy rủ lại nhé.` : x.on ? t`Đã rủ ${f.name}.` : t`${f.name} chưa mở trang. Lời mời sẽ hiện nếu bạn ấy mở trang trong 10 phút tới.`);
  } catch (e) { oops(e); }
}
// The room on screen changed; a friend may be waiting to be asked in.
export function roomReady() {
  const { S } = C;
  if (!bring || !S.room || S.room.solo || S.room.rank || S.view || S.room.code !== bring.code) return;
  const { k } = bring;
  bring = null;
  send(k, S.room.code);
}

/* ---------- In a lobby ---------- */
const inLobby = () => C.S.route === 'room' && C.S.room && !C.S.room.solo && !C.S.room.rank && !C.S.view && !C.S.gone;
function lobbyAgain() {
  const el = document.getElementById('frlobby');
  if (inLobby() && el) C.render();
}
export function lobbyBox() {
  if (!user || !L) return '<div id="frlobby"></div>';
  if (Date.now() - got > 30e3) load(); // who is playing what changes; drawn again when it comes
  const here = new Set(C.S.room.players.map((p) => p.k)), rest = L.friends.filter((f) => !here.has(f.k)), on = rest.filter((f) => f.on), off = rest.length - on.length;
  return `<div id="frlobby"><h3>${t`Rủ bạn bè`}</h3>${on.length ? `<ul class="plist">${on.map((f) => `<li>${dot(f)}<span>${C.esc(f.name)}${f.play ? `<small class="frplay">${playing(f)}</small>` : ''}</span><button class="${f.play ? 'ghost' : 'btn'} frgo" data-a="fr-play" data-k="${f.k}">${t`Rủ vào`}</button></li>`).join('')}</ul>` : `<p class="hint">${rest.length ? t`Chưa có bạn nào đang mở trang.` : L.friends.length ? t`Bạn bè của bạn đều ở đây rồi.` : t`Kết bạn một lần, lần sau rủ nhau vào phòng chỉ cần một nút.`}</p>`}
   <button class="ghost frall" data-a="fr-open">${off ? t`Tất cả bạn bè · ${rest.length}` : t`Thêm bạn`}</button></div>`;
}
// Beside a player's name: ask them to be friends, unless that has happened.
export function playerBtn(p) {
  if (!user || !L || !p.k || p.k === L.code || one(p.k)) return '';
  if (L.sent.some((x) => x.k === p.k)) return `<small class="hint frsent">${t`Đã gửi lời mời`}</small>`;
  return `<button class="ghost" data-a="fr-ask" data-k="${p.k}">${t`Kết bạn`}</button>`;
}
// '#ban-<code>': a link somebody sent.
export function fromLink(k) {
  const go = () => confirm(t`Kết bạn?`, t`Gửi lời mời kết bạn tới người có mã ${k}.`, t`Gửi lời mời`, () => ask(k));
  needLogin() ? login(go) : go();
}
async function ask(to) {
  try {
    const x = await api('', { do: 'ask', to });
    C.toast(x.now ? t`${x.now} và bạn đã là bạn bè.` : t`Đã gửi lời mời kết bạn tới ${x.asked}.`);
    const el = document.getElementById('fradd');
    if (el) el.value = '';
    take(x);
  } catch (e) { oops(e); }
}

/* ---------- The panel ---------- */
function show(k = null) {
  if (needLogin()) return login(() => show(k));
  open = true;
  if (Date.now() - got > 5e3) load(); // who plays, and where one may watch, changes without a word
  if (k) look(k);
  else (who = null), draw();
  drawButton();
}
export function close() {
  if (!open) return;
  open = false;
  who = null;
  Object.assign($box, { hidden: true, innerHTML: '' });
  drawButton();
}
export function redraw() {
  drawButton();
  if (open) draw();
}
async function look(k, what = 'chat') {
  who = k;
  tab = what;
  lines = info = null;
  draw();
  try {
    const x = await api(`/${what}?k=${k}`);
    if (who !== k || tab !== what) return;
    if (what === 'info') info = x;
    else {
      lines = x.lines;
      const f = one(k);
      if (f?.unread) (f.unread = 0), drawButton(), lobbyAgain();
    }
    draw();
    if (what === 'chat' && matchMedia('(hover:hover)').matches) document.getElementById('frsay')?.focus(); // no keyboard popping up on phones
  } catch (e) { oops(e); }
}
const dot = (f) => `<span class="dot${f.on ? (f.play ? ' busy' : '') : ' off'}" title="${f.on ? playing(f) || t`Đang mở trang` : t`Không mở trang`}"></span>`;
const ago = (at, o) => new Date(at).toLocaleString(getLang() === 'vi' ? 'vi-VN' : 'en-GB', o);
const DAY = { day: '2-digit', month: '2-digit' }, TIME = { hour: '2-digit', minute: '2-digit' };

function draw() {
  const typed = Object.fromEntries(['fradd', 'frsay'].map((id) => [id, document.getElementById(id)?.value || ''])), focus = document.activeElement?.id, at = $box.querySelector('.frbody')?.scrollTop;
  $box.hidden = false;
  const f = who && one(who);
  $box.setAttribute('aria-label', t`Bạn bè`);
  $box.innerHTML = f ? friendHTML(f) : listHTML();
  for (const [id, v] of Object.entries(typed)) { const el = document.getElementById(id); if (el && v) el.value = v; }
  if (focus) document.getElementById(focus)?.focus?.();
  if (f && tab === 'chat') drawLines(true);
  else if (at) $box.querySelector('.frbody').scrollTop = at;
}
const X = () => `<button class="ghost frx" data-a="fr-close" aria-label="${t`Đóng`}">×</button>`;
function listHTML() {
  const { esc } = C;
  if (!L) return `<header><b>${t`Bạn bè`}</b>${X()}</header><div class="frbody"><p class="hint">${t`Đang tải…`}</p></div>`;
  const list = [...L.friends].sort((a, b) => !!b.unread - !!a.unread || !!b.on - !!a.on);
  return `<header><b>${t`Bạn bè`}</b>${X()}</header><div class="frbody">
   <div class="frform"><input id="fradd" maxlength="20" autocomplete="off" autocapitalize="none" placeholder="${t`Tên hoặc mã kết bạn`}" aria-label="${t`Tên hoặc mã kết bạn`}"><button class="btn" data-a="fr-add">${t`Thêm`}</button></div>
   <p class="frcode">${t`Mã của bạn: ${`<b>${L.code}</b>`}`}<button class="ghost" data-a="fr-copy">${t`Chép link kết bạn`}</button></p>
   ${L.asks.length ? `<h4>${t`Lời mời kết bạn`}</h4><ul>${L.asks.map((x) => `<li><span>${esc(x.name)}</span><button class="btn" data-a="fr-yes" data-k="${x.k}">${t`Đồng ý`}</button><button class="ghost" data-a="fr-no" data-k="${x.k}">${t`Từ chối`}</button></li>`).join('')}</ul>` : ''}
   ${list.length ? `<h4>${t`Bạn bè · ${list.length}`}</h4><ul>${list.map((x) => `<li><button class="frname" data-a="fr-look" data-k="${x.k}">${dot(x)}<span>${esc(x.name)}${x.play ? `<small class="frplay">${playing(x)}</small>` : ''}</span>${x.unread ? `<i>${x.unread > 9 ? '9+' : x.unread}</i>` : ''}</button>${watchBtn(x)}<button class="${askCls(x)}" data-a="fr-play" data-k="${x.k}">${t`Rủ chơi`}</button></li>`).join('')}</ul>` : `<p class="hint">${t`Chưa có bạn nào. Gõ tên hoặc mã của bạn bè ở trên, hoặc gửi link kết bạn cho họ.`}</p>`}
   ${L.sent.length ? `<h4>${t`Đã gửi, chờ trả lời`}</h4><ul>${L.sent.map((x) => `<li><span>${esc(x.name)}</span><button class="ghost" data-a="fr-drop" data-k="${x.k}">${t`Thu lại`}</button></li>`).join('')}</ul>` : ''}
  </div>`;
}
function friendHTML(f) {
  const tabs = [['chat', t`Nhắn tin`], ['info', t`Thông tin và rank`]];
  return `<header><button class="ghost frx" data-a="fr-back" aria-label="${t`Về danh sách bạn bè`}">‹</button>${dot(f)}<b>${C.esc(f.name)}</b>${watchBtn(f)}<button class="${askCls(f)}" data-a="fr-play" data-k="${f.k}">${t`Rủ chơi`}</button>${X()}</header>
   <nav>${tabs.map(([k, n]) => `<button data-a="fr-tab" data-v="${k}" ${k === tab ? 'aria-current="true"' : ''}>${n}</button>`).join('')}</nav>
   ${tab === 'chat' ? `<ol aria-live="polite"></ol><div class="frform say"><input id="frsay" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${t`Nhắn gì đó…`}" aria-label="${t`Nhắn gì đó…`}"><button class="btn" data-a="fr-send">${t`Gửi`}</button></div>` : `<div class="frbody">${infoHTML(f)}</div>`}`;
}
function infoHTML(f) {
  if (!info) return `<p class="hint">${t`Đang tải…`}</p>`;
  const known = (g) => isLadder(g) && C.GAMES[gameOf(g)], r = info.ratings.filter((x) => known(x.game)), h = info.history.filter((x) => known(x.game));
  const how = (x) => (x.won === 1 ? t`Thắng` : x.won === 0 ? t`Thua` : x.won === -1 ? t`Bỏ trận` : t`Không phân thắng bại`);
  const prizes = (info.prizes || []).map((id) => (id.startsWith('title:') ? titleHTML(id) : badgeHTML(id, (g) => C.GAMES[g]?.n || '', 'hd'))).join('');
  return `${info.w?.frame || info.w?.title || info.w?.name ? `<p><span class="sh-plate${info.w.frame ? ' worn' : ''}">${nameTag(C.esc(info.name), info.w.name)}${frameHTML(info.w.frame)}${auraHTML(info.w.name)}</span> ${titleHTML(info.w.title)}</p>` : ''}<p class="hint">${t`Bạn bè từ ${ago(info.since, { ...DAY, year: 'numeric' })}`}</p>
   ${prizes ? `<h4>${t`Huy hiệu và danh hiệu`}</h4><p class="sh-prizes">${prizes}</p>` : ''}
   <h4>${t`Rank từng trò`}</h4>${r.length ? `<ul class="frrank">${r.map((x) => `<li>${badge(x.elo)}<span><b>${ladderName(x.game)}</b><small>${t`${x.games} trận, thắng ${x.wins}`}</small></span><strong>${x.elo}</strong></li>`).join('')}</ul>` : `<p class="hint">${t`Chưa đấu trận rank nào.`}</p>`}
   ${h.length ? `<h4>${t`Các trận gần đây`}</h4><ul class="frrank">${h.map((x) => `<li><span><b>${ladderName(x.game)}</b><small>${ago(x.at, { ...DAY, ...TIME })}</small></span><em>${how(x)}</em><strong class="${x.delta > 0 ? 'up' : 'down'}">${x.delta > 0 ? '+' : x.delta < 0 ? '−' : ''}${Math.abs(x.delta)}</strong></li>`).join('')}</ul>` : ''}
   <button class="ghost frend" data-a="fr-drop" data-k="${f.k}" data-ask="1">${t`Hủy kết bạn`}</button>`;
}
function drawLines(end) {
  const el = $box.querySelector('ol');
  if (!el) return;
  const atEnd = end || el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  let day = '';
  el.innerHTML = !lines ? `<li class="none">${t`Đang tải…`}</li>` : lines.length ? lines.map((l) => {
    const d = ago(l.at, DAY), head = d === day ? '' : `<li class="day">${d}</li>`;
    day = d;
    return `${head}<li class="${l.me ? 'mine' : ''}" title="${ago(l.at, TIME)}"><span>${C.esc(l.text)}</span></li>`;
  }).join('') : `<li class="none">${t`Chưa có tin nhắn nào. Mở lời trước đi!`}</li>`;
  if (atEnd || lines?.at(-1)?.me) el.scrollTop = el.scrollHeight;
}

/* ---------- Clicks ---------- */
export async function click(a, b) {
  const k = b?.dataset.k;
  const act = async (what) => { try { take(await api('', { do: what, k })); } catch (e) { oops(e); } };
  switch (a) {
    case 'fr-toggle': return open ? close() : show();
    case 'fr-watch': {
      const f = one(k);
      if (inRank()) return C.toast(t`Bạn đang đấu rank, chơi xong rồi xem nhé.`);
      if (!f?.watch) return;
      close();
      return void (location.hash = 'xem-' + f.watch.r);
    }
    case 'fr-open': document.querySelector('.frpeek')?.remove(); return show(k);
    case 'fr-close': close(); return $btn.focus();
    case 'fr-back': who = null; return draw();
    case 'fr-look': return look(k);
    case 'fr-tab': return look(who, b.dataset.v);
    case 'fr-add': {
      const to = document.getElementById('fradd').value.trim();
      return to ? ask(to) : document.getElementById('fradd').focus();
    }
    case 'fr-ask': return ask(k);
    case 'fr-copy': {
      const url = `${location.href.split('#')[0]}#ban-${L.code}`;
      return navigator.clipboard?.writeText(url).then(() => C.toast(t`Đã chép link kết bạn.`), () => C.toast(url));
    }
    case 'fr-yes': return act('yes');
    case 'fr-no': return act('no');
    case 'fr-drop':
      return b.dataset.ask ? confirm(t`Hủy kết bạn?`, t`Tin nhắn giữa hai người cũng bị xóa.`, t`Hủy kết bạn`, () => act('drop')) : act('drop');
    case 'fr-play': return play(k);
    case 'fr-game': {
      const code = C.newRoom(b.dataset.g);
      bring = { k, code };
      return close();
    }
    case 'fr-join': {
      const room = b.dataset.room;
      invs = invs.filter((x) => x.room !== room);
      showInvites();
      if (!(await seats(room))) return C.toast(t`Phòng đó đã bắt đầu chơi, đã đủ người hoặc đã đóng.`);
      close();
      return void (location.hash = 'phong-' + room);
    }
    case 'fr-later': invs = []; return showInvites();
    case 'fr-send': {
      const el = document.getElementById('frsay'), text = el?.value.trim();
      if (!text) return;
      el.value = '';
      try {
        await api('', { do: 'say', k: who, text });
      } catch (e) {
        if (!el.value) el.value = text;
        oops(e);
      }
    }
  }
}
