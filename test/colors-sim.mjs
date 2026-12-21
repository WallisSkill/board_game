// Plays many UNO games in every mode with bots and scripted humans and checks invariants:
// games end, the card count is conserved, view() leaks no other hand, the modes' special rules fire.
// Run: node test/colors-sim.mjs [gamesPerMode]
import * as G from '../public/games/colors.js';
import { classicFaces, dayFaces, nightFaces, mercyFaces, chaosDay, chaosNight } from '../public/games/colors-decks.js';

const N = +process.argv[2] || 400;
const MAX_STEPS = 30000;
const MODES = { classic: {}, flip: { flip: true }, nomercy: { nomercy: true }, plus: { plus: true }, chaos: { chaos: true } };
const harsh = (mode) => ['nomercy', 'plus', 'chaos'].includes(mode); // the No Mercy rules
const flips = (mode) => mode === 'flip' || mode === 'chaos'; // a double-sided deck
const coins = (mode) => mode === 'plus' || mode === 'chaos'; // Vô Nhân Đạo's cards and coins
const limit = (mode) => (mode === 'chaos' ? G.CHAOS_LIMIT : mode === 'plus' ? G.PLUS_LIMIT : G.MERCY_LIMIT);
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const assert = (ok, msg, g) => {
  if (!ok) {
    if (g) console.error(JSON.stringify({ msg: g.msg, turn: g.turn, pending: g.pending, side: g.side, hands: g.ps.map((p) => p.hand.length) }));
    throw new Error(msg);
  }
};

function allCards(g) {
  return [...g.deck, ...g.pile, ...g.ps.flatMap((p) => p.hand)];
}

function check(g, mode) {
  const cards = allCards(g);
  assert(cards.length === g.total, `card count ${cards.length} != ${g.total}`, g);
  assert(new Set(cards.map((c) => c.id)).size === cards.length, 'duplicate card ids', g);
  if (flips(mode)) {
    const cols = g.side === 'D' ? 'votp' : 'rygb';
    for (const c of cards) {
      assert(c.c === 'w' || cols.includes(c.c), `card ${c.c}${c.v} not on side ${g.side}`, g);
      assert(c.b && (c.b.c === 'w' || !cols.includes(c.b.c)), 'back face on the wrong side', g);
    }
  }
  if (g.phase === 'play') {
    assert(!g.ps[g.turn].out, 'turn on a knocked-out seat', g);
    assert(g.ps.filter((p) => !p.out).length >= 2, 'playing with fewer than two players', g);
    if (harsh(mode)) assert(g.ps.every((p) => p.out || p.hand.length < limit(mode)), 'mercy rule missed', g);
    if (g.roul) assert(g.turn === g.roul.who && !g.ps[g.turn].out, 'roulette waits on the wrong seat', g);
  } else {
    assert(g.winner >= 0 && !g.ps[g.winner].out, 'bad winner', g);
  }
  // No leak: each human's view only names their own cards and the top of the pile.
  g.ps.forEach((p, me) => {
    if (p.bot) return;
    const v = G.view(g, p.id);
    const own = new Set(p.hand.map((c) => c.id));
    const seen = [];
    const walk = (x, path) => {
      if (Array.isArray(x)) return x.forEach((y) => walk(y, path));
      if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) (k === 'id' ? seen.push([y, path]) : walk(y, path + '.' + k));
    };
    const { fx, ...rest } = v;
    walk(rest, '');
    for (const [id, path] of seen) assert(own.has(id) || id === g.pile[g.pile.length - 1].id, `view leaks card ${id} at ${path}`, g);
    v.hand.forEach((c) => assert(Object.keys(c).join() === 'id,c,v', 'own hand carries more than its face', g));
    v.ps.forEach((q, i) => {
      for (const k of Object.keys(q)) assert(['name', 'bot', 'n', 'out', 'back', 'coin'].includes(k), `opponent field ${k} leaks`, g);
      assert(!!q.coin === coins(mode), 'coin shown outside Vô Nhân Đạo', g);
      assert(q.n === g.ps[i].hand.length, 'wrong hand size', g);
      if (flips(mode) && i !== me) {
        const want = g.ps[i].hand.map((c) => c.b.c + c.b.v).sort().join();
        assert(q.back.map((c) => c.c + c.v).sort().join() === want, 'backs do not match', g);
        assert(q.back.every((c) => Object.keys(c).join() === 'c,v'), 'back carries an id', g);
      } else assert(!q.back, 'own backs or non-flip backs sent', g);
    });
    if (flips(mode) && g.deck.length) assert(v.deckBack.c === g.deck[g.deck.length - 1].b.c, 'deck back wrong', g);
  });
}

