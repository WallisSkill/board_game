// Keeps open pages up to date. Every deploy has its own version (src/assets.js writes it into the page); when the
// server runs another one, the page reloads itself. Your seat is kept: the room and your token are remembered.
const EVERY = 10 * 60e3; // each question is a billed request, and rooms name their version anyway
const MINE = document.querySelector?.('meta[name="version"]')?.content || '';
export const VERSION = MINE.slice(0, 8);
let last = Date.now(); // the page itself has just come from the server
let heard = '';

// seen: a version the server just mentioned; nothing to do when it is this one, or was already asked about (a room
// may run the old version for some minutes after a deploy).
export async function checkVersion(seen) {
  if (!MINE || seen === MINE || (seen && seen === heard)) return;
  heard = seen || heard;
  last = Date.now();
  let now;
  try {
    const r = await fetch('/version', { cache: 'no-store' });
    now = r.ok ? (await r.text()).trim() : '';
  } catch {
    heard = '';
    return; // offline: ask again later
  }
  if (!/^[\w-]{3,64}$/.test(now) || now === MINE) return;
  // Once per version, so a cache that keeps serving the old page cannot cause a loop.
  try {
    if (sessionStorage.getItem('bc-reloaded') === now) return;
    sessionStorage.setItem('bc-reloaded', now);
  } catch {
    return;
  }
  location.reload();
}

// Also every ten minutes while the tab is in front, and on coming back to it after at least that long.
const ask = () => !document.hidden && Date.now() - last >= EVERY && checkVersion();
if (MINE) {
  document.addEventListener('visibilitychange', ask);
  setInterval(ask, 60e3); // only looks at the clock
}
