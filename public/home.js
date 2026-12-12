// The front page: one band per game, showing the real cards, roles and characters you play with.
import { cardHTML, icon, wolfArt, fanArt } from './art.js';
import { ROLES } from './ws-roles.js';
import { CHAR, ROLE, cardFace, portrait, roleIcon, evIcon } from './mien-tay-art.js';
import { cardFace as labelFace, catFace, homeArt, PIECE, SEATS } from './meo-min-art.js';
import { CARDS } from './meo-min-cards.js';
import { CHARS } from './dungeon-cards.js';
import { cardFace as dungeonCard, medal, runes, homeArt as dungeonArt } from './dungeon-art.js';
import { cardFace as courtFace, homeArt as coupArt } from './coup-art.js';
import { ROLES as COURT } from './coup-cards.js';
import { seatVars } from './seats.js';
import { VERSION } from './version.js';
import { t, loc } from './i18n.js';

// All wording on the page, in one place. loc() makes every string here follow the language (see i18n.js).
const T = loc({
  title: 'Chọn một bàn, gọi bạn bè vào',
  lead: 'Sáu trò chơi quen mà lạ, chơi online. Mỗi người mở trên điện thoại của mình, nhập mã phòng là vào chơi.',
  codeLabel: 'Bạn bè gửi mã phòng?',
  enter: 'Vào phòng',
  resume: 'Ván bạn đang chơi',
  back: 'Vào lại',
  room: 'phòng',
  ranked: 'đấu rank',
  drop: 'Xóa phòng',
  play: 'Chơi',
  guide: 'Hướng dẫn chơi',
  games: {
    'ma-soi': {
      short: '4–24 người',
      head: 'Ai trong làng là sói?',
      text: 'Đêm xuống, sói chọn con mồi. Sáng ra, cả làng cãi nhau xem treo cổ ai. Điện thoại giữ kín vai của bạn và làm luôn quản trò.',
      facts: (n) => [[String(n), t('vai, bật tắt từng vai')], ['4–24', t('người chơi')], ['0', t('lần phải chuyền máy')]],
    },
    'xep-mau': {
      short: '1–8 người, có máy',
      head: 'Hết bài trước thì thắng',
      text: 'Đánh theo màu hoặc số, đè +2 lên +2, thách thức lá +4, và nhớ hô UNO khi còn một lá. Rê chuột hoặc chạm vào lá bài để nhấc lên.',
      modes: [
        ['Luật thường', 'Cộng dồn lá rút, thách thức, bắt lỗi quên hô UNO.'],
        ['UNO Flip!', 'Một lá lật là cả bàn đổi sang Mặt Tối, bài mạnh hơn hẳn.'],
        ['UNO No Mercy', 'Rút tới +10, đổi cả tay bài, ôm 25 lá là bị loại.'],
      ],
    },
    'mien-tay': {
      short: '3–8 người, có máy',
      head: 'Ai cũng có súng, chỉ một người lộ mặt',
      text: 'Ai cũng biết Cảnh sát trưởng, còn lại đều giấu vai. Tính khoảng cách, chọn lúc nổ súng và đoán xem ai đang đứng về phía bạn.',
      facts: (n) => [[String(n), t('nhân vật có tài riêng')], ['4', t('gói mở rộng')], ['3–8', t('người quanh bàn')]],
    },
    'meo-min': {
      short: '2–10 người, có máy',
      head: 'Rút một lá. Mong là cá.',
      text: 'Trong chồng có mấy lá Exploding Kitten. Dùng See the Future để xem trước, Attack để đẩy lượt, Nope để chặn bài, và Defuse cho kịp nếu rút phải.',
      facts: (n) => [[String(n), t('loại lá bài')], ['4', t('gói mở rộng')], ['1', t('con mèo còn lại sau cùng')]],
    },
    'ham-nguc': {
      short: '2–6 người, có máy',
      head: 'Mười máu, một bộ bài, và ai cũng là kẻ địch',
      text: 'Chọn một tướng rồi lao vào đánh cho tới khi chỉ còn một kẻ đứng. Dựng khiên chắn đòn, nối tia chớp để ra thẻ liên tục, đổi máu với kẻ đang dẫn đầu.',
      facts: (n) => [[String(n), t('tướng, mỗi người một bộ bài')], ['28', t('thẻ mỗi bộ')], ['5–10', t('phút một ván')]],
    },
    coup: {
      short: '2–10 người, có máy',
      head: 'Nói mình là ai cũng được, miễn đừng bị bắt bài',
      text: 'Mỗi người hai lá úp. Nhận là Duke để thu thuế, là Assassin để trừ khử đối thủ, có lá đó thật hay không thì tùy bạn. Ai nghi thì Challenge, bên sai mất một lá.',
      facts: (n) => [[String(n), t('nhân vật, kể cả Inquisitor')], ['2', t('lá úp mỗi người')], ['3–5', t('phút một ván')]],
    },
  },
  how: 'Vào bàn trong một phút',
  steps: [
    ['Tạo phòng', 'Đăng nhập Google, chọn trò chơi rồi bấm Tạo phòng mới.'],
    ['Gửi mã', 'Đưa mã bốn ký tự hoặc đường link cho bạn bè.'],
    ['Chơi', 'Thiếu người thì UNO, BANG!, Mèo Nổ, Dungeon Mayhem và Coup có máy ngồi vào chỗ trống.'],
  ],
  foot: 'Chưa đăng nhập vẫn chơi được với máy. Luật nào cũng có trong nút Hướng dẫn chơi của từng trò.',
});

