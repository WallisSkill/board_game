// Coup by the book, case by case: every test deals the cards it needs. Run: node test/coup-rules.mjs
import assert from 'node:assert/strict';
import * as C from '../public/games/coup.js';

let clock = 1e12, count = 0;
Date.now = () => clock;
const eq = assert.deepEqual;
const test = (name, f) => {
  try {
    f();
    count++;
  } catch (e) {
    console.error(`FAIL: ${name}\n${e.stack}`);
    process.exit(1);
  }
};
// hands: 'DA CC' = first player Duke + Assassin, second Captain + Captain. D A C M(Ambassador or Inquisitor) T(contessa)
const LETTER = { D: 'duke', A: 'assassin', C: 'captain', M: 'ambassador', T: 'contessa' };
function table(hands, opts = {}, coins = []) {
  const list = hands.split(' '), n = list.length;
  const g = C.create({ ...C.defaults(), seats: n, ...opts }, Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i })));
  g.ps.sort((a, b) => a.id.localeCompare(b.id));
  const pool = [...g.deck, ...g.ps.flatMap((p) => p.cards)];
  g.ps.forEach((p, i) => {
    p.cards = [...list[i]].map((x) => {
      const k = x === 'M' && opts.inq ? 'inquisitor' : LETTER[x], at = pool.findIndex((c) => c.k === k);
      return pool.splice(at, 1)[0];
    });
    p.coins = coins[i] ?? 2;
    if (opts.reform) p.side = i % 2;
  });
  Object.assign(g, { deck: pool, turn: 0 });
  return g;
}
const act = (g, i, a) => C.act(g, 'p' + i, a);
const go = (g, i, a, t) => act(g, i, { k: 'do', a, t });
const no = (f, re) => assert.throws(f, (e) => e.msg && re.test(String(e.msg)));
const coins = (g) => g.ps.map((p) => p.coins), hand = (g, i) => g.ps[i].cards.map((c) => c.k).sort(), lost = (g) => g.ps.map((p) => p.lost.length);
const pass = (g, ...who) => who.forEach((i) => act(g, i, { k: 'pass' }));
const drop = (g, i, k) => act(g, i, { k: 'lose', id: (g.ps[i].cards.find((c) => c.k === k) || g.ps[i].cards[0]).id });

