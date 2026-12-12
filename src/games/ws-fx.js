// Ma Sói visual effects, server side: turns what an action changed into the `fx` list that
// public/fx-werewolf.js plays. The rules in werewolf.js know nothing about it, except that they may
// announce a moment that cannot be read off the state:  cue(g, { k, i, ..., late: 1 }, [players])
//   players: who may see it (left out: the whole village); late: after the dawn or hanging scene, not before.
//
// Public events carry a shared seq. Secret ones are stored per recipient with that player's own counter,
// so the numbering never hints at what others did. A secret event goes only to players whom the rules
// tell the same thing in their notes or on their screen.
import { BITERS } from '../../public/ws-roles.js';

const KEEP = 60;
const isBiter = (p) => BITERS.includes(p.role);
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

function push(g, e, to) {
  g.fxp ||= {};
  const seq = to == null ? (g.fxs = (g.fxs || 0) + 1) : (g.fxp[to] = (g.fxp[to] || 0) + 1);
  g.fx = [...(g.fx || []).slice(1 - KEEP), to == null ? { ...e, seq } : { ...e, seq, to }];
}

const snap = (g) => ({
  phase: g.phase, night: g.night, hunter: g.hunter, rage: g.rage, silenced: g.silenced, lovers: g.lovers, ballots: g.lastVotes, res: g.res,
  step: g.phase === 'night' ? g.steps[g.step] : null, ghoulVotes: { ...g.ghoulVotes },
  picks: { ...g.picks }, wolfVotes: { ...g.wolfVotes }, votes: { ...g.votes },
  players: g.players.map((p) => ({ ...p, knows: { ...p.knows } })),
});

// What a role is told about others when it is received: on night one, or on taking it over as the heir.
function intro(g, i, tell) {
  const P = g.players, kin = (f) => P.map((p, j) => j).filter((j) => j !== i && P[j].alive && f(P[j]));
  const p = P[i], show = (k, l) => l.length && tell([i], { k, list: l });
  if (isBiter(p)) show('pack', kin(isBiter));
  else if (p.role === 'minion') show('minion', kin(isBiter));
  else if (p.role === 'twin') kin((q) => q.role === 'twin').slice(0, 1).forEach((j) => tell([i], { k: 'twins', i: j }));
  else if (p.role === 'ghoul') show('kin', kin((q) => q.role === 'ghoul'));
  else if (p.role === 'gossip' && p.tip) show('gossip', p.tip);
  else if (p.role === 'attendant' && p.tip) tell([i], { k: 'attendant', list: p.tip });
  else if (p.role === 'creditor' && p.debts) show('creditor', p.debts);
}

// Night steps that answer a question at once: what the asker's screen shows.
const ANSWERS = {
  fortune: (g, t, hit) => ({ k: 'fortune', i: t[0], hit }),
  warlock: (g, t, hit) => ({ k: 'warlock', i: t[0], hit }),
  weigher: (g, t, hit) => ({ k: 'weigh', i: t[0], j: t[1], same: !hit }),
  geomancer: (g, t, hit, R) => {
    const three = [t[0], ...R.neighbours(g, t[0])];
    return { k: 'compass', i: t[0], list: three, n: three.filter((i) => isBiter(g.players[i])).length };
  },
};

