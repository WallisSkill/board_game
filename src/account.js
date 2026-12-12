// Accounts, sessions and the ranked tables (D1, see migrations/). Only ranked play needs an account. Without the
// database or a Google client id the site works as before and ranked play is simply not offered.
import { m as say, isMsg } from '../public/i18n.js';
import { googleUser } from './google.js';
import { BASE, FLOOR } from './rank.js';
import { allBans, setBans } from './bans.js';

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

// Who is asking: { id, name, admin } or null.
export async function whoIs(req, env) {
  const c = cookie(req);
  if (!c || !env.DB) return null;
  return env.DB.prepare('SELECT u.id, u.name, s.admin FROM sessions s JOIN users u ON u.id = s.user WHERE s.token = ? AND s.until > ?').bind(await hash(c), Date.now()).first();
}
export async function eloOf(env, user, game) {
  return (await env.DB.prepare('SELECT elo FROM ratings WHERE user = ? AND game = ?').bind(user, game).first('elo')) ?? BASE;
}

// The outcome of a match for one player. Safe to repeat: a second time changes nothing.
export async function saveResult(env, { match, game, at, uid, won, d }) {
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO results (match, user, game, at, won, delta) VALUES (?, ?, ?, ?, ?, ?)').bind(match, uid, game, at, won, d),
      env.DB.prepare(
        'INSERT INTO ratings (user, game, elo, games, wins) VALUES (?1, ?2, ?3 + ?4, 1, ?5) ON CONFLICT (user, game) DO UPDATE SET elo = MAX(?6, elo + ?4), games = games + 1, wins = wins + ?5',
      ).bind(uid, game, BASE, d, won === 1 ? 1 : 0, FLOOR),
    ]);
  } catch (e) {
    if (!/UNIQUE|PRIMARY KEY/i.test(e.message)) throw e; // already there
  }
}

async function login(req, env) {
  const body = await req.json().catch(() => ({}));
  const dev = local(req, env) && cleanName(body.dev);
  const account = dev ? { sub: 'dev:' + dev } : await googleUser(body.credential, env.GOOGLE_CLIENT_ID), google = account?.sub;
  const admin = dev === 'admin' ? 'dev' : account?.email && env.ADMIN_EMAIL && account.email === env.ADMIN_EMAIL.trim().toLowerCase() ? await adminKey(env) : null;
  if (!google) return no(say('Google không xác nhận được lần đăng nhập này. Hãy thử lại.'), 401);
  let user = await env.DB.prepare('SELECT id, name FROM users WHERE google = ?').bind(google).first();
  if (!user) {
    // The name they already use at the tables; the one on their Google account stays private.
    const name = cleanName(body.name) || 'Player ' + random(2);
    await env.DB.prepare('INSERT INTO users (id, google, name, at) VALUES (?, ?, ?, ?) ON CONFLICT (google) DO NOTHING').bind(random(8), google, name, Date.now()).run();
    user = await env.DB.prepare('SELECT id, name FROM users WHERE google = ?').bind(google).first();
  }
  const token = random(32), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions (token, user, until, admin) VALUES (?, ?, ?, ?)').bind(await hash(token), user.id, now + DAYS * 864e5, admin),
    env.DB.prepare('DELETE FROM sessions WHERE user = ? AND until < ?').bind(user.id, now),
  ]);
  return json({ ok: true }, 200, { 'Set-Cookie': setCookie(req, token, DAYS * 86400) });
}

async function me(req, env, GAMES) {
  const [user, bans] = await Promise.all([whoIs(req, env), allBans(env, GAMES)]);
  const size = Object.fromEntries(Object.entries(GAMES).map(([k, { ranked: { min, max } }]) => [k, [min, max]]));
  const out = { on: true, client: env.GOOGLE_CLIENT_ID || null, dev: local(req, env), user: null, bans, size };
  if (!user) return json(out);
  const { results } = await env.DB.prepare('SELECT game, elo, games, wins FROM ratings WHERE user = ?').bind(user.id).all();
  return json({ ...out, user: { name: user.name, admin: await isAdmin(req, env, user), ratings: Object.fromEntries(results.map(({ game, ...r }) => [game, r])) } });
}

// Requests under /api/.
export async function api(req, env, GAMES) {
  const url = new URL(req.url), what = url.pathname.slice(5), post = req.method === 'POST';
  if (!enabled(req, env)) return what === 'me' ? json({ on: false }) : no(say('Đấu rank chưa được bật.'), 503);
  // A page on another site cannot act for the player: the cookie is not sent along, and this says so twice.
  if (post && !sameSite(req, env, url)) return no('origin', 403);
  try {
    if (what === 'me' && !post) return await me(req, env, GAMES);
    if (what === 'login' && post) return await login(req, env);
    if (what === 'top' && !post) {
      const game = url.searchParams.get('game');
      if (!GAMES[game]) return no('game', 404);
      const { results } = await env.DB.prepare('SELECT u.name, r.elo, r.games, r.wins FROM ratings r JOIN users u ON u.id = r.user WHERE r.game = ? ORDER BY r.elo DESC LIMIT 50').bind(game).all();
      return json(results, 200, { 'Cache-Control': 'public, max-age=20' });
    }
    const user = await whoIs(req, env);
    if (!user) return no(say('Hãy đăng nhập trước.'), 401);
    if (what === 'history' && !post) {
      const { results } = await env.DB.prepare('SELECT game, at, won, delta FROM results WHERE user = ? ORDER BY at DESC LIMIT 30').bind(user.id).all();
      return json(results);
    }
    if (what === 'name' && post) {
      const name = cleanName((await req.json().catch(() => ({}))).name);
      if (!name) return no(say('Hãy nhập tên của bạn.'));
      await env.DB.prepare('UPDATE users SET name = ? WHERE id = ?').bind(name, user.id).run();
      return json({ ok: true });
    }
    if (what === 'admin/bans') {
      if (!(await isAdmin(req, env, user))) return no(say('Chỉ quản trị viên vào được trang này.'), 403);
      if (post) {
        const { game, ban } = await req.json().catch(() => ({}));
        const wrong = await setBans(env, GAMES, game, ban);
        if (wrong) return no(wrong);
      }
      return json({ bans: await allBans(env, GAMES), cards: Object.fromEntries(Object.entries(GAMES).map(([k, E]) => [k, E.ranked.cards()])) });
    }
    if (what === 'logout' && post) {
      await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(await hash(cookie(req))).run();
      return json({ ok: true }, 200, { 'Set-Cookie': setCookie(req, '', 0) });
    }
    return no('?', 404);
  } catch (e) {
    console.error(e);
    return no(say('Có lỗi xảy ra.'), 500);
  }
}
