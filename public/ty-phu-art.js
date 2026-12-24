// Cờ Tỷ Phú pictures. Every place, special square, piece, profession and story is painted (art/ty-phu,
// tools/art/pack_typhu.py); until a picture has arrived (pics.js) the drawings here stand in for it. One flat drawing each in a
// box of 100 by 100, so that they still read on a square of forty pixels.
import { MAPS, TOKENS, EVENTS } from './ty-phu-data.js';
import { TP_IMG } from './art/ty-phu/manifest.js';
import { FIG_IMG } from './art/nhan-vat/manifest.js';
import { cube } from './table3d.js';
import { painted } from './pics.js';

const svg = (inner, cls = '') => `<svg class="tpi ${cls}" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
const img = (src) => `<img class="tpi" src="${src}" alt="" draggable="false">`;
const or = (src, drawing) => (painted(src) ? img(src) : svg(drawing));

/* ---------- Regions and squares ---------- */
const REGION = [
  // terraced hills under a small sun
  '<circle cx="76" cy="22" r="10" fill="#ffd75e"/><path d="M0 60C20 30 40 26 52 44s30 10 48 8v48H0z" fill="#8fce7a"/><path d="M0 70c30-16 56 4 100-6v36H0z" fill="#5fae55"/><path d="M0 80c34-12 60 6 100-4v24H0z" fill="#3f9142"/><path d="M0 90c34-10 60 6 100-4v14H0z" fill="#2b6f30"/>',
  // islands in the bay and a junk
  '<path d="M0 66h100v34H0z" fill="#5aa6d8"/><path d="M6 68C8 40 14 26 22 24s14 20 16 44zM62 68c2-34 8-48 18-48s14 22 16 48z" fill="#7a82a8"/><path d="M10 68c4-16 10-20 14-20s8 8 10 20zM68 68c4-20 8-26 14-26s8 10 8 26z" fill="#99a1c6"/><path d="M40 80h24l-5 9H45z" fill="#6b3a1c"/><path d="M51 80V46c8 6 12 18 12 30zM49 78V52c-6 6-8 14-8 24z" fill="#e8603c"/>',
  // the old gate
  '<path d="M6 92h88V68H6z" fill="#c98a5a"/><path d="M40 92V78a10 10 0 0 1 20 0v14zM16 92V80h12v12zM72 92V80h12v12z" fill="#5a2a14"/><path d="M14 68h72V54H14z" fill="#e7b98a"/><path d="M2 56c14-2 20-8 24-14h48c4 6 10 12 24 14l-6 6H8z" fill="#d8641f"/><path d="M28 42h44V32H28z" fill="#e7b98a"/><path d="M18 34c10-2 14-8 18-14h28c4 6 8 12 18 14l-5 5H23z" fill="#f08a2c"/>',
  // palm and surf
  '<circle cx="26" cy="26" r="12" fill="#ffd75e"/><path d="M0 62h100v38H0z" fill="#38b5c6"/><path d="M0 78c20-10 34 6 54-2s30-8 46-2v26H0z" fill="#f3dca0"/><path d="M64 84c2-22 0-34-6-46" fill="none" stroke="#7a4a20" stroke-width="7" stroke-linecap="round"/><path d="M58 38C46 24 34 28 28 38c10-4 20-2 30 0zM58 38c-8-16 0-26 12-28-6 8-8 18-12 28zM58 38c12-12 26-8 32 4-12-6-22-6-32-4zM58 38c4 6 4 16-2 24-4-8-4-18 2-24z" fill="#2f9a4a"/>',
  // the tall communal house
  '<path d="M0 84h100v16H0z" fill="#8fb35a"/><path d="M50 4C62 24 74 44 80 64H20C26 44 38 24 50 4z" fill="#a8672e"/><path d="M50 4c3 20 5 40 5 60H45c0-20 2-40 5-60z" fill="#c98a45"/><path d="M26 64h48v12H26z" fill="#6b3f1c"/><path d="M28 76h6v14h-6zM47 76h6v14h-6zM66 76h6v14h-6z" fill="#4d2d14"/><path d="M44 64h12v12H44z" fill="#2b1808"/>',
  // a boat under the coconut
  '<path d="M0 66h100v34H0z" fill="#7fb06a"/><path d="M0 74h100v26H0z" fill="#b58a45"/><path d="M82 70C78 50 78 34 84 20" fill="none" stroke="#7a4a20" stroke-width="6" stroke-linecap="round"/><path d="M84 20C70 8 60 14 56 24c10-4 18-4 28-4zM84 20c4-10 10-12 16-10v8c-6-2-10 0-16 2z" fill="#2f8a3c"/><path d="M4 74c10 14 60 14 72 0l-8 18H14z" fill="#6b3a1c"/><path d="M30 76c0-16 22-16 22 0z" fill="#e8c88a"/><circle cx="22" cy="72" r="5" fill="#ffb52e"/><circle cx="60" cy="72" r="5" fill="#d23b2a"/>',
  // towers at night
  '<path d="M0 0h100v100H0z" fill="#3a2a5c"/><path d="M8 100V48h18v52zM30 100V30h16v70zM78 100V54h16v46z" fill="#7a5aa8"/><path d="M50 100V24l10-18 10 18v76z" fill="#e878b4"/><path d="M60 6V0" stroke="#fff" stroke-width="3"/><g fill="#ffe27a"><path d="M12 54h4v5h-4zM19 54h4v5h-4zM12 66h4v5h-4zM19 78h4v5h-4zM34 38h3v5h-3zM40 38h3v5h-3zM34 52h3v5h-3zM40 66h3v5h-3zM82 62h4v5h-4zM88 74h4v5h-4zM82 86h4v5h-4z"/></g><path d="M55 32h10v4H55zM55 44h10v4H55zM55 56h10v4H55zM55 68h10v4H55zM55 80h10v4H55z" fill="#fff0f8"/>',
  // a lighthouse on the hill
  '<path d="M0 62h100v38H0z" fill="#38a5c6"/><path d="M0 100V70c24-24 54-24 76 2l12 28z" fill="#5fae55"/><path d="M34 60l4-40h14l4 40z" fill="#fff6dc"/><path d="M36 42h18l1 8H35z" fill="#d23b2a"/><path d="M35 20h20l-10-12z" fill="#d23b2a"/>',
  // an island far out
  '<path d="M0 56h100v44H0z" fill="#2468d6"/><path d="M12 60c10-26 24-34 36-20 10-16 26-8 40 20z" fill="#3f9142"/><path d="M8 60h84l-10 8H18z" fill="#f3dca0"/><path d="M0 78c20-8 34 6 54-2s30-8 46-2" fill="none" stroke="#8fc0ff" stroke-width="5"/>',
];
const SPECIAL = {
  rail: '<path d="M0 0h100v100H0z" fill="#ffe0bd"/><path d="M22 72h56l-7-46q-1-9-10-9H39q-9 0-10 9z" fill="#c8402c"/><path d="M35 26h30v20H35z" fill="#bfe8ff"/><circle cx="36" cy="59" r="5" fill="#ffe27a"/><circle cx="64" cy="59" r="5" fill="#ffe27a"/><path d="M30 74L18 94M70 74l12 20M24 86h52" stroke="#5a4030" stroke-width="5"/>',
  'dien-gio': '<path d="M0 0h100v100H0z" fill="#8fd0f0"/><path d="M50 94V44" stroke="#fff" stroke-width="7"/><g fill="#fff" stroke="#7a99a8" stroke-width="2"><path d="M50 42L46 8q10 6 8 32zM50 42l32 14q-12 6-33-9zM50 42L22 64q0-12 25-24z"/></g><circle cx="50" cy="42" r="5" fill="#f0b030"/>',
  'nha-may-nuoc': '<path d="M0 0h100v100H0z" fill="#cdeeff"/><path d="M50 12q27 34 27 53a27 27 0 0 1-54 0q0-19 27-53z" fill="#3aa0f0"/><path d="M36 64a14 14 0 0 0 14 14" stroke="#fff" stroke-width="6" fill="none"/>',
  tax: '<path d="M22 8h56v84H22z" fill="#fff" stroke="#b08040" stroke-width="4"/><path d="M32 26h36M32 38h36M32 50h22" stroke="#9a8a70" stroke-width="6"/><circle cx="62" cy="70" r="15" fill="#d8302a"/><path d="M55 77l14-14" stroke="#fff" stroke-width="5"/>',
  stock: '<path d="M0 0h100v100H0z" fill="#e2f3da"/><path d="M12 88h78" stroke="#5a4030" stroke-width="5"/><path d="M20 86V60h13v26zM42 86V46h13v40zM64 86V30h13v56z" fill="#3f9142"/><path d="M14 50l24-18 14 9 32-29" stroke="#d8302a" stroke-width="7" fill="none"/>',
  market: '<path d="M14 44h72v50H14z" fill="#f3dca0"/><path d="M8 20h84l6 24H2z" fill="#d23b2a"/><path d="M26 20h16l-2 24H20zM58 20h16l6 24H60z" fill="#fff6dc"/><path d="M2 44c0 10 16 10 18 0 2 10 18 10 20 0 2 10 18 10 20 0 2 10 18 10 20 0 2 10 18 10 18 0z" fill="#a82818"/><path d="M22 70h56v8H22z" fill="#8a5a2b"/><circle cx="32" cy="64" r="7" fill="#e8872c"/><circle cx="46" cy="64" r="7" fill="#5fae55"/><circle cx="60" cy="64" r="7" fill="#e8872c"/><circle cx="71" cy="65" r="6" fill="#c43f86"/>',
  home: '<path d="M50 8L4 48h12v44h68V48h12z" fill="#d8641f"/><path d="M22 48l28-25 28 25v38H22z" fill="#fff0cf"/><path d="M42 86V60h16v26z" fill="#6b3a1c"/><path d="M28 52h10v11H28zM62 52h10v11H62z" fill="#5aa6d8"/><circle cx="50" cy="43" r="6" fill="#d23b2a"/>',
  jail: '<path d="M8 10h84v82H8z" fill="#6f7a8c"/><path d="M18 20h64v62H18z" fill="#1d2430"/><path d="M26 20h7v62h-7zM42 20h7v62h-7zM58 20h7v62h-7zM74 20h7v62h-7z" fill="#aab6c8"/><path d="M18 46h64v7H18z" fill="#aab6c8"/>',
  fest: '<path d="M0 12c30 14 70 14 100 0" fill="none" stroke="#7a4a20" stroke-width="4"/><path d="M50 18v10M24 18v6M76 18v6" stroke="#7a4a20" stroke-width="4"/><ellipse cx="50" cy="50" rx="24" ry="22" fill="#e4312a"/><path d="M50 28c-8 12-8 32 0 44 8-12 8-32 0-44z" fill="#ff7a4a"/><path d="M38 26h24v6H38zM38 68h24v6H38z" fill="#ffd75e"/><path d="M50 74v18M44 74v13M56 74v13" stroke="#ffd75e" stroke-width="3"/><ellipse cx="22" cy="36" rx="13" ry="12" fill="#ffb52e"/><ellipse cx="78" cy="36" rx="13" ry="12" fill="#ffb52e"/>',
  fly: '<path d="M92 12c6 6-2 16-10 24L66 52l12 34-8 6-18-28-16 14 2 14-6 6-10-18L4 70l6-6 14 2 14-16L10 32l6-8 34 12 16-16C74 12 86 6 92 12z" fill="#2f6fd0"/><path d="M92 12c6 6-2 16-10 24L32 84l-6-6 48-52C80 18 88 12 92 12z" fill="#7fb4ff"/>',
  toll: '<path d="M10 36h22v56H10z" fill="#e8872c"/><path d="M14 44h14v16H14z" fill="#fff0cf"/><path d="M6 30h30v8H6z" fill="#8c4a10"/><path d="M28 50h66v13H28z" fill="#fff"/><path d="M36 50h12l-8 13H28zM60 50h12l-8 13H52zM84 50h10v6l-4 7H76z" fill="#d23b2a"/><path d="M4 90h92v6H4z" fill="#4a5568"/>',
  lot: '<path d="M6 26h88v16a9 9 0 0 0 0 18v16H6V60a9 9 0 0 0 0-18z" fill="#ffd24a"/><path d="M6 26h88v8H6zM6 68h88v8H6z" fill="#e4312a"/><circle cx="30" cy="51" r="10" fill="#fff"/><circle cx="52" cy="51" r="10" fill="#fff"/><circle cx="74" cy="51" r="10" fill="#fff"/><path d="M27 46h7l-4 10M48 47h8v9h-8zM70 51h8M74 46v10" fill="none" stroke="#b5271a" stroke-width="3"/>',
  event: '<path d="M16 14h60c10 0 10 14 0 14v54c0 12-14 12-14 0H22c-10 0-10-14 0-14V28c-14 0-14-14-6-14z" fill="#fff0cf" stroke="#b5894a" stroke-width="3"/><path d="M36 42c0-14 24-14 24 0 0 9-11 9-11 18" fill="none" stroke="#b5271a" stroke-width="8" stroke-linecap="round"/><circle cx="49" cy="72" r="5" fill="#b5271a"/>',
};
// q: a square of either map. One of a kind by its name, to have it anywhere: icon('lot').
export const squareIcon = (q) => or(TP_IMG.land[q.pic] || TP_IMG.square[q.k], q.k === 'land' ? REGION[q.r] : SPECIAL[q.pic] || SPECIAL[q.k]);
export const icon = (k) => squareIcon({ k });
export const regionIcon = (r) => squareIcon(MAPS.big.squares[MAPS.big.in(r)[0]]);

/* ---------- Pieces ---------- */
// Who is who at the table: the person and the colour belong to the seat. Until they are painted, a pawn stands in.
export const SEAT = ['#e4573d', '#3f7fe0', '#f0b429', '#34a86a', '#b05ad0', '#26b3bd', '#e86aa6', '#8d6a4a', '#7f93a6', '#8fbf2f'];
const pawn = (i) => `<svg class="tpi" viewBox="0 0 91 100" aria-hidden="true"><path d="M24 96c0-24 8-34 12-44h20c4 10 12 20 12 44z" fill="${SEAT[i]}" stroke="#fff6dc" stroke-width="3"/><circle cx="46" cy="34" r="21" fill="${SEAT[i]}" stroke="#fff6dc" stroke-width="3"/><ellipse cx="39" cy="27" rx="7" ry="5" fill="#fff" opacity=".5"/></svg>`;
export const person = (i, skin) => (skin ? img(skin) : painted(FIG_IMG.person[TOKENS[i]]) ? img(FIG_IMG.person[TOKENS[i]]) : pawn(i));
// skin: the picture of what they have bought (figures.js), in place of the one of the seat.
export const token = (i, cls = '', skin = null) => `<span class="tp-token ${skin ? '' : `k-${TOKENS[i]}`} ${cls}" style="--pc:${SEAT[i]}">${person(i, skin)}</span>`;
// What has been built: a stall, a guest house, a hotel, a resort.
const HOUSE = ['<path d="M18 54h64v40H18z" fill="#fff0cf"/><path d="M10 34h80l6 22H4z" fill="#d23b2a"/><path d="M30 34h14l-3 22H24zM58 34h14l5 22H60z" fill="#fff"/>', '<path d="M18 46h64v48H18z" fill="#ffe2a8"/><path d="M50 12l42 36H8z" fill="#d8641f"/><path d="M42 66h16v28H42z" fill="#6b3a1c"/>', '<path d="M22 10h56v84H22z" fill="#7fb4e8"/><path d="M30 20h12v10H30zM58 20h12v10H58zM30 38h12v10H30zM58 38h12v10H58zM30 56h12v10H30zM58 56h12v10H58z" fill="#fff6c0"/><path d="M42 74h16v20H42z" fill="#8a6420"/>', '<path d="M8 44h84v50H8z" fill="#fff0cf"/><path d="M8 44l12-24 12 24zM68 44l12-24 12 24zM34 44L50 8l16 36z" fill="#f0b000"/><path d="M42 70h16v24H42z" fill="#8a6420"/><path d="M16 54h14v12H16zM70 54h14v12H70z" fill="#7fb4e8"/>', '<path d="M34 94V24l16-20 16 20v70z" fill="#5a86d8"/><path d="M44 94V22l6-8 6 8v72z" fill="#a8d0ff"/><path d="M26 94V56h10v38zM64 94V48h10v46z" fill="#3a62a8"/><path d="M50 4V0" stroke="#ffd24a" stroke-width="4"/><path d="M42 80h16v14H42z" fill="#ffd24a"/>'];
export const house = (lv, skin) => (skin ? img(skin) : or(FIG_IMG.house[lv - 1], HOUSE[lv - 1]));

/* ---------- Trades and events ---------- */
const ROLE = {
  kts: '<path d="M14 84h72L50 14z" fill="none" stroke="#2c67c4" stroke-width="9" stroke-linejoin="round"/><path d="M36 70h28L50 42z" fill="#8fb7f2"/>',
  lai: SPECIAL.market,
  luat: '<path d="M50 12v72M28 90h44M18 28h64" stroke="#8a6420" stroke-width="7" stroke-linecap="round"/><path d="M6 60l14-32 14 32zM66 60l14-32 14 32z" fill="none" stroke="#8a6420" stroke-width="4"/><path d="M4 60h32c0 18-32 18-32 0zM64 60h32c0 18-32 18-32 0z" fill="#e8bd55"/>',
  dau: '<path d="M10 90h80M16 90V66h14v24zM40 90V50h14v40zM64 90V30h14v60z" fill="#2d9455"/><path d="M12 50l24-18 16 10 32-30" fill="none" stroke="#d23b2a" stroke-width="7"/><path d="M88 6v22L70 12z" fill="#d23b2a"/>',
  phuot: '<path d="M28 34h44c8 0 10 6 10 14v38c0 6-4 8-8 8H26c-4 0-8-2-8-8V48c0-8 2-14 10-14z" fill="#d8641f"/><path d="M36 34c0-26 28-26 28 0" fill="none" stroke="#8c3a08" stroke-width="7"/><path d="M30 60h40v22H30z" fill="#ffb27a"/><path d="M44 60v8h12v-8z" fill="#8c3a08"/>',
  bao: '<path d="M12 14h62v72H22c-8 0-10-6-10-10z" fill="#fff"/><path d="M74 32h14v44c0 8-6 10-14 10z" fill="#c9d2e0"/><path d="M20 24h46v12H20z" fill="#b5271a"/><path d="M20 46h20v20H20z" fill="#8fb7f2"/><path d="M46 46h20v5H46zM46 56h20v5H46zM20 72h46v5H20z" fill="#7a8698"/>',
  nong: '<path d="M50 94V34" stroke="#8a6420" stroke-width="6"/><g fill="#e8b21a"><ellipse cx="50" cy="18" rx="8" ry="14"/><ellipse cx="34" cy="34" rx="7" ry="13" transform="rotate(-30 34 34)"/><ellipse cx="66" cy="34" rx="7" ry="13" transform="rotate(30 66 34)"/><ellipse cx="32" cy="56" rx="7" ry="13" transform="rotate(-34 32 56)"/><ellipse cx="68" cy="56" rx="7" ry="13" transform="rotate(34 68 56)"/></g><path d="M50 92C30 90 18 78 16 66c18 2 30 10 34 26z" fill="#5fae55"/>',
  vay: '<circle cx="50" cy="50" r="42" fill="#c9962a"/><circle cx="50" cy="50" r="34" fill="#ffd75e"/><path d="M38 38h24v24H38z" fill="#8a6420"/>',
};
export const roleIcon = (k) => or(TP_IMG.role[k], ROLE[k]);
// What sort of story it is: money in, money out, a journey, or a card to keep.
const kind = (c) => { const E = EVENTS[c]; return E.keep ? 'keep' : E.gain || E.each ? 'good' : E.lose || E.all ? 'bad' : E.to === 'jail' ? 'jail' : 'go'; };
const STORY = {
  good: '<path d="M14 60c0-20 20-30 36-30s36 10 36 30c0 22-18 30-36 30S14 82 14 60z" fill="#c9762a"/><path d="M36 30c-6-8-8-14-4-20 8 4 12 4 18 0 6 4 10 4 18 0 4 6 2 12-4 20z" fill="#e8a04a"/><path d="M34 28h32v6H34z" fill="#d23b2a"/><circle cx="50" cy="62" r="15" fill="#ffd75e"/><path d="M50 53v18M44 58h12M44 66h12" stroke="#8a5a10" stroke-width="4"/>',
  bad: '<path d="M12 28h62c8 0 12 4 12 12v40c0 8-4 12-12 12H24c-8 0-12-4-12-12z" fill="#7a4a2a"/><path d="M12 28l54-16c4 0 8 2 8 8v8z" fill="#a8683a"/><path d="M62 50h30v22H62c-12 0-12-22 0-22z" fill="#a8683a"/><circle cx="68" cy="61" r="5" fill="#ffd75e"/><path d="M30 44l20 36M50 44L30 80" stroke="#ff7a5c" stroke-width="7" stroke-linecap="round"/>',
  go: '<path d="M50 94C30 66 18 52 18 36a32 32 0 0 1 64 0c0 16-12 30-32 58z" fill="#d23b2a"/><circle cx="50" cy="36" r="14" fill="#fff"/>',
  keep: '<path d="M20 10h60v80H20z" fill="#fff6dc" stroke="#8a6420" stroke-width="4"/><path d="M30 26h40M30 38h40M30 50h26" stroke="#8a6420" stroke-width="5"/><circle cx="62" cy="70" r="13" fill="#d23b2a"/><path d="M56 70l5 5 8-10" fill="none" stroke="#fff" stroke-width="4"/>',
  jail: SPECIAL.jail,
};
// For tools/art/typhu_sketches.mjs, which has them painted over.
export const SKETCH = { special: SPECIAL };
export const eventCard = (c) => `<span class="tp-card k-${kind(c)}"><span class="pic">${or(TP_IMG.event[c], STORY[kind(c)])}</span><span><b>${EVENTS[c].n}</b><small>${EVENTS[c].d}</small></span></span>`;

/* ---------- Dice and coins ---------- */
export const die = (n, cls = '', attrs = '') => `<span class="tp-die ${cls}" data-n="${n}" ${attrs}>${'<i></i>'.repeat(7)}</span>`;
const side = (n) => `<b class="tp-die" data-n="${n}">${'<i></i>'.repeat(7)}</b>`;
export const block = (n, attrs = '', style = '') => cube(side, n, attrs, style);
// The third die of the large map: more squares, nothing, or the coach.
const COACH = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="10" y="26" width="80" height="46" rx="9" fill="#d8502a"/><path d="M18 34h18v17H18zM41 34h18v17H41zM64 34h18v17H64z" fill="#fff"/><circle cx="30" cy="73" r="10" fill="#2a1a10"/><circle cx="70" cy="73" r="10" fill="#2a1a10"/></svg>';
export const thirdFace = (f) => (f === 'xe' ? COACH : f ? `+${f}` : '–');
export const coin = '<svg class="tp-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#b9770a"/><circle cx="12" cy="11" r="10" fill="#f7c948"/><circle cx="12" cy="11" r="7" fill="none" stroke="#b9770a" stroke-width="1.4"/><path d="M9.5 8.5h5v5h-5z" fill="#b9770a"/></svg>';

// The front page: a road from the hills past the old gate to the towers by the sea.
export const homeArt = () => (TP_IMG.home ? `<img src="${TP_IMG.home}" alt="">` : HOME);
const HOME = `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="tpsky" x2="0" y2="1"><stop stop-color="#123a5c"/><stop offset=".55" stop-color="#e88a5a"/><stop offset="1" stop-color="#ffd98a"/></linearGradient></defs><path fill="url(#tpsky)" d="M0 0h400v240H0z"/><circle cx="210" cy="112" r="30" fill="#fff0b8"/><path d="M0 134c30-50 60-60 84-34s50 6 76 34v40H0z" fill="#2f6f5c"/><path d="M0 152c40-24 70-4 110-8s60 0 90 10v30H0z" fill="#3f9142"/><path d="M180 150h220v40H180z" fill="#2b8fa8"/><g fill="#3a2a5c"><path d="M286 152V70h20v82zM312 152V44l11-20 11 20v108zM342 152V84h18v68zM366 152V62h22v90z"/></g><g fill="#ffe27a"><path d="M291 78h4v6h-4zM298 92h4v6h-4zM291 108h4v6h-4zM319 54h8v5h-8zM319 70h8v5h-8zM319 86h8v5h-8zM319 102h8v5h-8zM347 92h4v6h-4zM353 108h4v6h-4zM371 72h4v6h-4zM379 88h4v6h-4zM371 104h4v6h-4z"/></g><g transform="translate(196 96) scale(.62)">${REGION[2]}</g><path d="M0 186c90-30 170 6 250-12s110-6 150 2v64H0z" fill="#e0b066"/><path d="M-6 236c60-40 150-34 214-40s110-18 198-10" fill="none" stroke="#6b4a2a" stroke-width="34"/><path d="M-6 236c60-40 150-34 214-40s110-18 198-10" fill="none" stroke="#fff3cf" stroke-width="3" stroke-dasharray="12 10"/><g transform="translate(232 148) scale(.5)"><circle cx="24" cy="74" r="15" fill="none" stroke="#2b2b33" stroke-width="6"/><circle cx="78" cy="74" r="15" fill="none" stroke="#2b2b33" stroke-width="6"/><path d="M10 34c0-18 34-22 40 0v32H10z" fill="#d23b2a"/><path d="M10 34c0-18 34-22 40 0z" fill="#ff7a5c"/><path d="M16 46h28v18H16z" fill="#ffe0a0"/><path d="M50 60h16l12 14M66 60V38h12" fill="none" stroke="#2b2b33" stroke-width="6" stroke-linecap="round"/></g><g transform="translate(132 160) scale(.42)"><path d="M50 14L94 68c-26 14-62 14-88 0z" fill="#f3d68a"/><path d="M50 14L94 68c-12 6-28 9-44 9z" fill="#d9b050"/><path d="M34 34h32M24 48h52M14 61h72" stroke="#a87a26" stroke-width="3"/><path d="M28 72c4 20 40 20 44 0" fill="none" stroke="#e4578a" stroke-width="5"/></g><g transform="translate(318 146) scale(.4)"><path d="M26 34C8 34 2 20 8 6c4 12 14 16 28 18zM74 34c18 0 24-14 18-28-4 12-14 16-28 18z" fill="#e8dcc0"/><path d="M28 26h44c6 14 2 30-4 42-4 14-8 24-18 24s-14-10-18-24c-6-12-10-28-4-42z" fill="#5b616e"/><path d="M34 68h32c0 14-6 24-16 24s-16-10-16-24z" fill="#8b93a3"/><circle cx="36" cy="46" r="5" fill="#fff"/><circle cx="64" cy="46" r="5" fill="#fff"/><circle cx="37" cy="47" r="2.6" fill="#111"/><circle cx="63" cy="47" r="2.6" fill="#111"/><circle cx="43" cy="80" r="3" fill="#2b2f38"/><circle cx="57" cy="80" r="3" fill="#2b2f38"/></g></svg>`;
