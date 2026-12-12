// BANG!: a Wild West hidden-role shootout around a table. Server-authoritative; bots fill empty seats.
// Roles: Cảnh sát trưởng (revealed), Phó cảnh sát, Kẻ cướp, Kẻ phản bội. Seat distance limits who can be shot,
// equipment sits face up in front of each player, and draw checks ("rút kiểm tra") resolve jail, dynamite and barrels.
// Four optional packs, each a lobby toggle: High Noon (event deck), Gold Rush (gold and a shop),
// Dodge City characters (eight more) and Dodge City cards (seven new card types).
// Card, character and event names are those of BANG! wherever this game has a match; the rules are our own variant,
// and the internal keys (shot, dodge, ba-rau...) are older names that pictures and saved rooms still use.
import { m, loc, fail } from '../i18n.js';

export const title = 'BANG!';
export const minPlayers = 1;
export const maxPlayers = 8;
export const allowBots = true;

const BOT_DELAY = 950;
const ASK_TIMEOUT = 45000; // a human who does not answer an attack in time answers like a bot would
const TURN_TIMEOUT = 150000; // an idle human turn ends on its own
const RANK_ASK = 25000, RANK_TURN = 75000; // the same in a ranked match
const BOTS = loc(['Cáo Sa Mạc', 'Kền Kền', 'Xương Rồng', 'Bò Tót', 'Rắn Chuông', 'Linh Cẩu', 'Lạc Đà']); // read when a game is dealt, as the page may change its language

// eq: 'self' is equipment put in front of you, 'other' is put in front of someone else. w: weapon range.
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
  whiskey: { n: 'Whisky', plus: true }, // plus: costs another card from the hand
  trap: { n: 'Bẫy thú', eq: 'other' },
  hide: { n: 'Escape' },
  knife: { n: 'Knife' },
  shotgun: { n: 'Shotgun', eq: 'self', w: 2, pierce: true },
  swap: { n: 'Đổi chác' },
  fire: { n: 'Brawl', plus: true },
}, ['n']);
// The printed deck: 80 cards with the rank and suit each of them really has.
const DECK = {
  shot: 'As 2d 3d 4d 5d 6d 7d 8d 9d 10d Jd Qd Kd Ad 2c 3c 4c 5c 6c 7c 8c 9c Qh Kh Ah',
  dodge: '10c Jc Qc Kc Ac 2s 3s 4s 5s 6s 7s 8s', beer: '6h 7h 8h 9h 10h Jh', saloon: '5h', store: '9c Qs', duel: 'Qd Js 8c', volley: '10h', ambush: 'Kd Ad',
  steal: 'Jh Qh Ah 8d', sabot: 'Kh 9d 10d Jd', mail: '9s 9s', coach: '3h', jail: 'Js 4h 10s', dyn: '2h', barrel: 'Qs Ks', scope: 'As', horse: '8h 9h',
  w1: '10s 10c', w2: 'Jc Qc Ks', w3: 'Kc', w4: 'Ac', w5: '8s',
};
const BASE = Object.fromEntries(Object.entries(DECK).map(([k, s]) => [k, s.split(' ').length]));
const EXTRA = { whiskey: 2, trap: 2, hide: 3, knife: 3, shotgun: 1, swap: 2, fire: 1 };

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
  // Gold Rush
  'hong-quan': { n: 'Madam Yto', hp: 4, gold: 1 },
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

// Gold Rush: gold buys items from a three-slot shop. perm items stay in front of you.
export const ITEMS = loc({
  whistle: { n: 'Union Pacific', cost: 1 },
  tonic: { n: 'Rhum', cost: 2 },
  map: { n: 'Bản đồ kho báu', cost: 2 },
  bullet: { n: 'Đạn bạc', cost: 2 },
  spurs: { n: 'Đinh thúc ngựa', cost: 3, perm: true },
  charm: { n: 'Horseshoe', cost: 3, perm: true },
  lens: { n: 'Binocular', cost: 3, perm: true },
  boots: { n: 'Boots', cost: 3, perm: true },
  vest: { n: 'Áo da bò', cost: 4, perm: true },
}, ['n']);
const SHOP = { whistle: 2, tonic: 2, map: 2, bullet: 2, spurs: 1, charm: 1, lens: 1, boots: 1, vest: 1 };

