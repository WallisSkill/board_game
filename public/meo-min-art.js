// Mèo Nổ: card faces, the cats round the belt and the small pictures used by the effects, drawn as flat SVG.
// Painted pictures come from art/meo-min/manifest.js; a key without one uses the drawing here.
import { MM_IMG } from './art/meo-min/manifest.js';
import { CARDS, GHOSTS, isCat } from './meo-min-cards.js';
import { t } from './i18n.js';

const INK = '#10242c', CREAM = '#fff3d9', AMBER = '#ffb52e', RED = '#e4412f', STEEL = '#b9c9cf', TEAL = '#1f7a80', PINK = '#f29a94', GREEN = '#3fae72', BLUE = '#3f8fc4', PLUM = '#8a5fa8';
const pic = (kind, k, cls = '') => (MM_IMG[kind]?.[k] ? `<img${cls && ` class="${cls}"`} src="${MM_IMG[kind][k]}" alt="" decoding="sync" draggable="false">` : '');
export const allImgs = () => ['card', 'ghost', 'cat', 'move', 'fx'].flatMap((kind) => Object.values(MM_IMG[kind] || {}));
export const fxImg = (k) => MM_IMG.fx?.[k] || '';

const svg = (inner, box = '0 0 100 100') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
const line = (d, c = INK, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const at = (x, y, s, inner, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;

/* ---------- Things in the cannery ---------- */
const fish = (c = CREAM) => `<path d="M-15 0c6-9 18-9 24 0l7-6v12l-7-6c-6 9-18 9-24 0z" fill="${c}"/>${dot(-7, -1.5, 1.6, INK)}`;
// A tin seen from slightly above, drawn round its own centre.
const tin = (body = STEEL, label = TEAL, face = fish()) => `<path d="M-30-12v26c0 8 13 14 30 14s30-6 30-14v-26z" fill="${body}"/><path d="M-30-5v14c0 8 13 14 30 14s30-6 30-14V-5c0 8-13 14-30 14S-30 3-30-5z" fill="${label}"/><ellipse cy="-12" rx="30" ry="12" fill="#dfe9ec"/><ellipse cy="-12" rx="23" ry="8.5" fill="none" stroke="#93a8b0" stroke-width="2.5"/><g transform="translate(0 14)">${face}</g>`;
const spark = (c = AMBER) => `<path d="M0-13l3.4 8 8.6-2.4L6.6 0 14 6.5 4.6 6 3 15-1.6 7-10 11l2.6-8L-14-1l9-2z" fill="${c}"/>${dot(0, 0, 3.6, CREAM)}`;
const fuse = (c = '#7a5a3a') => `${line('M0-22c-2-12 12-12 10-22s-14-6-12-15', c, 4.5)}`;
const drum = () => `<path d="M-26-30h52v60c0 6-12 10-26 10S-26 36-26 30z" fill="#c62f28"/><ellipse cy="-30" rx="26" ry="9" fill="#ee6a56"/><path d="M-26-12c8 6 44 6 52 0M-26 14c8 6 44 6 52 0" fill="none" stroke="#8d1c1a" stroke-width="4"/><path d="M0-8 13 14h-26z" fill="${AMBER}"/><path d="M0-1v7" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>${dot(0, 10, 1.9, INK)}`;
const back = `<rect x="-16" y="-22" width="32" height="44" rx="5" fill="${TEAL}" stroke="${CREAM}" stroke-width="3"/><g transform="scale(.62)">${fish()}</g>`;
const paper = (inner = '') => `<rect x="-16" y="-22" width="32" height="44" rx="5" fill="${CREAM}" stroke="${INK}" stroke-width="2.5"/>${inner}`;
const paw = (c = '#3a3f52') => `<ellipse cx="0" cy="5" rx="11" ry="9" fill="${c}"/>${[[-11, -5], [-4, -10], [4, -10], [11, -5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="5" fill="${c}"/>`).join('')}`;
const arrow = (d, c, w = 6) => line(d, c, w);

/* ---------- Cats ---------- */
// f fur, d darker marks, e eyes, mark, gear: what they wear at work
const LOOK = {
  muop: { f: '#b08a5c', d: '#6b4a2c', e: '#b7e36a', mark: 'tabby', gear: 'helmet', bg: '#f3c766' },
  mun: { f: '#33343f', d: '#22232c', e: '#ffd45a', mark: 'plain', gear: 'visor', bg: '#f08a5b' },
  tamthe: { f: '#fff0dc', d: '#e08a3a', e: '#7fd0c0', mark: 'calico', gear: 'scarf', bg: '#8fd0c4' },
  xiem: { f: '#f0dcbe', d: '#6a4a3c', e: '#6cb6ef', mark: 'siam', gear: 'glasses', bg: '#b9a4dc' },
  vang: { f: '#f0a04a', d: '#c9702a', e: '#5fae62', mark: 'tabby', gear: 'cap', bg: '#8fb8e0' },
  stray: { f: '#8c97a3', d: '#5f6a76', e: '#ffe27a', mark: 'patch', gear: 'bag', bg: '#d8c7a6' },
  // The rest only sit at the table.
  kem: { f: '#fdf6ea', d: '#e5d3b8', e: '#7ab8e8', mark: 'plain', gear: 'bow', bg: '#f2a1a8' },
  sua: { f: '#e9e4dd', d: '#8d8a88', e: '#e7b04a', mark: 'patch', gear: 'band', bg: '#7fb58f' },
  bun: { f: '#7a4f3a', d: '#4f3124', e: '#9be0d0', mark: 'plain', gear: 'earring', bg: '#e8c98a' },
  khoi: { f: '#a9b4c6', d: '#78849a', e: '#f4f07a', mark: 'tabby', gear: 'beanie', bg: '#d98aa6' },
};
export const SEATS = Object.keys(LOOK).filter((k) => k !== 'stray');
const MARK = {
  tabby: (L) => line('M50 28v10M41 30l2 8M59 30l-2 8M18 56l10 2M19 65l9-1M82 56l-10 2M81 65l-9-1', L.d, 4),
  plain: () => '',
  calico: (L) => `<path d="M52 28c18 0 31 10 32 27-12 4-22 0-26-8s-8-10-6-19z" fill="${L.d}"/><path d="M18 64c8-3 16 2 17 13-9-1-15-6-17-13z" fill="#4a4038"/>`,
  siam: (L) => `<ellipse cx="50" cy="63" rx="20" ry="18" fill="${L.d}" opacity=".85"/><path d="M21 42 24 14l18 14zM79 42 76 14 58 28z" fill="${L.d}"/>`,
  patch: (L) => `<path d="M17 50c2-14 12-20 24-21 5 12 3 28-9 33-8 2-15-4-15-12z" fill="${L.d}"/>`,
};
const GEAR = {
  helmet: `<path d="M19 38C20 17 34 8 50 8s30 9 31 30z" fill="${AMBER}"/><path d="M12 38h76c2 5-2 7-6 7H18c-4 0-8-2-6-7z" fill="#e0921a"/><path d="M45 9h10v29H45z" fill="#ffd06e"/>`,
  visor: `<path d="M20 32c0-16 14-24 30-24s30 8 30 24l-4 8H24z" fill="#4d6470"/><rect x="33" y="17" width="34" height="13" rx="4" fill="#8fe0d8"/><path d="M20 32h60" stroke="#2f424c" stroke-width="4"/>`,
  scarf: `<path d="M22 82c14 8 42 8 56 0l3 12c-18 7-44 7-62 0z" fill="${RED}"/>${dot(36, 90, 2.4, CREAM)}${dot(50, 92, 2.4, CREAM)}${dot(64, 90, 2.4, CREAM)}`,
  glasses: `<circle cx="36" cy="55" r="11" fill="rgba(255,255,255,.18)" stroke="${INK}" stroke-width="3.5"/><circle cx="64" cy="55" r="11" fill="rgba(255,255,255,.18)" stroke="${INK}" stroke-width="3.5"/><path d="M47 54c2-2 4-2 6 0" stroke="${INK}" stroke-width="3.5" fill="none"/>${line('M80 34l12-16', AMBER, 5)}`,
  cap: `<path d="M22 36c0-18 12-27 28-27s28 9 28 27z" fill="#2c4f7c"/><path d="M16 36c18-7 50-7 68 0 2 5-2 7-6 6-16-4-40-4-56 0-4 1-8-1-6-6z" fill="#1d3555"/><path d="M50 15l3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1z" fill="${AMBER}"/>`,
  bag: `<path d="M14 44 20 12l14 6 16-8 16 8 14-6 6 32c-20-8-52-8-72 0z" fill="#c99a5b"/><path d="M14 44c20-8 52-8 72 0" fill="none" stroke="#8f6633" stroke-width="3.5"/>`,
  bow: `<path d="M66 22 84 12v22zM66 22 50 14v18z" fill="${RED}"/>${dot(66, 23, 5, '#b52a20')}`,
  band: `<path d="M18 46C30 34 70 34 82 46l-1-9C68 25 32 25 19 37z" fill="${GREEN}"/>`,
  earring: `<circle cx="20" cy="32" r="5" fill="none" stroke="${AMBER}" stroke-width="3"/>`,
  beanie: `<path d="M21 38C21 18 34 10 50 10s29 8 29 28z" fill="${TEAL}"/><path d="M18 34h64v9H18z" fill="#14575c"/>${dot(50, 9, 6, CREAM)}`,
};
const EYES = {
  open: (e) => `<ellipse cx="36" cy="55" rx="7.5" ry="8.5" fill="${e}"/><ellipse cx="64" cy="55" rx="7.5" ry="8.5" fill="${e}"/><ellipse cx="36" cy="55" rx="2.6" ry="7" fill="${INK}"/><ellipse cx="64" cy="55" rx="2.6" ry="7" fill="${INK}"/>`,
  big: () => [36, 64].map((x) => `${dot(x, 55, 11, INK)}${dot(x - 3.5, 51, 4, '#fff')}${dot(x + 4, 59, 2, '#fff')}`).join(''),
  angry: (e) => `<path d="M26 47l19 8c-1 8-17 8-19-8zM74 47l-19 8c1 8 17 8 19-8z" fill="${e}"/>${dot(38, 54, 2.6, INK)}${dot(62, 54, 2.6, INK)}`,
  out: () => line('M29 49l13 12M42 49 29 61M58 49l13 12M71 49 58 61', INK, 4.5),
  shut: () => line('M28 56c4 4 12 4 16 0M56 56c4 4 12 4 16 0', INK, 4),
};
function cat(L, { eyes = 'open', mouth = 'smile', gear = true } = {}) {
  const ears = `<path d="M19 46 22 12l22 17zM81 46 78 12 56 29z" fill="${L.f}"/><path d="M26 34l1-13 9 8zM74 34l-1-13-9 8z" fill="${PINK}"/>`;
  const jaw = mouth === 'hiss' ? `<path d="M38 70h24c1 14-25 14-24 0z" fill="#8d1c1a"/><path d="M41 70l3 7 3-7zM53 70l3 7 3-7z" fill="#fff"/>` : line('M50 68v3c-3 5-9 5-11 1M50 71c3 5 9 5 11 1', INK, 3);
  const whisk = line('M8 60l16 3M8 71l16-2M92 60l-16 3M92 71l-16-2', L.f === '#33343f' ? '#8a8c9a' : '#fff', 2);
  return `${ears}<ellipse cx="50" cy="58" rx="34" ry="30" fill="${L.f}"/>${MARK[L.mark](L)}${EYES[eyes](L.e)}<path d="M45 64h10l-5 5z" fill="${PINK}"/>${jaw}${whisk}${gear && L.gear ? GEAR[L.gear] : ''}`;
}
// A painted cat has one face; a mood only tints it (.mm-round in meo-min.css).
export const catFace = (k, mood) => pic('cat', k, `mm-round ${mood?.eyes || ''}`.trim()) || svg(`<circle cx="50" cy="50" r="50" fill="${LOOK[k].bg}"/><g transform="translate(5 8) scale(.9)">${cat(LOOK[k], mood)}</g>`);
export const ghostFace = () => pic('cat', 'ma', 'mm-round') || svg(`<circle cx="50" cy="50" r="50" fill="#27445a"/><path d="M20 90V46L24 18l16 12c6-3 14-3 20 0l16-12 4 28v44l-10-8-10 8-10-8-10 8-10-8z" fill="#e3f4ff" opacity=".92"/>${dot(38, 52, 6, '#27445a')}${dot(62, 52, 6, '#27445a')}<ellipse cx="50" cy="66" rx="5" ry="7" fill="#27445a"/>`);

/* ---------- Card pictures ---------- */
const ART = {
  tin: at(50, 60, 1, `${fuse()}${tin(STEEL, RED, `<g transform="scale(.9)">${dot(-7, -2, 5, CREAM)}${dot(7, -2, 5, CREAM)}${dot(-7, -2, 2, INK)}${dot(7, -2, 2, INK)}${line('M-8 8 8 8M-4 5v6M0 5v6M4 5v6', CREAM, 2)}</g>`)}${at(-2, -60, 1, spark())}`),
  drum: at(50, 54, 1.05, drum()),
  snip: `${at(50, 80, 0.75, tin())}${line('M50 63c0-10 8-10 8-18', '#7a5a3a', 4.5)}${line('M58 34c0-8-6-8-5-16', '#7a5a3a', 4.5)}${line('M34 48 78 34M34 34 78 48', STEEL, 6)}<circle cx="24" cy="29" r="9" fill="none" stroke="${GREEN}" stroke-width="6"/><circle cx="24" cy="53" r="9" fill="none" stroke="${GREEN}" stroke-width="6"/>`,
  slip: `<path d="M8 78h84" stroke="${INK}" stroke-width="4"/><path d="M14 74c4-22 22-30 42-28 8-14 20-16 26-10l5-9 3 12c6 8 0 16-8 18-2 8-4 12-4 17h-9l-2-9c-12 4-22 3-30 1l-3 8h-9l2-9c-5-1-7 4-13 9z" fill="#3a3f52"/>${dot(80, 42, 2.6, AMBER)}${line('M14 52H4M18 62H2M22 43H10', TEAL, 3.5)}`,
  shift: `<circle cx="50" cy="48" r="34" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>${line('M50 26v22l14 9', INK, 5)}${[0, 90, 180, 270].map((a) => `<path d="M50 19v6" stroke="${INK}" stroke-width="4" transform="rotate(${a} 50 48)"/>`).join('')}<rect x="54" y="62" width="38" height="28" rx="8" fill="${RED}"/><text x="73" y="83" text-anchor="middle" font-size="21" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif">×2</text>`,
  lamp: `<path d="M50 26 96 92H4z" fill="#ffe9a8" opacity=".85"/><path d="M32 28c0-12 8-18 18-18s18 6 18 18z" fill="${TEAL}"/><path d="M50 10V2" stroke="${INK}" stroke-width="5"/>${dot(50, 30, 7, AMBER)}${[26, 50, 74].map((x) => at(x, 76, 0.5, paper(fish(TEAL)))).join('')}`,
  churn: `${at(30, 40, 0.8, back, -24)}${at(52, 34, 0.8, back, 6)}${at(72, 46, 0.8, back, 28)}${line('M18 72c14 16 48 18 64 2M82 74l2-12M82 74l-13-2', AMBER, 6)}`,
  beg: cat(LOOK.sua, { eyes: 'big', gear: false }),
  hiss: `<path d="M50 2l9 15 17-9-1 19 20 2-12 15 14 12-18 7 5 18-18-4-5 18-13-13-14 12-2-19-19 3 8-18L4 50l17-9L11 25l20 0-2-19 15 11z" fill="${AMBER}"/><g transform="translate(17 18) scale(.66)">${cat(LOOK.mun, { eyes: 'angry', mouth: 'hiss', gear: false })}</g>`,
  back: `${arrow('M22 36h50M60 22l14 14-14 14', TEAL)}${arrow('M78 68H28M40 54 26 68l14 14', RED)}`,
  under: `${at(50, 34, 0.72, back)}${at(50, 46, 0.72, back)}${at(50, 58, 0.72, back)}${at(60, 78, 0.72, paper(fish(RED)), 80)}${line('M82 60v22', AMBER, 5)}`,
  sort: `${[24, 50, 76].map((x, i) => at(x, 56, 0.74, paper(`<text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="${[TEAL, RED, PLUM][i]}" font-family="Baloo 2,sans-serif">${[3, 1, 2][i]}</text>`))).join('')}${line('M24 28c10-14 40-14 50 0M74 28l1-11M74 28l-11-2', AMBER, 5)}`,
  point: `<circle cx="50" cy="48" r="36" fill="none" stroke="${RED}" stroke-width="6"/>${line('M50 4v16M50 76v16M6 48h16M78 48h16', RED, 6)}<g transform="translate(26 25) scale(.48)">${cat(LOOK.kem, { gear: false, eyes: 'big' })}</g>`,
  sand: `<path d="M16 40h68l-8 46c-1 6-51 6-52 0z" fill="${BLUE}"/><path d="M16 40c0-8 68-8 68 0s-68 8-68 0z" fill="#e8c680"/><path d="M30 36c8-12 32-12 40 0z" fill="#f3d99c"/>${line('M44 28c-2-8 8-8 6-16', '#7a5a3a', 4)}${line('M18 44C14 4 86 4 82 44', STEEL, 4)}`,
  flip: `${at(50, 26, 0.62, back)}${at(50, 74, 0.62, paper(fish(RED)))}${arrow('M22 70V30M12 40l10-11 10 11', AMBER, 5)}${arrow('M78 30v40M68 60l10 11 10-11', AMBER, 5)}`,
  gone: `<rect x="30" y="10" width="46" height="78" rx="4" fill="#2c4550"/><path d="M34 14h38v70H34z" fill="#ffe9a8"/><path d="M34 84 60 74V22L34 14z" fill="${TEAL}"/>${dot(54, 50, 3, AMBER)}<path d="M66 84c14 0 26-4 24-16-1-7-9-6-8 0" fill="none" stroke="#3a3f52" stroke-width="7" stroke-linecap="round"/>${line('M8 34h14M4 50h16M8 66h14', RED, 4)}`,
  owl: `${[33, 67].map((x) => `${dot(x, 46, 22, '#3a3f52')}${dot(x, 46, 15, '#9be0d0')}${dot(x - 4, 41, 4.5, '#fff')}${dot(x, 46, 5, INK)}`).join('')}<path d="M48 40h4v10h-4z" fill="#3a3f52"/><path d="M12 30 18 10l16 14zM88 30 82 10 66 24z" fill="#3a3f52"/><path d="M45 62h10l-5 9z" fill="${AMBER}"/>${line('M22 84h56', TEAL, 6)}`,
  chief: `<g transform="translate(14 -2) scale(.72)">${cat(LOOK.vang, { eyes: 'shut', gear: false })}</g>${[14, 32, 50, 68, 86].map((x, i) => at(x, 80, 0.46, i === 2 ? paper(fish(RED)) : back, (x - 50) / 4)).join('')}<path d="M34 12l7 9 9-13 9 13 7-9 1 17H33z" fill="${AMBER}"/>`,
  sack: `<path d="M22 92c-6-34 0-62 14-74h28c14 12 20 40 14 74z" fill="#c99a5b"/><path d="M36 18c-6-4-8-10-6-14l20 6 20-6c2 4 0 10-6 14z" fill="#a87a3e"/>${line('M36 18h28', '#8f6633', 5)}${line('M36 52l9 9M45 52l-9 9M57 52l9 9M66 52l-9 9', INK, 4.5)}<path d="M40 78c6-5 14-5 20 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  rig: `<path d="M4 78h92v10H4z" fill="#2c4550"/>${[14, 32, 50, 68, 86].map((x) => dot(x, 83, 4, STEEL)).join('')}${[[26, 60], [74, 60]].map(([x, y]) => at(x, y, 0.62, `${fuse()}${tin(STEEL, RED, '')}`)).join('')}${at(50, 40, 0.7, `${fuse()}${tin(STEEL, RED, '')}${at(-2, -60, 1, spark())}`)}`,
  dab: `${at(44, 52, 1.15, paper(fish(TEAL)), -8)}<path d="M30 46c8-12 26-8 28 4s14 8 10 18-12 4-16 10-14 2-14-6-16-8-8-26z" fill="${RED}"/>${line('M64 34 86 10', '#8f6633', 7)}<path d="M54 46c0-8 6-13 12-12l3 3c1 6-5 12-15 9z" fill="${RED}"/>`,
  recall: `${at(50, 72, 0.9, `<path d="M-40-14h80l-7 34h-66z" fill="#c99a5b"/><path d="M-40-14h80v8h-80z" fill="#a87a3e"/>`)}${at(28, 34, 0.6, paper(fish(TEAL)), -18)}${at(52, 26, 0.6, paper(fish(RED)), 4)}${at(74, 36, 0.6, paper(fish(PLUM)), 22)}${line('M28 54v-2M52 48v-2M74 54v-2', INK, 4)}`,
  growl: `<g transform="translate(-12 14) scale(.68)">${cat(LOOK.mun, { eyes: 'angry', mouth: 'hiss', gear: false })}</g><g transform="translate(112 14) scale(-.68 .68)">${cat(LOOK.vang, { eyes: 'angry', mouth: 'hiss', gear: false })}</g><path d="M52 2 42 24h10l-6 20 18-26H53l7-16z" fill="${AMBER}"/>`,
  belt: `<path d="M4 40c20 10 72 10 92 0v20c-20 10-72 10-92 0z" fill="#8f5a2c"/><rect x="40" y="42" width="20" height="24" rx="4" fill="${AMBER}"/><rect x="45" y="48" width="10" height="12" rx="2" fill="#8f5a2c"/><path d="M12 52h20v26c0 6-20 6-20 0zM68 52h20v26c0 6-20 6-20 0z" fill="#b87838"/>${at(22, 40, 0.5, paper(), -8)}${line('M74 52V30M82 52V34', STEEL, 5)}${dot(74, 28, 5, RED)}`,
  bury: `<path d="M4 62h92v34H4z" fill="#8f5a2c"/><path d="M28 62c4-12 40-12 44 0z" fill="#6f421c"/>${at(50, 52, 0.7, back, 14)}<path d="M50 78l-8-10h16z" fill="${AMBER}"/>${line('M82 60 92 20', '#8f6633', 6)}<path d="M74 58l14 4-3 14c-8 2-13-8-11-18z" fill="${STEEL}"/>`,
  share: `<path d="M50 34 94 92H6z" fill="#ffe9a8" opacity=".85"/><g transform="translate(-2 2) scale(.48)">${cat(LOOK.tamthe, { gear: false })}</g><g transform="translate(54 2) scale(.48)">${cat(LOOK.khoi, { gear: false })}</g>${[30, 50, 70].map((x) => at(x, 76, 0.48, paper(fish(TEAL)))).join('')}`,
  net: `<path d="M14 30c0 40 18 60 36 60s36-20 36-60z" fill="rgba(31,122,128,.18)"/>${line('M14 30c0 40 18 60 36 60s36-20 36-60M30 30c0 30 10 52 20 60M50 30v60M70 30c0 30-10 52-20 60M17 48h66M22 64h56M32 78h36', TEAL, 3)}<ellipse cx="50" cy="30" rx="36" ry="8" fill="none" stroke="#8f6633" stroke-width="6"/>${at(50, 56, 1, fish(RED), -20)}`,
  swipe: `${at(64, 40, 1, paper(fish(RED)), 16)}${at(40, 66, 1.8, paw(), 34)}${line('M10 30h18M6 44h14M18 16h20', AMBER, 4)}`,
  ninth: `<circle cx="50" cy="46" r="40" fill="#ffe9a8"/><g transform="translate(18 14) scale(.64)">${cat(LOOK.kem, { eyes: 'shut', gear: false })}</g><ellipse cx="50" cy="10" rx="20" ry="5" fill="none" stroke="${AMBER}" stroke-width="5"/><circle cx="78" cy="76" r="18" fill="${GREEN}"/><text x="78" y="86" text-anchor="middle" font-size="28" font-weight="800" fill="#fff" font-family="Baloo 2,sans-serif">9</text>`,
  dive: `<path d="M20 40h60l-6 50c-1 5-47 5-48 0z" fill="#5f7a84"/>${line('M36 50l3 34M50 50v34M64 50l-3 34', '#3f565f', 4)}<path d="M12 34c0-5 76-5 76 0v7H12z" fill="#8fa8b1"/><path d="M36 34c-4-14 6-26 14-24 10 2 10 14 14 24z" fill="${LOOK.vang.f}"/><path d="M50 12c2-12 18-10 16 2" fill="none" stroke="${LOOK.vang.d}" stroke-width="6" stroke-linecap="round"/>${at(78, 22, 0.5, paper(fish(TEAL)), 24)}`,
};
for (const k of ['muop', 'mun', 'tamthe', 'xiem', 'vang', 'stray']) ART[k] = cat(LOOK[k]);
const SPIRIT = '#d9f0ff', MIST = '#7fb2d6';
const wisp = `<path d="M22 88V44L26 18l14 11c6-3 14-3 20 0l14-11 4 26v44l-9-8-9 8-10-8-10 8-9-8z" fill="${SPIRIT}"/>`;
const GART = {
  chill: `${wisp}${EYES.angry('#4a86b0')}${line('M44 70h12', '#4a86b0', 4)}${line('M8 30l8 4M8 42h9M92 30l-8 4M92 42h-9', MIST, 4)}`,
  gust: line('M10 34h52c16 0 14-20 2-18M10 52h70c16 0 14 22 0 20M10 70h40c12 0 12 16 2 16', SPIRIT, 7) + at(78, 28, 0.5, back, 30),
  dark: `<path d="M34 46c0-14 8-22 16-22s16 8 16 22c0 10-7 12-7 22H41c0-10-7-12-7-22z" fill="#45627a" stroke="${SPIRIT}" stroke-width="4"/><path d="M42 72h16v10H42z" fill="${MIST}"/>${line('M16 14 84 88', RED, 7)}`,
  rattle: [[22, 30], [36, 44], [50, 58], [64, 72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="8" transform="rotate(45 ${x} ${y})" fill="none" stroke="${SPIRIT}" stroke-width="6"/>`).join('') + dot(80, 84, 12, MIST),
  nudge: `${at(50, 60, 0.9, back, 18)}${at(26, 30, 1.2, paw(SPIRIT), 130)}${line('M74 36v26M66 54l8 9 8-9', AMBER, 5)}`,
};
const cardArt = (k) => pic('card', k) || svg(ART[k] || '');

