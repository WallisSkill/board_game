// BANG!: card texts, card faces, character portraits and role badges.
// Pictures come from art/mien-tay/manifest.js; a key with no picture falls back to the flat SVG drawn here.
import { MT_IMG } from './art/mien-tay/manifest.js';
import { loc } from './i18n.js';

// Names changed after the portraits were painted: four characters show the picture that suits their new name better.
const SWAP = {
  char: { 'chi-dao': 'mat-ung', 'mat-ung': 'chi-dao', 'co-dan': 'ong-mo', 'ong-mo': 'co-dan' }, // Jesse Jones, Rose Doolan, Greg Digger, Elena Fuente
};
const art = (kind, k) => SWAP[kind]?.[k] || k;
// decoding=sync: the page is redrawn on every server push, and async decoding would make pictures blink.
const pic = (kind, k) => (MT_IMG[kind]?.[art(kind, k)] ? `<img src="${MT_IMG[kind][art(kind, k)]}" alt="" decoding="sync" draggable="false">` : '');
export const fxImg = (k) => MT_IMG.fx?.[k] || '';
export const allImgs = () => ['card', 'fx', 'event', 'item'].flatMap((kind) => Object.values(MT_IMG[kind] || {}));

// c: card colour family (atk attack, def defence, heal, act action, eq equipment, gun weapon)
export const CARD = loc({
  shot: { n: 'Bang!', c: 'atk', d: 'Bắn một người trong tầm súng. Họ phải đánh Missed!, không thì mất 1 máu. Mỗi lượt được 1 lần.' },
  dodge: { n: 'Missed!', c: 'def', d: 'Chỉ dùng khi bị tấn công: né một phát Bang!, Knife hoặc Gatling.' },
  beer: { n: 'Beer', c: 'heal', d: 'Hồi 1 máu. Uống được cả lúc sắp gục để sống lại. Vô dụng khi chỉ còn 2 người.' },
  saloon: { n: 'Saloon', c: 'heal', d: 'Mọi người còn sống hồi 1 máu.' },
  store: { n: 'General Store', c: 'act', d: 'Lật số lá bằng số người còn sống. Lần lượt từ bạn, mỗi người chọn 1 lá.' },
  duel: { n: 'Duel', c: 'atk', d: 'Thách một người bất kỳ. Hai bên lần lượt bỏ Bang!, ai hết trước mất 1 máu.' },
  volley: { n: 'Gatling', c: 'atk', d: 'Bắn mọi người khác: ai không có Missed! mất 1 máu.' },
  ambush: { n: 'Indians!', c: 'atk', d: 'Mọi người khác phải bỏ 1 lá Bang!, không thì mất 1 máu.' },
  steal: { n: 'Panic!', c: 'act', d: 'Lấy 1 lá trên tay (ngẫu nhiên) hoặc 1 món trước mặt của người ở khoảng cách 1.' },
  sabot: { n: 'Cat Balou', c: 'act', d: 'Bắt một người bất kỳ bỏ 1 lá trên tay (ngẫu nhiên) hoặc 1 món trước mặt.' },
  mail: { n: 'Stagecoach', c: 'act', d: 'Rút 2 lá.' },
  coach: { n: 'Wells Fargo', c: 'act', d: 'Rút 3 lá.' },
  jail: { n: 'Jail', c: 'eq', d: 'Đặt trước mặt một người (trừ Cảnh sát trưởng). Đầu lượt họ rút kiểm tra: ♥ thì thoát, còn lại mất lượt.' },
  dyn: { n: 'Dynamite', c: 'eq', d: 'Đặt trước mặt bạn. Đầu lượt rút kiểm tra: ♠ từ 2 tới 9 thì nổ, mất 3 máu; không thì chuyền cho người kế tiếp.' },
  barrel: { n: 'Barrel', c: 'eq', d: 'Khi bị bắn, rút kiểm tra: ♥ thì coi như đã đánh Missed!' },
  scope: { n: 'Scope', c: 'eq', d: 'Bạn nhìn mọi người gần hơn 1.' },
  horse: { n: 'Mustang', c: 'eq', d: 'Mọi người nhìn bạn xa hơn 1.' },
  w1: { n: 'Volcanic', c: 'gun', d: 'Tầm 1. Đánh Bang! bao nhiêu lần tùy thích trong lượt.' },
  w2: { n: 'Schofield', c: 'gun', d: 'Tầm bắn 2.' },
  w3: { n: 'Remington', c: 'gun', d: 'Tầm bắn 3.' },
  w4: { n: 'Rev. Carabine', c: 'gun', d: 'Tầm bắn 4.' },
  w5: { n: 'Winchester', c: 'gun', d: 'Tầm bắn 5.' },
  whiskey: { n: 'Whisky', c: 'heal', d: 'Bỏ kèm 1 lá khác trên tay để hồi 2 máu. Không cứu được lúc sắp gục.' },
  trap: { n: 'Bẫy thú', c: 'eq', d: 'Đặt trước mặt người khác. Đầu lượt họ rút kiểm tra: ♣ thì mất 1 máu. Bẫy bị bỏ sau đó.' },
  hide: { n: 'Escape', c: 'def', d: 'Chỉ dùng khi bị tấn công: thoát Gatling, Indians! hoặc Duel.' },
  knife: { n: 'Knife', c: 'atk', d: 'Tấn công người ở khoảng cách 1. Không tính vào giới hạn Bang!; né bằng Missed!' },
  shotgun: { n: 'Shotgun', c: 'gun', d: 'Tầm 2. Phát Bang! của bạn không bị Barrel chặn.' },
  swap: { n: 'Đổi chác', c: 'act', d: 'Lấy 1 lá ngẫu nhiên trên tay một người, rồi trả họ 1 lá ngẫu nhiên của bạn.' },
  fire: { n: 'Brawl', c: 'act', d: 'Bỏ kèm 1 lá khác trên tay: mọi người khác mất 1 lá trên tay, hết bài thì mất 1 lá trước mặt.' },
}, ['n', 'd']);

