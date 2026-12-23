// Accounts, sessions and the ranked tables (D1, see migrations/). Only ranked play needs an account. Without the
// database or a Google client id the site works as before and ranked play is simply not offered.
import { m as say, isMsg } from '../public/i18n.js';
import { googleUser } from './google.js';
import { BASE, FLOOR, ladder, ladders } from './rank.js';
import { allBans, setBans } from './bans.js';
import { friends } from './friends.js';
import { season, standings, crowned } from './season.js';
import { bag, buy, wear, readWear, purses, grant, streak, freeze, ranked } from './purse.js';
import { byName } from '../public/cosmetics.js';
import { mailId } from '../public/login-key.js';
import { buyVip, hook, check, offVip, stillWorn, orders, approve, give, onSale } from './vip.js';
import { PLANS, FOREVER } from '../public/vip.js';
import { write, read, mark, unread } from './feedback.js';
import { tools } from './tools.js';
import { roleOf, punish, punished, shutText, makeMod, mods, blocks } from './staff.js';

const DAYS = 60, COOKIE = 'bc_session';
const json = (x, status = 200, headers = {}) => new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
const no = (msg, status = 400) => json({ err: msg }, status);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const hash = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const random = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
export const cleanName = (s) => String(isMsg(s) ? '' : s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);

// Signing in without Google, for trying things out on one's own machine. Only `npm run dev` sets DEV_LOGIN; and should
// it ever be set on the real site, every request there carries Cloudflare's CF-Ray header. (The address tells nothing:
// wrangler dev shows the Worker the site's real one.)
const local = (req, env) => env.DEV_LOGIN === '1' && !req.headers.has('CF-Ray');
const sameSite = (req, env, url) => {
  const from = req.headers.get('Origin');
  return from === url.origin || (local(req, env) && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from));
};
export const enabled = (req, env) => !!env.DB && (!!env.GOOGLE_CLIENT_ID || local(req, env));

