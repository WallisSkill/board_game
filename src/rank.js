// The arithmetic of ranked play: who meets whom, and how many points change hands. No storage and no clock of its
// own, so test/rank.mjs can go through every case.

/* ---------- Ladders ---------- */
// Every game has a ladder of its own, named after it: the plain rules at a full table, "party" on the pages. Each
// expansion adds one, '<game>.<mode>' (ranked.modes), and all but Ma Sói have every one of them a second time for one
// against one: 'solo-<game>', 'solo-<game>.<mode>'. Queue, points and places are kept apart; cards are banned for all.
// A mode: { opts: what it switches on, max: fewer at the table, solo: false when it makes no sense for two }.
export const SOLO = 'solo-';
export function ladder(GAMES, key) {
  const solo = !!key?.startsWith(SOLO), [game, mode, more] = (solo ? key.slice(SOLO.length) : key || '').split('.');
  if (!Object.hasOwn(GAMES, game) || more !== undefined) return null;
  const { ranked } = GAMES[game];
  if (!ranked) return null; // a game that is not played for points
  const M = mode === undefined ? {} : Object.hasOwn(ranked.modes || {}, mode) ? ranked.modes[mode] : null;
  if (!M || (solo && (!ranked.solo || M.solo === false))) return null;
  return {
    key, game, mode: mode || null,
    ranked: { ...ranked, max: M.max ?? ranked.max, ...(solo && { min: 2, max: 2, ...ranked.solo }), opts: (n, ban) => ({ ...ranked.opts(n, ban), ...M.opts }) },
  };
}
export const ladders = (GAMES) => Object.keys(GAMES).flatMap((g) => ['', ...Object.keys(GAMES[g].ranked?.modes || {}).map((m) => '.' + m)].flatMap((m) => [ladder(GAMES, g + m), ladder(GAMES, SOLO + g + m)])).filter(Boolean);

/* ---------- Finding a match ---------- */
// People queue one by one; there is no way to queue as a group. Everyone starts out looking for players within
// START points and accepts GROW more for every second of waiting. A table needs everybody on it to accept the
// distance between its strongest and its weakest player.
export const START = 100, GROW = 5;
// Games that may be played by more than their smallest number wait this long for further players.
export const HOLD = 10000;
const patience = (gap) => (Math.max(0, gap - START) / GROW) * 1000;
const spread = (list) => Math.max(...list.map((p) => p.elo)) - Math.min(...list.map((p) => p.elo));
const readyAt = (list) => Math.max(...list.map((p) => p.at)) + patience(spread(list));
// Somebody at the table blocks another, or is blocked by them (p.avoid: uids, src/staff.js).
const clash = (list) => list.some((a) => a.avoid?.length && list.some((b) => a.avoid.includes(b.uid)));
// n neighbours from the i-th on, passing over whoever clashes with those already taken; null when there are too few.
const neighbours = (list, i, n) => {
  const group = [];
  for (let j = i; j < list.length && group.length < n; j++) if (!clash([...group, list[j]])) group.push(list[j]);
  return group.length === n ? group : null;
};

// queue: [{ uid, elo, at, avoid? }], at being when they joined; nobody sits with whom they avoid. Returns { at, group } - the first table that will come about,
// and when - or null while there are too few people. The group is final once `at` has passed.
export function nextMatch(queue, { min, max }, now) {
  let best = null;
  // Whoever joined latest decides; for each such moment the closest players are neighbours by Elo.
  for (const { at } of queue) {
    const list = queue.filter((p) => p.at <= at).sort((a, b) => a.elo - b.elo || a.at - b.at);
    for (let i = 0; i + min <= list.length; i++) {
      const group = neighbours(list, i, min);
      if (!group) continue;
      const when = readyAt(group);
      if (!best || when < best.at || (when === best.at && spread(group) < spread(best.group))) best = { at: when, group };
    }
  }
  if (!best || min === max || best.at > now) return best;
  const group = best.group.slice();
  for (const rest = queue.filter((p) => !group.includes(p)); group.length < max; ) {
    const fit = rest.filter((p) => readyAt([...group, p]) <= now && !clash([...group, p])).sort((a, b) => spread([...group, a]) - spread([...group, b]) || a.at - b.at)[0];
    if (!fit) break;
    group.push(rest.splice(rest.indexOf(fit), 1)[0]);
  }
  return { at: group.length === max ? best.at : best.at + HOLD, group };
}

/* ---------- Elo ---------- */
export const BASE = 1000; // where everyone starts
export const FLOOR = 100;
const K = 32, K_LEFT = 40;
const expect = (me, other) => 1 / (1 + 10 ** ((other - me) / 400));
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

// Points for everybody after a match, as a Map of player -> change. Every winner meets every loser; what one gains
// the other loses. With equal players a four-player game gives its winner 24 and takes 8 from each of the others.
// teams: compare the sides as a whole rather than the two people.
export function changes(players, won, teams) {
  const W = players.filter(won), L = players.filter((p) => !won(p)), sum = new Map(players.map((p) => [p, 0]));
  if (W.length && L.length) {
    const w = mean(W.map((p) => p.elo)), l = mean(L.map((p) => p.elo));
    for (const a of W) {
      for (const b of L) {
        const d = ((K * 2) / players.length) * (1 - (teams ? expect(w, l) : expect(a.elo, b.elo)));
        sum.set(a, sum.get(a) + d);
        sum.set(b, sum.get(b) - d);
      }
    }
  }
  return new Map([...sum].map(([p, d]) => [p, d > 0 ? Math.max(1, Math.round(d)) : d < 0 ? Math.min(-1, Math.round(d)) : 0]));
}
// Walking out counts as losing to the whole table at once: 20 points against equals, never less than 10.
export function penalty(me, players) {
  const rest = players.filter((p) => p !== me);
  return -Math.max(10, Math.round(K_LEFT * expect(me.elo, mean(rest.map((p) => p.elo)))));
}
