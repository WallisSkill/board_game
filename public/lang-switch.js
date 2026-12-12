// The VI / EN control, shown in the page header and in an open guide. app.js handles the click (data-a="lang").
import { t, getLang } from './i18n.js';

const NAMES = { vi: 'Tiếng Việt', en: 'English' }; // each language keeps its own name
export const langSwitch = () =>
  `<span class="langs" role="group" aria-label="${t`Ngôn ngữ`}">${Object.entries(NAMES)
    .map(([l, n]) => `<button data-a="lang" data-l="${l}" lang="${l}" aria-label="${n}" aria-pressed="${l === getLang()}">${l.toUpperCase()}</button>`)
    .join('')}</span>`;
