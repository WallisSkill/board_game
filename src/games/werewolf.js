// Ma Sói: the server is the moderator. Every player acts on their own device.
export const title = 'Ma Sói';
export const minPlayers = 4;
export const maxPlayers = 18;

export const ROLES = {
  wolf: { n: 'Ma sói' },
  seer: { n: 'Tiên tri' },
  guard: { n: 'Bảo vệ' },
  witch: { n: 'Phù thủy' },
  hunter: { n: 'Thợ săn' },
  villager: { n: 'Dân làng' },
};
const SPECIAL = ['wolf', 'seer', 'guard', 'witch', 'hunter'];
const MAXC = { wolf: 6, seer: 1, guard: 1, witch: 1, hunter: 1 };

export function defaults() {
  return { counts: { wolf: 2, seer: 1, guard: 1, witch: 1, hunter: 0 }, reveal: true, dayLen: 180 };
}

export function cleanOpts(o) {
  const counts = {};
  for (const r of SPECIAL) counts[r] = Math.max(r === 'wolf' ? 1 : 0, Math.min(MAXC[r], Math.floor(+o.counts?.[r] || 0)));
  return { counts, reveal: !!o.reveal, dayLen: Math.max(30, Math.min(900, Math.round((+o.dayLen || 180) / 30) * 30)) };
}

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function create(opts, players) {
  const n = players.length;
  if (n < minPlayers) throw new Error(`Cần ít nhất ${minPlayers} người.`);
  const roles = [];
  for (const r of SPECIAL) for (let k = 0; k < opts.counts[r]; k++) roles.push(r);
  if (roles.length > n) throw new Error('Số vai đặc biệt nhiều hơn số người trong phòng.');
  if (opts.counts.wolf * 2 >= n) throw new Error('Quá nhiều sói so với số người.');
  while (roles.length < n) roles.push('villager');
  shuffle(roles);
  return {
    phase: 'reveal',
    players: players.map((p, i) => ({ id: p.id, name: p.name, role: roles[i], alive: true, ready: false })),
    night: 0,
    potions: { heal: true, kill: true },
    lastGuard: null,
    reveal: opts.reveal,
    dayLen: opts.dayLen,
    log: [],
    news: '',
  };
}

const idxOf = (g, pid) => g.players.findIndex((p) => p.id === pid);
const alive = (g) => g.players.map((p, i) => i).filter((i) => g.players[i].alive);
const has = (g, role) => g.players.some((p) => p.alive && p.role === role);
const label = (g, i) => g.players[i].name + (g.reveal ? ` (${ROLES[g.players[i].role].n})` : '');
const fail = (msg) => {
  throw new Error(msg);
};

function startNight(g) {
  g.night++;
  g.phase = 'night';
  g.steps = [...(has(g, 'guard') ? ['guard'] : []), 'wolf', ...(has(g, 'seer') ? ['seer'] : []), ...(has(g, 'witch') ? ['witch'] : [])];
  g.step = 0;
  g.picks = {};
  g.wolfVotes = {};
  g.votes = {};
}

function nextStep(g) {
  g.step++;
  if (g.step >= g.steps.length) dawn(g);
}

function dawn(g) {
  const pk = g.picks;
  const dead = [];
  if (pk.wolf != null && pk.wolf !== pk.guard && !pk.save) dead.push(pk.wolf);
  if (pk.poison != null && !dead.includes(pk.poison)) dead.push(pk.poison);
  g.lastGuard = pk.guard ?? null;
  dead.forEach((i) => (g.players[i].alive = false));
  g.news = dead.length ? `Trời sáng. Đêm qua ${dead.map((i) => label(g, i)).join(' và ')} đã chết.` : 'Trời sáng. Đêm qua không ai chết.';
  g.log.push(`Đêm ${g.night}: ` + (dead.length ? dead.map((i) => label(g, i)).join(', ') + ' chết' : 'bình yên'));
  afterDeaths(g, dead, 'day');
}

function afterDeaths(g, dead, next) {
  const h = dead.find((i) => g.players[i].role === 'hunter');
  if (h != null) {
    g.hunter = h;
    g.after = next;
    g.phase = 'hunter';
    return;
  }
  finish(g, next);
}

function finish(g, next) {
  const wolves = g.players.filter((p) => p.alive && p.role === 'wolf').length;
  const rest = g.players.filter((p) => p.alive && p.role !== 'wolf').length;
  if (!wolves || wolves >= rest) {
    g.phase = 'end';
    g.winner = wolves ? 'wolf' : 'village';
    return;
  }
  g.phase = next;
  if (next === 'day') g.dayEnd = Date.now() + g.dayLen * 1000;
  if (next === 'vote') g.votes = {};
}

