// The rules of Đừng Vào Đó (Don't Go In There), card by card and room by room, on tables set up by hand.
// Run: node test/dung-vao-rules.mjs
import assert from 'node:assert/strict';
import * as D from '../public/games/dung-vao.js';
import { KINDS, ROOMS, SETS, DECK, values, diceOf, setsIn, roomsIn } from '../public/dung-vao-data.js';

let clock = 1e12, count = 0;
Date.now = () => clock;
const { random } = Math, eq = assert.deepEqual;
const test = (name, f) => {
  try {
    f();
    count++;
  } catch (e) {
    console.error(`FAIL: ${name}\n${e.stack}`);
    process.exit(1);
  } finally {
    Math.random = random;
  }
};
// The next dice, as they will fall: X a hit, anything else a blank.
const dice = (s) => {
  const list = [...s].map((x) => (x === 'X' ? 0.1 : 0.9));
  Math.random = () => (list.length ? list.shift() : 0.9);
};
// 'ring1 ring2!' -> cards; an exclamation mark: dispelled already.
let id = 1000;
const cards = (s) => s.split(' ').filter(Boolean).map((x) => { const [, k, v, off] = x.match(/^([a-z]+)(\d)(!?)$/); return { id: id++, k, v: +v, ...(off && { off: true }) }; });
// hands: what each has; room: the first room; cs: its cards; the two others are always the same ones nobody goes to.
function table({ hands = ['', '', ''], room = 'attic', cs = 'eye1 eye1 eye1', deck = 'eye4 eye4 eye4 eye4 eye4 eye4', tok = [], removed = '', next = 'library', turn = 0 } = {}) {
  const n = hands.length, g = D.create({ seats: n, back: 'mix', le: true, le2: true, ouija: true }, Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i })));
  g.ps.sort((a, b) => a.id.localeCompare(b.id));
  g.ps.forEach((p, i) => Object.assign(p, { cards: cards(hands[i]), tok: { g: tok[i]?.[0] ?? 0, v: tok[i]?.[1] ?? 0 } }));
  const R = (k, c) => ({ stack: [[k, next]], id: k, men: ROOMS[k].lights.map(() => null), cards: cards(c), gone: false });
  Object.assign(g, { rooms: [R(room, cs), R('foyer', 'eye1 eye1 eye1'), R('foyer', 'eye1 eye1 eye1')], deck: cards(deck), removed: cards(removed), turn, pend: null, todo: [] });
  return g;
}
const act = (g, i, a) => D.act(g, 'p' + i, a);
const go = (g, i, s, r = 0) => { g.turn = i; act(g, i, { k: 'place', r, s }); };
const no = (f, re) => assert.throws(f, (e) => e.msg && re.test(String(e.msg)));
const have = (g, i) => g.ps[i].cards.filter((c) => !c.off).map((c) => c.k + c.v).sort().join(' '), gone = (g, i) => g.ps[i].cards.filter((c) => c.off).map((c) => c.k + c.v).sort().join(' ');
const tok = (g) => g.ps.map((p) => [p.tok.g, p.tok.v]);
const log = (g) => g.log.map(String).join('\n');
const now = (g) => g.pend && [g.pend.k, g.pend.who];
// Somebody is given a card as if they took it from a room: player 0 comes first at a room without any effect, nothing hits.
function give(card, hands, more = {}, roll = '') {
  const g = table({ hands, room: 'tower', cs: `${card} eye1 eye1`, ...more }), mine = g.rooms[0].cards[0].id;
  g.rooms[0].men = [null, 1, null, 1, null];
  dice('');
  go(g, 0, 0);
  eq(now(g), ['take', 0]);
  dice(roll); // only now: the clock of a question draws from the same luck
  act(g, 0, { k: 'take', c: 0 });
  assert.ok(mine);
  return g;
}