test('the deal: two cards, two coins, 3, 4 or 5 of each character, and one coin less for going first in a duel', () => {
  for (const [n, copies] of [[2, 3], [6, 3], [7, 4], [8, 4], [9, 5], [10, 5]]) {
    const g = C.create({ seats: n }, [{ id: 'a', name: 'A' }]);
    eq([g.ps.length, g.deck.length, g.copies], [n, copies * 5 - 2 * n, copies]);
    eq(coins(g), g.ps.map((_, i) => (n === 2 && i === g.turn ? 1 : 2)));
  }
});
test('Income', () => {
  const g = table('DA CT MM');
  go(g, 0, 'income');
  eq([coins(g), g.turn, g.pend], [[3, 2, 2], 1, null]);
  no(() => go(g, 0, 'income'), /Chưa tới lượt/);
});
test('Foreign Aid goes through when nobody blocks it, and cannot be challenged', () => {
  const g = table('DA CT MM');
  go(g, 0, 'aid');
  no(() => act(g, 1, { k: 'chal' }), /Challenge/);
  pass(g, 1, 2);
  eq([coins(g), g.turn], [[4, 2, 2], 1]);
});
test('anybody may block Foreign Aid as Duke, with or without one', () => {
  const g = table('DA CT MM');
  go(g, 0, 'aid');
  no(() => act(g, 2, { k: 'block', as: 'captain' }), /Block/);
  act(g, 2, { k: 'block', as: 'duke' });
  eq(g.pend.stage, 'block');
  pass(g, 0, 1);
  eq([coins(g), lost(g), g.turn], [[2, 2, 2], [0, 0, 0], 1]);
});
test('a block that was a lie: the liar loses a card and the action goes ahead', () => {
  const g = table('DA CT MM');
  go(g, 0, 'aid');
  act(g, 2, { k: 'block', as: 'duke' });
  act(g, 1, { k: 'chal' }); // anybody may challenge a block
  eq([g.pend.k, g.pend.who], ['lose', 2]);
  drop(g, 2);
  eq([coins(g), lost(g), g.turn], [[4, 2, 2], [0, 0, 1], 1]);
});
test('a block that was true: the challenger loses a card, the blocker gets a new one, the action is off', () => {
  const g = table('CA DT MM');
  go(g, 0, 'aid');
  act(g, 1, { k: 'block', as: 'duke' });
  act(g, 0, { k: 'chal' });
  eq([g.pend.k, g.pend.who, g.ps[1].cards.length], ['lose', 0, 2]);
  drop(g, 0);
  eq([coins(g), lost(g), g.turn, g.deck.length], [[2, 2, 2], [1, 0, 0], 1, 9]);
});
test('Tax: unchallenged, caught lying, and wrongly challenged', () => {
  let g = table('AA CT MM');
  go(g, 0, 'tax');
  no(() => act(g, 1, { k: 'block', as: 'duke' }), /Block/);
  pass(g, 1, 2);
  eq(coins(g), [5, 2, 2]);
  g = table('AA CT MM');
  go(g, 0, 'tax');
  act(g, 1, { k: 'chal' });
  drop(g, 0);
  eq([coins(g), lost(g), g.turn], [[2, 2, 2], [1, 0, 0], 1]);
  g = table('DA CT MM');
  go(g, 0, 'tax');
  act(g, 1, { k: 'chal' });
  drop(g, 1, 'captain');
  eq([coins(g), lost(g), hand(g, 1), g.turn], [[5, 2, 2], [0, 1, 0], ['contessa'], 1]);
});
test('a proven card goes back into the deck and a random one comes', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const g = table('DA CT MM');
    go(g, 0, 'tax');
    act(g, 1, { k: 'chal' });
    eq([g.ps[0].cards.length, g.deck.length], [2, 9]);
    seen.add(hand(g, 0).find((k) => k !== 'assassin') || 'assassin');
  }
  assert.ok(seen.size >= 4, [...seen].join());
});
test('Assassinate: three coins, gone even when the Contessa stops it', () => {
  const g = table('AA TT MM', {}, [4]);
  go(g, 0, 'kill', 1);
  eq(coins(g)[0], 1);
  act(g, 1, { k: 'block', as: 'contessa' });
  eq(g.pend.stage, 'claim', 'the others may still challenge the Assassin');
  pass(g, 2);
  eq(g.pend.stage, 'block');
  pass(g, 1 + 1, 0);
  eq([coins(g), lost(g), g.turn], [[1, 2, 2], [0, 0, 0], 1]);
});
test('only the target may block Assassinate and Steal', () => {
  const g = table('AC TT MM', {}, [4]);
  go(g, 0, 'kill', 1);
  no(() => act(g, 2, { k: 'block', as: 'contessa' }), /Block/);
  const h = table('AC TT MM');
  go(h, 0, 'steal', 1);
  no(() => act(h, 2, { k: 'block', as: 'ambassador' }), /Block/);
});
test('a false Assassin gets the coins back and loses a card', () => {
  const g = table('DD TT MM', {}, [3]);
  go(g, 0, 'kill', 1);
  act(g, 2, { k: 'chal' });
  drop(g, 0);
  eq([coins(g), lost(g)], [[3, 2, 2], [1, 0, 0]]);
});
test('challenging a real Assassin who is after you costs both cards', () => {
  const g = table('AD TC MM', {}, [3]);
  go(g, 0, 'kill', 1);
  act(g, 1, { k: 'chal' });
  drop(g, 1, 'contessa');
  eq([g.pend.k, g.pend.chal, g.pend.left], ['react', false, [1]], 'the target may still block');
  pass(g, 1);
  eq([lost(g), g.ps[1].alive, g.turn], [[0, 2, 0], false, 2]);
});
test('after losing the challenge the target can still say Contessa, and be challenged for it', () => {
  const g = table('AD TC MM', {}, [3]);
  go(g, 0, 'kill', 1);
  act(g, 1, { k: 'chal' });
  drop(g, 1, 'captain');
  act(g, 1, { k: 'block', as: 'contessa' });
  act(g, 0, { k: 'chal' });
  drop(g, 0);
  eq([lost(g), g.turn], [[1, 1, 0], 1]);
});
test('a false Contessa costs both cards as well', () => {
  const g = table('AD CC MM', {}, [3]);
  go(g, 0, 'kill', 1);
  act(g, 1, { k: 'block', as: 'contessa' });
  pass(g, 2);
  act(g, 0, { k: 'chal' });
  drop(g, 1);
  eq([lost(g), g.ps[1].alive, coins(g)], [[0, 2, 0], false, [0, 0, 2]]);
});
test('somebody else challenges first, then the block that was already announced is dealt with', () => {
  const g = table('AD TC MM', {}, [3]);
  go(g, 0, 'kill', 1);
  act(g, 1, { k: 'block', as: 'contessa' });
  act(g, 2, { k: 'chal' });
  drop(g, 2);
  eq([g.pend.stage, g.job.block], ['block', { who: 1, as: 'contessa' }]);
  pass(g, 0, 2);
  eq([lost(g), g.turn], [[0, 0, 1], 1]);
});
test('nobody is asked twice, and an answer is not shown before its time', () => {
  const g = table('AD TC MM', {}, [3]);
  go(g, 0, 'kill', 1);
  act(g, 1, { k: 'block', as: 'contessa' });
  no(() => act(g, 1, { k: 'chal' }), /trả lời rồi/);
  eq([C.view(g, 'p2').react.by, C.view(g, 'p2').react.left, C.view(g, 'p1').react.mine], [0, [2], 'block']);
});
test('Steal takes two coins, or the only one, or nothing from a player who was knocked out', () => {
  let g = table('CA TT MM');
  go(g, 0, 'steal', 1);
  pass(g, 1, 2);
  eq(coins(g), [4, 0, 2]);
  g = table('CA TT MM', {}, [2, 1]);
  go(g, 0, 'steal', 1);
  pass(g, 1, 2);
  eq(coins(g), [3, 0, 2]);
  g = table('CA TT MM', {}, [2, 0]);
  no(() => go(g, 0, 'steal', 1), /không có xu/);
  g = table('CA T MM', {}, [2, 5]);
  go(g, 0, 'steal', 1);
  act(g, 1, { k: 'chal' });
  eq([coins(g), g.ps[1].alive, g.turn], [[2, 0, 2], false, 2]);
});
test('Captain and Ambassador stop a Steal', () => {
  for (const as of ['captain', 'ambassador']) {
    const g = table('CA TT MM');
    go(g, 0, 'steal', 1);
    act(g, 1, { k: 'block', as });
    pass(g, 2);
    act(g, 0, { k: 'chal' });
    drop(g, 1);
    eq([coins(g), lost(g)], [[4, 0, 2], [0, 1, 0]]);
  }
});
test('Exchange: two more cards, keep as many as you had', () => {
  const g = table('MA TT DD');
  go(g, 0, 'swap');
  pass(g, 1, 2);
  eq([g.pend.k, g.pend.cards.length, g.deck.length], ['swap', 4, 7]);
  eq([C.view(g, 'p0').choice.cards.length, C.view(g, 'p1').choice], [4, null]);
  const ids = g.pend.cards.map((c) => c.id);
  no(() => act(g, 0, { k: 'swap', ids: ids.slice(0, 1) }), /đúng 2 lá/);
  no(() => act(g, 0, { k: 'swap', ids: [ids[0], ids[0]] }), /đúng 2 lá/);
  act(g, 0, { k: 'swap', ids: ids.slice(1, 3) });
  eq([g.ps[0].cards.map((c) => c.id), g.deck.length, g.turn], [ids.slice(1, 3), 9, 1]);
  const h = table('M TT DD');
  go(h, 0, 'swap');
  pass(h, 1, 2);
  eq([h.pend.cards.length, h.pend.keep], [3, 1]);
});
test('Coup: seven coins, no defence; with ten it is the only thing left to do', () => {
  const g = table('DA CT MM', {}, [6, 2, 2]);
  no(() => go(g, 0, 'coup', 1), /7 xu/);
  g.ps[0].coins = 10;
  for (const a of ['income', 'aid', 'tax', 'swap']) no(() => go(g, 0, a), /bắt buộc/);
  no(() => go(g, 0, 'kill', 1), /bắt buộc/);
  no(() => go(g, 0, 'coup', 0), /chọn một người/);
  go(g, 0, 'coup', 1);
  eq([g.pend.k, g.pend.who, coins(g)], ['lose', 1, [3, 2, 2]]);
  no(() => act(g, 1, { k: 'lose', id: 99 }), /không có lá đó/);
  drop(g, 1);
  eq([lost(g), g.turn], [[0, 1, 0], 1]);
});
test('the last card: out, the coins are gone, and the last one left wins', () => {
  const g = table('DA C M', {}, [9, 5, 2]);
  go(g, 0, 'coup', 1);
  eq([g.ps[1].alive, coins(g), g.turn, C.isOut(g, 'p1')], [false, [2, 0, 2], 2, true]);
  no(() => act(g, 1, { k: 'do', a: 'income' }), /bị loại/);
  g.ps[2].coins = 7;
  g.ps[0].cards.pop();
  go(g, 2, 'coup', 0);
  eq([g.phase, g.winner, C.outcome(g)], ['over', 2, ['p2']]);
});
test('time runs out: silence is a pass, an idle player takes Income, or must Coup', () => {
  const g = table('AA CT MM');
  go(g, 0, 'tax');
  eq(C.tick(g), false);
  clock += 8000;
  eq([C.tick(g), coins(g)[0], g.turn], [true, 5, 1]);
  clock += C.TURN_TIMEOUT;
  C.tick(g);
  eq([coins(g), g.turn], [[5, 3, 2], 2]);
  g.ps[2].coins = 11;
  clock += C.TURN_TIMEOUT;
  C.tick(g);
  eq([g.pend.k, coins(g)[2]], ['lose', 4]);
  clock += 20000;
  C.tick(g);
  eq(lost(g).reduce((a, b) => a + b), 1);
});
test('an answer meant for a window that has closed is dropped', () => {
  const g = table('AA CT MM');
  go(g, 0, 'tax');
  const n = C.view(g, 'p1').react.until;
  clock += 8000;
  C.tick(g);
  go(g, 1, 'tax');
  act(g, 2, { k: 'chal', n });
  eq([g.pend.k, g.pend.ans], ['react', {}]);
});
test('walking out: the cards are turned up, the coins are gone, the turn moves on', () => {
  const g = table('DA CT MM');
  C.gone(g, 'p0');
  eq([g.ps[0].alive, g.ps[0].lost, coins(g), g.turn], [false, ['duke', 'assassin'], [0, 2, 2], 1]);
  go(g, 1, 'tax');
  C.gone(g, 'p2');
  clock += 400;
  C.tick(g);
  eq([g.phase, C.outcome(g)], ['over', ['p1']]);
});

