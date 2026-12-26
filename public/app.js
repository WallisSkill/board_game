import { ROLES, SPECIAL, icon, CN, cardHTML } from './art.js';
import { scatter } from './scatter.js';
import { coverView, gamesView, showGame, joinBox, brand, BRAND } from './home.js';
import { miniHTML, deckFaceHTML, valName, toggleNote, modeRules, MODE_NAME, MODE_HINT, modeOf, modeLabel, cardLabel, cardText, coinHTML, COIN_NAME, COIN_TEXT } from './cm-cards.js';
import { wsFx } from './fx-werewolf.js';
import { cardFx, cardFxReset } from './fx-cards.js';
import * as MT from './mien-tay.js';
import * as MM from './meo-min.js';
import * as DM from './dungeon.js';
import * as CO from './coup.js';
import * as CH from './ca-ngua.js';
import * as TP from './ty-phu.js';
import * as DV from './dung-vao.js';
import * as PA from './pha-an.js';
import { around, seatVars, tableVars, layHand } from './seats.js';
import { mixCount, capWarn } from './cap.js';
import { turnOrder, rings, ringHTML } from './turns.js';
import * as reader from './reader.js';
import { initCoinTip } from './coin-tip.js';
import { m, t, loc, tr, localize, addTexts, getLang, setLang } from './i18n.js';
import EN from './lang/en.js';
import { langSwitch } from './lang-switch.js';
import * as chat from './chat.js';
import * as voice from './voice.js';
import { fill as fillMic } from './mic.js';
import { checkVersion, VERSION } from './version.js';
import { smokeSwap, smokeAgain } from './smoke.js';
import * as rank from './rank.js';
import * as friends from './friends.js';
import { openSolo, hasBots } from './solo.js';
import * as shop from './shop.js';
import * as wear from './wear.js';
import { atTable, BOARDS } from './cosmetics.js';
import { patch, setText } from './patch.js';
import * as eyes from './eyes.js';
import { copy } from './copy.js';

addTexts('en', EN);

const $app = document.getElementById('app');
// The height of the header: on a computer a game takes the rest of the screen, and no more (wide.css).
const $top = document.querySelector('.top');
let toph = 0;
const topH = () => $top.offsetHeight !== toph && document.documentElement.style.setProperty('--toph', (toph = $top.offsetHeight) + 'px');
if ($top) topH(), new ResizeObserver(topH).observe($top), addEventListener('resize', topH); // the observer waits while the tab is hidden
// What of the header is in sight stands on <body>: on-exit, on-rules, on-chat… and in-play while a table is on the page (render). To ask
// for it in the style, body:has(#exit:not([hidden])), would have the browser work out the whole page anew whenever anything at all comes
// or goes in it, a tenth of a second and more on a phone (test/has.mjs).
const shown = (el) => document.body.classList.toggle('on-' + el.id, !el.hidden);
for (const el of document.querySelectorAll('.top>[id],#chat')) shown(el), new MutationObserver(() => shown(el)).observe(el, { attributeFilter: ['hidden'] });
const $where = document.getElementById('where');
const $exit = document.getElementById('exit');
const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v15m0 0-3.5-3.5M7 19l3.5-3.5M17 20V5m0 0-3.5 3.5M17 5l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const KICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 20.5c0-3.6 3.1-6 7-6 1.6 0 3.1.4 4.3 1.1M15.5 19.5h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const EXIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const $kick = document.getElementById('kick'); // the host shows somebody out, also in the middle of a game
const $rules = document.getElementById('rules'); // the host's way back to the rules, up here so that nobody hits it while playing
const $guide = document.getElementById('guide');
const $langs = document.getElementById('langs');
const $logo = document.querySelector('.logo');
const $join = document.getElementById('joinbar');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('bc-' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bc-' + k, JSON.stringify(v)); } catch {} },
};
const GAMES = {
  'ma-soi': { n: 'Ma Sói', cls: 'ws', sub: '4–24 người · mỗi người một điện thoại · server làm quản trò' },
  'xep-mau': { n: 'UNO', cls: 'cm', sub: 'Bài theo màu hoặc số, rút 2, đảo chiều, đổi màu · chơi cùng bạn bè và máy' },
  'mien-tay': MT.meta,
  'meo-min': MM.meta,
  'ham-nguc': DM.meta,
  coup: CO.meta,
  'ca-ngua': CH.meta,
  'ty-phu': TP.meta,
  'dung-vao': DV.meta,
  'pha-an': PA.meta,
};
for (const k of ['ma-soi', 'xep-mau']) loc(GAMES[k], ['n', 'sub']); // the other games' meta comes ready from their own files

const S = { route: 'cover', game: null, pick: null, code: null, name: store.get('name', ''), ws: null, net: 'off', retry: 0, room: null, raw: null, view: null, me: null, skew: 0, gone: null, ui: {}, create: null, watching: false, eye: null }; // watching: they came to watch; eye: { of, seats }, whose view it is (eyes.js)

