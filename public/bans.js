// Pictures and names of the things that can be banned from ranked matches (ids: see src/bans.js). Used by the owner's
// page and by the list of bans beside the "find a match" button.
import { cardHTML, icon, ROLES } from './art.js';
import { CN, VN, WVN } from './cm-cards.js';
import { CARD, CHAR, cardFace as bangCard, portrait } from './mien-tay-art.js';
import { cardFace as kittenCard } from './meo-min-art.js';
import { CARDS } from './meo-min-cards.js';
import { CH } from './dungeon-cards.js';
import { cardFace as spellCard, heroPic } from './dungeon-art.js';
import { explain } from './dungeon-text.js';
import { t, loc, getLang } from './i18n.js';
import { NAME } from './lang/vi-dungeon.js';

const off = 'tabindex="-1" aria-hidden="true"';
const round = (pic) => `<span class="rk-round">${pic}</span>`;
const spell = (id) => id.split('/');
const uno = (v) => ({ c: v === 'wild' || v === '+4' ? 'w' : 'r', v });

// name, pic, and what it does (text or '').
export function banned(game, id) {
  const at = id.indexOf(':'), kind = id.slice(0, at), k = id.slice(at + 1);
  if (kind === 'role') return { kind, name: ROLES[k].n, pic: round(icon(k)), text: ROLES[k].d };
  if (kind === 'char') return { kind, name: CHAR[k].n, pic: round(portrait(k)), text: CHAR[k].d };
  if (kind === 'hero') return { kind, name: CH[k].name, pic: round(heroPic(k)), text: CH[k].note };
  if (kind === 'spell') {
    const [cid, d] = spell(k), def = CH[cid].deck.find((x) => x.id === d);
    return { kind, of: cid, name: def.name, pic: `<span class="dm">${spellCard({ cid, id: d }, off, 'xs')}</span>`, note: getLang() === 'vi' ? NAME[def.name] : '', text: explain(def.fx).map((x) => x[2]).join(' ') };
  }
  if (game === 'xep-mau') return { kind, name: WVN[k] && uno(k).c === 'w' ? WVN[k] : VN[k] || t`Lá số ${k}`, pic: `<span>${cardHTML(uno(k), off)}</span>`, text: uno(k).c === 'w' ? '' : t`Cả bốn màu: ${['r', 'y', 'g', 'b'].map((c) => CN[c]).join(', ')}.` };
  if (game === 'mien-tay') return { kind, name: CARD[k].n, pic: `<span class="mt">${bangCard({ k, r: 14, s: 's' }, off)}</span>`, text: CARD[k].d };
  return { kind, name: CARDS[k].n, pic: `<span class="mm">${kittenCard({ k }, off)}</span>`, text: CARDS[k].d };
}
export const KIND = loc({ card: 'Lá bài', char: 'Nhân vật', hero: 'Tướng', spell: 'Thẻ của từng tướng', role: 'Vai' });
// "Draw Two, Skip": the bans of one game in a line.
export const banNames = (game, list) => list.map((id) => { const b = banned(game, id); return b.of ? `${b.name} (${CH[b.of].name})` : b.name; }).join(', ');
export const heroName = (cid) => CH[cid].name;
