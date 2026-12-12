// BANG! by the book: the printed deck, and every character and event one after the other.
// Run: node test/bang-rules.mjs
import assert from 'node:assert/strict';
import * as B from '../public/games/mien-tay.js';

let n = 0, id = 1000;
const test = (name, run) => {
  try {
    run();
    n++;
  } catch (e) {
    console.error(`FAIL: ${name}\n`, e);
    process.exit(1);
  }
};
const card = (k, s = 'c', r = 14) => ({ id: id++, k, s, r });
const cards = (...ks) => ks.map((k) => (typeof k === 'string' ? card(k) : k));
// A table of people p0, p1, … with given characters; p0 is the Sheriff, has the turn and is past the start of it.
// Everybody has 4 health, an empty hand and nothing in front of them unless told otherwise.
function table(chs, over = {}, opts = {}) {
  const g = B.create({ ...B.defaults(), seats: chs.length, chars2: true, cards2: true, ...opts }, chs.map((_, i) => ({ id: 'p' + i, name: 'P' + i })));
  const roles = ['sheriff', 'outlaw', 'outlaw', 'traitor', 'deputy', 'outlaw'];
  g.q = [];
  g.discard.push(...g.ps.flatMap((p) => [...p.hand, ...p.eq]));
  g.ps = chs.map((ch, i) => ({ id: 'p' + i, name: 'P' + i, bot: false, alive: true, role: roles[i], ch, hp: 4, max: 4, hand: [], eq: [], gold: 0, items: [], rep: 0, ...over[i] })).map((p) => ({ ...p, hand: [...p.hand], eq: [...p.eq] }));
  return Object.assign(g, { turn: 0, st: 'main', pi: 9, shots: 0, played: 0, used: {}, round: 1, ev: null, evDeck: [] });
}
const N = 'bay-tia'; // somebody whose ability does not matter where they are used
const act = (g, i, a) => B.act(g, 'p' + i, a, false);
const play = (g, i, c, more) => act(g, i, { k: 'play', id: c.id, ...more });
const top = (g, ...cs) => g.deck.push(...cs.reverse()); // the first one named is drawn first
const ask = (g, i) => B.view(g, 'p' + i).ask;
const nextTurn = (g, i, before = () => {}) => { // let the turn come round to player i
  g.turn = (i + g.ps.length - 1) % g.ps.length;
  before();
  act(g, g.turn, { k: 'end' });
};
const refused = (run) => assert.throws(run, (e) => !!e.msg);

test('the deck', () => {
  const d = B.newDeck({}), by = (f) => d.filter(f).length;
  assert.equal(d.length, 80);
  assert.equal(by((c) => c.k === 'shot'), 25);
  assert.deepEqual(['h', 'd', 'c', 's'].map((s) => by((c) => c.s === s)).reduce((a, b) => a + b), 80);
  assert.ok(d.every((c) => c.r >= 2 && c.r <= 14));
  assert.equal(by((c) => c.k === 'shot' && c.s === 'd'), 13);
  assert.ok(d.find((c) => c.k === 'dyn').s === 'h');
});

test('sixteen characters, with the health on their cards', () => {
  const base = Object.entries(B.CHARS).filter(([, c]) => !c.pack && !c.gold);
  assert.equal(base.length, 16);
  assert.deepEqual(base.filter(([, c]) => c.hp === 3).map(([, c]) => c.n).sort(), ['El Gringo', 'Paul Regret']);
});

test('one Bang! a turn; Willy the Kid and Volcanic have no limit', () => {
  const three = () => cards('shot', 'shot', 'shot');
  for (const [ch, eq, many] of [[N, [], false], ['be-le', [], true], [N, cards('w1'), true]]) {
    const hand = three(), g = table([ch, 'be-le', N, N], { 0: { hand, eq }, 1: { hp: 4 } });
    play(g, 0, hand[0], { t: 1 });
    if (many) {
      play(g, 0, hand[1], { t: 1 });
      play(g, 0, hand[2], { t: 1 });
      assert.equal(g.ps[1].hp, 1);
    } else refused(() => play(g, 0, hand[1], { t: 1 }));
  }
});

test('Bart Cassidy draws for every life he loses, also from Dynamite and after a Beer saved him', () => {
  const s = cards('shot')[0], g = table([N, 'bart', N, N], { 0: { hand: [s] } });
  play(g, 0, s, { t: 1 });
  assert.deepEqual([g.ps[1].hp, g.ps[1].hand.length], [3, 1]);
  const boom = table([N, 'bart', N, N], { 1: { eq: cards('dyn') } });
  top(boom, card('mail', 's', 5), ...cards('shot', 'shot', 'shot'), ...cards('beer', 'beer'));
  nextTurn(boom, 1);
  assert.deepEqual([boom.ps[1].hp, boom.ps[1].hand.length], [1, 5]); // three for the life, two for the turn
  const t = cards('shot')[0], low = table([N, 'bart', N, N], { 0: { hand: [t] }, 1: { hp: 1, hand: cards('beer') } });
  play(low, 0, t, { t: 1 });
  assert.equal(low.ps[1].hand.length, 1, 'not before it is clear that he lives');
  act(low, 1, { k: 'resp', use: 'beer' });
  assert.deepEqual([low.ps[1].hp, low.ps[1].hand.length], [1, 1]);
});