const CAST = ['seer', 'witch', 'guard', 'wolf', 'hunter', 'cupid', 'whitewolf'];
const HAND = [{ c: 'r', v: '7' }, { c: 'y', v: 'skip' }, { c: 'g', v: '+2' }, { c: 'w', v: 'wild' }, { c: 'b', v: 'rev' }, { c: 'r', v: 'flip' }, { c: 'w', v: '+4' }];
const GUNS = ['ba-rau', 'co-sao', 'bay-tia', 'chi-dao', 'mat-ung', 'be-le', 'thay-dong'];
const PARTY = [['wiz', 10], ['barb', 6], ['ranger', 9], ['dragon', 3], ['pala', 8], ['rog', 7]]; // heroes round the fire, and the health they have left
const SPELLS = [{ cid: 'pala', id: 'fluffy' }, { cid: 'wiz', id: 'fb' }, { cid: 'rog', id: 'd2' }];
const LABELS = ['lamp', 'hiss', 'tin', 'snip', 'shift'];
const DRAWS = [{ k: 'dodge', r: 6, s: 'h' }, { k: 'shot', r: 12, s: 's' }, { k: 'dyn', r: 2, s: 'h' }];

// Cards held like a hand: the same tilt and dip as at the table.
const fan = (list, draw, step = 6) => list.map((x, i) => {
  const d = i - (list.length - 1) / 2;
  return draw(x, `style="--a:${(d * step).toFixed(1)}deg;--dy:${(d * d * step * 0.45).toFixed(1)}px" tabindex="-1"`);
}).join('');

