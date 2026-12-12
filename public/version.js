// Keeps open pages up to date. Every deploy has its own version (src/assets.js writes it into the page); when the
// server runs another one, the page reloads itself. Your seat is kept: the room and your token are remembered.
const MINE = document.querySelector?.('meta[name="version"]')?.content || '';
export const VERSION = MINE.slice(0, 8);
let last = 0;

// seen: a version the server just mentioned; nothing to do when it is this one.
export async function checkVersion(seen) {
  if (!MINE || seen === MINE) return;
  last = Date.now();
  let now;
  try {
    const r = await fetch('/version', { cache: 'no-store' });
    now = r.ok ? (await r.text()).trim() : '';
  } catch {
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

// Also when coming back to the tab, and now and then while it stays open.
const ask = () => !document.hidden && Date.now() - last > 60e3 && checkVersion();
if (MINE) {
  document.addEventListener('visibilitychange', ask);
  setInterval(ask, 5 * 60e3);
}