/* ---------- Connection ---------- */
// Who you are in a room. Made before the first connection, so joining twice can never make two players.
const tokens = {}; // also kept here for browsers that refuse localStorage
function tokenFor(code) {
  const k = (tokens[code] ||= store.get('tok-' + code, null) || Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''));
  store.set('tok-' + code, k);
  return k;
}
function setToken(code, k) {
  if (k) tokens[code] = k;
  else delete tokens[code];
  store.set('tok-' + code, k);
}
const DEV = store.get('dev', null) || Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join(''); // this browser; the server tells the devices of one account apart by it
store.set('dev', DEV);
// again: the line was lost and comes back by itself, which must not take the seat from another device.
// game: which one to open the room for, should there be none yet. A line that drops before the room has answered (hello)
// has perhaps not opened it, so the next one asks for the same.
function connect(code, game, again = false) {
  if (S.ws) { S.ws.onclose = null; try { S.ws.close(); } catch {} }
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${code}${game ? '?game=' + game : ''}`);
  S.ws = ws;
  S.net = 'connecting';
  ws.heard = true; // since the last beat (below)
  ws.onopen = () => {
    S.net = 'on';
    S.retry = 0;
    cardFxReset();
    ws.send(JSON.stringify({ t: 'join', name: S.name, token: tokenFor(code), dev: DEV, again, ...(S.watching && { watch: true, of: S.eye?.of }) }));
  };
  ws.onmessage = (e) => {
    ws.heard = true;
    if (e.data === 'pong') return;
    const m = JSON.parse(e.data);
    if (m.ver) checkVersion(m.ver); // connections live through a deploy, so every state names the version too
    if (m.t === 'hello') game = null;
    if (m.t === 'hello' && !m.eye) {
      S.watching = false; // they have a seat here
      setToken(code, m.token);
      voice.hello();
    }
    else if (m.t === 'chat') chat.receive(m, S.me);
    else if (m.t === 'voice') voice.receivePlan(m);
    else if (m.t === 'rtc') voice.receiveSignal(m);
    else if (m.t === 'sfu') voice.receiveRelay(m);
    else if (m.t === 'state') takeState(m);
    else if (m.t === 'err' || m.t === 'note') toast(m.msg);
    else if (m.t === 'ping') ws.send('ping'); // the room asks whether the host is still there
    else if (m.t === 'coins') shop.earned(m);
    else if (m.t === 'gone') {
      S.ws = null;
      ws.onclose = null;
      if (!S.watching) setToken(code, null), keepRoom(code, null);
      S.goneRank = m.rank;
      S.goneLogin = m.login;
      S.goneBusy = m.busy;
      S.goneFull = m.full;
      S.goneWatch = m.watch;
      S.eye = null;
      S.gone = m.msg;
      if (!rank.gone(m)) render();
    }
  };
  ws.onclose = (e) => {
    if (S.ws !== ws) return;
    if (e.code === 4000) {
      // They went on playing in another tab or on another device. This one steps back to the games page, where the way
      // into the room stays open.
      S.ws = null;
      toast('Bạn đã chuyển sang chơi ở máy khác hoặc tab khác.');
      location.hash = 'tro-choi';
      return;
    }
    S.net = 'off';
    render();
    setTimeout(() => S.ws === ws && S.route === 'room' && connect(code, game, true), Math.min(8000, 800 * 2 ** S.retry++));
  };
}
// A line can die without closing, when the wifi goes: whoever hears nothing for a whole beat starts a new one. The others
// also have the room look after its host, and whoever has been away says at once that they are back.
function beat() {
  const ws = S.ws;
  if (ws?.readyState !== 1) return;
  if (!ws.heard) return ws.onclose({}), void connect(S.code, null, true);
  ws.heard = false;
  ws.send('ping');
  if (S.room && !S.room.solo && !S.room.rank && !S.eye && S.me !== S.room.host) ws.send('{"t":"look"}');
}
setInterval(beat, 15e3);
// A new state of the room on screen, from the server or from the game against the bots.
function takeState(m) {
  if (m.room.solo) m.room.players[0].w = atTable(shop.myWear(), m.room.game);
  if (m.eye) S.watching = true;
  // Another pair of eyes: what they see differently is no move, and nothing of it flies about.
  if (m.eye?.of !== S.eye?.of) cardFxReset(), wsFx(null, ''), (S.ui = {}), (S.view = null);
  S.eye = m.eye ? localize(m.eye) : null; // the names of bots
  try { wear.news(S.room, m.room, m.me, !!m.view); } catch (e) { console.error(e); } // a greeting that breaks must not keep the room from being drawn
  const mine = !m.eye && m.me === m.room.host && !m.room.owner; // not only held for somebody who lost the connection
  const known = [m.room.code, mine, !!m.room.rank, !!m.room.rank?.over].join();
  if (S.known !== known) {
    S.known = known;
    pickGame(m.room.game);
    if (!m.room.solo && !m.eye) keepRoom(m.room.code, m.room.rank?.over ? null : m.room.game, { host: mine, rank: !!m.room.rank });
  }
  const wasTurn = S.view?.myTurn || isMyColorTurn(S.view);
  if (!m.room.solo && !m.eye && S.room?.code === m.room.code && S.room.host !== m.room.host) {
    const was = S.room, who = (id) => m.room.players.find((p) => p.id === id)?.name || '';
    if (m.me === m.room.host && m.room.owner) toast(t`${who(m.room.owner)} mất kết nối. Bạn tạm làm chủ phòng cho tới khi họ quay lại.`);
    else if (m.me === was.host && was.owner === m.room.host) toast(t`${who(was.owner)} đã quay lại và nhận lại phòng.`);
  }
  if (S.view && m.view && !m.room.solo && S.room?.code === m.room.code) {
    for (const p of S.room.players) if (!m.room.players.some((x) => x.id === p.id)) toast(t`${p.name} đã rời bàn, ván tiếp tục.`);
    if (mine && m.me !== S.room.host && m.me !== S.room.owner && !m.room.players.some((p) => p.id === S.room.host)) toast(t`Chủ phòng đã rời đi. Bạn là chủ phòng mới.`);
  }
  const view = localize(m.view); // messages from the server become text here, so the screens below only see strings
  const runFx = cardFx(S.view, m.room?.game === 'xep-mau' ? view : null); // card animations read UNO views only
  const asks = (x) => !!(x?.ask && (x.ask.who == null || x.choice)) || !!x?.react?.can || !!x?.react?.asked || !!x?.choice;
  if (!asks(S.view) && asks(m.view)) reader.close(); // an answer is wanted: the card being read gives way
  if (S.view?.phase !== m.view?.phase || S.view?.step !== m.view?.step) S.ui = {};
  Object.assign(S, { raw: m, room: localize(m.room), view, me: m.me, skew: m.now - Date.now() });
  if (!m.eye && !wasTurn && (m.view?.myTurn || isMyColorTurn(m.view)) && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.(150); } catch {}
  render();
  friends.roomReady();
  if (m.view && m.room.game !== 'pha-an' && !store.get('holdtip', 0)) { // once per device
    store.set('holdtip', 1);
    setTimeout(() => S.view && toast('Giữ vào một lá bài, nhân vật hay chỗ ngồi để đọc chi tiết.'), 1500);
  }
  runFx?.();
}
/* ---------- Against the bots ---------- */
// Runs in the browser (solo.js): no room, no connection, nothing to pay for on the server.
let solo = null;
async function playSolo(game) {
  closeSolo();
  const mine = (solo = {});
  try {
    const s = await openSolo(game, { name: S.name || t`Bạn`, opts: store.get('solo-' + game, {}), emit: (m) => solo === mine && (m.t === 'err' ? toast(m.msg) : takeState(m)) });
    if (solo === mine) Object.assign(mine, s);
    else s.close();
  } catch (e) {
    console.error(e);
    if (solo === mine) toast('Đang mất kết nối, thử lại sau giây lát.');
  }
}
function closeSolo() {
  solo?.close?.();
  solo = null;
}
const send = (m) => {
  if (S.eye && !['eye', 'join', 'leave'].includes(m.t)) return toast('Bạn đang xem nên không đánh được.');
  if (solo) {
    solo.send?.(m);
    return m.t === 'opts' && store.set('solo-' + S.room.game, solo.opts?.());
  }
  return sendOut(m);
};
const sendOut = (m) => (S.ws?.readyState === 1 ? S.ws.send(JSON.stringify(m)) : toast('Đang mất kết nối, thử lại sau giây lát.'));
const act = (a) => send({ t: 'act', a });
const isMyColorTurn = (v) => v && v.hand && v.phase === 'play' && v.turn === v.me;

let toastTimer;
// msg: a message from the server, a Vietnamese sentence, or text already translated by t.
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = tr(m(msg));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3200);
}

/* ---------- Shared bits ---------- */
// What a table is called: the room it is in, or that it is against the bots.
const tableName = (game) => (S.room.solo ? t`${game} · chơi với máy` : t`${game} · phòng ${esc(S.room.code)}`);
const B = (a, label, { dis = false, cls = 'btn', data = '' } = {}) => `<button class="${cls}" data-a="${a}" ${data} ${dis ? 'disabled' : ''}>${a === 'lobby' && S.room?.solo ? t`Đổi luật chơi` : label}</button>`;
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const isHost = () => S.room && !S.eye && S.me === S.room.host;
// At the end of a game, for everybody but the host: in a ranked match, the points and what next.
const waitHost = () => (S.room.rank ? rank.endBox() : `<p class="hint">${t`Chờ chủ phòng mở ván mới…`}</p>`);
const scene = (t, say, body = '', acts = '') => `<div class="scene"><h2>${t}</h2>${say ? `<p class="say">${say}</p>` : ''}${body}<div class="acts">${acts}</div></div>`;
const shell = (cls, inner) => `<section class="band ${cls}">${/^ws\b/.test(cls) ? '<div class="deco" aria-hidden="true"></div>' : ''}<div class="wrap">${inner}</div></section>`;

/* ---------- The cover and the games page ---------- */
// '#' is the cover, '#tro-choi' the games page with the game from last time, '#<game>' the same page with that game.
const atFront = () => S.route === 'home' || S.route === 'cover';
function pickGame(k) {
  S.pick = k;
  store.set('pick', k);
}
// Rooms this device was in lately, newest first, so a game can be picked up again from the front page.
const lastRooms = () => store.get('rooms', []).filter((r) => GAMES[r.game] && Date.now() - r.at < 12 * 3600e3);
// The room this account sits in according to the server (/api/seat): on another device there is nothing about it in here.
let seat = null;
async function checkSeat() {
  if (!rank.myName()) return void (seat = null);
  const was = JSON.stringify(seat);
  try { seat = (await (await fetch('/api/seat')).json()).at || null; } catch { return; } // offline: as it was
  if (atFront() && was !== JSON.stringify(seat)) keepPlace(render);
}
// Rooms to go back to, the one the account sits in first.
const openRooms = () => {
  const here = lastRooms();
  return seat && GAMES[seat.game] ? [{ ...here.find((r) => r.code === seat.code), ...seat }, ...here.filter((r) => r.code !== seat.code)] : here;
};
function keepRoom(code, game, more) {
  const rest = lastRooms().filter((r) => r.code !== code);
  store.set('rooms', game ? [{ code, game, at: Date.now(), ...more }, ...rest].slice(0, 4) : rest);
}
// Rooms close when their host stays away or deletes them: those disappear from the front page too.
let roomsTimer = 0;
async function checkRooms() {
  clearTimeout(roomsTimer);
  rank.ready.then(checkSeat);
  let next = Infinity, gone = false;
  await Promise.all(lastRooms().map(async (r) => {
    try {
      const x = await (await fetch('/api/room/' + r.code)).json();
      if (x.open) next = Math.min(next, x.at || Infinity);
      else { keepRoom(r.code, null); setToken(r.code, null); gone = true; }
    } catch {} // offline: keep it, it may well be there
  }));
  if (!atFront()) return;
  if (gone) keepPlace(render);
  if (next < Infinity) roomsTimer = setTimeout(checkRooms, Math.max(2000, next - Date.now() + 2000));
}
document.addEventListener('visibilitychange', () => !document.hidden && atFront() && checkRooms());
// Leave a room without being in it; the server closes it if it is ours.
const quitRoom = (code) => fetch('/api/room/' + code, { method: 'POST', body: JSON.stringify({ token: tokenFor(code) }) });
const leaveSeat = (pass) => fetch('/api/seat', { method: 'POST', body: JSON.stringify({ do: 'leave', pass }) });
function dropRoom(code) {
  const r = openRooms().find((x) => x.code === code);
  if (!r) return;
  const text = r.rank ? t`Đây là trận rank đang đấu. Xóa là bỏ trận: bị tính thua và trừ Elo.` : r.host ? t`Bạn là chủ phòng nên phòng sẽ đóng với mọi người trong đó.` : r.playing ? t`Bạn sẽ rời ván đang chơi. Những người còn lại chơi tiếp, và bạn không vào lại ván đó được.` : t`Bạn sẽ rời phòng này. Phòng vẫn còn cho những người khác.`;
  rank.confirm(t`Xóa phòng ${esc(code)}?`, text, t`Xóa phòng`, async () => {
    try {
      if (!(await (seat?.code === code ? leaveSeat() : quitRoom(code))).ok) throw 0;
      if (seat?.code === code) seat = null;
    } catch {
      return toast('Đang mất kết nối, thử lại sau giây lát.');
    }
    keepRoom(code, null);
    setToken(code, null);
    toast('Đã xóa phòng.');
    if (atFront()) keepPlace(render);
    if (r.rank) setTimeout(rank.load, 1500);
  });
}
let coverAt = 0; // when the cover came up
function frontView() {
  const games = Object.entries(GAMES).map(([k, g]) => ({ k, name: g.n, sub: g.sub, bot: hasBots(k), ladder: rank.firstLadder(k) }));
  const x = { games, rooms: openRooms(), esc };
  return S.route === 'cover' ? coverView({ ...x, at: coverAt }) : gamesView({ ...x, pick: S.pick, guest: rank.needLogin() });
}
function needNameView() {
  return shell('ws', `<div class="setup"><h1>${t`Vào phòng ${esc(S.code)}`}</h1><div class="panel" style="margin-top:20px;text-align:left">
   <label class="field">${t`Tên của bạn`}<input id="name" maxlength="20" autocomplete="nickname" placeholder="${t`Ví dụ: Minh`}"></label>
   <div class="acts" style="justify-content:flex-start">${B('enter', t('Vào phòng'), { cls: 'btn big' })}</div></div></div>`);
}

/* ---------- Lobby ---------- */
// People sit at the table in the order of this list. Two of them change places when one asks and the other says yes.
const swapBtn = (p) => (S.eye || p.id === S.me || !p.online || S.room.swap?.to === p.id ? '' : `<button class="ghost swap" data-a="swap" data-id="${p.id}" title="${t`Xin đổi chỗ với ${esc(p.name)}`}" aria-label="${t`Xin đổi chỗ với ${esc(p.name)}`}">${SWAP}</button>`);
function swapNote() {
  const R = S.room, to = R.players.find((p) => p.id === R.swap?.to);
  if (S.eye) return '';
  if (to) return `<p class="hint swapnote">${t`Đã xin đổi chỗ với ${`<b>${esc(to.name)}</b>`}, đang chờ trả lời.`} <button class="ghost" data-a="swap-no" data-id="${to.id}">${t`Rút lại`}</button></p>`;
  return R.players.length > 1 ? `<p class="hint swapnote">${t`Mọi người ngồi quanh bàn theo thứ tự này. Bấm ${SWAP} để xin đổi chỗ.`}</p>` : '';
}
function swapAsk() {
  const R = S.room, who = (R.swap?.from || []).map((id) => R.players.find((p) => p.id === id)).filter(Boolean);
  return who.length ? `<div class="swapask"><div class="frinv" role="alert"><ul>${who.map((p) => `<li><p>${t`${`<b>${esc(p.name)}</b>`} muốn đổi chỗ với bạn`}</p><button class="btn" data-a="swap-yes" data-id="${p.id}">${t`Đồng ý`}</button><button class="ghost" data-a="swap-no" data-id="${p.id}">${t`Không`}</button></li>`).join('')}</ul></div></div>` : '';
}
function lobbyView() {
  const R = S.room, host = isHost(), g = GAMES[R.game];
  if (R.solo) return shell(g.cls, `<div class="status"><b>${tableName(g.n)}</b></div><div class="panel solo"><h3>${t`Luật chơi`}</h3>${optsOf(R, host)}<div class="acts">${B('start', t('Bắt đầu ván'), { cls: 'btn big' })}<a class="ghost rk-link" href="#${R.game}">${t`Thôi`}</a></div></div>`);
  const players = `<ul class="plist">${R.players.map((p) => `<li class="${p.w?.frame || p.w?.name ? 'worn' : ''}">${wear.frameHTML(p.w?.frame)}${wear.auraHTML(p.w?.name)}<span class="dot${p.online ? '' : ' off'}" title="${p.online ? t('Đang kết nối') : t('Mất kết nối')}"></span><span class="nm">${wear.nameTag(esc(p.name), p.w?.name)}</span>${wear.nameBits(p.w, (g) => GAMES[g]?.n || '')}${p.id === S.me ? `<span class="tag">${t`Bạn`}</span>` : ''}${p.id === (R.owner || R.host) ? `<span class="tag">${t`Chủ phòng`}</span>` : p.id === R.host ? `<span class="tag">${t`Giữ phòng giúp`}</span>` : ''}${p.id === S.me ? '' : `<span class="do">${friends.playerBtn(p)}${swapBtn(p)}${host && p.id !== R.owner ? B('kick', t('Mời ra'), { cls: 'ghost', data: `data-id="${p.id}"` }) : ''}</span>`}</li>`).join('')}</ul>`;
  const opts = optsOf(R, host);
  return shell(g.cls + ' lobby', `${swapAsk()}<div class="status"><b>${t`${g.n} · phòng chờ`}</b>${netBadge()}</div>
   <div class="cols" style="margin-top:0">
    <div class="panel"><h3>${t`Mã phòng`}</h3><div class="code-big">${esc(R.code)}</div><p class="hint">${t`Gửi mã này cho bạn bè, hoặc gửi đường link.`}</p>
     <div class="row">${B('copy', t('Chép link mời'), { cls: 'ghost' })}${B('leave', host && !R.owner ? t('Đóng phòng') : S.eye ? t('Thôi xem') : t('Rời phòng'), { cls: 'ghost' })}</div>
     <h3 style="margin-top:20px">${t`Người chơi · ${R.players.length}`}</h3>${players}${swapNote()}${eyes.lobby()}${shop.questsBox()}${friends.lobbyBox()}</div>
    <div class="panel"><h3>${t`Luật chơi`}</h3>${opts}
     <div class="acts">${host ? B('start', t('Bắt đầu ván'), { cls: 'btn big' }) : `<p class="hint">${t`Chờ chủ phòng bắt đầu…`}</p>${S.eye ? B('sit', t('Vào chơi'), { cls: 'btn big' }) : ''}`}</div></div>
   </div>`);
}
const optsOf = (R, host) => (R.game === 'ma-soi' ? wsOpts(R, host) : R.game === 'mien-tay' ? MT.opts(R, host) : R.game === 'meo-min' ? MM.opts(R, host) : R.game === 'ham-nguc' ? DM.opts(R, host) : R.game === 'coup' ? CO.opts(R, host) : R.game === 'ca-ngua' ? CH.opts(R, host) : R.game === 'ty-phu' ? TP.opts(R, host) : R.game === 'dung-vao' ? DV.opts(R, host) : R.game === 'pha-an' ? PA.opts(R, host) : cmOpts(R, host));
function wsOpts(R, host) {
  return lobbyHTML(R, host);
}
function cmOpts(R, host) {
  const o = R.opts, dis = host ? '' : 'disabled';
  const seg = (key, vals, lab) => `<div class="seg" role="group" aria-label="${lab}">${vals.map((k) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${k}</button>`).join('')}</div>`;
  // A mode may force a classic toggle on or off, or change what it covers (see toggleNote).
  // "Vô Nhân Đạo" carries No Mercy inside it, and "Hỗn Mang Quái Dị" every mode: only the one picked shows ticked.
  const shown = { ...o, nomercy: o.nomercy && !o.plus && !o.chaos, plus: o.plus && !o.chaos, flip: o.flip && !o.chaos };
  const tg = (key, lab, hint) => {
    const m = toggleNote(key, o), on = m?.forced ?? shown[key];
    return `<label class="chk"><input type="checkbox" id="opt-${key}" ${on ? 'checked' : ''} ${host && m?.forced == null ? '' : 'disabled'}><span>${lab}<small class="hint" style="display:block">${hint}</small>${m ? `<small class="mode-note">${m.note}</small>` : ''}</span></label>`;
  };
  const mode = modeOf(o);
  return `<p>${t`Số máy chơi cùng`}</p>${seg('bots', [0, 1, 2, 3, 4, 5], t('Số máy'))}<p>${t`Số lá chia mỗi người`}</p>${seg('hand', [5, 6, 7, 8, 9, 10], t('Số lá'))}
   <p>${t`Chế độ chơi`} <small class="hint">${t`(bật tối đa một chế độ)`}</small></p>
   ${tg('flip', MODE_NAME.flip, MODE_HINT.flip)}
   ${tg('nomercy', MODE_NAME.nomercy, MODE_HINT.nomercy)}
   ${tg('plus', modeLabel('plus'), MODE_HINT.plus)}
   ${tg('chaos', modeLabel('chaos'), MODE_HINT.chaos)}
   <p>${t`Luật thêm`}${mode ? ` <small class="hint">${t`(với chế độ ${modeLabel(mode)})`}</small>` : ''}</p>
   ${tg('stack', t('Cộng dồn lá rút'), t('Bị Draw Two thì đè Draw Two hoặc Wild Draw Four, bị Wild Draw Four thì đè Wild Draw Four. Người cuối cùng rút hết.'))}
   ${tg('challenge', t('Thách thức Wild Draw Four'), t('Nghi người đánh Wild Draw Four còn bài cùng màu: thắng thì họ rút 4, thua thì bạn rút thêm 2.'))}
   ${tg('noWildLast', t('Cấm kết thúc bằng lá Wild'), t('Lá cuối cùng không được là Wild hay Wild Draw Four: còn mỗi lá đó thì phải rút thêm.'))}
   ${tg('cap', t('Tối đa 7 lần xào bài'), t('Chồng rút hết và được xào lại đủ 7 lần thì ván dừng, ai còn ít lá nhất thắng.'))}
   ${tg('catchCall', t('Bắt lỗi quên hô UNO'), t('Quên hô UNO thì người khác được bấm bắt lỗi, phạt rút 2. Tắt thì tự phạt.'))}
   <ol class="rules">${modeRules(o).map((r) => `<li>${r}</li>`).join('')}</ol>`;
}
const netBadge = () => S.room?.solo ? '' : `<span class="net ${S.net}">${S.net === 'on' ? t('Đã kết nối') : S.net === 'connecting' ? t('Đang kết nối…') : t('Mất kết nối, đang thử lại…')}</span>${eyes.badge()}`;

/* ---------- Ma Sói ---------- */
import { lobbyHTML, nightScene, dayAskPanel, notesHTML, revealNotes, endTitle, wsClick } from './ws-ui.js';
const PH = loc({ reveal: 'Nhận vai', night: 'Ban đêm', day: 'Ban ngày', vote: 'Bỏ phiếu', verdict: 'Kết quả', hunter: 'Thợ săn', end: 'Kết thúc' });
function wsView() {
  const v = S.view, P = v.players, me = v.me;
  const nm = (i) => `<b>${esc(P[i].name)}</b>`;
  const sel = S.ui.sel;
  const picks = (show, off = () => false, extra = () => '') => `<div class="picks">${P.map((p, i) => (!p.alive || !show(p, i) ? '' : `<button class="pick${sel === i ? ' on' : ''}" data-a="sel" data-i="${i}" ${off(p, i) ? 'disabled' : ''}>${esc(p.name)}${extra(i)}</button>`)).join('')}</div>`;
  const roster = `<div class="roster">${P.map((p, i) => `<div class="${p.alive ? '' : 'dead'}" ${p.role ? `data-info="ws:role:${p.role}"` : ''}>${icon(p.role || 'unknown')}<span><span class="rn">${esc(p.name)}</span>${i === me ? ` (${t`bạn`})` : ''}<small>${p.role ? ROLES[p.role].n : t('Chưa rõ')}${p.mark ? ' · ' + esc(p.mark) : ''}${p.gone ? ` · ${t`đã rời bàn`}` : ''}${p.alive ? '' : ` · ${t`đã chết`}`}</small></span></div>`).join('')}</div>`;
  const log = v.log.length ? `<details><summary>${t`Nhật ký ván (${v.log.length})`}</summary><ol class="log">${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details>` : '';
  const host = isHost();
  const force = (label) => (host ? B('force', label, { cls: 'ghost' }) : '');
  let body = '';

  if (v.phase === 'reveal') {
    const ready = P.filter((p) => p.ready).length;
    body = scene(t('Vai của bạn'), t('Xem kín, đừng để ai nhìn màn hình của bạn.'),
      `<div class="rolecard ${ROLES[v.role].side}">${icon(v.role)}<h2>${ROLES[v.role].n}</h2><p>${ROLES[v.role].d}</p>${revealNotes(v)}</div><p class="hint">${t`${ready}/${P.length} người đã sẵn sàng`}</p>`,
      (P[me].ready ? `<span class="chip">${t`Đã sẵn sàng`}</span>` : B('ready', t('Tôi đã nhớ vai'), { cls: 'btn big' })) + force(t('Bắt đầu đêm luôn')));
  } else if (v.phase === 'night') {
    if (!v.alive && !v.step) body = scene(t`Đêm thứ ${v.night}`, t('Bạn đã chết. Hãy im lặng theo dõi ván chơi.'), roster, force(t('Bỏ qua bước đang chờ')));
    else if (!v.step) body = `<div class="scene wait"><div class="moon" aria-hidden="true"></div><h2>${t`Đêm thứ ${v.night}`}</h2><p class="say">${t`Trời tối rồi. Úp điện thoại xuống, nhắm mắt chờ. Máy sẽ rung khi tới lượt bạn.`}</p><div class="acts">${force(t('Bỏ qua bước đang chờ'))}</div></div>`;
    else body = nightScene(v, S.ui);
  } else if (v.phase === 'day') {
    // Ending the talk early is the table's call: more than half of the living, each with a button.
    const k = v.skip, enough = k?.can ? B('skip', `${k.mine ? t`Rút lại` : t`Kết thúc thảo luận sớm`} (${k.n}/${k.need})`, { cls: k.mine ? 'btn' : 'ghost', data: `aria-pressed="${k.mine}"` }) : k ? `<span class="chip">${t`Muốn bỏ phiếu sớm: ${k.n}/${k.need}`}</span>` : '';
    body = scene(t`Ngày thứ ${v.night}`, esc(v.news), `<div class="timer" id="tm"></div><p class="hint">${t`Hết giờ sẽ tự chuyển sang bỏ phiếu. Hơn nửa số người còn sống bấm Kết thúc thảo luận sớm thì bỏ phiếu ngay.`}</p>${dayAskPanel(v, S.ui)}${roster}${log}`, enough);
  } else if (v.phase === 'vote') {
    const mine = v.myVote;
    body = v.canVote && mine === undefined
      ? scene(t('Bỏ phiếu'), t('Chọn người bạn nghi là sói. Ai nhiều phiếu nhất sẽ bị treo cổ; hoà thì không ai.'), picks((p, i) => i !== me, (p, i) => i === v.refuge), B('vote', t('Bỏ phiếu'), { dis: sel == null }) + B('vote', t('Bỏ qua'), { cls: 'ghost', data: 'data-skip="1"' }))
      : scene(t('Bỏ phiếu'), !v.alive ? t('Người chết không bỏ phiếu.') : !v.canVote ? t('Hôm nay bạn không được bỏ phiếu.') : mine === -1 ? t`Bạn đã bỏ phiếu trắng. Chờ mọi người…` : t`Bạn đã bỏ phiếu cho ${nm(mine)}. Chờ mọi người…`, `<p class="hint">${t`${v.voted}/${v.voters} người đã bỏ phiếu`}</p>`, force(t('Chốt phiếu')));
  } else if (v.phase === 'hunter') {
    body = v.myTurn
      ? scene(t('Thợ săn'), t('Bạn đã chết. Chọn một người để bắn theo.'), picks((p, i) => i !== me), B('shoot', t('Bắn'), { dis: sel == null }) + B('shoot', t('Không bắn'), { cls: 'ghost', data: 'data-skip="1"' }))
      : scene(t('Thợ săn'), t`${nm(v.hunter)} là Thợ săn và đang ngắm bắn…`, '', force(t('Bỏ qua')));
  } else if (v.phase === 'verdict') {
    const vl = (v.lastVotes || []).map(([a, b, w]) => `<li>${esc(P[a].name)}${w > 1 ? ` (×${w})` : ''} → ${b === -1 ? t('bỏ trắng') : esc(P[b].name)}</li>`).join('');
    // Night falls by itself after a moment; the host may send everybody to bed sooner.
    const soon = `<p class="hint">${v.second ? t('Sắp tới lượt bỏ phiếu thứ hai…') : t('Trời sắp tối…')}${v.until && !v.paused ? ` <b data-left="${v.until}"></b>` : ''}</p>`;
    body = scene(t('Kết quả'), esc(v.news), (vl ? `<ul class="vlist">${vl}</ul>` : '') + log, soon + (host && !S.room.rank ? B('force', v.second ? t('Bỏ phiếu lượt hai') : t('Đi ngủ'), { cls: 'ghost' }) : ''));
  } else if (v.phase === 'end') {
    body = scene(...endTitle(v), roster + log, host ? B('lobby', t('Về phòng chờ, chơi ván mới'), { cls: 'btn big' }) : waitHost());
  }
  // A pause, asked for and lifted the same way: more than half of the living.
  const pz = v.pause;
  if (v.paused) body = scene(t('Ván đang tạm dừng'), t('Đồng hồ đứng yên. Hơn nửa số người còn sống bấm Chơi tiếp thì ván chạy lại.'), roster + log, pz?.can ? B('ws-pause', `${pz.mine ? t`Rút lại` : t`Chơi tiếp`} (${pz.n}/${pz.need})`, { cls: pz.mine ? 'ghost' : 'btn big', data: `aria-pressed="${pz.mine}"` }) : `<span class="chip">${t`Muốn chơi tiếp: ${pz?.n ?? 0}/${pz?.need ?? 0}`}</span>`);
  else if (pz?.can) body += `<div class="acts ws-pause">${B('ws-pause', `${pz.mine ? t`Rút lại tạm dừng` : t`Tạm dừng ván`} (${pz.n}/${pz.need})`, { cls: 'ghost', data: `aria-pressed="${pz.mine}"` })}</div>`;
  const myRole = v.role ? `<span class="me-role" data-info="ws:role:${v.role}">${icon(v.role)}${ROLES[v.role].n}${v.alive ? '' : ` · ${t`đã chết`}`}</span>` : '';
  return shell('ws ws-on', `<div class="status"><b>${PH[v.phase]}</b>${myRole}<span>${t`Còn ${P.filter((p) => p.alive).length}/${P.length} người`}</span>${netBadge()}</div>${body}${v.phase === 'reveal' ? '' : notesHTML(v)}`);
}

/* ---------- UNO ---------- */
reader.explain('cm', (kind, k) => {
  if (kind === 'coin') return COIN_NAME[k] && { pic: coinHTML({ side: k }), name: COIN_NAME[k], text: COIN_TEXT[k] };
  const [face, ...more] = k.split(':'), c = { c: face[0], v: face.slice(1), ...(more.includes('x2') && { x2: 1 }) }, dk = more.includes('dk');
  return { pic: cardHTML(c, 'tabindex="-1"', dk ? 'dk' : ''), name: cardLabel(c), text: cardText(c, S.room?.game === 'xep-mau' ? S.view?.rules : undefined) };
});
reader.explain('ws', (kind, k) => ROLES[k] && { pic: `<span class="round">${icon(k)}</span>`, name: ROLES[k].n, sub: ROLES[k].night || '', text: ROLES[k].d });
const AVA = ['#f2b705', '#ff7a59', '#8fb3ff', '#5ad19a', '#e78fd1', '#ffd166', '#c9cfee', '#ff9a7a', '#9fe0ff', '#d0b3ff'];
const DRAWN = { '+2': 2, '+4': 4, 'r+4': 4, '+5': 5, '+6': 6, '+10': 10, 'r+8': 8 }; // the draw cards a Double coin goes with
// A colour picker, with a way back to play another card instead.
const colsDlg = (v, label, title, hint, a) => `<div class="shade"><div class="dlg" role="dialog" aria-label="${label}"><h2>${title}</h2>${hint ? `<p class="hint">${hint}</p>` : ''}<div class="cols4">${(v.cols || 'rygb').split('').map((c) => `<button data-a="${a}" data-c="${c}" style="background:var(--${c})">${CN[c]}${a === 'dcol' ? ` <small>${t`${v.hand.filter((x) => x.c === c).length} lá`}</small>` : ''}</button>`).join('')}</div><button class="ghost" style="margin-top:14px" data-a="nocol">${t`Đánh lá khác`}</button></div></div>`;
// "Vô Nhân Đạo": choose the coin's side (its use is a button among the others, see cmView).
function coinDock(v, me) {
  const c = v.ps[me]?.coin;
  if (!c || v.phase !== 'play' || v.ps[me].out) return '';
  // One row, as tall as the buttons under the message, so the message stays in sight.
  if (!c.side) return `<div class="coinpick" title="${t`Chưa chọn thì hết lượt đầu xu thành Xu Cứu.`}"><b>${t`Chọn mặt xu cho ván này:`}</b>${['mercy', 'x2'].map((k) => `<button class="btn" data-a="coin" data-k="${k}" data-coin="${k}">${coinHTML({ side: k })}${COIN_NAME[k]}</button>`).join('')}</div>`;
  return '';
}
// UNO: what a card still needs before it goes, asked one at a time: the Double coin, the colour to discard, the new
// colour, the player to swap hands with.
function cmPlay(i) {
  const v = S.view, c = v.hand[i];
  const ch = S.ui.cm?.i === i ? S.ui.cm : (S.ui.cm = { i });
  const ask = (k) => ((ch.ask = k), render());
  const n = DRAWN[c.v];
  if (n && v.coin === 'x2' && ch.x2 == null) {
    ch.need = !!v.pending && n < v.pending.m; // only doubled does it stack: the dialog offers no plain play
    return ask('x2');
  }
  if (c.v === 'wdump' && !ch.dcol) return ask('dcol');
  if (c.c === 'w' && !(c.v === 'roul' && v.rules?.roulette) && !ch.col) return ask('col');
  // Lá 7 in "UNO No Mercy": pick who to swap hands with (unless it is the last card or only one opponent is left).
  if (v.rules?.sevenZero && c.v === '7' && v.hand.length > 1 && v.ps.filter((p, j) => j !== v.me && !p.out).length > 1 && ch.target == null) return ask('target');
  S.ui.cm = null;
  render();
  return act({ k: 'play', i, ...(ch.col && { col: ch.col }), ...(ch.dcol && { dcol: ch.dcol }), ...(ch.x2 && { x2: true }), ...(ch.target != null && { target: ch.target }) });
}
function cmView() {
  const v = S.view, me = v.me, ask = S.ui.cm?.ask, myTurn = isMyColorTurn(v) && !ask && !v.roul;
  const order = around(v, me), n = order.length + 1;
  const dark = v.side === 'D', dk = dark ? ' dk' : '';
  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, v.dir, (i) => !v.ps[i].out);
  const opps = order.map((i, k) => { const p = v.ps[i]; return `<div style="${seatVars(k + 1, n)}" class="opp${v.turn === i && v.phase === 'play' ? ' turn' : ''}${p.out ? ' out' : ''}${p.back ? ' flipped' : ''}" data-p="${i}">${T.tag(i)}<span class="ava" style="background:${AVA[i % AVA.length]}">${esc(p.name[0])}</span><span><b>${esc(p.name)}</b>${p.bot ? ` <small>${t`(máy)`}</small>` : ''}${p.out ? `<span class="ko">${t`Bị loại`}</span>` : ''}${p.coin && !p.out ? coinHTML(p.coin) : ''}<br>${p.back ? `<span class="backs" aria-label="${t`Mặt sau bài của ${esc(p.name)}`}">${p.back.map((f) => miniHTML(f, !dark)).join('')}</span>` : `<span class="fan">${'<i></i>'.repeat(Math.min(p.n, 9))}</span>`}</span><span class="cnt${v.limit && p.n >= v.limit - 5 ? ' hot' : ''}">${p.out ? '' : v.limit ? t`${p.n}/${v.limit} lá` : t`${p.n} lá`}${v.vuln === i ? ` · ${t`quên hô UNO!`}` : p.n === 1 ? ` · ${t`UNO!`}` : ''}</span></div>`; }).join('');
  const h = v.hand.length, lay = layHand(h, Math.max(76, Math.min(104, innerWidth * 0.14)), { ratio: 1.5, share: 0.62, tight: 0.42 });
  const hand = v.hand.map((c, i) => cardHTML(c, `data-a="play" data-i="${i}" ${myTurn ? '' : 'aria-disabled="true"'} style="${lay.card(i)}"`, (myTurn ? (v.ok[i] ? 'ok' : 'no') : '') + dk)).join('');
  const mode = modeOf(v.o), meOut = v.ps[me]?.out;
  const host = isHost();
  return `<section class="band cm playing${dark ? ' night' : ''}${v.o.chaos ? ' chaos' : v.o.plus ? ' inhumane' : ''}${lay.attr}><div class="wrap">
   <div class="status"><b>${tableName(GAMES['xep-mau'].n)}</b>${mode ? `<span class="chip${mode === 'plus' ? ' inhum-chip' : mode === 'chaos' ? ' chaos-chip' : ''}">${modeLabel(mode)}</span>` : ''}${v.o.flip ? `<span class="chip side">${dark ? t('Mặt Tối') : t('Mặt Sáng')}</span>` : ''}${v.limit ? `<span class="chip mine${v.hand.length >= v.limit - 5 ? ' hot' : ''}"><span class="lw">${t`Bạn ${v.hand.length}/${v.limit} lá`}</span><span class="ln">${t`${v.hand.length}/${v.limit} lá`}</span></span>` : ''}${v.ps[me]?.coin?.side ? `<span class="chip coinchip">${coinHTML(v.ps[me].coin)}<span class="ct">${COIN_NAME[v.ps[me].coin.side]}${v.ps[me].coin.used ? ` · ${t`đã dùng`}` : ''}</span></span>` : ''}${netBadge()}</div>
   <div class="cm-table" data-n="${n}" style="${tableVars(n)}"><div class="cm-felt" aria-hidden="true">${T.flow}</div>${T.tag(me, true)}${v.phase === 'play' && v.turn === me ? ringHTML('screen') : ''}<div class="opps">${opps}</div>
   <div class="center">
    <button class="deck" data-a="draw" ${myTurn && v.drawn == null ? '' : 'disabled'}>${v.deckBack ? deckFaceHTML(v.deckBack, !dark) : `<span class="back"><span>${t`Rút`}</span></span>`}<span>${t`${v.deck} lá`}</span>${mixCount(v.cap)}${v.deckBack ? `<span class="peek">${t`Rút · thấy mặt sau`}</span>` : ''}</button>
    <div class="now">${cardHTML(v.top, 'tabindex="-1" aria-disabled="true"', 'lg' + dk)}<span class="chip"><i style="background:var(--${v.color})"></i>${t`Màu ${CN[v.color]}`}</span></div>
   </div></div>
   <p class="msg" aria-live="polite">${esc(v.msg)} ${v.phase !== 'play' ? '' : v.turn === me ? `<span class="mehint">${t`Đến lượt bạn.`}</span>` : `<span class="whose">${t`Lượt của ${esc(v.ps[v.turn].name)}…`}</span>`}</p>
   ${meOut && v.phase === 'play' ? `<div class="outme">${t`Bạn ôm từ ${v.limit} lá nên đã bị loại. Ở lại xem ván kết thúc nhé.`}</div>` : ''}
   <div class="dock">${myTurn && v.pending ? `<div class="pending"><b>${t`Bạn bị phạt rút ${v.pending.n} lá.`}</b> ${v.rules?.stack ?? v.o.stack ? t('Đè bằng lá rút đang sáng, hoặc:') : ''}<div class="ctl">${B('take', t`Rút ${v.pending.n} lá`, { cls: 'btn' })}${v.pending.canChallenge ? B('challenge', t`Thách thức ${esc(v.ps[v.pending.by].name)}`, { cls: 'btn say1' }) : ''}</div></div>` : ''}
   ${coinDock(v, me)}
   <div class="ctl">${v.vuln === me ? B('say', t('UNO!'), { cls: 'btn say1 pulse' }) : ''}${v.vuln != null && v.vuln !== me && !v.ps[me]?.out ? B('catch', t`Bắt lỗi ${esc(v.ps[v.vuln].name)} quên hô UNO!`, { cls: 'btn pulse' }) : ''}${myTurn && h === 2 && !v.said && !v.pending ? B('say', t('Hô UNO'), { cls: 'btn say1' }) : ''}${v.said && myTurn ? `<span class="chip">${t`Đã hô UNO`}</span>` : ''}${myTurn && v.drawn != null ? B('pass', t('Bỏ lượt'), { cls: 'ghost' }) : ''}${v.coin === 'mercy' && myTurn && v.drawn == null && v.ps[me]?.coin?.side ? B('mercy', v.pending ? t`Dùng Xu Cứu: khỏi rút ${v.pending.n} lá, mất lượt` : t`Dùng Xu Cứu: ${v.hand.length} lá → 7 lá`, { cls: 'ghost coinuse' }) : ''}</div></div>
  </div>
  <div class="hand" aria-label="${t`Bài của bạn`}">${hand}</div>
  ${ask === 'col' ? colsDlg(v, t('Chọn màu'), t('Chọn màu mới'), '', 'col') : ''}
  ${ask === 'dcol' ? colsDlg(v, t('Chọn màu để xả'), t('Xả màu nào?'), t('Đổi Màu Xả Sạch: mọi lá màu này trên tay bạn bị bỏ theo.'), 'dcol') : ''}
  ${ask === 'x2' ? `<div class="shade"><div class="dlg" role="dialog" aria-label="${t`Xu Nhân Đôi`}"><h2>${t`Dùng Xu Nhân Đôi?`}</h2><p class="hint">${S.ui.cm.need ? t`Lá này chỉ đè được khi nhân đôi: thành rút ${2 * (DRAWN[v.hand[S.ui.cm.i]?.v] || 0)} lá. Xu chỉ dùng được một lần mỗi ván.` : t`Lá này thành rút ${2 * (DRAWN[v.hand[S.ui.cm.i]?.v] || 0)} lá. Xu chỉ dùng được một lần mỗi ván.`}</p><div class="acts">${B('x2yes', t('Nhân đôi'), { cls: 'btn' })}${S.ui.cm.need ? '' : B('x2no', t('Đánh thường'), { cls: 'ghost' })}</div><button class="ghost" style="margin-top:14px" data-a="nocol">${t`Đánh lá khác`}</button></div></div>` : ''}
  ${v.roul?.who === me && v.phase === 'play' ? `<div class="shade"><div class="dlg" role="dialog" aria-label="${t`Chọn màu để rút`}"><h2>${t`Bạn bị Roulette!`}</h2><p class="hint">${t`${esc(v.ps[v.roul.by].name)} đánh Wild Color Roulette. Chọn một màu: bạn rút tới khi gặp màu đó và mất lượt, màu đó thành màu đang chơi.`}</p><div class="cols4">${(v.cols || 'rygb').split('').map((c) => `<button data-a="rpick" data-c="${c}" style="background:var(--${c})">${CN[c]}</button>`).join('')}</div></div></div>` : ''}
  ${ask === 'target' ? `<div class="shade"><div class="dlg" role="dialog" aria-label="${t`Chọn người đổi bài`}"><h2>${t`Đổi bài với ai?`}</h2><p class="hint">${t`Lá 7: bạn đổi cả tay bài với người được chọn.`}</p><div class="targets">${v.ps.map((p, i) => (i === me || p.out ? '' : `<button data-a="tgt" data-i="${i}"><span>${esc(p.name)}</span><span>${t`${p.n} lá`}</span></button>`)).join('')}</div><button class="ghost" style="margin-top:14px" data-a="nocol">${t`Đánh lá khác`}</button></div></div>` : ''}
  ${v.phase === 'over' ? `<div class="shade"><div class="dlg" role="dialog" aria-label="${t`Kết thúc ván`}"><h2>${v.winner === me ? t('Bạn thắng!') : t`${esc(v.ps[v.winner].name)} thắng ván này`}</h2><p>${esc(v.msg)}</p><div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : waitHost()}</div></div></div>` : ''}
  </section>`;
}

