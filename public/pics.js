// Painted pictures that take the place of a drawing once they are here. Ask for one while drawing the page: until it has been
// fetched the answer is null, and the SVG is shown. When a batch has arrived, whoever asked to be told draws again.
const got = new Set(), asked = new Set(), tell = new Set();
let timer = 0;
export const whenPainted = (f) => tell.add(f);
export function painted(path) {
  if (!path || got.has(path)) return path || null;
  if (asked.has(path) || typeof Image === 'undefined') return null; // the tests have no browser
  asked.add(path);
  const im = new Image();
  im.onload = () => {
    got.add(path);
    clearTimeout(timer);
    timer = setTimeout(() => tell.forEach((f) => f()), 120); // many at once: one drawing
  };
  im.onerror = () => setTimeout(() => asked.delete(path), 15000); // perhaps the line was gone: again later
  im.src = path;
  return null;
}
