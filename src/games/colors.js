// Xếp Màu: shedding card game matched by colour or value. Server-authoritative; bots fill empty seats.
// Options: stacking +2/+4, challenging a +4, and catching a player who forgot to call their last card.
export const title = 'Xếp Màu';
export const minPlayers = 1;
export const maxPlayers = 8;
export const allowBots = true;

const CN = { r: 'Đỏ', y: 'Vàng', g: 'Lá', b: 'Dương' };
const VN = { skip: 'Mất lượt', rev: 'Đảo chiều', '+2': 'Rút 2', wild: 'Đổi màu', '+4': 'Đổi màu rút 4' };
const BOTS = ['Mèo Mun', 'Bác Gấu', 'Cú Đêm', 'Cáo Lửa', 'Rùa Già'];
const BOT_DELAY = 1100;
const CATCH_WINDOW = 2200; // ms a forgotten call stays catchable before a bot moves on

export function defaults() {
  return { bots: 2, hand: 7, stack: true, challenge: true, catchCall: true, noWildLast: true };
}
export function cleanOpts(o) {
  const b = (v, d) => (v === undefined ? d : !!v);
  return {
    bots: Math.max(0, Math.min(5, Math.floor(+o.bots || 0))),
    hand: Math.max(5, Math.min(10, Math.floor(+o.hand || 7))),
    stack: b(o.stack, true),
    challenge: b(o.challenge, true),
    catchCall: b(o.catchCall, true),
    noWildLast: b(o.noWildLast, true),
  };
}

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fail = (m) => {
  throw new Error(m);
};
export const cardName = (c, col) => (c.c === 'w' ? `${VN[c.v]} (chọn ${CN[col]})` : `${VN[c.v] || c.v} ${CN[c.c]}`);

function newDeck() {
  const d = [];
  let id = 0;
  for (const c of 'rygb') {
    d.push({ c, v: '0', id: id++ });
    for (const v of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'rev', '+2']) for (let k = 0; k < 2; k++) d.push({ c, v, id: id++ });
  }
  for (let k = 0; k < 4; k++) {
    d.push({ c: 'w', v: 'wild', id: id++ });
    d.push({ c: 'w', v: '+4', id: id++ });
  }
  return shuffle(d);
}
const ORDER = 'rygbw';
const sortHand = (h) => h.sort((a, b) => ORDER.indexOf(a.c) - ORDER.indexOf(b.c) || a.v.localeCompare(b.v, undefined, { numeric: true }));
const top = (g) => g.pile[g.pile.length - 1];
const nextIdx = (g, k = 1) => (((g.turn + g.dir * k) % g.ps.length) + g.ps.length) % g.ps.length;

// While a draw penalty is pending, only a stacking card may be played: +2 on +2, +4 on anything.
// With noWildLast, a wild (plain or +4) can never be a player's last card.
const wildLast = (g, c, p) => g.o.noWildLast && c.c === 'w' && p?.hand.length === 1;
function canPlay(g, c, p) {
  if (wildLast(g, c, p)) return false;
  if (g.pending) return g.o.stack && (c.v === '+4' || (c.v === '+2' && top(g).v === '+2'));
  return c.c === 'w' || c.c === g.color || c.v === top(g).v;
}

function draw(g, p, n) {
  const got = [];
  for (let k = 0; k < n; k++) {
    if (!g.deck.length) {
      const t = g.pile.pop();
      g.deck = shuffle(g.pile);
      g.pile = [t];
    }
    if (!g.deck.length) break;
    const c = g.deck.pop();
    p.hand.push(c);
    got.push(c);
  }
  sortHand(p.hand);
  return got;
}

const fx = (g, e) => {
  g.seq = (g.seq || 0) + 1;
  g.fx = [...(g.fx || []).slice(-11), { ...e, seq: g.seq }];
};

export function create(opts, players) {
  const o = cleanOpts(opts);
  const ps = [
    ...players.map((p) => ({ id: p.id, name: p.name, bot: false, hand: [] })),
    ...BOTS.slice(0, o.bots).map((name, i) => ({ id: 'bot' + i, name, bot: true, hand: [] })),
  ].slice(0, 10);
  if (ps.length < 2) fail('Cần ít nhất 2 người chơi: mời bạn bè hoặc thêm máy.');
  const deck = newDeck();
  for (let k = 0; k < o.hand; k++) ps.forEach((p) => p.hand.push(deck.pop()));
  ps.forEach((p) => sortHand(p.hand));
  let i = deck.length - 1;
  while (!/^\d$/.test(deck[i].v)) i--;
  const first = deck.splice(i, 1)[0];
  const start = Math.floor(Math.random() * ps.length);
  const g = {
    o, phase: 'play', ps, deck, pile: [first], color: first.c, turn: start, dir: 1,
    drawn: null, said: false, pending: null, vuln: null, vulnAt: 0, seq: 0, fx: [],
    msg: `Lá đầu tiên đã lật. ${ps[start].name} đi trước.`,
  };
  fx(g, { k: 'deal' });
  return g;
}

