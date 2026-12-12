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
const OWN_NAMES = /Ma Sói|Xếp Màu|Bụi Đỏ/g; // the games keep their names
const vietnamese = (s) => VI.test(String(s).replace(OWN_NAMES, ''));
let bad = 0;
const fail = (...a) => (bad++, console.log('  FAIL', ...a));

/* ---------- 1 and 2: the sources ---------- */
// These files join once other work on them is in (Ma Sói's new roles and effects).
const LATER = ['public/fx-ws-scenes.js', 'public/ws-roles.js', 'public/ws-ui.js', 'public/fx-werewolf.js', 'src/games/werewolf.js'];
const js = (dir) => readdirSync(new URL(dir, ROOT)).filter((f) => f.endsWith('.js')).map((f) => dir + f);
const files = [...js('src/'), ...js('src/games/'), ...js('public/')].filter((f) => !LATER.includes(f));
const used = new Set(), words = (k) => /\p{L}/u.test(k.replace(/\{\d+\}/g, ''));
const SOON = ['4–24 người · mỗi người một điện thoại · server làm quản trò']; // already translated, arrives with Ma Sói's new roles
// app.js also holds the Ma Sói screens, between these two headings.
const source = (f) => {
  const src = readFileSync(new URL(f, ROOT), 'utf8');
  return f === 'public/app.js' ? src.replace(/\/\* -+ Ma Sói -+ \*\/[^]*?(?=\/\* -+ Xếp Màu -+ \*\/)/, (x) => x.replace(/[^\n]/g, ' ')) : src;
};
for (const f of files) {
  const { keys, bare } = scan(source(f));
  const gameLine = (b) => f === 'public/app.js' && b.text in EN && source(f).split('\n')[b.line - 1].includes("sub: '"); // GAMES goes through loc() as a whole
  for (const b of bare) if (vietnamese(b.text) && !gameLine(b) && !(f === 'public/lang-switch.js' && b.text === 'Tiếng Việt')) fail(`${f}:${b.line} is not wrapped for translation: ${b.text.slice(0, 90)}`);
  for (const k of keys) {
    if (!words(k.key) || (!VI.test(k.key) && !(k.key in EN))) continue; // codes such as m(x === 'law' ? …)
    used.add(k.key);
    if (!(k.key in EN)) fail(`${f}:${k.line} has no English text: ${JSON.stringify(k.key)}`);
  }
}
// Data tables register their strings when loaded (the ones that need no browser).
globalThis.matchMedia ??= () => ({ matches: false });
for (const f of ['public/cm-cards.js', 'public/mien-tay-art.js', 'public/home.js', 'src/games/mien-tay.js', 'src/games/colors.js']) await import(new URL(f, ROOT));
const inCode = files.map(source).join('\n');
for (const k of tableKeys) if (!(k in EN)) fail(`a table string has no English text: ${JSON.stringify(k)}`);
const holes = (s) => [...new Set([...s.matchAll(/\{(\d+)/g)].map((x) => x[1]))].sort().join();
const seen = new Set();
for (const [part, texts] of Object.entries(PARTS)) {
  for (const [k, v] of Object.entries(texts)) {
    if (seen.has(k)) fail(`${part}: key listed twice: ${k}`);
    seen.add(k);
    if (!SOON.includes(k) && !used.has(k) && !tableKeys.has(k) && !inCode.includes(`'${k}'`)) fail(`${part}: no such Vietnamese sentence any more: ${JSON.stringify(k)}`);
    if (!v || vietnamese(v)) fail(`${part}: English text empty or still Vietnamese: ${k}`);
    if (holes(k) !== holes(v)) fail(`${part}: values differ: ${k} / ${v}`);
  }
}
console.log(`texts: ${seen.size} in English, ${used.size} sentences in the code, ${tableKeys.size} in tables`);

/* ---------- 3: the guides ---------- */
const TAGS = ['li', 'dt', 'dd', 'h3', 'h4', 'svg', 'p', 'tr'];
const shape = (g) => g.sections.map((s) => `${s.id}:${TAGS.map((x) => (s.html.match(new RegExp(`<${x}[ >]`, 'g')) || []).length).join('/')}`);
for (const f of readdirSync(new URL('public/guides/', ROOT)).filter((x) => x.endsWith('.js'))) {
  if (!existsSync(new URL('public/guides/en/' + f, ROOT))) {
    if (f !== 'ma-soi.js') fail(`guides/en/${f} is missing`);
    continue;
  }
  const [vi, en] = await Promise.all(['guides/', 'guides/en/'].map((d) => import(new URL('public/' + d + f, ROOT)).then((x) => x.default)));
  const a = shape(vi), b = shape(en);
  if (a.length !== b.length) fail(`guide ${f}: ${a.length} / ${b.length} sections`);
  a.forEach((s, i) => s !== b[i] && fail(`guide ${f}: section differs (id:${TAGS.join('/')}): ${s} and ${b[i]}`));
  for (const s of en.sections) if (vietnamese(s.h + s.html)) fail(`guide en/${f}#${s.id} still has Vietnamese: ${(s.h + s.html).replace(OWN_NAMES, '').match(/.{0,30}[À-ÖØ-öø-ỹ].{0,30}/)?.[0]}`);
}

/* ---------- The module itself ---------- */
addTexts('en', EN);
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
  } else if (typeof x === 'string') vietnamese(x) && fail(`${where}: finished Vietnamese text sent: ${x.slice(0, 80)}`);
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
const X = await import('../src/games/colors.js'), B = await import('../src/games/mien-tay.js');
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
        refusal(e, 'Xếp Màu');
      }
    }
    look(X.view(g, 'h0'), 'Xếp Màu');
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
        refusal(e, 'Bụi Đỏ');
      }
    }
    for (const p of g.ps) if (!p.bot && k % 4 === 0) look(B.view(g, p.id), 'Bụi Đỏ');
  }
  look(B.view(g, 'h0'), 'Bụi Đỏ');
}
if (missing.size) fail('asked for in English without a text:', [...missing].slice(0, 20));
console.log(bad ? `${bad} problem(s)` : 'ok: both languages complete');
process.exit(bad ? 1 : 0);
