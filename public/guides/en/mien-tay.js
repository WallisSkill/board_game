// English guide for Bụi Đỏ: the same sections as ../mien-tay.js. Change both together (test/i18n.mjs compares them).
const seats = [
  ['You', 50, 88, ''],
  ['1', 14, 66, 'A'],
  ['2', 14, 26, 'B'],
  ['3', 50, 8, 'C'],
  ['2', 86, 26, 'D'],
  ['1', 86, 66, 'E'],
];
const diagram = `<svg viewBox="0 0 100 100" width="260" height="260" role="img" aria-label="Six players around a table. The two next to you are at distance 1, the next two at distance 2, and the one across from you at distance 3." style="display:block;margin:12px auto;max-width:100%">
<ellipse cx="50" cy="48" rx="34" ry="32" fill="#7a3420" stroke="#4a2412" stroke-width="3"/>
${seats.map(([d, x, y, n]) => `<circle cx="${x}" cy="${y}" r="9" fill="${n ? '#3a140e' : '#ffd166'}" stroke="#f6ead0" stroke-width="1.5"/><text x="${x}" y="${y + 1.5}" text-anchor="middle" font-size="${n ? 7 : 5.5}" font-weight="700" fill="${n ? '#ffd166' : '#3a140e'}">${d}</text>${n ? `<text x="${x}" y="${y + 15}" text-anchor="middle" font-size="5" fill="#f6ead0">${n}</text>` : ''}`).join('')}
</svg>`;

// An item may start with {kind:id …}: the pictures guide.js draws beside it.
const ul = (items) => `<ul>${items.map((x) => x.replace(/^(?:\{([^}]*)\} )?(.*)$/s, (_, p, y) => (p ? `<li data-pic="${p}">${y}</li>` : `<li>${y}</li>`))).join('')}</ul>`;