test('Black Jack shows his second card and draws a third when it is red', () => {
  for (const [s, want] of [['h', 3], ['d', 3], ['s', 2]]) {
    const g = table([N, 'sau-bac', N, N]);
    top(g, card('shot'), card('shot', s));
    nextTurn(g, 1);
    assert.equal(g.ps[1].hand.length, want);
  }
});

test('Calamity Janet: Bang! is Missed! and Missed! is Bang!', () => {
  const m1 = cards('dodge', 'dodge'), s = cards('shot'), g = table(['ut-gan', 'ut-gan', N, N], { 0: { hand: m1 }, 1: { hand: s } });
  play(g, 0, m1[0], { t: 1 });
  assert.deepEqual(ask(g, 1).opts, ['dodge']);
  act(g, 1, { k: 'resp', use: 'dodge' });
  assert.equal(g.ps[1].hp, 4);
  refused(() => play(g, 0, m1[1], { t: 1 })); // that was her one Bang!
});

test('El Gringo takes a card from whoever hurt him, but not for a Duel he started', () => {
  const s = cards('shot', 'beer'), g = table([N, 'gringo', N, N], { 0: { hand: s } });
  play(g, 0, s[0], { t: 1 });
  assert.deepEqual([g.ps[0].hand.length, g.ps[1].hand.length, g.ps[1].hand[0].k], [0, 1, 'beer']);
  const d = cards('duel'), h = table(['gringo', N, N, N], { 0: { hand: d }, 1: { hand: cards('shot', 'beer') } });
  play(h, 0, d[0], { t: 1 });
  act(h, 1, { k: 'resp', use: 'shot' });
  assert.deepEqual([h.ps[0].hp, h.ps[0].hand.length, h.ps[1].hand.length], [3, 0, 1]);
});

test('Jesse Jones may draw his first card from a hand', () => {
  const g = table([N, 'chi-dao', N, N], { 2: { hand: cards('beer') } });
  nextTurn(g, 1);
  assert.deepEqual([ask(g, 1).kind, ask(g, 1).list], ['jesse', [2]]);
  refused(() => act(g, 1, { k: 'resp', use: 'hand', id: 3 }));
  act(g, 1, { k: 'resp', use: 'hand', id: 2 });
  assert.deepEqual([g.ps[1].hand.length, g.ps[2].hand.length, g.ps[1].hand.some((c) => c.k === 'beer')], [2, 0, true]);
});

test('Jourdonnais always has a Barrel, and a real one on top', () => {
  const s = cards('shot'), g = table([N, 'jour', N, N], { 0: { hand: s, ch: 'be-le' } });
  top(g, card('mail', 'h'));
  play(g, 0, s[0], { t: 1 });
  assert.equal(g.ps[1].hp, 4);
  const t = cards('shot'), two = table(['be-le', 'jour', N, N], { 0: { hand: t }, 1: { eq: cards('barrel') } });
  top(two, card('mail', 's'), card('mail', 'h'));
  play(two, 0, t[0], { t: 1 });
  assert.equal(two.ps[1].hp, 4);
});

test('Kit Carlson picks two of the top three, and only he sees them', () => {
  const g = table([N, 'ba-rau', N, N]), [a, b, c] = cards('shot', 'beer', 'jail');
  top(g, a, b, c);
  nextTurn(g, 1);
  assert.deepEqual(ask(g, 1).cards.map((x) => x.k), ['shot', 'beer', 'jail']);
  assert.ok(!JSON.stringify(B.view(g, 'p2')).includes(`"id":${b.id}`));
  act(g, 1, { k: 'resp', use: 'pick', id: a.id });
  act(g, 1, { k: 'resp', use: 'pick', id: c.id });
  assert.deepEqual([g.ps[1].hand.map((x) => x.k), g.deck.at(-1).id, g.st], [['shot', 'jail'], b.id, 'main']);
});

test('Lucky Duke flips two cards and takes the better one', () => {
  const g = table([N, 'thay-dong', N, N], { 1: { eq: cards('jail') } });
  top(g, card('mail', 's'), card('mail', 'h'));
  nextTurn(g, 1);
  assert.deepEqual([g.turn, g.st], [1, 'main']);
});

