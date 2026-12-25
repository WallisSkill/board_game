// Coins: earned by playing with real people on the server, spent on things to wear (public/cosmetics.js). Games against
// the bots run in the player's own browser, where anybody can write what they like, so they never bring any.
import { m as say } from '../public/i18n.js';
import { WIN, PLAY, fade, dayOf, questsOf, progress } from '../public/quests.js';
import { item, atTable, RANKED, TINT, tintable } from '../public/cosmetics.js';
import { MARKS, ICE, coinsOn, checkIn, standing } from '../public/streak.js';
import { capOf, tierOf, covers, VIP_ITEMS } from '../public/vip.js';
import { TOP } from '../public/season-rules.js';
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
// quests: [ids just finished], total, streak? } of what was paid now. streak, when this game checked them in for the
// day (public/streak.js): { n, coins, iced, prize: the look of an effect just won }.
export async function pay(env, { match, game, at, all, list }) {
  const uids = list.map((p) => p.uid), day = dayOf(at), rows = await rowsOf(env, uids, day), todo = questsOf(day), out = new Map();
  // VIP and SVIP have a higher limit for the day (public/vip.js), if it lasted till the end of the game.
  const { results: vips } = await env.DB.prepare(`SELECT id, vip, svip FROM users WHERE id IN (${uids.map(() => '?').join()})`).bind(...uids).all();
  const ins = await streaksOf(env, uids);
  for (const { uid, won, did } of list) {
    const before = rows.filter((r) => r.user === uid);
    if (before.some((r) => r.match === match)) continue;
    // Somebody new at the table makes it a new company.
    const met = Math.min(...all.filter((x) => x !== uid).map((x) => before.filter((r) => r.mates.includes(x)).length));
    const left = Math.max(0, capOf(vips.find((v) => v.id === uid), at) - before.reduce((a, r) => a + r.coins, 0));
    const coins = Math.min(left, Math.round((won === 1 ? WIN : PLAY) * fade(met)));
    const after = [...before, { game, won, did: did || {} }];
    const quests = todo.filter((q) => progress(q, before) < q.need && progress(q, after) >= q.need);
    const bonus = quests.reduce((a, q) => a + q.coins, 0);
    const mates = all.filter((x) => x !== uid).join(' ');
    // The first game of the day checks them in. Two at once may both think they are the first: only the one that finds
    // the row as it was read moves it, and the streak's coins go with that one's row of pays.
    const was = ins.get(uid) || null, next = checkIn(was, day), extra = next ? coinsOn(next.n) : 0, mark = next && MARKS.find((x) => x.n === next.n);
    try {
      const [paid, sum] = await env.DB.batch([
        ...(next ? [env.DB.prepare('INSERT INTO streaks (user, n, best, last, ice, match) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (user) DO UPDATE SET n = excluded.n, best = excluded.best, last = excluded.last, ice = excluded.ice, match = excluded.match WHERE streaks.last = ? AND streaks.ice = ?')
          .bind(uid, next.n, next.best, day, next.ice, match, was ? was.last : -1, was ? was.ice : -1)] : []),
        env.DB.prepare('INSERT INTO pays (user, day, match, game, won, coins, bonus, mates, did) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7 + CASE WHEN (SELECT match FROM streaks WHERE user = ?1) = ?3 THEN ?10 ELSE 0 END, ?8, ?9) RETURNING bonus')
          .bind(uid, day, match, game, won, coins, bonus, mates, JSON.stringify(did || {}), extra),
        env.DB.prepare('UPDATE users SET coins = coins + (SELECT coins + bonus FROM pays WHERE user = ?1 AND match = ?2) WHERE id = ?1 RETURNING coins').bind(uid, match),
        ...(mark ? [env.DB.prepare('INSERT OR IGNORE INTO owned (user, item, at) SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM streaks WHERE user = ?1 AND match = ?4)').bind(uid, `fx:${mark.look}`, at, match)] : []),
        env.DB.prepare('DELETE FROM pays WHERE user = ? AND day < ?').bind(uid, day - KEEP),
      ]).then((r) => r.slice(next ? 1 : 0));
      const got = paid.results[0].bonus - bonus;
      out.set(uid, { coins, bonus: bonus + got, quests: quests.map((q) => q.id), total: sum.results[0]?.coins ?? 0,
        ...(got > 0 && { streak: { n: next.n, coins: got, iced: next.iced, prize: mark && !was?.won?.includes(mark.look) ? mark.look : null } }) });
    } catch (e) {
      if (!/UNIQUE|PRIMARY KEY/i.test(e.message)) throw e; // paid a moment ago
    }
  }
  return out;
}

