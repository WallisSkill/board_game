// Ma Sói: the server is the moderator. Every player acts on their own device.
// Role data (names, sides, weights, night order) lives in public/ws-roles.js, shared with the browser.
import { ROLES, BITERS, NIGHT, PICKABLE, PRESETS, maxOf } from '../../public/ws-roles.js';

export const title = 'Ma Sói';
export const minPlayers = 4;
export const maxPlayers = 18;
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
const DRUNK_POOL = ['seer', 'guard', 'doctor', 'witch', 'hunter', 'priest', 'elder', 'silencer', 'insomniac', 'villager'];

export function create(opts, players) {
  const n = players.length;
  if (n < minPlayers) fail(`Cần ít nhất ${minPlayers} người.`);
  const roles = [];
  for (const [r, c] of Object.entries(opts.roles || {})) for (let k = 0; k < c; k++) roles.push(r);
  if (roles.length > n) fail('Số vai đã chọn nhiều hơn số người trong phòng.');
  if (!roles.some((r) => BITERS.includes(r) && r !== 'whitewolf')) fail('Cần ít nhất một con sói (Ma sói, Sói con hoặc Sói tiên tri).');
  if (roles.filter((r) => BITERS.includes(r)).length * 2 >= n) fail('Quá nhiều sói so với số người.');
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
    quiet: 0,
    reveal: opts.reveal,
    dayLen: opts.dayLen,
    log: [],
    news: '',
  };
  const P = g.players;
  const names = (list) => list.map((i) => P[i].name).join(', ');
  const pack = P.map((p, i) => i).filter((i) => isBiter(P[i]));
  const twins = P.map((p, i) => i).filter((i) => P[i].role === 'twin');
  P.forEach((p, i) => {
    if (isBiter(p)) {
      const mates = pack.filter((j) => j !== i);
      note(g, i, mates.length ? `Bầy sói của bạn: ${names(mates)}.` : 'Bạn là con sói duy nhất.');
    }
    if (p.role === 'whitewolf') note(g, i, 'Bầy tưởng bạn là sói thường. Đêm chẵn bạn được lén giết một con sói.');
    if (p.role === 'minion') {
      pack.forEach((j) => (p.knows[j] = { role: 'wolf' }));
      note(g, i, `Bầy sói là: ${names(pack)}. Chúng không biết bạn.`);
    }
    if (p.role === 'twin') {
      const o = twins.find((j) => j !== i);
      p.knows[o] = { role: 'twin' };
      note(g, i, `Anh em song sinh của bạn là ${P[o].name}.`);
    }
    if (p.role === 'cult') p.cult = true;
    if (p.role === 'drunk') {
      const pool = DRUNK_POOL.filter((r) => r === 'villager' || !roles.includes(r));
      p.later = pool[Math.floor(Math.random() * pool.length)];
    }
  });
  return g;
}

