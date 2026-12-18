// The page's own SVG drawings as sketches for paint2.py. Usage: node sketch.mjs <sketches.mjs> <rawdir>
// sketches.mjs exports default { name: [width, height, html] }; each becomes <rawdir>/in/<name>.png. Needs Edge or Chrome.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { pathToFileURL } from 'url';
const [src, raw, ...only] = process.argv.slice(2), out = path.resolve(raw, 'in');
const list = (await import(pathToFileURL(path.resolve(src)).href)).default;
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
fs.mkdirSync(out, { recursive: true });
for (const [name, [w, h, html]] of Object.entries(list)) {
  if (only.length && !only.includes(name)) continue;
  const page = path.resolve(out, name + '.html'), png = path.resolve(out, name + '.png');
  fs.rmSync(png, { force: true });
  fs.writeFileSync(page, `<meta charset="utf-8"><body style="margin:0;overflow:hidden;width:${w}px;height:${h}px">${html}</body>`);
  // The window is taller than the picture: headless browsers keep some of it for themselves. paint2.py cuts it off.
  execFileSync(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${w},${h + 200}`, `--user-data-dir=${path.resolve(out, 'edge')}`, `--screenshot=${png}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
  for (let i = 0; i < 100 && !fs.existsSync(png); i++) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  console.log(name, fs.existsSync(png));
}
