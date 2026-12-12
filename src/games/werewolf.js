// Ma Sói: the server is the moderator. Every player acts on their own device.
// Role data (names, sides, weights, night order) lives in public/ws-roles.js, shared with the browser.
import { ROLES, BITERS, CORE_WOLVES, PACKISH, NIGHT, PICKABLE, PRESETS, maxOf } from '../../public/ws-roles.js';

export const title = 'Ma Sói';
export const minPlayers = 4;
export const maxPlayers = 24;
export { ROLES };

export function defaults() {
  return { roles: { ...PRESETS[8] }, reveal: true, dayLen: 180 };
}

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
const fail = (msg) => {
  throw new Error(msg);
};

// Village roles a sobered-up drunk can become, if nobody already holds them.
const DRUNK_POOL = ['seer', 'guard', 'doctor', 'witch', 'hunter', 'priest', 'elder', 'silencer', 'insomniac', 'bodyguard', 'trapper', 'watchman', 'fortune', 'villager'];

export function create(opts, players) {
  const n = players.length;
  if (n < minPlayers) fail(`Cần ít nhất ${minPlayers} người.`);
  const roles = [];
  for (const [r, c] of Object.entries(opts.roles || {})) for (let k = 0; k < c; k++) roles.push(r);
  if (roles.length > n) fail('Số vai đã chọn nhiều hơn số người trong phòng.');
  if (!roles.some((r) => CORE_WOLVES.includes(r))) fail('Cần ít nhất một con sói thật sự (không tính Sói trắng, Sói móm, Sói ngủ đông).');
  if (roles.filter((r) => PACKISH.includes(r)).length * 2 >= n) fail('Quá nhiều sói và Ma lai so với số người.');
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
  return g;
}