// A scripted human: mostly legal random play from what view() shows, with some mistakes.
function human(g, p, st) {
  const v = G.view(g, p.id);
  const others = v.ps.map((q, i) => i).filter((i) => i !== v.me && !v.ps[i].out);
  const playable = v.ok.map((ok, i) => (ok ? i : -1)).filter((i) => i >= 0);
  const tryAct = (a) => {
    try {
      G.act(g, p.id, a, false);
      return true;
    } catch (e) {
      st.lastErr = e.message;
      return false;
    }
  };
  const must = (a) => assert(tryAct(a), `legal ${a.k} refused: ${st.lastErr}`, g);
  const playIdx = (i) => {
    const c = v.hand[i];
    const a = { k: 'play', i };
    if (c.c === 'w') a.col = pick(v.cols);
    if (v.rules.sevenZero && c.v === '7') a.target = pick(others);
    if (c.v === 'roul' && v.rules.roulette) delete a.col; // the next player chooses
    if (c.v === 'wdump') {
      const rest = v.hand.filter((x) => x !== c);
      const ok = v.cols.split('').filter((k) => !v.o.noWildLast || rest.some((x) => x.c !== k));
      a.dcol = pick(ok);
    }
    if (v.coin === 'x2' && /^(\+2|\+4|r\+4|\+6|\+10|r\+8)$/.test(c.v) && (Math.random() < 0.3 || (v.pending && DRAWN[c.v] < v.pending.m))) {
      a.x2 = true;
      st.humanX2 = (st.humanX2 || 0) + 1;
    }
    st.humanPlays[c.v] = (st.humanPlays[c.v] || 0) + 1;
    assert(tryAct(a), `legal play ${c.c}${c.v} refused: ${st.lastErr}`, g);
  };
  // Occasionally try something illegal and make sure it is refused without changing anything.
  if (Math.random() < 0.05) {
    const bad = v.ok.findIndex((ok) => !ok);
    if (bad >= 0) {
      const before = allCards(g).length;
      assert(!tryAct({ k: 'play', i: bad, col: v.cols[0], target: others[0] }), 'illegal play accepted', g);
      st.refused++;
      assert(allCards(g).length === before, 'refused play changed the game', g);
    }
  }
  if (v.roul) return must({ k: 'pick', col: pick(v.cols) });
  if (v.ps[v.me].coin && !v.ps[v.me].coin.side && Math.random() < 0.7) {
    must({ k: 'coin', side: pick(['mercy', 'x2']) });
    return human(g, p, st); // look again with the side chosen
  }
  if (v.coin === 'mercy' && v.drawn == null && v.hand.length >= 14 && Math.random() < 0.3) return must({ k: 'mercy' });
  if (v.pending) {
    if (playable.length && Math.random() < 0.7) return playIdx(pick(playable));
    if (v.pending.canChallenge && Math.random() < 0.3) return must({ k: 'challenge' });
    return must({ k: 'take' });
  }
  if (v.drawn != null) {
    const i = v.hand.findIndex((c) => c.id === v.drawn);
    if (Math.random() < 0.8) return playIdx(i);
    return must({ k: 'pass' });
  }
  if (v.hand.length === 2 && Math.random() < 0.6) must({ k: 'say' });
  if (playable.length && Math.random() < 0.92) return playIdx(pick(playable));
  return must({ k: 'draw' });
}

function runGame(mode, st) {
  const humans = 1 + rnd(3);
  const bots = Math.max(humans === 1 ? 1 : 0, rnd(Math.min(6, 9 - humans)));
  const opts = { ...MODES[mode], bots, hand: 5 + rnd(6), stack: Math.random() < 0.7, challenge: Math.random() < 0.7, catchCall: Math.random() < 0.7, noWildLast: Math.random() < 0.6, cap: Math.random() < 0.5 };
  const g = G.create(opts, Array.from({ length: humans }, (_, i) => ({ id: 'h' + i, name: 'Người ' + i })));
  assert(!!g.o.flip === flips(mode) && !!g.o.nomercy === harsh(mode) && !!g.o.plus === coins(mode) && !!g.o.chaos === (mode === 'chaos'), 'options lost');
  check(g, mode);
  let seq = g.seq, steps = 0;
  while (g.phase === 'play') {
    assert(++steps < MAX_STEPS, `${mode} game did not end`, g);
    const owed = !!g.pending;
    // Out-of-turn moves: humans catch a forgotten call or say it in time; bots catch humans.
    if (g.vuln != null) {
      const vp = g.ps[g.vuln];
      if (!vp.bot && Math.random() < 0.4) G.act(g, vp.id, { k: 'say' }, false);
      else {
        const h = g.ps.find((q, i) => !q.bot && !q.out && i !== g.vuln);
        if (h && Math.random() < 0.3) G.act(g, h.id, { k: 'catch' }, false);
      }
    }
    if (g.phase !== 'play') break;
    const cur = g.ps[g.turn];
    if (cur.bot) {
      const top = g.pile.length;
      const plays = new Map(cur.hand.map((c) => [c.id, c.v]));
      assert(G.tick(g), 'bot did nothing on its turn', g);
      for (const c of g.pile.slice(Math.max(0, top - 1))) if (plays.has(c.id)) st.botPlays[plays.get(c.id)] = (st.botPlays[plays.get(c.id)] || 0) + 1;
    } else {
      if (g.vuln != null && Math.random() < 0.5) G.tick(g); // a bot may catch the human first
      if (g.phase === 'play' && !g.ps[g.turn].bot) human(g, g.ps[g.turn], st);
    }
    check(g, mode);
    if (owed && g.pending && g.fx.some((e) => e.seq > seq && e.k === 'flip')) st.flipOnDraws = (st.flipOnDraws || 0) + 1;
    for (const e of g.fx) if (e.seq > seq) st.fx[e.k] = (st.fx[e.k] || 0) + 1;
    seq = g.seq;
  }
  // noWildLast: nobody may go out on a wild card.
  const lastPlay = [...g.fx].reverse().find((e) => e.k === 'play');
  if (g.o.noWildLast && lastPlay && g.ps[g.winner].hand.length === 0 && lastPlay.who === g.winner) {
    assert(lastPlay.card.c !== 'w', `${mode}: won on a wild card with noWildLast`, g);
    st.noWildWins++;
  }
  st.games++;
  st.steps += steps;
  if (/Không ai đánh được/.test(g.msg)) st.stalls++;
  if (g.ps.some((p) => p.out)) st.knockGames++;
  if (g.ps.filter((p) => !p.out).length === 1) st.lastStanding++;
}

