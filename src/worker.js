import { DurableObject } from 'cloudflare:workers';
import * as werewolf from '../public/games/werewolf.js';
import * as colors from '../public/games/colors.js';
import * as mienTay from '../public/games/mien-tay.js';
import * as meoMin from '../public/games/meo-min.js';
import * as dungeon from '../public/games/dungeon.js';
import * as coup from '../public/games/coup.js';
import * as caNgua from '../public/games/ca-ngua.js';
import * as tyPhu from '../public/games/ty-phu.js';
import * as dungVao from '../public/games/dung-vao.js';
import * as phaAn from './pha-an.js'; // not under public/: it holds the solutions
import { m as say } from '../public/i18n.js';
import * as chat from './chat.js';
import * as voice from './voice.js';
import { Relay, relayed } from './relay.js';
import { serve } from './assets.js';
import { api, enabled, whoIs, maySit, eloOf, saveResult, seatOf, sitsIn } from './account.js';
import { changes, penalty, ladder } from './rank.js';
import { Friends, codeOf } from './friends.js';
import { makeLobby } from './lobby.js';
import { season } from './season.js';
import { avoidOf, rankText } from './staff.js';
import { tierOf } from '../public/vip.js';
import { pay, wearAt } from './purse.js';
import { SHORTEST } from '../public/quests.js';

// Text for players travels as messages (public/i18n.js): each browser turns them into its own language.
// Each game module exports: title, minPlayers, maxPlayers, defaults(), cleanOpts(opts), and optionally maxFor(opts)
// when the number of seats depends on the rules (the most of them is maxPlayers),
// create(opts, players), act(state, playerId, action, isHost), view(state, playerId),
// and optionally nextTick(state) -> ms | null, tick(state) -> changed? and chat(state, playerId) (see chat.js).
// For ranked matches (a game without ranked has no ladder): ranked { min, max, opts(n) }, create(…, { ban }) for a game with a clock on every wait,
// cards() and fits(state) (see bans.js),
// outcome(state) -> ids of the winners, or null while it goes on, isOut(state, playerId) and gone(state, playerId).
// deeds(state, playerId) -> what they did that a daily quest may ask for, unless it is noted on g.ps (games/deeds.js).
// Among friends leave(state, playerId) is asked instead of gone where there is one; false: nobody is left to play with.
const GAMES = { 'ma-soi': werewolf, 'xep-mau': colors, 'mien-tay': mienTay, 'meo-min': meoMin, 'ham-nguc': dungeon, coup, 'ca-ngua': caNgua, 'ty-phu': tyPhu, 'dung-vao': dungVao, 'pha-an': phaAn };
const ROOM_TTL = 24 * 3600 * 1000;
const TEAMS = ['ma-soi', 'mien-tay']; // sides win here, not single players
const RANK_JOIN = 30 * 1000; // a ranked room waits this long for everybody to appear, or the match is called off
const RANK_AWAY = 2 * 60 * 1000; // a player who lost the connection for longer has walked out
const RANK_DONE = 10 * 60 * 1000; // a finished ranked room stays open this long
const HOST_AWAY = 5 * 60 * 1000; // a room nobody is connected to closes after this long
// A host whose connection is gone for HOST_LEND (a reload is quicker) lends the room to somebody who is here, and has it
// back the moment they return. A line can also die without a word: a host who has not pinged for SILENT is asked, and is
// gone without an answer within ANSWER.
// Watching (S.watch, off unless the host allows it): whoever is let in sees the table as one of the players sees it, cards and
// all, and may look over another shoulder at any time. They have no seat: nothing they send reaches the game, they cannot
// write or talk, and they do not keep a room open. Everybody at the table is told who watches. Never in ranked matches.
const EYES = 20; // at most this many in one room
const SWAP_AGAIN = 20 * 1000; // after a no, before the same person is asked to change places again
const HOST_LEND = 10 * 1000, SILENT = 25 * 1000, ANSWER = 8 * 1000;
// What costs money here is the time a room is awake, not how many phones are connected. The sockets are therefore
// hibernatable: between events the room may be thrown out of memory while everybody stays connected, and the next
// event builds it again from storage ('s') and from what is attached to each socket ({ code, game, id, chat }).
// Anything else kept in memory must be fine to lose.
// A pending setTimeout keeps the room awake and an alarm does not, but an alarm costs a request and a written row.
// For waits of about this long both cost the same, so shorter ones (a bot thinking) use the timer.
const SHORT = 3000;
// How many seats the room has under these rules.
const capOf = (E, o) => (E.maxFor ? E.maxFor(o) : E.maxPlayers);

export const Lobby = makeLobby(GAMES);
export { Friends };
export { GAMES }; // for the tests

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws/rank') return queue(req, env, url.searchParams.get('game'));
    if (url.pathname === '/ws/friends') return here(req, env);
    const r = url.pathname.match(/^\/api\/room\/([A-Z0-9]{4,8})$/);
    if (r) return roomInfo(req, env.ROOMS.get(env.ROOMS.idFromName(r[1])));
    if (url.pathname.startsWith('/api/')) return api(req, env, GAMES);
    const m = url.pathname.match(/^\/ws\/([A-Z0-9]{4,8})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
      const headers = new Headers(req.headers);
      const who = await maySit(req, env);
      headers.set('x-member', who ? '1' : '');
      headers.set('x-name', encodeURIComponent(who?.name || ''));
      headers.set('x-uid', who?.id || '');
      headers.set('x-code', who?.id ? await codeOf(env, who) : '');
      // Where else they sit. The room they come to decides (see join).
      headers.set('x-room', who?.room || '');
      const other = who?.room && who.room !== m[1] ? await seatOf(env, who).catch(() => null) : null;
      headers.set('x-wear', who?.wear || '');
      headers.set('x-vip', { vip: '1', svip: '2' }[tierOf(who)] || ''); // their name has another colour in the chat
      headers.set('x-other', other ? JSON.stringify(other) : '');
      return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(new Request(req, { headers }));
    }
    return serve(req, env);
  },
};

