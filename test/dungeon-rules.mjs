/* Dungeon Mayhem rules, brought over with the engine. Run: node test/dungeon-rules.mjs
   Kiểm tra engine: luật cơ bản, nhóm thẻ ép bỏ bài, và 12 bộ thẻ chạy tới khi có người thắng. */
import { CHARS, CH, CARD_DEF, MAXHP } from "../public/dungeon-cards.js";
import { createGame, act, botMove, whoActs, flushEvents } from "../public/games/dungeon-engine.js";
import { view } from "../public/games/dungeon.js";
// What a player sees, through the room's own view.
function publicView(G, pid) {
  const v = view({ phase: G.over ? "over" : "play", o: {}, until: 0, fx: [], seq: 0, E: G, ps: G.players }, pid);
  return { pending: G.pending ? { reveal: v.ask ? v.ask.reveal : null } : null, final: v.final, players: v.ps };
}

let pass = 0, fail = 0;
const ok = (cond, label, extra) => {
  if (cond) pass++;
  else { fail++; console.log("  FAIL " + label + (extra ? "  → " + extra : "")); }
};
const head = () => {};

/* ---------- helpers ---------- */
function mkSeats(ids, bot = true) {
  return ids.map((cid, i) => ({ id: "p" + i, name: CH[cid].name, cid, bot, lvl: 2 }));
}
/** đưa một thẻ cụ thể lên tay người chơi (lấy từ bộ nạp hoặc chồng bỏ) */
function giveCard(G, p, cardId) {
  for (const zone of [p.deck, p.disc]) {
    const i = zone.findIndex(c => c.id === cardId);
    if (i >= 0) { const c = zone.splice(i, 1)[0]; p.hand.push(c); return c; }
  }
  const i = p.hand.findIndex(c => c.id === cardId);
  if (i >= 0) return p.hand[i];
  throw new Error("không tìm thấy thẻ " + cardId + " trong bộ " + p.cid);
}
/** giành lượt cho p rồi chơi thẻ, tự giải quyết mọi lựa chọn bằng picker.
 *  hold=true giữ lượt lại (nhiều lượt chơi thẻ) để đo trạng thái ngay sau khi
 *  thẻ xử lý xong, trước khi lượt chuyển sang người kế tiếp. */
function forcePlay(G, p, cardId, picker, hold) {
  const c = giveCard(G, p, cardId);
  G.cur = p.i; p.plays = hold ? 9 : 1; p.played = 0; G.pending = null; G.stack.length = 0;
  const r = act(G, p.id, { t: "play", uid: c.uid });
  if (!r.ok) throw new Error("không chơi được " + cardId + ": " + r.msg);
  let guard = 0;
  while (G.pending && guard++ < 60) {
    const q = G.pending;
    let v = picker ? picker(q, G) : undefined;
    if (v === undefined || !q.options.some(o => o === v)) v = q.options[0];
    const rr = act(G, q.pid, { t: "choose", v });
    if (!rr.ok) throw new Error("choose lỗi: " + rr.msg);
  }
  return c;
}
const handCounts = G => G.players.map(p => p.hand.length);
/** đẩy lượt đi hết một vòng để beginTurn của p chạy lại (reset cờ theo lượt) */
function endTurnFully(G, p) {
  G.cur = p.i; p.played = 1; G.pending = null; G.stack.length = 0;
  for (let k = 0; k < G.players.length; k++) {
    const q = G.players[G.cur];
    q.played = Math.max(q.played, q.plays);
    act(G, q.id, { t: "end" });
    if (G.over) break;
    if (G.players[G.cur] === p) break;
  }
}

/* ================= 1. Luật cơ bản ================= */
head("1. Luật cơ bản");
{
  const G = createGame(mkSeats(["barb", "wiz", "pala"]), {}, 12345);
  ok(G.players.length === 3, "3 người vào bàn");
  ok(G.players.every(p => p.hp === MAXHP), "mọi người 10 máu");
  ok(G.players.every(p => p.deck.length + p.hand.length === 28), "mỗi bộ đúng 28 thẻ");
  const cur = G.players[G.cur];
  ok(cur.hand.length === 4, "người đi đầu có 4 thẻ (3 + rút 1 đầu lượt)", "thấy " + cur.hand.length);
  ok(G.players.filter(p => p !== cur).every(p => p.hand.length === 3), "người còn lại giữ 3 thẻ");
  ok(cur.plays === 1 && cur.played === 0, "bắt đầu lượt với 1 lượt chơi thẻ");
  const bad = act(G, cur.id, { t: "end" });
  ok(!bad.ok, "không được kết thúc lượt trước khi chơi thẻ nào");
}
{
  const G = createGame(mkSeats(["rog", "barb"]), {}, 777);
  const p = G.players.find(x => x.cid === "rog");
  forcePlay(G, p, "cunning");                 // draw 2 + bolt 1
  ok(p.plays === 2, "tia chớp cộng thêm 1 lượt chơi thẻ", "plays=" + p.plays);
}
{
  const G = createGame(mkSeats(["pala", "barb"]), {}, 99);
  const p = G.players.find(x => x.cid === "pala");
  forcePlay(G, p, "faith");                   // ward 3
  ok(p.wards.length === 1 && p.wards[0].max === 3, "thẻ khiên nằm lại bàn với 3 khiên");
  const foe = G.players.find(x => x !== p);
  forcePlay(G, foe, "bigaxe", () => p.i);     // 3 sát thương
  ok(p.hp === MAXHP && p.wards.length === 0, "sát thương ăn hết khiên rồi khiên bị phá, máu còn nguyên",
    "hp=" + p.hp + " wards=" + p.wards.length);
}
{
  const G = createGame(mkSeats(["pala", "barb"]), {}, 4242);
  const p = G.players.find(x => x.cid === "pala");
  const foe = G.players.find(x => x !== p);
  forcePlay(G, p, "dshield");                 // ward 2
  forcePlay(G, foe, "rage", () => p.i);       // 4 sát thương → 2 vào khiên, 2 vào máu
  ok(p.wards.length === 0 && p.hp === 8, "sát thương dư tràn từ khiên sang máu", "hp=" + p.hp);
}

