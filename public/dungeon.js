// Dungeon Mayhem client: lobby options, choosing a hero, the table and its clicks. app.js passes its helpers in init().
// Pictures live in dungeon-art.js, words about cards in dungeon-text.js, moving effects in dungeon-fx.js.
import { around, seatVars, layHand, moreBtn, moreBox } from './seats.js';
import { CHARS, CH, defOf } from './dungeon-cards.js';
import { cardFace, medal, heroPic, runes, sym } from './dungeon-art.js';
import { explain } from './dungeon-text.js';
import { playFx } from './dungeon-fx.js';
import { capHot, capWarn } from './cap.js';
import { turnOrder } from './turns.js';
import { explain as tell, holdHint } from './reader.js';
import { t, loc, getLang } from './i18n.js';
import { CLASS, NAME } from './lang/vi-dungeon.js';

let C = null; // { S, esc, B, act, toast, render, isHost, netBadge }

export function init(ctx) {
  C = ctx;
  const css = new URL('./dungeon.css', import.meta.url).href; // the same version as this file
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
  setInterval(clocks, 250);
  const at = watchTips();
  setInterval(() => tipKey && mouse && at(), 250); // the card may be gone, or a new one lies under the pointer
}

export const meta = loc({ n: 'Loạn Chiến Hầm Ngục', cls: 'dm', sub: '2–6 người · mỗi người một tướng, một bộ 28 thẻ, người cuối cùng còn đứng thắng · chơi cùng bạn bè và máy' }, ['n', 'sub']);
const LEVEL = loc({ 1: 'Dễ', 2: 'Vừa', 3: 'Khó' });

/* ---------- Lobby ---------- */
export const PACKS = loc([
  { k: 'bg', n: 'Battle for Baldur’s Gate', d: 'Thêm Minsc & Boo và Jaheira.' },
  { k: 'mm', n: 'Monster Madness', d: 'Thêm sáu quái vật: rồng, cú gấu, quái bạch tuộc, khối nhờn, mắt quỷ và rương giả.' },
], ['d']);
// The game in a few sentences; the ranked page shows them as well (rank-rules.js).
export const rules = () => [
  t`Vào bàn, mỗi người chọn một tướng. Ai cũng có 10 máu và 3 thẻ trên tay.`,
  t`Tới lượt: rút 1 thẻ rồi chơi 1 thẻ. Mỗi tia chớp trên thẻ cho chơi thêm 1 thẻ nữa.`,
  t`Thẻ có khiên đứng lại trước mặt và đỡ đòn thay bạn tới khi vỡ.`,
  t`Hết thẻ trên tay thì rút ngay 2 thẻ. Về 0 máu là bị loại, người cuối cùng còn đứng thắng.`,
];
export function opts(R, host) {
  const o = R.opts, dis = host ? '' : 'disabled';
  const seg = (key, vals, lab) => `<div class="seg" role="group" aria-label="${lab}">${vals.map(([k, n]) => `<button class="${k === o[key] ? 'on' : ''}" data-a="opt" data-k="${key}" data-v="${k}" ${dis}>${n}</button>`).join('')}</div>`;
  const tg = (k, n, d) => `<label class="chk"><input type="checkbox" id="opt-${k}" ${o[k] ? 'checked' : ''} ${dis}><span><b>${n}</b><small class="hint" style="display:block">${d}</small></span></label>`;
  const bots = Math.max(0, o.seats - R.players.length);
  return `<p>${t`Số tướng trong hầm`}</p>${seg('seats', [2, 3, 4, 5, 6].map((k) => [k, k]), t('Số tướng trong hầm'))}
   <p class="hint">${bots ? t`Máy sẽ ngồi vào ${bots} ghế trống.` : t('Đủ người, không cần máy.')}</p>
   ${bots ? `<p>${t`Máy chơi giỏi cỡ nào`}</p>${seg('level', [1, 2, 3].map((k) => [k, LEVEL[k]]), t('Máy chơi giỏi cỡ nào'))}` : ''}
   <h3 style="margin-top:18px">${t`Bản mở rộng`}</h3>
   ${PACKS.map((x) => tg(x.k, x.n, x.d)).join('')}
   <h3 style="margin-top:18px">${t`Luật thêm`}</h3>
   ${tg('cap', t('Tối đa 40 vòng'), t('Hết vòng 40 thì ai có máu + khiên nhiều nhất thắng. Tắt thì đánh tới khi còn một người, lâu nhất 200 vòng.'))}
   ${tg('zoi', t('Vùng ảnh hưởng'), t('Bàn 5–6 người: chỉ đánh được người ngồi sát hai bên, trừ đòn đánh cả bàn.'))}
   ${tg('ghosts', t('Hồn ma báo hận'), t('Bị loại rồi vẫn gây 1 sát thương mỗi lượt, nhưng không kết liễu được ai.'))}
   <ol class="rules">${rules().map((x) => `<li>${x}</li>`).join('')}</ol>`;
}

