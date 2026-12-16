// Coins: earned by playing with real people on the server, spent on things to wear (public/cosmetics.js). Games against
// the bots run in the player's own browser, where anybody can write what they like, so they never bring any.
import { m as say } from '../public/i18n.js';
import { WIN, PLAY, CAP, fade, dayOf, questsOf, progress } from '../public/quests.js';
import { item, atTable, RANKED } from '../public/cosmetics.js';
import { codeOf } from './friends.js';

const KEEP = 3; // days
export const readWear = (s) => { try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };
export const wearAt = (s, game) => atTable(readWear(s), game);

const rowsOf = async (env, uids, day) => {
  const { results } = await env.DB.prepare(`SELECT user, match, game, won, coins, mates, did FROM pays WHERE user IN (${uids.map(() => '?').join()}) AND day = ?`).bind(...uids, day).all();
  return results.map((r) => ({ ...r, mates: r.mates.split(' '), did: JSON.parse(r.did) }));
};

// A game is over. at: when; all: everybody with an account who played it; list: those who stayed to the end, { uid, won,
// did }. Safe to repeat: whoever has been paid for this match is not paid again. Returns a Map uid -> { coins, bonus,
// quests: [ids just finished], total } of what was paid now.
export async function pay(env, { match, game, at, all, list }) {
  const day = dayOf(at), rows = await rowsOf(env, list.map((p) => p.uid), day), todo = questsOf(day), out = new Map();
  for (const { uid, won, did } of list) {
    const before = rows.filter((r) => r.user === uid);
    if (before.some((r) => r.match === match)) continue;
    // Somebody new at the table makes it a new company.
    const met = Math.min(...all.filter((x) => x !== uid).map((x) => before.filter((r) => r.mates.includes(x)).length));
    const left = Math.max(0, CAP - before.reduce((a, r) => a + r.coins, 0));
    const coins = Math.min(left, Math.round((won === 1 ? WIN : PLAY) * fade(met)));
    const after = [...before, { game, won, did: did || {} }];
    const quests = todo.filter((q) => progress(q, before) < q.need && progress(q, after) >= q.need);
    const bonus = quests.reduce((a, q) => a + q.coins, 0);
    const mates = all.filter((x) => x !== uid).join(' ');
    try {
      const [, sum] = await env.DB.batch([
        env.DB.prepare('INSERT INTO pays (user, day, match, game, won, coins, bonus, mates, did) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(uid, day, match, game, won, coins, bonus, mates, JSON.stringify(did || {})),
        env.DB.prepare('UPDATE users SET coins = coins + ? WHERE id = ? RETURNING coins').bind(coins + bonus, uid),
        env.DB.prepare('DELETE FROM pays WHERE user = ? AND day < ?').bind(uid, day - KEEP),
      ]);
      out.set(uid, { coins, bonus, quests: quests.map((q) => q.id), total: sum.results[0]?.coins ?? 0 });
    } catch (e) {
      if (!/UNIQUE|PRIMARY KEY/i.test(e.message)) throw e; // paid a moment ago
    }
  }
  return out;
}

// The victory effects of the ranks (cosmetics.js, RANKED) for whoever has reached them: the best rating they have had on any
// ladder this season, and the best of every season gone by. Never the rating itself: a new season pulls everybody halfway
// back to 1000, which lifts the lowest without a match. They go into `owned`, so they stay when the rating falls back and
// when the season ends (src/season.js gives them out once more before forgetting the best). Everybody when uid is null.
export const ranked = (env, uid = null, at = Date.now()) => env.DB.prepare(`INSERT OR IGNORE INTO owned (user, item, at)
  SELECT DISTINCT b.user, x.column1, ?2 FROM (SELECT user, MAX(peak) AS e FROM ratings WHERE ?1 IS NULL OR user = ?1 GROUP BY user
    UNION ALL SELECT user, MAX(elo) FROM season_ranks WHERE ?1 IS NULL OR user = ?1 GROUP BY user) b
  JOIN (VALUES ${RANKED.map((x) => `('${x.id}', ${x.min})`).join(', ')}) x ON x.column2 <= b.e`).bind(uid, at);

// GET /api/bag: the purse, the wardrobe, today's quests and how past seasons went.
export async function bag(env, user) {
  const day = dayOf(Date.now());
  const [rows, rest] = await Promise.all([
    rowsOf(env, [user.id], day),
    env.DB.batch([
      ranked(env, user.id),
      env.DB.prepare('SELECT coins, wear FROM users WHERE id = ?').bind(user.id),
      env.DB.prepare('SELECT item FROM owned WHERE user = ? ORDER BY at DESC').bind(user.id),
      env.DB.prepare('SELECT season, game, place, ladder, elo, games, wins, tier, coins, title FROM season_ranks WHERE user = ? ORDER BY season DESC, elo DESC').bind(user.id),
    ]),
  ]);
  const [, [me], owned, past] = rest.map((r) => r.results);
  return {
    coins: me.coins, wear: readWear(me.wear), owned: owned.map((x) => x.item), past, day,
    earned: rows.reduce((a, r) => a + r.coins, 0), quests: questsOf(day).map((q) => ({ id: q.id, n: progress(q, rows) })),
  };
}
// The badges and titles somebody has won, for their friends to see.
export const prizesOf = (env, uid) => env.DB.prepare("SELECT item FROM owned WHERE user = ? AND (item LIKE 'badge:%' OR item LIKE 'title:%') ORDER BY at DESC LIMIT 40").bind(uid);

const no = (msg) => {
  throw Object.assign(new Error(String(msg)), { msg });
};
// POST /api/buy { item }. Both or neither: the row of the thing, and the coins, which cannot go below zero.
export async function buy(env, user, id) {
  const x = item(id);
  if (!x?.price) no(say('Món này không bán.'));
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO owned (user, item, at) VALUES (?, ?, ?)').bind(user.id, x.id, Date.now()),
      env.DB.prepare('UPDATE users SET coins = coins - ? WHERE id = ?').bind(x.price, user.id),
    ]);
  } catch (e) {
    if (/CHECK/i.test(e.message)) no(say('Bạn chưa đủ xu.'));
    if (!/UNIQUE|PRIMARY KEY/i.test(e.message)) throw e; // theirs already: nothing to pay
  }
  return bag(env, user);
}
// POST /api/wear { slot, item }: puts on something they own, or takes off what is there (item null).
export async function wear(env, user, { slot, item: id }) {
  if (id == null) {
    if (!/^(frame|title|badge|felt|fx|hi|back:[a-z-]{2,12})$/.test(slot)) no(say('Có lỗi xảy ra.'));
    await env.DB.prepare(`UPDATE users SET wear = json_remove(COALESCE(wear, '{}'), '$."' || ? || '"') WHERE id = ?`).bind(slot, user.id).run();
  } else {
    const x = item(id);
    if (x?.kind === 'fx' && x.rank) await ranked(env, user.id).run();
    const done = x && (await env.DB.prepare(`UPDATE users SET wear = json_set(COALESCE(wear, '{}'), '$."' || ?1 || '"', ?2) WHERE id = ?3 AND EXISTS (SELECT 1 FROM owned WHERE user = ?3 AND item = ?2)`).bind(x.slot, x.id, user.id).run());
    if (!done?.meta.changes) no(say('Bạn chưa có món này.'));
  }
  return { wear: readWear(await env.DB.prepare('SELECT wear FROM users WHERE id = ?').bind(user.id).first('wear')) };
}

