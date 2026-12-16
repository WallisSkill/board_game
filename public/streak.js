// Checking in: a day on which somebody plays one game to the end with real people (the same games that bring coins,
// src/purse.js) counts. Day after day makes a streak; a day missed ends it, unless a freeze bought before covers that
// one day. Every day of a streak brings coins, more the longer it is, and some lengths a victory effect made for them
// alone (fx-scenes-streak.js), never sold, kept for good. The server decides; the pages read the same rules.
import { loc } from './i18n.js';

export const STEP = 5, MOST = 50; // coins on day n of a streak: STEP * n, at most MOST
export const coinsOn = (n) => Math.min(MOST, STEP * n);
export const ICE = 200; // what a freeze costs; nobody holds more than one
// The prizes, by the length that brings them. level: how rich it looks on the shelf (cosmetics.js).
export const MARKS = loc([
  { n: 3, look: 'moi-lua', name: 'Mồi Lửa', level: 2 },
  { n: 7, look: 'bay-nen', name: 'Bảy Ngọn Nến', level: 3 },
  { n: 14, look: 'vong-lua', name: 'Vòng Lửa', level: 4 },
  { n: 30, look: 'trang-ram', name: 'Trăng Rằm', level: 5 },
], ['name']);
export const markOf = (id) => MARKS.find((x) => `fx:${x.look}` === id) || null;
export const nextMark = (n) => MARKS.find((x) => x.n > n) || null;

// st: { n, best, last, ice } as kept (last: the last day checked in, days of public/quests.js dayOf), or null.
// What checking in on this day makes of it: { n, best, last, ice, iced: a freeze was used }, or null when the day is
// already in (or earlier than the last one, a game paid late).
export function checkIn(st, day) {
  if (st && st.last >= day) return null;
  const gap = st ? day - st.last : Infinity, iced = gap === 2 && st.ice > 0, n = gap === 1 || iced ? st.n + 1 : 1;
  return { n, best: Math.max(n, st?.best || 0), last: day, ice: (st?.ice || 0) - (iced ? 1 : 0), iced };
}
// The streak as it stands on this day, before playing: alive while yesterday is in, or the day before and a freeze
// is there to cover yesterday. today: whether today is in already.
export function standing(st, day) {
  if (!st) return { n: 0, today: false, ice: 0, best: 0 };
  const today = st.last === day, alive = today || st.last === day - 1 || (st.last === day - 2 && st.ice > 0);
  return { n: alive ? st.n : 0, today, ice: st.ice, best: st.best };
}
