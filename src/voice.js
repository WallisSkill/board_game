// Talking in a room. The sound goes straight from browser to browser (WebRTC, public/voice.js): the room only passes
// on the few messages with which two browsers find each other, and says who may hear whom. That follows the chat
// (src/chat.js): A hears B when B speaks in a channel A reads, so Ma Sói's night belongs to the pack and the dead
// talk among themselves. Each browser only sends its voice to those it is told may hear it.
import { rightsOf } from './chat.js';

// Every browser keeps a line to every other one, so a phone can carry about a dozen.
export const MAX = 12;
const BIG = 16000, BURST = 300, WINDOW = 10000; // one offer with its candidates is a few kB and a dozen messages

// What each player in voice is told. on: the ids of those in voice.
export function plan(S, E, on) {
  const r = new Map(on.map((id) => [id, rightsOf(S, E, id)]));
  return new Map(
    on.map((id) => {
      const me = r.get(id), others = on.filter((o) => o !== id);
      return [id, {
        t: 'voice',
        on: others,
        hear: others.filter((o) => r.get(o).to && me.see.includes(r.get(o).to)),
        tell: me.to ? others.filter((o) => r.get(o).see.includes(me.to)) : [],
        why: me.to ? null : me.why || null,
      }];
    }),
  );
}

// Whether a message from one browser may go on to another: both in voice, not too big, not too many.
// recent: the sender's latest send times, kept by the caller.
export function passes(on, from, to, raw, recent, now = Date.now()) {
  if (to === from || !on.includes(from) || !on.includes(to) || typeof raw !== 'string' || raw.length > BIG) return false;
  while (recent.length && now - recent[0] > WINDOW) recent.shift();
  if (recent.length >= BURST) return false;
  recent.push(now);
  return true;
}