/* ---------- What there is ---------- */
test('thirty-five kinds of eight cards, eighteen rooms', () => {
  const by = (T) => SETS.map((s) => Object.values(T).filter((x) => x.set === s).length);
  eq([by(KINDS), by(ROOMS)], [[12, 5, 12, 5, 1], [6, 0, 12, 0, 0]]);
  for (const k of Object.keys(KINDS)) eq([values(k).length, values(k)[0], values(k)[7]], k === 'skull' ? [8, 2, 5] : [8, 1, 4]);
  eq([1, 2, 3, 4, 5].map(diceOf), [2, 2, 1, 1, 1]);
  eq([ROOMS.crawl.lights, ROOMS.tower.lights, ROOMS.attic.lights], [[0, 1, 2], [0, 1, 2, 3, 4], [0, 1, 2, 3]]);
});
test('the deck: how many kinds and cards for how many players', () => {
  for (let n = 2; n <= 5; n++) for (let x = 0; x < 30; x++) {
    const g = D.create({ seats: n, back: ['no', 'only', 'mix'][x % 3], le: 1, le2: 1, ouija: 1, even: x % 2 }, [{ id: 'a', name: 'A' }]);
    eq([g.kinds.length, g.removed.length, g.deck.length + 9], [DECK[n][0], DECK[n][1], DECK[n][0] * 8 - DECK[n][1]]);
    eq(g.rooms.map((R) => R.stack.length), Array(3).fill({ no: 1, only: 2, mix: 3 }[g.o.back]));
    assert.ok(g.rooms.every((R) => roomsIn(g.o).includes(R.id)));
    assert.ok(new Set(g.rooms.flatMap((R) => R.stack.flat())).size === roomsIn(g.o).length, 'every room is in the house once');
  }
});
test('what is switched on is dealt, half from the house and half from the castle, and some of every sort', () => {
  for (let x = 0; x < 200; x++) {
    const o = D.cleanOpts({ back: ['no', 'only', 'mix'][x % 3], le: x % 2, le2: x % 5 > 1, ouija: x % 4 > 1 }), n = 2 + (x % 4), ks = D.pickKinds(o, n).map((k) => KINDS[k]);
    for (const s of setsIn(o)) if (s !== 'base' && s !== 'back') assert.ok(ks.some((K) => K.set === s), `${s} is missing: ${JSON.stringify(o)}`);
    if (o.back === 'mix') assert.ok(Math.abs(ks.filter((K) => ['back', 'le2'].includes(K.set)).length * 2 - ks.length) <= 1);
    if (o.back !== 'mix') for (const what of ['shed', 'take', 'act']) assert.ok(ks.some((K) => K.does.includes(what)), what);
  }
});
test('options that do not fit the house are off', () => {
  eq(D.cleanOpts({ back: 'only', le: true, ouija: 'true', le2: 'true', seats: 9 }), { seats: 5, back: 'only', le: false, le2: true, ouija: false, even: true });
  eq(D.cleanOpts({ back: 'x', le: 'false', le2: true, seats: 'x', even: 'false' }), { seats: 4, back: 'no', le: false, le2: false, ouija: false, even: false });
});

/* ---------- A turn ---------- */
test('the third friend wakes the dead: tokens less flashlights, then cards from the top', () => {
  const g = table({ room: 'tower', cs: 'ring1 cat2 ring4' }); // five dice
  go(g, 0, 1);
  eq(g.turn, 1);
  go(g, 1, 0);
  dice('XXX..');
  go(g, 2, 4);
  eq(tok(g), [[2, 0], [3, 0], [0, 0]]);
  eq(now(g), ['take', 1]);
  no(() => act(g, 0, { k: 'take', c: 0 }), /người khác/);
  no(() => act(g, 1, { k: 'take', c: 7 }), /chọn một lá/);
  act(g, 1, { k: 'take', c: 0 });
  act(g, 0, { k: 'take', c: 2 });
  eq([have(g, 1), have(g, 0), have(g, 2)], ['ring1', 'ring4', 'cat2'], 'the last one takes what is left');
  eq([g.turn, g.pend, g.rooms[0].id, g.rooms[0].cards.length, g.deck.length], [0, null, 'library', 3, 3], 'the mat is turned over and has new cards; left of the third one goes on');
});
test('one player twice in a room takes tokens and cards twice', () => {
  const g = table({ room: 'tower', cs: 'ring1 cat2 ring4' });
  go(g, 0, 0); go(g, 1, 4);
  dice('XX...');
  go(g, 0, 2);
  eq(tok(g)[0], [2, 0]);
  act(g, 0, { k: 'take', c: 0 }); act(g, 0, { k: 'take', c: 1 });
  eq(have(g, 0), 'cat2 ring1');
});
test('a space is taken once, and only on your turn', () => {
  const g = table();
  no(() => act(g, 1, { k: 'place', r: 0, s: 0 }), /lượt/);
  go(g, 0, 1);
  no(() => act(g, 1, { k: 'place', r: 0, s: 1 }), /Không đứng/);
  for (const a of [{ r: 0, s: 4 }, { r: 3, s: 0 }, { r: '__proto__', s: 0 }, {}, { r: 0, s: '0' }]) no(() => act(g, 1, { k: 'place', ...a }), /Không đứng/);
});
test('ghost dice and vampire dice: each flashlight keeps off one, as you choose', () => {
  const g = table({ room: 'tower', cs: 'ring1 fang1 eye3' });
  go(g, 1, 0); go(g, 2, 4);
  dice('XX' + 'XX.'); // the ghosts are read first
  go(g, 0, 1);
  eq([tok(g)[1], now(g), g.pend.least, g.pend.most], [[2, 2], ['light', 0], 0, 1]);
  no(() => act(g, 0, { k: 'light', g: 2 }), /Đèn pin/);
  act(g, 0, { k: 'light', g: 1 });
  eq(tok(g), [[1, 2], [2, 2], [0, 0]]);
});
test('the deck is empty: the room closes, and the game ends with the last one', () => {
  const g = table({ room: 'tower', cs: 'ring1 ring2 ring3', deck: '' });
  g.rooms[1].gone = g.rooms[2].gone = true;
  g.rooms[0].men = [null, 1, 2, null, null];
  dice('');
  Math.random = () => 0.9;
  go(g, 0, 0);
  act(g, 0, { k: 'take', c: 0 }); act(g, 1, { k: 'take', c: 1 });
  eq([g.phase, D.outcome(g)], ['over', ['p0']]);
});

