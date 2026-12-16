// Ma Sói: the server is the moderator. Every player acts on their own device.
// Role data (names, sides, weights, night order) lives in public/ws-roles.js, shared with the browser.
import { ROLES, BITERS, CORE_WOLVES, PACKISH, NIGHT, PICKABLE, PRESETS, maxOf } from '../ws-roles.js';
import { withFx } from './ws-fx.js';
import { m, join, fail } from '../i18n.js';

export const title = 'Ma Sói';
export const minPlayers = 4;
export const maxPlayers = 24;
export { ROLES };

export function defaults() {
  return { roles: { ...PRESETS[8] }, reveal: true, dayLen: 180 };
}

// Ranked matches (src/rank.js): how many play, and by which rules. There is no host to push things along, so
// every phase has its time (see pace).
// A banned role (see src/bans.js) is played by a villager instead.
export const ranked = {
  secs: { night: 35, vote: 45 }, // shown before anybody queues; see PACE
  min: 8,
  max: 16,
  opts: (n, ban = []) => {
    const set = Object.entries(PRESETS[Math.max(...Object.keys(PRESETS).filter((k) => k <= n))]);
    return { roles: Object.fromEntries(set.filter(([r]) => !ban.includes('role:' + r))), reveal: true, dayLen: 120 };
  },
  cards: () => [...new Set(Object.keys(PRESETS).filter((k) => k >= 8 && k <= 16).flatMap((k) => Object.keys(PRESETS[k])))].filter((r) => r !== 'wolf').map((r) => 'role:' + r),
};
const PACE = { reveal: 40000, night: 35000, vote: 45000, hunter: 25000, verdict: 12000 };
const GONE = 2500; // when only people who left are waited for

export function cleanOpts(o) {
  const src = o.roles || o.counts || {}; // `counts` is the old option shape
  const roles = {};
  for (const r of PICKABLE) {
    let c = Math.max(0, Math.min(maxOf(r), Math.floor(+src[r] || 0)));
    if (ROLES[r].pair && c) c = 2;
    if (c) roles[r] = c;
  }
  return { roles, reveal: !!o.reveal, dayLen: Math.max(30, Math.min(900, Math.round((+o.dayLen || 180) / 30) * 30)) };
}

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Village roles a sobered-up drunk can become, if nobody already holds them.
const DRUNK_POOL = ['seer', 'guard', 'doctor', 'witch', 'hunter', 'priest', 'elder', 'silencer', 'insomniac', 'bodyguard', 'trapper', 'watchman', 'fortune', 'villager'];

export function create(opts, players, rank) {
  const n = players.length;
  if (n < minPlayers) fail(m`Cần ít nhất ${minPlayers} người.`);
  const roles = [];
  for (const [r, c] of Object.entries(opts.roles || {})) for (let k = 0; k < c; k++) roles.push(r);
  if (roles.length > n) fail('Số vai đã chọn nhiều hơn số người trong phòng.');
  if (!roles.some((r) => CORE_WOLVES.includes(r))) fail('Cần ít nhất một con sói thật sự (không tính Sói trắng, Sói móm, Sói ngủ đông).');
  if (roles.filter((r) => PACKISH.includes(r)).length * 2 >= n) fail('Quá nhiều sói và Ma cà rồng so với số người.');
  while (roles.length < n) roles.push('villager');
  shuffle(roles);
  const g = {
    phase: 'reveal',
    players: players.map((p, i) => ({ id: p.id, name: p.name, role: roles[i], alive: true, ready: false, notes: [], knows: {} })),
    night: 0,
    potions: { heal: true, kill: true },
    water: true,
    lastGuard: null,
    lastSilence: null,
    silenced: null,
    lovers: null,
    rage: false,
    sick: false, // the pack bit someone with the plague: no hunt next night
    refuge: null, // sheltered in the communal house: no votes by or against them today
    calm: 0, // days in a row without a hanging
    quiet: 0,
    reveal: opts.reveal,
    dayLen: opts.dayLen,
    log: [],
    news: '',
  };
  g.players.forEach((p, i) => {
    brief(g, i);
    if (p.role === 'drunk') {
      const pool = DRUNK_POOL.filter((r) => r === 'villager' || !roles.includes(r));
      p.later = pickOne(pool);
    }
  });
  if (rank) {
    g.rank = true;
    pace(g);
  }
  return g;
}

/* ---------- Helpers ---------- */
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const names = (g, l) => join(l.map((i) => g.players[i].name));
const roleName = (r) => m(ROLES[r].n);
const both = (list) => list.reduce((a, b) => m`${a} và ${b}`), either = (list) => list.reduce((a, b) => m`${a} hoặc ${b}`);
// What a role knows the moment it is received: at the deal, or when an heir takes it over.
function brief(g, i) {
  const P = g.players, p = P[i], rest = alive(g).filter((j) => j !== i);
  const pack = rest.filter((j) => isBiter(P[j]));
  if (isBiter(p)) note(g, i, pack.length ? m`Bầy sói của bạn: ${names(g, pack)}.` : m('Bạn là con sói duy nhất.'));
  if (p.role === 'whitewolf') note(g, i, m('Bầy tưởng bạn là sói thường. Đêm chẵn bạn được lén giết một con sói.'));
  if (p.role === 'minion') {
    pack.forEach((j) => (p.knows[j] = { role: 'wolf' }));
    note(g, i, m`Bầy sói là: ${names(g, pack)}. Chúng không biết bạn.`);
  }
  if (p.role === 'twin') {
    const o = rest.find((j) => P[j].role === 'twin');
    if (o != null) {
      p.knows[o] = { role: 'twin' };
      P[o].knows[i] = { role: 'twin' };
      note(g, i, m`Chị em của bạn là ${P[o].name}.`);
    }
  }
  if (p.role === 'cult') p.cult = true;
  if (p.role === 'ghoul') {
    const kin = rest.filter((j) => P[j].role === 'ghoul');
    note(g, i, kin.length ? m`Ma cà rồng cùng hội với bạn: ${names(g, kin)}.` : m('Bạn là Ma cà rồng duy nhất.'));
  }
  if (p.role === 'gossip' && pack.length) {
    const w = pickOne(pack);
    const three = shuffle([w, ...shuffle(rest.filter((j) => j !== w)).slice(0, 2)]);
    p.tip = three;
    note(g, i, m`Nghe khách kháo nhau: trong ${names(g, three)} có ít nhất một con sói.`);
  }
  if (p.role === 'attendant') {
    const s = rest.find((j) => P[j].role === 'seer'), decoy = pickOne(rest.filter((j) => j !== s));
    p.tip = s == null ? [] : shuffle(decoy == null ? [s] : [s, decoy]);
    note(g, i, s == null ? m('Làng này không có Tiên tri.') : m`Một trong hai người này là Tiên tri: ${names(g, p.tip)}.`);
  }
  if (p.role === 'creditor' && !p.debts) {
    p.debts = shuffle(rest.slice()).slice(0, 2);
    note(g, i, m`Hai con nợ của bạn: ${names(g, p.debts)}. Cả hai chết mà bạn còn sống tới cuối ván thì bạn thắng chung.`);
  }
}
// Someone joins the pack mid-game (bitten while cursed, infected, tempted, or a sleeper waking up).
const TURNED = {
  cursed: m('Bạn bị sói cắn và đã hoá sói!'),
  alpha: m('Sói đầu đàn cắn bạn và bạn đã hoá sói!'),
  tempted: m('Hai ngày liền làng không xử được ai. Bạn mất niềm tin và hoá sói.'),
  sleeper: m('Một con sói đã chết, bạn tỉnh giấc ngủ đông.'),
};
function turnWolf(g, i, why) {
  const P = g.players, p = P[i];
  p.was = p.role;
  p.role = 'wolf';
  const pack = alive(g).filter((j) => j !== i && isBiter(P[j]));
  note(g, i, TURNED[why]);
  note(g, i, pack.length ? m`Từ đêm tới bạn đi săn cùng bầy: ${names(g, pack)}.` : m('Từ đêm tới bạn đi săn một mình: bạn là con sói duy nhất.'));
  for (const j of pack) note(g, j, m`${nm(g, i)} đã thành sói và nhập bầy.`);
  P.forEach((q, j) => {
    if (q.role !== 'minion') return;
    q.knows[i] = { role: 'wolf' };
    note(g, j, m`${nm(g, i)} đã thành sói.`);
  });
}
const idxOf = (g, pid) => g.players.findIndex((p) => p.id === pid);
const alive = (g) => g.players.map((p, i) => i).filter((i) => g.players[i].alive);
const isBiter = (p) => BITERS.includes(p.role);
const label = (g, i) => (g.reveal ? m`${g.players[i].name} (${roleName(g.players[i].role)})` : g.players[i].name);
const note = (g, i, text) => g.players[i].notes.push(g.night ? m`Đêm ${g.night}: ${text}` : text);
const nm = (g, i) => g.players[i].name;
// A moment for the effects that cannot be read off the state afterwards (see ws-fx.js).
const cue = (g, e, to) => (g.cues ||= []).push({ ...e, to });

