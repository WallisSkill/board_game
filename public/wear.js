// What players have on (cosmetics.js), put on the table after every drawing: the games themselves know nothing of it.
// The room says who wears what (S.room.players[].w) and which seat of the game is theirs (.i).
import { t } from './i18n.js';
import { tintOf, tintable, item } from './cosmetics.js';
import { RANK } from './season-rules.js';
import { backOf, feltOf, clothOf, frameOf, picture } from './wear-art.js';
import { celebrate, ready } from './win-fx.js';

/* ---------- Pieces ---------- */
export const shield = (r, cls = '', title = RANK[r]) => `<span class="rk-badge ${r} ${cls}" title="${title}"><svg viewBox="0 0 40 46" aria-hidden="true"><path class="o" d="M20 1l17 7v15c0 11-7 18-17 22C10 41 3 34 3 23V8z"/><path class="i" d="M20 7l11 5v11c0 8-4 13-11 16C13 36 9 31 9 23V12z"/><path class="s" d="M20 13l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z"/></svg></span>`;
export const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#b9770a"/><circle cx="12" cy="11" r="10" fill="#f7c948"/><circle cx="12" cy="11" r="7" fill="none" stroke="#b9770a" stroke-width="1.5"/><path d="M12 6.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#b9770a"/></svg>';
const CROWN = '<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M2 16L0 4l6 5 6-9 6 9 6-5-2 12z" fill="currentColor"/></svg>';
const gone = (x) => t`Mùa ${x.season}`;
export const frameHTML = (id) => {
  const x = item(id);
  if (!x) return '';
  if (x.season) return `<i class="wf wf-s ${x.rank}" aria-hidden="true"><b>${t`M${x.season}`}</b></i>`;
  return `<i class="wf l${x.level}${x.vip ? ` wf-vip ${x.tier}` : ''}" style='${frameOf(x)}' aria-hidden="true">${x.level > 3 ? '<u class="ring"></u><u class="crest"></u>' : ''}${x.level > 4 ? '<u class="in"></u><u class="run"></u>' : ''}${x.vip ? `<b class="word">${x.tier.toUpperCase()}</b>` : ''}</i>`;
};
export const titleHTML = (id) => {
  const x = item(id);
  return x ? `<em class="wt p${x.place}" title="${gone(x)}">${CROWN}<span>${x.name}</span></em>` : '';
};
// The badges of VIP and SVIP (public/vip.js): a gem, of gold or of every colour.
export const gemSVG = (tier = 'vip', cls = '') => `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${tier === 'svip' ? '<defs><linearGradient id="svipg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7ac8"/><stop offset=".35" stop-color="#ffe45c"/><stop offset=".65" stop-color="#4fe08a"/><stop offset="1" stop-color="#7a5cff"/></linearGradient></defs><path d="M11 5h18l9 11-18 21L2 16z" fill="#4a1a8a"/><path d="M12 7h16l7 9-15 18L5 16z" fill="url(#svipg)"/>' : '<path d="M11 5h18l9 11-18 21L2 16z" fill="#b06c0a"/><path d="M12 7h16l7 9-15 18L5 16z" fill="#ffd24a"/>'}<path d="M5 16h30L20 34zM12 7l4 9h8l4-9z" fill="#fff3b8" opacity=".6"/><path d="M16 16l4-9 4 9z" fill="#fff"/></svg>`;
export const badgeHTML = (id, name = (g) => g, cls = '') => {
  const x = item(id);
  if (x?.vip) return `<span class="wb wv ${x.tier} ${cls}" title="${x.name}">${gemSVG(x.tier)}<b>${x.tier.toUpperCase()}</b></span>`;
  return x ? `<span class="wb ${cls}">${shield(x.rank, '', `${name(x.game)} · ${RANK[x.rank]} · ${gone(x)}`)}<b>${x.season}</b></span>` : '';
};
// How the letters of a name look (cosmetics-list.js NAMES, wear.css .nfx): its classes and colours, or null.
function nameLook(id) {
  const x = item(id);
  if (x?.kind !== 'name') return null;
  const [style, colours = '', glow] = x.art.split('|'), vars = colours.split(' ').map((c, i) => [`--n${i + 1}`, c]);
  if (glow) vars.push(['--ng', glow]);
  return { cls: ['nfx', `n-${style}`, `l${x.level}`], vars };
}
// text: already escaped. With a name effect, or a class, it comes in a <span>.
export function nameTag(text, id, cls = '') {
  const x = nameLook(id);
  if (!x && !cls) return text;
  return `<span class="${[cls, ...(x?.cls || [])].filter(Boolean).join(' ')}"${x ? ` style="${x.vars.map(([k, v]) => `${k}:${v}`).join(';')}"` : ''}>${text}</span>`;
}
// The light of a name, over the whole box it stands in (a seat, a line of a list): put inside that box, last.
export function auraHTML(id) {
  const x = nameLook(id);
  return x ? `<i class="nfxa ${x.cls.slice(1).join(' ')}" style="${x.vars.map(([k, v]) => `${k}:${v}`).join(';')}" aria-hidden="true"><u></u><u></u></i>` : '';
}
// The same on a name already on the page.
export function nameOn(el, id) {
  const x = nameLook(id);
  if (!el || !x) return;
  el.classList.remove(...[...el.classList].filter((c) => /^(nfx|n-\w+|l\d)$/.test(c)));
  el.classList.add(...x.cls);
  el.parentElement?.classList.add('lets'); // the glow out; a name made for a greeting stands nowhere yet
  for (const [k, v] of x.vars) el.style.setProperty(k, v);
}
// Beside a name in a list: the title and the badge. The frame goes round the whole line (frameHTML).
export const nameBits = (w, name) => (w ? titleHTML(w.title) + badgeHTML(w.badge, name) : '');