/* ---------- Helpers ---------- */
const nameOf = (v, i) => `<b>${C.esc(v.ps[i]?.name ?? '')}</b>`;
const left = (until) => Math.max(0, until - (Date.now() + C.S.skew));
const bar = (v) => `<div class="dm-bar" style="--t:${v.total}ms;--gone:${Math.min(0, left(v.until) - v.total)}ms"><i></i><span data-dmt="${v.until}">${Math.ceil(left(v.until) / 1000)}</span></div>`;
function clocks() {
  for (const el of document.querySelectorAll('[data-dmt]')) {
    const ms = left(+el.dataset.dmt);
    el.textContent = el.dataset.late && ms > +el.dataset.late ? '' : Math.ceil(ms / 1000);
  }
}
const lines = (c) => `<ul class="dm-lines">${explain(defOf(c).fx).map(([ic, cls, text]) => `<li>${sym(ic, cls)}<span>${text}</span></li>`).join('')}</ul>`;
// Names and classes are printed in English; a page in Vietnamese says what they mean.
const meaning = (name) => (getLang() === 'vi' && NAME[name] ? `<em class="dm-vn">${NAME[name]}</em>` : '');
const kls = (H) => (getLang() === 'vi' ? CLASS[H.kls] : H.kls);
const ui = () => (C.S.ui.dm ||= {});
const shut = (a) => `<button class="dm-x" data-a="${a}" aria-label="${t`Đóng`}">×</button>`;

/* ---------- Reading a card, a hero, what is going on with somebody (reader.js) ---------- */
const ABOUT = {
  card: (k) => {
    const [cid, id] = k.split('/'), d = CH[cid]?.deck.find((x) => x.id === id);
    return d && { pic: cardFace({ cid, id }, '', '', 'span'), name: d.name, sub: [getLang() === 'vi' && NAME[d.name], CH[cid].name].filter(Boolean).join(' · '), text: lines({ cid, id }) };
  },
  hero: (cid) => CH[cid] && { pic: `<span class="round">${heroPic(cid)}</span>`, name: CH[cid].name, sub: kls(CH[cid]), text: CH[cid].note },
  seat: (j) => {
    const v = C.S.view, p = v?.ps?.[j];
    if (!p?.cid || v.phase === 'pick') return null;
    const now = states(p).map(([, x]) => x);
    return [
      { ...ABOUT.hero(p.cid), name: C.esc(p.name), sub: p.alive ? t`${p.hp} máu · ${p.n} thẻ trên tay` : t`Đã gục`, text: `<p><b>${CH[p.cid].name}</b>: ${CH[p.cid].note}</p>${now.map((x) => `<p>${x}.</p>`).join('')}` },
      ...p.wards.map((w) => ({ ...ABOUT.card(`${w.cid}/${w.id}`), sub: t`Khiên: còn ${w.max - w.dmg} trên ${w.max}` })),
    ];
  },
};
tell('dm', (kind, k) => ABOUT[kind]?.(k));

