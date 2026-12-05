/**
 * config.js
 * Oyunun tüm veri tabanlı (data-driven) ayarları: sürüm, ekran, şeritler,
 * eşya tablosu, zorluk eğrisi, oyun modları, renk paleti, ses tablosu ve AdMob ID'leri.
 */

export const CONFIG = {
  surum: '2.1.5',
  gameTitle: 'POPEYE WATCH',
  atlasKey: 'popeye-atlas',
  assetsManifest: 'assets/manifest.json',

  // Temel güvenli tasarım alanı (16:9). Geniş ekranlarda arka plan yanlara uzar.
  designWidth: 1920,
  designHeight: 1080,

  // Oyun kuralları
  maxMisses: 3,
  cleanSlateScores: [200, 500],
  spinachDurationMs: 8000,
  spinachMagnetRadius: 270,
  spinachMagnetStrength: 1350,
  spinachSpeedMultiplier: 1.55,
  spinachScoreMultiplier: 2,
  blutoPunchBonus: 120,
  blutoStunDurationMs: 6500,
  blutoTelegraphMs: 1300,
  hitStopCatchMs: 28,
  hitStopBombMs: 110,
  hitStopPunchMs: 90,

  // 5 şeritli klasik Game & Watch yerleşimi (sol gemi 0..420 arası)
  // Ana menüde Popeye'ın durduğu yer (butonların solunda, açık denizde)
  menuPopeyeX: 712,

  // Pipo ağzının (dumanın çıktığı yer) her Popeye karesindeki piksel konumu [x, y] (260x260 kare içinde)
  popeyePipeTip: {
    popeye_idle: [170, 35],
    popeye_catch: [162, 47],
    popeye_move: [202, 44],
    popeye_punch: [164, 44],
    popeye_sad: [195, 41],
    popeye_spinach: [169, 35]
  },

  lanes: {
    count: 5,
    xPositions: [560, 825, 1090, 1355, 1620],
    boatY: 858,
    catchY: 795,
    waterSplashY: 912,
    // Olive üst kat döşemesinde, Bluto alt kat döşemesinde durur (iskele sabit, sallanmazlar)
    oliveX: 235,
    oliveY: 324,
    blutoStandX: 275,
    blutoStandY: 497,
    oliveThrowX: 270,
    oliveThrowY: 341,
    blutoThrowX: 360,
    blutoThrowY: 542,
    // Eşya hedef şeride erken varır, sonra neredeyse dik düşer (nereye düşeceği belli olsun)
    approachCurve: 2.6,
    // Şeritteki eşya bu ilerlemeyi geçince Popeye kollarını kaldırır
    readyProgress: 0.5,
    catchHalfWidth: 112,
    // Yakalama alanı: kaldırılmış ellerin üstünden kayığa kadar (eşya Popeye'a değdiği an yakalanır)
    catchTopOffset: 215,
    harmfulHalfWidth: 84,
    blutoX: 295,
    blutoY: 675,
    moveTweenMs: 125,
    spinachMoveTweenMs: 82
  },

  // Oyun modları
  modes: {
    normal: {
      id: 'normal',
      labelKey: 'mode_normal',
      descKey: 'mode_normal_desc',
      speedMult: 0.72,
      spawnRateMult: 0.72,
      maxConcurrentBonus: -1,
      rainCountBonus: -1,
      blutoIntervalMult: 1.5,
      bombMult: 0.7,
      endlessScale: 0
    },
    hard: {
      id: 'hard',
      labelKey: 'mode_hard',
      descKey: 'mode_hard_desc',
      speedMult: 1.24,
      spawnRateMult: 1.26,
      maxConcurrentBonus: 1,
      blutoIntervalMult: 0.72,
      bombMult: 1.25,
      endlessScale: 0
    },
    endless: {
      id: 'endless',
      labelKey: 'mode_endless',
      descKey: 'mode_endless_desc',
      speedMult: 1.0,
      spawnRateMult: 1.0,
      maxConcurrentBonus: 1,
      blutoIntervalMult: 0.92,
      bombMult: 1.0,
      endlessScale: 0.0085 // her 10 saniyede +8.5% kademeli artış
    }
  },

  // Eşya tablosu (veri tabanlı)
  items: {
    bottle: {
      id: 'bottle',
      thrower: 'olive',
      frame: 'item_bottle',
      points: 10,
      missPenalty: 1,
      dodgeBonus: 0,
      isHarmful: false,
      isSpinach: false,
      flightDurationMs: 2650,
      arcHeight: 260,
      bounceAmp: 0,
      bounceFreq: 0,
      spinSpeed: 2.3,
      weight: 34,
      catchSfx: 'catch_bottle',
      particleColor: 0x6ce5ff,
      scale: 0.96
    },
    pineapple: {
      id: 'pineapple',
      thrower: 'olive',
      frame: 'item_pineapple',
      points: 15,
      missPenalty: 1,
      dodgeBonus: 0,
      isHarmful: false,
      isSpinach: false,
      flightDurationMs: 3150,
      arcHeight: 310,
      bounceAmp: 46,
      bounceFreq: 3.0,
      spinSpeed: 1.6,
      weight: 26,
      catchSfx: 'catch_pineapple',
      particleColor: 0xffd13b,
      scale: 0.98
    },
    hammer: {
      id: 'hammer',
      thrower: 'bluto',
      frame: 'item_hammer',
      points: 0,
      missPenalty: 0,
      dodgeBonus: 10,
      isHarmful: true,
      isSpinach: false,
      flightDurationMs: 2100,
      arcHeight: 230,
      bounceAmp: 0,
      bounceFreq: 0,
      spinSpeed: 6.2,
      weight: 14,
      catchSfx: 'bomb_hit',
      particleColor: 0xd9e8ff,
      scale: 0.96
    },
    anchor: {
      id: 'anchor',
      thrower: 'olive',
      frame: 'item_anchor',
      points: 30,
      missPenalty: 1,
      dodgeBonus: 0,
      isHarmful: false,
      isSpinach: false,
      flightDurationMs: 1820,
      arcHeight: 115,
      bounceAmp: 0,
      bounceFreq: 0,
      spinSpeed: 1.1,
      weight: 12,
      catchSfx: 'catch_anchor',
      particleColor: 0xffb347,
      scale: 1.0
    },
    spinach: {
      id: 'spinach',
      thrower: 'olive',
      frame: 'item_spinach',
      points: 25,
      missPenalty: 0,
      dodgeBonus: 0,
      isHarmful: false,
      isSpinach: true,
      flightDurationMs: 2450,
      arcHeight: 290,
      bounceAmp: 16,
      bounceFreq: 2.0,
      spinSpeed: 2.8,
      weight: 5,
      catchSfx: 'spinach_power',
      particleColor: 0x4cff72,
      scale: 1.04
    },
    bomb: {
      id: 'bomb',
      thrower: 'bluto',
      frame: 'item_bomb',
      points: 0,
      missPenalty: 0,
      dodgeBonus: 15,
      isHarmful: true,
      isSpinach: false,
      flightDurationMs: 2250,
      arcHeight: 215,
      bounceAmp: 0,
      bounceFreq: 0,
      spinSpeed: 3.1,
      weight: 11,
      catchSfx: 'bomb_hit',
      particleColor: 0xff5a2a,
      scale: 1.0
    }
  },

  // Zorluk eğrisi (süre sn ve puan bazlı)
  difficultyCurve: [
    { minScore: 0,    minSec: 0,   speedScale: 1.00, spawnIntervalMs: 1750, maxConcurrent: 2, bombChance: 0.06, blutoIntervalMs: 20000, rainCount: 2 },
    { minScore: 60,   minSec: 18,  speedScale: 1.08, spawnIntervalMs: 1520, maxConcurrent: 3, bombChance: 0.10, blutoIntervalMs: 17500, rainCount: 3 },
    { minScore: 150,  minSec: 40,  speedScale: 1.16, spawnIntervalMs: 1320, maxConcurrent: 3, bombChance: 0.13, blutoIntervalMs: 15000, rainCount: 3 },
    { minScore: 280,  minSec: 70,  speedScale: 1.26, spawnIntervalMs: 1140, maxConcurrent: 4, bombChance: 0.16, blutoIntervalMs: 13000, rainCount: 4 },
    { minScore: 450,  minSec: 105, speedScale: 1.38, spawnIntervalMs: 980,  maxConcurrent: 4, bombChance: 0.19, blutoIntervalMs: 11200, rainCount: 4 },
    { minScore: 700,  minSec: 145, speedScale: 1.52, spawnIntervalMs: 840,  maxConcurrent: 5, bombChance: 0.22, blutoIntervalMs: 9800,  rainCount: 5 }
  ],

  // Kombo eşikleri
  comboTiers: [
    { streak: 0,  mult: 1 },
    { streak: 4,  mult: 2 },
    { streak: 9,  mult: 3 },
    { streak: 15, mult: 4 },
    { streak: 22, mult: 5 }
  ],

  // Renk paleti (canlı, güneşli, modern 2.5D liman teması)
  palette: {
    skyTop: '#2ea8ff',
    skyMid: '#73d2ff',
    skyHorizon: '#fff1b8',
    sunCore: '#fff9d6',
    sunGlow: '#ffd452',
    mountainFar: '#6ea8cf',
    mountainNear: '#4c88b5',
    seaDeep: '#0c5288',
    seaMid: '#137dc5',
    seaBright: '#29b6f6',
    seaFoam: '#eefbff',
    woodLight: '#d89248',
    woodMid: '#a56226',
    woodDark: '#693914',
    outline: '#1d1c2e',
    gold: '#ffcf33',
    goldDark: '#d4860a',
    red: '#ff4757',
    redDark: '#b31d2d',
    green: '#2ed573',
    greenDark: '#168544',
    blue: '#1e90ff',
    blueDark: '#0c4fa3',
    cream: '#fff9eb',
    panelBg: '#133154',
    panelBorder: '#ffd147'
  },

  // Ses tablosu (her sesin temel şiddeti ve türü)
  audio: {
    masterVolume: 0.9,
    defaultMusicVolume: 0.45,
    defaultSfxVolume: 0.85,
    sfx: {
      throw:           { volume: 0.55, pitchJitter: 0.08 },
      catch_bottle:    { volume: 0.85, pitchJitter: 0.06 },
      catch_pineapple: { volume: 0.82, pitchJitter: 0.05 },
      catch_hammer:    { volume: 0.88, pitchJitter: 0.05 },
      catch_anchor:    { volume: 0.92, pitchJitter: 0.04 },
      splash:          { volume: 0.72, pitchJitter: 0.09 },
      miss:            { volume: 0.88, pitchJitter: 0.0 },
      bomb_hit:        { volume: 0.95, pitchJitter: 0.03 },
      dodge_bonus:     { volume: 0.75, pitchJitter: 0.05 },
      combo_up:        { volume: 0.80, pitchJitter: 0.0 },
      spinach_power:   { volume: 0.95, pitchJitter: 0.0 },
      punch_wave:      { volume: 0.95, pitchJitter: 0.02 },
      bluto_warn:      { volume: 0.72, pitchJitter: 0.0 },
      bluto_slam:      { volume: 0.96, pitchJitter: 0.02 },
      bluto_stun:      { volume: 0.88, pitchJitter: 0.0 },
      clean_slate:     { volume: 0.95, pitchJitter: 0.0 },
      game_over:       { volume: 0.90, pitchJitter: 0.0 },
      ui_click:        { volume: 0.65, pitchJitter: 0.04 },
      move_boat:       { volume: 0.36, pitchJitter: 0.07 }
    }
  },

  // Reklam ayarları (AdMob — ŞU AN TEST ID'LERİ KULLANILMAKTADIR!)
  ads: {
    isTestMode: true, // TEST — Yayından önce gerçek Jawk AdMob ID'leri ile değiştirin!
    interstitialEveryNGames: 3,
    rewardedPerRunLimit: 1,
    android: {
      // Google resmi AdMob TEST ID'leri:
      appId: 'ca-app-pub-3940256099942544~3347511713', // TEST
      interstitialId: 'ca-app-pub-3940256099942544/1033173712', // TEST
      rewardedId: 'ca-app-pub-3940256099942544/5224354917' // TEST
    }
  },

  // Nesne havuzu boyutları
  pools: {
    items: 24,
    particles: 90,
    splashes: 24,
    floatingTexts: 24
  }
};
