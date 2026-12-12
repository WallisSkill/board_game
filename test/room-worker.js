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
    else g.at -= this.wait() - ms;
    this.commit();
  }

  // Make the room look unused for a day, with its alarm due now.
  age() {
    this.s.at -= 25 * 3600e3;
    this.ctx.storage.put('s', this.s);
    this.wakeBy(Date.now());
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), [, what, code] = url.pathname.split('/');
    if (what === 'seen') return Response.json(seen);
    const room = env.ROOMS.get(env.ROOMS.idFromName(code || 'x'));
    if (what === 'clock') return Response.json((await room.clock(+url.searchParams.get('ms'))) ?? null);
    if (what === 'age') return Response.json((await room.age()) ?? null);
    return worker.fetch(req, env);
  },
};
