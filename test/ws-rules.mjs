// Fixed scenarios, one per role rule. Run: node test/ws-rules.mjs
import * as W from '../public/games/werewolf.js';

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

/* ---------- Extended pool ---------- */
const V = (g, i) => W.view(g, 'p' + i);
const refused = (fn) => {
  try {
    fn();
    return false;
  } catch {
    return true;
  }
};
const vill = (n) => Array(n).fill('villager');

test('information roles read the table correctly', () => {
  const { g, night, start } = game(['wolf', 'sheepwolf', 'seer', 'fortune', 'weigher', 'geomancer', 'warlock', ...vill(5)]);
  start();
  for (const w of [0, 1]) night('wolf', w, { i: [8] });
  const ask = (s, i, t) => {
    night(s, i, { b: 'ok', i: t });
    const r = V(g, i).ask.result;
    night(s, i, { b: 'done' });
    return r.text;
  };
  check(/CÓ mắt thần/.test(ask('warlock', 6, [2])), 'warlock finds the seer');
  check(/không phải sói/.test(ask('seer', 2, [1])), 'sheepwolf looks innocent');
  check(/CÓ việc/.test(ask('fortune', 3, [2])), 'seer has night work');
  check(/CÙNG/.test(ask('weigher', 4, [0, 6])), 'wolf and warlock are on one side');
  check(/có 2 con sói/.test(ask('geomancer', 5, [0])), 'two wolves around seat 0');
});

test('gossip and attendant start with true hints', () => {
  const { g } = game(['wolf', 'seer', 'gossip', 'attendant', ...vill(4)]);
  check(String(g.players[2].notes[0]).includes('P0'), 'gossip names the wolf among three');
  check(String(g.players[3].notes[0]).includes('P1'), 'attendant names the seer among two');
});

test('watchman and trapper', () => {
  const { g, night, start } = game(['wolf', 'trapper', 'watchman', ...vill(5)]);
  start();
  night('trapper', 1, { b: 'ok', i: [4] });
  night('watchman', 2, { b: 'ok', i: [0] });
  night('wolf', 0, { i: [4] });
  check(!g.players[4].alive, 'the trap does not save the house');
  check(V(g, 1).players[0].role === 'wolf', 'trapper learns a wolf');
  check(/sáng đèn/.test(g.players[2].notes.at(-1)), 'watchman saw the wolf wake');
});

test('bodyguard dies in place of the target', () => {
  const { g, night, start } = game(['wolf', 'bodyguard', ...vill(5)]);
  start();
  night('bodyguard', 1, { b: 'ok', i: [3] });
  night('wolf', 0, { i: [3] });
  check(g.players[3].alive && !g.players[1].alive, 'swap');
});

test('a jailed player neither acts nor dies', () => {
  let t = game(['wolf', 'jailer', 'seer', ...vill(5)]);
  t.start();
  t.night('jailer', 1, { b: 'ok', i: [2] });
  t.night('wolf', 0, { i: [2] });
  check(t.g.phase === 'day' && t.g.players[2].alive, 'seer skipped and safe');
  t = game(['wolf', 'jailer', ...vill(5)]);
  t.start();
  t.night('jailer', 1, { b: 'ok', i: [0] });
  check(t.g.phase === 'day' && alive(t.g).length === 7, 'the lone wolf could not hunt');
});

test('martyr dies for the person he pledged', () => {
  const { g, A, night, start, vote } = game(['wolf', 'martyr', ...vill(6)]);
  start();
  night('wolf', 0, { i: [7] });
  A(1, { k: 'day', b: 'ok', i: [3] });
  check(!V(g, 1).dayAsk && refused(() => A(1, { k: 'day', b: 'ok', i: [4] })), 'one pledge a day');
  check(!JSON.stringify(V(g, 0)).includes('thề'), 'the pledge is private');
  vote(3);
  check(g.players[3].alive && !g.players[1].alive, 'martyr hanged instead');
});

test('assassin strikes once, from night two', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'assassin', ...vill(8)]);
  start();
  night('wolf', 0, { i: [9] });
  check(g.phase === 'day', 'not called on night one');
  vote(-1);
  sleep();
  night('wolf', 0, { i: [8] });
  night('assassin', 1, { b: 'ok', i: [7] });
  check(!g.players[7].alive && !g.players[8].alive, 'both dead');
  vote(-1);
  sleep();
  night('wolf', 0, { i: [6] });
  check(g.phase === 'day', 'not called again');
});

