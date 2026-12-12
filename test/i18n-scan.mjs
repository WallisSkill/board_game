// Finds every player-visible sentence in a source file, for test/i18n.mjs.
// A small JavaScript tokenizer: enough to tell strings, templates, comments and regexes apart, to know which
// call or tag a literal belongs to, and to rebuild a tagged template's key the way m`...` does.
export const VI = /[À-ÖØ-öø-ỹ]/;
const CALLS = new Set(['m', 't', 'fail', 'say', 'toast']); // say: the worker's name for m; toast wraps strings itself
const TAGS = new Set(['m', 't', 'say']);

// Returns { keys: [{ key, line }], bare: [{ text, line }] }: keys to translate, and Vietnamese text nobody wrapped.
// plain(text): also report an unwrapped literal without Vietnamese letters, such as 'Xong'.
export function scan(src, plain = () => false) {
  const keys = [], bare = [];
  const line = (i) => src.slice(0, i).split('\n').length;
  const word = /[\w$]/;
  // Reads code from i until the closing brace of a template hole (or the end); calls is the stack of open brackets.
  function code(i, inHole) {
    const calls = [];
    let prev = ''; // last significant token, to tell a regex from a division
    for (; i < src.length; i++) {
      const c = src[i];
      if (/\s/.test(c)) continue;
      if (c === '/' && src[i + 1] === '/') { i = (src.indexOf('\n', i) + 1 || src.length + 1) - 1; continue; }
      if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 1; continue; }
      if (c === '/' && (!prev || /^[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || prev === 'return')) {
        let cls = false;
        for (i++; cls || src[i] !== '/'; i++) {
          if (src[i] === '\\') i++;
          else if (src[i] === '[') cls = true;
          else if (src[i] === ']') cls = false;
        }
        prev = '/re/';
        continue;
      }
      if (c === "'" || c === '"') {
        const at = i;
        let s = '';
        for (i++; src[i] !== c; i++) s += src[i] === '\\' ? esc(src[++i]) : src[i];
        const call = calls.at(-1);
        // A property name is code, not text.
        if (CALLS.has(call) && prev !== '[') keys.push({ key: s, line: line(at) });
        else if ((VI.test(s) || plain(s)) && !calls.includes('loc')) bare.push({ text: s, line: line(at) });
        prev = 'str';
        continue;
      }
      if (c === '`') {
        i = template(i, prev, calls);
        prev = 'str';
        continue;
      }
      if (word.test(c)) {
        let j = i;
        while (word.test(src[j])) j++;
        prev = src.slice(i, j);
        i = j - 1;
        continue;
      }
      if ('([{'.includes(c)) calls.push(c === '(' && /^[\w$]+$/.test(prev) ? prev : c);
      else if (')]}'.includes(c)) {
        if (c === '}' && inHole && !calls.length) return i;
        calls.pop();
      }
      prev = c;
    }
    return i;
  }
  const esc = (c) => ({ n: '\n', t: '\t' })[c] ?? c;
  function template(i, tag, calls) {
    const at = i, chunks = [''];
    for (i++; src[i] !== '`'; i++) {
      if (src[i] === '\\') chunks[chunks.length - 1] += esc(src[++i]);
      else if (src[i] === '$' && src[i + 1] === '{') {
        i = code(i + 2, true);
        chunks.push('');
      } else chunks[chunks.length - 1] += src[i];
    }
    if (TAGS.has(tag)) keys.push({ key: chunks.reduce((a, x, k) => `${a}{${k - 1}}${x}`), line: line(at) });
    else if (chunks.some((x) => VI.test(x)) && !calls.includes('loc')) bare.push({ text: chunks.join('{}').trim(), line: line(at) });
    return i;
  }
  code(0, false);
  return { keys, bare };
}
