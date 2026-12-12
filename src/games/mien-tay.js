// BANG!: a Wild West hidden-role shootout around a table. Server-authoritative; bots fill empty seats.
// Roles: Cảnh sát trưởng (revealed), Phó cảnh sát, Kẻ cướp, Kẻ phản bội. Seat distance limits who can be shot,
// equipment sits face up in front of each player, and draw checks ("rút kiểm tra") resolve jail, dynamite and barrels.
// Four optional packs, each a lobby toggle: High Noon (event deck), Gold Rush (gold and a shop),
// Dodge City characters (eight more) and Dodge City cards (seven new card types).
// Card, character and event names are those of BANG! wherever this game has a match; the rules are our own variant,
// and the internal keys (shot, dodge, ba-rau...) are older names that pictures and saved rooms still use.
import { m, loc, fail } from '../../public/i18n.js';

export const title = 'BANG!';
export const minPlayers = 1;
export const maxPlayers = 8;
export const allowBots = true;

const BOT_DELAY = 950;
const ASK_TIMEOUT = 45000; // a human who does not answer an attack in time answers like a bot would
const TURN_TIMEOUT = 150000; // an idle human turn ends on its own
const RANK_ASK = 25000, RANK_TURN = 75000; // the same in a ranked match
const BOTS = Object.values(loc(['Cáo Sa Mạc', 'Kền Kền', 'Xương Rồng', 'Bò Tót', 'Rắn Chuông', 'Linh Cẩu', 'Lạc Đà']));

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
  whiskey: { n: 'Whisky' },
  trap: { n: 'Bẫy thú', eq: 'other' },
  hide: { n: 'Escape' },
  knife: { n: 'Knife' },
  shotgun: { n: 'Shotgun', eq: 'self', w: 2, pierce: true },
  swap: { n: 'Đổi chác' },
  fire: { n: 'Brawl' },
}, ['n']);
const BASE = { shot: 24, dodge: 12, beer: 6, saloon: 1, store: 2, duel: 3, volley: 1, ambush: 2, steal: 4, sabot: 4, mail: 2, coach: 1, jail: 3, dyn: 1, barrel: 2, scope: 1, horse: 2, w1: 2, w2: 3, w3: 1, w4: 1, w5: 1 };
const EXTRA = { whiskey: 2, trap: 2, hide: 3, knife: 3, shotgun: 1, swap: 2, fire: 1 };

export const CHARS = loc({
  'ba-rau': { n: 'Kit Carlson', hp: 4 },
  'co-sao': { n: 'Molly Stark', hp: 4 },
  'lao-tho': { n: 'Sean Mallory', hp: 4 },
  'bay-tia': { n: 'Slab the Killer', hp: 4 },
  'sau-bac': { n: 'Black Jack', hp: 4 },
  'tam-thuoc': { n: 'Tequila Joe', hp: 3 },
  'chin-bai': { n: 'Suzy Lafayette', hp: 4 },
  'mat-ung': { n: 'Rose Doolan', hp: 4 },
  'ut-gan': { n: 'Calamity Janet', hp: 4 },
  'bon-thep': { n: 'Paul Regret', hp: 3 },
  'tu-nhan': { n: 'Sid Ketchum', hp: 4 },
  'hong-quan': { n: 'Madam Yto', hp: 4 },
  'thay-dong': { n: 'Lucky Duke', hp: 4 },
  'chi-dao': { n: 'Jesse Jones', hp: 4 },
  'hai-lua': { n: 'Vulture Sam', hp: 4 },
  'be-le': { n: 'Willy the Kid', hp: 3 },
  // Dodge City (nhân vật)
  'ong-mo': { n: 'Elena Fuente', hp: 4, pack: 1 },
  'co-dan': { n: 'Greg Digger', hp: 3, pack: 1 },
  'lao-san': { n: 'Herb Hunter', hp: 4, pack: 1 },
  'chu-tiem': { n: 'Pixie Pete', hp: 4, pack: 1 },
  'ke-la': { n: 'Apache Kid', hp: 4, pack: 1 },
  'ba-goa': { n: 'Belle Star', hp: 4, pack: 1 },
  'cuoi-khay': { n: 'Chuck Wengam', hp: 4, pack: 1 },
  'so-hien': { n: 'Vera Custer', hp: 4, pack: 1 },
}, ['n']);

