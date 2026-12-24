// Every file of `npm test` (pretest, test and posttest in package.json, which stays the one list of them), shared out.
//   node test/shard.mjs 3/8   the third of eight parts, one file after another: a machine each (.github/workflows/ci.yml)
//   node test/shard.mjs       all of them on this machine, eight at a time
// A file that fails does not stop the others of its part, so one look shows all that is wrong.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

// About how many seconds the slow ones take, so that the parts end together. Off by some, nothing breaks: every file is in
// exactly one part whatever it says here.
const SLOW = { 'asks.mjs': 25, 'i18n.mjs': 50, 'ws-sim.mjs': 42, 'room.mjs': 43, 'ca-ngua.sim.mjs': 45, 'ty-phu.sim.mjs': 40, 'watch.mjs': 30, 'seats-mode.mjs': 15, 'rank.mjs': 28, 'coup.sim.mjs': 25, 'dung-vao.sim.mjs': 20, 'seat.mjs': 15, 'meo-min.sim.mjs': 15, 'ranked-room.mjs': 10, 'season.mjs': 8, 'dungeon.sim.mjs': 8, 'colors-sim.mjs': 9, 'vip.mjs': 7 };
const { pretest, test, posttest } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).scripts;
const all = [pretest, test, posttest].join(' && ').split(' && ').map((s) => s.trim());
if (!all.length || all.some((c) => !c.startsWith('node '))) throw new Error('not a list of `node …`: ' + all.find((c) => !c.startsWith('node ')));
const cost = (c) => (c.includes('twin.mjs') ? 8 : SLOW[c.match(/test\/([\w.-]+)/)?.[1]] || 4);

const [part, parts] = (process.argv[2] || '').split('/').map(Number);
let list = all;
if (process.argv[2]) {
  if (!(part >= 1 && part <= parts)) throw new Error('which part? for example 3/8');
  // The longest first, each into the part that has least to do.
  const bins = Array.from({ length: parts }, () => ({ sum: 0, list: [] }));
  for (const c of all.map((c, i) => [c, i]).sort((a, b) => cost(b[0]) - cost(a[0]) || a[1] - b[1]).map((x) => x[0])) {
    const b = bins.reduce((x, y) => (y.sum < x.sum ? y : x));
    b.sum += cost(c);
    b.list.push(c);
  }
  list = bins[part - 1].list;
}

const failed = [];
const run = (c) => new Promise((done) => {
  const at = Date.now(), p = spawn(process.execPath, c.split(' ').slice(1), { stdio: ['ignore', 'pipe', 'pipe'] }), out = [];
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => out.push(d));
  p.on('close', (code) => {
    const line = `${code ? 'FAILED' : 'ok'}  ${c}  ${((Date.now() - at) / 1000).toFixed(0)} s`;
    if (code) failed.push(c);
    console.log(code || process.env.CI ? `${line}\n${Buffer.concat(out)}` : line);
    done();
  });
});
const todo = [...list];
await Promise.all(Array.from({ length: parts ? 1 : 8 }, async () => { while (todo.length) await run(todo.shift()); }));
console.log(failed.length ? `${failed.length} of ${list.length} failed:\n${failed.join('\n')}` : `OK: ${list.length} of ${all.length} files`);
process.exit(failed.length ? 1 : 0);
