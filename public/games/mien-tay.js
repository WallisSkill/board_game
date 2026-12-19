// BANG!: a Wild West hidden-role shootout around a table. Server-authoritative; bots fill empty seats.
// Roles: Cảnh sát trưởng (revealed), Phó cảnh sát, Kẻ cướp, Kẻ phản bội. Seat distance limits who can be shot,
// equipment sits face up in front of each player, and draw checks ("rút kiểm tra") resolve jail, dynamite and barrels.
// Four optional packs, each a lobby toggle: High Noon (event deck), Gold Rush (nuggets, equipment, eight characters),
// Dodge City characters (fifteen more) and Dodge City cards (forty more).
// Names and rules are those of BANG!; test/bang-rules.mjs goes through them. The internal keys (shot, dodge,
// ba-rau...) are older names that pictures and saved rooms still use.
import { m, loc, fail, join } from '../i18n.js';
import { seated } from './table.js';
import { deed } from './deeds.js';

export const title = 'Cuộc Chiến Viễn Tây';
export const minPlayers = 1;
export const maxPlayers = 8;
export const allowBots = true;

const BOT_DELAY = 950;
const ASK_TIMEOUT = 45000; // a human who does not answer an attack in time answers like a bot would
const TURN_TIMEOUT = 150000; // an idle human turn ends on its own
const MIXES = 7; // with o.cap the game stops after the turn in which the discard pile was reshuffled this often: see timeUp
const RANK_ASK = 25000, RANK_TURN = 75000; // the same in a ranked match
const BOTS = loc(['Cáo Sa Mạc', 'Kền Kền', 'Xương Rồng', 'Bò Tót', 'Rắn Chuông', 'Linh Cẩu', 'Lạc Đà']); // read when a game is dealt, as the page may change its language

// eq: 'self' is put in front of you, 'other' in front of someone else. w: weapon range. plus: costs another card from
// the hand. green: waits in front of you and is discarded for its effect, not in the turn it was laid down.
// bang: an attack like a Bang! that does not count as one, at distance 1, within the 'gun's range or at 'any'
// distance. miss: answers an attack. then: draw a card afterwards.
export const CARDS = loc({
  shot: { n: 'Bang!' },
  dodge: { n: 'Missed!' },
  beer: { n: 'Beer' },
  saloon: { n: 'Saloon' },
  store: { n: 'General Store' },
  duel: { n: 'Duel' },
  volley: { n: 'Gatling' },
  ambush: { n: 'Indians!' },
  steal: { n: 'Panic!' },
  sabot: { n: 'Cat Balou' },
  mail: { n: 'Stagecoach' },
  coach: { n: 'Wells Fargo' },
  jail: { n: 'Jail', eq: 'other' },
  dyn: { n: 'Dynamite', eq: 'self' },
  barrel: { n: 'Barrel', eq: 'self' },
  scope: { n: 'Scope', eq: 'self' },
  horse: { n: 'Mustang', eq: 'self' },
  w1: { n: 'Volcanic', eq: 'self', w: 1, rapid: true },
  w2: { n: 'Schofield', eq: 'self', w: 2 },
  w3: { n: 'Remington', eq: 'self', w: 3 },
  w4: { n: 'Rev. Carabine', eq: 'self', w: 4 },
  w5: { n: 'Winchester', eq: 'self', w: 5 },
  // Dodge City (lá bài)
  bino: { n: 'Binocular', eq: 'self' },
  hideout: { n: 'Hideout', eq: 'self' },
  punch: { n: 'Punch', bang: 1 },
  duck: { n: 'Dodge', miss: true, then: true },
  spring: { n: 'Springfield', bang: 'any', plus: true },
  rag: { n: 'Rag Time', plus: true },
  fire: { n: 'Brawl', plus: true },
  tequila: { n: 'Tequila', plus: true },
  whiskey: { n: 'Whisky', plus: true },
  bible: { n: 'Bible', eq: 'self', green: true, miss: true, then: true },
  hat: { n: 'Ten Gallon Hat', eq: 'self', green: true, miss: true },
  plate: { n: 'Iron Plate', eq: 'self', green: true, miss: true },
  sombrero: { n: 'Sombrero', eq: 'self', green: true, miss: true },
  knife: { n: 'Knife', eq: 'self', green: true, bang: 1 },
  derr: { n: 'Derringer', eq: 'self', green: true, bang: 1, then: true },
  pepper: { n: 'Pepperbox', eq: 'self', green: true, bang: 'gun' },
  buffalo: { n: 'Buffalo Rifle', eq: 'self', green: true, bang: 'any' },
  howit: { n: 'Howitzer', eq: 'self', green: true },
  canteen: { n: 'Canteen', eq: 'self', green: true },
  cancan: { n: 'Can Can', eq: 'self', green: true },
  cone: { n: 'Conestoga', eq: 'self', green: true },
  pony: { n: 'Pony Express', eq: 'self', green: true },
}, ['n']);
// The printed deck: 80 cards with the rank and suit each of them really has.
const DECK = {
  shot: 'As 2d 3d 4d 5d 6d 7d 8d 9d 10d Jd Qd Kd Ad 2c 3c 4c 5c 6c 7c 8c 9c Qh Kh Ah',
  dodge: '10c Jc Qc Kc Ac 2s 3s 4s 5s 6s 7s 8s', beer: '6h 7h 8h 9h 10h Jh', saloon: '5h', store: '9c Qs', duel: 'Qd Js 8c', volley: '10h', ambush: 'Kd Ad',
  steal: 'Jh Qh Ah 8d', sabot: 'Kh 9d 10d Jd', mail: '9s 9s', coach: '3h', jail: 'Js 4h 10s', dyn: '2h', barrel: 'Qs Ks', scope: 'As', horse: '8h 9h',
  w1: '10s 10c', w2: 'Jc Qc Ks', w3: 'Kc', w4: 'Ac', w5: '8s',
};
const BASE = Object.fromEntries(Object.entries(DECK).map(([k, s]) => [k, s.split(' ').length]));
// Dodge City: forty cards, some of them more of the old ones.
const DODGE = {
  shot: '8s 5c 6c Kc', beer: '6h 6s', sabot: '8c', store: 'As', ambush: '5d', dodge: '8d', steal: 'Jh',
  barrel: 'Ac', bino: '10d', dyn: '10c', horse: '5h', w3: '6d', w4: '5s', hideout: 'Kd',
  punch: '10s', rag: '9h', fire: 'Js', duck: '7d Kh', spring: 'Ks', tequila: '9c', whiskey: 'Qh',
  bible: '10h', hat: 'Jd', plate: 'Ad Qs', sombrero: '7c', knife: '8h', derr: '7s', canteen: '7h', cancan: 'Jc', cone: '9d', buffalo: 'Qc', pony: 'Qd', pepper: 'Ah', howit: '9s',
};

export const CHARS = loc({
  'ba-rau': { n: 'Kit Carlson', hp: 4 },
  bart: { n: 'Bart Cassidy', hp: 4 },
  gringo: { n: 'El Gringo', hp: 3 },
  jour: { n: 'Jourdonnais', hp: 4 },
  pedro: { n: 'Pedro Ramirez', hp: 4 },
  'bay-tia': { n: 'Slab the Killer', hp: 4 },
  'sau-bac': { n: 'Black Jack', hp: 4 },
  'chin-bai': { n: 'Suzy Lafayette', hp: 4 },
  'mat-ung': { n: 'Rose Doolan', hp: 4 },
  'ut-gan': { n: 'Calamity Janet', hp: 4 },
  'bon-thep': { n: 'Paul Regret', hp: 3 },
  'tu-nhan': { n: 'Sid Ketchum', hp: 4 },
  'thay-dong': { n: 'Lucky Duke', hp: 4 },
  'chi-dao': { n: 'Jesse Jones', hp: 4 },
  'hai-lua': { n: 'Vulture Sam', hp: 4 },
  'be-le': { n: 'Willy the Kid', hp: 4 },
  // Dodge City (nhân vật)
  'co-sao': { n: 'Molly Stark', hp: 4, pack: 1 },
  'lao-tho': { n: 'Sean Mallory', hp: 3, pack: 1 },
  'tam-thuoc': { n: 'Tequila Joe', hp: 4, pack: 1 },
  'ong-mo': { n: 'Elena Fuente', hp: 3, pack: 1 },
  'co-dan': { n: 'Greg Digger', hp: 4, pack: 1 },
  'lao-san': { n: 'Herb Hunter', hp: 4, pack: 1 },
  'chu-tiem': { n: 'Pixie Pete', hp: 3, pack: 1 },
  'ke-la': { n: 'Apache Kid', hp: 3, pack: 1 },
  'ba-goa': { n: 'Belle Star', hp: 4, pack: 1 },
  'cuoi-khay': { n: 'Chuck Wengam', hp: 4, pack: 1 },
  'so-hien': { n: 'Vera Custer', hp: 3, pack: 1 },
  bill: { n: 'Bill Noface', hp: 4, pack: 1 },
  doc: { n: 'Doc Holyday', hp: 4, pack: 1 },
  jose: { n: 'Jose Delgado', hp: 4, pack: 1 },
  pat: { n: 'Pat Brennan', hp: 4, pack: 1 },
  // Gold Rush
  'hong-quan': { n: 'Madam Yto', hp: 4, gold: 1 },
  don: { n: 'Don Bell', hp: 4, gold: 1 },
  dutch: { n: 'Dutch Will', hp: 4, gold: 1 },
  jacky: { n: 'Jacky Murieta', hp: 4, gold: 1 },
  josh: { n: 'Josh McCloud', hp: 4, gold: 1 },
  luzena: { n: 'Pretty Luzena', hp: 4, gold: 1 },
  raddie: { n: 'Raddie Snake', hp: 4, gold: 1 },
  simeon: { n: 'Simeon Picos', hp: 4, gold: 1 },
}, ['n']);

// High Noon: one event is flipped at the start of every round from round 2; the last one stays for good.
export const EVENTS = loc({
  calm: { n: 'The Doctor' },
  heat: { n: 'The Reverend' },
  rain: { n: 'Train Arrival' },
  dust: { n: 'Ambush' },
  fest: { n: 'Shootout' },
  moon: { n: 'Blessing' },
  sunday: { n: 'The Sermon' },
  rail: { n: 'Lasso' },
  snake: { n: 'The Curse' },
  brew: { n: 'Hangover' },
  drought: { n: 'Thirst' },
  bounty: { n: 'The Daltons' },
  dusk: { n: 'High Noon' },
}, ['n']);

// Gold Rush: nuggets buy equipment, of which three cards lie open. perm: stays in front of its owner (a black card);
// the others are used at once. n2: how many there are of it.
export const ITEMS = loc({
  sip: { n: 'Shot', cost: 1, n2: 3 },
  bottle: { n: 'Bottle', cost: 2, n2: 3 },
  pard: { n: 'Pardner', cost: 2, n2: 3 },
  tonic: { n: 'Rhum', cost: 3, n2: 2 },
  whistle: { n: 'Union Pacific', cost: 4, n2: 1 },
  rush: { n: 'Gold Rush', cost: 5, n2: 1 },
  belt: { n: 'Gun Belt', cost: 2, n2: 1, perm: true },
  charm: { n: 'Horseshoe', cost: 2, n2: 1, perm: true },
  wanted: { n: 'Wanted', cost: 2, n2: 3, perm: true },
  calumet: { n: 'Calumet', cost: 3, n2: 1, perm: true },
  pan: { n: 'Gold Pan', cost: 3, n2: 1, perm: true },
  boots: { n: 'Boots', cost: 3, n2: 1, perm: true },
  luck: { n: 'Lucky Charm', cost: 3, n2: 1, perm: true },
  sack: { n: 'Rucksack', cost: 3, n2: 1, perm: true },
  pick: { n: 'Pickaxe', cost: 4, n2: 1, perm: true },
}, ['n']);