function baseSide(p) {
  return ROLES[p.role].side === 'solo' ? p.role : ROLES[p.role].side;
}
const mixedLovers = (g) => !!g.lovers && baseSide(g.players[g.lovers[0]]) !== baseSide(g.players[g.lovers[1]]);
export function side(g, i) {
  const p = g.players[i];
  if (g.lovers?.includes(i) && mixedLovers(g)) return 'lovers';
  if (p.cult) return 'cult';
  return baseSide(p);
}

// Nearest living player on each side, in join order (the seating for neighbour roles).
function neighbours(g, i) {
  const n = g.players.length, out = new Set();
  for (const d of [-1, 1]) {
    for (let k = 1; k < n; k++) {
      const j = (((i + d * k) % n) + n) % n;
      if (g.players[j].alive) {
        if (j !== i) out.add(j);
        break;
      }
    }
  }
  return [...out];
}

function pickN(a, n, ok) {
  const arr = Array.isArray(a.i) ? a.i : [];
  if (arr.length !== n || new Set(arr).size !== n || !arr.every((x) => Number.isInteger(x) && ok.includes(x))) fail('Không chọn được người này.');
  return [...arr].sort((x, y) => x - y);
}
const others = (g, me) => alive(g).filter((i) => i !== me);

/* ---------- Night steps ---------- */
// who: does this player act in the step. when: is the step called tonight. ready: does it have anything to do.
// dead: the step is for someone who has already died.
// ask: the screen for the acting player. act: validates first, then changes state; returns true when the step is over.
const OK_SKIP = (ok, skip) => [{ k: 'ok', label: ok, need: 1 }, ...(skip ? [{ k: 'skip', label: skip, ghost: true }] : [])];
// One player picks one target; the choice is stored in g.picks[key] and takes effect at dawn.
const pickStep = (key, ok, say, label, skip, { when, then } = {}) => ({
  ...(when && { when }),
  ready: (g, me) => ok(g, me).length > 0,
  ask: (g, me) => ({ say, pick: { n: 1, ok: ok(g, me) }, buttons: OK_SKIP(label, skip) }),
  act(g, me, a) {
    if (a.b === 'skip' && skip) return true;
    const t = pickN(a, 1, ok(g, me))[0];
    g.picks[key] = t;
    then?.(g, me, t);
    return true;
  },
});
// One player checks n targets and sees the answer at once.
const checkStep = (n, say, label, answer, skip) => ({
  ready: (g, me) => others(g, me).length >= n,
  ask: (g, me) => ({ say, pick: { n, ok: others(g, me) }, buttons: [{ k: 'ok', label, need: n }, ...(skip ? [{ k: 'skip', label: skip, ghost: true }] : [])] }),
  act(g, me, a) {
    if (a.b === 'skip' && skip) return true;
    const r = answer(g, me, ...pickN(a, n, others(g, me)));
    note(g, me, r.note || r.text);
    g.res = { text: r.text, bad: !!r.bad };
    return false;
  },
});
const bitable = (g) => alive(g).filter((i) => !isBiter(g.players[i]));
const notGhoul = (g) => alive(g).filter((i) => g.players[i].role !== 'ghoul');
const nightRole = (p) => isBiter(p) || NIGHT.includes(p.role);
const STEPS = {
  heir: pickStep('heir', others, m('Chọn người bạn muốn thừa kế. Khi họ chết, bạn nhận vai của họ.'), m('Thừa kế người này'), null, {
    when: (g) => g.night === 1,
    then: (g, me, t) => {
      g.players[me].heirOf = t;
      note(g, me, m`Bạn sẽ thừa kế vai của ${nm(g, t)} khi người đó chết.`);
    },
  }),
  bettor: {
    when: (g) => g.night === 1,
    ask: () => ({ say: m('Đặt cược: cuối cùng phe nào sẽ thắng?'), buttons: [{ k: 'village', label: m('Phe dân') }, { k: 'wolf', label: m('Phe sói') }, { k: 'other', label: m('Một phe riêng') }] }),
    act(g, me, a) {
      const label = { village: m('phe dân'), wolf: m('phe sói'), other: m('một phe riêng') }[a.b];
      if (!label) fail('Hãy chọn một cửa để cược.');
      g.players[me].bet = a.b;
      note(g, me, m`Bạn đã cược ${label} thắng.`);
      return true;
    },
  },
  jailer: pickStep('jail', (g, me) => others(g, me).filter((i) => i !== g.lastJail), m('Chọn một người để nhốt đêm nay. Họ không làm được gì, và không ai hại được họ.'), m('Nhốt người này'), m('Không nhốt ai'), {
    then: (g, me, t) => note(g, t, m('Bạn bị Cai ngục nhốt tới sáng: không làm được gì, nhưng cũng không ai hại được bạn.')),
  }),
  sexton: pickStep('refuge', (g, me) => others(g, me).filter((i) => i !== g.lastRefuge), m('Chọn một người để mời vào đình. Ngày mai không ai bỏ phiếu cho họ được, và họ cũng không được bỏ phiếu.'), m('Mời vào đình'), m('Không mời ai')),
  bodyguard: pickStep('bodyguard', others, m('Chọn một người để đứng gác. Sói cắn họ thì bạn chết thay.'), m('Gác cho người này'), m('Đêm nay nghỉ')),
  trapper: pickStep('trap', (g) => alive(g).filter((i) => i !== g.lastTrap), m('Chọn một nhà để đặt bẫy. Sói mò tới đó thì bạn biết tên một con.'), m('Đặt bẫy ở đây'), m('Không đặt')),
  watchman: pickStep('watch', others, m('Chọn một nhà để rình. Sáng ra bạn biết người đó có thức dậy không.'), m('Rình nhà này'), m('Đêm nay nghỉ')),
  glutton: pickStep('gorge', (g) => {
    const prey = g.picks.wolf || [];
    return [...new Set(prey.flatMap((t) => neighbours(g, t)))].filter((i) => !isBiter(g.players[i]) && !prey.includes(i));
  }, m('Một lần trong ván: cắn thêm một người ngồi sát con mồi.'), m('Cắn thêm người này'), m('Để dành'), {
    then: (g, me, t) => {
      g.players[me].used = true;
      g.picks.wolf = [...g.picks.wolf, t].sort((x, y) => x - y);
    },
  }),
  alpha: pickStep('infect', (g) => g.picks.wolf || [], m('Một lần trong ván: biến con mồi thành sói thay vì giết. Chỉ có tác dụng với người phe dân.'), m('Biến thành sói'), m('Để dành'), {
    then: (g, me) => (g.players[me].used = true),
  }),
  tiger: pickStep('tiger', others, m('Đêm nay bạn rời rừng vào làng. Chọn một người để vồ.'), m('Vồ người này'), m('Tha đêm nay'), { when: (g) => g.night >= 3 && g.night % 2 === 1 }),
  ghoul: {
    ready: (g) => notGhoul(g).length > 0,
    ask: (g) => ({ say: m('Ma cà rồng phải chọn cùng một người. Nạn nhân sẽ gục vào cuối ngày mai.'), pick: { n: 1, ok: notGhoul(g) }, live: true, tags: voteTags(g, g.ghoulVotes) }),
    act: (g, me, a) => groupPick(g, me, 'ghoul', g.ghoulVotes, pickN(a, 1, notGhoul(g))),
  },
  warlock: checkStep(1, m('Chọn một người để dò xem họ có mắt thần không.'), m('Dò người này'), (g, me, t) => {
    const hit = ['seer', 'apprentice'].includes(g.players[t].role);
    return { text: hit ? m`${nm(g, t)} CÓ mắt thần` : m`${nm(g, t)} không có mắt thần`, bad: hit };
  }),
  fortune: checkStep(1, m('Chọn một người để xem quẻ: vai của họ có được gọi dậy ban đêm không?'), m('Xem quẻ'), (g, me, t) => {
    const hit = nightRole(g.players[t]);
    return { text: hit ? m`${nm(g, t)} CÓ việc ban đêm` : m`${nm(g, t)} không có việc ban đêm`, bad: hit };
  }),
  weigher: checkStep(2, m('Đặt hai người lên cân xem họ có cùng phe không.'), m('Cân hai người'), (g, me, x, y) => {
    const same = side(g, x) === side(g, y);
    return { text: same ? m`${nm(g, x)} và ${nm(g, y)} CÙNG phe` : m`${nm(g, x)} và ${nm(g, y)} KHÁC phe`, bad: !same };
  }),
  geomancer: checkStep(1, m('Đặt la bàn ở nhà ai? Bạn biết có mấy con sói trong ba người: họ và hai người còn sống ngồi sát họ.'), m('Đặt la bàn'), (g, me, t) => {
    const three = [t, ...neighbours(g, t)], k = three.filter((i) => isBiter(g.players[i])).length;
    g.players[me].uses = (g.players[me].uses || 0) + 1;
    return { text: m`Quanh nhà ${nm(g, t)} có ${k} con sói`, note: m`Quanh nhà ${nm(g, t)} (${names(g, three)}) có ${k} con sói.`, bad: k > 0 };
  }, m('Để dành')),
  assassin: pickStep('stab', others, m('Bạn có một nhát dao duy nhất. Ra tay đêm nay chứ?'), m('Ra tay'), m('Để dành'), {
    when: (g) => g.night >= 2,
    then: (g, me) => (g.players[me].used = true),
  }),
  dreamer: {
    dead: true,
    ready: (g) => alive(g).length > 0,
    ask: (g) => ({ say: m('Bạn đã chết, nhưng còn về báo mộng được. Sáng ra cả làng sẽ biết giấc mơ chỉ vào ai.'), pick: { n: 1, ok: alive(g) }, buttons: OK_SKIP(m('Báo mộng về người này'), m('Không báo mộng')) }),
    act(g, me, a) {
      if (a.b !== 'skip') g.picks.dream = pickN(a, 1, alive(g))[0];
      g.players[me].dreams = (g.players[me].dreams || 0) + 1;
      return true;
    },
  },
  cupid: {
    when: (g) => g.night === 1,
    ask: (g) => ({ say: m('Chọn hai người để se duyên. Bạn có thể chọn chính mình.'), pick: { n: 2, ok: alive(g) }, buttons: [{ k: 'ok', label: m('Se duyên'), need: 2 }] }),
    act(g, me, a) {
      if (a.b !== 'ok') fail('Hãy chọn hai người.');
      const [x, y] = pickN(a, 2, alive(g));
      g.lovers = [x, y];
      const mixed = mixedLovers(g);
      for (const [i, j] of [[x, y], [y, x]]) {
        note(g, i, m`Thần tình yêu đã se duyên bạn với ${nm(g, j)} (${roleName(g.players[j].role)}). Một người chết thì người kia chết theo.`);
        if (mixed) note(g, i, m('Hai bạn khác phe: từ giờ chỉ thắng khi hai bạn là hai người cuối cùng còn sống.'));
      }
      note(g, me, m`Bạn đã se duyên ${nm(g, x)} và ${nm(g, y)}.`);
      return true;
    },
  },
  silencer: {
    ready: (g, me) => others(g, me).some((i) => i !== g.lastSilence),
    ask: (g, me) => ({ say: m('Chọn một người để yểm bùa câm. Ngày mai họ không được nói và không được bỏ phiếu.'), pick: { n: 1, ok: others(g, me).filter((i) => i !== g.lastSilence) }, buttons: OK_SKIP(m('Yểm bùa'), m('Không yểm ai')), info: g.lastSilence != null ? [m('Người bị gạch đã bị yểm đêm trước.')] : [] }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      g.picks.silence = pickN(a, 1, others(g, me).filter((i) => i !== g.lastSilence))[0];
      return true;
    },
  },
  guard: {
    ready: (g) => alive(g).some((i) => i !== g.lastGuard),
    ask: (g) => ({ say: m('Chọn một người để bảo vệ khỏi sói đêm nay.'), pick: { n: 1, ok: alive(g).filter((i) => i !== g.lastGuard) }, buttons: OK_SKIP(m('Bảo vệ người này')), info: g.lastGuard != null ? [m('Người bị gạch đã được bảo vệ đêm trước.')] : [] }),
    act(g, me, a) {
      g.picks.guard = pickN(a, 1, alive(g).filter((i) => i !== g.lastGuard))[0];
      return true;
    },
  },
  doctor: {
    ready: (g, me) => others(g, me).length > 0,
    ask: (g, me) => ({ say: m('Chọn một người để bốc thuốc. Đêm nay họ không chết vì bất cứ thứ gì.'), pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP(m('Bốc thuốc'), m('Không chữa ai')) }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      g.picks.doctor = pickN(a, 1, others(g, me))[0];
      return true;
    },
  },
  girl: {
    ready: (g) => alive(g).some((i) => isBiter(g.players[i])),
    ask: () => ({ say: m('Bầy sói sắp đi săn. Bạn có dám hé mắt nhìn trộm không? Cứ ba lần thì một lần bị phát hiện.'), buttons: [{ k: 'peek', label: m('Hé mắt nhìn trộm') }, { k: 'skip', label: m('Nhắm chặt mắt'), ghost: true }] }),
    act(g, me, a) {
      if (a.b !== 'peek') return true;
      const pack = alive(g).filter((i) => isBiter(g.players[i]));
      const w = pack[Math.floor(Math.random() * pack.length)];
      const caught = Math.random() < 1 / 3;
      g.players[me].knows[w] = { role: 'wolf' };
      note(g, me, caught ? m`Bạn nhìn trộm thấy ${nm(g, w)} là sói. Bầy sói đã phát hiện ra bạn.` : m`Bạn nhìn trộm thấy ${nm(g, w)} là sói.`);
      g.res = { text: caught ? m`${nm(g, w)} là sói! Nhưng một con sói vừa quay lại nhìn thấy bạn…` : m`${nm(g, w)} là sói!`, bad: caught };
      if (caught) {
        for (const i of pack) {
          g.players[i].knows[me] = { role: 'girl' };
          note(g, i, m`Bắt quả tang ${nm(g, me)} là Cô bé đang nhìn trộm.`);
        }
      }
      return false;
    },
  },
  wolf: {
    who: isBiter,
    when: (g) => !g.noHunt,
    ready: (g) => bitable(g).length > 0 && !onlyToothless(g),
    ask(g) {
      const ok = bitable(g), n = Math.min(g.kills, ok.length);
      return {
        say: n > 1 ? m('Sói con đã chết, bầy nổi điên: đêm nay cắn HAI người. Cả bầy phải chọn giống nhau.') : m('Cả bầy phải chọn cùng một người. Chạm vào tên để bỏ phiếu cắn.'),
        pick: { n, ok },
        live: true,
        tags: voteTags(g, g.wolfVotes),
      };
    },
    act(g, me, a) {
      const ok = bitable(g);
      return groupPick(g, me, 'wolf', g.wolfVotes, pickN(a, Math.min(g.kills, ok.length), ok));
    },
  },
  whitewolf: {
    when: (g) => g.night % 2 === 0,
    ready: (g, me) => others(g, me).some((i) => isBiter(g.players[i])),
    ask: (g, me) => ({ say: m('Đêm chẵn: bạn có thể lén giết một con sói trong bầy.'), pick: { n: 1, ok: others(g, me).filter((i) => isBiter(g.players[i])) }, buttons: OK_SKIP(m('Giết con sói này'), m('Tha đêm nay')) }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      g.picks.white = pickN(a, 1, others(g, me).filter((i) => isBiter(g.players[i])))[0];
      return true;
    },
  },
  wolfseer: {
    ready: (g, me) => others(g, me).length > 0,
    ask: (g, me) => ({ say: m('Chọn một người để soi vai thật của họ.'), pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP(m('Soi người này')) }),
    act(g, me, a) {
      const t = pickN(a, 1, others(g, me))[0];
      const r = g.players[t].role === 'whitewolf' ? 'wolf' : g.players[t].role;
      g.players[me].knows[t] = { role: r };
      note(g, me, m`Bạn soi thấy ${nm(g, t)} là ${roleName(r)}.`);
      g.res = { text: m`${nm(g, t)} là ${roleName(r)}##soi`, bad: ROLES[r].side === 'village' };
      return false;
    },
  },
  seer: {
    ready: (g, me) => others(g, me).length > 0,
    ask: (g, me) => ({ say: m('Chọn một người để soi.'), pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP(m('Soi người này')) }),
    act(g, me, a) {
      const t = pickN(a, 1, others(g, me))[0];
      const r = g.players[t].role, bad = (isBiter(g.players[t]) && r !== 'sheepwolf') || r === 'lycan';
      if (r === 'huli') g.picks.exposed = t; // a fox seen by the seer dies at dawn
      g.players[me].knows[t] = { mark: bad ? 'wolf' : 'clear' };
      note(g, me, bad ? m`Bạn soi ${nm(g, t)}: LÀ SÓI.` : m`Bạn soi ${nm(g, t)}: không phải sói.`);
      g.res = { text: bad ? m`${nm(g, t)} LÀ MA SÓI` : m`${nm(g, t)} không phải sói`, bad };
      return false;
    },
  },
  cult: {
    ready: (g) => alive(g).some((i) => !g.players[i].cult),
    ask: (g) => ({ say: m('Chọn một người để lôi kéo vào giáo phái.'), pick: { n: 1, ok: alive(g).filter((i) => !g.players[i].cult) }, buttons: OK_SKIP(m('Lôi kéo'), m('Đêm nay nghỉ')) }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      const t = pickN(a, 1, alive(g).filter((i) => !g.players[i].cult))[0];
      g.players[t].cult = true;
      g.picks.cult = t;
      note(g, t, m`${nm(g, me)} đã lôi kéo bạn vào giáo phái. Từ giờ bạn bỏ phe cũ, chỉ thắng khi mọi người còn sống đều là tín đồ.`);
      note(g, me, m`${nm(g, t)} đã thành tín đồ.`);
      return true;
    },
  },
  priest: {
    ready: (g, me) => g.water && others(g, me).length > 0,
    ask: (g, me) => ({ say: m('Bạn có muốn hắt nước thánh không? Trúng sói thì sói chết, hắt nhầm người thì bạn chết.'), pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP(m('Hắt nước thánh'), m('Để dành')) }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      g.picks.water = pickN(a, 1, others(g, me))[0];
      g.water = false;
      return true;
    },
  },
  witch: {
    ready: (g) => g.potions.heal || g.potions.kill,
    ask(g) {
      const vic = g.picks.wolf || [];
      return {
        say: vic.length ? m`Đêm nay sói cắn ${both(vic.map((i) => nm(g, i)))}.` : m('Đêm nay sói không cắn ai.'),
        toggles: g.potions.heal ? vic.map((i) => ({ k: 'h' + i, label: m`Dùng bình cứu cho ${nm(g, i)}` })) : [],
        pick: g.potions.kill ? { n: 1, ok: alive(g), opt: true } : null,
        info: [g.potions.heal ? (vic.length ? '' : m('Bình cứu còn nguyên.')) : m('Bình cứu đã dùng.'), g.potions.kill ? m('Bình độc: chạm một người để đầu độc, chạm lại để bỏ chọn.') : m('Bình độc đã dùng.')].filter(Boolean),
        buttons: [{ k: 'ok', label: m('Xong') }],
      };
    },
    act(g, me, a) {
      const vic = g.picks.wolf || [];
      const heals = (Array.isArray(a.o) ? a.o : []).filter((k) => typeof k === 'string' && k[0] === 'h').map((k) => +k.slice(1));
      if (heals.length > 1 || (heals.length && (!g.potions.heal || !vic.includes(heals[0])))) fail('Không cứu được người này.');
      const want = Array.isArray(a.i) && a.i.length ? pickN(a, 1, g.potions.kill ? alive(g) : [])[0] : null;
      if (heals.length) {
        g.picks.heal = heals[0];
        g.potions.heal = false;
      }
      if (want != null) {
        g.picks.poison = want;
        g.potions.kill = false;
      }
      return true;
    },
  },
};