/* ---------- Helpers ---------- */
// Announce a moment to the visual effects. to: the players who may see it (the same people who get a note
// about it); left out, the whole village sees it. late: 1 plays after the dawn or hanging scene.
const cue = (g, e, to) => (g.cues ||= []).push({ ...e, to });
const packOf = (g) => alive(g).filter((i) => isBiter(g.players[i]));
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const names = (g, l) => l.map((i) => g.players[i].name).join(', ');
// What a role knows the moment it is received: at the deal, or when an heir takes it over.
function brief(g, i) {
  const P = g.players, p = P[i], rest = alive(g).filter((j) => j !== i);
  const pack = rest.filter((j) => isBiter(P[j]));
  if (isBiter(p)) note(g, i, pack.length ? `Bầy sói của bạn: ${names(g, pack)}.` : 'Bạn là con sói duy nhất.');
  if (p.role === 'whitewolf') note(g, i, 'Bầy tưởng bạn là sói thường. Đêm chẵn bạn được lén giết một con sói.');
  if (p.role === 'minion') {
    pack.forEach((j) => (p.knows[j] = { role: 'wolf' }));
    note(g, i, `Bầy sói là: ${names(g, pack)}. Chúng không biết bạn.`);
  }
  if (p.role === 'twin') {
    const o = rest.find((j) => P[j].role === 'twin');
    if (o != null) {
      p.knows[o] = { role: 'twin' };
      P[o].knows[i] = { role: 'twin' };
      note(g, i, `Anh em song sinh của bạn là ${P[o].name}.`);
    }
  }
  if (p.role === 'cult') p.cult = true;
  if (p.role === 'ghoul') {
    const kin = rest.filter((j) => P[j].role === 'ghoul');
    note(g, i, kin.length ? `Ma lai cùng hội với bạn: ${names(g, kin)}.` : 'Bạn là Ma lai duy nhất.');
    if (kin.length) p.hint = kin;
  }
  if (p.role === 'gossip' && pack.length) {
    const w = pickOne(pack);
    const three = (p.hint = shuffle([w, ...shuffle(rest.filter((j) => j !== w)).slice(0, 2)]));
    note(g, i, `Nghe khách kháo nhau: trong ${names(g, three)} có ít nhất một con sói.`);
  }
  if (p.role === 'attendant') {
    const s = rest.find((j) => P[j].role === 'seer'), decoy = pickOne(rest.filter((j) => j !== s));
    if (s == null) note(g, i, 'Làng này không có Tiên tri.');
    else {
      p.hint = shuffle(decoy == null ? [s] : [s, decoy]);
      note(g, i, `Một trong hai người này là Tiên tri: ${names(g, p.hint)}.`);
    }
  }
  if (p.role === 'creditor' && !p.debts) {
    p.debts = p.hint = shuffle(rest.slice()).slice(0, 2);
    note(g, i, `Hai con nợ của bạn: ${names(g, p.debts)}. Cả hai chết mà bạn còn sống tới cuối ván thì bạn thắng chung.`);
  }
}
// Someone joins the pack mid-game (bitten while cursed, infected, tempted, or a sleeper waking up).
const TURNED = {
  cursed: 'Bạn bị sói cắn và đã hoá sói!',
  alpha: 'Sói đầu đàn cắn bạn và bạn đã hoá sói!',
  tempted: 'Hai ngày liền làng không xử được ai. Bạn mất niềm tin và hoá sói.',
  sleeper: 'Một con sói đã chết, bạn tỉnh giấc ngủ đông.',
};
function turnWolf(g, i, why) {
  const P = g.players, p = P[i];
  p.was = p.role;
  p.role = 'wolf';
  const pack = packOf(g).filter((j) => j !== i), minions = P.map((m, j) => j).filter((j) => P[j].role === 'minion');
  note(g, i, TURNED[why]);
  note(g, i, pack.length ? `Từ đêm tới bạn đi săn cùng bầy: ${names(g, pack)}.` : 'Từ đêm tới bạn đi săn một mình: bạn là con sói duy nhất.');
  for (const j of pack) note(g, j, `${nm(g, i)} đã thành sói và nhập bầy.`);
  for (const j of minions) {
    P[j].knows[i] = { role: 'wolf' };
    note(g, j, `${nm(g, i)} đã thành sói.`);
  }
  if (why !== 'cursed') cue(g, { k: 'turn', i, why, late: 1 }, [i, ...pack, ...minions.filter((j) => P[j].alive)]);
}
const idxOf = (g, pid) => g.players.findIndex((p) => p.id === pid);
const alive = (g) => g.players.map((p, i) => i).filter((i) => g.players[i].alive);
const isBiter = (p) => BITERS.includes(p.role);
const label = (g, i) => g.players[i].name + (g.reveal ? ` (${ROLES[g.players[i].role].n})` : '');
const note = (g, i, text) => g.players[i].notes.push(g.night ? `Đêm ${g.night}: ${text}` : text);
const nm = (g, i) => g.players[i].name;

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
// fx: the effect's name; seen: who else sees it besides the acting player.
const pickStep = (key, ok, say, label, skip, { when, then, fx = key, seen = () => [] } = {}) => ({
  ...(when && { when }),
  ready: (g, me) => ok(g, me).length > 0,
  ask: (g, me) => ({ say, pick: { n: 1, ok: ok(g, me) }, buttons: OK_SKIP(label, skip) }),
  act(g, me, a) {
    if (a.b === 'skip' && skip) return true;
    const t = pickN(a, 1, ok(g, me))[0];
    g.picks[key] = t;
    then?.(g, me, t);
    cue(g, { k: fx, i: t }, [me, ...seen(t)]);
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
    cue(g, r.fx, [me]);
    return false;
  },
});
const bitable = (g) => alive(g).filter((i) => !isBiter(g.players[i]));
const notGhoul = (g) => alive(g).filter((i) => g.players[i].role !== 'ghoul');
const nightRole = (p) => isBiter(p) || NIGHT.includes(p.role);
const STEPS = {
  heir: pickStep('heir', others, 'Chọn người bạn muốn thừa kế. Khi họ chết, bạn nhận vai của họ.', 'Thừa kế người này', null, {
    when: (g) => g.night === 1,
    then: (g, me, t) => {
      g.players[me].heirOf = t;
      note(g, me, `Bạn sẽ thừa kế vai của ${nm(g, t)} khi người đó chết.`);
    },
  }),
  bettor: {
    when: (g) => g.night === 1,
    ask: () => ({ say: 'Đặt cược: cuối cùng phe nào sẽ thắng?', buttons: [{ k: 'village', label: 'Phe dân' }, { k: 'wolf', label: 'Phe sói' }, { k: 'other', label: 'Một phe riêng' }] }),
    act(g, me, a) {
      const label = { village: 'phe dân', wolf: 'phe sói', other: 'một phe riêng' }[a.b];
      if (!label) fail('Hãy chọn một cửa để cược.');
      g.players[me].bet = a.b;
      cue(g, { k: 'bettor', side: a.b }, [me]);
      note(g, me, `Bạn đã cược ${label} thắng.`);
      return true;
    },
  },
  jailer: pickStep('jail', (g, me) => others(g, me).filter((i) => i !== g.lastJail), 'Chọn một người để nhốt đêm nay. Họ không làm được gì, và không ai hại được họ.', 'Nhốt người này', 'Không nhốt ai', {
    seen: (t) => [t],
    then: (g, me, t) => note(g, t, 'Bạn bị Cai ngục nhốt tới sáng: không làm được gì, nhưng cũng không ai hại được bạn.'),
  }),
  sexton: pickStep('refuge', (g, me) => others(g, me).filter((i) => i !== g.lastRefuge), 'Chọn một người để mời vào đình. Ngày mai không ai bỏ phiếu cho họ được, và họ cũng không được bỏ phiếu.', 'Mời vào đình', 'Không mời ai'),
  bodyguard: pickStep('bodyguard', others, 'Chọn một người để đứng gác. Sói cắn họ thì bạn chết thay.', 'Gác cho người này', 'Đêm nay nghỉ'),
  trapper: pickStep('trap', (g) => alive(g).filter((i) => i !== g.lastTrap), 'Chọn một nhà để đặt bẫy. Sói mò tới đó thì bạn biết tên một con.', 'Đặt bẫy ở đây', 'Không đặt'),
  watchman: pickStep('watch', others, 'Chọn một nhà để rình. Sáng ra bạn biết người đó có thức dậy không.', 'Rình nhà này', 'Đêm nay nghỉ', { fx: 'watchman' }),
  glutton: pickStep('gorge', (g) => {
    const prey = g.picks.wolf || [];
    return [...new Set(prey.flatMap((t) => neighbours(g, t)))].filter((i) => !isBiter(g.players[i]) && !prey.includes(i));
  }, 'Một lần trong ván: cắn thêm một người ngồi sát con mồi.', 'Cắn thêm người này', 'Để dành', {
    then: (g, me, t) => {
      g.players[me].used = true;
      g.picks.wolf = [...g.picks.wolf, t].sort((x, y) => x - y);
    },
  }),
  alpha: pickStep('infect', (g) => g.picks.wolf || [], 'Một lần trong ván: biến con mồi thành sói thay vì giết. Chỉ có tác dụng với người phe dân.', 'Biến thành sói', 'Để dành', {
    then: (g, me) => (g.players[me].used = true),
  }),
  tiger: pickStep('tiger', others, 'Đêm nay bạn rời rừng vào làng. Chọn một người để vồ.', 'Vồ người này', 'Tha đêm nay', { when: (g) => g.night >= 3 && g.night % 2 === 1 }),
  ghoul: {
    ready: (g) => notGhoul(g).length > 0,
    ask: (g) => ({ say: 'Ma lai phải chọn cùng một người. Nạn nhân sẽ gục vào cuối ngày mai.', pick: { n: 1, ok: notGhoul(g) }, live: true, tags: voteTags(g, g.ghoulVotes) }),
    act(g, me, a) {
      const arr = pickN(a, 1, notGhoul(g));
      if (g.ghoulVotes[me]?.[0] !== arr[0]) cue(g, { k: 'ghoul-claw', i: arr[0] }, [me]);
      if (!groupPick(g, me, 'ghoul', g.ghoulVotes, arr)) return false;
      cue(g, { k: 'ghoul', i: arr[0] }, actorsOf(g, 'ghoul'));
      return true;
    },
  },
  warlock: checkStep(1, 'Chọn một người để dò xem họ có mắt thần không.', 'Dò người này', (g, me, t) => {
    const hit = ['seer', 'apprentice'].includes(g.players[t].role);
    return { text: hit ? `${nm(g, t)} CÓ mắt thần` : `${nm(g, t)} không có mắt thần`, bad: hit, fx: { k: 'warlock', i: t, ok: hit } };
  }),
  fortune: checkStep(1, 'Chọn một người để xem quẻ: vai của họ có được gọi dậy ban đêm không?', 'Xem quẻ', (g, me, t) => {
    const hit = nightRole(g.players[t]);
    return { text: hit ? `${nm(g, t)} CÓ việc ban đêm` : `${nm(g, t)} không có việc ban đêm`, bad: hit, fx: { k: 'fortune', i: t, ok: hit } };
  }),
  weigher: checkStep(2, 'Đặt hai người lên cân xem họ có cùng phe không.', 'Cân hai người', (g, me, x, y) => {
    const same = side(g, x) === side(g, y);
    return { text: same ? `${nm(g, x)} và ${nm(g, y)} CÙNG phe` : `${nm(g, x)} và ${nm(g, y)} KHÁC phe`, bad: !same, fx: { k: 'weigher', i: x, j: y, ok: same } };
  }),
  geomancer: checkStep(1, 'Đặt la bàn ở nhà ai? Bạn biết có mấy con sói trong ba người: họ và hai người còn sống ngồi sát họ.', 'Đặt la bàn', (g, me, t) => {
    const three = [t, ...neighbours(g, t)], k = three.filter((i) => isBiter(g.players[i])).length;
    g.players[me].uses = (g.players[me].uses || 0) + 1;
    return { text: `Quanh nhà ${nm(g, t)} có ${k} con sói`, note: `Quanh nhà ${nm(g, t)} (${names(g, three)}) có ${k} con sói.`, bad: k > 0, fx: { k: 'geomancer', i: t, n: k, list: three } };
  }, 'Để dành'),
  assassin: pickStep('stab', others, 'Bạn có một nhát dao duy nhất. Ra tay đêm nay chứ?', 'Ra tay', 'Để dành', {
    when: (g) => g.night >= 2,
    then: (g, me) => (g.players[me].used = true),
  }),
  dreamer: {
    dead: true,
    ready: (g) => alive(g).length > 0,
    ask: (g) => ({ say: 'Bạn đã chết, nhưng còn về báo mộng được. Sáng ra cả làng sẽ biết giấc mơ chỉ vào ai.', pick: { n: 1, ok: alive(g) }, buttons: OK_SKIP('Báo mộng về người này', 'Không báo mộng') }),
    act(g, me, a) {
      if (a.b !== 'skip') {
        g.picks.dream = pickN(a, 1, alive(g))[0];
        cue(g, { k: 'dream', i: g.picks.dream }, [me]);
      }
      g.players[me].dreams = (g.players[me].dreams || 0) + 1;
      return true;
    },
  },
  cupid: {
    when: (g) => g.night === 1,
    ask: (g) => ({ say: 'Chọn hai người để se duyên. Bạn có thể chọn chính mình.', pick: { n: 2, ok: alive(g) }, buttons: [{ k: 'ok', label: 'Se duyên', need: 2 }] }),
    act(g, me, a) {
      if (a.b !== 'ok') fail('Hãy chọn hai người.');
      const [x, y] = pickN(a, 2, alive(g));
      g.lovers = [x, y];
      const mixed = mixedLovers(g);
      for (const [i, j] of [[x, y], [y, x]]) {
        note(g, i, `Ông Tơ đã se duyên bạn với ${nm(g, j)} (${ROLES[g.players[j].role].n}). Một người chết thì người kia chết theo.` + (mixed ? ' Hai bạn khác phe: từ giờ chỉ thắng khi hai bạn là hai người cuối cùng còn sống.' : ''));
      }
      note(g, me, `Bạn đã se duyên ${nm(g, x)} và ${nm(g, y)}.`);
      return true;
    },
  },
  silencer: {
    ready: (g, me) => others(g, me).some((i) => i !== g.lastSilence),
    ask: (g, me) => ({ say: 'Chọn một người để yểm bùa câm. Ngày mai họ không được nói và không được bỏ phiếu.', pick: { n: 1, ok: others(g, me).filter((i) => i !== g.lastSilence) }, buttons: OK_SKIP('Yểm bùa', 'Không yểm ai'), info: g.lastSilence != null ? ['Người bị gạch đã bị yểm đêm trước.'] : [] }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      g.picks.silence = pickN(a, 1, others(g, me).filter((i) => i !== g.lastSilence))[0];
      return true;
    },
  },
  guard: {
    ready: (g) => alive(g).some((i) => i !== g.lastGuard),
    ask: (g) => ({ say: 'Chọn một người để bảo vệ khỏi sói đêm nay.', pick: { n: 1, ok: alive(g).filter((i) => i !== g.lastGuard) }, buttons: OK_SKIP('Bảo vệ người này'), info: g.lastGuard != null ? ['Người bị gạch đã được bảo vệ đêm trước.'] : [] }),
    act(g, me, a) {
      g.picks.guard = pickN(a, 1, alive(g).filter((i) => i !== g.lastGuard))[0];
      return true;
    },
  },
  doctor: {
    ready: (g, me) => others(g, me).length > 0,
    ask: (g, me) => ({ say: 'Chọn một người để bốc thuốc. Đêm nay họ không chết vì bất cứ thứ gì.', pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP('Bốc thuốc', 'Không chữa ai') }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      g.picks.doctor = pickN(a, 1, others(g, me))[0];
      return true;
    },
  },
  girl: {
    ready: (g) => alive(g).some((i) => isBiter(g.players[i])),
    ask: () => ({ say: 'Bầy sói sắp đi săn. Bạn có dám hé mắt nhìn trộm không? Cứ ba lần thì một lần bị phát hiện.', buttons: [{ k: 'peek', label: 'Hé mắt nhìn trộm' }, { k: 'skip', label: 'Nhắm chặt mắt', ghost: true }] }),
    act(g, me, a) {
      if (a.b !== 'peek') return true;
      const pack = alive(g).filter((i) => isBiter(g.players[i]));
      const w = pack[Math.floor(Math.random() * pack.length)];
      const caught = Math.random() < 1 / 3;
      g.players[me].knows[w] = { role: 'wolf' };
      note(g, me, `Bạn nhìn trộm thấy ${nm(g, w)} là sói.` + (caught ? ' Bầy sói đã phát hiện ra bạn.' : ''));
      g.res = { text: `${nm(g, w)} là sói!` + (caught ? ' Nhưng một con sói vừa quay lại nhìn thấy bạn…' : ''), bad: caught };
      if (caught) {
        for (const i of pack) {
          g.players[i].knows[me] = { role: 'girl' };
          note(g, i, `Bắt quả tang ${nm(g, me)} là Bé tò mò đang nhìn trộm.`);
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
        say: n > 1 ? 'Sói con đã chết, bầy nổi điên: đêm nay cắn HAI người. Cả bầy phải chọn giống nhau.' : 'Cả bầy phải chọn cùng một người. Chạm vào tên để bỏ phiếu cắn.',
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
    ask: (g, me) => ({ say: 'Đêm chẵn: bạn có thể lén giết một con sói trong bầy.', pick: { n: 1, ok: others(g, me).filter((i) => isBiter(g.players[i])) }, buttons: OK_SKIP('Giết con sói này', 'Tha đêm nay') }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      g.picks.white = pickN(a, 1, others(g, me).filter((i) => isBiter(g.players[i])))[0];
      return true;
    },
  },
  wolfseer: {
    ready: (g, me) => others(g, me).length > 0,
    ask: (g, me) => ({ say: 'Chọn một người để soi vai thật của họ.', pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP('Soi người này') }),
    act(g, me, a) {
      const t = pickN(a, 1, others(g, me))[0];
      const r = g.players[t].role === 'whitewolf' ? 'wolf' : g.players[t].role;
      g.players[me].knows[t] = { role: r };
      note(g, me, `Bạn soi thấy ${nm(g, t)} là ${ROLES[r].n}.`);
      g.res = { text: `${nm(g, t)} là ${ROLES[r].n}`, bad: ROLES[r].side === 'village' };
      return false;
    },
  },
  seer: {
    ready: (g, me) => others(g, me).length > 0,
    ask: (g, me) => ({ say: 'Chọn một người để soi.', pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP('Soi người này') }),
    act(g, me, a) {
      const t = pickN(a, 1, others(g, me))[0];
      const r = g.players[t].role, bad = (isBiter(g.players[t]) && r !== 'sheepwolf') || r === 'lycan';
      if (r === 'huli') g.picks.exposed = t; // a fox seen by the seer dies at dawn
      g.players[me].knows[t] = { mark: bad ? 'wolf' : 'clear' };
      note(g, me, `Bạn soi ${nm(g, t)}: ${bad ? 'LÀ SÓI' : 'không phải sói'}.`);
      g.res = { text: `${nm(g, t)} ${bad ? 'LÀ MA SÓI' : 'không phải sói'}`, bad };
      return false;
    },
  },
  cult: {
    ready: (g) => alive(g).some((i) => !g.players[i].cult),
    ask: (g) => ({ say: 'Chọn một người để lôi kéo vào giáo phái.', pick: { n: 1, ok: alive(g).filter((i) => !g.players[i].cult) }, buttons: OK_SKIP('Lôi kéo', 'Đêm nay nghỉ') }),
    act(g, me, a) {
      if (a.b === 'skip') return true;
      const t = pickN(a, 1, alive(g).filter((i) => !g.players[i].cult))[0];
      g.players[t].cult = true;
      g.picks.cult = t;
      note(g, t, `${nm(g, me)} đã lôi kéo bạn vào giáo phái. Từ giờ bạn bỏ phe cũ, chỉ thắng khi mọi người còn sống đều là tín đồ.`);
      note(g, me, `${nm(g, t)} đã thành tín đồ.`);
      return true;
    },
  },
  priest: {
    ready: (g, me) => g.water && others(g, me).length > 0,
    ask: (g, me) => ({ say: 'Bạn có muốn hắt nước thánh không? Trúng sói thì sói chết, hắt nhầm người thì bạn chết.', pick: { n: 1, ok: others(g, me) }, buttons: OK_SKIP('Hắt nước thánh', 'Để dành') }),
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
        say: vic.length ? `Đêm nay sói cắn ${vic.map((i) => nm(g, i)).join(' và ')}.` : 'Đêm nay sói không cắn ai.',
        toggles: g.potions.heal ? vic.map((i) => ({ k: 'h' + i, label: 'Dùng bình cứu cho ' + nm(g, i) })) : [],
        pick: g.potions.kill ? { n: 1, ok: alive(g), opt: true } : null,
        info: [g.potions.heal ? (vic.length ? '' : 'Bình cứu còn nguyên.') : 'Bình cứu đã dùng.', g.potions.kill ? 'Bình độc: chạm một người để đầu độc, chạm lại để bỏ chọn.' : 'Bình độc đã dùng.'].filter(Boolean),
        buttons: [{ k: 'ok', label: 'Xong' }],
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
    return p.alive !== dead && who(p) && !spent[s]?.(p, g) && i !== g.picks.jail;
  });
}
function voteTags(g, votes) {
  const tags = {};
  for (const [w, ts] of Object.entries(votes)) for (const t of ts) (tags[t] ||= []).push(nm(g, +w));
  return Object.fromEntries(Object.entries(tags).map(([t, ws]) => [t, ws.join(', ')]));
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
  const pack = packOf(g);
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
      note(g, i, `Bạn tỉnh rượu và nhận ra mình là ${ROLES[p.role].n}: ${ROLES[p.role].d}`);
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
  for (const i of alive(g)) {
    const p = g.players[i];
    if (g.night === 1 && p.hint) cue(g, { k: p.role === 'ghoul' ? 'ghoul-kin' : p.role, list: p.hint, late: 1 }, [i]);
  }
  if (g.noHunt) cue(g, { k: 'plague-rest', late: 1 }, packOf(g));
  else if (onlyToothless(g)) {
    const i = packOf(g)[0];
    if (!g.players[i].gummy) {
      g.players[i].gummy = true;
      note(g, i, 'Bạn là con sói cuối cùng, và với hàm răng này bạn không cắn nổi ai.');
      cue(g, { k: 'toothless', late: 1 }, [i]);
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
  p.role = from.role;
  for (const k of ['later', 'debts', 'bet']) if (from[k] != null) p[k] = from[k];
  note(g, h, `${from.name} đã chết. Bạn thừa kế vai ${ROLES[p.role].n}: ${ROLES[p.role].d}`);
  brief(g, h);
  if (p.debts) note(g, h, `Hai con nợ của bạn: ${names(g, p.debts)}.`);
  cue(g, { k: 'heir-take', i: g.players.indexOf(from), role: p.role, late: 1 }, [h]);
  const join = (f, role, text) => {
    const kin = alive(g).filter((j) => j !== h && f(g.players[j]));
    for (const j of kin) note(g, j, text);
    if (kin.length) cue(g, { k: 'join', i: h, role, late: 1 }, kin);
  };
  if (isBiter(p)) join(isBiter, 'wolf', `${nm(g, h)} đã nhập bầy.`);
  if (p.role === 'ghoul') join((q) => q.role === 'ghoul', 'ghoul', `${nm(g, h)} đã thành Ma lai.`);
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
        note(g, j, 'Tiên tri đã chết. Từ đêm nay bạn là Tiên tri mới.');
      });
    }
    if (isBiter(p)) g.players.forEach((a, j) => a.alive && a.role === 'sleeper' && turnWolf(g, j, 'sleeper'));
  }
  if (out.length) g.quiet = 0;
  return out;
}
const deathList = (g, dead) => dead.map((i) => label(g, i) + (g.players[i].heartbreak ? ' (chết theo người yêu)' : '')).join(', ');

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
      note(g, trapper, `Bẫy ở nhà ${nm(g, t)} kẹp trúng ${nm(g, w)}: đó là một con sói!`);
      cue(g, { k: 'trap-snap', i: w, j: t, late: 1 }, [trapper]);
    }
    const p = P[t];
    if (pk.guard === t || safe(t) || pk.heal === t) continue;
    if (p.role === 'tiger' || p.role === 'huli') {
      note(g, t, 'Sói cắn bạn đêm qua nhưng chẳng làm gì được bạn.');
      cue(g, { k: 'shrug', i: t, late: 1 }, [t]);
      continue;
    }
    if (pk.bodyguard === t && bg != null) {
      if (!safe(bg)) kill.add(bg);
      note(g, bg, `Bạn đã đỡ đòn thay ${nm(g, t)}.`);
      cue(g, { k: 'bodyguard-fall', i: t, late: 1 }, [bg]);
    } else if (pk.infect === t && baseSide(p) === 'village') turnWolf(g, t, 'alpha');
    else if (p.role === 'elder' && !p.hurt) {
      p.hurt = true;
      note(g, t, 'Bạn bị sói cắn nhưng vẫn sống sót. Lần sau sẽ không may như vậy.');
    } else if (p.role === 'wrestler') {
      p.dusk = true;
      note(g, t, 'Bạn bị sói cắn trọng thương. Bạn chỉ gượng được tới hết ngày hôm nay.');
      cue(g, { k: 'wrestler', i: t, late: 1 }, [t]);
    } else if (p.role === 'cursed') turnWolf(g, t, 'cursed');
    else {
      kill.add(t);
      bitten.push(t);
    }
  }
  if (bitten.some((t) => P[t].role === 'plague')) {
    g.sick = true;
    for (const w of hunters) note(g, w, 'Con mồi mang dịch bệnh. Đêm mai cả bầy không đi săn được.');
    cue(g, { k: 'plague', i: bitten.find((t) => P[t].role === 'plague'), late: 1 }, hunters);
  }
  const boom = bitten.some((t) => P[t].role === 'pyro') && hunters.length > 0;
  if (boom) {
    kill.add(pickOne(hunters));
    cue(g, { k: 'pyro', late: 1 });
  }
  for (const t of [pk.white, pk.poison, pk.tiger, pk.stab]) if (t != null && !safe(t)) kill.add(t);
  if (pk.exposed != null) {
    kill.add(pk.exposed);
    note(g, pk.exposed, 'Mắt thần của Tiên tri đã soi thấy bộ lông cáo của bạn.');
    cue(g, { k: 'fox-seen', i: pk.exposed, late: 1 }, [pk.exposed]);
  }
  for (const t of pk.ghoul || []) {
    if (safe(t)) continue;
    P[t].dusk = true;
    note(g, t, 'Bạn tỉnh dậy thấy ruột gan cồn cào: Ma lai đã ghé. Bạn sẽ gục khi trời tối.');
    cue(g, { k: 'ghoul-rot', i: t, late: 1 }, [t]);
  }
  if (burned != null) kill.add(burned);
  const dead = die(g, [...kill]);
  if (!dead.length) g.quiet++;
  g.lastGuard = pk.guard ?? null;
  g.lastSilence = pk.silence ?? null;
  g.lastJail = pk.jail ?? null;
  g.lastRefuge = pk.refuge ?? null;
  g.lastTrap = pk.trap ?? null;
  const lines = [];
  if (boom) lines.push('Giữa đêm có tiếng pháo nổ vang trời.');
  lines.unshift(dead.length ? `Trời sáng. Đêm qua ${deathList(g, dead)} đã chết.` : 'Trời sáng. Đêm qua không ai chết.');
  P.forEach((p, i) => {
    if (!p.alive) return;
    if (p.role === 'bear') lines.push(neighbours(g, i).some((j) => isBiter(P[j])) ? 'Con gấu của Người dắt gấu gầm gừ dữ dội!' : 'Con gấu của Người dắt gấu nằm im.');
    if (p.role === 'watchman' && pk.watch != null && i !== pk.watch) {
      const lit = g.woke.includes(pk.watch);
      note(g, i, lit ? `Nhà ${nm(g, pk.watch)} đêm qua có sáng đèn.` : `Nhà ${nm(g, pk.watch)} đêm qua tối om, không ai thức.`);
      cue(g, { k: 'watchman-lit', i: pk.watch, ok: lit, late: 1 }, [i]);
    }
    if (p.role === 'insomniac') {
      const nb = neighbours(g, i), woke = nb.filter((j) => g.woke.includes(j));
      note(g, i, woke.length ? `Có người ngồi cạnh bạn (${nb.map((j) => nm(g, j)).join(' hoặc ')}) đã thức dậy trong đêm.` : `Hai người ngồi cạnh bạn (${nb.map((j) => nm(g, j)).join(', ')}) ngủ yên cả đêm.`);
    }
  });
  if (pk.silence != null && P[pk.silence].alive) {
    g.silenced = pk.silence;
    lines.push(`${nm(g, pk.silence)} bị yểm bùa câm: hôm nay không được nói và không được bỏ phiếu.`);
  }
  if (pk.refuge != null && P[pk.refuge].alive) {
    g.refuge = pk.refuge;
    cue(g, { k: 'sheltered', i: pk.refuge, late: 1 });
    lines.push(`${nm(g, pk.refuge)} được mời vào đình: hôm nay không ai bỏ phiếu cho họ được, và họ cũng không bỏ phiếu.`);
  }
  if (pk.dream != null) {
    lines.push(`Cả làng cùng mơ một giấc mơ, và giấc mơ chỉ vào ${nm(g, pk.dream)}.`);
    cue(g, { k: 'dream-told', i: pk.dream, late: 1 });
  }
  if (cookGone(g) && !g.hungry) {
    g.hungry = true;
    cue(g, { k: 'cook', late: 1 });
  }
  if (cookGone(g)) lines.push('Không còn xôi ăn sáng, cả làng đói: thời gian thảo luận chỉ còn một nửa.');
  g.news = lines.join(' ');
  g.log.push(`Đêm ${g.night}: ` + (dead.length ? deathList(g, dead) + ' chết' : 'bình yên'));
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
  if (next === 'day') g.dayEnd = Date.now() + g.dayLen * (cookGone(g) ? 500 : 1000);
  if (next === 'vote') {
    g.votes = {};
    if (!voters(g).length) resolveVote(g);
  }
}