// High Noon: one event is flipped at the start of every round from round 2; the last one stays for good.
export const EVENTS = loc({
  calm: { n: 'Trời yên gió lặng' },
  heat: { n: 'The Reverend' },
  rain: { n: 'Train Arrival' },
  dust: { n: 'Ambush' },
  fest: { n: 'Shootout' },
  moon: { n: 'Blessing' },
  sunday: { n: 'The Sermon' },
  rail: { n: 'Lasso' },
  snake: { n: 'Rắn chuông' },
  brew: { n: 'Rượu lậu' },
  drought: { n: 'Hạn hán' },
  bounty: { n: 'Treo thưởng' },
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
    ...Object.keys(CHARS).filter((k) => !CHARS[k].pack).map((k) => 'char:' + k)],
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
  // Suits and ranks run through a full 52-card cycle, so draw-check odds match a normal deck.
  const add = (k, n) => {
    for (let j = 0; j < n; j++, id++) d.push({ id, k, s: 'hdcs'[id % 4], r: 2 + ((id * 5) % 13) });
  };
  for (const [k, n] of Object.entries(BASE)) add(k, n);
  if (o.cards2) for (const [k, n] of Object.entries(EXTRA)) add(k, n);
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
    if (has(B, 'horse')) d++;
    if (item(B, 'boots')) d++;
    if (has(A, 'scope')) d--;
    if (item(A, 'lens')) d--;
  }
  return Math.max(1, d);
}
export const range = (p) => {
  const w = weapon(p);
  return w ? CARDS[w.k].w : 1;
};
function shotLimit(g, p) {
  const w = weapon(p);
  if (ev(g, 'fest') || (w && CARDS[w.k].rapid)) return Infinity;
  return 1 + (p.ch === 'be-le' ? 1 : 0) + (item(p, 'spurs') ? 1 : 0);
}
function beerHeal(g, p, k) {
  if (ev(g, 'heat') || nAlive(g) <= 2) return 0;
  return (k === 'whiskey' ? 2 : 1) + (ev(g, 'brew') ? 1 : 0) + (p.ch === 'tam-thuoc' && k !== 'dodge' ? 1 : 0);
}
const handLimit = (g, p) => Math.min(p.ch === 'lao-tho' ? p.max : p.hp, ev(g, 'drought') ? 3 : 99);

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
function check(g, i, why, good) {
  const p = g.ps[i];
  const c = drawCard(g);
  if (!c) return { ok: good({ s: 'c', r: 10 }) };
  g.discard.push(c);
  const s = ev(g, 'moon') ? 'h' : c.s;
  const ok = good({ s, r: c.r });
  fx(g, { k: 'check', who: i, card: c, ok });
  say(g, ev(g, 'moon') ? m`${p.name} rút kiểm tra (${why}): ${cardStr(c)} — Blessing, coi như ♥.` : m`${p.name} rút kiểm tra (${why}): ${cardStr(c)}.`);
  if (p.ch === 'sau-bac' && c.s === 'd') {
    g.discard.pop();
    p.hand.push(c);
    say(g, m`${p.name} được giữ lá ♦ vừa lật.`);
  }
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

function hurt(g, vi, n, by, src) {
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
    if (src === 'shot') {
      if (v.ch === 'ba-goa' && B.hand.length) {
        toss(g, randomOut(B.hand));
        say(g, m`Belle Star trả đũa: ${B.name} mất 1 lá ngẫu nhiên trên tay.`);
      }
      if (B.ch === 'cuoi-khay') draw(g, by, 1);
    }
  }
  if (v.hp <= 0) g.q.unshift({ kind: 'dying', who: vi, by });
}

