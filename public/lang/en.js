// All English texts. Keys are the Vietnamese sentences in the code; see public/i18n.js for the rules.
import shell from './en-shell.js';
import home from './en-home.js';
import xepMau from './en-xep-mau.js';
import mienTay from './en-mien-tay.js';

export const PARTS = { shell, home, xepMau, mienTay };
export default Object.assign({}, ...Object.values(PARTS));
