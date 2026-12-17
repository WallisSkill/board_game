// Room chat. Every line belongs to a channel, and a player only ever receives the channels they may read:
//   all   everyone in the room      wolf  Ma Sói's pack at night      dead  Ma Sói's dead
// A game module may export chat(state, playerId) -> { to, see, why }: the channel the player speaks in (null when
// they must keep quiet, with why as the reason) and the channels they read. Games without it, and the lobby,
// have one open channel.
import { m as say, fail } from '../public/i18n.js';

const KEEP = 80, MAX = 200, BURST = 6, WINDOW = 6000;
const OPEN = { to: 'all', see: ['all', 'wolf', 'dead'] };

export const rightsOf = (S, E, pid) => (S.g && E.chat ? E.chat(S.g, pid) : OPEN);

// A new game starts: the last one's secrets are out, so its lines become ordinary ones.
export const openAll = (S) => (S.chat || []).forEach((l) => (l.ch = 'all'));

// recent: this player's latest send times, kept by the caller.
export function post(S, E, p, text, recent, now = Date.now()) {
  const line = String(text ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, MAX);
  if (!line) return false;
  const { to, why } = rightsOf(S, E, p.id);
  if (!to) fail(why || say('Lúc này bạn không nhắn được.'));
  while (recent.length && now - recent[0] > WINDOW) recent.shift();
  if (recent.length >= BURST) fail(say('Bạn nhắn nhanh quá, chờ vài giây nhé.'));
  recent.push(now);
  S.chatN = (S.chatN || 0) + 1;
  S.chat = [...(S.chat || []).slice(1 - KEEP), { n: S.chatN, id: p.id, name: p.name, ch: to, text: line, ...(p.vip && { vip: p.vip }), ...(p.w?.name && { nf: p.w.name }) }];
  return true;
}

// What to send to one connection. had: { n, key } from the last call, or undefined for a new connection.
// When the channels a player reads change (they died, they joined the pack), the whole list is sent again.
export function update(S, E, pid, had) {
  const { to, see, why } = rightsOf(S, E, pid);
  const key = see.join(), rights = `${key}|${to}|${why?.$ || ''}`;
  const reset = had?.key !== key;
  const lines = (S.chat || []).filter((l) => see.includes(l.ch) && (reset || l.n > had.n));
  const now = { n: S.chatN || 0, key, rights };
  if (!reset && !lines.length && rights === had.rights) return { now, msg: null };
  return { now, msg: { t: 'chat', reset, lines, to, why: to ? null : why || null } };
}
