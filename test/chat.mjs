// Chat rules: who may speak, who may read, and that a Ma Sói channel never reaches someone who should not see it.
// Run: node test/chat.mjs
import assert from 'node:assert/strict';
import { post, update, openAll } from '../src/chat.js';
import * as W from '../public/games/werewolf.js';
import * as C from '../public/games/colors.js';

const players = Array.from({ length: 6 }, (_, i) => ({ id: 'p' + i, name: 'P' + i }));
const room = (g) => ({ players, g });
const texts = (S, E, pid) => update(S, E, pid).msg.lines.map((l) => l.text);
const says = (S, E, i, text) => post(S, E, players[i], text, []);
const refused = (S, E, i) => assert.throws(() => says(S, E, i, 'x'), /.+/);

// Lobby and open games: one channel for everyone.
{
  const S = room(null);
  says(S, C, 0, '  xin\nchào  ');
  assert.deepEqual(texts(S, C, 'p3'), ['xin chào']);
  assert.equal(post(S, C, players[0], '   ', []), false);
  says(S, C, 0, 'x'.repeat(999));
  assert.equal(S.chat.at(-1).text.length, 200);
  for (let k = 0; k < 200; k++) says(S, C, k % 6, 'm' + k);
  assert.equal(S.chat.length, 80);
  // Only what is new goes out again, and nothing when nothing changed.
  const a = update(S, C, 'p1');
  assert.equal(update(S, C, 'p1', a.now).msg, null);
  says(S, C, 2, 'mới');
  const b = update(S, C, 'p1', a.now);
  assert.deepEqual([b.msg.reset, b.msg.lines.map((l) => l.text)], [false, ['mới']]);
  // Six messages in six seconds, then wait.
  const recent = [];
  for (let k = 0; k < 6; k++) post(S, C, players[0], 'a', recent, 1000 + k);
  assert.throws(() => post(S, C, players[0], 'a', recent, 1010));
  assert.ok(post(S, C, players[0], 'a', recent, 9000));
}

// Ma Sói: p0 and p1 are wolves, p5 is dead.
{
  const g = W.create(W.defaults(), players);
  g.players.forEach((p, i) => Object.assign(p, { role: i < 2 ? 'wolf' : 'villager', alive: i !== 5 }));
  const S = room(g);
  g.phase = 'night';
  says(S, W, 0, 'cắn ai');
  refused(S, W, 3);
  says(S, W, 5, 'tôi là dân');
  assert.deepEqual(texts(S, W, 'p1'), ['cắn ai']);
  assert.deepEqual(texts(S, W, 'p3'), []);
  assert.deepEqual(texts(S, W, 'p5'), ['tôi là dân']);

  g.phase = 'day';
  g.silenced = 2;
  says(S, W, 0, 'chào làng');
  refused(S, W, 2);
  assert.deepEqual(texts(S, W, 'p3'), ['chào làng']);
  says(S, W, 5, 'sói là p0');
  for (const p of ['p0', 'p1', 'p2', 'p3', 'p4']) assert.ok(!texts(S, W, p).includes('sói là p0'));

  // Dying opens the dead's channel at once, with what was said there before, and closes the pack's.
  const had = update(S, W, 'p1').now;
  g.players[1].alive = false;
  const died = update(S, W, 'p1', had).msg;
  assert.deepEqual([died.reset, died.to, died.lines.map((l) => l.text)], [true, 'dead', ['tôi là dân', 'chào làng', 'sói là p0']]);

  g.phase = 'end';
  assert.equal(texts(S, W, 'p3').length, 4);
  // The next game starts: old secrets stay readable, new ones do not leak.
  openAll(S);
  S.g = W.create(W.defaults(), players);
  assert.equal(texts(S, W, 'p3').length, 4);
}
console.log('OK: chat channels, limits and Ma Sói secrecy');
