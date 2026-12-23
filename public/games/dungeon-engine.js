// Dungeon Mayhem rules: a pure state machine, no clock and no DOM. Every decision in the middle of a card goes
// through G.pending, so the caller only ever sends one action at a time. Brought over from the stand-alone Dungeon
// Mayhem project; log lines became messages (dungeon-log.js) and people are stored as seat numbers.
import { CH, CARD_DEF, MAXHP, HAND0, EMPTY_DRAW, ROAR_DRAW, GHOST_DMG } from '../dungeon-cards.js';
import { LOG } from './dungeon-log.js';

/* ---------------- RNG xác định / deterministic RNG ---------------- */
function nextRand(G) {
  let x = G.rng >>> 0;
  x ^= x << 13; x >>>= 0;
  x ^= x >>> 17;
  x ^= x << 5; x >>>= 0;
  G.rng = x;
  return x / 4294967296;
}
function rndInt(G, n) { return n <= 0 ? 0 : Math.floor(nextRand(G) * n) % n; }
function shuffle(G, a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rndInt(G, i + 1);
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

/* ---------------- nhật ký & sự kiện / log & events ---------------- */
function L(G, k, c, a) {
  G.log.push(LOG[c](a || {}));
  if (G.log.length > 120) G.log.shift();
}
// extra: { by } the seat that did it, { c } the card.
function ev(G, k, i, v, extra) { G.events.push({ k, i, v, ...extra }); }

/* ---------------- sổ ghi theo từng lượt / per-turn ledger ----------------
   Mỗi lượt một dòng: ai chơi, chơi thẻ gì, gây/hồi/dựng khiên bao nhiêu,
   đòn mạnh nhất, và đã nhắm vào những ai. Client dùng để dựng bảng Lịch sử. */
function histOpen(G, p) {
  G.hist.push({ r: G.round, pi: p.i, ghost: !p.alive && p.ghost, c: [], d: 0, h: 0, w: 0, dr: 0, di: 0, b: 0, mx: 0, tg: [] });
  if (G.hist.length > 1) G.hist.shift();
}
function h(G) { return G.hist.length ? G.hist[G.hist.length - 1] : null; }
/** chỉ tính vào sổ khi đúng người đang tới lượt gây ra */
function hMine(G, p) { const r = h(G); return r && p && r.pi === p.i ? r : null; }

/* ---------------- tiện ích / helpers ---------------- */
const byId = (G, id) => G.players.find(p => p.id === id) || null;
const topFrame = G => G.stack[G.stack.length - 1] || null;
export const wardPts = p => p.wards.reduce((s, w) => s + (w.max - w.dmg), 0);
export const effHp = p => p.hp + wardPts(p);
const contenders = G => G.players.filter(p => p.alive);
const foesOf = (G, p) => G.players.filter(q => q.alive && q !== p);

/** mục tiêu hợp lệ / legal targets: alive, not hidden, inside zone of influence */
export function targetable(G, p) {
  let list = foesOf(G, p).filter(q => !q.hidden);
  if (G.opts.zoi) {
    const ring = G.players.filter(q => q.alive);
    if (ring.length > 2) {
      const k = ring.indexOf(p);
      if (k >= 0) {
        const Lft = ring[(k - 1 + ring.length) % ring.length];
        const Rgt = ring[(k + 1) % ring.length];
        list = list.filter(q => q === Lft || q === Rgt);
      }
    }
  }
  return list;
}

function mkDeck(G, p) {
  const out = [];
  CH[p.cid].deck.forEach(def => {
    if (G.opts.ban.includes(p.cid + "/" + def.id)) return;
    for (let i = 0; i < def.n; i++) out.push({ uid: G.uid++, id: def.id, cid: p.cid, owner: p.i });
  });
  return shuffle(G, out);
}
export const defOf = (c) => CARD_DEF[c.cid][c.id];
const fxOf = c => defOf(c).fx;
const nameOf = c => defOf(c).name;

/* ---------------- thao tác cơ bản / primitives ---------------- */
function draw(G, p, n) {
  let got = 0;
  for (let i = 0; i < n; i++) {
    if (!p.deck.length) {
      if (!p.disc.length) break;
      p.deck = shuffle(G, p.disc.splice(0));
      L(G, "draw", "reshuffle", { p: p.name });
    }
    p.hand.push(p.deck.pop());
    got++;
  }
  if (got) {
    ev(G, "draw", p.i, got);
    const rec = hMine(G, p);
    if (rec) rec.dr += got;
  }
  return got;
}

function toDiscard(G, card) {
  if (card.ephemeral) return;                 // bản sao ảo thì tan / ghost copies vanish
  const owner = G.players[card.owner];
  if (owner) owner.disc.push(card);
}

function forceDiscard(G, t, n) {
  let done = 0;
  for (let k = 0; k < n && t.hand.length; k++) {
    toDiscard(G, t.hand.splice(rndInt(G, t.hand.length), 1)[0]);
    done++;
  }
  if (done) {
    ev(G, "discard", t.i, done);
    L(G, "draw", "discarded", { p: t.name, n: done });
    const rec = h(G);
    if (rec && rec.pi !== t.i) rec.di += done;
  }
  return done;
}

function destroyWard(G, t, idx, src) {
  const w = t.wards.splice(idx, 1)[0];
  if (!w) return;
  if (src && src !== t) {
    src.stWards++;
    const rec = hMine(G, src);
    if (rec) rec.b++;
  }
  L(G, "ward", "wardLost", { p: t.name, card: nameOf(w.card) });
  ev(G, "break", t.i, 1, { c: slim(w.card) });
  toDiscard(G, w.card);
  const ob = fxOf(w.card).onBreak;
  if (ob && ob.dmg && src && src !== t && src.alive) {
    L(G, "dmg", "wardRetal", { card: nameOf(w.card), p: src.name, v: ob.dmg });
    dealDamage(G, src, ob.dmg, null);         // src=null: không nổ chuỗi / no chains
  }
}

/** sát thương: Thẻ Phòng Thủ cũ nhất trước, tràn sang máu sau */
function dealDamage(G, t, amount, src) {
  if (!t.alive || amount <= 0) return 0;
  const fr = topFrame(G);
  G.lastHit = {
    by: src ? src.i : null, t: t.i, v: amount,
    cid: fr ? fr.card.cid : null, id: fr ? fr.card.id : null,
    hpBefore: t.hp, wardBefore: wardPts(t)
  };
  let left = amount, dealt = 0, guard = 0;
  while (left > 0 && t.wards.length && guard++ < 60) {
    const w = t.wards[0];
    const room = Math.max(0, w.max - w.dmg);
    const take = Math.min(room, left);
    w.dmg += take; left -= take; dealt += take;
    if (w.dmg >= w.max) destroyWard(G, t, 0, src);
  }
  if (left > 0) {
    const real = Math.min(left, t.hp);
    t.hp -= real; dealt += real;
    ev(G, "dmg", t.i, left, { by: src ? src.i : null });
  } else if (dealt > 0) {
    ev(G, "block", t.i, dealt, { by: src ? src.i : null });
  }
  if (src) {
    src.stDmg += dealt;
    if (dealt > src.stMax) {
      src.stMax = dealt;
      src.stMaxId = fr ? fr.card.id : null;
      src.stMaxCid = fr ? fr.card.cid : null;
    }
    const rec = hMine(G, src);
    if (rec) {
      rec.d += dealt;
      if (dealt > rec.mx) rec.mx = dealt;
      if (!rec.tg.includes(t.i)) rec.tg.push(t.i);
    }
  }
  t.stTaken += dealt;
  G.lastHit.dealt = dealt;
  return dealt;
}

function ghostHit(G, t) {
  if (!t.alive) return 0;
  if (t.wards.length) return dealDamage(G, t, GHOST_DMG, null);
  if (t.hp <= 1) { L(G, "ward", "ghostSpare", { p: t.name }); return 0; }
  t.hp -= GHOST_DMG;
  ev(G, "dmg", t.i, GHOST_DMG, { by: G.cur });
  return GHOST_DMG;
}

function healUp(G, p, n) {
  const bonus = p.form === "bear" ? 1 : 0;
  const want = n + (n > 0 ? bonus : 0);
  const before = p.hp;
  p.hp = Math.min(MAXHP, p.hp + want);
  const got = p.hp - before;
  if (got > 0) {
    ev(G, "heal", p.i, got);
    p.stHeal += got;
    const rec = hMine(G, p);
    if (rec) rec.h += got;
  }
  return got;
}

function reap(G) {
  G.players.forEach(p => {
    if (p.alive && p.hp <= 0) {
      p.alive = false;
      p.hidden = false;
      ev(G, "die", p.i, 0);
      while (p.wards.length) destroyWard(G, p, 0, null);
      p.hand.splice(0).forEach(c => toDiscard(G, c));
      const h = G.lastHit;
      G._justDied.push({
        p: p.i,
        by: h && h.t === p.i ? h.by : null,
        v: h && h.t === p.i ? h.v : null,
        card: h && h.t === p.i && h.cid ? { cid: h.cid, id: h.id } : null
      });
      if (G.opts.ghosts) { p.ghost = true; L(G, "dead", "deadGhost", { p: p.name }); }
      else L(G, "dead", "dead", { p: p.name, char: CH[p.cid].name });
    }
  });
}

/** trận dừng giữa lúc xử lý thẻ: đưa thẻ đang dở về chồng bỏ */
function flushStack(G) {
  while (G.stack.length) {
    const fr = G.stack.pop();
    const card = fr.card;
    const owner = G.players[card.owner];
    if (!owner) continue;
    const placed = G.players.some(q => q.wards.some(w => w.card === card) || q.formCard === card);
    const filed = owner.disc.includes(card) || owner.deck.includes(card) || owner.hand.includes(card);
    if (!placed && !filed) toDiscard(G, card);
  }
}

function checkOver(G) {
  const live = contenders(G);
  if (live.length <= 1) {
    G.over = true;
    G.winner = live.length ? live[0].id : null;
    G.drawGame = live.length === 0;
    G.pending = null;
    sealFinal(G, "kill");
    flushStack(G);
    if (live.length) L(G, "turn", "lastStanding", { p: live[0].name });
    else L(G, "turn", "allDead");
    return true;
  }
  return false;
}

/* ---------------- hỏi lựa chọn / asking for a choice ---------------- */
const WAIT = Symbol("wait");
function ask(G, fr, key, chooser, kind, options, msg, extra) {
  if (Object.prototype.hasOwnProperty.call(fr.ans, key)) return fr.ans[key];
  if (!options.length) { fr.ans[key] = null; return null; }
  // chỉ có 1 lựa chọn thì chốt luôn — TRỪ loại "card": người chơi phải được
  // nhìn thấy thẻ mình đang lấy, dù chỉ còn đúng một thẻ để lấy.
  if (options.length === 1 && kind !== "card") { fr.ans[key] = options[0]; return options[0]; }
  G.pending = { pid: chooser.id, pi: chooser.i, kind, options, msg, key, ...(extra || {}) };
  return undefined;
}

/* ---------------- các bước xử lý một thẻ / card resolution steps ---------------- */
function stepsFor(fx) {
  const s = [];
  if (fx.bolt) s.push("bolt");
  if (fx.draw) s.push("draw");
  if (fx.ward) s.push("ward");
  if (fx.copyWard) s.push("copyWard");
  if (fx.heal) s.push("heal");
  if (fx.hide) s.push("hide");
  if (fx.echoNext) s.push("echoNext");
  if (fx.dmg) s.push("dmg");
  if (fx.dmgEach) s.push("dmgEach");
  if (fx.dmgAll) s.push("dmgAll");
  if (fx.dmgBare) s.push("dmgBare");
  if (fx.buffDmg) s.push("buffDmg");
  if (fx.charm) s.push("charm");
  if (fx.mna) s.push("mna");
  if (fx.compliment) s.push("compliment");
  if (fx.discard) s.push("discard");
  if (fx.discardEach) s.push("discardEach");
  if (fx.stealHand) s.push("stealHand");
  if (fx.eatWard) s.push("eatWard");
  if (fx.killWard) s.push("killWard");
  if (fx.killWardAll) s.push("killWardAll");
  if (fx.stealWard) s.push("stealWard");
  if (fx.swapHp) s.push("swapHp");
  if (fx.recall) s.push("recall");
  if (fx.roar) s.push("roar");
  if (fx.mindPlay) s.push("mindPlay");
  if (fx.pick) s.push("pick");
  if (fx.pickHand) s.push("pickHand");
  if (fx.byForm) s.push("byForm");
  // Hình Dạng chốt sau cùng: 2 tim của Bear Form / 2 kiếm của Wolf Form
  // là hiệu ứng của chính thẻ, không được ăn thêm phần cộng của Hình Dạng.
  if (fx.form) s.push("form");
  s.push("cleanup");
  return s;
}

function allWards(G, exclude) {
  const out = [];
  G.players.forEach(p => {
    if (!p.alive) return;
    if (exclude && p === exclude) return;
    p.wards.forEach((w, wi) => out.push({ key: p.i + ":" + wi, p, w, wi }));
  });
  return out;
}
const wardKeys = list => list.map(x => x.key);
const findWard = (G, key) => {
  const [pi, wi] = String(key).split(":").map(Number);
  const p = G.players[pi];
  if (!p || !p.wards[wi]) return null;
  return { p, wi, w: p.wards[wi] };
};

/** chốt thông tin kết thúc ván / freeze the end-of-match summary */
function sealFinal(G, how) {
  if (G.final) return;
  const lp = G.lastPlayed;
  G.final = {
    how,                                   // 'kill' | 'time' | 'stall'
    rounds: G.round,
    card: lp ? { cid: lp.cid, id: lp.id } : null,
    by: lp ? lp.by : null,
    hit: G.lastHit || null,
    fallen: (G._justDied || []).slice()
  };
}

function pushFrame(G, by, card, free, depth) {
  by.stCards++;
  ev(G, "play", by.i, 0, { c: slim(card) });
  const rec = hMine(G, by);
  if (rec) rec.c.push({ i: card.id, c: card.cid });
  G.stack.push({
    by: by.i, card, free: !!free, depth: depth || 0,
    steps: stepsFor(fxOf(card)), i: 0, ans: {}, dealt: 0
  });
}

function run(G) {
  let guard = 0;
  while (G.stack.length && !G.pending && !G.over && guard++ < 4000) {
    const fr = topFrame(G);
    // người đánh đã gục giữa chừng (khiên nổ ngược): phần còn lại của lá không xảy ra, chỉ dọn thẻ
    // struck down by their own card: nothing more of it happens, it is only put away (cleanup is the last step)
    if (!G.players[fr.by].alive) fr.i = Math.max(fr.i, fr.steps.length - 1);
    const done = runStep(G, fr);
    if (done === WAIT) return;
    reap(G);
    if (checkOver(G)) return;
    if (fr.i >= fr.steps.length && topFrame(G) === fr) G.stack.pop();
  }
  if (!G.stack.length && !G.pending && !G.over) postPlay(G);
}

function runStep(G, fr) {
  const p = G.players[fr.by];
  const card = fr.card;
  const fx = fxOf(card);
  const cname = nameOf(card);
  const k = fr.steps[fr.i];
  const key = fr.i + ":" + k;

  switch (k) {
    case "bolt":
      p.plays += fx.bolt;
      fr.i++; return true;

    case "form": {
      if (p.formCard) toDiscard(G, p.formCard);
      p.form = fx.form;
      p.formCard = card;            // nằm ở khu Hình Dạng, không thể bị đánh như khiên
      L(G, "ward", "form", { p: p.name, card: cname });
      fr.i++; return true;
    }
    case "draw": {
      const g = draw(G, p, fx.draw);
      if (g) L(G, "draw", "drew", { p: p.name, n: g });
      fr.i++; return true;
    }
    case "ward": {
      p.wards.push({ card, max: fx.ward, dmg: 0 });
      { const rec = hMine(G, p); if (rec) rec.w += fx.ward; }
      L(G, "ward", "wardSet", { p: p.name, card: cname, v: fx.ward });
      ev(G, "ward", p.i, fx.ward);
      fr.i++; return true;
    }
    case "copyWard": {
      const list = allWards(G, p);
      if (!list.length) { L(G, "ward", "noEnemyWard"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "ward", wardKeys(list), { c: "askWardCopy", a: { card: cname } });
      if (v === undefined) return WAIT;
      const hit = findWard(G, v);
      if (hit) {
        const copy = { uid: G.uid++, id: hit.w.card.id, cid: hit.w.card.cid, owner: p.i, ephemeral: true };
        p.wards.push({ card: copy, max: hit.w.max, dmg: 0 });
        L(G, "ward", "wardCopy", { p: p.name, card: nameOf(hit.w.card), v: hit.w.max });
        ev(G, "ward", p.i, hit.w.max);
      }
      fr.i++; return true;
    }
    case "heal": {
      const h = healUp(G, p, fx.heal);
      if (h) L(G, "heal", "healed", { p: p.name, n: h });
      fr.i++; return true;
    }
    case "hide":
      p.hidden = true;
      L(G, "ward", "hidden", { p: p.name });
      fr.i++; return true;

    case "echoNext":
      p.echo = true;
      L(G, "ward", "echo", { p: p.name });
      fr.i++; return true;

    case "dmg": {
      const bonus = (p.form === "wolf" ? 1 : 0) + (p.buff || 0);
      const amt = fx.dmg + bonus;
      if (p.echo) {
        // giữ cờ tới hết lượt: mọi thẻ tấn công trong lượt đều quét cả bàn
        L(G, "dmg", "dmgEach", { p: p.name, card: cname, v: amt });
        foesOf(G, p).forEach(t => { fr.dealt += dealDamage(G, t, amt, p); });
        if (fx.healHit) { const h = healUp(G, p, fr.dealt); if (h) L(G, "heal", "healed", { p: p.name, n: h }); }
        fr.i++; return true;
      }
      const cands = targetable(G, p);
      if (!cands.length) { L(G, "dmg", "noTarget", { p: p.name }); fr.i++; return true; }
      // Charm Ray: nếu có người đang giữ bùa thì CHÍNH HỌ chọn mục tiêu cho đòn này
      const charmer = G.players.find(q => q.alive && q.charm && q !== p) || null;
      const chooser = charmer || p;
      const msg = charmer
        ? { c: "askCharmTarget", a: { card: cname, v: amt, p: p.name } }
        : { c: "askTarget", a: { card: cname, v: amt } };
      const v = ask(G, fr, key, chooser, "player", cands.map(c => c.i), msg);
      if (v === undefined) return WAIT;
      const t = G.players[v];
      L(G, "dmg", "dmgOne", { p: p.name, card: cname, v: amt, t: t.name });
      fr.dealt += dealDamage(G, t, amt, p);
      if (fx.healHit) { const h = healUp(G, p, fr.dealt); if (h) L(G, "heal", "healed", { p: p.name, n: h }); }
      fr.i++; return true;
    }
    case "dmgEach": {
      const each = fx.dmgEach + (p.buff || 0);
      L(G, "dmg", "dmgEach", { p: p.name, card: cname, v: each });
      foesOf(G, p).forEach(t => { fr.dealt += dealDamage(G, t, each, p); });
      if (fx.healHit) { const h = healUp(G, p, fr.dealt); if (h) L(G, "heal", "healed", { p: p.name, n: h }); }
      fr.i++; return true;
    }
    case "dmgAll": {
      const all = fx.dmgAll + (p.buff || 0);
      L(G, "dmg", "dmgAll", { card: cname, v: all, p: p.name });
      contenders(G).slice().forEach(t => dealDamage(G, t, all, p));
      fr.i++; return true;
    }
    case "buffDmg": {
      p.buff = (p.buff || 0) + fx.buffDmg;
      L(G, "ward", "buffOn", { p: p.name, v: fx.buffDmg });
      fr.i++; return true;
    }
    /* Murders & Acquisitions — Lord Cinderpuff
       "Each player must attack, heal, or draw. Start with you and go right.
        You repeat all choices."
       Đi vòng bàn bắt đầu từ người chơi thẻ: mỗi người tự chọn 1 trong 3 và
       làm ngay, rồi Cinderpuff lặp lại đúng lựa chọn đó — kể cả lựa chọn của
       chính mình. Mỗi lựa chọn là 1 đơn vị: 1 sát thương / 1 máu / 1 thẻ. */
    case "mna": {
      if (!fr.ans[key + "#list"]) {
        const n = G.players.length;
        const order = [];
        for (let k = 0; k < n; k++) {
          const q = G.players[(p.i + k) % n];
          if (q.alive) order.push(q.i);
        }
        fr.ans[key + "#list"] = order;
      }
      const list = fr.ans[key + "#list"];
      let ci = fr.ans[key + "#cur"] || 0;

      while (ci < list.length) {
        const who = G.players[list[ci]];
        if (!who || !who.alive) { ci++; fr.ans[key + "#cur"] = ci; continue; }

        const pick = ask(G, fr, key + ":c" + ci, who, "choice", ["attack", "heal", "draw"],
          { c: "askMna", a: { p: p.name, card: cname } }, { of: who.i });
        if (pick === undefined) return WAIT;

        // 1) người đó thực hiện lựa chọn của mình
        if (pick === "attack") {
          const cands = targetable(G, who);
          if (cands.length) {
            const tv = ask(G, fr, key + ":t" + ci, who, "player", cands.map(c => c.i),
              { c: "askMnaTarget", a: { card: cname } });
            if (tv === undefined) return WAIT;
            const t = G.players[tv];
            L(G, "dmg", "mnaAttack", { p: who.name, t: t.name, v: 1 });
            dealDamage(G, t, 1, who);
          } else L(G, "dmg", "noTarget", { p: who.name });
        } else if (pick === "heal") {
          const g2 = healUp(G, who, 1);
          L(G, "heal", "mnaHeal", { p: who.name, n: g2 });
        } else {
          const g2 = draw(G, who, 1);
          L(G, "draw", "mnaDraw", { p: who.name, n: g2 });
        }

        // 2) Cinderpuff lặp lại đúng lựa chọn đó
        if (p.alive) {
          if (pick === "attack") {
            const cands2 = targetable(G, p);
            if (cands2.length) {
              const rv = ask(G, fr, key + ":r" + ci, p, "player", cands2.map(c => c.i),
                { c: "askMnaRepeat", a: { card: cname } });
              if (rv === undefined) return WAIT;
              const t2 = G.players[rv];
              L(G, "dmg", "mnaEcho", { p: p.name, who: who.name, t: t2.name, v: 1 });
              dealDamage(G, t2, 1, p);
            }
          } else if (pick === "heal") {
            const g3 = healUp(G, p, 1);
            L(G, "heal", "mnaEchoHeal", { p: p.name, who: who.name, n: g3 });
          } else {
            const g3 = draw(G, p, 1);
            L(G, "draw", "mnaEchoDraw", { p: p.name, who: who.name, n: g3 });
          }
        }

        ci++; fr.ans[key + "#cur"] = ci;
      }
      fr.i++; return true;
    }
    case "charm": {
      p.charm = true;
      L(G, "ward", "charmOn", { p: p.name });
      fr.i++; return true;
    }
    case "dmgBare": {
      const bare = foesOf(G, p).filter(t => !t.wards.length);
      L(G, "dmg", "dmgBare", { p: p.name, card: cname, v: fx.dmgBare, n: bare.length });
      bare.forEach(t => { fr.dealt += dealDamage(G, t, fx.dmgBare, p); });
      fr.i++; return true;
    }
    case "compliment": {
      if (!fr.ans[key + "#list"]) fr.ans[key + "#list"] = foesOf(G, p).map(t => t.i);
      const list = fr.ans[key + "#list"];
      let ci = fr.ans[key + "#cur"] || 0;
      while (ci < list.length) {
        const t = G.players[list[ci]];
        if (!t || !t.alive) { ci++; fr.ans[key + "#cur"] = ci; continue; }
        const v = ask(G, fr, key + ":" + ci, t, "choice", ["compliment", "suffer"],
          { c: "askCompliment", a: { p: p.name, card: cname } }, { of: t.i });
        if (v === undefined) return WAIT;
        if (v === "compliment" && t.hand.length) {
          forceDiscard(G, t, 1);
          L(G, "ward", "complimentYes", { p: t.name });
        } else {
          L(G, "dmg", "complimentNo", { p: t.name, v: 2 });
          dealDamage(G, t, 2, p);
        }
        ci++; fr.ans[key + "#cur"] = ci;
      }
      fr.i++; return true;
    }
    case "discard": {
      const cands = targetable(G, p).filter(t => t.hand.length);
      if (!cands.length) { L(G, "draw", "noHands"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "player", cands.map(c => c.i), { c: "askDiscard", a: { card: cname, n: fx.discard } });
      if (v === undefined) return WAIT;
      forceDiscard(G, G.players[v], fx.discard);
      fr.i++; return true;
    }
    case "discardEach": {
      let total = 0;
      foesOf(G, p).forEach(t => { total += forceDiscard(G, t, fx.discardEach); });
      if (total) L(G, "draw", "discardEach", { card: cname, n: fx.discardEach, total });
      else L(G, "draw", "discardEachNone", { card: cname });
      fr.i++; return true;
    }
    case "stealHand": {
      const cands = targetable(G, p).filter(t => t.hand.length);
      if (!cands.length) { L(G, "draw", "noHands"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "player", cands.map(c => c.i), { c: "askStealHand", a: { card: cname } });
      if (v === undefined) return WAIT;
      const t = G.players[v];
      const c = t.hand.splice(rndInt(G, t.hand.length), 1)[0];
      if (c) {
        p.hand.push(c);
        ev(G, "discard", t.i, 1);
        ev(G, "draw", p.i, 1);
        L(G, "draw", "stealHand", { p: p.name, t: t.name });
      }
      fr.i++; return true;
    }
    case "eatWard": {
      const list = allWards(G, p);
      if (!list.length) { L(G, "ward", "noEnemyWard"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "ward", wardKeys(list), { c: "askWardEat", a: { card: cname } });
      if (v === undefined) return WAIT;
      const hit = findWard(G, v);
      if (hit) {
        const gain = hit.w.max - hit.w.dmg;
        L(G, "ward", "eatWard", { p: p.name, card: nameOf(hit.w.card), t: hit.p.name });
        destroyWard(G, hit.p, hit.wi, p);
        const h = healUp(G, p, gain);
        if (h) L(G, "heal", "healed", { p: p.name, n: h });
      }
      fr.i++; return true;
    }
    case "killWard": {
      const list = allWards(G, null);
      if (!list.length) { L(G, "ward", "noWard"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "ward", wardKeys(list), { c: "askWardKill", a: { card: cname } });
      if (v === undefined) return WAIT;
      const hit = findWard(G, v);
      if (hit) {
        L(G, "ward", "killWard", { p: p.name, t: hit.p.name });
        destroyWard(G, hit.p, hit.wi, p);
      }
      fr.i++; return true;
    }
    case "killWardAll": {
      const had = allWards(G, null).length;
      G.players.forEach(t => { while (t.wards.length) destroyWard(G, t, 0, p); });
      if (had) L(G, "ward", "killAll", { card: cname, n: had });
      else L(G, "ward", "killAllNone", { card: cname });
      fr.i++; return true;
    }
    case "stealWard": {
      const list = allWards(G, p).filter(x => !x.p.hidden);
      if (!list.length) { L(G, "ward", "noEnemyWard"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "ward", wardKeys(list), { c: "askWardSteal", a: { card: cname } });
      if (v === undefined) return WAIT;
      const hit = findWard(G, v);
      if (hit) {
        const w = hit.p.wards.splice(hit.wi, 1)[0];
        p.wards.push(w);
        L(G, "ward", "stealWard", { p: p.name, card: nameOf(w.card), t: hit.p.name });
        ev(G, "ward", p.i, w.max - w.dmg);
      }
      fr.i++; return true;
    }
    case "swapHp": {
      const cands = targetable(G, p);
      if (!cands.length) { L(G, "heal", "noTargetSwap"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "player", cands.map(c => c.i), { c: "askSwap", a: { card: cname } });
      if (v === undefined) return WAIT;
      const t = G.players[v];
      const a = p.hp, b = t.hp;
      p.hp = b; t.hp = a;
      L(G, "heal", "swapHp", { p: p.name, t: t.name, a, b });
      ev(G, b > a ? "heal" : "dmg", p.i, Math.abs(b - a));
      ev(G, a > b ? "heal" : "dmg", t.i, Math.abs(b - a));
      fr.i++; return true;
    }
    case "recall": {
      if (!p.disc.length) { L(G, "draw", "discEmpty", { p: p.name }); fr.i++; return true; }
      const v = ask(G, fr, key, p, "card", p.disc.map(c => c.uid), { c: "askRecall", a: { card: cname } },
        { reveal: p.disc.slice().reverse().map(slim) });
      if (v === undefined) return WAIT;
      const idx = p.disc.findIndex(c => c.uid === v);
      if (idx >= 0) {
        const c = p.disc.splice(idx, 1)[0];
        p.hand.push(c);
        ev(G, "draw", p.i, 1);
        L(G, "draw", "recall", { p: p.name, card: nameOf(c) });
      }
      fr.i++; return true;
    }
    case "roar": {
      L(G, "draw", "roar", { card: cname, n: ROAR_DRAW });
      contenders(G).forEach(t => {
        const n = t.hand.length;
        t.hand.splice(0).forEach(c => toDiscard(G, c));
        if (n) { ev(G, "discard", t.i, n); L(G, "draw", "discarded", { p: t.name, n }); }
      });
      contenders(G).forEach(t => { draw(G, t, ROAR_DRAW); });
      fr.i++; return true;
    }
    case "mindPlay": {
      const cands = targetable(G, p).filter(t => t.hand.length);
      if (!cands.length || fr.depth >= 3) { L(G, "draw", "noHands"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "player", cands.map(c => c.i), { c: "askMind", a: { card: cname } });
      if (v === undefined) return WAIT;
      const t = G.players[v];
      if (!t.hand.length) { fr.i++; return true; }
      const v2 = ask(G, fr, key + ":card", p, "card", t.hand.map(c => c.uid),
        { c: "askMindCard", a: { t: t.name } }, { reveal: t.hand.map(slim) });
      if (v2 === undefined) return WAIT;
      const ci = t.hand.findIndex(c => c.uid === v2);
      fr.i++;
      if (ci >= 0) {
        const c = t.hand.splice(ci, 1)[0];
        L(G, "draw", "mindPlay", { p: p.name, card: nameOf(c), t: t.name });
        G.lastPlayed = { uid: c.uid, id: c.id, cid: c.cid, by: p.i };
        pushFrame(G, p, c, true, fr.depth + 1);
      }
      return true;
    }
    case "pick": {
      const cands = targetable(G, p).filter(t => t.deck.length || t.disc.length);
      if (!cands.length || fr.depth >= 3) { L(G, "draw", "nothingToPick"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "player", cands.map(c => c.i), { c: "askPick", a: { card: cname } });
      if (v === undefined) return WAIT;
      const t = G.players[v];
      if (!t.deck.length && t.disc.length) t.deck = shuffle(G, t.disc.splice(0));
      const stolen = t.deck.pop();
      fr.i++;
      if (stolen) {
        L(G, "draw", "pick", { p: p.name, card: nameOf(stolen), t: t.name });
        G.lastPlayed = { uid: stolen.uid, id: stolen.id, cid: stolen.cid, by: p.i };
        pushFrame(G, p, stolen, true, fr.depth + 1);
      }
      return true;
    }
    case "pickHand": {
      const cands = targetable(G, p).filter(x => x.deck.length || x.disc.length);
      if (!cands.length) { L(G, "draw", "nothingToPick"); fr.i++; return true; }
      const v = ask(G, fr, key, p, "player", cands.map(c => c.i), { c: "askScout", a: { card: cname } });
      if (v === undefined) return WAIT;
      const t = G.players[v];
      if (!t.deck.length && t.disc.length) t.deck = shuffle(G, t.disc.splice(0));
      const c = t.deck.pop();
      if (c) {
        p.hand.push(c);
        ev(G, "draw", p.i, 1);
        L(G, "draw", "scout", { p: p.name, card: nameOf(c), t: t.name });
      }
      fr.i++; return true;
    }
    case "byForm": {
      const set = fx.byForm[p.form || "none"] || fx.byForm.none || {};
      if (!fr.ans[key + "#pre"]) {
        fr.ans[key + "#pre"] = 1;
        if (set.bolt) p.plays += set.bolt;
        if (set.draw) { const g = draw(G, p, set.draw); if (g) L(G, "draw", "drew", { p: p.name, n: g }); }
        if (set.heal) { const h = healUp(G, p, set.heal); if (h) L(G, "heal", "healed", { p: p.name, n: h }); }
      }
      if (set.dmg) {
        // đòn đơn mục tiêu nên vẫn ăn phần cộng của Hình Dạng Sói
        const amt = set.dmg + (p.form === "wolf" ? 1 : 0) + (p.buff || 0);
        const cands = targetable(G, p);
        if (!cands.length) { L(G, "dmg", "noTarget", { p: p.name }); fr.i++; return true; }
        const v = ask(G, fr, key, p, "player", cands.map(c => c.i), { c: "askTarget", a: { card: cname, v: amt } });
        if (v === undefined) return WAIT;
        const t = G.players[v];
        L(G, "dmg", "dmgOne", { p: p.name, card: cname, v: amt, t: t.name });
        fr.dealt += dealDamage(G, t, amt, p);
      }
      fr.i++; return true;
    }
    case "cleanup":
      if (!fx.ward && !(fx.form && p.formCard === card)) toDiscard(G, card);
      fr.i++; return true;

    default:
      fr.i++; return true;
  }
}

/* ---------------- điều khiển lượt / turn control ---------------- */
function postPlay(G) {
  const p = G.players[G.cur];
  if (p.alive && p.hand.length === 0) {
    const g = draw(G, p, EMPTY_DRAW);
    if (g) L(G, "draw", "emptyHand", { p: p.name, n: g });
  }
  if (G.over) return;
  if (!p.alive || p.played >= p.plays || p.hand.length === 0) advance(G);
}

function timeUp(G) {
  // Health and shields together decide; level on that, whoever has more health.
  const live = contenders(G).slice().sort((a, b) => (effHp(b) - effHp(a)) || (b.hp - a.hp) || (a.i - b.i));
  G.over = true;
  G.pending = null;
  sealFinal(G, "time");
  flushStack(G);
  if (!live.length) { G.winner = null; G.drawGame = true; return; }
  const tie = live.length > 1 && live[1].hp === live[0].hp && effHp(live[1]) === effHp(live[0]);
  G.winner = tie ? null : live[0].id;
  G.drawGame = tie;
  if (tie) L(G, "turn", "timeTie", { n: G.opts.maxRounds });
  else L(G, "turn", "timeWin", { n: G.opts.maxRounds, p: live[0].name, hp: live[0].hp, w: wardPts(live[0]) });
}

function advance(G) {
  if (G.over) return;
  const n = G.players.length;
  let k = G.cur, guard = 0;
  do {
    k = (k + 1) % n;
    if (k === (G.first || 0)) G.round++; // everybody has had as many turns
    guard++;
  } while (guard <= n * 2 && !(G.players[k].alive || G.players[k].ghost));
  if (G.round > G.opts.maxRounds) {
    G.round = G.opts.maxRounds;
    timeUp(G);
    return;
  }
  G.cur = k;
  beginTurn(G);
}

function beginTurn(G) {
  const p = G.players[G.cur];
  p.hidden = false; p.echo = false; p.buff = 0; p.charm = false; p.plays = 1; p.played = 0;

  if (!p.alive && p.ghost) {
    const cands = contenders(G).map(t => t.i);
    if (!cands.length) { advance(G); return; }
    histOpen(G, p);
    L(G, "turn", "turnGhost", { n: G.round, p: p.name });
    G.pending = {
      pid: p.id, pi: p.i, kind: "player", options: cands, ghost: true,
      msg: { c: "askGhost", a: { v: GHOST_DMG } }
    };
    return;
  }

  histOpen(G, p);
  ev(G, "turn", p.i, G.round);
  L(G, "turn", "turn", { n: G.round, p: p.name, hero: CH[p.cid].name });
  const g = draw(G, p, 1);
  if (!g && !p.hand.length) {
    L(G, "turn", "skip", { p: p.name });
    G._skips = (G._skips || 0) + 1;
    if (G._skips > G.players.length + 1) {
      const live = contenders(G).slice().sort((a, b) => b.hp - a.hp || a.i - b.i);
      G.over = true;
      G.winner = live.length ? live[0].id : null;
      G.drawGame = live.length > 1 && live[0].hp === live[1].hp;
      sealFinal(G, "stall");
      if (G.drawGame || !live.length) L(G, "turn", "stallTie");
      else L(G, "turn", "stallWin", { p: live[0].name });
      return;
    }
    advance(G);
    return;
  }
  G._skips = 0;
}

function resolveGhost(G, targetIdx) {
  const p = G.players[G.cur];
  const t = G.players[targetIdx];
  if (t) {
    L(G, "dmg", "ghostHit", { p: p.name, v: GHOST_DMG, t: t.name });
    ghostHit(G, t);
  }
  reap(G);
  if (checkOver(G)) return;
  advance(G);
}

/** người chơi bỏ trận: gục tại chỗ. Chỉ gọi khi không có lựa chọn nào đang chờ. */
export function drop(G, pid) {
  const p = byId(G, pid);
  if (G.over || G.pending || !p) return;
  if (!p.alive) { p.ghost = false; return; }
  G._justDied = [];
  G.lastHit = null;
  p.hp = 0;
  const { ghosts } = G.opts;
  G.opts.ghosts = false; // whoever leaves does not come back to haunt the table
  reap(G);
  G.opts.ghosts = ghosts;
  if (!checkOver(G) && G.cur === p.i) advance(G);
}

/* ---------------- API hành động / action API ---------------- */
export function act(G, pid, a) {
  if (G.over) return { ok: false, msg: "over" };
  if (a.t === "choose") return doChoose(G, pid, a.v);

  const p = byId(G, pid);
  if (!p) return { ok: false, msg: "noPlayer" };
  if (G.pending) return { ok: false, msg: "waitingChoice" };
  if (G.players[G.cur] !== p) return { ok: false, msg: "notYourTurn" };
  if (!p.alive) return { ok: false, msg: "youAreOut" };

  if (a.t === "play") {
    if (p.played >= p.plays) return { ok: false, msg: "noPlaysLeft" };
    const ci = p.hand.findIndex(c => c.uid === a.uid);
    if (ci < 0) return { ok: false, msg: "notInHand" };
    const card = p.hand.splice(ci, 1)[0];
    G._justDied = [];
    p.played++;
    G.lastPlayed = { uid: card.uid, id: card.id, cid: card.cid, by: p.i };
    pushFrame(G, p, card, false, 0);
    run(G);
    return { ok: true };
  }

  if (a.t === "end") {
    if (p.played === 0 && p.hand.length > 0) return { ok: false, msg: "mustPlayOne" };
    advance(G);
    return { ok: true };
  }
  return { ok: false, msg: "badAction" };
}

function doChoose(G, pid, v) {
  const q = G.pending;
  if (!q) return { ok: false, msg: "noChoice" };
  if (q.pid !== pid) return { ok: false, msg: "notYourChoice" };
  if (!q.options.some(o => o === v)) return { ok: false, msg: "badChoice" };
  G._justDied = [];
  if (q.ghost) { G.pending = null; resolveGhost(G, v); return { ok: true }; }
  const fr = topFrame(G);
  G.pending = null;
  if (!fr) { run(G); return { ok: true }; }
  fr.ans[q.key] = v;
  run(G);
  return { ok: true };
}

/* ---------------- BOT ---------------- */
export function whoActs(G) {
  if (G.over) return null;
  if (G.pending) return byId(G, G.pending.pid);
  return G.players[G.cur] || null;
}

/** force=true: chơi hộ một người thật đang mất kết nối */
export function botMove(G, force) {
  const actor = whoActs(G);
  if (!actor || (!actor.bot && !force)) return null;
  const lvl = actor.lvl || 2;
  const jitter = lvl === 1 ? 16 : lvl === 2 ? 5 : 0;

  if (G.pending) {
    const q = G.pending;
    if (q.kind === "player") {
      if (q.ghost) return { t: "choose", v: pickWeakest(G, q.options) };
      return { t: "choose", v: pickTarget(G, actor, q.options, lvl) };
    }
    if (q.kind === "ward") {
      let best = q.options[0], bs = -1e9;
      q.options.forEach(kk => {
        const h = findWard(G, kk);
        if (!h) return;
        let s = (h.w.max - h.w.dmg) * 4;
        if (h.p === actor) s -= 100;
        if (s > bs) { bs = s; best = kk; }
      });
      return { t: "choose", v: best };
    }
    if (q.kind === "card") {
      let best = q.options[0], bs = -1e9;
      (q.reveal || []).forEach(c => {
        // Two cards that fetch each other back could go round for ever: anything else is worth more.
        const def = CARD_DEF[c.cid][c.id];
        const s = scoreDef(G, actor, def) + rndInt(G, jitter + 1) - (def.fx.recall ? 1000 : 0);
        if (s > bs) { bs = s; best = c.uid; }
      });
      return { t: "choose", v: best };
    }
    if (q.kind === "choice") {
      const me = byId(G, q.pid);
      const pick = want => { for (const v of want) if (q.options.includes(v)) return { t: "choose", v }; return { t: "choose", v: q.options[0] }; };
      if (q.options.includes("compliment")) {
        const cheap = me.hand.length > 1 || me.hp <= 4;
        return pick(cheap && me.hand.length ? ["compliment", "suffer"] : ["suffer", "compliment"]);
      }
      // Murders & Acquisitions: người chơi thẻ sẽ lặp lại lựa chọn này,
      // nên người khác thường tránh "tấn công" để khỏi tiếp đạn cho họ.
      const caster = G.players[G.cur];
      if (me.hp <= 5 && me.hp < MAXHP) return pick(["heal", "draw", "attack"]);
      if (me.hand.length <= 1) return pick(["draw", "heal", "attack"]);
      if (me === caster) return pick(["attack", "draw", "heal"]);
      return pick(["draw", "heal", "attack"]);
    }
    return { t: "choose", v: q.options[0] };
  }

  if (!actor.hand.length) return { t: "end" };
  if (actor.played >= actor.plays || actor.played >= 15) return { t: "end" };
  let best = actor.hand[0], bs = -1e9;
  actor.hand.forEach(c => {
    const s = scoreDef(G, actor, defOf(c)) + rndInt(G, jitter + 1);
    if (s > bs) { bs = s; best = c; }
  });
  if (actor.played > 0 && bs < 1.2) return { t: "end" };
  return { t: "play", uid: best.uid };
}

function pickWeakest(G, idxs) {
  let best = idxs[0], bs = 1e9;
  idxs.forEach(i => { const s = effHp(G.players[i]); if (s < bs) { bs = s; best = i; } });
  return best;
}
function pickTarget(G, p, idxs, lvl) {
  let best = idxs[0], bs = -1e9;
  idxs.forEach(i => {
    const t = G.players[i];
    let s = 100 - effHp(t) * 6 - t.wards.length * 2;
    if (t === p) s -= 500;   // Charm Ray: người chọn không tự chỉ vào mình
    if (!t.wards.length && t.hp <= 3) s += 60;
    if (!t.bot && lvl >= 3) s += 6;
    if (lvl === 1) s += rndInt(G, 30);
    if (s > bs) { bs = s; best = i; }
  });
  return best;
}

function scoreDef(G, p, def) {
  const fx = def.fx;
  const foes = foesOf(G, p);
  if (!foes.length) return 0;
  const soft = targetable(G, p);
  const weakest = soft.length ? soft.reduce((a, b) => (effHp(a) <= effHp(b) ? a : b)) : null;
  const enemyWards = foes.reduce((s, f) => s + wardPts(f), 0);
  const myWards = wardPts(p);
  const wolf = p.form === "wolf" ? 1 : 0;
  let s = 0;

  if (fx.dmg) {
    const amt = fx.dmg + wolf;
    s += amt * 3.2;
    if (weakest && !weakest.wards.length && weakest.hp <= amt) s += 120;
    if (!soft.length && !p.echo) s -= 8;
    if (p.echo) s += amt * 2.4 * Math.max(0, foes.length - 1);
  }
  if (fx.dmgEach) {
    s += fx.dmgEach * 3.2 * foes.length;
    if (foes.some(f => !f.wards.length && f.hp <= fx.dmgEach)) s += 90;
  }
  if (fx.dmgAll) {
    s += fx.dmgAll * 3.2 * foes.length;
    if (foes.some(f => !f.wards.length && f.hp <= fx.dmgAll)) s += 90;
    if (!p.wards.length) { s -= fx.dmgAll * 5; if (p.hp <= fx.dmgAll) s -= 500; }
  }
  if (fx.heal) {
    const room = MAXHP - p.hp;
    s += Math.min(room, fx.heal + (p.form === "bear" ? 1 : 0)) * (p.hp <= 3 ? 6 : p.hp <= 6 ? 3 : 0.7);
  }
  if (fx.healHit) s += Math.min(MAXHP - p.hp, foes.length) * 1.6;
  if (fx.draw) s += fx.draw * 2.3 + (p.hand.length <= 1 ? 3 : 0);
  if (fx.bolt) s += fx.bolt * 3.6;
  if (fx.ward) s += fx.ward * (p.wards.length ? 1.3 : 2.4) + (p.hp <= 5 ? fx.ward * 0.9 : 0);
  if (fx.onBreak) s += 2;
  if (fx.form === "bear") s += p.hp <= 6 ? 7 : 3;
  if (fx.form === "wolf") s += p.form === "wolf" ? -2 : 5;
  if (fx.killWard) s += enemyWards ? 7 + Math.min(enemyWards, 5) * 1.2 : -3;
  if (fx.killWardAll) s += enemyWards * 2.2 - myWards * 2.6;
  if (fx.stealWard) s += enemyWards ? 9 + Math.min(enemyWards, 5) * 1.4 : -4;
  if (fx.copyWard) s += enemyWards ? 8 : -4;
  if (fx.eatWard) s += enemyWards ? 8 + Math.min(MAXHP - p.hp, 4) * 1.2 : -4;
  if (fx.swapHp) {
    const rich = soft.length ? soft.reduce((a, b) => (a.hp >= b.hp ? a : b)) : null;
    s += rich ? Math.max(-4, (rich.hp - p.hp) * 3.2) : -4;
  }
  if (fx.recall) s += 4 + (p.disc.length ? 2 : -6);
  if (fx.roar) s += p.hand.length <= 1 ? 8 : -3 - p.hand.length;
  if (fx.hide) s += p.hp <= 4 ? 9 : p.hp <= 7 ? 4 : 1.5;
  if (fx.pick) s += 5.5;
  if (fx.mindPlay) s += foes.some(f => f.hand.length) ? 6.5 : -4;
  if (fx.stealHand) s += foes.some(f => f.hand.length) ? 4.5 : -4;
  if (fx.discard) s += foes.some(f => f.hand.length) ? 2.4 : -3;
  if (fx.discardEach) s += 1.8 * foes.length;
  if (fx.compliment) s += 2.6 * foes.length;
  if (fx.mna) s += 4 + 2.2 * foes.length;          // lặp lại lựa chọn của cả bàn
  if (fx.charm) s += 5;
  if (fx.dmgBare) s += fx.dmgBare * 3.2 * Math.max(1, foes.filter(f => !f.wards.length).length);
  if (fx.echoNext) s += p.hand.length > 1 ? 6 : 1;
  if (fx.buffDmg) s += fx.buffDmg * (p.hand.length > 1 ? 4.5 : 1);
  if (fx.dmg || fx.dmgEach) s += (p.buff || 0) * 3;
  return s;
}

const slim = (c) => ({ uid: c.uid, id: c.id, cid: c.cid });

export function createGame(seats, opts, seed) {
  const G = {
    opts: {
      ghosts: !!(opts && opts.ghosts),
      zoi: opts && opts.zoi !== undefined ? !!opts.zoi : seats.length >= 5,
      maxRounds: (opts && opts.maxRounds) || 60,
      ban: (opts && opts.ban) || [] // "cid/id" of cards left out of the decks
    },
    players: [], cur: 0, round: 1, log: [], events: [],
    over: false, winner: null, drawGame: false,
    stack: [], pending: null, lastPlayed: null,
    lastHit: null, _justDied: [], final: null, hist: [],
    uid: 1, rng: ((seed >>> 0) || ((Date.now() ^ 0x9e3779b9) >>> 0)) || 1
  };
  seats.forEach((s, i) => {
    G.players.push({
      i, id: s.id, name: s.name, cid: s.cid, bot: !!s.bot, lvl: s.lvl || 2,
      hp: MAXHP, deck: [], hand: [], disc: [], wards: [], form: null, formCard: null,
      alive: true, ghost: false, plays: 0, played: 0, hidden: false, echo: false, buff: 0, charm: false, connected: true,
      stDmg: 0, stTaken: 0, stHeal: 0, stCards: 0, stWards: 0,
      stMax: 0, stMaxId: null, stMaxCid: null
    });
  });
  G.players.forEach(p => { p.deck = mkDeck(G, p); draw(G, p, HAND0); });
  G.events.length = 0;
  G.cur = G.first = rndInt(G, G.players.length);
  L(G, "turn", "gameStart", { n: G.players.length });
  if (G.opts.zoi) L(G, "turn", "zoiOn");
  if (G.opts.ghosts) L(G, "turn", "ghostsOn");
  beginTurn(G);
  return G;
}

export function flushEvents(G) {
  const e = G.events;
  G.events = [];
  return e;
}
