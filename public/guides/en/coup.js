// How to play Coup. The same sections as ../coup.js, in English.
import { ROLES, ACTS } from '../../coup-cards.js';

// An item may start with {court:duke side:0}: the pictures to show beside it (see guide.js).
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const role = (k) => `{court:${k}} <b>${ROLES[k].n}</b>: ${ROLES[k].d}`;
const act = (a) => `<b>${ACTS[a].n}</b>: ${ACTS[a].d}`;

// Read when shown, not when loaded: the texts follow the language.
const sections = [
  {
    id: 'muc-tieu',
    h: 'The aim',
    html: () => `<p>Everyone holds <b>2 cards face down</b>: their influence at court. Lose one and you turn it face up; lose both and you are <b>out</b>. The last player with a card wins.</p>
<p>For 2 to 10 players. Bots take the empty seats.</p>`,
  },
  {
    id: 'chuan-bi',
    h: 'Setting up',
    html: () => ul([
      'Everyone gets 2 cards and 2 coins. With two players, whoever goes first starts with 1 coin.',
      'There are 5 characters, with 3 cards each (4 with 7 or 8 players, 5 with 9 or 10).',
      'The rest of the cards form a face-down deck in the middle, called the Court.',
    ]),
  },
  {
    id: 'mot-luot',
    h: 'A turn',
    html: () => `<p>On your turn you take exactly <b>one</b> action. Anybody can do these three, without claiming a character:</p>
${ul([act('income'), act('aid'), act('coup')])}
<p>The other actions belong to a character. You may claim to be that character <b>whether you have the card or not</b>. A small tag on the button says “true” or “a lie”, for your eyes only.</p>
<p>After 60 seconds Income is taken for you. With 10 coins or more it will be a Coup.</p>`,
  },
  {
    id: 'nhan-vat',
    h: 'The five characters',
    html: () => ul(['duke', 'assassin', 'captain', 'ambassador', 'contessa'].map(role)),
  },
  {
    id: 'challenge',
    h: 'Challenge: call the bluff',
    html: () => `<p>Whenever somebody claims a character, anybody may press <b>Challenge</b>, even if it is none of their business.</p>
${ul([
'They <b>do not have</b> the card: they lose a card, the action is off, and any coins paid for it come back.',
'They <b>do have</b> it: you lose a card. The card they proved goes back into the Court, which is shuffled, and they draw another. The action goes on.',
'If several players have doubts, the first to press counts.',
])}
<p>The table has 5, 8 or 12 seconds to answer, as the host chooses. Once everybody has pressed something the game moves on. Silence is a pass.</p>`,
  },
  {
    id: 'block',
    h: 'Block: stop an action',
    html: () => `<p>Some actions can be blocked, by claiming to be a character who stops them:</p>
${ul([
'{court:duke} <b>Foreign Aid</b>: anybody may block it, with a Duke.',
'{court:contessa} <b>Assassinate</b>: only the target may block it, with a Contessa. The 3 coins are gone all the same.',
'{court:captain court:ambassador} <b>Steal</b>: only the target may block it, with a Captain or an Ambassador.',
])}
<p>A block is a claim too, so it may be a lie, and anybody may Challenge it. When one player wants to Challenge and another to Block, the Challenge comes first.</p>`,
  },
  {
    id: 'mat-hai-la',
    h: 'Losing two cards in one turn',
    html: () => `<p>Take care when somebody comes to Assassinate you:</p>
${ul([
'You Challenge and they really are the Assassin: one card for the wrong Challenge, one more for the Assassination.',
'You pretend to be the Contessa and get caught: one card for the lie, one more for the Assassination.',
])}`,
  },
  {
    id: 'reformation',
    h: 'Reformation: two sides',
    html: () => `<p data-pic="side:0 side:1">Everyone is a <b>Loyalist</b> or a <b>Reformist</b>, in turn round the table. Best with 5 players or more.</p>
${ul([
'You may not Coup, Assassinate, Steal from or Examine your own side, nor block their Foreign Aid. You may still Challenge them.',
'Once everybody left is on the same side, that is over: anyone is fair game. There is still only one winner.',
act('conv'),
act('emb') + ' Anybody may Challenge it. If you have no Duke, the challenger loses a card and you get a new hand. If you do have one, you lose a card and the coins stay where they are.',
])}`,
  },
  {
    id: 'inquisitor',
    h: 'The Inquisitor',
    html: () => ul([role('inquisitor'), 'With this option on, Inquisitors replace all Ambassadors.', 'When you are Examined, you choose which card to show. The table only learns whether it was replaced.']),
  },
  {
    id: 'meo',
    h: 'Tips',
    html: () => ul([
      'The small round signs beside a name are the characters that player has claimed. Somebody with too many of them must have lied.',
      'Count the cards face up: with all three Dukes showing, anybody who claims the Duke can be Challenged safely.',
      'Tell the truth the first few times. When you need a lie, people will believe it.',
      'Do not let anyone save up 7 coins: Steal from them, or Assassinate them first.',
    ]),
  },
];

export default {
  title: 'Coup',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
