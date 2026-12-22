// English guide for UNO: the same sections as ../xep-mau.js. Change both together (test/i18n.mjs compares them).
export default {
  title: 'UNO',
  sections: [
    {
      id: 'muc-tieu',
      h: 'The aim',
      html: `<p>Be the first to play every card in your hand. On your turn you put down one card that has the <b>same colour</b>, or the <b>same number or symbol</b>, as the top card in the middle of the table. Special cards let you block a turn, turn play around, make others draw, or change the colour.</p>
<p>In <b>UNO No Mercy</b> mode there is a second way to win: be the last player who has not been knocked out.</p>`,
    },
    {
      id: 'chuan-bi',
      h: 'Setting up and dealing',
      html: `<ul>
<li>One player creates a room (the host) and sends the code or the link to friends. A room holds up to 8 people, or 10 in Inhumane and Monstrous Chaos. Switch to rules with fewer seats and the last people to sit down move to watching; once there is room they press Play now to sit down again. The host can add 0–5 bots. You need at least 2 players, bots included.</li>
<li>The host picks how many cards each player gets (5–10, normally 7), the game mode and the extra rules, then presses <b>Start the game</b>.</li>
<li>The deck is shuffled. The first number card is turned up in the middle, and its colour is the colour in play. Who goes first is random. Turns follow the seating until someone plays a Reverse.</li>
<li>The classic deck has 108 cards. Each colour (Red, Yellow, Green, Blue) has one 0, two of each number from 1 to 9, two Skip, two Reverse and two Draw Two. There are also 4 Wild and 4 Wild Draw Four.</li>
</ul>`,
    },
    {
      id: 'mot-luot',
      h: 'A turn',
      html: `<ol>
<li><b>Play a card that fits</b>: the colour in play, or the same number or symbol as the top card (a Red 7 on a Blue 7, say, or a Yellow Draw Two on a Green Draw Two). Wild can be played at any time, except when you have been told to draw. Cards you can play have a glowing edge.</li>
<li><b>Or draw</b>: press the draw pile. You may draw even if you hold a card you could play.
<ul><li>Classic and UNO Flip!: draw 1 card. If it fits, you may play that very card right away or press <b>Pass</b>. If it does not fit, your turn ends by itself.</li>
<li>UNO No Mercy: keep drawing until you get a card that fits, then play it or pass.</li></ul></li>
<li>When the draw pile runs out, the cards in the middle (all but the top one) are shuffled into a new draw pile. After <b>7 reshuffles</b> the game stops at once: the smallest hand wins, and if that is even, the fewest points in hand (number cards count their number, action cards 20, Wild cards 50). In a casual room the host can switch this off; in ranked games it is always on.</li>
<li>If there is nothing left to draw at all and nobody can play for two turns each in a row, the game stops and the player with the fewest cards wins.</li>
</ol>`,
    },
    {
      id: 'la-dac-biet',
      h: 'Special cards',
      html: `<p><b>Classic deck</b></p>
<ul>
<li data-pic="r.skip"><b>Skip</b>: the next player is skipped.</li>
<li data-pic="y.rev"><b>Reverse</b>: turns now go the other way round. With only 2 players left it works like Skip: you go again.</li>
<li data-pic="g.+2"><b>Draw Two</b>: the next player draws 2 cards and misses the turn, unless they may answer it (see Pile up draw cards).</li>
<li data-pic="w.wild"><b>Wild</b>: you pick the new colour.</li>
<li data-pic="w.+4"><b>Wild Draw Four</b>: you pick the new colour, and the next player draws 4 and misses the turn. It is only fair play when you hold no card of the <i>colour</i> in play; the player who has to draw may challenge you.</li>
</ul>
<p data-pic="r.+1 b.flip w.w+2 t.+5 v.skipAll w.wcol"><b>UNO Flip! mode</b>: Draw One, Flip, Wild Draw Two (Light Side); Draw Five, Skip Everyone, Wild Draw Color (Dark Side).</p>
<p data-pic="b.+4 r.dump y.skipAll w.r+4 w.+6 w.+10 w.roul"><b>UNO No Mercy mode</b>: Draw Four, Discard All, Skip Everyone, Wild Reverse Draw 4, Wild Draw 6, Wild Draw 10, Wild Color Roulette. Each card is explained in the section on its mode below.</p>
<p data-pic="r.10 w.wdump w.r+8 w.fin w.sd"><b>Inhumane mode</b>: 10s, Wild Purge, Wild U-Turn +8, Wild Last Strike, Wild Flood, and a coin for each player.</p>
<p>If a special card is your last card, you win at once and the card has no effect.</p>`,
    },
    {
      id: 'bao-1-la',
      h: 'Calling UNO',
      html: `<ul>
<li>On your turn with 2 cards left: press <b>Call UNO</b> before you play one of them.</li>
<li>If you forget and the rule <b>Catch a forgotten UNO</b> is on, the others see the button <b>Catch …: no UNO!</b>. If someone presses it first, you draw 2 cards. You can still save yourself with <b>UNO!</b> if you press it before they do.</li>
<li>The chance to catch you is gone once the next player starts their turn. Bots catch people too.</li>
<li>With the catching rule off, anyone who forgets draws 2 automatically.</li>
</ul>`,
    },
    {
      id: 'luat-them',
      h: 'Rules to switch on or off in the lobby',
      html: `<ul>
<li><b>Pile up draw cards</b> (normally on): when you are told to draw, you may answer with a draw card that draws <i>as many or more</i> than the last one (the colour does not matter). The numbers add up, and the player who cannot answer draws them all and misses the turn. Classic deck: Draw Two answers Draw Two; Wild Draw Four answers Draw Two or Wild Draw Four; Draw Two does not answer a Wild Draw Four. While you are told to draw, only draw cards can be played, not a plain Wild. With this rule off you simply draw (or challenge, if you can).</li>
<li><b>Challenge a Wild Draw Four</b> (normally on): when you are hit by a Wild Draw Four (or a Wild Draw Two on the Light Side), you may press <b>Challenge</b> instead of drawing.
<ul><li>If the player who played it still held a card of the colour in play, they lose: they draw what that card draws, and your own penalty goes down by as much. If nothing is left of it, you take your turn as usual; if some is left (because draws piled up), you draw the rest or answer it.</li>
<li>If they played fairly, you lose: you draw the whole penalty plus 2 more cards and miss the turn.</li>
<li>A card can be challenged once. Only the last card played can be challenged.</li></ul></li>
<li><b>Catch a forgotten UNO</b> (normally on): see Calling UNO.</li>
<li><b>No finishing on a colour changer</b> (normally on): your last card may not be a colour changer of any kind (Wild, Wild Draw Four…). If it is the only card you have left, you must draw.</li>
</ul>
<p>The lobby shows, for each mode, which of these rules still apply.</p>`,
    },
    {
      id: 'hai-mat',
      h: 'UNO Flip! mode',
      html: `<p>Every card has two sides: a <b>Light Side</b> (Red, Yellow, Green, Blue) and a <b>Dark Side</b> (Purple, Orange, Teal, Pink). The deck has 116 cards. The game starts on the Light Side, and you draw 1 card when you cannot play, as in the classic game.</p>
<p><b>Light Side</b>: each colour has one 0, two of each number 1–9, two Draw One, two Reverse, two Skip and two Flip. There are also 4 Wild and 4 Wild Draw Two.</p>
<p><b>Dark Side</b>: each colour has one 0, two of each number 1–9, two Draw Five, two Reverse, two Skip Everyone and two Flip. There are also 4 Wild and 4 Wild Draw Color.</p>
<ul>
<li data-pic="r.+1 t.+5"><b>Draw One / Draw Five</b>: the next player draws 1 / 5 cards and misses the turn. Piling up: Draw One answers Draw One, Wild Draw Two answers Draw One or Wild Draw Two, Draw Five answers Draw Five.</li>
<li data-pic="w.w+2"><b>Wild Draw Two</b>: pick a colour; the next player draws 2 and misses the turn. With the challenge rule on, it can be challenged just like Wild Draw Four.</li>
<li data-pic="v.skipAll"><b>Skip Everyone</b>: everyone else misses a turn and you play again at once.</li>
<li data-pic="w.wcol"><b>Wild Draw Color</b>: you pick a colour. The next player draws until a card of that colour turns up (colour changers do not count), keeps everything they drew and misses the turn. It does not pile up, and it cannot be played while you are told to draw.</li>
<li data-pic="b.flip o.flip"><b>Flip</b>: the whole game flips to the other side. The other side of a Flip is always a Flip too, so after the flip the card in the middle is still a Flip, and its colour is the colour in play. The draw pile, the cards in the middle and everyone's hands all flip, and then the next player goes as usual.</li>
</ul>
<p><b>Seeing the backs</b>: you can see the other side of everyone else's cards and of the top card of the draw pile, but not of your own cards. Watch out: a player who is nearly out of cards may be holding nothing but strong ones on the other side.</p>`,
    },
    {
      id: 'khong-khoan-nhuong',
      h: 'UNO No Mercy mode',
      html: `<p>A heavy deck of 168 cards. Each colour (Red, Yellow, Green, Blue) has two of each number 0–9, three Draw Two, three Skip, three Reverse, three Discard All, two Draw Four and two Skip Everyone. There are also 8 Wild Reverse Draw 4, 4 Wild Draw 6, 4 Wild Draw 10 and 8 Wild Color Roulette.</p>
<ul>
<li><b>Draws always pile up</b> and there is no challenge: answer a draw card with one that draws as many or more. Draw Two → Draw Four / Wild Reverse Draw 4 → Wild Draw 6 → Wild Draw 10.</li>
<li><b>Draw until you can play</b>: if no card fits, you keep drawing until one does.</li>
<li data-pic="b.+4"><b>Draw Four</b> (in a colour): the next player draws 4 and misses the turn.</li>
<li data-pic="w.r+4"><b>Wild Reverse Draw 4</b>: pick a colour, turn play around, and the next player <i>in the new direction</i> draws 4.</li>
<li data-pic="w.+6 w.+10"><b>Wild Draw 6 / Wild Draw 10</b>: pick a colour; the next player draws 6 / 10.</li>
<li data-pic="r.dump"><b>Discard All</b>: throw away every card in your hand with the same colour as the Discard All. If that empties your hand, you win.</li>
<li data-pic="y.skipAll"><b>Skip Everyone</b>: everyone else misses a turn and you play again.</li>
<li data-pic="w.roul"><b>Wild Color Roulette</b>: the next player <i>picks</i> a colour, then draws until a card of that colour turns up (colour changers do not count), or until they hold 25 cards and are knocked out. They keep it all and miss the turn. The colour they picked is now in play.</li>
<li data-pic="g.7 r.0"><b>A 7</b>: swap your whole hand with a player you pick (with a single opponent left, it is always them). <b>A 0</b>: everyone still in the game passes their whole hand to the next player in the direction of play. If a 7 or a 0 is your last card, you win at once and nothing is swapped.</li>
<li><b>Knocked out</b>: anyone holding <b>25 cards</b> or more (by drawing, swapping or passing hands) is out at once. Their cards are shuffled into the draw pile. They can stay and watch. When only one player is left, that player wins.</li>
</ul>`,
    },
    {
      id: 'khong-khoan-nhuong-plus',
      h: 'Inhumane mode',
      html: `<p>Every rule of the mode above, plus 24 more cards (192 in all) and a coin for each player.</p>
<ul>
<li><b>Knocked out</b>: only at <b>35 cards</b> or more (25 in the mode above). Roulette and drawing until you can play also stop at 35 cards.</li>
<li data-pic="r.10 b.10"><b>10</b> (two in each colour): a number card that fits its colour or another 10. Once it is played you take another turn.</li>
<li data-pic="w.wdump"><b>Wild Purge</b> (8 cards): play it at any time. Pick a colour and put every card of it in your hand under this one, then pick the colour that goes on.</li>
<li data-pic="w.r+8"><b>Wild U-Turn +8</b> (4 cards): pick a colour, turn play around, and the next player in the new direction draws 8 and misses the turn. It stacks like the other draw cards: it goes on a +2, +4, Wild Reverse Draw 4, +6 or +8, but <i>not</i> on a +10 (unless a Double Coin makes it +16). A +10 does go on a +8.</li>
<li data-pic="w.fin"><b>Wild Last Strike</b> (2 cards): pick a colour and show your hand to the table. The next player draws 1 card for each action card or colour changer you hold (number cards, 10s included, do not count) and misses the turn. With <b>7 or more</b> of them, the next player draws 25 and everyone else draws 5. It does not stack.</li>
<li data-pic="w.sd"><b>Wild Flood</b> (2 cards): pick a colour. Everyone still in the game, you included, draws up to 24 cards.</li>
<li><b>Coins</b>: before your first turn is over, pick a side of your coin for the whole game; with no choice it becomes a Rescue Coin. Everyone sees who picked which side. Each coin works once.
<ul><li><b>Rescue Coin</b>: on your turn, put your whole hand under the discard pile and draw 7 new cards, then carry on with your turn. Used while you are facing a draw penalty, it also cancels the penalty, but you lose your turn. If you reach 35 cards while you still have it, it saves you instead of knocking you out.</li>
<li><b>Double Coin</b>: play it with a draw card (+2, +4, Wild Reverse Draw 4, +6, +10, Wild U-Turn +8) to double that card: +8 becomes +16. The new value counts for stacking, so the next player has to answer with 16 or more, or with a Double Coin of their own.</li></ul></li>
</ul>`,
    },
    {
      id: 'hon-mang',
      h: 'Monstrous Chaos mode',
      html: `<p>Every mode at once: <b>200 double-sided cards</b> as in UNO Flip!, with the Inhumane rules, a coin for each player and room for 10.</p>
<ul>
<li data-pic="r.flip w.wdump w.fin"><b>Light Side</b> (Red, Yellow, Green, Blue): the whole Inhumane deck (192 cards) and 2 Flips in each colour.</li>
<li data-pic="v.+5 o.skipAll t.dump p.10"><b>Dark Side</b> (Purple, Orange, Teal, Pink): in each colour two of each 0–9, three each of Draw Five, Reverse and Skip Everyone, two each of Discard All, 10 and Flip; plus 8 each of Wild Draw Color, Wild Color Roulette, Wild Draw 6, Wild Draw 10, Wild U-Turn +8 and Wild Purge, and 4 each of Wild Reverse Draw 4, Wild Last Strike and Wild Flood.</li>
<li><b>Super stacking</b>: draws always pile up on both sides, in the order +2 &lt; +4 = Wild Reverse Draw 4 &lt; +5 &lt; +6 &lt; +8 &lt; +10. Facing a pile you may play a <b>Flip</b>: everything turns over, the pile stays and passes to the next player, who has to answer with a draw card of the new side or take it all.</li>
<li><b>Coins</b>: as in Inhumane, on both sides. The Double Coin doubles any draw card, Draw Five included (+10).</li>
<li><b>Roulette</b>: the player hit picks a colour of the side that is up. <b>Wild Draw Color</b>: whoever plays it picks, as in UNO Flip!.</li>
<li>A 7 swaps hands and a 0 passes them along, on both sides. If you cannot play, draw until you can. No challenges. You are only out at <b>55 cards</b>. Wild Last Strike still makes them draw 25, Wild Flood still fills hands to 24.</li>
<li>You see the backs of the other hands, as in UNO Flip!.</li>
</ul>`,
    },
    {
      id: 'thang-van',
      h: 'Winning',
      html: `<ul>
<li>The first player to play their last card wins on the spot.</li>
<li>UNO No Mercy, Inhumane and Monstrous Chaos: the last player still in the game wins too.</li>
<li>If there is nothing left to draw and nobody can play, the player with the fewest cards wins.</li>
<li>The host presses <b>New game</b> to play again with the same rules, or <b>Back to lobby</b> to change them. During a game it is <b>Edit rules</b> in the bar at the top, which stops the game.</li>
</ul>`,
    },
    {
      id: 'meo',
      h: 'Tips',
      html: `<ul>
<li>Save your colour changers and big draw cards for emergencies: to answer a growing pile of draws, or when the next player is nearly out of cards.</li>
<li>Press Call UNO as soon as you are down to 2. Do not get caught.</li>
<li>When you pick a colour, pick the one you hold most of.</li>
<li>UNO Flip!: look at the backs of the other hands before you decide to flip. Flip can make a bad hand of yours a good one.</li>
<li>UNO No Mercy: use a 7 to swap with whoever has the fewest cards. Play Discard All when you hold many cards of that colour. And keep an eye on the number 25.</li>
<li>Inhumane: Wild Last Strike hits hardest when you hold many action cards. Wild Flood is only worth it when you hold far more cards than the others. Keep the Double Coin for answering a big pile of draws.</li>
</ul>`,
    },
    {
      id: 'hoi-dap',
      h: 'Questions and answers',
      html: `<dl>
<dt>May I draw if I hold a card I could play?</dt><dd>Yes. After that you may only play the card you just drew (if it fits) or pass.</dd>
<dt>Does a plain Wild stop a Draw Two?</dt><dd>No. While you are told to draw, only a big enough draw card can answer.</dd>
<dt>What does Reverse do with 2 players?</dt><dd>The same as Skip: you go again.</dd>
<dt>What if my last card is a special card?</dt><dd>You still win, unless it is a colour changer and the rule No finishing on a colour changer is on.</dd>
<dt>Can both modes be on at once?</dt><dd>No. Switching one on switches the other off.</dd>
<dt>I was knocked out. What now?</dt><dd>Stay and watch until the end. When the host starts a new game, you are back in.</dd>
<dt>I lost my connection in the middle of a game.</dt><dd>Open the room link again on the same device and browser and you are back in your seat. Nobody plays for you: when it is your turn, the table waits for you.</dd>
</dl>`,
    },
  ],
};
