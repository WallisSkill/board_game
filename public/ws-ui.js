// Ma Sói screens that grew with the role pool: lobby role picker, generic night/day action screens,
// private notes and the end banner. app.js calls these from wsOpts/wsView and forwards clicks to wsClick.
import { ROLES, SIDES, KINDS, NIGHT, BITERS, CORE_WOLVES, PACKISH, PRESETS, PICKABLE, maxOf, roleCount, balance, balanceLabel } from './ws-roles.js';
import { icon } from './art.js';
import { t, loc } from './i18n.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export const WIN = loc({
  village: ['Dân làng thắng', 'Mọi mối nguy đã bị diệt trừ.'],
  wolf: ['Phe Ma sói thắng', 'Sói đã áp đảo cả làng.'],
  tanner: ['Kẻ chán đời thắng', 'Hắn chỉ muốn bị treo cổ, và làng đã chiều hắn.'],
  whitewolf: ['Sói trắng thắng', 'Kẻ phản bầy là người cuối cùng còn đứng.'],
  cult: ['Giáo phái thắng', 'Mọi người còn sống đều đã quy phục Trưởng giáo phái.'],
  lovers: ['Đôi tình nhân thắng', 'Giữa làng hoang chỉ còn lại hai người yêu nhau.'],
  ghoul: ['Ma cà rồng thắng', 'Đêm xuống, chẳng còn ai dám ở lại ngôi làng này.'],
  tiger: ['Ông Ba Mươi thắng', 'Cả làng chỉ còn tiếng hổ gầm.'],
  huli: ['Hồ ly thắng', 'Ai cũng tưởng mình đã thắng, trừ con cáo đang mỉm cười.'],
  none: ['Hoà, không ai thắng', 'Làng rơi vào bế tắc, không phe nào thắng được.'],
});

/* ---------- Lobby ---------- */
function nightOrder(roles) {
  const on = (r) => roles[r] > 0;
  const steps = NIGHT.filter((s) => (s === 'wolf' ? BITERS.some(on) : s === 'seer' ? on('seer') || on('apprentice') : on(s)));
  const names = steps.map((s) => (s === 'wolf' ? t('Bầy sói') : ROLES[s].n));
  const morning = ['bear', 'insomniac'].filter(on).map((r) => ROLES[r].n);
  return names.join(' → ') + (morning.length ? ` · ${t`Sáng ra: ${morning.join(', ')}`}` : '');
}

function problems(roles, n) {
  const out = [], used = roleCount(roles), biters = PACKISH.reduce((a, r) => a + (roles[r] || 0), 0);
  if (used > n) out.push(t`Đã chọn ${used} vai nhưng phòng chỉ có ${n} người.`);
  if (!CORE_WOLVES.some((r) => roles[r])) out.push(t('Cần ít nhất một con sói thật sự (không tính Sói trắng, Sói móm, Sói ngủ đông).'));
  if (biters * 2 >= n) out.push(t('Quá nhiều sói và Ma cà rồng so với số người.'));
  return out;
}

const sideOpen = { village: true, wolf: true, solo: true };
// Finding one role among sixty: a search box plus one chip per group. Both survive re-renders, and typing
// only hides rows in place, so the box never loses focus.
const find = { text: '', kind: 'all', more: new Set() };
const plain = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const matches = (r, roles) =>
  (find.kind === 'all' || (find.kind === 'on' ? roles[r] > 0 : ROLES[r].kind === find.kind)) && (!find.text || plain(`${ROLES[r].n} ${ROLES[r].d}`).includes(plain(find.text)));
let lobbyRoles = {};
function applyFind() {
  for (const el of document.querySelectorAll('.wr[data-r]')) el.hidden = !matches(el.dataset.r, lobbyRoles);
  for (const g of document.querySelectorAll('.wside')) g.hidden = !g.querySelector('.wr[data-r]:not([hidden])');
  const none = document.querySelector('.wnone');
  if (none) none.hidden = !!document.querySelector('.wside:not([hidden])');
}
document.addEventListener('focusin', (e) => e.target.id === 'wfind' && e.target.setSelectionRange(999, 999)); // keep typing at the end after a re-render
document.addEventListener('input', (e) => {
  if (e.target.id !== 'wfind') return;
  find.text = e.target.value.trim();
  applyFind();
});
document.addEventListener('toggle', (e) => {
  const s = e.target.dataset?.side;
  if (s) sideOpen[s] = e.target.open;
}, true);