test('pyro takes a wolf along; plague stops the next hunt', () => {
  let t = game(['wolf', 'wolf', 'pyro', ...vill(6)]);
  t.start();
  for (const w of [0, 1]) t.night('wolf', w, { i: [2] });
  check(!t.g.players[2].alive && alive(t.g).length === 7 && t.g.players.slice(0, 2).some((p) => !p.alive), 'one wolf blown up');
  t = game(['wolf', 'seer', 'plague', ...vill(6)]);
  t.start();
  t.night('wolf', 0, { i: [2] });
  t.night('seer', 1, { b: 'ok', i: [3] });
  t.night('seer', 1, { b: 'done' });
  t.vote(-1);
  t.sleep();
  check(t.step() === 'seer', 'the pack stays home on night 2');
});

test('crier calls a second ballot', () => {
  const { g, A, night, start, vote, sleep } = game(['wolf', 'crier', ...vill(7)]);
  start();
  night('wolf', 0, { i: [8] });
  A(1, { k: 'day', b: 'ok', i: [] });
  check(V(g, 5).players[1].role === 'crier', 'crier revealed');
  vote(3);
  check(V(g, 2).second, 'a second ballot follows');
  sleep();
  check(g.phase === 'vote', 'straight back to voting');
  g.players.forEach((p, i) => p.alive && g.phase === 'vote' && A(i, { k: 'vote', i: i === 4 ? -1 : 4 }));
  check(!g.players[3].alive && !g.players[4].alive && !V(g, 2).second, 'two hangings, then night');
});

test('sexton shelters someone from the vote', () => {
  const { g, A, night, start, toVote } = game(['wolf', 'sexton', ...vill(5)]);
  start();
  night('sexton', 1, { b: 'ok', i: [3] });
  night('wolf', 0, { i: [6] });
  toVote();
  check(!V(g, 3).canVote && V(g, 0).refuge === 3, 'sheltered player has no vote');
  check(refused(() => A(0, { k: 'vote', i: 3 })), 'nobody can vote for them');
});

test('scholar shames his voters; monk pardons a one-vote margin', () => {
  let t = game(['wolf', 'scholar', ...vill(8)]);
  t.start();
  t.night('wolf', 0, { i: [9] });
  t.vote(1);
  t.sleep();
  t.night('wolf', 0, { i: [8] });
  t.toVote();
  check(t.g.phase === 'verdict', 'everyone voted for the scholar, so nobody may vote today');
  t = game(['wolf', 'monk', ...vill(5)]);
  t.start();
  t.night('wolf', 0, { i: [6] });
  t.toVote();
  [3, 3, 3, 2, 2, -1].forEach((x, i) => t.A(i, { k: 'vote', i: x === i ? -1 : x }));
  check(t.g.phase === 'verdict' && t.g.players[3].alive && /Sư cụ/.test(t.g.news), 'pardoned at 3-2');
});

test('cook gone: half the discussion time', () => {
  const { g, night, start } = game(['wolf', 'cook', ...vill(5)]);
  start();
  night('wolf', 0, { i: [1] });
  check(g.dayEnd - Date.now() <= 30000, 'day is half as long');
});

test('heir takes over the role, even a wolf', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'wolf', 'heir', ...vill(7)]);
  start();
  night('heir', 2, { b: 'ok', i: [1] });
  for (const w of [0, 1]) night('wolf', w, { i: [9] });
  vote(1);
  check(g.players[2].role === 'wolf' && g.players[2].was === 'heir', 'heir is a wolf now');
  sleep();
  check(V(g, 2).ask?.id === 'wolf' && V(g, 0).players[2].role === 'wolf', 'and hunts with the pack');
});

