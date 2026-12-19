// The owner's tools on the page #quan-tri (src/tools.js): everything an account can have, given and taken by a press, for
// trying things out or making up for something that went wrong.
import { t, loc } from './i18n.js';
import { SALE, RANKED, BOARDS, LEVEL, item } from './cosmetics.js';
import { MARKS } from './streak.js';
import { RANKS, RANK, TOP, TITLES } from './season-rules.js';
import { VIP_ITEMS, tierOf, covers } from './vip.js';
import { TAB, sample, nameOf, tableHTML, preview, stills, untilText } from './shop.js';

let X = null; // { C, api, confirm, when, coinsHTML, ladders(): ladder keys, ladderName, season, changed() }
let got = null, k = '', busy = false; // /api/admin/tools of the one on the page; k '' is oneself
let kind = 'frame', game = null, has = ''; // the shelf, the game of it, and '', 'yes' or 'no': only what they have or lack
export const forget = () => { got = null; k = ''; };
export const chosen = () => got?.k;
const draw = () => X.C.S.route === 'admin' && X.C.render();

export async function pick(code = k) {
  k = code;
  busy = true;
  try {
    const x = await X.api('admin/tools?k=' + encodeURIComponent(code));
    if (k === code) got = x;
  } catch (e) {
    X.C.toast(e.msg || t`Có lỗi xảy ra.`);
  }
  busy = false;
  draw();
}
const SHELVES = ['frame', 'name', 'back', 'felt', 'fx', 'hi', 'skin', 'house', 'step', 'title', 'badge'];
const idsOf = (s) => [...SALE.filter((id) => id.startsWith(s + ':')), ...(s === 'fx' ? [...RANKED.map((x) => x.id), ...MARKS.map((x) => `fx:${x.look}`)] : [])];
const won = (s) => got.owned.filter((id) => id.startsWith(s + ':') && item(id)?.season); // presents of the seasons they have
const vipOf = (s) => Object.keys(VIP_ITEMS).filter((id) => id.startsWith(s + ':'));
// What is on the shelf now.
function shown() {
  let ids = [...idsOf(kind), ...won(kind)];
  if (['back', 'skin', 'house'].includes(kind)) ids = ids.filter((id) => item(id).game === game);
  return has ? ids.filter((id) => got.owned.includes(id) === (has === 'yes')) : ids;
}
const DID = loc({ give: 'Trao', take: 'Thu', wear: 'Mặc', streak: 'Chuỗi ngày', elo: 'Elo', day: 'Làm mới hôm nay', leave: 'Mời ra khỏi phòng' });
const did = (x) => (x.what === 'elo' ? x.detail.split(' ').map((s, i) => (i ? s : X.ladderName(s))).join(': ') : x.detail.split(' ').map((s) => (item(s) ? nameOf(item(s)) : s)).join(', '));