const cookie = (req) => req.headers.get('Cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})`))?.[1];
const setCookie = (req, v, age) => `${COOKIE}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`;

// The owner of the site is whoever signs in with the Google account in ADMIN_EMAIL, a secret of the Worker that is
// never in the code: `npx wrangler secret put ADMIN_EMAIL`. The session remembers a hash of that address, so that
// changing the secret also ends the old owner's rights.
const adminKey = (env) => hash('admin ' + (env.ADMIN_EMAIL || '').trim().toLowerCase());
const isAdmin = async (req, env, user) => !!user?.admin && user.admin === (local(req, env) ? 'dev' : env.ADMIN_EMAIL ? await adminKey(env) : null);

// Who is asking: { id, name, admin, google, mail, pass, coins, wear, vip, svip, mod, rank_ban, rank_why } or null.
// google: they signed in with Google this time. vip, svip: until when (public/vip.js); once it is over, what only it wears
// comes off. mod: until when they help the owner (src/staff.js). An account that is shut is nobody.
export async function whoIs(req, env) {
  const c = cookie(req), now = Date.now();
  if (!c || !env.DB) return null;
  const u = await env.DB.prepare('SELECT u.id, u.name, u.code, u.room, u.mail, u.pass, u.salt, u.coins, u.wear, u.vip, u.svip, u.mod, u.banned, u.rank_ban, u.rank_why, s.admin, s.google FROM sessions s JOIN users u ON u.id = s.user WHERE s.token = ? AND s.until > ?').bind(await hash(c), now).first();
  if (!u || u.banned > now) return null;
  if (/:s?vip"/.test(u.wear || '')) {
    const was = readWear(u.wear), left = stillWorn({ ...u, wear: was }, now);
    if (Object.keys(left).length < Object.keys(was).length) {
      await offVip(env, now, u.id);
      u.wear = JSON.stringify(left);
    }
  }
  return u;
}
// Everybody else's VIP things come off too, now and then: they show on lists of names.
let swept = 0;
const sweep = async (env) => {
  if (Date.now() - swept < 10 * 60e3) return;
  swept = Date.now();
  await offVip(env, swept).catch((e) => console.error(e));
};
// May this visitor sit at a table with other people? That takes an account; against the bots the game runs in their own
// browser (public/solo.js). When accounts are off, or the database does not answer, nobody is kept out.
// Returns null for "no", or { name }: what their account is called, which is their name in every room.
export async function maySit(req, env) {
  if (!enabled(req, env)) return { name: '' };
  try {
    return await whoIs(req, env);
  } catch (e) {
    console.error(e);
    return { name: '' };
  }
}
// The room this account sits in right now, as Room.holds() tells it, or null. The database only knows where to ask.
export async function seatOf(env, user) {
  if (!user.room) return null;
  const at = await env.ROOMS.get(env.ROOMS.idFromName(user.room)).holds(user.id);
  if (!at) await env.DB.prepare('UPDATE users SET room = NULL WHERE id = ? AND room = ?').bind(user.id, user.room).run();
  return at;
}
export const sitsIn = (env, uid, code) => env.DB.prepare('UPDATE users SET room = ? WHERE id = ?').bind(code, uid).run();
export async function eloOf(env, user, game) {
  return (await env.DB.prepare('SELECT elo FROM ratings WHERE user = ? AND game = ?').bind(user, game).first('elo')) ?? BASE;
}

// The outcome of a match for one player. Safe to repeat: a second time changes nothing.
export async function saveResult(env, { match, game, at, uid, won, d }) {
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO results (match, user, game, at, won, delta) VALUES (?, ?, ?, ?, ?, ?)').bind(match, uid, game, at, won, d),
      env.DB.prepare(
        `INSERT INTO ratings (user, game, elo, games, wins, peak, sgames, swins) VALUES (?1, ?2, ?3 + ?4, 1, ?5, ?3 + ?4, 1, ?5)
          ON CONFLICT (user, game) DO UPDATE SET elo = MAX(?6, elo + ?4), games = games + 1, wins = wins + ?5, peak = MAX(COALESCE(peak, 0), ?6, elo + ?4), sgames = sgames + 1, swins = swins + ?5`,
      ).bind(uid, game, BASE, d, won === 1 ? 1 : 0, FLOOR),
      ranked(env, uid, at), // a new rank brings its victory effect at once
      crowned(env, at),
    ]);
  } catch (e) {
    if (!/UNIQUE|PRIMARY KEY/i.test(e.message)) throw e; // already there
  }
}

// Signs somebody in: a new session, its cookie in the answer.
async function enter(req, env, user, { admin = null, google, fresh = false }) {
  const token = random(32), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions (token, user, until, admin, google) VALUES (?, ?, ?, ?, ?)').bind(await hash(token), user, now + DAYS * 864e5, admin, google ? 1 : 0),
    env.DB.prepare('DELETE FROM sessions WHERE user = ? AND until < ?').bind(user, now),
  ]);
  return json({ ok: true, fresh }, 200, { 'Set-Cookie': setCookie(req, token, DAYS * 86400) });
}

/* ---------- With a password ----------
 * Only for accounts that exist: they are made by signing in with Google once. What arrives is the id of the address
 * and the stretched password (public/login-key.js), never the address or the password. The owner's page stays out of
 * reach this way; it wants Google. */
