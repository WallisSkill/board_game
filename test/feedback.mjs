// What players write to the owner (src/feedback.js) in the real runtime: with and without an account, how much one may
// send, and the owner's filters and counts. Only the owner reads it. Run: node test/feedback.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { unstable_startWorker } from 'wrangler';
import { KINDS, MOST } from '../public/feedback-kinds.js';
import { deviceName } from '../public/feedback-admin.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
assert.equal(deviceName(`390×844 @3 · abc · ${IPHONE}`), 'iPhone · Safari · 390×844 @3 · abc');
assert.equal(deviceName('360×740 @2 · abc · Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 Zalo android/1'), 'Android 14 SM-A155F · Zalo · 360×740 @2 · abc');
assert.match(deviceName('1 · a · Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36'), /^Android 10 · Chrome · /);
assert.equal(deviceName(''), '');

const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin;
const raw = (path, body) => fetch(base + path, { method: 'POST', body });
const ask = async (sql) => (await raw('/ask', sql)).json();
const person = (cookie = '') => async (path, body, from = origin) => {
  const r = await fetch(`${base}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { Cookie: cookie, ...(body && { Origin: from, 'Content-Type': 'application/json' }) }, ...(body && { body: JSON.stringify(body) }) });
  const set = r.headers.get('Set-Cookie');
  if (set) cookie = set.split(';')[0];
  return { status: r.status, ...(await r.json()) };
};
const refused = async (who, body, re) => { const x = await who('feedback', body); assert.ok(x.status === 400 && re.test(x.err?.$ || x.err), JSON.stringify([body, x])); };
try {
  assert.equal((await raw('/sql', readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n'))).status, 200);
  const [guest, an, binh, boss] = [person(), person(), person(), person()];
  await an('login', { dev: 'An', name: 'An' });
  await binh('login', { dev: 'Binh', name: 'Bình' });
  await boss('login', { dev: 'admin', name: 'admin' });

  // What is wrong is refused, and from another site everything is.
  await refused(an, { kind: 'spam', text: 'xin chào' }, /chọn loại/);
  await refused(an, { kind: 'bug', text: '  a\n ' }, /Viết thêm/);
  await refused(an, { kind: 'bug', text: 'a'.repeat(MOST + 1) }, /tối đa/);
  await refused(an, { kind: 'bug' }, /Viết thêm/);
  assert.equal((await an('feedback', { kind: 'bug', text: 'xin chào' }, 'https://evil.example')).status, 403);
  assert.equal((await ask('SELECT COUNT(*) AS n FROM feedback'))[0].n, 0);

  // Somebody signed in, and somebody who is not: their address is never kept, only a few letters that tell nothing.
  assert.equal((await an('feedback', { kind: 'bug', game: 'ty-phu', text: ' Bàn bị vỡ\r\nkhi xoay <b>máy</b> \u0007', device: 'x · y · ' + IPHONE })).ok, true);
  assert.equal((await binh('feedback', { kind: 'lag', game: 'ty-phu', text: 'giật hình 100%' })).ok, true);
  assert.equal((await binh('feedback', { kind: 'idea', game: 'toString', text: 'thêm cờ vua' })).ok, true);
  assert.equal((await guest('feedback', { kind: 'bug', text: 'không đăng nhập được' })).ok, true);
  const rows = await ask('SELECT * FROM feedback ORDER BY id');
  assert.equal(rows[0].text, 'Bàn bị vỡ\nkhi xoay <b>máy</b>');
  assert.deepEqual(rows.map((r) => [!!r.user, r.src?.length ?? null, r.game]), [[true, null, 'ty-phu'], [true, null, 'ty-phu'], [true, null, null], [false, 8, null]]);

  // Only the owner reads it; a helper does not.
  for (const who of [guest, an]) for (const body of [null, { id: 1, done: true }]) assert.ok([401, 403].includes((await who('admin/feedback', body)).status));
  await raw('/sql', `UPDATE users SET mod = ${Date.now() + 1e6} WHERE name = 'An'`);
  assert.equal((await an('admin/feedback')).status, 403);
  assert.equal((await an('me')).user.unread, undefined);
  assert.equal((await boss('me')).user.unread, 4);

  const read = (q = '') => boss('admin/feedback?' + q), texts = async (q) => (await read(q)).list.map((x) => x.text.slice(0, 5)), sums = (l) => Object.fromEntries(l.map((r) => [r.of, [r.fresh, r.done]]));
  const all = await read();
  assert.deepEqual(all.list.map((x) => x.name), [null, 'Bình', 'Bình', 'An']);
  assert.ok(all.list[3].k && !JSON.stringify(all).includes(rows[0].user) && !('src' in all.list[0]), 'no account ids on the page');
  assert.deepEqual(sums(all.kinds), { bug: [2, 0], lag: [1, 0], idea: [1, 0] });
  assert.deepEqual(sums(all.games), { 'ty-phu': [2, 0], '-': [2, 0] });
  // Finished with one: the filters, each list counted with the other filters on.
  assert.equal((await boss('admin/feedback', { id: rows[0].id, done: true })).unread, 3);
  assert.deepEqual(await texts('state=new&kind=bug'), ['không']);
  assert.deepEqual(await texts('state=done'), ['Bàn b']);
  assert.deepEqual(await texts('game=ty-phu'), ['giật ', 'Bàn b']);
  assert.deepEqual(await texts('game=-&kind=idea'), ['thêm ']);
  const game = await read('game=ty-phu&kind=bug&state=new');
  assert.equal(game.list.length, 0);
  assert.deepEqual([sums(game.kinds), sums(game.games)], [{ bug: [0, 1], lag: [1, 0] }, { 'ty-phu': [0, 1], '-': [1, 0] }]);
  assert.deepEqual(await texts('q=' + encodeURIComponent('100%')), ['giật ']);
  assert.deepEqual(await texts('q=%25'), ['giật '], 'a % is a %');
  assert.deepEqual(await texts('q=' + encodeURIComponent('Bình')), ['thêm ', 'giật ']);
  assert.deepEqual(await texts('q=' + all.list[3].k.toLowerCase()), ['Bàn b']);
  assert.equal((await read("q=' OR 1=1 --")).list.length, 0);
  assert.equal((await boss('admin/feedback', { id: rows[0].id, done: false })).unread, 4);
  await raw('/sql', `UPDATE feedback SET at = at - 3 * 864e5 WHERE id = ${rows[0].id}`);
  assert.equal((await read('days=1')).list.length, 3);
  assert.equal((await read('days=7')).list.length, 4);

  // So much a day, and page after page.
  let n = 0;
  while ((await guest('feedback', { kind: 'other', text: `lần thứ ${n}` })).ok) assert.ok(++n < 50);
  assert.equal(n, 7, 'eight a day, one was sent before');
  await refused(guest, { kind: 'other', text: 'nữa này' }, /mai gửi tiếp/);
  assert.equal((await an('feedback', { kind: 'other', text: 'vẫn gửi được' })).ok, true, 'the others still can');
  await raw('/sql', `UPDATE feedback SET at = at - 2 * 864e5 WHERE user IS NULL`);
  assert.equal((await guest('feedback', { kind: 'other', text: 'hôm sau' })).ok, true);
  assert.equal((await ask('SELECT COUNT(*) AS n FROM feedback WHERE src IS NOT NULL'))[0].n, 1, 'the letters are wiped after a day');
  await raw('/sql', `INSERT INTO feedback (at, kind, text) SELECT ${Date.now()}, 'other', 'dài ' || value FROM json_each('[${Array.from({ length: 60 }, (_, i) => i)}]')`);
  const total = (await ask('SELECT COUNT(*) AS n FROM feedback'))[0].n, ids = [];
  for (let before = 0, more = true; more; ) { const x = await read('before=' + before); ids.push(...x.list.map((y) => y.id)); before = ids.at(-1); more = x.more; assert.equal(sums(x.kinds).bug[0], 2, 'the counts are of all pages'); }
  assert.ok(ids.length === total && new Set(ids).size === total);
  assert.deepEqual(KINDS.filter((k) => !/^[a-z]+$/.test(k)), []);
  console.log('OK: anybody can write to the owner, so much a day; only the owner reads it, by kind, game, time and words');
} finally {
  await worker.dispose();
}
process.exit();
