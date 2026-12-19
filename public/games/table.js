// Who sits where. People keep the circle of the waiting room, where two of them can agree to change places; the bots take
// seats anywhere in between. The circle starts with anybody, so no place in the list is the first one at the table.
const below = (n) => Math.floor(Math.random() * n);
export function seated(people, bots = []) {
  const k = below(people.length), ring = [...people.slice(k), ...people.slice(0, k)];
  for (const b of bots) ring.splice(below(ring.length + 1), 0, b);
  return ring;
}