/* ---------- Helpers ---------- */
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
// ask: the screen for the acting player. act: validates first, then changes state; returns true when the step is over.
const OK_SKIP = (ok, skip) => [{ k: 'ok', label: ok, need: 1 }, ...(skip ? [{ k: 'skip', label: skip, ghost: true }] : [])];
const STEPS = {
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
    ready: (g) => alive(g).some((i) => !isBiter(g.players[i])),
    ask(g) {
      const ok = alive(g).filter((i) => !isBiter(g.players[i]));
      const n = Math.min(g.kills, ok.length);
      const tags = {};
      for (const [w, ts] of Object.entries(g.wolfVotes)) for (const t of ts) (tags[t] ||= []).push(nm(g, +w));
      return {
        say: n > 1 ? 'Sói con đã chết, bầy nổi điên: đêm nay cắn HAI người. Cả bầy phải chọn giống nhau.' : 'Cả bầy phải chọn cùng một người. Chạm vào tên để bỏ phiếu cắn.',
        pick: { n, ok },
        live: true,
        tags: Object.fromEntries(Object.entries(tags).map(([t, ws]) => [t, ws.join(', ')])),
      };
    },
    act(g, me, a) {
      const ok = alive(g).filter((i) => !isBiter(g.players[i]));
      const arr = pickN(a, Math.min(g.kills, ok.length), ok);
      g.wolfVotes[me] = arr;
      const key = arr.join();
      if (!actorsOf(g, 'wolf').every((i) => g.wolfVotes[i]?.join() === key)) return false;
      g.picks.wolf = arr;
      return true;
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
      const bad = isBiter(g.players[t]) || g.players[t].role === 'lycan';
      g.players[me].knows[t] = { mark: bad ? 'Sói' : 'Không phải sói' };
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

const actorsOf = (g, s) => (s ? alive(g).filter((i) => (STEPS[s].who ? STEPS[s].who(g.players[i]) : g.players[i].role === s)) : []);

function startNight(g) {
  g.night++;
  g.phase = 'night';
  g.silenced = null;
  if (g.night === 3) {
    g.players.forEach((p, i) => {
      if (p.role !== 'drunk' || !p.later) return;
      p.was = 'drunk';
      p.role = p.later;
      note(g, i, `Bạn tỉnh rượu và nhận ra mình là ${ROLES[p.role].n}: ${ROLES[p.role].d}`);
    });
  }
  g.kills = g.rage ? 2 : 1;
  g.rage = false;
  g.picks = {};
  g.wolfVotes = {};
  g.votes = {};
  g.res = null;
  g.woke = [];
  g.steps = NIGHT.filter((s) => !STEPS[s].when || STEPS[s].when(g));
  g.step = -1;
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

// The single place where players die: lovers follow each other, a dead cub enrages the pack,
// and a dead seer hands the gift to the apprentice.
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
    if (p.role === 'seer') {
      g.players.forEach((a, j) => {
        if (!a.alive || a.role !== 'apprentice') return;
        a.was = 'apprentice';
        a.role = 'seer';
        note(g, j, 'Tiên tri đã chết. Từ đêm nay bạn là Tiên tri mới.');
      });
    }
  }
  if (out.length) g.quiet = 0;
  return out;
}
const deathList = (g, dead) => dead.map((i) => label(g, i) + (g.players[i].heartbreak ? ' (chết theo người yêu)' : '')).join(', ');

function dawn(g) {
  const pk = g.picks, P = g.players, kill = new Set();
  for (const t of pk.wolf || []) {
    if (pk.guard === t || pk.doctor === t || pk.heal === t) continue;
    const p = P[t];
    if (p.role === 'elder' && !p.hurt) {
      p.hurt = true;
      note(g, t, 'Bạn bị sói cắn nhưng vẫn sống sót. Lần sau sẽ không may như vậy.');
    } else if (p.role === 'cursed') {
      p.was = 'cursed';
      p.role = 'wolf';
      const pack = alive(g).filter((i) => i !== t && isBiter(P[i]));
      note(g, t, `Bạn bị sói cắn và đã hoá sói! Từ đêm sau bạn đi săn cùng bầy: ${pack.map((i) => nm(g, i)).join(', ')}.`);
      for (const i of pack) note(g, i, `${nm(g, t)} bị cắn và đã hoá sói, nhập bầy.`);
      P.forEach((m, i) => m.role === 'minion' && ((m.knows[t] = { role: 'wolf' }), note(g, i, `${nm(g, t)} đã hoá sói.`)));
    } else kill.add(t);
  }
  if (pk.white != null && pk.doctor !== pk.white) kill.add(pk.white);
  if (pk.poison != null && pk.doctor !== pk.poison) kill.add(pk.poison);
  if (pk.water != null) {
    const priest = g.woke.find((i) => P[i].role === 'priest');
    kill.add(isBiter(P[pk.water]) ? pk.water : priest);
  }
  const dead = die(g, [...kill]);
  if (!dead.length) g.quiet++;
  g.lastGuard = pk.guard ?? null;
  g.lastSilence = pk.silence ?? null;
  const lines = [dead.length ? `Trời sáng. Đêm qua ${deathList(g, dead)} đã chết.` : 'Trời sáng. Đêm qua không ai chết.'];
  P.forEach((p, i) => {
    if (!p.alive) return;
    if (p.role === 'bear') lines.push(neighbours(g, i).some((j) => isBiter(P[j])) ? 'Con gấu của Người dắt gấu gầm gừ dữ dội!' : 'Con gấu của Người dắt gấu nằm im.');
    if (p.role === 'insomniac') {
      const nb = neighbours(g, i), woke = nb.filter((j) => g.woke.includes(j));
      note(g, i, woke.length ? `Có người ngồi cạnh bạn (${nb.map((j) => nm(g, j)).join(' hoặc ')}) đã thức dậy trong đêm.` : `Hai người ngồi cạnh bạn (${nb.map((j) => nm(g, j)).join(', ')}) ngủ yên cả đêm.`);
    }
  });
  if (pk.silence != null && P[pk.silence].alive) {
    g.silenced = pk.silence;
    lines.push(`${nm(g, pk.silence)} bị yểm bùa câm: hôm nay không được nói và không được bỏ phiếu.`);
  }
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
  if (!A.some((i) => isBiter(P[i]) || P[i].role === 'cult')) return 'village';
  const pack = A.filter((i) => side(g, i) === 'wolf');
  if (!A.some((i) => P[i].role === 'whitewolf') && pack.some((i) => isBiter(P[i])) && pack.length * 2 >= A.length) return 'wolf';
  if (g.quiet >= 6) return 'none'; // three nights and days in a row with no death: stalemate
  return null;
}

function end(g, w, winners) {
  g.phase = 'end';
  g.winner = w;
  g.winners = winners || g.players.map((p, i) => i).filter((i) => (w === 'lovers' ? g.lovers.includes(i) : side(g, i) === w));
}

function finish(g, next) {
  const w = winner(g);
  if (w) return end(g, w);
  if (next === 'dayResume') {
    g.phase = 'day';
    return;
  }
  g.phase = next;
  if (next === 'day') g.dayEnd = Date.now() + g.dayLen * 1000;
  if (next === 'vote') {
    g.votes = {};
    if (!voters(g).length) resolveVote(g);
  }
}

const voters = (g) => alive(g).filter((i) => !g.players[i].mute && g.silenced !== i);
const weight = (g, i) => (g.players[i].role === 'mayor' ? 2 : 1);

function resolveVote(g) {
  const tally = {};
  for (const [v, t] of Object.entries(g.votes)) if (t >= 0) tally[t] = (tally[t] || 0) + weight(g, +v);
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter((k) => tally[k] === max).map(Number);
  g.lastVotes = Object.entries(g.votes).map(([v, t]) => [+v, t, weight(g, +v)]);
  for (const [v, t] of g.lastVotes) if (t >= 0 && g.players[v].role === 'mayor') g.players[v].shown = true;
  if (!(max > 0 && top.length === 1)) {
    g.news = max > 0 ? 'Phiếu bị hoà, hôm nay không ai bị treo cổ.' : 'Làng không treo cổ ai hôm nay.';
    g.log.push(`Ngày ${g.night}: không treo ai`);
    g.quiet++;
    return finish(g, 'verdict');
  }
  const k = top[0], p = g.players[k];
  if (p.role === 'tanner') {
    p.alive = false;
    g.news = `Làng đã treo cổ ${nm(g, k)} với ${max} phiếu. Hắn là Gã chán đời và cười lớn: đó chính là điều hắn muốn!`;
    g.log.push(`Ngày ${g.night}: treo cổ ${nm(g, k)} (Gã chán đời)`);
    return end(g, 'tanner', [k]);
  }
  if ((p.role === 'prince' && !p.spared) || p.role === 'idiot') {
    p.shown = true;
    g.quiet++;
    if (p.role === 'prince') {
      p.spared = true;
      g.news = `Làng định treo cổ ${nm(g, k)}, nhưng cậu lộ ra là Cậu ấm và được tha lần này.`;
    } else {
      p.mute = true;
      g.news = `Làng định treo cổ ${nm(g, k)}, nhưng hắn là Thằng khờ nên được tha. Từ nay hắn mất quyền bỏ phiếu.`;
    }
    g.log.push(`Ngày ${g.night}: ${nm(g, k)} lộ vai ${ROLES[p.role].n}, thoát chết`);
    return finish(g, 'verdict');
  }
  const dead = die(g, [k]);
  g.news = `Làng đã treo cổ ${label(g, k)} với ${max} phiếu.` + (dead.length > 1 ? ` ${deathList(g, dead.slice(1))} chết theo.` : '');
  g.log.push(`Ngày ${g.night}: treo cổ ${deathList(g, dead)}`);
  afterDeaths(g, dead, 'verdict');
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
      else if (g.phase === 'verdict') startNight(g);
      return;
    case 'time':
      if (!isHost || g.phase !== 'day') return;
      g.dayEnd = Math.max(Date.now(), g.dayEnd + (a.d > 0 ? 30000 : -30000));
      return;
    case 'night': {
      const s = g.phase === 'night' ? g.steps[g.step] : null;
      if (!s || !P.alive || !actorsOf(g, s).includes(me)) fail('Chưa tới lượt bạn.');
      if (a.b === 'done') {
        if (!g.res) fail('Bạn chưa chọn ai.');
        return nextStep(g);
      }
      if (g.res) fail('Bạn đã hành động đêm nay rồi.');
      if (STEPS[s].act(g, me, a)) nextStep(g);
      return;
    }
    case 'day': {
      if (g.phase !== 'day' || !P.alive || P.role !== 'reckless' || P.fired || g.silenced === me) fail('Bạn không làm được việc này lúc này.');
      const x = pickN(a, 1, others(g, me))[0];
      P.fired = true;
      P.shown = true;
      const hit = isBiter(g.players[x]);
      const dead = die(g, hit ? [x] : [x, me]);
      g.news = `Xạ thủ liều ${nm(g, me)} rút súng bắn ${label(g, x)}. ` + (hit ? 'Trúng sói, cả làng reo hò!' : 'Bắn nhầm người lành, dân làng nổi giận xử luôn xạ thủ.') + ` Chết: ${deathList(g, dead)}.`;
      g.log.push(`Ngày ${g.night}: xạ thủ ${nm(g, me)} bắn ${label(g, x)}`);
      return afterDeaths(g, dead, 'dayResume');
    }
    case 'vote':
      if (g.phase !== 'vote' || !voters(g).includes(me)) fail('Bạn không bỏ phiếu được lúc này.');
      if (a.i !== -1 && !okTarget((p, i) => i !== me)) fail('Không chọn được người này.');
      g.votes[me] = a.i;
      if (voters(g).every((i) => g.votes[i] !== undefined)) resolveVote(g);
      return;
    case 'shoot': {
      if (g.phase !== 'hunter' || me !== g.hunter) fail('Chưa tới lượt bạn.');
      if (a.i === -1) return afterDeaths(g, [], g.after);
      if (!okTarget((p, i) => i !== me)) fail('Không chọn được người này.');
      const dead = die(g, [t]);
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
export function tick(g) {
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
  if (V.cult && p.role === 'cult') return 'cult';
  return V.knows[i]?.role || null;
}
function markOf(g, me, i) {
  const V = g.players[me], p = g.players[i], m = [];
  if (V && i !== me) {
    if (V.knows[i]?.mark) m.push(V.knows[i].mark);
    if (g.lovers?.includes(me) && g.lovers.includes(i)) m.push('Người yêu');
    if (V.cult && p.cult && p.role !== 'cult') m.push('Tín đồ');
  }
  if (p.mute) m.push('Mất quyền bỏ phiếu');
  if (g.silenced === i && (g.phase === 'day' || g.phase === 'vote')) m.push('Bị yểm bùa câm');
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
  const acting = !!P?.alive && actorsOf(g, s).includes(me);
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
  if (g.phase === 'day' && P?.alive && P.role === 'reckless' && !P.fired && g.silenced !== me) {
    v.dayAsk = { id: 'reckless', title: 'Xạ thủ liều', say: 'Bạn có một phát súng duy nhất. Bắn trúng sói thì tốt; bắn nhầm thì chính bạn cũng chết.', pick: { n: 1, ok: others(g, me) }, info: [], toggles: [], buttons: [{ k: 'ok', label: 'Nổ súng', need: 1 }] };
  }
  if (g.phase === 'vote') {
    v.voted = Object.keys(g.votes).length;
    v.voters = voters(g).length;
    v.myVote = g.votes[me];
    v.canVote = canVote;
  }
  if (g.phase === 'verdict' || end) v.lastVotes = g.lastVotes || [];
  if (g.phase === 'hunter') v.hunter = g.hunter;
  if (end) v.winners = g.winners;
  return v;
}

/* ---------- Visual effects (played by public/fx-werewolf.js) ----------
 * Effects are derived from what an action changed, so the rules above stay untouched.
 * Public events (night, dawn, bear, hang, shot, die, win) carry a shared seq. Secret events (claw, bite,
 * guard, seer, heal, poison, white, water, silence, lovers, cult) are stored per recipient with that
 * player's own counter, so the numbering never hints at what others did at night. */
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
  for (const k of ['white', 'water', 'silence']) if (was(k)) pushFx(g, { k, i: pk[k] }, me);
  if (g.lovers && !b.lovers) for (const i of new Set([me, ...g.lovers])) pushFx(g, { k: 'lovers', i: g.lovers[0], j: g.lovers[1] }, i);
  P.forEach((p, t) => p.cult && !b.cult[t] && [me, t].forEach((i) => pushFx(g, { k: 'cult', i: t }, i)));
  if (was('guard')) pushFx(g, { k: 'guard', i: pk.guard }, me);
  if (was('doctor')) pushFx(g, { k: 'guard', i: pk.doctor }, me);
  if (was('seer')) pushFx(g, { k: 'seer', i: pk.seer, wolf: P[pk.seer].role === 'wolf' }, me);
  for (const [t, k] of Object.entries(P[me]?.knows || {})) if (k?.mark && !b.knows[t]?.mark) pushFx(g, { k: 'seer', i: +t, wolf: k.mark === 'Sói' }, me);
  if (pk.save && !b.picks.save) pushFx(g, { k: 'heal', i: list(pk.wolf)[0] }, me);
  if (was('heal')) pushFx(g, { k: 'heal', i: pk.heal }, me);
  if (was('poison')) pushFx(g, { k: 'poison', i: pk.poison }, me);
  const dead = P.map((p, i) => i).filter((i) => b.alive[i] && !P[i].alive);
  if (b.phase === 'night' && g.phase !== 'night') {
    pushFx(g, { k: 'dawn', dead });
    if (P.some((p, i) => p.alive && p.role === 'bear' && neighbours(g, i).some((j) => isBiter(P[j])))) pushFx(g, { k: 'bear' });
  } else if (dead.length && b.phase === 'vote') pushFx(g, { k: 'hang', i: dead[0] });
  else if (dead.length && b.phase === 'hunter') pushFx(g, { k: 'shot', by: b.hunter, i: dead[0] });
  else if (dead.length) pushFx(g, { k: 'die', dead });
  if (g.phase === 'night' && b.phase !== 'night') pushFx(g, { k: 'night', n: g.night });
  if (g.phase === 'end' && b.phase !== 'end') pushFx(g, { k: 'win', side: g.winner });
}
export function act(g, pid, a, isHost) {
  const me = idxOf(g, pid);
  const b = { phase: g.phase, hunter: g.hunter, alive: g.players.map((p) => p.alive), picks: { ...g.picks }, wolfVotes: { ...g.wolfVotes }, knows: { ...g.players[me]?.knows }, lovers: g.lovers, cult: g.players.map((p) => p.cult) };
  const r = rulesAct(g, pid, a, isHost);
  deriveFx(g, b, me);
  return r;
}
export function view(g, pid) {
  const v = rulesView(g, pid);
  v.fx = (g.fx || []).filter((e) => e.to == null || e.to === v.me).map(({ to, ...e }) => (to == null ? e : { ...e, own: 1 }));
  return v;
}
