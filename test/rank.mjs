// Ranked play without the network: who is matched with whom, how many points change hands, the Google token check,
// and whole ranked games in which people fall asleep or walk out, for every game.
// Run: node test/rank.mjs [games]
import assert from 'node:assert/strict';
import { nextMatch, changes, penalty, ladder, ladders, START, GROW, HOLD } from '../src/rank.js';
import { playable } from '../src/bans.js';
import { googleUser } from '../src/google.js';
import * as uno from '../public/games/colors.js';
import * as bang from '../public/games/mien-tay.js';
import * as kittens from '../public/games/meo-min.js';
import * as dungeon from '../public/games/dungeon.js';
import * as coup from '../public/games/coup.js';
import * as horses from '../public/games/ca-ngua.js';
import * as tycoon from '../public/games/ty-phu.js';
import * as house from '../public/games/dung-vao.js';
import * as wolf from '../public/games/werewolf.js';

const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const people = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));

/* ---------- Finding a match ---------- */
{
  const four = { min: 4, max: 4 }, many = { min: 4, max: 6 };
  const q = (...list) => list.map(([elo, at], i) => ({ uid: 'u' + i, elo, at }));
  const elos = (r) => r.group.map((p) => p.elo).sort((a, b) => a - b);
  assert.equal(nextMatch(q([1000, 0], [1000, 0], [1000, 0]), four, 1e6), null, 'three are not enough');
  assert.deepEqual(nextMatch(q([1000, 0], [1000, 5], [1000 + START, 7], [1050, 9]), four, 10).at, 9, 'close enough at once');
  // Far apart: the table starts when its newest player has waited long enough.
  const far = nextMatch(q([1000, 0], [1000, 0], [1000, 0], [1500, 1000]), four, 1000);
  assert.equal(far.at, 1000 + ((500 - START) / GROW) * 1000);
  // The closest people play together, not the first ones.
  const r = nextMatch(q([1000, 0], [1400, 0], [1010, 0], [1410, 0], [1420, 0], [990, 0], [1430, 0], [1005, 0]), four, 1);
  assert.ok([990, 1400].includes(elos(r)[0]) && elos(r)[3] - elos(r)[0] <= 30, elos(r).join());
  // A newcomer must not delay people who could already play.
  assert.equal(nextMatch(q([1000, 0], [1000, 0], [1000, 0], [1400, 0], [1000, 59000]), four, 59000).at, 59000);
  assert.equal(nextMatch(q([1000, 0], [1000, 0], [1000, 0], [1400, 0], [1200, 59999]), four, 60000).at, (300 / GROW) * 1000);
  // Games for more than four wait a little for a fuller table, but not once it is full.
  assert.equal(nextMatch(q([1000, 0], [1000, 0], [1000, 0], [1000, 0]), many, 1).at, HOLD);
  assert.equal(nextMatch(q([1000, 0], [1000, 0], [1000, 0], [1000, 0], [1020, 5000]), many, HOLD).group.length, 5);
  assert.equal(nextMatch(q([1000, 0], [1000, 0], [1000, 0], [1000, 0], [1900, 5000]), many, HOLD).group.length, 4, 'nobody far away is added');
  assert.equal(nextMatch(q(...Array.from({ length: 9 }, () => [1000, 0])), many, 1).at, 0);
  // Somebody blocked (src/staff.js) never sits at the same table, whichever of the two blocks the other.
  const two = { min: 2, max: 2 }, av = (list, avoid) => list.map((p, i) => ({ ...p, avoid: avoid[i] || [] }));
  assert.equal(nextMatch(av(q([1000, 0], [1000, 0]), [['u1']]), two, 1e6), null, 'only the two of them');
  assert.equal(nextMatch(av(q([1000, 0], [1000, 0]), [[], ['u0']]), two, 1e6), null, 'the other way round');
  const third = nextMatch(av(q([1000, 0], [1000, 0], [1300, 0]), [['u1']]), two, 1e6);
  assert.ok(third && third.group.some((p) => p.uid === 'u2'), 'with somebody else, even further away');
  const table = nextMatch(av(q([1000, 0], [1000, 0], [1000, 0], [1000, 0], [1000, 0], [1000, 0]), [[], [], ['u3']]), many, 1e6);
  assert.ok(table.group.length >= 4 && !(table.group.some((p) => p.uid === 'u2') && table.group.some((p) => p.uid === 'u3')), 'a fuller table leaves one of them out');
  assert.equal(nextMatch(q([1000, 0], [1000, 0]), two, 1).group.length, 2, 'nobody blocks: as before');
  // Any queue: groups have the right size, no one twice, and everybody on it accepts the distance.
  for (let k = 0; k < 3000; k++) {
    const list = q(...Array.from({ length: Math.floor(Math.random() * 14) }, () => [Math.round(700 + Math.random() * 900), Math.round(Math.random() * 60000)])), lim = rnd([four, many, { min: 8, max: 16 }]);
    const now = 60000 + Math.random() * 60000, m = nextMatch(list, lim, now);
    if (!m) { assert.ok(list.length < lim.min); continue; }
    assert.ok(m.group.length >= lim.min && m.group.length <= lim.max && new Set(m.group).size === m.group.length);
    if (m.at > now) continue;
    const gap = Math.max(...elos(m)) - Math.min(...elos(m));
    for (const p of m.group) assert.ok(gap <= START + (GROW * (now - p.at)) / 1000 + 1e-6);
  }
}

