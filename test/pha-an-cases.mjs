// Every case of Phá Án has to be fair: solvable from its papers, with one answer, inside the hours. This walks through each of
// them the way its author means it to be solved and wants, at every stage, a paper against each wrong answer and a paper for the
// right one. Also: both languages everywhere, no paper that nobody can reach, no name that leads nowhere.
// Run: node test/pha-an-cases.mjs
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { FILES } from '../src/cases/index.js';
import { CASES } from '../public/pha-an-list.js';
import { COST, HOURS, MEDALS } from '../src/pha-an.js';
import { isMsg } from '../public/i18n.js';

const VI = /[À-ÖØ-öø-ỹ]/, KINDS = ['khai', 'phieu', 'so', 'thu', 'chat', 'anh', 'bb', 'plan'];
assert.deepEqual(Object.keys(FILES).sort(), Object.keys(CASES).sort(), 'the list for the lobby and the cases');

// An hour told in words has it in figures behind it, "hai giờ mười lăm chiều (14:15)": nobody should have to guess whether two is in the
// night or in the afternoon. Not meant: "24 giờ", open all day, and "hai giờ này", these two times.
const HOUR = /(?:một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|(?<!\d)(?!24 )\d+) (?:giờ(?! này)|rưỡi)(?![^.,:;?!()]*\([^()]*\d:\d\d\))[^.,:;?!]*/i;
for (const x of ['Hơn một giờ tôi đi', 'Tám rưỡi tôi gọi', '1 giờ 15, 600 lít']) assert.match(x, HOUR);
for (const x of ['Hơn một giờ (13:00) tôi đi', 'nên hai giờ mười lăm chiều (14:15) mới về', 'Bưu điện 24 giờ', 'mấy giờ, ở đâu']) assert.doesNotMatch(x, HOUR);

// Every text in both languages, and nothing Vietnamese left alone.
function texts(x, at) {
  if (isMsg(x)) assert.doesNotMatch(x.$, HOUR, `${at}: an hour in words without its figures`);
  if (isMsg(x)) return assert.ok(x.$ && x.en && !VI.test(x.en) && !/[{}~]/.test(x.$ + x.en), `${at}: ${JSON.stringify(x)}`);
  if (typeof x === 'string') return assert.ok(!VI.test(x) && !/^\p{Lu}\p{Ll}/u.test(x), `${at} is in one language only: ${x}`);
  if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) texts(v, `${at}.${k}`);
}

