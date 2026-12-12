// Coup: the characters and the actions in one table, shared by the server (public/games/coup.js) and the browser.
// Names are the printed ones; vi is the name in the Vietnamese edition, shown beside it on the Vietnamese page.
import { loc } from './i18n.js';

export const ROLES = loc({
  duke: { n: 'Duke', vi: 'Bá Tước', d: 'Tax: lấy 3 xu. Chặn Foreign Aid.' },
  assassin: { n: 'Assassin', vi: 'Sát Thủ', d: 'Assassinate: trả 3 xu, một người mất 1 lá.' },
  captain: { n: 'Captain', vi: 'Đại Úy', d: 'Steal: lấy 2 xu của một người. Chặn Steal.' },
  ambassador: { n: 'Ambassador', vi: 'Đại Sứ', d: 'Exchange: rút 2 lá, giữ lá mình muốn, trả lại 2 lá. Chặn Steal.' },
  contessa: { n: 'Contessa', vi: 'Hầu Tước', d: 'Chặn Assassinate.' },
  inquisitor: { n: 'Inquisitor', vi: 'Thẩm Tra Viên', d: 'Exchange: rút 1 lá, trả lại 1 lá. Examine: xem 1 lá của đối thủ, có thể bắt họ đổi. Chặn Steal.' },
}, ['vi', 'd']);

// s: the effect in a few words, d: in full. as: who you claim to be (no: who you claim not to be). cost: coins paid when it is announced. t: it is aimed at somebody.
// by: who may block it. all: anybody may block, not only the target. In a game with Inquisitors they take the Ambassador's place.
export const ACTS = loc({
  income: { n: 'Income', s: '+1 xu', d: 'Lấy 1 xu. Không ai cản được.' },
  aid: { n: 'Foreign Aid', s: '+2 xu', by: ['duke'], all: true, d: 'Lấy 2 xu. Duke chặn được.' },
  tax: { n: 'Tax', s: '+3 xu', as: 'duke', d: 'Lấy 3 xu.' },
  steal: { n: 'Steal', s: 'cướp 2 xu', as: 'captain', t: true, by: ['captain', 'ambassador'], d: 'Lấy 2 xu của một người. Captain và Ambassador chặn được.' },
  kill: { n: 'Assassinate', s: '3 xu: diệt 1 lá', as: 'assassin', t: true, cost: 3, by: ['contessa'], d: 'Trả 3 xu, một người mất 1 lá. Contessa chặn được.' },
  swap: { n: 'Exchange', s: 'đổi bài', as: 'ambassador', d: 'Rút thêm 2 lá từ chồng, giữ lá mình muốn, trả lại 2 lá.' },
  exam: { n: 'Examine', s: 'xem bài đối thủ', as: 'inquisitor', t: true, d: 'Xem kín 1 lá của đối thủ, rồi trả lại hoặc bắt họ đổi lá khác.' },
  conv: { n: 'Conversion', s: '1–2 xu: đổi phe', t: true, d: 'Đổi phe của mình (1 xu) hoặc của người khác (2 xu). Xu bỏ vào Treasury Reserve.' },
  emb: { n: 'Embezzle', s: 'lấy hết quỹ', no: 'duke', d: 'Lấy hết xu trong Treasury Reserve. Bạn phải KHÔNG có Duke.' },
  coup: { n: 'Coup', s: '7 xu: diệt 1 lá', t: true, cost: 7, d: 'Trả 7 xu, một người mất 1 lá. Không ai cản được. Có từ 10 xu thì bắt buộc dùng.' },
}, ['d', 's']);

// The two sides of Reformation.
export const SIDES = [{ k: 'loyal', n: 'Loyalist' }, { k: 'reform', n: 'Reformist' }];
