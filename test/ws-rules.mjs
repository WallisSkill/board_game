// Fixed scenarios, one per role rule. Run: node test/ws-rules.mjs
import * as W from '../src/games/werewolf.js';

let failed = 0;
const check = (c, msg) => {
  if (!c) {
    failed++;
    console.log('  FAIL', msg);
  }
};
// Seats get the roles in the order given (same roles must be next to each other).
function game(list, opts = {}) {
  const roles = {};
  for (const r of list) if (r !== 'villager') roles[r] = (roles[r] || 0) + 1;
  Math.random = () => 0.9999; // no shuffle, peeks never caught, drunk gets the last pool role
  const order = [...new Set(list.filter((r) => r !== 'villager'))];
  const g = W.create({ roles: Object.fromEntries(order.map((r) => [r, roles[r]])), reveal: true, dayLen: 60, ...opts }, list.map((r, i) => ({ id: 'p' + i, name: 'P' + i })));
  if (opts.seat) list.forEach((r, i) => (g.players[i].role = r)); // exact seating for neighbour tests
  list.forEach((r, i) => check(g.players[i].role === r, `seat ${i} should be ${r}, got ${g.players[i].role}`));
  const A = (i, a) => W.act(g, 'p' + i, a, i === 0);
  const step = () => (g.phase === 'night' ? g.steps[g.step] : null);
  const night = (s, i, a) => {
    check(step() === s, `expected step ${s}, at ${step()} (${g.phase})`);
    A(i, { k: 'night', ...a });
  };
  const start = () => g.players.forEach((p, i) => A(i, { k: 'ready' }));
  const toVote = () => {
    g.dayEnd = 0;
    W.tick(g);
  };
  const vote = (target, skip = []) => {
    toVote();
    g.players.forEach((p, i) => {
      if (g.phase === 'vote' && p.alive && !skip.includes(i) && W.view(g, p.id).canVote) A(i, { k: 'vote', i: i === target ? -1 : target });
    });
  };
  const sleep = () => A(0, { k: 'force' }); // host: verdict -> night
  return { g, A, night, start, vote, sleep, step, toVote };
}
function test(name, fn) {
  console.log(name);
  try {
    fn();
  } catch (e) {
    failed++;
    console.log('  ERROR', e.stack);
  }
}
const alive = (g) => g.players.map((p, i) => (p.alive ? i : -1)).filter((i) => i >= 0);

test('lovers on opposite sides win as the last two', () => {
  const { g, night, start, vote, sleep } = game(['cupid', 'wolf', 'villager', 'villager', 'villager']);
  start();
  night('cupid', 0, { b: 'ok', i: [1, 2] });
  night('wolf', 1, { i: [3] });
  check(g.phase === 'day', 'day after night 1');
  vote(0);
  check(!g.players[0].alive, 'cupid lynched');
  sleep();
  night('wolf', 1, { i: [4] });
  check(g.phase === 'end' && g.winner === 'lovers', `lovers win, got ${g.winner}`);
  check(g.winners.join() === '1,2', 'winners are the lovers');
});

test('a lover dies of heartbreak', () => {
  const { g, night, start } = game(['cupid', 'wolf', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('cupid', 0, { b: 'ok', i: [3, 4] });
  night('wolf', 1, { i: [3] });
  check(!g.players[3].alive && !g.players[4].alive, 'both lovers dead');
  check(/chết theo người yêu/.test(g.news), 'news mentions heartbreak');
});

test('tanner wins when lynched', () => {
  const { g, night, start, vote } = game(['wolf', 'tanner', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [2] });
  vote(1);
  check(g.phase === 'end' && g.winner === 'tanner' && g.winners.join() === '1', `tanner wins, got ${g.winner}`);
});

test('prince survives the first lynch only', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'prince', 'villager', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [2] });
  vote(1);
  check(g.players[1].alive && g.players[1].shown, 'prince spared and revealed');
  check(W.view(g, 'p3').players[1].role === 'prince', 'everyone sees the prince');
  sleep();
  night('wolf', 0, { i: [3] });
  vote(1);
  check(!g.players[1].alive, 'prince hanged the second time');
});

test('idiot cannot be lynched but loses his vote', () => {
  const { g, night, start, vote, sleep, toVote } = game(['wolf', 'idiot', 'villager', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [2] });
  vote(1);
  check(g.players[1].alive && g.players[1].mute, 'idiot alive and muted');
  sleep();
  night('wolf', 0, { i: [3] });
  toVote();
  check(!W.view(g, 'p1').canVote, 'idiot cannot vote');
  let threw = false;
  try {
    W.act(g, 'p1', { k: 'vote', i: 0 }, false);
  } catch {
    threw = true;
  }
  check(threw, 'idiot vote refused');
});