export const ROLE_N = loc({ sheriff: 'Cảnh sát trưởng', deputy: 'Phó cảnh sát', outlaw: 'Kẻ cướp', traitor: 'Kẻ phản bội' });
const ROLESETS = {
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
  return { seats: 5, events: false, gold: false, chars2: false, cards2: false };
}
// Ranked matches (src/rank.js): how many play, and by which rules.
// cards: what the site's owner may ban (see src/bans.js). fits: is enough left to play with?
export const ranked = {
  min: 8,
  max: 8,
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
  for (const [k, list] of Object.entries(DECK)) for (const x of list.split(' ')) add(k, { J: 11, Q: 12, K: 13, A: 14 }[x[0]] || +x.slice(0, -1), x.at(-1));
  // The fourteen of the expansion run through suits and ranks evenly.
  if (o.cards2) for (const [k, n] of Object.entries(EXTRA)) for (let j = 0; j < n; j++) add(k, 2 + ((id * 5) % 13), 'hdcs'[id % 4]);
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
const asMiss = (g, p) => (c) => c.k === 'dodge' || (c.k === 'shot' && is(g, p, 'ut-gan')) || is(g, p, 'ong-mo');
const kindOf = (g, p, c) => (asShot(g, p)(c) ? 'shot' : c.k); // what a card is when played in one's own turn
// Nothing of ♦ that others play touches Apache Kid (a Duel does).
const immune = (g, j, c) => c.s === 'd' && is(g, g.ps[j], 'ke-la');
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
  if (!ev(g, 'rail')) {
    if (on(g, B, 'horse')) d++;
    if (item(B, 'boots')) d++;
    if (on(g, A, 'scope')) d--;
    if (item(A, 'lens')) d--;
  }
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
  return 1 + (ev(g, 'fest') ? 1 : 0) + (item(p, 'spurs') ? 1 : 0);
}
function beerHeal(g, p) {
  if (ev(g, 'heat') || nAlive(g) <= 2) return 0;
  return is(g, p, 'tam-thuoc') ? 2 : 1;
}
const handLimit = (g, p) => (is(g, p, 'lao-tho') ? 10 : p.hp);

