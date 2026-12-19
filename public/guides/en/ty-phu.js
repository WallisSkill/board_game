// How to play Tycoon Road. The same sections as ../ty-phu.js, in English.
import { SQUARES, REGIONS, EVENTS, ROLES, GOALS, GOAL, LEVELS, inRegion, rent } from '../../ty-phu-data.js';
import { CASH, WAGE, FINE, FLIGHT, TOLL, POT } from '../../games/ty-phu.js';

const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const base = (s, lv) => rent({ own: { [s]: { o: 0, lv } }, ps: [{}] }, s);

const sections = [
  {
    id: 'muc-tieu',
    h: 'Goal',
    html: () => `<p>Travel round Vietnam from the northern hills to Saigon, buy land, build on it and take rent from whoever stops there. <b>When the chosen number of rounds is over, whoever is worth most wins.</b> With “To the end” you play until one is left; from round 31 on, rents rise by 10% every round.</p>
<p>What you are worth: your money, the price of your land (half for pawned land) and what you have spent on building.</p>
<p>For 2 to 6 players. Bots take the empty seats. Everybody starts with ${CASH} million; those who go later get a little more.</p>`,
  },
  {
    id: 'mot-luot',
    h: 'A turn',
    html: () => ul([
      'Before you roll you may build, sell buildings, pawn or redeem land, and offer a trade.',
      'Roll two dice, move clockwise and do what the square says.',
      `Passing or stopping at Home pays ${WAGE} million.`,
      'A double gives another roll. Three doubles in a row send you to Jail.',
      'After 45 seconds a bot rolls for you.',
    ]),
  },
  {
    id: 'mua-dat',
    h: 'Buying and auctions',
    html: () => `<p>Stop on land nobody owns and you may buy it for the price on the square. If you do not, the whole table <b>bids</b> for it, starting at half the price. Every bid adds 7 seconds, and the highest one gets it. Whoever declined may bid as well.</p>
<p>Seven regions, cheap in the northern hills and dearer all the way to the two big cities:</p>
${ul(REGIONS.map((r, k) => `{region:${k}} <b>${r.n}</b>: ${inRegion(k).map((s) => `${SQUARES[s].n} ${SQUARES[s].p}`).join(', ')}`))}`,
  },
  {
    id: 'tien-thue',
    h: 'Rent and building',
    html: () => `<p>Stop on somebody else’s land and you pay rent. Land can be built up in four steps, each for half the price of the land. Hue, for example, costs ${SQUARES[13].p} million:</p>
${ul(LEVELS.map((n, lv) => `<b>${n}</b>: rent ${base(13, lv)} million`))}
${ul([
'You can build without owning the whole region. One step a round on each piece of land.',
'With a <b>whole region</b> all its rents are doubled, and only then can you build a Resort.',
'{square:5} Nothing is built on markets. Their rent is the dice times 6, times 14 with 2 markets, times 28 with 3.',
])}`,
  },
  {
    id: 'o-dac-biet',
    h: 'Special squares',
    html: () => ul([
      `{square:0} <b>Home</b>: where everybody starts; passing it pays ${WAGE} million.`,
      `{square:8} <b>Jail</b>: stop here and you are held. Before you roll, pay ${FINE} million or use a Bail Letter to get out. Otherwise only a double frees you; if the third roll fails too, you pay and move on.`,
      '{square:16} <b>Festival</b>: choose one of your own lands; its rent is doubled until there is a festival somewhere else.',
      `{square:24} <b>Airport</b>: pay ${FLIGHT} million to fly to any square. Flying past Home still pays your wages.`,
      `{square:10} <b>Toll Gate</b>: pay ${TOLL} million into the lottery pot.`,
      `{square:22} <b>Lottery</b>: take the whole pot. It never holds less than ${POT} million, and every fine and fee of the table goes in.`,
      '{square:3} <b>Roadside Story</b>: draw a story and do what it says.',
    ]),
  },
  {
    id: 'chuyen-doc-duong',
    h: 'Roadside Stories',
    html: () => ul(Object.keys(EVENTS).map((k) => `<b>${EVENTS[k].n}</b>: ${EVENTS[k].d}`)),
  },
  {
    id: 'thieu-tien',
    h: 'Pawning, debts and going broke',
    html: () => ul([
      '<b>Selling buildings</b>: every step brings back half of what it cost.',
      '<b>Pawning land</b>: land without buildings brings half its price. Pawned land takes no rent. To redeem it you pay a fifth more.',
      'If you cannot pay, you have to sell buildings or pawn land until you can. “Sell for me” does it for you, starting with what matters least.',
      'If even that is not enough you are <b>broke</b>: everything you have goes to whom you owe. If that is the lottery pot, your land is free again.',
    ]),
  },
  {
    id: 'trao-doi',
    h: 'Trading',
    html: () => `<p>On your turn press <b>Trade</b>, choose a player, and the land and money each side gives. The other player has 30 seconds to answer. Two offers a turn. Land with buildings on it has to be cleared first.</p>
<p>Bots can count as well: they agree only when it pays, and ask for more when the land completes your region.</p>`,
  },
  {
    id: 'ban-tin',
    h: 'Expansion: The News',
    html: () => `<p>At the start of every round one region is in the news. A green arrow: rents there are <b>up by half</b>. A red arrow: rents there are <b>down by half</b>. It holds for that round only.</p>`,
  },
  {
    id: 'nghe-nghiep',
    h: 'Expansion: Professions',
    html: () => `<p>Everybody is dealt a different profession, and all of them are known to the table.</p>
${ul(Object.keys(ROLES).map((k) => `{trade:${k}} <b>${ROLES[k].n}</b>: ${ROLES[k].d}`))}`,
  },
  {
    id: 'nhiem-vu-mat',
    h: 'Expansion: Secret Goals',
    html: () => `<p>Everybody keeps one goal secret. Reach it and you get <b>${GOAL} million</b>, the table learns what it was, and you get a new one.</p>
${ul(Object.keys(GOALS).map((k) => `<b>${GOALS[k].n}</b>: ${GOALS[k].d}`))}`,
  },
  {
    id: 'roi-ban',
    h: 'When somebody leaves',
    html: () => `<p>Their land is free again and the others play on. If only one is left, that player wins.</p>`,
  },
  {
    id: 'meo',
    h: 'Tips',
    html: () => ul([
      'The Guesthouse is the step that pays best: its rent leaps up from the Tea Stall’s.',
      'Keep some money back before you enter a stretch full of other people’s buildings.',
      'Declining and then bidding can be cheaper when the whole table is short of money.',
      'Near the end land and buildings count as wealth, so do not be shy to buy.',
    ]),
  },
];

export default {
  title: 'Tycoon Road',
  sections: sections.map(({ id, h, html }) => ({ id, h, get html() { return html(); } })),
};