/* ---------- Faces ---------- */
// The name sits on top: in a fan that is the part you can read.
export function cardFace(c, attrs = '', cls = '') {
  const C = CARDS[c.k], img = !!MM_IMG.card?.[c.k];
  return `<button class="mmc f-${C.c}${isCat(c.k) ? ' k-' + c.k : ''}${img ? ' pic' : ''} ${cls}" data-info="mm:card:${c.k}" ${attrs} title="${C.n}: ${C.d}"><b>${C.n}</b>${cardArt(c.k)}${c.dab ? `<i class="mm-paint" title="${t`Bị Mark: cả bàn đều thấy`}"></i>` : ''}${c.belt ? `<i class="mm-clip">${t`trong tháp`}</i>` : ''}</button>`;
}
export const ghostCard = (c, attrs = '', cls = '') => `<button class="mmc f-ghost${MM_IMG.ghost?.[c.k] ? ' pic' : ''} ${cls}" data-info="mm:ghost:${c.k}" ${attrs} title="${GHOSTS[c.k].n}: ${GHOSTS[c.k].d}"><b>${GHOSTS[c.k].n}</b>${pic('ghost', c.k) || svg(GART[c.k])}</button>`;
export const backFace = (attrs = '', cls = '', tag = 'span') => `<${tag} class="mmc mm-back ${cls}" ${attrs}>${MM_IMG.back ? `<img src="${MM_IMG.back}" alt="">` : svg(`<circle cx="50" cy="50" r="33" fill="none" stroke="${CREAM}" stroke-width="3" stroke-dasharray="7 6"/>${at(50, 50, 1.7, fish())}`)}</${tag}>`;
export const icon = (k) => svg(ART[k]);