test('wrestler and ghoul victims fall at dusk', () => {
  let t = game(['wolf', 'wrestler', ...vill(6)]);
  t.start();
  t.night('wolf', 0, { i: [1] });
  check(t.g.players[1].alive && alive(t.g).length === 8, 'nobody dead at dawn');
  t.vote(-1);
  check(!t.g.players[1].alive && /gục chết/.test(t.g.news), 'gone by nightfall');
  t = game(['wolf', 'ghoul', 'ghoul', ...vill(7)]);
  t.start();
  t.night('wolf', 0, { i: [9] });
  check(V(t.g, 1).players[2].role === 'ghoul' && V(t.g, 0).players[2].role === null, 'only ghouls know ghouls');
  for (const x of [1, 2]) t.night('ghoul', x, { i: [0] });
  check(t.g.players[0].alive, 'victim lives through the day');
  t.vote(-1);
  check(!t.g.players[0].alive && t.g.phase === 'verdict', 'wolf dead, ghouls still threaten the village');
});

test('ghouls win at parity', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'ghoul', ...vill(3)]);
  start();
  night('wolf', 0, { i: [4] });
  night('ghoul', 1, { i: [0] });
  vote(3);
  check(g.phase === 'end' && g.winner === 'ghoul' && g.winners.join() === '1', `ghoul wins, got ${g.winner}`);
});

test('tempted turns after two days without a hanging', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'tempted', ...vill(8)]);
  start();
  night('wolf', 0, { i: [9] });
  vote(-1);
  check(g.players[1].role === 'tempted', 'not yet');
  sleep();
  night('wolf', 0, { i: [8] });
  vote(-1);
  check(g.players[1].role === 'wolf', 'now a wolf');
});

test('sleeper wakes when a wolf dies', () => {
  const { g, night, start, vote } = game(['wolf', 'sleeper', ...vill(7)]);
  check(V(g, 0).players[1].role === null && !g.players[1].notes.length, 'pack and sleeper are strangers');
  start();
  night('wolf', 0, { i: [8] });
  vote(0);
  check(g.players[1].role === 'wolf' && g.phase === 'verdict', 'the hunt goes on');
});

test('alpha infects; glutton bites a neighbour', () => {
  let t = game(['alpha', ...vill(6)]);
  t.start();
  t.night('wolf', 0, { i: [3] });
  t.night('alpha', 0, { b: 'ok', i: [3] });
  check(t.g.players[3].alive && t.g.players[3].role === 'wolf', 'victim joined the pack');
  t = game(['glutton', ...vill(7)]);
  t.start();
  t.night('wolf', 0, { i: [3] });
  check(refused(() => t.A(0, { k: 'night', b: 'ok', i: [6] })), 'only a neighbour of the prey');
  t.night('glutton', 0, { b: 'ok', i: [4] });
  check(!t.g.players[3].alive && !t.g.players[4].alive, 'two victims');
});

test('toothless wolf alone cannot bite', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'toothless', ...vill(8)]);
  start();
  for (const w of [0, 1]) night('wolf', w, { i: [9] });
  vote(0);
  sleep();
  check(g.phase === 'day' && alive(g).length === 8, 'a quiet night');
});

test('tiger: immune to wolves, hunts on odd nights from the third', () => {
  const { g, night, start, vote, sleep } = game(['wolf', 'tiger', ...vill(8)]);
  start();
  night('wolf', 0, { i: [1] });
  check(g.players[1].alive && g.phase === 'day', 'bite does nothing; tiger not called on night 1');
  vote(-1);
  sleep();
  night('wolf', 0, { i: [9] });
  vote(8);
  sleep();
  night('wolf', 0, { i: [7] });
  night('tiger', 1, { b: 'ok', i: [0] });
  check(g.phase === 'day', 'wolf dead, but the tiger still prowls');
  vote(6);
  sleep();
  check(g.phase === 'day', 'tiger rests on night 4');
  vote(5);
  sleep();
  night('tiger', 1, { b: 'ok', i: [4] });
  vote(3);
  check(g.phase === 'end' && g.winner === 'tiger', `tiger wins among the last two, got ${g.winner}`);
});

test('fox steals the win, and dies if the seer looks', () => {
  let t = game(['wolf', 'huli', ...vill(5)]);
  t.start();
  t.night('wolf', 0, { i: [1] });
  check(t.g.players[1].alive, 'wolves cannot kill the fox');
  t.vote(0);
  check(t.g.winner === 'huli' && t.g.winners.join() === '1', `fox wins, got ${t.g.winner}`);
  t = game(['wolf', 'seer', 'huli', ...vill(5)]);
  t.start();
  t.night('wolf', 0, { i: [7] });
  t.night('seer', 1, { b: 'ok', i: [2] });
  t.night('seer', 1, { b: 'done' });
  check(!t.g.players[2].alive, 'seen by the seer');
});