test('somebody who walked out never wins, even when the other loses the last card in that very turn', () => {
  const g = table('DA C', {}, [7, 2]);
  go(g, 0, 'tax');
  C.gone(g, 'p0');
  act(g, 1, { k: 'chal' });
  eq([g.phase, C.outcome(g), g.ps[1].cards.length], ['over', ['p1'], 1]);
});

/* ---------- Reformation ---------- */
test('sides alternate round the table from the first player', () => {
  for (let n = 2; n <= 10; n++) {
    const g = C.create({ seats: n, reform: true }, [{ id: 'a', name: 'A' }]);
    for (let k = 1; k < n; k++) assert.notEqual(g.ps[(g.turn + k) % n].side, g.ps[(g.turn + k - 1) % n].side);
  }
  eq(C.create({ seats: 4 }, [{ id: 'a', name: 'A' }]).ps.map((p) => p.side), [null, null, null, null]);
});
test('your own side is safe from Coup, Assassinate, Steal and a blocked Foreign Aid, but not from a challenge', () => {
  const g = table('AC TT DD MM', { reform: true }, [9, 2, 2, 2]); // sides 0 1 0 1
  eq([C.targets(g, 0, 'coup'), C.targets(g, 0, 'kill'), C.targets(g, 0, 'steal')], [[1, 3], [1, 3], [1, 3]]);
  no(() => go(g, 0, 'coup', 2), /cùng phe/);
  go(g, 0, 'aid');
  eq(g.pend.left, [1, 3]);
  pass(g, 1, 3);
  eq(coins(g)[0], 11);
  g.turn = 2;
  go(g, 2, 'tax');
  eq(g.pend.left, [0, 1, 3]);
  act(g, 0, { k: 'chal' });
  drop(g, 0);
  eq(lost(g), [1, 0, 0, 0]);
});
test('once everybody left is on one side, all are fair game', () => {
  const g = table('AC TT DD', { reform: true }, [9, 2, 2]);
  g.ps[1].side = 0;
  eq([C.targets(g, 0, 'coup'), C.view(g, 'p0').truce], [[1, 2], false]);
  go(g, 0, 'aid');
  eq(g.pend.left, [1, 2]);
});
test('Conversion: one coin for yourself, two for somebody else, into the Reserve', () => {
  const g = table('AC TT DD', { reform: true });
  go(g, 0, 'conv', 0);
  eq([g.ps[0].side, coins(g), g.reserve, g.turn], [1, [1, 2, 2], 1, 1]);
  go(g, 1, 'conv', 0);
  eq([g.ps[0].side, coins(g), g.reserve, g.turn], [0, [1, 0, 2], 3, 2]);
  g.turn = 0;
  eq(C.targets(g, 0, 'conv'), [0]);
  no(() => go(g, 0, 'conv', 1), /chọn một người/);
  g.turn = 1;
  no(() => go(g, 1, 'conv', 1), /1 xu/);
});
test('Embezzle takes the Reserve, if you have no Duke', () => {
  const deal = (hand) => {
    const g = table(hand, { reform: true });
    g.reserve = 4;
    go(g, 0, 'emb');
    return g;
  };
  let g = deal('AC TT DD');
  pass(g, 1, 2);
  eq([coins(g)[0], g.reserve], [6, 0]);
  g = deal('AC TT DD'); // challenged without a Duke: the challenger pays, both cards are replaced
  act(g, 1, { k: 'chal' });
  eq([g.pend.who, g.fx.at(-1).cards.sort()], [1, ['assassin', 'captain']]);
  drop(g, 1);
  eq([coins(g)[0], g.reserve, lost(g), g.ps[0].cards.length], [6, 0, [0, 1, 0], 2]);
  g = deal('DC TT MM'); // with a Duke: the coins stay, a card goes
  act(g, 1, { k: 'chal' });
  eq(g.fx.at(-1).cards, []);
  drop(g, 0);
  eq([coins(g)[0], g.reserve, lost(g)], [2, 4, [1, 0, 0]]);
  g = table('AC TT DD', { reform: true });
  no(() => go(g, 0, 'emb'), /đang trống/);
});
test('none of this without the expansion', () => {
  const g = table('AC TT DD');
  no(() => go(g, 0, 'conv', 0), /Reformation/);
  no(() => go(g, 0, 'emb'), /Reformation/);
  no(() => go(g, 0, 'exam', 1), /Inquisitor/);
});

