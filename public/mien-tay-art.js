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
  bino: { n: 'Binocular', c: 'eq', d: 'Bạn nhìn mọi người gần hơn 1. Cộng được với Scope.' },
  hideout: { n: 'Hideout', c: 'eq', d: 'Mọi người nhìn bạn xa hơn 1. Cộng được với Mustang.' },
  punch: { n: 'Punch', c: 'atk', d: 'Bắn một người ở khoảng cách 1. Không tính là lá Bang! của lượt.' },
  duck: { n: 'Dodge', c: 'def', d: 'Dùng như Missed!, rồi rút 1 lá.' },
  spring: { n: 'Springfield', c: 'atk', d: 'Bỏ kèm 1 lá khác trên tay để bắn một người ở bất kỳ khoảng cách nào.' },
  rag: { n: 'Rag Time', c: 'act', d: 'Bỏ kèm 1 lá khác trên tay để lấy 1 lá của một người bất kỳ, xa mấy cũng được.' },
  fire: { n: 'Brawl', c: 'act', d: 'Bỏ kèm 1 lá khác trên tay: mỗi người khác mất 1 lá do bạn chọn, trên tay (ngẫu nhiên) hoặc trước mặt.' },
  tequila: { n: 'Tequila', c: 'heal', d: 'Bỏ kèm 1 lá khác trên tay để một người bất kỳ, kể cả bạn, hồi 1 máu.' },
  whiskey: { n: 'Whisky', c: 'heal', d: 'Bỏ kèm 1 lá khác trên tay để hồi 2 máu. Không cứu được lúc sắp gục.' },
  bible: { n: 'Bible', c: 'grn', d: 'Lá xanh lá. Bỏ ra như một Missed!, rồi rút 1 lá.' },
  hat: { n: 'Ten Gallon Hat', c: 'grn', d: 'Lá xanh lá. Bỏ ra như một Missed!' },
  plate: { n: 'Iron Plate', c: 'grn', d: 'Lá xanh lá. Bỏ ra như một Missed!' },
  sombrero: { n: 'Sombrero', c: 'grn', d: 'Lá xanh lá. Bỏ ra như một Missed!' },
  knife: { n: 'Knife', c: 'grn', d: 'Lá xanh lá. Bỏ ra để bắn một người ở khoảng cách 1.' },
  derr: { n: 'Derringer', c: 'grn', d: 'Lá xanh lá. Bỏ ra để bắn một người ở khoảng cách 1, rồi rút 1 lá.' },
  pepper: { n: 'Pepperbox', c: 'grn', d: 'Lá xanh lá. Bỏ ra để bắn một người trong tầm súng.' },
  buffalo: { n: 'Buffalo Rifle', c: 'grn', d: 'Lá xanh lá. Bỏ ra để bắn một người ở bất kỳ khoảng cách nào.' },
  howit: { n: 'Howitzer', c: 'grn', d: 'Lá xanh lá. Bỏ ra để bắn mọi người khác, như Gatling.' },
  canteen: { n: 'Canteen', c: 'grn', d: 'Lá xanh lá. Bỏ ra để hồi 1 máu.' },
  cancan: { n: 'Can Can', c: 'grn', d: 'Lá xanh lá. Bỏ ra để bắt một người bất kỳ bỏ 1 lá, như Cat Balou.' },
  cone: { n: 'Conestoga', c: 'grn', d: 'Lá xanh lá. Bỏ ra để lấy 1 lá của một người bất kỳ, xa mấy cũng được.' },
  pony: { n: 'Pony Express', c: 'grn', d: 'Lá xanh lá. Bỏ ra để rút 3 lá.' },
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
  bill: { n: 'Bill Noface', d: 'Đầu lượt rút 1 lá, cộng 1 lá cho mỗi máu đang mất.', pack: 1 },
  doc: { n: 'Doc Holyday', d: 'Mỗi lượt một lần, bỏ 2 lá để bắn một người trong tầm. Không tính là lá Bang! của lượt.', pack: 1 },
  jose: { n: 'Jose Delgado', d: 'Trong lượt, bỏ 1 lá trang bị viền xanh dương để rút 2 lá, nhiều nhất 2 lần mỗi lượt.', pack: 1 },
  pat: { n: 'Pat Brennan', d: 'Đầu lượt, thay vì rút bài, được lấy 1 lá đang nằm trước mặt một người bất kỳ.', pack: 1 },
  'hong-quan': { n: 'Madam Yto', d: 'Mỗi khi có người uống Beer, kể cả bạn, rút 1 lá.', gold: 1 },
  don: { n: 'Don Bell', d: 'Cuối lượt rút kiểm tra: ra ♥ hoặc ♦ thì chơi thêm một lượt.', gold: 1 },
  dutch: { n: 'Dutch Will', d: 'Đầu lượt rút 2 lá, bỏ 1 trong 2 lá đó và lấy 1 vàng.', gold: 1 },
  jacky: { n: 'Jacky Murieta', d: 'Trong lượt, trả 2 vàng để bắn một người trong tầm, bao nhiêu lần cũng được.', gold: 1 },
  josh: { n: 'Josh McCloud', d: 'Trong lượt, trả 2 vàng để lật món đồ trên cùng của chồng đồ và dùng ngay.', gold: 1 },
  luzena: { n: 'Pretty Luzena', d: 'Mỗi lượt, món đồ đầu tiên bạn mua rẻ hơn 1 vàng.', gold: 1 },
  raddie: { n: 'Raddie Snake', d: 'Trong lượt, trả 1 vàng để rút 1 lá, nhiều nhất 2 lần mỗi lượt.', gold: 1 },
  simeon: { n: 'Simeon Picos', d: 'Mỗi khi mất 1 máu, lấy 1 vàng.', gold: 1 },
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
  sip: { n: 'Shot', d: 'Một người bất kỳ, kể cả bạn, hồi 1 máu.' },
  bottle: { n: 'Bottle', d: 'Dùng như một Panic!, một Beer hoặc một Bang!. Không tính là lá Bang! của lượt.' },
  pard: { n: 'Pardner', d: 'Dùng như một General Store, một Duel hoặc một Cat Balou.' },
  tonic: { n: 'Rhum', d: 'Lật 4 lá: mỗi chất khác nhau hồi cho bạn 1 máu.' },
  whistle: { n: 'Union Pacific', d: 'Rút 4 lá.' },
  rush: { n: 'Gold Rush', d: 'Hết lượt ngay, hồi đầy máu rồi chơi lại một lượt mới.' },
  belt: { n: 'Gun Belt', d: 'Cuối lượt được giữ tới 8 lá trên tay.' },
  charm: { n: 'Horseshoe', d: 'Mỗi khi rút kiểm tra, lật thêm 1 lá và lấy lá có lợi hơn.' },
  wanted: { n: 'Wanted', d: 'Treo lên một người bất kỳ. Ai hạ được họ rút thêm 2 lá và lấy 1 vàng.' },
  calumet: { n: 'Calumet', d: 'Lá ♦ của người khác không có tác dụng với bạn, trừ trong Duel.' },
  pan: { n: 'Gold Pan', d: 'Trong lượt mình, trả 1 vàng để rút 1 lá, nhiều nhất 2 lần mỗi lượt.' },
  boots: { n: 'Boots', d: 'Mỗi khi mất 1 máu, rút 1 lá. Không tính máu cuối cùng.' },
  luck: { n: 'Lucky Charm', d: 'Mỗi khi mất 1 máu, lấy 1 vàng. Không tính máu cuối cùng.' },
  sack: { n: 'Rucksack', d: 'Trả 2 vàng để hồi 1 máu, trong lượt mình hoặc lúc sắp gục.' },
  pick: { n: 'Pickaxe', d: 'Đầu lượt rút thêm 1 lá.' },
}, ['n', 'd']);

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
  bino: `<g fill="${INK}"><rect x="10" y="20" width="16" height="30" rx="5"/><rect x="38" y="20" width="16" height="30" rx="5"/><rect x="24" y="24" width="16" height="9"/></g><circle cx="18" cy="46" r="6" fill="#8fd3ff"/><circle cx="46" cy="46" r="6" fill="#8fd3ff"/>`,
  hideout: `<path d="M6 54V30l26-18 26 18v24z" fill="#8a5a35"/><path d="M4 32L32 12l28 20" fill="none" stroke="#5a3a20" stroke-width="5"/><rect x="25" y="36" width="14" height="18" fill="${INK}"/><path d="M14 34h8v8h-8zM42 34h8v8h-8z" fill="#ffd166"/>`,
  punch: `<path d="M16 24h8v-6h8v5h7v3h7v4h6v16a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill="#e0a878" stroke="#8a5a35" stroke-width="3"/><path d="M24 24v12M32 24v12M40 27v10" stroke="#8a5a35" stroke-width="3"/><path d="M4 18l8 5M4 32h8M6 48l7-5" stroke="#ffb703" stroke-width="4"/>`,
  duck: `<path d="M8 52C14 28 34 14 54 20" fill="none" stroke="#3d6fb0" stroke-width="6" stroke-linecap="round"/><path d="M47 11l12 9-13 5z" fill="#3d6fb0"/><rect x="34" y="34" width="18" height="24" rx="3" fill="#f6ead0" stroke="#3d6fb0" stroke-width="3"/><path d="M43 40v12M37 46h12" stroke="#3d6fb0" stroke-width="3"/>`,
  spring: `<path d="M2 40l13-10h11v6h-4l-8 12H4z" fill="#8a5a35"/><rect x="22" y="29" width="40" height="5" fill="${INK}"/><path d="M50 22l8-6M56 26l7-2" stroke="#ffb703" stroke-width="4"/>`,
  rag: `<path d="M24 12l26-6v34" fill="none" stroke="${INK}" stroke-width="5"/><path d="M24 12v34M24 20l26-6" stroke="${INK}" stroke-width="5"/><ellipse cx="18" cy="48" rx="8" ry="6" fill="#6b5a8e"/><ellipse cx="44" cy="42" rx="8" ry="6" fill="#6b5a8e"/>`,
  tequila: `<path d="M22 22h20l-3 34H25z" fill="#f6ead0" stroke="#8a5a35" stroke-width="3"/><path d="M24 34h16l-2 20H26z" fill="#e2c04a"/><path d="M42 20a11 11 0 0 1 14 8l-13 5z" fill="#7fb04a" stroke="#4f8a3a" stroke-width="2"/>`,
  bible: `<rect x="14" y="8" width="38" height="48" rx="4" fill="#5a3a20"/><path d="M20 10v44" stroke="#3a2418" stroke-width="3"/><path d="M36 18v22M28 26h16" stroke="#ffd166" stroke-width="5"/>`,
  hat: `<path d="M16 42c0-22 6-32 16-32s16 10 16 32z" fill="#8a5a35"/><ellipse cx="32" cy="44" rx="28" ry="8" fill="#7a4b26"/><path d="M17 36h30" stroke="#ffd166" stroke-width="5"/>`,
  plate: `<path d="M16 10h32l6 12-4 32H14L10 22z" fill="#9aa3ad" stroke="#5a646e" stroke-width="3"/><circle cx="20" cy="20" r="2.5" fill="#5a646e"/><circle cx="44" cy="20" r="2.5" fill="#5a646e"/><circle cx="22" cy="46" r="2.5" fill="#5a646e"/><circle cx="42" cy="46" r="2.5" fill="#5a646e"/><path d="M32 24l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#5a646e"/>`,
  sombrero: `<ellipse cx="32" cy="44" rx="30" ry="10" fill="#e2c27a"/><path d="M20 42c0-18 5-28 12-28s12 10 12 28z" fill="#d9b45a"/><path d="M20 36h24" stroke="#c8442f" stroke-width="5"/><path d="M6 46c16 8 36 8 52 0" fill="none" stroke="#c8442f" stroke-width="3"/>`,
  derr: `<path d="M18 24h30v7H36l-2 5h-8l-4 14H12l4-14z" fill="#9aa3ad"/><path d="M16 36l-4 14h10l4-14z" fill="#7a4b26"/><path d="M50 24l8-5M51 31h8" stroke="#ffb703" stroke-width="4"/>`,
  pepper: `<path d="M28 18h28v5H28zM28 25h28v5H28zM28 32h28v5H28z" fill="${INK}"/><path d="M14 18h16v20H20l-5 16H6l6-20z" fill="#7a4b26"/>`,
  buffalo: `<path d="M2 40l13-10h11v6h-4l-8 12H4z" fill="#5a4636"/><rect x="20" y="29" width="43" height="5" fill="${INK}"/><path d="M30 24c0-8 6-12 12-12M54 24c0-8-6-12-12-12" fill="none" stroke="#f6ead0" stroke-width="4"/><circle cx="42" cy="20" r="7" fill="#8a5a35"/>`,
  howit: `<path d="M22 34l30-18 6 10-30 18z" fill="${INK}"/><circle cx="22" cy="44" r="13" fill="none" stroke="#8a5a35" stroke-width="5"/><path d="M22 32v24M10 44h24" stroke="#8a5a35" stroke-width="3"/><path d="M56 12l6-6M60 20h4" stroke="#ffb703" stroke-width="4"/>`,
  canteen: `<circle cx="32" cy="38" r="20" fill="#7a8a5a" stroke="#4a5a30" stroke-width="3"/><rect x="27" y="8" width="10" height="12" fill="#9aa3ad"/><path d="M32 28c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z" fill="#8fd3ff"/>`,
  cancan: `<path d="M32 6a7 7 0 1 1 0 14 7 7 0 0 1 0-14z" fill="#f0c49a"/><path d="M24 20h16l14 32c-14 6-30 6-44 0z" fill="#c8442f"/><path d="M12 50c12 6 28 6 40 0M18 38c8 4 20 4 28 0" fill="none" stroke="#f6ead0" stroke-width="4"/>`,
  cone: `<path d="M10 36c-2-18 6-24 22-24s24 6 22 24z" fill="#f6ead0" stroke="#c9b48a" stroke-width="3"/><rect x="8" y="36" width="48" height="8" fill="#8a5a35"/><circle cx="18" cy="48" r="8" fill="none" stroke="#5a3a20" stroke-width="4"/><circle cx="46" cy="48" r="8" fill="none" stroke="#5a3a20" stroke-width="4"/>`,
  pony: `<path d="M12 54V38c0-12 8-16 18-18l8-12 4 8 12 10-4 8-12-2-4 8v14h-8V44H20v10z" fill="#8a5a35"/><rect x="18" y="24" width="14" height="12" fill="#f6ead0" stroke="${INK}" stroke-width="2"/><path d="M18 24l7 7 7-7" fill="none" stroke="${INK}" stroke-width="2"/>`,
  whiskey: `<path d="M27 6h10v12c6 4 8 8 8 14v22a4 4 0 0 1-4 4H23a4 4 0 0 1-4-4V32c0-6 2-10 8-14z" fill="#8a4a20"/><rect x="25" y="4" width="14" height="5" rx="1" fill="${INK}"/><rect x="21" y="34" width="22" height="14" fill="#f6ead0"/><path d="M26 38l4 6M30 38l-4 6M34 38l4 6M38 38l-4 6" stroke="#c8442f" stroke-width="2"/>`,
  knife: `<path d="M8 54l28-28 10-8-6 12-28 28z" fill="#c9d1d9"/><path d="M36 26l10-8-6 12z" fill="#9aa3ad"/><g transform="rotate(45 44 16)"><rect x="40" y="4" width="8" height="18" rx="2" fill="#8a5a35"/></g>`,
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
  sip: `<path d="M18 18h28l-5 36H23z" fill="#f6ead0" stroke="#8a5a35" stroke-width="3"/><path d="M21 32h22l-3 20H24z" fill="#c27a1e"/>`,
  bottle: `<path d="M27 4h10v14c7 4 9 9 9 16v20a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V34c0-7 2-12 9-16z" fill="#6b8a3a"/><rect x="22" y="34" width="20" height="14" fill="#f6ead0"/><path d="M32 36l1.5 3.5 4 .5-3 2.5 1 4-3.5-2-3.5 2 1-4-3-2.5 4-.5z" fill="#c8442f"/>`,
  pard: `<circle cx="22" cy="24" r="9" fill="#e0a878"/><circle cx="43" cy="24" r="9" fill="#c98e62"/><path d="M8 18h28M30 16h28" stroke="#5a3a20" stroke-width="6" stroke-linecap="round"/><path d="M8 54c0-12 6-18 14-18s10 4 11 8c1-4 3-8 10-8 8 0 14 6 14 18z" fill="#3d6fb0"/>`,
  rush: `<path d="M8 50l10-20 12-4 12-10 14 34z" fill="#8a7a6a"/><path d="M22 44l7-10 8 4 4 8-9 6z" fill="#ffd166" stroke="#c98a2a" stroke-width="3"/><path d="M46 14l3-8M54 20l7-4M36 14l-3-7" stroke="#ffd166" stroke-width="4"/>`,
  belt: `<path d="M4 24c18 8 38 8 56 0v14c-18 8-38 8-56 0z" fill="#7a4b26"/><rect x="25" y="26" width="14" height="16" fill="none" stroke="#ffd166" stroke-width="4"/><path d="M10 28v10M16 30v10M48 30v10M54 28v10" stroke="#c9a36a" stroke-width="4"/>`,
  wanted: `<rect x="12" y="5" width="40" height="54" fill="#f6ead0" stroke="#8a5a35" stroke-width="3"/><path d="M18 14h28" stroke="#c8442f" stroke-width="6"/><circle cx="32" cy="32" r="8" fill="#5a4636"/><path d="M20 28h24" stroke="#5a4636" stroke-width="4"/><path d="M20 50h24" stroke="${INK}" stroke-width="5"/>`,
  calumet: `<path d="M8 48L50 18" stroke="#8a5a35" stroke-width="6" stroke-linecap="round"/><path d="M46 14h12v16H46z" fill="#c8442f"/><path d="M20 40l-4 16M28 34l-2 16" stroke="#f6ead0" stroke-width="4"/><path d="M52 10c-4-3 4-5 0-8" fill="none" stroke="#9aa3ad" stroke-width="3"/>`,
  pan: `<ellipse cx="32" cy="36" rx="26" ry="16" fill="#9aa3ad"/><ellipse cx="32" cy="33" rx="20" ry="11" fill="#5a8ab0"/><circle cx="26" cy="33" r="4" fill="#ffd166"/><circle cx="36" cy="36" r="5" fill="#ffd166"/><circle cx="38" cy="28" r="3" fill="#ffd166"/>`,
  luck: `<g fill="#4f8a3a"><circle cx="24" cy="22" r="10"/><circle cx="40" cy="22" r="10"/><circle cx="24" cy="38" r="10"/><circle cx="40" cy="38" r="10"/></g><path d="M32 32c2 12 6 18 14 24" fill="none" stroke="#3a6a2a" stroke-width="5"/>`,
  sack: `<path d="M16 24c0-12 6-16 16-16s16 4 16 16v28a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5z" fill="#8a6a3a"/><path d="M16 32h32" stroke="#5a3a20" stroke-width="4"/><rect x="24" y="36" width="16" height="14" rx="3" fill="#a8844a"/><path d="M24 8c0-6 16-6 16 0" fill="none" stroke="#5a3a20" stroke-width="4"/>`,
  pick: `<path d="M14 56L42 22" stroke="#8a5a35" stroke-width="7" stroke-linecap="round"/><path d="M20 10c18-2 34 10 38 30-10-12-22-20-40-22z" fill="#9aa3ad"/>`,
  whistle: `<path d="M8 28h30a12 12 0 1 1-4 18H20a8 8 0 0 1-8-8z" fill="#c9a36a"/><rect x="8" y="24" width="10" height="8" fill="#9aa3ad"/><path d="M46 18l6-6M52 24l8-2" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  tonic: `<path d="M26 6h12v10c8 4 10 10 10 16v18a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V32c0-6 2-12 10-16z" fill="#4f8a3a"/><path d="M28 34h8v-6h4v6h-0 8v4h-8v8h-4v-8h-8z" fill="#f6ead0" transform="translate(-6 2)"/>`,
  charm: `<path d="M14 10v22a18 18 0 0 0 36 0V10h-9v22a9 9 0 0 1-18 0V10z" fill="#9aa3ad"/>${[[18, 18], [18, 30], [46, 18], [46, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${INK}"/>`).join('')}`,
  boots: `<path d="M18 6h16v30l18 8c4 2 6 6 6 10v4H10V44l8-6z" fill="#7a4b26"/><path d="M18 18h16M18 26h16" stroke="#4f8a3a" stroke-width="3"/><path d="M10 54h48" stroke="${INK}" stroke-width="4"/>`,
};

const SUIT = { h: '♥', d: '♦', c: '♣', s: '♠' };
const rankName = (r) => (r <= 10 ? String(r) : 'JQKA'[r - 11]);
export const cardStr = (c) => `${rankName(c.r)}${SUIT[c.s]}`;
export const cardPic = (k) => pic('card', k) || icon(k); // the picture alone
export const icon = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[art('card', k)] || ICON.back}</svg>`;
export const evIcon = (k) => pic('event', k) || `<svg viewBox="0 0 64 64" aria-hidden="true">${EV_ICON[k] || EV_ICON.calm}</svg>`;
export const homeArt = () => (MT_IMG.home ? `<img src="${MT_IMG.home}" alt="">` : evIcon('dusk')); // the front page
export const itemSvg = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ITEM_ICON[k] || ICON.back}</svg>`; // for small chips
export const itemIcon = (k) => pic('item', k) || itemSvg(k);
const attr = (s) => String(s).replace(/"/g, '&quot;');

// A full card face. attrs go on the <button>, cls adds state classes.
export function cardFace(c, attrs = '', cls = '') {
  const d = CARD[c.k] || { n: c.k, c: 'act', d: '' };
  const red = c.s === 'h' || c.s === 'd';
  const img = pic('card', c.k);
  return `<button class="mtc ${d.c} ${img ? 'pic' : ''} ${cls}" data-info="mt:card:${c.k}" ${attrs} title="${attr(d.n + ': ' + d.d)}" aria-label="${attr(d.n + ', ' + cardStr(c))}"><span class="cr${red ? ' red' : ''}">${rankName(c.r)}<i>${SUIT[c.s]}</i></span>${img || icon(c.k)}<b>${d.n}</b></button>`;
}
export const cardBack = (label = '') => `<span class="mtback">${pic('card', 'back') || icon('back')}${label ? `<b>${label}</b>` : ''}</span>`;
// A small chip for a card lying in front of a player. Always the SVG: the pictures are unreadable at 16px.
export function eqChip(c, attrs = '', cls = '') {
  const d = CARD[c.k] || { n: c.k, c: 'act', d: '' };
  return `<span class="mteq ${d.c} ${cls}" data-info="mt:card:${c.k}" ${attrs} title="${attr(d.n + ': ' + d.d)}">${icon(c.k)}<span>${d.n}</span></span>`;
}

// Portraits: same face recipe, different hats, hair and whiskers.
const LOOK = {
  bill: { skin: '#d8a77a', hat: '#3a3f47', band: '#8a5a35', bandana: '#5a4636', hair: INK, bg: '#6b5a8e' },
  doc: { skin: '#f0cba8', hat: INK, band: '#c8442f', stache: '#5a3a20', bg: '#8a9ab0' },
  jose: { skin: '#c08a58', hat: '#e2c27a', band: '#2f7f7a', stache: INK, bg: '#c98a2a' },
  pat: { skin: '#e8b890', hat: '#7a6a3a', band: '#f2b705', beard: '#b5652a', bg: '#7f9a5a' },
  don: { skin: '#dca37a', hat: '#8a2f22', band: '#ffd166', stache: '#8a7a6a', bg: '#b0703a' },
  dutch: { skin: '#f0c8a0', hat: '#4a6a8a', band: '#f6ead0', beard: '#d9b45a', bg: '#8fb3c9' },
  jacky: { skin: '#b97f4f', hat: INK, band: '#f2b705', stache: INK, eye: 1, bg: '#a53526' },
  josh: { skin: '#e2b088', hat: '#9a7a4a', band: '#5a3a20', glasses: 1, beard: '#8a5a35', bg: '#d9a066' },
  luzena: { skin: '#f3cfb0', hat: '#b04a7a', band: '#ffd166', hair: '#5a2a1a', bg: '#e7a0c0' },
  raddie: { skin: '#cf9a6a', hat: '#4f6a3a', band: '#c8442f', eye: 1, stache: '#3a2418', bg: '#7a9a4a' },
  simeon: { skin: '#e0b48c', hat: '#6b4a2a', band: '#ffd166', beard: '#c9c3b6', bg: '#c9a36a' },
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
