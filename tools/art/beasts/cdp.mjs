// Headless Chrome of our own (muted), driven over CDP.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const EXE = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function chrome(port, extra = []) {
  const p = spawn(EXE, ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'beast-'))}`, ...extra, 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await wait(150); } }
  const page = async () => {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
    let id = 0; const wait4 = new Map(), on = [];
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const w = wait4.get(m.id); wait4.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } else on.forEach((f) => f(m)); };
    const send = (method, params = {}) => new Promise((a, b) => { wait4.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
    const js = async (expression) => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${expression}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    return { send, js, on: (f) => on.push(f), close: () => fetch(`http://127.0.0.1:${port}/json/close/${t.id}`) };
  };
  return { page, kill: () => p.kill() };
}