/* ---------- Pieces for prompts and effects ---------- */
const MOVE = {
  pounce: at(50, 52, 3, paw('#ffb52e')),
  dodge: `<path d="M14 74c4-30 24-44 40-38 4-12 14-16 22-14l10-10 2 14c6 8 2 16-6 18-2 18-10 30-24 34" fill="none" stroke="${SPIRIT}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${line('M8 40h14M4 54h12', TEAL, 5)}`,
  feint: `<path d="M10 50c12-22 68-22 80 0-12 22-68 22-80 0z" fill="${CREAM}"/>${dot(50, 50, 15, PLUM)}<ellipse cx="50" cy="50" rx="5" ry="14" fill="${INK}"/>${line('M14 22 86 78', RED, 6)}`,
};
export const moveIcon = (k) => pic('move', k, 'mm-round') || svg(MOVE[k]);
export const PIECE = {
  tin: svg(at(50, 66, 1, `${fuse()}${tin(STEEL, RED, `${dot(-7, -2, 5, CREAM)}${dot(7, -2, 5, CREAM)}${dot(-7, -2, 2, INK)}${dot(7, -2, 2, INK)}`)}`)),
  plain: svg(at(50, 55, 1.2, tin())),
  drum: svg(at(50, 54, 1.15, drum())),
  spark: svg(at(50, 50, 3, spark())),
  scissors: svg(`${line('M26 26 90 62M26 74 90 38', STEEL, 8)}<circle cx="16" cy="22" r="11" fill="none" stroke="${GREEN}" stroke-width="7"/><circle cx="16" cy="78" r="11" fill="none" stroke="${GREEN}" stroke-width="7"/>`),
  bucket: svg(ART.sand), sack: svg(ART.sack), net: svg(ART.net), belt: svg(ART.belt), lamp: svg(ART.lamp), chain: svg(GART.rattle), bolt: svg(`<path d="M58 2 22 56h22l-8 42 42-58H54z" fill="${AMBER}"/>`),
  splat: svg(`<path d="M50 14c14-12 22 4 18 14s20 2 22 18-20 10-18 22-18 24-26 10-22 10-30-4 12-16 2-26S14 22 28 24 40 22 50 14z" fill="${RED}"/>`),
  paw: svg(at(50, 52, 2.8, paw())),
  eyes: svg(`<g transform="translate(0 -2)">${EYES.big()}</g>`, '18 36 64 34'),
  ghost: svg(`${wisp}${dot(40, 50, 5, '#27445a')}${dot(60, 50, 5, '#27445a')}`),
  hiss: svg(ART.hiss),
  star: svg(`<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z" fill="${AMBER}"/>`),
};
// Pictures for the front page and the guide.
export const homeArt = () => (MM_IMG.home ? `<img src="${MM_IMG.home}" alt="">` : `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#0e3540" d="M0 0h400v240H0z"/><path d="M70 0 10 170h160zM330 0l-70 170h170z" fill="#ffe9a8" opacity=".13"/><path d="M40 0h60v12H40zM300 0h60v12h-60z" fill="${AMBER}"/>${[20, 110, 290, 360].map((x, i) => `<rect x="${x - 18}" y="${60 + (i % 2) * 14}" width="56" height="${100 - (i % 2) * 14}" fill="#14505a"/>`).join('')}<path d="M0 182h400v22H0z" fill="#2c4550"/><path d="M0 204h400v36H0z" fill="#0a2730"/>${Array.from({ length: 14 }, (_, i) => dot(14 + i * 29, 193, 7, STEEL)).join('')}${at(70, 150, 1, tin())}${at(330, 150, 1, tin(STEEL, PLUM))}${at(200, 146, 1.25, `${fuse()}${tin(STEEL, RED, `${dot(-7, -2, 5, CREAM)}${dot(7, -2, 5, CREAM)}${dot(-7, -2, 2, INK)}${dot(7, -2, 2, INK)}`)}${at(-2, -60, 1.3, spark())}`)}<g transform="translate(92 92) scale(.9)">${cat(LOOK.muop, { eyes: 'big' })}</g><g transform="translate(222 92) scale(.9)">${cat(LOOK.mun, { eyes: 'big' })}</g></svg>`);