export const ROLE_N = loc({ sheriff: 'Cảnh sát trưởng', deputy: 'Phó cảnh sát', outlaw: 'Kẻ cướp', traitor: 'Kẻ phản bội' });
// Two only meet in ranked play. The sheriff and the outlaw are then equals: no extra health, and either may be jailed.
const ROLESETS = {
  2: ['sheriff', 'outlaw'],
  3: ['sheriff', 'outlaw', 'traitor'],
  4: ['sheriff', 'traitor', 'outlaw', 'outlaw'],
  5: ['sheriff', 'deputy', 'traitor', 'outlaw', 'outlaw'],
  6: ['sheriff', 'deputy', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
  7: ['sheriff', 'deputy', 'deputy', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
  8: ['sheriff', 'deputy', 'deputy', 'traitor', 'traitor', 'outlaw', 'outlaw', 'outlaw'],
};
const SUIT = { h: '♥', d: '♦', c: '♣', s: '♠' };
export const rankName = (r) => (r <= 10 ? String(r) : 'JQKA'[r - 11]);

export function defaults() {
  return { seats: 5, events: false, gold: false, chars2: false, cards2: false, cap: true };
}
// Ranked matches (src/rank.js): how many play, and by which rules.
// cards: what the site's owner may ban (see src/bans.js). fits: is enough left to play with?
export const ranked = {
  min: 8,
  max: 8,
  solo: {}, // one against one is ranked as well (ladder() in src/rank.js); see ROLESETS
  modes: { events: { opts: { events: true } }, gold: { opts: { gold: true } }, dodge: { opts: { chars2: true, cards2: true } } }, // each a ladder of its own
  secs: { turn: RANK_TURN / 1000, ask: RANK_ASK / 1000 }, // shown before anybody queues
  opts: () => ({ ...defaults(), seats: 8 }),
  cards: () => [...Object.keys(BASE).filter((k) => k !== 'shot').map((k) => 'card:' + k), // a game without Bang! may never end
    ...Object.keys(CHARS).filter((k) => !CHARS[k].pack && !CHARS[k].gold).map((k) => 'char:' + k)],
  fits: (g) => g.deck.length >= 20,
};
export function cleanOpts(o) {
  const b = (v) => !!v && v !== 'false';
  return {
    seats: Math.max(3, Math.min(8, Math.floor(+o.seats || 5))),
    events: b(o.events),
    gold: b(o.gold),
    chars2: b(o.chars2),
    cards2: b(o.cards2),
    cap: o.cap === undefined || b(o.cap),
  };
}

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

export function newDeck(o) {
  const d = [];
  let id = 0;
  const add = (k, r, s) => d.push({ id: id++, k, s, r });
  for (const deck of [DECK, ...(o.cards2 ? [DODGE] : [])])
    for (const [k, list] of Object.entries(deck)) for (const x of list.split(' ')) add(k, { J: 11, Q: 12, K: 13, A: 14 }[x[0]] || +x.slice(0, -1), x.at(-1));
  return shuffle(d);
}

/* ---------- Small helpers ---------- */
const N = (g, i) => g.ps[i].name;
const cn = (c) => m(CARDS[c.k].n);
const cardStr = (c) => `${rankName(c.r)}${SUIT[c.s]}`;
const ev = (g, k) => g.o.events && g.ev === k;
const has = (p, k) => p.eq.some((c) => c.k === k);
const item = (p, k) => p.items.some((x) => x.k === k);
const weapon = (p) => p.eq.find((c) => CARDS[c.k].w);
// The ability someone has right now: their own, or the one Vera Custer took for this round. Hangover takes them all.
const is = (g, p, ch) => !ev(g, 'brew') && (p.as || p.ch) === ch;
// Do the cards in front of p work? Not under Lasso, nor in Belle Star's turn unless they are hers.
const works = (g, p) => !ev(g, 'rail') && !(g.ps[g.turn] !== p && g.ps[g.turn].alive && g.st !== 'pre' && is(g, g.ps[g.turn], 'ba-goa'));
const on = (g, p, k) => has(p, k) && works(g, p);
// Calamity Janet takes Bang! for Missed! and the other way round; for Elena Fuente every card is a Missed!
const asShot = (g, p) => (c) => c.k === 'shot' || (c.k === 'dodge' && is(g, p, 'ut-gan'));
const asMiss = (g, p) => (c) => (CARDS[c.k].miss && !CARDS[c.k].green) || c.k === 'dodge' || (c.k === 'shot' && is(g, p, 'ut-gan')) || is(g, p, 'ong-mo');
const kindOf = (g, p, c) => (asShot(g, p)(c) ? 'shot' : c.k); // what a card is when played in one's own turn
// Nothing of ♦ that others play touches Apache Kid, or whoever smokes the Calumet (a Duel does).
const immune = (g, j, c) => c?.s === 'd' && (is(g, g.ps[j], 'ke-la') || item(g.ps[j], 'calumet'));
// Green cards in front of p that can be used now; those that answer an attack, or the others.
const greens = (g, p, miss) => (works(g, p) ? p.eq.filter((c) => CARDS[c.k].green && !c.fresh && !!CARDS[c.k].miss === miss) : []);
const blue = (c) => !!CARDS[c.k].eq && !CARDS[c.k].green;
const aliveIdx = (g) => g.ps.map((p, i) => i).filter((i) => g.ps[i].alive);
const nAlive = (g) => g.ps.filter((p) => p.alive).length;
// Other living players in turn order, starting after i.
const othersFrom = (g, i) => {
  const r = [];
  for (let k = 1; k < g.ps.length; k++) {
    const j = (i + k) % g.ps.length;
    if (g.ps[j].alive) r.push(j);
  }
  return r;
};

function fx(g, e) {
  g.seq++;
  g.fx = [...g.fx.slice(-11), { ...e, seq: g.seq }];
}
function say(g, s) {
  g.log.push(s);
  if (g.log.length > 150) g.log.splice(0, g.log.length - 150);
}

export function dist(g, a, b) {
  if (a === b) return 0;
  if (ev(g, 'dust')) return 1;
  const al = aliveIdx(g);
  const pa = al.indexOf(a),
    pb = al.indexOf(b);
  let d;
  if (pa < 0 || pb < 0) {
    const n = g.ps.length;
    d = Math.min((b - a + n) % n, (a - b + n) % n);
  } else {
    const k = Math.abs(pa - pb);
    d = Math.min(k, al.length - k);
  }
  const A = g.ps[a],
    B = g.ps[b];
  for (const k of ['horse', 'hideout']) if (on(g, B, k)) d++;
  for (const k of ['scope', 'bino']) if (on(g, A, k)) d--;
  if (is(g, B, 'bon-thep')) d++;
  if (is(g, A, 'mat-ung')) d--;
  return Math.max(1, d);
}
export const range = (g, p) => {
  const w = works(g, p) && weapon(p);
  return w ? CARDS[w.k].w : 1;
};
function shotLimit(g, p) {
  const w = works(g, p) && weapon(p);
  if (is(g, p, 'be-le') || (w && CARDS[w.k].rapid)) return Infinity;
  return 1 + (ev(g, 'fest') ? 1 : 0);
}
function beerHeal(g, p) {
  if (ev(g, 'heat') || nAlive(g) <= 2) return 0;
  return is(g, p, 'tam-thuoc') ? 2 : 1;
}
const handLimit = (g, p) => Math.max(p.hp, is(g, p, 'lao-tho') ? 10 : 0, item(p, 'belt') ? 8 : 0);

function mixed(g) {
  g.mix = (g.mix || 0) + 1;
  say(g, g.o.cap ? m`Chồng bài đã hết, xào lại chồng bỏ (lần ${g.mix}/${MIXES}).` : m('Chồng bài đã hết, xào lại chồng bỏ.'));
}
function drawCard(g) {
  if (!g.deck.length) {
    if (!g.discard.length) return null;
    g.deck = shuffle(g.discard);
    g.discard = [];
    mixed(g);
  }
  return g.deck.pop();
}
function draw(g, i, n) {
  const p = g.ps[i],
    got = [];
  for (let k = 0; k < n; k++) {
    const c = drawCard(g);
    if (!c) break;
    p.hand.push(c);
    got.push(c);
  }
  if (got.length) fx(g, { k: 'draw', who: i, n: got.length });
  return got;
}
const toss = (g, c) => {
  delete c.fresh;
  g.discard.push(c);
};
// Into a hand. A green card has to be laid down, and wait, again.
const keep = (p, c) => {
  delete c.fresh;
  p.hand.push(c);
};
function takeFrom(arr, id) {
  const i = arr.findIndex((c) => c.id === id);
  return i < 0 ? null : arr.splice(i, 1)[0];
}
const randomOut = (arr) => arr.splice(Math.floor(Math.random() * arr.length), 1)[0];

// Draw check: flip the top card onto the discard pile and read its suit. good(c) tells whether it went well.
// Lucky Duke flips one more, so does a Horseshoe, and the best one counts.
const suitOf = (g, c) => (ev(g, 'moon') ? 'h' : ev(g, 'snake') ? 's' : c.s);
function check(g, i, why, good) {
  const p = g.ps[i], flips = [], fine = (c) => good({ s: suitOf(g, c), r: c.r });
  for (let k = 1 + (is(g, p, 'thay-dong') ? 1 : 0) + (item(p, 'charm') ? 1 : 0); k > 0; k--) {
    const c = drawCard(g);
    if (c) flips.push(c);
    if (c) g.discard.push(c);
  }
  if (!flips.length) return { ok: good({ s: 'c', r: 10 }) };
  const c = flips.find(fine) || flips.at(-1), ok = fine(c);
  fx(g, { k: 'check', who: i, card: c, ok });
  const seen = suitOf(g, c) === c.s ? cardStr(c) : m`${cardStr(c)}, coi như ${SUIT[suitOf(g, c)]}`;
  say(g, flips.length > 1 ? m`${p.name} rút kiểm tra (${why}): lật ${join(flips.map(cardStr))}, chọn ${seen}.` : m`${p.name} rút kiểm tra (${why}): ${seen}.`);
  return { ok };
}

function heal(g, i, n) {
  const p = g.ps[i];
  const k = Math.min(n, p.max - p.hp);
  if (k > 0) {
    p.hp += k;
    fx(g, { k: 'heal', who: i, n: k });
  }
  return k;
}

// by: who gets the credit. owner: whose card it was, for El Gringo; losing a Duel you started is your own doing.
function hurt(g, vi, n, by, owner = by) {
  const v = g.ps[vi];
  if (!v.alive || n <= 0) return;
  v.hp -= n;
  fx(g, { k: 'hit', who: vi, n, by });
  if (by != null && by !== vi) deed(g.ps[by], 'hit');
  if (by != null && by !== vi && g.ps[by].alive) {
    const B = g.ps[by];
    // Bots read a little into who hurts whom.
    if (v.role === 'sheriff') B.rep += 3;
    else if (v.rep > 0) B.rep -= 1;
    else B.rep += 1;
    if (g.o.gold) B.gold += n;
  }
  // Boots and the Lucky Charm are no use for the last life.
  if (v.hp > 0 && item(v, 'boots') && draw(g, vi, n).length) say(g, m`${v.name} có Boots nên rút ${n} lá.`);
  if (v.hp > 0 && item(v, 'luck')) v.gold += n;
  if (v.hp <= 0) g.q.unshift({ kind: 'dying', who: vi, by, owner, lost: n });
  else lived(g, vi, n, owner);
}
// What losing life is good for, once it is certain that the player lives.
function lived(g, vi, n, owner) {
  const v = g.ps[vi];
  if (is(g, v, 'bart') && draw(g, vi, n).length) say(g, m`${v.name} mất máu nên rút ${n} lá.`);
  if (g.o.gold && is(g, v, 'simeon')) v.gold += n;
  if (owner == null || owner === vi || !is(g, v, 'gringo')) return;
  for (let k = 0; k < n && g.ps[owner].hand.length; k++) {
    keep(v, randomOut(g.ps[owner].hand));
    say(g, m`${v.name} trả đũa: lấy 1 lá trên tay ${N(g, owner)}.`);
  }
}

/* ---------- Setup ---------- */
export function create(opts, players, rank) {
  const o = cleanOpts(opts);
  const humans = players.slice(0, 8);
  const nb = rank ? 0 : Math.max(0, Math.min(8 - humans.length, o.seats - humans.length, BOTS.length));
  const list = seated(humans.map((p) => ({ id: p.id, name: p.name, bot: false })), BOTS.slice(0, nb).map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true })));
  if (list.length < (rank ? 2 : 3)) fail('Cần ít nhất 3 người chơi: mời bạn bè hoặc thêm máy.');
  const roles = shuffle(ROLESETS[list.length].slice());
  const pool = shuffle(Object.keys(CHARS).filter((k) => (!CHARS[k].pack || o.chars2) && (!CHARS[k].gold || o.gold) && !rank?.ban.includes('char:' + k)));
  const g = {
    o, phase: 'play', seq: 0, fx: [], log: [], q: [], store: [],
    deck: newDeck(o).filter((c) => !rank?.ban.includes('card:' + c.k)), discard: [], round: 1, turn: 0, st: 'pre', pi: 0,
    shots: 0, played: 0, used: {}, at: Date.now(),
    ev: null, evDeck: o.events ? [...shuffle(Object.keys(EVENTS).filter((k) => k !== 'dusk')).slice(0, 9), 'dusk'] : [],
    shop: [], shopDeck: [], shopUsed: [], gear: null, again: false, extra: false, winner: null, winners: [],
    ...(rank && { rank: true }),
  };
  g.total = g.deck.length;
  g.ps = list.map((p, i) => {
    const ch = pool[i];
    const max = CHARS[ch].hp + (roles[i] === 'sheriff' && list.length > 2 ? 1 : 0);
    return { ...p, alive: true, role: roles[i], ch, hp: max, max, hand: [], eq: [], gold: 0, items: [], rep: 0 };
  });
  g.ps.forEach((p, i) => draw(g, i, p.hp + (list.length === 2 && p.role === 'outlaw' ? 1 : 0))); // one against one, going second costs about a card
  if (o.gold) stockShop(g);
  g.turn = g.ps.findIndex((p) => p.role === 'sheriff');
  say(g, m`Ván mới: ${g.ps.length} tay súng. ${N(g, g.turn)} là Cảnh sát trưởng và đi trước.`);
  fx(g, { k: 'deal' });
  pump(g);
  return g;
}

