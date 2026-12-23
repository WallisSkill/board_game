// Two languages, one rule: the Vietnamese sentence in the code is the key.
//
//   m`${name} rút ${n} lá`   a message: { $: '{0} rút {1} lá', p: [name, n] }. It can be stored in game state,
//                            sent to any player and turned into text later, so one room can mix languages.
//   m('Vại bia')             the same for a ready-made string, e.g. a name from a table: m(CARDS.beer.n).
//   t`Vào phòng ${code}`     client only: the text right now, in the current language.
//   loc({ n: 'Nổ súng' })    a data table whose strings read back in the current language.
//
// Values are inserted as they are (names, numbers) or are messages themselves; only messages get translated,
// so a player called "Đỏ" stays "Đỏ". A message carries exactly the values its sentence shows, nothing more:
// that is what keeps redacted views safe.
//
// English lives in lang/en*.js as { 'Vietnamese key': 'English text' }. In English text {0} is a value and
// {0?card:cards} picks a word by whether value 0 is 1. A key may end in ##note to tell apart two meanings of
// the same words; the note is never shown. test/i18n.mjs fails on any sentence without an English text.
// A text that must not lie about in a dictionary anybody can read (a paper of a detective case, src/cases/) brings its own
// English along: { $: 'Vietnamese', en: 'English' }.
// Shared by the worker (which never changes the language and so always speaks Vietnamese) and the browser.

class Msg {
  constructor(key, p) {
    this.$ = key;
    if (p?.length) this.p = p;
  }
  toString() {
    return tr(this);
  }
}

export function m(s, ...p) {
  if (s?.raw) return new Msg(s.reduce((a, x, i) => `${a}{${i - 1}}${x}`), p);
  return isMsg(s) ? s : new Msg(String(s));
}
export const isMsg = (x) => !!x && typeof x === 'object' && typeof x.$ === 'string';
// Several values in a row, e.g. player names: join([a, b]) -> "a, b".
export const join = (list, sep = ', ') => new Msg(list.map((_, i) => `{${i}}`).join(sep), list);

/* ---------- Errors shown to a player ---------- */
export class SayError extends Error {
  constructor(x) {
    super(String(m(x)));
    this.msg = m(x);
  }
}
export const fail = (x) => {
  throw new SayError(x);
};

/* ---------- Language ---------- */
export const LANGS = ['vi', 'en'];
const dict = { en: {} };
export const missing = new Set(); // keys asked for in English that have no text; read by the tests
let lang = 'vi';
export const getLang = () => lang;
export const setLang = (l) => (lang = LANGS.includes(l) ? l : 'vi');
export const addTexts = (l, texts) => Object.assign((dict[l] ||= {}), texts);

const HOLE = /\{(\d+)(?:\?([^:{}]*):([^{}]*))?\}/g;
const hasWords = (s) => /\p{L}/u.test(s.replace(HOLE, ''));
export function tr(x) {
  if (x == null) return '';
  if (!isMsg(x)) return String(x);
  let s = lang === 'vi' ? null : x[lang] ?? dict[lang]?.[x.$];
  if (s == null) {
    if (lang !== 'vi' && hasWords(x.$)) missing.add(x.$);
    s = x.$.replace(/##.*$/, '');
  }
  return s.replace(HOLE, (_, i, one, many) => (one === undefined ? tr(x.p?.[i]) : Number(x.p?.[i]) === 1 ? one : many));
}
export const t = (s, ...p) => tr(m(s, ...p));

// Every message inside a value (a game view, say) turned into text; the rest is copied as is.
export function localize(x) {
  if (Array.isArray(x)) return x.map(localize);
  if (!x || typeof x !== 'object') return x;
  if (isMsg(x)) return tr(x);
  const o = {};
  for (const k in x) o[k] = localize(x[k]);
  return o;
}

// fields: which string properties are text, at any depth; left out, all of them are.
export const tableKeys = new Set(); // for the tests
export function loc(table, fields) {
  for (const [k, v] of Object.entries(table)) {
    if (v && typeof v === 'object') loc(v, fields);
    else if (typeof v === 'string' && (!fields || fields.includes(k))) {
      tableKeys.add(v);
      const msg = m(v);
      Object.defineProperty(table, k, { get: () => tr(msg), enumerable: true, configurable: true });
    }
  }
  return table;
}