/* ================= 2. Nhóm thẻ ép bỏ bài ================= */
head("2. Nhóm thẻ ép bỏ bài (mục người dùng báo lỗi)");
{
  // Stinking Cloud: dmgEach 1 + discardEach 1
  const G = createGame(mkSeats(["wiz", "barb", "pala"]), {}, 2024);
  const p = G.players.find(x => x.cid === "wiz");
  const foes = G.players.filter(x => x !== p);
  foes.forEach(f => { while (f.hand.length < 3) f.hand.push(f.deck.pop()); });
  const before = foes.map(f => f.hand.length);
  const discBefore = foes.map(f => f.disc.length);
  forcePlay(G, p, "sc", null, true);
  const after = foes.map(f => f.hand.length);
  ok(after.every((n, i) => n === before[i] - 1), "Stinking Cloud: mỗi đối thủ bỏ đúng 1 thẻ",
    before + " → " + after);
  ok(foes.every((f, i) => f.disc.length >= discBefore[i] + 1), "thẻ bị bỏ vào chồng bỏ của chính chủ");
  ok(foes.every(f => f.hp === MAXHP - 1), "và mỗi đối thủ nhận 1 sát thương");
}
{
  // Người kế tiếp rút 1 thẻ đầu lượt, nên số thẻ trên tay trông như không đổi.
  // Đây là đúng luật — UI phải báo rõ việc bỏ thẻ, nếu không người chơi tưởng thẻ không chạy.
  const G = createGame(mkSeats(["wiz", "barb"]), {}, 2024);
  const p = G.players.find(x => x.cid === "wiz");
  const foe = G.players.find(x => x !== p);
  while (foe.hand.length < 3) foe.hand.push(foe.deck.pop());
  const before = foe.hand.length;
  forcePlay(G, p, "sc");                       // không hold → lượt chuyển sang đối thủ
  ok(G.cur === foe.i, "lượt đã chuyển sang đối thủ");
  ok(foe.hand.length === before, "số thẻ trên tay trông như cũ vì họ vừa rút 1 thẻ đầu lượt",
    before + " → " + foe.hand.length);
  ok(foe.disc.length >= 1, "nhưng thẻ bị ép bỏ thật sự đã nằm ở chồng bỏ");
  ok(G.log.some(l => l.$ === "{0} bỏ {1} thẻ trên tay." && l.p[1] === 1), "nhật ký có ghi rõ việc bỏ thẻ");
}
{
  // Battle Roar: mọi người bỏ hết thẻ rồi rút 3
  const G = createGame(mkSeats(["barb", "wiz", "rog", "pala"]), {}, 31337);
  const p = G.players.find(x => x.cid === "barb");
  G.players.forEach(f => { while (f.hand.length < 5 && f.deck.length) f.hand.push(f.deck.pop()); });
  const before = handCounts(G);
  forcePlay(G, p, "broar", null, true);
  ok(G.players.every(f => f.hand.length === 3), "Battle Roar: mọi người còn đúng 3 thẻ trên tay",
    before + " → " + handCounts(G));
  ok(G.players.every(f => f.disc.length > 0), "thẻ cũ đã vào chồng bỏ");
  const total = G.players.map(f => f.deck.length + f.hand.length + f.disc.length + f.wards.length);
  ok(total.every(n => n === 28), "không thẻ nào bị mất sau Battle Roar", total.join(","));
}
{
  // Fear Ray: dmg 1 + discard 1 (1 mục tiêu tự chọn)
  const G = createGame(mkSeats(["beholder", "barb"]), {}, 5150);
  const p = G.players.find(x => x.cid === "beholder");
  const foe = G.players.find(x => x !== p);
  while (foe.hand.length < 3) foe.hand.push(foe.deck.pop());
  const before = foe.hand.length;
  forcePlay(G, p, "fearr", () => foe.i, true);
  ok(foe.hand.length === before - 1, "Fear Ray: mục tiêu bỏ 1 thẻ", before + " → " + foe.hand.length);
  ok(foe.hp === MAXHP - 1, "và nhận 1 sát thương");
}
{
  // Mind Blast + Board Meeting + Sticky Residue
  const cases = [
    ["flayer", "blast", "Mind Blast"],
    ["dragon", "board", "Board Meeting"],
    ["cube", "residue", "Sticky Residue"]
  ];
  for (const [cid, card, label] of cases) {
    const G = createGame(mkSeats([cid, "barb", "pala"]), {}, 606);
    const p = G.players.find(x => x.cid === cid);
    const foes = G.players.filter(x => x !== p);
    foes.forEach(f => { while (f.hand.length < 3) f.hand.push(f.deck.pop()); });
    const before = foes.map(f => f.hand.length);
    forcePlay(G, p, card, null, true);
    const after = foes.map(f => f.hand.length);
    ok(after.every((n, i) => n === before[i] - 1), label + ": mỗi đối thủ bỏ 1 thẻ", before + " → " + after);
  }
}
{
  // Let's Talk About It: móc 1 thẻ từ tay đối thủ về tay mình
  const G = createGame(mkSeats(["flayer", "barb"]), {}, 808);
  const p = G.players.find(x => x.cid === "flayer");
  const foe = G.players.find(x => x !== p);
  while (foe.hand.length < 3) foe.hand.push(foe.deck.pop());
  const fb = foe.hand.length, mb = p.hand.length;
  forcePlay(G, p, "talk", () => foe.i, true);
  ok(foe.hand.length === fb - 1, "Let's Talk About It: đối thủ mất 1 thẻ");
  ok(p.hand.length >= mb, "và thẻ đó sang tay bạn");
}

