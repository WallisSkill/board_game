// How to play Dungeon Mayhem. The same sections as ../ham-nguc.js, in English.
import { CHARS } from '../../dungeon-cards.js';

// An item may start with {hero:barb spell:wiz/fb}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const heroes = (set) => `<ul>${CHARS.filter((c) => c.set === set).map((c) => `<li data-pic="hero:${c.id}"><b>${c.name}</b> (${c.kls}): ${c.note}</li>`).join('')}</ul>`;

// Read when shown, not when loaded: the hero notes follow the language.
const sections = [
  ['muc-tieu', 'The goal', () => `<p>One cellar, a handful of troublemakers, and nobody is on your side. Everyone plays a hero with a deck of their own and fights until <b>only one is left standing</b>.</p><p>For 2 to 6 players. Bots take the empty seats.</p>`],
  ['chuan-bi', 'Setting up', () => ul([
    'Everyone picks a hero, and no two players share one. Among friends there is no hurry; once the host is ready they can start at once, and heroes are picked for the others. Ranked matches allow 60 seconds.',
    'Every hero has 10 health, which is also the most they can have, and a deck of 28 cards. Shuffle, then draw 3.',
    'The first player is chosen at random.',
  ])],
  ['mot-luot', 'A turn', () => `<ol>
<li><b>Draw 1 card.</b></li>
<li><b>Play 1 card</b>; you must. Tap a card to read it, then tap it again or press Play this card. If it needs a target, tap a hero or shield with a red glow.</li>
<li>Every <b>lightning bolt</b> on a card lets you play 1 more. You do not have to use them all: press End turn.</li>
</ol>
<p>If playing a card <b>empties your hand</b>, you draw 2 at once. When your deck runs out, your discard pile is shuffled into a new one. After 90 seconds without a move, the game plays for you.</p>`],
  ['ky-hieu', 'The signs', () => ul([
    '{spell:barb/swing} <b>Sword</b>: each one is 1 damage to a player you choose. With "each foe" it hits every opponent, with "everyone" it hits you as well.',
    '{spell:pala/faith} <b>Shield</b>: the card stays in front of you and takes hits for you.',
    '{spell:pala/loh} <b>Heart</b>: each one heals 1, never above 10.',
    '{spell:wiz/kip} <b>Cards</b>: draw that many at once.',
    '{spell:rog/d1} <b>Lightning bolt</b>: play that many more cards this turn.',
    '{spell:wiz/vt} <b>Orange tag</b>: a trick of that hero. Tap the card to read it in full.',
  ])],
  ['khien', 'Shields and damage', () => ul([
    'While you have shields, your health is safe: damage goes into your <b>oldest shield first</b>, spills over to the next one when it breaks, and only then reaches your health.',
    'The number on a shield is the damage it can still take. A broken shield goes to the discard pile.',
    '{spell:mimic/trap} A few shields hit back at whoever breaks them.',
    '{spell:rog/sneak} A card that breaks shields destroys one outright, however thick it is.',
  ])],
  ['ket-thuc', 'Going down and winning', () => ul([
    'At 0 health you are down: your shields and your hand are discarded.',
    'The last one standing wins. If everybody left goes down to the same hit, the game is a draw.',
    'A game lasts 40 rounds at most. After round 40 the highest total of health + shields wins; if that is even, whoever has more health. You are warned with 10 and 5 rounds to go, and in the last one. In a casual room the host can switch this off; in ranked games it is always on.',
  ])],
  ['tuong-goc', 'The original heroes', () => heroes('base')],
  ['tuong-bg', "Battle for Baldur's Gate", () => heroes('bg')],
  ['tuong-mm', 'Monster Madness', () => heroes('mm')],
  ['luat-them', 'Rules to switch on in the lobby', () => ul([
    '<b>Zone of influence</b>: with 5–6 players, a hit on one player only reaches your left and right neighbours. Heroes out of reach are dimmed.',
    '<b>Vengeful ghosts</b>: once you are out you still get turns. Each turn you deal 1 damage to someone, but you can never finish anyone off.',
    '<b>How good the bots are</b>: Easy plays rather wildly, Hard thinks it through and likes to aim at real people.',
  ])],
  ['meo', 'Tips', () => ul([
    'Play the cards with lightning bolts first and the ones without last.',
    'End your turn with at least one shield up, above all when you have the most health at the table.',
    'Save a health swap for when you are nearly down.',
    'Do not spend everything on one opponent: whoever is watching from the side is the one who wins.',
  ])],
];

export default {
  title: 'Dungeon Mayhem',
  sections: sections.map(([id, h, text]) => ({ id, h, get html() { return text(); } })),
};