const voters = (g) => alive(g).filter((i) => !g.players[i].mute && g.silenced !== i && g.refuge !== i && g.players[i].shame !== g.night);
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
    g.log.push(`Ngày ${g.night}: ${log}`);
    closeDay(g, []);
  };
  if (!(max > 0 && top.length === 1)) return spare(max > 0 ? 'Phiếu bị hoà, hôm nay không ai bị treo cổ.' : 'Làng không treo cổ ai hôm nay.', 'không treo ai');
  let k = top[0], news = `Làng đã treo cổ ${label(g, k)} với ${max} phiếu.`;
  const second = Math.max(0, ...Object.keys(tally).filter((t) => +t !== k).map((t) => tally[t]));
  if (max - second === 1 && alive(g).some((i) => i !== k && P[i].role === 'monk')) {
    cue(g, { k: 'monk', i: k });
    return spare(`${nm(g, k)} chỉ hơn đúng một phiếu. Sư cụ đứng ra xin tha, làng đành thôi.`, `${nm(g, k)} được Sư cụ xin tha`);
  }
  const m = alive(g).find((i) => i !== k && P[i].role === 'martyr' && P[i].pledge === k);
  if (m != null) {
    news = `Làng định treo cổ ${nm(g, k)} với ${max} phiếu, nhưng Nghĩa sĩ ${nm(g, m)} bước lên chết thay.`;
    cue(g, { k: 'martyr-step', i: m, j: k });
    k = m;
  }
  const p = P[k];
  if (p.role === 'tanner') {
    p.alive = false;
    g.hanged = k;
    g.news = `Làng đã treo cổ ${nm(g, k)} với ${max} phiếu. Hắn là Gã chán đời và cười lớn: đó chính là điều hắn muốn!`;
    g.log.push(`Ngày ${g.night}: treo cổ ${nm(g, k)} (Gã chán đời)`);
    return end(g, 'tanner', [k]);
  }
  if (p.role === 'prince' && !p.spared) {
    p.shown = p.spared = true;
    return spare(`Làng định treo cổ ${nm(g, k)}, nhưng cậu lộ ra là Cậu ấm và được tha lần này.`, `${nm(g, k)} lộ vai Cậu ấm, thoát chết`);
  }
  if (p.role === 'idiot') {
    p.shown = p.mute = true;
    return spare(`Làng định treo cổ ${nm(g, k)}, nhưng hắn là Thằng khờ nên được tha. Từ nay hắn mất quyền bỏ phiếu.`, `${nm(g, k)} lộ vai Thằng khờ, thoát chết`);
  }
  g.hanged = k;
  g.hung = true;
  if (p.role === 'scholar') {
    const shamed = g.lastVotes.filter(([, t]) => t === k).map(([v]) => v);
    for (const v of shamed) P[v].shame = g.night + 1;
    cue(g, { k: 'scholar', i: k, list: shamed, late: 1 });
    news += ' Đó là Thầy đồ: những ai đã bỏ phiếu cho thầy phải hổ thẹn, ngày mai không được bỏ phiếu.';
  }
  const dead = die(g, [k]);
  g.news = news + (dead.length > 1 ? ` ${deathList(g, dead.slice(1))} chết theo.` : '');
  g.log.push(`Ngày ${g.night}: treo cổ ${deathList(g, dead)}`);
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
      cue(g, { k: 'dusk', dead: late, late: 1 });
      g.news += ` Trời vừa tối, ${deathList(g, late)} gục chết.`;
      g.log.push(`Cuối ngày ${g.night}: ${deathList(g, late)} chết`);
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
    ask: (g, me) => ({ say: 'Bạn có một phát súng duy nhất. Bắn trúng sói thì tốt; bắn nhầm thì chính bạn cũng chết.', pick: { n: 1, ok: others(g, me) }, buttons: [{ k: 'ok', label: 'Nổ súng', need: 1 }] }),
    act(g, me, a) {
      const x = pickN(a, 1, others(g, me))[0], P = g.players[me];
      P.fired = P.shown = true;
      const hit = isBiter(g.players[x]);
      const dead = die(g, hit ? [x] : [x, me]);
      g.news = `Xạ thủ liều ${nm(g, me)} rút súng bắn ${label(g, x)}. ` + (hit ? 'Trúng sói, cả làng reo hò!' : 'Bắn nhầm người lành, dân làng nổi giận xử luôn xạ thủ.') + ` Chết: ${deathList(g, dead)}.`;
      g.log.push(`Ngày ${g.night}: xạ thủ ${nm(g, me)} bắn ${label(g, x)}`);
      afterDeaths(g, dead, 'dayResume');
    },
  },
  martyr: {
    can: (p) => p.pledge == null,
    ask: (g, me) => ({ say: 'Thầm chọn một người. Hôm nay nếu làng treo cổ đúng họ, bạn chết thay. Không ai biết bạn đã chọn.', pick: { n: 1, ok: others(g, me) }, buttons: [{ k: 'ok', label: 'Thề chết thay', need: 1 }] }),
    act(g, me, a) {
      const x = pickN(a, 1, others(g, me))[0];
      g.players[me].pledge = x;
      g.players[me].notes.push(`Ngày ${g.night}: Bạn thề chết thay ${nm(g, x)} nếu họ bị treo cổ.`);
      cue(g, { k: 'martyr', i: x }, [me]);
    },
  },
  crier: {
    can: (p) => !p.used,
    ask: () => ({ say: 'Gõ mõ thì hôm nay làng bỏ phiếu hai lượt. Chỉ được một lần trong ván, và bạn sẽ lộ vai.', buttons: [{ k: 'ok', label: 'Gõ mõ' }] }),
    act(g, me, a) {
      if (a.b !== 'ok') fail('Hãy bấm Gõ mõ.');
      g.players[me].used = g.players[me].shown = g.extra = true;
      g.news += ` Cốc! Cốc! Cốc! Thằng mõ ${nm(g, me)} gõ mõ: hôm nay làng bỏ phiếu hai lượt.`;
      g.log.push(`Ngày ${g.night}: ${nm(g, me)} gõ mõ, bỏ phiếu hai lượt`);
      cue(g, { k: 'crier', i: me });
    },
  },
};
function dayPower(g, me) {
  const p = g.players[me], D = p && DAY[p.role];
  return g.phase === 'day' && D && p.alive && D.can(p) && g.silenced !== me && others(g, me).length ? D : null;
}

