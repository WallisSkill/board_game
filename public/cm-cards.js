// UNO: names, symbols and lobby text for every card, including the "UNO Flip!" and
// "UNO No Mercy" modes. Card faces are drawn by cardHTML in art.js with these symbols.
import { CARD_IMG } from './img/manifest.js';
import { t, loc } from './i18n.js';

export const CN = loc({ r: 'Đỏ', y: 'Vàng', g: 'Xanh lá', b: 'Xanh dương', v: 'Tím', o: 'Cam', t: 'Xanh ngọc', p: 'Hồng' });
export const VN = loc({ skip: 'Skip', rev: 'Reverse', '+1': 'Draw One', '+2': 'Draw Two', '+4': 'Draw Four', '+5': 'Draw Five', skipAll: 'Skip Everyone', flip: 'Flip', dump: 'Discard All' });
export const WVN = loc({ wild: 'Wild', '+4': 'Wild Draw Four', 'w+2': 'Wild Draw Two', wcol: 'Wild Draw Color', 'r+4': 'Wild Reverse Draw 4', '+6': 'Wild Draw 6', '+10': 'Wild Draw 10', roul: 'Wild Color Roulette' });
export const NIGHT = 'votp';

// Extra class for cardHTML: night faces of "UNO Flip!" (night colours, or a wild while the night side is up).
export const nightCls = (c, side) => (c && (NIGHT.includes(c.c) || (c.c === 'w' && (c.v === 'wcol' || side === 'D'))) ? ' dk' : '');

export const cardLabel = (c) => (c.c === 'w' ? WVN[c.v] || c.v : t`${VN[c.v] || c.v} ${CN[c.c] || ''}##lá`);
// What a card matches by, for hints: "số 7", "Draw Two"...
export const valName = (c) => (c.c === 'w' ? WVN[c.v] : VN[c.v] || t`số ${c.v}`);

// What a card does (reader.js). rules: those of the game it lies in.
export function cardText(c, { sevenZero = false, stack = true } = {}) {
  const n = { '+1': 1, '+2': 2, 'w+2': 2, '+4': 4, 'r+4': 4, '+5': 5, '+6': 6, '+10': 10 }[c.v];
  const pay = n && (stack ? t`Người kế tiếp phải rút ${n} lá và mất lượt, trừ khi đè tiếp được bằng một lá rút bằng hoặc lớn hơn.` : t`Người kế tiếp phải rút ${n} lá và mất lượt.`);
  if (c.c === 'w') {
    const any = t`Đánh lúc nào cũng được và bạn chọn màu mới.`;
    if (c.v === 'wcol' || c.v === 'roul') return `${any} ${t`Người kế tiếp rút tới khi gặp màu đó rồi mất lượt.`}`;
    if (c.v === 'r+4') return `${any} ${t`Chiều đánh đổi ngược lại.`} ${pay}`;
    if (c.v === '+4' || c.v === 'w+2') return `${any} ${pay} ${t`Chỉ đúng luật khi bạn không còn lá nào cùng màu đang chơi, người bị phạt có thể thách thức.`}`;
    return n ? `${any} ${pay}` : any;
  }
  const own = { skip: t`Người kế tiếp mất lượt.`, rev: t`Đổi chiều đánh. Khi chỉ còn 2 người thì giống Skip: bạn đánh tiếp.`, skipAll: t`Mọi người khác mất lượt, bạn đánh tiếp.`, flip: t`Cả ván lật sang mặt kia: bài trên tay, chồng rút và chồng bỏ.`, dump: t`Bỏ luôn mọi lá cùng màu trên tay bạn theo lá này.` }[c.v]
    || pay || (sevenZero && c.v === '7' ? t`Bạn đổi cả tay bài với một người tự chọn.` : sevenZero && c.v === '0' ? t`Mọi người chuyền cả tay bài cho người kế tiếp.` : '');
  return `${own ? own + ' ' : ''}${t`Đánh được khi cùng màu hoặc cùng số, cùng ký hiệu với lá trên cùng.`}`;
}

const svg = (inner, extra = '') => `<svg viewBox="0 0 24 24" ${extra}>${inner}</svg>`;
const st = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
// Symbols for the new cards (the classic ones live in art.js).
export const XSYM = {
  'w+2': '+2',
  // A barred circle ringed by the other seats.
  skipAll: svg(`<circle cx="12" cy="12" r="6.5" ${st}/><path d="M7.6 16.4l8.8-8.8" ${st}/><circle cx="12" cy="2.6" r="1.8" fill="currentColor"/><circle cx="21.4" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="21.4" r="1.8" fill="currentColor"/><circle cx="2.6" cy="12" r="1.8" fill="currentColor"/>`),
  // A half-light, half-dark disc with a turning chevron.
  flip: svg(`<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 3.4a8.6 8.6 0 0 1 0 17.2z" fill="currentColor"/><path d="M9.4 7.6L6.2 12l3.2 4.4" ${st}/>`),
  // Three cards sliding down into a tray.
  dump: svg(`<path d="M6 3h7v9H6zM9 5h7v9H9z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 15v4M9.5 16.8L12 19.3l2.5-2.5M4 18v3h16v-3" ${st}/>`),
  // A crosshair: hunt down one colour.
  wcol: svg(`<circle cx="12" cy="12" r="8" ${st}/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5" ${st}/>`),
  // A spinning wheel with a pointer.
  roul: svg(`<circle cx="12" cy="13" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 13l0-8.5M12 13l7.4 4.2M12 13l-7.4 4.2" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="13" r="2" fill="currentColor"/><path d="M9.5 1h5L12 4.6z" fill="currentColor"/>`),
  // A 4 between reverse arrows.
  'r+4': svg(`<path d="M5 4.5h13l-2.6-2.6M19 19.5H6l2.6 2.6" ${st}/><text x="12" y="15.6" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" font-family="Baloo 2,sans-serif">+4</text>`),
};
// Painted emblem for the centre circle, or '' when there is none and the symbol should be drawn.
export const emblem = (c, dark) => {
  const src = (dark && CARD_IMG[c.v + '-dk']) || CARD_IMG[c.v];
  return src ? `<img class="emb" src="${src}" alt="" draggable="false" decoding="sync">` : '';
};
// Short text for the small faces shown on opponents' hands and the draw pile.
const SHORT = { skip: '⊘', rev: '⇄', skipAll: '⊛', flip: '◐', dump: '⇣', wild: '✦', wcol: '◎', roul: '✺', 'w+2': '+2', 'r+4': '⇄4' };
const short = (f) => SHORT[f.v] || f.v;