/* ---------- The house ---------- */
test('Amulet: a run dispels upwards, all at once', () => {
  const end = (h) => finish([h, '']);
  eq(have(end('amulet1 amulet2 amulet3 amulet4'), 0), 'amulet1');
  eq(have(end('amulet1 amulet2 amulet2'), 0), 'amulet1 amulet2');
  eq(have(end('amulet4 amulet4'), 0), 'amulet4 amulet4');
  eq(have(end('amulet3 amulet3 amulet4'), 0), 'amulet3 amulet3');
});
function finish(hands, more = {}) {
  const g = table({ hands, room: 'tower', cs: 'eye1 eye1 eye1', deck: '', ...more });
  g.rooms[1].gone = g.rooms[2].gone = true;
  g.rooms[0].cards = [];
  g.rooms[0].men = [1, 1, null, null, null];
  Math.random = () => 0.9;
  go(g, 0, 4);
  eq(g.phase, 'over');
  return g;
}
test('Cat: with nine ghosts or fewer all but one go', () => {
  eq(have(finish(['cat1 cat3 cat4', 'cat4 cat4'], { tok: [[9, 0], [10, 0]] }), 0), 'cat1');
  eq(have(finish(['cat1 cat3 cat4', 'cat4 cat4'], { tok: [[9, 0], [10, 0]] }), 1), 'cat4 cat4');
});
test('Clock: only the first to reach eight points', () => {
  let g = give('clock4', ['clock1 clock3', 'clock3 clock4', '']);
  eq([have(g, 0), gone(g, 0), g.clock], ['clock1', 'clock3 clock4', true]);
  g = give('clock4', ['clock1 clock3', '', ''], {});
  eq(g.clock, true);
  const h = table({ hands: ['clock4 clock3', '', ''], room: 'tower', cs: 'clock4 eye1 eye1' });
  h.clock = true;
  h.rooms[0].men = [null, 1, null, 1, null];
  Math.random = () => 0.9;
  go(h, 0, 0); act(h, 0, { k: 'take', c: 0 });
  eq(have(h, 0), 'clock3 clock4 clock4');
});
test('Doll: cards that make exactly six', () => {
  eq(have(give('doll2', ['doll4', '', '']), 0), '');
  eq(have(give('doll2', ['doll1 doll4', '', '']), 0), 'doll1');
  eq(have(give('doll4', ['doll3', '', '']), 0), 'doll3 doll4');
  eq(have(give('doll1', ['doll3 doll2 doll4', '', '']), 0), 'doll4');
});
test('Holy Water: half the ghosts, rounded down, once for every two cards', () => {
  let g = give('water1', ['water2', '', ''], { tok: [[7, 0]] });
  eq([tok(g)[0][0], have(g, 0)], [4, 'water1 water2']);
  g = give('water1', ['water2 water3', '', ''], { tok: [[7, 0]] });
  eq(tok(g)[0][0], 4);
  g.ps[0].tok.g = 8; // a third that stands alone, and a fourth to go with it
  again(g, 'water4', 0);
  eq(tok(g)[0][0], 4);
  again(g, 'water3', 0);
  eq(tok(g)[0][0], 4, 'one more on its own does nothing');
});
// The same player takes one more card, in a fresh room.
function again(g, card, i) {
  Object.assign(g.rooms[0], { id: 'tower', stack: [['tower', 'library']], men: [null, 1, null, 1, null].map((x) => (x === 1 ? (i + 1) % g.ps.length : x)), cards: cards(`${card} eye1 eye1`) });
  Object.assign(g, { pend: null, todo: [], roll: null });
  Math.random = () => 0.9;
  go(g, i, 0); act(g, i, { k: 'take', c: 0 });
}
test('Mask: a ghost for every mask to the one on your right', () => {
  const g = give('mask1', ['mask2 mask3', '', ''], { tok: [[5, 0]] });
  eq(tok(g), [[2, 0], [0, 0], [3, 0]]);
  eq(tok(give('mask1', ['mask2 mask3', '', ''], { tok: [[1, 0]] })), [[0, 0], [0, 0], [1, 0]], 'no more than there are');
});
test('Mirror: a ghost each, three of them go', () => {
  const g = give('mirror1', ['mirror2 mirror3', '', '']);
  eq([tok(g)[0][0], have(g, 0)], [1, '']);
});
test('Music Box: the most points dispel two, ties as well', () => {
  const g = finish(['music1 music3 music2', 'music4 music2', 'music1 music4']);
  eq([have(g, 0), have(g, 1), have(g, 2)], ['music1', '', 'music1 music4']);
});
test('Portrait: one for every pair', () => eq(have(finish(['portrait1 portrait2 portrait3 portrait4 portrait4', '']), 0), 'portrait1 portrait2 portrait3'));
test('Ring: all four', () => {
  eq(have(give('ring1', ['ring2 ring3 ring4', '', '']), 0), '');
  eq(have(give('ring1', ['ring2 ring3 ring4!', '', '']), 0), 'ring1 ring2 ring3', 'dispelled cards do not count');
});
test('Tome: every card of one other kind, for every two tomes', () => {
  const g = give('tome1', ['tome2 cat3 cat4 ring1', '', '']);
  eq([now(g), g.pend && D.view(g, 'p0').choice.can.sort(), D.view(g, 'p1').choice], [['tome', 0], ['cat', 'ring'], null]);
  no(() => act(g, 0, { k: 'tome', t: 'tome' }), /không phải Sách/);
  no(() => act(g, 0, { k: 'tome', t: 'doll' }), /đang có/);
  act(g, 0, { k: 'tome', t: 'cat' });
  eq(have(g, 0), 'ring1 tome1 tome2');
  assert.ok(give('tome1', ['tome2', '', '']).pend?.k !== 'tome', 'nothing to choose');
});
test('Twin: two of the same value', () => eq([have(give('twin3', ['twin3 twin4', '', '']), 0), have(give('twin3', ['twin1 twin4', '', '']), 0)], ['twin4', 'twin1 twin3 twin4']));