function resolveVote(g) {
  const tally = {};
  for (const [, t] of Object.entries(g.votes)) if (t >= 0) tally[t] = (tally[t] || 0) + 1;
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter((k) => tally[k] === max).map(Number);
  g.lastVotes = Object.entries(g.votes).map(([v, t]) => [+v, t]);
  if (max > 0 && top.length === 1) {
    const k = top[0];
    g.players[k].alive = false;
    g.news = `Làng đã treo cổ ${label(g, k)} với ${max} phiếu.`;
    g.log.push(`Ngày ${g.night}: treo cổ ${label(g, k)}`);
    afterDeaths(g, [k], 'verdict');
  } else {
    g.news = max > 0 ? 'Phiếu bị hoà, hôm nay không ai bị treo cổ.' : 'Làng không treo cổ ai hôm nay.';
    g.log.push(`Ngày ${g.night}: không treo ai`);
    g.phase = 'verdict';
  }
}

function rulesAct(g, pid, a, isHost) {
  const me = idxOf(g, pid);
  if (me < 0) fail('Bạn không ở trong ván này.');
  const P = g.players[me];
  const t = Number.isInteger(a.i) ? a.i : null;
  const okTarget = (cond = () => true) => t != null && g.players[t]?.alive && cond(g.players[t], t);
  const step = g.phase === 'night' ? g.steps[g.step] : null;
  const mine = (role) => step === role && P.alive && P.role === role;

  switch (a.k) {
    case 'ready':
      if (g.phase !== 'reveal') return;
      P.ready = true;
      if (g.players.every((p) => p.ready)) startNight(g);
      return;
    case 'force': // host pushes a stuck phase forward
      if (!isHost) fail('Chỉ chủ phòng làm được việc này.');
      if (g.phase === 'reveal') startNight(g);
      else if (g.phase === 'night') nextStep(g);
      else if (g.phase === 'day') finish(g, 'vote');
      else if (g.phase === 'vote') resolveVote(g);
      else if (g.phase === 'hunter') finish(g, g.after);
      else if (g.phase === 'verdict') startNight(g);
      return;
    case 'time':
      if (!isHost || g.phase !== 'day') return;
      g.dayEnd = Math.max(Date.now(), g.dayEnd + (a.d > 0 ? 30000 : -30000));
      return;
    case 'guard':
      if (!mine('guard')) fail('Chưa tới lượt bạn.');
      if (!okTarget((p, i) => i !== g.lastGuard)) fail('Không chọn được người này.');
      g.picks.guard = t;
      return nextStep(g);
    case 'wolf': {
      if (!mine('wolf')) fail('Chưa tới lượt bạn.');
      if (!okTarget((p) => p.role !== 'wolf')) fail('Không chọn được người này.');
      g.wolfVotes[me] = t;
      const pack = alive(g).filter((i) => g.players[i].role === 'wolf');
      if (pack.every((i) => g.wolfVotes[i] === t)) {
        g.picks.wolf = t;
        nextStep(g);
      }
      return;
    }
    case 'seer':
      if (!mine('seer') || g.picks.seer != null) fail('Chưa tới lượt bạn.');
      if (!okTarget((p, i) => i !== me)) fail('Không chọn được người này.');
      g.picks.seer = t;
      return;
    case 'seerDone':
      if (!mine('seer') || g.picks.seer == null) return;
      return nextStep(g);
    case 'witch':
      if (!mine('witch')) fail('Chưa tới lượt bạn.');
      if (a.save && g.potions.heal && g.picks.wolf != null) {
        g.picks.save = true;
        g.potions.heal = false;
      }
      if (t != null && g.potions.kill && okTarget()) {
        g.picks.poison = t;
        g.potions.kill = false;
      }
      return nextStep(g);
    case 'vote':
      if (g.phase !== 'vote' || !P.alive) fail('Bạn không bỏ phiếu được lúc này.');
      if (a.i !== -1 && !okTarget()) fail('Không chọn được người này.');
      g.votes[me] = a.i;
      if (alive(g).every((i) => g.votes[i] !== undefined)) resolveVote(g);
      return;
    case 'shoot':
      if (g.phase !== 'hunter' || me !== g.hunter) fail('Chưa tới lượt bạn.');
      if (a.i === -1) return finish(g, g.after);
      if (!okTarget((p, i) => i !== me)) fail('Không chọn được người này.');
      g.players[t].alive = false;
      g.news += ` Thợ săn ${g.players[me].name} bắn chết ${label(g, t)}.`;
      g.log.push(`Thợ săn bắn ${label(g, t)}`);
      return afterDeaths(g, [t], g.after);
  }
}

export function nextTick(g) {
  return g.phase === 'day' ? g.dayEnd - Date.now() : null;
}
export function tick(g) {
  if (g.phase !== 'day' || Date.now() < g.dayEnd - 50) return false;
  finish(g, 'vote');
  return true;
}