/* ================= 3. Cơ chế bản mở rộng ================= */
head("3. Cơ chế bản mở rộng");
{
  // onBreak: Burped Up Bones nổ vào kẻ phá khiên
  const G = createGame(mkSeats(["cube", "barb"]), {}, 1111);
  const p = G.players.find(x => x.cid === "cube");
  const foe = G.players.find(x => x !== p);
  forcePlay(G, p, "bones");                    // ward 3, onBreak dmg 2
  forcePlay(G, foe, "bigaxe", () => p.i);      // 3 sát thương → phá đúng khiên
  ok(p.wards.length === 0, "khiên 3 bị phá bởi đòn 3 sát thương");
  ok(foe.hp === MAXHP - 2, "kẻ phá khiên nhận 2 sát thương phản", "hp=" + foe.hp);
}
{
  // eatWard: Hugs! phá khiên đối thủ và hồi máu bằng khiên còn lại
  const G = createGame(mkSeats(["cube", "pala"]), {}, 2222);
  const p = G.players.find(x => x.cid === "cube");
  const foe = G.players.find(x => x !== p);
  forcePlay(G, foe, "fluffy");                 // ward 5
  p.hp = 4;
  forcePlay(G, p, "hugs", q => q.options[0]);
  ok(foe.wards.length === 0, "Hugs! phá Thẻ Phòng Thủ của đối thủ");
  ok(p.hp === 9, "và hồi 5 máu (4 → 9)", "hp=" + p.hp);
}
{
  // copyWard: Definitely Just a Mirror
  const G = createGame(mkSeats(["mimic", "pala"]), {}, 3333);
  const p = G.players.find(x => x.cid === "mimic");
  const foe = G.players.find(x => x !== p);
  forcePlay(G, foe, "fluffy");                 // ward 5
  forcePlay(G, p, "mirror2", q => q.options[0]);
  ok(p.wards.length === 1 && p.wards[0].max === 5, "sao chép được khiên 5 của đối thủ");
  ok(foe.wards.length === 1, "khiên gốc vẫn còn trên bàn đối thủ");
}
{
  // Hình Dạng (theo nguồn: thẻ Hình Dạng KHÔNG có khiên, không bị đánh được;
  // Bear Form = 2 tim, Wolf Form = 2 kiếm; phần cộng của dạng chỉ áp cho thẻ sau)
  const G = createGame(mkSeats(["druid", "barb"]), {}, 4444);
  const p = G.players.find(x => x.cid === "druid");
  const foe = G.players.find(x => x !== p);
  forcePlay(G, p, "wolf", () => foe.i, true);
  ok(p.form === "wolf", "vào Hình Dạng Sói");
  ok(p.wards.length === 0 && !!p.formCard, "thẻ Hình Dạng nằm riêng, không thành khiên");
  ok(foe.hp === MAXHP - 2, "Wolf Form tự nó gây đúng 2 sát thương, không tự cộng thêm", "hp=" + foe.hp);
  forcePlay(G, p, "thorn", () => foe.i, true); // dmg 2 (+1 sói)
  ok(foe.hp === MAXHP - 5, "Sói: Thorn Whip sau đó gây 3 thay vì 2", "hp=" + foe.hp);
  p.hp = 4;
  forcePlay(G, p, "bear", null, true);
  ok(p.form === "bear" && p.wards.length === 0, "đổi sang Hình Dạng Gấu, vẫn không có khiên");
  ok(p.hp === 6, "Bear Form tự nó hồi đúng 2 máu", "hp=" + p.hp);
  ok(p.disc.some(c => c.id === "wolf"), "thẻ Hình Dạng cũ về chồng bỏ khi đổi dạng");
  p.hp = 4;
  forcePlay(G, p, "berry", null, true);        // heal 3 (+1 gấu)
  ok(p.hp === 8, "Gấu: Goodberry sau đó hồi 4 thay vì 3", "hp=" + p.hp);
  // khiên của đối thủ đánh vào không chạm được thẻ Hình Dạng
  forcePlay(G, foe, "bigaxe", () => p.i, true);
  ok(!!p.formCard, "đối thủ đánh cũng không phá được thẻ Hình Dạng");
}
{
  // Gift of Silvanus: hiệu ứng đổi theo Hình Dạng
  const G = createGame(mkSeats(["druid", "barb"]), {}, 5252);
  const p = G.players.find(x => x.cid === "druid");
  const foe = G.players.find(x => x !== p);
  p.hp = 5;
  forcePlay(G, p, "gift", null, true);          // chưa có dạng → rút 2
  const handAfter = p.hand.length;
  ok(p.hp === 5, "chưa có Hình Dạng: Gift of Silvanus không hồi máu");
  forcePlay(G, p, "bear", null, true);          // vào dạng Gấu, hồi 2 → 7
  p.hp = 5;
  forcePlay(G, p, "gift", null, true);          // Gấu → hồi 3 (+1 gấu = 4)
  ok(p.hp === 9, "dạng Gấu: Gift of Silvanus hồi 3 (+1 của Gấu)", "hp=" + p.hp);
  forcePlay(G, p, "wolf", () => foe.i, true);   // sang dạng Sói, tự gây 2
  const hpBefore = foe.hp;
  forcePlay(G, p, "gift", () => foe.i, true);   // Sói → 3 sát thương (+1 sói = 4)
  ok(foe.hp === hpBefore - 4, "dạng Sói: Gift of Silvanus gây 3 (+1 của Sói)", hpBefore + " → " + foe.hp);
}
{
  // Favored Frenemies: MỖI thẻ tấn công trong lượt này gây thêm 1 sát thương
  const G = createGame(mkSeats(["ranger", "barb"]), {}, 7474);
  const p = G.players.find(x => x.cid === "ranger");
  const foe = G.players.find(x => x !== p);
  forcePlay(G, p, "frienemies", null, true);
  ok(p.buff === 1, "Favored Frenemies bật buff +1", "buff=" + p.buff);
  ok(p.plays >= 3, "và cho chơi thêm 2 thẻ", "plays=" + p.plays);
  forcePlay(G, p, "volley", () => foe.i, true);   // dmg 2 → 3
  ok(foe.hp === MAXHP - 3, "đòn 2 sát thương thành 3", "hp=" + foe.hp);
  forcePlay(G, p, "punch", () => foe.i, true);    // dmg 4 → 5
  ok(foe.hp === MAXHP - 8, "đòn 4 sát thương thành 5 — cộng cho TỪNG thẻ, không phải một lần",
    "hp=" + foe.hp);
  forcePlay(G, p, "lead", null, true);            // dmgEach 1 → 2
  ok(foe.hp === MAXHP - 10, "đòn quét cũng được cộng", "hp=" + foe.hp);
  // hết lượt là hết buff — phải đi qua đúng quy trình kết thúc lượt
  const G2 = createGame(mkSeats(["ranger", "barb"]), {}, 7475);
  const q = G2.players.find(x => x.cid === "ranger");
  const foe2 = G2.players.find(x => x !== q);
  forcePlay(G2, q, "frienemies", null, true);
  ok(q.buff === 1, "buff đang bật");
  act(G2, q.id, { t: "end" });                       // kết thúc lượt thật
  ok(G2.cur === foe2.i, "lượt đã sang đối thủ", "cur=" + G2.cur);
  const c2 = giveCard(G2, foe2, "swing");
  act(G2, foe2.id, { t: "play", uid: c2.uid });      // đối thủ chơi 1 thẻ
  if (G2.pending) act(G2, G2.pending.pid, { t: "choose", v: G2.pending.options[0] });
  if (!G2.over && G2.cur === foe2.i) act(G2, foe2.id, { t: "end" });
  ok(G2.cur === q.i, "vòng lại lượt của Minsc", "cur=" + G2.cur);
  ok(q.buff === 0, "sang lượt mới thì buff đã tắt", "buff=" + q.buff);
  const hpBefore2 = foe2.hp;
  forcePlay(G2, q, "volley", () => foe2.i, true);
  ok(foe2.hp === hpBefore2 - 2, "và đòn 2 sát thương chỉ còn gây 2",
    hpBefore2 + " → " + foe2.hp);
}
{
  // Scouting Outing: lấy thẻ trên cùng bộ nạp đối thủ về TAY (không chơi ngay)
  const G = createGame(mkSeats(["ranger", "barb"]), {}, 6363);
  const p = G.players.find(x => x.cid === "ranger");
  const foe = G.players.find(x => x !== p);
  const top = foe.deck[foe.deck.length - 1];
  const myHand = p.hand.length, foeDeck = foe.deck.length, foeHp = foe.hp;
  forcePlay(G, p, "scouting", () => foe.i, true);
  ok(foe.deck.length === foeDeck - 1, "bộ nạp đối thủ giảm 1 thẻ");
  ok(p.hand.some(c => c.uid === top.uid), "thẻ đó nằm trên tay bạn, chưa được chơi");
  ok(foe.hp === foeHp, "và không gây sát thương nào");
  ok(p.hand.length === myHand + 1 - 1 + 1, "tay bạn tăng đúng 1 thẻ (đã trừ thẻ vừa chơi)",
    myHand + " → " + p.hand.length);
}
{
  // echoNext: For My Next Trick — MỌI đòn trong lượt đều quét cả bàn
  const G = createGame(mkSeats(["owlbear", "barb", "pala"]), {}, 5555);
  const p = G.players.find(x => x.cid === "owlbear");
  const foes = G.players.filter(x => x !== p);
  forcePlay(G, p, "trick");
  forcePlay(G, p, "cannon");                   // dmg 3 → mọi đối thủ
  ok(foes.every(f => f.hp === MAXHP - 3), "For My Next Trick: đòn 3 sát thương trúng cả 2 đối thủ",
    foes.map(f => f.hp).join(","));
  ok(p.echo === true, "cờ echo còn giữ — không phải chỉ đòn kế tiếp");
  forcePlay(G, p, "talon");                    // đòn thứ hai trong cùng lượt
  const clawDmg = CARD_DEF.owlbear.talon.fx.dmg;
  ok(foes.every(f => f.hp === MAXHP - 3 - clawDmg), "đòn thứ hai cùng lượt vẫn quét cả bàn",
    foes.map(f => f.hp).join(","));
  G.cur = p.i; endTurnFully(G, p);
  ok(p.echo === false, "sang lượt mới thì cờ echo tắt");
}
{
  // Charm Ray: tới đầu lượt sau của Delilah, CHÍNH cô ấy chọn mục tiêu cho
  // mọi đòn đơn mục tiêu mà đối thủ tung ra.
  const G = createGame(mkSeats(["beholder", "barb", "pala"]), {}, 8181);
  const d = G.players.find(x => x.cid === "beholder");
  const b = G.players.find(x => x.cid === "barb");
  const pal = G.players.find(x => x.cid === "pala");
  forcePlay(G, d, "charmr");
  ok(d.charm === true, "Charm Ray bật cờ bỏ bùa");
  let asked = null;
  forcePlay(G, b, "bigaxe", q => { asked = q; return pal.i; });
  ok(asked && asked.pid === d.id, "người được hỏi mục tiêu là Delilah, không phải người tấn công",
    asked ? asked.pid : "không hỏi");
  ok(asked && asked.msg.c === "askCharmTarget", "dùng đúng câu hỏi askCharmTarget");
  const smashDmg = CARD_DEF.barb.bigaxe.fx.dmg;
  ok(pal.hp === MAXHP - smashDmg && d.hp === MAXHP,
    "đòn bay sang người Delilah chỉ, Delilah không dính", pal.hp + "/" + d.hp);
  G.cur = d.i; endTurnFully(G, d);
  ok(d.charm === false, "bùa hết khi tới lượt Delilah");
}
{
  // Antimagic Cone: 2 sát thương lên người KHÔNG có khiên, rồi xoá sạch khiên
  const G = createGame(mkSeats(["beholder", "barb", "pala"]), {}, 8282);
  const d = G.players.find(x => x.cid === "beholder");
  const b = G.players.find(x => x.cid === "barb");
  const pal = G.players.find(x => x.cid === "pala");
  forcePlay(G, b, "riff");                     // Barbarian dựng khiên 4 dấu
  ok(b.wards.length > 0, "Barbarian đang có khiên");
  forcePlay(G, d, "float");                    // Delilah cũng dựng khiên của mình
  const dWards = d.wards.length;
  ok(dWards > 0, "Delilah cũng có khiên");
  forcePlay(G, d, "anti");
  ok(b.hp === MAXHP, "người đang có khiên không dính 2 sát thương", "hp " + b.hp);
  ok(pal.hp === MAXHP - 2, "người không khiên nhận đúng 2 sát thương", "hp " + pal.hp);
  ok(G.players.every(x => x.wards.length === 0), "sau đó mọi khiên trên bàn bị phá — kể cả của Delilah",
    G.players.map(x => x.wards.length).join(","));
}
{
  // compliment: đối thủ chọn bỏ thẻ hoặc chịu 2 sát thương
  const G = createGame(mkSeats(["beholder", "barb", "pala"]), {}, 6666);
  const p = G.players.find(x => x.cid === "beholder");
  const foes = G.players.filter(x => x !== p);
  foes.forEach(f => { while (f.hand.length < 3) f.hand.push(f.deck.pop()); });
  const before = foes.map(f => f.hand.length);
  forcePlay(G, p, "nice", q => (q.of === foes[0].i ? "compliment" : "suffer"), true);
  ok(foes[0].hand.length === before[0] - 1 && foes[0].hp === MAXHP, "người khen thì bỏ 1 thẻ, không mất máu");
  ok(foes[1].hp === MAXHP - 2 && foes[1].hand.length === before[1], "người im lặng thì nhận 2 sát thương");
}
{
  // Clever Disguise chặn nhắm mục tiêu nhưng không chặn đòn phạm vi
  const G = createGame(mkSeats(["rog", "wiz"]), {}, 7777);
  const r = G.players.find(x => x.cid === "rog");
  const w = G.players.find(x => x.cid === "wiz");
  forcePlay(G, r, "disg");
  ok(r.hidden === true, "Clever Disguise bật tàng hình");
  forcePlay(G, w, "bh");                       // dmg 2, không còn mục tiêu hợp lệ
  ok(r.hp === MAXHP, "đòn đơn mục tiêu trôi khi đối thủ tàng hình");
  forcePlay(G, w, "fb");                       // Fireball: dmgAll
  ok(r.hp === MAXHP - 3 && w.hp === MAXHP - 3, "Fireball vẫn trúng cả người tàng hình và chính Azzan",
    "rog=" + r.hp + " wiz=" + w.hp);
}
{
  // Vengeful Ghost: bị loại vẫn đánh 1 sát thương, không kết liễu
  const G = createGame(mkSeats(["barb", "wiz", "pala"]), { ghosts: true }, 8888);
  const victim = G.players[1];
  victim.hp = 1;
  const killer = G.players[0];
  forcePlay(G, killer, "bigaxe", () => victim.i);
  ok(!victim.alive && victim.ghost, "người bị loại trở thành Hồn Ma");
  ok(!G.over, "trận vẫn tiếp tục vì còn 2 người sống");
  const target = G.players[2];
  target.hp = 1;
  G.cur = victim.i;
  G.pending = null; G.stack.length = 0;
  // mô phỏng lượt hồn ma
  G.pending = { pid: victim.id, pi: victim.i, kind: "player", options: [target.i], ghost: true, msg: "" };
  act(G, victim.id, { t: "choose", v: target.i });
  ok(target.hp === 1 && target.alive, "hồn ma không hạ được người còn 1 máu", "hp=" + target.hp);
}
{
  // Zone of Influence: chỉ đánh được người bên trái/phải
  const G = createGame(mkSeats(["barb", "wiz", "pala", "rog", "druid"]), { zoi: true }, 9999);
  ok(G.opts.zoi === true, "5 người thì Vùng Ảnh Hưởng bật mặc định");
  const p = G.players[0];
  G.cur = p.i; p.plays = 1; p.played = 0;
  const c = giveCard(G, p, "bigaxe");
  act(G, p.id, { t: "play", uid: c.uid });
  const opts = G.pending ? G.pending.options : [];
  ok(opts.length === 2 && opts.includes(1) && opts.includes(4),
    "chỉ được chọn 2 người kề bên", "options=" + opts.join(","));
}

