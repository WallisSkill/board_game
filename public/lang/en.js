// All English texts. Keys are the Vietnamese sentences in the code; see public/i18n.js for the rules.
import shell from './en-shell.js';
import home from './en-home.js';
import rank from './en-rank.js';
import chat from './en-chat.js';
import xepMau from './en-xep-mau.js';
import mienTay from './en-mien-tay.js';
import meoMin from './en-meo-min.js';
import dungeon from './en-dungeon.js';
import coup from './en-coup.js';
import caNgua from './en-ca-ngua.js';
import tyPhu from './en-ty-phu.js';
import dungVao from './en-dung-vao.js';
import phaAn from './en-pha-an.js';
import friends from './en-friends.js';
import season from './en-season.js';
import wear from './en-wear.js';
import vip from './en-vip.js';
import feedback from './en-feedback.js';
import tools from './en-tools.js';
import eyes from './en-eyes.js';
import maSoiRoles from './en-ma-soi-roles.js';
import maSoi from './en-ma-soi.js';
import maSoiServer from './en-ma-soi-server.js';

export const PARTS = { shell, home, rank, chat, xepMau, mienTay, meoMin, dungeon, coup, caNgua, tyPhu, dungVao, phaAn, friends, season, wear, vip, feedback, tools, eyes, maSoiRoles, maSoi, maSoiServer };
export default Object.assign({}, ...Object.values(PARTS));