// A game saved before Dodge City and Gold Rush went by the book: what no longer exists gives way to what does.
export function mend(g) {
  const gone = (c) => !CARDS[c.k];
  for (const p of g.ps) {
    g.discard.unshift(...p.eq.filter(gone));
    p.eq = p.eq.filter((c) => !gone(c));
  }
  for (const c of [...g.deck, ...g.discard, ...g.store, ...g.ps.flatMap((p) => p.hand)]) if (gone(c)) c.k = 'shot';
  if (g.o.gold && [...g.shop, ...g.shopDeck, ...g.shopUsed, ...g.ps.flatMap((p) => p.items)].some((x) => !ITEMS[x.k])) {
    for (const p of g.ps) {
      if (item(p, 'vest')) p.hp = Math.min(p.hp, --p.max);
      p.items = [];
    }
    stockShop(g);
  }
  return g;
}

function stockShop(g) {
  g.shopDeck = shuffle(Object.entries(ITEMS).flatMap(([k, { n2 }]) => Array(n2).fill(k)).map((k, id) => ({ id, k })));
  g.items = g.shopDeck.length;
  g.shop = [];
  g.shopUsed = [];
  refillShop(g);
}
function nextGear(g) {
  if (!g.shopDeck.length) {
    g.shopDeck = shuffle(g.shopUsed);
    g.shopUsed = [];
  }
  return g.shopDeck.pop();
}
function refillShop(g) {
  while (g.shop.length < 3) {
    const it = nextGear(g);
    if (!it) break;
    g.shop.push(it);
  }
}

/* ---------- Turn flow ---------- */
const PRE = ['event', 'noon', 'dyn', 'jail', 'copy', 'draw', 'extra'];

function preStep(g) {
  const i = g.turn,
    p = g.ps[i],
    step = PRE[g.pi++];
  switch (step) {
    case 'event':
      if (g.o.events && !g.extra && p.role === 'sheriff' && g.round >= 2 && g.evDeck.length && g.ev !== 'dusk') {
        g.ev = g.evDeck.shift();
        fx(g, { k: 'event', ev: g.ev });
        say(g, m`Sự kiện vòng ${g.round}: ${m(EVENTS[g.ev].n)}.`);
        revealed(g);
      }
      return;
    case 'noon':
      if (!ev(g, 'dusk')) return;
      say(g, m`High Noon: ${p.name} mất 1 máu.`);
      return hurt(g, i, 1, null);
    case 'dyn': {
      const d = works(g, p) && p.eq.find((c) => c.k === 'dyn');
      if (!d) return;
      if (!check(g, i, m('Dynamite'), (c) => !(c.s === 's' && c.r >= 2 && c.r <= 9)).ok) {
        toss(g, takeFrom(p.eq, d.id));
        fx(g, { k: 'boom', who: i });
        say(g, m`BÙM! Dynamite phát nổ trước mặt ${p.name}: mất 3 máu.`);
        hurt(g, i, 3, null);
      } else {
        const nx = othersFrom(g, i).find((j) => !has(g.ps[j], 'dyn'));
        if (nx != null) {
          g.ps[nx].eq.push(takeFrom(p.eq, d.id));
          say(g, m`Dynamite chưa nổ, chuyền sang ${N(g, nx)}.`);
        }
      }
      return;
    }
    case 'jail': {
      const j = works(g, p) && p.eq.find((c) => c.k === 'jail');
      if (!j) return;
      const { ok } = check(g, i, m('Jail'), (c) => c.s === 'h');
      toss(g, takeFrom(p.eq, j.id));
      if (ok) say(g, m`${p.name} vượt ngục thành công và chơi tiếp.`);
      else {
        say(g, m`${p.name} bị nhốt, mất lượt này.`);
        fx(g, { k: 'jailed', who: i });
        nextTurn(g);
      }
      return;
    }
    case 'copy':
      p.as = null;
      if (is(g, p, 'so-hien')) g.q.push({ kind: 'copy', who: i, by: null });
      return;
    case 'draw': {
      const n = (is(g, p, 'bill') ? 1 + p.max - p.hp : 2) - (ev(g, 'drought') ? 1 : 0);
      if (is(g, p, 'pat') && g.ps.some((q) => q.alive && q.eq.length)) return void g.q.push({ kind: 'pat', who: i, by: null, n });
      if (is(g, p, 'ba-rau')) {
        const top = topCards(g, 3);
        if (top.length > n) return void g.q.push({ kind: 'kit', who: i, by: null, left: n, ids: top.map((c) => c.id) });
      }
      if (is(g, p, 'chi-dao') && othersFrom(g, i).some((j) => g.ps[j].hand.length)) return void g.q.push({ kind: 'jesse', who: i, by: null, n });
      if (is(g, p, 'pedro') && g.discard.length) return void g.q.push({ kind: 'pedro', who: i, by: null, n });
      return phaseOne(g, i, n);
    }
    case 'extra':
      if (ev(g, 'rain')) draw(g, i, 1);
      if (item(p, 'pick')) draw(g, i, 1);
      g.st = 'main';
      return;
    default:
      g.st = 'main';
  }
}
// The next n cards of the deck, the top one first. When it runs short the discard pile is shuffled in below.
function topCards(g, n) {
  if (g.deck.length < n && g.discard.length) {
    g.deck.unshift(...shuffle(g.discard));
    g.discard = [];
    mixed(g);
  }
  return g.deck.slice(-n).reverse();
}
// The cards everybody draws at the start of a turn, n of them still to come.
function phaseOne(g, i, n) {
  const p = g.ps[i], got = draw(g, i, n + (is(g, p, 'chu-tiem') ? 1 : 0)), second = got[1];
  if (second && g.o.gold && is(g, p, 'dutch')) return void g.q.push({ kind: 'dutch', who: i, by: null, ids: [got[0].id, second.id] });
  if (!second || !is(g, p, 'sau-bac')) return;
  const red = 'hd'.includes(suitOf(g, second));
  say(g, red ? m`${p.name} lật lá thứ hai: ${cardStr(second)}, được rút thêm 1 lá.` : m`${p.name} lật lá thứ hai: ${cardStr(second)}.`);
  if (red) draw(g, i, 1);
}
// Events that do something the moment they are turned up.
function revealed(g) {
  const al = aliveIdx(g);
  if (g.ev === 'calm') {
    const low = Math.min(...al.map((j) => g.ps[j].hp));
    for (const j of al) if (g.ps[j].hp === low && heal(g, j, 1)) say(g, m`Bác sĩ chữa cho ${N(g, j)}: hồi 1 máu.`);
  }
  if (g.ev === 'bounty') {
    for (const j of al) {
      const p = g.ps[j];
      if (!p.eq.length) continue;
      const c = randomOut(p.eq);
      toss(g, c);
      say(g, m`Băng Dalton cướp của ${p.name}: mất ${cn(c)}.`);
    }
  }
}

function nextTurn(g) {
  if (g.o.cap && g.mix >= MIXES) return timeUp(g);
  const n = g.ps.length, extra = g.again && g.ps[g.turn].alive; // another turn for the same player
  let i = g.turn;
  if (!extra) do i = (i + 1) % n;
  while (!g.ps[i].alive);
  Object.assign(g, { turn: i, st: 'pre', pi: 0, shots: 0, played: 0, used: {}, again: false, extra });
  for (const p of g.ps) for (const c of p.eq) delete c.fresh; // green cards are ready from now on
  if (!extra && g.ps[i].role === 'sheriff') g.round++;
}

function endTurn(g, i) {
  const p = g.ps[i];
  if (p.hand.length > handLimit(g, p)) {
    g.st = 'discard';
    return;
  }
  finishTurn(g, i);
}
function finishTurn(g, i) {
  const p = g.ps[i];
  say(g, m`${p.name} hết lượt.`);
  if (is(g, p, 'don') && !g.extra && !g.again && check(g, i, m('Don Bell'), (c) => 'hd'.includes(c.s)).ok) {
    g.again = true;
    say(g, m`${p.name} được chơi thêm một lượt.`);
  }
  nextTurn(g);
}

// Run everything that needs no decision: queued reactions nobody can answer, start-of-turn steps, deaths.
function pump(g) {
  for (let guard = 0; guard < 500 && g.phase === 'play'; guard++) {
    // Suzy Lafayette never sits with an empty hand, except until a Duel is over.
    g.ps.forEach((p, i) => {
      if (p.alive && p.hp > 0 && !p.hand.length && is(g, p, 'chin-bai') && !g.q.some((a) => a.kind === 'duel' && (a.who === i || a.other === i)) && draw(g, i, 1).length) say(g, m`${p.name} hết bài nên rút 1 lá.`);
    });
    if (g.q.length) {
      if (autoResolve(g, g.q[0])) continue;
      break;
    }
    if (g.store.length) {
      g.discard.push(...g.store);
      g.store = [];
    }
    const p = g.ps[g.turn];
    if (!p.alive) {
      nextTurn(g);
      continue;
    }
    if (g.st === 'pre') {
      preStep(g);
      continue;
    }
    break;
  }
  g.at = Date.now();
}

