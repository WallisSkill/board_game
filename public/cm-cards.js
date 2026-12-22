// UNO: names, symbols and lobby text for every card, including the "UNO Flip!" and
// "UNO No Mercy" modes. Card faces are drawn by cardHTML in art.js with these symbols.
import { CARD_IMG } from './img/manifest.js';
import { t, loc } from './i18n.js';

export const CN = loc({ r: 'Đỏ', y: 'Vàng', g: 'Xanh lá', b: 'Xanh dương', v: 'Tím', o: 'Cam', t: 'Xanh ngọc', p: 'Hồng' });
export const VN = loc({ skip: 'Skip', rev: 'Reverse', '+1': 'Draw One', '+2': 'Draw Two', '+4': 'Draw Four', '+5': 'Draw Five', skipAll: 'Skip Everyone', flip: 'Flip', dump: 'Discard All' });
export const WVN = loc({ wild: 'Wild', '+4': 'Wild Draw Four', 'w+2': 'Wild Draw Two', wcol: 'Wild Draw Color', 'r+4': 'Wild Reverse Draw 4', '+6': 'Wild Draw 6', '+10': 'Wild Draw 10', roul: 'Wild Color Roulette',
  wdump: 'Đổi Màu Xả Sạch', 'r+8': 'Quay Đầu +8', fin: 'Đòn Kết Liễu', sd: 'Ngập Bài' });
// The two sides of a player's coin in "Vô Nhân Đạo".
export const COIN_NAME = loc({ mercy: 'Xu Cứu', x2: 'Xu Nhân Đôi' });
export const COIN_TEXT = loc({ mercy: 'Một lần mỗi ván, trong lượt của bạn: bỏ cả tay bài xuống đáy chồng bỏ và rút 7 lá mới. Đang bị phạt rút thì khỏi rút, nhưng mất lượt. Ôm từ 35 lá mà xu còn thì xu tự cứu bạn.', x2: 'Một lần mỗi ván: đánh kèm một lá rút để nhân đôi lá đó, ví dụ +8 thành +16. Người sau phải đè bằng lá rút từ 16 trở lên.' });
export const NIGHT = 'votp';

// Extra class for cardHTML: night faces of "UNO Flip!" (night colours, or a wild while the night side is up).
export const nightCls = (c, side) => (c && (NIGHT.includes(c.c) || (c.c === 'w' && (c.v === 'wcol' || side === 'D'))) ? ' dk' : '');

export const cardLabel = (c) => (c.c === 'w' ? WVN[c.v] || c.v : t`${VN[c.v] || c.v} ${CN[c.c] || ''}##lá`);
// What a card matches by, for hints: "số 7", "Draw Two"...
export const valName = (c) => (c.c === 'w' ? WVN[c.v] : VN[c.v] || t`số ${c.v}`);

