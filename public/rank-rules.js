// What a ranked ladder is played by, in words, for the page where people look for a match and the room they meet in.
// The rules come from the server ({ o: the options, secs: the clocks }), so what is written here is what is dealt.
import { t, loc } from './i18n.js';
import { MODE_NAME, MODE_HINT, modeRules } from './cm-cards.js';
import { PACKS as WEST, ROLESETS, rules as westRules } from './mien-tay.js';
import { ROLE } from './mien-tay-art.js';
import { PACKS as CATS } from './meo-min-cards.js';
import { rules as catRules } from './meo-min.js';
import { PACKS as VAULT, rules as vaultRules } from './dungeon.js';
import { heroesFor } from './dungeon-cards.js';
import { PACKS as COURT, rules as courtRules } from './coup.js';
import { PACKS as RACE, rules as raceRules } from './ca-ngua.js';
import { PACKS as TYCOON, rules as tycoonRules } from './ty-phu.js';
import { PACKS as HAUNTED, rules as hauntedRules } from './dung-vao.js';
import { DECK } from './dung-vao-data.js';
import { ROLES, PRESETS } from './ws-roles.js';

const DODGE = loc({ n: 'Dodge City', d: '15 nhân vật mới như Molly Stark, Vera Custer, Doc Holyday, và 40 lá bài mới, trong đó 14 lá xanh lá đặt trước mặt để dành dùng sau.' }, ['n', 'd']);
const pack = (list, k) => list.find((x) => x.k === k);
// The expansion behind a ladder: { n, d }, or null for the plain rules.
export function modeInfo(game, mode) {
  if (!mode) return null;
  if (game === 'xep-mau') return { n: MODE_NAME[mode], d: MODE_HINT[mode] };
  if (game === 'mien-tay') return mode === 'dodge' ? DODGE : pack(WEST, mode);
  return pack({ 'meo-min': CATS, 'ham-nguc': VAULT, coup: COURT, 'ca-ngua': RACE, 'ty-phu': TYCOON, 'dung-vao': HAUNTED }[game], mode);
}
const some = (list) => Object.entries(list).map(([n, k]) => (k > 1 ? `${n} ×${k}` : n)).join(', ');
const count = (list) => list.reduce((a, x) => ((a[x] = (a[x] || 0) + 1), a), {});

// Returns { play: how it goes, set: what is fixed for this ladder }, two lists of sentences.
export function ladderRules(game, { o, secs }, solo, bans) {
  const set = [];
  const clock = () => set.push(secs.ask ? t`Mỗi lượt tối đa ${secs.turn} giây, trả lời tối đa ${secs.ask} giây. Hết giờ máy làm thay.` : t`Mỗi lượt tối đa ${secs.turn} giây. Hết giờ máy làm thay.`);
  switch (game) {
    case 'xep-mau':
      set.push(t`Mỗi người ${o.hand} lá lúc đầu.`);
      if (!o.nomercy) {
        if (o.stack) set.push(t`Cộng dồn: bị lá rút thì đè được bằng lá rút, người cuối cùng rút hết.`);
        if (o.challenge) set.push(t`Được thách thức lá Wild bắt rút: đánh sai thì người đánh rút, thách sai thì bạn rút thêm 2.`);
      }
      if (o.noWildLast) set.push(t`Không được kết thúc bằng lá Wild.`);
      if (o.catchCall) set.push(t`Quên hô UNO mà bị bắt lỗi thì rút 2 lá.`);
      if (o.cap) set.push(t`Xào bài đủ ${7} lần thì ván dừng, ai còn ít lá nhất thắng.`);
      clock();
      return { play: modeRules(o), set };
    case 'mien-tay':
      if (!solo) set.push(t`Vai: ${some(Object.fromEntries(Object.entries(count(ROLESETS[o.seats])).map(([r, n]) => [ROLE[r].n, n])))}.`);
      if (o.cap) set.push(solo ? t`Xào bài đủ ${7} lần thì ván dừng, ai còn nhiều máu hơn thắng.` : t`Xào bài đủ ${7} lần thì ván dừng, phe nào còn nhiều máu nhất so với lúc đầu thắng.`);
      clock();
      return { play: westRules(), set };
    case 'meo-min':
      set.push(t`Có ${o.react} giây để Nope.`);
      clock();
      return { play: catRules(), set };
    case 'ham-nguc': {
      const out = bans.filter((x) => x.startsWith('hero:')).map((x) => x.slice(5));
      set.push(t`Tướng được chọn: ${heroesFor(o, o.seats, out).map((c) => c.name).join(', ')}.`, t`Chọn tướng trong ${secs.pick} giây.`);
      if (o.zoi && !solo) set.push(t`Bàn từ 5 người: chỉ đánh được người ngồi sát hai bên, trừ đòn đánh cả bàn.`);
      if (o.cap) set.push(t`Hết vòng ${40} thì ai có máu + khiên nhiều nhất thắng.`);
      clock();
      return { play: vaultRules(), set };
    }
    case 'coup':
      set.push(t`Có ${o.react} giây để Challenge hoặc Block.`);
      clock();
      return { play: courtRules(), set };
    case 'ca-ngua':
      set.push(o.dice === 2 ? t`Hai xúc xắc: đôi bất kỳ hoặc cặp 1 và 6 thì ra quân.` : t`Một xúc xắc: 1 hoặc 6 thì ra quân.`, t`Ai đưa ${o.need} ngựa lên chuồng trước thì thắng.`);
      clock();
      return { play: raceRules(o), set };
    case 'ty-phu':
      set.push(t`Hết ${o.rounds} vòng, ai có tổng tài sản lớn nhất thì thắng.`, t`Đất không ai mua thì đấu giá. Không được trao đổi.`);
      clock();
      return { play: tycoonRules(o).slice(0, 3), set };
    case 'dung-vao':
      set.push(solo ? t`Mỗi ván ${DECK[2][0]} loại bài.` : t`Mỗi ván ${DECK[3][0]} đến ${DECK[5][0]} loại bài, tùy số người.`);
      clock();
      return { play: hauntedRules(o), set };
    case 'ma-soi': {
      const roles = (n) => some(Object.fromEntries(Object.entries(PRESETS[n]).filter(([r]) => !bans.includes('role:' + r)).map(([r, k]) => [ROLES[r].n, k])));
      return {
        play: [t`Ban đêm, ai có vai được gọi thì hành động. Ban ngày cả làng bàn bạc rồi bỏ phiếu treo cổ một người.`, t`Dân làng thắng khi hết sói. Sói thắng khi số sói bằng số người còn lại.`],
        set: [
          ...[8, 10, 12, 16].map((n) => t`Vai khi có từ ${n} người: ${roles(n)}, còn lại là Dân làng.`),
          o.reveal ? t`Ai chết thì lật vai.` : t`Ai chết cũng giữ kín vai.`,
          t`Ban đêm ${secs.night} giây mỗi lần gọi, thảo luận ${o.dayLen} giây, bỏ phiếu ${secs.vote} giây.`,
        ],
      };
    }
  }
  return { play: [], set };
}