/* ---------- Reactions ---------- */
const count = (p, k) => p.hand.filter((c) => c.k === k).length;
// Can this player still get up? With Beer, Sid Ketchum with any two cards for 1 health, and a Rucksack for two nuggets.
function canRise(g, p) {
  const beers = count(p, 'beer'), each = beerHeal(g, p), sid = is(g, p, 'tu-nhan') ? 1 : 0, sack = item(p, 'sack') ? Math.floor(p.gold / 2) : 0;
  for (let b = 0; b <= beers; b++) if (b * each + sid * Math.floor((p.hand.length - b) / 2) + sack >= 1 - p.hp) return true;
  return false;
}
function askOpts(g, a) {
  const p = g.ps[a.who];
  const r = [];
  switch (a.kind) {
    case 'shot':
      if (p.hand.filter(asMiss(g, p)).length + greens(g, p, true).length >= a.need) r.push('dodge');
      break;
    case 'ambush':
    case 'duel':
      if (p.hand.some(asShot(g, p)) && !(a.kind === 'duel' && ev(g, 'sunday') && g.turn === a.who)) r.push('shot');
      break;
    case 'dying': {
      if (!canRise(g, p)) break;
      if (count(p, 'beer') && beerHeal(g, p)) r.push('beer');
      if (is(g, p, 'tu-nhan') && p.hand.length > 1) r.push('sid');
      if (item(p, 'sack') && p.gold > 1) r.push('sack');
      break;
    }
    case 'pat':
      r.push('card', 'deck');
      break;
    case 'brawl':
      if (g.ps[a.t].alive && g.ps[a.t].hand.length) r.push('hand');
      if (g.ps[a.t].alive && g.ps[a.t].eq.length) r.push('eq');
      break;
    case 'gear':
      if (gearMoves(g, a.who, g.gear.k).length) r.push('use');
      r.push('drop');
      break;
    case 'kit':
    case 'dutch':
    case 'copy':
      r.push('pick');
      break;
    case 'jesse':
      r.push('hand', 'deck');
      break;
    case 'pedro':
      r.push('top', 'deck');
      break;
    case 'store':
      if (g.store.length) r.push('pick');
      break;
  }
  return r;
}

// Returns true when the ask was settled without anyone deciding.
function autoResolve(g, a) {
  const p = g.ps[a.who];
  if (!p.alive || (a.kind === 'duel' && !g.ps[a.other].alive)) {
    g.q.shift();
    return true;
  }
  if (a.kind === 'dying') {
    if (p.hp > 0) {
      g.q.shift();
      lived(g, a.who, a.lost, a.owner);
      return true;
    }
    if (!askOpts(g, a).length) {
      g.q.shift();
      die(g, a.who, a.by);
      return true;
    }
    return false;
  }
  if (a.kind === 'shot' && !a.chk) {
    a.chk = true;
    // Jourdonnais is a barrel himself, and may have a real one besides.
    for (const own of [is(g, p, 'jour'), on(g, p, 'barrel')]) {
      if (!own || a.need <= 0 || !check(g, a.who, m('Barrel'), (c) => c.s === 'h').ok) continue;
      a.need--;
      say(g, m`Barrel che cho ${p.name}.`);
    }
    if (a.need <= 0) {
      g.q.shift();
      dodged(g, a, true);
      return true;
    }
  }
  if (a.kind === 'store') {
    if (!g.store.length) {
      g.q.shift();
      return true;
    }
    if (g.store.length === 1) {
      respond(g, 'pick', g.store[0].id);
      return true;
    }
    return false;
  }
  const o = askOpts(g, a);
  if (a.kind === 'brawl' && o.length === 1 && (o[0] === 'hand' || g.ps[a.t].eq.length === 1)) {
    respond(g, o[0]);
    return true;
  }
  if (!o.length) {
    respond(g, 'take');
    return true;
  }
  return false;
}

function dodged(g, a, barrel = false) {
  fx(g, { k: 'dodge', who: a.who, barrel });
}

// Pays with the card the player chose, or else the real one (want), or else the least useful that will do.
function useCard(g, p, pred, id, want) {
  const c = p.hand.find((x) => x.id === id && pred(x)) || p.hand.filter(pred).sort((x, y) => (y.k === want) - (x.k === want) || val(x) - val(y))[0];
  if (!c) fail('Bạn không có lá phù hợp.');
  toss(g, takeFrom(p.hand, c.id));
  const i = g.ps.indexOf(p);
  if (g.turn !== i && ['shot', 'dodge', 'beer'].includes(c.k) && is(g, p, 'co-sao')) draw(g, i, 1);
  return c;
}

// Answers an attack once: with the card the player chose, or a green one, or the plainest from the hand.
function useMiss(g, p, id) {
  const ready = greens(g, p, true), c = ready.find((x) => x.id === id) || (p.hand.some((x) => x.id === id && asMiss(g, p)(x)) ? null : ready[0]);
  if (c) toss(g, takeFrom(p.eq, c.id));
  const used = c || useCard(g, p, asMiss(g, p), id, 'dodge');
  if (CARDS[used.k].then) draw(g, g.ps.indexOf(p), 1);
  return used;
}

function respond(g, use, id, more = {}) {
  const a = g.q[0],
    i = a.who,
    p = g.ps[i];
  if (use !== 'take' && !askOpts(g, a).includes(use)) fail('Không làm vậy được lúc này.');
  switch (a.kind) {
    case 'shot':
      g.q.shift();
      if (use === 'dodge') {
        for (let k = 0; k < a.need; k++) useMiss(g, p, k ? null : id);
        say(g, a.need > 1 ? m`${p.name}: "Né!" (${a.need} lá)` : m`${p.name}: "Né!"`);
        dodged(g, a);
      } else {
        say(g, m`${p.name} trúng đạn.`);
        hurt(g, i, 1, a.by);
      }
      return;
    case 'ambush':
      g.q.shift();
      if (use === 'shot') {
        const c = useCard(g, p, asShot(g, p), id, 'shot');
        say(g, m`${p.name} bỏ ${cn(c)}, thoát Indians!`);
      } else {
        say(g, m`${p.name} trúng Indians!`);
        hurt(g, i, 1, a.by);
      }
      return;
    case 'duel':
      if (use === 'shot') {
        const c = useCard(g, p, asShot(g, p), id, 'shot');
        say(g, m`${p.name} bắn trả trong Duel (${cn(c)}).`);
        fx(g, { k: 'duelshot', who: i });
        // The other duellist answers next.
        a.who = a.other;
        a.other = i;
      } else {
        g.q.shift();
        say(g, m`${p.name} thua Duel.`);
        hurt(g, i, 1, a.other, a.by);
      }
      return;
    case 'dying':
      if (use === 'beer') {
        const c = useCard(g, p, (c) => c.k === 'beer', id);
        const h = heal(g, i, beerHeal(g, p));
        say(g, m`${p.name} uống ${cn(c)} lúc nguy kịch (+${h} máu).`);
        beerDrunk(g);
      } else if (use === 'sack') {
        p.gold -= 2;
        heal(g, i, 1);
        say(g, m`${p.name} mở Rucksack: trả 2 vàng, hồi 1 máu.`);
      } else if (use === 'sid') {
        sidHeals(g, i, p.hand.slice().sort((x, y) => val(x) - val(y)).slice(0, 2).map((c) => c.id));
      } else {
        g.q.shift();
        die(g, i, a.by);
      }
      return;
    case 'store': {
      const c = takeFrom(g.store, id ?? g.store[0].id);
      if (!c) fail('Lá đó không còn trong General Store.');
      p.hand.push(c);
      g.q.shift();
      say(g, m`${p.name} lấy ${cn(c)} ở General Store.`);
      return;
    }
    /* What a character may choose at the start of the turn. Without an answer: the plain way. */
    case 'kit': {
      const c = takeFrom(g.deck, a.ids.includes(id) ? id : a.ids[0]);
      p.hand.push(c);
      a.ids = a.ids.filter((x) => x !== c.id);
      fx(g, { k: 'draw', who: i, n: 1 });
      if (--a.left <= 0) {
        g.q.shift();
        say(g, m`${p.name} xem trước các lá trên cùng rồi chọn lá để rút.`);
      }
      return;
    }
    case 'dutch': {
      const c = takeFrom(p.hand, a.ids.includes(id) ? id : a.ids[0]);
      g.q.shift();
      if (c) toss(g, c);
      p.gold++;
      say(g, m`${p.name} bỏ 1 trong 2 lá vừa rút để lấy 1 vàng.`);
      return;
    }
    case 'pat': {
      const T = use === 'card' ? g.ps.find((q) => q.alive && q.eq.some((c) => c.id === id)) : null;
      if (use === 'card' && !T) fail('Hãy chọn một lá đang nằm trên bàn.');
      g.q.shift();
      if (!T) return phaseOne(g, i, a.n);
      const c = takeFrom(T.eq, id);
      keep(p, c);
      fx(g, { k: 'steal', who: i, from: g.ps.indexOf(T) });
      say(g, m`${p.name} không rút bài mà lấy ${cn(c)} trước mặt ${T.name}.`);
      return;
    }
    case 'brawl': {
      const T = g.ps[a.t], c = use === 'eq' || (use === 'take' && !T.hand.length) ? T.eq.find((x) => x.id === id) || T.eq[0] : null;
      g.q.shift();
      if (!T.alive || (!c && !T.hand.length)) return;
      const lost = c ? takeFrom(T.eq, c.id) : randomOut(T.hand);
      toss(g, lost);
      say(g, m`${T.name} mất ${cn(lost)} vì Brawl.`);
      return;
    }
    case 'gear': {
      const it = g.gear, mv = use === 'use' ? findMove(g, i, it.k, more) : null;
      if (use === 'use' && !mv) fail('Hãy chọn cách dùng món này.');
      g.q.shift();
      g.gear = null;
      if (mv) return useGear(g, i, it, mv);
      g.shopUsed.push(it);
      say(g, m`${p.name} bỏ ${m(ITEMS[it.k].n)}.`);
      return;
    }
    case 'jesse': {
      const T = use === 'hand' && id !== i ? g.ps[id] : null;
      if (use === 'hand' && !T?.hand.length) fail('Hãy chọn một người còn bài trên tay.');
      g.q.shift();
      if (T) {
        keep(p, randomOut(T.hand));
        fx(g, { k: 'steal', who: i, from: id });
        say(g, m`${p.name} rút lá đầu tiên từ tay ${T.name}.`);
      }
      return phaseOne(g, i, T ? a.n - 1 : a.n);
    }
    case 'pedro':
      g.q.shift();
      if (use === 'top') {
        const c = g.discard.pop();
        p.hand.push(c);
        say(g, m`${p.name} rút lá đầu tiên từ chồng bỏ: ${cn(c)}.`);
      }
      return phaseOne(g, i, use === 'top' ? a.n - 1 : a.n);
    case 'copy': {
      const j = othersFrom(g, i).includes(id) ? id : othersFrom(g, i)[0];
      g.q.shift();
      p.as = g.ps[j].ch;
      say(g, m`${p.name} bắt chước tài của ${m(CHARS[p.as].n)} tới lượt sau.`);
    }
  }
}

// Sid Ketchum: two cards for 1 health.
function sidHeals(g, i, ids) {
  const p = g.ps[i];
  if (ids.length !== 2 || new Set(ids).size !== 2 || !ids.every((x) => p.hand.some((c) => c.id === x))) fail('Hãy chọn đúng 2 lá để bỏ.');
  ids.forEach((x) => toss(g, takeFrom(p.hand, x)));
  heal(g, i, 1);
  say(g, m`${p.name} bỏ 2 lá để hồi 1 máu.`);
}

function beerDrunk(g) {
  g.ps.forEach((q, j) => q.alive && is(g, q, 'hong-quan') && draw(g, j, 1));
}

