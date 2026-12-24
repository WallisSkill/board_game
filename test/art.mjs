// A picture that is drawn anew gets a new address. Browsers keep what lies under public/art and public/img for up to a month
// (public/_headers) while the code is always the newest: a new picture under an old name means new code with the old picture, for
// everybody who has played before, and for nobody who tests with a clean browser. That is how a dragon came to have a head twelve
// squares wide. test/art.txt notes what every address has ever held; it is never changed for an address that is in it.
//   node test/art.mjs         every picture is as noted, and every address written out in the code is there
//   node test/art.mjs --add   notes the new ones
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const NOTES = 'test/art.txt', KIND = /\.(webp|png|jpe?g|svg|gif|mp4|webm)$/;
const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/'));
const hash = (f) => { const b = readFileSync(f); return createHash('sha256').update(f.endsWith('.svg') ? b.toString('utf8').replaceAll('\r', '') : b).digest('hex').slice(0, 12); };
const noted = new Map(existsSync(NOTES) ? readFileSync(NOTES, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => [l.slice(13), l.slice(0, 12)]) : []);
const have = new Map(['public/art', 'public/img'].flatMap(files).filter((f) => KIND.test(f)).map((f) => [f.slice(6), hash(f)]));

const changed = [...have].filter(([f, h]) => noted.has(f) && noted.get(f) !== h).map(([f]) => f), fresh = [...have.keys()].filter((f) => !noted.has(f));
assert.deepEqual(changed, [], 'drawn anew under an old address: browsers would go on showing the old one. Save it under another name and let the code ask for that');
if (process.argv[2] === '--add') {
  for (const f of fresh) noted.set(f, have.get(f));
  writeFileSync(NOTES, [...noted].sort(([a], [b]) => (a < b ? -1 : 1)).map(([f, h]) => `${h} ${f}\n`).join(''));
}
assert.ok(process.argv[2] === '--add' || !fresh.length, `not noted yet, run node test/art.mjs --add: ${fresh.join(', ')}`);

const code = files('public').filter((f) => /\.(js|css|html)$/.test(f)), asked = new Set();
for (const f of code) for (const [, a] of readFileSync(f, 'utf8').matchAll(/["'`(](\/(?:art|img)\/[\w./-]+\.(?:webp|png|jpg|svg|mp4|webm))["'`)]/g)) {
  asked.add(a);
  assert.ok(existsSync('public' + a), `${f} asks for ${a}, which is not there`);
}
console.log(`OK: ${have.size} pictures as they were, ${asked.size} addresses in the code`);