/* ---------- The limited edition of the house ---------- */
test('Candles: five kinds in front of you, and the next Candle waits for five of its own', () => {
  const g = give('ring1', ['candle3 candle4 cat1 doll1 twin1', '', '']);
  eq(have(g, 0), 'cat1 doll1 ring1 twin1');
  again(g, 'candle2', 0);
  eq(have(g, 0), 'candle2 cat1 doll1 ring1 twin1', 'the same four kinds have done their work');
  eq(have(give('candle1', ['cat1 doll1 twin1', '', '']), 0), 'candle1 cat1 doll1 twin1');
  eq(have(give('candle1', ['cat1 doll1 twin1 skull2', '', '']), 0), 'cat1 doll1 skull2 twin1');
});
test("Jack-o'-lantern: two of three or more, one when somebody else has three as well", () => {
  eq(have(finish(['pumpkin1 pumpkin3 pumpkin4 pumpkin4', 'pumpkin2 pumpkin2']), 0), 'pumpkin1 pumpkin3');
  const g = finish(['pumpkin1 pumpkin3 pumpkin4', 'pumpkin1 pumpkin3 pumpkin2']);
  eq([have(g, 0), have(g, 1)], ['pumpkin1 pumpkin3', 'pumpkin1 pumpkin2']);
});
test('Raven: two of them change a card for one that was taken out, and it works at once', () => {
  const g = give('raven1', ['raven2 cat4 ring1 ring2 ring3', '', ''], { removed: 'ring4 eye2' });
  eq(now(g), ['raven', 0]);
  const v = D.view(g, 'p0').choice, at = (k) => g.ps[0].cards.find((c) => c.k === k).id;
  eq([v.mine.length, v.cards.map((c) => c.k + c.v), D.view(g, 'p1').choice, D.view(g, 'p1').removed], [4, ['ring4', 'eye2'], null, 2]);
  no(() => act(g, 0, { k: 'raven', mine: at('raven'), id: v.cards[0].id }), /không phải Quạ/);
  act(g, 0, { k: 'raven', mine: at('cat'), id: v.cards[0].id });
  eq([have(g, 0), g.removed.map((c) => c.k + c.v)], ['raven1 raven2', ['cat4', 'eye2']]);
});
test('Skull: all from eleven points on', () => eq([have(give('skull2', ['skull5 skull4', '', '']), 0), have(give('skull2', ['skull4 skull4', '', '']), 0)], ['', 'skull2 skull4 skull4']));
test("Witch's Brew: dispel it for two ghosts, or keep two of them and lose five", () => {
  let g = give('brew4', ['brew3', '', ''], { tok: [[6, 0]] });
  eq([now(g), D.view(g, 'p0').choice.full], [['brew', 0], true]);
  act(g, 0, { k: 'brew', yes: true });
  eq([have(g, 0), tok(g)[0][0]], ['brew3', 8]);
  g = give('brew4', ['brew3', '', ''], { tok: [[6, 0]] });
  act(g, 0, { k: 'brew' });
  eq([have(g, 0), tok(g)[0][0]], ['brew3 brew4', 1]);
});