// A small face, for the turned-down side of opponents' cards (no button: not playable).
export const miniHTML = (f, dark) => `<span class="mini ${f.c}${dark ? ' dk' : ''}" title="${cardLabel(f)}">${short(f)}</span>`;
// The top of the draw pile in "UNO Flip!" shows its other face.
export const deckFaceHTML = (f, dark) => `<span class="dface card ${f.c}${dark ? ' dk' : ''}" aria-label="${t`Mặt sau lá trên cùng: ${cardLabel(f)}`}"><b>${emblem(f, dark) || XSYM[f.v] || (f.c === 'w' ? '✦' : short(f))}</b></span>`;

export const MODE_NAME = loc({ flip: 'UNO Flip!', nomercy: 'UNO No Mercy' });
export const modeOf = (o) => (o.flip ? 'flip' : o.nomercy ? 'nomercy' : null);

// Lobby: the two mode toggles and which classic toggles still apply.
export const MODE_HINT = loc({
  flip: 'Bộ 232 mặt in trên 116 lá. Mặt Sáng gần bài thường, có Draw One và Flip; Mặt Tối có Draw Five, Skip Everyone, Wild Draw Color và bốn màu Tím, Cam, Xanh ngọc, Hồng. Đánh Flip là cả ván lật sang mặt kia. Bạn nhìn thấy mặt sau bài của người khác.',
  nomercy: 'Bộ 142 lá: Draw Four, Discard All, Skip Everyone, Wild Reverse Draw 4, Wild Draw 6, Wild Draw 10, Wild Color Roulette. Luôn cộng dồn. Không đánh được thì rút tới khi đánh được. Lá 7 đổi bài với một người, lá 0 chuyền bài cả bàn. Ôm từ 25 lá là bị loại.',
});
// For each classic toggle: null = applies as usual, otherwise { forced: value, note }.
export function toggleNote(key, o) {
  if (o.nomercy && key === 'stack') return { forced: true, note: t('Luôn bật trong UNO No Mercy: đè lá rút bằng lá rút bằng hoặc lớn hơn.') };
  if (o.nomercy && key === 'challenge') return { forced: false, note: t('Không áp dụng trong UNO No Mercy.') };
  if (o.flip && key === 'stack') return { note: t('UNO Flip!: Draw One đè Draw One, Wild Draw Two đè cả hai; Mặt Tối Draw Five đè Draw Five.') };
  if (o.flip && key === 'challenge') return { note: t('UNO Flip!: áp dụng cho lá Wild Draw Two ở Mặt Sáng.') };
  if ((o.flip || o.nomercy) && key === 'noWildLast') return { note: o.flip ? t('Áp dụng cho mọi lá đổi màu của chế độ này (Wild Draw Two, Wild Draw Color).') : t('Áp dụng cho mọi lá đổi màu của chế độ này (Wild Reverse Draw 4, Wild Draw 6/10, Wild Color Roulette).') };
  return null;
}
export function modeRules(o) {
  if (o.flip)
    return [t('Đánh lá cùng màu hoặc cùng số/ký hiệu. Không đánh được thì rút 1 lá.'), t('Mặt Sáng: Draw One, Reverse, Skip, Flip, Wild, Wild Draw Two.'), t('Mặt Tối: Draw Five, Reverse, Skip Everyone (bạn đánh tiếp), Flip, Wild, Wild Draw Color (người sau rút tới khi gặp màu bạn chọn).'), t('Flip: mọi lá trên bàn, trong nọc và trên tay đều lật sang mặt kia.'), t('Còn 2 lá thì bấm Hô UNO trước khi đánh lá áp chót.')];
  if (o.nomercy)
    return [t('Đánh lá cùng màu hoặc cùng số/ký hiệu. Không đánh được thì rút tới khi đánh được.'), t('Lá rút luôn cộng dồn: đè bằng lá rút bằng hoặc lớn hơn, người cuối cùng rút hết.'), t('Discard All: bỏ luôn mọi lá cùng màu trên tay. Skip Everyone: bạn đánh tiếp. Wild Color Roulette: người sau rút tới khi gặp màu bạn chọn.'), t('Lá 7: đổi cả tay bài với một người. Lá 0: mọi người chuyền bài cho người kế tiếp.'), t('Ôm từ 25 lá là bị loại. Hết bài hoặc là người cuối cùng trụ lại thì thắng.')];
  return [t('Đánh lá cùng màu hoặc cùng số/ký hiệu với lá trên cùng.'), t('Không đánh được thì rút 1 lá; đánh được thì đánh luôn, không thì qua lượt.'), t('Skip, Reverse, Draw Two, Wild, Wild Draw Four.'), t('Còn 2 lá thì bấm Hô UNO trước khi đánh lá áp chót.')];
}