/* ================= 3c. Lật tay đối thủ rồi mới chọn ================= */
head("3c. Xem tay đối thủ rồi chọn thẻ");
{
  // Intrusive Thoughts: phải lật đủ tay đối thủ cho người chơi xem
  const G = createGame(mkSeats(["flayer", "barb"], false), {}, 4242);
  const me = G.players[0], foe = G.players[1];
  foe.hand.splice(0);
  ["rage", "bigaxe", "riff", "snack"].forEach(id => {
    const i = foe.deck.findIndex(c => c.id === id);
    foe.hand.push(foe.deck.splice(i, 1)[0]);
  });
  const c = giveCard(G, me, "intrusive");
  G.cur = me.i; me.plays = 3; me.played = 0; G.pending = null; G.stack.length = 0;
  act(G, me.id, { t: "play", uid: c.uid });
  ok(G.pending && G.pending.kind === "card", "vào bước chọn thẻ", G.pending && G.pending.kind);
  const mine = publicView(G, me.id).pending;
  ok(mine.reveal && mine.reveal.length === 4, "lật đủ 4 thẻ trên tay đối thủ", mine.reveal && mine.reveal.length);
  ok(publicView(G, foe.id).pending.reveal === null, "đối thủ KHÔNG thấy phần lật này");
  const rage = mine.reveal.find(x => CARD_DEF[x.cid][x.id].name === "Rage");
  act(G, me.id, { t: "choose", v: rage.uid });
  ok(foe.hp === MAXHP - 4, "chơi được Rage của họ, gây 4 sát thương", "hp=" + foe.hp);
  ok(foe.disc.some(x => x.id === "rage"), "thẻ đó về chồng bỏ của chủ gốc");
}
{
  // đối thủ chỉ còn 1 thẻ: vẫn phải cho nhìn, không được tự chọn hộ
  const G = createGame(mkSeats(["mimic", "barb"], false), {}, 909);
  const me = G.players[0], foe = G.players[1];
  foe.hand.splice(0);
  const i = foe.deck.findIndex(x => x.id === "rage");
  foe.hand.push(foe.deck.splice(i, 1)[0]);
  const c = giveCard(G, me, "shape");
  G.cur = me.i; me.plays = 3; me.played = 0; G.pending = null; G.stack.length = 0;
  act(G, me.id, { t: "play", uid: c.uid });
  ok(G.pending && G.pending.kind === "card", "chỉ 1 thẻ vẫn mở bước chọn", G.pending && G.pending.kind);
  const rv = publicView(G, me.id).pending.reveal;
  ok(rv && rv.length === 1 && CARD_DEF[rv[0].cid][rv[0].id].name === "Rage", "và lật thẻ đó ra cho xem");
}
{
  // Divine Inspiration: chồng bỏ chỉ 1 thẻ cũng phải cho nhìn
  const G = createGame(mkSeats(["pala", "barb"], false), {}, 313);
  const p = G.players[0];
  p.disc.push(p.deck.pop());
  const c = giveCard(G, p, "dinsp");
  G.cur = p.i; p.plays = 3; p.played = 0; G.pending = null; G.stack.length = 0;
  act(G, p.id, { t: "play", uid: c.uid });
  ok(G.pending && G.pending.kind === "card", "Divine Inspiration mở bước chọn dù chồng bỏ chỉ 1 thẻ");
  ok(publicView(G, p.id).pending.reveal.length === 1, "và lật thẻ đó ra");
}

