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
    this.chatTimes = new Map(); // player id -> recent send times
    ctx.blockConcurrencyWhile(async () => {
      this.s = (await ctx.storage.get('s')) || null;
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
    server.accept();
    if (!this.s) {
      if (!GAMES[game]) {
        server.send(JSON.stringify({ t: 'gone', msg: say`Không tìm thấy phòng ${code}.` }));
        server.close(4004, 'no room');
        return new Response(null, { status: 101, webSocket: client });
      }
      this.s = { code, game, host: null, players: [], opts: GAMES[game].defaults(), g: null };
    }
    server.addEventListener('message', (e) => this.onMsg(server, e.data));
    const drop = () => {
      if (this.socks.delete(server)) this.broadcast();
    };
    server.addEventListener('close', drop);
    server.addEventListener('error', drop);
    return new Response(null, { status: 101, webSocket: client });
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
      for (const [w, id] of this.socks) if (id === p.id && w !== ws) { this.socks.delete(w); try { w.close(4000, 'replaced'); } catch {} }
      this.socks.set(ws, p.id);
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
          if (S.g) return err(say('Chỉ rời hoặc mời ra được khi đang ở phòng chờ.'));
          S.players = S.players.filter((p) => p.id !== who);
          for (const [w, id] of this.socks) if (id === who) { this.socks.delete(w); try { w.send(JSON.stringify({ t: 'gone', msg: m.t === 'kick' ? say('Chủ phòng đã mời bạn ra.') : say('Bạn đã rời phòng.') })); w.close(4001, 'left'); } catch {} }
          if (S.host === who) S.host = S.players[0]?.id || null;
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
    this.ctx.storage.put('s', this.s);
    this.ctx.storage.setAlarm(Date.now() + ROOM_TTL);
    this.broadcast();
    this.schedule();
  }

  schedule() {
    clearTimeout(this.timer);
    const E = this.E;
    if (!this.s.g || !E.nextTick) return;
    const ms = E.nextTick(this.s.g);
    if (ms == null) return;
    this.timer = setTimeout(() => {
      if (this.s.g && E.tick(this.s.g)) this.commit();
      else this.schedule();
    }, Math.max(50, ms));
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
        ws.send(JSON.stringify({ t: 'state', me: pid, now: Date.now(), room, view: S.g ? this.E.view(S.g, pid) : null }));
      } catch {}
    }
    this.syncChat();
  }

  syncChat() {
    for (const [ws, pid] of this.socks) {
      const { now, msg } = chat.update(this.s, this.E, pid, this.chatSent.get(ws));
      this.chatSent.set(ws, now);
      if (msg) try { ws.send(JSON.stringify(msg)); } catch {}
    }
  }

  async alarm() {
    if (this.socks.size) return this.ctx.storage.setAlarm(Date.now() + ROOM_TTL);
    await this.ctx.storage.deleteAll();
    this.s = null;
  }
}
