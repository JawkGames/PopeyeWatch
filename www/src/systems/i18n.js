/**
 * systems/i18n.js
 * Türkçe (TR) ve İngilizce (EN) metin tablosu. Tüm UI metinleri buradan okunur.
 */

import { saveSystem } from './save.js';

const STRINGS = {
  tr: {
    play: 'OYNA',
    settings: 'AYARLAR',
    high_score: 'REKOR',
    score: 'SKOR',
    best: 'EN İYİ',
    combo: 'KOMBO',
    max_combo: 'EN UZUN KOMBO',
    mode_normal: 'NORMAL',
    mode_hard: 'ZOR',
    mode_endless: 'SONSUZ',
    mode_normal_desc: 'Yavaş başlar, kademeli hızlanır',
    mode_hard_desc: 'Hızlı başlar, sık yağmur dalgası',
    mode_endless_desc: 'Sürekli artan tempo, rekor için',
    paused: 'DURAKLATILDI',
    resume: 'DEVAM ET',
    restart: 'YENİDEN BAŞLA',
    main_menu: 'ANA MENÜ',
    game_over: 'OYUN BİTTİ',
    new_record: 'YENİ REKOR!',
    play_again: 'TEKRAR OYNA',
    watch_ad_continue: 'REKLAM İZLE & DEVAM ET',
    music: 'MÜZİK',
    sfx: 'EFEKTLER',
    haptics: 'TİTREŞİM',
    language: 'DİL',
    on: 'AÇIK',
    off: 'KAPALI',
    back: 'GERİ',
    punch: 'YUMRUK!',
    spinach_mode: 'ISPANAK MODU!',
    clean_slate: 'TEMİZ SAYFA!',
    missed: 'KAÇTI!',
    bluto_rain: 'BLUTO YAĞMURU!',
    bluto_ko: 'BLUTO SERSEMLEDİ! +{bonus}',
    dodge_bonus: 'KAÇTIN! +{bonus}',
    loading: 'YÜKLENİYOR...',
    tut_step_1_title: '1 / 3  HAREKET ET',
    tut_step_1_body: 'SOL / SAĞ butonlarına bas, ekrana dokun ya da kaydır. Popeye 5 şeritte hızla kayar!',
    tut_step_2_title: '2 / 3  EŞYALARI YAKALA',
    tut_step_2_body: 'Olive\'in attığı şişe, ananas ve çapayı yakala. Düşeceği yer suda sarı halkayla görünür. Ispanak konservesiyle SÜPER GÜÇ aç!',
    tut_step_3_title: '3 / 3  ÇEKİÇ VE BOMBADAN KAÇ!',
    tut_step_3_body: 'Bluto\'nun attığı çekiç ve bombayı yakalama (kırmızı halka) — denize düşerse bonus kazanırsın! 200 ve 500 puanda canlar yenilenir.',
    tut_next: 'İLERİ',
    tut_start: 'BAŞLA!',
    ad_loading: 'Reklam yükleniyor...'
  },
  en: {
    play: 'PLAY',
    settings: 'SETTINGS',
    high_score: 'HIGH SCORE',
    score: 'SCORE',
    best: 'BEST',
    combo: 'COMBO',
    max_combo: 'BEST COMBO',
    mode_normal: 'NORMAL',
    mode_hard: 'HARD',
    mode_endless: 'ENDLESS',
    mode_normal_desc: 'Steady start, gradual speedup',
    mode_hard_desc: 'Fast pace, frequent item rain',
    mode_endless_desc: 'Endless ramp for high scores',
    paused: 'PAUSED',
    resume: 'RESUME',
    restart: 'RESTART',
    main_menu: 'MAIN MENU',
    game_over: 'GAME OVER',
    new_record: 'NEW RECORD!',
    play_again: 'PLAY AGAIN',
    watch_ad_continue: 'WATCH AD & CONTINUE',
    music: 'MUSIC',
    sfx: 'SFX',
    haptics: 'HAPTICS',
    language: 'LANGUAGE',
    on: 'ON',
    off: 'OFF',
    back: 'BACK',
    punch: 'PUNCH!',
    spinach_mode: 'SPINACH POWER!',
    clean_slate: 'CLEAN SLATE!',
    missed: 'MISSED!',
    bluto_rain: 'BLUTO RAIN!',
    bluto_ko: 'BLUTO STUNNED! +{bonus}',
    dodge_bonus: 'DODGED! +{bonus}',
    loading: 'LOADING...',
    tut_step_1_title: '1 / 3  MOVE THE BOAT',
    tut_step_1_body: 'Use LEFT / RIGHT buttons, tap either side, or swipe. Popeye snaps smoothly across 5 lanes!',
    tut_step_2_title: '2 / 3  CATCH ITEMS',
    tut_step_2_body: 'Catch bottles, pineapples and anchors (yellow ring shows where they land). Grab SPINACH for magnet, x2 score & PUNCH!',
    tut_step_3_title: '3 / 3  DODGE HAMMERS & BOMBS!',
    tut_step_3_body: 'Never catch Bluto\'s hammers and bombs (red ring) — let them splash for bonus points! Misses clear at 200 and 500 points.',
    tut_next: 'NEXT',
    tut_start: 'START!',
    ad_loading: 'Loading ad...'
  }
};

export function getLang() {
  const lang = saveSystem.getSetting('lang');
  return STRINGS[lang] ? lang : 'tr';
}

export function setLang(lang) {
  if (!STRINGS[lang]) return;
  saveSystem.setSetting('lang', lang);
}

export function toggleLang() {
  const next = getLang() === 'tr' ? 'en' : 'tr';
  setLang(next);
  return next;
}

export function t(key, vars = null) {
  const dict = STRINGS[getLang()] || STRINGS.tr;
  let text = dict[key] !== undefined ? dict[key] : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