for (const [c, C] of Object.entries(FILES)) {
  texts(C, c);
  const ids = C.people.map((p) => p.id), docs = new Set(Object.keys(C.docs)), need = (d, at) => assert.ok(docs.has(d), `${c} ${at}: no paper ${d}`);
  assert.equal(ids.length, 5);
  assert.equal(C.stages.length, 3);
  for (const [d, D] of Object.entries(C.docs)) {
    assert.ok(KINDS.includes(D.k) && isMsg(D.t), `${c} ${d}`);
    if (D.k === 'khai' && D.who) assert.ok(ids.includes(D.who), `${c} ${d}: who is ${D.who}`);
    if (D.k === 'so') for (const r of D.rows) assert.equal(r.length, D.cols.length, `${c} ${d}: a row has another width`);
    if (D.k === 'anh') assert.ok(D.pic, `${c} ${d}`);
  }
  // Everything can be reached by somebody who looks into everything.
  const from = {}; // paper -> the first stage it can be had at
  const reach = (d, s) => (need(d, 'gives'), (from[d] = Math.min(from[d] ?? 9, s)));
  C.stages.forEach((S, s) => S.gives.forEach((d) => reach(d, s)));
  for (let k = 0; k < 9; k++) {
    for (const d of C.digs) if (!d.after || d.after in from) for (const x of d.gives) reach(x, Math.max(d.from || 0, d.after ? from[d.after] : 0));
    for (const x of C.clash) for (const d of x.docs) if (need(d, 'clash'), d in from) for (const y of x.gives) reach(y, Math.max(x.from || 0, from[d]));
  }
  assert.deepEqual([...docs].filter((d) => !(d in from)), [], `${c}: nobody can reach these`);
  for (const d of C.digs) assert.ok(COST[d.v] && d.v !== 'chat' && !d.gives.length === !!d.say && (d.n || ids.includes(d.t)) && (!d.after || docs.has(d.after)), `${c}: ${d.v}:${d.t}`);
  assert.equal(new Set(C.digs.map((d) => d.v + d.t)).size, C.digs.length);
  for (const x of C.clash) assert.ok(ids.includes(x.who));

  // The walk: only what the path looks into is on the table.
  const have = new Set();
  let hours = 0;
  C.stages.forEach((S, s) => {
    S.gives.forEach((d) => have.add(d));
    for (const step of C.path[s]) {
      const D = C.digs.find((d) => `${d.v}:${d.t}` === step);
      assert.ok(D, `${c}: no such inquiry ${step}`);
      assert.ok((D.from || 0) <= s && (!D.after || have.has(D.after)), `${c}: ${step} is not open yet at stage ${s + 1}`);
      hours += COST[D.v];
      D.gives.forEach((d) => have.add(d));
    }
    for (const q of S.ask) {
      const wrong = q.who ? ids.filter((x) => x !== q.ok).map((x) => [x, ...(q.not[x] || [])]) : q.opts.filter((o) => o[0] !== q.ok).map((o) => [o[0], o[2], o[3]]);
      const all = q.who ? ids : q.opts.map((o) => o[0]);
      assert.ok(all.includes(q.ok) && wrong.length === all.length - 1 && wrong.length >= 2 && new Set(all).size === all.length, `${c} ${q.k}`);
      for (const [id, against, why] of wrong) {
        assert.ok(against?.length && isMsg(why), `${c} ${q.k}: nothing rules out ${id}`);
        against.forEach((d) => need(d, q.k));
        assert.ok(against.some((d) => have.has(d)), `${c} stage ${s + 1}, ${q.k}: on this path nothing rules out ${id} (${against})`);
      }
    }
    // One paper for every proof, none used twice.
    const free = S.proof.map((ok) => ok.filter((d) => (need(d, 'proof'), have.has(d))));
    const fit = (i, used) => i === free.length || free[i].some((d) => !used.includes(d) && fit(i + 1, [...used, d]));
    assert.ok(fit(0, []), `${c} stage ${s + 1}: the proofs are not on this path`);
    assert.ok(S.hints.length >= 2 && S.order.length >= 2, `${c} stage ${s + 1}`);
  });
  assert.ok(HOURS - hours >= MEDALS[0] + 1, `${c}: the straight way takes ${hours} of ${HOURS} hours, too many for gold`);
  const total = C.digs.reduce((a, d) => a + COST[d.v], 0);
  assert.ok(total + 2 * C.clash.length >= HOURS - 4 && C.end.length >= 3, `${c}: ${total} h: they could look into everything`);
  // The last stage has a culprit, whom no paper of the walk clears.
  const who = C.stages[2].ask.find((q) => q.who);
  assert.ok(who && !(who.ok in who.not), `${c}: the culprit is cleared`);
  const words = JSON.stringify(C.docs).length;
  if (process.argv[2] === 'pics') for (const p of [...ids, ...Object.values(C.docs).filter((d) => d.pic).map((d) => d.pic)]) assert.ok(existsSync(new URL(`../public/art/pha-an/${c}-${p}.webp`, import.meta.url)), `no picture ${c}-${p}`);
  console.log(`${c}: ${docs.size} papers (${Math.round(words / 1000)} kB), ${C.digs.length} inquiries for ${total} h, the straight way ${hours} h`);
}
// What is under public/ anybody can read: no sentence of any case may lie there.
const open = readdirSync(new URL('../public/', import.meta.url), { recursive: true }).filter((f) => /\.(js|html|css)$/.test(f)).map((f) => readFileSync(new URL('../public/' + f.replaceAll('\\', '/'), import.meta.url), 'utf8')).join('\n');
const said = (x, out = []) => (isMsg(x) ? out.push(x.$, x.en) : x && typeof x === 'object' && Object.values(x).forEach((y) => said(y, out)), out);
for (const [c, C] of Object.entries(FILES)) for (const s of said(C)) assert.ok(s.length < 30 || !open.includes(s), `${c}: this can be read in public/: ${s}`);
console.log('OK: every case can be solved, and only one way');
