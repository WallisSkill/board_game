// The cases of Phá Án, with everything in them: papers, inquiries, answers. On the server only; no page may load this.
//
// A new case is one file here, a line in CASES (public/pha-an-list.js) and its pictures (tools/art/phaan_list.py).
// test/pha-an-cases.mjs walks through every case and says what does not add up.
//
// Every text is written 'Vietnamese ~ English' (names without accents in English); a string without ' ~ ' is a code, a number
// or a time and stays as it is.
//   people   five of them: { id, n name, age, r who they are }
//   stages   three: { order: [what the captain wants], ask: [question], proof: [[papers that prove it], …], hints, gives: papers
//            that come with the order }
//   question { k, q, ok: the right answer, opts: [[id, text, [papers that rule it out], why]] }; with who: true the answers are
//            the people and `not` says what clears each of the others: { id: [[papers], why] }
//   docs     { k: kind (public/pha-an-papers.js draws them), t: title, … }
//   digs     what can be looked into: { v: verb, t: target, n: its name unless a person, gives: [papers], from: stage, after: paper,
//            say: what they hear when it brings no paper }
//   clash    { who, docs: [papers that make them talk], gives: [papers], from }
//   end      how it really was
//   path     the shortest way through: per stage what to look into; the test plays it
import tho from './tho.js';
import vang from './vang.js';
import dien from './dien.js';
import guom from './guom.js';
import tau from './tau.js';
import den from './den.js';

const both = (x) => {
  if (typeof x === 'string') {
    const i = x.indexOf(' ~ ');
    return i < 0 ? x : { $: x.slice(0, i), en: x.slice(i + 3) };
  }
  if (Array.isArray(x)) return x.map(both);
  return x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, both(v)])) : x;
};
export const FILES = both({ tho, vang, dien, guom, tau, den });