export const CHAR = loc({
  'ba-rau': { n: 'Kit Carlson', d: 'Đầu lượt: xem 3 lá trên cùng của chồng bài, chọn 2 lá để rút, lá còn lại đặt lại lên trên.' },
  bart: { n: 'Bart Cassidy', d: 'Mỗi khi mất 1 máu, rút 1 lá.' },
  gringo: { n: 'El Gringo', d: 'Mỗi khi mất 1 máu vì lá bài của người khác, lấy 1 lá ngẫu nhiên trên tay người đó.' },
  jour: { n: 'Jourdonnais', d: 'Luôn có sẵn một Barrel. Có thêm Barrel thật thì được rút kiểm tra hai lần.' },
  pedro: { n: 'Pedro Ramirez', d: 'Đầu lượt được rút lá đầu tiên từ chồng bỏ thay vì chồng bài.' },
  'bay-tia': { n: 'Slab the Killer', d: 'Người bị bạn bắn phải đánh 2 lá Missed! mới né được một phát Bang!' },
  'sau-bac': { n: 'Black Jack', d: 'Đầu lượt, lật cho mọi người xem lá thứ hai vừa rút: ♥ hoặc ♦ thì rút thêm 1 lá.' },
  'chin-bai': { n: 'Suzy Lafayette', d: 'Hễ hết bài trên tay là rút ngay 1 lá.' },
  'mat-ung': { n: 'Rose Doolan', d: 'Luôn nhìn mọi người gần hơn 1, như có sẵn một Scope.' },
  'ut-gan': { n: 'Calamity Janet', d: 'Dùng được Bang! thay cho Missed!, và Missed! thay cho Bang!' },
  'bon-thep': { n: 'Paul Regret', d: 'Mọi người luôn nhìn bạn xa hơn 1, như có sẵn một Mustang.' },
  'tu-nhan': { n: 'Sid Ketchum', d: 'Trong lượt mình hoặc lúc sắp gục, bỏ 2 lá để hồi 1 máu, bao nhiêu lần cũng được.' },
  'thay-dong': { n: 'Lucky Duke', d: 'Mỗi khi rút kiểm tra, lật 2 lá và lấy lá có lợi hơn.' },
  'chi-dao': { n: 'Jesse Jones', d: 'Đầu lượt được rút lá đầu tiên từ tay một người khác (ngẫu nhiên).' },
  'hai-lua': { n: 'Vulture Sam', d: 'Khi có người bị loại, lấy hết bài trên tay và trước mặt họ.' },
  'be-le': { n: 'Willy the Kid', d: 'Đánh bao nhiêu lá Bang! trong lượt cũng được.' },
  'co-sao': { n: 'Molly Stark', d: 'Mỗi khi dùng Missed!, Beer hoặc Bang! ngoài lượt mình, rút 1 lá.', pack: 1 },
  'lao-tho': { n: 'Sean Mallory', d: 'Cuối lượt được giữ tới 10 lá trên tay.', pack: 1 },
  'tam-thuoc': { n: 'Tequila Joe', d: 'Mỗi lá Beer hồi cho bạn 2 máu thay vì 1.', pack: 1 },
  'ong-mo': { n: 'Elena Fuente', d: 'Dùng được bất kỳ lá nào trên tay làm Missed!', pack: 1 },
  'co-dan': { n: 'Greg Digger', d: 'Mỗi khi có người khác bị loại, hồi 2 máu.', pack: 1 },
  'lao-san': { n: 'Herb Hunter', d: 'Mỗi khi có người khác bị loại, rút 2 lá.', pack: 1 },
  'chu-tiem': { n: 'Pixie Pete', d: 'Đầu lượt rút 3 lá thay vì 2.', pack: 1 },
  'ke-la': { n: 'Apache Kid', d: 'Lá ♦ của người khác không có tác dụng với bạn, trừ trong Duel.', pack: 1 },
  'ba-goa': { n: 'Belle Star', d: 'Trong lượt của bạn, mọi lá trước mặt người khác mất tác dụng.', pack: 1 },
  'cuoi-khay': { n: 'Chuck Wengam', d: 'Trong lượt mình, chịu mất 1 máu để rút 2 lá, bao nhiêu lần cũng được, trừ máu cuối cùng.', pack: 1 },
  'so-hien': { n: 'Vera Custer', d: 'Đầu lượt, chọn một người còn sống và dùng tài của họ tới lượt sau.', pack: 1 },
  'hong-quan': { n: 'Madam Yto', d: 'Mỗi khi có người uống Beer, kể cả bạn, rút 1 lá.', gold: 1 },
}, ['n', 'd']);

