// Dungeon Mayhem: what cards do, in words. TAG is the short sign on a card; explain() is the full story shown when a
// card is picked up or looked at. Both follow dungeon-engine.js; change them together.
import { MAXHP, ROAR_DRAW } from './dungeon-cards.js';
import { t, loc } from './i18n.js';

export const TAG = loc({
  each: 'mỗi người', all: 'cả bàn', bare: 'không khiên', bear: 'dạng gấu', wolf: 'dạng sói',
  healHit: 'hút máu', onBreak: 'vỡ là nổ', killWard: 'phá khiên', killWardAll: 'quét khiên', stealWard: 'cướp khiên', copyWard: 'sao khiên', eatWard: 'ăn khiên',
  swapHp: 'đổi máu', recall: 'lấy lại thẻ', roar: 'đổi tay bài', discard: 'bắt bỏ thẻ', discardEach: 'cả bàn bỏ thẻ', stealHand: 'móc thẻ', mindPlay: 'chơi thẻ họ',
  pick: 'móc túi', pickHand: 'lấy thẻ họ', byForm: 'tùy dạng', echoNext: 'đòn lan', buffDmg: 'thêm đòn', compliment: 'bắt khen', mna: 'cả bàn chọn', charm: 'bỏ bùa', hide: 'ẩn mình',
});

// One line per effect: [symbol, colour, text].
export function explain(fx) {
  const L = [];
  const add = (ic, cls, text) => L.push([ic, cls, text]);
  if (fx.dmg) add('sword', 's-dmg', t`Gây ${fx.dmg} sát thương cho một người bạn chọn. Khiên của họ chịu trước, còn dư mới vào máu.`);
  if (fx.dmgEach) add('sword', 's-dmg', t`Mỗi đối thủ chịu ${fx.dmgEach} sát thương, kể cả người đang ẩn mình.`);
  if (fx.dmgAll) add('sword', 's-dmg', t`Tất cả mọi người chịu ${fx.dmgAll} sát thương, kể cả bạn.`);
  if (fx.dmgBare) add('sword', 's-dmg', t`Mỗi đối thủ không có khiên chịu ${fx.dmgBare} sát thương.`);
  if (fx.healHit) add('heart', 's-heal', t('Bạn hồi số máu bằng sát thương thẻ này vừa gây ra.'));
  if (fx.ward) add('shield', 's-ward', t`Đứng lại trước mặt bạn với ${fx.ward} khiên, đỡ đòn thay bạn tới khi vỡ.`);
  if (fx.onBreak) add('skull', 's-sp', t`Ai làm vỡ khiên này chịu ${fx.onBreak.dmg} sát thương.`);
  if (fx.heal) add('heart', 's-heal', t`Hồi ${fx.heal} máu, tối đa ${MAXHP}.`);
  if (fx.draw) add('deck', 's-draw', t`Rút ngay ${fx.draw} thẻ.`);
  if (fx.bolt) add('bolt', 's-bolt', t`Được chơi thêm ${fx.bolt} thẻ trong lượt này.`);
  if (fx.form === 'bear') add('bear', 's-sp', t('Dạng gấu: mọi thẻ hồi máu của bạn hồi thêm 1. Mỗi lúc chỉ giữ một dạng.'));
  if (fx.form === 'wolf') add('wolf', 's-sp', t('Dạng sói: mọi đòn đánh một người của bạn thêm 1 sát thương. Mỗi lúc chỉ giữ một dạng.'));
  if (fx.byForm) add('paw', 's-sp', t`Tùy dạng đang giữ: gấu thì hồi ${fx.byForm.bear.heal} máu, sói thì gây ${fx.byForm.wolf.dmg} sát thương, chưa biến hình thì rút ${fx.byForm.none.draw} thẻ.`);
  if (fx.killWard) add('hammer', 's-sp', t('Phá thẳng một khiên bất kỳ trên bàn, dày mấy cũng vỡ.'));
  if (fx.killWardAll) add('hammer', 's-sp', t('Phá mọi khiên trên bàn, kể cả của bạn.'));
  if (fx.stealWard) add('hand', 's-ward', t('Lấy một khiên của đối thủ về trước mặt bạn, vết nứt giữ nguyên.'));
  if (fx.copyWard) add('mirror', 's-ward', t('Bạn có một bản sao còn nguyên của một khiên đối thủ.'));
  if (fx.eatWard) add('cube', 's-heal', t('Phá một khiên của đối thủ và hồi máu bằng số khiên nó còn lại.'));
  if (fx.swapHp) add('swap', 's-sp', t('Đổi toàn bộ số máu với một đối thủ. Khiên hai bên giữ nguyên.'));
  if (fx.recall) add('book', 's-draw', t('Chọn một thẻ trong chồng bỏ của bạn để lấy về tay.'));
  if (fx.roar) add('roar', 's-sp', t`Mọi người bỏ hết bài trên tay rồi rút ${ROAR_DRAW} thẻ mới.`);
  if (fx.discard) add('cloud', 's-sp', t`Một đối thủ bỏ ${fx.discard} thẻ ngẫu nhiên trên tay.`);
  if (fx.discardEach) add('cloud', 's-sp', t`Mỗi đối thủ bỏ ${fx.discardEach} thẻ ngẫu nhiên trên tay.`);
  if (fx.stealHand) add('hand', 's-draw', t('Lấy một thẻ ngẫu nhiên trên tay một đối thủ.'));
  if (fx.mindPlay) add('brain', 's-sp', t('Xem bài trên tay một đối thủ và chơi ngay một thẻ của họ.'));
  if (fx.pick) add('hand', 's-sp', t('Lật thẻ trên cùng bộ bài của một đối thủ và chơi nó ngay.'));
  if (fx.pickHand) add('bow', 's-draw', t('Lấy thẻ trên cùng bộ bài của một đối thủ về tay bạn.'));
  if (fx.buffDmg) add('bow', 's-dmg', t`Mỗi thẻ tấn công bạn chơi trong lượt này thêm ${fx.buffDmg} sát thương.`);
  if (fx.echoNext) add('roar', 's-sp', t('Trong lượt này, đòn đánh một người của bạn trúng mọi đối thủ.'));
  if (fx.charm) add('eye', 's-sp', t('Tới đầu lượt sau, mỗi khi đối thủ đánh một người, bạn là người chọn ai chịu đòn.'));
  if (fx.mna) add('people', 's-sp', t('Lần lượt từng người, bắt đầu từ bạn, chọn đánh 1, hồi 1 hoặc rút 1. Bạn làm theo mọi lựa chọn.'));
  if (fx.compliment) add('people', 's-sp', t('Mỗi đối thủ chọn: bỏ 1 thẻ để khen bạn, hoặc chịu 2 sát thương.'));
  if (fx.hide) add('mask', 's-ward', t('Không ai nhắm vào bạn được tới đầu lượt sau. Đòn đánh cả bàn vẫn trúng.'));
  return L;
}