/* ---------- Choosing a hero ---------- */
const STATS = loc({ dmg: 'Sát thương', ward: 'Khiên', heal: 'Hồi máu', bolt: 'Thêm lượt', draw: 'Rút thẻ' });
const SIGN = { dmg: ['sword', 's-dmg'], ward: ['shield', 's-ward'], heal: ['heart', 's-heal'], bolt: ['bolt', 's-bolt'], draw: ['deck', 's-draw'] };
function power(cid) {
  const s = { dmg: 0, ward: 0, heal: 0, bolt: 0, draw: 0 };
  for (const { n, fx } of CH[cid].deck) {
    s.dmg += n * ((fx.dmg || 0) + (fx.dmgEach || 0) + (fx.dmgAll || 0) + (fx.dmgBare || 0));
    for (const k of ['ward', 'heal', 'bolt', 'draw']) s[k] += n * (fx[k] || 0);
  }
  return s;
}
const MOST = {};
for (const c of CHARS) for (const [k, n] of Object.entries(power(c.id))) MOST[k] = Math.max(MOST[k] || 0, n);

function pickView(v) {
  const { S, esc, B, netBadge } = C, U = ui(), P = v.ps[v.me];
  const taken = (cid) => v.ps.findIndex((p) => p.cid === cid);
  const look = CH[U.look] && [...v.pool, ...v.ban].includes(U.look) ? U.look : P?.cid || v.pool.find((c) => taken(c) < 0) || v.pool[0];
  const H = CH[look], s = power(look), by = taken(look);
  const banned = v.ban.includes(look);
  const hall = [...v.pool, ...v.ban].map((cid) => {
    const i = taken(cid), mine = i === v.me && i >= 0, ban = v.ban.includes(cid);
    return `<button class="dm-hero${cid === look ? ' on' : ''}${mine ? ' mine' : i >= 0 || ban ? ' gone' : ''}" style="--hc:${CH[cid].hue}" data-a="dm-look" data-c="${cid}" data-info="dm:hero:${cid}" aria-pressed="${cid === look}"><span class="dm-hpic">${heroPic(cid)}</span><b>${CH[cid].name}</b><small>${ban ? t`Cấm trong rank` : i >= 0 ? esc(v.ps[i].name) : kls(CH[cid])}</small></button>`;
  }).join('');
  const people = v.ps.map((p, i) => `<li class="${p.set ? 'set' : ''}"><span>${esc(p.name)}${i === v.me ? ` (${t`bạn`})` : ''}</span><small>${p.bot ? t('máy, chọn sau cùng') : p.set ? t('đã chốt') : p.cid ? t('đang xem') : t('chưa chọn')}</small></li>`).join('');
  return `<section class="band dm picking"><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b><span>${v.until ? t`Chọn tướng, còn ${`<b data-dmt="${v.until}">${Math.ceil(left(v.until) / 1000)}</b>`} giây` : t`Chọn tướng: ${v.ps.filter((p) => p.set && !p.bot).length}/${v.ps.filter((p) => !p.bot).length} người đã chốt`}</span>${netBadge()}</div>
   <div class="dm-pick">
    <div class="dm-hall">${hall}</div>
    <div class="dm-sheet" style="--hc:${H.hue}">
     <div class="dm-shead"><span class="dm-hpic lg">${heroPic(look)}</span><div><h2>${H.name}</h2><p class="kls">${kls(H)}</p></div></div>
     <p>${H.note}</p>
     <dl class="dm-stats">${Object.entries(s).map(([k, n]) => `<div><dt>${sym(...SIGN[k])}${STATS[k]}</dt><dd><i style="width:${Math.round((n / MOST[k]) * 100)}%"></i></dd></div>`).join('')}</dl>
     <div class="acts">${!P ? '' : P.set ? `<span class="chip">${t`Bạn đã chốt ${CH[P.cid].name}. Chờ mọi người…`}</span>` : banned ? `<span class="chip">${t`${H.name} bị cấm trong đấu rank.`}</span>` : by >= 0 && by !== v.me ? `<span class="chip">${t`${nameOf(v, by)} đã chọn tướng này.`}</span>` : B('dm-take', t`Chơi ${H.name}`, { cls: 'btn big', data: `data-c="${look}"` })}</div>
     <p class="dm-tiphint">${sym('deck')}${matchMedia('(hover:hover)').matches ? t`Di chuột vào từng thẻ để xem tác dụng.` : t`Chạm vào từng thẻ để xem tác dụng.`}</p>
     <div class="dm-deckrow" tabindex="0" aria-label="${t`Các thẻ của ${H.name}`}">${H.deck.map((d) => { const cut = v.cut.includes(`${look}/${d.id}`); return `<span class="${cut ? 'cut' : ''}">${cardFace({ cid: look, id: d.id }, `data-a="dm-info" data-c="${look}" data-d="${d.id}"`, 'xs')}<small>${cut ? t`Cấm` : `×${d.n}`}</small></span>`; }).join('')}</div>
    </div>
   </div>
   <ul class="dm-people">${people}</ul>
   ${C.isHost() && P?.set && !v.until ? `<div class="ctl">${B('dm-go', t('Bắt đầu luôn, ai chưa chọn thì máy chọn giùm'))}</div>` : ''}
  </div>${U.info ? infoBox(U.info) : ''}</section>`;
}