/* ---------- Render and routing ---------- */
function render() {
  const ae = document.activeElement, fid = ae?.id;
  let html;
  if (atFront()) html = frontView();
  else if (S.route === 'rank') html = rank.rankView(S.ladder);
  else if (S.route === 'profile') html = rank.profileView();
  else if (S.route === 'admin') html = rank.adminView();
  else if (S.route === 'shop') html = shop.shopView();
  else if (S.gone) html = shell('ws', scene(S.goneRank ? t('Bạn đã rời trận') : S.goneLogin && S.watching ? t('Đăng nhập trước đã') : t('Không vào được phòng'), esc(tr(S.gone)), '', (S.goneRank ? B('rk-again', t`Tìm trận khác`, { cls: 'btn big', data: `data-g="${S.goneRank}"` }) : S.goneLogin ? B('sign-join', S.watching ? t`Đăng nhập và vào xem` : t`Đăng nhập và vào phòng`, { cls: 'btn big' }) : S.goneBusy ? `<a class="btn big rk-link" href="#phong-${esc(S.goneBusy.code)}">${t`Về ván đang chơi`}</a>${B('switch', t`Rời ván đó và vào đây`, { cls: 'ghost' })}` : S.goneFull ? (S.goneWatch ? B('peer', t`Vào xem`, { cls: 'btn big' }) : '') + B('retry', t`Thử lại`, { cls: S.goneWatch ? 'ghost' : 'btn big' }) : '') + `<a class="${S.goneRank || S.goneLogin || S.goneBusy || S.goneFull ? 'ghost rk-link' : 'btn'}" href="#tro-choi" style="text-decoration:none">${t`Về trang chủ`}</a>`));
  else if (!S.name && !solo && !S.watching) html = needNameView();
  else if (!S.room) html = shell(solo ? GAMES[S.soloGame].cls : 'ws', `<p class="wait">${solo ? t`Đang chia bài…` : t`Đang vào phòng ${esc(S.code)}…`}</p>`);
  else if (!S.view) html = S.room.rank ? rank.waitView(GAMES[S.room.game].cls) : lobbyView();
  else html = S.room.game === 'ma-soi' ? wsView() : S.room.game === 'mien-tay' ? MT.view() : S.room.game === 'meo-min' ? MM.view() : S.room.game === 'ham-nguc' ? DM.view() : S.room.game === 'coup' ? CO.view() : S.room.game === 'ca-ngua' ? CH.view() : S.room.game === 'ty-phu' ? TP.view() : S.room.game === 'dung-vao' ? DV.view() : S.room.game === 'pha-an' ? PA.view() : cmView();
  if (S.route === 'room') html += rank.early();
  const at = document.querySelector('.more')?.scrollTop || 0;
  // The two boards, the house and the papers of a case are drawn over: every figure and picture is a layer, and a new one blinks.
  if (S.route === 'room' && S.view && !S.gone && (BOARDS.includes(S.room?.game) || ['dung-vao', 'pha-an'].includes(S.room?.game))) patch($app, html);
  else $app.innerHTML = html;
  const play = !!$app.querySelector('.playing');
  for (const el of [document.documentElement, document.body]) el.classList.toggle('in-play', play);
  fillMic($app); // the mic slider on the profile page
  wear.dress(S);
  rings($app);
  const glow = wear.ownGlow(S);
  if (glow) for (const r of $app.querySelectorAll('.turnring.screen,:is(.co-me,.dm-me,.dv-me,.me)>.turnring')) r.style.setProperty('--tc', glow);
  const more = document.querySelector('.more');
  if (!more || document.querySelector('.mt-ask,.mm-ask,.dm-ask,.co-ask,.dv-ask')) document.body.classList.remove('more-open');
  else more.scrollTop = at;
  eyes.draw();
  rank.header();
  if ($top && document.hidden) topH(); // the header may have just gained or lost a button. In sight, the observer says so, without a layout of its own
  rank.seen();
  friends.drawButton();
  document.body.dataset.route = S.route;
  $join.hidden = !atFront();
  $logo.href = S.route === 'home' ? '#' : '#tro-choi';
  document.body.dataset.phase = (S.route === 'room' && S.view?.phase) || '';
  const onNow = S.room && S.route === 'room' ? S.room.game : S.game;
  $where.innerHTML = onNow ? `<i>· </i>${GAMES[onNow].n}` : '';
  $rules.hidden = !(S.route === 'room' && S.view && !S.gone && isHost() && !S.room.rank);
  $rules.textContent = t`Đổi luật`;
  $exit.hidden = !(S.route === 'room' && S.view && !S.gone && !S.room.rank);
  $kick.hidden = $rules.hidden || !!S.room.solo || S.room.players.length < 2;
  $kick.innerHTML = `${KICK}<span>${t`Mời ra`}</span>`;
  $kick.title = t`Mời người chơi ra`;
  $kick.setAttribute('aria-label', t`Mời người chơi ra`);
  const out = S.eye ? t`Thôi xem` : t`Rời bàn`;
  $exit.innerHTML = `${EXIT}<span>${out}</span>`;
  $exit.title = out;
  $exit.setAttribute('aria-label', out);
  const gid = S.route === 'room' ? S.room?.game : S.game; // the guide button follows whatever game is on screen
  $guide.hidden = !gid;
  $guide.dataset.g = gid || '';
  if (fid) document.getElementById(fid)?.focus?.();
  chat.show(S.route === 'room' && S.room && !S.room.solo && !S.gone ? S.code : null);
  voice.show(S.route === 'room' && S.room && !S.room.solo && !S.gone && !S.eye ? S.code : null, S.room, S.me);
  tickTimer();
  if (S.route === 'room' && S.room?.game === 'ma-soi') wsFx(S.view, S.room.code);
  if (S.route !== 'room' || !S.view) capWarn({}, null);
  else if (S.room.game === 'xep-mau') capWarn(S.view, S.room.code, t`Xào bài đủ ${S.view.cap?.max} lần thì ván dừng, ai còn ít lá nhất thắng.`);
  smokeAgain();
  if (S.route === 'cover') scatter(); // last: the header has its final width and place
}

