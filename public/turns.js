// Whose turn comes next, and which way round the table play goes, for every game played in turns. Seats run clockwise
// on the screen, starting on your left (seats.js).
import { t } from './i18n.js';

// turn: the seat playing now. dir: 1 clockwise, -1 the other way. plays(i): does this seat still get turns?
// Returns { next: the seat after it, tag(i, mine): the label on that seat, flow: arrows for the table's background }.
export function turnOrder(n, turn, dir, plays) {
  const left = Array.from({ length: n }, (_, i) => i).filter(plays).length;
  if (left < 3 || !(turn >= 0)) return { next: null, tag: () => '', flow: '' }; // with two it is always the other one
  let next = turn;
  do next = (next + dir + n) % n;
  while (!plays(next) && next !== turn);
  return {
    next,
    tag: (i, mine = false) => (i === next ? `<i class="nexttag">${mine ? t`Kế tiếp: bạn` : t`Kế tiếp`}</i>` : ''),
    flow: `<span class="flow" style="--turn:${dir * 90}deg">${Array.from({ length: 12 }, (_, i) => { const a = (i * 30 + 15) * (Math.PI / 180); return `<i style="left:${(50 + 50 * Math.cos(a)).toFixed(1)}%;top:${(50 + 50 * Math.sin(a)).toFixed(1)}%;--at:${i * 30 + 15}deg;--i:${dir > 0 ? i % 4 : 3 - (i % 4)}"></i>`; }).join('')}</span>`,
  };
}
