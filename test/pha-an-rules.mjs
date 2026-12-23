// The rules of Phá Án. Run: node test/pha-an-rules.mjs
import assert from 'node:assert/strict';
import * as P from '../src/pha-an.js';
import { FILES } from '../src/cases/index.js';

const people = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));
const deal = (n, c = 'vang') => P.create({ c }, people(n));
const refused = (f, what) => assert.throws(f, (e) => !!e.msg && what.test(e.msg.$), String(what));
const S = (g) => FILES[g.c].stages[g.stage];
// Fills in the report; wrong: with one answer that is not so.
function write(g, id, wrong) {
  const st = S(g), used = [];
  st.ask.forEach((q, i) => {
    const all = q.who ? FILES[g.c].people.map((p) => p.id) : q.opts.map((o) => o[0]);
    P.act(g, id, { k: 'set', q: q.k, v: wrong && !i ? all.find((x) => x !== q.ok) : q.ok });
  });
  st.proof.forEach((ok, i) => {
    const d = ok.find((x) => !used.includes(x)) || ok[0];
    used.push(d);
    g.files[d] ||= { who: 0, n: ++g.n };
    P.act(g, id, { k: 'proof', i, d });
  });
}
const sign = (g, ...ids) => ids.forEach((id) => P.act(g, id, { k: 'sign', rev: g.rep.rev }));