// The victory effects of the ranks (cosmetics.js, RANKED) for whoever has reached them: the best rating they have had on any
// ladder this season, and the best of every season gone by. Never the rating itself: a new season pulls everybody halfway
// back to 1000, which lifts the lowest without a match. They go into `owned`, so they stay when the rating falls back and
// when the season ends (src/season.js gives them out once more before forgetting the best). The highest is not a rating: it
// comes from season.js (crowned) while a season lasts, and from a first place at its end. Everybody when uid is null.
export const ranked = (env, uid = null, at = Date.now()) => env.DB.prepare(`INSERT OR IGNORE INTO owned (user, item, at)
  SELECT DISTINCT b.user, x.column1, ?2 FROM (SELECT user, MAX(peak) AS e FROM ratings WHERE ?1 IS NULL OR user = ?1 GROUP BY user
    UNION ALL SELECT user, MAX(elo) FROM season_ranks WHERE ?1 IS NULL OR user = ?1 GROUP BY user) b
  JOIN (VALUES ${RANKED.filter((x) => !x.top).map((x) => `('${x.id}', ${x.min})`).join(', ')}) x ON x.column2 <= b.e
  UNION SELECT user, '${RANKED.find((x) => x.top).id}', ?2 FROM season_ranks WHERE tier = '${TOP[1]}' AND (?1 IS NULL OR user = ?1)`).bind(uid, at);

// The streaks of these people, and which of its effects each has already: Map uid -> { n, best, last, ice, won: [looks] }.
async function streaksOf(env, uids) {
  const marks = MARKS.map((x) => `fx:${x.look}`), q = (n) => Array(n).fill('?').join();
  const [st, owned] = await env.DB.batch([
    env.DB.prepare(`SELECT user, n, best, last, ice FROM streaks WHERE user IN (${q(uids.length)})`).bind(...uids),
    env.DB.prepare(`SELECT user, item FROM owned WHERE user IN (${q(uids.length)}) AND item IN (${q(marks.length)})`).bind(...uids, ...marks),
  ]);
  return new Map(st.results.map((r) => [r.user, { ...r, won: owned.results.filter((o) => o.user === r.user).map((o) => o.item.slice(3)) }]));
}
// GET /api/streak: where somebody stands today (public/streak.js standing()).
export const streak = async (env, user) => standing(await env.DB.prepare('SELECT n, best, last, ice FROM streaks WHERE user = ?').bind(user.id).first(), dayOf(Date.now()));
// POST /api/streak { ice: true }: buys a freeze, if they hold none. Both or neither: the coins and the freeze.
export async function freeze(env, user) {
  if ((await streak(env, user)).ice) no(say('Bạn đã có một lần đóng băng rồi.'));
  try {
    const [paid] = await env.DB.batch([
      env.DB.prepare('UPDATE users SET coins = coins - ?1 WHERE id = ?2 AND NOT EXISTS (SELECT 1 FROM streaks WHERE user = ?2 AND ice > 0)').bind(ICE, user.id),
      env.DB.prepare("INSERT INTO streaks (user, n, best, last, ice) VALUES (?, 0, 0, 0, 1) ON CONFLICT (user) DO UPDATE SET ice = 1").bind(user.id),
    ]);
    if (!paid.meta.changes) no(say('Bạn đã có một lần đóng băng rồi.'));
  } catch (e) {
    if (/CHECK/i.test(e.message)) no(say('Bạn chưa đủ xu.'));
    throw e;
  }
  return streak(env, user);
}

