// Ma Sói screens that grew with the role pool: lobby role picker, generic night/day action screens,
// private notes and the end banner. app.js calls these from wsOpts/wsView and forwards clicks to wsClick.
import { ROLES, SIDES, NIGHT, BITERS, PRESETS, PICKABLE, maxOf, roleCount, balance, balanceLabel } from './ws-roles.js';
import { icon } from './art.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export const WIN = {
  village: ['Dân làng thắng', 'Mọi mối nguy đã bị diệt trừ.'],
  wolf: ['Phe Ma sói thắng', 'Sói đã áp đảo cả làng.'],
  tanner: ['Gã chán đời thắng', 'Hắn chỉ muốn bị treo cổ, và làng đã chiều hắn.'],
  whitewolf: ['Sói trắng thắng', 'Kẻ phản bầy là người cuối cùng còn đứng.'],
  cult: ['Giáo phái thắng', 'Mọi người còn sống đều đã quy phục Trưởng giáo phái.'],
  lovers: ['Đôi tình nhân thắng', 'Giữa làng hoang chỉ còn lại hai người yêu nhau.'],
  none: ['Hoà, không ai thắng', 'Làng rơi vào bế tắc, không phe nào thắng được.'],
};

/* ---------- Lobby ---------- */
function nightOrder(roles) {
  const on = (r) => roles[r] > 0;
  const steps = NIGHT.filter((s) => (s === 'wolf' ? BITERS.some(on) : s === 'seer' ? on('seer') || on('apprentice') : on(s)));
  const names = steps.map((s) => (s === 'wolf' ? 'Bầy sói' : ROLES[s].n));
  const morning = ['bear', 'insomniac'].filter(on).map((r) => ROLES[r].n);
  return names.join(' → ') + (morning.length ? ` · Sáng ra: ${morning.join(', ')}` : '');
}

function problems(roles, n) {
  const out = [], used = roleCount(roles), biters = BITERS.reduce((a, r) => a + (roles[r] || 0), 0);
  if (used > n) out.push(`Đã chọn ${used} vai nhưng phòng chỉ có ${n} người.`);
  if (!['wolf', 'cub', 'wolfseer'].some((r) => roles[r])) out.push('Cần ít nhất một con sói (Ma sói, Sói con hoặc Sói tiên tri).');
  if (biters * 2 >= n) out.push('Quá nhiều sói so với số người.');
  return out;
}

const sideOpen = { village: true, wolf: true, solo: true };
document.addEventListener('toggle', (e) => {
  const s = e.target.dataset?.side;
  if (s) sideOpen[s] = e.target.open;
}, true);