/* ---------- The papers ---------- */
for (let n = 1; n <= 6; n++) for (const c of Object.keys(FILES)) {
  const g = deal(n, c), held = g.ps.map((_, i) => Object.values(g.files).filter((f) => f.who === i).length);
  assert.equal(held.reduce((a, b) => a + b), S(g).gives.length);
  assert.ok(Math.max(...held) - Math.min(...held) <= 1, 'shared out evenly');
}
{
  const g = deal(3), of = (i) => Object.keys(g.files).filter((d) => g.files[d].who === i), seen = (i) => P.view(g, 'p' + i).files.filter((f) => f.read).map((f) => f.id).sort();
  for (let i = 0; i < 3; i++) assert.deepEqual(seen(i), of(i).sort());
  const other = P.view(g, 'p0').files.find((f) => f.who === 1);
  assert.deepEqual(Object.keys(other).sort(), ['id', 'k', 't', 'who'], 'only its title');
  refused(() => P.act(g, 'p0', { k: 'put', d: of(1)[0] }), /người khác đang giữ/);
  for (const d of of(1).slice(0, 3)) P.act(g, 'p1', { k: 'put', d });
  assert.ok(of(1).slice(0, 3).every((d) => seen(0).includes(d) && seen(2).includes(d)), 'everybody reads the table');
  refused(() => P.act(g, 'p0', { k: 'put', d: of(0)[0] }), /Bàn chung chỉ để được/);
  P.act(g, 'p2', { k: 'put', d: of(1)[0] }); // anybody may clear it
  assert.ok(!seen(0).includes(of(1)[0]) && g.files[of(1)[0]].who === 1);
  P.act(g, 'p0', { k: 'put', d: 'nope' });
  P.act(g, 'p0', { k: 'put', d: 'constructor' });
  P.act(g, 'nobody', { k: 'put', d: of(0)[0] });
  assert.equal(g.table.length, 2);
}
/* ---------- Looking into things ---------- */
{
  const g = deal(2);
  P.act(g, 'p0', { k: 'dig', v: 'kham', t: 'quay' });
  assert.deepEqual([g.hours, !!g.files.phieu21, g.ps[0].did], [45, true, { dig: 1 }]);
  refused(() => P.act(g, 'p1', { k: 'dig', v: 'kham', t: 'quay' }), /đã làm rồi/);
  refused(() => P.act(g, 'p1', { k: 'dig', v: 'tra', t: 'buu' }), /Chưa có gì/); // not before the second stage
  refused(() => P.act(g, 'p1', { k: 'dig', v: 'giam', t: 'quay' }), /Chưa có gì/);
  assert.equal(P.view(g, 'p0').digs.some((d) => d.t === 'buu'), false);
  assert.equal(g.hours, 45, 'a refusal costs nothing');
  P.act(g, 'p0', { k: 'dig', v: 'kham', t: 'nha' });
  assert.ok(P.view(g, 'p1').digs.find((d) => d.t === 'nha').say, 'what they heard stays to be read');
  // Face to face: only with a paper they can read, and it costs the hours even when nothing comes of it.
  g.files.bai = { who: 1, n: 99 };
  refused(() => P.act(g, 'p0', { k: 'dig', v: 'chat', t: 'diem', d: 'bai' }), /đang giữ/);
  P.act(g, 'p1', { k: 'put', d: 'bai' });
  P.act(g, 'p0', { k: 'dig', v: 'chat', t: 'diem', d: 'bai' });
  assert.ok(g.files.diem2 && g.hours === 40);
  P.act(g, 'p0', { k: 'dig', v: 'chat', t: 'le', d: 'bai' });
  assert.equal(g.hours, 38);
  refused(() => P.act(g, 'p0', { k: 'dig', v: 'chat', t: 'le', d: 'bai' }), /đã làm rồi/);
  refused(() => P.act(g, 'p0', { k: 'dig', v: 'chat', t: 'x', d: 'bai' }), /Chọn một người/);
  refused(() => P.act(g, 'p0', { k: 'dig', v: 'chat', t: 'le', d: '__proto__' }), /Chỉ đưa ra/);
  g.hours = 2;
  refused(() => P.act(g, 'p0', { k: 'dig', v: 'kham', t: 'xuong' }), /không đủ/);
  refused(() => P.act(g, 'p0', { k: 'hint' }), /không đủ/);
}
/* ---------- Reports ---------- */
for (const [n, need] of [[1, 1], [2, 2], [3, 2], [4, 3], [5, 3], [6, 4]]) assert.equal(P.enough(deal(n)), need, `${n} people`);
{
  const g = deal(4), h = g.hours;
  refused(() => sign(g, 'p0'), /bỏ trống/);
  write(g, 'p0', true);
  sign(g, 'p0', 'p1');
  const old = g.rep.rev;
  P.act(g, 'p2', { k: 'set', q: 'luc', v: 'dem' });
  assert.deepEqual(g.rep.sign, [], 'a change takes all signatures off');
  refused(() => P.act(g, 'p1', { k: 'sign', rev: old }), /có người sửa/);
  sign(g, 'p0', 'p0', 'p0', 'p1');
  assert.equal(g.rep.sign.length, 2);
  sign(g, 'p3');
  assert.deepEqual([g.stage, g.hours, g.tries, g.rep.sign.length, g.log.at(-1).p[0]], [0, h - 8, 1, 0, 1], 'it says how many are right, not which');
  write(g, 'p0');
  sign(g, 'p0', 'p1', 'p2');
  assert.deepEqual([g.stage, g.hours, g.rep.a], [1, h - 8, {}]);
  assert.ok(g.files.baotri, 'the next order brings its papers');
  P.act(g, 'p0', { k: 'set', q: 'can', v: 'nope' });
  P.act(g, 'p0', { k: 'proof', i: 0, d: 'gui' }); // nobody has found it
  P.act(g, 'p0', { k: 'proof', i: 7, d: 'baotri' });
  assert.deepEqual([g.rep.a, g.rep.p], [{}, [null]]);
  write(g, 'p0');
  sign(g, 'p0', 'p1', 'p2');
  P.act(g, 'p0', { k: 'hint' });
  assert.equal(P.view(g, 'p1').hints.length, 1);
  write(g, 'p3');
  P.act(g, 'p0', { k: 'proof', i: 1, d: g.rep.p[0] });
  assert.equal(g.rep.p[0], null, 'one paper proves one thing');
  // Nothing of the answers before the end; at the end, all of it.
  const before = JSON.stringify(P.view(g, 'p0'));
  for (const x of FILES.vang.end) assert.ok(!before.includes(JSON.stringify(x.$)));
  assert.ok(!/"(ok|solved|end|not|path|clash)":/.test(before));
  assert.equal(P.outcome(g), null);
  write(g, 'p3');
  sign(g, 'p0', 'p1', 'p2');
  const v = P.view(g, 'p3');
  assert.deepEqual([g.phase, g.won, P.outcome(g).length, v.medal, v.solved.length, v.files.every((f) => f.read)], ['over', true, 4, 0, 3, true]);
}
{ // Out of hours: one last report, and if that is wrong too the case is gone. The solution only when they ask for it.
  const g = deal(1);
  for (let k = 0; k < 6; k++) write(g, 'p0', true), sign(g, 'p0');
  assert.deepEqual([g.hours, g.phase], [0, 'play']);
  write(g, 'p0', true);
  sign(g, 'p0');
  assert.deepEqual([g.phase, P.outcome(g), P.view(g, 'p0').end], ['over', [], undefined]);
  P.act(g, 'p0', { k: 'reveal' });
  assert.equal(P.view(g, 'p0').end.length, 3);
}
/* ---------- Getting up ---------- */
{
  const g = deal(3), all = Object.keys(g.files).length;
  write(g, 'p0');
  sign(g, 'p0');
  P.act(g, 'p1', { k: 'put', d: Object.keys(g.files).find((d) => g.files[d].who === 1) });
  P.gone(g, 'p1');
  P.gone(g, 'p1');
  assert.equal(Object.keys(g.files).length >= all && Object.values(g.files).every((f) => f.who !== 1), true, 'their papers go to the others');
  assert.ok(P.isOut(g, 'p1') && g.stage === 0);
  sign(g, 'p2');
  assert.equal(g.stage, 1);
  write(g, 'p0');
  sign(g, 'p0');
  P.gone(g, 'p2'); // one signature of one is enough
  assert.equal(g.stage, 2);
  P.gone(g, 'p0');
  assert.deepEqual([g.phase, P.outcome(g)], ['over', []]);
}
// The page says what things cost: the same as the rules.
globalThis.matchMedia ??= () => ({ matches: false });
const page = await import('../public/pha-an.js');
assert.deepEqual([page.HOURS, page.COST], [P.HOURS, P.COST]);
assert.deepEqual(P.cleanOpts({ c: 'constructor' }), { c: 'vang' });
assert.deepEqual(P.cleanOpts({ c: 'den' }), { c: 'den' });
console.log('OK: Phá Án, the rules');
