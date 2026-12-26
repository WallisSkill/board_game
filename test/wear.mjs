// Coming into a room with things on: the words of a greeting are made before anything is drawn, so whatever breaks there keeps the
// whole room from appearing. Every greeting with every name, frame and colour. No browser: a page of the little that wear.js asks for.
class El {
  constructor(tag) {
    this.tag = tag; this.kids = []; this.parentElement = null; this.className = ''; this.innerHTML = ''; this.attrs = {};
    const list = () => this.className.split(' ').filter(Boolean), put = (l) => { this.className = [...new Set(l)].join(' '); };
    this.classList = { [Symbol.iterator]: () => list()[Symbol.iterator](), add: (...x) => put([...list(), ...x]), remove: (...x) => put(list().filter((c) => !x.includes(c))), contains: (x) => list().includes(x) };
    this.css = {}; this.style = { setProperty: (k, v) => { this.css[k] = v; } };
  }
  set textContent(x) { this.innerHTML = String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  get outerHTML() { return `<${this.tag} class="${this.className}" style="${Object.entries(this.css).map((x) => x.join(':')).join(';')}">${this.innerHTML}</${this.tag}>`; }
  setAttribute(k, v) { this.attrs[k] = v; }
  insertAdjacentHTML(_, h) { this.innerHTML += h; }
  append(...x) { for (const k of x) { k.parentElement = this; this.kids.push(k); } }
  remove() { this.parentElement.kids = this.parentElement.kids.filter((x) => x !== this); }
}
const body = new El('body');
globalThis.document = { body, documentElement: new El('html'), createElement: (t) => new El(t), getElementById: (id) => body.kids.find((x) => x.id === id) || null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.setTimeout = () => 0; // nothing goes away while we look

const { news } = await import('../public/wear.js');
const { GREETINGS, NAMES, FRAMES } = await import('../public/cosmetics-list.js');
const { item } = await import('../public/cosmetics.js');
const hi = GREETINGS.map((x) => 'hi:' + x.look), names = [undefined, ...NAMES.map((x) => 'name:' + x.look)], frames = [undefined, ...FRAMES.map((x) => 'frame:' + x.look)];
let bad = 0, n = 0;
const ok = (x, what) => { if (!x) { bad++; console.log('FAIL', what); } };
for (const id of [...hi, ...names.slice(1), ...frames.slice(1)]) ok(item(id), 'no such thing: ' + id);
// Somebody comes in by themselves, and somebody comes in to others: the page of each of them has to go on.
const enter = (w, me) => {
  const p = { id: 'p', name: 'Bé <Mây>', online: true, w }, q = { id: 'q', name: 'Lan', online: true, w: null }, code = 'R' + n++, room = (...players) => ({ code, players });
  body.kids = [];
  try {
    if (me === 'p') news(null, room(p), 'p', false);
    else news(null, room(q), 'q', false), news(room(q), room(q, p), 'q', false);
  } catch (e) { return ok(false, `${JSON.stringify(w)} seen by ${me}: ${e.message}`); }
  const said = body.kids.find((x) => x.id === 'hellos')?.kids[0]?.innerHTML || '';
  ok(said.includes('Bé &lt;Mây>') && (!w.name || said.includes('nfx')), `${JSON.stringify(w)} seen by ${me}: no greeting`);
};
for (const me of ['p', 'q']) {
  for (const h of hi) for (const name of names) enter({ hi: h, name }, me);
  for (const frame of frames) enter({ hi: hi.at(-1), name: names.at(-1), frame }, me);
  for (const tint of ['#ffe08a', '#112233 #ffffff|#ff0000', '|#ffffff #ff8fb8']) for (const h of hi) enter({ hi: h, name: names[1], tint }, me);
}
console.log(bad ? `FAIL: ${bad} of ${n}` : `OK: ${n} ways to come in with things on`);
process.exit(bad ? 1 : 0);
