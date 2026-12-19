// The owner's tools for trying things out on an account, their own or somebody's: giving and taking things to wear, putting
// them on, the streak, ratings, the limit of the day, and getting somebody out of a room they are stuck in. Only the owner
// (src/account.js checks), never a helper. Coins and VIP have requests of their own (grant, give).
import { m as say } from '../public/i18n.js';
import { item } from '../public/cosmetics.js';
import { dayOf } from '../public/quests.js';
import { capOf } from '../public/vip.js';
import { ladder, BASE, FLOOR } from './rank.js';
import { codeOf } from './friends.js';
import { readWear, streak, wear } from './purse.js';
import { stillWorn } from './vip.js';

const TOP_ELO = 4000, LONGEST = 999;
const no = (msg) => {
  throw Object.assign(new Error(String(msg)), { msg });
};
const whole = (n, lo, hi) => (Number.isInteger(n) && n >= lo && n <= hi ? n : no(say`Hãy nhập số nguyên từ ${lo} đến ${hi}.`));

// GET /api/admin/tools?k=: all there is to know about somebody (nobody named: the owner themself). seat: where they sit, or null.
async function look(env, u, seat) {
  const day = dayOf(Date.now());
  const [[me], owned, ratings, [paid], log] = (await env.DB.batch([
    env.DB.prepare('SELECT coins, wear, vip, svip FROM users WHERE id = ?').bind(u.id),
    env.DB.prepare('SELECT item FROM owned WHERE user = ? ORDER BY at DESC').bind(u.id),
    env.DB.prepare('SELECT game, elo, games, peak FROM ratings WHERE user = ? ORDER BY game').bind(u.id),
    env.DB.prepare('SELECT COALESCE(SUM(coins), 0) AS coins, COUNT(*) AS games FROM pays WHERE user = ? AND day = ?').bind(u.id, day),
    env.DB.prepare('SELECT what, detail, at FROM tools_log WHERE user = ? ORDER BY id DESC LIMIT 12').bind(u.id),
  ])).map((r) => r.results);
  return {
    k: await codeOf(env, u), name: u.name, coins: me.coins, vip: me.vip, svip: me.svip, owned: owned.map((x) => x.item), ratings, log,
    wear: stillWorn({ ...me, wear: readWear(me.wear) }), streak: await streak(env, u), day: { ...paid, cap: capOf(me, Date.now()) }, seat: await seat(u),
  };
}

// POST /api/admin/tools { k, do, … }. Answers with how the account stands afterwards. GAMES: for the ladders; seat(u): where
// somebody sits; leave(u, code): gets them up there.
export async function tools(env, GAMES, by, k, body, { seat, leave }) {
  const u = await env.DB.prepare('SELECT id, name, code, room FROM users WHERE CASE WHEN ?1 = \'\' THEN id = ?2 ELSE code = ?1 END').bind(String(k || ''), by.id).first();
  if (!u) no(say('Không tìm thấy người chơi này.'));
  if (!body) return look(env, u, seat);
  const run = (sql, ...x) => env.DB.prepare(sql).bind(...x), now = Date.now();
  const jobs = [];
  let detail = '';
  switch (body.do) {
    // Things by their ids (public/cosmetics.js). What VIP wears is nobody's to own: that comes with VIP.
    case 'give':
    case 'take': {
      const ids = [...new Set(Array.isArray(body.items) ? body.items : [])];
      if (!ids.length || ids.length > 1000 || ids.some((id) => typeof id !== 'string' || !item(id) || item(id).vip)) no(say('Có món không trao hay thu được.'));
      const list = JSON.stringify(ids);
      if (body.do === 'give') jobs.push(run('INSERT OR IGNORE INTO owned (user, item, at) SELECT ?1, value, ?2 FROM json_each(?3)', u.id, now, list));
      else jobs.push(
        run('DELETE FROM owned WHERE user = ?1 AND item IN (SELECT value FROM json_each(?2))', u.id, list),
        // and off with it
        run("UPDATE users SET wear = (SELECT json_group_object(w.key, w.value) FROM json_each(COALESCE(users.wear, '{}')) w WHERE w.value NOT IN (SELECT value FROM json_each(?2))) WHERE id = ?1", u.id, list),
      );
      detail = ids.length > 3 ? `${ids.length}` : ids.join(' ');
      break;
    }
    case 'wear':
      await wear(env, u, { slot: String(body.slot || ''), item: body.item ?? null }); // refuses what they do not have
      detail = String(body.item ?? `- ${body.slot}`);
      break;
    // A streak of n days up to yesterday, so that the next game of theirs checks them in as day n + 1.
    case 'streak': {
      const n = whole(body.n, 0, LONGEST), ice = body.ice ? 1 : 0;
      jobs.push(run('INSERT INTO streaks (user, n, best, last, ice) VALUES (?1, ?2, ?2, ?3, ?4) ON CONFLICT (user) DO UPDATE SET n = ?2, best = MAX(best, ?2), last = ?3, ice = ?4, match = NULL', u.id, n, n ? dayOf(now) - 1 : 0, ice));
      detail = `${n}${ice ? ' +1' : ''}`;
      break;
    }
    // elo null: as if they had never played there; the matches they have played stay counted.
    case 'elo': {
      if (!ladder(GAMES, typeof body.ladder === 'string' ? body.ladder : '')) no(say('Có lỗi xảy ra.'));
      if (body.elo === null) jobs.push(run('DELETE FROM ratings WHERE user = ? AND game = ? AND games = 0', u.id, body.ladder), run(`UPDATE ratings SET elo = ${BASE}, peak = NULL WHERE user = ? AND game = ?`, u.id, body.ladder));
      else jobs.push(run('INSERT INTO ratings (user, game, elo, games, wins, peak) VALUES (?1, ?2, ?3, 0, 0, ?3) ON CONFLICT (user, game) DO UPDATE SET elo = ?3, peak = ?3', u.id, body.ladder, whole(body.elo, FLOOR, TOP_ELO)));
      detail = `${body.ladder} ${body.elo ?? BASE}`;
      break;
    }
    // The limit of coins and the quests of today start again.
    case 'day':
      jobs.push(run('DELETE FROM pays WHERE user = ? AND day = ?', u.id, dayOf(now)));
      break;
    case 'leave': {
      const at = await seat(u);
      if (!at) no(say('Người này không ở trong phòng nào.'));
      if (at.rank) no(say('Đang đấu rank: mời ra lúc này họ bị tính thua. Chờ trận xong.'));
      await leave(u, at.code);
      detail = at.code;
      break;
    }
    default: no(say('Có lỗi xảy ra.'));
  }
  await env.DB.batch([...jobs, run('INSERT INTO tools_log (user, what, detail, at) VALUES (?, ?, ?, ?)', u.id, body.do, detail.slice(0, 200), now)]);
  if (body.do === 'leave') u.room = null;
  return look(env, u, seat);
}