export function lobbyHTML(R, host) {
  const o = R.opts, roles = o.roles || {}, n = R.players.length, dis = host ? '' : 'disabled';
  lobbyRoles = roles;
  const used = roleCount(roles), b = balance(roles, n), pos = Math.max(2, Math.min(98, 50 + b * 2.5));
  const row = (r) => {
    const R0 = ROLES[r], c = roles[r] || 0, many = maxOf(r) > 1 && !R0.pair;
    const ctl = many
      ? `<div class="step"><button data-a="wcnt" data-r="${r}" data-d="-1" ${dis} aria-label="${t`Bớt ${R0.n}`}">−</button><b>${c}</b><button data-a="wcnt" data-r="${r}" data-d="1" ${dis} aria-label="${t`Thêm ${R0.n}`}">+</button></div>`
      : `<button class="sw${c ? ' on' : ''}" data-a="wrole" data-r="${r}" role="switch" aria-checked="${!!c}" aria-label="${R0.n}" ${dis}><i></i></button>${R0.pair ? '<span class="x2">×2</span>' : ''}`;
    return `<div class="wr${c ? ' on' : ''}" data-r="${r}" ${matches(r, roles) ? '' : 'hidden'}>${icon(r)}<button class="wtext${find.more.has(r) ? ' open' : ''}" data-a="wmore" data-r="${r}" aria-label="${R0.n}: ${R0.d}"><span><b>${R0.n}</b> <span class="ww ${R0.w > 0 ? 'v' : 'w'}">${R0.w > 0 ? '+' : ''}${R0.w}</span></span>${R0.night ? `<span class="wn">${R0.night}</span>` : ''}<small>${R0.d}</small></button><div class="wc">${ctl}</div></div>`;
  };
  const groups = Object.entries(SIDES).map(([s, S0]) => {
    const list = PICKABLE.filter((r) => ROLES[r].side === s);
    const k = list.reduce((a, r) => a + (roles[r] || 0), 0);
    return `<details class="wside ${s}" data-side="${s}" ${sideOpen[s] ? 'open' : ''} ${list.some((r) => matches(r, roles)) ? '' : 'hidden'}><summary><b>${S0.n}</b><span>${t`${k} vai`}</span></summary><p class="hint">${S0.d}</p><div class="wrows">${list.map(row).join('')}${
      s === 'village' ? `<div class="wr on">${icon('villager')}<div class="wtext"><span><b>${ROLES.villager.n}</b> <span class="ww v">+1</span></span><small>${t`Tự động lấp các chỗ còn trống.`}</small></div><div class="wc"><b class="vcount">${Math.max(0, n - used)}</b></div></div>` : ''
    }</div></details>`;
  });
  const warn = problems(roles, n);
  return `<p class="hint">${t`Bộ vai gợi ý theo số người:`}</p><div class="seg wpre" role="group" aria-label="${t`Bộ vai gợi ý`}">${Object.keys(PRESETS).map((k) => `<button data-a="wpreset" data-n="${k}" ${dis}>${t`${k} người`}</button>`).join('')}</div>
   <div class="bal"><div class="bal-l"><span>${t`Phe sói`}</span><b>${b > 0 ? '+' : ''}${b} · ${balanceLabel(b)}</b><span>${t`Dân làng##phe`}</span></div><div class="bal-bar" role="img" aria-label="${t`Cân bằng ${b}: ${balanceLabel(b)}`}"><i style="left:${pos}%"></i></div>
   <p class="hint">${t`${used} vai đặc biệt + ${Math.max(0, n - used)} dân làng cho ${n} người. Điểm cân bằng là tổng trọng số các vai.`}</p></div>
   ${warn.map((w) => `<p class="err">${w}</p>`).join('')}
   <label class="field wfind"><span>${t`Tìm trong ${PICKABLE.length} vai. Chạm vào tên vai để đọc đủ mô tả.`}</span><input id="wfind" type="search" autocomplete="off" value="${esc(find.text)}" placeholder="${t`Tên hoặc năng lực`}"></label>
   <div class="wchips" role="group" aria-label="${t`Lọc vai`}">${[['all', t('Tất cả')], ['on', t('Đang bật')], ...Object.entries(KINDS)].map(([k, name]) => `<button class="${find.kind === k ? 'on' : ''}" data-a="wkind" data-k="${k}" aria-pressed="${find.kind === k}">${name}</button>`).join('')}</div>
   ${groups.join('')}
   <p class="hint wnone" ${PICKABLE.some((r) => matches(r, roles)) ? 'hidden' : ''}>${t`Không có vai nào khớp.`}</p>
   <p class="hint wnight"><b>${t`Thứ tự gọi ban đêm:`}</b> ${nightOrder(roles) || t('chưa có')}</p>
   <label class="chk"><input type="checkbox" id="reveal" ${o.reveal ? 'checked' : ''} ${dis}> ${t`Lật vai người chết`}</label>
   <label class="field">${t`Thời gian thảo luận ban ngày`}<select id="dayLen" ${dis}>${[60, 120, 180, 240, 300, 420, 600].map((s) => `<option value="${s}" ${s === o.dayLen ? 'selected' : ''}>${t`${fmt(s)} phút`}</option>`).join('')}</select></label>`;
}

/* ---------- Action screens ---------- */
function parts(A, v, ui) {
  const sel = ui.wsel || [], tog = ui.wtog || [];
  const btns = A.buttons.map((b) => `<button class="${b.ghost ? 'ghost' : 'btn'}" data-a="wbtn" data-k="${b.k}" ${b.need && sel.length !== b.need ? 'disabled' : ''}>${esc(b.label)}</button>`).join('');
  if (A.result) return { body: `<div class="reveal ${A.result.bad ? 'bad' : 'good'}">${esc(A.result.text)}</div>`, acts: btns };
  const picks = A.pick
    ? `<div class="picks">${v.players.map((p, i) => (!p.alive ? '' : `<button class="pick${sel.includes(i) ? ' on' : ''}" data-a="wsel" data-i="${i}" ${A.pick.ok.includes(i) ? '' : 'disabled'}>${esc(p.name)}${i === v.me ? ` (${t`bạn`})` : ''}${A.tags?.[i] ? `<span class="votes">${esc(A.tags[i])}</span>` : ''}</button>`)).join('')}</div>`
    : '';
  const toggles = A.toggles.length ? `<div class="acts" style="margin:0 0 16px">${A.toggles.map((x) => `<button class="toggle${tog.includes(x.k) ? ' on' : ''}" data-a="wtog" data-k="${x.k}">${esc(x.label)}</button>`).join('')}</div>` : '';
  const hint = A.pick && A.pick.n > 1 ? `<p class="hint">${t`Đã chọn ${sel.length}/${A.pick.n}`}</p>` : '';
  return { body: toggles + picks + hint + A.info.map((x) => `<p class="hint">${esc(x)}</p>`).join(''), acts: btns };
}

export function nightScene(v, ui) {
  const A = v.ask, p = parts(A, v, ui);
  return `<div class="scene wask"><h2>${esc(A.title)}</h2><p class="say">${esc(A.say)}</p>${p.body}<div class="acts">${p.acts}</div></div>`;
}

export function dayAskPanel(v, ui) {
  const A = v.dayAsk;
  if (!A) return '';
  const p = parts(A, v, ui);
  return `<div class="dayask"><h3>${esc(A.title)}</h3><p>${esc(A.say)}</p>${p.body}<div class="acts">${p.acts}</div></div>`;
}

let notesOpen = false;
document.addEventListener('toggle', (e) => e.target.classList?.contains('notes') && (notesOpen = e.target.open), true);
export function notesHTML(v) {
  if (!v.notes?.length) return '';
  return `<details class="notes"${notesOpen ? ' open' : ''}><summary>${t`Điều chỉ bạn biết (${v.notes.length})`}</summary><ul>${v.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
}
export const revealNotes = (v) => (v.notes?.length ? `<ul class="rnotes">${v.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

export function endTitle(v) {
  const [title, sub] = WIN[v.winner] || WIN.none;
  const who = (v.winners || []).map((i) => esc(v.players[i].name)).join(', ');
  return [title, who ? `${sub} ${t`Người thắng: ${who}.`}` : sub];
}

/* ---------- Clicks (return true when handled) ---------- */
export function wsClick(a, b, S, { act, send, render }) {
  const v = S.view, R = S.room;
  switch (a) {
    case 'wmore':
      find.more.delete(b.dataset.r) || find.more.add(b.dataset.r);
      b.classList.toggle('open');
      return true;
    case 'wkind':
      find.kind = b.dataset.k;
      render();
      return true;
    case 'wrole':
    case 'wcnt': {
      const r = b.dataset.r, roles = { ...(R.opts.roles || {}) };
      if (a === 'wrole') roles[r] = roles[r] ? 0 : ROLES[r].pair ? 2 : 1;
      else roles[r] = Math.max(0, Math.min(maxOf(r), (roles[r] || 0) + +b.dataset.d));
      send({ t: 'opts', opts: { roles } });
      return true;
    }
    case 'wpreset':
      send({ t: 'opts', opts: { roles: { ...PRESETS[b.dataset.n] } } });
      return true;
    case 'wsel': {
      const A = v.phase === 'night' ? v.ask : v.dayAsk, i = +b.dataset.i;
      if (!A?.pick) return true;
      let sel = S.ui.wsel || [];
      sel = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
      if (sel.length > A.pick.n) sel = sel.slice(-A.pick.n);
      S.ui.wsel = sel;
      if (A.live && sel.length === A.pick.n) act({ k: 'night', i: sel });
      render();
      return true;
    }
    case 'wtog': {
      const k = b.dataset.k;
      S.ui.wtog = (S.ui.wtog || []).includes(k) ? [] : [k];
      render();
      return true;
    }
    case 'wbtn': {
      const k = b.dataset.k;
      act({ k: v.phase === 'night' ? 'night' : 'day', b: k, i: k === 'skip' || k === 'done' ? [] : S.ui.wsel || [], o: S.ui.wtog || [] });
      S.ui.wsel = [];
      S.ui.wtog = [];
      return true;
    }
  }
  return false;
}