function endTurn(g, k = 1) {
  g.turn = nextIdx(g, k);
  g.drawn = null;
  g.said = false;
}

function play(g, pi, hi, col) {
  const p = g.ps[pi];
  const prevColor = g.color;
  const c = p.hand.splice(hi, 1)[0];
  // A +4 is only legal when the player had no card of the colour in play.
  const legal4 = c.v !== '+4' || !p.hand.some((x) => x.c === prevColor);
  g.pile.push(c);
  g.color = c.c === 'w' ? col : c.c;
  fx(g, { k: 'play', who: pi, card: c });
  let note = `${p.name} đánh ${cardName(c, g.color)}`;
  if (!p.hand.length) {
    g.phase = 'over';
    g.winner = pi;
    g.pending = null;
    g.vuln = null;
    g.msg = note + ` và hết bài!`;
    fx(g, { k: 'win', who: pi });
    return;
  }
  if (p.hand.length === 1) {
    if (g.said || (p.bot && Math.random() < 0.88)) {
      note += ', hô "Báo 1 lá!"';
      fx(g, { k: 'call', who: pi });
    } else if (g.o.catchCall) {
      g.vuln = pi;
      g.vulnAt = Date.now();
    } else {
      draw(g, p, 2);
      note += ' nhưng quên báo, phạt rút 2';
      fx(g, { k: 'draw', who: pi, n: 2 });
    }
  }
  let k = 1;
  if (c.v === 'skip') k = 2;
  else if (c.v === 'rev') {
    g.dir *= -1;
    if (g.ps.length === 2) k = 2;
  } else if (c.v === '+2' || c.v === '+4') {
    const m = c.v === '+2' ? 2 : 4;
    const total = (g.pending?.n || 0) + m;
    g.pending = { n: total, by: pi, legal4, prevColor, canChallenge: c.v === '+4' && g.o.challenge };
    note += `. ${g.ps[nextIdx(g)].name} phải rút ${total}` + (g.o.stack ? ' hoặc đè tiếp' : '');
  }
  endTurn(g, k);
  g.msg = note + '.';
}

function take(g, pi) {
  const p = g.ps[pi];
  const n = g.pending.n;
  draw(g, p, n);
  fx(g, { k: 'draw', who: pi, n });
  g.msg = `${p.name} rút ${n} lá và mất lượt.`;
  g.pending = null;
  endTurn(g);
}

function challenge(g, pi) {
  const pd = g.pending;
  const p = g.ps[pi];
  const off = g.ps[pd.by];
  pd.canChallenge = false;
  if (!pd.legal4) {
    draw(g, off, 4);
    fx(g, { k: 'challenge', who: pi, against: pd.by, won: true });
    fx(g, { k: 'draw', who: pd.by, n: 4 });
    pd.n -= 4;
    g.msg = `${p.name} thách thức thành công! ${off.name} còn bài màu ${CN[pd.prevColor]} nên bị phạt rút 4.`;
    if (pd.n <= 0) g.pending = null;
    else g.msg += ` ${p.name} vẫn phải rút ${pd.n} hoặc đè tiếp.`;
  } else {
    const n = pd.n + 2;
    draw(g, p, n);
    fx(g, { k: 'challenge', who: pi, against: pd.by, won: false });
    fx(g, { k: 'draw', who: pi, n });
    g.msg = `${p.name} thách thức thất bại: ${off.name} đánh đúng luật. ${p.name} rút ${n} lá và mất lượt.`;
    g.pending = null;
    endTurn(g);
  }
}

function catchCall(g, by) {
  const v = g.vuln;
  const p = g.ps[v];
  draw(g, p, 2);
  fx(g, { k: 'caught', who: v, by });
  fx(g, { k: 'draw', who: v, n: 2 });
  g.msg = `${g.ps[by].name} bắt lỗi ${p.name} quên báo 1 lá! ${p.name} rút 2.`;
  g.vuln = null;
}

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

  // Actions allowed out of turn.
  if (a.k === 'catch') {
    if (g.vuln == null || g.vuln === me) fail('Không có ai để bắt lỗi.');
    return catchCall(g, me);
  }
  if (a.k === 'say') {
    if (g.vuln === me) {
      g.vuln = null;
      g.msg = `${P.name} kịp hô "Báo 1 lá!"`;
      fx(g, { k: 'call', who: me });
      return;
    }
    if (g.turn === me && P.hand.length === 2) g.said = true;
    return;
  }

  if (g.turn !== me) fail('Chưa tới lượt bạn.');
  if (g.vuln != null && g.vuln !== me) g.vuln = null; // the catch window closes once the next player acts
  switch (a.k) {
    case 'play': {
      const c = P.hand[a.i];
      if (!c) return;
      if (g.drawn != null && c.id !== g.drawn) fail('Chỉ được đánh lá vừa rút, hoặc bỏ lượt.');
      if (wildLast(g, c, P)) fail('Không được kết thúc bằng lá Đổi màu. Hãy rút bài.');
      if (!canPlay(g, c, P)) fail(g.pending ? `Bạn phải rút ${g.pending.n} lá${g.o.stack ? ' hoặc đè bằng lá rút' : ''}.` : `Lá này không khớp. Cần màu ${CN[g.color]} hoặc ${VN[top(g).v] || 'số ' + top(g).v}.`);
      if (c.c === 'w' && !CN[a.col]) fail('Hãy chọn màu.');
      return play(g, me, a.i, a.col);
    }
    case 'take':
      if (!g.pending) return;
      return take(g, me);
    case 'challenge':
      if (!g.pending?.canChallenge) fail('Không thách thức được lúc này.');
      return challenge(g, me);
    case 'draw': {
      if (g.pending) return take(g, me);
      if (g.drawn != null) return;
      const [c] = draw(g, P, 1);
      fx(g, { k: 'draw', who: me, n: 1 });
      if (c && canPlay(g, c, P)) {
        g.drawn = c.id;
        g.msg = `${P.name} rút 1 lá và có thể đánh luôn.`;
      } else {
        g.msg = `${P.name} rút 1 lá và bỏ lượt.`;
        endTurn(g);
      }
      return;
    }
    case 'pass':
      if (g.drawn == null) return;
      g.msg = `${P.name} bỏ lượt.`;
      return endTurn(g);
  }
}