/* ---------- The Inquisitor ---------- */
test('the Inquisitor takes the place of the Ambassador: one card to exchange, and stops a Steal', () => {
  const g = table('MA CT DD', { inq: true });
  eq(C.rolesIn(g), ['duke', 'assassin', 'captain', 'inquisitor', 'contessa']);
  go(g, 0, 'swap');
  eq(C.view(g, 'p1').react.as, 'inquisitor');
  pass(g, 1, 2);
  eq([g.pend.cards.length, g.pend.keep], [3, 2]);
  act(g, 0, { k: 'swap', ids: g.pend.cards.slice(0, 2).map((c) => c.id) });
  go(g, 1, 'steal', 2);
  eq(C.blocks(g, 2), ['captain', 'inquisitor']);
});
test('Examine: the target picks the card, only the Inquisitor sees it, and may have it replaced', () => {
  const deal = () => {
    const g = table('MA CT DD', { inq: true });
    go(g, 0, 'exam', 1);
    eq(C.blocks(g, 1), []);
    pass(g, 1, 2);
    eq([g.pend.k, g.pend.who], ['show', 1]);
    act(g, 1, { k: 'show', id: g.ps[1].cards.find((c) => c.k === 'captain').id });
    return g;
  };
  let g = deal();
  eq([C.view(g, 'p0').choice, C.view(g, 'p1').choice, C.view(g, 'p2').choice], [{ k: 'judge', card: 'captain' }, null, null]);
  assert.ok(!JSON.stringify(C.view(g, 'p2').fx).includes('captain'));
  act(g, 0, { k: 'judge' });
  eq([hand(g, 1), C.view(g, 'p0').seen, C.view(g, 'p2').seen, g.turn], [['captain', 'contessa'], { 1: 'captain' }, {}, 1]);
  g = deal();
  const id = g.ps[1].cards.find((c) => c.k === 'captain').id;
  act(g, 0, { k: 'judge', swap: true });
  eq([g.ps[1].cards.some((c) => c.id === id), g.ps[1].cards.length, g.deck.length, C.view(g, 'p0').seen], [false, 2, 9, {}]);
});
test('Examine spares your own side', () => {
  const g = table('MA CT DD TT', { inq: true, reform: true });
  eq(C.targets(g, 0, 'exam'), [1, 3]);
});
/* ---------- Bots ---------- */
// The same dice and the same public facts, but other cards lying face down: a bot must do exactly the same.
test('bots do not look at cards they cannot see', () => {
  const dice = Math.random;
  const seeded = (seed, f) => {
    let x = seed;
    Math.random = () => ((x = (x * 48271) % 2147483647) / 2147483647);
    try {
      return f();
    } finally {
      Math.random = dice;
    }
  };
  // Deals the unseen cards again, for everybody but player i.
  const mix = (g, i) => {
    const pool = [...g.deck, ...g.ps.flatMap((p, j) => (j === i ? [] : p.cards))].sort(() => dice() - 0.5);
    g.ps.forEach((p, j) => j !== i && (p.cards = pool.splice(0, p.cards.length)));
    g.deck = pool;
    return g;
  };
  const acts = new Set(), answers = new Set();
  for (let n = 0; n < 1500; n++) {
    const g = C.create({ seats: 2 + (n % 3), reform: n % 2, inq: n % 5 > 2 }, []);
    for (const p of g.ps) {
      p.coins = Math.floor(dice() * 9);
      if (dice() < 0.4) p.lost.push(p.cards.pop().k);
      if (dice() < 0.5) p.said.push(C.rolesIn(g)[Math.floor(dice() * 5)]);
    }
    g.reserve = g.o.reform ? 3 : 0;
    const i = g.turn, j = g.ps.findIndex((_, x) => x !== i), seed = 1 + n * 7919;
    clock += 1e6;
    const turn = (s) => seeded(seed, () => (C.tick(s), s.fx.find((e) => e.k === 'act')));
    const [a, b] = [g, mix(structuredClone(g), i)].map((s) => turn(structuredClone(s)));
    eq([a.a, a.t, a.as], [b.a, b.t, b.as]);
    acts.add(a.a);
    // Two players: one acts, the other is a bot that has to answer.
    const d = structuredClone(g);
    d.ps = [d.ps[i], d.ps[j]];
    Object.assign(d, { turn: 0 });
    Object.assign(d.ps[0], { id: 'h', bot: false, side: 0 });
    if (g.o.reform) d.ps[1].side = 1;
    const can = C.view(d, 'h').can, k = Object.keys(can)[n % Object.keys(can).length];
    const reply = (s) => seeded(seed, () => (C.act(s, 'h', { k: 'do', a: k, t: can[k][0] }), s.pend?.plan?.[1]));
    const [x, y] = [d, mix(structuredClone(d), 1)].map((s) => reply(structuredClone(s)));
    eq(x, y);
    if (x) answers.add(x.k);
  }
  assert.ok(acts.size >= 9 && answers.size === 3, [...acts, ...answers].join());
});
console.log(`OK: ${count} rules of Coup`);
