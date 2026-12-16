// The queue for ranked matches: one object for the whole site. Like the rooms it sleeps while nothing happens; who
// is waiting is attached to their sockets, and an alarm is set for the exact moment the next table can be filled.
// Storage only remembers which match a player was last sent to ('in:<uid>' -> room code), so that nobody can walk
// away from a running match by queueing again.
import { DurableObject } from 'cloudflare:workers';
import { m as say } from '../public/i18n.js';
import { nextMatch, ladders } from './rank.js';
import { bansOf } from './bans.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const pick = (n, from) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => from[b % from.length]).join('');

export const makeLobby = (GAMES) => class Lobby extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.queue = new Map(); // WebSocket -> { uid, name, elo, game: the ladder, at, avoid }
    for (const ws of ctx.getWebSockets()) {
      const p = ws.deserializeAttachment();
      if (p?.in) this.queue.set(ws, p);
    }
  }

  room(code) {
    return this.env.ROOMS.get(this.env.ROOMS.idFromName(code));
  }

  // They have sat down at a table in the meantime.
  unqueue(uid) {
    for (const [ws, p] of this.queue) if (p.uid === uid) this.drop(ws, 4005, 'seated', { t: 'err', msg: say('Bạn đã vào một phòng nên thôi tìm trận.') });
  }

  // How many are looking for a match on each ladder.
  counts() {
    const out = {};
    for (const { game } of this.queue.values()) out[game] = (out[game] || 0) + 1;
    return out;
  }

  // Only the worker gets here; it has checked who this is.
  async fetch(req) {
    const h = req.headers, uid = h.get('x-uid'), game = h.get('x-game');
    const [client, server] = Object.values(new WebSocketPair());
    const code = await this.ctx.storage.get('in:' + uid), seat = code && (await this.room(code).seatOf(uid));
    if (seat) {
      server.accept(); // not hibernatable: see Room.open()
      server.send(JSON.stringify({ t: 'match', back: true, ...seat }));
      server.close(4002, 'match');
    } else {
      // avoid: whom they must not be matched with (src/staff.js)
      const p = { uid, name: decodeURIComponent(h.get('x-name')), elo: +h.get('x-elo'), game, at: Date.now(), avoid: (h.get('x-avoid') || '').split(' ').filter(Boolean) };
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment(p);

    }
    return new Response(null, { status: 101, webSocket: client });
  }

  // The browser's only message: it is ready, put it in the queue.
  webSocketMessage(ws) {
    const p = ws.deserializeAttachment();
    if (!p || this.queue.has(ws)) return;
    // One person, one place in the queue: the newest tab or phone counts.
    for (const [old, o] of this.queue) if (o.uid === p.uid) this.drop(old, 4000, 'replaced');
    ws.serializeAttachment({ ...p, in: true });
    this.queue.set(ws, p);
    return this.run();
  }
  webSocketError(ws) {
    if (this.queue.delete(ws)) return this.run();
  }
  webSocketClose(ws) {
    try { ws.close(); } catch {}
    return this.webSocketError(ws);
  }
  alarm() {
    return this.run();
  }

  drop(ws, code, why, msg) {
    this.queue.delete(ws);
    try {
      ws.serializeAttachment(null);
      if (msg) ws.send(JSON.stringify(msg));
      ws.close(code, why);
    } catch {}
  }

  // Start every table that can start, tell those still waiting how many they are, and set the clock for the next.
  async run() {
    let next = Infinity;
    const starts = [];
    for (const L of ladders(GAMES)) {
      const { ranked } = L;
      for (;;) {
        const here = [...this.queue].filter(([, p]) => p.game === L.key), now = Date.now();
        const found = nextMatch(here.map(([, p]) => p), ranked, now);
        if (!found || found.at > now) {
          if (found) next = Math.min(next, found.at);
          const msg = JSON.stringify({ t: 'queue', game: L.key, n: here.length, min: ranked.min, max: ranked.max, now });
          for (const [ws, p] of here) try { ws.send(JSON.stringify({ ...JSON.parse(msg), at: p.at, elo: p.elo })); } catch {}
          break;
        }
        const group = here.filter(([, p]) => found.group.includes(p));
        for (const [ws] of group) this.queue.delete(ws);
        starts.push(this.start(L, group));
      }
    }
    if (next < Infinity) await this.ctx.storage.setAlarm(next);
    await Promise.all(starts);
  }

  async start({ key, game }, group) {
    const code = pick(8, LETTERS), players = group.map(([, p]) => ({ uid: p.uid, name: p.name, elo: p.elo, token: pick(24, 'abcdefghijkmnpqrstuvwxyz23456789') }));
    let msg = null;
    try {
      await this.room(code).seat({ code, game, ladder: key, players, ban: await bansOf(this.env, GAMES, game) });
      await this.ctx.storage.put(Object.fromEntries(players.map((p) => ['in:' + p.uid, code])));
    } catch (e) {
      console.error(e);
      msg = { t: 'err', msg: say('Không mở được phòng đấu, hãy tìm lại.') };
    }
    group.forEach(([ws], i) => this.drop(ws, 4002, 'match', msg || { t: 'match', code, game, ladder: key, token: players[i].token }));
  }
};