const TRIES = 5, REST = 15 * 60e3;
const KEY = /^[0-9a-f]{64}$/;
const salted = (salt, key) => hash(salt + ' ' + key);
function same(a, b) {
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  return !d;
}
async function passLogin(req, env, { mail, key }) {
  const wrong = () => no(say('Sai Gmail hoặc mật khẩu. Lần đầu thì phải đăng nhập bằng Google rồi đặt mật khẩu trong Hồ sơ.'), 401);
  if (!KEY.test(mail) || !KEY.test(key)) return wrong();
  const u = await env.DB.prepare('SELECT id, pass, salt, fails, locked, banned, ban_why FROM users WHERE mail = ?').bind(mail).first();
  if (!u?.pass) return wrong();
  if (u.banned > Date.now()) return no(shutText(u), 403);
  if (u.locked > Date.now()) return no(say('Thử sai nhiều lần quá. Chờ 15 phút, hoặc đăng nhập bằng Google.'), 429);
  if (!same(await salted(u.salt, key), u.pass)) {
    const full = u.fails + 1 >= TRIES;
    await env.DB.prepare('UPDATE users SET fails = ?, locked = ? WHERE id = ?').bind(full ? 0 : u.fails + 1, full ? Date.now() + REST : 0, u.id).run();
    return wrong();
  }
  if (u.fails) await env.DB.prepare('UPDATE users SET fails = 0 WHERE id = ?').bind(u.id).run();
  return enter(req, env, u.id, { google: false });
}
async function setPass(req, env, user) {
  const { key, old } = await req.json().catch(() => ({}));
  if (!user.mail) return no(say('Hãy đăng nhập lại bằng Google một lần rồi đặt mật khẩu.'));
  if (!KEY.test(key)) return no(say('Có lỗi xảy ra.'));
  if (user.pass && !user.google && !(KEY.test(old) && same(await salted(user.salt, old), user.pass))) return no(say('Mật khẩu cũ chưa đúng.'), 403);
  const salt = random(16);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET pass = ?, salt = ?, fails = 0, locked = 0 WHERE id = ?').bind(await salted(salt, key), salt, user.id),
    // Whoever else was signed in to this account is not any more.
    env.DB.prepare('DELETE FROM sessions WHERE user = ? AND token <> ?').bind(user.id, await hash(cookie(req))),
  ]);
  return json({ ok: true });
}

async function login(req, env) {
  const body = await req.json().catch(() => ({}));
  if (body.mail) return passLogin(req, env, body);
  const dev = local(req, env) && cleanName(body.dev);
  const account = dev ? { sub: 'dev:' + dev, email: dev + '@dev.test' } : await googleUser(body.credential, env.GOOGLE_CLIENT_ID), google = account?.sub;
  const admin = dev === 'admin' ? 'dev' : account?.email && env.ADMIN_EMAIL && account.email === env.ADMIN_EMAIL.trim().toLowerCase() ? await adminKey(env) : null;
  if (!google) return no(say('Google không xác nhận được lần đăng nhập này. Hãy thử lại.'), 401);
  let user = await env.DB.prepare('SELECT id, name, mail, banned, ban_why FROM users WHERE google = ?').bind(google).first();
  if (user?.banned > Date.now() && !admin) return no(shutText(user), 403);
  const fresh = !user; // the page then asks what they want to be called
  if (!user) {
    // The name they already use at the tables; the one on their Google account stays private.
    const name = cleanName(body.name) || 'Player ' + random(2);
    await env.DB.prepare('INSERT INTO users (id, google, name, at) VALUES (?, ?, ?, ?) ON CONFLICT (google) DO NOTHING').bind(random(8), google, name, Date.now()).run();
    user = await env.DB.prepare('SELECT id, name, mail FROM users WHERE google = ?').bind(google).first();
  }
  // The id their address signs in with. Should it have belonged to another account before, it is theirs now.
  const mail = account.email && (await mailId(account.email));
  if (mail && user.mail !== mail) {
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET mail = NULL, pass = NULL WHERE mail = ? AND id <> ?').bind(mail, user.id),
      env.DB.prepare('UPDATE users SET mail = ? WHERE id = ?').bind(mail, user.id),
    ]);
  }
  // The owner of the site is VIP and SVIP for good, and can never be shut out.
  if (admin) await env.DB.prepare('UPDATE users SET vip = ?1, svip = ?1, owner = 1, banned = 0, rank_ban = 0 WHERE id = ?2').bind(FOREVER, user.id).run();
  return enter(req, env, user.id, { admin, google: true, fresh });
}

