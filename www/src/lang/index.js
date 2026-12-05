/**
 * lang/index.js
 * Oyunun desteklediği diller (sıra = ayarlardaki dil döngüsü sırası).
 * Yeni dil: lang/<kod>.js ekle + bu listeye bir satır.
 */
import en from './en.js';
import tr from './tr.js';
import es from './es.js';
import fr from './fr.js';
import de from './de.js';
import pt from './pt.js';
import ru from './ru.js';
import id from './id.js';
import vi from './vi.js';
import ja from './ja.js';
import zh from './zh.js';
import ko from './ko.js';
import hi from './hi.js';
import ar from './ar.js';
import bn from './bn.js';
import ur from './ur.js';

export const LANGUAGES = [
  { code: 'en', name: "English", rtl: false, strings: en },
  { code: 'tr', name: "Türkçe", rtl: false, strings: tr },
  { code: 'es', name: "Español", rtl: false, strings: es },
  { code: 'fr', name: "Français", rtl: false, strings: fr },
  { code: 'de', name: "Deutsch", rtl: false, strings: de },
  { code: 'pt', name: "Português", rtl: false, strings: pt },
  { code: 'ru', name: "Русский", rtl: false, strings: ru },
  { code: 'id', name: "Indonesia", rtl: false, strings: id },
  { code: 'vi', name: "Tiếng Việt", rtl: false, strings: vi },
  { code: 'ja', name: "日本語", rtl: false, strings: ja },
  { code: 'zh', name: "中文", rtl: false, strings: zh },
  { code: 'ko', name: "한국어", rtl: false, strings: ko },
  { code: 'hi', name: "हिन्दी", rtl: false, strings: hi },
  { code: 'ar', name: "العربية", rtl: true, strings: ar },
  { code: 'bn', name: "বাংলা", rtl: false, strings: bn },
  { code: 'ur', name: "اردو", rtl: true, strings: ur }
];