export function homeView({ names, esc, rooms }) {
  const G = T.games;
  const facts = (list) => `<dl class="hf">${list.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>`;
  const acts = (k) => `<div class="ha"><a class="btn big" href="#${k}">${T.play} ${names[k]}</a><button class="ghost" data-a="guide" data-g="${k}">${T.guide}</button></div>`;
  const words = (k, extra) => `<div class="hw"><h2>${names[k]}</h2><h3>${G[k].head}</h3><p>${G[k].text}</p>${extra}${acts(k)}</div>`;
  // The doors move on to the right one by one, without end: the row holds them twice, and starts over when the second
  // six stand where the first six were. Started by the clock, so that redrawing the page does not make them jump.
  const door = (k, art, again) => `<a class="door d-${k}" href="#${k}" ${again ? 'tabindex="-1" aria-hidden="true"' : ''}>${art}<span><b>${names[k]}</b><small>${G[k].short}</small></span></a>`;

  return `<div class="home">
  <section class="doors">
    <div class="dgrid"><div class="drow" style="animation-delay:-${Date.now() % 24000}ms">${[0, 1].map((again) => door('ma-soi', wolfArt, again) + door('xep-mau', fanArt, again) + door('mien-tay', evIcon('dusk'), again) + door('meo-min', homeArt(), again) + door('ham-nguc', dungeonArt(), again) + door('coup', coupArt(), again)).join('')}</div></div>
    <div class="band hello"><div class="wrap">
      <div><h1>${T.title}</h1><p>${T.lead}</p></div>
      <div class="joinbox"><label for="code">${T.codeLabel}</label><div><input id="code" class="code" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="ABCD"><button class="btn" data-a="join">${T.enter}</button></div></div>
    </div></div>
  </section>
  ${rooms.length ? `<section class="band resume"><div class="wrap"><h2>${T.resume}</h2><div>${rooms.map((r) => `<span class="rr"><a href="#phong-${esc(r.code)}"><b>${names[r.game]}</b><span>${r.rank ? T.ranked : `${T.room} ${esc(r.code)}`}</span><i>${T.back}</i></a><button data-a="drop-room" data-code="${esc(r.code)}" aria-label="${t`Xóa phòng ${esc(r.code)}`}" title="${T.drop}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></span>`).join('')}</div></div></section>` : ''}

  <section class="band hb h-ws"><div class="wrap">
    ${words('ma-soi', facts(G['ma-soi'].facts(Object.keys(ROLES).length)))}
    <div class="hp cast" aria-hidden="true">${fan(CAST, (r, at) => `<div class="cc ${ROLES[r].side}" ${at}>${icon(r)}<b>${ROLES[r].n}</b></div>`, 5)}</div>
  </div></section>

  <section class="band hb h-cm"><div class="wrap">
    <div class="hp hand7" aria-hidden="true">${fan(HAND, (c, at) => cardHTML(c, at, 'lg'), 7)}</div>
    ${words('xep-mau', `<ul class="hm">${G['xep-mau'].modes.map(([n, t]) => `<li><b>${n}</b>${t}</li>`).join('')}</ul>`)}
  </div></section>

  <section class="band hb h-mt"><div class="wrap">
    ${words('mien-tay', facts(G['mien-tay'].facts(Object.keys(CHAR).length)))}
    <div class="hp town" aria-hidden="true"><div class="ring"></div>
      ${GUNS.map((c, k) => `<div class="gun" style="${seatVars(k, GUNS.length)}">${portrait(c)}<b>${CHAR[c].n}</b></div>`).join('')}
      <div class="tcards">${fan(DRAWS, (c, at) => cardFace(c, at), 9)}</div>
      <div class="tr">${Object.keys(ROLE).slice(0, 4).map((r) => roleIcon(r)).join('')}</div>
    </div>
  </div></section>

  <section class="band hb h-mm"><div class="wrap">
    <div class="hp shift" aria-hidden="true">
      <div class="tins">${fan(LABELS, (k, at) => labelFace({ k }, at), 7)}</div>
      <div class="rollers"><div>${[0, 1].map(() => ['plain', 'plain', 'tin', 'plain', 'plain', 'plain', 'drum', 'plain'].map((k) => `<span>${PIECE[k]}</span>`).join('')).join('')}</div></div>
      <div class="crew">${SEATS.slice(0, 6).map((k) => `<span class="mm-ava">${catFace(k)}</span>`).join('')}</div>
    </div>
    ${words('meo-min', facts(G['meo-min'].facts(Object.keys(CARDS).length)))}
  </div></section>

  <section class="band hb h-dm"><div class="wrap">
    ${words('ham-nguc', facts(G['ham-nguc'].facts(CHARS.length)))}
    <div class="hp dm vault" aria-hidden="true"><div class="dm-floor">${runes}</div>
      ${PARTY.map(([c, hp], k) => `<div class="pal" style="${seatVars(k, PARTY.length)}">${medal(c, hp)}</div>`).join('')}
      <div class="spells">${fan(SPELLS, (c, at) => dungeonCard(c, at), 9)}</div>
    </div>
  </div></section>

  <section class="band hb h-co"><div class="wrap">
    <div class="hp co court" aria-hidden="true">${fan(Object.keys(COURT).slice(0, 5), (k, at) => courtFace(k, at), 7)}</div>
    ${words('coup', facts(G.coup.facts(Object.keys(COURT).length)))}
  </div></section>

  <section class="band how"><div class="wrap"><h2>${T.how}</h2><ol>${T.steps.map(([n, t]) => `<li><b>${n}</b>${t}</li>`).join('')}</ol><p>${T.foot}</p>${VERSION ? `<p class="ver">${t`Phiên bản ${VERSION}`}</p>` : ''}</div></section>
  </div>`;
}