test('elder survives the first bite', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'elder', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [1] });
  check(g.players[1].alive, 'elder alive after first bite');
  vote(-1);
  sleep();
  night('wolf', 0, { i: [1] });
  check(!g.players[1].alive, 'elder dies on the second bite');
});

test('cursed turns into a wolf when bitten', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'cursed', 'villager', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [1] });
  check(g.players[1].alive && g.players[1].role === 'wolf', 'cursed is now a wolf');
  check(W.view(g, 'p0').players[1].role === 'wolf', 'the pack sees the new wolf');
  check(W.view(g, 'p2').players[1].role === null, 'villagers do not');
  vote(-1);
  sleep();
  check(W.view(g, 'p1').ask?.id === 'wolf', 'new wolf hunts with the pack');
});

test('wolf cub death makes the pack bite twice', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'cub', 'villager', 'villager', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [2] });
  night('wolf', 1, { i: [2] });
  vote(1);
  check(!g.players[1].alive, 'cub lynched');
  sleep();
  check(W.view(g, 'p0').ask.pick.n === 2, 'two bites tonight');
  night('wolf', 0, { i: [3, 4] });
  check(!g.players[3].alive && !g.players[4].alive, 'two victims');
});

test('priest holy water: kills a wolf, backfires on a villager', () => {
  let s = game(['wolf', 'wolf', 'priest', 'villager', 'villager', 'villager', 'villager', 'villager']);
  s.start();
  s.night('wolf', 0, { i: [3] });
  s.night('wolf', 1, { i: [3] });
  s.night('priest', 2, { b: 'ok', i: [1] });
  check(!s.g.players[1].alive && s.g.players[2].alive, 'wolf burned');
  s = game(['wolf', 'priest', 'villager', 'villager', 'villager', 'villager']);
  s.start();
  s.night('wolf', 0, { i: [3] });
  s.night('priest', 1, { b: 'ok', i: [2] });
  check(!s.g.players[1].alive && s.g.players[2].alive, 'priest dies for a wrong throw');
});

test('bear growls next to a wolf', () => {
  let s = game(['bear', 'wolf', 'villager', 'villager', 'villager', 'villager']);
  s.start();
  s.night('wolf', 1, { i: [3] });
  check(/gầm gừ/.test(s.g.news), 'growl');
  s = game(['wolf', 'villager', 'bear', 'villager', 'villager', 'villager'], { seat: true });
  s.start();
  s.night('wolf', 0, { i: [4] });
  check(/nằm im/.test(s.g.news), 'quiet bear');
});

test('insomniac learns a neighbour woke', () => {
  const { g, night, start } = game(['seer', 'insomniac', 'wolf', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 2, { i: [4] });
  night('seer', 0, { b: 'ok', i: [2] });
  check(W.view(g, 'p0').ask.result.bad, 'seer sees the wolf');
  night('seer', 0, { b: 'done' });
  check(/thức dậy/.test(g.players[1].notes.at(-1)), 'insomniac note says someone woke');
});

test('witch saves; doctor blocks poison; guard blocks bite', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'witch', 'doctor', 'guard', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('guard', 3, { b: 'ok', i: [5] });
  night('doctor', 2, { b: 'ok', i: [6] });
  night('wolf', 0, { i: [4] });
  night('witch', 1, { b: 'ok', i: [6], o: ['h4'] });
  check(g.players[4].alive && g.players[6].alive, 'saved and healed');
  vote(-1);
  sleep();
  night('guard', 3, { b: 'ok', i: [7] });
  night('doctor', 2, { b: 'skip', i: [] });
  night('wolf', 0, { i: [7] });
  check(g.players[7].alive, 'guarded');
});

test('apprentice takes over from a dead seer', () => {
  const { g, night, start } = game(['wolf', 'seer', 'apprentice', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [1] });
  night('seer', 1, { b: 'ok', i: [0] });
  night('seer', 1, { b: 'done' });
  check(g.players[2].role === 'seer', 'apprentice promoted');
});