// Limited powers stop being called once spent.
const spent = { glutton: (p) => p.used, alpha: (p) => p.used, assassin: (p) => p.used, geomancer: (p, g) => p.uses >= 2 && !g.res, // still has to read the last answer
  dreamer: (p) => p.dreams >= 2 };
function actorsOf(g, s) {
  if (!s) return [];
  const { who = (p) => p.role === s, dead = false } = STEPS[s];
  return g.players.map((p, i) => i).filter((i) => {
    const p = g.players[i];
    return p.alive !== dead && who(p) && !p.gone && !spent[s]?.(p, g) && i !== g.picks.jail;
  });
}
function voteTags(g, votes) {
  const tags = {};
  for (const [w, ts] of Object.entries(votes)) for (const t of ts) (tags[t] ||= []).push(nm(g, +w));
  return Object.fromEntries(Object.entries(tags).map(([t, ws]) => [t, join(ws)]));
}
// Wolves and ghouls: the step ends when every living member has made the same choice.
function groupPick(g, me, s, votes, arr) {
  votes[me] = arr;
  const key = arr.join();
  if (!actorsOf(g, s).every((i) => votes[i]?.join() === key)) return false;
  g.picks[s] = arr;
  return true;
}
function onlyToothless(g) {
  const pack = alive(g).filter((i) => isBiter(g.players[i]));
  return pack.length === 1 && g.players[pack[0]].role === 'toothless';
}