test('Paul Regret is further away, Rose Doolan sees everybody closer', () => {
  const g = table([N, 'bon-thep', N, N, N]);
  assert.deepEqual([B.dist(g, 0, 1), B.dist(g, 1, 0)], [2, 1]);
  const r = table(['mat-ung', N, N, N, N]);
  assert.deepEqual([B.dist(r, 0, 2), B.dist(r, 2, 0), B.dist(r, 0, 1)], [1, 2, 1]);
});

test('Pedro Ramirez may take the top of the discard pile', () => {
  const g = table([N, 'pedro', N, N]), b = card('beer');
  g.discard.push(b);
  nextTurn(g, 1);
  act(g, 1, { k: 'resp', use: 'top' });
  assert.deepEqual([g.ps[1].hand.length, g.ps[1].hand.includes(b)], [2, true]);
});

test('Sid Ketchum: two cards for one life, also to stay alive', () => {
  const hand = cards('mail', 'mail', 'jail'), g = table(['tu-nhan', N, N, N], { 0: { hand, hp: 2 } });
  refused(() => act(g, 0, { k: 'skill', s: 'sid', ids: [hand[0].id] }));
  act(g, 0, { k: 'skill', s: 'sid', ids: [hand[0].id, hand[1].id] });
  assert.deepEqual([g.ps[0].hp, g.ps[0].hand.length], [3, 1]);
  const s = cards('shot'), d = table([N, 'tu-nhan', N, N], { 0: { hand: s }, 1: { hp: 1, hand: cards('jail', 'mail') } });
  play(d, 0, s[0], { t: 1 });
  assert.deepEqual(ask(d, 1).opts, ['sid']);
  act(d, 1, { k: 'resp', use: 'sid' });
  assert.deepEqual([d.ps[1].alive, d.ps[1].hp, d.ps[1].hand.length], [true, 1, 0]);
});

test('Slab the Killer wants two Missed!; a Barrel counts as one', () => {
  const s = cards('shot'), g = table(['bay-tia', N, N, N], { 0: { hand: s }, 1: { hand: cards('dodge') } });
  play(g, 0, s[0], { t: 1 });
  assert.deepEqual([g.ps[1].hp, g.ps[1].hand.length], [3, 1]);
  const t = cards('shot'), h = table(['bay-tia', N, N, N], { 0: { hand: t }, 1: { hand: cards('dodge'), eq: cards('barrel') } });
  top(h, card('mail', 'h'));
  play(h, 0, t[0], { t: 1 });
  act(h, 1, { k: 'resp', use: 'dodge' });
  assert.equal(h.ps[1].hp, 4);
});

test('Suzy Lafayette draws as soon as her hand is empty, in a Duel only afterwards', () => {
  const hand = cards('scope'), g = table(['chin-bai', N, N, N], { 0: { hand } });
  play(g, 0, hand[0]);
  assert.equal(g.ps[0].hand.length, 1);
  const d = cards('duel'), h = table([N, 'chin-bai', N, N], { 0: { hand: [...d, ...cards('shot')] }, 1: { hand: cards('shot') } });
  top(h, card('shot'));
  play(h, 0, d[0], { t: 1 });
  act(h, 1, { k: 'resp', use: 'shot' });
  act(h, 0, { k: 'resp', use: 'shot' });
  assert.deepEqual([h.ps[1].hp, h.ps[1].hand.length], [3, 1]);
});

test('Vulture Sam takes everything of whoever is eliminated', () => {
  const s = cards('shot'), g = table([N, N, 'hai-lua', N, N], { 0: { hand: s }, 1: { hp: 1, hand: cards('jail', 'mail'), eq: cards('scope') } });
  play(g, 0, s[0], { t: 1 });
  assert.deepEqual([g.ps[1].alive, g.ps[2].hand.length, g.ps[0].hand.length], [false, 3, 3]); // and three for an Outlaw
});

test('Dodge City: Molly, Sean, Joe, Elena, Pete', () => {
  const s = cards('shot'), g = table([N, 'co-sao', N, N], { 0: { hand: s, ch: 'be-le' }, 1: { hand: cards('dodge') } });
  play(g, 0, s[0], { t: 1 });
  act(g, 1, { k: 'resp', use: 'dodge' });
  assert.deepEqual([g.ps[1].hp, g.ps[1].hand.length], [4, 1]);
  const ten = table(['lao-tho', N, N, N], { 0: { hand: cards(...Array(11).fill('jail')) } });
  act(ten, 0, { k: 'end' });
  assert.deepEqual([ten.st, B.view(ten, 'p0').limit], ['discard', 10]);
  const beer = cards('beer'), joe = table(['tam-thuoc', N, N, N], { 0: { hand: beer, hp: 1 } });
  play(joe, 0, beer[0]);
  assert.equal(joe.ps[0].hp, 3);
  const t = cards('shot'), keep = cards('beer', 'mail'), el = table(['be-le', 'ong-mo', N, N], { 0: { hand: t }, 1: { hand: keep } });
  play(el, 0, t[0], { t: 1 });
  act(el, 1, { k: 'resp', use: 'dodge', id: keep[1].id });
  assert.deepEqual([el.ps[1].hp, el.ps[1].hand.map((c) => c.k)], [4, ['beer']]);
  const pete = table([N, 'chu-tiem', N, N]);
  nextTurn(pete, 1);
  assert.equal(pete.ps[1].hand.length, 3);
});