/* ---------- Setup ---------- */
export function create(opts, players, rank) {
  const o = cleanOpts(opts);
  const humans = players.slice(0, 8);
  const nb = Math.max(0, Math.min(8 - humans.length, o.seats - humans.length, BOTS.length));
  const list = shuffle([...humans.map((p) => ({ id: p.id, name: p.name, bot: false })), ...BOTS.slice(0, nb).map((name, i) => ({ id: 'bot' + i, name: m(name), bot: true }))]);
  if (list.length < 3) fail('Cần ít nhất 3 người chơi: mời bạn bè hoặc thêm máy.');
  const roles = shuffle(ROLESETS[list.length].slice());
  const pool = shuffle(Object.keys(CHARS).filter((k) => (!CHARS[k].pack || o.chars2) && !rank?.ban.includes('char:' + k)));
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
const PRE = ['event', 'snake', 'dyn', 'trap', 'jail', 'nun', 'draw'];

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
      }
      return;
    case 'snake':
      if (ev(g, 'snake') && !check(g, i, m('Rắn chuông'), (c) => c.s !== 's').ok) {
        say(g, m`${p.name} bị rắn cắn, mất 1 máu.`);
        hurt(g, i, 1, null, 'snake');
      }
      return;
    case 'dyn': {
      const d = p.eq.find((c) => c.k === 'dyn');
      if (!d) return;
      if (!check(g, i, m('Dynamite'), (c) => p.ch === 'thay-dong' || !(c.s === 's' && c.r >= 2 && c.r <= 9)).ok) {
        toss(g, takeFrom(p.eq, d.id));
        fx(g, { k: 'boom', who: i });
        say(g, m`BÙM! Dynamite phát nổ trước mặt ${p.name}: mất 3 máu.`);
        hurt(g, i, 3, null, 'dyn');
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
      const t = p.eq.find((c) => c.k === 'trap');
      if (!t) return;
      const { ok } = check(g, i, m('Bẫy thú'), (c) => c.s !== 'c');
      toss(g, takeFrom(p.eq, t.id));
      if (!ok) {
        say(g, m`${p.name} sập bẫy thú, mất 1 máu.`);
        hurt(g, i, 1, null, 'trap');
      } else say(g, m`${p.name} gỡ được bẫy thú.`);
      return;
    }
    case 'jail': {
      const j = p.eq.find((c) => c.k === 'jail');
      if (!j) return;
      const { ok } = check(g, i, m('Jail'), (c) => c.s === 'h' || (p.ch === 'thay-dong' && c.s === 'd'));
      toss(g, takeFrom(p.eq, j.id));
      if (ok) say(g, m`${p.name} vượt ngục thành công và chơi tiếp.`);
      else {
        say(g, m`${p.name} bị nhốt, mất lượt này.`);
        fx(g, { k: 'jailed', who: i });
        nextTurn(g);
      }
      return;
    }
    case 'nun':
      if (p.ch === 'so-hien' && p.hp < p.max && check(g, i, m('Vera Custer cầu nguyện'), (c) => c.s === 'h').ok) {
        heal(g, i, 1);
        say(g, m`${p.name} hồi 1 máu.`);
      }
      return;
    case 'draw': {
      let n = 2;
      if (ev(g, 'rain')) n++;
      if (p.ch === 'ba-rau' && !weapon(p)) n++;
      const got = draw(g, i, n);
      if (p.ch === 'chu-tiem' && got.length >= 2 && got[0].s === got[1].s) {
        draw(g, i, 1);
        say(g, m`${p.name} rút 2 lá cùng chất, được rút thêm 1.`);
      }
      if (g.o.gold) p.gold++;
      g.st = 'main';
      return;
    }
    default:
      g.st = 'main';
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
  if (p.ch === 'tu-nhan' && !g.played && heal(g, i, 1)) say(g, m`${p.name} nghỉ ngơi cả lượt, hồi 1 máu.`);
  say(g, m`${p.name} hết lượt.`);
  nextTurn(g);
}