async function me(req, env, GAMES) {
  const [user, bans, now] = await Promise.all([whoIs(req, env), allBans(env, GAMES), season(env)]);
  // size: how many play on each ladder. rules: by which rules, for the page to say so before anybody queues.
  const all = ladders(GAMES), size = Object.fromEntries(all.map(({ key, ranked: { min, max } }) => [key, [min, max]]));
  const rules = Object.fromEntries(all.map(({ key, game, ranked: { min, opts, secs } }) => [key, { o: opts(min, bans[game]), secs }]));
  const out = { on: true, client: env.GOOGLE_CLIENT_ID || null, dev: local(req, env), user: null, bans, size, rules, season: now, ...(onSale(env) && { vip: { plans: PLANS } }) };
  if (!user) return json(out);
  const { results } = await env.DB.prepare('SELECT game, elo, games, wins, peak, sgames FROM ratings WHERE user = ?').bind(user.id).all();
  // admin: the owner; mod: until when they help (both see the owner's page, each its own part of it).
  const t = Date.now(), admin = await isAdmin(req, env, user), staff = { admin, ...(admin && { unread: await unread(env) }), ...(user.mod > t && { mod: user.mod }), ...(user.rank_ban > t && { rankBan: { until: user.rank_ban, why: user.rank_why } }) };
  return json({ ...out, user: { name: user.name, ...staff, mail: user.mail, pass: !!user.pass, google: !!user.google, coins: user.coins, wear: readWear(user.wear), vip: user.vip, svip: user.svip, ratings: Object.fromEntries(results.map(({ game, ...r }) => [game, r])) } });
}