function startNight(g) {
  g.night++;
  g.phase = 'night';
  g.silenced = null;
  g.refuge = null;
  g.players.forEach((p) => (p.pledge = null));
  if (g.night === 3) {
    g.players.forEach((p, i) => {
      if (p.role !== 'drunk' || !p.later) return;
      p.was = 'drunk';
      p.role = p.later;
      note(g, i, m`Bạn tỉnh rượu và nhận ra mình là ${roleName(p.role)}: ${m(ROLES[p.role].d)}`);
    });
  }
  g.noHunt = g.sick;
  g.sick = false;
  if (!g.noHunt) {
    g.kills = g.rage ? 2 : 1;
    g.rage = false; // a sick pack keeps its rage for the next hunt
  }
  g.picks = {};
  g.wolfVotes = {};
  g.ghoulVotes = {};
  g.votes = {};
  g.res = null;
  g.woke = [];
  g.steps = NIGHT.filter((s) => !STEPS[s].when || STEPS[s].when(g));
  g.step = -1;
  if (g.noHunt) cue(g, { k: 'bedrest', late: 1 }, alive(g).filter((i) => isBiter(g.players[i])));
  else if (onlyToothless(g)) {
    const i = alive(g).find((j) => isBiter(g.players[j]));
    if (!g.players[i].gummy) {
      g.players[i].gummy = true;
      note(g, i, m('Bạn là con sói cuối cùng, và với hàm răng này bạn không cắn nổi ai.'));
      cue(g, { k: 'gummy', late: 1 }, [i]);
    }
  }
  nextStep(g);
}

function nextStep(g) {
  g.res = null;
  for (g.step++; g.step < g.steps.length; g.step++) {
    const s = g.steps[g.step], who = actorsOf(g, s);
    if (who.length && (!STEPS[s].ready || STEPS[s].ready(g, who[0]))) {
      g.woke.push(...who);
      return;
    }
  }
  dawn(g);
}

