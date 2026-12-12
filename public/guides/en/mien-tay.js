// English guide for BANG!: the same sections as ../mien-tay.js. Change both together (test/i18n.mjs compares them).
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
  title: 'BANG!',
  sections: [
    {
      id: 'muc-tieu',
      h: 'The aim and the roles',
      html: `<p>BANG! is a gunfight in the old West with hidden roles, for 3 to 8 players. Everyone gets a secret role; only the <b>Sheriff</b> is known to all. When a player goes down, their role is turned up.</p>
${ul([
  '{role:sheriff} <b>Sheriff</b>: known to everyone, has 1 extra health and goes first. Wins with the law when every Outlaw and every Renegade is gone.',
  '{role:deputy} <b>Deputy</b>: protects the Sheriff and wins with the law (even if the Deputy is already down).',
  '{role:outlaw} <b>Outlaw</b>: wins when the Sheriff goes down (even if the Outlaw is already down), unless the only player left alive is a Renegade.',
  '{role:traitor} <b>Renegade</b>: wins only if the Sheriff is down and the Renegade is the only one left alive. That means clearing the whole table, with the Sheriff last.',
])}
<p>Roles by number of players:</p>
${ul([
  '3 players: the Sheriff, 1 Outlaw, 1 Renegade.',
  '4 players: the Sheriff, 1 Renegade, 2 Outlaws.',
  '5 players: the Sheriff, 1 Deputy, 1 Renegade, 2 Outlaws.',
  '6 players: the Sheriff, 1 Deputy, 1 Renegade, 3 Outlaws.',
  '7 players: the Sheriff, 2 Deputies, 1 Renegade, 3 Outlaws.',
  '8 players: the Sheriff, 2 Deputies, 2 Renegades, 3 Outlaws.',
])}`,
    },
    {
      id: 'chuan-bi',
      h: 'Setting up',
      html: `${ul([
  'The host picks the number of seats (3 to 8). Bots take the seats nobody fills. If more people are in the room than seats were picked, everyone still gets one.',
  'Seats, roles and characters are dealt at random. A character has 3 or 4 health and one skill.',
  'Everyone draws as many cards as their full health (the Sheriff has 1 extra health, so draws 1 more).',
  'In the lobby the host can switch four expansions on or off: High Noon, Gold Rush, Dodge City (characters) and Dodge City (cards).',
  'The Sheriff goes first, then play goes clockwise.',
])}`,
    },
    {
      id: 'khoang-cach',
      h: 'Distance and range',
      html: `<p>The <b>distance</b> to another player is the smallest number of seats to reach them, whichever way round is shorter, counting only players who are still alive. Seats of players who are down are skipped, so distances shrink.</p>
${diagram}
<p>With 6 players: A and E sit next to you (distance 1), B and D are at distance 2, and C, across the table, is at distance 3.</p>
${ul([
  '<b>Mustang</b> in front of a player: they are 1 further away from everyone.',
  '<b>Scope</b> in front of you: everyone is 1 closer to you.',
  'A distance is never less than 1.',
  'Your <b>range</b> is 1 without a gun; guns have a range of 1 to 5. You can only play a Bang! on a player whose distance is no greater than your range.',
  'Knife and Panic! only work at distance 1. Duel, Cat Balou, Jail, Beast Trap and Barter reach anyone.',
])}
<p>Each seat on the table shows how far it is from you ("2 away"). When you pick a card that needs a target, the seats you can aim at glow orange.</p>`,
    },
    {
      id: 'mot-luot',
      h: 'A turn',
      html: `<ol>
<li><b>Start of the turn</b>, in this order: a new event (only with High Noon, on the Sheriff's turn from round 2); 1 health lost if High Noon is on; the Dynamite; the Beast Trap; Jail; Vera Custer chooses a skill. See Draw!</li>
<li><b>Draw 2 cards</b> (events and skills can change how many, or where from). With Gold Rush you also earn 1 gold.</li>
<li><b>Play cards</b>, as many as you like, in any order. There is one limit: <b>only 1 Bang! per turn</b> (the Volcanic, the Shootout event, Willy the Kid and the Spurs loosen it). Missed! and Escape are only for when you are attacked.</li>
<li><b>End of the turn</b>: press "End turn". If you hold more cards than your current health, you must discard down to it.</li>
</ol>
<p><b>Gear</b> (green or brown edge) stays in front of you until someone takes it or breaks it. Nobody can have two of the same. You can only have one gun: putting down a new one discards the old one. Jail and Beast Traps go in front of someone else; the Dynamite goes in front of you.</p>
<p>When the draw pile runs out, the discard pile is shuffled into a new one.</p>`,
    },
    {
      id: 'phan-ung',
      h: 'When you are attacked',
      html: `<p>When someone targets you, a box opens just above your cards so you can choose what to do. If no card of yours can help, the game counts it as a hit and you do not have to press anything.</p>
${ul([
  '<b>Bang!, Knife</b>: play Missed! to dodge, or lose 1 health. If you have a Barrel, a draw! comes first: ♥ counts as one dodge.',
  '<b>Gatling</b>: one after the other, everyone else must play Missed! (or Escape) or lose 1 health. Barrels still help.',
  '<b>Indians!</b>: one after the other, everyone else must discard a Bang! (or Escape) or lose 1 health.',
  '<b>Duel</b>: the player who was called out discards a Bang! first, then the one who called, and so on in turn. Whoever cannot (or gives in) loses 1 health. Escape ends the Duel and nobody gets hurt.',
  'Sometimes it takes <b>2 Missed!</b> to dodge one Bang! (Slab the Killer, Silver Bullets). A ♥ from the Barrel counts as one. If you do not have enough, the shot hits and you lose no Missed!',
  '<b>Going down</b>: when your health drops to 0 or below, you may drink a Beer right then, even out of turn, until you are back at 1 or more. You can only drink if the cards in your hand are enough to save you. Drinks do nothing when only 2 players are left, or during The Reverend.',
])}
<p>While the game waits for someone to respond, their seat has a dashed blue edge and the status line says "Waiting for …".</p>`,
    },
    {
      id: 'rut-kiem-tra',
      h: 'Draw!',
      html: `<p>For a draw!, the top card of the draw pile is turned over onto the discard pile and its suit is read. Every card shows a suit (♥ ♦ ♣ ♠) and a number in its top left corner.</p>
${ul([
  '<b>Jail</b>: the jailed player draws! at the start of their turn. On ♥ they walk free and play as usual; on any other suit they lose the whole turn. Either way the Jail is then discarded. The Sheriff cannot be jailed.',
  '<b>Dynamite</b>: the player who has it draws! at the start of their turn. On ♠ 2 to 9 it goes off: 3 health lost, and the Dynamite is discarded. Otherwise it moves on clockwise to the next living player.',
  '<b>Barrel</b>: each time you are hit by a Bang!, Knife or Gatling, draw!; ♥ counts as one dodge.',
  '<b>Beast Trap</b> (Dodge City): draw! at the start of the turn; ♣ costs 1 health. The trap is then discarded.',
  '<b>Lucky Duke</b> turns up 2 cards for every draw! and uses the better one.',
  '<b>Blessing</b> and <b>The Curse</b> (events): every card counts as ♥, or every card counts as ♠.',
])}`,
    },
    {
      id: 'ha-nguoi',
      h: 'Taking players down',
      html: `${ul([
  'A player who goes down shows their role. All their cards, in hand and on the table, are discarded; items bought in the store go back to it.',
  'Take down an <b>Outlaw</b> and you draw 3 cards as a reward.',
  '<b>If the Sheriff takes down a Deputy</b>, the Sheriff discards every card they have, in hand and on the table.',
  'With Vulture Sam at the table, the cards of whoever goes down go to Vulture Sam. Gold Rush gives 2 gold for taking someone down.',
  'Nobody gets the credit for damage from the Dynamite, a Beast Trap or High Noon.',
  'The game checks for a winner the moment someone goes down. If it is over, no rewards are given.',
])}`,
    },
    {
      id: 'la-bai',
      h: 'All the cards',
      html: `<p>The basic deck has 80 cards, with the suits and numbers of the printed one. Edge colours: red for attacks, blue for defence, orange for healing, purple for actions, green for gear and brown for guns.</p>
${ul([
  '{card:shot} <b>Bang!</b> (25 cards): shoot someone within range; they must play Missed! or lose 1 health. Once per turn.',
  '{card:dodge} <b>Missed!</b> (12): only against a Bang!, a Knife or a Gatling.',
  '{card:beer} <b>Beer</b> (6): heal 1. Only playable when you are hurt. Works as you go down. Useless when only 2 players are left.',
  '{card:saloon} <b>Saloon</b> (1): everyone still alive heals 1. Playable when at least one player is hurt.',
  '{card:store} <b>General Store</b> (2): turn up one card per living player. Starting with you and going clockwise, each takes 1.',
  '{card:duel} <b>Duel</b> (3): call out anyone (see When you are attacked).',
  '{card:volley} <b>Gatling</b> (1): shoots everyone else; whoever does not dodge loses 1 health.',
  '{card:ambush} <b>Indians!</b> (2): everyone else must discard a Bang! or lose 1 health.',
  '{card:steal} <b>Panic!</b> (4): take 1 card from a player at distance 1: a random one from their hand, or one you choose in front of them.',
  '{card:sabot} <b>Cat Balou</b> (4): like Panic!, but on anyone, and the card is discarded instead of going to you.',
  '{card:mail card:coach} <b>Stagecoach</b> (2): draw 2 cards. <b>Wells Fargo</b> (1): draw 3 cards.',
  '{card:jail} <b>Jail</b> (3): put it in front of someone else (not the Sheriff).',
  '{card:dyn} <b>Dynamite</b> (1): put it in front of you; it moves around the table until it goes off.',
  '{card:barrel card:scope card:horse} <b>Barrel</b> (2), <b>Scope</b> (1), <b>Mustang</b> (2): gear for yourself (see the sections above).',
  '{card:w1 card:w2 card:w3 card:w4 card:w5} <b>Guns</b>: Volcanic (2 cards, range 1, any number of Bang!), Schofield (3 cards, range 2), Remington (range 3), Rev. Carabine (range 4), Winchester (range 5).',
])}`,
    },
    {
      id: 'nhan-vat',
      h: 'Characters',
      html: `<p>Characters have 4 health unless it says 3. Hold or point at a character's name on the table to read their skill. Health and skills are those of the BANG! character cards.</p>
${ul([
  "{char:ba-rau} <b>Kit Carlson</b>: At the start of your turn, look at the top 3 cards: draw 2 of them and put the other back on top.",
  "{char:bart} <b>Bart Cassidy</b>: Each time you lose 1 health, draw 1 card.",
  "{char:gringo} <b>El Gringo</b> (3 health): Each time another player's card costs you 1 health, take 1 random card from their hand.",
  "{char:jour} <b>Jourdonnais</b>: You always have a Barrel. With a real one as well, you draw! twice.",
  "{char:pedro} <b>Pedro Ramirez</b>: At the start of your turn you may draw the first card from the discard pile instead of the draw pile.",
  "{char:bay-tia} <b>Slab the Killer</b>: It takes 2 Missed! to dodge your Bang!",
  "{char:sau-bac} <b>Black Jack</b>: At the start of your turn, show the second card you draw: on ♥ or ♦, draw 1 more.",
  "{char:chin-bai} <b>Suzy Lafayette</b>: As soon as your hand is empty, draw 1 card.",
  "{char:mat-ung} <b>Rose Doolan</b>: Everyone is always 1 closer to you, as if you had a Scope.",
  "{char:ut-gan} <b>Calamity Janet</b>: Use a Bang! as a Missed!, and a Missed! as a Bang!",
  "{char:bon-thep} <b>Paul Regret</b> (3 health): You are always 1 further away from everyone, as if you had a Mustang.",
  "{char:tu-nhan} <b>Sid Ketchum</b>: On your turn, or as you go down, discard 2 cards to heal 1, as often as you like.",
  "{char:thay-dong} <b>Lucky Duke</b>: For every draw!, turn up 2 cards and use the better one.",
  "{char:chi-dao} <b>Jesse Jones</b>: At the start of your turn you may draw the first card at random from another player's hand.",
  "{char:hai-lua} <b>Vulture Sam</b>: When another player is eliminated, take all their cards, from their hand and the table.",
  "{char:be-le} <b>Willy the Kid</b>: Play any number of Bang! cards on your turn.",
])}
<p>The expansion <b>Dodge City</b> adds 11 more:</p>
${ul([
  "{char:co-sao} <b>Molly Stark</b>: Each time you use a Missed!, Beer or Bang! outside your turn, draw 1 card.",
  "{char:lao-tho} <b>Sean Mallory</b> (3 health): Keep up to 10 cards at the end of your turn.",
  "{char:tam-thuoc} <b>Tequila Joe</b>: Each Beer heals you for 2 instead of 1.",
  "{char:ong-mo} <b>Elena Fuente</b> (3 health): Use any card from your hand as a Missed!",
  "{char:co-dan} <b>Greg Digger</b>: Each time another player is eliminated, heal 2.",
  "{char:lao-san} <b>Herb Hunter</b>: Each time another player is eliminated, draw 2 cards.",
  "{char:chu-tiem} <b>Pixie Pete</b> (3 health): Draw 3 cards instead of 2 at the start of your turn.",
  "{char:ke-la} <b>Apache Kid</b> (3 health): Other players' ♦ cards do nothing to you, except in a Duel.",
  "{char:ba-goa} <b>Belle Star</b>: During your turn, cards in front of other players have no effect.",
  "{char:cuoi-khay} <b>Chuck Wengam</b>: On your turn, lose 1 health to draw 2 cards, as often as you like, but never your last one.",
  "{char:so-hien} <b>Vera Custer</b> (3 health): At the start of your turn, choose a living player and use their skill until your next turn.",
])}
<p>The expansion <b>Gold Rush</b> adds 1 more:</p>
${ul([
  "{char:hong-quan} <b>Madam Yto</b>: Each time anyone drinks a Beer, you included, draw 1 card.",
])}`,
    },
    {
      id: 'ban-mo-rong',
      h: 'Expansions',
      html: `<h3>High Noon: events</h3>
<p>The event deck is 9 cards picked at random from the first 12 below, with High Noon always at the bottom. From round 2, a card is turned up each time the Sheriff's turn comes. It affects everyone until the next one is turned up. High Noon stays until the game ends.</p>
${ul([
  "{event:calm} <b>The Doctor</b>: When it is turned up, whoever has the least health heals 1.",
  "{event:heat} <b>The Reverend</b>: Beer has no effect.",
  "{event:rain} <b>Train Arrival</b>: draw 1 extra card at the start of the turn.",
  "{event:dust} <b>Ambush</b>: every distance is 1.",
  "{event:fest} <b>Shootout</b>: Everyone may play 1 more Bang! on their turn.",
  "{event:moon} <b>Blessing</b>: Every card counts as ♥.",
  "{event:sunday} <b>The Sermon</b>: Nobody may use a Bang! during their own turn.",
  "{event:rail} <b>Lasso</b>: Cards in front of players have no effect.",
  "{event:snake} <b>The Curse</b>: Every card counts as ♠.",
  "{event:brew} <b>Hangover</b>: All characters lose their skills.",
  "{event:drought} <b>Thirst</b>: Everyone draws only 1 card at the start of their turn.",
  "{event:bounty} <b>The Daltons</b>: When it is turned up, everyone with cards in front of them loses 1 of those at random.",
  "{event:dusk} <b>High Noon</b>: The last card, until the game ends: everyone loses 1 health at the start of their turn.",
])}
<h3>Gold Rush: gold and a store</h3>
${ul([
  'Everyone starts with 1 gold and earns 1 more each time they draw at the start of a turn. Take someone down for 2 more.',
  'Once per turn, on your own turn, you can sell a card from your hand for 1 gold.',
  'The store always shows 3 items. On your turn, buy as many as you can pay for; each one is replaced at once.',
  '{item:whistle item:tonic item:map item:bullet} Used right away: <b>Union Pacific</b> (1 gold, draw 1 card), <b>Rhum</b> (2 gold, heal 1), <b>Treasure Map</b> (2 gold, draw 2 cards), <b>Silver Bullets</b> (2 gold, this turn each of your Bang! takes 1 more Missed! to dodge).',
  '{item:spurs item:charm item:lens item:boots item:vest} Stays in front of you (never two of the same): <b>Spurs</b> (3 gold, 1 more Bang! per turn), <b>Horseshoe</b> (3 gold, the first time you would go down it breaks and leaves you at 1 health), <b>Binocular</b> (3 gold, everyone is 1 closer to you), <b>Boots</b> (3 gold, you are 1 further away from everyone), <b>Cowhide Vest</b> (4 gold, +1 full health and heal 1).',
])}
<h3>Dodge City (characters): 11 new characters</h3>
<p>Adds Molly Stark, Sean Mallory, Tequila Joe, Elena Fuente, Greg Digger, Herb Hunter, Pixie Pete, Apache Kid, Belle Star, Chuck Wengam and Vera Custer to the characters that can be dealt (see Characters).</p>
<h3>Dodge City (cards): 14 new cards</h3>
${ul([
  '{card:whiskey} <b>Whisky</b> (2 cards): discard another card from your hand with it to heal 2. Does not save you as you go down.',
  '{card:trap} <b>Beast Trap</b> (2): put it in front of someone else; at the start of their turn they draw!, and ♣ costs 1 health. The trap is then discarded.',
  '{card:hide} <b>Escape</b> (3): when attacked, escape a Gatling or Indians!, or end a Duel.',
  '{card:knife} <b>Knife</b> (3): attack someone at distance 1. Does not count towards the Bang! limit; stopped by Missed!',
  '{card:shotgun} <b>Shotgun</b> (1): range 2; Barrels do not stop your Bang!',
  "{card:swap} <b>Barter</b> (2): take a random card from someone's hand, then give them a random card from yours (it may be the very one you took).",
  '{card:fire} <b>Brawl</b> (1): discard another card from your hand with it; everyone else loses a random card from their hand, or one in front of them if it is empty.',
])}`,
    },
    {
      id: 'het-gio',
      h: 'Time limits and bots',
      html: `${ul([
  'If you are attacked and do nothing for 45 seconds, the game answers for you the way a bot would (dodge if you can, drink if you have a drink…).',
  'If you do nothing for 150 seconds on your turn, it ends by itself; if you hold too many cards, the least valuable ones are discarded.',
  'Bots know only their own role and who the Sheriff is. They guess the rest from who shoots whom.',
  'Players who are down can watch the rest of the game but cannot act.',
])}`,
    },
    {
      id: 'meo',
      h: 'Tips',
      html: `${ul([
  'Keep at least one Missed! and one Beer if you can.',
  'Do not show your side too early. Shooting the Sheriff is the quickest way to tell everyone you are an Outlaw.',
  'As the Renegade, help the Sheriff at first, and only turn when the two of you are the last ones left.',
  'Sheriff, be careful with Gatling and Indians!: they hit your Deputies too.',
  "Long guns and Mustangs decide who can shoot whom. Using Panic! or Cat Balou on an opponent's gear is often worth more than a shot.",
])}`,
    },
    {
      id: 'hoi-dap',
      h: 'Questions and answers',
      html: `<dl>
<dt>Why can I not play my Bang!?</dt><dd>You have fired as often as you may this turn, or nobody is within range, or The Sermon is on. Tap the card to see why.</dd>
<dt>Do I have to use up all my Missed!?</dt><dd>No. Each shot costs only as many as it takes to dodge it.</dd>
<dt>Can I have two Jails in front of me?</dt><dd>No. Nobody can have two of the same card in front of them.</dd>
<dt>Can the Dynamite move to a player who is down?</dt><dd>No, it always goes to the next living player.</dd>
<dt>With 2 players left, can a Beer save me?</dt><dd>No. When only 2 players are alive, Beer does nothing (Saloon, Whisky and the Rhum still heal).</dd>
<dt>Can a Deputy who is down still win?</dt><dd>Yes, if the law wins. In the same way, Outlaws who are down win if the Sheriff falls, unless a Renegade is the last one alive.</dd>
</dl>`,
    },
  ],
};