const DECKS = { classic: classicFaces(), flip: [...dayFaces(), ...nightFaces()], nomercy: mercyFaces(), plus: mercyFaces(true), chaos: [...chaosDay(), ...chaosNight()] };
const DRAWN = { '+2': 2, '+4': 4, 'r+4': 4, '+6': 6, '+10': 10, 'r+8': 8 };
let failed = false;
for (const mode of Object.keys(MODES)) {
  const st = { games: 0, steps: 0, refused: 0, stalls: 0, noWildWins: 0, knockGames: 0, lastStanding: 0, fx: {}, botPlays: {}, humanPlays: {} };
  try {
    for (let i = 0; i < N; i++) runGame(mode, st);
    const values = [...new Set(DECKS[mode].map((f) => f.v))];
    const unplayed = values.filter((v) => !st.botPlays[v]);
    assert(!unplayed.length, `${mode}: bots never played ${unplayed.join(', ')}`);
    const hUnplayed = values.filter((v) => !st.humanPlays[v]);
    assert(!hUnplayed.length, `${mode}: scripted humans never played ${hUnplayed.join(', ')}`);
    if (flips(mode)) assert(st.fx.flip > 0, `${mode}: no flips happened`);
    if (mode === 'chaos') assert(st.flipOnDraws > 0, 'chaos: no Flip was laid on a pile of draws');
    if (harsh(mode)) {
      for (const k of ['out', 'swap', 'pass', 'roulette', 'dump', 'skipAll']) assert(st.fx[k] > 0, `${mode}: no ${k} events`);
      assert(st.knockGames > 0, `${mode}: the mercy rule never triggered`);
    }
    if (coins(mode)) {
      for (const k of ['again', 'reveal', 'flood', 'mercy', 'x2']) assert(st.fx[k] > 0, `plus: no ${k} events`);
      assert(st.humanX2 > 0, 'plus: scripted humans never used the Double coin');
    } else assert(!st.fx.again && !st.fx.reveal && !st.fx.flood && !st.fx.mercy && !st.fx.x2, `${mode}: Vô Nhân Đạo rules leaked into this mode`);
    if (!harsh(mode)) assert(!st.fx.out && !st.fx.swap && !st.fx.pass, `${mode}: no-mercy rules leaked into this mode`);
    if (!flips(mode)) assert(!st.fx.flip, `${mode}: flip happened outside UNO Flip!`);
    console.log(`ok ${mode}: ${st.games} games, avg ${(st.steps / st.games).toFixed(0)} steps, ${st.stalls} stalemates, ${st.knockGames} with knock-outs (${st.lastStanding} won by last standing), ${st.refused} illegal human moves refused, ${st.noWildWins} wins checked for noWildLast`);
    console.log('   fx', JSON.stringify(st.fx));
  } catch (e) {
    failed = true;
    console.error(`FAIL ${mode}: ${e.message}`);
  }
}
// Stalemate: nothing playable and nothing to draw ends the game with the smallest hand winning.
try {
  const g = G.create({ bots: 0, hand: 5 }, [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]);
  const all = allCards(g);
  g.pile = [{ id: -1, c: 'r', v: '5' }];
  g.color = 'r';
  g.deck = [];
  g.ps[0].hand = [{ id: -2, c: 'g', v: '1' }];
  g.ps[1].hand = [{ id: -3, c: 'g', v: '2' }, { id: -4, c: 'b', v: '3' }];
  g.turn = 0;
  for (let k = 0; k < 4 && g.phase === 'play'; k++) G.act(g, g.ps[g.turn].id, { k: 'draw' }, false);
  assert(g.phase === 'over' && g.winner === 0, 'stalemate did not end the game');
  console.log('ok stalemate:', String(g.msg), `(${all.length} cards in the original deal)`);
} catch (e) {
  failed = true;
  console.error('FAIL stalemate:', e.message);
}
process.exit(failed ? 1 : 0);
