// Games against the bots in the browser (public/solo.js), played to the end with made-up presses, in both languages,
// with the page reloaded on the way. Run: node test/solo.mjs
import assert from 'node:assert/strict';
import { openSolo, hasBots } from '../public/solo.js';
import { setLang, getLang, localize, addTexts } from '../public/i18n.js';
import EN from '../public/lang/en.js';

addTexts('en', EN);
const kept = new Map();
globalThis.sessionStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) };
// Time runs as fast as the game wants.
let clock = 1.8e12, jobs = [];
Date.now = () => clock;
globalThis.setTimeout = (f, ms) => { const j = { f, at: clock + ms }; jobs.push(j); return j; };
globalThis.clearTimeout = (j) => { jobs = jobs.filter((x) => x !== j); };
const next = () => { jobs.sort((a, b) => a.at - b.at); const j = jobs.shift(); if (j) { clock = Math.max(clock, j.at); j.f(); } return !!j; };
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

const press = {
  'xep-mau': (v) => (v.turn !== v.me ? null : v.ok.some(Boolean) ? { k: 'play', i: v.ok.findIndex(Boolean), col: 'r' } : v.drawn != null ? { k: 'pass' } : v.pending ? { k: 'take' } : { k: 'draw' }),
  'mien-tay': (v) => (v.ask ? { k: 'resp', use: 'take' } : v.myTurn ? (v.st === 'discard' ? { k: 'discard', ids: v.hand.slice(0, v.hand.length - v.limit).map((c) => c.id) } : { k: 'end' }) : null),
  'meo-min': (v) => (v.myTurn ? { k: 'draw' } : null),
  'ham-nguc': (v) => (v.phase === 'pick' ? { k: 'ready' } : v.ask ? { k: 'choose', v: rnd(v.ask.options) } : v.myTurn ? (v.ps[v.me].played ? { k: 'end' } : { k: 'play', uid: rnd(v.hand)?.uid }) : null),
  coup: (v) => (v.choice ? (v.choice.k === 'swap' ? { k: 'swap', ids: v.choice.cards.slice(0, v.choice.keep).map((c) => c.id) } : { k: v.choice.k, id: v.hand[0]?.id }) : v.react?.asked ? { k: 'pass' } : v.myTurn ? (v.can.coup ? { k: 'do', a: 'coup', t: v.can.coup[0] } : { k: 'do', a: 'tax' }) : null),
  'ca-ngua': (v) => (!v.myTurn ? null : v.st === 'roll' ? { k: 'roll' } : v.moves.length ? { k: 'move', p: v.moves[0].p, h: v.moves[0].k, d: v.moves[0].d } : null),
  'ty-phu': (v) => (v.pend ? (v.pend.who !== v.me ? null : v.pend.k === 'buy' ? { k: 'buy', yes: true } : v.pend.k === 'fly' ? { k: 'fly' } : v.pend.k === 'deal' ? { k: 'answer' } : v.pend.k === 'debt' ? { k: v.ps[v.me].cash < v.pend.owe ? 'scrape' : 'settle' } : null) : v.myTurn ? { k: 'roll' } : null),
  'dung-vao': (v) => { const c = v.choice, r = v.rooms.findIndex((R) => R.can.length); return c ? { k: c.k, no: true, ...c.pairs?.[0], c: c.can?.[0], t: c.can?.[0], id: c.cards ? c.cards[0].id : c.can?.[0], mine: c.mine?.[0], g: c.least } : v.myTurn ? { k: 'place', r, s: v.rooms[r].can.at(-1) } : null; },
};
assert.deepEqual(['ma-soi', ...Object.keys(press)].map(hasBots), [false, true, true, true, true, true, true, true, true]);

for (const [game, move] of Object.entries(press)) {
  for (let n = 0; n < 12; n++) {
    const lang = n % 2 ? 'en' : 'vi';
    setLang(lang);
    let last = null, errors = [];
    const open = () => openSolo(game, { name: 'An', opts: {}, emit: (m) => (m.t === 'state' ? (last = m) : errors.push(m)) });
    let s = await open();
    assert.ok(last.view, `${game}: straight into the game`);
    assert.deepEqual([last.room.host, last.me, last.room.solo, last.room.players.length], ['me', 'me', true, 1]);
    assert.equal(last.view.ps.filter((p) => p.bot).length, last.view.ps.length - 1);
    for (let k = 0; last.view.phase !== 'over'; k++) {
      assert.ok(k < 20000, `${game} does not end`);
      if (k === 25) {
        // The page is loaded again an hour later: the same game, and nobody has run out of time.
        s.close();
        assert.equal(jobs.length, 0);
        const was = JSON.stringify(last.view.ps);
        clock += 3600e3;
        s = await open();
        assert.equal(JSON.stringify(last.view.ps), was, `${game}: not the same table`);
      }
      const a = move(last.view);
      if (a) s.send({ t: 'act', a });
      else assert.ok(next(), `${game}: nothing left to wait for`);
      if (a && errors.length) {
        errors = [];
        next();
      }
      assert.equal(getLang(), lang, 'the page keeps its language');
    }
    const text = JSON.stringify(localize({ log: last.view.log, msg: last.view.msg, ps: last.view.ps }));
    if (lang === 'en') assert.ok(!/[À-ÖØ-öø-ỹ]/.test(text), `${game} speaks Vietnamese in English: ${text.match(/.{0,40}[À-ÖØ-öø-ỹ].{0,40}/)?.[0]}`);
    // Again, and back to the choices.
    s.send({ t: 'act', a: { k: 'again' } });
    assert.notEqual(last.view.phase, 'over');
    s.send({ t: 'lobby' });
    assert.equal(last.view, null);
    s.send({ t: 'opts', opts: { bots: 3, seats: 4 } });
    s.send({ t: 'start' });
    assert.equal(last.view.ps.length, 4);
    s.close();
    kept.clear();
    jobs = [];
  }
}
// Choices that cannot be dealt: the page says why and shows them.
{
  setLang('vi');
  const got = [], s = await openSolo('xep-mau', { name: 'An', opts: { bots: 0 }, emit: (m) => got.push(m) });
  assert.deepEqual(got.map((m) => m.t), ['err', 'state']);
  assert.equal(got[1].view, null);
  s.close();
}
console.log('OK: eight games against the bots, without a server');
process.exit();
