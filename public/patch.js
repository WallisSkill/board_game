// Draws a page over the one that is there, and leaves alone what has not changed. Setting innerHTML throws every picture away
// and puts a new one in its place, which some browsers fetch or decode again: on the boards of Cá Ngựa and Cờ Tỷ Phú, with a
// layer of its own for every figure, all of it blinked at every move.

// What was put on afterwards (wear.js, dress) is marked .worn and not in the page as it is drawn: it stays, and dress() looks after it.

// The same thing as before: marked with one of these, or else of the same kind, in the same order.
const MARKS = ['data-pc', 'data-b', 'data-h', 'data-sq', 'data-seat', 'data-die', 'id'];
function sort(n) {
  if (n.nodeType !== 1) return String(n.nodeType);
  for (const k of MARKS) if (n.hasAttribute(k)) return `${n.nodeName} ${k} ${n.getAttribute(k)}`;
  return `${n.nodeName} ${(n.getAttribute('class') || '').trim().split(/\s+/)[0]}`;
}
function same(old, now) {
  if (old.isEqualNode(now)) return;
  if (old.nodeType !== 1) return void (old.data = now.data);
  for (const { name } of [...old.attributes]) if (!now.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of now.attributes) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
  delete old.was; // where the frames (…-fx.js) had put it: the page has just said otherwise
  children(old, now);
}
function children(old, now) {
  const there = new Map();
  for (const n of old.childNodes) { if (n.worn) continue; const k = sort(n); there.has(k) ? there.get(k).push(n) : there.set(k, [n]); }
  const list = [...now.childNodes].map((n) => [there.get(sort(n))?.shift(), n]);
  for (const rest of there.values()) for (const n of rest) n.remove(); // first, so that what stays need not move
  let at = old.firstChild;
  for (const [was, n] of list) {
    const el = was || n;
    if (was) same(was, n);
    if (el === at) at = at.nextSibling;
    else old.insertBefore(el, at);
  }
}
export function patch(root, html) {
  const now = document.createElement('template');
  now.innerHTML = html;
  children(root, now.content);
}

// A clock looks several times a second, and what it shows changes once: writing the same again would have the page laid out anew
// every time, which on a phone was four jerks a second for as long as somebody had to choose.
export function setText(el, s) {
  const now = String(s), was = el.firstChild;
  if (el.textContent === now) return;
  if (now && was?.nodeType === 3 && !was.nextSibling) was.data = now; // the same piece of text: nothing comes or goes, so no :empty or :has() is asked again
  else el.textContent = now;
}