/* ---------- Seats ---------- */
// What is going on with a hero: [sign, in words, beside the sign].
function states(p) {
  const m = [];
  const add = (k, title, txt = '') => m.push([k, title, txt]);
  if (p.hidden) add('mask', t('Đang ẩn mình, không nhắm vào được'));
  if (p.charm) add('eye', t('Đang bỏ bùa: chọn mục tiêu thay người khác'));
  if (p.echo) add('roar', t('Đòn lan: đánh một người trúng cả bàn'));
  if (p.buff) add('bow', t`Mỗi đòn trong lượt này thêm ${p.buff} sát thương`, '+' + p.buff);
  if (p.form) add(p.form, p.form === 'bear' ? t('Đang ở dạng gấu') : t('Đang ở dạng sói'));
  return m;
}
function marks(p) {
  const m = states(p).map(([k, title, txt]) => `<i class="dm-mark" title="${title}">${sym(k)}${txt}</i>`);
  return m.length ? `<span class="dm-marks">${m.join('')}</span>` : '';
}
// Defense cards stand between a hero and the middle of the table; the number is what they can still take.
function walls(v, j, big) {
  const p = v.ps[j];
  return p.wards.map((w, k) => {
    const d = defOf(w), key = `${j}:${k}`, on = v.ask?.kind === 'ward' && v.ask.options.includes(key);
    return `<button class="dm-wall${w.dmg ? ' hurt' : ''}${on ? ' tgt' : ''}" style="--hc:${CH[w.cid].hue}" ${on ? `data-a="dm-choose" data-v="${key}"` : `data-a="dm-info" data-c="${w.cid}" data-d="${w.id}"`} title="${d.name}: ${t`còn ${w.max - w.dmg} trên ${w.max} khiên`}"><span>${w.max - w.dmg}</span>${big ? `<small>${d.name}</small>` : ''}</button>`;
  }).join('');
}
const isTarget = (v, j) => v.ask?.kind === 'player' && v.ask.options.includes(j);
function seat(v, j, k, n, T) {
  const p = v.ps[j], aim = isTarget(v, j);
  const on = v.phase === 'play' && v.turn === j, waits = v.wait?.who === j;
  const cls = ['dms', p.alive ? '' : p.ghost ? 'ghost' : 'dead', on ? 'turn' : '', waits ? 'asked' : '', aim ? 'tgt' : '', v.zoi && v.ps[v.me]?.alive && far(v, j) ? 'far' : ''].join(' ');
  return `<div class="${cls}" data-seat="${j}" style="${seatVars(k, n)};--hc:${CH[p.cid].hue}" ${aim ? `data-a="dm-choose" data-v="${j}"` : ''} data-info="dm:seat:${j}">${T.tag(j)}
    ${medal(p.cid, p.hp)}${marks(p)}
    <span class="dm-nm"><b>${C.esc(p.name)}</b><small>${CH[p.cid].name}</small></span>
    <span class="dm-walls">${walls(v, j)}</span>
    <span class="dm-n" title="${t`${p.n} thẻ trên tay`}">${sym('deck')}${p.n}</span>
    ${aim ? `<button class="dm-aim" data-a="dm-choose" data-v="${j}">${t`Chọn ${C.esc(p.name)}`}</button>` : ''}
  </div>`;
}
// With the zone of influence on, only the living neighbours can be aimed at.
function far(v, j) {
  const ring = v.ps.map((p, i) => i).filter((i) => v.ps[i].alive), a = ring.indexOf(v.me), b = ring.indexOf(j);
  return a >= 0 && b >= 0 && ring.length > 3 && ![1, ring.length - 1].includes((b - a + ring.length) % ring.length);
}