async function queue(req, env, game) {
  if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
  if (!ladder(GAMES, game)) return new Response('No such game', { status: 404 });
  const user = enabled(req, env) && (await whoIs(req, env));
  if (!user) return new Response('Sign in first', { status: 401 });
  const at = await seatOf(env, user).catch(() => null);
  const refuse = (msg, code = 4003) => {
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    server.send(JSON.stringify(msg));
    server.close(code, msg.t);
    return new Response(null, { status: 101, webSocket: client });
  };
  if (user.rank_ban > Date.now()) return refuse({ t: 'err', msg: rankText(user) }, 4006); // banned from it (src/staff.js): the page stops looking
  if (at?.playing && !at.rank) return refuse({ t: 'busy', busy: at }); // a ranked match still running is found by the queue itself
  await season(env).catch((e) => console.error(e)); // a new season changes the rating they come with
  const headers = new Headers(req.headers);
  headers.set('x-uid', user.id);
  headers.set('x-name', encodeURIComponent(user.name));
  headers.set('x-elo', await eloOf(env, user.id, game));
  headers.set('x-game', game);
  headers.set('x-avoid', (await avoidOf(env, user.id)).join(' ')); // never matched with these (src/staff.js)
  return env.LOBBY.get(env.LOBBY.idFromName('lobby')).fetch(new Request(req, { headers }));
}

// An open page of somebody signed in: their friends see them, and invitations and messages arrive here.
async function here(req, env) {
  if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
  const user = enabled(req, env) && (await whoIs(req, env));
  if (!user) return new Response('Sign in first', { status: 401 });
  const headers = new Headers(req.headers);
  headers.set('x-uid', user.id);
  headers.set('x-code', await codeOf(env, user));
  return env.FRIENDS.get(env.FRIENDS.idFromName('friends')).fetch(new Request(req, { headers }));
}

// The front page asks whether a room it remembers still exists (GET), or leaves it (POST { token }).
async function roomInfo(req, room) {
  if (req.method !== 'POST') return Response.json(await room.info(), { headers: { 'Cache-Control': 'no-store' } });
  const { token } = await req.json().catch(() => ({}));
  await room.quit(String(token || ''));
  return Response.json({ ok: true });
}