/* ================= 3b. Tổng kết cuối ván ================= */
head("3b. Tổng kết cuối ván");
{
  const G = createGame(mkSeats(["barb", "wiz"]), {}, 24680);
  const killer = G.players.find(x => x.cid === "barb");
  const victim = G.players.find(x => x !== killer);
  victim.hp = 3;
  forcePlay(G, killer, "bigaxe", () => victim.i);      // 3 sát thương → kết liễu
  ok(G.over && G.winner === killer.id, "trận kết thúc, đúng người thắng");
  const f = G.final;
  ok(!!f, "có bảng tổng kết G.final");
  ok(f && f.how === "kill", "kết thúc bằng đòn kết liễu", f && f.how);
  ok(f && f.card && f.card.id === "bigaxe", "ghi đúng lá bài cuối", f && f.card && f.card.id);
  ok(f && f.by === killer.i, "ghi đúng người chơi lá đó");
  ok(f && f.hit && f.hit.v === 3 && f.hit.t === victim.i, "ghi đúng sát thương và mục tiêu",
    f && f.hit && f.hit.v + " → " + f.hit.t);
  ok(f && f.hit && f.hit.hpBefore === 3, "ghi máu trước đòn", f && f.hit && f.hit.hpBefore);
  ok(f && f.fallen.length === 1 && f.fallen[0].p === victim.i, "liệt kê người gục vì đòn này");
  ok(f && f.fallen[0].card && f.fallen[0].card.id === "bigaxe", "và gắn đúng lá bài gây ra");
  const view = publicView(G, killer.id);
  ok(!!view.final, "publicView có final");
  ok(view.players.every(p => p.st && typeof p.st.dmg === "number"), "publicView có chỉ số từng người");
  ok(killer.stDmg >= 3, "đếm sát thương gây ra", "stDmg=" + killer.stDmg);
  ok(killer.stCards >= 1, "đếm số thẻ đã chơi", "stCards=" + killer.stCards);
  ok(victim.stTaken >= 3, "đếm sát thương phải nhận", "stTaken=" + victim.stTaken);
}
{
  const G = createGame(mkSeats(["pala", "barb"]), {}, 1357);
  const p = G.players.find(x => x.cid === "pala");
  forcePlay(G, p, "loh", null, true);                  // heal 3 khi full máu → không hồi được
  p.hp = 5;
  forcePlay(G, p, "loh", null, true);                  // hồi đúng 3
  ok(p.stHeal === 3, "đếm hồi máu, không tính phần vượt trần", "stHeal=" + p.stHeal);
}

