// English guide for Ma Sói: the same sections as ../ma-soi.js. Change both together (test/i18n.mjs compares them).
// Role names and powers come from ws-roles.js, so sections that show them are getters: they are built when read,
// in the language of that moment.
import { ROLES, SIDES, NIGHT, PICKABLE } from '../../ws-roles.js';
import { icon } from '../../art.js';

const SIDE_TAG = { village: 'The Village', wolf: 'The Werewolves', solo: 'Loner' };

// When each role is woken, and anything the one-line description leaves out.
const WHEN = {
  villager: 'Never called at night.',
  seer: 'Every night, after the pack. The Wolf-Faced Villager and every wolf that bites (the White Wolf too) show as a WOLF, except the Wolf in Fleece. The Lackey, the Dark Shaman, the Sleeping Wolf, Ghouls, the Old Tiger and a Marked One who has not turned show as not a wolf. If you look at the Fox Spirit, it is dead by morning.',
  apprentice: 'Not called until the Oracle dies (whenever that is). From the next night you are the Oracle and are called on the Oracle’s turn.',
  guard: 'Every night, before the pack. You may pick yourself. Only stops wolf bites, not other deaths.',
  doctor: 'Every night, before the pack; you may skip. You cannot treat yourself. Stops wolf bites, poison, the White Wolf, the Old Tiger, the Hidden Blade and Ghouls, but not holy water, fireworks or hanging.',
  witch: 'Every night, last of all, as long as you have a potion left. You see who the wolves chose to bite (even if that player was protected) and may save one of them, yourself included. The poison works on anyone alive. You may use both in one night.',
  hunter: 'Not called at night. Whatever kills you (a broken heart included), you may shoot one player or hold fire.',
  reckless: 'Not called at night. Once per game, during the daytime talk (unless you are silenced), you shoot a player: they die and your role is shown. If they were not a wolf (the Wolf-Faced Villager and the Lackey do not count as wolves), you die too.',
  cupid: 'First night only, called first. The two lovers learn each other’s name and role.',
  twin: 'Not called at night. The two of you know each other from the start.',
  mayor: 'Not called at night. When you vote for someone (not a blank vote), the village learns you are the Village Head, and the result shows your vote as ×2.',
  prince: 'Not called at night.',
  idiot: 'Not called at night. You are spared every time the village condemns you, but the first time already costs you your vote for good.',
  elder: 'Not called at night. A bite that the Guardian, the Herbalist or the Witch stopped does not count. Poison, the White Wolf and hanging still kill you at once.',
  bear: 'Not called at night. Each morning while you live, the village hears whether the bear growls or lies still. Your neighbours are the nearest living players on each side, in the order they joined (in a circle). The Wolf-Faced Villager and the Lackey do not make it growl.',
  girl: 'Every night, just before the pack, while there are wolves. If you peek, you learn the name of one living wolf (the White Wolf also shows as a wolf). If you are caught, every living wolf learns you are the Curious Child.',
  insomniac: 'Not called at night. Each morning you are told in private whether either of the living players next to you was called during the night (being called counts, even if they chose to skip).',
  priest: 'At night, after the Cult Leader, while you still have the flask. You may save it. The Herbalist cannot save anyone from holy water.',
  silencer: 'Every night, near the start; you may skip. In the morning the village is told who is silenced. They may not vote or use a daytime power, and by the rules of the table they may not speak that day.',
  drunk: 'Not called for the first two nights. At the start of the third night you are told your new role, picked at random from the village roles not in this game: Oracle, Guardian, Herbalist, Witch, Hunter, Friar, Village Elder, Charm Maker, Light Sleeper, Sentry, Trap Setter, Night Watchman, Card Reader or Villager. From that night on you play that role.',
  lycan: 'Not called at night. You are still a villager and win with the village.',
  cursed: 'Not called at night. If the wolves bite you and nobody protects you, you do not die: you become a Werewolf, learn who is in the pack and hunt from the next night. From then on you are on the wolves’ side.',
  wolf: 'Every night, after the Curious Child. The whole pack (every wolf that bites, the White Wolf too) taps the name of a player who is not a wolf; the turn ends only when every living wolf has picked the same one.',
  cub: 'Called with the pack. If you die (whenever that is), the next night the pack must pick two players to bite (one, if only one is left to bite).',
  wolfseer: 'Called with the pack, then alone right after the other wolf powers to see one player’s true role. The White Wolf shows as a Werewolf.',
  minion: 'Not called at night. You know the names of the pack from the start (the White Wolf also shows as a wolf), and you are told when the Marked One turns into a wolf.',
  tanner: 'Not called at night. If you are hanged you win at once and the game ends. Any other death and you lose.',
  whitewolf: 'Called with the pack every night. On even nights (2, 4, 6…) you get a turn of your own soon after the pack, if there is another wolf: kill one or let them be. The Herbalist can save your victim. While you live, the wolves’ side cannot win.',
  cult: 'Every night, after the Oracle; you may skip. Pick any living player who is not a follower yet (wolves included). They are told your name at once, and followers can see each other in the list.',
  attendant: 'Not called at night. The two names are there from the start under What only you know. If the game has no Oracle, you are told so.',
  gossip: 'Not called at night. The three names are there from the start and never include you. At least one is a wolf that bites; it may be two or three.',
  fortune: 'Every night, after the Oracle. Roles that count as having "work at night" are all that are ever called, including the Matchmaker, the Successor, the Gambler, the Dream Sender and every wolf that bites.',
  weigher: 'Every night, after the Card Reader. Pick two other players. Every loner role is a side of its own; followers count as the cult, and lovers from different sides count as their own side. The Lackey, the Dark Shaman and the Sleeping Wolf count as the wolves’ side.',
  geomancer: 'At night, after the Scale Keeper, until you have used it twice; you may save it. Counts wolves that bite, including the White Wolf and the Wolf in Fleece. Does not count the Lackey, the Dark Shaman, a Sleeping Wolf that has not woken or the Wolf-Faced Villager.',
  watchman: 'Every night, before the pack; you may skip. In the morning you are told in private whether that player was called during the night (being called counts, even if they chose to skip).',
  trapper: 'Every night, before the pack; you may skip. You may set it at your own house. The trap closes even if the bitten player was protected.',
  dreamer: 'Called only after you die, at the end of the night, for two nights; you may skip either. The village learns only who the dream points to, not why.',
  bodyguard: 'Every night, after the Guardian; you may skip. Only takes wolf bites. If the player you watch was saved by the Guardian, the Herbalist or the Witch, you do not have to die. The Herbalist can save you too.',
  jailer: 'Every night, before almost every other role; you may skip. The prisoner is told in private, is not called that night and escapes every night-time death except holy water, fireworks, the Oracle’s look (for the Fox Spirit) and a broken heart. If you lock up a wolf, the others still hunt.',
  martyr: 'Not called at night. The button shows up during the daytime talk, once a day, and nobody else sees it. If you are silenced you cannot choose that day.',
  assassin: 'From the second night, after the Cult Leader, until you strike; you may save it. The Herbalist and the Jail Keeper can save your victim, the Guardian cannot.',
  pyro: 'Not called at night. Only goes off when a wolf bite kills you at night, not when you are hanged, poisoned or die of a broken heart.',
  plague: 'Not called at night. Only spreads when a wolf bite kills you. The night off only stops the shared bite; the White Wolf and the Wolf Oracle still have their own turns. If the Wolf Pup has just died, the pack’s rage waits one more night.',
  crier: 'Not called at night. The Beat the drum button shows up during the daytime talk. After the first vote, the host opens the second on the same day.',
  sexton: 'Every night, before the pack; you may skip. In the morning the village is told who is in the temple. They may still speak, and may still be shot.',
  scholar: 'Not called at night. Only matters if you are hanged.',
  monk: 'Not called at night. The Village Head’s vote counts as two. The village learns that the Old Abbot asked for mercy, but not who the Old Abbot is.',
  cook: 'Not called at night. Every morning after you die, the village is told there is no more sticky rice.',
  heir: 'First night only. When the player you picked dies, you are told in private and get the new role at once, with whatever that role knows (a wolf knows the pack, Ghouls know each other…). If the Oracle dies and you are the Successor, you become the Oracle and the Pupil has to wait.',
  wrestler: 'Not called at night. You are told in private when you are badly hurt, and you drop dead right after that day’s vote.',
  tempted: 'Not called at night. It counts day by day: whenever somebody is hanged and dies, the count starts over. When you turn into a wolf you learn the names of the pack and are on the wolves’ side.',
  sheepwolf: 'Called with the pack. The Land Reader, the Bear Keeper, the Curious Child and holy water still know you for a wolf.',
  alpha: 'Called with the pack, then alone right after the pack has chosen, until you use it. If you use it on someone who was protected or is not on the village side, it is spent and nobody turns.',
  glutton: 'Called with the pack, then alone right after the pack has chosen, until you use it. The players next to the prey are the nearest living ones on each side. The Witch sees both victims.',
  toothless: 'Called with the pack as long as at least one other wolf that bites is alive.',
  sleeper: 'Not called until a wolf that bites dies. From then on you are a Werewolf: you know the pack, hunt with them, and the Oracle sees you as a wolf.',
  warlock: 'Every night, after the Wolf Oracle. You do not know who the wolves are, and they do not know you.',
  ghoul: 'Every night, after the pack. At most three Ghouls, who must pick the same player; wolves can be picked too. The victim is told in private in the morning and drops dead after the vote. The Herbalist and the Jail Keeper can save them, the Guardian cannot. The Oracle sees a Ghoul as not a wolf.',
  tiger: 'Nights 3, 5, 7…, after the pack; you may skip. The Herbalist and the Jail Keeper can save your victim. While you live, the village, the wolves and the Ghouls cannot win.',
  huli: 'Not called at night. Hanging, poison, guns and other blows still kill you. Only the Oracle’s look kills you; the Wolf Oracle, the Card Reader and the Scale Keeper do not.',
  creditor: 'Not called at night. The two names are picked at random.',
  bettor: 'First night only. "A loner" covers every ending where neither the village nor the wolves win; on a draw nobody wins the bet.',
};

