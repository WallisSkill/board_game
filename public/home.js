// The two pages in front of the games: the cover (the brand, on a table laid with every game) and the games page
// (one game at a time on the whole screen, the others in a strip below).
import { wolfArt, fanArt } from './art.js';
import { homeArt as westArt } from './mien-tay-art.js';
import { homeArt as catArt } from './meo-min-art.js';
import { homeArt as dungeonArt } from './dungeon-art.js';
import { homeArt as coupArt } from './coup-art.js';
import { homeArt as horseArt } from './ca-ngua-art.js';
import { homeArt as tycoonArt } from './ty-phu-art.js';
import { homeArt as hauntedArt } from './dung-vao-art.js';
import { homeArt as caseArt } from './pha-an-art.js';
import { place, throwAnew } from './scatter.js';
import { WIS, BOARDGAME } from './logo.js';
import { VERSION } from './version.js';
import { t, loc } from './i18n.js';

// What a game looks like here. A new game needs one entry and nothing else: no other line or style counts the games.
//   seats  fewest and most players
//   art    its picture; bg the colour the picture fades into
//   at     which part of the picture to keep when the screen cuts it; small: the same on the small cards
//   flip   mirror the picture on wide screens, when its subject stands where the words go
//   tall   an upright picture: on wide screens it takes the right side only
const SHOW = loc({
  'ma-soi': { seats: [4, 24], art: () => wolfArt, bg: '#0c1230', at: '50% 60%', small: '21% 50%', flip: true,
    head: 'Ai trong làng là sói?', text: 'Đêm xuống, sói chọn con mồi. Sáng ra, cả làng cãi nhau xem treo cổ ai. Điện thoại giữ kín vai của bạn và làm luôn quản trò.' },
  'xep-mau': { seats: [1, 10], art: () => fanArt, bg: '#2a1210', at: '50% 60%', small: '50% 70%',
    head: 'Hết bài trước thì thắng', text: 'Đánh theo màu hoặc số, đè +2 lên +2, thách thức lá +4, và nhớ hô UNO khi còn một lá. Có năm kiểu luật: Luật thường, UNO Flip!, UNO No Mercy, Vô Nhân Đạo và Hỗn Mang Quái Dị.' },
  'mien-tay': { seats: [3, 8], art: westArt, bg: '#4a1a10', at: '50% 60%', small: '72% 60%',
    head: 'Ai cũng có súng, chỉ một người lộ mặt', text: 'Ai cũng biết Cảnh sát trưởng, còn lại đều giấu vai. Tính khoảng cách, chọn lúc nổ súng và đoán xem ai đang đứng về phía bạn.' },
  'meo-min': { seats: [2, 10], art: catArt, bg: '#0b2d37', at: '50% 25%', small: '50% 34%', tall: true,
    head: 'Rút một lá. Mong là cá.', text: 'Trong chồng có mấy lá Exploding Kitten. Dùng See the Future để xem trước, Attack để đẩy lượt, Nope để chặn bài, và Defuse cho kịp nếu rút phải.' },
  'ham-nguc': { seats: [2, 6], art: dungeonArt, bg: '#1f1830', at: '50% 12%', small: '50% 18%', tall: true,
    head: 'Mười máu, một bộ bài, và ai cũng là kẻ địch', text: 'Chọn một tướng rồi lao vào đánh cho tới khi chỉ còn một kẻ đứng. Dựng khiên chắn đòn, nối tia chớp để ra thẻ liên tục, đổi máu với kẻ đang dẫn đầu.' },
  coup: { seats: [2, 10], art: coupArt, bg: '#170d24', at: '45% 45%', small: '45% 45%',
    head: 'Nói mình là ai cũng được, miễn đừng bị bắt bài', text: 'Mỗi người hai lá úp. Nhận là Duke để thu thuế, là Assassin để trừ khử đối thủ, có lá đó thật hay không thì tùy bạn. Ai nghi thì Challenge, bên sai mất một lá.' },
  'ca-ngua': { seats: [2, 4], art: horseArt, bg: '#4a2a12', at: '60% 60%', small: '58% 60%',
    head: 'Ra quân, đá ngựa, lên chuồng', text: 'Bốn con ngựa, một vòng đua và đủ kiểu bị đá về nhà ngay trước cửa chuồng. Thêm Đường Làng, Thẻ Mưu và Đồng Đội 2–2 nếu muốn ván đua kịch tính hơn.' },
  'ty-phu': { seats: [2, 10], art: tycoonArt, bg: '#123a5c', at: '60% 88%', small: '70% 60%',
    head: 'Đi khắp đất nước, mua hết những gì mua được', text: 'Từ Mộc Châu tới Sài Gòn, gom đất, xây nhà nghỉ thành khu nghỉ dưỡng và chờ người khác ghé vào trả tiền. Đấu giá, trao đổi, cầm đất, và ai giàu nhất khi hết vòng thì thắng.' },
  'dung-vao': { seats: [2, 5], art: hauntedArt, bg: '#0d1a2c', at: '70% 50%', small: '72% 45%',
    head: 'Vào trước thì được chọn, vào sâu thì gặp ma', text: 'Ba người một phòng là ma tỉnh dậy. Giành lá bài nguyền ít điểm, gom đúng bộ để khử, và đừng là người nhiều Ma nhất. Có đủ Lâu Đài Dracula, hai bản giới hạn và Bảng Cầu Cơ.' },
  'pha-an': { seats: [1, 6], art: caseArt, bg: '#0d211c', at: '60% 60%', small: '65% 60%',
    head: 'Sáu vụ án, 48 giờ, và ai cũng giữ một nửa sự thật', text: 'Mỗi người trong đội giữ vài tờ giấy của hồ sơ, muốn biết gì phải hỏi nhau. Hỏi cung, khám nhà, tra camera, đem đi giám định, rồi cùng ký tên vào báo cáo: ai làm, vì sao, chứng cứ đâu.' },
}, ['head', 'text']);
const PLAIN = { seats: null, art: () => '', bg: '#3a1c2e', at: '50%', small: '50%', head: '', text: '' }; // a game without an entry still shows up
const show = (g) => SHOW[g.k] || { ...PLAIN, text: g.sub };

