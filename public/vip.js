// VIP and SVIP: supporting the site with real money (src/vip.js takes the payment), for one month or several at a lower
// price. Neither ever makes anybody stronger in a game or moves a rating: things to wear while it lasts, a name of another
// colour in the chat, a higher limit to the coins of a day, and a few people they never meet in ranked play. SVIP has all
// of VIP and more. Shared by the server and the pages.
import { loc } from './i18n.js';
import { CAP } from './quests.js';

export const TIERS = ['vip', 'svip'];
export const MONTH = 30; // days
// [months, đồng]: the longer, the cheaper each month.
export const PLANS = {
  vip: [[1, 29000], [3, 79000], [6, 149000], [12, 279000]],
  svip: [[1, 79000], [3, 215000], [6, 405000], [12, 759000]],
};
export const priceOf = (tier, months) => PLANS[tier]?.find((p) => p[0] === months)?.[1] || null;
// What a plan saves against paying month by month, in %.
export const saving = (tier, months) => Math.round((1 - priceOf(tier, months) / (priceOf(tier, 1) * months)) * 100);
export const CAPS = { vip: Math.round(CAP * 1.5), svip: CAP * 2 }; // coins a day from games, instead of CAP
export const BLOCKS = { vip: 3, svip: 10 }; // people never met in ranked play
// What only VIP or SVIP can wear (tier: which is needed; SVIP may wear what VIP wears). Not sold, not kept: once it
// runs out it comes off.
export const VIP_ITEMS = loc({
  'frame:vip': { tier: 'vip', name: 'Khung VIP', level: 4, art: 'crown|#fff6cf #e0a514 #fff3b8 #b06c0a|#ffd24a #ffffff #8a5206|#ffd75e' },
  'badge:vip': { tier: 'vip', name: 'Huy hiệu VIP' },
  'frame:svip': { tier: 'svip', name: 'Khung SVIP', level: 5, art: 'gem|#ffffff #ff5cc8 #ffd24a #7a5cff #5affe0|#d8b4ff #ffffff #5a1a9c|#c08aff' },
  'badge:svip': { tier: 'svip', name: 'Huy hiệu SVIP' },
  'fx:svip': { tier: 'svip', name: 'Vương Miện Cầu Vồng' }, // fx-scenes-svip.js
  'name:vip': { tier: 'vip', name: 'Tên Hoàng Kim VIP', level: 4, art: 'shine|#e0a514 #fff3b8|#ffd75e' }, // the look of a name: cosmetics-list.js NAMES
  'name:svip': { tier: 'svip', name: 'Tên Thất Sắc SVIP', level: 5, art: 'royal|#ff5cc8 #ffd24a #7a5cff|#c08aff' },
}, ['name']);
// For good: only the owner's page gives it (and the owner has it). What is sold is always whole months.
export const FOREVER = 253402300799000; // the end of the year 9999
export const forever = (until) => +until >= FOREVER;
// u: { vip, svip }, until when (ms). The tier they have now, or null.
export const tierOf = (u, now = Date.now()) => (+u?.svip > now ? 'svip' : +u?.vip > now ? 'vip' : null);
export const isVip = (u, now = Date.now()) => !!tierOf(u, now);
export const capOf = (u, now = Date.now()) => CAPS[tierOf(u, now)] || CAP;
// May somebody with this tier wear what needs that one?
export const covers = (have, need) => !!have && (have === need || have === 'svip');