/* ---------- Language ---------- */
let guideMod = null; // guide.js, once it has been opened
function applyLang() {
  document.documentElement.lang = getLang();
  document.title = BRAND;
  document.querySelector('meta[name="description"]').content = t`WiS BoardGame, board game online cùng bạn bè: Ma Sói, UNO, Cuộc Chiến Viễn Tây, Mèo Nổ, Loạn Chiến Hầm Ngục, Cuộc Chiến Vương Quyền, Cá Ngựa, Cờ Tỷ Phú, Đừng Vào Đó, Phá Án. Mỗi người một điện thoại, nhập mã phòng là chơi.`;
  $logo.innerHTML = brand;
  const typed = document.getElementById('code')?.value || '';
  $join.innerHTML = joinBox();
  document.getElementById('code').value = typed;
  $guide.textContent = t`Hướng dẫn chơi`;
  $langs.innerHTML = langSwitch();
  chat.redraw();
  friends.redraw();
  rank.topButton();
}
function switchLang(l) {
  if (l === getLang()) return;
  store.set('lang', l);
  smokeSwap(() => {
    setLang(l);
    applyLang();
    document.querySelector('.toast')?.remove();
    if (S.raw && S.room) Object.assign(S, { room: localize(S.raw.room), view: localize(S.raw.view), eye: S.raw.eye ? localize(S.raw.eye) : null });
    keepPlace(render);
    guideMod?.redrawGuide();
  });
}
// Redraw #app without losing typed text, open details or scroll positions. Both languages draw the same
// elements in the same order, so the n-th element before is the n-th after.
function keepPlace(redraw) {
  const all = () => [...$app.querySelectorAll('*')];
  const was = all().map((el) => ({
    tag: el.tagName,
    ...(/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && { value: el.value, id: el.id }),
    ...(el.tagName === 'DETAILS' && { open: el.open }),
    ...((el.scrollTop || el.scrollLeft) && { at: [el.scrollLeft, el.scrollTop] }),
  }));
  const y = scrollY;
  redraw();
  // What was typed goes back into its own field, wherever that is now; fields without a name by their place.
  const fill = (el, v) => {
    if (!el || el.value === v) return;
    const now = el.value;
    el.value = v;
    if (el.tagName === 'SELECT' && el.selectedIndex < 0) el.value = now; // no longer to be chosen
  };
  const back = () => {
    for (const w of was) if (w.id && w.value != null) fill($app.querySelector('#' + CSS.escape(w.id)), w.value);
    all().forEach((el, i) => {
      const w = was[i];
      if (w?.tag !== el.tagName) return;
      if (w.value != null && !w.id && !el.id) fill(el, w.value);
      if (w.open != null && el.open !== w.open) el.open = w.open;
      if (w.at) el.scrollTo(...w.at);
    });
    scrollTo(scrollX, y);
  };
  back();
  queueMicrotask(back); // BANG! scrolls its log to the end right after a redraw
}
function dropSocket() {
  if (S.ws) { S.ws.onclose = null; S.ws.close(); S.ws = null; }
}
// A link to watch: signing in comes first, and nothing is asked of the room before that.
function toWatch() {
  if (!rank.needLogin()) return connect(S.code);
  Object.assign(S, { gone: t`Hãy đăng nhập để vào xem.`, goneLogin: true });
  render();
  signJoin();
}
const signJoin = () => rank.login(() => { const code = S.code; S.code = null; if (location.hash.split('-')[1]?.toUpperCase() === code) route(); }); // #phong-… or #xem-…
function route() {
  const h = location.hash.slice(1);
  const m = h.match(/^(phong|xem)-([A-Z0-9]{4,8})$/i); // xem: to watch
  if (m) {
    const code = m[2].toUpperCase(), watch = m[1].toLowerCase() === 'xem';
    rank.cancel();
    closeSolo();
    if (S.route !== 'room' || S.code !== code || (watch && !S.watching && S.gone)) {
      Object.assign(S, { route: 'room', code, watching: watch, eye: null, goneWatch: null, room: null, view: null, gone: null, goneRank: null, goneLogin: null, goneBusy: null, goneFull: null, known: null, game: null, ui: {} });
      S.want = S.create; // the game, should the room still have to be made
      if (watch) rank.ready.then(() => S.route === 'room' && S.code === code && S.watching && toWatch());
      else if (S.name) connect(code, S.create), (S.create = null);
    }
  } else if (h.startsWith('may-') && hasBots(h.slice(4))) {
    rank.cancel();
    dropSocket();
    Object.assign(S, { watching: false, eye: null, route: 'room', code: 'solo', soloGame: h.slice(4), room: null, view: null, gone: null, goneRank: null, goneLogin: null, goneBusy: null, goneFull: null, known: null, game: h.slice(4), ui: {}, net: 'on' });
    playSolo(h.slice(4));
  } else {
    const pal = h.match(/^ban-([A-Z0-9]{7})$/i);
    if (pal) {
      history.replaceState(null, '', '#tro-choi');
      rank.ready.then(() => friends.fromLink(pal[1].toUpperCase()));
      return route();
    }
    closeSolo();
    dropSocket();
    Object.assign(S, { watching: false, eye: null });
    if (GAMES[h]) pickGame(h);
    else if (!GAMES[S.pick]) S.pick = GAMES[store.get('pick')] ? store.get('pick') : Object.keys(GAMES)[0];
    const r = h.startsWith('rank-') && rank.isLadder(h.slice(5)) ? h.slice(5) : null;
    Object.assign(S, { route: r ? 'rank' : h === 'ho-so' ? 'profile' : h === 'quan-tri' ? 'admin' : h === 'tu-do' ? 'shop' : h === 'tro-choi' || GAMES[h] ? 'home' : 'cover', ladder: r, game: r ? rank.gameOf(r) : null, room: null, view: null, code: null });
    document.title = BRAND;
    S.create = null;
    if (S.route === 'cover') coverAt = Date.now();
    if (atFront()) checkRooms();
  }
  rank.closeDialog();
  scrollTo(0, 0);
  render();
  if (S.route === 'home') showGame(S.pick); // brings its small picture into sight
}
function tickTimer() {
  for (const x of document.querySelectorAll('[data-left]')) setText(x, Math.max(0, Math.ceil((+x.dataset.left - (Date.now() + S.skew)) / 1000)) + 's');
  const el = document.getElementById('tm');
  if (!el || !S.view?.dayEnd) return;
  if (S.view.paused) return setText(el, t`Tạm dừng`);
  const left = Math.max(0, Math.round((S.view.dayEnd - (Date.now() + S.skew)) / 1000));
  setText(el, fmt(left));
  el.classList.toggle('low', left <= 30);
}
setInterval(tickTimer, 500);

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
// Getting up from a table, in the waiting room or in the middle of a game.
function goOut(pass) {
  keepRoom(S.room.code, null);
  send({ t: 'leave', pass });
  if (seat?.code === S.room.code) seat = null;
  location.hash = 'tro-choi';
}
function leaveTable() {
  const R = S.room, v = S.view, over = !v || ['over', 'end'].includes(v.phase);
  if (R.solo || S.eye) return void (location.hash = 'tro-choi'); // the game waits in this tab; who only watches just goes
  const P = v && (v.ps || v.players)?.[v.me], out = P && (P.alive === false || P.out);
  if (!isHost() || R.owner) return rank.confirm(t`Rời bàn?`, over ? t`Bạn sẽ rời phòng này. Phòng vẫn còn cho những người khác.` : out ? t`Bạn đã bị loại nên rời bàn không ảnh hưởng tới ván.` : t`Những người còn lại chơi tiếp, và bạn không vào lại ván đó được.`, t`Rời bàn`, () => goOut(false));
  const next = R.players.find((p) => p.id !== S.me && p.online);
  if (!next) return rank.confirm(t`Rời bàn?`, t`Bạn là chủ phòng và không còn ai khác ở đây, nên phòng sẽ đóng.`, t`Đóng phòng`, () => goOut(false));
  rank.confirm(t`Rời bàn?`, t`Bạn là chủ phòng. Giao phòng cho ${esc(next.name)} thì mọi người chơi tiếp, đóng phòng thì ai cũng phải ra.`, t`Giao phòng rồi rời`, () => goOut(true), `<div class="acts">${B('exit-close', t`Đóng phòng`, { cls: 'ghost' })}</div>`);
}
// The host shows somebody out in the middle of a game: first who, then whether they mean it.
function kickList() {
  const list = S.room.players.filter((p) => p.id !== S.me && p.id !== S.room.owner);
  rank.confirm(t`Mời ai ra khỏi phòng?`, t`Chọn một người. Ván đang chơi vẫn tiếp tục với những người còn lại.`, null, null, `<div class="frgames">${list.map((p) => `<button class="ghost" data-a="kick-ask" data-id="${p.id}">${esc(p.name)}${p.online ? '' : `<br><small>${t`Mất kết nối`}</small>`}</button>`).join('')}</div>`);
}
function kickAsk(id) {
  const p = S.room?.players.find((x) => x.id === id);
  if (!p) return rank.closeDialog(); // gone by themselves meanwhile
  rank.confirm(t`Mời ${esc(p.name)} ra?`, t`${esc(p.name)} mất ghế ngay và không vào lại ván này được.`, t`Mời ra`, () => send({ t: 'kick', id }));
}
function saveName() {
  if (rank.myName()) return true; // the account's name is the one that counts
  const v = document.getElementById('name')?.value.trim();
  if (!v) { toast('Hãy nhập tên của bạn.'); return false; }
  S.name = v.slice(0, 20);
  store.set('name', S.name);
  return true;
}

