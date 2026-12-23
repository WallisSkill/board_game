// Cards, heroes and roles that may not be used in ranked matches. The owner of the site sets them on the page
// #quan-tri; they apply to matches that start afterwards. Rooms among friends are not affected.
// An id is kind:key, e.g. card:+4, char:ba-rau, hero:rog, spell:rog/d1, role:seer; a game lists its own in ranked.cards().
import { m as say } from '../public/i18n.js';
import { ladders } from './rank.js';

export async function allBans(env, GAMES) {
  const { results } = await env.DB.prepare('SELECT game, card FROM bans').all();
  const out = Object.fromEntries(Object.keys(GAMES).map((g) => [g, []]));
  for (const { game, card } of results) if (GAMES[game]?.ranked?.cards().includes(card)) out[game].push(card);
  return out;
}
export const bansOf = async (env, GAMES, game) => (await allBans(env, GAMES))[game];

// Can every table size still be dealt, on both ladders?
export function playable(E, ban) {
  const { create } = E;
  try {
    for (const { ranked } of ladders({ E })) for (let n = ranked.min; n <= ranked.max; n++) {
      const g = create(ranked.opts(n, ban), Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i })), { ban });
      if (ranked.fits && !ranked.fits(g)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

// Replaces the list of one game. Returns what is wrong with it, or nothing.
export async function setBans(env, GAMES, game, ban) {
  const E = GAMES[game];
  if (!E?.ranked || !Array.isArray(ban)) return 'game';
  const known = E.ranked.cards(), list = known.filter((x) => ban.includes(x));
  if (!playable(E, list)) return say('Cấm nhiều quá, không còn đủ bài để chia ván rank.');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM bans WHERE game = ?').bind(game),
    ...list.map((card) => env.DB.prepare('INSERT INTO bans (game, card) VALUES (?, ?)').bind(game, card)),
  ]);
}