test('Dodge City: Greg Digger, Herb Hunter, Apache Kid, Belle Star, Chuck Wengam', () => {
  const s = cards('shot'), g = table([N, N, 'co-dan', 'lao-san', N], { 0: { hand: s }, 1: { hp: 1 }, 2: { hp: 1 } });
  play(g, 0, s[0], { t: 1 });
  assert.deepEqual([g.ps[2].hp, g.ps[3].hand.length], [3, 2]);
  const d = card('shot', 'd'), c = card('shot', 's'), a = table(['be-le', 'ke-la', N, N], { 0: { hand: [d, c] } });
  refused(() => play(a, 0, d, { t: 1 }));
  play(a, 0, c, { t: 1 });
  assert.equal(a.ps[1].hp, 3);
  const t = cards('shot'), b = table(['ba-goa', N, N, N], { 0: { hand: t }, 1: { eq: cards('horse', 'barrel') } });
  play(b, 0, t[0], { t: 1 });
  assert.equal(b.ps[1].hp, 3, 'neither the Mustang nor the Barrel helps in her turn');
  const k = table(['cuoi-khay', N, N, N], { 0: { hp: 2 } });
  act(k, 0, { k: 'skill', s: 'chuck' });
  assert.deepEqual([k.ps[0].hp, k.ps[0].hand.length], [1, 2]);
  refused(() => act(k, 0, { k: 'skill', s: 'chuck' }));
});

test('Vera Custer borrows an ability until her next turn', () => {
  const g = table([N, 'so-hien', 'be-le', N]);
  nextTurn(g, 1);
  assert.deepEqual([ask(g, 1).kind, ask(g, 1).list], ['copy', [2, 3, 0]]);
  act(g, 1, { k: 'resp', use: 'pick', id: 2 });
  const v = B.view(g, 'p1');
  assert.deepEqual([v.shotLimit, v.ps[1].as], [99, 'be-le']);
});

test('Madam Yto comes with Gold Rush and draws for every Beer', () => {
  for (let k = 0; k < 40; k++) assert.ok(!B.create({ ...B.defaults(), seats: 8, chars2: true }, [{ id: 'a', name: 'A' }]).ps.some((p) => p.ch === 'hong-quan'));
  const beer = cards('beer'), g = table([N, 'hong-quan', N, N], { 0: { hand: beer, hp: 1 } });
  play(g, 0, beer[0]);
  assert.equal(g.ps[1].hand.length, 1);
});

/* ---------- Dodge City: the cards ---------- */
test('forty more cards', () => {
  const d = B.newDeck({ cards2: true }), by = (f) => d.filter(f).length;
  assert.deepEqual([d.length, by((c) => c.k === 'shot'), by((c) => c.k === 'beer'), by((c) => B.CARDS[c.k].green), by((c) => c.k === 'plate')], [120, 29, 8, 14, 2]);
});

test('Whisky, Tequila and Brawl cost another card, and Whisky saves nobody at the last moment', () => {
  const hand = cards('whiskey', 'jail', 'fire', 'mail', 'tequila', 'store'), g = table([N, N, N, N], { 0: { hand, hp: 1 }, 1: { hand: cards('beer') }, 2: { eq: cards('scope') }, 3: { hand: cards('beer'), eq: cards('horse', 'w2'), hp: 2 } });
  refused(() => play(g, 0, hand[0]));
  play(g, 0, hand[0], { plus: hand[1].id });
  assert.deepEqual([g.ps[0].hp, g.ps[0].hand.length], [3, 4]);
  // Brawl: where there is a choice, whoever played it chooses, one opponent after the other.
  play(g, 0, hand[2], { plus: hand[3].id });
  assert.deepEqual([g.ps[1].hand.length, g.ps[2].eq.length, ask(g, 0).kind, ask(g, 0).t], [0, 0, 'brawl', 3]);
  act(g, 0, { k: 'resp', use: 'eq', id: g.ps[3].eq[1].id });
  assert.deepEqual(g.ps[3].eq.map((c) => c.k), ['horse']);
  play(g, 0, hand[4], { plus: hand[5].id, t: 3 });
  assert.equal(g.ps[3].hp, 3);
  const s = cards('shot'), w = table([N, N, N, N], { 0: { hand: s }, 1: { hp: 1, hand: cards('whiskey', 'jail') } });
  play(w, 0, s[0], { t: 1 });
  assert.equal(w.ps[1].alive, false);
});