/* ================= 4. Cả 12 bộ thẻ chơi tới khi có người thắng ================= */
head("4. Tự chơi 12 bộ thẻ");
{
  let games = 0, finished = 0, maxSteps = 0, errs = [];
  const ids = CHARS.map(c => c.id);
  for (let round = 0; round < 240; round++) {
    const n = 2 + (round % 5);                        // 2..6 người
    const pool = ids.slice().sort(() => Math.random() - 0.5).slice(0, n);
    const opts = { ghosts: round % 3 === 0, zoi: round % 4 === 0 ? true : undefined };
    let G;
    try {
      G = createGame(mkSeats(pool), opts, (round * 2654435761) >>> 0);
      let steps = 0;
      while (!G.over && steps++ < 6000) {
        const a = botMove(G);
        if (!a) break;
        const who = whoActs(G);
        const r = act(G, who.id, a);
        if (!r.ok) throw new Error("bot bị từ chối: " + r.msg + " / " + JSON.stringify(a));
        flushEvents(G);
        publicView(G, who.id);
      }
      maxSteps = Math.max(maxSteps, steps);
      games++;
      if (G.over) finished++;
      else errs.push("ván " + round + " (" + pool.join("/") + ") không kết thúc sau " + steps + " bước");
      // bảo toàn thẻ: kiểm toàn cục vì thẻ có thể sang tay/khiên người khác
      // (Charm, Pick Pocket, Sticky Fingers, Shapeshift)
      const seen = new Map();
      const note = c => {
        if (c.ephemeral) return;                       // bản sao ảo của Mimi
        seen.set(c.uid, (seen.get(c.uid) || 0) + 1);
      };
      G.players.forEach(p => {
        p.deck.forEach(note); p.hand.forEach(note); p.disc.forEach(note);
        p.wards.forEach(w => note(w.card));
        if (p.formCard) note(p.formCard);
      });
      const want = 28 * n;
      if (seen.size !== want) errs.push("ván " + round + ": còn " + seen.size + "/" + want + " thẻ");
      const dupes = [...seen.entries()].filter(([, k]) => k > 1);
      if (dupes.length) errs.push("ván " + round + ": " + dupes.length + " thẻ bị nhân bản");
    } catch (e) {
      errs.push("ván " + round + " (" + pool.join("/") + "): " + e.message);
    }
  }
  ok(errs.length === 0, "240 ván tự chơi không lỗi", errs.slice(0, 4).join(" | "));
  ok(finished === games && games === 240, `tất cả ${games} ván đều có kết quả`, "finished=" + finished);
  
}

