// VIP, paid with real money through payOS (a VietQR gateway): the player scans the QR of their bank, payOS tells us.
// What VIP brings is in public/vip.js; nothing of it changes a game or a rating.
//
// The keys of the payment channel on my.payos.vn are secrets of the Worker, never in the code:
//   npx wrangler secret put PAYOS_CLIENT_ID      npx wrangler secret put PAYOS_API_KEY
//   npx wrangler secret put PAYOS_CHECKSUM_KEY
// and in the channel, the webhook address https://<site>/api/vip/payos. Without the three keys nothing is offered.
//
// Whether an order is paid is decided two ways, and either is enough: a webhook signed with the checksum key, or payOS
// itself asked with our keys (after the player comes back from paying, or when a webhook's signature does not match).
// Paying the same order twice over, by both ways at once or a webhook sent again, adds its days only once.
import { m as say } from '../public/i18n.js';
import { PRICE, DAYS, VIP_ITEMS, FOREVER } from '../public/vip.js';

const API = 'https://api-merchant.payos.vn';
const PER_DAY = 10; // orders somebody may open in a day
const REUSE = 10 * 60e3; // an order not yet paid is offered again for this long
const OPEN = 30 * 60; // seconds a payment page stays open
const GIVE = [7, 30, 90, 365]; // days the owner may give, or for good

const no = (msg) => {
  throw Object.assign(new Error(String(msg)), { msg });
};
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export async function hmac(key, text) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text)));
}
function same(a, b) {
  a = String(a);
  b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return !d;
}
// What payOS signs of a webhook: every field of data by name, key=value joined with &. Nothing counts as empty.
const sorted = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : Array.isArray(x) ? x.map(sorted) : x);
export function signed(data) {
  return Object.keys(data).sort().filter((k) => data[k] !== undefined).map((k) => {
    const v = data[k];
    return `${k}=${v === null || v === 'null' || v === 'undefined' ? '' : typeof v === 'object' ? JSON.stringify(sorted(v)) : v}`;
  }).join('&');
}

export const onSale = (env) => !!(env.PAYOS_CLIENT_ID && env.PAYOS_API_KEY && env.PAYOS_CHECKSUM_KEY);

// One request to payOS; its data, or null when it said no. The tests answer in its place (env.PAYOS_STUB).
async function payos(env, method, path, body) {
  if (typeof env.PAYOS_STUB === 'function') return env.PAYOS_STUB(method, path, body);
  try {
    const res = await fetch(API + path, { method, headers: { 'x-client-id': env.PAYOS_CLIENT_ID, 'x-api-key': env.PAYOS_API_KEY, 'Content-Type': 'application/json' }, ...(body && { body: JSON.stringify(body) }) });
    const x = await res.json().catch(() => null);
    if (x?.code === '00' && x.data) return x.data;
    console.error('payOS', method, path.replace(/\d+$/, '…'), res.status, x?.code, x?.desc);
  } catch (e) {
    console.error('payOS', e.message);
  }
  return null;
}

/* ---------- Buying ---------- */
// POST /api/vip/buy: a payment page for a month of VIP, { url, code }. origin: the site, for coming back to it.
export async function buyVip(env, user, origin, now = Date.now()) {
  if (!onSale(env)) no(say('Gói VIP chưa mở bán.'));
  const { results: mine } = await env.DB.prepare('SELECT code, link, at, state FROM vip_orders WHERE user = ? AND at > ? ORDER BY at DESC').bind(user.id, now - 864e5).all();
  const open = mine.find((o) => o.state === 'wait' && o.link && now - o.at < REUSE);
  if (open) return { url: open.link, code: open.code };
  if (mine.length >= PER_DAY) no(say('Hôm nay bạn đã tạo nhiều đơn quá, mai thử lại nhé.'));
    const code = await newOrder(env, user.id, PRICE, DAYS, now);
  // payOS adds its own words to these addresses (?code=00&status=PAID…); ours is vip.
  const back = `${origin}/?vip=${code}`, ask = { orderCode: code, amount: PRICE, description: `VIP ${code % 1e5}`, cancelUrl: back, returnUrl: back };
  const signature = await hmac(env.PAYOS_CHECKSUM_KEY, `amount=${ask.amount}&cancelUrl=${ask.cancelUrl}&description=${ask.description}&orderCode=${ask.orderCode}&returnUrl=${ask.returnUrl}`);
  const x = await payos(env, 'POST', '/v2/payment-requests', { ...ask, expiredAt: Math.floor(now / 1000) + OPEN, signature });
  if (!/^https:\/\//.test(x?.checkoutUrl || '')) {
    await env.DB.prepare("UPDATE vip_orders SET state = 'cancel' WHERE code = ?").bind(code).run();
    no(say('Cổng thanh toán đang bận, thử lại sau ít phút nhé.'));
  }
  await env.DB.prepare('UPDATE vip_orders SET link = ? WHERE code = ?').bind(x.checkoutUrl, code).run();
  return { url: x.checkoutUrl, code };
}

