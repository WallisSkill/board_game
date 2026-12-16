// Seasons. Every rating counts towards the one being played; when it ends, presents are handed out by the highest rank
// somebody reached in each game, the standings are kept, and every rating moves halfway back to 1000.
// Nothing has to run at midnight: whoever opens the site, looks at a ladder or queues after the end brings it about.
import { RANKS, TOP, LEAST, CROWD, DAYS } from '../public/season-rules.js';
import { BASE } from './rank.js';
import { ranked } from './purse.js';

const now_ = () => Date.now();
// The season being played: { n, until }.
export async function season(env, now = now_()) {
  let s = await current(env);
  if (s && s.until <= now) {
    await closeSeason(env, s.n, now);
    s = await current(env);
  }
  return s;
}
const current = (env) => env.DB.prepare('SELECT n, until FROM seasons ORDER BY n DESC LIMIT 1').first();

// The game a ladder belongs to: 'solo-coup.reform' is Coup.
const GAME = (x) => {
  const bare = `(CASE WHEN ${x} LIKE 'solo-%' THEN substr(${x}, 6) ELSE ${x} END)`;
  return `substr(${bare}, 1, instr(${bare} || '.', '.') - 1)`;
};
const byRank = (elo, what) => `CASE ${[...RANKS].reverse().map((r) => `WHEN ${elo} >= ${r[0]} THEN ${what(r)}`).join(' ')} END`;
// Everybody who has played a game enough this season, with the best they reached on any of its ladders. One row per
// person and game, and how many such people the game has.
const STANDINGS = `WITH r AS (SELECT user, game AS ladder, ${GAME('game')} AS game, peak, sgames, swins FROM ratings WHERE sgames > 0),
  s AS (SELECT user, game, SUM(sgames) AS games, SUM(swins) AS wins, MAX(peak) AS elo FROM r GROUP BY user, game HAVING SUM(sgames) >= ${LEAST}),
  b AS (SELECT s.*, (SELECT ladder FROM r WHERE r.user = s.user AND r.game = s.game ORDER BY peak DESC, sgames DESC, ladder LIMIT 1) AS ladder FROM s),
  t AS (SELECT b.*, ROW_NUMBER() OVER (PARTITION BY game ORDER BY elo DESC, wins DESC, games, user) AS place, COUNT(*) OVER (PARTITION BY game) AS many FROM b)`;
// The first of a game, high enough and among enough people, stands above every rank.
const ON_TOP = `place = 1 AND many >= ${CROWD[0]} AND elo >= ${TOP[0]}`;
const TITLE = `CASE ${CROWD.map((n, i) => `WHEN place = ${i + 1} AND many >= ${n} THEN ${i + 1}`).join(' ')} ELSE 0 END`;

// Ends season n. All or nothing, and once only: the next season can be opened a single time, and everything else hangs
// on that. Returns whether it was this call that did it.
export async function closeSeason(env, n, now = now_()) {
  const run = (sql, ...x) => env.DB.prepare(sql).bind(...x);
  try {
    await env.DB.batch([
      run('INSERT INTO seasons (n, start, until) VALUES (?, ?, ?)', n + 1, now, now + DAYS * 864e5),
      run(`${STANDINGS} INSERT INTO season_ranks (season, game, place, user, ladder, elo, games, wins, tier, coins, title)
        SELECT ?, game, place, user, ladder, elo, games, wins, CASE WHEN ${ON_TOP} THEN '${TOP[1]}' ELSE ${byRank('elo', (r) => `'${r[1]}'`)} END, CASE WHEN ${ON_TOP} THEN ${TOP[2]} ELSE ${byRank('elo', (r) => r[2])} END, ${TITLE} FROM t`, n),
      run(`INSERT OR IGNORE INTO owned (user, item, at) SELECT user, 'badge:s' || season || ':' || game || ':' || tier, ? FROM season_ranks WHERE season = ?`, now, n),
      run(`INSERT OR IGNORE INTO owned (user, item, at) SELECT user, 'title:s' || season || ':' || game || ':' || title, ? FROM season_ranks WHERE season = ? AND title > 0`, now, n),
      run(`INSERT OR IGNORE INTO owned (user, item, at) SELECT user, 'frame:s' || season || ':' || CASE WHEN MAX(tier = '${TOP[1]}') THEN '${TOP[1]}' ELSE ${byRank('MAX(elo)', (r) => `'${r[1]}'`)} END, ? FROM season_ranks WHERE season = ? GROUP BY user, season`, now, n),
      run('UPDATE users SET coins = coins + (SELECT SUM(coins) FROM season_ranks WHERE season = ?1 AND user = users.id) WHERE id IN (SELECT user FROM season_ranks WHERE season = ?1)', n),
      ranked(env, null, now), // the best of the season is about to be forgotten: whoever reached a rank keeps its effect
      // BASE is written in: a number handed to D1 arrives as a real one, and half of it would have a fraction.
      run(`UPDATE ratings SET elo = ${BASE} + (elo - ${BASE}) / 2, peak = NULL, sgames = 0, swins = 0`),
    ]);
    return true;
  } catch (e) {
    if (/UNIQUE|PRIMARY KEY/i.test(e.message)) return false; // somebody else has just done it
    throw e;
  }
}

// Whoever stands first in a game this season the way TOP asks has its victory effect at once, and keeps it when overtaken.
export const crowned = (env, at = Date.now()) => env.DB.prepare(`${STANDINGS} INSERT OR IGNORE INTO owned (user, item, at) SELECT user, 'fx:hang-thien-ha', ? FROM t WHERE ${ON_TOP}`).bind(at);

// For the ranked page: who leads this game now, and how the last season ended. wear: what of it goes with a name.
export async function standings(env, game, wear) {
  const s = await season(env);
  const [now, last] = await env.DB.batch([
    env.DB.prepare(`${STANDINGS} SELECT t.place, t.ladder, t.elo, t.games, t.wins, u.name, u.wear, ${TITLE} AS title FROM t JOIN users u ON u.id = t.user WHERE t.game = ? ORDER BY t.place LIMIT 50`).bind(game),
    env.DB.prepare('SELECT r.place, r.ladder, r.elo, r.games, r.wins, r.tier, r.title, u.name, u.wear FROM season_ranks r JOIN users u ON u.id = r.user WHERE r.season = ? AND r.game = ? ORDER BY r.place LIMIT 50').bind(s.n - 1, game),
  ]);
  const row = ({ wear: w, ...r }) => ({ ...r, w: wear(w) });
  return { ...s, now: now.results.map(row), last: last.results.map(row) };
}