/* ================= Gục giữa lá bài ================= */
head("Gục giữa lá bài");
{
  // Struck down by the shield their own card breaks: what else the card does no longer happens.
  const who = id => CHARS.find(c => c.deck.some(d => d.id === id)).id;
  const third = CHARS.map(c => c.id).find(c => c !== who("tongue") && c !== who("bones"));
  for (const ghosts of [false, true]) {
    const G = createGame(mkSeats([who("tongue"), who("bones"), third]), { ghosts }), [a, b] = G.players;
    const all = q => [...q.deck, ...q.hand, ...q.disc, ...q.wards.map(w => w.card), ...(q.formCard ? [q.formCard] : [])].filter(c => c.owner === a.i || c.owner === b.i).length;
    const bones = giveCard(G, b, "bones");
    b.hand.splice(b.hand.indexOf(bones), 1);
    b.wards.push({ card: bones, max: 3, dmg: 2 });
    a.hp = 2;
    const n = b.hand.length, cards = all(a) + all(b), tongue = forcePlay(G, a, "tongue", q => q.options.find(o => o === b.i));
    ok(!a.alive && a.hand.length === 0, `người gục không cầm thêm thẻ (hồn ma ${ghosts})`, `còn sống ${a.alive}, ${a.hand.length} thẻ`);
    ok(b.hand.length === n + (G.cur === b.i ? 1 : 0), "không ai bị người đã gục móc thẻ", `${n} → ${b.hand.length}`);
    ok(a.disc.includes(tongue) && all(a) + all(b) === cards, "thẻ đang dở về chồng bỏ, không mất lá nào", `${cards} → ${all(a) + all(b)}`);
    ok(!G.over && !G.stack.length && G.cur !== a.i, "lượt sang người kế");
  }
}