/* ---------- The castle ---------- */
test('Black Rose: more than the one on your right, all counted at the same moment', () => {
  const g = finish(['rose1 rose3 rose4', 'rose1 rose2 rose3 rose4', 'rose4']); // right of 0 sits 2, right of 1 sits 0
  eq([have(g, 0), have(g, 1), have(g, 2)], ['rose1', 'rose1 rose2', 'rose4']);
});
test('Cloak: three vampires less for you, one more for the others', () => eq(tok(give('cloak1', ['cloak2', '', ''], { tok: [[0, 5], [0, 1]] })), [[0, 2], [0, 2], [0, 1]]));
test('Coffin: a blank opens the way, a bat bites', () => {
  let g = give('coffin3', ['', '', ''], {}, '.');
  eq([have(g, 0), gone(g, 0), tok(g)[0][1]], ['', 'coffin3', 0]);
  g = give('coffin3', ['', '', ''], {}, 'X');
  eq([have(g, 0), tok(g)[0][1]], ['coffin3', 1]);
});
test('Eye: the kind with the most points, after everything else', () => {
  eq(have(finish(['eye4 eye3 eye1 ring4 ring4', '']), 0), 'eye1 ring4 ring4', 'a tie is enough');
  eq(have(finish(['eye4 eye3 ring4 ring4', '']), 0), 'eye3 eye4 ring4 ring4');
  eq(have(finish(['eye2 portrait4 portrait2', '']), 0), 'portrait2', 'the portrait goes first');
});
test('Fang: both go, and the one on your left hands you two vampires', () => {
  const g = give('fang1', ['fang4', '', ''], { tok: [[0, 0], [0, 5], [0, 5]] });
  eq([have(g, 0), tok(g)], ['', [[0, 2], [0, 3], [0, 5]]]);
});
test('Gargoyle: every other four', () => eq(have(give('gargoyle1', ['gargoyle4 gargoyle2 cat4 ring4 ring3', '', '']), 0), 'gargoyle1 gargoyle2 gargoyle4 ring3'));
test('Knife: a card of the one on your right, which works for you; their set can be made again', () => {
  const g = give('knife1', ['knife2 ring1 ring2 ring3', 'cat1', 'ring4 water1 cat2'], { tok: [[0, 0], [0, 0], [8, 0]] });
  eq([now(g), g.pend.t, D.view(g, 'p0').choice.can.length], [['knife', 0], 2, 3]);
  no(() => act(g, 0, { k: 'knife', id: g.ps[1].cards[0].id }), /bên phải/);
  act(g, 0, { k: 'knife', id: g.ps[2].cards[0].id });
  eq([have(g, 0), have(g, 2)], ['knife1 knife2', 'cat2 water1']);
  const h = give('knife1', ['knife2', '', 'water1'], { tok: [[0, 0], [0, 0], [8, 0]] });
  act(h, 0, { k: 'knife', no: true });
  again(h, 'water2', 2);
  eq(tok(h)[2][0], 4);
  Object.assign(h.ps[0], { cards: cards('knife2') });
  again(h, 'knife3', 0);
  act(h, 0, { k: 'knife', id: h.ps[2].cards.find((c) => c.v === 2).id });
  again(h, 'water3', 2);
  eq(tok(h)[2][0], 2, 'one of the two was taken, so the next completes the set again');
});
test('Lockbox: copies kind and text, keeps its points, two vampires; alone again when the card is gone', () => {
  let g = give('lockbox4', ['ring1 ring2 ring3', '', '']);
  eq(now(g), ['box', 0]);
  act(g, 0, { k: 'box', id: g.ps[0].cards[0].id });
  eq([have(g, 0), tok(g)[0][1]], ['', 2], 'the fourth ring');
  g = give('lockbox4', ['scroll3 cat1', '', '']);
  act(g, 0, { k: 'box', id: g.ps[0].cards[0].id });
  eq([have(g, 0), D.view(g, 'p1').ps[0].cards.at(-1).as], ['cat1 lockbox4', undefined], 'the scroll below it had fewer points');
  g = give('lockbox2', ['cat1', '', '']);
  act(g, 0, { k: 'box', no: true });
  eq([have(g, 0), tok(g)[0][1]], ['cat1 lockbox2', 0]);
  // Two on a third one that lies on a knife, counted as a pair of knives: without the knife all three are boxes again.
  g = give('knife1', ['knife3', '', 'knife2 lockbox1 lockbox2 lockbox3 knife4']);
  const [k2, low, a, b, k4] = g.ps[2].cards;
  low.on = k2.id;
  a.on = b.on = low.id;
  a.set = b.set = 1;
  k2.set = k4.set = 2;
  act(g, 0, { k: 'knife', id: k2.id });
  eq([a.set, b.set, k4.set, D.view(g, 'p2').ps[2].cards.map((c) => c.as || c.k)], [undefined, undefined, undefined, ['lockbox', 'lockbox', 'lockbox', 'knife']]);
  // On an amulet it names the same card as that one does.
  const end = finish(['amulet1 amulet2', '']);
  eq(have(end, 0), 'amulet1');
  const t = table({ hands: ['amulet1 amulet2 lockbox2', ''], room: 'tower', deck: '' });
  t.ps[0].cards[2].on = t.ps[0].cards[0].id;
  t.rooms[1].gone = t.rooms[2].gone = true;
  Object.assign(t.rooms[0], { cards: [], men: [1, 1, null, null, null] });
  go(t, 0, 4);
  eq(have(t, 0), 'amulet1', 'two of them say 2');
});
test('Scroll: one with fewer points', () => eq([have(give('scroll3', ['scroll1 scroll2 scroll4', '', '']), 0), have(give('scroll3', ['scroll3', '', '']), 0)], ['scroll1 scroll3 scroll4', 'scroll3 scroll3']));
test('Stake: four dice, a vampire less for each bat', () => eq([tok(give('stake1', ['', '', ''], { tok: [[0, 9]] }, 'XX.X'))[0][1], tok(give('stake1', ['', '', ''], { tok: [[0, 1]] }, 'XXXX'))[0][1]], [6, 0]));
test('Taxidermy: two of yours, one of everybody else’s', () => {
  const g = give('taxidermy1', ['taxidermy3 taxidermy4', 'taxidermy2 taxidermy4', 'cat4']);
  eq([have(g, 0), have(g, 1), have(g, 2)], ['taxidermy1', 'taxidermy2', 'cat4']);
  again(g, 'taxidermy2', 0);
  again(g, 'taxidermy4', 0);
  eq(have(g, 0), 'taxidermy1', 'what was left of the first set counts again');
});
test('Wand: two go, the others take a vampire for each of theirs', () => {
  const g = give('wand1', ['wand3 wand4', 'wand1 wand2!', 'wand1 wand4']);
  eq([have(g, 0), tok(g)], ['wand1', [[0, 0], [0, 1], [0, 2]]]);
});

