// Pictures of model.html: node render.mjs <dragon|phoenix> <outdir> W H T t1,t2|n=81
// FLOW=360: instead, for a film of 360 pictures over the same time, where each point comes from and goes to (smooth.py).
// POSE=chu-tuoc: the phoenix in a pose of poses.json instead of on its way, to be painted over (still.py).
// TRACK=1: prints where its head and body are (fx-films.js).
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'; import { createServer } from 'node:http'; import { chrome, wait } from './cdp.mjs';
const [who, out, W, H, T, ts] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const D = new URL('.', import.meta.url), sv = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(readFileSync(new URL('model.html', D))); }).listen(0); await wait(100);
const c = await chrome(9100 + Math.floor(Math.random() * 190), ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), p = await c.page(); await p.send('Page.enable'); await p.send('Runtime.enable'); p.on((m) => { if (m.method === 'Runtime.exceptionThrown') console.log(m.params.exceptionDetails.exception?.description?.slice(0, 400)); });
await p.send('Page.navigate', { url: `http://localhost:${sv.address().port}/` }); await wait(900);
const n = ts.startsWith('n=') ? +ts.slice(2) : 0, L = n ? Array.from({ length: n }, (_, i) => i / (n - 1)) : ts.split(',').map(Number);
if (process.env.POSE) await p.js(`window.PO=${JSON.stringify(JSON.parse(readFileSync(new URL('poses.json', D)))[process.env.POSE])}`);
if (process.env.TRACK) { console.log(JSON.stringify(await p.js(`return track('${who}',21,${T},${W},${H})`))); c.kill(); process.exit(); }
if (process.env.FLOW) { // 360: that many pictures over the same time
  const N = +process.env.FLOW;
  for (let j = 0; j < N; j++) {
    const at = (j * (n - 1)) / (N - 1), i = Math.min(n - 2, Math.floor(at + 1e-6)), m = at - i;
    if (m > 0.01 && m < 0.99) for (const [k, dt] of [['a', -m], ['b', 1 - m]]) writeFileSync(`${out}/${String(j).padStart(4, '0')}${k}.bin`, Buffer.from(await p.js(`return flow('${who}',${at / (n - 1)},${W},${H},${T},${dt / (n - 1)})`), 'base64'));
  }
  c.kill(); process.exit();
}
for (let i = 0; i < L.length; i++) { const d = await p.js(`return render('${who}',${L[i]},${W},${H},${T})`); writeFileSync(`${out}/g${String(i).padStart(3, '0')}.png`, Buffer.from(d.split(',')[1], 'base64')); }
c.kill(); process.exit();
