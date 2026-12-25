// The entrance of the greatest figures (cosmetics-list.js, from level 7 up): a short film of their own when a game of Cờ Tỷ Phú begins, for
// everybody at the table, and in the shop at a press. A layer of its own on <body>; only transform and opacity move. A press ends it,
// and with reduced motion or in a hidden tab there is none.
import { t } from './i18n.js';
import { picsOf } from './figures.js';

const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const TIEN = '/art/nhan-vat/tien/', esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const bigPic = (x, part = 'to') => picsOf(x)[0].replace('.webp', `-${part}.webp`);
const MEADOW = '/art/nhan-vat/ban/dong-hoa.svg';
const pictures = (x) => x.hop ? [bigPic(x), bigPic(x, 'gan'), bigPic(x, 'nhay'), MEADOW] : [bigPic(x), bigPic(x, 'gan'), picsOf(x)[0].replace('.webp', '-bay.webp'), TIEN + 'nui.webp', TIEN + 'tran.webp', TIEN + 'may.webp'];
export function init() {
  const css = new URL('./cut.css', import.meta.url).href;
  if (!document.querySelector(`link[href="${css}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css }));
}
const kept = new Map(); // fetched ahead of time, and held on to
export function ready(x) {
  if (!kept.has(x.id)) { const list = pictures(x).map((src) => Object.assign(new Image(), { src })); kept.set(x.id, { list, all: Promise.all(list.map((im) => im.decode().catch(() => {}))) }); }
  return kept.get(x.id).all;
}

let ending = null;
// name: who wears it. Resolves when it is over.
export async function entrance(x, name) {
  if (reduced.matches || document.hidden || ending) return;
  init();
  let over = false;
  await Promise.race([ready(x), new Promise((r) => setTimeout(r, 2500))]); // on a slow line the game does not wait for it
  if (document.hidden || ending) return;
  const [p, q] = x.glow.split(' '), el = Object.assign(document.createElement('div'), { id: 'cut' });
  el.style.cssText = `--p:${p};--q:${q}`;
  if (x.hop) el.className = 'cute';
  el.innerHTML = `<i class="c-sky"></i><i class="c-mist"></i><i class="c-mist far"></i><i class="c-rush"></i><img class="c-bay" src="${pictures(x)[2]}" alt="">
    <div class="c-eyes"><img src="${bigPic(x, 'gan')}" alt=""><i></i></div><i class="c-glow"></i><i class="c-seal"></i><img class="c-full" src="${bigPic(x)}" alt=""><i class="c-fog"></i>
    <span class="c-petals">${Array.from({ length: 16 }, (_, i) => `<b style="--x:${(i * 61) % 100}%;--d:${(-(i * 0.53) % 4).toFixed(2)}s;--s:${(0.6 + ((i * 37) % 10) / 12).toFixed(2)}"></b>`).join('')}</span>
    <div class="c-name"><small>${esc(name)}</small><strong>${esc(x.name)}</strong><em>${x.hop ? t`Tới chơi với mọi người nè!` : t`Giáng lâm`}</em></div><i class="c-slash"></i><i class="c-bar"></i><i class="c-bar low"></i><button class="c-skip">${t`Bỏ qua`}</button>`;
  document.body.append(el);
  const END = 5400, all = [], play = (sel, frames, at, ms, easing = 'ease-out') => { for (const e of sel ? el.querySelectorAll(sel) : [el]) all.push(e.animate(frames, { delay: at, duration: ms, easing, fill: 'both' })); };
  play('.c-sky', [{ transform: 'scale(1.3) translateX(4%)', opacity: 0 }, { opacity: 1, offset: 0.06 }, { transform: 'scale(1.02) translateX(-2%)', opacity: 1 }], 0, END, 'linear');
  play('.c-bar', [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 0, 380);
  play('.c-rush', [{ opacity: 0, transform: 'translateX(20%)' }, { opacity: 0.85, offset: 0.25 }, { opacity: 0.85, offset: 0.75 }, { opacity: 0, transform: 'translateX(-20%)' }], 250, 1450, 'linear');
  // The rabbit comes leaping with her in its arms, three times up and down; he flies.
  if (x.hop) play('.c-bay', Array.from({ length: 13 }, (_, i) => { const k = i / 12, up = Math.abs(Math.sin(k * 3 * Math.PI)); return { transform: `translate(${(70 - 150 * k).toFixed(1)}vw,${(12 - 30 * up).toFixed(1)}vh) scale(${(0.7 + k * 0.5 + (up < 0.1 ? 0.06 : 0)).toFixed(2)},${(0.7 + k * 0.5 - (up < 0.1 ? 0.08 : 0)).toFixed(2)}) rotate(${(-7 * Math.cos(k * 6 * Math.PI)).toFixed(1)}deg)`, opacity: 1 }; }), 250, 1500, 'linear');
  else play('.c-bay', [{ transform: 'translate(90vw,-14vh) scale(.5) rotate(7deg)', opacity: 0 }, { transform: 'translate(24vw,-3vh) scale(.92) rotate(3deg)', opacity: 1, offset: 0.34 }, { transform: 'translate(-4vw,0) scale(1.05) rotate(0deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(calc(-55vw - 85%),9vh) scale(1.6) rotate(-6deg)', opacity: 1 }], 250, 1500, 'linear');
  play('.c-slash', [{ transform: 'rotate(-12deg) scale(0,1)', opacity: 1 }, { transform: 'rotate(-12deg) scale(1,1)', opacity: 1, offset: 0.4 }, { transform: 'rotate(-12deg) scale(1,26)', opacity: 0 }], 1560, 460, 'ease-in');
  play('.c-eyes', [{ opacity: 0, transform: 'translateY(-50%) rotate(-5deg) scale(1.3,.02)' }, { opacity: 1, transform: 'translateY(-50%) rotate(-5deg) scale(1)', offset: 0.18 }, { opacity: 1, transform: 'translateY(-50%) rotate(-5deg) scale(1.03)', offset: 0.84 }, { opacity: 0, transform: 'translateY(-50%) rotate(-5deg) scale(1.2,.02)' }], 1720, 1150);
  play('.c-eyes img', [{ transform: 'translate(-46%,-46%)' }, { transform: 'translate(-54%,-46%)' }], 1720, 1150, 'linear');
  play('.c-eyes i', [{ transform: 'translateX(-120%) skewX(-24deg)' }, { transform: 'translateX(460%) skewX(-24deg)' }], 2050, 620, 'ease-in-out');
  play('.c-glow', [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], 2650, 900);
  play('.c-seal', [{ opacity: 0, transform: 'scale(.2) rotate(-90deg)' }, { opacity: 0.95, transform: 'scale(1) rotate(0deg)', offset: 0.3 }, { opacity: 0.8, transform: 'scale(1.05) rotate(50deg)' }], 2650, 2700);
  play('.c-full', [{ opacity: 0, transform: 'translateY(26%) scale(1.25)' }, { opacity: 1, transform: 'translateY(0) scale(1.02)', offset: 0.24 }, { opacity: 1, transform: 'translateY(-1.5%) scale(1)' }], 2720, 2600);
  play('.c-fog', [{ opacity: 0 }, { opacity: 1 }], 2700, 700);
  play('.c-name', [{ opacity: 0, transform: 'translateX(12%)', letterSpacing: '.3em' }, { opacity: 1, transform: 'none', letterSpacing: '0' }], 3150, 700);
  play('', [{ opacity: 1 }, { opacity: 0 }], END - 420, 420, 'ease-in');
  await new Promise((done) => {
    ending = () => { if (over) return; over = true; ending = null; removeEventListener('keydown', key); el.remove(); done(); };
    const key = (e) => ['Escape', 'Enter', ' '].includes(e.key) && ending?.(), stop = ending;
    addEventListener('keydown', key);
    el.addEventListener('click', stop);
    all.at(-1).finished.then(stop, stop);
  });
}
globalThis.addEventListener?.('hashchange', () => ending?.());
document.addEventListener?.('visibilitychange', () => document.hidden && ending?.());

// The frame of its own that everything of the highest level has in the shop: the peaks he comes from, moving, with all it can do beside it.
const shownBig = (x) => (x.kind === 'step' ? `${TIEN}b-${x.look}-to.webp` : x.kind === 'house' ? `${TIEN}nha-${x.look.split(':')[1]}-to.webp` : bigPic(x));
export const stage = (x) => `<span class="ms-scene k-${x.kind}${x.level > 7 ? ' cute' : ''}" style="--p:${x.glow.split(' ')[0]};--q:${x.glow.split(' ')[1]}"><i class="ms-sky"></i><i class="ms-glow"></i><i class="ms-seal"></i><img src="${shownBig(x)}" alt="" loading="lazy" draggable="false"><i class="ms-fog"></i>${x.hop ? `<i class="ms-hop" style="--pic:url(${bigPic(x, 'bay')})"><b></b></i>` : ''}<span class="c-petals">${Array.from({ length: 9 }, (_, i) => `<b style="--x:${(i * 67) % 100}%;--d:${(-(i * 0.9) % 5).toFixed(2)}s;--s:${(0.5 + ((i * 37) % 10) / 16).toFixed(2)}"></b>`).join('')}</span></span>`;
export const feats = (x) => x?.hop ? [t`Thỏ bế: thỏ bông bế cô bé nhảy qua từng ô`, t`Bay lượn: tự bay một vòng, nháy mắt lè lưỡi, thỏ đứng chờ đỡ`, t`Hang thỏ: chui xuống hang, trồi lên ở ô đến`, t`Bóng bay: chùm bóng tim nhấc lên, thả bóng khi tới`, t`Cầu vồng: trượt trên cầu vồng từ đầu tới cuối`, t`Cưỡi mây: ngồi mây với thỏ, rải tim dọc đường`, t`Tên lửa cà rốt: cưỡi cà rốt phụt lửa bay vèo`, t`Thỏ khổng lồ: cưỡi thỏ to, mỗi cú nhảy rung cả bàn`, t`Mũ ảo thuật: nhảy vào mũ, hiện ra từ mũ ở ô đến`, t`Màn xuất hiện riêng khi vào ván, cả bàn cùng xem`] : [t`Thanh Long hộ thể: cưỡi rồng xanh mà đi`, t`Phân thân: một người hóa thành bảy`, t`Súc địa thành thốn: mỗi bước nở một đóa sen`, t`Xé không gian: bước qua vết nứt là tới`, t`Hóa hạc: tan thành đàn hạc trắng`, t`Thiên lôi giáng: hiện ra giữa tia sét`, t`Màn xuất hiện riêng khi vào ván, cả bàn cùng xem`];