/* ---------- The limited edition of the castle ---------- */
test('Chalice: a die for each, all but one go at the end', () => {
  const g = give('chalice1', ['chalice2 chalice3', '', ''], {}, 'XX.');
  eq([have(g, 0), tok(g)[0][1]], ['chalice1 chalice2 chalice3', 2]);
  eq(have(finish(['chalice2 chalice3 chalice4', '']), 0), 'chalice2');
});
test('Crucifix: three go, and the others lose two vampires', () => {
  const g = give('crucifix1', ['crucifix2 crucifix3', '', ''], { tok: [[0, 3], [0, 3], [0, 1]] });
  eq([have(g, 0), tok(g)], ['', [[0, 3], [0, 1], [0, 0]]]);
});
test('Garlic: keeps vampires off once, from dice and cards, not from a room', () => {
  const g = table({ hands: ['garlic3 garlic1', '', 'cloak1'], room: 'tower', cs: 'fang1 fang2 fang3', next: 'attic' });
  go(g, 1, 4); go(g, 2, 3);
  dice('XXXX.');
  go(g, 0, 0);
  eq([tok(g)[0], g.ps[0].cards.map((c) => !!c.spent)], [[0, 0], [true, false]]);
  act(g, 0, { k: 'take', c: 0 }); act(g, 2, { k: 'take', c: 1 });
  go(g, 0, 0, 1);
  eq(tok(g)[0], [0, 1], 'the Foyer is a room');
  eq(g.ps[0].cards.map((c) => !!c.spent), [true, false, false]);
  again(g, 'cloak2', 2);
  eq([tok(g)[0], g.ps[0].cards.map((c) => !!c.spent)], [[0, 1], [true, true, false]]);
});
test('Garlic: what is handed over goes back to the pile', () => {
  const g = give('fang1', ['fang4 garlic1', '', ''], { tok: [[0, 0], [0, 5], [0, 0]] });
  eq(tok(g), [[0, 0], [0, 3], [0, 0]]);
});
test('Invitation: two vampires to whoever has the most, three go at the end', () => {
  eq(tok(give('invite1', ['', 'invite1 invite2', 'invite3'], { tok: [[0, 5]] })), [[0, 3], [0, 2], [0, 0]]);
  eq(tok(give('invite1', ['invite2', 'invite1', ''], { tok: [[0, 5]] })), [[0, 5], [0, 0], [0, 0]], 'you alone have the most');
  const g = give('invite1', ['', 'invite1', 'invite3'], { tok: [[0, 5]] });
  eq(now(g), ['invite', 0]);
  no(() => act(g, 0, { k: 'invite', t: 0 }), /chọn một người/);
  act(g, 0, { k: 'invite', t: 2 });
  eq(tok(g), [[0, 3], [0, 0], [0, 2]]);
  const e = finish(['invite1 invite2 invite3 invite4', 'invite1 invite1 invite1 invite1', 'invite4']);
  eq([have(e, 0), have(e, 1), have(e, 2)], ['invite1', 'invite1', 'invite4']);
});
test('Key: the fourth takes away one card of each other kind', () => eq(have(give('key1', ['key2 key3 key4 cat1 cat4 ring2', '', '']), 0), 'cat1 key1 key2 key3 key4'));
test('Ouija Board: pairs go, one left alone brings three ghosts, before the cats look', () => {
  const g = finish(['ouija1 ouija3 ouija4 cat1 cat4', 'ouija4 ouija4'], { tok: [[7, 0], [0, 0]] });
  eq([have(g, 0), have(g, 1), tok(g)[0][0]], ['cat1 cat4 ouija1', '', 10]);
});

