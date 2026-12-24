// How to play Tycoon Road. The same sections as ../ty-phu.js, in English.
import { SQUARES, MAPS, REGIONS, EVENTS, ROLES, GOALS, GOAL, LEVELS, SHARES, LOT, TAX, TRAINS, rent, money } from '../../ty-phu-data.js';
import { CASH, WAGE, FINE, FLIGHT, TOLL, POT, PASSES } from '../../games/ty-phu.js';

const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;
const regionsOf = (M) => ul(M.regions.map((k) => `{region:${k}} <b>${REGIONS[k].n}</b>: ${M.in(k).map((s) => `${M.squares[s].n} ${M.squares[s].p}`).join(', ')}`));
const SMALL = MAPS.small, BIG = MAPS.big, big = (k) => `${BIG.squares.findIndex((q) => q.k === k || q.pic === k)}/big`;
const base = (s, lv) => rent({ own: { [s]: { o: 0, lv } }, ps: [{}] }, s);

const sections = [
  {
    id: 'muc-tieu',
    h: 'Goal',
    html: () => `<p>Travel round Vietnam from the northern hills to Saigon, buy land, build on it and take rent from whoever stops there. <b>When the chosen number of rounds is over, whoever is worth most wins.</b> With “To the end” you play until one is left; after ${SMALL.late} rounds, rents rise by 10% every round.</p>
<p>What you are worth: your money, the price of your land (half for pawned land) and what you have spent on building.</p>
<p>For 2 to 6 players, and up to 10 on the <b>large board</b> (it has a section of its own below). Bots take the empty seats. Everybody starts with ${money(CASH)}; those who go later get a little more.</p>`,
  },
  {
    id: 'mot-luot',
    h: 'A turn',
    html: () => ul([
      'Before you roll you may build, sell buildings, pawn or redeem land, and offer a trade.',
      'Roll two dice, move clockwise and do what the square says.',
      `Passing or stopping at Home pays ${money(WAGE)}.`,
      'A double gives another roll. Three doubles in a row send you to Jail.',
      'After 45 seconds a bot rolls for you.',
    ]),
  },
  {
    id: 'mua-dat',
    h: 'Buying and auctions',
    html: () => `<p>Stop on land nobody owns and you may buy it for the price on the square. If you do not, the whole table <b>bids</b> for it, starting at half the price. Every bid adds 7 seconds, and the highest one gets it. Whoever declined may bid as well.</p>
<p>Seven regions, cheap in the northern hills and dearer all the way to the two big cities:</p>
${regionsOf(SMALL)}`,
  },
  {
    id: 'tien-thue',
    h: 'Rent and building',
    html: () => `<p>Stop on somebody else’s land and you pay rent. Land can be built up in four steps, each for half the price of the land. Hue, for example, costs ${money(SQUARES[13].p)}:</p>
${ul(LEVELS.slice(0, SMALL.top + 1).map((n, lv) => `<b>${n}</b>: rent ${money(base(13, lv))}`))}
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
      `{square:0} <b>Home</b>: where everybody starts; passing it pays ${money(WAGE)}.`,
      `{square:8} <b>Jail</b>: stop here and you are held. Before you roll, pay ${money(FINE)} or use a Bail Letter to get out. Otherwise only a double frees you; if the third roll fails too, you pay and move on.`,
      '{square:16} <b>Festival</b>: choose one of your own lands; its rent is doubled until there is a festival somewhere else.',
      `{square:24} <b>Airport</b>: pay ${money(FLIGHT)} to fly to any square. Flying past Home still pays your wages.`,
      `{square:10} <b>Toll Gate</b>: pay ${money(TOLL)} into the lottery pot.`,
      `{square:22} <b>Lottery</b>: take the whole pot. It never holds less than ${money(POT)}, and every fine and fee of the table goes in.`,
      '{square:3} <b>Roadside Story</b>: draw a story and do what it says.',
    ]),
  },
  {
    id: 'chuyen-doc-duong',
    h: 'Roadside Stories',
    html: () => ul(Object.keys(EVENTS).filter((k) => !EVENTS[k].big).map((k) => `<b>${EVENTS[k].n}</b>: ${EVENTS[k].d}`)),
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
    id: 'ban-lon',
    h: 'The large board: 48 squares, up to 10 players',
    html: () => `<p>The host chooses the <b>Large board</b> among the rules. Everything above still holds, and there is more. Everybody starts with ${money(BIG.cash)} and gets ${money(BIG.wage)} for passing Home. Played “To the end”, rents start to climb after ${BIG.late} rounds.</p>
${regionsOf(BIG)}
${ul([
`{square:${big('rail')}} <b>Stations</b>, ${money(220)} each: with 1, 2, 3 or 4 of them the rent is ${TRAINS.slice(1).join(', ')} million. Stop at your own and you may ride straight on to another of yours.`,
`{square:${big('dien-gio')}} <b>Wind Farm</b> and <b>Waterworks</b>, ${money(180)} each: the rent is the dice times 10, times 24 with both.`,
'<b>Skyscraper</b>: a fifth building step, only with the whole region.',
'Four markets: with all of them the rent is the dice times 44.',
`{square:${big('tax')}} <b>Land Tax</b>: pay ${money(TAX.flat)} or a tenth of your cash into the lottery pot, as you like.`,
`<b>Free stays</b>: in a trade each side may give up to ${PASSES} of them. Whoever holds one stops on the giver’s land without paying, once for each.`,
])}
<p>The host can switch these three off:</p>
${ul([
'<b>The third die</b>: two faces show the Coach, one is blank, and three move you 1, 2 or 3 squares more. With the Coach, once the square you stopped on is dealt with, it takes you on to the next land nobody owns. When everything is sold it stays where it is. Only the two white dice count for doubles.',
`{square:${big('stock')}} <b>Stock Exchange</b>: pass it or stop there and you may buy up to ${LOT} shares of one region. Every region has ${SHARES}. Whenever rent is paid there, each share gets a tenth of it, off what the owner receives. Shares count as wealth; giving one back brings half its price.`,
'<b>Housing shortage</b>: the whole table has 14 building steps, and 5 more for every player. How many are left is shown in the middle of the board. When they run out, wait until somebody sells.',
])}
<p>There is one more Roadside Story, <b>${EVENTS.tau.n}</b>: ${EVENTS.tau.d} And there are two more Professions:</p>
${ul(Object.keys(ROLES).filter((k) => ROLES[k].big).map((k) => `{trade:${k}} <b>${ROLES[k].n}</b>: ${ROLES[k].d}`))}`,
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
${ul(Object.keys(ROLES).filter((k) => !ROLES[k].big).map((k) => `{trade:${k}} <b>${ROLES[k].n}</b>: ${ROLES[k].d}`))}`,
  },
  {
    id: 'nhiem-vu-mat',
    h: 'Expansion: Secret Goals',
    html: () => `<p>Everybody keeps one goal secret. Reach it and you get <b>${money(GOAL)}</b>, the table learns what it was, and you get a new one.</p>
${ul(Object.keys(GOALS).map((k) => `<b>${GOALS[k].n}</b>: ${GOALS[k].d}${GOALS[k].map === 'big' ? ' (Large board)' : ''}`))}`,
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
