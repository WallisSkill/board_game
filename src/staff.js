// Keeping order. The owner of the site (ADMIN_EMAIL, src/account.js) may make helpers for a while; owner and helpers may
// shut an account or keep it out of ranked play, and give VIP (src/vip.js). A helper can do nothing to the owner or to
// another helper, nor to themself. And the people somebody with VIP never wants to meet in ranked play.
import { m as say } from '../public/i18n.js';
import { BLOCKS, FOREVER, tierOf } from '../public/vip.js';

const SPANS = [1, 7, 30]; // days a ban or a helper lasts; a ban also for good
const no = (msg) => {
  throw Object.assign(new Error(String(msg)), { msg });
};
const someone = async (env, k) => (await env.DB.prepare('SELECT id, name, owner, mod FROM users WHERE code = ?').bind(String(k || '')).first()) || no(say('Không tìm thấy người chơi này.'));
const untilOf = (days, now, ever) => (days === 0 ? 0 : days === 'forever' && ever ? FOREVER : SPANS.includes(days) ? now + days * 864e5 : no(say('Có lỗi xảy ra.')));
const why = (s) => String(s ?? '').replace(/[\u0000-\u001f<>]+/g, ' ').trim().slice(0, 200) || null;

// What somebody may do on the owner's page: 'owner', 'mod' (a helper) or null. owner: they are the owner.
export const roleOf = (owner, user, now = Date.now()) => (owner ? 'owner' : user?.mod > now ? 'mod' : null);

/* ---------- Bans ---------- */
// POST /api/admin/punish { k, kind, days, why }: shuts their account (kind 'all': signed out at once, cannot sign in,
// can still play the bots) or keeps them out of ranked play ('rank'), for days (SPANS) or for good; days 0 lifts it.
// by: { id, owner }.
export async function punish(env, by, { k, kind, days, why: reason }, now = Date.now()) {
  const u = await someone(env, k);
  if (kind !== 'all' && kind !== 'rank') no(say('Có lỗi xảy ra.'));
  if (u.id === by.id) no(say('Bạn không tự cấm mình được.'));
  if (!by.owner && (u.owner || u.mod > now)) no(say('Bạn không cấm được chủ trang hay quản trị viên khác.'));
  const until = untilOf(days, now, true), [col, text] = kind === 'all' ? ['banned', 'ban_why'] : ['rank_ban', 'rank_why'], r = until ? why(reason) : null;
  await env.DB.batch([
    env.DB.prepare(`UPDATE users SET ${col} = ?, ${text} = ? WHERE id = ?`).bind(until, r, u.id),
    env.DB.prepare('INSERT INTO sanctions (user, kind, until, why, giver, at) VALUES (?, ?, ?, ?, ?, ?)').bind(u.id, kind, until, r, by.id, now),
    ...(kind === 'all' && until ? [env.DB.prepare('DELETE FROM sessions WHERE user = ?').bind(u.id)] : []),
  ]);
  // Out of the queue too, if they are in it.
  if (until) await env.LOBBY?.get(env.LOBBY.idFromName('lobby')).unqueue(u.id).catch((e) => console.error(e));
  return { name: u.name, kind, until };
}
// GET /api/admin/punish: who is banned now, and the latest bans given or lifted (and helpers made).
export async function punished(env, now = Date.now()) {
  const [now_, log] = await env.DB.batch([
    env.DB.prepare('SELECT name, code AS k, banned, ban_why, rank_ban, rank_why FROM users WHERE banned > ?1 OR rank_ban > ?1 ORDER BY MAX(banned, rank_ban) DESC LIMIT 100').bind(now),
    env.DB.prepare('SELECT s.kind, s.until, s.why, s.at, u.name, g.name AS giver FROM sanctions s JOIN users u ON u.id = s.user LEFT JOIN users g ON g.id = s.giver ORDER BY s.id DESC LIMIT 30'),
  ]);
  return { list: now_.results.map((u) => ({ ...u, banned: u.banned > now ? u.banned : 0, rank_ban: u.rank_ban > now ? u.rank_ban : 0 })), log: log.results };
}
// The text somebody shut out reads when they try to sign in.
export const shutText = (u) => (u.banned >= FOREVER ? say`Tài khoản của bạn bị khóa vĩnh viễn. Lý do: ${u.ban_why || '—'}` : say`Tài khoản của bạn bị khóa đến ${dateOf(u.banned)}. Lý do: ${u.ban_why || '—'}`);
export const rankText = (u) => (u.rank_ban >= FOREVER ? say`Bạn bị cấm đấu rank vĩnh viễn. Lý do: ${u.rank_why || '—'}` : say`Bạn bị cấm đấu rank đến ${dateOf(u.rank_ban)}. Lý do: ${u.rank_why || '—'}`);
const dateOf = (ms) => new Date(ms).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });

/* ---------- Helpers of the owner ---------- */
// POST /api/admin/mods { k, days }: makes somebody a helper for days (SPANS), or no longer (0). The owner only.
export async function makeMod(env, by, { k, days }, now = Date.now()) {
  const u = await someone(env, k);
  if (u.id === by.id || u.owner) no(say('Chủ trang đã có mọi quyền.'));
  const until = untilOf(days, now, false);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET mod = ? WHERE id = ?').bind(until, u.id),
    env.DB.prepare('INSERT INTO sanctions (user, kind, until, why, giver, at) VALUES (?, ?, ?, NULL, ?, ?)').bind(u.id, 'mod', until, by.id, now),
  ]);
  return { name: u.name, mod: until };
}
// GET /api/admin/mods: the helpers there are now.
export async function mods(env, now = Date.now()) {
  return { list: (await env.DB.prepare('SELECT name, code AS k, mod FROM users WHERE mod > ? ORDER BY mod').bind(now).all()).results };
}

/* ---------- Never meeting somebody in ranked play ---------- */
// GET /api/blocks, POST { k, on }: whom somebody blocks, and how many their VIP allows (max). Only the latest max of
// them count; the others wait until there is room again (a bigger VIP, or fewer blocked).
export async function blocks(env, user, body, now = Date.now()) {
  const max = BLOCKS[tierOf(user, now)] || 0;
  if (body) {
    const u = await someone(env, body.k);
    if (u.id === user.id) no(say('Bạn không tự chặn mình được.'));
    if (body.on) {
      if (!max) no(say('Chặn người khi đấu rank là quyền lợi của VIP.'));
      const n = await env.DB.prepare('SELECT COUNT(*) AS n, SUM(other = ?2) AS had FROM rank_blocks WHERE user = ?1').bind(user.id, u.id).first();
      if (!n.had && n.n >= max) no(say`Bạn chỉ chặn được tối đa ${max} người.`);
      await env.DB.prepare('INSERT OR IGNORE INTO rank_blocks (user, other, at) VALUES (?, ?, ?)').bind(user.id, u.id, now).run();
    } else await env.DB.prepare('DELETE FROM rank_blocks WHERE user = ? AND other = ?').bind(user.id, u.id).run();
  }
  const { results } = await env.DB.prepare('SELECT u.name, u.code AS k FROM rank_blocks b JOIN users u ON u.id = b.other WHERE b.user = ? ORDER BY b.at DESC').bind(user.id).all();
  return { list: results, max };
}
// Whom somebody must not be matched with: those they block and those who block them, as far as each one's VIP allows.
export async function avoidOf(env, uid, now = Date.now()) {
  const { results } = await env.DB.prepare(`SELECT b.user, b.other FROM (
      SELECT user, other, ROW_NUMBER() OVER (PARTITION BY user ORDER BY at DESC) AS n FROM rank_blocks
      WHERE user = ?1 OR user IN (SELECT user FROM rank_blocks WHERE other = ?1)) b
    JOIN users u ON u.id = b.user
    WHERE (b.user = ?1 OR b.other = ?1) AND b.n <= CASE WHEN u.svip > ?2 THEN ?3 WHEN u.vip > ?2 THEN ?4 ELSE 0 END`).bind(uid, now, BLOCKS.svip, BLOCKS.vip).all();
  return [...new Set(results.map((r) => (r.user === uid ? r.other : r.user)))];
}
