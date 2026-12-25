// The children modelled by hand (toys.html): node toys.mjs <outdir> [height] [who ...]. pack_figures.py makes the files of the game out of them.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chrome, wait } from '../beasts/cdp.mjs';
const out = process.argv[2] || '.', H = +process.argv[3] || 570, W = Math.round((H * 260) / 285);
mkdirSync(out, { recursive: true });
const sv = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(readFileSync(new URL('toys.html', import.meta.url))); }).listen(0);
await wait(100);
const c = await chrome(9100 + Math.floor(Math.random() * 190), ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), p = await c.page();
await p.send('Runtime.enable');
p.on((m) => m.method === 'Runtime.exceptionThrown' && console.log(m.params.exceptionDetails.exception?.description?.slice(0, 600)));
await p.send('Page.navigate', { url: `http://localhost:${sv.address().port}/` });
for (let i = 0; i < 40 && !(await p.js('return window.ready')); i++) await wait(100);
let bad = 0;
try {
  for (const who of process.argv.length > 4 ? process.argv.slice(4) : await p.js('return WHO')) {
    const n = await p.js(`return LEAPS['${who}']`); // those that leap have a picture of every moment of it
    for (let k = 0; k < (n || 1); k++) {
      const d = await p.js(`return render('${who}',{W:${W},H:${H},k:${k}})`);
      writeFileSync(`${out}/ve-${who}${n ? `-${k}` : ''}.png`, Buffer.from(d.split(',')[1], 'base64'));
    }
    for (const [name, how] of await p.js(`return MORE['${who}'] || []`)) writeFileSync(`${out}/ve-${who}-${name}.png`, Buffer.from((await p.js(`return render('${who}',${JSON.stringify(how)})`)).split(',')[1], 'base64'));
    console.log(who);
  }
} catch (e) { bad = 1; console.log(e.message.slice(0, 1500)); }
c.kill();
process.exit(bad);
