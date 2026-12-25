// Cờ Tỷ Phú in a real browser: whatever a player is asked, on phones, a tablet and a computer, on both maps and in both languages,
// every button of the question can be seen and pressed and their own money stands beside it. The page has the real rules, styles
// and drawing; only app.js, the network and the other players are left out.
// Needs Chrome. Without one it says so and passes, but not on GitHub, where there always is one. CHROME_PATH names another.
// Run: node test/asks.mjs [folder for pictures]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';

const exe = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((x) => x && existsSync(x));
if (!exe) {
  assert(!process.env.CI, 'no Chrome on this machine');
  console.log('asks: no Chrome here, nothing looked at');
  process.exit();
}

/* ---------- The page ---------- */
const index = readFileSync('public/index.html', 'utf8'), stub = index.replace(/<script type="module" src="\/app\.js"><\/script>/, '<script type="module" src="/asks.js"></script>');
assert.notEqual(stub, index, 'index.html has no app.js to stand in for');
async function inPage() {
  const TP = await import('/ty-phu.js'), T = await import('/games/ty-phu.js'), I = await import('/i18n.js'), { mapOf } = await import('/ty-phu-data.js');
  I.addTexts('en', (await import('/lang/en.js')).default);
  const S = { route: 'room', skew: 0, room: { code: 'TEST', game: 'ty-phu', players: [], opts: {} }, view: null, ui: {}, tp: {} }, app = document.querySelector('#app');
  const B = (a, label, { data = '', cls = 'btn', dis } = {}) => `<button class="${cls}" data-a="${a}" ${data} ${dis ? 'disabled' : ''}>${label}</button>`;
  TP.init({ S, esc: (x) => String(x), B, act() {}, toast() {}, render() {}, isHost: () => true, waitHost: () => '', netBadge: () => '<span class="net"></span>', tableName: (n) => n });
  for (const id of ['rules', 'exit']) { document.querySelector('#' + id).hidden = false; document.body.classList.add('on-' + id); } // as app.js does
  for (const el of [document.documentElement, document.body]) el.classList.add('in-play');
  const names = ['Nguyễn Hoàng Ngọc Hà', 'Trần Thị Phương Thảo'];
  window.ask = async (map, seats, lang, k) => {
    I.setLang(lang);
    document.documentElement.style.setProperty('--toph', document.querySelector('header.top').offsetHeight + 'px');
    const g = T.create(T.cleanOpts({ ...T.defaults(), map, seats, news: true, roles: true, goals: true }), Array.from({ length: seats }, (_, i) => ({ id: 'p' + i, name: names[i % 2], bot: i > 0 })));
    const v = I.localize(JSON.parse(JSON.stringify(T.view(g, 'p0')))), me = v.me, they = (me + 1) % seats, M = mapOf(g), own = M.lands.slice(0, 5).concat(M.rails.slice(0, 2)), sq = M.lands.at(-2);
    Object.assign(v, { fx: [], pend: null, turn: they, myTurn: false, can: null, dice: [4, 3], goal: { k: 'thue', now: 260 }, own: Object.fromEntries(own.map((s) => [s, { o: me, lv: 0, mort: false }])) });
    v.ps.forEach((p, i) => Object.assign(p, { at: (i * 5 + 3) % M.squares.length, cash: 1980, role: 'cong' }));
    const mine = (x) => Object.assign(v, { turn: me, myTurn: true }, x), P = (x) => ({ who: me, ...x });
    ({
      bid: () => (v.pend = { k: 'bid', sq, who: null, high: 1260, by: they, out: [], least: 1270 }),
      buy: () => mine({ pend: P({ k: 'buy', sq }) }),
      debt: () => (mine({ pend: P({ k: 'debt', owe: 400, to: they }) }), (v.ps[me].cash = 20)),
      deal: () => (v.pend = P({ k: 'deal', from: they, give: { l: [own[0], own[1]], n: 1100, f: 0 }, get: { l: [own[2]], n: 0, f: 0 } })),
      fly: () => mine({ pend: P({ k: 'fly' }) }),
      tax: () => mine({ pend: P({ k: 'tax' }) }),
      rail: () => (mine({ pend: P({ k: 'rail' }) }), (v.ps[me].at = M.rails[0])),
      stock: () => mine({ pend: P({ k: 'stock' }) }),
      jail: () => (mine({ can: { build: [own[0]], offer: true } }), Object.assign(v.ps[me], { jail: 1, bail: 1, at: M.at.jail })),
      turn: () => mine({ can: { build: [own[0]], offer: true } }),
    })[k]();
    S.room.code = `${map}${seats}${lang}${k}`; // another game: nobody walks there from the last one
    S.view = v;
    app.innerHTML = TP.view();
    await null; // what the view has put off until it is on the page
    const bad = [], box = (e) => e.getBoundingClientRect(), all = [...app.querySelectorAll('.tp-ctl button:not(.tp-chip),.tp-ctl .regs button')];
    // How much of it is left after everything around it has cut it off, and whether a finger in its middle meets it.
    const seen = (e) => {
      const q = box(e);
      let { top, bottom, left, right } = q;
      for (let p = e.parentElement; p; p = p.parentElement) {
        const s = getComputedStyle(p), z = box(p);
        if (s.overflowY !== 'visible') (top = Math.max(top, z.top)), (bottom = Math.min(bottom, z.bottom));
        if (s.overflowX !== 'visible') (left = Math.max(left, z.left)), (right = Math.min(right, z.right));
      }
      [top, left, bottom, right] = [Math.max(top, 0), Math.max(left, 0), Math.min(bottom, innerHeight), Math.min(right, innerWidth)];
      return (Math.max(0, bottom - top) * Math.max(0, right - left)) / (q.width * q.height || 1);
    };
    if (!all.length) bad.push('no buttons');
    for (const b of all) {
      const part = seen(b), q = box(b), at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2), name = `“${b.innerText.trim().replace(/\s+/g, ' ')}”`;
      if (part < 0.9) bad.push(`${name} is cut, ${Math.round(part * 100)}% left`);
      else if (!b.contains(at)) bad.push(`${name} lies under ${at?.className || at?.tagName}`);
      if ([b, ...b.children].some((x) => x.scrollWidth > x.clientWidth + 2 && x.clientWidth)) bad.push(`${name} is wider than its button`);
    }
    const cash = app.querySelector('.tps.me .tp-cash'), ink = document.createRange(), deed = app.querySelector('.tp-deed'), d = deed && box(deed);
    ink.selectNodeContents(cash);
    const z = ink.getBoundingClientRect();
    if (getComputedStyle(cash).visibility !== 'visible' || !z.width || z.left < 0 || z.right > innerWidth || z.top < 0 || z.bottom > innerHeight) bad.push('your own money is out of sight');
    else if (d && z.right > d.left + 1 && z.left < d.right - 1 && z.bottom > d.top + 1 && z.top < d.bottom - 1) bad.push('your own money lies over the deed');
    return { bad, n: all.length, cash: cash.innerText.trim() };
  };
  while ([...document.querySelectorAll('link[rel=stylesheet]')].some((x) => !x.sheet)) await new Promise((r) => setTimeout(r, 20));
  await window.ask('big', 5, 'vi', 'stock'); // so that the letters are asked for
  await document.fonts.ready;
  window.ready = true;
}
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const server = createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname), file = 'public' + path;
  const text = path === '/' ? stub : path === '/asks.js' ? `(${inPage})()` : null;
  if (path.includes('..') || (text === null && !existsSync(file))) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPE[text === null ? extname(path) : path === '/' ? '.html' : '.js'] || 'application/octet-stream' }).end(text ?? readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

/* ---------- The browser ---------- */
const home = mkdtempSync(join(tmpdir(), 'asks-')), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn(exe, ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${home}`, ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
let left = false;
const end = async () => {
  if (left) return;
  left = true;
  chrome.kill();
  server.close();
  server.closeAllConnections();
  await wait(300);
  try { rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* a file still held: the system clears its own folder */ }
};
const faults = [], shots = process.argv[2];
let looked = 0;
try {
  let port;
  for (let i = 0; i < 150 && !port; i++) {
    await wait(100);
    try { port = readFileSync(join(home, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* not up yet */ }
  }
  assert(port, 'Chrome did not start');
  const tab = async () => {
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(webSocketDebuggerUrl), open = new Map();
    await new Promise((r) => (ws.onopen = r));
    let id = 0;
    ws.onmessage = (e) => {
      const x = JSON.parse(e.data);
      if (x.method === 'Runtime.exceptionThrown') faults.push('an error on the page: ' + (x.params.exceptionDetails.exception?.description || x.params.exceptionDetails.text));
      if (x.id) open.get(x.id)(x), open.delete(x.id);
    };
    const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async (expression) => { const { result: r } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    return { send, js };
  };
  const BOTH = ['bid', 'buy', 'debt', 'deal', 'fly', 'jail', 'turn'], LARGE = [...BOTH, 'tax', 'rail', 'stock'];
  const SIZES = [['a phone', 412, 803], ['a small phone', 360, 640], ['a phone, much of it taken', 360, 560], ['a phone', 390, 664], ['a phone on its side', 844, 390], ['a small phone on its side', 667, 331], ['a tablet', 768, 1024], ['a computer', 1280, 720], ['a large computer', 1920, 950]];
  const tabs = shots ? 1 : 3; // only the tab in front can be photographed
  await Promise.all(Array.from({ length: tabs }, async (_, n) => {
    const p = await tab();
    await p.send('Page.enable');
    await p.send('Runtime.enable');
    for (const [name, w, h] of SIZES.filter((_, i) => i % tabs === n)) {
      await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: Math.min(w, h) < 700 });
      await p.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
      for (let i = 0; !(await p.js('window.ready===true')); i++) {
        assert(i < 200, 'the page did not come up: ' + faults.join('; '));
        await wait(50);
      }
      for (const [map, seats, asks] of [['big', 5, LARGE], ['big', 10, LARGE], ['small', 4, BOTH], ['small', 6, BOTH]]) for (const lang of ['vi', 'en']) for (const k of asks) {
        const r = await p.js(`ask('${map}',${seats},'${lang}','${k}')`);
        looked++;
        if (r.bad.length) faults.push(`${name} ${w}×${h}, ${map} map, ${seats} players, ${lang}, ${k}: ${r.bad.join('; ')}`);
        if (shots && (r.bad.length || (seats === 5 && lang === 'vi'))) writeFileSync(join(shots, `${w}x${h}-${map}${seats}-${lang}-${k}.png`), Buffer.from((await p.send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
      }
    }
  }));
} finally {
  await end();
}
assert.equal(looked, 9 * 2 * (2 * 10 + 2 * 7)); // sizes, languages, questions of the large map and the small one
assert(!faults.length, `${faults.length} faults:\n${[...new Set(faults)].join('\n')}`);
console.log(`asks: ok, ${looked} questions seen with all their buttons`);
