// The papers of a case, drawn as what they are: a statement by hand on lined paper, a till slip, a log, a letter, messages on a
// phone, a photo with a note, a report, a plan. What is in them comes from the server (src/cases/).
import { face, scene } from './pha-an-art.js';
import { t } from './i18n.js';

let esc = (s) => s;
export const setEsc = (f) => (esc = f);

// D: the paper, P: its person if it has one, line(i): the attributes of a line that can be marked.
export function paper(D, { c, P, line }) {
  let n = 0;
  const p = (x, cls = '') => `<p class="${cls}" ${line(n++)}>${esc(x)}</p>`, ps = (cls) => (D.p || []).map((x) => p(x, cls)).join('');
  const head = `<h4>${esc(D.t)}</h4>`, note = D.note ? p(D.note, 'note') : '';
  switch (D.k) {
    case 'khai':
      return `<div class="pp khai">${P ? `<i class="ph">${face(c, P.id)}</i>` : ''}${head}<p class="k">${P ? t`${esc(P.n)}, ${P.age} tuổi, ${esc(P.r)}. Ghi lúc ${D.at}.` : t`Ghi lúc ${D.at}.`}</p>${ps('pw')}</div>`;
    case 'phieu':
      return `<div class="pp phieu"><b class="shop">${esc(D.head)}</b><hr>${D.r.map(([a, b]) => `<div ${line(n++)}><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('')}${D.big ? `<hr><div class="big" ${line(n++)}><span>${esc(D.big[0])}</span><span>${esc(D.big[1])}</span></div>` : ''}${note}</div>`;
    case 'so':
      return `<div class="pp so">${head}<table><thead><tr>${D.cols.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${D.rows.map((r) => `<tr ${line(n++)}>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${note}</div>`;
    case 'thu':
      return `<div class="pp thu"><h4>${esc(D.head)}</h4>${ps('')}${D.sign ? `<p class="sign">${esc(D.sign)}</p>` : ''}</div>`;
    case 'chat':
      return `<div class="pp chat">${head}${D.m.map(([me, who, at, x]) => `<div class="b${me ? ' me' : ''}"><small>${esc(who)} · ${at}</small>${p(x)}</div>`).join('')}</div>`;
    case 'anh':
      return `<div class="pp anh">${scene(c, D.pic, esc(D.t))}${head}${ps('pw')}</div>`;
    case 'plan':
      return `<div class="pp plan">${head}${plan(D)}${ps('')}</div>`;
    default:
      return `<div class="pp bb">${head}${ps('')}<i class="seal" aria-hidden="true">${t`ĐỘI ĐIỀU TRA`}</i></div>`;
  }
}

// Words in a box: as many lines as they need.
function wrap(s, w, size) {
  const max = Math.max(5, Math.floor(w / (size * 0.53))), out = [''];
  for (const x of s.split(' ')) (out.at(-1) + ' ' + x).trim().length > max && out.at(-1) ? out.push(x) : (out[out.length - 1] = (out.at(-1) + ' ' + x).trim());
  return out;
}
const words = (s, x, y, w, size, cls = '') => { const L = wrap(s, w, size); return `<text class="${cls}" font-size="${size}" text-anchor="middle">${L.map((l, i) => `<tspan x="${x}" y="${(y + (i - (L.length - 1) / 2) * size * 1.15 + size * 0.35).toFixed(2)}">${esc(l)}</tspan>`).join('')}</text>`; };
function plan(D) {
  return `<svg viewBox="0 0 100 70" role="img" aria-label="${esc(D.t)}"><g class="rooms">${D.b.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</g>${(D.l || []).map(([a, b, c, d]) => `<path class="wire" d="M${a} ${b}H${(a + c) / 2}V${d}H${c}"/>`).join('')}${D.b.map(([x, y, w, h, s]) => words(s, x + w / 2, y + h / 2, w - 2, 3.6)).join('')}${(D.pts || []).map(([x, y, s]) => `<circle cx="${x}" cy="${y - 3.4}" r="1"/>${words(s, Math.max(12, Math.min(88, x)), y, 24, 3.3, 'pt')}`).join('')}</svg>`;
}
