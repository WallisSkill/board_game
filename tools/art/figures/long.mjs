// The azure dragon that carries Thanh Vân: the dragon of ../beasts/model.html in jade, its head from the side and its body laid out
// straight, which the game bends along its way (public/step-fx.js). node long.mjs <outdir>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chrome, wait } from '../beasts/cdp.mjs';
const out = process.argv[2] || '.';
mkdirSync(out, { recursive: true });
let src = readFileSync(new URL('../beasts/model.html', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const put = (a, b) => { if (src.split(a).length !== 2) throw new Error(`${src.split(a).length - 1} x ${a}`); src = src.replace(a, () => b); };
put('const G=[.78,.5,.13],GD=[.3,.17,.05],GL=[1,.8,.4]', 'const G=[.07,.56,.5],GD=[.015,.2,.24],GL=[.55,1.05,.85]');
put('const spot=d=>{', "const spot=d=>{if(window.PART==='body')return[d-head+L/2,0,0];");
put('let y=at(d)[1];', "let y=window.PART==='body'?[0,1,0]:at(d)[1];"); put('ro=.5*sin(d*.5-sec*1.1)', "ro=(window.PART==='body'?0:.5)*sin(d*.5-sec*1.1)");
put('  loft(S,28,', "  if(window.PART!=='head')loft(S,28,"); put('for(let i=3;i<96;i++)', "for(let i=window.PART==='head'?96:3;i<96;i++)");
put('grad([.2,.08,.03],[.62,.2,.05],GL),0,{seg:7,n:7,up:f.t})', 'grad([.3,.17,.04],[.95,.66,.2],[1.1,1,.7]),0,{seg:7,n:7,up:f.t})');
put('const f=fr(head-L+.1);for(let i=0;', "const f=fr(head-L+.1);for(let i=window.PART==='head'?34:0;"); put('  [[.76,1,0],', "  (window.PART==='head'?[]:[[.76,1,0],"); put('[.425,-1,4.1]].forEach(', '[.425,-1,4.1]]).forEach(');
put('  const hf=fr(head)', "  if(window.PART==='body')return;\n  const hf=fr(head)"); put('roar=smooth(.74,.86,t)', 'roar=.42');
put('col*=mix(1.,.55,smoothstep(8.,22.,length(E-P)));', ''); put('gl.clearColor(0,0,0,1)', 'gl.clearColor(0,0,0,0)');
put("const E=who==='dragon'?[0,0,9.9]:[0,-.3,11.7];gl", "const E=window.EYE;gl"); put('n=.1,F=60', 'n=.1,F=90'); src = src.replace('persp(E,.72,W/H)', 'persp(E,window.FOV,W/H)');
const sv = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(src); }).listen(0);
await wait(100);
const c = await chrome(9100 + Math.floor(Math.random() * 190), ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']), p = await c.page();
await p.send('Runtime.enable');
p.on((m) => m.method === 'Runtime.exceptionThrown' && console.log(m.params.exceptionDetails.exception?.description?.slice(0, 500)));
await p.send('Page.navigate', { url: `http://localhost:${sv.address().port}/` });
await wait(900);
for (const [part, eye, fov, w, h, t] of [['head', [1.5, 0.1, 15], 0.46, 1400, 1000, 0.95], ['body', [0, -0.15, 58], 0.105, 3200, 640, 0.6]]) {
  const d = await p.js(`window.PART='${part}';window.EYE=${JSON.stringify(eye)};window.FOV=${fov};return render('dragon',${t},${w},${h},5)`);
  writeFileSync(`${out}/long-${part}.png`, Buffer.from(d.split(',')[1], 'base64'));
}
c.kill();
process.exit();