/* ---------- Questions and dialogs ---------- */
const CHOICE = loc({ attack: 'Tấn công: 1 sát thương', heal: 'Hồi 1 máu', draw: 'Rút 1 thẻ', compliment: 'Khen một câu: bỏ 1 thẻ', suffer: 'Im lặng: chịu 2 sát thương' });
const CHOICE_IC = { attack: 'sword', heal: 'heart', draw: 'deck', compliment: 'people', suffer: 'skull' };
function askBox(v) {
  const a = v.ask, esc = C.esc;
  if (a.kind === 'choice') return `<div class="dm-ask" role="dialog" aria-label="${t`Đến phiên bạn chọn`}"><p>${esc(a.msg)}</p><div class="dm-choices">${a.options.map((o) => `<button data-a="dm-choose" data-v="${o}">${sym(CHOICE_IC[o])}<b>${CHOICE[o]}</b></button>`).join('')}</div>${bar(v)}</div>`;
  if (a.kind === 'card') return `<div class="shade"><div class="dlg dm-dlg" role="dialog" aria-label="${t`Chọn thẻ`}"><h2>${esc(a.msg)}</h2><div class="dm-row">${a.reveal.map((c) => cardFace(c, `data-a="dm-choose" data-v="${c.uid}"`, 'sm ok')).join('')}</div>${holdHint()}${bar(v)}</div></div>`;
  return '';
}
function infoBox([cid, id]) {
  const d = CH[cid].deck.find((x) => x.id === id);
  return `<div class="shade" data-a="dm-noinfo"><div class="dlg dm-dlg dm-info" role="dialog" aria-label="${d.name}" data-a="dm-stay">${shut('dm-noinfo')}${cardFace({ cid, id }, '', 'xl', 'span')}<div><h2>${d.name}</h2>${meaning(d.name)}<p class="kls">${CH[cid].name} · ${t`${d.n} thẻ trong bộ 28`}</p>${lines({ cid, id })}<p class="dm-flavour">${d.d}</p><button class="btn" data-a="dm-noinfo">${t`Đóng`}</button></div></div></div>`;
}

/* ---------- What a card does, beside the pointer ----------
 * Any card on screen that names itself with data-c and data-d (the decks while choosing a hero, shields, the last
 * card played). The box lives outside #app, because every server push redraws that. A tap opens infoBox instead. */