/* ---------- Elo ---------- */
{
  const at = (...elo) => elo.map((e) => ({ elo: e })), list = (ps, win, teams) => { const c = changes(ps, (p) => win.includes(ps.indexOf(p)), teams); return ps.map((p) => c.get(p)); };
  assert.deepEqual(list(at(1000, 1000, 1000, 1000), [2]), [-8, -8, 24, -8]);
  const up = list(at(800, 1000, 1000, 1000), [0])[0], down = list(at(1200, 1000, 1000, 1000), [0])[0];
  assert.ok(up > 24 && down < 24 && down > 0, 'beating stronger players pays more');
  assert.deepEqual(list(at(1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000), [0, 1], true), [24, 24, -8, -8, -8, -8, -8, -8]);
  assert.deepEqual(list(at(1000, 1200), []), [0, 0], 'no winner, no points');
  for (let k = 0; k < 2000; k++) {
    const ps = at(...Array.from({ length: 4 + Math.floor(Math.random() * 9) }, () => 400 + Math.random() * 1600)), win = ps.map((_, i) => i).filter(() => Math.random() < 0.3);
    const d = list(ps, win, k % 2 > 0);
    if (!win.length || win.length === ps.length) { assert.ok(d.every((x) => x === 0)); continue; }
    d.forEach((x, i) => assert.ok(win.includes(i) ? x >= 1 : x <= -1));
    assert.ok(Math.abs(d.reduce((a, b) => a + b, 0)) <= ps.length, 'points are passed on, not made');
    assert.ok(penalty(ps[0], ps) <= -10);
  }
  const eq = at(1000, 1000, 1000, 1000);
  assert.equal(penalty(eq[0], eq), -20);
}

/* ---------- The Google token ---------- */
{
  const alg = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' };
  const pair = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']), other = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']);
  const keys = async () => [{ ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' }];
  const b64 = (x) => Buffer.from(typeof x === 'string' ? x : new Uint8Array(x)).toString('base64url');
  const make = async (more = {}, head = {}, by = pair) => {
    const s = b64(JSON.stringify({ alg: 'RS256', kid: 'k1', ...head })) + '.' + b64(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'mine', sub: '42', exp: Date.now() / 1000 + 60, email: 'A@x.vn', email_verified: true, ...more }));
    return s + '.' + b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', by.privateKey, new TextEncoder().encode(s)));
  };
  const check = (t, client = 'mine') => googleUser(t, client, keys), good = await make();
  assert.deepEqual(await check(good), { sub: '42', email: 'a@x.vn' });
  assert.equal((await check(await make({ email_verified: false }))).email, '', 'an address Google has not checked does not count');
  const [h, , sig] = good.split('.');
  for (const bad of [
    '', 'a.b.c', good.slice(0, -4) + 'AAAA', `${h}.${b64(JSON.stringify({ iss: 'accounts.google.com', aud: 'mine', sub: '1', exp: 9e9 }))}.${sig}`,
    await make({ aud: 'other' }), await make({ iss: 'evil' }), await make({ exp: Date.now() / 1000 - 1 }), await make({ sub: '' }), await make({}, { alg: 'none' }), await make({}, { kid: 'k2' }), await make({}, {}, other),
  ]) assert.equal(await check(bad), null);
  assert.equal(await check(await make({ aud: '' }), ''), null, 'no client id, no sign-in');
}