/* ---------- The owner's page ---------- */
const MOST = 100000; // at a time
// GET /api/admin/coins?q=: people by a piece of their name or their whole code, and the latest changes made by hand.
export async function purses(env, q) {
  q = String(q || '').trim().slice(0, 20);
  const [people, log] = await env.DB.batch([
    env.DB.prepare("SELECT id, name, code, coins FROM users WHERE ?1 = '' OR code = upper(?1) OR instr(lower(name), lower(?1)) OR name LIKE ?2 ESCAPE '\\' ORDER BY coins DESC, name LIMIT 50").bind(q, `%${q.replace(/[\\%_]/g, '\\$&')}%`),
    env.DB.prepare('SELECT g.coins, g.at, u.name FROM grants g JOIN users u ON u.id = g.user ORDER BY g.id DESC LIMIT 20'),
  ]);
  const list = [];
  for (const u of people.results) list.push({ k: await codeOf(env, u), name: u.name, coins: u.coins });
  return { list, log: log.results };
}
// POST /api/admin/coins { k, add }: gives somebody coins, or takes some away when add is below zero.
export async function grant(env, { k, add }) {
  if (!Number.isInteger(add) || !add || Math.abs(add) > MOST) no(say`Số xu phải là số nguyên, tối đa ${MOST} mỗi lần.`);
  const u = await env.DB.prepare('SELECT id, name, code, coins FROM users WHERE code = ?').bind(String(k || '')).first();
  if (!u) no(say('Không tìm thấy người chơi này.'));
  try {
    const [, now] = await env.DB.batch([
      env.DB.prepare('INSERT INTO grants (user, coins, at) VALUES (?, ?, ?)').bind(u.id, add, Date.now()),
      env.DB.prepare('UPDATE users SET coins = coins + ? WHERE id = ? RETURNING coins').bind(add, u.id),
    ]);
    return { k: u.code, name: u.name, coins: now.results[0].coins };
  } catch (e) {
    if (/CHECK/i.test(e.message)) no(say`${u.name} chỉ còn ${u.coins} xu, không trừ được nhiều hơn.`);
    throw e;
  }
}