// Requests under /api/.
export async function api(req, env, GAMES) {
  const url = new URL(req.url), what = url.pathname.slice(5), post = req.method === 'POST';
  if (!enabled(req, env)) return what === 'me' ? json({ on: false }) : no(say('Đấu rank chưa được bật.'), 503);
  // payOS, not a page: it signs what it sends instead (src/vip.js).
  if (what === 'vip/payos' && post) return hook(req, env).catch((e) => (console.error(e), json({ ok: false }, 500)));
  // A page on another site cannot act for the player: the cookie is not sent along, and this says so twice.
  if (post && !sameSite(req, env, url)) return no('origin', 403);
  try {
    await sweep(env);
    if (what === 'me' && !post) return await me(req, env, GAMES);
    if (what === 'login' && post) return await login(req, env);
    if (what === 'queue' && !post) return json(await env.LOBBY.get(env.LOBBY.idFromName('lobby')).counts(), 200, { 'Cache-Control': 'public, max-age=5' });
    if (what === 'top' && !post) {
      const game = url.searchParams.get('game');
      if (!ladder(GAMES, game)) return no('game', 404);
      await season(env);
      const { results } = await env.DB.prepare('SELECT u.name, u.wear, r.elo, r.games, r.wins FROM ratings r JOIN users u ON u.id = r.user WHERE r.game = ? ORDER BY r.elo DESC LIMIT 50').bind(game).all();
      return json(results.map(({ wear: w, ...r }) => ({ ...r, w: byName(readWear(w)) })), 200, { 'Cache-Control': 'public, max-age=20' });
    }
    // The season of one game, all its ladders together: who leads now, and how the last one ended.
    if (what === 'season' && !post) {
      const game = url.searchParams.get('game');
      if (!Object.hasOwn(GAMES, game)) return no('game', 404);
      return json(await standings(env, game, (w) => byName(readWear(w))), 200, { 'Cache-Control': 'public, max-age=20' });
    }
    const user = await whoIs(req, env);
    // Writing to the owner takes no account: perhaps it is signing in that fails (src/feedback.js).
    if (what === 'feedback' && post) {
      const src = user ? null : (await hash(`${req.headers.get('CF-Connecting-IP')} ${new Date().toDateString()}`)).slice(0, 8);
      return json(await write(env, GAMES, user, src, (await req.json().catch(() => null)) || {}));
    }
    if (!user) return no(say('Hãy đăng nhập trước.'), 401);
    if (what === 'history' && !post) {
      const { results } = await env.DB.prepare('SELECT game, at, won, delta FROM results WHERE user = ? ORDER BY at DESC LIMIT 30').bind(user.id).all();
      return json(results);
    }
    // Coins and what they buy (src/purse.js).
    if (what === 'bag' && !post) return json(await bag(env, user));
    if (what === 'streak') return json(post ? await freeze(env, user) : await streak(env, user)); // checking in, day after day
    if ((what === 'buy' || what === 'wear') && post) {
      const body = (await req.json().catch(() => null)) || {};
      return json(what === 'buy' ? await buy(env, user, body.item) : await wear(env, user, body));
    }
    // VIP: paying for it, and coming back from paying (src/vip.js).
    if (what === 'vip/buy' && post) return json(await buyVip(env, user, req.headers.get('Origin'), (await req.json().catch(() => null)) || {})); // Origin: checked above, this site
    if (what === 'vip/check' && post) return json(await check(env, user, ((await req.json().catch(() => null)) || {}).code));
    // The people they never want to meet in ranked play (src/staff.js).
    if (what === 'blocks') return json(await blocks(env, user, post ? (await req.json().catch(() => null)) || {} : null));
    const f = what.match(/^friends(?:\/(info|chat))?$/);
    if (f) return json(await friends(req, env, user, f[1], (code) => env.ROOMS.get(env.ROOMS.idFromName(code))));
    // Where am I playing, perhaps on another device? do 'leave': get up there (pass: the room goes on without its host).
    if (what === 'seat') {
      const at = await seatOf(env, user);
      if (!post || !at) return json({ at });
      const { do: what, pass } = await req.json().catch(() => ({}));
      if (what !== 'leave') return no('?');
      await env.ROOMS.get(env.ROOMS.idFromName(at.code)).leaveBy(user.id, false, !!pass);
      return json({ at: null });
    }
    if (what === 'password' && post) return await setPass(req, env, user);
    if (what === 'name' && post) {
      const name = cleanName((await req.json().catch(() => ({}))).name);
      if (!name) return no(say('Hãy nhập tên của bạn.'));
      await env.DB.prepare('UPDATE users SET name = ? WHERE id = ?').bind(name, user.id).run();
      return json({ ok: true });
    }
    // The owner's page. Helpers find people, ban them and give VIP; the rest is the owner's (src/staff.js).
    if (what.startsWith('admin/')) {
      const role = roleOf(await isAdmin(req, env, user), user), by = { id: user.id, owner: role === 'owner' };
      const body = post ? (await req.json().catch(() => null)) || {} : null, mine = role === 'owner' || (role === 'mod' && (what === 'admin/punish' || (what === 'admin/coins' && !post) || (what === 'admin/vip' && post && body.k)));
      if (!mine) return no(say('Chỉ quản trị viên vào được trang này.'), 403);
      if (what === 'admin/coins') return json(post ? await grant(env, body) : await purses(env, url.searchParams.get('q')));
      if (what === 'admin/vip') return json(!post ? await orders(env, url.searchParams.get('q')) : body.k ? await give(env, by, body) : await approve(env, body));
      if (what === 'admin/punish') return json(post ? await punish(env, by, body) : await punished(env));
      if (what === 'admin/feedback') return json(post ? await mark(env, body) : await read(env, GAMES, Object.fromEntries(url.searchParams)));
      if (what === 'admin/mods') return json(post ? await makeMod(env, by, body) : await mods(env));
      if (what === 'admin/tools') return json(await tools(env, GAMES, by, post ? body.k : url.searchParams.get('k'), body, { seat: (u) => seatOf(env, u), leave: (u, code) => env.ROOMS.get(env.ROOMS.idFromName(code)).leaveBy(u.id, false, true) }));
      if (what === 'admin/bans') { // cards ranked play does without
        const wrong = post && (await setBans(env, GAMES, body.game, body.ban));
        if (wrong) return no(wrong);
        return json({ bans: await allBans(env, GAMES), cards: Object.fromEntries(Object.entries(GAMES).filter(([, E]) => E.ranked).map(([k, E]) => [k, E.ranked.cards()])) });
      }
    }
    if (what === 'logout' && post) {
      await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(await hash(cookie(req))).run();
      return json({ ok: true }, 200, { 'Set-Cookie': setCookie(req, '', 0) });
    }
    return no('?', 404);
  } catch (e) {
    if (e.msg) return no(e.msg);
    console.error(e);
    return no(say('Có lỗi xảy ra.'), 500);
  }
}