const WIN = {
  village: 'With the village.',
  wolf: 'With the werewolves.',
  tanner: 'Alone, by being hanged.',
  whitewolf: 'Alone, as the only one left alive.',
  cult: 'When everyone alive is a follower (you count too).',
  ghoul: 'When no wolf that bites, Old Tiger or Cult Leader is left, and there are at least as many Ghouls as everyone else.',
  tiger: 'Alone, when at most two players are left alive, you included.',
  huli: 'Steals the victory if alive when the village, the wolves or the Ghouls should win.',
  creditor: 'Together with the winning side, if you are alive and both debtors are dead. A draw does not count.',
  bettor: 'Together with the winners if you bet on them, even when dead.',
};

const CALLED = {
  cupid: 'Matchmaker (first night only)', heir: 'Successor (first night only)', bettor: 'Gambler (first night only)', wolf: 'The pack', whitewolf: 'White Wolf (even nights)',
  tiger: 'Old Tiger (odd nights, from night 3)', assassin: 'Hidden Blade (from night 2)', dreamer: 'Dream Sender (after death)',
};
const roleEntry = (r) => {
  const R = ROLES[r];
  const win = R.side === 'solo' ? WIN[r] : WIN[R.side];
  return `<div class="gd-role">${icon(r)}<b>${R.n}<span class="gd-tag ${R.side}">${SIDE_TAG[R.side]}</span></b>
    <div><p><b>Power:</b> ${R.d}</p><p><b>When:</b> ${WHEN[r]}</p><p><b>Wins:</b> ${win}</p></div></div>`;
};
const roleList = ['villager', ...PICKABLE];
const bySide = (s) => roleList.filter((r) => ROLES[r].side === s).map(roleEntry).join('');