test('Punch, Springfield and Rag Time', () => {
  const hand = cards('punch', 'spring', 'mail', 'rag', 'jail'), g = table([N, N, N, N, N], { 0: { hand }, 2: { hand: cards('beer') } });
  refused(() => play(g, 0, hand[0], { t: 2 })); // only next door
  play(g, 0, hand[0], { t: 1 });
  play(g, 0, hand[1], { t: 3, plus: hand[2].id });
  play(g, 0, hand[3], { t: 2, pick: 'hand', plus: hand[4].id });
  assert.deepEqual([g.ps[1].hp, g.ps[3].hp, g.shots, g.ps[0].hand.map((c) => c.k)], [3, 3, 0, ['beer']], 'none of them is the Bang! of the turn');
});

test('Dodge and Bible are a Missed! and a card more', () => {
  const s = cards('shot'), g = table(['be-le', N, N, N], { 0: { hand: s }, 1: { hand: cards('duck') } });
  play(g, 0, s[0], { t: 1 });
  act(g, 1, { k: 'resp', use: 'dodge' });
  assert.deepEqual([g.ps[1].hp, g.ps[1].hand.length], [4, 1]);
  const t = cards('shot'), h = table(['be-le', N, N, N], { 0: { hand: t }, 1: { eq: cards('bible', 'plate') } });
  play(h, 0, t[0], { t: 1 });
  assert.deepEqual(ask(h, 1).greens.map((c) => c.k), ['bible', 'plate']);
  act(h, 1, { k: 'resp', use: 'dodge', id: ask(h, 1).greens[0].id });
  assert.deepEqual([h.ps[1].hp, h.ps[1].hand.length, h.ps[1].eq.map((c) => c.k)], [4, 1, ['plate']]);
});

test('green cards wait for a turn, and then do what they show', () => {
  const pony = cards('pony'), g = table([N, N, N, N], { 0: { hand: pony } });
  play(g, 0, pony[0]);
  assert.deepEqual([g.ps[0].eq[0].fresh, B.view(g, 'p0').uses], [true, {}]);
  refused(() => act(g, 0, { k: 'use', id: pony[0].id }));
  act(g, 0, { k: 'end' });
  assert.equal(g.ps[0].eq[0].fresh, undefined);
  nextTurn(g, 0);
  act(g, 0, { k: 'use', id: pony[0].id });
  assert.deepEqual([g.ps[0].eq.length, g.ps[0].hand.length], [0, 5]);
  const run = (k, over, a) => {
    const c = cards(k), t = table([N, N, N, N, N], { 0: { eq: c, ...over?.[0] }, ...(over && Object.fromEntries(Object.entries(over).filter(([i]) => i > 0))) });
    act(t, 0, { k: 'use', id: c[0].id, ...a });
    return t;
  };
  assert.equal(run('knife', null, { t: 1 }).ps[1].hp, 3);
  refused(() => run('knife', null, { t: 2 }));
  assert.deepEqual(((x) => [x.ps[1].hp, x.ps[0].hand.length])(run('derr', null, { t: 1 })), [3, 1]);
  assert.equal(run('buffalo', null, { t: 2 }).ps[2].hp, 3);
  refused(() => run('pepper', null, { t: 2 }));
  assert.deepEqual(run('howit').ps.map((p) => p.hp), [4, 3, 3, 3, 3]);
  assert.equal(run('canteen', { 0: { hp: 2 } }).ps[0].hp, 3);
  assert.deepEqual(run('cone', { 2: { hand: cards('beer') } }, { t: 2, pick: 'hand' }).ps.map((p) => p.hand.length), [1, 0, 0, 0, 0]);
  assert.deepEqual(run('cancan', { 2: { hand: cards('beer') } }, { t: 2, pick: 'hand' }).ps.map((p) => p.hand.length), [0, 0, 0, 0, 0]);
});

test('Slab needs two Missed! for a Bang! only; Hideout and Binocular add up with Mustang and Scope', () => {
  const p = cards('punch'), g = table(['bay-tia', N, N, N], { 0: { hand: p }, 1: { hand: cards('dodge') } });
  play(g, 0, p[0], { t: 1 });
  act(g, 1, { k: 'resp', use: 'dodge' });
  assert.equal(g.ps[1].hp, 4);
  const d = table([N, N, N, N], { 0: { eq: cards('scope', 'bino') }, 1: { eq: cards('horse', 'hideout') } });
  assert.deepEqual([B.dist(d, 0, 1), B.dist(d, 2, 1), B.dist(d, 1, 3)], [1, 3, 2]);
});

