// VIP in the real runtime (workerd with a local database), payOS played by test/room-worker.js: an order is paid only
// when payOS signed it or says so itself, never twice, the days add up, the owner can give it (for good, too) and take it
// away, and what only VIP wears comes off once it is over. Run: node test/vip.mjs
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { unstable_startWorker } from 'wrangler';
import { CAP, WIN } from '../public/quests.js';
import { MONTH, CAPS, PLANS, FOREVER, VIP_ITEMS, capOf, priceOf, saving } from '../public/vip.js';
import { item } from '../public/cosmetics.js';
import { post as chatPost } from '../src/chat.js';
import { signed } from '../src/vip.js';

/* ---------- The rules by themselves ---------- */
const PRICE = priceOf('vip', 1), DAYS = MONTH, VIP_CAP = CAPS.vip;
assert.ok(CAPS.svip > VIP_CAP && VIP_CAP > CAP && capOf({ vip: Date.now() + 1000 }) === VIP_CAP && capOf({ vip: Date.now() - 1 }) === CAP && capOf({}) === CAP);
assert.equal(capOf({ vip: Date.now() + 1000, svip: Date.now() + 1000 }), CAPS.svip);
for (const tier of ['vip', 'svip']) PLANS[tier].reduce((last, [m, p]) => { assert.ok(p / m < last, `${tier} ${m}: the longer, the cheaper a month`); return p / m; }, Infinity);
assert.ok(saving('vip', 12) >= 15 && saving('svip', 12) >= 15 && saving('vip', 1) === 0);
assert.equal(priceOf('vip', 2), null);
for (const id of Object.keys(VIP_ITEMS)) { const x = item(id); assert.ok(x.vip && x.name && !x.price && x.slot === id.split(':')[0], id); }
assert.equal(item('frame:vip:x'), null);
// payOS's own example: the fields by name, nothing URL-encoded, null as nothing.
assert.equal(signed({ orderCode: 123, amount: 3000, description: 'VQRIO123', z: null, a: [{ y: 1, b: 2 }] }), 'a=[{"b":2,"y":1}]&amount=3000&description=VQRIO123&orderCode=123&z=');
const S = { players: [] }, E = {};
chatPost(S, E, { id: 'a', name: 'An', vip: 1 }, 'chào', []);
chatPost(S, E, { id: 'b', name: 'Bình', vip: 0 }, 'chào', []);
assert.deepEqual(S.chat.map((l) => l.vip), [1, undefined], 'a VIP name is golden in the chat, nobody else’s');

