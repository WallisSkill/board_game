// Whole cases played by one to six people who press anything at all, and by a squad that knows its trade. Nobody ever reads
// what is not theirs, no paper is lost, the hours only go down, and every case ends. Run: node test/pha-an.sim.mjs [games]
import assert from 'node:assert/strict';
import * as P from '../src/pha-an.js';
import { FILES } from '../src/cases/index.js';

const MANY = +(process.argv[2] || 600), rnd = (a) => a[Math.floor(Math.random() * a.length)], names = Object.keys(FILES);
const seen = { won: 0, lost: 0, left: 0, stage: [0, 0, 0], steps: 0 };
function check(g, was) {
  assert.ok(g.hours >= 0 && g.hours <= was.hours && Object.keys(g.files).length >= was.files && g.table.length <= P.TABLE && g.stage >= was.stage);
  for (const d of g.table) assert.ok(g.files[d]);
  for (const f of Object.values(g.files)) if (P.enough(g) && g.ps.some((p) => !p.left)) assert.ok(!g.ps[f.who].left, 'a paper left with somebody who is gone');
  for (const [i, p] of g.ps.entries()) {
    const v = P.view(g, p.id);
    if (g.phase === 'play') for (const f of v.files) assert.equal(!!f.read, g.files[f.id].who === i || g.table.includes(f.id));
    if (!g.shown) assert.ok(!v.end && !v.solved);
  }
}
for (let n = 0; n < MANY; n++) {
  const c = names[n % 6], C = FILES[c], size = 1 + (Math.floor(n / 6) % 6), g = P.create({ c }, Array.from({ length: size }, (_, i) => ({ id: 'p' + i, name: 'P' + i })));
  const clever = n % 3 === 0; // knows the way; the others guess
  const go = (id, a) => {
    const was = { hours: g.hours, files: Object.keys(g.files).length, stage: g.stage };
    try {
      P.act(g, id, a);
    } catch (e) {
      assert.ok(e.msg, e.stack);
      assert.equal(g.hours, was.hours, 'refused, and paid for all the same');
    }
    if (seen.steps++ % 4 === 0) check(g, was);
  };
  for (let k = 0; g.phase === 'play'; k++) {
    assert.ok(k < 5000, 'a case that never ends');
    const here = g.ps.filter((p) => !p.left), id = rnd(here).id, v = P.view(g, id), S = C.stages[g.stage], files = Object.keys(g.files);
    if (clever) {
      for (const x of C.path[g.stage]) go(rnd(here).id, { k: 'dig', v: x.split(':')[0], t: x.split(':')[1] });
      const pick = (i, used) => (i === S.proof.length ? [] : S.proof[i].filter((d) => g.files[d] && !used.includes(d)).map((d) => [d, pick(i + 1, [...used, d])]).filter((x) => x[1]).map((x) => [x[0], ...x[1]])[0]);
      S.ask.forEach((q) => go(id, { k: 'set', q: q.k, v: q.ok }));
      pick(0, []).forEach((d, i) => go(id, { k: 'proof', i, d }));
      for (const p of here) if (g.phase === 'play' && g.rep.p[0]) go(p.id, { k: 'sign', rev: g.rep.rev });
      continue;
    }
    if (here.length > 1 && Math.random() < 0.004) { P.gone(g, id); seen.left++; continue; }
    const q = rnd(v.ask), d = rnd(v.digs), F = rnd(files);
    go(id, rnd([
      { k: 'put', d: F }, { k: 'put', d: F }, { k: 'hint' }, { k: 'dig', v: d?.v, t: d?.t }, { k: 'dig', v: 'chat', t: rnd(v.people).id, d: F }, { k: 'dig' },
      ...v.ask.map((x) => ({ k: 'set', q: x.k, v: x.who ? rnd(v.people).id : rnd(x.opts)[0] })), { k: 'set', q: q.k, v: '?' },
      ...g.rep.p.map((_, i) => ({ k: 'proof', i, d: F })), { k: 'proof', i: 0 }, { k: 'sign', rev: g.rep.rev }, { k: 'sign', rev: g.rep.rev }, { k: 'sign', rev: 0 }, { k: 'reveal' }, {},
    ]));
  }
  if (clever) assert.ok(g.won && P.view(g, 'p0').medal === 0, `${c}: the straight way is not gold`);
  seen[g.won ? 'won' : 'lost']++;
  seen.stage[g.stage]++;
}
assert.ok(seen.won && seen.lost);
console.log(`OK: ${MANY} cases, ${seen.won} solved, ${seen.lost} lost (${seen.stage.join('/')} got to stage 1/2/3), ${seen.left} times somebody got up`);