/* ---------- Whole ranked games ---------- */
const GAMES = { uno, bang, kittens, dungeon, coup, horses, tycoon, house, wolf }, MANY = +(process.argv[2] || 150);
const realNow = Date.now;
let clock = realNow();
Date.now = () => clock;
const table = (g) => g.ps || g.players;
// One useful or useless thing a person might do.
function move(E, g, id) {
  const v = E.view(g, id);
  if (E === uno) {
    const i = v.ok.findIndex(Boolean);
    return i >= 0 ? { k: 'play', i, col: rnd('rygb') } : v.drawn != null ? { k: 'pass' } : v.pending ? { k: 'take' } : { k: 'draw' };
  }
  if (E === kittens) return v.myTurn ? { k: 'draw' } : v.choice ? { k: v.choice.k, use: v.choice.use?.[0], at: 0, o: v.choice.cards?.map((_, x) => x), id: (v.choice.cards || v.hand)[0]?.id, v: 'pounce' } : { k: 'pass' };
  if (E === dungeon) return v.phase === 'pick' ? rnd([{ k: 'pick', c: rnd(v.pool) }, { k: 'ready' }]) : v.ask ? { k: 'choose', v: rnd(v.ask.options) } : rnd([{ k: 'play', uid: rnd(v.hand)?.uid }, { k: 'end' }]);
  if (E === coup) {
    if (v.choice) return v.choice.k === 'swap' ? { k: 'swap', ids: v.choice.cards.slice(0, v.choice.keep).map((c) => c.id) } : { k: v.choice.k, id: v.hand[0]?.id };
    if (v.react) return rnd([{ k: 'pass' }, { k: 'pass' }, { k: 'pass' }, { k: 'chal' }, { k: 'block', as: v.react.block[0] }]);
    const a = rnd(Object.keys(v.can));
    return { k: 'do', a, t: rnd(v.can[a] || []) };
  }
  if (E === horses) return v.st === 'roll' ? (v.plays.length && Math.random() < 0.3 ? { k: 'card', ...(({ k, ...x }) => ({ ...x, h: k }))(rnd(v.plays)) } : { k: 'roll' }) : v.moves.length ? (({ p, k, d }) => ({ k: 'move', p, h: k, d }))(rnd(v.moves)) : { k: 'pass' };
  if (E === tycoon) {
    const P = v.pend;
    if (!P) return { k: 'roll' };
    return P.k === 'bid' ? rnd([{ k: 'bid', n: P.least }, { k: 'drop' }]) : P.k === 'buy' ? { k: 'buy', yes: true } : P.k === 'fest' ? { k: 'fest', s: +Object.keys(v.own).find((s) => v.own[s].o === v.me && !v.own[s].mort) } : P.k === 'fly' ? { k: 'fly' } : P.k === 'debt' ? rnd([{ k: 'scrape' }, { k: 'settle' }]) : { k: 'answer' };
  }
  if (E === house) {
    const c = v.choice, r = rnd(v.rooms.map((R, x) => x).filter((x) => v.rooms[x].can.length)), own = c?.can && rnd(c.can);
    return c ? { k: c.k, yes: Math.random() < 0.5, no: !c.pairs && c.k !== 'tome', ...c.pairs?.[0], c: c.pairs?.[0]?.c ?? own, t: own, id: c.cards ? rnd(c.cards).id : own, mine: c.pairs?.[0]?.mine ?? c.mine?.[0], g: c.least } : { k: 'place', r, s: rnd(v.rooms[r]?.can || [0]) };
  }
  if (E === wolf) {
    if (v.phase === 'reveal') return { k: 'ready' };
    if (v.ask) return { k: 'night', b: rnd(v.ask.buttons)?.k || 'ok', i: (v.ask.pick?.ok || []).slice(0, v.ask.pick?.n) };
    return v.phase === 'vote' ? { k: 'vote', i: rnd([0, 1, 2, 3, -1]) } : { k: 'shoot', i: -1 };
  }
}
assert.deepEqual(ladders(GAMES).filter((l) => !l.mode).map((l) => l.key), ['uno', 'solo-uno', 'bang', 'solo-bang', 'kittens', 'solo-kittens', 'dungeon', 'solo-dungeon', 'coup', 'solo-coup', 'horses', 'solo-horses', 'tycoon', 'solo-tycoon', 'house', 'solo-house', 'wolf'], 'Ma Sói has no solo');
// Every expansion has ladders of its own.
assert.deepEqual(ladders(GAMES).filter((l) => l.mode).map((l) => l.key).join(' '), 'uno.flip solo-uno.flip uno.nomercy solo-uno.nomercy bang.events solo-bang.events bang.gold solo-bang.gold bang.dodge solo-bang.dodge kittens.drum solo-kittens.drum kittens.cool solo-kittens.cool kittens.alley solo-kittens.alley kittens.lives solo-kittens.lives dungeon.bg solo-dungeon.bg dungeon.mm solo-dungeon.mm coup.reform coup.inq solo-coup.inq horses.fields solo-horses.fields horses.tricks solo-horses.tricks tycoon.news solo-tycoon.news tycoon.roles solo-tycoon.roles tycoon.goals solo-tycoon.goals house.back solo-house.back house.all solo-house.all');
assert.deepEqual([ladder(GAMES, 'solo-uno.flip').ranked.opts(2).flip, ladder(GAMES, 'uno').ranked.opts(4).flip, ladder(GAMES, 'dungeon').ranked.opts(4).mm], [true, false, false]);
for (const key of ['uno.', 'uno.x', 'uno.flip.flip', 'wolf.flip', 'solo-coup.reform', 'uno.constructor', 'solo-wolf', 'solo-', 'constructor', 'solo-constructor', '', undefined, null]) assert.equal(ladder(GAMES, key), null);
assert.equal(changes([{ elo: 1000 }, { elo: 1000 }], (p, i) => i === 0).size, 2);
for (const { key, game: name, mode, ranked } of ladders(GAMES)) {
  const E = GAMES[name], ids = ranked.cards(), seen = { long: 0, left: 0, won: 0, none: 0, ms: 0 };
  assert.ok(playable(E, []), name);
  assert.equal(new Set(ids).size, ids.length);
  // Any one thing may be banned, and then it is nowhere in the game.
  for (const id of ids) assert.ok(playable(E, [id]), `${name}: cannot do without ${id}`);
  if (name !== 'wolf' && ids.length) assert.ok(!playable(E, ids), `${name}: plays on with nothing left`);
  for (let n = 0; n < MANY; n++) {
    const size = ranked.min + (n % (ranked.max - ranked.min + 1)), ban = n % 3 ? ids.filter(() => Math.random() < 0.04) : [];
    if (!playable(E, ban)) continue;
    const g = E.create(ranked.opts(size, ban), people(size), { ban }), begun = clock;
    assert.equal(table(g).length, size);
    assert.ok(table(g).every((p) => !p.bot), `${name}: a bot in a ranked match`);
    const words = JSON.stringify(g);
    for (const id of ban) {
      const key = id.slice(id.indexOf(':') + 1);
      if (id.startsWith('card:') && !(name === 'uno' && mode)) assert.ok(!words.includes(`"${name === 'uno' ? 'v' : 'k'}":"${key}"`), `${name}: banned ${id} is in play`);
      if (id.startsWith('char:')) assert.ok(!words.includes(`"ch":"${key}"`));
      if (id.startsWith('hero:')) assert.ok(!g.pool.includes(key));
      if (id.startsWith('role:')) assert.ok(!g.players.some((p) => p.role === key));
    }
    const left = new Set(), sleepy = n % 4 === 0;
    let steps = 0;
    for (; !E.outcome(g); steps++) {
      // These players are bots and fools: once in many hundred games two of them never finish each other off.
      if (steps > 30000) { seen.long++; break; }
      const ms = E.nextTick(g);
      assert.ok(Number.isFinite(ms), `${name}: nobody looks at the clock`);
      if (n % 2 && left.size < size - 1 && Math.random() < 0.004) {
        const id = rnd(people(size).map((p) => p.id).filter((x) => !left.has(x)));
        if (!E.isOut(g, id)) left.add(id);
        E.gone(g, id);
        seen.left++;
        continue;
      }
      if (E === bang && !(sleepy && Math.random() < 0.02)) {
        E.botStep(g); // people play as well as bots do
        clock += 1000;
        continue;
      }
      if (E !== bang && (!sleepy || Math.random() < 0.5)) {
        const id = rnd(people(size)).id;
        if (!left.has(id)) try { E.act(g, id, move(E, g, id), false); } catch (e) { if (!e.msg) throw e; }
        clock += 400;
      }
      if (E.nextTick(g) != null && (sleepy || Math.random() < 0.1 || E.nextTick(g) < 3000)) {
        clock += Math.max(0, E.nextTick(g));
        E.tick(g);
      }
      for (const p of left) if (E === uno || E === horses || E === house || ((E === kittens || E === coup || E === tycoon) && !g.pend) || (E === dungeon && g.E && !g.E.pending)) assert.ok(E === dungeon && !g.E.players.some((x) => x.id === p) || E.isOut(g, p), `${name}: someone who left is still in`);
    }
    const won = E.outcome(g);
    if (!won) continue;
    if (won.length) seen.won++; else seen.none++;
    if (['uno', 'kittens', 'dungeon', 'coup', 'horses', 'tycoon'].includes(name)) assert.ok(won.length <= 1 && !won.some((x) => left.has(x)), `${name}: someone who left has won`);
    if (name === 'house') assert.ok(!won.some((x) => left.has(x)), 'house: someone who left has won'); // a tie is shared
    for (const p of people(size)) JSON.stringify(E.view(g, p.id));
    seen.ms += clock - begun;
    assert.equal(E.nextTick(g), null);
  }
  assert.ok(seen.long <= Math.max(1, MANY * 0.02), `${key}: ${seen.long} games without an end`);
  console.log(`${key}: ${MANY} ranked games, ${seen.won} with a winner, ${seen.none} without, ${seen.left} times someone left, ${Math.round(seen.ms / MANY / 60000)} minutes each`);
}
Date.now = realNow;
console.log('OK: ranked play');
