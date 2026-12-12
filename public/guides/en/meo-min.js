// How to play Exploding Kittens. The same sections as ../meo-min.js, in English.
import { CARDS, GHOSTS, CATS } from '../../meo-min-cards.js';
import { SEATS } from '../../meo-min-art.js';

// An item may start with {label:tin cat:mun}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const item = (pic, c) => `<li data-pic="${pic}"><b>${c.n}</b>: ${c.d}</li>`;
// Every card of a pack beside its picture. The five cat cards do the same, so they are shown together under the sets.
const list = (p) => `<ul>${Object.entries(CARDS).filter(([k, c]) => c.p === p && !CATS.includes(k)).map(([k, c]) => item('label:' + k, c)).join('')}</ul>`;
const ghosts = () => `<ul>${Object.entries(GHOSTS).map(([k, c]) => item('spook:' + k, c)).join('')}</ul>`;
const CREW = SEATS.map((k) => 'cat:' + k).join(' ');

// Read when shown, not when loaded: the card texts follow the language.
const sections = [
  ['muc-tieu', 'The goal', () => `<p>The cats take turns drawing cards, and a few of those cards are Exploding Kittens. Draw one without a Defuse and you <b>blow up and are out</b>. The last cat left wins.</p>
<p data-pic="${CREW}">For 2 to 10 players. Bots take the empty seats.</p>`],
  ['chuan-bi', 'Setting up', () => ul([
    'Everyone gets 6 random cards and 1 Defuse.',
    'The deck holds one bomb fewer than there are players, so exactly one cat is left at the end.',
    'The deck also holds 2 more Defuses (3 with 7 players or more).',
    'The deck grows with the number of players. Turning on more expansions makes it more varied, not longer: some cards are set aside at random.',
  ])],
  ['mot-luot', 'A turn', () => `<ol>
<li>Play as many cards as you like, or none. Tap a card to read what it does, then press Play or tap the player you are aiming at.</li>
<li>Draw the top card of the deck. If it is not a bomb, keep it and your turn is over.</li>
</ol>
<p>The small box in the middle shows how many bombs are left and the chance that the next card is one. After 75 seconds without a move, a card is drawn for you.</p>`],
  ['rut-phai-min', 'Drawing a bomb', () => `<p data-pic="label:tin label:snip">The fuse burns for 12 seconds. If you have a Defuse (or another rescue card from an expansion), press it, then <b>hide the kitten wherever you like in the deck</b>: on top for the next cat, or at the bottom, far away. Only you know where it is.</p>
<p>Forget to press and Defuse is played for you. With nothing to save you, it goes off at once and your whole hand goes to the discard pile.</p>`],
  ['xi', 'Nope to stop a card', () => `<p>Whenever someone plays, the table has a few seconds (3, 5 or 8, chosen by the host) to play <b>Nope</b> and stop it. A Nope can be Noped too: an odd number of them stops the card, an even number lets it through.</p>
${ul([
  'The clock ends early when nobody can stop the card any more, or when everyone who could has pressed Let it pass. The table never says who holds a Nope.',
  'A card that was stopped is gone; it does not come back to your hand.',
  'These cannot be stopped: bombs, rescue cards while the fuse burns, drawing, putting on a Tower of Power, and ghost cards.',
])}`],
  ['doi-va-bo', 'Pairs, threes and fives', () => `<p>The five cat cards do nothing on their own, but any card can be part of a set, not only cats.</p>
${ul([
  '{label:mun label:mun} <b>Two of a kind</b>: pick a player and steal 1 random card from their hand.',
  '{label:lamp label:lamp label:lamp} <b>Three of a kind</b>: pick a player and name a card. If they have it, they hand it over; if not, you get nothing.',
  '{label:muop label:mun label:tamthe label:xiem label:vang} <b>Five different cards</b>: take back any 1 card from the discard pile.',
])}`],
  ['la-co-ban', 'Basic cards', () => `${list(undefined)}<p>Attacks add up: if you were given 2 turns and attack at once, the next cat takes 4.</p>`],
  ['thung-do', 'Expansion: Imploding Kittens', () => `${list('drum')}<p>With 4 players or more, the Imploding Kitten takes the place of one Exploding Kitten; with fewer, it is added. When it reaches the top face up, the whole table sees it.</p>`],
  ['gan-li', 'Expansion: Streaking Kittens', () => `${list('cool')}<p>Streaking Kitten lies in front of you where everyone can see it. If the deck runs out, every Exploding Kitten being held goes back in.</p>`],
  ['ngo-sau', 'Expansion: Barking Kittens', () => `${list('alley')}<h4>The staring match</h4><p data-pic="move:pounce move:feint move:dodge">Both cats choose a move in secret: <b>Pounce</b> beats Bluff, <b>Bluff</b> beats Sidestep, <b>Sidestep</b> beats Pounce. The same move means another go; after two ties, luck decides. The loser takes 2 turns.</p>`],
  ['chin-mang', 'Expansion: Zombie Kittens', () => `${list('lives')}<h4>Ghosts</h4><p data-pic="cat:ma">After you blow up, you stay at the table and get 1 ghost card. Every time the turn passes your seat you get 1 more, up to 3. Play them while the table is free; only one ghost may act in each turn of the living.</p>
${ghosts()}<p>A cat that is called back picks up 3 random cards from the discard pile, and one bomb that went off returns to the deck.</p>`],
];

export default {
  title: 'Exploding Kittens',
  sections: sections.map(([id, h, text]) => ({ id, h, get html() { return text(); } })),
};