function drawCard(g) {
  if (!g.deck.length) {
    if (!g.discard.length) return null;
    g.deck = shuffle(g.discard);
    g.discard = [];
    say(g, m('Chồng bài đã hết, xào lại chồng bỏ.'));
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
const toss = (g, c) => g.discard.push(c);
function takeFrom(arr, id) {
  const i = arr.findIndex((c) => c.id === id);
  return i < 0 ? null : arr.splice(i, 1)[0];
}
const randomOut = (arr) => arr.splice(Math.floor(Math.random() * arr.length), 1)[0];

// Draw check: flip the top card onto the discard pile and read its suit. good(c) tells whether it went well.
// Lucky Duke flips two and takes the better one.
const suitOf = (g, c) => (ev(g, 'moon') ? 'h' : ev(g, 'snake') ? 's' : c.s);
function check(g, i, why, good) {
  const p = g.ps[i], flips = [], fine = (c) => good({ s: suitOf(g, c), r: c.r });
  for (let k = is(g, p, 'thay-dong') ? 2 : 1; k > 0; k--) {
    const c = drawCard(g);
    if (c) flips.push(c);
    if (c) g.discard.push(c);
  }
  if (!flips.length) return { ok: good({ s: 'c', r: 10 }) };
  const c = flips.find(fine) || flips.at(-1), ok = fine(c);
  fx(g, { k: 'check', who: i, card: c, ok });
  const seen = suitOf(g, c) === c.s ? cardStr(c) : m`${cardStr(c)}, coi như ${SUIT[suitOf(g, c)]}`;
  say(g, flips.length > 1 ? m`${p.name} rút kiểm tra (${why}): lật ${cardStr(flips[0])} và ${cardStr(flips[1])}, chọn ${seen}.` : m`${p.name} rút kiểm tra (${why}): ${seen}.`);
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
  if (by != null && by !== vi && g.ps[by].alive) {
    const B = g.ps[by];
    // Bots read a little into who hurts whom.
    if (v.role === 'sheriff') B.rep += 3;
    else if (v.rep > 0) B.rep -= 1;
    else B.rep += 1;
  }
  if (v.hp <= 0) g.q.unshift({ kind: 'dying', who: vi, by, owner, lost: n });
  else lived(g, vi, n, owner);
}
// What losing life is good for, once it is certain that the player lives.
function lived(g, vi, n, owner) {
  const v = g.ps[vi];
  if (is(g, v, 'bart') && draw(g, vi, n).length) say(g, m`${v.name} mất máu nên rút ${n} lá.`);
  if (owner == null || owner === vi || !is(g, v, 'gringo')) return;
  for (let k = 0; k < n && g.ps[owner].hand.length; k++) {
    v.hand.push(randomOut(g.ps[owner].hand));
    say(g, m`${v.name} trả đũa: lấy 1 lá trên tay ${N(g, owner)}.`);
  }
}

/* ---------- Setup ---------- */
export function create(opts, players, rank) {
  const o = cleanOpts(opts);
  const humans = players.slice(0, 8);
  const nb = Math.max(0, Math.min(8 - humans.length, o.seats - humans.length, BOTS.length));
  const list = shuffle([...humans.map((p) => ({ id: p.id, name: p.name, bot: false })), ...BOTS.slice(0, nb).map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true }))]);
  if (list.length < 3) fail('Cần ít nhất 3 người chơi: mời bạn bè hoặc thêm máy.');
  const roles = shuffle(ROLESETS[list.length].slice());
  const pool = shuffle(Object.keys(CHARS).filter((k) => (!CHARS[k].pack || o.chars2) && (!CHARS[k].gold || o.gold) && !rank?.ban.includes('char:' + k)));
  const g = {
    o, phase: 'play', seq: 0, fx: [], log: [], q: [], store: [],
    deck: newDeck(o).filter((c) => !rank?.ban.includes('card:' + c.k)), discard: [], round: 1, turn: 0, st: 'pre', pi: 0,
    shots: 0, played: 0, used: {}, silver: false, at: Date.now(),
    ev: null, evDeck: o.events ? [...shuffle(Object.keys(EVENTS).filter((k) => k !== 'dusk')).slice(0, 9), 'dusk'] : [],
    shop: [], shopDeck: [], shopUsed: [], winner: null, winners: [],
    ...(rank && { rank: true }),
  };
  g.total = g.deck.length;
  g.ps = list.map((p, i) => {
    const ch = pool[i];
    const max = CHARS[ch].hp + (roles[i] === 'sheriff' ? 1 : 0);
    return { ...p, alive: true, role: roles[i], ch, hp: max, max, hand: [], eq: [], gold: 0, items: [], rep: 0 };
  });
  g.ps.forEach((p, i) => draw(g, i, p.hp));
  if (o.gold) {
    let id = 0;
    for (const [k, n] of Object.entries(SHOP)) for (let j = 0; j < n; j++) g.shopDeck.push({ id: id++, k });
    g.items = id;
    shuffle(g.shopDeck);
    refillShop(g);
    g.ps.forEach((p) => (p.gold = 1));
  }
  g.turn = g.ps.findIndex((p) => p.role === 'sheriff');
  say(g, m`Ván mới: ${g.ps.length} tay súng. ${N(g, g.turn)} là Cảnh sát trưởng và đi trước.`);
  fx(g, { k: 'deal' });
  pump(g);
  return g;
}

function refillShop(g) {
  while (g.shop.length < 3) {
    if (!g.shopDeck.length) {
      if (!g.shopUsed.length) break;
      g.shopDeck = shuffle(g.shopUsed);
      g.shopUsed = [];
    }
    g.shop.push(g.shopDeck.pop());
  }
}

/* ---------- Turn flow ---------- */
const PRE = ['event', 'noon', 'dyn', 'trap', 'jail', 'copy', 'draw', 'extra'];