export const EVENT = loc({
  calm: { n: 'The Doctor', d: 'Lúc lật thẻ: những người ít máu nhất hồi 1 máu.' },
  heat: { n: 'The Reverend', d: 'Beer không có tác dụng.' },
  rain: { n: 'Train Arrival', d: 'Đầu lượt mỗi người rút thêm 1 lá.' },
  dust: { n: 'Ambush', d: 'Mọi khoảng cách đều bằng 1.' },
  fest: { n: 'Shootout', d: 'Mỗi lượt được đánh thêm 1 lá Bang!' },
  moon: { n: 'Blessing', d: 'Mọi lá bài đều coi như ♥.' },
  sunday: { n: 'The Sermon', d: 'Không ai được dùng Bang! trong lượt của mình.' },
  rail: { n: 'Lasso', d: 'Mọi lá trước mặt mọi người mất tác dụng.' },
  snake: { n: 'The Curse', d: 'Mọi lá bài đều coi như ♠.' },
  brew: { n: 'Hangover', d: 'Mọi nhân vật mất tài riêng.' },
  drought: { n: 'Thirst', d: 'Đầu lượt mỗi người chỉ rút 1 lá.' },
  bounty: { n: 'The Daltons', d: 'Lúc lật thẻ: ai có lá trước mặt thì mất 1 lá ngẫu nhiên trong số đó.' },
  dusk: { n: 'High Noon', d: 'Thẻ cuối, giữ tới hết ván: đầu lượt mỗi người mất 1 máu.' },
}, ['n', 'd']);

export const ITEM = loc({
  whistle: { n: 'Union Pacific', d: 'Rút 1 lá.' },
  tonic: { n: 'Rhum', d: 'Hồi 1 máu.' },
  map: { n: 'Bản đồ kho báu', d: 'Rút 2 lá.' },
  bullet: { n: 'Đạn bạc', d: 'Lượt này, Bang! của bạn cần thêm 1 Missed! mới né được.' },
  spurs: { n: 'Đinh thúc ngựa', d: 'Giữ trước mặt: đánh Bang! thêm 1 lần mỗi lượt.' },
  charm: { n: 'Horseshoe', d: 'Giữ trước mặt: lần đầu sắp gục, Horseshoe vỡ và bạn còn 1 máu.' },
  lens: { n: 'Binocular', d: 'Giữ trước mặt: nhìn mọi người gần hơn 1.' },
  boots: { n: 'Boots', d: 'Giữ trước mặt: mọi người nhìn bạn xa hơn 1.' },
  vest: { n: 'Áo da bò', d: 'Giữ trước mặt: +1 máu tối đa và hồi 1 máu.' },
}, ['n', 'd']);
export const COST = { whistle: 1, tonic: 2, map: 2, bullet: 2, spurs: 3, charm: 3, lens: 3, boots: 3, vest: 4 };

export const ROLE = loc({
  sheriff: { n: 'Cảnh sát trưởng', d: 'Lộ mặt và có thêm 1 máu. Thắng khi mọi Kẻ cướp và Kẻ phản bội bị loại.' },
  deputy: { n: 'Phó cảnh sát', d: 'Bảo vệ Cảnh sát trưởng, thắng cùng phe luật pháp. Cẩn thận: Cảnh sát trưởng bắn nhầm bạn sẽ mất sạch bài.' },
  outlaw: { n: 'Kẻ cướp', d: 'Hạ Cảnh sát trưởng là thắng. Ai hạ được một Kẻ cướp được thưởng 3 lá.' },
  traitor: { n: 'Kẻ phản bội', d: 'Phải là người cuối cùng còn sống: dọn sạch mọi người, Cảnh sát trưởng sau cùng.' },
}, ['n', 'd']);