// GET /api/bag: the purse, the wardrobe, today's quests, how past seasons went and until when VIP and SVIP last.
export async function bag(env, user) {
  const day = dayOf(Date.now());
  const [rows, rest] = await Promise.all([
    rowsOf(env, [user.id], day),
    env.DB.batch([
      ranked(env, user.id),
      env.DB.prepare('SELECT coins, wear, vip, svip FROM users WHERE id = ?').bind(user.id),
      env.DB.prepare('SELECT item FROM owned WHERE user = ? ORDER BY at DESC').bind(user.id),
      env.DB.prepare('SELECT season, game, place, ladder, elo, games, wins, tier, coins, title FROM season_ranks WHERE user = ? ORDER BY season DESC, elo DESC').bind(user.id),
    ]),
  ]);
  const [, [me], owned, past] = rest.map((r) => r.results), now = Date.now(), tier = tierOf(me, now);
  return {
    coins: me.coins, wear: readWear(me.wear), owned: [...Object.keys(VIP_ITEMS).filter((id) => covers(tier, VIP_ITEMS[id].tier)), ...owned.map((x) => x.item)], past, day,
    earned: rows.reduce((a, r) => a + r.coins, 0), cap: capOf(me, now), vip: me.vip, svip: me.svip, quests: questsOf(day).map((q) => ({ id: q.id, n: progress(q, rows) })),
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
// POST /api/wear { slot, item }: puts on something they own, or takes off what is there (item null). The colours of the greeting (slot
// tint) cost nothing, item is the colours themselves; but only whoever owns a greeting that takes them can choose.
export async function wear(env, user, { slot, item: id }) {
  if (id == null) {
    if (!/^(frame|name|title|badge|felt|fx|hi|tint|step|(back|skin|house):[a-z-]{2,12})$/.test(slot)) no(say('Có lỗi xảy ra.'));
    await env.DB.prepare(`UPDATE users SET wear = json_remove(COALESCE(wear, '{}'), '$."' || ? || '"') WHERE id = ?`).bind(slot, user.id).run();
  } else if (slot === 'tint') {
    if (typeof id !== 'string' || !TINT.test(id)) no(say('Có lỗi xảy ra.'));
    const { results } = await env.DB.prepare("SELECT item FROM owned WHERE user = ? AND item LIKE 'hi:%'").bind(user.id).all();
    if (!results.some((r) => tintable(item(r.item)))) no(say('Cần có câu chào bậc Sử thi hoặc Huyền thoại để đổi màu.'));
    await env.DB.prepare("UPDATE users SET wear = json_set(COALESCE(wear, '{}'), '$.tint', ?) WHERE id = ?").bind(id, user.id).run();
  } else {
    const x = item(id);
    if (x?.kind === 'fx' && x.rank) await ranked(env, user.id).run();
    // What VIP wears is theirs while it lasts; SVIP wears that too.
    const done = x && (await env.DB.prepare(`UPDATE users SET wear = json_set(COALESCE(wear, '{}'), '$."' || ?1 || '"', ?2) WHERE id = ?3 AND (EXISTS (SELECT 1 FROM owned WHERE user = ?3 AND item = ?2) OR (?4 <> 'none' AND svip > ?5) OR (?4 = 'vip' AND vip > ?5))`).bind(x.slot, x.id, user.id, x.tier || 'none', Date.now()).run());
    if (!done?.meta.changes) no(x?.tier === 'svip' ? say('Món này chỉ dành cho người có SVIP.') : x?.vip ? say('Món này chỉ dành cho người có VIP.') : say('Bạn chưa có món này.'));
  }
  return { wear: readWear(await env.DB.prepare('SELECT wear FROM users WHERE id = ?').bind(user.id).first('wear')) };
}

/* ---------- The owner's page ---------- */
const MOST = 100000; // at a time
// GET /api/admin/coins?q=: people by a piece of their name or their whole code (with their coins, until when they are VIP,
// SVIP, a helper or banned), and the latest changes made by hand.
export async function purses(env, q) {
  q = String(q || '').trim().slice(0, 20);
  const [people, log] = await env.DB.batch([
    env.DB.prepare("SELECT id, name, code, coins, vip, svip, mod, owner, banned, rank_ban FROM users WHERE ?1 = '' OR code = upper(?1) OR instr(lower(name), lower(?1)) OR name LIKE ?2 ESCAPE '\\' ORDER BY coins DESC, name LIMIT 50").bind(q, `%${q.replace(/[\\%_]/g, '\\$&')}%`),
    env.DB.prepare('SELECT g.coins, g.at, u.name FROM grants g JOIN users u ON u.id = g.user ORDER BY g.id DESC LIMIT 20'),
  ]);
  const list = [];
  for (const u of people.results) list.push({ k: await codeOf(env, u), name: u.name, coins: u.coins, vip: u.vip, svip: u.svip, mod: u.mod, owner: u.owner, banned: u.banned, rank_ban: u.rank_ban });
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
