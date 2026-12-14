// What a player has done in this game that a daily quest may ask for (public/quests.js). It stays in the state on the
// server; no view shows it.
export function deed(p, what, n = 1) {
  p.did = { ...p.did, [what]: (p.did?.[what] || 0) + n };
}