// The colour of your own frame, from Sử thi up: the light on your own turn takes it (turns.js). Null otherwise.
export function ownGlow(S) {
  const x = item(S.room?.players?.find((p) => p.id === S.me)?.w?.frame);
  return x && !x.season && x.level > 3 ? /--glow:([^;]+)/.exec(frameOf(x))?.[1] || null : null;
}

/* ---------- At the table ---------- */
const style = (el, k, v) => el.style.getPropertyValue(k) !== (v || '') && (v ? el.style.setProperty(k, v) : el.style.removeProperty(k)); // a write on <body> costs the whole page, even of the same
const PLATE = '.mm-nm,.dm-nm'; // these two games have no box round a seat: the frame goes round the name
const NAME = '.rn,.co-nm>b,.cn-nm>b,.tp-nm>b,.dv-nm>b,.dm-nm>b,.mm-nm>b,.nm>b,.opp>span>b'; // the name itself, in each game
export function dress(S) {
  const R = S.route === 'room' && !S.gone ? S.room : null, v = R && S.view, who = R?.players || [];
  const at = (i) => who.find((p) => p.i === i)?.w, has = (w, k) => w?.[k] && item(w[k]);
  // The cloth is the host's. Where nobody is host, or the host has none, everybody sees their own.
  const felt = v && (has(who.find((p) => p.id === (R.owner || R.host))?.w, 'felt') || has(who.find((p) => p.id === S.me)?.w, 'felt'));
  document.body.classList.toggle('felted', !!felt);
  style(document.body, '--felt', felt && feltOf(felt));
  style(document.body, '--cloth', felt && clothOf(felt));
  // The pile, and every card in flight, has the back you have chosen. If you have none, it is that of whoever's turn it is.
  const back = v && (has(who.find((p) => p.id === S.me)?.w, 'back') || has(at(v.turn), 'back'));
  style(document.body, '--cb', back && backOf(back));
  if (!v) return;
  const seats = R.game === 'ma-soi' ? [...document.querySelectorAll('.roster>div')].map((el, i) => [el, i]) : [...document.querySelectorAll('#app [data-seat],#app .opp[data-p]')].map((el) => [el, +(el.dataset.seat ?? el.dataset.p)]);
  for (const [el, i] of seats) {
    const w = at(i), own = has(w, 'back');
    el.style.setProperty('--cb', own ? backOf(own) : 'initial'); // not the one of whoever's turn it is
    const plate = el.querySelector(PLATE) || el, on = [...plate.children].filter((n) => n.worn);
    if (!w || el.matches('.co-me,.dm-me,.dv-me')) { for (const n of on) n.remove(); continue; } // your own corner shows no name
    nameOn(el.querySelector(NAME), w.name);
    const bits = (w.name && item(w.name) ? auraHTML(w.name) : '') + frameHTML(w.frame) + titleHTML(w.title);
    if (w.name && item(w.name)) plate.classList.add('lit'); // something to stand in (wear.css); asking for its style here would have the page worked out once more per seat
    // Where the page is drawn over (patch.js) the same things are still there, and go on where they were.
    if (!on.length || on[0].worn !== bits) {
      for (const n of on) n.remove();
      const all = document.createElement('template');
      all.innerHTML = bits;
      for (const n of [...all.content.children]) n.worn = bits;
      plate.append(all.content);
    }
    if (w.frame || w.title) plate.classList.add('worn');
  }
}