function die(g, vi, by) {
  const v = g.ps[vi];
  v.alive = false;
  v.hp = 0;
  fx(g, { k: 'die', who: vi, role: v.role });
  say(g, m`${v.name} gục ngã. Vai thật: ${m(ROLE_N[v.role])}.`);
  // Vulture Sam takes it all; with Vera Custer doing the same they take turns, the nearer one first.
  const all = [...v.eq, ...shuffle(v.hand)], sams = othersFrom(g, vi).filter((j) => is(g, g.ps[j], 'hai-lua'));
  all.forEach((c, k) => (sams.length ? keep(g.ps[sams[k % sams.length]], c) : toss(g, c)));
  if (all.length) sams.forEach((j, k) => say(g, m`${N(g, j)} nhặt ${Math.ceil((all.length - k) / sams.length)} lá của ${v.name}.`));
  const wanted = v.items.some((x) => x.k === 'wanted');
  v.hand = [];
  v.eq = [];
  g.shopUsed.push(...v.items);
  Object.assign(v, { items: [], gold: 0 });
  g.q = g.q.filter((a) => a.who !== vi && !(a.kind === 'duel' && a.other === vi));
  g.ps.forEach((q, j) => {
    if (!q.alive) return;
    const h = is(g, q, 'co-dan') ? heal(g, j, 2) : 0;
    if (h) say(g, m`${q.name} hồi ${h} máu vì có người bị loại.`);
    if (is(g, q, 'lao-san') && draw(g, j, 2).length) say(g, m`${q.name} rút 2 lá vì có người bị loại.`);
  });
  if (checkWin(g)) return;
  if (by != null && by !== vi && g.ps[by].alive) {
    const K = g.ps[by];
    if (wanted) {
      draw(g, by, 2);
      K.gold++;
      say(g, m`${v.name} bị Wanted: ${K.name} rút thêm 2 lá và lấy 1 vàng.`);
    }
    if (v.role === 'outlaw') {
      draw(g, by, 3);
      say(g, m`${K.name} hạ một Kẻ cướp, được thưởng 3 lá.`);
    }
    if (v.role === 'deputy' && K.role === 'sheriff') {
      for (const c of [...K.hand, ...K.eq]) toss(g, c);
      K.hand = [];
      K.eq = [];
      g.shopUsed.push(...K.items);
      K.items = [];
      say(g, m`Cảnh sát trưởng bắn nhầm Phó cảnh sát: bỏ hết bài trên tay và trước mặt!`);
    }
  }
}

function checkWin(g) {
  const sh = g.ps.find((p) => p.role === 'sheriff');
  const al = g.ps.filter((p) => p.alive);
  let w = null;
  if (!sh.alive) w = al.length === 1 && al[0].role === 'traitor' ? 'traitor' : 'outlaw';
  else if (!al.some((p) => p.role === 'outlaw' || p.role === 'traitor')) w = 'law';
  if (!w) return false;
  finish(g, w, g.ps.map((p, i) => i).filter((i) => {
    const r = g.ps[i].role;
    return w === 'law' ? r === 'sheriff' || r === 'deputy' : w === 'outlaw' ? r === 'outlaw' : g.ps[i].alive;
  }));
  say(g, w === 'law' ? m('Thị trấn bình yên: Cảnh sát trưởng và phe luật pháp thắng!') : w === 'outlaw' ? m('Cảnh sát trưởng đã gục: Kẻ cướp thắng!') : m('Kẻ phản bội đứng một mình giữa thị trấn và thắng!'));
  return true;
}
// Too many reshuffles: the side that kept the largest part of the health it started with wins. The law is one side, the
// outlaws are another, and every traitor stands alone. One against one it is simply who has more health.
function timeUp(g) {
  const sides = [], side = (w, f) => {
    const who = g.ps.map((p, i) => i).filter((i) => f(g.ps[i], i)), add = (k) => who.reduce((a, i) => a + Math.max(0, g.ps[i][k]), 0);
    if (who.length) sides.push({ w, who, hp: add('hp'), max: add('max') });
  };
  side('law', (p) => p.role === 'sheriff' || p.role === 'deputy');
  side('outlaw', (p) => p.role === 'outlaw');
  g.ps.forEach((t, j) => t.role === 'traitor' && side('traitor', (p, i) => i === j));
  const than = (a, b) => (g.ps.length === 2 ? b.hp - a.hp : b.hp * a.max - a.hp * b.max);
  sides.sort(than);
  const first = sides.filter((s) => !than(sides[0], s)), even = first.length > 1 && first.some((s) => s.w !== 'traitor');
  const w = even ? 'draw' : first[0].w;
  g.sides = sides;
  finish(g, w, even ? [] : first.flatMap((s) => s.who));
  say(g, w === 'law' ? m`Đã xào bài ${MIXES} lần nên so máu: phe luật pháp thắng!` : w === 'outlaw' ? m`Đã xào bài ${MIXES} lần nên so máu: Kẻ cướp thắng!` : w === 'traitor' ? m`Đã xào bài ${MIXES} lần nên so máu: Kẻ phản bội thắng!` : m`Đã xào bài ${MIXES} lần nên so máu: ngang nhau, ván này hòa.`);
}
function finish(g, w, winners) {
  Object.assign(g, { phase: 'over', winner: w, winners });
  g.q = [];
  g.discard.push(...g.store);
  g.store = [];
  if (g.gear) g.shopUsed.push(g.gear);
  g.gear = null;
  fx(g, { k: 'win', w });
}

/* ---------- Playing cards ---------- */
// The cards of the basic game whose targets() and effects are spelled out one by one; the rest go through aims().
const OLD = Object.fromEntries(['shot', 'dodge', 'beer', 'saloon', 'store', 'volley', 'ambush', 'mail', 'coach', 'duel', 'steal', 'sabot', 'jail'].map((k) => [k, 1]));
const needs = (c) => !!CARDS[c.k].bang || ['cone', 'cancan', 'rag'].includes(c.k); // somebody has to be chosen
// Whom a card of Dodge City, from the hand or a green one, may be turned on: null = not now, [] = nobody to choose.
function aims(g, i, c) {
  const p = g.ps[i], d = CARDS[c.k], others = othersFrom(g, i).filter((j) => !immune(g, j, c)), rich = (j) => g.ps[j].hand.length || g.ps[j].eq.length;
  if (d.miss) return null;
  if (d.bang) return others.filter((j) => d.bang === 'any' || dist(g, i, j) <= (d.bang === 'gun' ? range(g, p) : 1));
  if (c.k === 'rag' || c.k === 'cone' || c.k === 'cancan') return others.filter(rich);
  if (c.k === 'whiskey' || c.k === 'canteen') return p.hp < p.max ? [] : null;
  if (c.k === 'tequila') {
    const hurt = [i, ...othersFrom(g, i)].filter((j) => g.ps[j].hp < g.ps[j].max);
    return hurt.length ? hurt : null;
  }
  return []; // fire, howit, pony
}
// The effect of such a card, once it is paid for.
function effect(g, i, c, t, pick) {
  const p = g.ps[i], d = CARDS[c.k], T = t != null ? g.ps[t] : null, hit = othersFrom(g, i).filter((j) => !immune(g, j, c));
  if (d.bang) shoot(g, i, t, cn(c));
  else if (c.k === 'rag' || c.k === 'cone') grab(g, i, t, pick, true, cn(c));
  else if (c.k === 'cancan') grab(g, i, t, pick, false, cn(c));
  else if (c.k === 'whiskey' || c.k === 'canteen') say(g, m`${p.name} uống ${cn(c)} (+${heal(g, i, c.k === 'canteen' ? 1 : 2)} máu).`);
  else if (c.k === 'tequila') say(g, m`${p.name} mời ${T.name} Tequila (+${heal(g, t, 1)} máu).`);
  else if (c.k === 'pony') {
    draw(g, i, 3);
    say(g, m`${p.name} dùng ${cn(c)}: rút 3 lá.`);
  } else if (c.k === 'howit') {
    say(g, m`${p.name} nã ${cn(c)} vào cả bàn!`);
    hit.forEach((j) => g.q.push({ kind: 'shot', who: j, by: i, src: 'card', card: c.k, need: 1 }));
  } else if (c.k === 'fire') {
    say(g, m`${p.name} đánh Brawl: mọi người khác mất 1 lá.`);
    hit.forEach((j) => g.q.push({ kind: 'brawl', who: i, by: i, t: j }));
  }
  if (d.then) draw(g, i, 1);
}
// An attack that a Missed! answers and that is not a Bang! card.
function shoot(g, i, t, name) {
  say(g, m`${N(g, i)} dùng ${name} bắn ${N(g, t)}!`);
  fx(g, { k: 'fire', who: i, t });
  g.q.push({ kind: 'shot', who: t, by: i, src: 'card', name, need: 1 });
}
// One card of somebody's: yours (mine), or thrown away.
function canGrab(g, t, pick) {
  if (pick === 'hand' ? !g.ps[t].hand.length : !g.ps[t].eq.some((x) => x.id === pick)) fail('Hãy chọn lá trên tay hoặc một món trước mặt họ.');
}
function grab(g, i, t, pick, mine, name) {
  const p = g.ps[i], T = g.ps[t], x = pick === 'hand' ? randomOut(T.hand) : takeFrom(T.eq, pick);
  if (mine) {
    keep(p, x);
    say(g, pick === 'hand' ? m`${p.name} dùng ${name} lên ${T.name}: lấy 1 lá trên tay.` : m`${p.name} dùng ${name} lên ${T.name}: lấy ${cn(x)}.`);
  } else {
    toss(g, x);
    say(g, pick === 'hand' ? m`${p.name} dùng ${name} lên ${T.name}: ${T.name} mất ${cn(x)} trên tay.` : m`${p.name} dùng ${name} lên ${T.name}: ${T.name} mất ${cn(x)}.`);
  }
  fx(g, { k: mine ? 'steal' : 'sabot', who: i, from: t });
}
function openStore(g, i, name) {
  const al = [i, ...othersFrom(g, i)];
  for (let n = 0; n < al.length; n++) {
    const x = drawCard(g);
    if (x) g.store.push(x);
  }
  say(g, m`${N(g, i)} dùng ${name}: lật ${g.store.length} lá, mỗi người chọn 1.`);
  al.forEach((j) => g.q.push({ kind: 'store', who: j, by: i }));
}
// A green card that has lain in front of you since an earlier turn.
function useGreen(g, i, id, t, pick) {
  const p = g.ps[i], c = greens(g, p, false).find((x) => x.id === id), ts = c && aims(g, i, c);
  if (!ts) fail('Chưa dùng được lá này lúc này.');
  if (ts.length ? !ts.includes(t) : needs(c)) fail('Không có ai trong tầm.');
  if (['cone', 'cancan'].includes(c.k)) canGrab(g, t, pick);
  toss(g, takeFrom(p.eq, id));
  g.played++;
  fx(g, { k: 'play', who: i, card: c, t });
  effect(g, i, c, t, pick);
}
// Legal targets of a card for player i: null = cannot play now, [] = no target needed.
export function targets(g, i, c) {
  const p = g.ps[i];
  if (g.phase !== 'play' || g.turn !== i || g.st !== 'main' || g.q.length) return null;
  const others = othersFrom(g, i).filter((j) => !immune(g, j, c));
  const k = kindOf(g, p, c), d = CARDS[k];
  if (d.green) return has(p, k) ? null : []; // laying it down; aims() is for using it
  if (d.plus && p.hand.length < 2) return null;
  if (!(k in OLD)) return d.eq === 'self' ? (has(p, k) ? null : []) : aims(g, i, c);
  const hasCards = (j) => g.ps[j].hand.length || g.ps[j].eq.length;
  switch (k) {
    case 'shot':
      if (ev(g, 'sunday') || g.shots >= shotLimit(g, p)) return null;
      return others.filter((j) => dist(g, i, j) <= range(g, p));
    case 'dodge':
      return null;
    case 'beer':
      return p.hp < p.max && beerHeal(g, p) > 0 ? [] : null;
    case 'saloon':
      return g.ps.some((q) => q.alive && q.hp < q.max) ? [] : null;
    case 'store':
    case 'volley':
    case 'ambush':
    case 'mail':
    case 'coach':
      return [];
    case 'duel':
      return othersFrom(g, i);
    case 'steal':
      return others.filter((j) => dist(g, i, j) <= 1 && hasCards(j));
    case 'sabot':
      return others.filter(hasCards);
    case 'jail':
      return others.filter((j) => (g.ps[j].role !== 'sheriff' || g.ps.length === 2) && !has(g.ps[j], 'jail'));
  }
  if (CARDS[k].eq === 'self') return has(p, k) ? null : [];
  return null;
}

