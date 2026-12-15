// Voice through Cloudflare in big rooms (src/relay.js), against a stand-in for Cloudflare's API on this machine: each
// player's microphone goes up once, the room has each player handed the voices they may hear, and takes back the
// voice of whoever leaves. Small rooms still talk straight.
// Run: node test/relay.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { unstable_startWorker } from 'wrangler';

/* ---------- A stand-in for Cloudflare Realtime ---------- */
const calls = [];
let n = 0;
const fake = createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const b = body ? JSON.parse(body) : {}, path = req.url.replace(/^\/apps\/APP/, '');
    calls.push({ method: req.method, path, b, auth: req.headers.authorization });
    let out = {};
    const s = /^\/sessions\/([^/]+)/.exec(path)?.[1];
    if (path === '/sessions/new') out = { sessionId: 'S' + ++n };
    else if (path.endsWith('/tracks/new') && b.sessionDescription) out = { sessionDescription: { type: 'answer', sdp: 'answer-' + s }, tracks: b.tracks.map((t) => ({ mid: t.mid, trackName: t.trackName })) };
    else if (path.endsWith('/tracks/new')) out = { requiresImmediateRenegotiation: true, sessionDescription: { type: 'offer', sdp: 'offer-' + s }, tracks: b.tracks.map((t) => ({ mid: 'm' + ++n, sessionId: t.sessionId, trackName: t.trackName })) };
    else if (path.endsWith('/tracks/close')) out = { tracks: b.tracks };
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(out));
  });
});
await new Promise((r) => fake.listen(0, '127.0.0.1', r));

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: {
    GOOGLE_CLIENT_ID: { type: 'plain_text', value: '' },
    REALTIME_APP_ID: { type: 'plain_text', value: 'APP' },
    REALTIME_APP_SECRET: { type: 'plain_text', value: 'secret' },
    REALTIME_API: { type: 'plain_text', value: `http://127.0.0.1:${fake.address().port}/apps/` },
  },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class Phone {
  constructor(code, name, game) {
    Object.assign(this, { code, name, game, token: name.toLowerCase().padEnd(20, 'x'), got: [] });
  }
  async join() {
    const ws = (this.ws = new WebSocket(new URL(`/ws/${this.code}${this.game ? `?game=${this.game}` : ''}`, base.replace('http', 'ws'))));
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      this.got.push(m);
      if (m.t === 'state') this.state = m;
    };
    await new Promise((r, no) => ((ws.onopen = r), (ws.onerror = no)));
    this.send({ t: 'join', name: this.name, token: this.token });
    this.id = (await this.next((m) => m.t === 'hello')).id;
    await this.next((m) => m.t === 'state');
    return this;
  }
  send(m) {
    this.ws.send(JSON.stringify(m));
  }
  async next(fits, ms = 5000) {
    for (const end = Date.now() + ms; Date.now() < end; await wait(20)) {
      const i = this.got.findIndex(fits);
      if (i >= 0) return this.got.splice(0, i + 1).at(-1);
    }
    throw new Error(`${this.name}: nothing came. Last: ${JSON.stringify(this.got.at(-1))?.slice(0, 200)}`);
  }
  // Answers every offer of voices from Cloudflare, as a browser does. Returns the voices it was handed.
  async take(count) {
    const got = {};
    while (Object.keys(got).length < count) {
      const m = await this.next((x) => x.t === 'sfu' && x.k === 'offer');
      Object.assign(got, m.mids);
      this.send({ t: 'sfu', k: 'answer', sdp: 'browser-answer' });
    }
    return got;
  }
}
const sfu = (k) => (m) => m.t === 'sfu' && m.k === k;

try {
  const all = [];
  for (const name of ['An', 'Binh', 'Chi']) all.push(await new Phone('BIGW', name, all.length ? null : 'ma-soi').join());
  const [a, b, c] = all;
  assert.equal(a.state.room.vcap, 24, 'Ma Sói through Cloudflare: the whole room may talk');

  for (const p of all) {
    p.send({ t: 'voice', on: true });
    const plan = await p.next((m) => m.t === 'voice');
    assert.equal(plan.relay, 1, 'the browser is told to go through Cloudflare');
    p.send({ t: 'sfu', k: 'pub', sdp: 'offer-of-' + p.name, mid: '0' });
    const ans = await p.next(sfu('answer'));
    assert.match(ans.sdp, /^answer-S\d+$/);
  }
  assert.ok(calls.every((x) => x.auth === 'Bearer secret'), 'the secret stays in the room');
  assert.equal(calls.filter((x) => x.path === '/sessions/new').length, 3, 'one session each');
  const pub = calls.filter((x) => x.b.sessionDescription?.type === 'offer');
  assert.deepEqual(pub.map((x) => x.b.tracks[0]), [0, 1, 2].map(() => ({ location: 'local', mid: '0', trackName: 'mic' })));

  // Everybody is handed the two others.
  const heard = {};
  for (const p of all) heard[p.name] = await p.take(2);
  for (const p of all) assert.deepEqual(Object.values(heard[p.name]).sort(), all.filter((x) => x !== p).map((x) => x.id).sort(), `${p.name} hears the others`);
  await wait(300);
  assert.equal(calls.filter((x) => x.path.endsWith('/renegotiate')).length >= 3, true, 'every answer goes back to Cloudflare');
  assert.ok(calls.filter((x) => x.path.endsWith('/renegotiate')).every((x) => x.b.sessionDescription.sdp === 'browser-answer'));

  // Chi goes out: the others lose Chi's voice.
  const closes = calls.filter((x) => x.path.endsWith('/tracks/close')).length;
  c.send({ t: 'voice', on: false });
  for (const p of [a, b]) {
    const g = await p.next(sfu('gone'));
    const mid = Object.entries(heard[p.name]).find(([, id]) => id === c.id)[0];
    assert.deepEqual(g.mids, [mid], `${p.name} no longer gets Chi`);
  }
  await wait(200);
  assert.equal(calls.filter((x) => x.path.endsWith('/tracks/close')).length, closes + 2, 'and Cloudflare is told');

  // Chi comes back in: a new session, and the others are handed Chi again.
  c.send({ t: 'voice', on: true });
  await c.next((m) => m.t === 'voice');
  c.send({ t: 'sfu', k: 'pub', sdp: 'again', mid: '0' });
  await c.next(sfu('answer'));
  await c.take(2);
  for (const p of [a, b]) assert.deepEqual(Object.values(await p.take(1)), [c.id]);

  // A browser cannot ask for voices itself, nor go through Cloudflare from outside voice.
  await wait(300); // the last answers reach Cloudflare
  const before = calls.length;
  all.push(await new Phone('BIGW', 'Dung').join());
  all[3].send({ t: 'sfu', k: 'pub', sdp: 'x', mid: '0' });
  await wait(300);
  assert.equal(calls.length, before, 'nothing for someone out of voice');

  // A small room still talks straight.
  const u = await new Phone('SMLU', 'Em', 'xep-mau').join();
  assert.equal(u.state.room.vcap, 12);
  u.send({ t: 'voice', on: true });
  assert.ok(!(await u.next((m) => m.t === 'voice')).relay);
  for (const p of [...all, u]) p.ws.close();
  console.log('OK: voice through Cloudflare in big rooms: one line each, handed only the voices they may hear');
} finally {
  await worker.dispose();
  fake.close();
}
process.exit();