// Run everything that needs no decision: queued reactions nobody can answer, start-of-turn steps, deaths.
function pump(g) {
  for (let guard = 0; guard < 500 && g.phase === 'play'; guard++) {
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
function saveCards(g, p) {
  return p.hand.filter((c) => (c.k === 'beer' || c.k === 'whiskey' || (c.k === 'dodge' && p.ch === 'ong-mo')) && beerHeal(g, p, c.k) > 0);
}
function askOpts(g, a) {
  const p = g.ps[a.who];
  const r = [];
  switch (a.kind) {
    case 'shot':
      if (count(p, 'dodge') >= a.need) r.push('dodge');
      if (a.src === 'volley' && count(p, 'hide')) r.push('hide');
      break;
    case 'ambush':
    case 'duel':
      if (count(p, 'shot') || (p.ch === 'ut-gan' && count(p, 'dodge'))) r.push('shot');
      if (count(p, 'hide')) r.push('hide');
      break;
    case 'dying': {
      const need = 1 - p.hp;
      if (saveCards(g, p).reduce((s, c) => s + beerHeal(g, p, c.k), 0) >= need) r.push('beer');
      break;
    }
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
      return true;
    }
    const charm = p.items.find((x) => x.k === 'charm');
    if (charm) {
      p.items = p.items.filter((x) => x !== charm);
      g.shopUsed.push(charm);
      p.hp = 1;
      say(g, m`Horseshoe vỡ tan: ${p.name} thoát chết với 1 máu.`);
      g.q.shift();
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
    const pierce = a.src === 'shot' && (B.ch === 'bay-tia' || (weapon(B) && CARDS[weapon(B).k].pierce));
    if (has(p, 'barrel') && !pierce && check(g, a.who, m('Barrel'), (c) => c.s === 'h').ok) {
      a.need--;
      say(g, m`Barrel che cho ${p.name}.`);
      if (a.need <= 0) {
        g.q.shift();
        dodged(g, a, true);
        return true;
      }
    }
  }
  if ((a.kind === 'shot' && a.src === 'volley') || a.kind === 'ambush') {
    if (p.ch === 'bon-thep') {
      say(g, m`${p.name} trơ như thép, không hề hấn gì.`);
      g.q.shift();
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
  const p = g.ps[a.who];
  fx(g, { k: 'dodge', who: a.who, barrel });
  if (p.ch === 'co-sao') draw(g, a.who, 1);
  if ((a.src === 'shot' || a.src === 'knife') && g.ps[a.by].ch === 'lao-san' && g.ps[a.by].alive) draw(g, a.by, 1);
}

function useCard(g, p, pred, id) {
  let c = id != null ? p.hand.find((x) => x.id === id && pred(x)) : null;
  c = c || p.hand.find(pred);
  if (!c) fail('Bạn không có lá phù hợp.');
  toss(g, takeFrom(p.hand, c.id));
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
        for (let k = 0; k < a.need; k++) useCard(g, p, (c) => c.k === 'dodge', k ? null : id);
        say(g, a.need > 1 ? m`${p.name}: "Né!" (${a.need} lá)` : m`${p.name}: "Né!"`);
        dodged(g, a);
      } else if (use === 'hide') {
        useCard(g, p, (c) => c.k === 'hide', id);
        say(g, m`${p.name} đánh Escape, thoát Gatling.`);
      } else {
        const B = g.ps[a.by];
        const n = a.src === 'shot' && B.ch === 'chi-dao' && !p.hand.length ? 2 : 1;
        say(g, n > 1 ? m`${p.name} trúng đạn (Jesse Jones: 2 máu).` : m`${p.name} trúng đạn.`);
        hurt(g, i, n, a.by, a.src);
      }
      return;
    case 'ambush':
      g.q.shift();
      if (use === 'shot') {
        const c = useCard(g, p, (c) => c.k === 'shot' || (p.ch === 'ut-gan' && c.k === 'dodge'), id);
        say(g, m`${p.name} bỏ ${cn(c)}, thoát Indians!`);
      } else if (use === 'hide') {
        useCard(g, p, (c) => c.k === 'hide', id);
        say(g, m`${p.name} đánh Escape, thoát Indians!`);
      } else {
        say(g, m`${p.name} trúng Indians!`);
        hurt(g, i, 1, a.by, 'ambush');
      }
      return;
    case 'duel':
      if (use === 'shot') {
        const c = useCard(g, p, (c) => c.k === 'shot' || (p.ch === 'ut-gan' && c.k === 'dodge'), id);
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
        hurt(g, i, 1, a.other, 'duel');
      }
      return;
    case 'dying':
      if (use === 'beer') {
        const c = useCard(g, p, (c) => saveCards(g, p).includes(c), id);
        const h = heal(g, i, beerHeal(g, p, c.k));
        say(g, c.k === 'dodge' ? m`${p.name} dùng Missed! như Beer lúc nguy kịch (+${h} máu).` : m`${p.name} uống ${cn(c)} lúc nguy kịch (+${h} máu).`);
        if (c.k !== 'dodge') beerDrunk(g);
        if (p.hp > 0) g.q.shift();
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
  }
}

function beerDrunk(g) {
  g.ps.forEach((q, j) => q.alive && q.ch === 'hong-quan' && draw(g, j, 1));
}

function die(g, vi, by) {
  const v = g.ps[vi];
  v.alive = false;
  v.hp = 0;
  fx(g, { k: 'die', who: vi, role: v.role });
  say(g, m`${v.name} gục ngã. Vai thật: ${m(ROLE_N[v.role])}.`);
  for (const c of [...v.hand, ...v.eq]) toss(g, c);
  v.hand = [];
  v.eq = [];
  g.shopUsed.push(...v.items);
  v.items = [];
  g.q = g.q.filter((a) => a.who !== vi && !(a.kind === 'duel' && a.other === vi));
  g.ps.forEach((q, j) => q.alive && q.ch === 'co-dan' && heal(g, j, 1) && say(g, m`${q.name} hát tiễn đưa, hồi 1 máu.`));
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
    if (ev(g, 'bounty')) {
      draw(g, by, 2);
      say(g, m`Treo thưởng: ${K.name} rút thêm 2 lá.`);
    }
    if (K.ch === 'hai-lua' && heal(g, by, 1)) say(g, m`${K.name} hồi 1 máu sau chiến thắng.`);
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
  const others = othersFrom(g, i);
  const k = c.k;
  const hasCards = (j) => g.ps[j].hand.length || g.ps[j].eq.length;
  switch (k) {
    case 'shot':
      if (ev(g, 'sunday') || g.shots >= shotLimit(g, p)) return null;
      return others.filter((j) => dist(g, i, j) <= range(p));
    case 'knife':
      return others.filter((j) => dist(g, i, j) <= 1);
    case 'dodge':
      return p.ch === 'ong-mo' && p.hp < p.max && beerHeal(g, p, 'dodge') > 0 ? [] : null;
    case 'hide':
      return null;
    case 'beer':
    case 'whiskey':
      return p.hp < p.max && beerHeal(g, p, k) > 0 ? [] : null;
    case 'saloon':
      return g.ps.some((q) => q.alive && q.hp < q.max) ? [] : null;
    case 'store':
    case 'volley':
    case 'ambush':
    case 'mail':
    case 'coach':
    case 'fire':
      return [];
    case 'duel':
      return ev(g, 'sunday') ? null : others;
    case 'steal':
      return others.filter((j) => (p.ch === 'mat-ung' || dist(g, i, j) <= 1) && g.ps[j].ch !== 'ke-la' && hasCards(j));
    case 'sabot':
      return others.filter((j) => g.ps[j].ch !== 'ke-la' && hasCards(j));
    case 'swap':
      return others.filter((j) => g.ps[j].ch !== 'ke-la' && g.ps[j].hand.length);
    case 'jail':
      return others.filter((j) => g.ps[j].role !== 'sheriff' && !has(g.ps[j], 'jail'));
    case 'trap':
      return others.filter((j) => !has(g.ps[j], 'trap'));
  }
  if (CARDS[k].eq === 'self') return has(p, k) ? null : [];
  return null;
}

function playCard(g, i, id, t, pick) {
  const p = g.ps[i];
  const c = p.hand.find((x) => x.id === id);
  if (!c) fail('Bạn không có lá đó.');
  const ts = targets(g, i, c);
  if (!ts) fail(whyNot(g, i, c));
  const k = c.k;
  if (ts.length && !ts.includes(t)) fail('Không nhắm vào người đó được.');
  if (!ts.length && ['shot', 'knife', 'duel', 'steal', 'sabot', 'swap', 'jail', 'trap'].includes(k)) fail('Không có ai trong tầm.');
  const T = t != null ? g.ps[t] : null;
  if (k === 'steal' || k === 'sabot') {
    if (pick === 'hand' ? !T.hand.length : !T.eq.some((x) => x.id === pick)) fail('Hãy chọn lá trên tay hoặc một món trước mặt họ.');
  }
  takeFrom(p.hand, id);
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
  const others = othersFrom(g, i);
  switch (k) {
    case 'shot':
      g.shots++;
      say(g, m`${p.name} đánh Bang! vào ${T.name}!`);
      g.q.push({ kind: 'shot', who: t, by: i, src: 'shot', need: 1 + (g.silver ? 1 : 0) + (ev(g, 'dusk') ? 1 : 0) });
      break;
    case 'knife':
      say(g, m`${p.name} đánh Knife vào ${T.name}!`);
      g.q.push({ kind: 'shot', who: t, by: i, src: 'knife', need: 1 });
      break;
    case 'dodge':
    case 'beer':
    case 'whiskey': {
      const h = heal(g, i, beerHeal(g, p, k));
      say(g, k === 'dodge' ? m`${p.name} dùng Missed! như Beer (+${h} máu).` : m`${p.name} uống ${cn(c)} (+${h} máu).`);
      if (k !== 'dodge') beerDrunk(g);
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
      others.forEach((j) => g.q.push({ kind: 'shot', who: j, by: i, src: 'volley', need: 1 }));
      break;
    case 'ambush':
      say(g, m`${p.name} đánh Indians!: ai không bỏ được Bang! sẽ mất 1 máu.`);
      others.forEach((j) => g.q.push({ kind: 'ambush', who: j, by: i }));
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
      say(g, m`${p.name} đánh Brawl: mọi người khác mất 1 lá ngẫu nhiên trên tay.`);
      others.forEach((j) => g.ps[j].hand.length && toss(g, randomOut(g.ps[j].hand)));
      break;
  }
}

function whyNot(g, i, c) {
  const p = g.ps[i];
  if (g.turn !== i) return m('Chưa tới lượt bạn.');
  if (g.q.length) return m('Đang chờ người khác phản ứng.');
  if (g.st !== 'main') return m('Chưa đánh bài được lúc này.');
  switch (c.k) {
    case 'shot':
      if (ev(g, 'sunday')) return m('The Sermon: không ai được đánh Bang!');
      return g.shots >= shotLimit(g, p) ? m`Mỗi lượt chỉ được đánh Bang! ${shotLimit(g, p)} lần.` : m('Không ai trong tầm bắn.');
    case 'dodge':
    case 'hide':
      return m('Lá này chỉ dùng khi bị tấn công.');
    case 'beer':
    case 'whiskey':
      return p.hp >= p.max ? m('Bạn đang đầy máu.') : m('Bia không có tác dụng lúc này.');
    case 'saloon':
      return m('Ai cũng đầy máu.');
    case 'duel':
      return m('The Sermon: không ai được đấu Duel.');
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
      playCard(g, me, id, a.t == null ? null : +a.t, a.pick === 'hand' ? 'hand' : a.pick == null ? null : +a.pick);
      break;
    case 'end':
      endTurn(g, me);
      break;
    case 'skill': {
      if (P.ch !== 'chin-bai' || g.used.skill) fail('Bạn không dùng tài này được nữa.');
      const c = takeFrom(P.hand, id);
      if (!c) fail('Hãy chọn một lá để bỏ.');
      toss(g, c);
      g.used.skill = true;
      draw(g, me, 1);
      say(g, m`${P.name} bỏ ${cn(c)} để rút 1 lá.`);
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
  if (p.hp < p.max) for (const k of ['whiskey', 'beer', 'saloon']) if (find(k)) return { c: find(k).c };
  if (p.ch === 'ong-mo' && p.hp < p.max - 1 && count(p, 'dodge') > 1 && find('dodge')) return { c: find('dodge').c };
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
  for (const k of ['volley', 'ambush', 'fire']) if (find(k) && areaOk(g, i)) return { c: find(k).c };
  for (const k of ['duel', 'knife', 'shot']) {
    const o = find(k);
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
  if (a.kind === 'duel' && g.ps[a.other].role === 'sheriff' && p.role === 'deputy' && o.includes('hide')) return respond(g, 'hide');
  for (const u of ['dodge', 'beer', 'shot', 'hide']) if (o.includes(u)) return respond(g, u);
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
      const mv = botMove(g, i);
      if (mv) playCard(g, i, mv.c.id, mv.t ?? null, mv.pick ?? null);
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
    range: P ? range(P) : 1,
    shots: g.shots,
    shotLimit: P ? (Number.isFinite(shotLimit(g, P)) ? shotLimit(g, P) : 99) : 1,
    used: myTurn ? g.used : {},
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
