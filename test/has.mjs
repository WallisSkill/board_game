// :has() in the style. The browser keeps one list for all such rules together: whenever something comes or goes that any of them asks
// about, everything any of them may style is worked out anew. One rule that ends in a bare tag (… span) or in * had the whole board of
// Cờ Tỷ Phú worked out at every push, a quarter of a second on a phone; and one that asks for :not() or :nth-child() is asked by whatever
// is put on the page, be it a spark. What is so on the whole page belongs in a class instead (app.js: on-exit, in-play).
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('../public/', import.meta.url), bad = [];
// Cuts at a comma, or at what stands between two parts of a selector, but not inside brackets.
function cut(s, at) {
  const out = [''];
  let deep = 0;
  for (const x of s) {
    if (x === '(' || x === '[') deep++;
    if (x === ')' || x === ']') deep--;
    if (!deep && at.test(x)) out.push('');
    else out[out.length - 1] += x;
  }
  return out.map((x) => x.trim()).filter(Boolean);
}
function inside(s) { // what every :has() of a selector asks for
  const out = [];
  for (let i = s.indexOf(':has('); i >= 0; i = s.indexOf(':has(', i + 1)) {
    let j = i + 5, deep = 1;
    while (deep) { if (s[j] === '(') deep++; if (s[j] === ')') deep--; j++; }
    out.push(s.slice(i + 5, j - 1));
  }
  return out;
}
const without = (s) => { let was; do s = (was = s).replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, ''); while (s !== was); return s; };
// Few of these are on any page, and none on a table with many parts.
const FEW = /^(tr|header|p)$/;
export function wrong(sel) {
  if (!sel.includes(':has(')) return null;
  if (inside(sel).some((x) => /:not\(|:nth-|:first-|:last-|:only-|:empty/.test(x))) return 'asks for :not() or the like inside :has()';
  const last = without(cut(sel, /[\s>+~]/).at(-1)).replace(/::?[\w-]+$/, '');
  if (!/[.#]/.test(last) && !FEW.test(last)) return `ends in ${last || '*'}`;
  if (/^\.(tp|cn)-table/.test(last)) return 'styles the frame all sizes on the board are measured by';
  return null;
}

// The check itself
for (const s of ['body:has(#exit:not([hidden])) .status', '.a:has(:nth-child(3)) .b', '.x:has(.y) .z>span', '.x:has(.y)>*', ':has(>.nfxa)', '.tp-table:has(.tp-goal)', 'body:has(.playing) .langs [aria-pressed=true]']) if (!wrong(s)) bad.push(`the check lets through: ${s}`);
for (const s of ['.a:has(.b) .c', '.a:not(:has(.b)) .c', '.tp-mid:has(.tp-deed)', '.a .b span', '.a:has(>img)::after']) if (wrong(s)) bad.push(`the check stops: ${s}`);

let n = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.css'))) {
  const css = readFileSync(new URL(f, dir), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, list] of css.matchAll(/([^{};]+)\{/g)) for (const sel of cut(list.trim(), /,/)) {
    if (!sel.includes(':has(')) continue;
    n++;
    const why = wrong(sel);
    if (why) bad.push(`${f}: ${sel} (${why})`);
  }
}
for (const x of bad) console.log('  ' + x);
console.log(bad.length ? `FAIL: ${bad.length} of ${n} rules with :has()` : `OK: ${n} rules with :has(), none that has the whole page worked out anew`);
process.exit(bad.length ? 1 : 0);