test('Bill Noface, Doc Holyday, Jose Delgado, Pat Brennan', () => {
  const b = table([N, 'bill', N, N], { 1: { hp: 1 } });
  nextTurn(b, 1);
  assert.equal(b.ps[1].hand.length, 4);
  const hand = [card('beer', 'd'), card('mail', 'd'), card('jail', 's')], d = table(['doc', 'ke-la', N, N], { 0: { hand } });
  refused(() => act(d, 0, { k: 'skill', s: 'doc', t: 1, ids: [hand[0].id, hand[1].id] })); // nothing but ♦ against Apache Kid
  act(d, 0, { k: 'skill', s: 'doc', t: 1, ids: [hand[0].id, hand[2].id] });
  assert.deepEqual([d.ps[1].hp, d.shots, B.view(d, 'p0').skills], [3, 0, []]);
  const blue = cards('scope', 'jail', 'w2', 'pony'), j = table(['jose', N, N, N], { 0: { hand: blue } });
  refused(() => act(j, 0, { k: 'skill', s: 'jose', ids: [blue[3].id] })); // green, not blue
  act(j, 0, { k: 'skill', s: 'jose', ids: [blue[0].id] });
  act(j, 0, { k: 'skill', s: 'jose', ids: [blue[1].id] });
  assert.equal(j.ps[0].hand.length, 6);
  refused(() => act(j, 0, { k: 'skill', s: 'jose', ids: [blue[2].id] }));
  const p = table([N, 'pat', N, N], { 2: { eq: cards('w5') } });
  nextTurn(p, 1);
  act(p, 1, { k: 'resp', use: 'card', id: p.ps[2].eq[0].id });
  assert.deepEqual([p.ps[1].hand.map((c) => c.k), p.ps[2].eq.length, p.st], [['w5'], 0, 'main']);
});

test('Vulture Sam and Vera Custer share what is left behind', () => {
  const s = cards('shot'), g = table([N, N, 'hai-lua', 'so-hien', N], { 0: { hand: s }, 1: { hp: 1, hand: cards('beer', 'mail'), eq: cards('scope') }, 3: { as: 'hai-lua' } });
  g.ev = 'heat';
  g.o.events = true; // no Beer, so that player 1 is gone for certain
  play(g, 0, s[0], { t: 1 });
  assert.deepEqual([g.ps[2].hand.length, g.ps[3].hand.length], [2, 1]);
});

/* ---------- Gold Rush ---------- */
const mine = (chs, over, shop = []) => {
  const g = table(chs, over, { gold: true });
  g.shop = shop.map((k, i) => ({ id: 900 + i, k }));
  return g;
};
const gear = (...ks) => ks.map((k) => ({ id: id++, k }));
test('twenty-four pieces of equipment, no nuggets to begin with', () => {
  assert.equal(Object.values(B.ITEMS).reduce((n, x) => n + x.n2, 0), 24);
  const g = B.create({ ...B.defaults(), seats: 5, gold: true }, [{ id: 'a', name: 'A' }]);
  assert.ok(g.ps.every((p) => p.gold === 0) && g.shop.length === 3);
  assert.equal(Object.values(B.CHARS).filter((c) => c.gold).length, 8);
});

test('a nugget for every life taken, and for a Beer', () => {
  const hand = cards('shot', 'beer'), g = mine([N, N, N, N], { 0: { hand } });
  play(g, 0, hand[0], { t: 1 });
  assert.equal(g.ps[0].gold, 1);
  act(g, 0, { k: 'gold', id: hand[1].id });
  assert.deepEqual([g.ps[0].gold, g.ps[0].hand.length], [2, 0]);
});

test('Shot, Bottle, Pardner, Rhum, Union Pacific', () => {
  const buy = (k, a = {}, over = {}) => {
    const g = mine([N, N, N, N, N], { 0: { gold: 5, hp: 1 }, 1: { hp: 2, hand: cards('mail') }, ...over }, [k]);
    act(g, 0, { k: 'buy', i: 0, ...a });
    return g;
  };
  assert.deepEqual(((g) => [g.ps[1].hp, g.ps[0].gold, g.shop.length])(buy('sip', { t: 1 })), [3, 4, 3]);
  assert.equal(buy('bottle', { as: 'beer' }).ps[0].hp, 2);
  const shot = buy('bottle', { as: 'shot', t: 1 });
  assert.deepEqual([shot.ps[1].hp, shot.shots, shot.ps[0].gold], [1, 0, 4]); // 5, less 2, and 1 for the wound
  assert.equal(buy('bottle', { as: 'steal', t: 1, pick: 'hand' }).ps[0].hand.length, 1);
  refused(() => buy('bottle', { as: 'shot', t: 2 }));
  assert.equal(buy('pard', { as: 'sabot', t: 1, pick: 'hand' }).ps[1].hand.length, 0);
  assert.equal(buy('pard', { as: 'duel', t: 2 }).ps[2].hp, 3);
  assert.equal(ask(buy('pard', { as: 'store' }), 0).kind, 'store');
  assert.equal(buy('whistle').ps[0].hand.length, 4);
  const r = mine([N, N, N, N], { 0: { gold: 3, hp: 1 } }, ['tonic']);
  top(r, card('mail', 'h'), card('mail', 'd'), card('mail', 'd'), card('mail', 's'));
  act(r, 0, { k: 'buy', i: 0 });
  assert.equal(r.ps[0].hp, 4);
  refused(() => buy('rush', {}, { 0: { gold: 4 } }));
});