/* ---------- The rooms ---------- */
test('Attic, Nursery, Foyer: a token for the place you take', () => {
  let g = table({ room: 'attic' });
  go(g, 0, 0); go(g, 1, 1);
  eq(tok(g), [[1, 0], [0, 0], [0, 0]]);
  g = table({ room: 'nursery', tok: [[2, 0], [0, 0]] });
  go(g, 0, 3);
  eq(tok(g)[0][0], 1);
  g = table({ room: 'foyer' });
  go(g, 0, 3); go(g, 1, 2);
  eq(tok(g), [[0, 1], [0, 0], [0, 0]]);
});
test('Chapel: the third one loses a vampire before the dice', () => {
  const g = table({ room: 'chapel', tok: [[0, 2], [0, 2], [0, 2]] });
  go(g, 0, 3); go(g, 1, 2);
  Math.random = () => 0.9;
  go(g, 2, 1);
  eq(tok(g), [[0, 2], [0, 2], [0, 1]]);
});
test('Basement: the third one may roll all the dice again', () => {
  const g = table({ room: 'basement', cs: 'ring3 ring3 ring3' });
  go(g, 0, 0); go(g, 1, 3);
  dice('XXX...');
  go(g, 2, 2);
  eq([now(g), tok(g)[0][0]], [['reroll', 2], 0]);
  dice('');
  act(g, 2, { k: 'reroll', yes: true });
  eq([now(g), tok(g)[0][0]], [['take', 0], 0]);
  const h = table({ room: 'basement', cs: 'ring3 ring3 ring3' });
  go(h, 0, 0); go(h, 1, 3);
  dice('XXX...');
  go(h, 2, 2); act(h, 2, { k: 'reroll' });
  eq(tok(h)[0][0], 3);
});
test('Hallway: the third one may turn one die', () => {
  const g = table({ room: 'hallway', cs: 'ring3 ring3 ring3' });
  go(g, 0, 0); go(g, 1, 3);
  dice('XX.');
  go(g, 2, 1);
  no(() => act(g, 2, { k: 'flip', d: 3 }), /xúc xắc/);
  act(g, 2, { k: 'flip', d: 2 });
  eq(tok(g).map((x) => x[0]), [3, 0, 2]);
});
test('Roof: bats or blanks are rolled again, and it must be one of them', () => {
  const g = table({ room: 'roof', cs: 'fang3 fang3 ring3' });
  go(g, 0, 0); go(g, 1, 3);
  dice('XX.'); // a ghost, a bat, a blank; then the blank again
  go(g, 2, 1);
  dice('X');
  act(g, 2, { k: 'roof', hit: false });
  eq([tok(g)[0], now(g)], [[1, 2], ['light', 2]]);
});
test('Dungeon: one vampire die more, six at most', () => {
  const n = (cs) => { const g = table({ room: 'dungeon', cs }); go(g, 0, 0); go(g, 1, 1); Math.random = () => 0.9; go(g, 2, 2); return g.fx.filter((f) => f.k === 'roll').at(-1).dice.map((d) => d.f).join(''); };
  eq([n('fang1 fang1 fang1'), n('fang1 fang1 fang3'), n('ring1 ring3 fang3')], ['vvvvvv', 'vvvvvv', 'gggvv']);
});
test('Library: the first card costs a ghost, the last takes one away; in order', () => {
  const g = table({ room: 'tower', cs: 'ring4 ring4 ring4', deck: 'cat4 cat1 doll1', next: 'library', tok: [[0, 0], [3, 0], [0, 0]] });
  g.rooms[0].men = [0, 1, null, null, null];
  Math.random = () => 0.9;
  go(g, 2, 2); act(g, 0, { k: 'take', c: 0 }); act(g, 1, { k: 'take', c: 1 });
  eq(g.rooms[0].cards.map((c) => c.k + c.v), ['cat1', 'doll1', 'cat4'], 'of equal cards the one drawn first comes first');
  go(g, 0, 0); go(g, 1, 1);
  Math.random = () => 0.9;
  go(g, 2, 2);
  act(g, 0, { k: 'take', c: 0 }); act(g, 1, { k: 'take', c: 2 });
  eq(tok(g).map((x) => x[0]), [1, 2, 0]);
});
test('Secret Passage: whoever goes in sees the third card, nobody else', () => {
  const g = table({ room: 'tower', cs: 'ring4 ring4 ring4', deck: 'cat4 cat1 doll1', next: 'passage' });
  g.rooms[0].men = [0, 1, null, null, null];
  Math.random = () => 0.9;
  go(g, 2, 2); act(g, 0, { k: 'take', c: 0 }); act(g, 1, { k: 'take', c: 1 });
  const see = (i) => D.view(g, 'p' + i).rooms[0].cards[2].k;
  eq([see(0), see(1), see(2)], [undefined, undefined, undefined]);
  go(g, 0, 0);
  eq([see(0), see(1), see(2)], ['doll', undefined, undefined]);
  go(g, 1, 1);
  eq([see(0), see(1), see(2)], ['doll', 'doll', undefined]);
  go(g, 2, 2);
  eq([see(0), see(1), see(2)], ['doll', 'doll', 'doll']);
});
test('Closet: somebody at the bottom is a flashlight more for the others', () => {
  const g = table({ room: 'closet', cs: 'ring3 ring3 ring3' });
  go(g, 0, 0); go(g, 1, 3);
  eq(D.view(g, 'p0').rooms[0].lights, [1, 2, 3, 3]);
  dice('XXX');
  go(g, 2, 1);
  eq(tok(g).map((x) => x[0]), [2, 0, 1]);
});
test('Crawlspace and Tower: three and five spaces', () => {
  const g = table({ room: 'crawl' }), h = table({ room: 'tower' });
  eq([D.view(g, 'p0').rooms[0].can, D.view(h, 'p0').rooms[0].can], [[0, 1, 2], [0, 1, 2, 3, 4]]);
});
test('Dining Room: the top only for the third', () => {
  const g = table({ room: 'dining' });
  no(() => go(g, 0, 0), /người vào thứ ba/);
  go(g, 0, 1); go(g, 1, 3);
  go(g, 2, 0);
  eq(g.phase, 'play');
});
test('Kitchen: nobody chooses', () => {
  const g = table({ room: 'kitchen', cs: 'ring1 cat2 ring4' });
  go(g, 0, 3); go(g, 1, 0);
  Math.random = () => 0.9;
  go(g, 2, 1);
  eq([have(g, 1), have(g, 2), have(g, 0), g.pend], ['ring1', 'cat2', 'ring4', null]);
});
test('Bedroom: the top of the deck instead, and what is left stays for the next room', () => {
  const g = table({ room: 'bedroom', cs: 'ring1 cat2 ring4', deck: 'doll1 doll2 doll3 doll4', next: 'attic' });
  go(g, 0, 0); go(g, 1, 1);
  Math.random = () => 0.9;
  go(g, 2, 2);
  eq(D.view(g, 'p0').choice.can, [0, 1, 2, 'deck']);
  act(g, 0, { k: 'take', c: 'deck' }); act(g, 1, { k: 'take', c: 0 }); act(g, 2, { k: 'take', c: 'deck' });
  eq([have(g, 0), have(g, 2)], ['doll1', 'doll2']);
  eq([g.rooms[0].id, g.rooms[0].cards.map((c) => c.k + c.v), g.deck.length], ['attic', ['cat2', 'ring4', 'doll3'], 1]);
});
test('Bedroom with the deck used up: what is left is still taken, and somebody goes without', () => {
  const g = table({ room: 'bedroom', cs: 'ring1 cat2 ring4', deck: 'doll1', next: 'tower' });
  go(g, 0, 0); go(g, 1, 1);
  Math.random = () => 0.9;
  go(g, 2, 2);
  act(g, 0, { k: 'take', c: 'deck' }); act(g, 1, { k: 'take', c: 0 }); act(g, 2, { k: 'take', c: 1 });
  eq([g.rooms[0].gone, g.rooms[0].cards.length], [false, 1]);
  go(g, 0, 0); go(g, 1, 1); go(g, 2, 2);
  eq([have(g, 0), have(g, 1), g.rooms[0].gone], ['doll1 ring4', 'ring1', true]);
});
test('Crypt: one of yours for one of the same value there', () => {
  const g = table({ hands: ['cat4 ring2 ring2 ring2', '', ''], room: 'crypt', cs: 'ring4 ring1 doll3' });
  go(g, 0, 2);
  eq([now(g), D.view(g, 'p0').choice.pairs.length], [['crypt', 0], 1]);
  no(() => act(g, 0, { k: 'crypt', mine: g.ps[0].cards[1].id, c: 0 }), /cùng điểm/);
  act(g, 0, { k: 'crypt', mine: g.ps[0].cards[0].id, c: 0 });
  eq([have(g, 0), gone(g, 0), g.rooms[0].cards[0].k, g.turn], ['', 'ring2 ring2 ring2 ring4', 'cat', 1], 'the ring works at once');
  const h = table({ hands: ['cat4', '', ''], room: 'crypt', cs: 'ring1 ring1 doll3' });
  go(h, 0, 2);
  eq([h.pend, h.turn], [null, 1], 'nothing fits');
});
test('Yard: one card there goes under the deck', () => {
  const g = table({ room: 'yard', cs: 'ring4 ring1 doll3', deck: 'cat1 cat2' });
  go(g, 0, 2);
  eq(now(g), ['yard', 0]);
  act(g, 0, { k: 'yard', c: 0 });
  eq([g.rooms[0].cards.map((c) => c.k + c.v), g.deck.map((c) => c.k + c.v)], [['cat1', 'ring1', 'doll3'], ['cat2', 'ring4']]);
  const h = table({ room: 'yard', deck: '' });
  go(h, 0, 2);
  eq(h.pend, null);
});