function onClick(e) {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a, i = b.dataset.i != null ? +b.dataset.i : null, R = S.room;
  if (a.startsWith('mt-')) return MT.click(a, b);
  if (a.startsWith('mm-')) return MM.click(a, b);
  if (a.startsWith('dm-')) return DM.click(a, b);
  if (a.startsWith('co-')) return CO.click(a, b);
  if (a.startsWith('cn-')) return CH.click(a, b);
  if (a.startsWith('tp-')) return TP.click(a, b);
  if (a.startsWith('dv-')) return DV.click(a, b);
  if (a.startsWith('pa-')) return PA.click(a, b, e);
  if (a.startsWith('rk-')) return rank.click(a, b);
  if (a.startsWith('sh-')) return shop.click(a, b);
  if (a.startsWith('fr-')) return a === 'fr-game' && rank.closeDialog(), friends.click(a, b);
  switch (a) {
    case 'more':
      document.body.classList.toggle('more-open');
      return b.dataset.v && document.querySelector('.more ' + b.dataset.v)?.scrollIntoView();
    case 'create': {
      const game = b.dataset.g, go = () => { S.create = game; location.hash = 'phong-' + newCode(); };
      return rank.needLogin() ? rank.login(go) : go();
    }
    case 'pick': {
      // Another game on the same page: no new step in the history for each one looked at.
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // into a tab of its own
      const k = b.dataset.g;
      e.preventDefault();
      pickGame(k);
      history.replaceState(null, '', '#' + k);
      return showGame(k);
    }
    case 'sign-join': return signJoin();
    case 'retry': {
      Object.assign(S, { gone: null, goneFull: null, goneBusy: null });
      connect(S.code, S.want);
      return render();
    }
    // Out of the other game and into this room.
    case 'switch': {
      const o = S.goneBusy, go = async () => {
        try {
          if (!(await leaveSeat(true)).ok) throw 0;
        } catch { return toast('Đang mất kết nối, thử lại sau giây lát.'); }
        keepRoom(o.code, null);
        setToken(o.code, null);
        Object.assign(S, { gone: null, goneBusy: null });
        connect(S.code, S.want);
        render();
      };
      return rank.confirm(t`Rời ván ${GAMES[o.game].n}?`, o.rank ? t`Đây là trận rank đang đấu: rời là bị tính thua và trừ Elo.` : t`Những người còn lại chơi tiếp, và bạn không vào lại ván đó được.`, t`Rời ván`, go);
    }
    case 'peer': return void (location.hash = 'xem-' + S.code);
    case 'eye': return send({ t: 'eye', of: b.dataset.id });
    case 'eyes': return eyes.dialog();
    case 'stand': return send({ t: 'stand' });
    case 'sit': return send({ t: 'join', name: S.name, token: tokenFor(S.code), dev: DEV });
    case 'eye-link': {
      return void copy(`${location.origin}/#xem-${R.code}`, () => toast('Đã chép link xem.'));
    }
    case 'exit': return leaveTable();
    case 'exit-close': rank.closeDialog(); return goOut(false);
    case 'join': {
      const c = document.getElementById('code').value.trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(c)) return toast('Mã phòng gồm 4 ký tự.');
      location.hash = 'phong-' + c; // the room asks for the name
      return;
    }
    case 'enter': if (saveName()) { connect(S.code, S.create); S.create = null; render(); } return;
    case 'copy': {
      return void copy(`${location.origin}/#phong-${R.code}`, () => toast('Đã chép link mời.')); // without what Facebook and others add to an address
    }
    case 'lang': {
      const top = $langs.contains(b);
      switchLang(b.dataset.l);
      if (top) $langs.querySelector(`[data-l="${getLang()}"]`)?.focus({ preventScroll: true });
      return;
    }
    case 'chat': return chat.toggle();
    case 'chat-send': return chat.submit();
    case 'chat-quick': return send({ t: 'chat', text: b.dataset.x });
    case 'voice': return voice.toggle();
    case 'vc-in': return voice.join();
    case 'vc-out': return voice.leave();
    case 'vc-mic': return voice.mic();
    case 'vc-mute': return voice.silence(b.dataset.id);
    case 'guide': import('./guide.js').then((g) => (guideMod = g).openGuide(b.dataset.g)); return;
    case 'feedback': // loaded when it is asked for
      document.body.classList.remove('more-open');
      guideMod?.closeGuide();
      import('./feedback.js').then((f) => f.openFeedback({ GAMES, game: S.route === 'room' ? S.room?.game : '', api: rank.api, toast, esc, name: rank.myName(), version: VERSION }));
      return;
    case 'drop-room': return dropRoom(b.dataset.code);
    case 'leave': return S.eye ? leaveTable() : R.players.length > 1 && isHost() ? leaveTable() : goOut(false);
    case 'swap': return send({ t: 'swap', id: b.dataset.id });
    case 'swap-yes': return send({ t: 'swap', id: b.dataset.id, yes: true });
    case 'swap-no': return send({ t: 'swap', id: b.dataset.id, yes: false });
    case 'kick': return send({ t: 'kick', id: b.dataset.id });
    case 'kick-list': return kickList();
    case 'kick-ask': return kickAsk(b.dataset.id);
    case 'start': return send({ t: 'start' });
    case 'lobby': return send({ t: 'lobby' });
    case 'rules': {
      const go = () => send({ t: 'lobby' });
      if (['over', 'end'].includes(S.view?.phase)) return go();
      return rank.confirm(t`Dừng ván để đổi luật?`, R.solo ? t`Ván đang chơi sẽ bỏ dở. Bạn chọn lại luật rồi bắt đầu ván mới.` : t`Ván đang chơi sẽ bỏ dở và mọi người về phòng chờ.`, t`Dừng ván`, go);
    }
    case 'opt': return send({ t: 'opts', opts: { [b.dataset.k]: Number.isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v } });
    // Ma Sói
    case 'sel': S.ui.sel = S.ui.sel === i ? null : i; return render();
    case 'ready': return act({ k: 'ready' });
    case 'force': return act({ k: 'force' });
    case 'skip': return act({ k: 'skip' });
    case 'ws-pause': return act({ k: 'pause' });
    case 'vote': case 'shoot': return act({ k: a, i: b.dataset.skip ? -1 : S.ui.sel });
    // UNO
    case 'play': {
      const c = S.view.hand[i];
      if (!isMyColorTurn(S.view) || S.ui.cm?.ask || S.view.roul) return;
      if (!S.view.ok[i] && c.c === 'w' && S.view.hand.length === 1 && S.view.o.noWildLast) return toast('Không được kết thúc bằng lá Wild. Hãy rút bài.');
      if (!S.view.ok[i]) {
        const v = S.view;
        if (v.drawn != null) return toast('Chỉ được đánh lá vừa rút, hoặc bỏ lượt.');
        if (v.pending) return toast(t`Bạn phải rút ${v.pending.n} lá hoặc đè bằng lá rút.`);
        return toast(v.top.c === 'w' ? t`Lá này không khớp. Cần màu ${CN[v.color]}.` : t`Lá này không khớp. Cần màu ${CN[v.color]} hoặc ${valName(v.top)}.`);
      }
      S.ui.cm = null;
      return cmPlay(i);
    }
    case 'col': case 'dcol': if (S.ui.cm) S.ui.cm[a] = b.dataset.c; return S.ui.cm && cmPlay(S.ui.cm.i);
    case 'x2yes': case 'x2no': if (S.ui.cm) S.ui.cm.x2 = a === 'x2yes'; return S.ui.cm && cmPlay(S.ui.cm.i);
    case 'tgt': if (S.ui.cm) S.ui.cm.target = i; return S.ui.cm && cmPlay(S.ui.cm.i);
    case 'nocol': S.ui.cm = null; return render();
    case 'rpick': return act({ k: 'pick', col: b.dataset.c });
    case 'coin': return act({ k: 'coin', side: b.dataset.k });
    case 'mercy': return act({ k: 'mercy' });
    case 'draw': case 'pass': case 'say': case 'again': case 'take': case 'challenge': case 'catch': return act({ k: a });
    default: if (R?.game === 'ma-soi') wsClick(a, b, S, { act, send, render });
  }
}
document.addEventListener('click', onClick);
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'watch-on') return send({ t: 'watch', on: t.checked });
  if (t.id === 'reveal') send({ t: 'opts', opts: { reveal: t.checked } });
  if (t.id === 'dayLen') send({ t: 'opts', opts: { dayLen: +t.value } });
  if (['opt-flip', 'opt-nomercy', 'opt-plus', 'opt-chaos'].includes(t.id)) send({ t: 'opts', opts: { flip: t.id === 'opt-flip' && t.checked, nomercy: t.id === 'opt-nomercy' && t.checked, plus: t.id === 'opt-plus' && t.checked, chaos: t.id === 'opt-chaos' && t.checked } });
  else if (t.id?.startsWith('opt-')) send({ t: 'opts', opts: { [t.id.slice(4)]: t.checked } });
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('div[role="button"]')) { e.preventDefault(); return e.target.click(); }
  if (e.key !== 'Enter') return;
  const id = e.target.id;
  if (id === 'code') document.querySelector('[data-a="join"]')?.click();
  else if (id === 'name') document.querySelector('[data-a="enter"]')?.click();
});
reader.init();
initCoinTip();
chat.init({ esc, send });
eyes.init({ S, esc, B, send, confirm: rank.confirm, isHost });
voice.init({ esc, send: (m) => S.ws?.readyState === 1 && S.ws.send(JSON.stringify(m)), toast }); // quiet: a lost line comes back by itself
// Opens a room for this game and returns its code.
function newRoom(game) {
  const code = newCode();
  S.create = game;
  location.hash = 'phong-' + code;
  return code;
}
let wasHere; // the account's name the last time we heard
friends.init({ S, GAMES, esc, toast, render, newRoom });
for (const G of [MT, MM, DM, CO, CH, TP, DV, PA]) G.init({ S, esc, B, act, toast, render, isHost, waitHost, netBadge, tableName });
shop.init({ S, GAMES, esc, B, toast, api: rank.api, me: rank.who, confirm: rank.confirm, top: rank.topButton, render: () => (S.route === 'room' ? render() : keepPlace(render)) });
rank.init({
  // The account's name, as soon as it is known. A room opened from a link may have been waiting for one.
  named(name) {
    S.name = name;
    store.set('name', name);
    if (S.route === 'room' && !solo && !S.ws && !S.room && !S.gone) { connect(S.code, S.create); S.create = null; render(); }
  },
  signed(name) {
    friends.signed(name);
    if (name !== wasHere) shop.forget();
    wasHere = name;
    shop.seasonOver(store);
    shop.paidBack(); // back from paying for VIP
    if (solo && S.room) { // dealt before it was known whose things to put on the table
      S.room.players[0].w = atTable(shop.myWear(), S.room.game);
      render();
    }
  },
  S, GAMES, esc, B, toast, setToken, fmt,
  render: () => (S.route === 'room' ? render() : keepPlace(render)),
  async leave() {
    const code = S.code;
    try { await quitRoom(code); } catch { return toast('Đang mất kết nối, thử lại sau giây lát.'); }
    if (S.code === code && !S.gone && S.ws?.readyState !== 1) location.hash = 'tro-choi'; // otherwise the server says goodbye itself
  },
});
addEventListener('hashchange', route);
addEventListener('resize', () => S.view?.hand && render());
setLang(store.get('lang', 'vi'));
applyLang();
route();
