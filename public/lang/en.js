// All English texts. Keys are the Vietnamese sentences in the code; see public/i18n.js for the rules.
import shell from './en-shell.js';
import xepMau from './en-xep-mau.js';
import mienTay from './en-mien-tay.js';
import maSoi from './en-ma-soi.js';

export const PARTS = { shell, xepMau, mienTay, maSoi };
export default Object.assign({}, ...Object.values(PARTS));