const T = loc({
  tag: 'Cả nhóm quanh một bàn, dù mỗi người một nơi.',
  go: 'Vào chơi',
  codeLabel: 'Có mã phòng?',
  code: 'Mã phòng',
  enter: 'Vào phòng',
  resume: 'Ván đang chơi',
  back: 'Vào lại',
  here: 'Chơi ở đây',
  room: 'phòng',
  ranked: 'đấu rank',
  drop: 'Xóa phòng',
  games: 'Các trò chơi',
  create: 'Tạo phòng rủ bạn',
  bots: 'Chơi với máy',
  rank: 'Đấu rank',
  first: 'Một người tạo phòng, gửi mã bốn ký tự cho cả nhóm là vào bàn. Điện thoại giữ bài, chia lượt và tính điểm thay bạn.',
  rest: 'Trên kệ còn',
  guide: 'Hướng dẫn chơi',
  fill: 'thiếu người có máy ngồi vào',
  humans: 'cần người thật, không có máy',
  alone: 'chơi một mình cũng được, không có máy',
  guestBots: 'Chơi với máy thì không cần đăng nhập.',
  guestRoom: 'Lập phòng thì cần đăng nhập.',
  how: 'Vào bàn trong một phút',
  steps: [
    ['Tạo phòng', 'Đăng nhập Google, chọn trò chơi rồi bấm Tạo phòng rủ bạn.'],
    ['Gửi mã', 'Đưa mã bốn ký tự hoặc đường link cho bạn bè.'],
  ],
  play: 'Chơi',
  foot: 'Chưa đăng nhập vẫn chơi được với máy. Luật nào cũng có trong nút Hướng dẫn chơi của từng trò.',
});

// The name of the place, the same in both languages, in the letters of the logo.
export const BRAND = 'WiS BoardGame';
export const brand = `<span class="wis" role="img" aria-label="${BRAND}">${WIS}${BOARDGAME}</span>`;
// The room code has its place in the header of both pages (app.js puts it there).
export const joinBox = () => `<label for="code">${T.codeLabel}</label><input id="code" class="code" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="${T.code}"><button class="btn" data-a="join">${T.enter}</button>`;

const BIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
// Games this device is still in, each with a way back and a way out.
function resume(rooms, games, esc) {
  if (!rooms.length) return '';
  const name = (k) => games.find((g) => g.k === k).name;
  return `<section class="hm-back" aria-label="${T.resume}"><h2>${T.resume}</h2>${rooms.map((r) => `<span class="rr"><a href="#phong-${esc(r.code)}"><span><b>${name(r.game)}</b> ${r.rank ? T.ranked : `${T.room} ${esc(r.code)}`}</span><i>${r.on ? T.here : T.back}</i></a><button data-a="drop-room" data-code="${esc(r.code)}" aria-label="${t`Xóa phòng ${esc(r.code)}`}" title="${T.drop}">${BIN}</button></span>`).join('')}</section>`;
}
const paint = (s) => `--bg:${s.bg};--at:${s.at};--small:${s.small}`;

