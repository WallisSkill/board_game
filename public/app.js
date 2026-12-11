import { ROLES, SPECIAL, icon, CN, cardHTML, wolfArt, fanArt } from './art.js';
import { miniHTML, deckFaceHTML, valName, toggleNote, modeRules, MODE_NAME, MODE_HINT, modeOf } from './cm-cards.js';

const $app = document.getElementById('app');
const $where = document.getElementById('where');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('bc-' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bc-' + k, JSON.stringify(v)); } catch {} },
};
const GAMES = {
  'ma-soi': { n: 'Ma Sói', art: wolfArt, cls: 'ws', sub: '4–18 người · mỗi người một điện thoại · server làm quản trò' },
  'xep-mau': { n: 'Xếp Màu', art: fanArt, cls: 'cm', sub: 'Bài theo màu hoặc số, rút 2, đảo chiều, đổi màu · chơi cùng bạn bè và máy' },
};

const S = { route: 'home', game: null, code: null, name: store.get('name', ''), ws: null, net: 'off', retry: 0, room: null, view: null, me: null, skew: 0, gone: null, ui: {}, create: null };

/* ---------- Connection ---------- */
function connect(code, game) {
  if (S.ws) { S.ws.onclose = null; try { S.ws.close(); } catch {} }
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${code}${game ? '?game=' + game : ''}`);
  S.ws = ws;
  S.net = 'connecting';
  ws.onopen = () => {
    S.net = 'on';
    S.retry = 0;
    ws.send(JSON.stringify({ t: 'join', name: S.name, token: store.get('tok-' + code, null) }));
  };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === 'hello') store.set('tok-' + code, m.token);
    else if (m.t === 'state') {
      const wasTurn = S.view?.myTurn || isMyColorTurn(S.view);
      if (S.view?.phase !== m.view?.phase || S.view?.step !== m.view?.step) S.ui = {};
      Object.assign(S, { room: m.room, view: m.view, me: m.me, skew: m.now - Date.now() });
      if (!wasTurn && (m.view?.myTurn || isMyColorTurn(m.view))) try { navigator.vibrate?.(150); } catch {}
      render();
    } else if (m.t === 'err') toast(m.msg);
    else if (m.t === 'gone') {
      S.gone = m.msg;
      S.ws = null;
      ws.onclose = null;
      store.set('tok-' + code, null);
      render();
    }
  };
  ws.onclose = () => {
    if (S.ws !== ws) return;
    S.net = 'off';
    render();
    setTimeout(() => S.ws === ws && S.route === 'room' && connect(code), Math.min(8000, 800 * 2 ** S.retry++));
  };
}
const send = (m) => (S.ws?.readyState === 1 ? S.ws.send(JSON.stringify(m)) : toast('Đang mất kết nối, thử lại sau giây lát.'));
const act = (a) => send({ t: 'act', a });
const isMyColorTurn = (v) => v && v.hand && v.phase === 'play' && v.turn === v.me;

let toastTimer;
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3200);
}

/* ---------- Shared bits ---------- */
const B = (a, label, { dis = false, cls = 'btn', data = '' } = {}) => `<button class="${cls}" data-a="${a}" ${data} ${dis ? 'disabled' : ''}>${label}</button>`;
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const isHost = () => S.room && S.me === S.room.host;
const scene = (t, say, body = '', acts = '') => `<div class="scene"><h2>${t}</h2>${say ? `<p class="say">${say}</p>` : ''}${body}<div class="acts">${acts}</div></div>`;
const shell = (cls, inner) => `<section class="band ${cls}">${cls === 'ws' ? '<div class="deco" aria-hidden="true"></div>' : ''}<div class="wrap">${inner}</div></section>`;

/* ---------- Home and landing ---------- */
function homeView() {
  return `<section class="band hero"><div class="wrap"><h1>Bàn chơi</h1><p>Board game chơi online cùng bạn bè. Mỗi người mở trên điện thoại của mình, nhập mã phòng là vào chơi.</p></div></section>
  <section class="band" style="padding-top:0"><div class="wrap"><div class="games">
  ${Object.entries(GAMES).map(([k, g]) => `<a class="game" href="#${k}">${g.art}<div><span style="flex:1 1 220px"><h2>${g.n}</h2><p>${g.sub}</p></span><span class="go">Chơi</span></div></a>`).join('')}
  </div><p class="more">Thêm game mới sẽ xuất hiện ở đây.</p></div></section>`;
}
function landingView(k) {
  const g = GAMES[k];
  return shell(g.cls, `<div class="setup"><h1>${g.n}</h1><p class="lead" style="margin:10px auto 0">${g.sub}</p>
   <div class="panel" style="margin-top:22px;text-align:left">
    <label class="field">Tên của bạn<input id="name" maxlength="20" autocomplete="nickname" value="${esc(S.name)}" placeholder="Ví dụ: Minh"></label>
    <div class="acts" style="justify-content:flex-start">${B('create', 'Tạo phòng mới', { cls: 'btn big' })}</div>
    <hr style="border:0;border-top:1px solid var(--line);margin:20px 0">
    <label class="field">Hoặc nhập mã phòng bạn bè gửi<input id="code" class="code" maxlength="6" autocomplete="off" placeholder="ABCD"></label>
    <div class="acts" style="justify-content:flex-start">${B('join', 'Vào phòng', { cls: 'ghost' })}</div>
   </div></div>`);
}
function needNameView() {
  return shell('ws', `<div class="setup"><h1>Vào phòng ${esc(S.code)}</h1><div class="panel" style="margin-top:20px;text-align:left">
   <label class="field">Tên của bạn<input id="name" maxlength="20" autocomplete="nickname" placeholder="Ví dụ: Minh"></label>
   <div class="acts" style="justify-content:flex-start">${B('enter', 'Vào phòng', { cls: 'btn big' })}</div></div></div>`);
}

/* ---------- Lobby ---------- */
function lobbyView() {
  const R = S.room, host = isHost(), g = GAMES[R.game];
  const players = `<ul class="plist">${R.players.map((p) => `<li><span class="dot${p.online ? '' : ' off'}" title="${p.online ? 'Đang kết nối' : 'Mất kết nối'}"></span><span>${esc(p.name)}</span>${p.id === S.me ? '<span class="tag">Bạn</span>' : ''}${p.id === R.host ? '<span class="tag">Chủ phòng</span>' : ''}${host && p.id !== S.me ? B('kick', 'Mời ra', { cls: 'ghost', data: `data-id="${p.id}"` }) : ''}</li>`).join('')}</ul>`;
  const opts = R.game === 'ma-soi' ? wsOpts(R, host) : cmOpts(R, host);
  return shell(g.cls, `<div class="status"><b>${g.n} · phòng chờ</b>${netBadge()}</div>
   <div class="cols" style="margin-top:0">
    <div class="panel"><h3>Mã phòng</h3><div class="code-big">${esc(R.code)}</div><p class="hint">Gửi mã này cho bạn bè, hoặc gửi đường link.</p>
     <div class="row">${B('copy', 'Chép link mời', { cls: 'ghost' })}${B('leave', 'Rời phòng', { cls: 'ghost' })}</div>
     <h3 style="margin-top:20px">Người chơi · ${R.players.length}</h3>${players}</div>
    <div class="panel"><h3>Luật chơi</h3>${opts}
     <div class="acts">${host ? B('start', 'Bắt đầu ván', { cls: 'btn big' }) : '<p class="hint">Chờ chủ phòng bắt đầu…</p>'}</div></div>
   </div>`);
}
function wsOpts(R, host) {
  const o = R.opts, n = R.players.length, sp = SPECIAL.reduce((a, r) => a + o.counts[r], 0), dis = host ? '' : 'disabled';
  return `${SPECIAL.map((r) => `<div class="rrow">${icon(r)}<div>${ROLES[r].n}<small>${ROLES[r].d}</small></div><div class="step"><button data-a="cnt" data-r="${r}" data-d="-1" ${dis} aria-label="Bớt ${ROLES[r].n}">−</button><b>${o.counts[r]}</b><button data-a="cnt" data-r="${r}" data-d="1" ${dis} aria-label="Thêm ${ROLES[r].n}">+</button></div></div>`).join('')}
   <div class="rrow">${icon('villager')}<div>Dân làng<small>Số người còn lại sau các vai trên.</small></div><div class="step"><b>${Math.max(0, n - sp)}</b></div></div>
   <label class="chk"><input type="checkbox" id="reveal" ${o.reveal ? 'checked' : ''} ${dis}> Lật vai người chết</label>
   <label class="field">Thời gian thảo luận ban ngày<select id="dayLen" ${dis}>${[60, 120, 180, 240, 300, 420, 600].map((s) => `<option value="${s}" ${s === o.dayLen ? 'selected' : ''}>${fmt(s)} phút</option>`).join('')}</select></label>`;
}
function cmOpts(R, host) {
  const o = R.opts, dis = host ? '' : 'disabled';
  const seg = (key, vals, lab) => `<div class="seg" role="group" aria-label="${lab}">${vals.map((k) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${k}</button>`).join('')}</div>`;
  // A mode may force a classic toggle on or off, or change what it covers (see toggleNote).
  const tg = (key, lab, hint) => {
    const m = toggleNote(key, o), on = m?.forced ?? o[key];
    return `<label class="chk"><input type="checkbox" id="opt-${key}" ${on ? 'checked' : ''} ${host && m?.forced == null ? '' : 'disabled'}><span>${lab}<small class="hint" style="display:block">${hint}</small>${m ? `<small class="mode-note">${m.note}</small>` : ''}</span></label>`;
  };
  const mode = modeOf(o);
  return `<p>Số máy chơi cùng</p>${seg('bots', [0, 1, 2, 3, 4, 5], 'Số máy')}<p>Số lá chia mỗi người</p>${seg('hand', [5, 6, 7, 8, 9, 10], 'Số lá')}
   <p>Chế độ chơi <small class="hint">(bật tối đa một chế độ)</small></p>
   ${tg('flip', MODE_NAME.flip, MODE_HINT.flip)}
   ${tg('nomercy', MODE_NAME.nomercy, MODE_HINT.nomercy)}
   <p>Luật thêm${mode ? ` <small class="hint">(với chế độ ${MODE_NAME[mode]})</small>` : ''}</p>
   ${tg('stack', 'Cộng dồn lá rút', 'Bị Rút 2 thì đè Rút 2 hoặc Rút 4, bị Rút 4 thì đè Rút 4. Người cuối cùng rút hết.')}
   ${tg('challenge', 'Thách thức lá Rút 4', 'Nghi người đánh Rút 4 còn bài cùng màu: thắng thì họ rút 4, thua thì bạn rút thêm 2.')}
   ${tg('catchCall', 'Bắt lỗi quên báo', 'Quên hô Báo 1 lá thì người khác được bấm bắt lỗi, phạt rút 2. Tắt thì tự phạt.')}
   <ol class="rules">${modeRules(o).map((r) => `<li>${r}</li>`).join('')}</ol>`;
}
const netBadge = () => `<span class="net">${S.net === 'on' ? 'Đã kết nối' : S.net === 'connecting' ? 'Đang kết nối…' : 'Mất kết nối, đang thử lại…'}</span>`;

/* ---------- Ma Sói ---------- */
const PH = { reveal: 'Nhận vai', night: 'Ban đêm', day: 'Ban ngày', vote: 'Bỏ phiếu', verdict: 'Kết quả', hunter: 'Thợ săn', end: 'Kết thúc' };
function wsView() {
  const v = S.view, P = v.players, me = v.me;
  const nm = (i) => `<b>${esc(P[i].name)}</b>`;
  const sel = S.ui.sel;
  const picks = (show, off = () => false, extra = () => '') => `<div class="picks">${P.map((p, i) => (!p.alive || !show(p, i) ? '' : `<button class="pick${sel === i ? ' on' : ''}" data-a="sel" data-i="${i}" ${off(p, i) ? 'disabled' : ''}>${esc(p.name)}${extra(i)}</button>`)).join('')}</div>`;
  const roster = `<div class="roster">${P.map((p, i) => `<div class="${p.alive ? '' : 'dead'}">${icon(p.role || 'unknown')}<span>${esc(p.name)}${i === me ? ' (bạn)' : ''}<small>${p.role ? ROLES[p.role].n : 'Chưa rõ'}${p.alive ? '' : ' · đã chết'}</small></span></div>`).join('')}</div>`;
  const log = v.log.length ? `<details><summary>Nhật ký ván (${v.log.length})</summary><ol class="log">${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details>` : '';
  const host = isHost();
  const force = (label) => (host ? B('force', label, { cls: 'ghost' }) : '');
  let body = '';

  if (v.phase === 'reveal') {
    const mates = v.role === 'wolf' ? P.filter((p, i) => p.role === 'wolf' && i !== me).map((p) => esc(p.name)) : [];
    const ready = P.filter((p) => p.ready).length;
    body = scene('Vai của bạn', 'Xem kín, đừng để ai nhìn màn hình của bạn.',
      `<div class="rolecard ${v.role === 'wolf' ? 'wolf' : ''}">${icon(v.role)}<h2>${ROLES[v.role].n}</h2><p>${ROLES[v.role].d}</p>${v.role === 'wolf' ? `<p style="margin-top:10px"><b>Đồng bọn:</b> ${mates.join(', ') || 'bạn là sói duy nhất'}</p>` : ''}</div><p class="hint">${ready}/${P.length} người đã sẵn sàng</p>`,
      (P[me].ready ? '<span class="chip">Đã sẵn sàng</span>' : B('ready', 'Tôi đã nhớ vai', { cls: 'btn big' })) + force('Bắt đầu đêm luôn'));
  } else if (v.phase === 'night') {
    if (!v.alive) body = scene(`Đêm thứ ${v.night}`, 'Bạn đã chết. Hãy im lặng theo dõi ván chơi.', roster, force('Bỏ qua bước đang chờ'));
    else if (!v.step) body = `<div class="scene wait"><div class="moon" aria-hidden="true"></div><h2>Đêm thứ ${v.night}</h2><p class="say">Trời tối rồi. Úp điện thoại xuống, nhắm mắt chờ. Máy sẽ rung khi tới lượt bạn.</p><div class="acts">${force('Bỏ qua bước đang chờ')}</div></div>`;
    else if (v.step === 'guard') body = scene('Bảo vệ', 'Chọn một người để bảo vệ đêm nay.', picks(() => true, (p, i) => i === v.lastGuard) + (v.lastGuard != null ? '<p class="hint">Người bị gạch đã được bảo vệ đêm trước.</p>' : ''), B('guard', 'Bảo vệ người này', { dis: sel == null }));
    else if (v.step === 'wolf') {
      const votes = {};
      for (const [w, t] of Object.entries(v.wolfVotes || {})) (votes[t] ||= []).push(P[w].name);
      body = scene('Ma sói', 'Cả bầy phải chọn cùng một người. Chạm vào tên để bỏ phiếu cắn.', picks((p) => p.role !== 'wolf', () => false, (i) => (votes[i] ? `<span class="votes">${votes[i].map(esc).join(', ')}</span>` : '')), '');
    } else if (v.step === 'seer') {
      body = v.seen
        ? scene('Tiên tri', 'Kết quả chỉ mình bạn thấy:', `<div class="reveal ${v.seen.wolf ? 'bad' : 'good'}">${esc(P[v.seen.i].name)} ${v.seen.wolf ? 'LÀ MA SÓI' : 'không phải sói'}</div>`, B('seerDone', 'Xong'))
        : scene('Tiên tri', 'Chọn một người để soi.', picks((p, i) => i !== me), B('seer', 'Soi người này', { dis: sel == null }));
    } else if (v.step === 'witch') {
      const po = v.potions, vic = v.victim;
      const heal = po.heal && vic != null ? `<button class="toggle${S.ui.save ? ' on' : ''}" data-a="save">${S.ui.save ? 'Sẽ cứu' : 'Dùng bình cứu cho'} ${esc(P[vic].name)}</button>` : `<p class="hint">${po.heal ? 'Đêm nay không ai bị cắn.' : 'Bình cứu đã dùng.'}</p>`;
      const kill = po.kill ? `<p class="hint" style="margin-top:20px">Bình độc: chạm một người để đầu độc, chạm lại để bỏ chọn.</p>${picks(() => true)}` : '<p class="hint">Bình độc đã dùng.</p>';
      body = scene('Phù thủy', `Đêm nay sói cắn ${vic != null ? nm(vic) : 'không ai'}.`, heal + kill, B('witch', 'Xong'));
    }
  } else if (v.phase === 'day') {
    body = scene(`Ngày thứ ${v.night}`, esc(v.news), `<div class="timer" id="tm"></div>${host ? `<div class="acts" style="margin-top:4px">${B('time', '−30 giây', { cls: 'ghost', data: 'data-d="-1"' })}${B('time', '+30 giây', { cls: 'ghost', data: 'data-d="1"' })}</div>` : ''}<p class="hint">Hết giờ sẽ tự chuyển sang bỏ phiếu.</p>${roster}${log}`, force('Bỏ phiếu ngay'));
  } else if (v.phase === 'vote') {
    const mine = v.myVote;
    body = v.alive && mine === undefined
      ? scene('Bỏ phiếu', 'Chọn người bạn nghi là sói. Ai nhiều phiếu nhất sẽ bị treo cổ; hoà thì không ai.', picks((p, i) => i !== me), B('vote', 'Bỏ phiếu', { dis: sel == null }) + B('vote', 'Bỏ qua', { cls: 'ghost', data: 'data-skip="1"' }))
      : scene('Bỏ phiếu', v.alive ? `Bạn đã bỏ phiếu ${mine === -1 ? 'trắng' : 'cho ' + nm(mine)}. Chờ mọi người…` : 'Người chết không bỏ phiếu.', `<p class="hint">${v.voted}/${v.voters} người đã bỏ phiếu</p>`, force('Chốt phiếu'));
  } else if (v.phase === 'hunter') {
    body = v.myTurn
      ? scene('Thợ săn', 'Bạn đã chết. Chọn một người để bắn theo.', picks((p, i) => i !== me), B('shoot', 'Bắn', { dis: sel == null }) + B('shoot', 'Không bắn', { cls: 'ghost', data: 'data-skip="1"' }))
      : scene('Thợ săn', `${nm(v.hunter)} là Thợ săn và đang ngắm bắn…`, '', force('Bỏ qua'));
  } else if (v.phase === 'verdict') {
    const vl = (v.lastVotes || []).map(([a, b]) => `<li>${esc(P[a].name)} → ${b === -1 ? 'bỏ trắng' : esc(P[b].name)}</li>`).join('');
    body = scene('Kết quả', esc(v.news), (vl ? `<ul class="vlist">${vl}</ul>` : '') + log, host ? B('force', 'Đi ngủ', { cls: 'btn big' }) : '<p class="hint">Chờ chủ phòng cho cả làng đi ngủ…</p>');
  } else if (v.phase === 'end') {
    body = scene(v.winner === 'wolf' ? 'Phe Ma sói thắng' : 'Dân làng thắng', v.winner === 'wolf' ? 'Sói đã áp đảo cả làng.' : 'Mọi con sói đã bị tiêu diệt.', roster + log, host ? B('lobby', 'Về phòng chờ, chơi ván mới', { cls: 'btn big' }) : '<p class="hint">Chờ chủ phòng mở ván mới…</p>');
  }
  const myRole = v.role ? `<span class="me-role">${icon(v.role)}${ROLES[v.role].n}${v.alive ? '' : ' · đã chết'}</span>` : '';
  return shell('ws', `<div class="status"><b>${PH[v.phase]}</b>${myRole}<span>Còn ${P.filter((p) => p.alive).length}/${P.length} người</span>${netBadge()}</div>${body}`);
}

/* ---------- Xếp Màu ---------- */
const AVA = ['#f2b705', '#ff7a59', '#8fb3ff', '#5ad19a', '#e78fd1', '#ffd166', '#c9cfee', '#ff9a7a', '#9fe0ff', '#d0b3ff'];
function cmView() {
  const v = S.view, me = v.me, myTurn = isMyColorTurn(v) && S.ui.pick == null && S.ui.swap == null, n = v.ps.length;
  const order = Array.from({ length: n - 1 }, (_, k) => (me + 1 + k) % n);
  const dark = v.side === 'D', dk = dark ? ' dk' : '';
  const opps = order.map((i) => { const p = v.ps[i]; return `<div class="opp${v.turn === i && v.phase === 'play' ? ' turn' : ''}${p.out ? ' out' : ''}${p.back ? ' flipped' : ''}"><span class="ava" style="background:${AVA[i % AVA.length]}">${esc(p.name[0])}</span><span><b>${esc(p.name)}</b>${p.bot ? ' <small>(máy)</small>' : ''}${p.out ? '<span class="ko">Bị loại</span>' : ''}<br>${p.back ? `<span class="backs" aria-label="Mặt sau bài của ${esc(p.name)}">${p.back.map((f) => miniHTML(f, !dark)).join('')}</span>` : `<span class="fan">${'<i></i>'.repeat(Math.min(p.n, 9))}</span>`}</span><span class="cnt${v.limit && p.n >= v.limit - 5 ? ' hot' : ''}">${p.out ? '' : `${p.n}${v.limit ? '/' + v.limit : ''} lá`}${v.vuln === i ? ' · quên báo!' : p.n === 1 ? ' · báo!' : ''}</span></div>`; }).join('');
  const h = v.hand.length, mid = (h - 1) / 2, cw = Math.max(76, Math.min(104, innerWidth * 0.14)), room = Math.min(innerWidth, 1100) - 32;
  const stepX = h > 1 ? Math.min(cw * 0.62, (room - cw) / (h - 1)) : cw, ov = Math.max(0, cw - stepX), spread = Math.min(5, 44 / Math.max(h, 1));
  const hand = v.hand.map((c, i) => { const d = i - mid; return cardHTML(c, `data-a="play" data-i="${i}" ${myTurn ? '' : 'disabled'} style="--a:${(d * spread).toFixed(1)}deg;--dy:${(Math.abs(d) ** 2 * spread * 0.35).toFixed(1)}px;--ov:${ov.toFixed(1)}px"`, (myTurn ? (v.ok[i] ? 'ok' : 'no') : '') + dk); }).join('');
  const mode = modeOf(v.o), meOut = v.ps[me]?.out;
  let nx = (me + v.dir + n) % n;
  for (let k = 0; k < n && v.ps[nx]?.out; k++) nx = (nx + v.dir + n) % n; // skip knocked-out seats
  const nextName = v.ps[nx]?.name;
  const host = isHost();
  return `<section class="band cm playing${dark ? ' night' : ''}"><div class="wrap">
   <div class="status"><b>Xếp Màu · phòng ${esc(S.room.code)}</b>${mode ? `<span class="chip">${MODE_NAME[mode]}</span>` : ''}${v.o.flip ? `<span class="chip side">${dark ? 'Mặt Đêm' : 'Mặt Ngày'}</span>` : ''}${v.limit ? `<span class="chip${v.hand.length >= v.limit - 5 ? ' hot' : ''}">Bạn ${v.hand.length}/${v.limit} lá</span>` : ''}${netBadge()}</div>
   <div class="opps">${opps}</div>
   <div class="center">
    <button class="deck" data-a="draw" ${myTurn && v.drawn == null ? '' : 'disabled'}>${v.deckBack ? deckFaceHTML(v.deckBack, !dark) : '<span class="back"><span>Rút</span></span>'}${v.deck} lá${v.deckBack ? '<span class="peek">Rút · thấy mặt sau</span>' : ''}</button>
    <div class="now">${cardHTML(v.top, 'tabindex="-1" aria-disabled="true"', 'lg' + dk)}<span class="chip"><i style="background:var(--${v.color})"></i>Màu ${CN[v.color]}</span>${n > 2 ? `<span>Sau bạn: ${esc(nextName)}</span>` : ''}</div>
   </div>
   <p class="msg" aria-live="polite">${esc(v.msg)} ${v.phase === 'play' ? (v.turn === me ? '<span class="mehint">Đến lượt bạn.</span>' : `Lượt của ${esc(v.ps[v.turn].name)}…`) : ''}</p>
   ${meOut && v.phase === 'play' ? `<div class="outme">Bạn ôm từ ${v.limit} lá nên đã bị loại. Ở lại xem ván kết thúc nhé.</div>` : ''}
   ${myTurn && v.pending ? `<div class="pending"><b>Bạn bị phạt rút ${v.pending.n} lá.</b> ${v.rules?.stack ?? v.o.stack ? 'Đè bằng lá rút đang sáng, hoặc:' : ''}<div class="ctl">${B('take', `Rút ${v.pending.n} lá`, { cls: 'btn' })}${v.pending.canChallenge ? B('challenge', `Thách thức ${esc(v.ps[v.pending.by].name)}`, { cls: 'btn say1' }) : ''}</div></div>` : ''}
   <div class="ctl">${v.vuln === me ? B('say', 'Báo 1 lá!', { cls: 'btn say1 pulse' }) : ''}${v.vuln != null && v.vuln !== me ? B('catch', `Bắt lỗi ${esc(v.ps[v.vuln].name)} quên báo!`, { cls: 'btn pulse' }) : ''}${myTurn && h === 2 && !v.said && !v.pending ? B('say', 'Báo 1 lá', { cls: 'btn say1' }) : ''}${v.said && myTurn ? '<span class="chip">Đã báo</span>' : ''}${myTurn && v.drawn != null ? B('pass', 'Bỏ lượt', { cls: 'ghost' }) : ''}${host ? B('lobby', 'Về phòng chờ', { cls: 'ghost' }) : ''}</div>
  </div>
  <div class="hand" aria-label="Bài của bạn">${hand}</div>
  ${S.ui.pick != null ? `<div class="shade"><div class="dlg" role="dialog" aria-label="Chọn màu"><h2>Chọn màu mới</h2><div class="cols4">${(v.cols || 'rygb').split('').map((c) => `<button data-a="col" data-c="${c}" style="background:var(--${c})">${CN[c]}</button>`).join('')}</div><button class="ghost" style="margin-top:14px" data-a="nocol">Đánh lá khác</button></div></div>` : ''}
  ${S.ui.swap != null ? `<div class="shade"><div class="dlg" role="dialog" aria-label="Chọn người đổi bài"><h2>Đổi bài với ai?</h2><p class="hint">Lá 7: bạn đổi cả tay bài với người được chọn.</p><div class="targets">${v.ps.map((p, i) => (i === me || p.out ? '' : `<button data-a="tgt" data-i="${i}"><span>${esc(p.name)}</span><span>${p.n} lá</span></button>`)).join('')}</div><button class="ghost" style="margin-top:14px" data-a="nocol">Đánh lá khác</button></div></div>` : ''}
  ${v.phase === 'over' ? `<div class="shade"><div class="dlg" role="dialog" aria-label="Kết thúc ván"><h2>${v.winner === me ? 'Bạn thắng!' : esc(v.ps[v.winner].name) + ' thắng ván này'}</h2><p>${esc(v.msg)}</p><div class="acts">${host ? B('again', 'Ván mới', { cls: 'btn big' }) + B('lobby', 'Về phòng chờ', { cls: 'ghost' }) : '<p class="hint">Chờ chủ phòng mở ván mới…</p>'}</div></div></div>` : ''}
  </section>`;
}

/* ---------- Render and routing ---------- */
function render() {
  const ae = document.activeElement, fid = ae?.id;
  let html;
  if (S.route === 'home') html = homeView();
  else if (S.route === 'landing') html = landingView(S.game);
  else if (S.gone) html = shell('ws', scene('Không vào được phòng', esc(S.gone), '', '<a class="btn" href="#" style="text-decoration:none">Về trang chủ</a>'));
  else if (!S.name) html = needNameView();
  else if (!S.room) html = shell('ws', `<p class="wait">Đang vào phòng ${esc(S.code)}…</p>`);
  else if (!S.view) html = lobbyView();
  else html = S.room.game === 'ma-soi' ? wsView() : cmView();
  $app.innerHTML = html;
  $where.textContent = S.room && S.route === 'room' ? '· ' + GAMES[S.room.game].n : S.game ? '· ' + GAMES[S.game].n : '';
  if (fid) document.getElementById(fid)?.focus?.();
  tickTimer();
}
function route() {
  const h = location.hash.slice(1);
  const m = h.match(/^phong-([A-Z0-9]{4,8})$/i);
  if (m) {
    const code = m[1].toUpperCase();
    if (S.route !== 'room' || S.code !== code) {
      Object.assign(S, { route: 'room', code, room: null, view: null, gone: null, game: null, ui: {} });
      if (S.name) connect(code, S.create), (S.create = null);
    }
  } else {
    if (S.ws) { S.ws.onclose = null; S.ws.close(); S.ws = null; }
    Object.assign(S, { route: GAMES[h] ? 'landing' : 'home', game: GAMES[h] ? h : null, room: null, view: null, code: null });
  }
  scrollTo(0, 0);
  render();
}
function tickTimer() {
  const el = document.getElementById('tm');
  if (!el || !S.view?.dayEnd) return;
  const left = Math.max(0, Math.round((S.view.dayEnd - (Date.now() + S.skew)) / 1000));
  el.textContent = fmt(left);
  el.classList.toggle('low', left <= 30);
}
setInterval(tickTimer, 500);

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
function saveName() {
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
  switch (a) {
    case 'create': if (saveName()) { S.create = S.game; location.hash = 'phong-' + newCode(); } return;
    case 'join': {
      const c = document.getElementById('code').value.trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(c)) return toast('Mã phòng gồm 4 ký tự.');
      if (saveName()) location.hash = 'phong-' + c;
      return;
    }
    case 'enter': if (saveName()) { connect(S.code); render(); } return;
    case 'copy': {
      const url = location.href.split('#')[0] + '#phong-' + R.code;
      navigator.clipboard?.writeText(url).then(() => toast('Đã chép link mời.'), () => toast(url));
      return;
    }
    case 'leave': send({ t: 'leave' }); location.hash = ''; return;
    case 'kick': return send({ t: 'kick', id: b.dataset.id });
    case 'start': return send({ t: 'start' });
    case 'lobby': return send({ t: 'lobby' });
    case 'cnt': { const c = { ...R.opts.counts }; c[b.dataset.r] += +b.dataset.d; return send({ t: 'opts', opts: { counts: c } }); }
    case 'opt': return send({ t: 'opts', opts: { [b.dataset.k]: +b.dataset.v } });
    // Ma Sói
    case 'sel': S.ui.sel = S.ui.sel === i ? null : i; if (S.view.step === 'wolf') act({ k: 'wolf', i }); return render();
    case 'ready': return act({ k: 'ready' });
    case 'force': return act({ k: 'force' });
    case 'time': return act({ k: 'time', d: +b.dataset.d });
    case 'guard': case 'seer': return act({ k: a, i: S.ui.sel });
    case 'seerDone': return act({ k: 'seerDone' });
    case 'save': S.ui.save = !S.ui.save; return render();
    case 'witch': return act({ k: 'witch', save: !!S.ui.save, i: S.ui.sel ?? null });
    case 'vote': case 'shoot': return act({ k: a, i: b.dataset.skip ? -1 : S.ui.sel });
    // Xếp Màu
    case 'play': {
      const c = S.view.hand[i];
      if (!S.view.ok[i]) return toast(S.view.drawn != null ? 'Chỉ được đánh lá vừa rút, hoặc bỏ lượt.' : S.view.pending ? `Bạn phải rút ${S.view.pending.n} lá hoặc đè bằng lá rút.` : `Lá này không khớp. Cần màu ${CN[S.view.color]}${S.view.top.c === 'w' ? '' : ' hoặc ' + valName(S.view.top)}.`);
      if (c.c === 'w') { S.ui.pick = i; return render(); }
      // Lá 7 in "Không khoan nhượng": pick who to swap hands with (unless it is the last card or only one opponent is left).
      if (S.view.rules?.sevenZero && c.v === '7' && S.view.hand.length > 1 && S.view.ps.filter((p, j) => j !== S.view.me && !p.out).length > 1) { S.ui.swap = i; return render(); }
      return act({ k: 'play', i });
    }
    case 'col': { const i2 = S.ui.pick; S.ui.pick = null; render(); return act({ k: 'play', i: i2, col: b.dataset.c }); }
    case 'nocol': S.ui.pick = null; S.ui.swap = null; return render();
    case 'tgt': { const i2 = S.ui.swap; S.ui.swap = null; render(); return act({ k: 'play', i: i2, target: i }); }
    case 'draw': case 'pass': case 'say': case 'again': case 'take': case 'challenge': case 'catch': return act({ k: a });
  }
}
document.addEventListener('click', onClick);
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'reveal') send({ t: 'opts', opts: { reveal: t.checked } });
  if (t.id === 'dayLen') send({ t: 'opts', opts: { dayLen: +t.value } });
  if (t.id === 'opt-flip' || t.id === 'opt-nomercy') send({ t: 'opts', opts: { flip: t.id === 'opt-flip' && t.checked, nomercy: t.id === 'opt-nomercy' && t.checked } });
  else if (t.id?.startsWith('opt-')) send({ t: 'opts', opts: { [t.id.slice(4)]: t.checked } });
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const id = e.target.id;
  if (id === 'code') document.querySelector('[data-a="join"]')?.click();
  else if (id === 'name') document.querySelector('[data-a="create"],[data-a="enter"]')?.click();
});
addEventListener('hashchange', route);
addEventListener('resize', () => S.view?.hand && render());
route();