// The heir takes over a dead player's role, and whatever that role knew or owed.
function inherit(g, h, from) {
  const p = g.players[h];
  p.was = 'heir';
  p.took = g.players.indexOf(from); // an infected heir also has was 'heir', but took over nothing
  p.role = from.role;
  for (const k of ['later', 'debts', 'bet']) if (from[k] != null) p[k] = from[k];
  note(g, h, m`${from.name} đã chết. Bạn thừa kế vai ${roleName(p.role)}: ${m(ROLES[p.role].d)}`);
  brief(g, h);
  if (p.debts) note(g, h, m`Hai con nợ của bạn: ${names(g, p.debts)}.`);
  const tell = (f, text) => alive(g).forEach((j) => j !== h && f(g.players[j]) && note(g, j, text));
  if (isBiter(p)) tell(isBiter, m`${nm(g, h)} đã nhập bầy.`);
  if (p.role === 'ghoul') tell((q) => q.role === 'ghoul', m`${nm(g, h)} đã thành Ma cà rồng.`);
}

// The single place where players die: lovers follow each other, a dead cub enrages the pack, an heir or
// the seer's apprentice takes over, and a dead wolf wakes the sleeper.
function die(g, list) {
  const out = [], q = [...list];
  while (q.length) {
    const i = q.shift(), p = g.players[i];
    if (!p.alive) continue;
    p.alive = false;
    out.push(i);
    if (g.lovers?.includes(i)) {
      const o = g.lovers.find((x) => x !== i);
      if (g.players[o].alive) {
        g.players[o].heartbreak = true;
        q.push(o);
      }
    }
    if (p.role === 'cub') g.rage = true;
    const h = g.players.findIndex((x) => x.alive && x.role === 'heir' && x.heirOf === i);
    if (h >= 0) inherit(g, h, p);
    else if (p.role === 'seer') {
      g.players.forEach((a, j) => {
        if (!a.alive || a.role !== 'apprentice') return;
        a.was = 'apprentice';
        a.role = 'seer';
        note(g, j, m('Tiên tri đã chết. Từ đêm nay bạn là Tiên tri mới.'));
      });
    }
    if (isBiter(p)) g.players.forEach((a, j) => a.alive && a.role === 'sleeper' && turnWolf(g, j, 'sleeper'));
  }
  if (out.length) g.quiet = 0;
  return out;
}
const deathList = (g, dead) => join(dead.map((i) => (g.players[i].heartbreak ? m`${label(g, i)} (chết theo người yêu)` : label(g, i))));

function dawn(g) {
  const pk = g.picks, P = g.players, kill = new Set(), bitten = [];
  const safe = (t) => pk.doctor === t || pk.jail === t;
  const hunters = pk.wolf ? Object.keys(g.wolfVotes).map(Number) : [];
  const find = (role) => alive(g).find((i) => P[i].role === role);
  // Read before anyone is turned into a wolf below, which would change their role.
  const bg = find('bodyguard'), trapper = find('trapper');
  const burned = pk.water == null ? null : isBiter(P[pk.water]) ? pk.water : find('priest');
  for (const t of pk.wolf || []) {
    if (pk.trap === t && trapper != null && hunters.length) {
      const w = pickOne(hunters);
      P[trapper].knows[w] = { role: 'wolf' };
      note(g, trapper, m`Bẫy ở nhà ${nm(g, t)} kẹp trúng ${nm(g, w)}: đó là một con sói!`);
    }
    const p = P[t];
    if (pk.guard === t || safe(t) || pk.heal === t) continue;
    if (p.role === 'tiger' || p.role === 'huli') {
      note(g, t, m('Sói cắn bạn đêm qua nhưng chẳng làm gì được bạn.'));
      cue(g, { k: 'shrug', i: t, late: 1 }, [t]);
      continue;
    }
    if (pk.bodyguard === t && bg != null) {
      if (!safe(bg)) {
        kill.add(bg);
        note(g, bg, m`Bạn đã đỡ đòn thay ${nm(g, t)}.`);
        cue(g, { k: 'took', i: t, late: 1 }, [bg]);
      }
    } else if (pk.infect === t && baseSide(p) === 'village') turnWolf(g, t, 'alpha');
    else if (p.role === 'elder' && !p.hurt) {
      p.hurt = true;
      note(g, t, m('Bạn bị sói cắn nhưng vẫn sống sót. Lần sau sẽ không may như vậy.'));
    } else if (p.role === 'wrestler') {
      p.dusk = true;
      note(g, t, m('Bạn bị sói cắn trọng thương. Bạn chỉ gượng được tới hết ngày hôm nay.'));
    } else if (p.role === 'cursed') turnWolf(g, t, 'cursed');
    else {
      kill.add(t);
      bitten.push(t);
    }
  }
  if (bitten.some((t) => P[t].role === 'plague')) {
    g.sick = true;
    cue(g, { k: 'sick', i: bitten.find((t) => P[t].role === 'plague'), late: 1 }, hunters);
    for (const w of hunters) note(g, w, m('Con mồi mang dịch bệnh. Đêm mai cả bầy không đi săn được.'));
  }
  const pyro = bitten.find((t) => P[t].role === 'pyro');
  if (pyro != null && hunters.length) {
    const w = pickOne(hunters);
    kill.add(w);
    note(g, pyro, m`Pháo của bạn nổ, kéo theo ${nm(g, w)}.`);
    note(g, w, m('Con mồi giắt đầy pháo, và pháo đã nổ trúng bạn.'));
    cue(g, { k: 'boom', i: w, late: 1 }, [pyro, w]); // only the two who die of it learn how
  }
  for (const t of [pk.white, pk.poison, pk.tiger, pk.stab]) if (t != null && !safe(t)) kill.add(t);
  if (pk.exposed != null) {
    kill.add(pk.exposed);
    note(g, pk.exposed, m('Mắt thần của Tiên tri đã soi thấy bộ lông cáo của bạn.'));
    cue(g, { k: 'exposed', late: 1 }, [pk.exposed]);
  }
  for (const t of pk.ghoul || []) {
    if (safe(t)) continue;
    P[t].dusk = true;
    note(g, t, m('Bạn tỉnh dậy thấy ruột gan cồn cào: Ma cà rồng đã ghé. Bạn sẽ gục khi trời tối.'));
  }
  if (burned != null) kill.add(burned);
  const dead = die(g, [...kill]);
  if (!dead.length) g.quiet++;
  g.lastGuard = pk.guard ?? null;
  g.lastSilence = pk.silence ?? null;
  g.lastJail = pk.jail ?? null;
  g.lastRefuge = pk.refuge ?? null;
  g.lastTrap = pk.trap ?? null;
  const lines = [dead.length ? m`Trời sáng. Đêm qua ${deathList(g, dead)} đã chết.` : m('Trời sáng. Đêm qua không ai chết.')];
  P.forEach((p, i) => {
    if (!p.alive) return;
    if (p.role === 'bear') lines.push(neighbours(g, i).some((j) => isBiter(P[j])) ? m('Con gấu của Người thuần gấu gầm gừ dữ dội!') : m('Con gấu của Người thuần gấu nằm im.'));
    if (p.role === 'watchman' && pk.watch != null && i !== pk.watch) note(g, i, g.woke.includes(pk.watch) ? m`Nhà ${nm(g, pk.watch)} đêm qua có sáng đèn.` : m`Nhà ${nm(g, pk.watch)} đêm qua tối om, không ai thức.`);
    if (p.role === 'insomniac') {
      const nb = neighbours(g, i), woke = nb.filter((j) => g.woke.includes(j));
      note(g, i, woke.length ? m`Có người ngồi cạnh bạn (${either(nb.map((j) => nm(g, j)))}) đã thức dậy trong đêm.` : m`Hai người ngồi cạnh bạn (${names(g, nb)}) ngủ yên cả đêm.`);
    }
  });
  if (pk.silence != null && P[pk.silence].alive) {
    g.silenced = pk.silence;
    lines.push(m`${nm(g, pk.silence)} bị yểm bùa câm: hôm nay không được nói và không được bỏ phiếu.`);
  }
  if (pk.refuge != null && P[pk.refuge].alive) {
    g.refuge = pk.refuge;
    lines.push(m`${nm(g, pk.refuge)} được mời vào đình: hôm nay không ai bỏ phiếu cho họ được, và họ cũng không bỏ phiếu.`);
  }
  if (pk.dream != null) lines.push(m`Cả làng cùng mơ một giấc mơ, và giấc mơ chỉ vào ${nm(g, pk.dream)}.`);
  if (cookGone(g)) lines.push(m('Không còn xôi ăn sáng, cả làng đói: thời gian thảo luận chỉ còn một nửa.'));
  g.news = join(lines, ' ');
  g.log.push(dead.length ? m`Đêm ${g.night}: ${deathList(g, dead)} chết` : m`Đêm ${g.night}: bình yên`);
  afterDeaths(g, dead, 'day');
}