// How many each draw card makes the next player draw.
export const DRAW_N = { '+1': 1, '+2': 2, 'w+2': 2, '+4': 4, 'r+4': 4, '+5': 5, '+6': 6, '+10': 10, 'r+8': 8 };
// What a card does (reader.js). rules: those of the game it lies in. c.x2: played with the Double Coin.
export function cardText(c, { sevenZero = false, stack = true, roulette = false, flipStack = false } = {}) {
  if (flipStack && c.v === 'flip') return `${cardText(c)} ${t`Hỗn Mang Quái Dị: đánh được cả lên chồng lá rút, chồng đó chuyển sang mặt kia cho người kế tiếp.`}`;
  if (c.x2 && DRAW_N[c.v]) return `${cardText({ c: c.c, v: c.v }, { sevenZero, stack, roulette })} ${t`Lá này đã được nhân đôi bằng Xu Nhân Đôi: rút ${2 * DRAW_N[c.v]} lá, người sau phải đè bằng lá rút từ ${2 * DRAW_N[c.v]} trở lên.`}`;
  const n = DRAW_N[c.v];
  const pay = n && (stack ? t`Người kế tiếp phải rút ${n} lá và mất lượt, trừ khi đè tiếp được bằng một lá rút bằng hoặc lớn hơn.` : t`Người kế tiếp phải rút ${n} lá và mất lượt.`);
  if (c.c === 'w') {
    const any = t`Đánh lúc nào cũng được và bạn chọn màu mới.`;
    if (c.v === 'roul' && roulette) return t`Đánh lúc nào cũng được. Người kế tiếp chọn một màu, rút tới khi gặp màu đó (lá đổi màu không tính) rồi mất lượt; màu đó thành màu đang chơi.`;
    if (c.v === 'wcol' || c.v === 'roul') return `${any} ${t`Người kế tiếp rút tới khi gặp màu đó rồi mất lượt.`}`;
    if (c.v === 'r+4' || c.v === 'r+8') return `${any} ${t`Chiều đánh đổi ngược lại.`} ${pay}`;
    if (c.v === 'wdump') return `${any} ${t`Bạn chọn thêm một màu và bỏ luôn mọi lá màu đó trên tay.`}`;
    if (c.v === 'fin') return `${any} ${t`Bạn lật bài cho cả bàn xem. Người kế tiếp rút 1 lá cho mỗi lá chức năng hay đổi màu bạn đang cầm rồi mất lượt. Từ 7 lá như vậy trở lên thì người kế tiếp rút 25 lá, mọi người khác rút 5.`}`;
    if (c.v === 'sd') return `${any} ${t`Mọi người, kể cả bạn, rút cho đủ 24 lá.`}`;
    if (c.v === '+4' || c.v === 'w+2') return `${any} ${pay} ${t`Chỉ đúng luật khi bạn không còn lá nào cùng màu đang chơi, người bị phạt có thể thách thức.`}`;
    return n ? `${any} ${pay}` : any;
  }
  const own = { '10': t`Đánh xong bạn được đi thêm một lượt.`, skip: t`Người kế tiếp mất lượt.`, rev: t`Đổi chiều đánh. Khi chỉ còn 2 người thì giống Skip: bạn đánh tiếp.`, skipAll: t`Mọi người khác mất lượt, bạn đánh tiếp.`, flip: t`Cả ván lật sang mặt kia: bài trên tay, chồng rút và chồng bỏ.`, dump: t`Bỏ luôn mọi lá cùng màu trên tay bạn theo lá này.` }[c.v]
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
  'r+8': svg(`<path d="M5 4.5h13l-2.6-2.6M19 19.5H6l2.6 2.6" ${st}/><text x="12" y="15.6" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" font-family="Baloo 2,sans-serif">+8</text>`),
  // A drain swallowing cards.
  wdump: svg(`<path d="M12 12m-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M12 12m-4.5 0a4.5 4.5 0 1 0 9 0" ${st}/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>`),
  // A sword striking down.
  fin: svg(`<path d="M12 2v13M8.5 15h7M12 15v4M10 21h4" ${st}/><path d="M4 8l3 2M20 8l-3 2M5 14l2-.5M19 14l-2-.5" ${st}/>`),
  // A wave.
  sd: svg(`<path d="M2 17c3 0 3-3 6-3s3 3 6 3 3-3 6-3 2 2 2 2M3 11c2-5 8-8 12-5-3 0-5 2-4 5" ${st}/>`),
};
// Painted emblem for the centre circle, or '' when there is none and the symbol should be drawn.
export const emblem = (c, dark) => {
  const src = (dark && CARD_IMG[c.v + '-dk']) || CARD_IMG[c.v];
  return src ? `<img class="emb" src="${src}" alt="" draggable="false" decoding="sync">` : '';
};
// A player's coin in "Vô Nhân Đạo" (painted when there is a picture): side null while not chosen yet.
export const coinHTML = (coin) => {
  const side = coin?.side, src = side && CARD_IMG['coin-' + side];
  const name = side ? COIN_NAME[side] : t('Chưa chọn xu');
  // data-coin / data-used: held or pointed at, coin-tip.js says what it does (data-used only for a player's own coin).
  return `<span class="coin${side ? ' ' + side : ''}${coin?.used ? ' used' : ''}" data-coin="${side || ''}"${coin && 'used' in coin ? ` data-used="${coin.used ? 1 : 0}"` : ''} aria-label="${name}${coin?.used ? ` · ${t`đã dùng`}` : ''}">${src ? `<img src="${src}" alt="" draggable="false">` : side === 'x2' ? '×2' : side ? '7' : '?'}</span>`;
};
// Short text for the small faces shown on opponents' hands and the draw pile.
const SHORT = { skip: '⊘', rev: '⇄', skipAll: '⊛', flip: '◐', dump: '⇣', wild: '✦', wcol: '◎', roul: '✺', 'w+2': '+2', 'r+4': '⇄4', 'r+8': '⇄8', wdump: '⇊', fin: '⚔', sd: '≋' };
const short = (f) => SHORT[f.v] || f.v;

// A small face, for the turned-down side of opponents' cards (no button: not playable).
export const miniHTML = (f, dark) => `<span class="mini ${f.c}${dark ? ' dk' : ''}" title="${cardLabel(f)}">${short(f)}</span>`;
// The top of the draw pile in "UNO Flip!" shows its other face.
export const deckFaceHTML = (f, dark) => `<span class="dface card ${f.c}${dark ? ' dk' : ''}" aria-label="${t`Mặt sau lá trên cùng: ${cardLabel(f)}`}"><b>${emblem(f, dark) || XSYM[f.v] || (f.c === 'w' ? '✦' : short(f))}</b></span>`;

