// Rasterise the game's own SVG props onto black, as shapes for img2img. Usage: node svgguide.mjs <fx-ws-village.js> <outdir> <id...>
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const [src, out, ...ids] = process.argv.slice(2);
const code = fs.readFileSync(src, 'utf8'); const a = code.indexOf('const svg = '), b = code.indexOf('\n};', a) + 3;
const ART = new Function(code.slice(a, b) + '; return ART;')();
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
for (const id of ids) {
  const html = path.resolve(out, id + '.html'), png = path.resolve(out, id + '.png');
  fs.writeFileSync(html, `<body style="margin:0;background:#000;overflow:hidden"><style>svg{position:absolute;left:92px;top:92px;width:840px;height:840px;overflow:visible}</style>${ART[id]}</body>`);
  execFileSync(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1024,1150', `--user-data-dir=${path.resolve(out, 'edge')}`, `--screenshot=${png}`, 'file:///' + html.replace(/\\/g, '/')], { stdio: 'ignore' });
}