function playCard(g, i, id, t, pick, plus) {
  const p = g.ps[i];
  const c = p.hand.find((x) => x.id === id);
  if (!c) fail('Bạn không có lá đó.');
  const ts = targets(g, i, c);
  if (!ts) fail(whyNot(g, i, c));
  const k = kindOf(g, p, c);
  if (ts.length && !ts.includes(t)) fail('Không nhắm vào người đó được.');
  if (!ts.length && (['shot', 'duel', 'steal', 'sabot', 'jail'].includes(k) || (!CARDS[k].green && needs(c)))) fail('Không có ai trong tầm.');
  const T = t != null ? g.ps[t] : null;
  if (k === 'steal' || k === 'sabot' || k === 'rag') canGrab(g, t, pick);
  const paid = CARDS[k].plus ? p.hand.find((x) => x.id === plus && x !== c) : null;
  if (CARDS[k].plus && !paid) fail('Hãy chọn thêm một lá khác để bỏ cùng.');
  takeFrom(p.hand, id);
  if (paid) toss(g, takeFrom(p.hand, plus));
  g.played++;
  fx(g, { k: 'play', who: i, card: c, t });
  const eqd = CARDS[k].eq;
  if (eqd === 'self') {
    if (CARDS[k].w) {
      const old = weapon(p);
      if (old) toss(g, takeFrom(p.eq, old.id));
    }
    if (CARDS[k].green) c.fresh = true;
    p.eq.push(c);
    say(g, m`${p.name} đặt ${cn(c)} trước mặt mình.`);
    return;
  }
  if (eqd === 'other') {
    T.eq.push(c);
    say(g, m`${p.name} đặt ${cn(c)} trước mặt ${T.name}.`);
    return;
  }
  toss(g, c);
  if (!(k in OLD)) return effect(g, i, c, t, pick);
  const others = othersFrom(g, i), hit = others.filter((j) => !immune(g, j, c));
  switch (k) {
    case 'shot':
      g.shots++;
      say(g, c.k === 'dodge' ? m`${p.name} dùng Missed! làm Bang! vào ${T.name}!` : m`${p.name} đánh Bang! vào ${T.name}!`);
      g.q.push({ kind: 'shot', who: t, by: i, src: 'shot', need: 1 + (is(g, p, 'bay-tia') ? 1 : 0) });
      break;
    case 'beer':
      say(g, m`${p.name} uống ${cn(c)} (+${heal(g, i, beerHeal(g, p))} máu).`);
      beerDrunk(g);
      break;
    case 'saloon':
      g.ps.forEach((q, j) => q.alive && heal(g, j, 1));
      say(g, m`${p.name} đánh Saloon: mọi người hồi 1 máu.`);
      break;
    case 'store':
      openStore(g, i, cn(c));
      break;
    case 'volley':
      say(g, m`${p.name} đánh Gatling vào cả bàn!`);
      hit.forEach((j) => g.q.push({ kind: 'shot', who: j, by: i, src: 'volley', need: 1 }));
      break;
    case 'ambush':
      say(g, m`${p.name} đánh Indians!: ai không bỏ được Bang! sẽ mất 1 máu.`);
      hit.forEach((j) => g.q.push({ kind: 'ambush', who: j, by: i }));
      break;
    case 'duel':
      say(g, m`${p.name} thách ${T.name} đấu Duel!`);
      g.q.push({ kind: 'duel', who: t, other: i, by: i });
      break;
    case 'steal':
    case 'sabot':
      grab(g, i, t, pick, k === 'steal', cn(c));
      break;
    case 'mail':
      draw(g, i, 2);
      say(g, m`${p.name} đánh Stagecoach: rút 2 lá.`);
      break;
    case 'coach':
      draw(g, i, 3);
      say(g, m`${p.name} đánh Wells Fargo: rút 3 lá.`);
      break;
  }
}

function whyNot(g, i, c) {
  const p = g.ps[i];
  if (g.turn !== i) return m('Chưa tới lượt bạn.');
  if (g.q.length) return m('Đang chờ người khác phản ứng.');
  if (g.st !== 'main') return m('Chưa đánh bài được lúc này.');
  switch (kindOf(g, p, c)) {
    case 'shot':
      if (ev(g, 'sunday')) return m('The Sermon: không ai được đánh Bang!');
      return g.shots >= shotLimit(g, p) ? m`Mỗi lượt chỉ được đánh Bang! ${shotLimit(g, p)} lần.` : m('Không ai trong tầm bắn.');
    case 'dodge':
    case 'duck':
      return m('Lá này chỉ dùng khi bị tấn công.');
    case 'beer':
      return p.hp >= p.max ? m('Bạn đang đầy máu.') : m('Bia không có tác dụng lúc này.');
    case 'whiskey':
      if (p.hp >= p.max) return m('Bạn đang đầy máu.');
      break;
    case 'saloon':
      return m('Ai cũng đầy máu.');
  }
  if (CARDS[c.k].plus && p.hand.length < 2) return m('Cần thêm một lá khác trên tay để bỏ cùng.');
  if (c.k === 'tequila') return m('Ai cũng đầy máu.');
  return CARDS[c.k].eq === 'self' ? m('Bạn đã có món này trước mặt.') : m('Không dùng được lá này lúc này.');
}

/* ---------- Gold Rush: equipment ---------- */
// Every way to use a piece of equipment right now: { as, t, pick }, each only where there is a choice.
export function gearMoves(g, i, k) {
  const p = g.ps[i], others = othersFrom(g, i), all = [i, ...others];
  const cards = (as, list) => list.flatMap((t) => [...(g.ps[t].hand.length ? [{ as, t, pick: 'hand' }] : []), ...g.ps[t].eq.map((c) => ({ as, t, pick: c.id }))]);
  switch (k) {
    case 'sip':
      return all.filter((t) => g.ps[t].hp < g.ps[t].max).map((t) => ({ t }));
    case 'bottle': // a Panic!, a Beer or a Bang!, but none of those cards
      return [...(p.hp < p.max ? [{ as: 'beer' }] : []), ...others.filter((t) => dist(g, i, t) <= range(g, p)).map((t) => ({ as: 'shot', t })), ...cards('steal', others.filter((t) => dist(g, i, t) <= 1))];
    case 'pard': // a General Store, a Duel or a Cat Balou
      return [{ as: 'store' }, ...others.map((t) => ({ as: 'duel', t })), ...cards('sabot', others)];
    case 'tonic':
      return p.hp < p.max ? [{}] : [];
    case 'whistle':
    case 'rush':
      return [{}];
    case 'wanted':
      return all.filter((t) => !item(g.ps[t], k)).map((t) => ({ t }));
  }
  return item(p, k) ? [] : [{}];
}
const findMove = (g, i, k, a) => {
  const same = (x, y) => (x ?? null) === (y ?? null), list = gearMoves(g, i, k);
  return list.find((v) => same(v.as, a.as) && same(v.t, a.t) && same(v.pick, a.pick));
};
// Pretty Luzena pays one nugget less for one piece a turn.
const price = (g, i, k) => ITEMS[k].cost - (is(g, g.ps[i], 'luzena') && !g.used.luzena ? 1 : 0);

function buy(g, i, slot, a) {
  const p = g.ps[i], it = g.shop[slot];
  if (!g.o.gold || !it) fail('Không có món đó.');
  const cost = price(g, i, it.k);
  if (p.gold < cost) fail(m`Cần ${cost} vàng.`);
  const mv = findMove(g, i, it.k, a);
  if (!mv) fail(gearMoves(g, i, it.k).length ? 'Hãy chọn cách dùng món này.' : ITEMS[it.k].perm ? 'Bạn đã có món này.' : 'Món này chưa dùng được lúc này.');
  p.gold -= cost;
  if (cost < ITEMS[it.k].cost) g.used.luzena = true;
  g.shop.splice(slot, 1);
  say(g, m`${p.name} mua ${m(ITEMS[it.k].n)} (${cost} vàng).`);
  useGear(g, i, it, mv);
  refillShop(g);
}
function useGear(g, i, it, { as, t, pick }) {
  const p = g.ps[i], k = it.k, name = m(ITEMS[k].n);
  fx(g, { k: 'buy', who: i, item: k });
  if (ITEMS[k].perm) {
    g.ps[t ?? i].items.push(it);
    if (k === 'wanted') say(g, m`${N(g, t)} bị treo lệnh Wanted.`);
    return;
  }
  g.shopUsed.push(it);
  if (k === 'sip') say(g, m`${N(g, t)} được một ly: hồi ${heal(g, t, 1)} máu.`);
  if (as === 'beer') say(g, m`${p.name} tu ${name}: hồi ${heal(g, i, 1)} máu.`);
  if (as === 'shot') shoot(g, i, t, name);
  if (as === 'steal' || as === 'sabot') grab(g, i, t, pick, as === 'steal', name);
  if (as === 'store') openStore(g, i, name);
  if (as === 'duel') {
    say(g, m`${p.name} dùng ${name} thách ${N(g, t)} đấu Duel!`);
    g.q.push({ kind: 'duel', who: t, other: i, by: i });
  }
  if (k === 'whistle') draw(g, i, 4);
  if (k === 'tonic') {
    const cards = [];
    for (let n = 4 + (is(g, p, 'thay-dong') ? 1 : 0) + (item(p, 'charm') ? 1 : 0); n > 0; n--) {
      const c = drawCard(g);
      if (!c) break;
      cards.push(c);
      toss(g, c);
    }
    const h = heal(g, i, new Set(cards.map((c) => suitOf(g, c))).size);
    say(g, m`${p.name} lật ${join(cards.map(cardStr))} cho Rhum: hồi ${h} máu.`);
  }
  if (k === 'rush') {
    heal(g, i, p.max);
    say(g, m`${p.name} trúng mạch vàng: đầy máu và chơi lại một lượt mới.`);
    g.again = true;
    endTurn(g, i);
  }
}
// Black cards in front of others that this player can pay to have thrown away: one nugget more than they cost.
const strips = (g, i) => (g.o.gold ? othersFrom(g, i).flatMap((t) => g.ps[t].items.filter((x) => g.ps[i].gold > ITEMS[x.k].cost).map((x) => ({ t, k: x.k, cost: ITEMS[x.k].cost + 1 }))) : []);
function strip(g, i, t, k) {
  const s = strips(g, i).find((x) => x.t === t && x.k === k), T = g.ps[t];
  if (!s) fail('Bạn chưa đủ vàng để phá món đó.');
  g.ps[i].gold -= s.cost;
  g.shopUsed.push(...T.items.splice(T.items.findIndex((x) => x.k === k), 1));
  say(g, m`${N(g, i)} trả ${s.cost} vàng để phá ${m(ITEMS[k].n)} của ${T.name}.`);
}
// On their own turn anybody may turn Beer into a nugget instead of drinking it.
const canPan = (g, p) => g.o.gold && !ev(g, 'heat') && count(p, 'beer') > 0;
function beerForGold(g, i, id) {
  const p = g.ps[i], c = canPan(g, p) && p.hand.find((x) => x.id === id && x.k === 'beer');
  if (!c) fail('Cần một lá Beer để đổi lấy vàng.');
  toss(g, takeFrom(p.hand, id));
  p.gold++;
  g.played++;
  say(g, m`${p.name} đổi 1 Beer lấy 1 vàng.`);
  beerDrunk(g);
}

