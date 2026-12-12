import { DurableObject } from 'cloudflare:workers';
import * as werewolf from './games/werewolf.js';
import * as colors from './games/colors.js';
import * as mienTay from './games/mien-tay.js';
import * as meoMin from './games/meo-min.js';
import * as dungeon from './games/dungeon.js';
import { m as say } from '../public/i18n.js';
import * as chat from './chat.js';
import { serve } from './assets.js';

// Text for players travels as messages (public/i18n.js): each browser turns them into its own language.
// Each game module exports: title, minPlayers, maxPlayers, defaults(), cleanOpts(opts),
// create(opts, players), act(state, playerId, action, isHost), view(state, playerId),
// and optionally nextTick(state) -> ms | null, tick(state) -> changed? and chat(state, playerId) (see chat.js).
const GAMES = { 'ma-soi': werewolf, 'xep-mau': colors, 'mien-tay': mienTay, 'meo-min': meoMin, 'ham-nguc': dungeon };
const ROOM_TTL = 24 * 3600 * 1000;
const HOST_AWAY = 5 * 60 * 1000; // a room closes with its host; a locked phone or a reload gets this long to come back
// What costs money here is the time a room is awake, not how many phones are connected. The sockets are therefore
// hibernatable: between events the room may be thrown out of memory while everybody stays connected, and the next
// event builds it again from storage ('s') and from what is attached to each socket ({ code, game, id, chat }).
// Anything else kept in memory must be fine to lose.
// A pending setTimeout keeps the room awake and an alarm does not, but an alarm costs a request and a written row.
// For waits of about this long both cost the same, so shorter ones (a bot thinking) use the timer.
const SHORT = 3000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/ws\/([A-Z0-9]{4,8})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
      return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
    }
    return serve(req, env);
  },
};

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
    this.timer = null;
    this.chatSent = new WeakMap(); // WebSocket -> what chat.update() last sent there
    this.chatTimes = new Map(); // player id -> recent send times; only the last seconds matter, so never stored
    for (const ws of ctx.getWebSockets()) {
      const { id, chat } = ws.deserializeAttachment() || {};
      if (id) this.socks.set(ws, id);
      if (chat) this.chatSent.set(ws, chat);
    }
    ctx.blockConcurrencyWhile(async () => {
      [this.s = null, this.alarmAt] = await Promise.all([ctx.storage.get('s'), ctx.storage.getAlarm()]);
      // Rooms from before they closed with their host (they have no time of last use) are closed, not taken over.
      if (this.s && !this.s.at) await this.forget();
    });
  }

  async fetch(req) {
    return this.open(req);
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
      this.attach(server, { code, game: this.s.game });
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  fresh(code, game) {
    return { code, game, host: null, players: [], opts: GAMES[game].defaults(), g: null };
  }

  attach(ws, more) {
    ws.serializeAttachment({ ...ws.deserializeAttachment(), ...more });
  }

  // Send a connection away. It may take a moment to close, and must not come back as a player if the room sleeps first.
  dismiss(ws, code, reason, msg) {
    this.socks.delete(ws);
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
    if (!this.socks.delete(ws)) return;
    this.broadcast();
    if (!this.watchHost()) return;
    this.ctx.storage.put('s', this.s);
    this.wakeBy(this.expires());
  }

  hostHere() {
    return [...this.socks.values()].includes(this.s.host);
  }

  // Note since when the host has been away, if they are. Returns whether that changed.
  watchHost() {
    const S = this.s, was = S.hostOff;
    S.hostOff = this.hostHere() ? null : was || Date.now();
    return S.hostOff !== was;
  }

  // The end of the room, for everybody in it.
  close(msg) {
    for (const ws of this.ctx.getWebSockets()) this.dismiss(ws, 4001, 'closed', { t: 'gone', msg });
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

    if (m.t === 'join') {
      let p = m.token && S.players.find((x) => x.token === m.token);
      if (!p) {
        if (S.g) return err(say('Ván đang diễn ra, chờ ván sau nhé.'));
        if (S.players.length >= this.E.maxPlayers) return err(say('Phòng đã đủ người.'));
        // The browser picks its token before it first connects. A second join from the same phone (a double tap, or
        // a line that dropped before the answer came) then brings back the same player instead of adding another.
        const token = /^[a-z0-9]{16,40}$/.test(m.token) ? m.token : rid(16);
        p = { id: rid(), token, name: cleanName(m.name) };
        S.players.push(p);
      } else if (!S.g && m.name) p.name = cleanName(m.name);
      if (!S.host || !S.players.some((x) => x.id === S.host)) S.host = p.id;
      // A player opening a second tab replaces the old connection.
      for (const [w, id] of this.socks) if (id === p.id && w !== ws) this.dismiss(w, 4000, 'replaced');
      this.socks.set(ws, p.id);
      this.attach(ws, { id: p.id });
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
          break;
        case 'start':
          if (!isHost || S.g) return;
          if (S.players.length < this.E.minPlayers && !this.E.allowBots) return err(say`Cần ít nhất ${this.E.minPlayers} người.`);
          S.g = this.E.create(S.opts, S.players.map((p) => ({ id: p.id, name: p.name })));
          chat.openAll(S);
          break;
        case 'act':
          if (!S.g) return;
          this.E.act(S.g, pid, m.a || {}, isHost);
          break;
        case 'chat': {
          // Only the chat moves: no state is sent and a bot's thinking time is left alone.
          if (!this.chatTimes.has(pid)) this.chatTimes.set(pid, []);
          if (!chat.post(S, this.E, S.players.find((p) => p.id === pid), m.text, this.chatTimes.get(pid))) return;
          this.ctx.storage.put('s', S);
          return this.syncChat();
        }
        case 'lobby':
          if (!isHost) return;
          S.g = null;
          break;
        case 'kick':
        case 'leave': {
          const who = m.t === 'leave' ? pid : m.id;
          if (m.t === 'kick' && (!isHost || who === pid)) return;
          if (who === S.host) return this.close(say('Chủ phòng đã rời đi nên phòng đã đóng.'));
          if (S.g) return err(say('Chỉ rời hoặc mời ra được khi đang ở phòng chờ.'));
          S.players = S.players.filter((p) => p.id !== who);
          for (const [w, id] of this.socks) if (id === who) this.dismiss(w, 4001, 'left', { t: 'gone', msg: m.t === 'kick' ? say('Chủ phòng đã mời bạn ra.') : say('Bạn đã rời phòng.') });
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

  commit() {
    this.s.at = Date.now();
    this.watchHost();
    this.ctx.storage.put('s', this.s);
    this.broadcast();
    this.schedule();
  }

  // Milliseconds until the game wants a tick, or null.
  wait() {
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

  // When the room closes by itself: its host stays away, or nobody has used it for a day.
  expires() {
    const { at, hostOff } = this.s;
    return hostOff ? hostOff + HOST_AWAY : at + ROOM_TTL;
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

  broadcast() {
    const S = this.s;
    const online = new Set(this.socks.values());
    const room = {
      code: S.code,
      game: S.game,
      host: S.host,
      opts: S.opts,
      players: S.players.map((p) => ({ id: p.id, name: p.name, online: online.has(p.id) })),
    };
    for (const [ws, pid] of this.socks) {
      try {
        ws.send(JSON.stringify({ t: 'state', me: pid, now: Date.now(), ver: this.env.VERSION?.id, room, view: S.g ? this.E.view(S.g, pid) : null }));
      } catch {}
    }
    this.syncChat();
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
  }

  // Either the game's clock or the end of the room.
  async alarm() {
    this.alarmAt = null;
    if (!this.s) return this.forget();
    if (this.expires() > Date.now()) {
      if (this.timer) return this.wakeBy(this.expires()); // a short wait is already running
      const ms = this.wait();
      return ms != null && ms <= 50 ? this.tick() : this.schedule();
    }
    if (this.hostHere()) return this.wakeBy(Date.now() + ROOM_TTL); // quiet for a day, but still open on the host's phone
    return this.close(say('Chủ phòng đã rời đi nên phòng đã đóng.'));
  }
}
