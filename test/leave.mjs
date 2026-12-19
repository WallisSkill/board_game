// Getting up in the middle of a game among friends: the others play on, the place is empty, nobody who left wins, and
// the next game is dealt without them. Every game, hundreds of times, at any moment. Run: node test/leave.mjs [games]
import assert from 'node:assert/strict';
import * as uno from '../public/games/colors.js';
import * as bang from '../public/games/mien-tay.js';
import * as kittens from '../public/games/meo-min.js';
import * as dungeon from '../public/games/dungeon.js';
import * as coup from '../public/games/coup.js';
import * as horses from '../public/games/ca-ngua.js';
import * as tycoon from '../public/games/ty-phu.js';
import * as house from '../public/games/dung-vao.js';
import * as wolf from '../public/games/werewolf.js';

const MANY = +(process.argv[2] || 150), rnd = (a) => a[Math.floor(Math.random() * a.length)], maybe = () => Math.random() < 0.5;
let clock = 1e12;
Date.now = () => clock;
const people = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));
const OPTS = {
  uno: (n) => ({ bots: 0, stack: maybe(), challenge: maybe(), catchCall: maybe(), ...rnd([{}, { flip: true }, { nomercy: true }]) }),
  bang: (n) => ({ seats: n, events: maybe(), gold: maybe(), chars2: maybe(), cards2: maybe() }),
  kittens: (n) => ({ seats: n, drum: maybe(), cool: maybe(), alley: maybe(), lives: maybe() }),
  dungeon: (n) => ({ seats: n, ghosts: maybe(), zoi: maybe() }),
  coup: (n) => ({ seats: n, reform: maybe(), inq: maybe() }),
  horses: (n) => ({ seats: n, need: 2, fields: maybe(), tricks: maybe(), team: maybe(), jump: maybe() }),
  tycoon: (n) => ({ seats: n, rounds: 20, news: maybe(), roles: maybe(), goals: maybe() }),
  house: (n) => ({ seats: n, back: rnd(['no', 'only', 'mix']), le: maybe(), le2: maybe(), ouija: maybe() }),
};
const GAMES = { uno, bang, kittens, dungeon, coup, horses, tycoon, house };

for (const [name, E] of Object.entries(GAMES)) {
  const seen = { left: 0, stood: 0, ended: 0, again: 0, long: 0 };
  for (let n = 0; n < MANY; n++) {
    const size = Math.min(E.maxPlayers, 3 + (n % 4)), g = E.create(E.cleanOpts({ ...E.defaults(), ...OPTS[name](size) }), people(size));
    const here = new Set(people(size).map((p) => p.id)), gone = new Set(), stood = new Set();
    const leave = (id) => {
      here.delete(id);
      const sheriff = E === bang && g.phase === 'play' && g.ps.find((p) => p.id === id).role === 'sheriff' && g.ps.find((p) => p.id === id).alive;
      (sheriff ? stood : gone).add(id);
      seen[sheriff ? 'stood' : 'left']++;
      return (E.leave || E.gone)(g, id);
    };
    let empty = false;
    if (E === dungeon && n % 5) for (const id of here) E.act(g, id, { k: 'ready' });
    for (let steps = 0; !E.outcome(g) && !empty; steps++) {
      if (steps > 40000) { seen.long++; break; }
      if (here.size > 1 && Math.random() < 0.01) {
        empty = leave(rnd([...here])) === false;
        if (empty) assert.ok(E === dungeon && here.size === 1 && g.phase === 'pick');
      } else if (E === dungeon && g.phase === 'pick') E.act(g, rnd([...here]), { k: 'ready' });
      else {
        // Everybody plays like a bot: the engines take over for whoever lets the time run out.
        const was = g.ps.map((p) => p.bot);
        g.ps.forEach((p) => (p.bot = true));
        if (E === dungeon) g.E?.players.forEach((p) => (p.bot = true));
        const ms = E.nextTick(g);
        if (ms != null) clock += Math.max(0, ms);
        E.tick(g);
        g.ps.forEach((p, i) => (p.bot = was[i]));
      }
      // No card is lost or doubled.
      if (E === uno) assert.equal(g.deck.length + g.pile.length + g.ps.reduce((a, p) => a + p.hand.length, 0), g.total, 'uno: cards');
      if (E === bang) assert.equal(g.deck.length + g.discard.length + g.store.length + g.ps.reduce((a, p) => a + p.hand.length + p.eq.length, 0), g.total, 'bang: cards');
      const quiet = E === uno || E === bang || E === horses || (E === dungeon ? g.E && !g.E.pending : !g.pend);
      if (quiet && steps % 7 === 0) for (const id of here) {
        const v = E.view(g, id);
        if (v.phase === 'pick') continue;
        const names = [...gone].map((x) => 'P' + x.slice(1));
        for (const p of v.ps) assert.equal(!!p.gone, names.includes(p.name), `${name}: the place of ${p.name}, ${v.phase}`);
      }
    }
    if (empty || !E.outcome(g)) continue;
    seen.ended++;
    assert.ok(!E.outcome(g).some((id) => gone.has(id)) || E === bang, `${name}: somebody who left has won`);
    // One more leaves after the end; the next game is for the rest.
    if (here.size > 2) leave(rnd([...here]));
    if (E === bang ? here.size < 3 : here.size < 2) continue;
    g.o.seats = Math.max(here.size, E === bang ? 3 : 2);
    E.act(g, [...here][0], { k: 'again' }, true);
    assert.deepEqual(g.ps.map((p) => p.id).sort(), [...here].sort(), `${name}: dealt to the wrong people`);
    seen.again++;
  }
  assert.ok(seen.left > 20 && seen.ended > MANY * 0.6 && seen.again > 5, `${name}: too little happened ${JSON.stringify(seen)}`);
  assert.ok(seen.long <= Math.max(1, MANY * 0.02), `${name}: ${seen.long} games without an end`);
  console.log(`ok ${name}: ${MANY} games, ${JSON.stringify(seen)}`);
}

// Ma Sói: whoever leaves is passed over at once and dead by nightfall; nobody has to press anything for them.
{
  let left = 0, ended = 0;
  for (let n = 0; n < MANY; n++) {
    const size = 6 + (n % 5), g = wolf.create(wolf.defaults(), people(size)), here = new Set(people(size).map((p) => p.id));
    for (let steps = 0; g.phase !== 'end'; steps++) {
      assert.ok(steps < 4000, `wolf: the game does not end, ${g.phase}`);
      if (here.size > 1 && Math.random() < 0.05) {
        const id = rnd([...here]), i = g.players.findIndex((p) => p.id === id);
        here.delete(id);
        wolf.gone(g, id);
        left++;
        assert.ok(wolf.view(g, [...here][0]).players[i].gone);
      }
      const ms = wolf.nextTick(g), s = g.phase === 'night' && wolf.view(g, 'p0');
      const waits = people(size).filter((p) => here.has(p.id) && wolf.view(g, p.id).myTurn);
      if (g.phase === 'night' && !waits.length) assert.ok(ms != null && ms <= 2500, 'the night waits for nobody');
      if (ms != null && (!waits.length || g.phase === 'day')) {
        clock += Math.max(0, ms);
        assert.ok(wolf.tick(g), 'the clock did nothing');
      } else wolf.act(g, [...here][0], { k: 'force' }, true);
    }
    ended++;
  }
  assert.ok(left > 50 && ended === MANY);
  console.log(`ok wolf: ${MANY} games, ${left} times somebody left`);
}
console.log('OK: the game goes on without whoever leaves');