function rulesView(g, pid) {
  const me = idxOf(g, pid);
  const P = g.players[me] || { role: null, alive: false };
  const end = g.phase === 'end';
  const step = g.phase === 'night' ? g.steps[g.step] : null;
  const myTurn =
    (step && P.alive && P.role === step) || (g.phase === 'hunter' && me === g.hunter) || (g.phase === 'vote' && P.alive && g.votes[me] === undefined);
  const v = {
    phase: g.phase,
    night: g.night,
    news: g.news,
    log: g.log,
    me,
    role: P.role,
    alive: P.alive,
    myTurn: !!myTurn,
    step: myTurn && g.phase === 'night' ? step : null,
    dayEnd: g.dayEnd,
    winner: g.winner,
    players: g.players.map((p, i) => ({
      name: p.name,
      alive: p.alive,
      ready: p.ready,
      role: end || i === me || (P.role === 'wolf' && p.role === 'wolf') || (!p.alive && g.reveal) ? p.role : null,
    })),
  };
  if (g.phase === 'vote') {
    v.voted = Object.keys(g.votes).length;
    v.voters = alive(g).length;
    v.myVote = g.votes[me];
  }
  if (g.phase === 'verdict' || end) v.lastVotes = g.lastVotes || [];
  if (g.phase === 'hunter') v.hunter = g.hunter;
  if (v.step === 'guard') v.lastGuard = g.lastGuard;
  if (v.step === 'wolf') v.wolfVotes = g.wolfVotes;
  if (v.step === 'seer' && g.picks.seer != null) v.seen = { i: g.picks.seer, wolf: g.players[g.picks.seer].role === 'wolf' };
  if (v.step === 'witch') {
    v.victim = g.picks.wolf ?? null;
    v.potions = g.potions;
  }
  return v;
}

/* ---------- Visual effects (played by public/fx-werewolf.js) ----------
 * Effects are derived from what an action changed, so the rules above stay untouched.
 * Public events (night, dawn, hang, shot, die, win) carry a shared seq. Secret events
 * (claw, bite, guard, seer, heal, poison) are stored per recipient with that player's
 * own counter, so the numbering never hints at what others did at night. */
const FX_KEEP = 30;
function pushFx(g, e, to) {
  g.fxp ||= {};
  const seq = to == null ? (g.fxs = (g.fxs || 0) + 1) : (g.fxp[to] = (g.fxp[to] || 0) + 1);
  g.fx = [...(g.fx || []).slice(1 - FX_KEEP), to == null ? { ...e, seq } : { ...e, seq, to }];
}
// Works with the old state shapes and with the full role pool's (array wolf picks and votes,
// picks.heal instead of picks.save, seer results in players[me].knows[t].mark).
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
function deriveFx(g, b, me) {
  const pk = g.picks || {}, P = g.players, was = (k) => pk[k] != null && b.picks[k] == null;
  for (const t of list(g.wolfVotes?.[me])) if (!list(b.wolfVotes[me]).includes(t)) pushFx(g, { k: 'claw', i: t }, me);
  if (was('wolf')) {
    const pack = new Set([me, ...Object.keys(g.wolfVotes || {}).map(Number)].filter((i) => P[i]?.alive));
    for (const t of list(pk.wolf)) pack.forEach((i) => pushFx(g, { k: 'bite', i: t }, i));
  }
  if (was('white')) pushFx(g, { k: 'bite', i: pk.white }, me);
  if (was('guard')) pushFx(g, { k: 'guard', i: pk.guard }, me);
  if (was('doctor')) pushFx(g, { k: 'guard', i: pk.doctor }, me);
  if (was('seer')) pushFx(g, { k: 'seer', i: pk.seer, wolf: P[pk.seer].role === 'wolf' }, me);
  for (const [t, k] of Object.entries(P[me]?.knows || {})) if (k?.mark && !b.knows[t]?.mark) pushFx(g, { k: 'seer', i: +t, wolf: k.mark === 'Sói' }, me);
  if (pk.save && !b.picks.save) pushFx(g, { k: 'heal', i: list(pk.wolf)[0] }, me);
  if (was('heal')) pushFx(g, { k: 'heal', i: pk.heal }, me);
  if (was('poison')) pushFx(g, { k: 'poison', i: pk.poison }, me);
  const dead = P.map((p, i) => i).filter((i) => b.alive[i] && !P[i].alive);
  if (b.phase === 'night' && g.phase !== 'night') pushFx(g, { k: 'dawn', dead });
  else if (dead.length && b.phase === 'vote') pushFx(g, { k: 'hang', i: dead[0] });
  else if (dead.length && b.phase === 'hunter') pushFx(g, { k: 'shot', by: b.hunter, i: dead[0] });
  else if (dead.length) pushFx(g, { k: 'die', dead });
  if (g.phase === 'night' && b.phase !== 'night') pushFx(g, { k: 'night', n: g.night });
  if (g.phase === 'end' && b.phase !== 'end') pushFx(g, { k: 'win', side: g.winner });
}
export function act(g, pid, a, isHost) {
  const me = idxOf(g, pid);
  const b = { phase: g.phase, hunter: g.hunter, alive: g.players.map((p) => p.alive), picks: { ...g.picks }, wolfVotes: { ...g.wolfVotes }, knows: { ...g.players[me]?.knows } };
  const r = rulesAct(g, pid, a, isHost);
  deriveFx(g, b, me);
  return r;
}
export function view(g, pid) {
  const v = rulesView(g, pid);
  v.fx = (g.fx || []).filter((e) => e.to == null || e.to === v.me).map(({ to, ...e }) => (to == null ? e : { ...e, own: 1 }));
  return v;
}