test('white wolf kills a wolf on night 2 and wins alone', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'whitewolf', 'villager', 'villager', 'villager']);
  start();
  check(W.view(g, 'p0').players[1].role === 'wolf', 'pack sees white wolf as a wolf');
  night('wolf', 0, { i: [2] });
  night('wolf', 1, { i: [2] });
  vote(3);
  sleep();
  night('wolf', 0, { i: [4] });
  night('wolf', 1, { i: [4] });
  // Night 2 left wolf, white wolf: the pack bit the last villager; the white wolf kills the wolf.
  check(g.phase === 'night' && g.steps[g.step] === 'whitewolf', 'white wolf step on night 2');
  night('whitewolf', 1, { b: 'ok', i: [0] });
  check(g.phase === 'end' && g.winner === 'whitewolf', `white wolf wins, got ${g.winner}`);
});

test('silenced player cannot vote; mayor counts double', () => {
  const { g, A, night, start, toVote } = game(['wolf', 'silencer', 'mayor', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('silencer', 1, { b: 'ok', i: [3] });
  night('wolf', 0, { i: [4] });
  check(g.silenced === 3 && /yểm bùa/.test(g.news), 'silence announced');
  toVote();
  check(!W.view(g, 'p3').canVote, 'silenced cannot vote');
  A(2, { k: 'vote', i: 5 }); // mayor: 2 votes
  A(0, { k: 'vote', i: 6 });
  A(1, { k: 'vote', i: 6 });
  A(5, { k: 'vote', i: -1 });
  A(6, { k: 'vote', i: 0 });
  check(g.players[5].alive && g.players[6].alive, 'tie 2-2, no lynch');
  check(g.players[2].shown, 'mayor revealed after voting');
});

test('hunter shoots when he dies', () => {
  const { g, A, night, start } = game(['wolf', 'hunter', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [1] });
  check(g.phase === 'hunter', 'hunter phase');
  A(1, { k: 'shoot', i: 0 });
  check(g.phase === 'end' && g.winner === 'village', 'hunter shot the only wolf');
});

test('reckless gunner: wrong target takes both', () => {
  const { g, A, night, start } = game(['wolf', 'wolf', 'reckless', 'villager', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [3] });
  night('wolf', 1, { i: [3] });
  A(2, { k: 'day', b: 'ok', i: [4] });
  check(!g.players[2].alive && !g.players[4].alive && g.phase === 'day', 'both died, still day');
});

test('little girl peeks; minion and twins know their people', () => {
  const { g, night, start } = game(['girl', 'wolf', 'minion', 'twin', 'twin', 'villager', 'villager', 'villager']);
  check(W.view(g, 'p2').players[1].role === 'wolf', 'minion knows the wolf');
  check(W.view(g, 'p1').players[2].role === null, 'wolf does not know the minion');
  check(W.view(g, 'p3').players[4].role === 'twin', 'twin knows twin');
  start();
  night('girl', 0, { b: 'peek' });
  check(W.view(g, 'p0').ask.result && W.view(g, 'p0').players[1].role === 'wolf', 'girl saw the wolf');
});

test('cult wins when every survivor is a follower', () => {
  const { g, night, start, vote, sleep } = game(['cult', 'wolf', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 1, { i: [2] });
  night('cult', 0, { b: 'ok', i: [1] });
  vote(3);
  sleep();
  night('wolf', 1, { i: [4] });
  night('cult', 0, { b: 'skip' });
  check(g.phase === 'end' && g.winner === 'cult', `cult wins, got ${g.winner} ${g.phase}`);
});

test('drunk sobers up on night 3', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'drunk', 'villager', 'villager', 'villager', 'villager', 'villager', 'villager', 'villager']);
  start();
  night('wolf', 0, { i: [2] });
  vote(-1);
  sleep();
  night('wolf', 0, { i: [3] });
  vote(-1);
  sleep();
  check(g.players[1].role !== 'drunk' && g.players[1].was === 'drunk', `drunk became ${g.players[1].role}`);
});

test('three quiet rounds end in a draw', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'guard', 'villager', 'villager', 'villager', 'villager']);
  start();
  for (let k = 0; k < 3 && g.phase !== 'end'; k++) {
    night('guard', 1, { b: 'ok', i: [k % 2 ? 2 : 3] });
    night('wolf', 0, { i: [k % 2 ? 2 : 3] });
    if (g.phase !== 'end') vote(-1);
    if (g.phase !== 'end') sleep();
  }
  check(g.phase === 'end' && g.winner === 'none', `draw, got ${g.phase} ${g.winner}`);
});

console.log(failed ? `${failed} check(s) failed` : 'All rule scenarios passed');
process.exit(failed ? 1 : 0);
