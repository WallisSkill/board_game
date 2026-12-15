// Voice in big rooms (Ma Sói, up to 24) goes through Cloudflare Realtime instead of straight between browsers: each
// browser sends its voice up once, and Cloudflare passes it on. Small rooms talk straight (src/voice.js), for free.
// The room decides who hears whom, as there: it alone asks Cloudflare to hand a player the voices they may hear, and
// takes them away when night falls. A browser cannot ask for a voice itself, so the pack's night stays the pack's.
// Each player has one session at Cloudflare, opened when they come in: one line that sends up their microphone and
// brings down the others. Changes to one session go one at a time, as Cloudflare wants.
// Needs the secrets REALTIME_APP_ID and REALTIME_APP_SECRET; without them every room talks straight.
import { plan, MAX } from './voice.js';

const API = 'https://rtc.live.cloudflare.com/v1/apps/';
const TRACK = 'mic', WAIT = 10e3, RETRY = 3e3;

// Whether this room's voice goes through Cloudflare.
export const relayed = (env, E) => !!(env.REALTIME_APP_ID && env.REALTIME_APP_SECRET) && E.maxPlayers > MAX;

async function cf(env, path, method, body) {
  const r = await fetch((env.REALTIME_API || API) + env.REALTIME_APP_ID + path, {
    method,
    headers: { Authorization: `Bearer ${env.REALTIME_APP_SECRET}`, 'Content-Type': 'application/json' },
    ...(body && { body: JSON.stringify(body) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errorCode) throw new Error(`realtime ${method} ${path.replace(/[0-9a-f]{20,}/g, '…')}: ${r.status} ${j.errorCode || ''} ${j.errorDescription || ''}`);
  return j;
}

export class Relay {
  constructor(room) {
    this.room = room;
    this.q = new Map(); // player id -> their session's queue
    this.due = new Set(); // players whose voices are to be looked at again
    this.answers = new Map(); // player id -> waiting for their browser's answer
    this.tries = new Map(); // player id -> times in a row a voice could not be handed to them
  }

  job(pid, fn) {
    const p = (this.q.get(pid) || Promise.resolve()).then(fn).catch((e) => console.error('relay', e.message));
    this.q.set(pid, p);
    return p;
  }

  of(ws) {
    return ws?.deserializeAttachment() || {};
  }

  send(ws, m) {
    try { ws.send(JSON.stringify({ t: 'sfu', ...m })); } catch {}
  }

  // A browser offers its line: it gets a new session with its microphone on it.
  publish(ws, pid, sdp, mid) {
    return this.job(pid, async () => {
      const env = this.room.env;
      const { sessionId } = await cf(env, '/sessions/new', 'POST');
      const r = await cf(env, `/sessions/${sessionId}/tracks/new`, 'POST', {
        sessionDescription: { type: 'offer', sdp },
        tracks: [{ location: 'local', mid: String(mid), trackName: TRACK }],
      });
      if (!this.room.socks.has(ws) || !this.of(ws).voice) return;
      this.room.attach(ws, { sfu: { s: sessionId, pulled: {} } });
      this.send(ws, { k: 'answer', sdp: r.sessionDescription.sdp });
      this.sync();
    });
  }

  answered(pid, sdp) {
    this.answers.get(pid)?.(String(sdp || ''));
  }

  // Everybody's voices looked at again: somebody came or went, a night fell.
  sync() {
    for (const [ws, pid] of this.room.socks) {
      if (!this.of(ws).sfu?.s || this.due.has(pid)) continue;
      this.due.add(pid);
      this.job(pid, () => (this.due.delete(pid), this.pull(pid)));
    }
  }

  async pull(pid) {
    const room = this.room, env = room.env;
    const ws = [...room.socks].find(([, id]) => id === pid)?.[0], me = this.of(ws).sfu;
    if (!me?.s || !this.of(ws).voice) return;
    const on = room.voiced(), hear = plan(room.s, room.E, on).get(pid)?.hear || [];
    const from = new Map(); // player id -> their session, for those sending
    for (const [w, id] of room.socks) if (this.of(w).voice && this.of(w).sfu?.s) from.set(id, this.of(w).sfu.s);
    const want = new Map(hear.filter((id) => from.has(id)).map((id) => [id, from.get(id)]));
    const pulled = { ...me.pulled };

    const gone = Object.entries(pulled).filter(([id, x]) => want.get(id) !== x.s);
    if (gone.length) {
      await cf(env, `/sessions/${me.s}/tracks/close`, 'PUT', { tracks: gone.map(([, x]) => ({ mid: x.mid })), force: true });
      for (const [id] of gone) delete pulled[id];
      this.send(ws, { k: 'gone', mids: gone.map(([, x]) => x.mid) });
    }

    const add = [...want].filter(([id]) => !pulled[id]);
    if (add.length) {
      const r = await cf(env, `/sessions/${me.s}/tracks/new`, 'POST', { tracks: add.map(([, s]) => ({ location: 'remote', sessionId: s, trackName: TRACK })) });
      const mids = {}, got = {};
      let missed = false;
      (r.tracks || []).forEach((t, i) => {
        const id = add.find(([, s]) => s === t.sessionId)?.[0] ?? add[i]?.[0];
        if (t.errorCode) missed = true; // most often a voice that has not sent anything yet
        if (t.errorCode || !t.mid || !id) return;
        mids[t.mid] = id;
        got[id] = { s: want.get(id), mid: t.mid };
      });
      if (r.requiresImmediateRenegotiation && r.sessionDescription) {
        const sdp = await new Promise((done) => {
          const timer = setTimeout(() => done(null), WAIT);
          this.answers.set(pid, (x) => (clearTimeout(timer), done(x)));
          this.send(ws, { k: 'offer', sdp: r.sessionDescription.sdp, mids });
        });
        this.answers.delete(pid);
        if (!sdp) {
          // The browser did not answer: these voices are taken back, and asked for again next time.
          const mid = Object.keys(mids).map((x) => ({ mid: x }));
          if (mid.length) await cf(env, `/sessions/${me.s}/tracks/close`, 'PUT', { tracks: mid, force: true }).catch(() => {});
          return room.socks.has(ws) && room.attach(ws, { sfu: { ...me, pulled } });
        }
        await cf(env, `/sessions/${me.s}/renegotiate`, 'PUT', { sessionDescription: { type: 'answer', sdp } });
      } else if (Object.keys(mids).length) this.send(ws, { k: 'mids', mids });
      Object.assign(pulled, got);
      // Asked for again in a moment, a few times: a browser that never sends is not asked for forever.
      const n = (this.tries.get(pid) || 0) + 1;
      this.tries.set(pid, missed ? n : 0);
      if (missed && n <= 10) setTimeout(() => this.sync(), RETRY);
    }
    if (room.socks.has(ws) && (gone.length || add.length)) room.attach(ws, { sfu: { ...me, pulled } });
  }
}