function afterDeaths(g, dead, next) {
  for (const i of dead) if (g.players[i].role === 'hunter') (g.shots ||= []).push(i);
  if (g.shots?.length && alive(g).length) {
    g.hunter = g.shots.shift();
    g.after = next;
    g.phase = 'hunter';
    return;
  }
  g.shots = [];
  finish(g, next);
}

function winner(g) {
  const A = alive(g), P = g.players;
  if (!A.length) return 'none';
  if (mixedLovers(g) && A.length === 2 && A.every((i) => g.lovers.includes(i))) return 'lovers';
  if (A.every((i) => P[i].cult)) return 'cult';
  if (A.every((i) => P[i].role === 'whitewolf')) return 'whitewolf';
  const any = (f) => A.some((i) => f(P[i])), role = (...rs) => any((p) => rs.includes(p.role));
  if (A.length <= 2 && A.some((i) => side(g, i) === 'tiger')) return 'tiger';
  const fox = (w) => (A.some((i) => side(g, i) === 'huli') ? 'huli' : w); // a living fox steals the win
  if (!any(isBiter) && !role('cult', 'tiger', 'ghoul')) return fox('village');
  const half = (s) => A.filter((i) => side(g, i) === s).length * 2 >= A.length;
  if (!role('whitewolf', 'tiger', 'ghoul') && A.some((i) => side(g, i) === 'wolf' && isBiter(P[i])) && half('wolf')) return fox('wolf');
  if (!any(isBiter) && !role('cult', 'tiger') && half('ghoul')) return fox('ghoul');
  if (g.quiet >= 6) return 'none'; // three nights and days in a row with no death: stalemate
  return null;
}

function end(g, w, winners) {
  g.phase = 'end';
  g.winner = w;
  g.winners = winners || g.players.map((p, i) => i).filter((i) => (w === 'lovers' ? g.lovers.includes(i) : side(g, i) === w));
  if (w === 'none') return;
  // The creditor and the gambler share whatever win suits them.
  const bet = w === 'village' || w === 'wolf' ? w : 'other';
  g.players.forEach((p, i) => {
    const paid = p.role === 'creditor' && p.alive && p.debts.every((j) => !g.players[j].alive);
    if ((paid || (p.role === 'bettor' && p.bet === bet)) && !g.winners.includes(i)) g.winners.push(i);
  });
}
const cookGone = (g) => g.players.some((p) => p.role === 'cook' && !p.alive);

function finish(g, next) {
  const w = winner(g);
  if (w) return end(g, w);
  if (next === 'dayResume') {
    g.phase = 'day';
    return;
  }
  g.phase = next;
  if (next === 'day') {
    g.dayEnd = Date.now() + g.dayLen * (cookGone(g) ? 500 : 1000);
    g.skips = {};
  }
  if (next === 'vote') {
    g.votes = {};
    if (!voters(g).length) resolveVote(g);
  }
}

const voters = (g) => alive(g).filter((i) => !g.players[i].gone && !g.players[i].mute && g.silenced !== i && g.refuge !== i && g.players[i].shame !== g.night);
const weight = (g, i) => (g.players[i].role === 'mayor' ? 2 : 1);

function resolveVote(g) {
  const P = g.players, tally = {};
  for (const [v, t] of Object.entries(g.votes)) if (t >= 0) tally[t] = (tally[t] || 0) + weight(g, +v);
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter((k) => tally[k] === max).map(Number);
  g.lastVotes = Object.entries(g.votes).map(([v, t]) => [+v, t, weight(g, +v)]);
  for (const [v, t] of g.lastVotes) if (t >= 0 && P[v].role === 'mayor') P[v].shown = true;
  g.hanged = null;
  const spare = (news, log) => {
    g.news = news;
    g.log.push(m`Ngày ${g.night}: ${log}`);
    closeDay(g, []);
  };
  if (!(max > 0 && top.length === 1)) return spare(max > 0 ? m('Phiếu bị hoà, hôm nay không ai bị treo cổ.') : m('Làng không treo cổ ai hôm nay.'), m('không treo ai'));
  let k = top[0], news = m`Làng đã treo cổ ${label(g, k)} với ${max} phiếu.`;
  const second = Math.max(0, ...Object.keys(tally).filter((t) => +t !== k).map((t) => tally[t]));
  if (max - second === 1 && alive(g).some((i) => i !== k && P[i].role === 'monk')) {
    cue(g, { k: 'monk', i: k });
    return spare(m`${nm(g, k)} chỉ hơn đúng một phiếu. Sư cụ đứng ra xin tha, làng đành thôi.`, m`${nm(g, k)} được Sư cụ xin tha`);
  }
  const friend = alive(g).find((i) => i !== k && P[i].role === 'martyr' && P[i].pledge === k);
  if (friend != null) {
    news = m`Làng định treo cổ ${nm(g, k)} với ${max} phiếu, nhưng Người tử vì đạo ${nm(g, friend)} bước lên chết thay.`;
    cue(g, { k: 'martyr', i: friend, j: k });
    k = friend;
  }
  const p = P[k];
  if (p.role === 'tanner') {
    p.alive = false;
    g.hanged = k;
    g.news = m`Làng đã treo cổ ${nm(g, k)} với ${max} phiếu. Hắn là Kẻ chán đời và cười lớn: đó chính là điều hắn muốn!`;
    g.log.push(m`Ngày ${g.night}: treo cổ ${nm(g, k)} (Kẻ chán đời)`);
    return end(g, 'tanner', [k]);
  }
  if (p.role === 'prince' && !p.spared) {
    p.shown = p.spared = true;
    return spare(m`Làng định treo cổ ${nm(g, k)}, nhưng cậu lộ ra là Hoàng tử và được tha lần này.`, m`${nm(g, k)} lộ vai Hoàng tử, thoát chết`);
  }
  if (p.role === 'idiot') {
    p.shown = p.mute = true;
    return spare(m`Làng định treo cổ ${nm(g, k)}, nhưng hắn là Kẻ ngốc nên được tha. Từ nay hắn mất quyền bỏ phiếu.`, m`${nm(g, k)} lộ vai Kẻ ngốc, thoát chết`);
  }
  g.hanged = k;
  g.hung = true;
  if (p.role === 'scholar') {
    for (const [v, t] of g.lastVotes) if (t === k) P[v].shame = g.night + 1;
    news = m`${news} Đó là Thầy đồ: những ai đã bỏ phiếu cho thầy phải hổ thẹn, ngày mai không được bỏ phiếu.`;
  }
  const dead = die(g, [k]);
  g.news = dead.length > 1 ? m`${news} ${deathList(g, dead.slice(1))} chết theo.` : news;
  g.log.push(m`Ngày ${g.night}: treo cổ ${deathList(g, dead)}`);
  closeDay(g, dead);
}

// After a ballot: either the crier's second round follows, or night falls and the mortally wounded die.
function closeDay(g, dead) {
  g.second = !!g.extra;
  g.extra = false;
  if (!g.second) {
    g.calm = g.hung ? 0 : g.calm + 1;
    g.hung = false;
    const late = die(g, alive(g).filter((i) => g.players[i].dusk));
    if (late.length) {
      g.news = m`${g.news} Trời vừa tối, ${deathList(g, late)} gục chết.`;
      g.log.push(m`Cuối ngày ${g.night}: ${deathList(g, late)} chết`);
    }
    if (g.calm >= 2) alive(g).forEach((i) => g.players[i].role === 'tempted' && turnWolf(g, i, 'tempted'));
    dead = [...dead, ...late];
  }
  if (!dead.length) g.quiet++;
  afterDeaths(g, dead, 'verdict');
}