// Four games lie about on the table, others at each visit (at: when it began), in other places (scatter.js); the rest are
// named below the button.
let dealt = [], dealtAt = null;
function deal(games, at) {
  if (at !== dealtAt) dealtAt = at, throwAnew(), dealt = games.map((g) => [Math.random(), g.k]).sort((a, b) => a[0] - b[0]).slice(0, 4).map((x) => x[1]);
  return [dealt.map((k) => games.find((g) => g.k === k)).filter(Boolean), games.filter((g) => !dealt.includes(g.k))];
}
const lying = (g, i) => {
  const s = show(g), [a, b] = s.seats || [];
  return `<a class="hm-card" href="#${g.k}" data-k="${g.k}" style="${paint(s)};--i:${i};${place(g.k)}"><span class="pic">${s.art()}</span><span class="txt"><b>${g.name}</b><strong>${s.head}</strong><span class="long">${s.text}</span>${a ? `<small>${t`${a}–${b} người`}</small>` : ''}</span></a>`;
};

// games: [{ k, name, sub, bot, ladder }] in the order to show them. at: when the cover came up, so that redrawing it does not
// deal the cards again.
export function coverView({ games, rooms, esc, at }) {
  const [out, rest] = deal(games, at), bots = games.filter((g) => g.bot).map((g) => g.name).join(', ');
  return `<div class="home hm-cover">
  <section class="hm-table" style="--age:${-Math.min(Date.now() - at, 9999)}ms">
    <div class="hm-hero"><h1>${brand}</h1><p class="hm-tag">${T.tag}</p><p>${t`${games.length} trò chơi, mỗi người một điện thoại, không phải cài đặt gì.`} <span class="hm-first">${T.first}</span></p><a class="btn big" href="#tro-choi">${T.go}</a>${rest.length ? `<p class="hm-rest">${T.rest} ${rest.map((g) => `<a href="#${g.k}">${g.name}</a>`).join(', ')}.</p>` : ''}${resume(rooms, games, esc)}</div>
    ${out.map(lying).join('')}
  </section>
  <section class="band how"><div class="wrap"><h2>${T.how}</h2><ol>${[...T.steps, [T.play, t`Thiếu người thì máy ngồi vào chỗ trống, trong ${bots}.`]].map(([n, x]) => `<li><b>${n}</b>${x}</li>`).join('')}</ol><p>${T.foot}</p>${VERSION ? `<p class="ver">${t`Phiên bản ${VERSION}`}</p>` : ''}</div></section>
  </div>`;
}

// All games are on the page, one above the other, and only the picked one is seen: changing over needs no redrawing.
export function gamesView({ games, pick, rooms, esc, guest }) {
  const stage = (g) => {
    const s = show(g), [a, b] = s.seats || [];
    return `<section class="hm-stage${g.k === pick ? ' on' : ''}${s.flip ? ' flip' : ''}${s.tall ? ' tall' : ''}" data-k="${g.k}" style="${paint(s)}"><div class="hm-art" aria-hidden="true">${s.art()}</div>
    <div class="hm-words"><h1>${g.name}</h1><h2>${s.head}</h2><p class="hm-text">${s.text}</p><p class="hm-seats">${a ? t`${a}–${b} người` + ' · ' : ''}${g.bot ? T.fill : a === 1 ? T.alone : T.humans}</p>
    <div class="hm-acts"><button class="btn big" data-a="create" data-g="${g.k}">${T.create}</button>${g.bot ? `<a class="ghost big" href="#may-${g.k}">${T.bots}</a>` : ''}${g.ladder ? `<a class="ghost big" href="#rank-${g.ladder}">${T.rank}</a>` : ''}</div>
    <p class="hm-more"><button data-a="guide" data-g="${g.k}">${T.guide}</button>${guest ? `<span>${g.bot ? T.guestBots : T.guestRoom}</span>` : ''}</p></div></section>`;
  };
  return `<div class="home hm-games${rooms.length ? ' has-back' : ''}">
  ${games.map(stage).join('')}
  ${resume(rooms, games, esc)}
  <nav class="hm-strip" aria-label="${T.games}">${games.map((g) => `<a href="#${g.k}" data-a="pick" data-g="${g.k}" style="${paint(show(g))}" ${g.k === pick ? 'aria-current="true"' : ''}>${show(g).art()}<b>${g.name}</b></a>`).join('')}</nav>
  </div>`;
}
// Puts another game on the page that is already drawn.
export function showGame(k) {
  for (const s of document.querySelectorAll('.hm-stage')) s.classList.toggle('on', s.dataset.k === k);
  for (const a of document.querySelectorAll('.hm-strip a')) a.dataset.g === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  const strip = document.querySelector('.hm-strip'), a = strip?.querySelector('[aria-current]');
  if (a) strip.scrollTo({ left: a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2, top: a.offsetTop - (strip.clientHeight - a.offsetHeight) / 2 });
}