function rulesAct(g, pid, a, isHost) {
  const me = idxOf(g, pid);
  if (me < 0) fail('Bạn không ở trong ván này.');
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
      if (g.phase === 'reveal') startNight(g);
      else if (g.phase === 'night') nextStep(g);
      else if (g.phase === 'day') finish(g, 'vote');
      else if (g.phase === 'vote') resolveVote(g);
      else if (g.phase === 'hunter') afterDeaths(g, [], g.after);
      else if (g.phase === 'verdict') g.second ? finish(g, 'vote') : startNight(g);
      return;
    case 'time':
      if (!isHost || g.phase !== 'day') return;
      g.dayEnd = Math.max(Date.now(), g.dayEnd + (a.d > 0 ? 30000 : -30000));
      return;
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
      g.news += ` Thợ săn ${nm(g, me)} bắn chết ${deathList(g, dead)}.`;
      g.log.push(`Thợ săn bắn ${deathList(g, dead)}`);
      return afterDeaths(g, dead, g.after);
    }
    default:
      fail('Không hiểu thao tác này.');
  }
}

export function nextTick(g) {
  return g.phase === 'day' ? g.dayEnd - Date.now() : null;
}
function rulesTick(g) {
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
  const V = g.players[me], p = g.players[i], m = [];
  if (V && i !== me) {
    if (V.knows[i]?.mark) m.push(V.knows[i].mark === 'wolf' ? 'Sói' : 'Không phải sói');
    if (g.lovers?.includes(me) && g.lovers.includes(i)) m.push('Người yêu');
    if (V.cult && p.cult && p.role !== 'cult') m.push('Tín đồ');
  }
  if (p.mute) m.push('Mất quyền bỏ phiếu');
  if (g.phase === 'day' || g.phase === 'vote') {
    if (g.silenced === i) m.push('Bị yểm bùa câm');
    if (g.refuge === i) m.push('Trong đình');
    if (p.shame === g.night) m.push('Hổ thẹn, không bỏ phiếu');
  }
  return m.join(' · ') || null;
}

