// Plays Dungeon Mayhem through the room module with bots and sloppy "humans" in every option mix, and checks after each
// step: cards are conserved, health and shields stay in range, a refused action changes nothing, and nobody's view
// carries another hand or a deck. Run: node test/dungeon.sim.mjs [games]
import * as D from '../public/games/dungeon.js';

const GAMES = +(process.argv[2] || 300);
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const realNow = Date.now, t0 = realNow();
let clock = realNow();
Date.now = () => clock;
const stats = { steps: 0, refused: 0, timeouts: 0, how: {} };
let failures = 0;
const assert = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

function check(g) {
  if (g.phase === 'pick') {
    const took = g.ps.map((p) => p.cid).filter(Boolean);
    return assert(new Set(took).size === took.length, 'two players with one hero');
  }
  const E = g.E, ids = [];
  for (const p of E.players) {
    ids.push(...[...p.deck, ...p.hand, ...p.disc, ...p.wards.map((w) => w.card), ...(p.formCard ? [p.formCard] : [])].filter((c) => !c.ephemeral).map((c) => c.uid));
    assert(p.hp >= 0 && p.hp <= 10, `health ${p.hp}`);
    assert(p.alive === p.hp > 0 || E.stack.length, 'alive at 0 health');
    assert(p.wards.every((w) => w.dmg < w.max), 'a broken shield still stands');
    if (!p.alive) assert(!p.hand.length && !p.wards.length, 'a fallen hero keeps cards');
  }
  ids.push(...E.stack.map((f) => f.card.uid).filter((u) => !ids.includes(u)));
  assert(new Set(ids).size === ids.length, 'a card is in two places');
  assert(ids.length === 28 * E.players.length, `cards: ${ids.length} of ${28 * E.players.length}`);
  if (g.phase === 'play') assert(D.nextTick(g) != null, 'no clock running');
  else assert(g.winner === undefined && (E.drawGame || E.players.some((p) => p.id === E.winner && p.alive)), 'no winner');
}

// Cards a player may see: their own, the ones on the table, the last one played, and what a question turns up.
function checkView(g, pid) {
  const v = JSON.parse(JSON.stringify(D.view(g, pid)));
  if (v.phase === 'pick') return v;
  const E = g.E, me = E.players.find((p) => p.id === pid), ok = new Set([...(me?.hand || []), ...E.players.flatMap((p) => [...p.wards.map((w) => w.card), ...(p.formCard ? [p.formCard] : [])])].map((c) => c.uid));
  if (E.lastPlayed) ok.add(E.lastPlayed.uid);
  if (E.pending?.pid === pid) (E.pending.reveal || []).forEach((c) => ok.add(c.uid));
  (function walk(x, path) {
    if (!x || typeof x !== 'object') return;
    if ('uid' in x && !path.includes('.fx')) assert(ok.has(x.uid), `view shows card ${x.uid} at ${path}`);
    for (const [k, y] of Object.entries(x)) walk(y, path + '.' + k);
  })(v, '');
  v.ps.forEach((p, i) => assert(p.n === E.players[i].hand.length && !Array.isArray(p.deck) && !('hand' in p), 'a hand or deck leaks'));
  assert(!E.pending || E.pending.pid === pid || v.ask === null, 'someone else is asked your question');
  for (const f of v.fx) assert(!f.c || ['play', 'break'].includes(f.k), `effect ${f.k} carries a card`);
  return v;
}

function human(v) {
  if (v.phase === 'pick') return rnd([{ k: 'pick', c: rnd(v.pool) }, { k: 'ready' }, { k: 'pick', c: 'nobody' }]);
  if (Math.random() < 0.06) return rnd([{ k: 'play', uid: 99999 }, { k: 'choose', v: 'x' }, { k: 'choose', v: 0 }, { k: 'end' }, { k: 'play', uid: v.hand[0]?.uid }]);
  if (v.ask) return { k: 'choose', v: String(rnd(v.ask.options)) };
  const P = v.ps[v.me];
  return v.hand.length && P.played < P.plays && (!P.played || Math.random() < 0.8) ? { k: 'play', uid: rnd(v.hand).uid } : { k: 'end' };
}

for (let n = 0; n < GAMES; n++) {
  const seats = 2 + (n % 5), humans = 1 + Math.floor(Math.random() * Math.min(3, seats));
  const opts = { seats, level: 1 + (n % 3), bg: n % 2, mm: n % 3 > 0, ghosts: n % 4 === 1, zoi: n % 2, cap: n % 5 > 0 };
  const people = Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'H' + i }));
  let g;
  try {
    const timed = n % 4 === 2; // ranked matches give a minute to pick a hero, rooms of friends do not
    g = D.create(opts, people, timed ? { ban: [] } : undefined);
    assert(timed ? D.nextTick(g) === 60000 : D.nextTick(g) === null && !D.tick(g), 'the wrong clock for picking');
    for (let k = 0; g.phase !== 'over'; k++) {
      assert(k < 12000, 'the game does not end');
      stats.steps++;
      const who = g.phase === 'pick' ? rnd(people).id : (g.E.pending ? g.E.pending.pid : g.E.players[g.E.cur].id);
      if (who.startsWith('h') && Math.random() > 0.02) {
        const v = checkView(g, who), before = JSON.stringify({ ...g, until: 0, at: 0 });
        try {
          D.act(g, who, human(v), false);
        } catch (e) {
          assert(e.msg, 'a crash, not a refusal: ' + e.stack);
          assert(JSON.stringify({ ...g, until: 0, at: 0 }) === before, 'a refused action changed the game: ' + e.message);
          stats.refused++;
        }
      } else if (g.phase === 'pick' && !timed) {
        D.act(g, 'h0', { k: 'go' }, false);
        assert(g.phase === 'pick', 'only the host starts early');
        if (!g.ps.find((p) => p.id === 'h0').set) D.act(g, 'h0', { k: 'ready' }, true);
        if (g.phase === 'pick') D.act(g, 'h0', { k: 'go' }, true);
        assert(g.phase === 'play', 'the host could not start');
      } else {
        clock += D.nextTick(g);
        if (who.startsWith('h')) stats.timeouts++;
        assert(D.tick(g), 'the clock did nothing');
      }
      check(g);
      for (const p of people) checkView(g, p.id);
    }
    stats.how[g.E.final.how] = (stats.how[g.E.final.how] || 0) + 1;
    if (n % 20 === 0) {
      D.act(g, 'h0', { k: 'again' }, true);
      assert(g.phase === 'pick' && g.ps.filter((p) => !p.bot).length === humans, 'no new game');
      check(g);
    }
  } catch (e) {
    failures++;
    console.error(`game ${n} (${JSON.stringify(opts)}): ${e.message}`);
    if (g?.E) console.error('  ', g.E.log.slice(-6).map(String).join(' | '));
    if (failures > 5) break;
  }
}
console.log(`${failures ? 'FAIL' : 'PASS'}: Dungeon Mayhem, ${GAMES} games in ${((realNow() - t0) / 1000).toFixed(1)}s · avg ${(stats.steps / GAMES).toFixed(0)} steps · ${stats.refused} refused, ${stats.timeouts} timeouts · ended by ${JSON.stringify(stats.how)}`);
process.exit(failures ? 1 : 0);