export default {
  title: 'Red Dust',
  sections: [
    {
      id: 'muc-tieu',
      h: 'The aim and the roles',
      html: `<p>Red Dust is a gunfight in the old West with hidden roles, for 3 to 8 players. Everyone gets a secret role; only the <b>Marshal</b> is known to all. When a player goes down, their role is turned up.</p>
${ul([
  '{role:sheriff} <b>Marshal</b>: known to everyone, has 1 extra health and goes first. Wins with the law when every Bandit and every Turncoat is gone.',
  '{role:deputy} <b>Ranger</b>: protects the Marshal and wins with the law (even if the Ranger is already down).',
  '{role:outlaw} <b>Bandit</b>: wins when the Marshal goes down (even if the Bandit is already down), unless the only player left alive is a Turncoat.',
  '{role:traitor} <b>Turncoat</b>: wins only if the Marshal is down and the Turncoat is the only one left alive. That means clearing the whole table, with the Marshal last.',
])}
<p>Roles by number of players:</p>
${ul([
  '3 players: the Marshal, 1 Bandit, 1 Turncoat.',
  '4 players: the Marshal, 1 Turncoat, 2 Bandits.',
  '5 players: the Marshal, 1 Ranger, 1 Turncoat, 2 Bandits.',
  '6 players: the Marshal, 1 Ranger, 1 Turncoat, 3 Bandits.',
  '7 players: the Marshal, 2 Rangers, 1 Turncoat, 3 Bandits.',
  '8 players: the Marshal, 2 Rangers, 2 Turncoats, 3 Bandits.',
])}`,
    },
    {
      id: 'chuan-bi',
      h: 'Setting up',
      html: `${ul([
  'The host picks the number of seats (3 to 8). Bots take the seats nobody fills. If more people are in the room than seats were picked, everyone still gets one.',
  'Seats, roles and characters are dealt at random. A character has 3 or 4 health and one skill.',
  'Everyone draws as many cards as their full health (the Marshal has 1 extra health, so draws 1 more).',
  'In the lobby the host can switch four expansions on or off: Sand &amp; Wind, Pure Gold, New Guns in Town and Contraband.',
  'The Marshal goes first, then play goes clockwise.',
])}`,
    },
    {
      id: 'khoang-cach',
      h: 'Distance and range',
      html: `<p>The <b>distance</b> to another player is the smallest number of seats to reach them, whichever way round is shorter, counting only players who are still alive. Seats of players who are down are skipped, so distances shrink.</p>
${diagram}
<p>With 6 players: A and E sit next to you (distance 1), B and D are at distance 2, and C, across the table, is at distance 3.</p>
${ul([
  '<b>Black Horse</b> in front of a player: they are 1 further away from everyone.',
  '<b>Field Glass</b> in front of you: everyone is 1 closer to you.',
  'A distance is never less than 1.',
  'Your <b>range</b> is 1 without a gun; guns have a range of 1 to 5. You can only play a Gunshot on a player whose distance is no greater than your range.',
  'Knife Throw and Pickpocket only work at distance 1. Face-off, Mischief, Iron Bars, Beast Trap and Barter reach anyone.',
])}
<p>Each seat on the table shows how far it is from you ("2 away"). When you pick a card that needs a target, the seats you can aim at glow orange.</p>`,
    },
    {
      id: 'mot-luot',
      h: 'A turn',
      html: `<ol>
<li><b>Start of the turn</b>, in this order: a new event (only with Sand &amp; Wind, on the Marshal's turn from round 2); Rattlesnakes if that event is on; the Powder Keg; the Beast Trap; Iron Bars; Sister Grace's skill. See Luck checks.</li>
<li><b>Draw 2 cards</b> (events and skills can make it more). With Pure Gold you also earn 1 gold.</li>
<li><b>Play cards</b>, as many as you like, in any order. There is one limit: <b>only 1 Gunshot per turn</b> (the Rapid Flintlock, the County Fair event, Little Dash and the Spurs loosen it). Dive Aside and Take Cover are only for when you are attacked.</li>
<li><b>End of the turn</b>: press "End turn". If you hold more cards than your current health, you must discard down to it.</li>
</ol>
<p><b>Gear</b> (green or brown edge) stays in front of you until someone takes it or breaks it. Nobody can have two of the same. You can only have one gun: putting down a new one discards the old one. Iron Bars and Beast Traps go in front of someone else; the Powder Keg goes in front of you.</p>
<p>When the draw pile runs out, the discard pile is shuffled into a new one.</p>`,
    },
    {
      id: 'phan-ung',
      h: 'When you are attacked',
      html: `<p>When someone targets you, a box opens just above your cards so you can choose what to do. If no card of yours can help, the game counts it as a hit and you do not have to press anything.</p>
${ul([
  '<b>Gunshot, Knife Throw</b>: play Dive Aside to dodge, or lose 1 health. If you have a Water Barrel, a luck check comes first: ♥ counts as one dodge.',
  '<b>Hail of Lead</b>: one after the other, everyone else must play Dive Aside (or Take Cover) or lose 1 health. Water Barrels still help.',
  '<b>Ambush</b>: one after the other, everyone else must discard a Gunshot (or Take Cover) or lose 1 health.',
  '<b>Face-off</b>: the player who was called out discards a Gunshot first, then the one who called, and so on in turn. Whoever cannot (or gives in) loses 1 health. Take Cover ends the Face-off and nobody gets hurt.',
  'Sometimes it takes <b>2 Dive Asides</b> to dodge one Gunshot (Silver Bullets, Red Dusk). A ♥ from the Water Barrel counts as one. If you do not have enough, the shot hits and you lose no Dive Aside.',
  '<b>Going down</b>: when your health drops to 0 or below, you may drink a Mug of Ale (or Strong Spirits) right then, even out of turn, until you are back at 1 or more. You can only drink if the cards in your hand are enough to save you. Drinks do nothing when only 2 players are left, or during the Scorching Sun event.',
])}
<p>While the game waits for someone to respond, their seat has a dashed blue edge and the status line says "Waiting for …".</p>`,
    },
    {
      id: 'rut-kiem-tra',
      h: 'Luck checks',
      html: `<p>For a luck check, the top card of the draw pile is turned over onto the discard pile and its suit is read. Every card shows a suit (♥ ♦ ♣ ♠) and a number in its top left corner.</p>
${ul([
  '<b>Iron Bars</b>: the jailed player makes a luck check at the start of their turn. On ♥ they walk free and play as usual; on any other suit they lose the whole turn. Either way the Iron Bars are then discarded. The Marshal cannot be jailed.',
  '<b>Powder Keg</b>: the player who has it makes a luck check at the start of their turn. On ♠ 2 to 9 it goes off: 3 health lost, and the keg is discarded. Otherwise it moves on clockwise to the next living player.',
  '<b>Water Barrel</b>: each time you are hit by a Gunshot, Knife Throw or Hail of Lead, make a luck check; ♥ counts as one dodge.',
  '<b>Beast Trap</b> (Contraband): luck check at the start of the turn; ♣ costs 1 health. The trap is then discarded.',
  '<b>Rattlesnakes</b> (event): luck check at the start of the turn; ♠ costs 1 health.',
  '<b>Blood Moon</b> (event): every luck check counts as ♥.',
])}`,
    },
    {
      id: 'ha-nguoi',
      h: 'Taking players down',
      html: `${ul([
  'A player who goes down shows their role. All their cards, in hand and on the table, are discarded; items bought in the store go back to it.',
  'Take down a <b>Bandit</b> and you draw 3 cards as a reward.',
  '<b>If the Marshal takes down a Ranger</b>, the Marshal discards every card they have, in hand and on the table.',
  'More rewards: the Wanted Posters event gives 2 extra cards, Farmer Hal heals 1, and Pure Gold gives 2 gold.',
  'Nobody gets the credit for damage from the Powder Keg, a Beast Trap or Rattlesnakes.',
  'The game checks for a winner the moment someone goes down. If it is over, no rewards are given.',
])}`,
    },
    {
      id: 'la-bai',
      h: 'All the cards',
      html: `<p>The basic deck has 79 cards. Edge colours: red for attacks, blue for defence, orange for healing, purple for actions, green for gear and brown for guns.</p>
${ul([
  '{card:shot} <b>Gunshot</b> (24 cards): shoot someone within range; they must Dive Aside or lose 1 health. Once per turn.',
  '{card:dodge} <b>Dive Aside</b> (12): only against a Gunshot, a Knife Throw or a Hail of Lead.',
  '{card:beer} <b>Mug of Ale</b> (6): heal 1. Only playable when you are hurt. Works as you go down. Useless when only 2 players are left.',
  '{card:saloon} <b>Drinks on the House</b> (1): everyone still alive heals 1. Playable when at least one player is hurt.',
  '{card:store} <b>Market Day</b> (2): turn up one card per living player. Starting with you and going clockwise, each takes 1.',
  '{card:duel} <b>Face-off</b> (3): call out anyone (see When you are attacked).',
  '{card:volley} <b>Hail of Lead</b> (1): shoots everyone else; whoever does not dodge loses 1 health.',
  '{card:ambush} <b>Ambush</b> (2): everyone else must discard a Gunshot or lose 1 health.',
  '{card:steal} <b>Pickpocket</b> (4): take 1 card from a player at distance 1: a random one from their hand, or one you choose in front of them.',
  '{card:sabot} <b>Mischief</b> (4): like Pickpocket, but on anyone, and the card is discarded instead of going to you.',
  '{card:mail card:coach} <b>Parcel</b> (2): draw 2 cards. <b>Mail Cart</b> (1): draw 3 cards.',
  '{card:jail} <b>Iron Bars</b> (3): put them in front of someone else (not the Marshal).',
  '{card:dyn} <b>Powder Keg</b> (1): put it in front of you; it moves around the table until it goes off.',
  '{card:barrel card:scope card:horse} <b>Water Barrel</b> (2), <b>Field Glass</b> (1), <b>Black Horse</b> (2): gear for yourself (see the sections above).',
  '{card:w1 card:w2 card:w3 card:w4 card:w5} <b>Guns</b>: Rapid Flintlock (2 cards, range 1, any number of Gunshots), Silver Revolver (3 cards, range 2), Short Rifle (range 3), Hunting Gun (range 4), Long Rifle (range 5).',
])}`,
    },
    {
      id: 'nhan-vat',
      h: 'Characters',
      html: `<p>Characters have 4 health unless it says 3. Hold or point at a character's name on the table to read their skill.</p>
${ul([
  '{char:ba-rau} <b>Old Whiskers</b>: if you have no gun when you draw at the start of your turn, draw 1 extra card.',
  '{char:co-sao} <b>Miss Starling</b>: each time you dodge a Gunshot, Knife Throw or Hail of Lead (with Dive Aside or a Water Barrel), draw 1 card.',
  '{char:lao-tho} <b>Mule Man</b>: at the end of your turn you may keep as many cards as your full health, not your current health.',
  '{char:bay-tia} <b>Seven Sights</b>: Water Barrels do not stop your Gunshots.',
  '{char:sau-bac} <b>Silver Six</b>: if the card from your luck check really is a ♦, take it into your hand (the check still counts as usual).',
  '{char:tam-thuoc} <b>Doc Eight</b> (3 health): Mug of Ale and Strong Spirits heal you for 1 more.',
  '{char:chin-bai} <b>Nine-Card Nan</b>: once per turn, discard any card to draw 1 (the button "Skill: discard 1, draw 1").',
  '{char:mat-ung} <b>Falcon Eye</b>: you can Pickpocket anyone, at any distance.',
  '{char:ut-gan} <b>Young Grit</b>: in a Face-off or an Ambush you may discard Dive Aside instead of a Gunshot.',
  '{char:bon-thep} <b>Iron Four</b> (3 health): Hail of Lead and Ambush do nothing to you.',
  '{char:tu-nhan} <b>Easy Amos</b>: if you played no card this turn, heal 1 at the end of it (selling, buying and using skills do not count as playing).',
  '{char:hong-quan} <b>Mama Rose</b>: whenever anyone drinks a Mug of Ale or Strong Spirits (you included), draw 1 card.',
  '{char:thay-dong} <b>The Mystic</b>: the Powder Keg never goes off in front of you and always moves on; you escape Iron Bars on ♥ or ♦.',
  '{char:chi-dao} <b>Lady Blade</b>: your Gunshot deals 2 damage if it hits a player with no cards in hand.',
  '{char:hai-lua} <b>Farmer Hal</b>: each time you take someone down, heal 1.',
  '{char:be-le} <b>Little Dash</b> (3 health): you may fire 2 Gunshots per turn.',
])}
<p>The expansion New Guns in Town adds 8 more:</p>
${ul([
  '{char:ong-mo} <b>Old Digger</b>: use Dive Aside as a Mug of Ale (heal 1), on your turn or as you go down. It does not make Mama Rose draw.',
  '{char:co-dan} <b>Miss Fiddle</b> (3 health): each time another player goes down, heal 1.',
  '{char:lao-san} <b>Old Trapper</b>: each time your Gunshot or Knife Throw is dodged (Water Barrels included), draw 1 card.',
  '{char:chu-tiem} <b>The Shopkeeper</b>: if the first 2 cards you draw at the start of your turn share a suit, draw 1 more.',
  '{char:ke-la} <b>The Stranger</b>: nobody can use Pickpocket, Mischief or Barter on you.',
  '{char:ba-goa} <b>The Widow in Black</b>: anyone who hurts you with a Gunshot discards a random card from their hand.',
  '{char:cuoi-khay} <b>Smirk</b>: each time your Gunshot hurts someone, draw 1 card.',
  '{char:so-hien} <b>Sister Grace</b>: at the start of your turn, if you are hurt, make a luck check; ♥ heals 1.',
])}`,
    },
    {
      id: 'ban-mo-rong',
      h: 'Expansions',
      html: `<h3>Sand &amp; Wind: events</h3>
<p>The event deck is 9 cards picked at random from the first 12 below, with Red Dusk always at the bottom. From round 2, a card is turned up each time the Marshal's turn comes. It affects everyone until the next one is turned up. Red Dusk stays until the game ends.</p>
${ul([
  '{event:calm} <b>Calm Skies</b>: nothing special.',
  '{event:heat} <b>Scorching Sun</b>: Mug of Ale and Strong Spirits have no effect, not even as you go down.',
  '{event:rain} <b>First Rain</b>: draw 1 extra card at the start of the turn.',
  '{event:dust} <b>Sandstorm</b>: every distance is 1.',
  '{event:fest} <b>County Fair</b>: no limit on Gunshots per turn.',
  '{event:moon} <b>Blood Moon</b>: every luck check counts as ♥.',
  '{event:sunday} <b>Day of Rest</b>: nobody may play Gunshot or Face-off.',
  '{event:rail} <b>New Railway</b>: Black Horse, Field Glass, Gun Sight and Snakeskin Boots do nothing.',
  '{event:snake} <b>Rattlesnakes</b>: luck check at the start of the turn; ♠ costs 1 health.',
  '{event:brew} <b>Moonshine</b>: Mug of Ale and Strong Spirits heal 1 more.',
  '{event:drought} <b>Drought</b>: keep at most 3 cards at the end of the turn.',
  '{event:bounty} <b>Wanted Posters</b>: whoever takes someone down draws 2 extra cards.',
  '{event:dusk} <b>Red Dusk</b> (the last card): it takes 2 Dive Asides to dodge a Gunshot.',
])}
<h3>Pure Gold: gold and a store</h3>
${ul([
  'Everyone starts with 1 gold and earns 1 more each time they draw at the start of a turn. Take someone down for 2 more.',
  'Once per turn, on your own turn, you can sell a card from your hand for 1 gold.',
  'The store always shows 3 items. On your turn, buy as many as you can pay for; each one is replaced at once.',
  '{item:whistle item:tonic item:map item:bullet} Used right away: <b>Train Whistle</b> (1 gold, draw 1 card), <b>Tonic</b> (2 gold, heal 1), <b>Treasure Map</b> (2 gold, draw 2 cards), <b>Silver Bullets</b> (2 gold, this turn each of your Gunshots takes 1 more Dive Aside to dodge).',
  '{item:spurs item:charm item:lens item:boots item:vest} Stays in front of you (never two of the same): <b>Spurs</b> (3 gold, 1 more Gunshot per turn), <b>Horseshoe Charm</b> (3 gold, the first time you would go down it breaks and leaves you at 1 health), <b>Gun Sight</b> (3 gold, everyone is 1 closer to you), <b>Snakeskin Boots</b> (3 gold, you are 1 further away from everyone), <b>Cowhide Vest</b> (4 gold, +1 full health and heal 1).',
])}
<h3>New Guns in Town: 8 new characters</h3>
<p>Adds Old Digger, Miss Fiddle, Old Trapper, The Shopkeeper, The Stranger, The Widow in Black, Smirk and Sister Grace to the characters that can be dealt (see Characters).</p>
<h3>Contraband: 14 new cards</h3>
${ul([
  '{card:whiskey} <b>Strong Spirits</b> (2 cards): heal 2, used like a Mug of Ale (even as you go down).',
  '{card:trap} <b>Beast Trap</b> (2): put it in front of someone else; at the start of their turn they make a luck check, and ♣ costs 1 health. The trap is then discarded.',
  '{card:hide} <b>Take Cover</b> (3): when attacked, escape a Hail of Lead or an Ambush, or end a Face-off.',
  '{card:knife} <b>Knife Throw</b> (3): attack someone at distance 1. Does not count towards the Gunshot limit; stopped by Dive Aside.',
  '{card:shotgun} <b>Twin-Barrel Gun</b> (1): range 2; Water Barrels do not stop your Gunshots.',
  "{card:swap} <b>Barter</b> (2): take a random card from someone's hand, then give them a random card from yours (it may be the very one you took).",
  '{card:fire} <b>Barn Fire</b> (1): everyone else discards a random card from their hand.',
])}`,
    },
    {
      id: 'het-gio',
      h: 'Time limits and bots',
      html: `${ul([
  'If you are attacked and do nothing for 45 seconds, the game answers for you the way a bot would (dodge if you can, drink if you have a drink…).',
  'If you do nothing for 150 seconds on your turn, it ends by itself; if you hold too many cards, the least valuable ones are discarded.',
  'Bots know only their own role and who the Marshal is. They guess the rest from who shoots whom.',
  'Players who are down can watch the rest of the game but cannot act.',
])}`,
    },
    {
      id: 'meo',
      h: 'Tips',
      html: `${ul([
  'Keep at least one Dive Aside and one Mug of Ale if you can.',
  'Do not show your side too early. Shooting the Marshal is the quickest way to tell everyone you are a Bandit.',
  'As the Turncoat, help the Marshal at first, and only turn when the two of you are the last ones left.',
  'Marshal, be careful with Hail of Lead and Ambush: they hit your Rangers too.',
  "Long guns and Black Horses decide who can shoot whom. Using Pickpocket or Mischief on an opponent's gear is often worth more than a shot.",
])}`,
    },
    {
      id: 'hoi-dap',
      h: 'Questions and answers',
      html: `<dl>
<dt>Why can I not play my Gunshot?</dt><dd>You have fired as often as you may this turn, or nobody is within range, or the Day of Rest event is on. Tap the card to see why.</dd>
<dt>Do I have to use up all my Dive Asides?</dt><dd>No. Each shot costs only as many as it takes to dodge it.</dd>
<dt>Can I have two Iron Bars in front of me?</dt><dd>No. Nobody can have two of the same card in front of them.</dd>
<dt>Can the Powder Keg move to a player who is down?</dt><dd>No, it always goes to the next living player.</dd>
<dt>With 2 players left, can a Mug of Ale save me?</dt><dd>No. When only 2 players are alive, Mug of Ale and Strong Spirits do nothing (Drinks on the House and the Tonic still heal).</dd>
<dt>Can a Ranger who is down still win?</dt><dd>Yes, if the law wins. In the same way, Bandits who are down win if the Marshal falls, unless a Turncoat is the last one alive.</dd>
</dl>`,
    },
  ],
};