/* ================= 5. Dữ liệu 12 bộ thẻ ================= */
head("5. Dữ liệu thẻ");
{
  ok(CHARS.length === 12, "đủ 12 tướng", "thấy " + CHARS.length);
  const bad = CHARS.filter(c => c.deck.reduce((s, d) => s + d.n, 0) !== 28);
  ok(bad.length === 0, "mỗi tướng đúng 28 thẻ", bad.map(c => c.id + "=" + c.deck.reduce((s, d) => s + d.n, 0)).join(","));
  const dupHue = new Set(CHARS.map(c => c.hue));
  ok(dupHue.size === 12, "12 màu nhận diện khác nhau");
  const known = new Set(["dmg", "dmgEach", "dmgAll", "heal", "healHit", "draw", "bolt", "ward", "onBreak",
    "form", "killWard", "killWardAll", "stealWard", "copyWard", "eatWard", "swapHp", "recall", "roar",
    "discard", "discardEach", "stealHand", "mindPlay", "pick", "pickHand", "byForm", "buffDmg", "echoNext", "compliment", "mna", "hide", "charm", "dmgBare"]);
  const unknown = [];
  CHARS.forEach(c => c.deck.forEach(d => Object.keys(d.fx).forEach(k => { if (!known.has(k)) unknown.push(c.id + "." + d.id + "." + k); })));
  ok(unknown.length === 0, "không có hiệu ứng lạ", unknown.join(","));
  const noText = [];
  CHARS.forEach(c => c.deck.forEach(d => { if (!d.d || !d.name || !d.ic) noText.push(c.id + "." + d.id); }));
  ok(noText.length === 0, "thẻ nào cũng có tên, icon và mô tả tiếng Việt", noText.join(","));
  const setCount = {};
  CHARS.forEach(c => { setCount[c.set] = (setCount[c.set] || 0) + 1; });
  ok(setCount.base === 4 && setCount.bg === 2 && setCount.mm === 6,
    "phân bộ đúng: 4 gốc + 2 Baldur's Gate + 6 Monster Madness", JSON.stringify(setCount));
}

console.log(`${fail ? "FAIL" : "PASS"}: Dungeon Mayhem rules, ${pass} checks, ${fail} failed`);
process.exit(fail ? 1 : 0);
