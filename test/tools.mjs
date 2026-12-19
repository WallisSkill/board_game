// The owner's tools (src/tools.js) in the real runtime: only the owner, everything given can be taken again, nothing that
// does not exist is given, and what is set by hand works on like the real thing. Run: node test/tools.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { unstable_startWorker } from 'wrangler';
import { SALE, RANKED } from '../public/cosmetics.js';
import { dayOf } from '../public/quests.js';

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc', entrypoint: 'test/room-worker.js', bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const sql = async (body) => { const r = await fetch(`${base}/sql`, { method: 'POST', body }); assert.equal(r.status, 200, body.slice(0, 80)); };
class Player {
  constructor(name) { this.name = name; }
  async api(path, body) {
    const r = await fetch(`${base}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { Cookie: this.cookie || '', ...(body && { Origin: origin, 'Content-Type': 'application/json' }) }, ...(body && { body: JSON.stringify(body) }) });
    const set = r.headers.get('Set-Cookie');
    if (set) this.cookie = set.split(';')[0];
    this.status = r.status;
    return r.json();
  }
  async login() { await this.api('login', { dev: this.name, name: this.name }); this.k = (await this.api('friends')).code; return this; }
}
const text = (x) => x.err?.$ || x.err || '';
try {
  await sql(readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n'));
  const [boss, an, binh, guest] = [await new Player('admin').login(), await new Player('An').login(), await new Player('Binh').login(), new Player('Guest')];
  const tool = (body, p = an) => boss.api('admin/tools', { k: p.k, ...body }), bad = async (body, why) => { const x = await tool(body); assert.equal(boss.status, 400, JSON.stringify(body)); assert.match(text(x), why); };

  // Nobody else, not even a helper of the owner.
  await boss.api('admin/mods', { k: binh.k, days: 1 });
  for (const [p, status] of [[guest, 401], [an, 403], [binh, 403]]) for (const body of [undefined, { k: binh.k, do: 'give', items: [SALE[0]] }]) { await p.api('admin/tools' + (body ? '' : '?k=' + an.k), body); assert.equal(p.status, status); }

  // Who is who; nobody named is the owner.
  assert.equal((await boss.api('admin/tools')).name, 'admin');
  let x = await boss.api('admin/tools?k=' + an.k);
  assert.deepEqual([x.name, x.k, x.owned, x.wear, x.ratings, x.seat, x.log, x.streak.n], ['An', an.k, [], {}, [], null, [], 0]);
  assert.ok(!('id' in x));
  await boss.api('admin/tools?k=ZZZZZZZ');
  assert.equal(boss.status, 400);

  // Things to wear: given, theirs to put on, put on for them, and taken with what they had on.
  const back = SALE.find((i) => i.startsWith('back:coup:')), frame = SALE.find((i) => i.startsWith('frame:')), hi = SALE.find((i) => i.startsWith('hi:'));
  x = await tool({ do: 'give', items: [back, frame, frame, 'title:s1:coup:1', 'fx:bay-nen', RANKED.at(-1).id] });
  assert.equal(x.owned.length, 5);
  await tool({ do: 'give', items: [back] });
  assert.equal((await an.api('bag')).owned.filter((i) => i === back).length, 1, 'once is enough');
  assert.equal((await an.api('wear', { slot: 'frame', item: frame })).wear.frame, frame, 'theirs to wear');
  assert.equal((await tool({ do: 'wear', item: back })).wear['back:coup'], back);
  await bad({ do: 'wear', item: hi }, /chưa có món/);
  x = await tool({ do: 'take', items: [back, hi] });
  assert.deepEqual([x.owned.includes(back), x.wear], [false, { frame }], 'off with it, and the rest stays');
  assert.deepEqual((await tool({ do: 'wear', slot: 'frame', item: null })).wear, {});
  x = await tool({ do: 'give', items: SALE });
  assert.ok(SALE.every((i) => x.owned.includes(i)), 'the whole shop at once');
  assert.equal((await tool({ do: 'take', items: x.owned })).owned.length, 0);
  for (const items of [[], null, 'frame:vip', ['frame:vip'], ['frame:nope'], [frame, 'x'], [{}], [1], ['title:s1:coup:9'], Array(1001).fill(0).map((_, i) => 'a' + i)]) await bad({ do: 'give', items }, /không trao hay thu được/);

  // A streak up to yesterday: alive today, and not in yet.
  x = await tool({ do: 'streak', n: 6, ice: true });
  assert.deepEqual([x.streak.n, x.streak.today, x.streak.ice], [6, false, 1]);
  x = await tool({ do: 'streak', n: 0, ice: false });
  assert.deepEqual([x.streak.n, x.streak.ice], [0, 0]);
  for (const n of [-1, 1000, 1.5, '5', null]) await bad({ do: 'streak', n }, /số nguyên/);

  // A rating, its rank effects, and back to nothing.
  x = await tool({ do: 'elo', ladder: 'solo-coup', elo: 1450 });
  assert.deepEqual(x.ratings, [{ game: 'solo-coup', elo: 1450, games: 0, peak: 1450 }]);
  assert.ok((await an.api('bag')).owned.includes('fx:hang-kim-cuong') && !(await an.api('bag')).owned.includes('fx:hang-cao-thu'));
  assert.deepEqual((await tool({ do: 'elo', ladder: 'solo-coup', elo: null })).ratings, [], 'never played there');
  await sql(`INSERT INTO ratings (user, game, elo, games, wins, peak) SELECT id, 'coup', 1300, 7, 4, 1310 FROM users WHERE name = 'An';`);
  assert.deepEqual((await tool({ do: 'elo', ladder: 'coup', elo: null })).ratings, [{ game: 'coup', elo: 1000, games: 7, peak: null }], 'the matches stay');
  for (const elo of [99, 4001, '1000', undefined]) await bad({ do: 'elo', ladder: 'coup', elo }, /số nguyên/);
  for (const ladder of ['nope', '', null, '__proto__']) await bad({ do: 'elo', ladder, elo: 1000 }, /Có lỗi/);

  // Today starts again, yesterday stays.
  const day = dayOf(Date.now());
  await sql(`INSERT INTO pays SELECT id, ${day}, 'm1', 'coup', 1, 20, 0, '', '{}' FROM users WHERE name = 'An'; INSERT INTO pays SELECT id, ${day - 1}, 'm0', 'coup', 1, 20, 0, '', '{}' FROM users WHERE name = 'An';`);
  assert.deepEqual([(x = await boss.api('admin/tools?k=' + an.k)).day.games, x.day.coins], [1, 20]);
  assert.equal((await tool({ do: 'day' })).day.games, 0);

  // Out of a room; the others stay.
  await bad({ do: 'leave' }, /không ở trong phòng/);
  const sit = async (p, game) => { const ws = new WebSocket(`${base.replace('http', 'ws')}/ws/ABCD${game ? '?game=' + game : ''}`, { headers: { Cookie: p.cookie } }); await new Promise((ok) => { ws.onopen = ok; }); ws.send(JSON.stringify({ t: 'join', token: (p.name.toLowerCase() + 'x'.repeat(20)).slice(0, 20) })); await wait(500); return ws; };
  const s1 = await sit(an, 'coup'), s2 = await sit(binh);
  assert.deepEqual((({ code, game }) => [code, game])((await boss.api('admin/tools?k=' + an.k)).seat), ['ABCD', 'coup']);
  assert.equal((await tool({ do: 'leave' })).seat, null);
  assert.equal((await boss.api('admin/tools?k=' + binh.k)).seat?.code, 'ABCD', 'the room goes on without its host');
  s1.close(); s2.close();

  await bad({ do: 'nothing' }, /Có lỗi/);
  x = await boss.api('admin/tools?k=' + an.k);
  assert.deepEqual([x.log[0].what, x.log[0].detail, x.log.length], ['leave', 'ABCD', 12], 'written down');
  assert.ok(!x.log.some((l) => l.what === 'nothing'));
  console.log('OK: the owner gives, takes and resets; nobody else does');
} finally {
  await worker.dispose();
}
process.exit();