let tip = null, tipKey = '', mouse = null;
function showTip(el) {
  const key = el ? el.dataset.c + '/' + el.dataset.d : '';
  if (!key) {
    tipKey = '';
    return tip?.remove();
  }
  el.removeAttribute('title'); // the browser's own little box would cover this one
  if (key === tipKey && tip.isConnected) return;
  const [cid, id] = [el.dataset.c, el.dataset.d], d = CH[cid]?.deck.find((x) => x.id === id);
  if (!d) return;
  tip ||= Object.assign(document.createElement('div'), { className: 'dm dm-tip' });
  tip.setAttribute('role', 'tooltip');
  tip.style.setProperty('--hc', CH[cid].hue);
  tip.innerHTML = `${cardFace({ cid, id }, '', 'md', 'span')}<div><b>${d.name}</b>${meaning(d.name)}<small>${t`${d.n} thẻ trong bộ 28`}</small>${lines({ cid, id })}</div>`;
  tipKey = key;
  document.body.append(tip);
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = (r.top - h - 10 >= 8 ? r.top - h - 10 : Math.max(8, Math.min(innerHeight - h - 8, r.bottom + 10))) + 'px';
}
const tipped = (el) => el?.closest?.('.dm [data-c][data-d]');
function watchTips() {
  const at = () => showTip(mouse && !C.S.ui.dm?.info ? tipped(document.elementFromPoint(...mouse)) : null);
  addEventListener('pointermove', (e) => { mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; if (mouse || tipKey) at(); });
  addEventListener('scroll', () => tipKey && at(), true);
  addEventListener('click', () => tipKey && showTip(null));
  document.addEventListener('focusin', (e) => tipped(e.target) && e.target.matches(':focus-visible') && showTip(e.target));
  document.addEventListener('focusout', () => tipKey && showTip(null));
  return at;
}
function overBox(v) {
  const { B, isHost, esc } = C, U = ui(), host = isHost(), w = v.ps[v.winner], won = v.winner === v.me && v.me >= 0;
  if (U.closed) return `<div class="ctl">${B('dm-open', t('Xem kết quả'), { cls: 'btn' })}${host ? B('again', t('Ván mới'), { cls: 'ghost' }) : ''}</div>`;
  const f = v.final, kill = f?.how === 'kill' && f.card, time = f?.how === 'time';
  const wards = (p) => p.wards.reduce((a, x) => a + x.max - x.dmg, 0), sum = (p) => (p.alive ? p.hp + wards(p) : 0);
  const why = time ? (w ? t`Hết ${v.round} vòng. ${CH[w.cid].name} nhiều nhất bàn: ${w.hp} máu + ${wards(w)} khiên.` : t`Hết ${v.round} vòng mà máu + khiên vẫn ngang nhau. Ván này hòa.`) : f?.how === 'stall' ? esc(v.log[v.log.length - 1] || '') : w ? t`${CH[w.cid].name} là kẻ cuối cùng còn đứng, sau ${v.round} vòng.` : t('Không ai còn đứng. Ván này hòa.');
  const head = [t`Người chơi`, t`Gây ra`, t`Đòn mạnh nhất`, t`Phải nhận`, t`Hồi`, t`Phá khiên`];
  const rows = v.ps.map((p, i) => [p, i]).sort((a, b) => (b[1] === v.winner) - (a[1] === v.winner) || (time ? sum(b[0]) - sum(a[0]) : 0) || b[0].hp - a[0].hp || b[0].st.dmg - a[0].st.dmg);
  return `<div class="shade"><div class="dlg dm-dlg dm-over" role="dialog" aria-label="${t`Kết thúc ván`}">
    <div class="dm-champ">${w ? medal(w.cid, w.hp, 'xl') : ''}<div><h2>${!w ? (time || f?.how === 'stall' ? t('Hòa!') : t('Cả bàn cùng gục')) : won ? t('Bạn thắng!') : t`${esc(w.name)} thắng!`}</h2><p>${why}</p></div>${kill ? `<figure>${cardFace(f.card, '', 'sm', 'span')}<figcaption>${f.by != null ? t`Đòn cuối của ${nameOf(v, f.by)}` : ''}</figcaption></figure>` : ''}</div>
    <div class="dm-scroll"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([p, i]) => `<tr class="${i === v.winner ? 'win' : ''}"><td>${esc(p.name)} <small>${CH[p.cid].name}${time && p.alive ? ` · ${t`${p.hp} máu + ${wards(p)} khiên`}` : ''}</small></td><td>${p.st.dmg}</td><td>${p.st.max}</td><td>${p.st.taken}</td><td>${p.st.heal}</td><td>${p.st.wards}</td></tr>`).join('')}</tbody></table></div>
    <div class="acts">${host ? B('again', t('Ván mới'), { cls: 'btn big' }) + B('lobby', t('Về phòng chờ'), { cls: 'ghost' }) : C.waitHost()}${B('dm-close', t('Xem bàn'), { cls: 'ghost' })}</div></div></div>`;
}

