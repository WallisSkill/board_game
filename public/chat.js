// Room chat: a button in the header and a panel beside the table (a sheet on phones). It lives outside #app, which
// is redrawn on every move, so half-typed messages stay put. The server decides who may speak and who may read.
import { t, tr, isMsg } from './i18n.js';
import { nameTag } from './wear.js';

const $btn = document.getElementById('chatb'), $box = document.getElementById('chat');
const QUICK = ['👍', '😂', '😱', '🤔', '😭', '🔥'];
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1.6 1.6 0 0 1 1.6 1.6v8.8A1.6 1.6 0 0 1 20 17h-8.5L7 21v-4H4a1.6 1.6 0 0 1-1.6-1.6V6.6A1.6 1.6 0 0 1 4 5z" fill="currentColor"/></svg>';
let C = null; // { esc, send }
let room = null, lines = [], to = 'all', why = null, me = null, open = false, unread = 0, peekTimer;

export function init(ctx) {
  C = ctx;
  $box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggle();
    else if (e.key === 'Enter' && e.target.id === 'chatin' && !e.isComposing) submit();
  });
}

// Called on every redraw with the room on screen, or null when there is none.
export function show(code) {
  if (code === room) return;
  room = code;
  if (!code) {
    Object.assign($box, { hidden: true, innerHTML: '' });
    lines = [];
    open = false;
    unread = 0;
  }
  redraw();
}

export function receive(m, myId) {
  me = myId ?? me;
  const first = m.reset && !lines.length;
  const had = new Set(lines.map((l) => l.n));
  const fresh = m.lines.filter((l) => !had.has(l.n) && l.id !== me);
  lines = (m.reset ? m.lines : [...lines, ...m.lines]).slice(-80);
  const rights = to !== m.to || tr(why) !== tr(m.why);
  to = m.to;
  why = m.why;
  if (!open && !first) {
    unread += fresh.length;
    if (fresh.length) peek(fresh.at(-1));
  }
  drawButton();
  if (!open) return;
  drawLines();
  if (rights) drawForm();
}

export function toggle() {
  open = !open;
  unread = 0;
  redraw();
  if (open && matchMedia('(hover:hover)').matches) document.getElementById('chatin')?.focus(); // no keyboard popping up on phones
  if (!open) $btn.focus();
}

export function submit() {
  const el = document.getElementById('chatin'), text = el?.value.trim();
  if (!text) return;
  C.send({ t: 'chat', text });
  el.value = '';
}

/* ---------- Drawing ---------- */
export function redraw() {
  drawButton();
  document.querySelector('.chatpeek')?.remove();
  $box.hidden = !open;
  document.body.classList.toggle('chatting', open);
  if (!open) return;
  const typed = document.getElementById('chatin')?.value || '';
  $box.setAttribute('aria-label', t`Trò chuyện`);
  $box.innerHTML = `<header><b>${t`Trò chuyện`}</b><button class="ghost" data-a="chat" aria-label="${t`Đóng trò chuyện`}">×</button></header><ol aria-live="polite"></ol><div class="chatform"></div>`;
  drawLines();
  drawForm(typed);
}

function drawButton() {
  $btn.hidden = !room;
  $btn.setAttribute('aria-expanded', open);
  $btn.setAttribute('aria-label', unread ? t`Trò chuyện, ${unread} tin mới` : t`Trò chuyện`);
  $btn.innerHTML = ICON + (unread ? `<i>${unread > 9 ? '9+' : unread}</i>` : '');
}

const badge = (ch) => (ch === 'wolf' ? `<em class="wolf">${t`Bầy sói`}</em>` : ch === 'dead' ? `<em class="dead">${t`Cõi âm`}</em>` : '');
const nameOf = (l) => nameTag(C.esc(isMsg(l.name) ? tr(l.name) : l.name), l.nf); // nf: their name effect (wear.js)
const vip = (l) => (l.vip && !l.nf ? ` class="${l.vip === 2 ? 'svip' : 'vip'}"` : ''); // public/vip.js

function drawLines() {
  const el = $box.querySelector('ol');
  const atEnd = !el.childElementCount || el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  el.innerHTML = lines.length
    ? lines.map((l, i) => {
        const same = lines[i - 1]?.id === l.id && lines[i - 1].ch === l.ch;
        return `<li class="${l.id === me ? 'mine ' : ''}${l.ch}${same ? ' same' : ''}${/^(\p{Extended_Pictographic}|\u200d|\ufe0f|\s){1,6}$/u.test(l.text) ? ' emo' : ''}">${same ? '' : `<small${vip(l)}>${l.id === me ? '' : nameOf(l)}${badge(l.ch)}</small>`}<span>${C.esc(l.text)}</span></li>`;
      }).join('')
    : `<li class="none">${t`Chưa có tin nhắn nào. Mở lời trước đi!`}</li>`;
  if (atEnd || lines.at(-1)?.id === me) el.scrollTop = el.scrollHeight;
}

function drawForm(typed = document.getElementById('chatin')?.value || '') {
  const el = $box.querySelector('.chatform');
  const hadFocus = document.activeElement?.id === 'chatin';
  const hint = to === 'wolf' ? t`Nhắn cho bầy sói…` : to === 'dead' ? t`Nhắn cho những người đã chết…` : t`Nhắn gì đó…`;
  el.className = 'chatform ' + (to || 'off');
  el.innerHTML = to
    ? `<div class="quick">${QUICK.map((x) => `<button data-a="chat-quick" data-x="${x}" aria-label="${x}">${x}</button>`).join('')}</div>
       <div class="say"><input id="chatin" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${hint}" aria-label="${hint}"><button class="btn" data-a="chat-send">${t`Gửi`}</button></div>`
    : `<p>${C.esc(why ? tr(why) : t`Lúc này bạn không nhắn được.`)}</p>`;
  const input = document.getElementById('chatin');
  if (input) {
    input.value = typed;
    if (hadFocus) input.focus();
  }
}

// A new message while the panel is closed shows for a moment under the header.
function peek(l) {
  document.querySelector('.chatpeek')?.remove();
  const el = document.createElement('button');
  el.className = 'chatpeek ' + l.ch;
  el.dataset.a = 'chat';
  el.innerHTML = `<b${vip(l)}>${nameOf(l)}</b> ${C.esc(l.text)}`;
  document.body.append(el);
  clearTimeout(peekTimer);
  peekTimer = setTimeout(() => el.remove(), 4000);
}
