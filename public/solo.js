// Playing against the bots without a server: the rules (public/games/) run right here in the browser. To the rest of
// the page it looks like a room with one person in it: the same messages go in, the same states come out.
import { m as say, getLang, setLang } from './i18n.js';

const LOAD = {
  'xep-mau': () => import('./games/colors.js'),
  'mien-tay': () => import('./games/mien-tay.js'),
  'meo-min': () => import('./games/meo-min.js'),
  'ham-nguc': () => import('./games/dungeon.js'),
  coup: () => import('./games/coup.js'),
  'ca-ngua': () => import('./games/ca-ngua.js'),
  'ty-phu': () => import('./games/ty-phu.js'),
  'dung-vao': () => import('./games/dung-vao.js'),
};
export const hasBots = (game) => game in LOAD;
const ME = 'me';

// The rules speak Vietnamese, the language every message is keyed by; the page translates what comes out. Nothing
// else can run in between, so the page never notices.
function inSource(run) {
  const was = getLang();
  setLang('vi');
  try {
    return run();
  } finally {
    setLang(was);
  }
}
const copy = (x) => JSON.parse(JSON.stringify(x));
// A saved game goes on where it was: every moment in it moves along by the time that has passed.
const later = (x, ms) => (typeof x === 'number' ? (x > 1e12 ? x + ms : x) : Array.isArray(x) ? x.map((y) => later(y, ms)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, later(y, ms)])) : x);
const box = {
  get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => { try { v ? sessionStorage.setItem(k, JSON.stringify(v)) : sessionStorage.removeItem(k); } catch {} },
};

// opts: the choices from last time. emit(message): what a server would have sent. Returns { send(message), close() }.
export async function openSolo(game, { name, opts, emit }) {
  const E = await LOAD[game](), key = 'bc-solo-' + game;
  const room = { code: 'solo', game, host: ME, opts: inSource(() => E.cleanOpts({ ...E.defaults(), ...opts })), players: [{ id: ME, name, online: true }], solo: true };
  let g = null, timer = null, closed = false;

  function push() {
    if (closed) return;
    clearTimeout(timer);
    box.set(key, g && { g, opts: room.opts, at: Date.now() });
    const won = g && E.outcome(g), seats = g?.ps || [];
    emit({ t: 'state', me: ME, now: Date.now(), room: { ...copy(room), players: room.players.map((p) => ({ ...p, i: seats.findIndex((x) => x.id === p.id) })), ...(won && { won }) }, view: g && inSource(() => copy(E.view(g, ME))) });
    const ms = g && E.nextTick(g);
    if (ms != null) timer = setTimeout(tick, Math.max(50, ms));
  }
  function tick() {
    let moved = false;
    try {
      moved = inSource(() => E.tick(g));
    } catch (e) {
      return console.error(e);
    }
    if (moved) return push();
    const ms = E.nextTick(g); // too early, or nothing to do yet
    if (ms != null) timer = setTimeout(tick, Math.max(50, ms));
  }
  function send(msg) {
    try {
      inSource(() => {
        if (msg.t === 'opts' && !g) room.opts = E.cleanOpts({ ...room.opts, ...msg.opts });
        else if (msg.t === 'start' && !g) g = E.create(room.opts, [{ id: ME, name }]);
        else if (msg.t === 'act' && g) E.act(g, ME, msg.a || {}, true);
        else if (msg.t === 'lobby') g = null;
      });
    } catch (e) {
      if (!e.msg) console.error(e);
      return emit({ t: 'err', msg: e.msg || say('Có lỗi xảy ra.') });
    }
    push();
  }

  const saved = box.get(key);
  if (saved?.g && !['over', 'end'].includes(saved.g.phase)) {
    g = later(saved.g, Date.now() - saved.at);
    E.mend?.(g);
    room.opts = saved.opts;
    push();
  } else {
    send({ t: 'start' });
    if (!g) push(); // it cannot be dealt with these choices: show them
  }
  return {
    send,
    opts: () => room.opts,
    close() {
      closed = true;
      clearTimeout(timer);
    },
  };
}