/* ---------- The end, and people who leave ---------- */
test('the most tokens cost a curse for every two, ghosts and vampires each; ties pay too', () => {
  const g = finish(['ring4', 'ring1', 'ring1'], { tok: [[4, 9], [4, 6], [1, 6]] });
  eq(g.score.map((s) => [s.cards, s.g, s.v, s.sum]), [[4, 2, 4, 10], [1, 2, 0, 3], [1, 0, 0, 1]]);
  eq(g.winners, [2]);
});
test('a tie: fewer tokens win, then they share it', () => {
  eq(finish(['ring2', 'ring2', 'ring4'], { tok: [[1, 0], [0, 0], [9, 0]] }).winners, [1]);
  eq(D.outcome(finish(['ring2', 'ring2', 'ring4'], { tok: [[1, 0], [1, 0], [9, 0]] })), ['p0', 'p1']);
});
test('somebody walks out: their friends go with them, the others play on', () => {
  const g = table({ room: 'tower', cs: 'ring1 cat2 ring4' });
  go(g, 0, 0); go(g, 1, 1);
  Math.random = () => 0.9;
  go(g, 2, 2);
  eq(now(g), ['take', 0]);
  D.gone(g, 'p0');
  eq([now(g), g.ps[0].left, D.isOut(g, 'p0')], [['take', 1], true, true]);
  act(g, 1, { k: 'take', c: 0 }); act(g, 2, { k: 'take', c: 0 + 1 });
  eq([g.turn, g.rooms[0].cards.map((c) => c.k + c.v)], [1, ['ring4', 'eye4', 'eye4']], 'the card nobody took stays');
  D.gone(g, 'p1');
  eq([g.phase, D.outcome(g)], ['over', ['p2']]);
});
test('time runs out: the machine chooses', () => {
  const g = table();
  clock = g.at + D.TURN_TIMEOUT + 10;
  assert.ok(D.tick(g));
  eq(g.rooms.flatMap((R) => R.men).filter((x) => x === 0).length, 1);
  assert.match(log(g), /hết giờ/);
});
test('an answer to a question that is over does nothing', () => {
  const g = give('tome1', ['tome2 cat3 ring1', '', '']), n = D.view(g, 'p0').choice.n;
  act(g, 0, { k: 'tome', t: 'cat', n: n - 1 });
  eq(now(g), ['tome', 0]);
  act(g, 0, { k: 'tome', t: 'cat', n });
  eq(have(g, 0), 'ring1 tome1 tome2');
});
console.log(`OK: ${count} cases of Đừng Vào Đó`);