function askOf(g, s, me) {
  const base = { id: s, title: s === 'wolf' ? 'Bầy sói' : ROLES[s].n };
  if (g.res) return { ...base, say: 'Kết quả chỉ mình bạn thấy:', result: g.res, buttons: [{ k: 'done', label: 'Xong' }] };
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
    players: g.players.map((p, i) => ({ name: p.name, alive: p.alive, ready: p.ready, role: seenRole(g, me, i), mark: markOf(g, me, i) })),
  };
  if (acting) v.ask = askOf(g, s, me);
  const D = dayPower(g, me);
  if (D) v.dayAsk = { id: P.role, title: ROLES[P.role].n, info: [], toggles: [], ...D.ask(g, me) };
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

/* ---------- Visual effects (played by public/fx-werewolf.js) ----------
 * Derived from what an action changed, plus the moments the rules announce themselves with cue().
 * Public events (night, dawn, bear, hang, shot, die, win) carry a shared seq. Secret events (claw, bite,
 * guard, seer, heal, poison, white, water, silence, lovers, cult) are stored per recipient with that
 * player's own counter, so the numbering never hints at what others did at night. */
const FX_KEEP = 90;
function pushFx(g, e, to) {
  g.fxp ||= {};
  const seq = to == null ? (g.fxs = (g.fxs || 0) + 1) : (g.fxp[to] = (g.fxp[to] || 0) + 1);
  g.fx = [...(g.fx || []).slice(1 - FX_KEEP), to == null ? { ...e, seq } : { ...e, seq, to }];
}
// Works with the old state shapes and with the full role pool's (array wolf picks and votes,
// picks.heal instead of picks.save, seer results in players[me].knows[t].mark).
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
function deriveFx(g, b, me) {
  const cues = (late) => {
    for (const { to, late: l, ...e } of g.cues || []) {
      if (!!l !== late) continue;
      if (to) new Set(to).forEach((i) => pushFx(g, e, i));
      else pushFx(g, e);
    }
  };
  const pk = g.picks || {}, P = g.players, was = (k) => pk[k] != null && b.picks[k] == null;
  for (const t of list(g.wolfVotes?.[me])) if (!list(b.wolfVotes[me]).includes(t)) pushFx(g, { k: 'claw', i: t }, me);
  if (was('wolf')) {
    const pack = new Set([me, ...Object.keys(g.wolfVotes || {}).map(Number)].filter((i) => P[i]?.alive));
    for (const t of list(pk.wolf)) pack.forEach((i) => pushFx(g, { k: 'bite', i: t }, i));
  }
  for (const k of ['white', 'water', 'silence']) if (was(k)) pushFx(g, { k, i: pk[k] }, me);
  if (g.lovers && !b.lovers) for (const i of new Set([me, ...g.lovers])) pushFx(g, { k: 'lovers', i: g.lovers[0], j: g.lovers[1] }, i);
  if (was('cult')) [me, pk.cult].forEach((i) => pushFx(g, { k: 'cult', i: pk.cult }, i));
  if (was('guard')) pushFx(g, { k: 'guard', i: pk.guard }, me);
  if (was('doctor')) pushFx(g, { k: 'guard', i: pk.doctor }, me);
  if (was('seer')) pushFx(g, { k: 'seer', i: pk.seer, wolf: P[pk.seer].role === 'wolf' }, me);
  for (const [t, k] of Object.entries(P[me]?.knows || {})) if (k?.mark && !b.knows[t]?.mark) pushFx(g, { k: 'seer', i: +t, wolf: k.mark === 'wolf' }, me);
  cues(false);
  if (pk.save && !b.picks.save) pushFx(g, { k: 'heal', i: list(pk.wolf)[0] }, me);
  if (was('heal')) pushFx(g, { k: 'heal', i: pk.heal }, me);
  if (was('poison')) pushFx(g, { k: 'poison', i: pk.poison }, me);
  const dead = P.map((p, i) => i).filter((i) => b.alive[i] && !P[i].alive);
  if (b.phase === 'night' && g.phase !== 'night') {
    pushFx(g, { k: 'dawn', dead });
    if (P.some((p, i) => p.alive && p.role === 'bear' && neighbours(g, i).some((j) => isBiter(P[j])))) pushFx(g, { k: 'bear' });
  } else if (dead.length && b.phase === 'vote') {
    const late = dead.filter((i) => i !== g.hanged && !P[i].dusk); // lovers; the wounded have their own cue
    if (dead.includes(g.hanged)) pushFx(g, { k: 'hang', i: g.hanged });
    if (late.length) pushFx(g, { k: 'die', dead: late });
  } else if (dead.length && b.phase === 'hunter') pushFx(g, { k: 'shot', by: b.hunter, i: g.shotAt });
  else if (dead.length) pushFx(g, { k: 'die', dead });
  if (g.phase === 'night' && b.phase !== 'night') pushFx(g, { k: 'night', n: g.night });
  if (g.phase !== 'end') cues(true);
  else if (b.phase !== 'end') pushFx(g, { k: 'win', side: g.winner });
}
function watched(g, me, run) {
  const b = { phase: g.phase, hunter: g.hunter, alive: g.players.map((p) => p.alive), picks: { ...g.picks }, wolfVotes: { ...g.wolfVotes }, knows: { ...g.players[me]?.knows }, lovers: g.lovers };
  try {
    const r = run();
    deriveFx(g, b, me);
    return r;
  } finally {
    delete g.cues;
  }
}
export const act = (g, pid, a, isHost) => watched(g, idxOf(g, pid), () => rulesAct(g, pid, a, isHost));
export const tick = (g) => watched(g, -1, () => rulesTick(g));
export function view(g, pid) {
  const v = rulesView(g, pid);
  v.fx = (g.fx || []).filter((e) => e.to == null || e.to === v.me).map(({ to, ...e }) => (to == null ? e : { ...e, own: 1 }));
  return v;
}