// A new order, 'wait': its number, which nobody else has (the second it was made, and three digits of chance).
async function newOrder(env, uid, amount, days, now) {
  for (let i = 0; i < 5; i++) {
    const c = Math.floor(now / 1000) * 1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 1000;
    const done = await env.DB.prepare('INSERT INTO vip_orders (code, user, amount, days, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (code) DO NOTHING').bind(c, uid, amount, days, now).run();
    if (done.meta.changes) return c;
  }
  no(say('Có lỗi xảy ra.'));
}
// The order is paid: its days are added, from the end of the VIP somebody has or from now (VIP for good stays so).
// True if this did it.
export async function settle(env, code, via, ref = null, now = Date.now()) {
  const [up] = await env.DB.batch([
    env.DB.prepare("UPDATE users SET vip = MIN(?3, MAX(vip, ?1) + (SELECT days FROM vip_orders WHERE code = ?2) * 86400000) WHERE id = (SELECT user FROM vip_orders WHERE code = ?2 AND state <> 'paid')").bind(now, code, FOREVER),
    env.DB.prepare("UPDATE vip_orders SET state = 'paid', paid = ?1, via = ?3, ref = ?4, until = (SELECT vip FROM users WHERE id = vip_orders.user) WHERE code = ?2 AND state <> 'paid'").bind(now, code, via, ref == null ? null : String(ref).slice(0, 40)),
  ]);
  return up.meta.changes > 0;
}
// Asks payOS how an order stands, and does what it says.
async function ask(env, order) {
  const x = await payos(env, 'GET', `/v2/payment-requests/${order.code}`);
  if (x?.status === 'PAID' && +x.amountPaid >= order.amount) return settle(env, order.code, 'payos', x.transactions?.[0]?.reference);
  if (/^(CANCELLED|EXPIRED)$/.test(x?.status) && order.state === 'wait') await env.DB.prepare("UPDATE vip_orders SET state = 'cancel' WHERE code = ? AND state = 'wait'").bind(order.code).run();
  return false;
}
const orderOf = (env, code) => (Number.isSafeInteger(code) ? env.DB.prepare('SELECT code, user, amount, state FROM vip_orders WHERE code = ?').bind(code).first() : null);

// POST /api/vip/payos: payOS says an order is paid. Always answered 200 once read, or payOS would send it again for
// ever; that includes its test when the address is first given, whose order is none of ours.
export async function hook(req, env) {
  const body = await req.json().catch(() => null), d = body?.data;
  if (!d || typeof d !== 'object' || Array.isArray(d) || typeof body.signature !== 'string') return Response.json({ ok: false }, { status: 400 });
  const order = await orderOf(env, Number(d.orderCode));
  if (!order || order.state === 'paid') return Response.json({ ok: true }); // payOS's test comes here, keys or not
  if (!onSale(env)) return Response.json({ ok: false }, { status: 503 });
  const good = same(await hmac(env.PAYOS_CHECKSUM_KEY, signed(d)), body.signature.toLowerCase());
  if (good && body.code === '00' && d.code === '00' && +d.amount >= order.amount) await settle(env, order.code, 'payos', d.reference);
  else if (!good) await ask(env, order); // not from payOS, or signed some other way: payOS itself will say
  return Response.json({ ok: true });
}