/* ---------- Daytime powers ---------- */
// can: is it still available to this living player. ask: the panel. act: validates first, then changes state.
const DAY = {
  reckless: {
    can: (p) => !p.fired,
    ask: (g, me) => ({ say: m('Bạn có một phát súng duy nhất. Bắn trúng sói thì tốt; bắn nhầm thì chính bạn cũng chết.'), pick: { n: 1, ok: others(g, me) }, buttons: [{ k: 'ok', label: m('Nổ súng'), need: 1 }] }),
    act(g, me, a) {
      const x = pickN(a, 1, others(g, me))[0], P = g.players[me];
      P.fired = P.shown = true;
      const hit = isBiter(g.players[x]);
      const dead = die(g, hit ? [x] : [x, me]);
      const list = deathList(g, dead);
      g.news = hit
        ? m`Xạ thủ ${nm(g, me)} rút súng bắn ${label(g, x)}. Trúng sói, cả làng reo hò! Chết: ${list}.`
        : m`Xạ thủ ${nm(g, me)} rút súng bắn ${label(g, x)}. Bắn nhầm người lành, dân làng nổi giận xử luôn xạ thủ. Chết: ${list}.`;
      g.log.push(m`Ngày ${g.night}: xạ thủ ${nm(g, me)} bắn ${label(g, x)}`);
      afterDeaths(g, dead, 'dayResume');
    },
  },
  martyr: {
    can: (p) => p.pledge == null,
    ask: (g, me) => ({ say: m('Thầm chọn một người. Hôm nay nếu làng treo cổ đúng họ, bạn chết thay. Không ai biết bạn đã chọn.'), pick: { n: 1, ok: others(g, me) }, buttons: [{ k: 'ok', label: m('Thề chết thay'), need: 1 }] }),
    act(g, me, a) {
      const x = pickN(a, 1, others(g, me))[0];
      g.players[me].pledge = x;
      g.players[me].notes.push(m`Ngày ${g.night}: Bạn thề chết thay ${nm(g, x)} nếu họ bị treo cổ.`);
    },
  },
  crier: {
    can: (p) => !p.used,
    ask: () => ({ say: m('Gõ mõ thì hôm nay làng bỏ phiếu hai lượt. Chỉ được một lần trong ván, và bạn sẽ lộ vai.'), buttons: [{ k: 'ok', label: m('Gõ mõ') }] }),
    act(g, me, a) {
      if (a.b !== 'ok') fail('Hãy bấm Gõ mõ.');
      g.players[me].used = g.players[me].shown = g.extra = true;
      g.news = m`${g.news} Cốc! Cốc! Cốc! Kẻ gây rối ${nm(g, me)} gõ mõ: hôm nay làng bỏ phiếu hai lượt.`;
      g.log.push(m`Ngày ${g.night}: ${nm(g, me)} gõ mõ, bỏ phiếu hai lượt`);
    },
  },
};
function dayPower(g, me) {
  const p = g.players[me], D = p && DAY[p.role];
  return g.phase === 'day' && D && p.alive && D.can(p) && g.silenced !== me && others(g, me).length ? D : null;
}

// Whatever the table decides together (ending the talk early, a pause) needs more than half of the living players
// still at the table. Each may change their mind until then.
const crowd = (g) => alive(g).filter((i) => !g.players[i].gone);
const carried = (g, votes) => crowd(g).filter((i) => votes?.[i]).length * 2 > crowd(g).length;
const tally = (g, votes, me) => ({ n: crowd(g).filter((i) => votes?.[i]).length, need: Math.floor(crowd(g).length / 2) + 1, mine: !!votes?.[me], can: crowd(g).includes(me) });

function rulesAct(g, pid, a, isHost) {
  const me = idxOf(g, pid);
  if (me < 0) fail('Bạn không ở trong ván này.');
  if (g.paused && a.k !== 'pause' && a.k !== 'gone') fail('Ván đang tạm dừng.');
  const P = g.players[me];
  const t = Number.isInteger(a.i) ? a.i : null;
  const okTarget = (cond = () => true) => t != null && g.players[t]?.alive && cond(g.players[t], t);

  switch (a.k) {
    case 'ready':
      if (g.phase !== 'reveal') return;
      P.ready = true;
      if (g.players.every((p) => p.ready)) startNight(g);
      return;
    case 'force': // host pushes a stuck phase forward
      if (!isHost) fail('Chỉ chủ phòng làm được việc này.');
      return push(g);
    case 'gone': // from the server: this player left the table. They are dead by nightfall.
      if (isHost !== 'server' || g.phase === 'end' || P.gone) return;
      P.gone = P.ready = true;
      if (!P.alive) return;
      P.dusk = true;
      g.log.push(m`${nm(g, me)} bỏ làng ra đi, trời tối là không sống nổi ngoài rừng.`);
      if (g.phase === 'reveal' ? g.players.every((p) => p.ready) : g.phase === 'vote' && voters(g).every((i) => g.votes[i] !== undefined)) push(g);
      return;
    case 'skip': // enough talk: to the vote, once more than half of the living agree
      if (g.phase !== 'day' || !crowd(g).includes(me)) fail('Bạn không làm được việc này lúc này.');
      (g.skips ||= {})[me] = !g.skips[me];
      if (!carried(g, g.skips)) return;
      g.log.push(m`Ngày ${g.night}: cả làng đồng ý thôi bàn, bỏ phiếu sớm`);
      return finish(g, 'vote');
    case 'pause': { // stopping the clocks, and starting them again, the same way
      if (g.rank || g.phase === 'end' || !crowd(g).includes(me)) fail('Bạn không làm được việc này lúc này.');
      (g.pauses ||= {})[me] = !g.pauses[me];
      if (!carried(g, g.pauses)) return;
      g.pauses = {};
      if (!g.paused) {
        g.paused = { at: Date.now() };
        g.log.push(m('Cả làng đồng ý tạm dừng ván.'));
        return;
      }
      const gap = Date.now() - g.paused.at; // the time stood still meanwhile
      if (g.dayEnd) g.dayEnd += gap;
      if (g.until) g.until += gap;
      g.paused = null;
      g.log.push(m('Ván chơi tiếp.'));
      return;
    }
    case 'night': {
      const s = g.phase === 'night' ? g.steps[g.step] : null;
      if (!s || !actorsOf(g, s).includes(me)) fail('Chưa tới lượt bạn.');
      if (a.b === 'done') {
        if (!g.res) fail('Bạn chưa chọn ai.');
        return nextStep(g);
      }
      if (g.res) fail('Bạn đã hành động đêm nay rồi.');
      if (STEPS[s].act(g, me, a)) nextStep(g);
      return;
    }
    case 'day': {
      const D = dayPower(g, me);
      if (!D) fail('Bạn không làm được việc này lúc này.');
      return D.act(g, me, a);
    }
    case 'vote':
      if (g.phase !== 'vote' || !voters(g).includes(me)) fail('Bạn không bỏ phiếu được lúc này.');
      if (a.i !== -1 && !okTarget((p, i) => i !== me && i !== g.refuge)) fail('Không chọn được người này.');
      g.votes[me] = a.i;
      if (voters(g).every((i) => g.votes[i] !== undefined)) resolveVote(g);
      return;
    case 'shoot': {
      if (g.phase !== 'hunter' || me !== g.hunter) fail('Chưa tới lượt bạn.');
      if (a.i === -1) return afterDeaths(g, [], g.after);
      if (!okTarget((p, i) => i !== me)) fail('Không chọn được người này.');
      const dead = die(g, [t]);
      g.shotAt = t;
      g.news = m`${g.news} Thợ săn ${nm(g, me)} bắn chết ${deathList(g, dead)}.`;
      g.log.push(m`Thợ săn bắn ${deathList(g, dead)}`);
      return afterDeaths(g, dead, g.after);
    }
    default:
      fail('Không hiểu thao tác này.');
  }
}