const rid = (n = 8) => {
  const a = 'abcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (const b of crypto.getRandomValues(new Uint8Array(n))) s += a[b % a.length];
  return s;
};
const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || say('Người chơi');

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.socks = new Map(); // WebSocket -> player id
    this.eyes = new Map(); // WebSocket -> { name, uid, of } of somebody who only watches; of: whose view they want
    this.timer = null;
    this.chatSent = new WeakMap(); // WebSocket -> what chat.update() last sent there
    this.noSwap = new Map(); // who asked + who said no -> when; only the last seconds matter, so never stored
    this.chatTimes = new Map(); // player id -> recent send times; only the last seconds matter, so never stored
    this.voiceSent = new WeakMap(); // WebSocket -> the last voice plan sent there
    this.rtcTimes = new Map(); // player id -> recent signal times
    this.relay = new Relay(this); // voice through Cloudflare, in big rooms
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // answered without waking the room
    for (const ws of ctx.getWebSockets()) {
      const { id, chat, eye } = ws.deserializeAttachment() || {};
      if (eye) this.eyes.set(ws, eye);
      else if (id) this.socks.set(ws, id);
      if (chat) this.chatSent.set(ws, chat);
    }
    ctx.blockConcurrencyWhile(async () => {
      [this.s = null, this.alarmAt] = await Promise.all([ctx.storage.get('s'), ctx.storage.getAlarm()]);
      // Rooms from before they closed with their host (they have no time of last use) are closed, not taken over.
      if (this.s && !this.s.at) await this.forget();
      if (this.s?.g) this.E.mend?.(this.s.g);
      if (this.s) this.missed();
    });
  }

  async fetch(req) {
    return this.open(req);
  }

  /* ---------- Asked by the front page ---------- */
  // at: when the room closes by itself, if nobody is connected.
  info() {
    const S = this.s;
    return S?.players.length ? { open: true, at: !S.rank && S.empty ? S.empty + HOST_AWAY : null, rank: !!S.rank, playing: !!S.g, full: S.players.length >= capOf(this.E, S.opts), ...(S.watch && { watch: true }) } : { open: false };
  }
  // May this person bring a friend (src/friends.js)? Only somebody who sits here themselves.
  guestPass(uid) {
    const S = this.s;
    if (!S || S.rank || !S.players.some((p) => p.uid === uid)) return null;
    return { game: S.game, playing: !!S.g, full: S.players.length >= capOf(this.E, S.opts) };
  }
  // Leave without being connected. The host closes the room.
  quit(token) {
    const p = this.s?.players.find((x) => x.token === token);
    if (p) return this.up(p.id, say('Bạn đã rời phòng.'));
  }
  // Does this account sit here? playing: in a game that is not over for them, so they may not sit down elsewhere.
  holds(uid) {
    const S = this.s, p = S?.players.find((x) => x.uid === uid && !x.left && !x.free);
    if (!p || S.rank?.over) return null;
    const here = new Set(this.socks.values());
    return {
      code: S.code, game: S.game, rank: !!S.rank, host: p.id === S.host && !S.owner, on: here.has(p.id), others: S.players.some((x) => x !== p && here.has(x.id)),
      playing: !!S.rank || (!!S.g && !this.E.outcome(S.g) && !this.E.isOut(S.g, p.id)),
      ...(S.watch && !S.rank && { watch: true }),
    };
  }
  // The same account leaves from outside: it has sat down in another room (moved), or asks for it on the front page.
  leaveBy(uid, moved, pass) {
    const p = this.s?.players.find((x) => x.uid === uid && !x.left && !x.free);
    if (!p || (moved && this.holds(uid)?.playing)) return;
    return this.up(p.id, moved ? say('Bạn đã vào một phòng khác.') : say('Bạn đã rời phòng.'), moved || pass);
  }
  // Somebody gets up, also in the middle of a game: the others play on without them. A host hands the room to somebody
  // who is here (pass) or closes it. Who only holds it for an absent host (S.owner) never closes it.
  up(id, msg, pass) {
    const S = this.s;
    if (S.rank) {
      this.walkOut(id);
      return this.s && this.commit();
    }
    if (id === S.owner) S.owner = null; // whoever holds the room keeps it
    if (id === S.host) {
      const here = new Set(this.socks.values()), next = (pass || S.owner) && S.players.find((p) => p.id !== id && here.has(p.id));
      if (!next && !S.owner) return this.close(say('Chủ phòng đã rời đi nên phòng đã đóng.'));
      S.host = next ? next.id : S.owner;
    }
    const { g } = S, bots = g?.ps?.some((p) => p.bot && !p.left);
    this.remove(id, msg);
    if (g) {
      if ((this.E.leave || this.E.gone)(g, id) === false) S.g = null;
      // Without bots so far, the next game does not get one for the empty seat either.
      if (!bots && S.opts.seats > S.players.length) {
        S.opts = this.E.cleanOpts({ ...S.opts, seats: S.players.length });
        g.o.seats = S.opts.seats;
      }
    }
    this.commit();
  }
  // S.swaps: who asks whom, one at a time. yes: true says yes to them, false says no or takes back what one asked, and
  // without it one asks. True when something has changed.
  swap(from, to, yes, err) {
    if (!to) return false;
    const S = this.s, me = S.players.find((p) => p.id === from), asks = (S.swaps ||= {}), here = [...this.socks.values()];
    const tell = (id, msg) => { for (const [w, p] of this.socks) if (p === id) try { w.send(JSON.stringify({ t: 'note', msg })); } catch {} };
    if (yes === false) {
      if (asks[from] === to.id) return delete asks[from];
      if (asks[to.id] !== from) return false;
      this.noSwap.set(to.id + from, Date.now());
      tell(to.id, say`${me.name} chưa muốn đổi chỗ.`);
      return delete asks[to.id];
    }
    if (asks[to.id] === from) { // both want it
      const L = S.players, i = L.indexOf(me), j = L.indexOf(to);
      [L[i], L[j]] = [to, me];
      this.unask(from);
      this.unask(to.id);
      tell(from, say`Đã đổi chỗ với ${to.name}.`);
      tell(to.id, say`Đã đổi chỗ với ${me.name}.`);
      return true;
    }
    if (yes || asks[from] === to.id) return false; // they have taken it back; or asked already
    if (!here.includes(to.id)) return err(say`${to.name} đang mất kết nối.`), false;
    if (Date.now() - (this.noSwap.get(from + to.id) || 0) < SWAP_AGAIN) return err(say`${to.name} vừa từ chối, lát nữa hãy hỏi lại.`), false;
    asks[from] = to.id;
    return true;
  }
  // Nobody asks this one to change places any more, and they ask nobody.
  unask(id) {
    const asks = this.s.swaps || {};
    for (const k of Object.keys(asks)) if (k === id || asks[k] === id) delete asks[k];
  }
  remove(id, msg) {
    this.unask(id);
    this.s.players = this.s.players.filter((p) => p.id !== id);
    for (const [w, pid] of this.socks) if (pid === id) this.dismiss(w, 4001, 'left', { t: 'gone', msg });
  }

  /* ---------- Ranked matches ----------
   * S.rank: { id, ladder, at, over, due, retry } and, on every player, uid and elo, in: they have been here, off: since when
   * the connection is gone, left: they walked out (counts as a loss), free: they left after being knocked out (their
   * result still counts), d: points won or lost. Nobody is host. due: results not yet in the database.
   *   waiting   until all players are here, at most RANK_JOIN; otherwise nobody plays and nothing is counted
   *   playing   until the game has a winner or at most one player is left
   *   over      the result is shown, then the room closes */
  seat({ code, game, ladder: key = game, players, ban }) {
    const list = players.slice();
    for (let i = list.length - 1; i > 0; i--) { // nobody should read ratings off the seats
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    this.s = {
      code, game, host: null, g: null, opts: ladder(GAMES, key).ranked.opts(list.length, ban), rank: { id: rid(16), ladder: key, ban, at: Date.now(), over: false, due: [] },
      players: list.map((p) => ({ id: rid(), token: p.token, name: cleanName(p.name), uid: p.uid, elo: p.elo, in: false, off: null })),
    };
    this.commit();
  }
  // The running match this person belongs to, for the queue.
  seatOf(uid) {
    const S = this.s, p = S?.rank && !S.rank.over && S.players.find((x) => x.uid === uid && !x.left && !x.free);
    return p ? { code: S.code, game: S.game, ladder: this.ladder, token: p.token } : null;
  }
  get ladder() {
    return this.s.rank.ladder || this.s.game; // matches from before there were two ladders
  }

  walkOut(id) {
    const S = this.s, p = S.players.find((x) => x.id === id);
    if (!p || p.left || p.free) return;
    const bye = (msg) => {
      for (const [w, pid] of this.socks) if (pid === id) this.dismiss(w, 4001, 'left', { t: 'gone', msg, rank: this.ladder });
    };
    if (S.rank.over) return bye(say('Bạn đã rời phòng.')), void (p.free = true);
    if (S.g && this.E.isOut(S.g, id)) {
      p.free = true;
      bye(say('Bạn đã bị loại nên rời trận không bị trừ thêm. Elo sẽ tính khi ván kết thúc.'));
    } else {
      p.left = true;
      p.d = penalty(p, S.players);
      S.rank.due.push({ uid: p.uid, won: -1, d: p.d });
      bye(say`Bạn đã bỏ trận: bị tính thua và ${p.d} Elo.`);
      if (!S.g) return void this.close(say('Có người bỏ trận trước khi bắt đầu nên trận bị hủy. Hãy tìm trận khác.'));
      this.E.gone(S.g, id);
    }
    this.judge();
  }

  // Start when everybody is here, and settle the points when the match is decided.
  judge() {
    const S = this.s, R = S?.rank;
    if (!R || R.over) return;
    if (!S.g) {
      if (!S.players.every((p) => p.in && !p.off)) return;
      S.g = this.E.create(S.opts, S.players.map((p) => ({ id: p.id, name: p.name })), { ban: R.ban });
      S.m = { id: R.id, at: Date.now() };
      chat.openAll(S);
      return;
    }
    const stay = S.players.filter((p) => !p.left), here = stay.filter((p) => !p.free);
    const won = this.E.outcome(S.g) || (stay.length <= 1 ? stay.map((p) => p.id) : here.length ? null : []);
    if (!won) return;
    R.over = true;
    const sum = changes(S.players, (p) => !p.left && won.includes(p.id), TEAMS.includes(S.game));
    for (const p of stay) {
      p.won = won.includes(p.id);
      p.d = sum.get(p);
      R.due.push({ uid: p.uid, won: won.length ? +p.won : null, d: p.d });
    }
    this.earn(won, stay);
  }

  /* ---------- Coins ----------
   * S.m: { id, at, won } is the game being played: when it began and, once it is over, who won. S.pay: games that are over
   * and whose coins are not in the database yet. */
  // Among friends a game ends here: once, however often the room saves itself afterwards.
  played() {
    const S = this.s;
    if (!S.g) return void (S.m = null);
    const won = this.E.outcome(S.g);
    if (!won) {
      if (!S.m || S.m.won) S.m = { id: rid(16), at: Date.now() };
    } else if (S.m && !S.m.won) this.earn(won, S.players); // whoever got up is not among them
  }
  // Two real people at least have to see the end of it, and it must have been a game.
  earn(won, players) {
    const S = this.s, at = Date.now(), list = players.filter((p) => p.uid), all = (S.rank ? S.players : list).map((p) => p.uid);
    if (!S.m) return;
    S.m.won = won;
    if (all.length < 2 || at - S.m.at < SHORTEST) return;
    const did = (id) => (this.E.deeds ? this.E.deeds(S.g, id) : S.g.ps?.find((p) => p.id === id)?.did);
    (S.pay ||= []).push({ match: S.m.id, game: S.game, at, all, list: list.map((p) => ({ uid: p.uid, won: +won.includes(p.id), did: did(p.id) })) });
  }
  // Tells everybody what it brought them.
  paid(sums) {
    for (const p of this.s.players) {
      const sum = sums.get(p.uid);
      if (sum) for (const [ws, id] of this.socks) if (id === p.id) try { ws.send(JSON.stringify({ t: 'coins', ...sum })); } catch {}
    }
  }

  // Results and coins that are not in the database yet.
  owing() {
    return !!(this.s?.rank?.due.length || this.s?.pay?.length);
  }
  async save() {
    if (!this.owing() || this.saving) return;
    const S = this.s, R = S.rank, ladder = R && this.ladder;
    this.saving = true;
    try {
      while (R?.due.length) {
        await saveResult(this.env, { match: R.id, game: ladder, at: R.at, ...R.due[0] });
        R.due.shift();
      }
      while (S.pay?.length) {
        const sums = await pay(this.env, S.pay[0]);
        S.pay.shift();
        if (this.s === S) this.paid(sums);
      }
      S.retry = S.tries = null;
    } catch (e) {
      console.error(e);
      S.retry = Date.now() + 30e3;
      S.tries = (S.tries || 0) + 1;
      if (S.tries > 20) S.pay = []; // a room does not stay open for ever because of some coins
    }
    this.saving = false;
    if (this.s !== S) return; // the host has closed the room meanwhile
    this.ctx.storage.put('s', S);
    if (R?.closed && !this.owing()) return this.forget();
    this.schedule();
  }

  // What has to happen in a ranked room by itself, and when the next such thing is due.
  rankDue() {
    const S = this.s, R = S.rank, now = Date.now();
    if (this.owing()) return S.retry || now + 30e3;
    if (R.over) return S.at + RANK_DONE;
    if (!S.g) return R.at + RANK_JOIN;
    return Math.min(R.at + ROOM_TTL, ...S.players.filter((p) => p.off && !p.left && !p.free).map((p) => p.off + RANK_AWAY));
  }
  async rankAlarm() {
    const S = this.s, R = S.rank, now = Date.now();
    if (R.over) return this.close(say('Trận đấu đã kết thúc.'));
    if (!S.g) return this.close(say('Có người không vào phòng nên trận bị hủy, không ai mất Elo.'));
    for (const p of S.players) if (p.off && p.off + RANK_AWAY <= now) this.walkOut(p.id);
    if (this.s && now >= R.at + ROOM_TTL) return this.close(say('Trận đấu đã kết thúc.'));
    if (this.s) this.commit();
  }

  open(req) {
    const url = new URL(req.url);
    const code = url.pathname.split('/').pop();
    const game = url.searchParams.get('game');
    const [client, server] = Object.values(new WebSocketPair());
    if (!this.s && !GAMES[game]) {
      server.accept(); // not hibernatable: such a socket, closed before it is handed over, would only close when the room sleeps
      server.send(JSON.stringify({ t: 'gone', msg: say`Không tìm thấy phòng ${code}.` }));
      server.close(4004, 'no room');
    } else {
      this.s ||= this.fresh(code, game);
      this.ctx.acceptWebSocket(server);
      this.attach(server, { code, game: this.s.game, member: req.headers.get('x-member') === '1', name: decodeURIComponent(req.headers.get('x-name') || ''), wear: wearAt(req.headers.get('x-wear'), this.s.game), vip: +req.headers.get('x-vip') || 0, uid: req.headers.get('x-uid') || null, k: req.headers.get('x-code') || null, room: req.headers.get('x-room') || null, other: JSON.parse(req.headers.get('x-other') || 'null') });
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  fresh(code, game) {
    return { code, game, host: null, players: [], opts: GAMES[game].defaults(), g: null };
  }

  // Somebody with an account has sat down here: they leave the room they were in and the queue.
  async moved({ uid, other }, ranked) {
    try {
      await sitsIn(this.env, uid, this.s.code);
      if (other) await this.env.ROOMS.get(this.env.ROOMS.idFromName(other.code)).leaveBy(uid, true);
      if (!ranked) await this.env.LOBBY.get(this.env.LOBBY.idFromName('lobby')).unqueue(uid);
    } catch (e) {
      console.error(e); // they sit here all the same
    }
  }

  attach(ws, more) {
    ws.serializeAttachment({ ...ws.deserializeAttachment(), ...more });
  }

  // Send a connection away. It may take a moment to close, and must not come back as a player if the room sleeps first.
  dismiss(ws, code, reason, msg) {
    this.socks.delete(ws);
    this.eyes.delete(ws);
    try {
      ws.serializeAttachment(null);
      if (msg) ws.send(JSON.stringify(msg));
      ws.close(code, reason);
    } catch {}
  }

  webSocketMessage(ws, raw) {
    if (!this.s) {
      // Nobody has joined this new room yet, so it was never stored.
      const { code, game } = ws.deserializeAttachment() || {};
      if (!game) return;
      this.s = this.fresh(code, game);
    }
    this.onMsg(ws, raw);
  }

  webSocketClose(ws) {
    try { ws.close(); } catch {} // answers the other side's close
    this.webSocketError(ws);
  }

  webSocketError(ws) {
    if (this.eyes.delete(ws)) return void (this.s && this.broadcast());
    const id = this.socks.get(ws);
    if (!this.socks.delete(ws)) return;
    if (this.s.rank) {
      // The clock of a lost connection; walkOut() sees to those it runs out for.
      const p = this.s.players.find((x) => x.id === id);
      if (p && ![...this.socks.values()].includes(id)) p.off = Date.now();
      this.ctx.storage.put('s', this.s);
      this.broadcast();
      return this.wakeBy(this.expires());
    }
    const changed = this.watchHost();
    this.broadcast();
    if (!changed) return;
    this.ctx.storage.put('s', this.s);
    this.wakeBy(this.expires());
  }

  // A deploy cuts every connection without telling the room. Whoever is not back when it starts again has been away
  // since now; otherwise their time would never run out.
  missed() {
    const S = this.s, here = new Set(this.socks.values());
    let changed = !S.rank && this.watchHost(false);
    if (S.rank) for (const p of S.players) if (p.in && !p.off && !here.has(p.id)) (p.off = Date.now()), (changed = true);
    if (!changed) return;
    this.ctx.storage.put('s', S);
    this.wakeBy(this.expires());
  }

  // Who has the room. host: who may do what a host does; owner: whose room it really is, while the host only stands in
  // for them; hostOff: since when the host is away; empty: since when nobody is connected. Returns whether anything
  // changed, and then everybody has to be told. lend: not while the room is only waking up, when nobody would be.
  watchHost(lend = true) {
    const S = this.s, here = new Set(this.socks.values()), now = Date.now();
    const state = () => [S.host, S.owner, S.hostOff, S.empty].map((x) => x || 0).join(), was = state();
    if (S.owner === S.host || !S.players.some((p) => p.id === S.owner)) S.owner = null;
    if (here.has(S.owner)) (S.host = S.owner), (S.owner = null);
    S.empty = here.size ? null : S.empty || now;
    S.hostOff = here.has(S.host) ? null : S.hostOff || now;
    const next = lend && S.hostOff && now - S.hostOff >= HOST_LEND && S.players.find((p) => here.has(p.id));
    if (next) (S.owner ||= S.host), (S.host = next.id), (S.hostOff = null);
    return state() !== was;
  }
  // Is the host's line dead without having said so? The pages of the others ask from time to time ('look').
  probe() {
    const S = this.s, now = Date.now();
    for (const [ws, id] of this.socks) {
      const last = id === S.host && this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime();
      if (!last) continue; // somebody else, or a page from before there were pings
      const { probe } = ws.deserializeAttachment() || {};
      if (probe > last) {
        if (now - probe < ANSWER) continue;
        this.dismiss(ws, 4002, 'silent');
        S.hostOff = now - HOST_LEND;
      } else if (now - last > SILENT) {
        this.attach(ws, { probe: now });
        try { ws.send('{"t":"ping"}'); } catch {}
      }
    }
  }

  // The end of the room, for everybody in it.
  close(msg) {
    const S = this.s, again = S?.rank && !S.rank.over ? { rank: this.ladder, again: true } : S?.rank ? { rank: this.ladder } : {};
    for (const ws of this.ctx.getWebSockets()) this.dismiss(ws, 4001, 'closed', { t: 'gone', msg, ...again });
    if (S?.rank && this.owing()) {
      // Results first: the room goes once they are in the database.
      S.rank.over = S.rank.closed = true;
      return this.save();
    }
    return this.forget();
  }

  async forget() {
    clearTimeout(this.timer);
    this.timer = this.s = this.alarmAt = null;
    await Promise.all([this.ctx.storage.deleteAll(), this.ctx.storage.deleteAlarm()]);
  }

  get E() {
    return GAMES[this.s.game];
  }

  onMsg(ws, raw) {
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    const S = this.s;
    const err = (msg) => ws.send(JSON.stringify({ t: 'err', msg }));
    if (m.t === 'join' && m.watch) return this.peer(ws, m);
    if (this.eyes.has(ws)) return this.eyed(ws, m, err);

    if (m.t === 'join') {
      const who = ws.deserializeAttachment() || {};
      let p = m.token && S.players.find((x) => x.token === m.token);
      // An account is one person, whatever they play on: the seat is theirs on every phone and computer. And a browser
      // two people share does not give one the seat of the other.
      if (who.uid && p?.uid && p.uid !== who.uid) p = null;
      if (who.uid && !p) p = S.players.find((x) => x.uid === who.uid);
      // A line that comes back by itself does not take the seat from the device they have moved to since.
      if (p && m.again && p.dev && p.dev !== m.dev && [...this.socks.values()].includes(p.id)) return this.dismiss(ws, 4000, 'replaced');
      if (who.other?.playing && !(S.rank && p)) return this.dismiss(ws, 4001, 'busy', { t: 'gone', busy: who.other, msg: say`Bạn đang chơi dở một ván ở phòng ${who.other.code}. Rời ván đó rồi mới vào phòng khác được.` });
      if (S.rank && (!p || p.left || p.free)) return this.dismiss(ws, 4001, 'no seat', { t: 'gone', msg: p ? say('Bạn đã rời trận này.') : say('Đây là phòng đấu rank, chỉ người được ghép mới vào được.'), rank: S.game });
      // A new face needs an account; whoever has a seat keeps it.
      const name = who.name || m.name; // an account goes by its own name
      if (!p && !who.member) return this.dismiss(ws, 4001, 'sign in', { t: 'gone', login: true, msg: say('Hãy đăng nhập để chơi với người khác. Chưa đăng nhập thì chơi với máy được.') });
      if (S.rank) Object.assign(p, { in: true, off: null });
      else if (!p) {
        const full = S.g ? say('Ván đang diễn ra, chờ ván sau nhé.') : S.players.length >= capOf(this.E, S.opts) ? say('Phòng đã đủ người.') : null;
        // Moved to watching when the rules took their seat away: they come back to watch, whatever the host's switch says.
        if (full && this.benched(who, m)) return this.toBench(ws, { name: cleanName(name), uid: who.uid || null }, true), this.broadcast();
        if (full) return this.dismiss(ws, 4001, 'full', { t: 'gone', full: true, ...(S.watch && { watch: true }), msg: full });
        // The browser picks its token before it first connects. A second join from the same phone (a double tap, or
        // a line that dropped before the answer came) then brings back the same player instead of adding another.
        const token = /^[a-z0-9]{16,40}$/.test(m.token) && !S.players.some((x) => x.token === m.token) ? m.token : rid(16);
        p = { id: rid(), token, name: cleanName(name), at: Date.now() };
        S.players.push(p);
        if (S.bench) S.bench = S.bench.filter((b) => !(b.token === m.token || (who.uid && b.uid === who.uid)));
      } else if (!S.g && name) p.name = cleanName(name);
      if (!S.rank && who.uid) Object.assign(p, { uid: who.uid, k: who.k }); // k: for asking them to be friends
      if (who.id !== p.id) Object.assign(p, { w: who.wear || null, vip: who.vip || 0 }); // what they have on (public/cosmetics.js), VIP (public/vip.js)
      if (m.dev) p.dev = String(m.dev).slice(0, 40);
      if (who.uid && who.room !== S.code) this.ctx.waitUntil(this.moved(who, !!S.rank));
      if (!S.rank && (!S.host || !S.players.some((x) => x.id === S.host))) S.host = p.id;
      // A second tab, or another device, replaces the old connection.
      for (const [w, id] of this.socks) if (id === p.id && w !== ws) this.dismiss(w, 4000, 'replaced');
      this.socks.set(ws, p.id);
      this.attach(ws, { id: p.id, room: S.code, other: null, wear: null });
      ws.send(JSON.stringify({ t: 'hello', id: p.id, token: p.token, code: S.code, ver: this.env.VERSION?.id }));
      return this.commit();
    }

    const pid = this.socks.get(ws);
    if (!pid) return err(say('Bạn chưa vào phòng.'));
    const isHost = pid === S.host;
    try {
      switch (m.t) {
        case 'opts':
          if (!isHost || S.g) return;
          S.opts = this.E.cleanOpts({ ...S.opts, ...m.opts });
          this.overflow();
          break;
        case 'start':
          if (!isHost || S.g) return;
          if (S.players.length < this.E.minPlayers && !this.E.allowBots) return err(say`Cần ít nhất ${this.E.minPlayers} người.`);
          S.g = this.E.create(S.opts, S.players.map((p) => ({ id: p.id, name: p.name })));
          S.swaps = {};
          chat.openAll(S);
          break;
        case 'act':
          if (!S.g || S.rank?.over) return;
          this.E.act(S.g, pid, m.a || {}, isHost);
          break;
        case 'chat': {
          // Only the chat moves: no state is sent and a bot's thinking time is left alone.
          if (!this.chatTimes.has(pid)) this.chatTimes.set(pid, []);
          if (!chat.post(S, this.E, S.players.find((p) => p.id === pid), m.text, this.chatTimes.get(pid))) return;
          this.ctx.storage.put('s', S);
          return this.syncChat();
        }
        case 'voice': { // in or out of the talk; the room is not changed, only told
          const on = this.voiced(), cap = relayed(this.env, this.E) ? this.E.maxPlayers : voice.MAX;
          if (m.on && !on.includes(pid) && on.length >= cap) return ws.send(JSON.stringify({ t: 'voice', full: true, msg: say`Kênh thoại đã đủ ${cap} người.` }));
          this.attach(ws, { voice: !!m.on, sfu: null }); // a new way in means a new line
          this.voiceSent.delete(ws); // whoever comes back in is told again
          return this.broadcast();
        }
        case 'rtc': { // one browser finding another (voice.js): passed on as it is, never kept
          if (!this.rtcTimes.has(pid)) this.rtcTimes.set(pid, []);
          if (!voice.passes(this.voiced(), pid, m.to, raw, this.rtcTimes.get(pid))) return;
          const out = JSON.stringify({ t: 'rtc', from: pid, d: m.d });
          for (const [w, id] of this.socks) if (id === m.to) try { w.send(out); } catch {}
          return;
        }
        case 'sfu': { // a browser's line to Cloudflare, in big rooms (relay.js)
          if (!relayed(this.env, this.E) || !ws.deserializeAttachment()?.voice || String(m.sdp || '').length > 20000) return;
          if (m.k === 'pub') return this.ctx.waitUntil(this.relay.publish(ws, pid, String(m.sdp), m.mid));
          if (m.k === 'answer') return this.relay.answered(pid, m.sdp);
          return;
        }
        case 'look': // is the host still there?
          if (S.rank) return;
          this.probe();
          if (!this.watchHost()) return;
          this.ctx.storage.put('s', S);
          this.broadcast();
          return this.wakeBy(this.expires());
        case 'lobby':
          if (!isHost) return;
          S.g = null;
          break;
        case 'leave':
          return this.up(pid, say('Bạn đã rời phòng.'), !!m.pass);
        case 'kick': // the same as getting up themselves, so in the middle of a game the others play on
          if (!isHost || S.rank || m.id === pid || !S.players.some((p) => p.id === m.id)) return;
          if (m.id === S.owner) return err(say('Đây là phòng của người đó, bạn chỉ đang giữ giúp.'));
          return this.up(m.id, say('Chủ phòng đã mời bạn ra.'));
        case 'swap': // two of them change places in the waiting room, which is how they sit at the table (games/table.js)
          if (S.g || S.rank || m.id === pid || !this.swap(pid, S.players.find((p) => p.id === m.id), m.yes, err)) return;
          break;
        case 'watch': // the host lets people watch, or sends them all away
          if (!isHost || S.rank) return;
          S.watch = !!m.on;
          // Those the rules moved to watching stay: they have not chosen to watch.
          if (!S.watch) for (const [w, e] of [...this.eyes]) if (!e.bench) this.dismiss(w, 4001, 'no watching', { t: 'gone', msg: say('Chủ phòng đã tắt chế độ xem.') });
          this.ctx.storage.put('s', S);
          return this.broadcast(); // the game itself has not moved
        case 'stand': { // from a seat in the waiting room to watching
          if (S.g || S.rank || !S.watch) return;
          if (isHost) return err(say('Chủ phòng giao phòng cho người khác rồi mới xem được.'));
          const p = S.players.find((x) => x.id === pid);
          if (p.id === S.owner) S.owner = null;
          this.socks.delete(ws);
          this.remove(pid, say('Bạn đã chuyển sang xem ở máy khác.'));
          this.watching(ws, { name: p.name, uid: p.uid || null, of: null });
          this.attach(ws, { wear: p.w || null, vip: p.vip || 0 }); // for when they sit down again
          break;
        }
        case 'host':
          if (!isHost || !S.players.some((p) => p.id === m.id)) return;
          S.host = m.id;
          break;
        default:
          return;
      }
    } catch (e) {
      return err(e.msg || e.message || say('Có lỗi xảy ra.'));
    }
    this.commit();
  }

  /* ---------- Watching ---------- */
  // Somebody asks to watch. Whoever has a seat here gets that instead: nobody looks at the others' cards from a chair.
  peer(ws, m) {
    const S = this.s, who = ws.deserializeAttachment() || {}, no = (msg, more) => this.dismiss(ws, 4001, 'not watching', { t: 'gone', msg, ...more });
    if (!S.players.length) return no(say`Không tìm thấy phòng ${who.code}.`);
    const seat = S.players.find((p) => (who.uid ? p.uid === who.uid : p.token === m.token));
    if (seat) return this.onMsg(ws, JSON.stringify({ ...m, watch: undefined }));
    if (S.rank) return no(say('Trận đấu rank không cho vào xem.'));
    if (!S.watch) return no(say('Chủ phòng chưa mở chế độ xem.'));
    if (!who.member) return no(say('Hãy đăng nhập để vào xem.'), { login: true });
    if (who.other?.playing) return no(say`Bạn đang chơi dở một ván ở phòng ${who.other.code}. Rời ván đó rồi mới vào phòng khác được.`, { busy: who.other });
    const here = new Set(this.socks.values());
    if (m.dev && S.players.some((p) => p.dev === m.dev && here.has(p.id))) return no(say('Máy này đang có người chơi trong phòng nên không vào xem được.'));
    if (this.eyes.size >= EYES) return no(say('Đã đủ người xem.'));
    this.watching(ws, { name: cleanName(who.name || m.name), uid: who.uid || null, of: typeof m.of === 'string' ? m.of.slice(0, 20) : null });
    ws.send(JSON.stringify({ t: 'hello', eye: true, code: S.code, ver: this.env.VERSION?.id }));
    this.broadcast();
  }
  // The host chose rules with fewer seats than there are people: whoever sat down last moves to watching, bots having
  // given up their seats first (the game seats no more bots than there is room for). Never the host or the room's owner.
  overflow() {
    const S = this.s, max = capOf(this.E, S.opts);
    while (S.players.length > max) {
      const order = S.players.map((p, i) => [p, i]).filter(([p]) => p.id !== S.host && p.id !== S.owner);
      if (!order.length) break;
      const [p] = order.sort((x, y) => (y[0].at || 0) - (x[0].at || 0) || y[1] - x[1])[0];
      this.unask(p.id);
      S.players = S.players.filter((x) => x.id !== p.id);
      const ws = [...this.socks].find(([, id]) => id === p.id)?.[0];
      S.bench = [...(S.bench || []), { token: p.token, uid: p.uid || null }].slice(-20); // for when they come back
      if (!ws) continue;
      this.socks.delete(ws);
      this.toBench(ws, { name: p.name, uid: p.uid || null, w: p.w, vip: p.vip });
    }
  }
  benched(who, m) {
    return (this.s.bench || []).some((b) => (m.token && b.token === m.token) || (who.uid && b.uid === who.uid));
  }
  // hello: a new connection, not one that had a seat until now.
  toBench(ws, p, hello) {
    this.watching(ws, { name: p.name, uid: p.uid, of: null, bench: true });
    this.attach(ws, { wear: p.w || null, vip: p.vip || 0 });
    try {
      if (hello) ws.send(JSON.stringify({ t: 'hello', eye: true, code: this.s.code, ver: this.env.VERSION?.id }));
      ws.send(JSON.stringify({ t: 'note', msg: say('Luật mới của phòng có ít chỗ hơn nên bạn chuyển sang xem. Khi có chỗ, bấm Vào chơi để ngồi lại.') }));
    } catch {}
  }
  watching(ws, eye) {
    this.eyes.set(ws, eye);
    this.chatSent.delete(ws);
    this.attach(ws, { eye, id: null, voice: false, sfu: null, chat: null });
  }
  // What somebody who watches may ask for: another view, a seat, or the way out.
  eyed(ws, m, err) {
    const S = this.s;
    if (m.t === 'eye') {
      const eye = { ...this.eyes.get(ws), of: String(m.of || '').slice(0, 20) };
      this.watching(ws, eye);
      this.show(ws);
      return this.syncEyes(ws);
    }
    if (m.t === 'leave') return this.dismiss(ws, 4001, 'left', { t: 'gone', msg: say('Bạn đã thôi xem.') }), this.broadcast();
    if (m.t !== 'join') return m.t === 'act' ? err(say('Bạn đang xem nên không đánh được.')) : undefined;
    if (S.g) return err(say('Ván đang diễn ra, chờ ván sau nhé.'));
    if (S.players.length >= capOf(this.E, S.opts)) return err(say('Phòng đã đủ người.'));
    this.eyes.delete(ws);
    this.chatSent.delete(ws);
    this.attach(ws, { eye: null });
    return this.onMsg(ws, JSON.stringify(m));
  }
  // Everybody in the game, bots as well, in the order of the table.
  seats() {
    return (this.s.g && (this.s.g.ps || this.s.g.players)) || [];
  }
  // Whose view one of them gets now: the one they asked for, else the first person at the table.
  viewOf(eye) {
    const list = this.seats();
    return (list.find((p) => p.id === eye.of) || list.find((p) => !p.bot) || list[0])?.id || null;
  }
  show(ws, room = this.room()) {
    const { g } = this.s, of = this.viewOf(this.eyes.get(ws));
    try {
      ws.send(JSON.stringify({ t: 'state', me: of, now: Date.now(), ver: this.env.VERSION?.id, room, eye: { of, seats: this.seats().map((p) => ({ id: p.id, name: p.name })) }, view: g ? this.E.view(g, of) : null }));
    } catch {}
  }
  // They read what that player reads, and write nothing.
  syncEyes(only) {
    for (const ws of only ? [only] : this.eyes.keys()) {
      const { now, msg } = chat.update(this.s, this.E, this.viewOf(this.eyes.get(ws)), this.chatSent.get(ws));
      if (!msg) continue;
      this.chatSent.set(ws, now);
      try { ws.send(JSON.stringify({ ...msg, to: null, why: say('Bạn đang xem nên không nhắn được.') })); } catch {}
    }
  }

  commit() {
    if (!this.s || this.s.rank?.closed) return;
    if (this.s.rank) this.judge();
    else this.played();
    this.s.at = Date.now();
    if (!this.s.rank) this.watchHost();
    this.ctx.storage.put('s', this.s);
    this.broadcast();
    this.schedule();
    if (this.owing()) this.ctx.waitUntil(this.save());
  }

  // Milliseconds until the game wants a tick, or null.
  wait() {
    if (this.s.rank?.over) return null; // also a match that ended because the others walked out
    return (this.s.g && this.E.nextTick?.(this.s.g)) ?? null;
  }

  schedule() {
    clearTimeout(this.timer);
    this.timer = null;
    const ms = this.wait();
    if (ms != null && ms <= SHORT) this.timer = setTimeout(() => this.tick(), Math.max(50, ms));
    this.wakeBy(Math.min(ms > SHORT ? Date.now() + ms : Infinity, this.expires()));
  }

  // Every setAlarm is billed, so an alarm that comes too early is left alone: alarm() then sets the next one. With
  // turn clocks that is one alarm per clock length instead of one per move.
  wakeBy(at) {
    if (this.alarmAt != null && this.alarmAt <= at) return;
    this.alarmAt = at;
    this.ctx.storage.setAlarm(at);
  }

  // When the room closes by itself, because nobody is connected or has used it for a day; or when an absent host lends it.
  expires() {
    if (this.s.rank) return this.rankDue();
    const { at, hostOff, empty } = this.s;
    return Math.min(empty ? empty + HOST_AWAY : hostOff ? hostOff + HOST_LEND : at + ROOM_TTL, this.owing() ? this.s.retry || Date.now() + 30e3 : Infinity);
  }

  tick() {
    this.timer = null;
    let moved;
    try {
      moved = this.s?.g && this.E.tick(this.s.g);
    } catch (e) {
      // Not again by itself: the next move of a player sets the clock.
      console.error(e);
      return this.wakeBy(this.expires());
    }
    if (moved) this.commit();
    else if (this.s) this.schedule();
  }

  // The players in voice: those with a connection that went in.
  voiced() {
    return [...new Set([...this.socks].filter(([ws]) => ws.deserializeAttachment()?.voice).map(([, id]) => id))];
  }

  // What everybody may know about the room.
  room() {
    const S = this.s;
    const online = new Set(this.socks.values()), talk = new Set(this.voiced());
    const seats = S.g && (S.g.ps || S.g.players);
    return {
      code: S.code,
      game: S.game,
      host: S.host,
      ...(S.owner && { owner: S.owner }), // the host only stands in for them
      opts: S.opts,
      players: S.players.map((p) => ({ id: p.id, name: p.name, online: online.has(p.id), ...(talk.has(p.id) && { v: 1 }), ...(p.w && { w: p.w }), ...(seats && { i: seats.findIndex((x) => x.id === p.id) }), ...(!S.rank && p.k && { k: p.k }), ...(S.rank && { elo: p.elo, left: !!p.left, ...(S.rank.over && { won: !!p.won, d: p.d }) }) })),
      vcap: relayed(this.env, this.E) ? this.E.maxPlayers : voice.MAX, // how many may be in voice
      ...(S.g && S.m?.won && { won: S.m.won }),
      ...(S.rank && { rank: { ladder: this.ladder, over: S.rank.over, until: S.g ? null : S.rank.at + RANK_JOIN } }),
      ...(S.watch && { watch: true, eyes: [...this.eyes.values()].map((e) => e.name) }),
    };
  }

  broadcast() {
    const S = this.s, room = this.room();
    const asks = Object.entries(S.swaps || {}), swaps = (id) => asks.some((x) => x.includes(id)) && { swap: { to: S.swaps[id], from: asks.filter((x) => x[1] === id).map((x) => x[0]) } };
    for (const [ws, pid] of this.socks) {
      try {
        ws.send(JSON.stringify({ t: 'state', me: pid, now: Date.now(), ver: this.env.VERSION?.id, room: { ...room, ...swaps(pid) }, view: S.g ? this.E.view(S.g, pid) : null }));
      } catch {}
    }
    for (const ws of this.eyes.keys()) this.show(ws, room);
    this.syncChat();
    this.syncVoice();
  }

  // Whom each player in voice may hear and who may hear them, when it changes (a night falls, somebody comes in).
  syncVoice() {
    const plan = voice.plan(this.s, this.E, this.voiced()), relay = relayed(this.env, this.E);
    for (const [ws, pid] of this.socks) {
      const msg = plan.get(pid) && { ...plan.get(pid), ...(relay && { relay: 1 }) };
      if (!msg || !ws.deserializeAttachment()?.voice) continue;
      const out = JSON.stringify(msg);
      if (this.voiceSent.get(ws) === out) continue;
      this.voiceSent.set(ws, out);
      try { ws.send(out); } catch {}
    }
    if (relay) this.relay.sync();
  }

  syncChat() {
    for (const [ws, pid] of this.socks) {
      const { now, msg } = chat.update(this.s, this.E, pid, this.chatSent.get(ws));
      if (!msg) continue;
      this.chatSent.set(ws, now);
      try {
        this.attach(ws, { chat: now });
        ws.send(JSON.stringify(msg));
      } catch {}
    }
    this.syncEyes();
  }

  // Either the game's clock or the end of the room.
  async alarm() {
    this.alarmAt = null;
    if (!this.s) return this.forget();
    if (this.owing()) return this.save();
    if (this.expires() > Date.now()) {
      if (this.timer) return this.wakeBy(this.expires()); // a short wait is already running
      const ms = this.wait();
      return ms != null && ms <= 50 ? this.tick() : this.schedule();
    }
    if (this.s.rank) return this.rankAlarm();
    if (!this.socks.size) return this.close(say('Chủ phòng đã rời đi nên phòng đã đóng.'));
    if (this.watchHost()) {
      this.ctx.storage.put('s', this.s);
      this.broadcast();
    }
    if (this.expires() <= Date.now()) return this.wakeBy(Date.now() + ROOM_TTL); // quiet for a day, but still open on somebody's phone
    return this.timer ? this.wakeBy(this.expires()) : this.schedule(); // the game's clock too: this may have been its alarm
  }
}