/* ---------- Coming in, and winning ---------- */
let greeted = { code: null, ids: new Set() };
// A new state of the room, before it is drawn. was: the room as it was.
export function news(was, room, me, playing) {
  if (greeted.code !== room.code) {
    greeted = { code: room.code, ids: new Set(room.players.filter((p) => p.online && (p.id !== me || playing)).map((p) => p.id)) };
  }
  for (const p of room.players) {
    if (!p.online || greeted.ids.has(p.id)) continue;
    greeted.ids.add(p.id);
    const x = item(p.w?.hi);
    if (x) hello(p.name, x, p.w);
  }
  if (playing && !room.won && room.players.some((p) => p.w?.fx)) ready().catch(() => {}); // fetched by the time somebody wins
  if (!room.won || was?.code !== room.code || was.won) return;
  const won = room.players.filter((p) => room.won.includes(p.id) && item(p.w?.fx)), p = won.find((x) => x.id === me) || won[0];
  if (p) setTimeout(() => celebrate(item(p.w.fx)), 700);
}
// What the words stand in: plain at first, then with a picture beside them, and in gold at the top.
// tint: the colours somebody has chosen for its ground and its words (cosmetics.js, TINT) instead of those of its level; several of them
// wander along. Where only the ground is chosen the words are white or dark, whichever can be read; a soft edge the other way helps.
export function bubble(x, name = '', tint = null) {
  const [ground, words] = tintable(x) ? tintOf(tint) : [[], []], mean = (l) => l.reduce((a, c) => a + light(c), 0) / l.length, band = (l) => `linear-gradient(90deg,${[...l, l[0]].join()})`;
  const dark = ground.length ? mean(ground) < 0.36 : x.level < 5, ink = words.length ? words[0] : dark ? '#ffffff' : '#24101c', bright = words.length ? mean(words) > 0.3 : dark, any = ground.length || words.length;
  const css = any ? `${ground.length ? `--tb:${ground.length > 1 ? band(ground) : ground[0]};--tr:${ground.at(-1)};` : ''}${words.length > 1 ? `--tw:${band(words)};` : ''}--ti:${ink};--th:${bright ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.75)'};` : '';
  const cls = [ground.length && 'tint', ground.length > 1 && 'many', any && 'ink', words.length > 1 && 'inks'].filter(Boolean).map((c) => ' ' + c).join('');
  return `<span class="hi l${x.level}${cls}" style='${css}--pic:${picture([x.art, ...(ground.length ? (dark ? HI[4] : HI[5]) : HI[x.level])])}'>${name}<span>${x.name}</span></span>`;
}
// How light a colour is to the eye, 0 to 1.
const light = (c) => [1, 3, 5].reduce((a, i, k) => a + (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2 * [0.2126, 0.7152, 0.0722][k], 0);
const HI = [null, ['#f2a33a', '#fff3c4', '#8a4a0a'], ['#e8604c', '#ffe9d8', '#8a2b1a'], ['#ffd75e', '#fff8dc', '#5a2a9c'], ['#ffe08a', '#ffffff', '#8c0f2c'], ['#8c0f2c', '#ffe9a0', '#3a0510']];
export function hello(name, x, w) {
  let box = document.getElementById('hellos');
  if (!box) document.body.append((box = Object.assign(document.createElement('div'), { id: 'hellos' })));
  const el = document.createElement('p'), who = Object.assign(document.createElement('b'), { textContent: name });
  el.setAttribute('role', 'status');
  el.className = 'l' + x.level;
  nameOn(who, w?.name);
  el.innerHTML = bubble(x, who.outerHTML, w?.tint);
  el.insertAdjacentHTML('beforeend', frameHTML(w?.frame));
  box.append(el);
  setTimeout(() => el.remove(), 4200);
}
