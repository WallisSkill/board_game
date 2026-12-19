// Friends: asking, answering, who is here right now, messages between two friends, and inviting one into a room without
// anybody typing a code. What is kept lies in D1 (migrations/0003_friends.sql). One Durable Object for the whole site
// holds the open pages of everybody signed in, to tell them things the moment they happen; it sleeps in between.
// People are known to each other by their code (users.code), never by the id of their account.
import { DurableObject } from 'cloudflare:workers';
import { m as say } from '../public/i18n.js';
import { prizesOf, readWear } from './purse.js';
import { stillWorn } from './vip.js';
import { seatOf } from './account.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CODE = /^[A-Z2-9]{7}$/; // one longer than any room code people share by hand
const MANY = 100, ASKS = 30; // friends, and questions without an answer, per person
const KEEP = 100, LONG = 200; // messages kept per pair, and how long one may be
const LATER = 10 * 60e3; // an invitation waits this long for somebody who is not here
const AGAIN = 60e3; // the same friend into the same room once a minute, no more

/* ---------- What is in the database ---------- */
export async function codeOf(env, user) {
  if (user.code) return user.code;
  for (let i = 0; i < 5; i++) {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(7)), (b) => LETTERS[b % LETTERS.length]).join('');
    try {
      await env.DB.prepare('UPDATE users SET code = ? WHERE id = ? AND code IS NULL').bind(code, user.id).run();
      return (user.code = await env.DB.prepare('SELECT code FROM users WHERE id = ?').bind(user.id).first('code'));
    } catch {} // taken: another one
  }
  throw new Error('no code');
}
// The row of two people, whoever asked; null when there is none.
const rowOf = (env, x, y) => env.DB.prepare('SELECT * FROM friends WHERE (a = ?1 AND b = ?2) OR (a = ?2 AND b = ?1)').bind(x, y).first();
const byCode = (env, k) => (CODE.test(k) ? env.DB.prepare('SELECT id, name, code, room FROM users WHERE code = ?').bind(k).first() : null);
// Where somebody sits: play, the game they are in the middle of, { g, rk }; watch, the room when its host lets people watch,
// { r, g }. Neither is there when it is not so. but: a room that does not count (the one they are asked into).
async function sits(env, u, but) {
  try {
    const at = await seatOf(env, u);
    return { ...(at?.playing && at.code !== but && { play: { g: at.game, rk: at.rank } }), ...(at?.watch && { watch: { r: at.code, g: at.game } }) };
  } catch {
    return {}; // not worth a failed list
  }
}
export async function friendIds(env, uid) {
  const { results } = await env.DB.prepare('SELECT u.id, u.code FROM friends f JOIN users u ON u.id = CASE WHEN f.a = ?1 THEN f.b ELSE f.a END WHERE (f.a = ?1 OR f.b = ?1) AND f.ok = 1').bind(uid).all();
  return results;
}
async function list(env, user) {
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.name, u.code, u.room, f.a, f.ok,
      (SELECT COUNT(*) FROM dms d WHERE f.ok = 1 AND d.pair = f.a || ':' || f.b AND d.at > CASE WHEN f.a = ?1 THEN f.read_a ELSE f.read_b END AND d.who <> ?1) AS unread
     FROM friends f JOIN users u ON u.id = CASE WHEN f.a = ?1 THEN f.b ELSE f.a END WHERE f.a = ?1 OR f.b = ?1 ORDER BY u.name COLLATE NOCASE`,
  ).bind(user.id).all();
  const out = { code: await codeOf(env, user), friends: [], asks: [], sent: [] };
  for (const r of results) {
    const one = { k: await codeOf(env, r), name: r.name };
    if (r.ok === 1) out.friends.push({ ...one, unread: r.unread });
    else if (r.a === user.id) out.sent.push(one); // refused or not, it looks the same
    else if (!r.ok) out.asks.push(one);
  }
  const on = new Set(await hub(env).here(results.filter((r) => r.ok === 1).map((r) => r.id)));
  // Those who are here and in the middle of a game: which one, whether it counts for the ladder, and where to watch it.
  await Promise.all(results.filter((r) => on.has(r.id)).map(async (r) => {
    const f = out.friends.find((x) => x.k === r.code);
    Object.assign(f, { on: true }, await sits(env, r));
  }));
  return out;
}

const hub = (env) => env.FRIENDS.get(env.FRIENDS.idFromName('friends'));
const tell = (env, uid, msg, later) => hub(env).tell(uid, msg, later);

/* ---------- Requests: /api/friends, /api/friends/info, /api/friends/chat ---------- */
// Throws { msg } for what the player should read.
const no = (msg) => {
  throw Object.assign(new Error(String(msg)), { msg });
};
export async function friends(req, env, user, what, rooms) {
  const url = new URL(req.url);
  if (req.method !== 'POST') {
    if (!what) return list(env, user);
    const q = await byCode(env, url.searchParams.get('k') || ''), f = q && (await rowOf(env, user.id, q.id));
    if (f?.ok !== 1) return no(say('Hai bạn chưa phải bạn bè.'));
    return what === 'info' ? info(env, q, f) : what === 'chat' ? chat(env, user, q, f) : no(say('Có lỗi xảy ra.'));
  }
  const body = await req.json().catch(() => ({}));
  if (body.do === 'ask') return ask(env, user, String(body.to || '').trim());
  const q = await byCode(env, String(body.k || '')), f = q && (await rowOf(env, user.id, q.id));
  if (!f) return no(say('Hai bạn chưa phải bạn bè.'));
  if (body.do === 'yes' || body.do === 'no') {
    if (f.ok || f.b !== user.id) return list(env, user); // answered already, perhaps on another phone
    if (body.do === 'yes') await roomFor(env, user.id);
    await env.DB.prepare('UPDATE friends SET ok = ?, at = ? WHERE a = ? AND b = ?').bind(body.do === 'yes' ? 1 : -1, Date.now(), f.a, f.b).run();
    if (body.do === 'yes') await tell(env, q.id, { t: 'friends', yes: user.name });
    return list(env, user);
  }
  if (body.do === 'drop') {
    // A question can be taken back and a friendship ended by either side; what was refused stays refused.
    if (f.ok === -1) return list(env, user);
    await env.DB.batch([env.DB.prepare('DELETE FROM friends WHERE a = ? AND b = ?').bind(f.a, f.b), env.DB.prepare('DELETE FROM dms WHERE pair = ?').bind(f.a + ':' + f.b)]);
    await tell(env, q.id, { t: 'friends' });
    return list(env, user);
  }
  if (f.ok !== 1) return no(say('Hai bạn chưa phải bạn bè.'));
  if (body.do === 'say') return message(env, user, q, f, body.text);
  if (body.do === 'read') return read(env, user, f).then(() => ({ ok: true }));
  if (body.do === 'invite') return invite(env, user, q, String(body.room || ''), rooms);
  return no(say('Có lỗi xảy ra.'));
}

async function roomFor(env, uid) {
  if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM friends WHERE (a = ?1 OR b = ?1) AND ok = 1').bind(uid).first('n')) >= MANY) no(say`Mỗi người kết bạn được tối đa ${MANY} người.`);
}
// to: a code, or a name that only one person has.
async function ask(env, user, to) {
  let q = await byCode(env, to.toUpperCase());
  if (!q) {
    const { results } = to ? await env.DB.prepare('SELECT id, name, code FROM users WHERE name = ? COLLATE NOCASE AND id <> ? LIMIT 2').bind(to, user.id).all() : { results: [] };
    if (results.length > 1) no(say`Có nhiều người tên ${results[0].name}. Hãy hỏi mã kết bạn của họ.`);
    q = results[0];
  }
  if (!q) no(say('Không tìm thấy ai có tên hoặc mã này.'));
  if (q.id === user.id) no(say('Đây là mã của chính bạn. Gửi nó cho bạn bè nhé.'));
  const f = await rowOf(env, user.id, q.id);
  if (f?.ok === 1) no(say`Bạn và ${q.name} đã là bạn bè rồi.`);
  if (f?.a === user.id) return { ...(await list(env, user)), asked: q.name };
  await roomFor(env, user.id);
  if (f) {
    // They asked first, so this is a yes, also when it was a no before.
    await env.DB.prepare('UPDATE friends SET ok = 1, at = ? WHERE a = ? AND b = ?').bind(Date.now(), f.a, f.b).run();
    await tell(env, q.id, { t: 'friends', yes: user.name });
    return { ...(await list(env, user)), now: q.name };
  }
  if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM friends WHERE a = ? AND ok < 1').bind(user.id).first('n')) >= ASKS) no(say('Bạn đã gửi nhiều lời mời kết bạn quá. Chờ mọi người trả lời rồi gửi tiếp nhé.'));
  await env.DB.prepare('INSERT INTO friends (a, b, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING').bind(user.id, q.id, Date.now()).run();
  await tell(env, q.id, { t: 'friends', ask: user.name });
  return { ...(await list(env, user)), asked: q.name };
}

async function info(env, q, f) {
  const [r, h, p, w] = await env.DB.batch([
    env.DB.prepare('SELECT game, elo, games, wins FROM ratings WHERE user = ? ORDER BY elo DESC').bind(q.id),
    env.DB.prepare('SELECT game, at, won, delta FROM results WHERE user = ? ORDER BY at DESC LIMIT 8').bind(q.id),
    prizesOf(env, q.id),
    env.DB.prepare('SELECT wear, vip, svip FROM users WHERE id = ?').bind(q.id),
  ]);
  return { k: q.code, name: q.name, since: f.at, ratings: r.results, history: h.results, prizes: p.results.map((x) => x.item), w: stillWorn({ ...w.results[0], wear: readWear(w.results[0]?.wear) }) }; // all they have on, for their friends to look at
}

/* ---------- Messages ---------- */
const read = (env, user, f) => env.DB.prepare(`UPDATE friends SET ${f.a === user.id ? 'read_a' : 'read_b'} = ? WHERE a = ? AND b = ?`).bind(Date.now(), f.a, f.b).run();
async function chat(env, user, q, f) {
  const { results } = await env.DB.prepare('SELECT at, who, text FROM dms WHERE pair = ? ORDER BY at DESC LIMIT ?').bind(f.a + ':' + f.b, KEEP).all();
  await read(env, user, f);
  return { k: q.code, lines: results.reverse().map((x) => ({ at: x.at, me: x.who === user.id, text: x.text })) };
}
async function message(env, user, q, f, raw) {
  const text = String(raw || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, LONG), pair = f.a + ':' + f.b;
  if (!text) no(say('Tin nhắn đang trống.'));
  if (!(await hub(env).may(user.id, 'say', 8, 10e3))) no(say('Bạn nhắn nhanh quá, chờ vài giây nhé.'));
  // Two messages in one millisecond: the second is a moment later.
  let at = Date.now();
  for (let i = 0; ; i++) {
    try {
      await env.DB.prepare('INSERT INTO dms (pair, at, who, text) VALUES (?, ?, ?, ?)').bind(pair, at, user.id, text).run();
      break;
    } catch (e) {
      if (i > 4 || !/UNIQUE|PRIMARY KEY/i.test(e.message)) throw e;
      at++;
    }
  }
  if (at % 10 === 0) await env.DB.prepare('DELETE FROM dms WHERE pair = ?1 AND at < (SELECT at FROM dms WHERE pair = ?1 ORDER BY at DESC LIMIT 1 OFFSET ?2)').bind(pair, KEEP - 1).run();
  const mine = await codeOf(env, user);
  await Promise.all([tell(env, q.id, { t: 'say', k: mine, name: user.name, line: { at, me: false, text } }), tell(env, user.id, { t: 'say', k: q.code, line: { at, me: true, text } })]);
  return { ok: true };
}

/* ---------- Come and play ---------- */
async function invite(env, user, q, room, rooms) {
  const r = /^[A-Z0-9]{4,8}$/.test(room) && (await rooms(room).guestPass(user.id));
  if (!r) no(say('Bạn phải đang ở trong phòng thì mới rủ được.'));
  if (r.full) no(say('Phòng đã đủ người.'));
  if (r.playing) no(say('Ván đang diễn ra, chờ ván sau nhé.'));
  const { play } = await sits(env, q, room);
  if (!(await hub(env).may(user.id, `invite ${q.id} ${room}`, 1, AGAIN))) return { ok: true, again: true, ...(play && { play }) };
  // Somebody who is playing gets it too: their page keeps it quiet until their game is over (public/friends.js).
  const on = await tell(env, q.id, { t: 'invite', k: await codeOf(env, user), name: user.name, room, game: r.game }, LATER);
  return { ok: true, on, ...(play && { play }) };
}

/* ---------- Everybody's open pages ---------- */
export class Friends extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.times = new Map(); // who + what -> recent times; only the last seconds matter, so losing it is fine
  }

  // Only the worker gets here; it has checked who this is.
  async fetch(req) {
    const uid = req.headers.get('x-uid'), code = req.headers.get('x-code');
    const [client, server] = Object.values(new WebSocketPair());
    const first = !this.here([uid]).length;
    this.ctx.acceptWebSocket(server, [uid]);
    server.serializeAttachment({ uid, code });
    // Invitations that came a moment ago, when they were not here.
    const key = 'late:' + uid, late = await this.ctx.storage.get(key);
    if (late) {
      this.ctx.storage.delete(key);
      for (const x of late) if (x.until > Date.now()) server.send(JSON.stringify(x.msg));
    }
    if (first) this.ctx.waitUntil(this.around(uid, code, true));
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage() {}
  async webSocketClose(ws) {
    try { ws.close(); } catch {}
    const { uid, code } = ws.deserializeAttachment() || {};
    if (!uid) return;
    ws.serializeAttachment(null);
    if (!this.here([uid]).length) await this.around(uid, code, false);
  }
  webSocketError(ws) {
    return this.webSocketClose(ws);
  }

  // Tells this person's friends that they came or went.
  async around(uid, k, on) {
    try {
      for (const f of await friendIds(this.env, uid)) this.send(f.id, { t: 'on', k, on });
    } catch (e) {
      console.error(e);
    }
  }
  send(uid, msg) {
    let n = 0;
    for (const ws of this.ctx.getWebSockets(uid)) try { ws.send(JSON.stringify(msg)); n++; } catch {}
    return n > 0;
  }

  /* Asked by the worker */
  here(uids) {
    return uids.filter((u) => this.ctx.getWebSockets(u).some((ws) => ws.readyState === 1));
  }
  // Returns whether a page of theirs is open. later: how long to keep the message for them if not.
  async tell(uid, msg, later) {
    const on = this.send(uid, msg);
    if (!on && later) {
      const key = 'late:' + uid, now = Date.now(), rest = ((await this.ctx.storage.get(key)) || []).filter((x) => x.until > now && x.msg.k !== msg.k);
      await this.ctx.storage.put(key, [...rest, { until: now + later, msg }].slice(-5));
    }
    return on;
  }
  // At most n times within ms.
  may(uid, what, n, ms) {
    const key = uid + ' ' + what, now = Date.now(), list = (this.times.get(key) || []).filter((x) => now - x < ms);
    if (this.times.size > 5000) this.times.clear();
    if (list.length >= n) return false;
    this.times.set(key, [...list, now]);
    return true;
  }
}