/* ---------- Abilities used at will in one's own turn ---------- */
// What player i could do now besides playing cards: { k, cards: how many to choose from the hand, ids: which ones
// will do, t: whom to aim at }.
export function skills(g, i) {
  const p = g.ps[i], n = p.hand.length, r = [], near = othersFrom(g, i).filter((j) => dist(g, i, j) <= range(g, p));
  if (is(g, p, 'tu-nhan') && p.hp < p.max && n > 1) r.push({ k: 'sid', cards: 2 });
  if (is(g, p, 'cuoi-khay') && p.hp > 1) r.push({ k: 'chuck' });
  if (is(g, p, 'jose') && (g.used.jose || 0) < 2 && p.hand.some(blue)) r.push({ k: 'jose', cards: 1, ids: p.hand.filter(blue).map((c) => c.id) });
  if (is(g, p, 'doc') && !g.used.doc && n > 1 && near.length) r.push({ k: 'doc', cards: 2, t: near });
  if (!g.o.gold) return r;
  if (is(g, p, 'jacky') && p.gold > 1 && near.length) r.push({ k: 'jacky', t: near });
  if (is(g, p, 'josh') && p.gold > 1 && g.shopDeck.length + g.shopUsed.length) r.push({ k: 'josh' });
  if (is(g, p, 'raddie') && p.gold && (g.used.raddie || 0) < 2) r.push({ k: 'raddie' });
  if (item(p, 'pan') && p.gold && (g.used.pan || 0) < 2) r.push({ k: 'pan' });
  if (item(p, 'sack') && p.gold > 1 && p.hp < p.max) r.push({ k: 'sack' });
  return r;
}
function useSkill(g, i, k, ids, t) {
  const p = g.ps[i], s = skills(g, i).find((x) => x.k === k);
  if (!s) fail('Bạn không dùng tài này được lúc này.');
  const cards = ids.map((x) => p.hand.find((c) => c.id === x));
  if (s.cards && (new Set(ids).size !== s.cards || !cards.every((c) => c && (!s.ids || s.ids.includes(c.id))))) fail(s.cards > 1 ? 'Hãy chọn đúng 2 lá để bỏ.' : 'Hãy chọn một lá trang bị viền xanh dương để bỏ.');
  if (s.t && !s.t.includes(t)) fail('Không nhắm vào người đó được.');
  const name = p.name, pay = () => ids.forEach((x) => toss(g, takeFrom(p.hand, x)));
  if (k === 'sid') return sidHeals(g, i, ids);
  if (k === 'doc') {
    if (cards.every((c) => immune(g, t, c))) fail('Hai lá ♦ không làm gì được người đó: hãy bỏ ít nhất một lá chất khác.');
    g.used.doc = true;
    pay();
    return shoot(g, i, t, m('2 lá bài'));
  }
  g.used[k] = (g.used[k] || 0) + 1;
  if (k === 'chuck') {
    p.hp--;
    fx(g, { k: 'hit', who: i, n: 1, by: null });
    say(g, m`${name} chịu mất 1 máu để rút 2 lá.`);
    draw(g, i, 2);
  } else if (k === 'jose') {
    pay();
    say(g, m`${name} bỏ ${cn(cards[0])} để rút 2 lá.`);
    draw(g, i, 2);
  } else if (k === 'jacky') {
    p.gold -= 2;
    shoot(g, i, t, m('2 vàng'));
  } else if (k === 'josh') {
    p.gold -= 2;
    g.gear = nextGear(g);
    say(g, m`${name} trả 2 vàng, lật được ${m(ITEMS[g.gear.k].n)}.`);
    g.q.push({ kind: 'gear', who: i, by: null });
  } else if (k === 'raddie' || k === 'pan') {
    p.gold--;
    say(g, m`${name} trả 1 vàng để rút 1 lá.`);
    draw(g, i, 1);
  } else if (k === 'sack') {
    p.gold -= 2;
    heal(g, i, 1);
    say(g, m`${name} mở Rucksack: trả 2 vàng, hồi 1 máu.`);
  }
}

/* ---------- Actions ---------- */
// Whom and what a press was aimed at.
const aim = (a) => ({ as: a.as == null ? null : String(a.as), t: a.t == null ? null : +a.t, pick: a.pick === 'hand' ? 'hand' : a.pick == null ? null : +a.pick });
export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot && !p.left).map((p) => ({ id: p.id, name: p.name })));
    for (const k of Object.keys(g)) delete g[k];
    return Object.assign(g, fresh);
  }
  const me = g.ps.findIndex((p) => p.id === pid);
  if (me < 0 || g.phase !== 'play') return;
  const P = g.ps[me];
  if (!P.alive) fail('Bạn đã bị loại, hãy theo dõi ván chơi.');
  const id = a.id == null ? null : +a.id;
  if (a.k === 'resp') {
    if (!g.q.length || g.q[0].who !== me) fail('Không có gì để phản ứng.');
    respond(g, String(a.use), id, aim(a));
    return pump(g);
  }
  if (g.turn !== me) fail('Chưa tới lượt bạn.');
  if (g.q.length) fail('Đang chờ người khác phản ứng.');
  if (a.k === 'discard') {
    if (g.st !== 'discard') return;
    const ids = [...new Set((Array.isArray(a.ids) ? a.ids : []).map(Number))];
    const need = P.hand.length - handLimit(g, P);
    if (ids.length !== need || !ids.every((x) => P.hand.some((c) => c.id === x))) fail(m`Hãy chọn đúng ${need} lá để bỏ.`);
    ids.forEach((x) => toss(g, takeFrom(P.hand, x)));
    say(g, m`${P.name} bỏ ${need} lá cho vừa giới hạn.`);
    finishTurn(g, me);
    return pump(g);
  }
  if (g.st !== 'main') fail('Chưa đánh bài được lúc này.');
  switch (a.k) {
    case 'play':
      playCard(g, me, id, aim(a).t, aim(a).pick, a.plus == null ? null : +a.plus);
      break;
    case 'use':
      useGreen(g, me, id, aim(a).t, aim(a).pick);
      break;
    case 'end':
      endTurn(g, me);
      break;
    case 'skill':
      useSkill(g, me, String(a.s), (Array.isArray(a.ids) ? a.ids : []).map(Number), aim(a).t);
      break;
    case 'gold':
      beerForGold(g, me, id);
      break;
    case 'buy':
      buy(g, me, +a.i, aim(a));
      break;
    case 'strip':
      strip(g, me, aim(a).t, String(a.item));
      break;
    default:
      return;
  }
  pump(g);
}

/* ---------- Bots ---------- */
function score(g, i, j) {
  const me = g.ps[i],
    t = g.ps[j];
  const late = g.round > 20 ? 3 : 0;
  switch (me.role) {
    case 'sheriff':
      return t.rep * 2 + late;
    case 'deputy':
      return t.role === 'sheriff' ? -100 : t.rep * 2 + late;
    case 'outlaw':
      return t.role === 'sheriff' ? 10 : -t.rep + late;
    default:
      if (t.role === 'sheriff') return nAlive(g) <= 2 ? 10 : -50;
      return t.rep * 2 + late;
  }
}
function best(g, i, ts, min = 0) {
  let b = null,
    bs = -Infinity;
  for (const j of ts) {
    const s = score(g, i, j) + Math.random() * 0.9;
    if (s > bs) [b, bs] = [j, s];
  }
  return bs >= min ? b : null;
}
const VALUE = { dodge: 7, duck: 8, beer: 8, whiskey: 5, shot: 6, barrel: 5, volley: 5, ambush: 5, duel: 4, coach: 5, mail: 4, store: 3, saloon: 3, bible: 6, hat: 5, plate: 5, sombrero: 5, pony: 6, howit: 5, punch: 4, spring: 4, buffalo: 5, pepper: 5, derr: 5, knife: 4, cone: 5, cancan: 5 };
const val = (c) => VALUE[c.k] ?? 3;
function areaOk(g, i) {
  const r = g.ps[i].role;
  if (r === 'sheriff' || r === 'outlaw') return true;
  const sh = g.ps.find((p) => p.role === 'sheriff');
  return sh.hp >= 3 || (r === 'traitor' && nAlive(g) <= 2);
}
function stealPick(T) {
  const good = T.eq.filter((c) => c.k !== 'jail' && c.k !== 'dyn');
  if (good.length && (!T.hand.length || Math.random() < 0.6)) return rnd(good).id;
  return T.hand.length ? 'hand' : T.eq[0].id;
}

export function botMove(g, i) {
  const p = g.ps[i];
  const opts = p.hand.map((c) => ({ c, t: targets(g, i, c) })).filter((o) => o.t);
  const find = (k) => opts.find((o) => o.c.k === k);
  for (const o of opts) {
    const d = CARDS[o.c.k];
    if (d.eq !== 'self') continue;
    if (d.w) {
      const cur = weapon(p);
      const cr = cur ? CARDS[cur.k].w : 1;
      if (d.w > cr || (!cur && d.rapid)) return { c: o.c };
      continue;
    }
    if (o.c.k === 'dyn' && (p.hp < 3 || Math.random() < 0.5)) continue;
    return { c: o.c };
  }
  const spare = (c) => p.hand.filter((x) => x !== c).sort((x, y) => val(x) - val(y))[0]?.id; // what to pay with
  if (p.hp < p.max) for (const k of ['beer', 'whiskey', 'saloon']) if (find(k)) return { c: find(k).c, plus: spare(find(k).c) };
  if (p.hp < p.max && find('tequila')) return { c: find('tequila').c, t: i, plus: spare(find('tequila').c) };
  for (const k of ['coach', 'mail', 'store']) if (find(k)) return { c: find(k).c };
  // What lies ready in front of it.
  for (const c of greens(g, p, false)) {
    const ts = aims(g, i, c);
    if (!ts) continue;
    if (c.k === 'canteen' || c.k === 'pony' || (c.k === 'howit' && areaOk(g, i))) return { use: c.id };
    const t = ts.length ? best(g, i, ts, 0.2) : null;
    if (t != null) return { use: c.id, t, pick: CARDS[c.k].bang ? null : stealPick(g.ps[t]) };
  }
  if (find('jail')) {
    const t = best(g, i, find('jail').t, 1);
    if (t != null) return { c: find('jail').c, t };
  }
  for (const k of ['steal', 'sabot', 'rag']) {
    const o = find(k);
    const t = o && best(g, i, o.t, 0.3);
    if (t != null) return { c: o.c, t, pick: stealPick(g.ps[t]), plus: spare(o.c) };
  }
  for (const k of ['volley', 'ambush', 'fire']) if (find(k) && areaOk(g, i)) return { c: find(k).c, plus: spare(find(k).c) };
  for (const k of ['duel', 'punch', 'spring', 'shot', 'dodge']) {
    const o = find(k); // a Missed! is only here when Calamity Janet holds it
    const t = o && best(g, i, o.t, 0);
    if (t != null) return { c: o.c, t, plus: spare(o.c) };
  }
  return null;
}
// The best way to use a piece of equipment, or nothing worth it.
function botGear(g, i, k) {
  const p = g.ps[i], all = gearMoves(g, i, k), foe = (as) => {
    const list = all.filter((v) => v.as === as), t = best(g, i, [...new Set(list.map((v) => v.t))], 0.3);
    return t == null ? null : list.find((v) => v.t === t);
  };
  if (k === 'sip') return all.find((v) => v.t === i);
  if (k === 'bottle') return all.find((v) => v.as === 'beer') || foe('shot') || foe('steal');
  if (k === 'pard') return foe('duel') || foe('sabot') || all.find((v) => v.as === 'store');
  if (k === 'wanted') return foe(undefined);
  if (k === 'tonic') return p.max - p.hp > 1 ? all[0] : null;
  if (k === 'rush') return p.max - p.hp > 1 ? all[0] : null;
  return all[0];
}
// One use of an ability, if it is worth it. Returns whether it did anything.
function botSkill(g, i) {
  const p = g.ps[i], low = p.hand.slice().sort((x, y) => val(x) - val(y));
  for (const s of skills(g, i)) {
    const t = s.t ? best(g, i, s.t, 0.5) : null;
    if (s.k === 'sid' && low.length > 3) useSkill(g, i, 'sid', low.slice(0, 2).map((c) => c.id));
    else if (s.k === 'chuck' && p.hp > 3 && low.length < 3) useSkill(g, i, 'chuck', []);
    else if (s.k === 'jose') useSkill(g, i, 'jose', [s.ids[0]]);
    else if (s.k === 'doc' && t != null && low.length > 3 && low.slice(0, 2).some((c) => !immune(g, t, c))) useSkill(g, i, 'doc', low.slice(0, 2).map((c) => c.id), t);
    else if (s.k === 'jacky' && t != null) useSkill(g, i, 'jacky', [], t);
    else if (s.k === 'josh' && p.gold > 3) useSkill(g, i, 'josh', []);
    else if ((s.k === 'raddie' || s.k === 'pan') && low.length < p.hp) useSkill(g, i, s.k, []);
    else if (s.k === 'sack') useSkill(g, i, 'sack', []);
    else continue;
    return true;
  }
  return false;
}