function preStep(g) {
  const i = g.turn,
    p = g.ps[i],
    step = PRE[g.pi++];
  switch (step) {
    case 'event':
      if (g.o.events && p.role === 'sheriff' && g.round >= 2 && g.evDeck.length && g.ev !== 'dusk') {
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
    case 'trap': {
      const t = works(g, p) && p.eq.find((c) => c.k === 'trap');
      if (!t) return;
      const { ok } = check(g, i, m('Bẫy thú'), (c) => c.s !== 'c');
      toss(g, takeFrom(p.eq, t.id));
      if (!ok) {
        say(g, m`${p.name} sập bẫy thú, mất 1 máu.`);
        hurt(g, i, 1, null);
      } else say(g, m`${p.name} gỡ được bẫy thú.`);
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
      const n = ev(g, 'drought') ? 1 : 2;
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
      if (g.o.gold) p.gold++;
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
    say(g, m('Chồng bài đã hết, xào lại chồng bỏ.'));
  }
  return g.deck.slice(-n).reverse();
}
// The cards everybody draws at the start of a turn, n of them still to come.
function phaseOne(g, i, n) {
  const p = g.ps[i], got = draw(g, i, n + (is(g, p, 'chu-tiem') ? 1 : 0)), second = got[1];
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
  const n = g.ps.length;
  let i = g.turn;
  do i = (i + 1) % n;
  while (!g.ps[i].alive);
  Object.assign(g, { turn: i, st: 'pre', pi: 0, shots: 0, played: 0, used: {}, silver: false });
  if (g.ps[i].role === 'sheriff') g.round++;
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
// Can this player still get up? With Beer, and Sid Ketchum with any two cards for 1 health.
function canRise(g, p) {
  const beers = count(p, 'beer'), each = beerHeal(g, p), sid = is(g, p, 'tu-nhan') ? 1 : 0;
  for (let b = 0; b <= beers; b++) if (b * each + sid * Math.floor((p.hand.length - b) / 2) >= 1 - p.hp) return true;
  return false;
}
function askOpts(g, a) {
  const p = g.ps[a.who];
  const r = [];
  switch (a.kind) {
    case 'shot':
      if (p.hand.filter(asMiss(g, p)).length >= a.need) r.push('dodge');
      if (a.src === 'volley' && count(p, 'hide')) r.push('hide');
      break;
    case 'ambush':
    case 'duel':
      if (p.hand.some(asShot(g, p)) && !(a.kind === 'duel' && ev(g, 'sunday') && g.turn === a.who)) r.push('shot');
      if (count(p, 'hide')) r.push('hide');
      break;
    case 'dying': {
      if (!canRise(g, p)) break;
      if (count(p, 'beer') && beerHeal(g, p)) r.push('beer');
      if (is(g, p, 'tu-nhan') && p.hand.length > 1) r.push('sid');
      break;
    }
    case 'kit':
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
    const charm = p.items.find((x) => x.k === 'charm');
    if (charm) {
      p.items = p.items.filter((x) => x !== charm);
      g.shopUsed.push(charm);
      p.hp = 1;
      say(g, m`Horseshoe vỡ tan: ${p.name} thoát chết với 1 máu.`);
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
    const B = g.ps[a.by];
    const pierce = a.src === 'shot' && works(g, B) && weapon(B) && CARDS[weapon(B).k].pierce;
    // Jourdonnais is a barrel himself, and may have a real one besides.
    for (const own of [is(g, p, 'jour'), on(g, p, 'barrel')]) {
      if (!own || pierce || a.need <= 0 || !check(g, a.who, m('Barrel'), (c) => c.s === 'h').ok) continue;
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
  if (!askOpts(g, a).length) {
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

function respond(g, use, id) {
  const a = g.q[0],
    i = a.who,
    p = g.ps[i];
  if (use !== 'take' && !askOpts(g, a).includes(use)) fail('Không làm vậy được lúc này.');
  switch (a.kind) {
    case 'shot':
      g.q.shift();
      if (use === 'dodge') {
        for (let k = 0; k < a.need; k++) useCard(g, p, asMiss(g, p), k ? null : id, 'dodge');
        say(g, a.need > 1 ? m`${p.name}: "Né!" (${a.need} lá)` : m`${p.name}: "Né!"`);
        dodged(g, a);
      } else if (use === 'hide') {
        useCard(g, p, (c) => c.k === 'hide', id);
        say(g, m`${p.name} đánh Escape, thoát Gatling.`);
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
      } else if (use === 'hide') {
        useCard(g, p, (c) => c.k === 'hide', id);
        say(g, m`${p.name} đánh Escape, thoát Indians!`);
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
      } else if (use === 'hide') {
        g.q.shift();
        useCard(g, p, (c) => c.k === 'hide', id);
        say(g, m`${p.name} đánh Escape, Duel kết thúc không ai bị thương.`);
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
    case 'jesse': {
      const T = use === 'hand' && id !== i ? g.ps[id] : null;
      if (use === 'hand' && !T?.hand.length) fail('Hãy chọn một người còn bài trên tay.');
      g.q.shift();
      if (T) {
        p.hand.push(randomOut(T.hand));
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
  const all = [...v.hand, ...v.eq], sam = g.ps.find((q) => q.alive && is(g, q, 'hai-lua'));
  if (sam && all.length) {
    sam.hand.push(...all);
    say(g, m`${sam.name} nhặt hết ${all.length} lá của ${v.name}.`);
  } else for (const c of all) toss(g, c);
  v.hand = [];
  v.eq = [];
  g.shopUsed.push(...v.items);
  v.items = [];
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
    if (v.role === 'outlaw') {
      draw(g, by, 3);
      say(g, m`${K.name} hạ một Kẻ cướp, được thưởng 3 lá.`);
    }
    if (v.role === 'deputy' && K.role === 'sheriff') {
      for (const c of [...K.hand, ...K.eq]) toss(g, c);
      K.hand = [];
      K.eq = [];
      say(g, m`Cảnh sát trưởng bắn nhầm Phó cảnh sát: bỏ hết bài trên tay và trước mặt!`);
    }
    if (g.o.gold) K.gold += 2;
  }
}

function checkWin(g) {
  const sh = g.ps.find((p) => p.role === 'sheriff');
  const al = g.ps.filter((p) => p.alive);
  let w = null;
  if (!sh.alive) w = al.length === 1 && al[0].role === 'traitor' ? 'traitor' : 'outlaw';
  else if (!al.some((p) => p.role === 'outlaw' || p.role === 'traitor')) w = 'law';
  if (!w) return false;
  g.phase = 'over';
  g.winner = w;
  g.winners = g.ps.map((p, i) => i).filter((i) => {
    const r = g.ps[i].role;
    return w === 'law' ? r === 'sheriff' || r === 'deputy' : w === 'outlaw' ? r === 'outlaw' : g.ps[i].alive;
  });
  g.q = [];
  g.discard.push(...g.store);
  g.store = [];
  say(g, w === 'law' ? m('Thị trấn bình yên: Cảnh sát trưởng và phe luật pháp thắng!') : w === 'outlaw' ? m('Cảnh sát trưởng đã gục: Kẻ cướp thắng!') : m('Kẻ phản bội đứng một mình giữa thị trấn và thắng!'));
  fx(g, { k: 'win', w });
  return true;
}

/* ---------- Playing cards ---------- */
// Legal targets of a card for player i: null = cannot play now, [] = no target needed.
export function targets(g, i, c) {
  const p = g.ps[i];
  if (g.phase !== 'play' || g.turn !== i || g.st !== 'main' || g.q.length) return null;
  const others = othersFrom(g, i).filter((j) => !immune(g, j, c));
  const k = kindOf(g, p, c);
  const hasCards = (j) => g.ps[j].hand.length || g.ps[j].eq.length;
  switch (k) {
    case 'shot':
      if (ev(g, 'sunday') || g.shots >= shotLimit(g, p)) return null;
      return others.filter((j) => dist(g, i, j) <= range(g, p));
    case 'knife':
      return others.filter((j) => dist(g, i, j) <= 1);
    case 'dodge':
    case 'hide':
      return null;
    case 'beer':
      return p.hp < p.max && beerHeal(g, p) > 0 ? [] : null;
    case 'whiskey': // costs another card
      return p.hp < p.max && p.hand.length > 1 ? [] : null;
    case 'saloon':
      return g.ps.some((q) => q.alive && q.hp < q.max) ? [] : null;
    case 'store':
    case 'volley':
    case 'ambush':
    case 'mail':
    case 'coach':
      return [];
    case 'fire':
      return p.hand.length > 1 ? [] : null;
    case 'duel':
      return othersFrom(g, i);
    case 'steal':
      return others.filter((j) => dist(g, i, j) <= 1 && hasCards(j));
    case 'sabot':
      return others.filter(hasCards);
    case 'swap':
      return others.filter((j) => g.ps[j].hand.length);
    case 'jail':
      return others.filter((j) => g.ps[j].role !== 'sheriff' && !has(g.ps[j], 'jail'));
    case 'trap':
      return others.filter((j) => !has(g.ps[j], 'trap'));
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
  if (!ts.length && ['shot', 'knife', 'duel', 'steal', 'sabot', 'swap', 'jail', 'trap'].includes(k)) fail('Không có ai trong tầm.');
  const T = t != null ? g.ps[t] : null;
  if (k === 'steal' || k === 'sabot') {
    if (pick === 'hand' ? !T.hand.length : !T.eq.some((x) => x.id === pick)) fail('Hãy chọn lá trên tay hoặc một món trước mặt họ.');
  }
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
    p.eq.push(c);
    say(g, m`${p.name} trang bị ${cn(c)}.`);
    return;
  }
  if (eqd === 'other') {
    T.eq.push(c);
    say(g, m`${p.name} đặt ${cn(c)} trước mặt ${T.name}.`);
    return;
  }
  toss(g, c);
  const others = othersFrom(g, i), hit = others.filter((j) => !immune(g, j, c));
  switch (k) {
    case 'shot':
      g.shots++;
      say(g, c.k === 'dodge' ? m`${p.name} dùng Missed! làm Bang! vào ${T.name}!` : m`${p.name} đánh Bang! vào ${T.name}!`);
      g.q.push({ kind: 'shot', who: t, by: i, src: 'shot', need: 1 + (g.silver ? 1 : 0) + (is(g, p, 'bay-tia') ? 1 : 0) });
      break;
    case 'knife':
      say(g, m`${p.name} đánh Knife vào ${T.name}!`);
      g.q.push({ kind: 'shot', who: t, by: i, src: 'knife', need: 1 });
      break;
    case 'beer':
    case 'whiskey': {
      const h = heal(g, i, k === 'beer' ? beerHeal(g, p) : 2);
      say(g, m`${p.name} uống ${cn(c)} (+${h} máu).`);
      if (k === 'beer') beerDrunk(g);
      break;
    }
    case 'saloon':
      g.ps.forEach((q, j) => q.alive && heal(g, j, 1));
      say(g, m`${p.name} đánh Saloon: mọi người hồi 1 máu.`);
      break;
    case 'store': {
      const al = [i, ...others];
      for (let n = 0; n < al.length; n++) {
        const x = drawCard(g);
        if (x) g.store.push(x);
      }
      say(g, m`${p.name} đánh General Store: lật ${g.store.length} lá, mỗi người chọn 1.`);
      al.forEach((j) => g.q.push({ kind: 'store', who: j, by: i }));
      break;
    }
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
    case 'sabot': {
      const x = pick === 'hand' ? randomOut(T.hand) : takeFrom(T.eq, pick);
      if (k === 'steal') {
        p.hand.push(x);
        say(g, pick === 'hand' ? m`${p.name} đánh Panic! lên ${T.name}: lấy 1 lá trên tay.` : m`${p.name} đánh Panic! lên ${T.name}: lấy ${cn(x)}.`);
      } else {
        toss(g, x);
        say(g, pick === 'hand' ? m`${p.name} đánh Cat Balou lên ${T.name}: ${T.name} mất ${cn(x)} trên tay.` : m`${p.name} đánh Cat Balou lên ${T.name}: ${T.name} mất ${cn(x)}.`);
      }
      fx(g, { k: k, who: i, from: t });
      break;
    }
    case 'mail':
      draw(g, i, 2);
      say(g, m`${p.name} đánh Stagecoach: rút 2 lá.`);
      break;
    case 'coach':
      draw(g, i, 3);
      say(g, m`${p.name} đánh Wells Fargo: rút 3 lá.`);
      break;
    case 'swap': {
      const x = randomOut(T.hand);
      p.hand.push(x);
      const y = randomOut(p.hand);
      T.hand.push(y);
      say(g, m`${p.name} đổi chác với ${T.name}: hai người trao nhau 1 lá ngẫu nhiên.`);
      break;
    }
    case 'fire':
      say(g, m`${p.name} đánh Brawl: mọi người khác mất 1 lá.`);
      for (const j of hit) {
        const from = g.ps[j].hand.length ? g.ps[j].hand : g.ps[j].eq;
        if (from.length) toss(g, randomOut(from));
      }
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
    case 'hide':
      return m('Lá này chỉ dùng khi bị tấn công.');
    case 'beer':
      return p.hp >= p.max ? m('Bạn đang đầy máu.') : m('Bia không có tác dụng lúc này.');
    case 'whiskey':
    case 'fire':
      return c.k === 'whiskey' && p.hp >= p.max ? m('Bạn đang đầy máu.') : m('Cần thêm một lá khác trên tay để bỏ cùng.');
    case 'saloon':
      return m('Ai cũng đầy máu.');
  }
  return CARDS[c.k].eq === 'self' ? m('Bạn đã có món này trước mặt.') : m('Không dùng được lá này lúc này.');
}

function buy(g, i, slot) {
  const p = g.ps[i];
  const it = g.shop[slot];
  if (!g.o.gold || !it) fail('Không có món đó.');
  const d = ITEMS[it.k];
  if (p.gold < d.cost) fail(m`Cần ${d.cost} vàng.`);
  if (d.perm && item(p, it.k)) fail('Bạn đã có món này.');
  p.gold -= d.cost;
  g.shop.splice(slot, 1);
  say(g, m`${p.name} mua ${m(d.n)} (${d.cost} vàng).`);
  fx(g, { k: 'buy', who: i, item: it.k });
  if (d.perm) {
    p.items.push(it);
    if (it.k === 'vest') {
      p.max++;
      heal(g, i, 1);
    }
  } else {
    g.shopUsed.push(it);
    if (it.k === 'whistle') draw(g, i, 1);
    if (it.k === 'map') draw(g, i, 2);
    if (it.k === 'tonic') heal(g, i, 1);
    if (it.k === 'bullet') g.silver = true;
  }
  refillShop(g);
}

/* ---------- Abilities used at will in one's own turn ---------- */
function skillOf(g, i) {
  const p = g.ps[i];
  if (is(g, p, 'tu-nhan') && p.hp < p.max && p.hand.length > 1) return 'sid';
  return is(g, p, 'cuoi-khay') && p.hp > 1 ? 'chuck' : null;
}
function chuckDraws(g, i) {
  g.ps[i].hp--;
  fx(g, { k: 'hit', who: i, n: 1, by: null });
  say(g, m`${N(g, i)} chịu mất 1 máu để rút 2 lá.`);
  draw(g, i, 2);
}

/* ---------- Actions ---------- */
export function act(g, pid, a, isHost) {
  if (a.k === 'again') {
    if (!isHost || g.phase !== 'over') return;
    const fresh = create({ ...g.o }, g.ps.filter((p) => !p.bot).map((p) => ({ id: p.id, name: p.name })));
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
    respond(g, String(a.use), id);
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
      playCard(g, me, id, a.t == null ? null : +a.t, a.pick === 'hand' ? 'hand' : a.pick == null ? null : +a.pick, a.plus == null ? null : +a.plus);
      break;
    case 'end':
      endTurn(g, me);
      break;
    case 'skill': {
      const s = skillOf(g, me);
      if (!s) fail('Bạn không dùng tài này được lúc này.');
      if (s === 'sid') sidHeals(g, me, (Array.isArray(a.ids) ? a.ids : []).map(Number));
      else chuckDraws(g, me);
      break;
    }
    case 'sell': {
      if (!g.o.gold || g.used.sell) fail('Mỗi lượt chỉ bán được 1 lá.');
      const c = takeFrom(P.hand, id);
      if (!c) fail('Hãy chọn một lá để bán.');
      toss(g, c);
      g.used.sell = true;
      P.gold++;
      say(g, m`${P.name} bán ${cn(c)} lấy 1 vàng.`);
      break;
    }
    case 'buy':
      buy(g, me, +a.i);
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
const VALUE = { dodge: 7, beer: 8, whiskey: 9, shot: 6, hide: 6, barrel: 5, volley: 5, ambush: 5, duel: 4, coach: 5, mail: 4, store: 3, saloon: 3 };
const val = (c) => VALUE[c.k] ?? 3;
function areaOk(g, i) {
  const r = g.ps[i].role;
  if (r === 'sheriff' || r === 'outlaw') return true;
  const sh = g.ps.find((p) => p.role === 'sheriff');
  return sh.hp >= 3 || (r === 'traitor' && nAlive(g) <= 2);
}
function stealPick(T) {
  const good = T.eq.filter((c) => c.k !== 'jail' && c.k !== 'trap' && c.k !== 'dyn');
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
  if (p.hp < p.max) for (const k of ['whiskey', 'beer', 'saloon']) if (find(k)) return { c: find(k).c, plus: spare(find(k).c) };
  for (const k of ['coach', 'mail', 'store']) if (find(k)) return { c: find(k).c };
  for (const k of ['jail', 'trap']) {
    const o = find(k);
    const t = o && best(g, i, o.t, 1);
    if (t != null) return { c: o.c, t };
  }
  for (const k of ['steal', 'sabot', 'swap']) {
    const o = find(k);
    const t = o && best(g, i, o.t, 0.3);
    if (t != null) return { c: o.c, t, pick: k === 'swap' ? null : stealPick(g.ps[t]) };
  }
  for (const k of ['volley', 'ambush', 'fire']) if (find(k) && areaOk(g, i)) return { c: find(k).c, plus: spare(find(k).c) };
  for (const k of ['duel', 'knife', 'shot', 'dodge']) {
    const o = find(k); // a Missed! is only here when Calamity Janet holds it
    const t = o && best(g, i, o.t, 0);
    if (t != null) return { c: o.c, t };
  }
  return null;
}

function botBuy(g, i) {
  const p = g.ps[i];
  if (!g.o.gold) return false;
  const k = g.shop.findIndex((it) => ITEMS[it.k].cost <= p.gold && !(ITEMS[it.k].perm && item(p, it.k)) && (it.k !== 'tonic' || p.hp < p.max) && (it.k !== 'bullet' || (count(p, 'shot') && g.shots < shotLimit(g, p) && !g.silver)));
  if (k < 0) return false;
  buy(g, i, k);
  return true;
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
  if (a.kind === 'pedro') return respond(g, val(g.discard.at(-1)) >= 6 ? 'top' : 'deck');
  if (a.kind === 'jesse') {
    const t = best(g, a.who, othersFrom(g, a.who).filter((j) => g.ps[j].hand.length), 0.5);
    return respond(g, t == null ? 'deck' : 'hand', t);
  }
  if (a.kind === 'duel' && g.ps[a.other].role === 'sheriff' && p.role === 'deputy' && o.includes('hide')) return respond(g, 'hide');
  for (const u of ['dodge', 'beer', 'sid', 'shot', 'hide']) if (o.includes(u)) return respond(g, u);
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
      const mv = botMove(g, i), s = skillOf(g, i), p = g.ps[i];
      if (s === 'sid' && p.hand.length > 3) sidHeals(g, i, p.hand.slice().sort((x, y) => val(x) - val(y)).slice(0, 2).map((c) => c.id));
      else if (s === 'chuck' && p.hp > 3 && p.hand.length < 3) chuckDraws(g, i);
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
    range: P ? range(g, P) : 1,
    shots: g.shots,
    shotLimit: P ? (Number.isFinite(shotLimit(g, P)) ? shotLimit(g, P) : 99) : 1,
    used: myTurn ? g.used : {},
    skill: myTurn && g.st === 'main' ? skillOf(g, me) : null,
    ask,
    wait: a ? { who: a.who, kind: a.kind, by: a.by } : null,
    store: g.store,
    top: g.discard[g.discard.length - 1] || null,
    deck: g.deck.length,
    ev: g.ev,
    evLeft: g.evDeck.length,
    shop: g.shop.map((x) => x.k),
    log: g.log.slice(-60),
    ...(g.rank && { until: over || g.ps[waitingOn(g)].bot ? null : g.at + patience(g) }),
    winner: g.winner,
    winners: g.winners,
    fx: g.fx,
  };
}