export function lobbyHTML(R, host) {
  const o = R.opts, roles = o.roles || {}, n = R.players.length, dis = host ? '' : 'disabled';
  const used = roleCount(roles), b = balance(roles, n), pos = Math.max(2, Math.min(98, 50 + b * 2.5));
  const row = (r) => {
    const R0 = ROLES[r], c = roles[r] || 0, many = maxOf(r) > 1 && !R0.pair;
    const ctl = many
      ? `<div class="step"><button data-a="wcnt" data-r="${r}" data-d="-1" ${dis} aria-label="Bớt ${R0.n}">−</button><b>${c}</b><button data-a="wcnt" data-r="${r}" data-d="1" ${dis} aria-label="Thêm ${R0.n}">+</button></div>`
      : `<button class="sw${c ? ' on' : ''}" data-a="wrole" data-r="${r}" role="switch" aria-checked="${!!c}" aria-label="${R0.n}" ${dis}><i></i></button>${R0.pair ? '<span class="x2">×2</span>' : ''}`;
    return `<div class="wr${c ? ' on' : ''}">${icon(r)}<div><b>${R0.n}</b> <span class="ww ${R0.w > 0 ? 'v' : 'w'}">${R0.w > 0 ? '+' : ''}${R0.w}</span>${R0.night ? `<span class="wn">${R0.night}</span>` : ''}<small>${R0.d}</small></div><div class="wc">${ctl}</div></div>`;
  };
  const groups = Object.entries(SIDES).map(([s, S0]) => {
    const list = PICKABLE.filter((r) => ROLES[r].side === s);
    const k = list.reduce((a, r) => a + (roles[r] || 0), 0);
    return `<details class="wside ${s}" data-side="${s}" ${sideOpen[s] ? 'open' : ''}><summary><b>${S0.n}</b><span>${k} vai</span></summary><p class="hint">${S0.d}</p>${list.map(row).join('')}${
      s === 'village' ? `<div class="wr">${icon('villager')}<div><b>${ROLES.villager.n}</b> <span class="ww v">+1</span><small>Tự động lấp các chỗ còn trống.</small></div><div class="wc"><b class="vcount">${Math.max(0, n - used)}</b></div></div>` : ''
    }</details>`;
  });
  const warn = problems(roles, n);
  return `<p class="hint">Bộ vai gợi ý theo số người:</p><div class="seg wpre" role="group" aria-label="Bộ vai gợi ý">${Object.keys(PRESETS).map((k) => `<button data-a="wpreset" data-n="${k}" ${dis}>${k} người</button>`).join('')}</div>
   <div class="bal"><div class="bal-l"><span>Phe sói</span><b>${b > 0 ? '+' : ''}${b} · ${balanceLabel(b)}</b><span>Dân làng</span></div><div class="bal-bar" role="img" aria-label="Cân bằng ${b}: ${balanceLabel(b)}"><i style="left:${pos}%"></i></div>
   <p class="hint">${used} vai đặc biệt + ${Math.max(0, n - used)} dân làng cho ${n} người. Điểm cân bằng là tổng trọng số các vai.</p></div>
   ${warn.map((w) => `<p class="err">${w}</p>`).join('')}
   ${groups.join('')}
   <p class="hint wnight"><b>Thứ tự gọi ban đêm:</b> ${nightOrder(roles) || 'chưa có'}</p>
   <label class="chk"><input type="checkbox" id="reveal" ${o.reveal ? 'checked' : ''} ${dis}> Lật vai người chết</label>
   <label class="field">Thời gian thảo luận ban ngày<select id="dayLen" ${dis}>${[60, 120, 180, 240, 300, 420, 600].map((s) => `<option value="${s}" ${s === o.dayLen ? 'selected' : ''}>${fmt(s)} phút</option>`).join('')}</select></label>`;
}

/* ---------- Action screens ---------- */
function parts(A, v, ui) {
  const sel = ui.wsel || [], tog = ui.wtog || [];
  const btns = A.buttons.map((b) => `<button class="${b.ghost ? 'ghost' : 'btn'}" data-a="wbtn" data-k="${b.k}" ${b.need && sel.length !== b.need ? 'disabled' : ''}>${esc(b.label)}</button>`).join('');
  if (A.result) return { body: `<div class="reveal ${A.result.bad ? 'bad' : 'good'}">${esc(A.result.text)}</div>`, acts: btns };
  const picks = A.pick
    ? `<div class="picks">${v.players.map((p, i) => (!p.alive ? '' : `<button class="pick${sel.includes(i) ? ' on' : ''}" data-a="wsel" data-i="${i}" ${A.pick.ok.includes(i) ? '' : 'disabled'}>${esc(p.name)}${i === v.me ? ' (bạn)' : ''}${A.tags?.[i] ? `<span class="votes">${esc(A.tags[i])}</span>` : ''}</button>`)).join('')}</div>`
    : '';
  const toggles = A.toggles.length ? `<div class="acts" style="margin:0 0 16px">${A.toggles.map((t) => `<button class="toggle${tog.includes(t.k) ? ' on' : ''}" data-a="wtog" data-k="${t.k}">${esc(t.label)}</button>`).join('')}</div>` : '';
  const hint = A.pick && A.pick.n > 1 ? `<p class="hint">Đã chọn ${sel.length}/${A.pick.n}</p>` : '';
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
  return `<details class="notes"${notesOpen ? ' open' : ''}><summary>Điều chỉ bạn biết (${v.notes.length})</summary><ul>${v.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
}
export const revealNotes = (v) => (v.notes?.length ? `<ul class="rnotes">${v.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

export function endTitle(v) {
  const [t, sub] = WIN[v.winner] || WIN.none;
  const who = (v.winners || []).map((i) => esc(v.players[i].name)).join(', ');
  return [t, sub + (who ? ` Người thắng: ${who}.` : '')];
}

/* ---------- Clicks (return true when handled) ---------- */
export function wsClick(a, b, S, { act, send, render }) {
  const v = S.view, R = S.room;
  switch (a) {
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
