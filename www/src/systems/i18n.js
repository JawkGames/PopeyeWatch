/**
 * systems/i18n.js
 * Çok dilli metin sistemi. Diller lang/ klasöründe, liste lang/index.js'te.
 * İlk açılışta cihaz dili seçilir (desteklenmiyorsa İngilizce).
 */

import { saveSystem } from './save.js';
import { LANGUAGES } from '../lang/index.js';

const FALLBACK = 'en';
const BY_CODE = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]));

function detectDeviceLang() {
  const list = (navigator.languages && navigator.languages.length)
    ? navigator.languages
    : [navigator.language || FALLBACK];
  for (const tag of list) {
    const code = String(tag).toLowerCase().split(/[-_]/)[0];
    if (BY_CODE[code]) return code;
  }
  return FALLBACK;
}

export function getLang() {
  const saved = saveSystem.getSetting('lang');
  if (saved && BY_CODE[saved]) return saved;
  return detectDeviceLang();
}

export function getLangInfo(code = getLang()) {
  return BY_CODE[code] || BY_CODE[FALLBACK];
}

export function setLang(code) {
  if (!BY_CODE[code]) return;
  saveSystem.setSetting('lang', code);
}

/** Ayarlardaki dil butonu: listede bir sonraki dile geçer. */
export function nextLang() {
  const idx = LANGUAGES.findIndex((l) => l.code === getLang());
  const next = LANGUAGES[(idx + 1) % LANGUAGES.length].code;
  setLang(next);
  return next;
}

export function t(key, vars = null) {
  const dict = getLangInfo().strings;
  let text = dict[key] !== undefined ? dict[key] : (BY_CODE[FALLBACK].strings[key] ?? key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}

export { LANGUAGES };
