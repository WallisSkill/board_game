// How to play the Horse Race. The same sections as ../ca-ngua.js, in English.
import { FIELDS, TRICKS } from '../../ca-ngua-cards.js';

const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const field = (k) => `{field:${k}} <b>${FIELDS[k].n}</b>: ${FIELDS[k].d}`;
const trick = (k) => `{trick:${k}} <b>${TRICKS[k].n}</b>: ${TRICKS[k].d}`;
const before = (when) => Object.keys(TRICKS).filter((k) => TRICKS[k].when === when).map(trick);

const sections = [
  {
    id: 'muc-tieu',
    h: 'Goal',
    html: () => `<p data-pic="horse:0 horse:1 horse:2 horse:3">Everybody has <b>4 horses</b>. Bring them out, run them once round the board and up your own stairs. Whoever first has enough horses on the highest stairs wins.</p>
<p>For 2 to 4 players. Bots take the empty seats. The host decides whether 1, 2 or all 4 horses have to get up.</p>`,
  },
  {
    id: 'mot-luot',
    h: 'A turn',
    html: () => `<p>Press <b>Roll the dice</b>, then the horse you want to move. A single possible move is made for you, and without any you lose the turn.</p>
${ul([
'<b>One die</b>: one horse moves exactly as many squares as you rolled.',
'<b>Two dice</b>: each die is a move of its own. Move two horses, or one horse twice.',
'If you can move you must; there is no passing.',
'After 25 seconds a bot moves for you.',
])}`,
  },
  {
    id: 'ra-quan',
    h: 'Coming out',
    html: () => `${ul([
'{die:6 die:1} <b>One die</b>: a 6 brings a horse out. With “A 1 brings a horse out too”, so does a 1.',
'{die:4 die:4} <b>Two dice</b>: a double brings a horse out. With “A 1 brings a horse out too”, so do a 1 and a 6 together.',
])}
<p>Coming out uses the whole roll, and the horse stands on the square with the arrow. While one of your own is still there, no other can come out.</p>
<p>A roll that brings horses out always gives you <b>one more roll</b>, whether you bring one out or not.</p>`,
  },
  {
    id: 'da-ngua',
    h: 'Kicking and blocking',
    html: () => ul([
      'A square holds one horse. Stop <b>exactly</b> on an opponent’s horse and you kick it home, where it has to start all over.',
      'A horse in the way <b>blocks</b>: nobody gets past, not even its own colour. “Jump over other horses” switches this off.',
      'Coming out kicks whoever stands on that square as well.',
      'With “Roll again after a kick”, every kick gives you one more roll.',
    ]),
  },
  {
    id: 'len-chuong',
    h: 'Up the stairs',
    html: () => `<p>After the lap a horse has to stop <b>exactly at the gate</b>, the round square before stair 1. It can still be kicked there.</p>
${ul([
'From the gate, the number you roll is the stair you go to.',
'On the stairs you need a higher number: from stair 2, a 5 takes you to stair 5.',
'You cannot pass a horse on a stair below the one you want.',
'Nobody can kick you on the stairs.',
])}
<p>Stair 6 is home for good, then stair 5, 4 and 3. When all 4 horses are needed, those four stairs must be taken.</p>
<p>With “Straight up the stairs” there is no need to stop at the gate: the squares left over are stairs, and up there you move by what you roll.</p>`,
  },
  {
    id: 'duong-lang',
    h: 'Expansion: Village Road',
    html: () => `<p>Every quarter of the track has four special squares, which act as soon as a horse stops there:</p>
${ul(['gio', 'co', 'dinh', 'bun'].map(field))}
<p>The whirlwind blows once only, and not at all when the horse that stands there cannot be kicked or the gate would be passed.</p>`,
  },
  {
    id: 'the-muu',
    h: 'Expansion: Trick Cards',
    html: () => `<p>Everybody starts with 1 card and holds up to 3, and only you see yours. <b>One card a turn.</b> Draw another when you stop on this square, or when a horse of yours is kicked:</p>
${ul([field('mua')])}
<h4>Play before you roll</h4>
${ul(before('roll'))}
<h4>Play right after you roll</h4>
${ul(before('move'))}`,
  },
  {
    id: 'dong-doi',
    h: 'Expansion: Partners',
    html: () => ul([
      'Needs exactly 4 players. The two who sit opposite each other are a team.',
      'Horses of one team do not kick each other, but they still block each other.',
      'Whoever has enough horses up may move the partner’s horses on their own turns as well.',
      'The team where both have enough horses up first wins.',
    ]),
  },
  {
    id: 'roi-ban',
    h: 'When somebody leaves',
    html: () => `<p>Their horses leave the board and the others play on. With no opponent left, whoever stays has won.</p>`,
  },
  {
    id: 'meo',
    h: 'Tips',
    html: () => ul([
      'Do not stop within 6 squares in front of an opponent’s horse, least of all late in the lap.',
      'Move off the starting square early, so that the next one can come out.',
      'With two dice the order matters: one horse moving first may clear the way for another.',
      'Going up to stair 1 or 2 too early blocks the horses waiting at the gate.',
    ]),
  },
];

export default {
  title: 'Horse Race',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
