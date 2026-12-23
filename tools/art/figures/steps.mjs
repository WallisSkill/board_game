// The pictures on the shelf of the steps that are drawn (public/wrath.js), taken from the drawing itself at its best moment:
// node steps.mjs <url of a running game> <outdir>; pack_houses.py is not needed for them, they come out as WebP.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chrome, wait } from '../beasts/cdp.mjs';
const [, , url, out] = process.argv, c = await chrome(9500 + Math.floor(Math.random() * 190)), p = await c.page();
mkdirSync(out + '/tien', { recursive: true }); mkdirSync(out + '/buoc', { recursive: true });
await p.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 1100, deviceScaleFactor: 1, mobile: false });
await p.send('Page.navigate', { url }); await wait(1800);
// what, its ways with their moments, the size of a square, and how wide, how high and how far under the foot the picture reaches
const SHOTS = [['hoa-lien', [['lien', 560]], 70, 216, 154, 60], ['bang-phach', [['hoa', 560], ['tinh', 400]], 66, 216, 154, 58], ['loi-dinh', [['tran', 700]], 68, 216, 160, 60], ['tinh-ha', [['ngan', 760], ['rong', 1150]], 170, 720, 740, 210]];
const done = await p.js(`const W=await import('/wrath.js'),{item}=await import('/cosmetics.js');let T=1e6,q=[];performance.now=()=>T;window.requestAnimationFrame=(f)=>q.push(f);const step=()=>{const f=q;q=[];f.forEach((k)=>k(T))},res={};
for(const [look,ways,size,w,h,low] of ${JSON.stringify(SHOTS)}){const x=item('step:'+look);W.warmWays(x);await new Promise((r)=>setTimeout(r,700));const cv=Object.assign(document.createElement('canvas'),{width:w,height:h}),g=cv.getContext('2d');
for(const [way,ms] of ways){const t0=T;W.tread({free:{x:700,y:800,size}},x,{big:true,way,me:()=>null});T=t0+ms;step();g.drawImage(document.getElementById('featfx'),700-w/2,800+low-h,w,h,0,0,w,h);T=t0+9e3;step();T+=1e3}
res[look]=cv.toDataURL('image/webp',.86)}return res`);
for (const [look, d] of Object.entries(done)) writeFileSync(look === 'tinh-ha' ? `${out}/tien/b-${look}-to.webp` : `${out}/buoc/b-${look}.webp`, Buffer.from(d.split(',')[1], 'base64'));
c.kill();
process.exit();