export default {
  title: 'Werewolf',
  sections: [
    {
      id: 'muc-tieu',
      h: 'The aim',
      html: `<p>Werewolves in human shape live in a village. By night they prey on the villagers; by day the village talks it over and votes to hang someone they take for a wolf. The server runs the game: everyone plays on their own phone and sees only what their role may know.</p>
      <p><b>The village</b> wants every wolf gone. <b>The wolves</b> want to be as many as everyone else. Some roles are <b>loners</b> with their own way to win.</p>`,
    },
    {
      id: 'chuan-bi',
      h: 'Setting up',
      html: `<ol>
        <li>You need 4–24 players with one phone each. The host presses <b>New room</b> and sends the room code or the invite link.</li>
        <li>The order in which players join is the seating order (in a circle). The Bear Keeper and the Light Sleeper rely on it.</li>
        <li>The host picks the roles: press a <b>suggested set</b> for your number of players, then switch roles on or off. There is a search box and buttons to filter by kind of role; tap a role's name to read all of it. Empty places become Villagers.</li>
        <li>The <b>balance bar</b> adds up the weight of the roles (plus helps the village, minus helps the wolves). Close to 0 is balanced.</li>
        <li>There must be at least one real wolf (the White Wolf, the Toothless Wolf and the Sleeping Wolf do not count), and the wolves and Ghouls together must be fewer than half of the players.</li>
        <li>Options: <b>Show the roles of the dead</b> (the whole village sees them) and how long the village may talk each day.</li>
      </ol>`,
    },
    {
      id: 'dien-bien',
      h: 'How a game goes',
      get html() {
        return `<h4>Roles</h4><p>Everyone looks at their own role in secret, along with what it knows (wolves see who is in the pack, for example), then presses <b>I know my role</b>. When everyone is ready, the first night begins.</p>
      <h4>Night</h4><p>Put your phones face down. Yours buzzes when it is your turn; only the player who is called sees the choices. The calling order:</p>
      <ol>${NIGHT.map((r) => `<li>${CALLED[r] || ROLES[r].n}</li>`).join('')}</ol>
      <p>Roles that are not in the game, are dead or have nothing to do are skipped. If someone has lost their connection, the host presses <b>Skip this step</b>; if the pack's turn is skipped, the wolves bite nobody that night.</p>
      <h4>Morning</h4><p>The village hears who died, whether the bear growled, who is silenced, who is in the temple and who the dream points to. What only you may know (what you saw, who got up…) is under <b>What only you know</b> on your phone.</p>
      <h4>Day</h4><p>The village talks for the chosen time. The host can add or take away 30 seconds, or press <b>Vote now</b>. When time runs out the vote begins by itself. The Rash Gunner, the Loyal Friend and the Town Crier use their powers now. Once the Sticky Rice Seller is dead, there is only half the time.</p>
      <h4>End of the day</h4><p>After the vote, anyone the Ghouls fed on and a Wrestler bitten the night before drop dead.</p>`;
      },
    },
    {
      id: 'bo-phieu',
      h: 'The vote',
      html: `<ul>
        <li>Every living player picks someone else or casts a blank vote. You cannot vote for yourself.</li>
        <li>These may not vote: anyone silenced that day, anyone in the temple, a Simpleton whose role has been shown, and everyone who hanged the Schoolmaster the day before.</li>
        <li>Nobody can vote for the player in the temple.</li>
        <li>The Village Head's vote counts twice.</li>
        <li>The player with the most votes hangs. On a tie, or if all votes are blank, nobody dies that day.</li>
        <li>Exceptions: the Weary Soul wins at once when hanged; the Young Master goes free the first time; the Simpleton always goes free but loses the vote; the Loyal Friend may die in someone's place; the Old Abbot saves anyone condemned by just one vote more than the runner-up.</li>
        <li>On a day when the Town Crier beats the drum, the village votes twice.</li>
        <li>The result shows who voted for whom. The host presses <b>Go to sleep</b> to start the next night.</li>
      </ul>`,
    },
    {
      id: 'thang',
      h: 'Who wins',
      html: `<p>The server checks after every death, in this order:</p>
      <ol>
        <li>The <b>Weary Soul</b> wins at once when hanged.</li>
        <li>Nobody is left alive: <b>a draw</b>.</li>
        <li><b>Lovers from different sides</b> win if they are the last two alive.</li>
        <li><b>The cult</b> wins if everyone alive is a follower.</li>
        <li>The <b>White Wolf</b> wins if nobody else is left.</li>
        <li>The <b>Old Tiger</b> wins if at most two players are alive and it is one of them.</li>
        <li><b>The village</b> wins when no wolf that bites is left and the Cult Leader, the Ghouls and the Old Tiger are all dead. A living Lackey, Dark Shaman, Weary Soul or follower does not stop this.</li>
        <li><b>The werewolves</b> win when the White Wolf, the Ghouls and the Old Tiger are all dead and the living wolves' side (with the Lackey, the Dark Shaman and the Sleeping Wolf, but without cult followers or lovers from different sides) is at least as many as everyone else, with at least one wolf that bites among them.</li>
        <li><b>The Ghouls</b> win when no wolf that bites, Old Tiger or Cult Leader is left and there are at least as many Ghouls as everyone else.</li>
        <li>If the <b>Fox Spirit</b> is alive when the village, the wolves or the Ghouls win, it wins instead.</li>
        <li>Three nights and three days in a row without a death: the village is stuck, <b>a draw</b>.</li>
      </ol>
      <p>Everyone on the winning side wins, the dead included. Cult followers belong to the cult, and lovers from different sides are a side of their own. The <b>Moneylender</b> and the <b>Gambler</b> can share the victory with any side.</p>`,
    },
    { id: 'vai-dan', h: 'Village roles', get html() { return `<p>${SIDES.village.d}</p>${bySide('village')}`; } },
    { id: 'vai-soi', h: 'Werewolf roles', get html() { return `<p>${SIDES.wolf.d}</p>${bySide('wolf')}`; } },
    { id: 'vai-rieng', h: 'Loners', get html() { return `<p>${SIDES.solo.d}</p>${bySide('solo')}`; } },
    {
      id: 'meo',
      h: 'Tips for new players',
      html: `<ul>
        <li>For your first game, use the suggested set for 6 or 8 players, with few unusual roles.</li>
        <li>Keep your phone face down and sit still while you wait at night: anyone who holds their phone for long looks like they have a night role.</li>
        <li>Open <b>What only you know</b> to read your private messages again, but let nobody see it.</li>
        <li>As the Oracle, do not show yourself too early. As the Guardian or the Herbalist, try to guess who the wolves will bite.</li>
        <li>As a wolf, vote like everyone else by day, and do not always defend each other.</li>
        <li>If you are not sure, cast a blank vote: hanging a villager weakens the village.</li>
      </ul>`,
    },
    {
      id: 'hoi-dap',
      h: 'Questions and answers',
      html: `<dl>
        <dt>Why did nobody die last night?</dt><dd>The Guardian, the Herbalist or the Witch may have saved someone, the Jail Keeper may have locked them up, the Village Elder may have survived a first bite, a Wrestler may be holding out, the prey may have turned into a wolf, or the wolves may have bitten the Fox Spirit or the Old Tiger.</dd>
        <dt>Can wolves bite each other?</dt><dd>No. The pack can only pick players who are not wolves. Only the White Wolf secretly kills a wolf on even nights.</dd>
        <dt>What if the wolves pick different players?</dt><dd>Their turn does not end until every living wolf has tapped the same player (or the same two players when the Wolf Pup has just died). The pack can see who is picking whom.</dd>
        <dt>I left the page or lost my connection.</dt><dd>Open the room link again in the same browser and you are back in your place. Until then the host can skip your turn.</dd>
        <dt>Does the Hunter get a shot after dying of a broken heart?</dt><dd>Yes. The Hunter gets a shot whatever the cause of death.</dd>
        <dt>Can a silenced player speak?</dt><dd>A phone cannot stop anyone from talking, so the table has to keep the rule: a silenced player says nothing all day. The phone does stop them from voting and shooting.</dd>
        <dt>What if "Show the roles of the dead" is off?</dt><dd>The dead keep their role secret until the end of the game, unless the role shows itself (Village Head, Young Master, Simpleton, Rash Gunner, Town Crier).</dd>
      </dl>`,
    },
  ],
};