function botBuy(g, i) {
  const p = g.ps[i];
  if (!g.o.gold) return false;
  for (let k = 0; k < g.shop.length; k++) {
    const mv = price(g, i, g.shop[k].k) <= p.gold && botGear(g, i, g.shop[k].k);
    if (!mv) continue;
    buy(g, i, k, mv);
    return true;
  }
  const beer = p.hp >= p.max && p.hand.length > handLimit(g, p) && canPan(g, p) && p.hand.find((c) => c.k === 'beer');
  if (beer) beerForGold(g, i, beer.id);
  return !!beer;
}

function botRespond(g, a) {
  const o = askOpts(g, a);
  const p = g.ps[a.who];
  if (a.kind === 'store') {
    const c = g.store.slice().sort((x, y) => val(y) - val(x))[0];
    return respond(g, 'pick', c.id);
  }
  if (a.kind === 'kit') return respond(g, 'pick', a.ids.map((x) => g.deck.find((c) => c.id === x)).sort((x, y) => val(y) - val(x))[0].id);
  if (a.kind === 'copy') return respond(g, 'pick', rnd(othersFrom(g, a.who)));
  if (a.kind === 'dutch') return respond(g, 'pick', p.hand.filter((c) => a.ids.includes(c.id)).sort((x, y) => val(x) - val(y))[0]?.id);
  if (a.kind === 'brawl') {
    const x = stealPick(g.ps[a.t]);
    return x === 'hand' ? respond(g, 'hand') : respond(g, 'eq', x);
  }
  if (a.kind === 'pat') {
    const c = othersFrom(g, a.who).flatMap((j) => (score(g, a.who, j) > 0 ? g.ps[j].eq : [])).find((x) => CARDS[x.k].w > 2 || x.k === 'pony');
    return c ? respond(g, 'card', c.id) : respond(g, 'deck');
  }
  if (a.kind === 'gear') {
    const mv = botGear(g, a.who, g.gear.k);
    return mv ? respond(g, 'use', null, mv) : respond(g, 'drop');
  }
  if (a.kind === 'pedro') return respond(g, val(g.discard.at(-1)) >= 6 ? 'top' : 'deck');
  if (a.kind === 'jesse') {
    const t = best(g, a.who, othersFrom(g, a.who).filter((j) => g.ps[j].hand.length), 0.5);
    return respond(g, t == null ? 'deck' : 'hand', t);
  }
  for (const u of ['dodge', 'beer', 'sack', 'sid', 'shot']) if (o.includes(u)) return respond(g, u);
  respond(g, 'take');
}

function botDiscard(g, i) {
  const p = g.ps[i];
  const need = p.hand.length - handLimit(g, p);
  p.hand
    .slice()
    .sort((x, y) => val(x) - val(y))
    .slice(0, need)
    .forEach((c) => toss(g, takeFrom(p.hand, c.id)));
  if (need > 0) say(g, m`${p.name} bỏ ${need} lá cho vừa giới hạn.`);
  finishTurn(g, i);
}

// One decision for whoever the game waits on. idle: a human who timed out.
export function botStep(g, idle = false) {
  if (g.phase !== 'play') return false;
  if (g.q.length) botRespond(g, g.q[0]);
  else {
    const i = g.turn;
    if (g.st === 'discard') botDiscard(g, i);
    else if (g.st !== 'main') return false;
    else if (idle) {
      say(g, m`${N(g, i)} để quá giờ, tự hết lượt.`);
      endTurn(g, i);
      if (g.st === 'discard') botDiscard(g, i);
    } else {
      const mv = botSkill(g, i) ? 'done' : botMove(g, i);
      if (mv === 'done') ;
      else if (mv?.use != null) useGreen(g, i, mv.use, mv.t ?? null, mv.pick ?? null);
      else if (mv) playCard(g, i, mv.c.id, mv.t ?? null, mv.pick ?? null, mv.plus ?? null);
      else if (!botBuy(g, i)) endTurn(g, i);
    }
  }
  pump(g);
  return true;
}

export const waitingOn = (g) => (g.q.length ? g.q[0].who : g.turn);

/* ---------- Ranked matches ---------- */
// Who won, as player ids; null while the game goes on.
export const outcome = (g) => (g.phase === 'over' ? g.winners.map((i) => g.ps[i].id) : null);
// Is this player out of the game, free to go?
export const isOut = (g, pid) => g.ps.find((p) => p.id === pid)?.alive === false;
// A player walks out: a bot plays on for them, so their side is not a gun short.
export function gone(g, pid) {
  const p = g.ps.find((q) => q.id === pid);
  if (!p || p.bot) return;
  p.bot = true;
  if (g.phase === 'play' && p.alive) say(g, m`${p.name} bỏ ván, máy chơi thay.`);
}

// The same at a table of friends: they are out of the game, their role is shown, their cards go to the discard pile and
// nobody is rewarded. Only for the sheriff, whose fall would end it for everybody, a bot sits down.
export function leave(g, pid) {
  const i = g.ps.findIndex((q) => q.id === pid), p = g.ps[i];
  if (!p || p.bot) return;
  if (g.phase !== 'play' || !p.alive) return void (p.left = true);
  if (p.role === 'sheriff') {
    p.bot = true;
    return say(g, m`${p.name} rời bàn, máy chơi thay Cảnh sát trưởng.`);
  }
  p.left = true;
  p.alive = false;
  p.hp = 0;
  fx(g, { k: 'die', who: i, role: p.role });
  say(g, m`${p.name} rời bàn. Vai thật: ${m(ROLE_N[p.role])}.`);
  for (const c of [...p.hand.splice(0), ...p.eq.splice(0)]) toss(g, c);
  g.shopUsed.push(...p.items.splice(0));
  p.gold = 0;
  g.q = g.q.filter((a) => a.who !== i && !(a.kind === 'duel' && a.other === i) && !(a.kind === 'brawl' && a.t === i) && !(a.by === i && ['shot', 'ambush', 'duel'].includes(a.kind)));
  if (g.gear && !g.q.some((a) => a.kind === 'gear')) {
    g.shopUsed.push(g.gear);
    g.gear = null;
  }
  if (!checkWin(g)) pump(g);
}

const patience = (g) => (g.q.length ? (g.rank ? RANK_ASK : ASK_TIMEOUT) : g.rank ? RANK_TURN : TURN_TIMEOUT);
export function nextTick(g) {
  if (g.phase !== 'play') return null;
  const w = g.ps[waitingOn(g)];
  if (w.bot) return BOT_DELAY;
  return Math.max(0, g.at + patience(g) - Date.now());
}

export function tick(g) {
  if (g.phase !== 'play') return false;
  const w = g.ps[waitingOn(g)];
  if (!w.bot && Date.now() < g.at + patience(g) - 50) return false;
  return botStep(g, !w.bot);
}

/* ---------- View ---------- */
export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid);
  const P = g.ps[me];
  const over = g.phase !== 'play';
  const a = g.q[0];
  const myTurn = !over && g.turn === me && !g.q.length && g.st !== 'pre';
  let ask = null;
  if (a && a.who === me) {
    ask = { kind: a.kind, by: a.by, need: a.kind === 'dying' ? 1 - P.hp : a.need || 1, src: a.src || null, other: a.other ?? null, opts: askOpts(g, a) };
    if (a.kind === 'kit') Object.assign(ask, { left: a.left, cards: a.ids.map((x) => g.deck.find((c) => c.id === x)) });
    if (a.kind === 'jesse') ask.list = othersFrom(g, me).filter((j) => g.ps[j].hand.length);
    if (a.kind === 'copy') ask.list = othersFrom(g, me);
    if (a.kind === 'dutch') ask.cards = P.hand.filter((c) => a.ids.includes(c.id));
    if (a.kind === 'pat') ask.table = g.ps.flatMap((q, t) => (q.alive ? q.eq.map((c) => ({ t, c })) : []));
    if (a.kind === 'brawl') ask.t = a.t;
    if (a.kind === 'gear') Object.assign(ask, { item: g.gear.k, moves: gearMoves(g, me, g.gear.k) });
    if (a.kind === 'shot') Object.assign(ask, { name: a.name || null, card: a.card || null, greens: greens(g, P, true) });
    // Cards in hand that answer this when tapped.
    const fit = { shot: asMiss(g, P), ambush: asShot(g, P), duel: asShot(g, P), dying: (c) => c.k === 'beer' }[a.kind], use = a.kind === 'shot' ? 'dodge' : a.kind === 'dying' ? 'beer' : 'shot';
    if (fit && ask.opts.includes(use)) Object.assign(ask, { use, ids: P.hand.filter(fit).map((c) => c.id) });
  }
  return {
    phase: g.phase,
    me,
    o: g.o,
    round: g.round,
    turn: g.turn,
    st: g.st,
    myTurn,
    ps: g.ps.map((p, j) => ({
      ...(p.left && { gone: true }),
      name: p.name,
      bot: p.bot,
      alive: p.alive,
      hp: p.hp,
      max: p.max,
      ch: p.ch,
      as: p.as || null,
      n: p.hand.length,
      eq: p.eq,
      gold: p.gold,
      items: p.items.map((x) => x.k),
      role: j === me || p.role === 'sheriff' || !p.alive || over ? p.role : null,
      d: P && P.alive && p.alive && j !== me ? dist(g, me, j) : null,
    })),
    hand: P ? P.hand : [],
    tg: P && myTurn && g.st === 'main' ? P.hand.map((c) => targets(g, me, c)) : [],
    why: P && myTurn && g.st === 'main' ? P.hand.map((c) => (targets(g, me, c) ? '' : whyNot(g, me, c))) : [],
    limit: P ? handLimit(g, P) : 0,
    cap: g.o.cap ? { at: g.mix || 0, max: MIXES } : null,
    sides: over ? g.sides || null : null,
    range: P ? range(g, P) : 1,
    shots: g.shots,
    shotLimit: P ? (Number.isFinite(shotLimit(g, P)) ? shotLimit(g, P) : 99) : 1,
    used: myTurn ? g.used : {},
    skills: myTurn && g.st === 'main' ? skills(g, me) : [],
    // Your green cards that can be used now, and on whom.
    uses: myTurn && g.st === 'main' ? Object.fromEntries(greens(g, P, false).map((c) => [c, aims(g, me, c)]).filter(([c, ts]) => ts && (ts.length || !needs(c))).map(([c, ts]) => [c.id, ts])) : {},
    beerGold: myTurn && g.st === 'main' && canPan(g, P),
    strips: myTurn && g.st === 'main' ? strips(g, me) : [],
    ask,
    wait: a ? { who: a.who, kind: a.kind, by: a.by } : null,
    store: g.store,
    top: g.discard[g.discard.length - 1] || null,
    deck: g.deck.length,
    ev: g.ev,
    evLeft: g.evDeck.length,
    // moves: the ways to use it, if it can be paid for now.
    shop: g.shop.map((x) => ({ k: x.k, cost: g.turn === me ? price(g, me, x.k) : ITEMS[x.k].cost, moves: myTurn && g.st === 'main' && P.gold >= price(g, me, x.k) ? gearMoves(g, me, x.k) : [] })),
    log: g.log.slice(-60),
    ...(g.rank && { until: over || g.ps[waitingOn(g)].bot ? null : g.at + patience(g) }),
    winner: g.winner,
    winners: g.winners,
    fx: g.fx,
  };
}