/* ---------- The whole table ---------- */
let shown = null; // the card last seen in the middle, so that only a new one drops in
export function view() {
  const { S, esc, B, netBadge } = C, v = S.view;
  if (v.phase === 'pick') return pickView(v);
  const U = ui(), me = v.me >= 0 ? v.me : 0, others = around(v, me), n = others.length + 1, P = v.ps[me], mine = v.me >= 0;
  const can = v.myTurn && P.played < P.plays;
  if (!can || !v.hand.some((c) => c.uid === U.sel)) U.sel = null;
  const sel = v.hand.find((c) => c.uid === U.sel);

  const T = turnOrder(v.ps.length, v.phase === 'play' ? v.turn : -1, 1, (i) => v.ps[i].alive || v.ps[i].ghost);
  const seats = others.map((j, k) => seat(v, j, k + 1, n, T)).join('');
  const fresh = v.last && v.last.uid !== shown;
  shown = v.last?.uid ?? null;
  const last = v.last ? `<div class="dm-last${fresh ? ' in' : ''}">${cardFace(v.last, `data-a="dm-info" data-c="${v.last.cid}" data-d="${v.last.id}"`)}<small>${esc(v.ps[v.last.by].name)}</small></div>` : `<p class="dm-empty">${t`Chưa ai ra đòn`}</p>`;

  let now = '';
  if (v.ask && v.ask.kind !== 'choice' && v.ask.kind !== 'card') now = `<b class="mehint">${esc(v.ask.msg)}</b>`;
  else if (v.phase === 'play' && v.wait && v.wait.who !== v.me) now = t`Đang chờ ${nameOf(v, v.wait.who)} chọn…`;
  else if (v.myTurn) now = `<span class="mehint">${P.played ? (can ? t`Còn chơi được ${P.plays - P.played} thẻ.` : t('Hết lượt chơi thẻ.')) : t('Đến lượt bạn: chơi ít nhất 1 thẻ.')}</span>`;
  else if (v.phase === 'play' && !v.ask) now = `<span class="whose">${t`Lượt của ${nameOf(v, v.turn)}…`}</span>`;

  // Your own corner: medallion, shields, piles, and the bolts you still have to spend.
  const bolts = v.myTurn ? `<span class="dm-bolts" title="${t`Số thẻ còn được chơi`}">${Array.from({ length: Math.max(P.plays, 1) }, (_, i) => sym('bolt', i < P.plays - P.played ? 'on' : '')).join('')}</span>` : '';
  const self = isTarget(v, me);
  const mineBar = mine
    ? `<div class="dm-me${P.alive ? '' : P.ghost ? ' ghost' : ' dead'}${v.turn === me && v.phase === 'play' ? ' turn' : ''}${self ? ' tgt' : ''}" data-seat="${me}" style="--hc:${CH[P.cid].hue}" ${self ? `data-a="dm-choose" data-v="${me}"` : ''} data-info="dm:seat:${me}">${T.tag(me, true)}
      ${medal(P.cid, P.hp)}
      <div class="dm-mid"><span class="dm-nm"><b>${CH[P.cid].name}</b><small>${t`Bộ bài ${P.deck} · chồng bỏ ${P.disc}`}</small></span>${marks(P)}<span class="dm-walls">${walls(v, me, true) || `<em>${P.alive ? t('Chưa có khiên') : P.ghost ? t('Bạn đang là hồn ma') : t('Bạn đã bị loại')}</em>`}</span></div>
      <div class="dm-act">${bolts}${v.myTurn && (P.played || !v.hand.length) ? B('dm-end', t('Hết lượt'), { cls: 'btn' }) : ''}${v.myTurn || v.ask ? `<span class="dm-clock" data-dmt="${v.until}" data-late="20000"></span>` : ''}</div>
     </div>`
    : '';
  const help = sel ? `<div class="dm-help" style="--hc:${CH[sel.cid].hue}">${shut('dm-drop')}<b>${defOf(sel).name}</b>${meaning(defOf(sel).name)}${lines(sel)}${B('dm-play', t('Chơi thẻ này'), { cls: 'btn' })}</div>` : '';

  const lay = layHand(v.hand.length, Math.max(84, Math.min(118, innerWidth * 0.15)), { share: 0.78 });
  const hand = v.hand.map((c, i) => cardFace(c, `data-a="dm-card" data-u="${c.uid}" style="${lay.card(i)}"`, c.uid === U.sel ? 'sel' : can ? 'ok' : v.myTurn ? 'no' : '')).join('');

  queueMicrotask(() => after(v));
  return `<section class="band dm playing${lay.attr}><div class="wrap">
   <div class="status"><b>${C.tableName(meta.n)}</b><span class="${capHot(v.cap, true) ? 'hotcap' : ''}">${v.cap ? t`Vòng ${v.round}/${v.cap.max}` : t`Vòng ${v.round}`}</span><span>${t`Còn ${v.ps.filter((p) => p.alive).length}/${n} tướng`}</span>${v.zoi ? `<span class="chip" title="${t`Chỉ đánh được người ngồi sát hai bên`}">${t`Vùng ảnh hưởng`}</span>` : ''}${netBadge()}${moreBtn(t`Thông tin`)}</div>
   <div class="dm-table" data-n="${n}"><div class="dm-floor" aria-hidden="true">${runes}${T.flow}</div><i class="dm-torch l" aria-hidden="true"></i><i class="dm-torch r" aria-hidden="true"></i>
    <div class="dm-stage">${last}</div>${seats}</div>
   <p class="msg dm-msg" aria-live="polite">${esc(v.log[v.log.length - 1] || '')} ${now}</p>
   ${mineBar}
   ${v.phase === 'over' ? overBox(v) : ''}
   ${moreBox(`<div class="dm-log" tabindex="0" aria-label="${t`Nhật ký ván`}"><ol>${v.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>`)}
  </div>
  ${help}${v.ask ? askBox(v) : ''}${U.info ? infoBox(U.info) : ''}
  <div class="dm-hand" aria-label="${t`Bài của bạn`}">${hand}</div>
  </section>`;
}

function after(v) {
  if (C.S.view !== v || !document.querySelector('.dm-table')) return;
  const lg = document.querySelector('.dm-log');
  if (lg) lg.scrollTop = lg.scrollHeight;
  playFx(v, C.S.room.code);
  capWarn(v, C.S.room.code, t`Hết vòng ${v.cap?.max} thì ai có máu + khiên nhiều nhất thắng.`, true);
}

/* ---------- Clicks ---------- */
export function click(a, b) {
  const { S, act, toast, render } = C, v = S.view;
  if (!v) return;
  const U = ui();
  const play = () => {
    const uid = U.sel;
    U.sel = null;
    render();
    act({ k: 'play', uid });
  };
  switch (a) {
    case 'dm-look': U.look = b.dataset.c; return render();
    case 'dm-take':
      U.look = b.dataset.c;
      act({ k: 'pick', c: b.dataset.c });
      return act({ k: 'ready' });
    case 'dm-go': return act({ k: 'go' });
    case 'dm-card': {
      const uid = +b.dataset.u, c = v.hand.find((x) => x.uid === uid), P = v.ps[v.me];
      if (!c) return;
      if (!v.myTurn || P.played >= P.plays) { // not now, but reading your own cards is always fine
        U.info = [c.cid, c.id];
        return render();
      }
      if (U.sel === uid) return play();
      U.sel = uid;
      return render();
    }
    case 'dm-play': return U.sel == null ? toast(t('Chạm một thẻ trên tay trước.')) : play();
    case 'dm-drop': U.sel = null; return render();
    case 'dm-end': return act({ k: 'end' });
    case 'dm-choose': return act({ k: 'choose', v: b.dataset.v });
    case 'dm-info': U.info = [b.dataset.c, b.dataset.d]; return render();
    case 'dm-noinfo': U.info = null; return render();
    case 'dm-stay': return;
    case 'dm-close': U.closed = true; return render();
    case 'dm-open': U.closed = false; return render();
  }
}