test('Gold Rush: full health and another turn', () => {
  const g = mine([N, N, N, N], { 0: { gold: 5, hp: 1 } }, ['rush']);
  const round = g.round;
  act(g, 0, { k: 'buy', i: 0 });
  assert.deepEqual([g.turn, g.st, g.ps[0].hp, g.ps[0].hand.length, g.round], [0, 'main', 4, 2, round]);
  act(g, 0, { k: 'end' });
  assert.equal(g.turn, 1);
});

test('what stays in front of you: Gun Belt, Horseshoe, Pickaxe, Boots, Lucky Charm, Calumet', () => {
  assert.equal(B.view(mine([N, N, N, N], { 0: { items: gear('belt') } }), 'p0').limit, 8);
  const h = mine([N, N, N, N], { 1: { items: gear('charm'), eq: cards('jail') } });
  top(h, card('mail', 's'), card('mail', 'h'));
  nextTurn(h, 1);
  assert.equal(h.turn, 1);
  const p = mine([N, N, N, N], { 1: { items: gear('pick') } });
  nextTurn(p, 1);
  assert.equal(p.ps[1].hand.length, 3);
  const s = cards('shot'), b = mine([N, N, N, N], { 0: { hand: s }, 1: { items: gear('boots', 'luck') } });
  play(b, 0, s[0], { t: 1 });
  assert.deepEqual([b.ps[1].hand.length, b.ps[1].gold], [1, 1]);
  const d = card('shot', 'd'), c = mine([N, N, N, N], { 0: { hand: [d] }, 1: { items: gear('calumet') } });
  refused(() => play(c, 0, d, { t: 1 }));
  refused(() => act(Object.assign(mine([N, N, N, N], { 0: { gold: 9, items: gear('belt') } }, ['belt'])), 0, { k: 'buy', i: 0 })); // never two of a kind
});

test('Gold Pan twice a turn, Rucksack also at the last moment, Wanted, and paying to have things thrown away', () => {
  const g = mine([N, N, N, N], { 0: { gold: 9, hp: 2, items: gear('pan', 'sack') } });
  act(g, 0, { k: 'skill', s: 'pan' });
  act(g, 0, { k: 'skill', s: 'pan' });
  refused(() => act(g, 0, { k: 'skill', s: 'pan' }));
  act(g, 0, { k: 'skill', s: 'sack' });
  assert.deepEqual([g.ps[0].gold, g.ps[0].hp, g.ps[0].hand.length], [5, 3, 2]);
  const s = cards('shot'), r = mine([N, N, N, N], { 0: { hand: s }, 1: { hp: 1, gold: 2, items: gear('sack') } });
  play(r, 0, s[0], { t: 1 });
  act(r, 1, { k: 'resp', use: 'sack' });
  assert.deepEqual([r.ps[1].alive, r.ps[1].hp, r.ps[1].gold], [true, 1, 0]);
  const t = cards('shot'), w = mine([N, N, N, N], { 0: { hand: t, gold: 2 }, 1: { hp: 1 } }, ['wanted']);
  act(w, 0, { k: 'buy', i: 0, t: 1 });
  play(w, 0, t[0], { t: 1 });
  assert.deepEqual([w.ps[1].alive, w.ps[0].hand.length, w.ps[0].gold, w.ps[1].items.length], [false, 5, 2, 0]); // 3 for the Outlaw, 2 for the bill
  const x = mine([N, N, N, N], { 0: { gold: 3 }, 1: { items: gear('belt') } });
  assert.deepEqual(B.view(x, 'p0').strips, [{ t: 1, k: 'belt', cost: 3 }]);
  act(x, 0, { k: 'strip', t: 1, item: 'belt' });
  assert.deepEqual([x.ps[1].items.length, x.ps[0].gold], [0, 0]);
});

