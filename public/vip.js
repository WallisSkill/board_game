// VIP: a month of supporting the site with real money (src/vip.js takes the payment). It never makes anybody stronger in
// a game and never moves a rating: a frame and a badge to wear while it lasts, a name of another colour in the chat, and
// a higher limit to the coins of a day. Shared by the server and the pages.
import { loc } from './i18n.js';
import { CAP } from './quests.js';

export const PRICE = 29000; // đồng, for DAYS
export const DAYS = 30;
export const VIP_CAP = Math.round(CAP * 1.5); // coins a day from games, instead of CAP
// What only VIP can wear. Not sold, not kept: once VIP runs out it comes off.
export const VIP_ITEMS = loc({
  'frame:vip': { kind: 'frame', name: 'Khung VIP', level: 4, art: 'crown|#fff6cf #e0a514 #fff3b8 #b06c0a|#ffd24a #ffffff #8a5206|#ffd75e' },
  'badge:vip': { kind: 'badge', name: 'Huy hiệu VIP' },
}, ['name']);
// VIP for good: only the owner's page gives it (and the owner has it). What is sold is always DAYS.
export const FOREVER = 253402300799000; // the end of the year 9999
export const forever = (until) => +until >= FOREVER;
export const isVip = (until, now = Date.now()) => +until > now;
export const capOf = (until, now = Date.now()) => (isVip(until, now) ? VIP_CAP : CAP);