const INK = '#3a2418';
const ICON = {
  shot: `<path d="M6 24h34l3-3h9v9h-9l-2 4H28l-5 15H12l5-15H6z" fill="${INK}"/><circle cx="30" cy="29" r="4.5" fill="#c9a36a"/><path d="M53 19l6-7-1 8 6 2-6 3 3 7-7-5-2 6-1-7z" fill="#ffb703"/>`,
  dodge: `<path d="M8 52C14 28 34 14 54 20" fill="none" stroke="#3d6fb0" stroke-width="6" stroke-linecap="round"/><path d="M47 11l12 9-13 5z" fill="#3d6fb0"/><g transform="rotate(-18 28 40)"><rect x="18" y="37" width="18" height="7" rx="3.5" fill="${INK}"/><rect x="31" y="37" width="5" height="7" rx="2.5" fill="#e2a83a"/></g><path d="M8 34h8M6 42h8" stroke="#c9a36a" stroke-width="3" stroke-linecap="round"/>`,
  beer: `<path d="M14 20h28v32a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="#e2a83a"/><path d="M42 26h6a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6h-6v-5h5a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-5z" fill="#c98a2a"/><path d="M12 20c0-6 6-9 10-7 2-4 10-4 12 0 4-2 10 1 10 7v4H12z" fill="#fff8e7"/><path d="M22 30v20M30 30v20M38 30v20" stroke="#f6c86a" stroke-width="2.5"/>`,
  saloon: `<path d="M6 12h52v7H6z" fill="#8a5a35"/><path d="M9 22h21v26c-7 4-14 4-21 0z" fill="#b07a45"/><path d="M34 22h21v26c-7 4-14 4-21 0z" fill="#b07a45"/><path d="M13 28h13M13 34h13M13 40h13M38 28h13M38 34h13M38 40h13" stroke="#7a4b26" stroke-width="2.5"/><path d="M12 56h40" stroke="${INK}" stroke-width="3"/>`,
  store: `<path d="M6 12h52l-4 13H10z" fill="#c8442f"/><path d="M15 12l-2 13M25 12l-1 13M39 12l1 13M49 12l2 13" stroke="#fff3dc" stroke-width="4"/><rect x="13" y="31" width="38" height="23" rx="2" fill="#b07a45"/><path d="M13 42h38M32 31v23" stroke="#7a4b26" stroke-width="3"/>`,
  duel: `<g transform="rotate(32 32 32)"><path d="M4 28h30l3-3h7v8h-7l-2 3H24l-4 12h-8l4-12H4z" fill="${INK}"/></g><g transform="translate(64 0) scale(-1 1) rotate(32 32 32)"><path d="M4 28h30l3-3h7v8h-7l-2 3H24l-4 12h-8l4-12H4z" fill="#7a4b26"/></g><circle cx="32" cy="14" r="5" fill="#ffb703"/>`,
  volley: [[6, 10], [28, 6], [46, 14], [12, 30], [34, 28], [20, 48], [42, 44]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(35)"><rect width="14" height="7" rx="3.5" fill="${INK}"/><rect x="9" width="5" height="7" rx="2.5" fill="#e2a83a"/></g>`).join(''),
  ambush: `<path d="M5 52c0-12 8-18 14-16 2-10 16-14 22-6 8-4 17 4 15 12 4 2 4 10 2 10z" fill="#4f8a3a"/><path d="M13 48c4-6 10-6 12 0M38 48c4-6 10-6 12 0" fill="none" stroke="#2f5a24" stroke-width="3"/><ellipse cx="25" cy="39" rx="4.5" ry="2.8" fill="#fff"/><ellipse cx="39" cy="39" rx="4.5" ry="2.8" fill="#fff"/><circle cx="25" cy="39" r="1.8" fill="#1a0b0b"/><circle cx="39" cy="39" r="1.8" fill="#1a0b0b"/>`,
  steal: `<path d="M18 28c0-6 5-10 14-10s14 4 14 10l4 20a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#b07a45"/><path d="M25 18l7-9 7 9z" fill="#8a5a35"/><path d="M24 20h16" stroke="${INK}" stroke-width="3"/><circle cx="32" cy="40" r="8" fill="#e2a83a"/><path d="M52 18l8-5M54 27h8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  sabot: `<g transform="rotate(-30 32 34)"><rect x="28" y="22" width="8" height="36" rx="3" fill="#8a5a35"/><rect x="14" y="10" width="36" height="14" rx="3" fill="#5a4636"/></g><path d="M46 46l8-4M47 54h9M40 57l2 6" stroke="#c8442f" stroke-width="3" stroke-linecap="round"/>`,
  mail: `<rect x="8" y="16" width="48" height="32" rx="3" fill="#f6ead0" stroke="#8a5a35" stroke-width="3"/><path d="M8 18l24 18 24-18" fill="none" stroke="#8a5a35" stroke-width="3"/><circle cx="32" cy="36" r="5" fill="#c8442f"/>`,
  coach: `<path d="M12 12h34l7 10v18H7V22z" fill="#8a5a35"/><rect x="15" y="18" width="11" height="9" fill="#f6ead0"/><rect x="30" y="18" width="11" height="9" fill="#f6ead0"/><path d="M9 8h38" stroke="${INK}" stroke-width="3"/><circle cx="18" cy="46" r="8" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="44" cy="46" r="8" fill="none" stroke="${INK}" stroke-width="4"/><path d="M18 38v16M10 46h16M44 38v16M36 46h16" stroke="${INK}" stroke-width="2"/>`,
  jail: `<rect x="8" y="8" width="48" height="48" rx="4" fill="#5a4636"/><rect x="12" y="12" width="40" height="40" fill="#2a1f19"/><path d="M20 10v44M29 10v44M38 10v44M47 10v44M10 32h44" stroke="#9aa3ad" stroke-width="4"/>`,
  dyn: `<g transform="rotate(-15 32 38)"><rect x="13" y="24" width="11" height="32" rx="3" fill="#c8442f"/><rect x="26" y="24" width="11" height="32" rx="3" fill="#e0603f"/><rect x="39" y="24" width="11" height="32" rx="3" fill="#c8442f"/><rect x="11" y="34" width="41" height="5" fill="${INK}"/></g><path d="M31 23c0-8 8-10 12-14" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M45 9l3-6 1 6 6-1-5 4 5 3h-6l-1 6-2-6-5 2 4-5z" fill="#ffb703"/>`,
  barrel: `<path d="M18 8h28c6 8 6 40 0 48H18c-6-8-6-40 0-48z" fill="#b07a45"/><path d="M14 18h36M13 32h38M14 46h36" stroke="#5a4636" stroke-width="4"/><path d="M26 8c-2 16-2 32 0 48M38 8c2 16 2 32 0 48" stroke="#8a5a35" stroke-width="2" fill="none"/><path d="M30 2c-3 4-3 7 0 7s3-3 0-7z" fill="#8fd3ff"/>`,
  scope: `<g transform="rotate(-25 32 32)"><rect x="4" y="27" width="18" height="11" rx="2" fill="#5a4636"/><rect x="20" y="25" width="18" height="15" rx="2" fill="#c9a36a"/><rect x="36" y="21" width="22" height="23" rx="3" fill="#8a5a35"/><ellipse cx="58" cy="32.5" rx="3" ry="11" fill="#8fd3ff"/></g>`,
  horse: `<path d="M18 60V42c-6-3-9-9-6-15l10-13 3-9 5 6 4-2 14 13c4 4 4 10-1 12l-6-3-6 5v24z" fill="${INK}"/><circle cx="33" cy="21" r="2.2" fill="#f6ead0"/><path d="M24 8c8 6 12 16 9 30" fill="none" stroke="#7a4b26" stroke-width="5" stroke-linecap="round"/>`,
  w1: `<path d="M4 20h24l2-2h6v7h-6l-1 2H20l-3 10h-6l3-10H4z" fill="${INK}"/><path d="M22 36h24l2-2h6v7h-6l-1 2H38l-3 10h-6l3-10h-10z" fill="#7a4b26"/><circle cx="21" cy="23" r="3" fill="#c9a36a"/><circle cx="39" cy="39" r="3" fill="#c9a36a"/>`,
  w2: `<path d="M6 24h34l3-3h9v9h-9l-2 4H28l-5 15H12l5-15H6z" fill="#9aa3ad"/><circle cx="30" cy="29" r="4.5" fill="#5a4636"/><path d="M12 49h11l2-7" fill="none" stroke="#5a4636" stroke-width="3"/>`,
  w3: `<path d="M4 30h14l4-4h36v7H26l-4 4h-6l-4 12H4l4-12H4z" fill="#5a4636"/><rect x="40" y="23" width="6" height="4" fill="${INK}"/>`,
  w4: `<path d="M2 36l12-9h12v6h-4l-8 12H4z" fill="#8a5a35"/><rect x="20" y="27" width="42" height="5" fill="${INK}"/><rect x="22" y="32" width="16" height="4" fill="#8a5a35"/><path d="M28 36v5" stroke="${INK}" stroke-width="2.5"/>`,
  w5: `<path d="M2 38l12-9h12v6h-4l-8 12H4z" fill="#5a4636"/><rect x="20" y="29" width="42" height="5" fill="${INK}"/><rect x="24" y="18" width="24" height="7" rx="3.5" fill="${INK}"/><path d="M30 25v4M42 25v4" stroke="${INK}" stroke-width="2"/><circle cx="48" cy="21.5" r="2.5" fill="#8fd3ff"/>`,
  whiskey: `<path d="M27 6h10v12c6 4 8 8 8 14v22a4 4 0 0 1-4 4H23a4 4 0 0 1-4-4V32c0-6 2-10 8-14z" fill="#8a4a20"/><rect x="25" y="4" width="14" height="5" rx="1" fill="${INK}"/><rect x="21" y="34" width="22" height="14" fill="#f6ead0"/><path d="M26 38l4 6M30 38l-4 6M34 38l4 6M38 38l-4 6" stroke="#c8442f" stroke-width="2"/>`,
  trap: `<path d="M8 46h48" stroke="#5a4636" stroke-width="5"/><path d="M10 46c0-16 10-26 22-26s22 10 22 26" fill="none" stroke="#9aa3ad" stroke-width="5"/><path d="M14 42l4-7 4 7 4-7 4 7 4-7 4 7 4-7 4 7 4-7" fill="none" stroke="#9aa3ad" stroke-width="3"/><circle cx="32" cy="50" r="5" fill="#5a4636"/>`,
  hide: `<path d="M5 56c2-16 12-26 27-26s25 10 27 26z" fill="#8a7a6a"/><path d="M16 44l6-4M40 40l8 6" stroke="#6b5d50" stroke-width="3"/><path d="M22 30c0-5 4-9 10-9s10 4 10 9z" fill="${INK}"/><rect x="14" y="28" width="36" height="4" rx="2" fill="${INK}"/>`,
  knife: `<path d="M8 54l28-28 10-8-6 12-28 28z" fill="#c9d1d9"/><path d="M36 26l10-8-6 12z" fill="#9aa3ad"/><g transform="rotate(45 44 16)"><rect x="40" y="4" width="8" height="18" rx="2" fill="#8a5a35"/></g>`,
  shotgun: `<path d="M2 38l12-9h10v6h-4l-8 12H4z" fill="#8a5a35"/><rect x="20" y="25" width="42" height="5" fill="${INK}"/><rect x="20" y="31" width="42" height="5" fill="#5a4636"/><circle cx="60" cy="27.5" r="1.6" fill="#c9a36a"/><circle cx="60" cy="33.5" r="1.6" fill="#c9a36a"/>`,
  swap: `<path d="M10 22h38l-9-9M54 42H16l9 9" fill="none" stroke="#6b5a8e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  fire: `<path d="M32 4c4 12 18 16 18 32a18 18 0 0 1-36 0c0-8 4-12 8-16 0 6 2 10 6 10-2-10 0-18 4-26z" fill="#e5383b"/><path d="M32 30c2 6 10 8 10 16a10 10 0 0 1-20 0c0-4 2-6 4-8 0 3 2 5 4 5-1-5 0-9 2-13z" fill="#ffb703"/>`,
  back: `<circle cx="32" cy="32" r="22" fill="none" stroke="#e2a83a" stroke-width="3"/><path d="M32 14l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#e2a83a"/>`,
};
const EV_ICON = {
  calm: `<path d="M14 40a10 10 0 0 1 4-19 14 14 0 0 1 26 2 9 9 0 0 1 4 17z" fill="#f6ead0"/>`,
  heat: `<circle cx="32" cy="32" r="13" fill="#ffb703"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="30" y="4" width="4" height="9" rx="2" fill="#ffb703" transform="rotate(${a} 32 32)"/>`).join('')}`,
  rain: `<path d="M12 34a10 10 0 0 1 4-19 14 14 0 0 1 26 2 9 9 0 0 1 4 17z" fill="#c9d1d9"/><path d="M20 42l-3 8M32 42l-3 8M44 42l-3 8" stroke="#8fd3ff" stroke-width="4" stroke-linecap="round"/>`,
  dust: `<path d="M8 20c12-6 30 6 46 0M6 32c14-6 34 6 52 0M10 44c12-6 28 6 44 0" fill="none" stroke="#d9a066" stroke-width="5" stroke-linecap="round"/>`,
  fest: `<path d="M8 56L32 8l24 48z" fill="#c8442f"/><path d="M20 32h24M14 44h36" stroke="#ffd166" stroke-width="4"/><path d="M32 8V2l8 3-8 3" fill="#ffd166"/>`,
  moon: `<circle cx="32" cy="32" r="20" fill="#c8442f"/><circle cx="25" cy="26" r="4" fill="#a53526"/><circle cx="38" cy="38" r="3" fill="#a53526"/>`,
  sunday: `<path d="M20 48c0-18 4-30 12-30s12 12 12 30z" fill="#e2a83a"/><rect x="16" y="46" width="32" height="5" rx="2" fill="#c98a2a"/><circle cx="32" cy="54" r="4" fill="#c98a2a"/><rect x="30" y="10" width="4" height="9" fill="#c98a2a"/>`,
  rail: `<path d="M18 4L10 60M46 4l8 56" stroke="#9aa3ad" stroke-width="4"/><path d="M14 14h36M12 28h40M10 42h44M8 56h48" stroke="#8a5a35" stroke-width="5"/>`,
  snake: `<path d="M10 50c8 0 8-12 16-12s8 12 16 12 8-24 0-28-14 0-14-8 6-8 12-8" fill="none" stroke="#4f8a3a" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="14" r="5" fill="#4f8a3a"/><path d="M50 14h8M56 12l2 2-2 2" stroke="#c8442f" stroke-width="2"/>`,
  brew: ICON.whiskey,
  drought: `<rect x="6" y="20" width="52" height="34" rx="4" fill="#d9a066"/><path d="M14 26l8 10-4 8 8 6M40 24l-4 10 10 6-2 10M28 36h10" fill="none" stroke="#8a5a35" stroke-width="3"/>`,
  bounty: `<rect x="12" y="6" width="40" height="52" rx="2" fill="#f6ead0" stroke="#8a5a35" stroke-width="3"/><circle cx="32" cy="28" r="9" fill="#5a4636"/><rect x="18" y="42" width="28" height="4" fill="#c8442f"/><rect x="22" y="49" width="20" height="3" fill="#8a5a35"/>`,
  dusk: `<rect x="4" y="36" width="56" height="20" fill="#7a2030"/><path d="M14 36a18 18 0 0 1 36 0z" fill="#ff7a59"/><path d="M4 36h56" stroke="#ffd166" stroke-width="2"/><path d="M8 46h12M30 50h22" stroke="#4a1020" stroke-width="3"/>`,
};
const ITEM_ICON = {
  whistle: `<path d="M8 28h30a12 12 0 1 1-4 18H20a8 8 0 0 1-8-8z" fill="#c9a36a"/><rect x="8" y="24" width="10" height="8" fill="#9aa3ad"/><path d="M46 18l6-6M52 24l8-2" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  tonic: `<path d="M26 6h12v10c8 4 10 10 10 16v18a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V32c0-6 2-12 10-16z" fill="#4f8a3a"/><path d="M28 34h8v-6h4v6h-0 8v4h-8v8h-4v-8h-8z" fill="#f6ead0" transform="translate(-6 2)"/>`,
  map: `<path d="M6 14l16-6 20 6 16-6v42l-16 6-20-6-16 6z" fill="#f6ead0" stroke="#8a5a35" stroke-width="3"/><path d="M14 40c6-6 12 2 18-6s10-4 16-10" fill="none" stroke="#c8442f" stroke-width="3" stroke-dasharray="4 3"/><path d="M44 18l6 6M50 18l-6 6" stroke="#c8442f" stroke-width="3"/>`,
  bullet: `<g transform="rotate(-35 32 32)"><rect x="12" y="24" width="30" height="16" fill="#c9a36a"/><path d="M42 24h4a10 8 0 0 1 0 16h-4z" fill="#c9d1d9"/><rect x="8" y="22" width="6" height="20" rx="2" fill="#a07a40"/></g>`,
  spurs: `<circle cx="40" cy="32" r="12" fill="none" stroke="#9aa3ad" stroke-width="4"/>${[0, 60, 120, 180, 240, 300].map((a) => `<rect x="38.5" y="14" width="3" height="10" fill="#9aa3ad" transform="rotate(${a} 40 32)"/>`).join('')}<path d="M4 32h24" stroke="#8a5a35" stroke-width="6" stroke-linecap="round"/>`,
  charm: `<path d="M14 10v22a18 18 0 0 0 36 0V10h-9v22a9 9 0 0 1-18 0V10z" fill="#9aa3ad"/>${[[18, 18], [18, 30], [46, 18], [46, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${INK}"/>`).join('')}`,
  lens: `<circle cx="32" cy="32" r="18" fill="none" stroke="#c8442f" stroke-width="4"/><path d="M32 6v16M32 42v16M6 32h16M42 32h16" stroke="#c8442f" stroke-width="4"/><circle cx="32" cy="32" r="3" fill="#c8442f"/>`,
  boots: `<path d="M18 6h16v30l18 8c4 2 6 6 6 10v4H10V44l8-6z" fill="#7a4b26"/><path d="M18 18h16M18 26h16" stroke="#4f8a3a" stroke-width="3"/><path d="M10 54h48" stroke="${INK}" stroke-width="4"/>`,
  vest: `<path d="M22 6l10 10 10-10 12 8-4 40H14l-4-40z" fill="#8a5a35"/><path d="M32 16v38" stroke="#5a3a20" stroke-width="3"/><circle cx="28" cy="28" r="2" fill="#e2a83a"/><circle cx="28" cy="38" r="2" fill="#e2a83a"/><path d="M22 6l-4 14M42 6l4 14" stroke="#5a3a20" stroke-width="3"/>`,
};

const SUIT = { h: '♥', d: '♦', c: '♣', s: '♠' };
const rankName = (r) => (r <= 10 ? String(r) : 'JQKA'[r - 11]);
export const cardStr = (c) => `${rankName(c.r)}${SUIT[c.s]}`;
export const icon = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[art('card', k)] || ICON.back}</svg>`;
export const evIcon = (k) => pic('event', k) || `<svg viewBox="0 0 64 64" aria-hidden="true">${EV_ICON[k] || EV_ICON.calm}</svg>`;
export const itemSvg = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ITEM_ICON[k] || ICON.back}</svg>`; // for small chips
export const itemIcon = (k) => pic('item', k) || itemSvg(k);
const attr = (s) => String(s).replace(/"/g, '&quot;');

// A full card face. attrs go on the <button>, cls adds state classes.
export function cardFace(c, attrs = '', cls = '') {
  const d = CARD[c.k] || { n: c.k, c: 'act', d: '' };
  const red = c.s === 'h' || c.s === 'd';
  const img = pic('card', c.k);
  return `<button class="mtc ${d.c} ${img ? 'pic' : ''} ${cls}" ${attrs} title="${attr(d.n + ': ' + d.d)}" aria-label="${attr(d.n + ', ' + cardStr(c))}"><span class="cr${red ? ' red' : ''}">${rankName(c.r)}<i>${SUIT[c.s]}</i></span>${img || icon(c.k)}<b>${d.n}</b></button>`;
}
export const cardBack = (label = '') => `<span class="mtback">${pic('card', 'back') || icon('back')}${label ? `<b>${label}</b>` : ''}</span>`;
// A small chip for a card lying in front of a player. Always the SVG: the pictures are unreadable at 16px.
export function eqChip(c, attrs = '', cls = '') {
  const d = CARD[c.k] || { n: c.k, c: 'act', d: '' };
  return `<span class="mteq ${d.c} ${cls}" ${attrs} title="${attr(d.n + ': ' + d.d)}">${icon(c.k)}<span>${d.n}</span></span>`;
}

// Portraits: same face recipe, different hats, hair and whiskers.
const LOOK = {
  bart: { skin: '#dba577', hat: '#7a2f22', band: '#f2b705', beard: '#5a3a20', bg: '#c98a4a' },
  gringo: { skin: '#c48a58', hat: '#e2c27a', band: '#c8442f', stache: INK, bg: '#6f9a4a' },
  jour: { skin: '#e6b183', hat: '#6b4a2a', band: '#b8a58a', beard: '#b5652a', bg: '#a8794a' },
  pedro: { skin: '#b97f4f', hat: '#d9b45a', band: '#3d6fb0', stache: '#2a1a10', bg: '#d0694a' },
  'ba-rau': { skin: '#e0a878', hat: '#5a4636', band: '#c8442f', beard: '#7a7a7a', bg: '#d98b2b' },
  'co-sao': { skin: '#f1c9a0', hat: '#3d6fb0', band: '#f6ead0', hair: '#3a2418', bg: '#8fb3ff' },
  'lao-tho': { skin: '#c98e62', hat: '#8a5a35', band: '#3a2418', beard: '#e8e2d6', bg: '#b07a45' },
  'bay-tia': { skin: '#e8b48a', hat: INK, band: '#9aa3ad', stache: INK, eye: 1, bg: '#5a4636' },
  'sau-bac': { skin: '#f0c090', hat: '#9aa3ad', band: '#3a2418', stache: '#8a5a35', bg: '#c9d1d9' },
  'tam-thuoc': { skin: '#e9b98f', hat: '#f6ead0', band: '#4f8a3a', glasses: 1, stache: '#c9c3b6', bg: '#4f8a3a' },
  'chin-bai': { skin: '#f3cfa8', hat: '#6b5a8e', band: '#ffd166', hair: '#8a3a20', bg: '#b9a6e0' },
  'mat-ung': { skin: '#d29a6a', hat: '#7a4b26', band: '#ffd166', eye: 1, bg: '#e2a83a' },
  'ut-gan': { skin: '#f0c49a', hat: '#c8442f', band: INK, hair: INK, bg: '#ff9a7a' },
  'bon-thep': { skin: '#c08a5e', hat: '#3a3f47', band: '#9aa3ad', beard: INK, bg: '#9aa3ad' },
  'tu-nhan': { skin: '#e5b088', hat: '#d9c3a0', band: '#8a5a35', beard: '#ffffff', bg: '#d9c3a0' },
  'hong-quan': { skin: '#f5d0b0', hat: '#e78fd1', band: '#3a2418', hair: '#c8442f', bg: '#e78fd1' },
  'thay-dong': { skin: '#d9a77c', hat: '#2f4f4f', band: '#e2a83a', beard: '#5a4636', glasses: 1, bg: '#2f7f7a' },
  'chi-dao': { skin: '#e8b890', hat: INK, band: '#c8442f', hair: INK, bandana: '#c8442f', bg: '#c8442f' },
  'hai-lua': { skin: '#d8a070', hat: '#e2c17a', band: '#7a4b26', stache: '#5a3a20', bg: '#ffd166' },
  'be-le': { skin: '#f3d0aa', hat: '#4f8a3a', band: '#ffd166', bg: '#5ad19a' },
  'ong-mo': { skin: '#c7905f', hat: '#8a7a6a', band: '#e2a83a', beard: '#9a7a5a', lamp: 1, bg: '#8a7a6a' },
  'co-dan': { skin: '#f4d2b4', hat: '#a53526', band: '#f6ead0', hair: '#e2c17a', bg: '#ffb4a2' },
  'lao-san': { skin: '#c48a5a', hat: '#4a5a30', band: '#8a5a35', beard: '#a0a0a0', bg: '#6b7a3a' },
  'chu-tiem': { skin: '#efc39a', hat: '#2f4f80', band: '#e2a83a', stache: INK, glasses: 1, bg: '#3d6fb0' },
  'ke-la': { skin: '#b98a62', hat: '#1a1a1a', band: '#1a1a1a', bandana: '#2a2a2a', eye: 1, bg: '#3a3f47' },
  'ba-goa': { skin: '#f0d6c0', hat: '#1a1a1a', band: '#6b5a8e', hair: '#1a1a1a', veil: 1, bg: '#6b5a8e' },
  'cuoi-khay': { skin: '#e2aa7e', hat: '#7a2030', band: '#ffd166', stache: '#3a2418', grin: 1, bg: '#a53526' },
  'so-hien': { skin: '#f5d6b8', hat: '#f6ead0', band: '#3d6fb0', hood: 1, bg: '#c9d1d9' },
};
export function portrait(ch) {
  const img = pic('char', ch);
  if (img) return img;
  const L = LOOK[art('char', ch)] || { skin: '#e0a878', hat: '#5a4636', band: '#c8442f', bg: '#8a5a35' };
  const hair = L.hair ? `<path d="M14 30c0 16 4 26 8 30h20c4-4 8-14 8-30z" fill="${L.hair}"/>` : '';
  const hood = L.hood ? `<path d="M10 64c0-30 8-44 22-44s22 14 22 44z" fill="${L.hat}"/><path d="M16 30h32" stroke="${L.band}" stroke-width="4"/>` : '';
  const face = `<ellipse cx="32" cy="36" rx="14" ry="16" fill="${L.skin}"/>`;
  const eyes = L.eye ? `<path d="M23 33h6M35 33h6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` : `<circle cx="26" cy="34" r="2" fill="${INK}"/><circle cx="38" cy="34" r="2" fill="${INK}"/>`;
  const glasses = L.glasses ? `<circle cx="26" cy="34" r="4.5" fill="none" stroke="${INK}" stroke-width="1.8"/><circle cx="38" cy="34" r="4.5" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M30.5 34h3" stroke="${INK}" stroke-width="1.8"/>` : '';
  const beard = L.beard ? `<path d="M18 38c0 14 6 20 14 20s14-6 14-20c-4 6-8 6-14 6s-10 0-14-6z" fill="${L.beard}"/>` : '';
  const stache = L.stache ? `<path d="M24 44c4-4 12-4 16 0-4 0-6-1-8-2-2 1-4 2-8 2z" fill="${L.stache}"/>` : '';
  const mouth = L.grin ? `<path d="M25 45c4 4 10 4 14 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>` : !L.beard && !L.bandana ? `<path d="M28 46h8" stroke="#8a4a3a" stroke-width="2" stroke-linecap="round"/>` : '';
  const bandana = L.bandana ? `<path d="M17 40h30l-4 12-11 6-11-6z" fill="${L.bandana}"/>` : '';
  const veil = L.veil ? `<path d="M18 22h28v16c-4 3-24 3-28 0z" fill="#1a1a1a" opacity=".45"/>` : '';
  const lamp = L.lamp ? `<rect x="28" y="13" width="8" height="6" rx="2" fill="#ffd166"/>` : '';
  const hat = L.hood ? '' : `<ellipse cx="32" cy="24" rx="27" ry="5" fill="${L.hat}"/><path d="M19 23c0-12 4-18 13-18s13 6 13 18z" fill="${L.hat}"/><path d="M19 19h26v4H19z" fill="${L.band}"/>${lamp}`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="${L.bg}"/><g clip-path="circle(32px at 32px 32px)">${hood}${hair}${face}${veil}${eyes}${glasses}${beard}${stache}${mouth}${bandana}${hat}</g></svg>`;
}

const ROLE_ICON = {
  sheriff: `<path d="M32 4l7 12h14l-7 12 7 12H39l-7 12-7-12H11l7-12-7-12h14z" fill="#e2a83a" stroke="#a07a20" stroke-width="2"/><circle cx="32" cy="28" r="8" fill="#f6d27a"/>${[[32, 4], [53, 16], [53, 40], [32, 52], [11, 40], [11, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#e2a83a"/>`).join('')}`,
  deputy: `<path d="M32 6l7.6 16.4 17.9 2-13.3 12.2 3.7 17.6L32 45.4 16.1 54.2l3.7-17.6L6.5 24.4l17.9-2z" fill="#c9d1d9" stroke="#7a828c" stroke-width="2"/><circle cx="32" cy="32" r="6" fill="#9aa3ad"/>`,
  outlaw: `<path d="M6 24c8-4 44-4 52 0l-4 22c-6 10-38 10-44 0z" fill="#c8442f"/><path d="M14 28h12M38 28h12" stroke="#1a0b0b" stroke-width="5" stroke-linecap="round"/><path d="M10 40c10 6 34 6 44 0" fill="none" stroke="#8a2a1a" stroke-width="2"/>`,
  traitor: `<path d="M14 52c10 0 10-14 20-14s10 14 20 14M18 36c-8-4-8-16 2-18s14 4 22-2" fill="none" stroke="#4f8a3a" stroke-width="7" stroke-linecap="round"/><circle cx="44" cy="15" r="6" fill="#4f8a3a"/><circle cx="46" cy="13" r="1.6" fill="#ffd166"/>`,
  unknown: `<circle cx="32" cy="32" r="24" fill="#5a4636"/><text x="32" y="42" text-anchor="middle" font-size="30" font-weight="800" fill="#f6ead0" font-family="Baloo 2,sans-serif">?</text>`,
};
export const roleIcon = (r) => pic('role', r) || `<svg viewBox="0 0 64 64" aria-hidden="true">${ROLE_ICON[r] || ROLE_ICON.unknown}</svg>`;