test('the eight of Gold Rush', () => {
  const don = mine([N, 'don', N, N]);
  nextTurn(don, 1);
  top(don, card('mail', 'h'));
  act(don, 1, { k: 'end' });
  assert.equal(don.turn, 1, 'another turn');
  top(don, card('mail', 'h'));
  act(don, 1, { k: 'end' });
  assert.equal(don.turn, 2, 'but not a third one');
  const will = mine([N, 'dutch', N, N]);
  nextTurn(will, 1);
  act(will, 1, { k: 'resp', use: 'pick', id: ask(will, 1).cards[0].id });
  assert.deepEqual([will.ps[1].hand.length, will.ps[1].gold], [1, 1]);
  const j = mine(['jacky', N, N, N], { 0: { gold: 4 } });
  act(j, 0, { k: 'skill', s: 'jacky', t: 1 });
  act(j, 0, { k: 'skill', s: 'jacky', t: 1 });
  assert.deepEqual([j.ps[1].hp, j.ps[0].gold], [2, 2]);
  const m = mine(['josh', N, N, N], { 0: { gold: 2 } });
  m.shopDeck = gear('belt');
  act(m, 0, { k: 'skill', s: 'josh' });
  assert.deepEqual([ask(m, 0).kind, ask(m, 0).item], ['gear', 'belt']);
  act(m, 0, { k: 'resp', use: 'use' });
  assert.equal(m.ps[0].items.length, 1);
  const l = mine(['luzena', N, N, N], { 0: { gold: 3 } }, ['belt', 'charm']);
  act(l, 0, { k: 'buy', i: 0 });
  act(l, 0, { k: 'buy', i: 0 });
  assert.deepEqual([l.ps[0].gold, l.ps[0].items.length], [0, 2]); // 1 and then 2
  const r = mine(['raddie', N, N, N], { 0: { gold: 3 } });
  act(r, 0, { k: 'skill', s: 'raddie' });
  act(r, 0, { k: 'skill', s: 'raddie' });
  refused(() => act(r, 0, { k: 'skill', s: 'raddie' }));
  const s = cards('shot'), p = mine([N, 'simeon', N, N], { 0: { hand: s } });
  play(p, 0, s[0], { t: 1 });
  assert.equal(p.ps[1].gold, 1);
});

/* ---------- High Noon ---------- */
const withEvent = (ev, chs = [N, N, N, N], over) => Object.assign(table(chs, over, { events: true }), { ev });
test('The Doctor, The Daltons and High Noon', () => {
  const g = withEvent(null, [N, N, N, N], { 0: { hp: 3 }, 1: { hp: 2 }, 2: { hp: 2, max: 2 }, 3: { eq: cards('scope', 'horse') } });
  Object.assign(g, { evDeck: ['calm', 'bounty'], round: 1 });
  nextTurn(g, 0);
  assert.deepEqual([g.ev, g.ps.map((p) => p.hp)], ['calm', [3, 3, 2, 4]]);
  nextTurn(g, 0);
  assert.deepEqual([g.ev, g.ps[3].eq.length], ['bounty', 1]);
  const h = withEvent('dusk');
  nextTurn(h, 1);
  assert.equal(h.ps[1].hp, 3);
});
test('Thirst, Train Arrival, Shootout, The Sermon, Hangover, Lasso, Ambush, The Curse, Blessing', () => {
  for (const [ev, want] of [['drought', 1], ['rain', 3], [null, 2]]) {
    const g = withEvent(ev);
    nextTurn(g, 1);
    assert.equal(g.ps[1].hand.length, want, ev);
  }
  assert.equal(B.view(withEvent('fest'), 'p0').shotLimit, 2);
  const hand = cards('shot', 'duel'), q = withEvent('sunday', undefined, { 0: { hand } });
  refused(() => play(q, 0, hand[0], { t: 1 }));
  play(q, 0, hand[1], { t: 1 });
  assert.equal(q.ps[1].hp, 3, 'a Duel is still allowed');
  assert.equal(B.view(withEvent('brew', ['be-le', N, N, N]), 'p0').shotLimit, 1);
  const l = withEvent('rail', undefined, { 0: { eq: cards('w5') }, 1: { eq: cards('horse') } });
  assert.deepEqual([B.range(l, l.ps[0]), B.dist(l, 0, 1)], [1, 1]);
  assert.equal(B.dist(withEvent('dust'), 0, 2), 1);
  for (const [ev, out] of [['moon', true], ['snake', false]]) {
    const g = withEvent(ev, undefined, { 1: { eq: cards('jail') } });
    top(g, card('mail', ev === 'moon' ? 's' : 'h'));
    nextTurn(g, 1);
    assert.equal(g.turn === 1, out, ev);
  }
});

test('a game saved before the packs went by the book goes on', () => {
  const g = B.create({ seats: 4, gold: true, cards2: true }, [{ id: 'me', name: 'Me' }]), p = g.ps[1];
  g.deck[0].k = 'trap';
  p.hand[0].k = 'swap';
  p.eq = [{ ...g.deck.pop(), k: 'shotgun' }];
  p.items = [{ id: 99, k: 'vest' }];
  p.hp = ++p.max;
  B.mend(g);
  assert.deepEqual([p.hand[0].k, p.eq.length, p.items.length, p.hp, p.max], ['shot', 0, 0, p.max, p.max]);
  assert.equal(g.deck.length + g.discard.length + g.ps.reduce((s, x) => s + x.hand.length + x.eq.length, 0), g.total);
  assert.equal(g.shop.length + g.shopDeck.length, g.items);
});

console.log(`PASS: BANG! by the book, ${n} groups of rules`);