export const MODE_NAME = loc({ flip: 'UNO Flip!', nomercy: 'UNO No Mercy', plus: 'Vô Nhân Đạo', chaos: 'Hỗn Mang Quái Dị' });
// The mode's name as HTML: "Vô Nhân Đạo" glows red (cm-modes.css).
export const modeLabel = (mode) => (mode === 'chaos' ? `<span class="chaos-name" data-t="${MODE_NAME.chaos}">${MODE_NAME.chaos}</span>` : mode === 'plus' ? `<span class="inhum" data-t="${MODE_NAME.plus}">${MODE_NAME.plus}</span>` : MODE_NAME[mode]);
export const modeOf = (o) => (o.chaos ? 'chaos' : o.flip ? 'flip' : o.plus ? 'plus' : o.nomercy ? 'nomercy' : null);

// Lobby: the two mode toggles and which classic toggles still apply.
export const MODE_HINT = loc({
  flip: 'Bộ 232 mặt in trên 116 lá. Mặt Sáng gần bài thường, có Draw One và Flip; Mặt Tối có Draw Five, Skip Everyone, Wild Draw Color và bốn màu Tím, Cam, Xanh ngọc, Hồng. Đánh Flip là cả ván lật sang mặt kia. Bạn nhìn thấy mặt sau bài của người khác.',
  nomercy: 'Bộ 168 lá: Draw Four, Discard All, Skip Everyone, Wild Reverse Draw 4, Wild Draw 6, Wild Draw 10, Wild Color Roulette. Luôn cộng dồn. Không đánh được thì rút tới khi đánh được. Lá 7 đổi bài với một người, lá 0 chuyền bài cả bàn. Ôm từ 25 lá là bị loại.',
  chaos: 'Mọi chế độ trộn vào nhau: bộ 200 lá hai mặt. Mặt Sáng là cả bộ Vô Nhân Đạo cộng Flip; Mặt Tối có Draw Five, Skip Everyone, Wild Draw Color và lá đổi màu nặng hơn. Luôn cộng dồn ở cả hai mặt, Flip đè được lên chồng lá rút. Mỗi người một xu. Ôm từ 55 lá mới bị loại. Phòng nhận 10 người.',
  plus: 'Chế độ bên trên thêm 24 lá: số 10 (đi thêm lượt), Đổi Màu Xả Sạch, Quay Đầu +8, Đòn Kết Liễu, Ngập Bài. Mỗi người thêm một xu dùng một lần: Xu Cứu (bỏ cả tay, rút 7 lá mới) hoặc Xu Nhân Đôi (nhân đôi một lá rút). Ôm từ 35 lá mới bị loại.',
});
// For each classic toggle: null = applies as usual, otherwise { forced: value, note }.
export function toggleNote(key, o) {
  if (o.chaos && key === 'stack') return { forced: true, note: t('Luôn bật trong Hỗn Mang Quái Dị, ở cả hai mặt: đè lá rút bằng lá rút bằng hoặc lớn hơn, hoặc bằng một lá Flip.') };
  if (o.chaos && key === 'challenge') return { forced: false, note: t('Không áp dụng trong Hỗn Mang Quái Dị.') };
  if (o.chaos && key === 'noWildLast') return { note: t('Áp dụng cho mọi lá đổi màu ở cả hai mặt.') };
  if (o.plus && key === 'stack') return { forced: true, note: t('Luôn bật trong Vô Nhân Đạo: đè lá rút bằng lá rút bằng hoặc lớn hơn (tính cả Xu Nhân Đôi).') };
  if (o.plus && key === 'challenge') return { forced: false, note: t('Không áp dụng trong Vô Nhân Đạo.') };
  if (o.nomercy && key === 'stack') return { forced: true, note: t('Luôn bật trong UNO No Mercy: đè lá rút bằng lá rút bằng hoặc lớn hơn.') };
  if (o.nomercy && key === 'challenge') return { forced: false, note: t('Không áp dụng trong UNO No Mercy.') };
  if (o.flip && key === 'stack') return { note: t('UNO Flip!: Draw One đè Draw One, Wild Draw Two đè cả hai; Mặt Tối Draw Five đè Draw Five.') };
  if (o.flip && key === 'challenge') return { note: t('UNO Flip!: áp dụng cho lá Wild Draw Two ở Mặt Sáng.') };
  if (o.plus && key === 'noWildLast') return { note: t('Áp dụng cho mọi lá đổi màu của chế độ này, kể cả Đổi Màu Xả Sạch xả hết tay.') };
  if ((o.flip || o.nomercy) && key === 'noWildLast') return { note: o.flip ? t('Áp dụng cho mọi lá đổi màu của chế độ này (Wild Draw Two, Wild Draw Color).') : t('Áp dụng cho mọi lá đổi màu của chế độ này (Wild Reverse Draw 4, Wild Draw 6/10, Wild Color Roulette).') };
  return null;
}
export function modeRules(o) {
  if (o.chaos)
    return [t('Bộ 200 lá hai mặt. Mặt Sáng: cả bộ Vô Nhân Đạo cộng 8 lá Flip. Mặt Tối (Tím, Cam, Xanh ngọc, Hồng): Draw Five, Reverse, Skip Everyone, Discard All, số 10, Flip, và lá đổi màu Wild Draw Color, Roulette, +6, +10, Quay Đầu +8, Xả Sạch, Reverse +4, Kết Liễu, Ngập Bài.'), t('Siêu cấp cộng: lá rút luôn cộng dồn ở cả hai mặt, +2 < +4 < +5 < +6 < +8 < +10. Đang bị phạt vẫn đánh được Flip: chồng lá rút chuyển sang mặt kia cho người kế tiếp.'), t('Xu Cứu và Xu Nhân Đôi dùng ở cả hai mặt. Roulette: người bị phạt chọn màu của mặt đang lên. Wild Draw Color: người đánh chọn màu.'), t('Lá 7 đổi bài, lá 0 chuyền bài. Không đánh được thì rút tới khi đánh được. Ôm từ 55 lá mới bị loại.')];
  if (o.flip)
    return [t('Đánh lá cùng màu hoặc cùng số/ký hiệu. Không đánh được thì rút 1 lá.'), t('Mặt Sáng: Draw One, Reverse, Skip, Flip, Wild, Wild Draw Two.'), t('Mặt Tối: Draw Five, Reverse, Skip Everyone (bạn đánh tiếp), Flip, Wild, Wild Draw Color (người sau rút tới khi gặp màu bạn chọn).'), t('Flip: mọi lá trên bàn, trong nọc và trên tay đều lật sang mặt kia.'), t('Còn 2 lá thì bấm Hô UNO trước khi đánh lá áp chót.')];
  if (o.plus)
    return [t('Gồm mọi luật của chế độ bên trên: cộng dồn, rút tới khi đánh được, 7 đổi bài, 0 chuyền bài; nhưng ôm từ 35 lá mới bị loại.'), t('Số 10: đi thêm lượt. Đổi Màu Xả Sạch: chọn màu để bỏ hết lá màu đó trên tay. Quay Đầu +8: đổi chiều, người sau rút 8; không đè được lên +10.'), t('Đòn Kết Liễu: lật bài, người sau rút 1 lá cho mỗi lá chức năng bạn cầm; từ 7 lá thì người sau rút 25, mọi người khác rút 5. Ngập Bài: mọi người rút cho đủ 24 lá.'), t('Đầu ván chọn mặt xu, dùng một lần: Xu Cứu bỏ cả tay và rút 7 lá mới, tự cứu khi bạn ôm 35 lá; Xu Nhân Đôi nhân đôi một lá rút.'), t('Wild Color Roulette: người bị phạt chọn màu rồi rút tới khi gặp màu đó.')];
  if (o.nomercy)
    return [t('Đánh lá cùng màu hoặc cùng số/ký hiệu. Không đánh được thì rút tới khi đánh được.'), t('Lá rút luôn cộng dồn: đè bằng lá rút bằng hoặc lớn hơn, người cuối cùng rút hết.'), t('Discard All: bỏ luôn mọi lá cùng màu trên tay. Skip Everyone: bạn đánh tiếp. Wild Color Roulette: người sau chọn màu rồi rút tới khi gặp màu đó.'), t('Lá 7: đổi cả tay bài với một người. Lá 0: mọi người chuyền bài cho người kế tiếp.'), t('Ôm từ 25 lá là bị loại. Hết bài hoặc là người cuối cùng trụ lại thì thắng.')];
  return [t('Đánh lá cùng màu hoặc cùng số/ký hiệu với lá trên cùng.'), t('Không đánh được thì rút 1 lá; đánh được thì đánh luôn, không thì qua lượt.'), t('Skip, Reverse, Draw Two, Wild, Wild Draw Four.'), t('Còn 2 lá thì bấm Hô UNO trước khi đánh lá áp chót.')];
}
