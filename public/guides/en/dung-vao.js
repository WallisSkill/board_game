// How to play Don't Go In There. Every rule here mirrors public/games/dung-vao.js; update both together.
// Texts of cards and rooms come from the same table the game uses, so they cannot drift apart.
import { KINDS, ROOMS, DECK } from '../../dung-vao-data.js';

const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const cards = (set) => ul(Object.keys(KINDS).filter((k) => KINDS[k].set === set).map((k) => `{curse:${k}} <b>${KINDS[k].n}</b>: ${KINDS[k].d}`));
const rooms = (set) => ul(Object.keys(ROOMS).filter((k) => ROOMS[k].set === set).map((k) => `{haunt:${k}} <b>${ROOMS[k].n}</b>: ${ROOMS[k].d}`));

const sections = [
  {
    id: 'muc-tieu',
    h: 'The aim',
    html: () => `<p>You and your friends are trapped in a haunted house. Every card you pick up is a cursed thing worth 1 to 4 curses. When the cards run out, <b>the fewest curses win</b>.</p>
<p>The right sets let you <b>dispel</b> cards: a dispelled card is turned face down and no longer counts. For 2 to 5 players; bots take empty seats.</p>`,
  },
  {
    id: 'mot-luot',
    h: 'A turn',
    html: () => `<p>There are always 3 rooms on the table with 3 cards each. On your turn you send <b>one friend</b> to an empty space in any room. You may have several friends in one room.</p>
${ul([
'The <b>top</b> space chooses its card first but has no flashlight.',
'Further down there are more <b>flashlights</b>, and you choose later.',
'One friend to a space. Every room has a rule of its own, printed below its name.',
])}`,
  },
  {
    id: 'ma-tinh-day',
    h: 'Three friends: the dead wake up',
    html: () => `<p>When the third friend comes into a room, that room is dealt with at once:</p>
${ul([
'{bone:g bone:v} <b>Roll the dice.</b> Add up the dice printed on the room’s 3 cards: cards worth 1 or 2 have 2 dice, from 3 on they have 1. Every die has three blank sides and three with a ghost.',
'{foe:g foe:v} <b>Take Ghosts.</b> Everybody in the room takes as many Ghosts as were rolled, less the flashlights at their space. With two friends there you take them twice.',
'<b>Take cards.</b> From the top space down, each friend takes one card. Your cards lie face up before you and work at once, except those that say “At the end”.',
'<b>A new room.</b> The room is turned over to its other side and gets 3 new cards. When there are none left it closes. The player to the left of the one who came last goes on.',
])}
<p>Only you see how many Ghosts you have. When something is dispelled, the card with the most points is picked for you.</p>`,
  },
  {
    id: 'het-van',
    h: 'The end',
    html: () => `<p>Once the last card has been taken, the cards that say “At the end” do their work: the Ouija Boards first, then the others all at once, the Eyes last.</p>
${ul([
'Add up the points on your face-up cards.',
'Whoever has the most Ghosts, ties included, adds <b>1 curse for every 2 Ghosts</b>. For everybody else Ghosts cost nothing.',
'The fewest curses win. If tied, fewer Ghosts and Vampires win; if still tied, you share it.',
])}`,
  },
  {
    id: 'bo-bai',
    h: 'The deck of each game',
    html: () => `<p>Every game uses only some kinds of cards, 8 of each. Before dealing, some cards are taken out and nobody knows which.</p>
${ul([2, 3, 4, 5].map((n) => `${n} players: ${DECK[n][0]} kinds, ${DECK[n][1]} cards taken out.`))}
<p>A 2, 3 or 4 with a set says how many cards it needs. A complete set works once; for another time you need another set. If a set loses a card, you can complete it again.</p>`,
  },
  { id: 'bai-nha', h: 'Cards of the House', html: () => cards('base') },
  { id: 'phong-nha', h: 'Rooms of the House', html: () => rooms('base') },
  { id: 'gioi-han', h: 'Limited edition of the House', html: () => cards('le') },
  { id: 'cau-co', h: 'Ouija Board', html: () => cards('ouija') },
  {
    id: 'lau-dai',
    h: 'Dracula’s Castle',
    html: () => `<p>This is the expansion Don’t Go Back There. Play it on its own or mixed with the House. The rules are the same, with <b>Vampires</b> instead of Ghosts.</p>
${cards('back')}`,
  },
  { id: 'phong-lau-dai', h: 'Rooms of the Castle', html: () => rooms('back') },
  { id: 'gioi-han-2', h: 'Limited edition of the Castle', html: () => cards('le2') },
  {
    id: 'tron',
    h: 'Both houses mixed',
    html: () => ul([
      'As many kinds of cards from one as from the other, give or take one. All 18 rooms.',
      'The dice are those printed on the cards, so one roll may bring both Ghosts and Vampires. Each flashlight keeps away one of them; you choose which.',
      'The end costs twice: once for the most Ghosts and once for the most Vampires. Try to keep the two level.',
    ]),
  },
  {
    id: 'meo',
    h: 'Tips',
    html: () => ul([
      'A few Ghosts do no harm. Only whoever has the most suffers.',
      'Cards worth 1 or 2 are cheap but bring more dice. A room full of them is a dangerous one.',
      'Take the bottom space where even the last card suits you: safe, and nothing lost.',
      'Watch the others’ cards: do not leave them the one they need.',
      'Hold a card, a room or a player to read all about it.',
    ]),
  },
];

export default {
  title: 'Don’t Go In There',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
