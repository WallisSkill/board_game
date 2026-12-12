// Ma Sói visual effects, server side: turns what an action changed into the `fx` list that
// public/fx-werewolf.js plays. The rules in werewolf.js know nothing about it, except that they may
// announce a moment themselves with  (g.cues ||= []).push({ k, i, ..., to: [players], late: 1 })
//   to: who may see it (left out: the whole village); late: after the dawn or hanging scene, not before.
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
  phase: g.phase, hunter: g.hunter, rage: g.rage, silenced: g.silenced, lovers: g.lovers,
  picks: { ...g.picks }, wolfVotes: { ...g.wolfVotes }, votes: { ...g.votes },
  players: g.players.map((p) => ({ ...p, knows: { ...p.knows } })),
});

function derive(g, b, me, a, R) {
  const P = g.players, B = b.players, pk = g.picks || {};
  const all = P.map((p, i) => i);
  const was = (k) => pk[k] != null && b.picks[k] == null;
  const pub = (e) => push(g, e);
  const tell = (who, e) => new Set(who).forEach((i) => P[i] && push(g, e, i));
  const pack = all.filter((i) => P[i].alive && isBiter(P[i]));
  const cues = (late) => {
    for (const { to, late: l, ...e } of g.cues || []) if (!!l === late) to ? tell(to, e) : pub(e);
  };

  /* What a player just did, on the screens of those involved. */
  for (const t of list(g.wolfVotes?.[me])) if (!list(b.wolfVotes[me]).includes(t)) tell([me], { k: 'claw', i: t });
  if (was('wolf')) {
    const voters = [me, ...Object.keys(g.wolfVotes || {}).map(Number)].filter((i) => P[i]?.alive);
    for (const t of list(pk.wolf)) tell(voters, { k: 'bite', i: t });
  }
  for (const k of ['white', 'water', 'silence', 'guard', 'doctor', 'heal', 'poison']) if (was(k)) tell([me], { k, i: pk[k] });
  if (g.lovers && !b.lovers) tell([me, ...g.lovers], { k: 'lovers', i: g.lovers[0], j: g.lovers[1] });
  P.forEach((p, t) => p.cult && !B[t].cult && tell([me, t], { k: 'cult', i: t }));
  if (a?.k === 'night') {
    // A fresh `knows` entry is a fresh look, even at someone already checked before.
    for (const [t, k] of Object.entries(P[me].knows || {})) {
      if (k === B[me].knows[t]) continue;
      if (k.mark) tell([me], { k: 'seer', i: +t, wolf: k.mark === 'Sói' });
      else if (P[me].role === 'wolfseer') tell([me], { k: 'look', i: +t, role: k.role });
      else if (P[me].role === 'girl') {
        const caught = !!g.res?.bad;
        tell([me], { k: 'peek', i: +t, caught });
        if (caught) tell(pack, { k: 'caught', i: me });
      }
    }
  }
  if (a?.k === 'vote' && g.votes?.[me] !== b.votes[me]) tell([me], { k: 'ballot', i: g.votes[me] });
  cues(false);

  /* The scene everybody watches. Lovers who follow into death are listed apart: hb. */
  const dead = all.filter((i) => B[i].alive && !P[i].alive);
  const hb = dead.filter((i) => P[i].heartbreak), first = dead.find((i) => !P[i].heartbreak) ?? dead[0];
  const isDawn = b.phase === 'night' && g.phase !== 'night';
  let broken = hb;
  const spared = all.filter((i) => P[i].spared && !B[i].spared), fools = all.filter((i) => P[i].mute && !B[i].mute);
  all.filter((i) => P[i].role === 'mayor' && P[i].shown && !B[i].shown).forEach((i) => pub({ k: 'mayor', i }));
  spared.forEach((i) => pub({ k: 'spared', i }));
  fools.forEach((i) => pub({ k: 'fool', i }));
  if (isDawn) {
    pub({ k: 'dawn', dead, hb });
    broken = [];
  } else if (a?.k === 'day' && P[me].fired && !B[me].fired) {
    const t = a.i[0], hit = isBiter(P[t]);
    pub({ k: 'duel', by: me, i: t, hit });
    broken = dead.filter((i) => i !== t && (hit || i !== me));
  } else if (dead.length && b.phase === 'vote') pub({ k: 'hang', i: first });
  else if (dead.length && b.phase === 'hunter') pub({ k: 'shot', by: b.hunter, i: first });
  else if (dead.length) {
    pub({ k: 'die', dead, hb });
    broken = [];
  } else if (b.phase === 'hunter') pub({ k: 'nofire', i: b.hunter });
  else if (g.phase === 'verdict' && b.phase !== 'verdict' && !spared.length && !fools.length) pub({ k: 'nohang', tie: (g.lastVotes || []).some(([, t]) => t >= 0) });
  if (broken.length) pub({ k: 'broken', dead: broken });

  /* What follows from it. */
  if (g.phase !== 'end') {
    if (isDawn) {
      const bear = all.find((i) => P[i].alive && P[i].role === 'bear');
      if (bear != null) pub({ k: 'bear', calm: !R.neighbours(g, bear).some((j) => isBiter(P[j])) });
      if (g.silenced != null && g.silenced !== b.silenced) pub({ k: 'muted', i: g.silenced });
      for (const i of all) {
        if (!P[i].alive || P[i].role !== 'insomniac') continue;
        const nb = R.neighbours(g, i);
        tell([i], { k: 'awake', nb, up: nb.some((j) => g.woke.includes(j)) });
      }
    }
    for (const i of all) {
      const changed = P[i].role !== B[i].role && P[i].was;
      if (P[i].hurt && !B[i].hurt) tell([i], { k: 'tough', i });
      if (changed === 'cursed') tell([i, ...pack, ...all.filter((j) => P[j].alive && P[j].role === 'minion')], { k: 'turn', i });
      if (changed === 'apprentice') tell([i], { k: 'gift', i });
    }
    if (g.rage && !b.rage) tell(pack, { k: 'rage', i: dead.find((i) => P[i].role === 'cub') });
    cues(true);
    if (g.phase === 'hunter' && (b.phase !== 'hunter' || b.hunter !== g.hunter)) pub({ k: 'aim', i: g.hunter });
  }

  if (g.phase === 'night' && b.phase !== 'night') {
    pub({ k: 'night', n: g.night });
    if (g.night === 1) {
      const twins = all.filter((i) => P[i].role === 'twin');
      twins.forEach((i) => tell([i], { k: 'twins', i: twins.find((j) => j !== i) }));
      if (pack.length > 1) pack.forEach((i) => tell([i], { k: 'pack', list: pack.filter((j) => j !== i) }));
      tell(all.filter((i) => P[i].role === 'minion'), { k: 'minion', list: pack });
    }
    for (const i of all) if (P[i].was === 'drunk' && P[i].role !== B[i].role) tell([i], { k: 'sober', i, role: P[i].role });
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
