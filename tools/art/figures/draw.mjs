// The cultivators modelled by hand (model.html, who.mjs, hair.mjs): node draw.mjs <outdir> [height] [who ...]. Each standing, and in flight to the side, away and towards you;
// pack_figures.py makes the files of the game out of them. Whoever moves (who.mjs, moves) is a film of so many pictures,
// once round; STILL=1 draws only the first.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chrome, wait } from '../beasts/cdp.mjs';
import { WHO } from './who.mjs';
const out = process.argv[2] || '.', H = +process.argv[3] || 570, W = Math.round((H * 260) / 285), here = new URL('.', import.meta.url);
mkdirSync(out, { recursive: true });
const sv = createServer((q, r) => { try { const f = q.url.slice(1) || 'model.html', b = readFileSync(new URL(f, here)); r.setHeader('content-type', f.endsWith('.mjs') ? 'text/javascript' : 'text/html'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0);
await wait(100);
const c = await chrome(9100 + Math.floor(Math.random() * 190), ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), p = await c.page();
await p.send('Runtime.enable');
p.on((m) => m.method === 'Runtime.exceptionThrown' && console.log(m.params.exceptionDetails.exception?.description?.slice(0, 600)));
await p.send('Page.navigate', { url: `http://localhost:${sv.address().port}/` });
for (let i = 0; i < 40 && !(await p.js('return window.ready')); i++) await wait(100);
let bad = 0;
try {
  for (const who of process.argv.length > 4 ? process.argv.slice(4) : Object.keys(WHO)) for (const [fly, end] of [[false, ''], ['side', '-bay'], ['up', '-len'], ['down', '-xuong'], ['close', '-gan']]) {
    if (fly === 'close') { if (WHO[who].moves) writeFileSync(`${out}/ve-${who}-gan.png`, Buffer.from((await p.js(`return render('${who}',{W:${Math.round(H * 1.5)},H:${H},close:0.2})`)).split(',')[1], 'base64')); continue; }
    const n = process.env.STILL ? 1 : WHO[who].moves || 1;
    for (let k = 0; k < n; k++) {
      const d = await p.js(`return render('${who}',{W:${fly === 'side' ? Math.round(W * 1.6) : W},H:${H},time:${k / n},fly:${JSON.stringify(fly)}})`);
      writeFileSync(`${out}/ve-${who}${end}${n > 1 ? '-' + String(k).padStart(2, '0') : ''}.png`, Buffer.from(d.split(',')[1], 'base64'));
    }
    console.log(who, fly || 'standing', n);
  }
} catch (e) { bad = 1; console.log(e.message.slice(0, 1500)); }
c.kill();
process.exit(bad);