const KEY = 'test-checksum-key';
const worker = await unstable_startWorker({
  config: 'wrangler.jsonc',
  entrypoint: 'test/room-worker.js',
  bindings: { DEV_LOGIN: { type: 'plain_text', value: '1' }, PAYOS_CLIENT_ID: { type: 'plain_text', value: 'id' }, PAYOS_API_KEY: { type: 'plain_text', value: 'key' }, PAYOS_CHECKSUM_KEY: { type: 'plain_text', value: KEY } },
  dev: { server: { port: 0 }, inspector: false, persist: false, watch: false, logLevel: 'error' },
});
const base = (await worker.url).href.replace(/\/$/, ''), origin = new URL(base).origin;
const post = async (path, body) => fetch(base + path, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
const ask = async (sql) => (await post('/ask', sql)).json();
const payos = (x) => (x ? post('/payos', x) : fetch(base + '/payos')).then((r) => r.json());
const hmac = (text) => createHmac('sha256', KEY).update(text).digest('hex');
const DAY = 864e5;

class Player {
  constructor(name) { this.name = name; }
  async api(path, body) {
    const res = await fetch(`${base}/api/${path}`, { method: body ? 'POST' : 'GET', headers: { Cookie: this.cookie || '', ...(body && { Origin: origin, 'Content-Type': 'application/json' }) }, ...(body && { body: JSON.stringify(body) }) });
    const set = res.headers.get('Set-Cookie');
    if (set) this.cookie = set.split(';')[0];
    this.status = res.status;
    return res.json();
  }
  async login() {
    await this.api('login', { dev: this.name, name: this.name });
    this.uid = (await ask(`SELECT id FROM users WHERE name = '${this.name}'`))[0].id;
    return this;
  }
  vip = async () => (await ask(`SELECT vip FROM users WHERE id = '${this.uid}'`))[0].vip;
  svip = async () => (await ask(`SELECT svip FROM users WHERE id = '${this.uid}'`))[0].svip;
}
const says = (x) => x.err?.$ || x.err || '';
async function errs(p, path, body, re) {
  const x = await p.api(path, body);
  assert.ok(re.test(says(x)), `${path} ${JSON.stringify(body)}: ${JSON.stringify(x)}`);
}
// What payOS sends when an order is paid. sig: false for a forged one.
function paid(code, { amount = PRICE, sig = true, ok = '00' } = {}) {
  const data = { orderCode: code, amount, description: `VIP ${code % 1e5}`, accountNumber: '12345678', reference: 'FT' + code, transactionDateTime: '2026-12-16 10:00:00', currency: 'VND', paymentLinkId: 'abc', code: ok, desc: 'success', counterAccountBankId: '', counterAccountBankName: '', counterAccountName: null, counterAccountNumber: null, virtualAccountName: '', virtualAccountNumber: '' };
  return { code: ok, desc: 'success', success: ok === '00', data, signature: sig ? hmac(signed(data)) : hmac('something else') };
}
const hook = async (body) => (await fetch(base + '/api/vip/payos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).status;
const near = (got, want, what) => assert.ok(Math.abs(got - want) < 60e3, `${what}: ${new Date(got).toISOString()} not ${new Date(want).toISOString()}`);

try {
  const sql = readdirSync('migrations').sort().map((f) => readFileSync('migrations/' + f, 'utf8')).join('\n');
  assert.equal((await post('/sql', sql)).status, 200);
  const guest = new Player('Guest');
  for (const [path, body] of [['vip/buy', {}], ['vip/check', { code: 1 }], ['admin/vip']]) { await guest.api(path, body); assert.equal(guest.status, 401, path); }
  const [a, b, c] = await Promise.all(['An', 'Binh', 'Chi'].map((n) => new Player(n).login()));
  const me = await a.api('me');
  assert.deepEqual(me.vip, { plans: PLANS });
  assert.equal(me.user.vip, 0);
  await errs(a, 'wear', { slot: 'frame', item: 'frame:vip' }, /chỉ dành cho người có VIP/);
  await errs(a, 'buy', { item: 'frame:vip' }, /không bán/);

  /* ---------- Buying ---------- */
  const one = await a.api('vip/buy', {});
  assert.match(one.url, /^https:\/\/pay\.payos\.vn\//);
  const [row] = await ask(`SELECT * FROM vip_orders WHERE code = ${one.code}`);
  assert.deepEqual([row.user, row.amount, row.days, row.state], [a.uid, PRICE, DAYS, 'wait']);
  const { body: sent } = (await payos()).calls.at(-1);
  assert.ok(sent.description.length <= 9, 'payOS takes 9 characters for banks not linked to it');
  assert.match(sent.returnUrl, new RegExp(`^https?://[^/]+/\\?vip=${one.code}$`), 'back to this site (wrangler dev shows it under the real name)');
  assert.equal(sent.signature, hmac(`amount=${PRICE}&cancelUrl=${sent.cancelUrl}&description=${sent.description}&orderCode=${one.code}&returnUrl=${sent.returnUrl}`));
  assert.ok(sent.expiredAt > Date.now() / 1000 && sent.expiredAt < Date.now() / 1000 + 3600, 'in seconds');
  assert.equal((await a.api('vip/buy', {})).code, one.code, 'pressed twice: the same order');
  assert.equal((await ask(`SELECT COUNT(*) AS n FROM vip_orders`))[0].n, 1);

  /* ---------- payOS says so ---------- */
  await payos({ clear: true });
  assert.equal(await hook(paid(one.code, { sig: false })), 200);
  assert.equal(await a.vip(), 0, 'forged, and payOS knows of no payment');
  assert.deepEqual((await payos()).calls.map((x) => x.path), [`/v2/payment-requests/${one.code}`], 'payOS was asked instead');
  assert.equal(await hook(paid(one.code, { amount: 2000 })), 200);
  assert.equal(await hook(paid(one.code, { ok: '01' })), 200);
  assert.equal(await a.vip(), 0, 'too little, or not paid');
  assert.equal(await hook({ ...paid(123), data: { ...paid(123).data, description: 'VQRIO123' } }), 200, 'payOS tries the address');
  assert.equal(await hook({ nope: 1 }), 400);
  assert.equal((await fetch(base + '/api/vip/payos', { method: 'POST', body: 'x' })).status, 400);
  assert.equal(await hook(paid(one.code)), 200);
  const t1 = Date.now() + DAYS * DAY;
  near(await a.vip(), t1, 'a month');
  assert.deepEqual(Object.values((await ask(`SELECT state, via, ref FROM vip_orders WHERE code = ${one.code}`))[0]), ['paid', 'payos', 'FT' + one.code]);
  const was = await a.vip();
  assert.equal(await hook(paid(one.code)), 200);
  assert.equal(await a.vip(), was, 'sent again: nothing more');

  // The next month adds on to the first, however many times and ways it is said at once.
  const two = await a.api('vip/buy', {});
  assert.notEqual(two.code, one.code);
  await payos({ code: two.code, status: 'PAID', amountPaid: PRICE });
  await Promise.all([hook(paid(two.code)), hook(paid(two.code)), a.api('vip/check', { code: two.code }), hook(paid(two.code, { sig: false }))]);
  assert.equal(await a.vip(), was + DAYS * DAY, 'once');

  // Back from the payment page before the webhook: payOS is asked.
  await ask(`UPDATE vip_orders SET at = at - 3600000`);
  const three = await a.api('vip/buy', {});
  assert.deepEqual(await a.api('vip/check', { code: three.code }), { state: 'wait', vip: was + DAYS * DAY, svip: 0 });
  await errs(b, 'vip/check', { code: three.code }, /Không tìm thấy đơn/);
  await payos({ code: three.code, status: 'PAID', amountPaid: PRICE });
  assert.deepEqual(await a.api('vip/check', { code: three.code }), { state: 'paid', vip: was + 2 * DAYS * DAY, svip: 0 });
  await ask(`UPDATE vip_orders SET at = at - 3600000`);
  const four = await a.api('vip/buy', {});
  await payos({ code: four.code, status: 'CANCELLED' });
  assert.equal((await a.api('vip/check', { code: four.code })).state, 'cancel');
  await payos({ down: true });
  await ask(`UPDATE vip_orders SET at = at - 3600000`);
  await errs(a, 'vip/buy', {}, /Cổng thanh toán đang bận/);
  await payos({ down: false });
  await ask(`UPDATE vip_orders SET at = at - 3600000`);
  for (let i = 0; i < 9; i++) await ask(`INSERT INTO vip_orders (code, user, amount, days, at) VALUES (${i + 1}, '${b.uid}', ${PRICE}, ${DAYS}, ${Date.now()})`);
  assert.match((await b.api('vip/buy', {})).url, /^https:/, 'the tenth of the day');
  await ask(`UPDATE vip_orders SET link = NULL WHERE user = '${b.uid}'`);
  await errs(b, 'vip/buy', {}, /nhiều đơn quá/);

  /* ---------- What it brings ---------- */
  let bag = await a.api('bag');
  assert.equal(bag.cap, VIP_CAP);
  assert.ok(bag.owned.includes('frame:vip') && bag.owned.includes('badge:vip'));
  await a.api('wear', { slot: 'frame', item: 'frame:vip' });
  assert.deepEqual((await a.api('wear', { slot: 'badge', item: 'badge:vip' })).wear, { frame: 'frame:vip', badge: 'badge:vip' });
  assert.ok(!(await b.api('bag')).owned.includes('frame:vip'));
  const games = (p) => Array.from({ length: 12 }, (_, i) => ({ match: `${p.name}-${i}`, game: 'coup', at: Date.now(), all: [p.uid, 'mate' + i], list: [{ uid: p.uid, won: 1, did: {} }] }));
  for (const g of [...games(a), ...games(b)]) await post('/pay', g);
  const earned = Object.fromEntries((await ask('SELECT user, SUM(coins) AS n FROM pays GROUP BY user')).map((r) => [r.user, r.n]));
  assert.deepEqual([earned[a.uid], earned[b.uid]], [Math.min(VIP_CAP, 12 * WIN), CAP], 'VIP: a higher limit for the day');

  // It runs out: the frame and the badge come off.
  await ask(`UPDATE users SET vip = ${Date.now() - 1000} WHERE id = '${a.uid}'`);
  assert.deepEqual((await a.api('me')).user.wear, {});
  bag = await a.api('bag');
  assert.ok(bag.cap === CAP && !bag.owned.includes('frame:vip'));
  await errs(a, 'wear', { slot: 'frame', item: 'frame:vip' }, /chỉ dành cho người có VIP/);
  // Paid again after that: from now, not from when it ran out.
  await ask(`UPDATE vip_orders SET at = at - 3600000`);
  const five = await a.api('vip/buy', {});
  await hook(paid(five.code));
  near(await a.vip(), Date.now() + DAYS * DAY, 'from now');

  /* ---------- The owner's page ---------- */
  for (const body of [undefined, { k: 'AAAAAAA', days: 30 }, { code: five.code }]) { await a.api('admin/vip', body); assert.equal(a.status, 403); }
  const boss = await new Player('admin').login();
  assert.equal(await boss.vip(), FOREVER, 'the owner is VIP for good');
  assert.equal((await boss.api('me')).user.vip, FOREVER);
  const people = (await boss.api('admin/coins?q=')).list, k = (p) => people.find((x) => x.name === p.name).k;
  assert.ok(people.find((x) => x.name === 'An').vip > Date.now());
  let list = await boss.api('admin/vip');
  assert.ok(list.list.length >= 6 && list.now >= 2 && list.paid === 4 && list.money === 4 * PRICE, JSON.stringify({ ...list, list: list.list.length }));
  assert.deepEqual((await boss.api('admin/vip?q=' + five.code)).list.map((o) => [o.code, o.name, o.state, o.via]), [[five.code, 'An', 'paid', 'payos']]);
  assert.ok((await boss.api('admin/vip?q=binh')).list.every((o) => o.name === 'Binh'));

  assert.equal((await boss.api('admin/vip', { k: k(c), days: 7 })).name, 'Chi');
  near(await c.vip(), Date.now() + 7 * DAY, 'seven days');
  assert.equal((await boss.api('admin/vip', { k: k(b), days: 'forever' })).vip, FOREVER);
  for (const days of [5, -30, '30', null, 1e9]) await errs(boss, 'admin/vip', { k: k(b), days }, /Có lỗi/);
  await errs(boss, 'admin/vip', { k: 'ZZZZZZZ', days: 30 }, /Không tìm thấy người chơi/);
  // A payment on top of VIP for good leaves it so.
  await ask(`UPDATE vip_orders SET at = at - 864000000 WHERE user = '${b.uid}'`);
  const six = await b.api('vip/buy', {});
  await hook(paid(six.code));
  assert.equal(await b.vip(), FOREVER);
  await b.api('wear', { slot: 'frame', item: 'frame:vip' });
  assert.equal((await boss.api('admin/vip', { k: k(b), days: 0 })).vip, 0, 'taken away');
  assert.equal(await b.vip(), 0);
  assert.deepEqual((await ask(`SELECT wear FROM users WHERE id = '${b.uid}'`))[0].wear, '{}');

  // An order paid where payOS did not say so.
  const seven = await c.api('vip/buy', {});
  const before = await c.vip();
  assert.equal((await boss.api('admin/vip', { code: seven.code })).state, 'paid');
  assert.equal(await c.vip(), before + DAYS * DAY, 'added on to the seven days');
  await errs(boss, 'admin/vip', { code: seven.code }, /đã thanh toán/);
  await errs(boss, 'admin/vip', { code: 42 }, /Không tìm thấy đơn/);
  assert.equal(await hook(paid(seven.code)), 200);
  assert.equal(await c.vip(), before + DAYS * DAY, 'and payOS saying it later adds nothing');
  list = await boss.api('admin/vip');
  assert.deepEqual(list.list.filter((o) => o.name === 'Chi').map((o) => [o.amount, o.state, o.via]), [[PRICE, 'paid', 'admin'], [0, 'paid', 'admin']]);
  assert.ok(!JSON.stringify(list).includes(a.uid), 'no account ids on the page');


  /* ---------- Several months, and SVIP ---------- */
  const d = await new Player('Dung').login();
  for (const body of [{ tier: 'vip', months: 2 }, { tier: 'gold', months: 1 }, { tier: 'svip', months: 0 }]) await errs(d, 'vip/buy', body, /Có lỗi/);
  const year = await d.api('vip/buy', { tier: 'vip', months: 12 });
  assert.deepEqual(Object.values((await ask(`SELECT amount, days, tier FROM vip_orders WHERE code = ${year.code}`))[0]), [priceOf('vip', 12), 12 * MONTH, 'vip']);
  assert.notEqual((await d.api('vip/buy', { tier: 'vip', months: 1 })).code, year.code, 'another plan: another order');
  await hook(paid(year.code, { amount: priceOf('vip', 1) }));
  assert.equal(await d.vip(), 0, 'paid for one month, not twelve');
  await hook(paid(year.code, { amount: priceOf('vip', 12) }));
  const vipEnd = await d.vip();
  near(vipEnd, Date.now() + 12 * MONTH * DAY, 'a year');
  await ask(`UPDATE vip_orders SET at = at - 3600000`);
  const sv = await d.api('vip/buy', { tier: 'svip', months: 1 }), asked = (await payos()).calls.at(-1).body;
  assert.ok(asked.description.length <= 9 && asked.description.startsWith('SVIP') && asked.amount === priceOf('svip', 1), asked.description);
  await hook(paid(sv.code, { amount: priceOf('svip', 1) }));
  near(await d.svip(), Date.now() + MONTH * DAY, 'a month of SVIP');
  assert.equal(await d.vip(), vipEnd + MONTH * DAY, 'the VIP they had waits meanwhile');
  bag = await d.api('bag');
  assert.equal(bag.cap, CAPS.svip);
  assert.ok(['frame:svip', 'badge:svip', 'fx:svip', 'frame:vip', 'badge:vip'].every((id) => bag.owned.includes(id)), bag.owned.join());
  for (const id of ['frame:svip', 'badge:svip', 'fx:svip']) await d.api('wear', { slot: item(id).slot, item: id });
  assert.deepEqual((await d.api('me')).user.wear, { frame: 'frame:svip', badge: 'badge:svip', fx: 'fx:svip' });
  await errs(c, 'wear', { slot: 'fx', item: 'fx:svip' }, /chỉ dành cho người có SVIP/);
  await errs(c, 'wear', { slot: 'fx', item: 'fx:rong' }, /chưa có món này/, 'SVIP of somebody else does not lend anything');
  await errs(d, 'wear', { slot: 'felt', item: 'felt:hoang-gia' }, /chưa có món này/);
  // SVIP runs out, VIP goes on: what only SVIP wears comes off, the rest stays.
  await ask(`UPDATE users SET svip = ${Date.now() - 1000} WHERE id = '${d.uid}'`);
  assert.deepEqual((await d.api('me')).user.wear, {});
  await d.api('wear', { slot: 'frame', item: 'frame:vip' });
  await errs(d, 'wear', { slot: 'frame', item: 'frame:svip' }, /SVIP/);
  assert.equal((await d.api('bag')).cap, CAPS.vip);

  /* ---------- Never meeting somebody in ranked play ---------- */
  const e = await new Player('Em').login(), codes = Object.fromEntries((await boss.api('admin/coins')).list.map((p) => [p.name, p.k]));
  await errs(e, 'blocks', { k: codes.Dung, on: true }, /quyền lợi của VIP/);
  assert.deepEqual(await e.api('blocks'), { list: [], max: 0 });
  for (const p of [a, b, c]) await d.api('blocks', { k: codes[p.name], on: true });
  await errs(d, 'blocks', { k: codes.Em, on: true }, /tối đa/);
  await errs(d, 'blocks', { k: codes.Dung, on: true }, /tự chặn/);
  await d.api('blocks', { k: codes.An, on: true }); // again: nothing changes
  assert.equal((await d.api('blocks')).list.length, 3);
  const avoid = async (p) => (await fetch(`${base}/avoid?uid=${p.uid}`)).json();
  assert.deepEqual(await avoid(d), [a.uid, b.uid, c.uid].sort());
  assert.deepEqual(await avoid(a), [d.uid], 'both ways');
  assert.deepEqual(await avoid(e), []);
  await d.api('blocks', { k: codes.Binh, on: false });
  assert.deepEqual(await avoid(b), []);
  await ask(`UPDATE users SET vip = ${Date.now() - 1000} WHERE id = '${d.uid}'`);
  assert.deepEqual([await avoid(d), await avoid(a)], [[], []], 'only while VIP lasts');
  assert.equal((await d.api('blocks')).list.length, 2, 'kept for when it comes back');

  /* ---------- Bans and helpers ---------- */
  for (const [path, body] of [['admin/punish'], ['admin/punish', { k: codes.An, kind: 'all', days: 1 }], ['admin/mods'], ['admin/mods', { k: codes.Em, days: 7 }]]) { await e.api(path, body); assert.equal(e.status, 403, path); }
  near((await boss.api('admin/mods', { k: codes.Em, days: 7 })).mod, Date.now() + 7 * DAY, 'a helper for a week');
  for (const days of [0.5, 'forever', 365]) await errs(boss, 'admin/mods', { k: codes.Chi, days }, /Có lỗi/);
  await errs(boss, 'admin/mods', { k: codes.admin, days: 7 }, /mọi quyền/);
  assert.ok((await e.api('me')).user.mod > Date.now());
  assert.equal((await boss.api('admin/mods')).list.map((u) => u.name).join(), 'Em');
  // What a helper may do, and what not.
  await e.api('admin/coins');
  assert.equal(e.status, 200, 'find people');
  for (const [path, body] of [['admin/coins', { k: codes.Em, add: 100 }], ['admin/vip'], ['admin/vip', { code: five.code }], ['admin/mods'], ['admin/mods', { k: codes.Chi, days: 1 }], ['admin/bans']]) { await e.api(path, body); assert.equal(e.status, 403, path); }
  assert.equal((await e.api('admin/vip', { k: codes.Binh, tier: 'svip', days: 7 })).name, 'Binh');
  near(await b.svip(), Date.now() + 7 * DAY, 'a helper gives SVIP');
  await errs(e, 'admin/vip', { k: codes.Binh, days: 'forever' }, /Chỉ chủ trang/);
  await errs(e, 'admin/vip', { k: codes.Em, days: 30 }, /tự cấp/);
  assert.equal((await ask(`SELECT g.name FROM vip_orders o JOIN users g ON g.id = o.giver WHERE o.user = '${b.uid}' AND o.tier = 'svip'`))[0].name, 'Em', 'written down who gave it');
  // Shutting an account: signed out at once, cannot sign in again until it ends.
  assert.equal((await e.api('admin/punish', { k: codes.An, kind: 'all', days: 1, why: 'chửi bới <b>' })).kind, 'all');
  assert.equal((await a.api('me')).user, null);
  const back = await new Player('An').api('login', { dev: 'An', name: 'An' });
  assert.ok(/bị khóa đến/.test(says(back)) && JSON.stringify(back).includes('chửi bới  b'), JSON.stringify(back));
  await errs(e, 'admin/punish', { k: codes.admin, kind: 'all', days: 1 }, /không cấm được chủ trang/);
  await boss.api('admin/mods', { k: codes.Chi, days: 1 });
  await errs(e, 'admin/punish', { k: codes.Chi, kind: 'rank', days: 1 }, /không cấm được/);
  await errs(e, 'admin/punish', { k: codes.Em, kind: 'all', days: 1 }, /tự cấm/);
  await errs(boss, 'admin/punish', { k: codes.admin, kind: 'all', days: 1 }, /tự cấm/);
  for (const body of [{ k: codes.Binh, kind: 'chat', days: 1 }, { k: codes.Binh, kind: 'rank', days: 3 }]) await errs(e, 'admin/punish', body, /Có lỗi/);
  // Out of ranked play only: the queue says why and the page stops looking.
  await e.api('admin/punish', { k: codes.Binh, kind: 'rank', days: 'forever', why: 'bỏ trận' });
  assert.ok((await b.api('me')).user.rankBan.until >= FOREVER);
  const ws = new WebSocket(`${base.replace('http', 'ws')}/ws/rank?game=coup`, { headers: { Cookie: b.cookie } }), got = [];
  ws.onmessage = (m) => got.push(JSON.parse(m.data));
  const closed = await new Promise((ok) => (ws.onclose = ok));
  assert.equal(closed.code, 4006);
  assert.ok(got[0].t === 'err' && /cấm đấu rank vĩnh viễn/.test(got[0].msg.$), JSON.stringify(got));
  const bans = await boss.api('admin/punish');
  assert.deepEqual(bans.list.map((u) => [u.name, !!u.banned, !!u.rank_ban]).sort(), [['An', true, false], ['Binh', false, true]]);
  assert.ok(bans.log.some((x) => x.name === 'An' && x.giver === 'Em' && x.kind === 'all'));
  // Lifted, and the helper's time is over.
  await boss.api('admin/punish', { k: codes.An, kind: 'all', days: 0 });
  await a.login();
  assert.equal((await a.api('me')).user.name, 'An');
  await boss.api('admin/mods', { k: codes.Em, days: 0 });
  await e.api('admin/punish');
  assert.equal(e.status, 403);
  assert.ok(!JSON.stringify(await boss.api('admin/punish')).includes(a.uid), 'no account ids on the page');

  console.log('OK: VIP and SVIP are paid once and only when payOS says so, add up and run out; blocks, bans and helpers do what they may');
} finally {
  await worker.dispose();
}
process.exit();
