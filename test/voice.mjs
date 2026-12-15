// Voice: who may hear whom (it follows the chat, so Ma Sói's night stays the pack's), and the room passing on the
// messages with which two browsers find each other, only between players who are in, and no more than twelve.
// Run: node test/voice.mjs
import assert from 'node:assert/strict';
import { unstable_startWorker } from 'wrangler';
import { plan, passes, MAX } from '../src/voice.js';

/* ---------- Who hears whom ---------- */
{
  const R = {
    wolf: { to: 'wolf', see: ['all', 'wolf'] },
    seer: { to: null, see: ['all'], why: 'night' },
    dead: { to: 'dead', see: ['all', 'dead'] },
    ghost: { to: 'dead', see: ['all', 'dead'] },
    wolf2: { to: 'wolf', see: ['all', 'wolf'] },
  };
  const P = plan({ g: {} }, { chat: (g, id) => R[id] }, Object.keys(R));
  const of = (id) => P.get(id);
  assert.deepEqual(of('wolf').hear, ['wolf2'], 'at night the pack hears the pack');
  assert.deepEqual(of('wolf').tell, ['wolf2']);
  assert.deepEqual(of('seer').tell, [], 'a villager at night speaks to nobody');
  assert.equal(of('seer').why, 'night');
  assert.deepEqual(of('seer').hear, [], 'and hears nobody: the pack and the dead are not theirs');
  assert.deepEqual(of('dead').hear, ['ghost'], 'the dead hear the dead');
  assert.deepEqual(of('dead').tell, ['ghost'], 'and only the dead hear them');
  assert.deepEqual(of('wolf').on, ['seer', 'dead', 'ghost', 'wolf2']);

  const day = plan({ g: null }, {}, ['a', 'b', 'c']); // the lobby, or a game without rules for talking
  assert.deepEqual(day.get('a').hear, ['b', 'c']);
  assert.deepEqual(day.get('a').tell, ['b', 'c']);
  assert.equal(day.get('a').why, null);

  const t = [];
  assert.ok(passes(['a', 'b'], 'a', 'b', '{}', t));
  assert.ok(!passes(['a', 'b'], 'a', 'c', '{}', t), 'not to someone out of voice');
  assert.ok(!passes(['b'], 'a', 'b', '{}', t), 'not from someone out of voice');
  assert.ok(!passes(['a', 'b'], 'a', 'a', '{}', t), 'not to oneself');
  assert.ok(!passes(['a', 'b'], 'a', 'b', 'x'.repeat(20000), t), 'not too big');
  const many = [];
  let n = 0;
  while (passes(['a', 'b'], 'a', 'b', '{}', many, 1000)) n++;
  assert.ok(n > 50 && n < 1000, `not too many (${n})`);
  assert.ok(passes(['a', 'b'], 'a', 'b', '{}', many, 1000 + 11000), 'and again later');
}

/* ---------- In a real room ---------- */
const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  // No accounts: anybody may come in. No Cloudflare either, whatever .dev.vars holds: every room talks straight.
  bindings: { GOOGLE_CLIENT_ID: { type: 'plain_text', value: '' }, REALTIME_APP_ID: { type: 'plain_text', value: '' } },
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
  // Whether something that fits comes within ms.
  async gets(fits, ms = 600) {
    try {
      await this.next(fits, ms);
      return true;
    } catch {
      return false;
    }
  }
}
const voice = (f = () => true) => (m) => m.t === 'voice' && f(m);
const rtc = (m) => m.t === 'rtc';

try {
  const a = await new Phone('VOIC', 'An', 'xep-mau').join(), b = await new Phone('VOIC', 'Binh').join(), c = await new Phone('VOIC', 'Chi').join();
  a.send({ t: 'voice', on: true });
  assert.deepEqual((await a.next(voice())).on, [], 'alone in voice');
  b.send({ t: 'voice', on: true });
  const pa = await a.next(voice((m) => m.on.length));
  assert.deepEqual([pa.on, pa.hear, pa.tell], [[b.id], [b.id], [b.id]]);
  assert.deepEqual((await b.next(voice())).on, [a.id]);
  const st = await c.next((m) => m.t === 'state' && m.room.players.filter((p) => p.v).length === 2);
  assert.ok(!st.room.players.find((p) => p.id === c.id).v, 'everybody sees who is in voice');
  assert.ok(!(await c.gets(voice())), 'whoever is not in is not told whom to hear');

  a.send({ t: 'rtc', to: b.id, d: { sdp: { type: 'offer', sdp: 'x' }, v: 'q' } });
  assert.deepEqual((await b.next(rtc)), { t: 'rtc', from: a.id, d: { sdp: { type: 'offer', sdp: 'x' }, v: 'q' } }, 'passed on as it is, with who sent it');
  a.send({ t: 'rtc', to: c.id, d: {} });
  c.send({ t: 'rtc', to: a.id, d: {} });
  assert.ok(!(await c.gets(rtc)) && !(await a.gets(rtc)), 'nothing to or from someone out of voice');

  // A lost line: the room forgets this browser was in until it says so again, and then tells it again.
  b.ws.close();
  assert.deepEqual((await a.next(voice((m) => !m.on.length))).on, []);
  await b.join();
  b.send({ t: 'voice', on: true });
  assert.deepEqual((await b.next(voice())).on, [a.id], 'told again after coming back');
  await a.next(voice((m) => m.on.length));
  b.send({ t: 'voice', on: false });
  await a.next(voice((m) => !m.on.length));
  b.send({ t: 'voice', on: true });
  assert.deepEqual((await b.next(voice())).on, [a.id], 'told again when coming back in, though nothing changed');

  // No more than twelve.
  const all = [await new Phone('VOIF', 'P0', 'ma-soi').join()];
  for (let i = 1; i <= MAX; i++) all.push(await new Phone('VOIF', 'P' + i).join());
  for (const p of all.slice(0, MAX)) p.send({ t: 'voice', on: true }), await p.next(voice());
  const last = all.at(-1);
  last.send({ t: 'voice', on: true });
  const no = await last.next(voice());
  assert.ok(no.full && no.msg, 'the thirteenth is told the voice is full');
  await wait(300);
  assert.equal(all[0].state.room.players.filter((p) => p.v).length, MAX);
  all[0].send({ t: 'voice', on: false });
  await all[1].next(voice((m) => m.on.length === MAX - 2));
  last.send({ t: 'voice', on: true });
  assert.ok(!(await last.next(voice())).full, 'and comes in once there is room');
  for (const p of [a, b, c, ...all]) p.ws.close();
  console.log('OK: voice: who hears whom, signals only between those in, twelve at most');
} finally {
  await worker.dispose();
}
process.exit();
