// The real Worker with a counter beside it, for test/room.mjs. Reading the counters does not wake a room.
import worker, { Room as RealRoom } from '../src/worker.js';

const seen = {}; // room code -> { builds, puts, alarms, fired, left }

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

  // Let ms go by for the room, with its alarm due now. old: make it a room from before rooms noted their last use.
  async age(ms, old) {
    this.s.at -= ms;
    if (this.s.hostOff) this.s.hostOff -= ms;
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
    const room = env.ROOMS.get(env.ROOMS.idFromName(code || 'x'));
    if (what === 'clock') return Response.json((await room.clock(+url.searchParams.get('ms'))) ?? null);
    if (what === 'age') return Response.json((await room.age(+url.searchParams.get('ms'), url.searchParams.has('old')).catch(() => null)) ?? null);
    return worker.fetch(req, env);
  },
};