function derive(g, b, me, a, R) {
  const P = g.players, B = b.players, pk = g.picks || {};
  const all = P.map((p, i) => i);
  const was = (k) => pk[k] != null && b.picks[k] == null;
  const pub = (e) => push(g, e);
  const tell = (who, e) => new Set(who).forEach((i) => P[i] && push(g, e, i));
  const live = (f) => all.filter((i) => P[i].alive && f(P[i], i));
  const pack = live(isBiter);
  const cues = (late) => {
    for (const { to, late: l, ...e } of g.cues || []) if (!!l === late) to ? tell(to, e) : pub(e);
  };

  /* What a player just did, on the screens of those involved. */
  for (const t of list(g.wolfVotes?.[me])) if (!list(b.wolfVotes[me]).includes(t)) tell([me], { k: 'claw', i: t });
  for (const t of list(g.ghoulVotes?.[me])) if (!list(b.ghoulVotes[me]).includes(t)) tell([me], { k: 'gnaw', i: t });
  if (was('wolf')) {
    const voters = [me, ...Object.keys(g.wolfVotes || {}).map(Number)].filter((i) => P[i]?.alive);
    for (const t of list(pk.wolf)) tell(voters, { k: 'bite', i: t });
  }
  if (was('ghoul')) tell(Object.keys(g.ghoulVotes).map(Number), { k: 'ghoul', i: pk.ghoul[0] });
  for (const k of ['white', 'water', 'silence', 'guard', 'doctor', 'heal', 'poison', 'jail', 'refuge', 'bodyguard', 'trap', 'watch', 'gorge', 'infect', 'tiger', 'stab', 'dream', 'heir']) {
    if (was(k)) tell([me], { k, i: pk[k] });
  }
  if (was('jail')) tell([pk.jail], { k: 'jailed' });
  if (g.lovers && !b.lovers) tell([me, ...g.lovers], { k: 'lovers', i: g.lovers[0], j: g.lovers[1] });
  if (was('cult')) tell([me, pk.cult], { k: 'cult', i: pk.cult });
  if (a?.k === 'night') {
    if (P[me].bet && !B[me].bet) tell([me], { k: 'bet', side: P[me].bet });
    if (g.res && !b.res && ANSWERS[b.step]) tell([me], ANSWERS[b.step](g, a.i, !!g.res.bad, R));
    // A fresh `knows` entry is a fresh look, even at someone already checked before.
    if (['seer', 'wolfseer', 'girl'].includes(b.step)) {
      for (const [t, k] of Object.entries(P[me].knows)) {
        if (k === B[me].knows[t]) continue;
        if (b.step === 'seer') tell([me], { k: 'seer', i: +t, wolf: !!g.res?.bad });
        else if (b.step === 'wolfseer') tell([me], { k: 'look', i: +t, role: k.role });
        else {
          const caught = !!g.res?.bad;
          tell([me], { k: 'peek', i: +t, caught });
          if (caught) tell(pack, { k: 'caught', i: me });
        }
      }
    }
  }
  if (a?.k === 'day' && P[me].pledge != null && B[me].pledge == null) tell([me], { k: 'pledge', i: P[me].pledge });
  if (a?.k === 'day' && P[me].role === 'crier' && P[me].used && !B[me].used) pub({ k: 'crier', i: me });
  if (a?.k === 'vote' && g.votes?.[me] !== b.votes[me]) tell([me], { k: 'ballot', i: g.votes[me] });
  // The mayor shows himself by voting, before anything comes of the vote.
  all.filter((i) => P[i].role === 'mayor' && P[i].shown && !B[i].shown).forEach((i) => pub({ k: 'mayor', i }));
  cues(false);

  // Night falls first, then what players learn at its start. With nobody to call, it is over in the same step.
  const newNight = g.night !== b.night, nightfall = () => {
    pub({ k: 'night', n: g.night });
    if (g.night === 1) all.forEach((i) => intro(g, i, tell));
    for (const i of all) if (P[i].was === 'drunk' && P[i].role !== B[i].role) tell([i], { k: 'sober', i, role: P[i].role });
  };
  if (newNight && g.phase !== 'night') nightfall();

  /* The scene everybody watches. Lovers who follow into death are listed apart: hb. */
  const dead = all.filter((i) => B[i].alive && !P[i].alive);
  const hb = dead.filter((i) => P[i].heartbreak), rest = dead.filter((i) => !P[i].heartbreak);
  const isDawn = (newNight || b.phase === 'night') && g.phase !== 'night', voted = g.lastVotes !== b.ballots;
  let broken = hb;
  if (isDawn) {
    pub({ k: 'dawn', dead, hb });
    broken = [];
  } else if (voted) {
    const spared = all.filter((i) => P[i].spared && !B[i].spared), fools = all.filter((i) => P[i].mute && !B[i].mute);
    spared.forEach((i) => pub({ k: 'spared', i }));
    fools.forEach((i) => pub({ k: 'fool', i }));
    if (g.hanged != null) {
      pub({ k: 'hang', i: g.hanged });
      const shamed = all.filter((i) => P[i].shame != null && P[i].shame !== B[i].shame);
      if (shamed.length) pub({ k: 'shame', i: g.hanged, list: shamed });
    } else if (!spared.length && !fools.length && !(g.cues || []).some((e) => e.k === 'monk')) pub({ k: 'nohang', tie: g.lastVotes.some(([, t]) => t >= 0) });
    const dusk = rest.filter((i) => i !== g.hanged); // wounded in the night, gone at nightfall
    if (dusk.length) pub({ k: 'dusk', dead: dusk });
  } else if (a?.k === 'day' && P[me].fired && !B[me].fired) {
    const t = a.i[0], hit = isBiter(P[t]);
    pub({ k: 'duel', by: me, i: t, hit });
    broken = dead.filter((i) => i !== t && (hit || i !== me));
  } else if (dead.length && b.phase === 'hunter') pub({ k: 'shot', by: b.hunter, i: g.shotAt });
  else if (dead.length) {
    pub({ k: 'die', dead, hb });
    broken = [];
  } else if (b.phase === 'hunter') pub({ k: 'nofire', i: b.hunter });
  if (broken.length) pub({ k: 'broken', dead: broken });

  /* What follows from it. */
  if (newNight && g.phase === 'night') nightfall();
  cues(true);
  if (g.phase !== 'end') {
    if (isDawn) {
      const bear = all.find((i) => P[i].alive && P[i].role === 'bear');
      if (bear != null) pub({ k: 'bear', asleep: !R.neighbours(g, bear).some((j) => isBiter(P[j])) });
      if (g.silenced != null) pub({ k: 'muted', i: g.silenced });
      if (g.refuge != null) pub({ k: 'sheltered', i: g.refuge });
      if (pk.dream != null) pub({ k: 'omen', i: pk.dream });
      if (!g.fxHungry && P.some((p) => p.role === 'cook' && !p.alive)) {
        g.fxHungry = true;
        pub({ k: 'hungry' });
      }
      for (const i of live((p) => p.role === 'insomniac')) {
        const nb = R.neighbours(g, i);
        tell([i], { k: 'awake', nb, up: nb.some((j) => g.woke.includes(j)) });
      }
      if (pk.watch != null) for (const i of live((p, i) => p.role === 'watchman' && i !== pk.watch)) tell([i], { k: 'lit', i: pk.watch, up: g.woke.includes(pk.watch) });
      for (const i of live((p) => p.role === 'trapper')) {
        for (const [t, k] of Object.entries(P[i].knows)) if (k !== B[i].knows[t]) tell([i], { k: 'snap', i: +t, at: pk.trap });
      }
      for (const i of live((p, i) => p.dusk && !B[i].dusk)) tell([i], { k: P[i].role === 'wrestler' && !list(pk.ghoul).includes(i) ? 'wounded' : 'gutted', i });
    }
    for (const i of live((p, i) => p.role !== B[i].role || (p.hurt && !B[i].hurt))) {
      if (P[i].role === B[i].role) tell([i], { k: 'tough', i });
      else if (P[i].was === 'apprentice' && P[i].role === 'seer') tell([i], { k: 'gift', i });
      else if (P[i].took != null && B[i].took == null) {
        tell([i], { k: 'inherit', i, from: B[i].heirOf, role: P[i].role });
        intro(g, i, tell);
        if (isBiter(P[i])) tell(pack.filter((j) => j !== i), { k: 'turn', i });
        if (P[i].role === 'ghoul') tell(live((p, j) => p.role === 'ghoul' && j !== i), { k: 'kin', list: [i] });
      } else if (P[i].role === 'wolf') {
        // Only the one who turned sees what they were.
        tell([i], { k: 'turn', i, old: P[i].was });
        tell(live((p, j) => j !== i && (isBiter(p) || p.role === 'minion')), { k: 'turn', i });
      }
    }
    if (g.rage && !b.rage) tell(pack, { k: 'rage', i: dead.find((i) => P[i].role === 'cub') });
    if (g.phase === 'hunter' && (b.phase !== 'hunter' || b.hunter !== g.hunter)) pub({ k: 'aim', i: g.hunter });
  }

  if (g.phase === 'end' && b.phase !== 'end') pub({ k: 'win', side: g.winner });
}

// Wraps the rules: same act, view and tick, plus the fx list.
export function withFx(R) {
  const watch = (g, me, a, run) => {
    const b = snap(g);
    try {
      const r = run();
      derive(g, b, me, a, R);
      return r;
    } finally {
      delete g.cues; // also after a refused action, which must leave no trace
    }
  };
  return {
    act: (g, pid, a, isHost) => watch(g, g.players.findIndex((p) => p.id === pid), a, () => R.act(g, pid, a, isHost)),
    tick: (g) => watch(g, -1, null, () => R.tick(g)),
    view(g, pid) {
      const v = R.view(g, pid);
      v.fx = (g.fx || []).filter((e) => e.to == null || e.to === v.me).map(({ to, ...e }) => (to == null ? e : { ...e, own: 1 }));
      return v;
    },
  };
}