export function toolsView(ctx, finder) {
  X = ctx;
  const { C } = X, esc = C.esc, B = (what, label, data = '', cls = 'ghost') => `<button class="${cls}" data-a="rk-tool" data-do="${what}" ${data}>${label}</button>`;
  if (!got) return busy || pick(), `<p class="wait">${t`Đang tải…`}</p>`;
  const now = Date.now(), vip = ['svip', 'vip'].filter((x) => got[x] > now).map((x) => untilText(x, got[x])), games = C.GAMES;
  const option = (v, name, on) => `<option value="${v}" ${on ? 'selected' : ''}>${name}</option>`;
  const ladders = X.ladders(), rated = (l) => got.ratings.find((r) => r.game === l);
  const seat = got.seat && `${games[got.seat.game]?.n || ''} · ${got.seat.code}`;
  const person = `<div class="panel tl-who">${finder}
    <h3>${esc(got.name)}</h3><p class="hint">${[t`Mã ${got.k}`, ...vip].join(' · ')}</p>${tableHTML(got.name, got.wear)}</div>`;
  const account = `<div class="panel tl-acc"><h3>${t`Tài khoản`}</h3>
    <div class="tl-row"><b>${t`Xu`}</b>${X.coinsHTML(got.coins)}<div>${[1000, 10000, 100000].map((n) => B('coins', '+' + new Intl.NumberFormat('vi-VN').format(n), `data-v="${n}"`)).join('')}<input id="tlcoins" inputmode="numeric" maxlength="6" placeholder="500" aria-label="${t`Số xu`}">${B('coins', '+', `data-by="1" aria-label="${t`Cộng xu`}"`)}${B('coins', '−', `data-by="-1" aria-label="${t`Trừ xu`}"`)}</div></div>
    <div class="tl-row"><b>VIP</b><span>${vip.join('<br>') || t`Chưa có`}</span><div>${['vip', 'svip'].map((x) => B('vip', `${x.toUpperCase()} · ${t`${7} ngày`}`, `data-v="${x}" data-n="7"`) + B('vip', `${x.toUpperCase()} · ${t`Vĩnh viễn`}`, `data-v="${x}" data-n="forever"`) + (got[x] > now ? B('vip', t`Bỏ ${x.toUpperCase()}`, `data-v="${x}" data-n="0"`) : '')).join('')}</div></div>
    <div class="tl-row"><b>${t`Chuỗi ngày`}</b><span>${t`${got.streak.n} ngày`}${got.streak.ice ? ` · ${t`có đóng băng`}` : ''}</span><div><input id="tlstreak" inputmode="numeric" maxlength="3" placeholder="${got.streak.n}" aria-label="${t`Số ngày`}">${B('streak', t`Đặt`)}${B('ice', got.streak.ice ? t`Bỏ đóng băng` : t`Cho đóng băng`)}</div><small>${t`Tính đến hôm qua: đặt 2 rồi chơi xong một ván có xu là thành 3 và có quà mốc 3 ngày.`}</small></div>
    <div class="tl-row"><b>Elo</b><span></span><div><select id="tlladder" aria-label="${t`Bảng rank`}">${ladders.map((l) => option(l, `${X.ladderName(l)}: ${rated(l)?.elo ?? '—'}`)).join('')}</select><input id="tlelo" inputmode="numeric" maxlength="4" placeholder="1000" aria-label="Elo">${B('elo', t`Đặt`)}${B('elo0', t`Xóa Elo`)}</div><small>${t`Đổi thật trên bảng xếp hạng và tính vào mùa này. Thử xong nhớ bấm Xóa Elo.`}</small></div>
    <div class="tl-row"><b>${t`Hôm nay`}</b><span>${t`${got.day.games} ván có xu, ${got.day.coins}/${got.day.cap} xu`}</span><div>${B('day', t`Làm mới giới hạn và nhiệm vụ`)}</div></div>
    <div class="tl-row"><b>${t`Phòng`}</b><span>${seat ? esc(seat) : t`Không ở phòng nào`}</span><div>${got.seat ? B('leave', t`Mời ra khỏi phòng`) : ''}${B('again', t`Xem lại`)}</div></div>
    ${got.log.length ? `<details id="tllog" ${opened ? 'open' : ''}><summary>${t`Các lần chỉnh gần đây`}</summary><ul class="rk-hist">${got.log.map((x) => `<li><span><b>${DID[x.what] || ''}</b><small>${esc(did(x))} · ${X.when(x.at)}</small></span></li>`).join('')}</ul></details>` : ''}</div>`;
  const per = ['back', 'skin', 'house'].includes(kind) ? [...new Set(idsOf(kind).map((id) => item(id).game))] : [];
  if (per.length && !per.includes(game)) game = per[0];
  const ids = shown(), tier = tierOf(got, now), can = ids.filter((id) => !got.owned.includes(id)), mine = ids.filter((id) => got.owned.includes(id));
  const tile = (id) => {
    const x = item(id), own = x.vip ? covers(tier, x.tier) : got.owned.includes(id), on = got.wear[x.slot] === id;
    return `<li class="sh-item k-${kind}${x.level ? ` r${x.level}` : ''}${on ? ' on' : own ? ' own' : ''}"><button class="sh-see" data-a="rk-tool" data-do="try" data-id="${id}" aria-label="${t`Xem thử ${nameOf(x)}`}">${sample(x)}</button>${kind === 'hi' ? '' : `<b>${nameOf(x)}</b>`}<div class="sh-do"><small class="sh-mine">${on ? t`Đang dùng` : own ? t`Đã có` : x.vip ? t`Cần ${x.tier.toUpperCase()}` : ''}</small>${own ? B(on ? 'off' : 'on', on ? t`Cởi ra` : t`Mặc`, `data-id="${id}"`) : ''}${x.vip ? '' : own ? B('take', t`Thu`, `data-id="${id}"`) : B('give', t`Trao`, `data-id="${id}"`, 'btn')}</div></li>`;
  };
  const season = Math.max(1, X.season());
  const prize = ['frame', 'title', 'badge'].includes(kind) ? `<div class="tl-prize"><b>${t`Quà mùa`}</b><input id="tlseason" inputmode="numeric" maxlength="4" value="${season}" aria-label="${t`Mùa`}">${kind === 'frame' ? '' : `<select id="tlgame" aria-label="${t`Trò`}">${Object.keys(TITLES).map((g) => option(g, games[g]?.n || g)).join('')}</select>`}<select id="${kind === 'title' ? 'tlplace' : 'tlrank'}" aria-label="${t`Hạng`}">${kind === 'title' ? [1, 2, 3].map((n) => option(n, t`Hạng ${n}`)).join('') : [...RANKS, TOP].map((r) => option(r[1], RANK[r[1]])).join('')}</select>${B('prize', t`Trao`, '', 'btn')}</div>` : '';
  if (kind === 'fx') setTimeout(stills);
  const items = `<div class="panel tl-items"><h3>${t`Đồ của ${esc(got.name)}`}</h3>
    <nav class="rk-tabs small" aria-label="${t`Loại đồ`}">${SHELVES.map((s) => { const all = idsOf(s), n = all.filter((id) => got.owned.includes(id)).length + won(s).length; return `<button data-a="rk-tool" data-do="shelf" data-v="${s}" ${s === kind ? 'aria-current="page"' : ''}>${TAB[s]}${n ? `<i class="tl-n">${n}</i>` : ''}</button>`; }).join('')}</nav>
    ${per.length ? `<nav class="rk-tabs small">${per.map((g) => B('game', games[g]?.n || g, `data-v="${g}" ${g === game ? 'aria-current="page"' : ''}`, '')).join('')}</nav>` : ''}${prize}
    <div class="tl-bulk"><div class="rk-tabs small" role="group" aria-label="${t`Lọc`}">${[['', t`Tất cả`], ['yes', t`Đã có`], ['no', t`Chưa có`]].map(([v, n]) => B('has', n, `data-v="${v}" ${v === has ? 'aria-current="true"' : ''}`, '')).join('')}</div>
     <div>${can.length ? B('all', t`Trao ${can.length} món đang hiện`) : ''}${mine.length ? B('none', t`Thu ${mine.length} món đang hiện`) : ''}${B('every', t`Trao tất cả đồ của shop`)}</div></div>
    <p class="hint">${t`Bấm vào hình để xem thử. Người nhận thấy đồ mới khi tải lại trang.`}${kind === 'fx' ? ' ' + t`Hiệu ứng rank họ đã tự đạt thì thu rồi vẫn tự có lại.` : ''}</p>
    ${ids.length || vipOf(kind).length ? `<ul class="sh-grid">${(has ? [] : vipOf(kind)).map(tile).join('')}${ids.map(tile).join('')}</ul>` : `<p class="hint">${t`Không có món nào.`}</p>`}</div>`;
  return `<div class="tl"><div class="tl-side">${person}${account}</div>${items}</div>`;
}
let opened = false;
// One request, then the page as it is now. b: the button, shut meanwhile so that a second press does not count twice.
async function send(b, body, path = 'admin/tools') {
  if (b) b.disabled = true;
  opened = !!document.getElementById('tllog')?.open;
  try {
    const x = await X.api(path, { k: got.k, ...body });
    if (path === 'admin/tools') got = x;
    else got = await X.api('admin/tools?k=' + got.k);
    X.C.toast(t`Xong.`);
    X.changed(); // perhaps it was the owner's own account
    draw();
  } catch (e) {
    X.C.toast(e.msg || t`Có lỗi xảy ra.`);
    if (b) b.disabled = false;
  }
}
const num = (id, what) => {
  const el = document.getElementById(id), v = el.value.trim();
  if (/^\d+$/.test(v)) return +v;
  X.C.toast(what);
  el.focus();
  return null;
};
export function click(b) {
  const { do: what, v, id, n, by } = b.dataset, x = id && item(id);
  switch (what) {
    case 'pick': return pick(b.dataset.k);
    case 'again': return pick();
    case 'shelf': kind = v; return draw();
    case 'game': game = v; return draw();
    case 'has': has = v; return draw();
    case 'try': return preview(x, b, got.name, got.wear);
    case 'give': case 'take': return send(b, { do: what, items: [id] });
    case 'on': return send(b, { do: 'wear', item: id });
    case 'off': return send(b, { do: 'wear', slot: x.slot, item: null });
    case 'all': return send(b, { do: 'give', items: shown().filter((i) => !got.owned.includes(i)) });
    case 'none': { const items = shown().filter((i) => got.owned.includes(i)); return X.confirm(t`Thu ${items.length} món của ${X.C.esc(got.name)}?`, t`Kể cả món họ đã mua bằng xu. Xu không được trả lại.`, t`Thu`, () => send(null, { do: 'take', items })); }
    case 'every': return X.confirm(t`Trao tất cả đồ của shop cho ${X.C.esc(got.name)}?`, t`Gồm mọi món đang bán, hiệu ứng rank và quà chuỗi ngày. Không gồm đồ VIP và quà mùa.`, t`Trao`, () => send(null, { do: 'give', items: SHELVES.flatMap(idsOf) }));
    case 'prize': {
      const s = num('tlseason', t`Gõ số mùa.`), g = document.getElementById('tlgame')?.value, r = document.querySelector('#tlrank,#tlplace').value;
      return s != null && send(b, { do: 'give', items: [[kind, 's' + s, g, r].filter(Boolean).join(':')] });
    }
    case 'coins': { const c = v ? +v : num('tlcoins', t`Gõ số xu muốn cộng hoặc trừ.`); return c != null && send(b, { add: c * (by || 1) }, 'admin/coins'); }
    case 'vip': return send(b, { tier: v, days: n === 'forever' ? n : +n }, 'admin/vip');
    case 'streak': { const d = num('tlstreak', t`Gõ số ngày.`); return d != null && send(b, { do: 'streak', n: d, ice: got.streak.ice }); }
    case 'ice': return send(b, { do: 'streak', n: got.streak.n, ice: !got.streak.ice });
    case 'elo': { const e = num('tlelo', t`Gõ số Elo.`); return e != null && send(b, { do: 'elo', ladder: document.getElementById('tlladder').value, elo: e }); }
    case 'elo0': { const l = document.getElementById('tlladder').value; return X.confirm(t`Xóa Elo của ${X.C.esc(got.name)}?`, t`${X.ladderName(l)} về lại 1000. Số trận đã đấu vẫn giữ.`, t`Xóa Elo`, () => send(null, { do: 'elo', ladder: l, elo: null })); }
    case 'day': case 'leave': return send(b, { do: what });
  }
}