function push(g) {
  if (g.phase === 'reveal') startNight(g);
  else if (g.phase === 'night') nextStep(g);
  else if (g.phase === 'day') finish(g, 'vote');
  else if (g.phase === 'vote') resolveVote(g);
  else if (g.phase === 'hunter') afterDeaths(g, [], g.after);
  else if (g.phase === 'verdict') g.second ? finish(g, 'vote') : startNight(g);
}

/* ---------- Ranked matches ---------- */
// Who won, as player ids; null while the game goes on.
export const outcome = (g) => (g.phase === 'end' ? g.winners.map((i) => g.players[i].id) : null);
// Is this player out of the game, free to go?
export const isOut = (g, pid) => g.players.find((p) => p.id === pid)?.alive === false;
export const gone = (g, pid) => act(g, pid, { k: 'gone' }, 'server');

// After every step: a new phase, or a new role called at night, gets its own time.
// Only somebody who left is waited for.
const stuck = (g) => (g.phase === 'night' && !actorsOf(g, g.steps[g.step]).length) || (g.phase === 'hunter' && !!g.players[g.hunter].gone);
function pace(g) {
  if (!g.rank) {
    // Friends take their time: nothing but an empty place is passed over, and the verdict, which stays a moment to
    // be read before night falls by itself.
    if (g.paused) return;
    const now = [g.phase, g.night, !!g.second].join();
    if (g.phase === 'verdict') {
      if (g.pace !== now) g.until = Date.now() + PACE.verdict;
    } else if (!stuck(g)) delete g.until;
    else g.until ??= Date.now() + GONE;
    g.pace = now;
    return;
  }
  const s = g.phase === 'night' ? g.steps[g.step] : null, now = [g.phase, g.night, s, g.hunter, !!g.second, !!g.res].join();
  if (g.phase === 'day') g.until = g.dayEnd;
  else if (g.pace !== now) g.until = Date.now() + PACE[g.phase];
  g.pace = now;
  if (stuck(g)) g.until = Math.min(g.until, Date.now() + GONE);
}
const paced = (run) => (g, ...a) => {
  const r = run(g, ...a);
  pace(g);
  return r;
};

export function nextTick(g) {
  if (g.paused) return null;
  if (g.rank) return g.phase === 'end' ? null : g.until - Date.now();
  return g.phase === 'day' ? g.dayEnd - Date.now() : g.until ? g.until - Date.now() : null;
}
function rulesTick(g) {
  if (g.paused) return false;
  if (g.rank) {
    if (g.phase === 'end' || Date.now() < g.until - 50) return false;
    push(g);
    return true;
  }
  if (g.until && g.phase !== 'day' && Date.now() >= g.until - 50 && (stuck(g) || g.phase === 'verdict')) {
    delete g.until;
    push(g);
    return true;
  }
  if (g.phase !== 'day' || Date.now() < g.dayEnd - 50) return false;
  finish(g, 'vote');
  return true;
}

/* ---------- What each player may see ---------- */
function seenRole(g, me, i) {
  const V = g.players[me], p = g.players[i];
  if (g.phase === 'end' || i === me || p.shown || (!p.alive && g.reveal)) return p.role;
  if (!V) return null;
  if (g.lovers?.includes(me) && g.lovers.includes(i)) return p.role;
  if (isBiter(V) && isBiter(p)) return V.role !== 'whitewolf' && p.role === 'whitewolf' ? 'wolf' : p.role;
  if (V.role === 'ghoul' && p.role === 'ghoul') return 'ghoul';
  if (V.cult && p.role === 'cult') return 'cult';
  return V.knows[i]?.role || null;
}
function markOf(g, me, i) {
  const V = g.players[me], p = g.players[i], marks = [];
  if (V && i !== me) {
    if (V.knows[i]?.mark) marks.push(V.knows[i].mark === 'wolf' ? m('Sói') : m('Không phải sói'));
    if (g.lovers?.includes(me) && g.lovers.includes(i)) marks.push(m('Người yêu'));
    if (V.cult && p.cult && p.role !== 'cult') marks.push(m('Tín đồ'));
  }
  if (p.mute) marks.push(m('Mất quyền bỏ phiếu'));
  if (g.phase === 'day' || g.phase === 'vote') {
    if (g.silenced === i) marks.push(m('Bị yểm bùa câm'));
    if (g.refuge === i) marks.push(m('Trong đình'));
    if (p.shame === g.night) marks.push(m('Hổ thẹn, không bỏ phiếu'));
  }
  return marks.length ? join(marks, ' · ') : null;
}

function askOf(g, s, me) {
  const base = { id: s, title: s === 'wolf' ? m('Bầy sói') : roleName(s) };
  if (g.res) return { ...base, say: m('Kết quả chỉ mình bạn thấy:'), result: g.res, buttons: [{ k: 'done', label: m('Xong') }] };
  return { ...base, info: [], toggles: [], buttons: [], ...STEPS[s].ask(g, me) };
}

function rulesView(g, pid) {
  const me = idxOf(g, pid);
  const P = g.players[me];
  const end = g.phase === 'end';
  const s = g.phase === 'night' ? g.steps[g.step] : null;
  const acting = actorsOf(g, s).includes(me);
  const canVote = g.phase === 'vote' && voters(g).includes(me);
  const myTurn = acting || (g.phase === 'hunter' && me === g.hunter) || (canVote && g.votes[me] === undefined);
  const v = {
    phase: g.phase,
    night: g.night,
    news: g.news,
    log: g.log,
    me,
    role: P?.role ?? null,
    alive: !!P?.alive,
    notes: P?.notes || [],
    myTurn: !!myTurn,
    step: acting ? s : null,
    dayEnd: g.dayEnd,
    winner: g.winner,
    players: g.players.map((p, i) => ({ name: p.name, alive: p.alive, ready: p.ready, role: seenRole(g, me, i), mark: markOf(g, me, i), ...(p.gone && { gone: true }) })),
  };
  // At night only those awake see a clock: one that starts again would tell the village who is being called.
  if (g.rank) v.until = end || (g.phase === 'night' && !acting) ? null : g.until;
  else if (g.phase === 'verdict') v.until = g.until; // night falls by itself
  if (g.phase === 'day') v.skip = tally(g, g.skips, me);
  if (!end && !g.rank) v.pause = tally(g, g.pauses, me);
  if (g.paused) v.paused = true;
  if (acting) v.ask = askOf(g, s, me);
  const D = dayPower(g, me);
  if (D) v.dayAsk = { id: P.role, title: roleName(P.role), info: [], toggles: [], ...D.ask(g, me) };
  if (g.phase === 'vote') {
    v.voted = Object.keys(g.votes).length;
    v.voters = voters(g).length;
    v.myVote = g.votes[me];
    v.canVote = canVote;
    v.refuge = g.refuge; // nobody may vote for them
  }
  if (g.phase === 'verdict') v.second = !!g.second;
  if (g.phase === 'verdict' || end) v.lastVotes = g.lastVotes || [];
  if (g.phase === 'hunter') v.hunter = g.hunter;
  if (end) v.winners = g.winners;
  return v;
}

/* ---------- Chat (src/chat.js) ----------
 * The village talks by day. At night only the pack may, among themselves; the dead talk with each other and
 * read the village, but nobody alive ever reads them. Everything opens up once the game is over. */
export function chat(g, pid) {
  const i = idxOf(g, pid), p = g.players[i];
  if (!p || g.phase === 'end') return { to: 'all', see: ['all', 'wolf', 'dead'] };
  if (!p.alive) return { to: 'dead', see: ['all', 'dead'] };
  const see = isBiter(p) ? ['all', 'wolf'] : ['all'];
  if (g.phase === 'night') return isBiter(p) ? { to: 'wolf', see } : { to: null, see, why: m('Đêm xuống, cả làng im lặng.') };
  if (g.silenced === i) return { to: null, see, why: m('Bạn bị yểm bùa câm, hôm nay không nói được.') };
  return { to: 'all', see };
}

/* ---------- Visual effects: ws-fx.js adds the fx list that public/fx-werewolf.js plays ---------- */
export const { act, view, tick } = withFx({ act: paced(rulesAct), view: rulesView, tick: paced(rulesTick), neighbours });
