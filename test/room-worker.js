// The real Worker with a counter beside it, for test/room.mjs. Reading the counters does not wake a room.
import worker, { Room as RealRoom } from '../src/worker.js';
export { Lobby, Friends } from '../src/worker.js';
import { closeSeason } from '../src/season.js';
import { pay } from '../src/purse.js';
import { avoidOf } from '../src/staff.js';
import { saveResult } from '../src/account.js';

const seen = {}; // room code -> { builds, puts, alarms, fired, left }

// payOS, for test/vip.mjs (src/vip.js asks env.PAYOS_STUB instead). links: order -> what payOS knows of it.
const payos = { links: {}, calls: [], down: false };
async function stub(method, path, body) {
  payos.calls.push({ method, path, body });
  if (payos.down) return null;
  if (method === 'POST' && path === '/v2/payment-requests') {
    payos.links[body.orderCode] = { ...body, status: 'PENDING', amountPaid: 0 };
    return { orderCode: body.orderCode, amount: body.amount, status: 'PENDING', checkoutUrl: `https://pay.payos.vn/web/${body.orderCode}` };
  }
  const x = method === 'GET' && payos.links[path.match(/^\/v2\/payment-requests\/(\d+)$/)?.[1]];
  return x ? { orderCode: x.orderCode, amount: x.amount, amountPaid: x.amountPaid, status: x.status, transactions: x.status === 'PAID' ? [{ reference: 'FT' + x.orderCode }] : [] } : null;
}

export class Room extends RealRoom {
  constructor(ctx, env) {
    super(ctx, env);
    const n = (this.n = seen[ctx.id.name] ||= { builds: 0, puts: 0, alarms: 0, fired: 0 });
    n.builds++;
    const st = ctx.storage, { put, setAlarm } = st;
    st.put = (...a) => (n.puts++, put.apply(st, a));
    st.setAlarm = (...a) => (n.alarms++, setAlarm.apply(st, a));
  }

  async alarm() {
    this.n.fired++;
    await super.alarm();
  }

  // Let the running turn clock end in ms.
  clock(ms) {
    const g = this.s.g;
    if (this.s.game === 'ma-soi') Object.assign(g, { phase: 'day', dayEnd: Date.now() + ms });
    else {
      const by = this.wait() - ms;
      g.at -= by;
      if (g.until) g.until -= by;
    }
    this.commit();
  }

  // Ranked rooms: everybody offline has been so for ms longer / the room was opened ms earlier.
  away(ms) {
    for (const p of this.s.players) if (p.off) p.off -= ms;
    this.wakeBy(Date.now());
  }
  late(ms) {
    this.s.rank.at -= ms;
    this.wakeBy(Date.now());
  }

  // The game being played began ms earlier.
  begun(ms) {
    this.s.m.at -= ms;
  }
  // The same, and it is over now: the player in this seat has won.
  finish(ms, seat) {
    this.s.m.at -= ms;
    Object.assign(this.s.g, { phase: 'over', winner: seat });
    this.commit();
    return this.s.pay?.length || 0;
  }

  // What a deploy does: the room starts again, and nobody is told that their connection is gone.
  async cut() {
    for (const ws of this.ctx.getWebSockets()) ws.serializeAttachment(null);
    await this.ctx.storage.sync();
    this.ctx.abort('deploy');
  }

  // Let ms go by for the room, with its alarm due now. old: make it a room from before rooms noted their last use.
  async age(ms, old) {
    this.s.at -= ms;
    if (this.s.hostOff) this.s.hostOff -= ms;
    if (this.s.empty) this.s.empty -= ms;
    if (old) delete this.s.at;
    this.ctx.storage.put('s', this.s);
    this.wakeBy(Date.now());
    if (!old) return;
    await this.ctx.storage.sync();
    this.ctx.abort('restart');
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), [, what, code] = url.pathname.split('/');
    if (what === 'seen') return Response.json(seen);
    if (what === 'sql') {
      for (const q of (await req.text()).replace(/--.*$/gm, '').split(';')) if (q.trim()) await env.DB.prepare(q).run();
      return new Response('ok');
    }
    if (what === 'ask') return Response.json((await env.DB.prepare(await req.text()).all()).results);
    if (what === 'close') return Response.json(await closeSeason(env, +url.searchParams.get('n')).catch((e) => e.message));
    if (what === 'pay') return Response.json(Object.fromEntries(await pay(env, await req.json())));
    if (what === 'avoid') return Response.json((await avoidOf(env, url.searchParams.get('uid'))).sort());
    if (what === 'result') return Response.json(await saveResult(env, await req.json()) ?? null);
    if (what === 'payos') {
      if (req.method === 'POST') {
        const { code, down, clear, ...x } = await req.json();
        if (code) Object.assign(payos.links[code], x);
        if (down !== undefined) payos.down = down;
        if (clear) payos.calls = [];
      }
      return Response.json(payos);
    }
    const room = env.ROOMS.get(env.ROOMS.idFromName(code || 'x'));
    if (what === 'clock') return Response.json((await room.clock(+url.searchParams.get('ms'))) ?? null);
    if (what === 'away' || what === 'late' || what === 'begun') return Response.json((await room[what](+url.searchParams.get('ms'))) ?? null);
    if (what === 'finish') return Response.json(await room.finish(+url.searchParams.get('ms'), +url.searchParams.get('seat')));
    if (what === 'cut') return Response.json((await room.cut().catch(() => null)) ?? null);
    if (what === 'age') return Response.json((await room.age(+url.searchParams.get('ms'), url.searchParams.has('old')).catch(() => null)) ?? null);
    return worker.fetch(req, Object.assign(Object.create(env), { PAYOS_STUB: stub }));
  },
};