export function nextTick(g) {
  if (g.phase !== 'play') return null;
  const humanVuln = g.vuln != null && !g.ps[g.vuln].bot;
  const botVuln = g.vuln != null && g.ps[g.vuln].bot;
  if (g.ps[g.turn].bot || humanVuln) return Math.max(BOT_DELAY, botVuln ? g.vulnAt + CATCH_WINDOW - Date.now() : 0);
  return null;
}

export function tick(g) {
  if (g.phase !== 'play') return false;
  // A bot that notices a human forgot to call catches them.
  if (g.vuln != null && !g.ps[g.vuln].bot) {
    const catcher = g.ps.findIndex((p, i) => p.bot && i !== g.vuln);
    if (catcher >= 0 && Math.random() < 0.75) {
      catchCall(g, catcher);
      return true;
    }
  }
  const p = g.ps[g.turn];
  if (!p.bot) return false;
  if (g.vuln != null && g.vuln !== g.turn) g.vuln = null;
  const me = g.turn;
  if (g.pending) {
    const stackers = p.hand.map((c, i) => ({ c, i })).filter((o) => canPlay(g, o.c, p));
    if (stackers.length) {
      const o = stackers.sort((a, b) => (a.c.v === '+2' ? -1 : 1) - (b.c.v === '+2' ? -1 : 1))[0];
      play(g, me, o.i, bestColor(p));
      return true;
    }
    if (g.pending.canChallenge && Math.random() < 0.35) challenge(g, me);
    else take(g, me);
    return true;
  }
  let opts = p.hand.map((c, i) => ({ c, i })).filter((o) => canPlay(g, o.c, p));
  if (!opts.length) {
    const [c] = draw(g, p, 1);
    fx(g, { k: 'draw', who: me, n: 1 });
    const i = c ? p.hand.indexOf(c) : -1;
    if (i >= 0 && canPlay(g, c, p)) opts = [{ c, i }];
    else {
      g.msg = `${p.name} rút 1 lá và bỏ lượt.`;
      endTurn(g);
      return true;
    }
  }
  const nx = g.ps[nextIdx(g)].hand.length;
  const sc = (o) => (g.o.noWildLast && p.hand.length === 2 && o.c.c === 'w' ? 10 : o.c.v === '+4' ? 1 : o.c.v === 'wild' ? 2 : ['+2', 'skip', 'rev'].includes(o.c.v) ? (nx <= 2 ? 9 : 5) : 6 + (o.c.c === g.color ? 1 : 0));
  opts.sort((a, b) => sc(b) - sc(a));
  const o = opts[0];
  play(g, me, o.i, o.c.c === 'w' ? bestColor(p) : undefined);
  return true;
}

function bestColor(p) {
  const n = { r: 0, y: 0, g: 0, b: 0 };
  p.hand.forEach((c) => c.c !== 'w' && n[c.c]++);
  return Object.keys(n).sort((a, b) => n[b] - n[a] || Math.random() - 0.5)[0];
}

export function view(g, pid) {
  const me = g.ps.findIndex((p) => p.id === pid);
  const P = g.ps[me];
  const myTurn = g.phase === 'play' && g.turn === me;
  return {
    phase: g.phase,
    me,
    o: g.o,
    ps: g.ps.map((p) => ({ name: p.name, bot: p.bot, n: p.hand.length })),
    hand: P ? P.hand : [],
    ok: P ? P.hand.map((c) => myTurn && canPlay(g, c, P) && (g.drawn == null || g.drawn === c.id)) : [],
    top: top(g),
    color: g.color,
    turn: g.turn,
    dir: g.dir,
    deck: g.deck.length,
    drawn: myTurn ? g.drawn : null,
    said: g.said,
    pending: g.pending ? { n: g.pending.n, canChallenge: g.pending.canChallenge, by: g.pending.by } : null,
    vuln: g.vuln,
    msg: g.msg,
    winner: g.winner,
    fx: g.fx,
  };
}
