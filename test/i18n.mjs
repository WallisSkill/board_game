// Every sentence a player can read must exist in both languages. Vietnamese is the source: the sentence in the
// code is the key (public/i18n.js), so "missing in Vietnamese" means an English text whose sentence is gone.
//   1. no Vietnamese text outside m`…`, t`…`, loc() or fail()
//   2. every key has an English text with the same values in it, and every English text is still used
//   3. the guides have the same sections, lists and paragraphs in both languages
//   4. whole games, seen in English by every player, show no Vietnamese; and a message carries only its own values
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { scan, VI } from './i18n-scan.mjs';
import { tr, localize, setLang, addTexts, missing, tableKeys, isMsg, m, join, t } from '../public/i18n.js';
import EN, { PARTS } from '../public/lang/en.js';

const ROOT = new URL('../', import.meta.url);
const vietnamese = (s) => VI.test(String(s));
let bad = 0;
const fail = (...a) => (bad++, console.log('  FAIL', ...a));

/* ---------- 1 and 2: the sources ---------- */
const js = (dir) => readdirSync(new URL(dir, ROOT)).filter((f) => f.endsWith('.js')).map((f) => dir + f);
const files = [...js('src/'), ...js('public/games/'), ...js('public/')];
const used = new Set(), words = (k) => /\p{L}/u.test(k.replace(/\{\d+\}/g, ''));
const source = (f) => readFileSync(new URL(f, ROOT), 'utf8');
for (const f of files) {
  const { keys, bare } = scan(source(f), (x) => x in EN);
  const gameLine = (b) => f === 'public/app.js' && b.text in EN && source(f).split('\n')[b.line - 1].includes("sub: '") // GAMES goes through loc() as a whole
    || source(f).split('\n')[b.line - 1].startsWith('export const title'); // a module's own name, never sent to a player
  for (const b of bare) if ((vietnamese(b.text) || b.text in EN) && !gameLine(b) && !(b.text === 'Escape' && /\.key === 'Escape'/.test(source(f).split('\n')[b.line - 1])) && !(f === 'public/lang-switch.js' && b.text === 'Tiếng Việt')) fail(`${f}:${b.line} is not wrapped for translation: ${b.text.slice(0, 90)}`);
  for (const k of keys) {
    if (!words(k.key) || (!VI.test(k.key) && !(k.key in EN))) continue; // codes such as m(x === 'law' ? …)
    used.add(k.key);
    if (!(k.key in EN)) fail(`${f}:${k.line} has no English text: ${JSON.stringify(k.key)}`);
  }
}
// Data tables register their strings when loaded (the ones that need no browser).
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.document ??= { addEventListener() {}, documentElement: { classList: { add() {} }, style: { setProperty() {} } }, createElement: () => ({}), head: { append() {} } };
for (const f of ['public/cm-cards.js', 'public/mien-tay-art.js', 'public/meo-min.js', 'public/dungeon.js', 'public/home.js', 'public/ws-roles.js', 'public/ws-ui.js', 'public/season-rules.js', 'public/quests.js', 'public/cosmetics.js', 'public/shop.js', 'public/games/mien-tay.js', 'public/games/meo-min.js', 'public/games/dungeon.js', 'public/games/colors.js', 'public/ca-ngua.js', 'public/games/ca-ngua.js', 'public/ty-phu.js', 'public/games/ty-phu.js', 'public/dung-vao.js', 'public/games/dung-vao.js', 'public/pha-an.js', 'public/pha-an-list.js']) await import(new URL(f, ROOT));
const inCode = files.map(source).join('\n');
for (const k of tableKeys) if (!(k in EN)) fail(`a table string has no English text: ${JSON.stringify(k)}`);
const holes = (s) => [...new Set([...s.matchAll(/\{(\d+)/g)].map((x) => x[1]))].sort().join();
const seen = new Set();
for (const [part, texts] of Object.entries(PARTS)) {
  for (const [k, v] of Object.entries(texts)) {
    if (seen.has(k)) fail(`${part}: key listed twice: ${k}`);
    seen.add(k);
    if (!used.has(k) && !tableKeys.has(k) && !inCode.includes(`'${k}'`)) fail(`${part}: no such Vietnamese sentence any more: ${JSON.stringify(k)}`);
    if (!v || vietnamese(v)) fail(`${part}: English text empty or still Vietnamese: ${k}`);
    if (holes(k) !== holes(v)) fail(`${part}: values differ: ${k} / ${v}`);
  }
}
console.log(`texts: ${seen.size} in English, ${used.size} sentences in the code, ${tableKeys.size} in tables`);

/* ---------- 3: the guides ---------- */
addTexts('en', EN);
const TAGS = ['li', 'dt', 'dd', 'h3', 'h4', 'svg', 'p', 'tr'];
const shape = (g) => g.sections.map((s) => `${s.id}:${TAGS.map((x) => (s.html.match(new RegExp(`<${x}[ >]`, 'g')) || []).length).join('/')}`);
for (const f of readdirSync(new URL('public/guides/', ROOT)).filter((x) => x.endsWith('.js'))) {
  if (!existsSync(new URL('public/guides/en/' + f, ROOT))) {
    fail(`guides/en/${f} is missing`);
    continue;
  }
  const [vi, en] = await Promise.all(['guides/', 'guides/en/'].map((d) => import(new URL('public/' + d + f, ROOT)).then((x) => x.default)));
  const a = shape(vi), b = shape(en);
  if (a.length !== b.length) fail(`guide ${f}: ${a.length} / ${b.length} sections`);
  setLang('vi');
  a.forEach((s, i) => s !== b[i] && fail(`guide ${f}: section differs (id:${TAGS.join('/')}): ${s} and ${b[i]}`));
  setLang('en'); // sections that show role names are built when read
  for (const s of en.sections) if (vietnamese(s.h + s.html)) fail(`guide en/${f}#${s.id} still has Vietnamese: ${(s.h + s.html).match(/.{0,30}[À-ÖØ-öø-ỹ].{0,30}/)?.[0]}`);
}

// Every card, character and so on is pictured in the guide, and both languages show the same pictures.
{
  const pics = async (f) => (await import(new URL('public/guides/' + f, ROOT))).default.sections.flatMap((s) => [...s.html.matchAll(/data-pic="([^"]+)"/g)].flatMap((x) => x[1].split(' ')));
  const mt = await import(new URL('public/mien-tay-art.js', ROOT)), cm = await import(new URL('public/cm-cards.js', ROOT)), mm = await import(new URL('public/meo-min-cards.js', ROOT)), ma = await import(new URL('public/meo-min-art.js', ROOT)), dc = await import(new URL('public/dungeon-cards.js', ROOT)), co = await import(new URL('public/coup-cards.js', ROOT)), cn = await import(new URL('public/ca-ngua-cards.js', ROOT)), ty = await import(new URL('public/ty-phu-data.js', ROOT)), dv = await import(new URL('public/dung-vao-data.js', ROOT));
  const want = {
    'mien-tay.js': Object.entries({ card: mt.CARD, char: mt.CHAR, event: mt.EVENT, item: mt.ITEM, role: mt.ROLE }).flatMap(([k, t]) => Object.keys(t).map((id) => k + ':' + id)),
    'xep-mau.js': [...Object.keys(cm.VN), ...Object.keys(cm.WVN).map((v) => 'w.' + v)],
    'meo-min.js': [...Object.keys(mm.CARDS).map((k) => 'label:' + k), ...Object.keys(mm.GHOSTS).map((k) => 'spook:' + k), ...[...ma.SEATS, 'ma'].map((k) => 'cat:' + k), 'move:pounce', 'move:feint', 'move:dodge'],
    'ham-nguc.js': dc.CHARS.map((c) => 'hero:' + c.id),
    'coup.js': [...Object.keys(co.ROLES).map((k) => 'court:' + k), 'side:0', 'side:1'],
    'ca-ngua.js': [...Object.keys(cn.TRICKS).map((k) => 'trick:' + k), ...Object.keys(cn.FIELDS).filter((k) => k !== 'mua2').map((k) => 'field:' + k), 'horse:0', 'die:6'],
    'ty-phu.js': [...ty.REGIONS.map((_, r) => 'region:' + r), ...Object.keys(ty.ROLES).map((k) => 'trade:' + k), 'square:8'],
    'dung-vao.js': [...Object.keys(dv.KINDS).map((k) => 'curse:' + k), ...Object.keys(dv.ROOMS).map((k) => 'haunt:' + k), 'foe:g', 'foe:v', 'bone:g', 'bone:v'],
  };
  for (const [f, ids] of Object.entries(want)) {
    const [vi, en] = await Promise.all([pics(f), pics('en/' + f)]);
    if (vi.join() !== en.join()) fail(`guide ${f}: the two languages show different pictures`);
    for (const id of ids) if (!vi.some((p) => p === id || (p[0] !== 'w' && p.slice(2) === id))) fail(`guide ${f}: no picture of ${id}`);
  }
}

// Dungeon Mayhem's cards keep their printed names; the Vietnamese page says what each of them means.
{
  const { CHARS } = await import(new URL('public/dungeon-cards.js', ROOT)), { CLASS, NAME } = await import(new URL('public/lang/vi-dungeon.js', ROOT));
  const names = new Set(CHARS.flatMap((c) => c.deck.map((d) => d.name)));
  for (const c of CHARS) if (!CLASS[c.kls]) fail(`no Vietnamese for the class ${c.kls}`);
  for (const n of names) if (!NAME[n]) fail(`no Vietnamese for the card ${n}`);
  for (const n of Object.keys(NAME)) if (!names.has(n)) fail(`no such card any more: ${n}`);
}

setLang('vi');

/* ---------- The module itself ---------- */
const eq = (a, b) => a === b || fail(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
const passes = m`${'An'} rút ${1} lá và bỏ lượt.`;
eq(String(passes), 'An rút 1 lá và bỏ lượt.');
setLang('en');
eq(tr(passes), 'An draws 1 card and passes.');
eq(tr(JSON.parse(JSON.stringify(passes))), 'An draws 1 card and passes.'); // the way it reaches a browser
eq(t`${'Đỏ'} bỏ lượt.`, 'Đỏ passes.'); // a player's name is never translated
eq(tr(m`${'{0} {1}'} bỏ lượt.`), '{0} {1} passes.'); // nor read as a template
eq(tr(join([m('Đỏ'), 'Đỏ'])), 'Red, Đỏ');
eq(JSON.stringify(localize({ a: [m('Đỏ'), 3, null], b: { $: 'Vàng' } })), '{"a":["Red",3,null],"b":"Yellow"}');
setLang('vi');

/* ---------- 4: whole games read in English ---------- */
const strings = (x, out = []) => (typeof x === 'string' ? out.push(x) : x && typeof x === 'object' && Object.values(x).forEach((y) => strings(y, out)), out);
// The server must send messages, never finished Vietnamese sentences, and only values the sentence shows.
function checkRaw(x, where) {
  if (isMsg(x)) {
    const shown = holes(x.$).split(',').filter(Boolean).length, sent = x.p?.length || 0;
    if (sent !== shown) fail(`${where}: a message carries ${sent} values but shows ${shown}: ${x.$}`);
    for (const y of x.p || []) {
      if (isMsg(y)) checkRaw(y, where);
      else if (y && typeof y === 'object') fail(`${where}: a message carries an object: ${x.$}`);
      else if (vietnamese(y)) fail(`${where}: untranslated value "${y}" in ${x.$}`);
    }
  } else if (typeof x === 'string') (vietnamese(x) || /^\p{Lu}\p{Ll}/u.test(x)) && fail(`${where}: finished text sent, not a message: ${x.slice(0, 80)}`); // codes are never capitalised (catches "Xong")
  else if (x && typeof x === 'object') Object.values(x).forEach((y) => checkRaw(y, where));
}
const flaws = new Set();
function look(v, where) {
  const raw = JSON.parse(JSON.stringify(v));
  checkRaw(raw, where);
  setLang('en');
  for (const s of strings(localize(raw))) if (vietnamese(s) && !flaws.has(s)) flaws.add(s), fail(`${where} shows Vietnamese in English: ${s}`);
  setLang('vi');
}
const refusal = (e, where) => (e.msg ? look(e.msg, where + ' refusal') : fail(`${where}: ${e.stack}`));

const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const X = await import('../public/games/colors.js'), B = await import('../public/games/mien-tay.js');
const people = (n) => Array.from({ length: n }, (_, i) => ({ id: 'h' + i, name: 'P' + i }));
for (let n = 0; n < 240 && bad < 40; n++) {
  const g = X.create({ bots: 3, hand: 5 + (n % 4), flip: n % 3 === 1, nomercy: n % 3 === 2, stack: n % 2, challenge: 1, catchCall: n % 5 > 0, noWildLast: n % 4 > 0 }, people(2));
  for (let k = 0; k < 3000 && g.phase === 'play'; k++) {
    if (g.ps[g.turn].bot) X.tick(g);
    else {
      const id = g.ps[g.turn].id, v = X.view(g, id);
      const ok = v.ok.map((x, i) => (x ? i : -1)).filter((i) => i >= 0);
      const i = ok.length && Math.random() < 0.9 ? rnd(ok) : Math.floor(Math.random() * v.hand.length);
      const tgt = v.ps.map((p, j) => j).filter((j) => j !== v.me && !v.ps[j].out);
      const play = { k: 'play', i, col: rnd(v.cols), target: rnd(tgt) };
      const a = rnd([play, play, play, { ...play, col: 'x' }, { ...play, target: 99 }, { k: 'challenge' }, { k: 'take' }, { k: 'draw' }, { k: 'pass' }, { k: 'say' }, { k: 'catch' }]);
      try {
        X.act(g, id, a, true);
      } catch (e) {
        refusal(e, 'UNO');
      }
    }
    look(X.view(g, 'h0'), 'UNO');
  }
}
for (let n = 0; n < 160 && bad < 40; n++) {
  const g = B.create({ seats: 3 + (n % 6), events: n % 2, gold: n % 3 > 0, chars2: 1, cards2: n % 4 > 0 }, people(1 + (n % 3)));
  for (let k = 0; k < 4000 && g.phase === 'play'; k++) {
    const w = g.ps[B.waitingOn(g)];
    if (w.bot || Math.random() < 0.5) B.botStep(g, !w.bot && Math.random() < 0.1);
    else {
      const v = B.view(g, w.id), id = rnd(v.hand)?.id;
      const a = rnd([
        { k: 'play', id, t: Math.floor(Math.random() * g.ps.length), pick: rnd(['hand', null]) },
        { k: 'resp', use: rnd(['dodge', 'take', 'hide', 'shot', 'beer']) },
        { k: 'end' }, { k: 'buy', i: rnd([0, 1, 2, 9]) }, { k: 'sell', id }, { k: 'skill', id },
        { k: 'discard', ids: v.hand.slice(0, Math.max(0, v.hand.length - v.limit)).map((c) => c.id) },
      ]);
      try {
        B.act(g, w.id, a, true);
      } catch (e) {
        refusal(e, 'BANG!');
      }
    }
    for (const p of g.ps) if (!p.bot && k % 4 === 0) look(B.view(g, p.id), 'BANG!');
  }
  look(B.view(g, 'h0'), 'BANG!');
}
// Mèo Nổ: the clock jumps from one event to the next, and one player presses whatever is on offer.
const F = await import('../public/games/meo-min.js'), now = Date.now;
let clock = now();
Date.now = () => clock;
for (let n = 0; n < 160 && bad < 40; n++) {
  const g = F.create({ seats: 2 + (n % 9), react: 3, drum: n % 2, cool: n % 3 > 0, alley: n % 5 > 1, lives: n % 4 > 0 }, people(1 + (n % 3)));
  for (let k = 0; k < 3000 && g.phase === 'play'; k++) {
    for (const p of g.ps) {
      if (p.bot || g.phase !== 'play') continue;
      const v = F.view(g, p.id);
      if (k % 3 === 0) look(v, 'Mèo Nổ');
      const all = [...v.hand, ...v.stash], c = rnd(all), t = Math.floor(Math.random() * g.ps.length), id = c?.id, at = v.choice?.cards?.[0]?.id;
      const same = all.filter((x) => x.k === c?.k).slice(0, 3), five = [...new Map(all.map((x) => [x.k, x.id])).values()].slice(0, 5);
      const any = [{ k: 'play', id, t }, { k: 'combo', ids: same.map((x) => x.id), t, want: rnd(v.kinds) }, { k: 'combo', ids: five, want: rnd(Object.keys(v.bin)) }, { k: 'hiss' }, { k: 'blind', i: 0 }, { k: 'tip' }, { k: 'ghost', id: v.ghost[0]?.id }, { k: 'spot', at: 0 }, { k: 'dive', id: at }, { k: 'swipe', id: at }, { k: 'give', id }, { k: 'recall', id }, { k: 'duel', v: rnd(F.MOVES) }, { k: 'revive', t }, { k: 'tin', use: rnd(['snip', 'sand', 'ninth']) }];
      try {
        F.act(g, p.id, v.choice ? any.find((a) => a.k === v.choice.k && Math.random() < 0.9) || rnd(any) : v.myTurn && Math.random() < 0.3 ? { k: 'draw' } : rnd(any), true);
      } catch (e) {
        refusal(e, 'Mèo Nổ');
      }
    }
    clock += F.nextTick(g) || 0;
    F.tick(g);
  }
  look(F.view(g, 'h0'), 'Mèo Nổ');
}
// Dungeon Mayhem: the same clock, and players who press anything at all.
const D = await import('../public/games/dungeon.js');
for (let n = 0; n < 200 && bad < 40; n++) {
  const g = D.create({ seats: 2 + (n % 5), level: 1 + (n % 3), ghosts: n % 2, zoi: n % 3, bg: 1, mm: 1 }, people(1 + (n % 3)));
  for (let k = 0; k < 4000 && g.phase !== 'over'; k++) {
    const id = 'h' + (k % (1 + (n % 3))), v = D.view(g, id);
    if (k % 3 === 0) look(v, 'Dungeon Mayhem');
    const any = v.phase === 'pick' ? [{ k: 'pick', c: rnd(v.pool) }, { k: 'pick', c: 'x' }, { k: 'ready' }] : [{ k: 'play', uid: rnd(v.hand)?.uid }, { k: 'play', uid: 0 }, { k: 'end' }, { k: 'choose', v: v.ask ? rnd(v.ask.options) : 0 }, { k: 'choose', v: v.ask ? rnd(v.ask.options) : 'x' }];
    try {
      D.act(g, id, rnd(any), true);
    } catch (e) {
      refusal(e, 'Dungeon Mayhem');
    }
    if (g.phase === 'over') break;
    clock += D.nextTick(g) || 0;
    if (Math.random() < 0.6) D.tick(g);
  }
  look(D.view(g, 'h0'), 'Dungeon Mayhem');
}
// Coup: one or two players who press anything at all, with bots.
const K = await import('../public/games/coup.js');
for (let n = 0; n < 200 && bad < 40; n++) {
  const g = K.create({ seats: 2 + (n % 9), react: 5, reform: n % 2, inq: n % 3 > 0 }, people(1 + (n % 2)));
  for (let k = 0; k < 4000 && g.phase === 'play'; k++) {
    const id = 'h' + (k % (1 + (n % 2))), v = K.view(g, id);
    if (k % 3 === 0) look(v, 'Coup');
    const a = rnd(v.acts), any = [{ k: 'do', a, t: rnd(v.can[a]?.length ? v.can[a] : [0, 1]) }, { k: 'do', a, t: rnd([0, 1, 99]) }, { k: 'chal' }, { k: 'pass' }, { k: 'block', as: rnd(v.roles) }, { k: 'lose', id: rnd(v.hand)?.id }, { k: 'show', id: rnd(v.hand)?.id }, { k: 'judge', swap: n % 2 }, { k: 'swap', ids: v.choice?.cards?.slice(0, v.choice.keep).map((c) => c.id) }];
    try {
      K.act(g, id, rnd(any), true);
    } catch (e) {
      refusal(e, 'Coup');
    }
    if (g.phase !== 'play') break;
    if (Math.random() < 0.5) {
      clock += K.nextTick(g) || 0;
      K.tick(g);
    }
  }
  look(K.view(g, 'h0'), 'Coup');
}
// Cá Ngựa: players who press anything at all, with bots, and now and then somebody who gets up.
const H = await import('../public/games/ca-ngua.js');
for (let n = 0; n < 120 && bad < 40; n++) {
  const g = H.create({ seats: 2 + (n % 3), dice: 1 + (n % 2), need: 1, one: n % 3, bonus: n % 4 === 1, jump: n % 5 === 1, easy: n % 5 === 2, head: n % 2, fields: n % 4 > 1, tricks: n % 3 > 0, team: n % 3 === 2 }, people(1 + (n % 3)));
  for (let k = 0; k < 4000 && g.phase === 'play'; k++) {
    const id = 'h' + (k % (1 + (n % 3))), v = H.view(g, id), p = rnd(v.plays), x = rnd(v.moves);
    if (k % 3 === 0) look(v, 'Cá Ngựa');
    const any = [{ k: 'roll' }, { k: 'pass' }, { k: 'move', h: 1, d: 3 }, { k: 'card', c: 'so', v: 9 }, ...(x ? [{ k: 'move', p: x.p, h: x.k, d: x.d }] : []), ...(p ? [{ k: 'card', ...p, k: 'card', h: p.k }] : [])];
    try {
      H.act(g, id, rnd(any), true);
    } catch (e) {
      refusal(e, 'Cá Ngựa');
    }
    if (n % 7 === 6 && k === 60) H.gone(g, id);
    if (g.phase !== 'play') break;
    clock += H.nextTick(g) || 0;
    H.tick(g);
  }
  look(H.view(g, 'h0'), 'Cá Ngựa');
}
// Cờ Tỷ Phú: players who press anything at all, with bots.
const Y = await import('../public/games/ty-phu.js');
for (let n = 0; n < 60 && bad < 40; n++) {
  const g = Y.create({ seats: 2 + (n % 5), rounds: [12, 20, 0][n % 3], auction: n % 4 > 0, trade: 1, mono: n % 2, news: n % 2, roles: n % 3 > 0, goals: n % 3 < 2 }, people(1 + (n % 3)));
  for (let k = 0; k < 2500 && g.phase === 'play'; k++) {
    const id = 'h' + (k % (1 + (n % 3))), v = Y.view(g, id), s = Math.floor(Math.random() * 32), mine = Object.keys(g.own).filter((x) => g.own[x].o === v.me).map(Number), t = Math.floor(Math.random() * g.ps.length);
    if (k % 3 === 0) look(v, 'Cờ Tỷ Phú');
    const any = [{ k: 'roll' }, { k: 'roll' }, { k: 'buy', yes: 1 }, { k: 'buy' }, { k: 'bid', n: (v.pend?.least || 0) + rnd([-10, 0, 20, 9999]) }, { k: 'drop' }, { k: 'fest', s: rnd(mine) }, { k: 'fly', s }, { k: 'fly' }, { k: 'build', s: rnd(mine) }, { k: 'build', s }, { k: 'sell', s: rnd(mine) }, { k: 'pawn', s: rnd(mine) }, { k: 'back', s: rnd(mine) }, { k: 'bail' }, { k: 'bail', card: 1 }, { k: 'settle' }, { k: 'scrape' }, { k: 'answer', yes: n % 2 }, { k: 'offer', t, give: { l: mine.slice(0, 1), n: rnd([0, 50, 9999]) }, get: { l: Object.keys(g.own).filter((x) => g.own[x].o === t).map(Number).slice(0, 1), n: 10 } }];
    try {
      Y.act(g, id, rnd(any), true);
    } catch (e) {
      refusal(e, 'Cờ Tỷ Phú');
    }
    if (n % 7 === 6 && k === 60) Y.gone(g, id);
    if (g.phase !== 'play') break;
    if (Math.random() < 0.6) {
      clock += Y.nextTick(g) || 0;
      Y.tick(g);
    }
  }
  look(Y.view(g, 'h0'), 'Cờ Tỷ Phú');
}
// Đừng Vào Đó: players who press anything at all, with bots, in every mix of expansions.
const V = await import('../public/games/dung-vao.js');
for (let n = 0; n < 90 && bad < 40; n++) {
  const g = V.create({ seats: 2 + (n % 4), back: ['no', 'only', 'mix'][n % 3], le: n % 2, le2: n % 5 > 1, ouija: n % 4 > 1, even: n % 7 > 0 }, people(1 + (n % 3)));
  for (let k = 0; k < 3000 && g.phase === 'play'; k++) {
    const id = 'h' + (k % (1 + (n % 3))), v = V.view(g, id), c = v.choice || {}, r = Math.floor(Math.random() * 3), own = rnd(c.can || []);
    if (k % 3 === 0) look(v, 'Đừng Vào Đó');
    const any = [{ k: 'place', r, s: rnd(v.rooms[r].can) }, { k: 'place', r, s: 0 }, { k: 'place', r: 7, s: 0 }, { k: c.k, ...rnd(c.pairs || [{}]), c: own, t: own, id: own, g: c.least, d: 0, yes: n % 2, hit: n % 2, mine: rnd(c.mine || []), ...(c.cards && { id: rnd(c.cards).id }) }, { k: c.k }, { k: 'take', c: 9 }, { k: 'light', g: 9 }, { k: 'knife', id: -1 }, { k: 'box', id: -1 }, { k: 'tome' }, { k: 'invite' }, { k: 'raven' }, { k: 'crypt' }, { k: 'yard' }, { k: 'flip' }];
    try {
      V.act(g, id, rnd(any), true);
    } catch (e) {
      refusal(e, 'Đừng Vào Đó');
    }
    if (n % 7 === 6 && k === 60) V.gone(g, id);
    if (g.phase !== 'play') break;
    if (Math.random() < 0.7) {
      clock += V.nextTick(g) || 0;
      V.tick(g);
    }
  }
  look(V.view(g, 'h0'), 'Đừng Vào Đó');
}
// Phá Án: one to four people who press anything at all, in every case.
const A = await import('../src/pha-an.js');
for (let n = 0; n < 60 && bad < 40; n++) {
  const g = A.create({ c: Object.keys(A.FILES)[n % 6] }, people(1 + (n % 4))), right = n % 2; // half of them know the answers and see all of the case
  for (let k = 0; k < 400 && g.phase === 'play'; k++) {
    const id = 'h' + (k % (1 + (n % 4))), v = A.view(g, id), S = A.FILES[g.c].stages[g.stage], d = rnd(v.digs), f = rnd(v.files).id;
    if (k % 3 === 0) look(v, 'Phá Án');
    const any = [{ k: 'dig', v: d.v, t: d.t }, { k: 'dig', v: d.v, t: d.t }, { k: 'dig', v: 'chat', t: rnd(v.people).id, d: f }, { k: 'dig', v: 'chat' }, { k: 'put', d: f }, { k: 'hint' }, { k: 'sign', rev: g.rep.rev }, { k: 'sign', rev: g.rep.rev }, { k: 'sign' }, ...S.ask.map((q) => ({ k: 'set', q: q.k, v: right ? q.ok : q.who ? rnd(v.people).id : rnd(q.opts)[0] })), ...S.proof.map((ok, i) => ({ k: 'proof', i, d: right ? ok.find((x) => g.files[x]) : f }))];
    try {
      A.act(g, id, rnd(any), true);
    } catch (e) {
      refusal(e, 'Phá Án');
    }
    if (n % 7 === 6 && k === 60 && n % 4) A.gone(g, id);
  }
  A.act(g, 'h0', { k: 'reveal' });
  look(A.view(g, 'h0'), 'Phá Án');
}
Date.now = now;
// Ma Sói: random roles and random moves, every player looking at every step.
const W = await import('../public/games/werewolf.js'), { PICKABLE, CORE_WOLVES, PACKISH, NIGHT } = await import('../public/ws-roles.js');
for (let n = 0; n < 260 && bad < 40; n++) {
  const size = 6 + (n % 19), roles = { [rnd(CORE_WOLVES)]: 1 };
  let packish = 1, count = 1;
  for (const r of PICKABLE.map((r) => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1])) {
    const c = r === 'twin' ? 2 : 1;
    if (roles[r] || count + c > size || (PACKISH.includes(r) && (packish + 1) * 2 >= size)) continue;
    roles[r] = c;
    count += c;
    if (PACKISH.includes(r)) packish++;
  }
  const g = W.create(W.cleanOpts({ roles, reveal: n % 3 > 0, dayLen: 60 }), people(size));
  const act = (i, a, host = true) => {
    try {
      W.act(g, 'h' + i, a, host);
    } catch (e) {
      refusal(e, 'Ma Sói');
    }
  };
  for (let k = 0; k < 900 && g.phase !== 'end'; k++) {
    for (let i = 0; i < size; i++) if (k % 5 === 0 || Math.random() < 0.15) look(W.view(g, 'h' + i), 'Ma Sói');
    if (Math.random() < 0.02) act(rnd([0, 1, 2]), rnd([{ k: 'night', b: 'ok', i: [0] }, { k: 'vote', i: 99 }, { k: 'shoot', i: 1 }, { k: 'day', b: 'x' }, { k: '?' }, { k: 'force' }]), Math.random() < 0.5);
    if (g.phase === 'reveal') for (let i = 0; i < size; i++) act(i, { k: 'ready' });
    else if (g.phase === 'night') {
      const actors = g.players.map((p, i) => i).filter((i) => W.view(g, 'h' + i).ask);
      if (!actors.length) { act(0, { k: 'force' }); continue; }
      const ok = W.view(g, 'h' + actors[0]).ask.pick?.ok || [], same = ok.slice().sort(() => Math.random() - 0.5);
      for (const i of actors) {
        const v = W.view(g, 'h' + i);
        if (!v.ask || g.phase !== 'night') break;
        look(v, 'Ma Sói');
        const b = rnd(v.ask.buttons?.length ? v.ask.buttons : [{ k: 'ok' }]).k;
        act(i, { k: 'night', b, i: b === 'skip' ? [] : same.slice(0, v.ask.pick?.n || 0), o: v.ask.toggles?.length && Math.random() < 0.5 ? [v.ask.toggles[0].k] : [] });
      }
    } else if (g.phase === 'day') {
      for (let i = 0; i < size; i++) {
        const d = g.phase === 'day' && W.view(g, 'h' + i).dayAsk;
        if (d && Math.random() < 0.5) act(i, { k: 'day', b: 'ok', i: d.pick ? [rnd(d.pick.ok)] : [] });
      }
      if (g.phase === 'day') act(0, { k: 'force' });
    } else if (g.phase === 'vote') {
      const t = Math.floor(Math.random() * size);
      for (let i = 0; i < size && g.phase === 'vote'; i++) if (W.view(g, 'h' + i).canVote) act(i, { k: 'vote', i: Math.random() < 0.7 ? t : -1 });
      if (g.phase === 'vote') act(0, { k: 'force' });
    } else if (g.phase === 'hunter') act(g.hunter, { k: 'shoot', i: Math.random() < 0.2 ? -1 : Math.floor(Math.random() * size) });
    else act(0, { k: 'force' });
  }
  for (let i = 0; i < size; i++) look(W.view(g, 'h' + i), 'Ma Sói');
}
if (missing.size) fail('asked for in English without a text:', [...missing].slice(0, 20));
console.log(bad ? `${bad} problem(s)` : 'ok: both languages complete');
process.exit(bad ? 1 : 0);