// POST /api/vip/check { code }: back from the payment page. How the order stands, and until when VIP lasts.
export async function check(env, user, code) {
  const order = await orderOf(env, Number(code));
  if (!order || order.user !== user.id) no(say('Không tìm thấy đơn này.'));
  if (order.state !== 'paid') await ask(env, order);
  const [o, u] = await env.DB.batch([
    env.DB.prepare('SELECT state FROM vip_orders WHERE code = ?').bind(order.code),
    env.DB.prepare('SELECT vip FROM users WHERE id = ?').bind(user.id),
  ]);
  return { state: o.results[0].state, vip: u.results[0].vip };
}

/* ---------- When it runs out ---------- */
// What only VIP may wear comes off. uid: only theirs; otherwise everybody's whose VIP is over.
export function offVip(env, now = Date.now(), uid = null) {
  return env.DB.batch(Object.keys(VIP_ITEMS).map((id) => {
    const slot = id.slice(0, id.indexOf(':'));
    return env.DB.prepare(`UPDATE users SET wear = json_remove(wear, '$.${slot}') WHERE vip <= ?1 AND wear LIKE ?2 AND json_extract(wear, '$.${slot}') = ?3 AND (?4 IS NULL OR id = ?4)`).bind(now, `%"${id}"%`, id, uid);
  }));
}

/* ---------- The owner's page ---------- */
// GET /api/admin/vip?q=: the latest orders, of somebody by name or code or one by its number, and how it goes.
export async function orders(env, q, now = Date.now()) {
  q = String(q || '').trim().slice(0, 20);
  const [list, sums] = await env.DB.batch([
    env.DB.prepare("SELECT o.code, o.amount, o.days, o.at, o.state, o.paid, o.via, o.until, u.name, u.code AS k FROM vip_orders o JOIN users u ON u.id = o.user WHERE ?1 = '' OR u.code = upper(?1) OR instr(lower(u.name), lower(?1)) OR CAST(o.code AS TEXT) = ?1 ORDER BY o.at DESC LIMIT 50").bind(q),
    env.DB.prepare("SELECT (SELECT COUNT(*) FROM users WHERE vip > ?1) AS now, COUNT(*) AS paid, COALESCE(SUM(amount), 0) AS money FROM vip_orders WHERE state = 'paid' AND amount > 0 AND paid > ?2").bind(now, now - 30 * 864e5),
  ]);
  return { list: list.results, ...sums.results[0] };
}
// POST /api/admin/vip { code }: the owner has seen the money arrive although payOS did not say so.
export async function approve(env, { code }) {
  const order = await orderOf(env, Number(code));
  if (!order) no(say('Không tìm thấy đơn này.'));
  if (order.state === 'paid' || !(await settle(env, order.code, 'admin'))) no(say('Đơn này đã thanh toán rồi.'));
  return env.DB.prepare('SELECT o.code, o.state, o.until, u.name FROM vip_orders o JOIN users u ON u.id = o.user WHERE o.code = ?').bind(order.code).first();
}
// POST /api/admin/vip { k, days }: gives somebody VIP without paying, for days (GIVE) or for good (days 'forever'),
// or takes it away (days 0). Written down as an order of 0 đồng, so that it shows among the others.
export async function give(env, { k, days }, now = Date.now()) {
  const u = await env.DB.prepare('SELECT id, name, vip FROM users WHERE code = ?').bind(String(k || '')).first();
  if (!u) no(say('Không tìm thấy người chơi này.'));
  if (days === 0) {
    await env.DB.prepare('UPDATE users SET vip = 0 WHERE id = ?').bind(u.id).run();
    await offVip(env, now, u.id);
    return { name: u.name, vip: 0 };
  }
  const n = days === 'forever' ? Math.ceil(FOREVER / 864e5) : GIVE.includes(days) ? days : no(say('Có lỗi xảy ra.'));
  const code = await newOrder(env, u.id, 0, n, now);
  await settle(env, code, 'admin', null, now);
  return { name: u.name, vip: await env.DB.prepare('SELECT vip FROM users WHERE id = ?').bind(u.id).first('vip') };
}