test('creditor and gambler share the win', () => {
  const { g, night, start, vote, sleep } = game(['creditor', 'lycan', 'twin', 'twin', 'wolf', 'bettor', ...vill(4)]);
  check(g.players[0].debts.join() === '1,2', 'debtors are known');
  start();
  night('bettor', 5, { b: 'village' });
  night('wolf', 4, { i: [1] });
  vote(2);
  sleep();
  night('wolf', 4, { i: [9] });
  vote(4);
  check(g.winner === 'village', `village wins, got ${g.winner}`);
  check(g.winners.includes(0), 'both debtors dead: creditor paid');
  check(g.winners.includes(5), 'the gambler backed the village');
});

test('dreamer speaks after death, twice', () => {
  const { g, A, night, start, vote, sleep } = game(['wolf', 'dreamer', ...vill(9)]);
  start();
  night('wolf', 0, { i: [1] });
  check(/báo mộng|Hồn ma/.test(g.news) || !g.players[1].alive, 'dreamer dead');
  for (let k = 0; k < 2; k++) {
    vote(-1);
    sleep();
    night('wolf', 0, { i: [10 - k] });
    check(V(g, 1).ask?.id === 'dreamer', 'the dead dreamer is called');
    night('dreamer', 1, { b: 'ok', i: [0] });
    check(/giấc mơ chỉ vào P0/.test(g.news), 'the village hears the dream');
  }
  vote(-1);
  sleep();
  night('wolf', 0, { i: [8] });
  check(g.phase === 'day', 'no third dream');
});

test('the table ends the talk early, pauses and resumes by more than half of the living', () => {
  const { g, A, night, start } = game(['wolf', ...vill(4)]);
  start();
  night('wolf', 0, { i: [4] }); // four alive: three make more than half
  check(g.phase === 'day', 'day');
  refused(() => A(0, { k: 'time', d: 1 }));
  A(1, { k: 'skip' });
  A(2, { k: 'skip' });
  check(g.phase === 'day' && V(g, 3).skip.n === 2 && V(g, 3).skip.need === 3, 'two of four is not enough');
  A(2, { k: 'skip' }); // changed their mind
  check(V(g, 0).skip.n === 1, 'a vote can be taken back');
  refused(() => A(4, { k: 'skip' })); // the dead do not count
  A(2, { k: 'skip' });
  A(3, { k: 'skip' });
  check(g.phase === 'vote', 'three of four: to the vote at once');

  // A pause in the vote: nothing moves until more than half agree to go on.
  A(0, { k: 'pause' });
  A(1, { k: 'pause' });
  A(2, { k: 'pause' });
  check(g.paused && V(g, 0).paused, 'paused');
  refused(() => A(3, { k: 'vote', i: 0 }));
  check(W.nextTick(g) === null && !W.tick(g), 'no clock while paused');
  A(0, { k: 'pause' });
  A(1, { k: 'pause' });
  check(g.paused, 'two of four do not resume');
  A(2, { k: 'pause' });
  check(!g.paused, 'resumed');
  for (const i of [0, 1, 2, 3]) A(i, { k: 'vote', i: -1 }); // nobody hanged: the game goes on
  check(g.phase === 'verdict' && g.until > Date.now(), 'the verdict waits a moment');
  g.until = 1; // its time is up
  W.tick(g);
  check(g.phase === 'night', 'and night falls by itself, without the host');
});

test('a paused day keeps the time it had left', () => {
  const { g, A, night, start } = game(['wolf', ...vill(4)]);
  start();
  night('wolf', 0, { i: [4] });
  const left = g.dayEnd - Date.now();
  for (const i of [0, 1, 2]) A(i, { k: 'pause' });
  g.paused.at -= 60000; // the pause began a minute ago
  for (const i of [0, 1, 2]) A(i, { k: 'pause' });
  check(Math.abs(g.dayEnd - Date.now() - (left + 60000)) < 1000, 'the minute paused is added to the day');
  check(g.phase === 'day' && !g.skips[0], 'still the same day');
});

console.log(failed ? `${failed} check(s) failed` : 'All rule scenarios passed');
process.exit(failed ? 1 : 0);
