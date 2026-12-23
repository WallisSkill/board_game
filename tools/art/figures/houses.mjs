// The buildings modelled by hand (houses.html): node houses.mjs <outdir> [height] [pictures of a film, 1 for one alone] [set or set-n ...].
// pack_houses.py makes the files of the game out of them.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chrome, wait } from '../beasts/cdp.mjs';
const out = process.argv[2] || '.', H = +process.argv[3] || 500, N = +process.argv[4] || 1, W = Math.round((H * 230) / 250);
mkdirSync(out, { recursive: true });
const sv = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(readFileSync(new URL('houses.html', import.meta.url))); }).listen(0);
await wait(100);
const c = await chrome(9300 + Math.floor(Math.random() * 190), ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), p = await c.page();
await p.send('Runtime.enable');
p.on((m) => m.method === 'Runtime.exceptionThrown' && console.log(m.params.exceptionDetails.exception?.description?.slice(0, 900)));
await p.send('Page.navigate', { url: `http://localhost:${sv.address().port}/` });
for (let i = 0; i < 40 && !(await p.js('return window.ready')); i++) await wait(100);
let bad = 0;
try {
  const want = process.argv.length > 5 ? process.argv.slice(5) : await p.js('return SETS');
  for (const w of want) for (const n of /-\d$/.test(w) ? [+w.slice(-1)] : [1, 2, 3, 4]) {
    const set = w.replace(/-\d$/, ''), t0 = Date.now();
    for (let f = 0; f < N; f++) {
      const d = await p.js(`return render('${set}',${n},{W:${W},H:${H},tm:${f / N}})`);
      writeFileSync(`${out}/nha-${set}-${n}${N > 1 ? `-${String(f).padStart(2, '0')}` : ''}.png`, Buffer.from(d.split(',')[1], 'base64'));
    }
    console.log(set, n, Date.now() - t0, 'ms');
  }
} catch (e) { bad = 1; console.log(e.message.slice(0, 1800)); }
c.kill();
process.exit(bad);
