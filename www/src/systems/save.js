/**
 * systems/save.js
 * Rekorları, kullanıcı ayarlarını ve öğretici durumunu localStorage'da
 * try/catch güvenliğiyle saklar.
 */

const STORAGE_KEY = 'jawk_popeyewatch_save_v1';

const DEFAULT_DATA = {
  highScores: {
    normal: 0,
    hard: 0,
    endless: 0
  },
  settings: {
    music: true,
    sfx: true,
    haptics: true,
    lang: null
  },
  tutorialSeen: false,
  gamesPlayed: 0
};

class SaveSystem {
  constructor() {
    this.data = this._clone(DEFAULT_DATA);
    this.load();
  }

  _clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        this.data = {
          ...this._clone(DEFAULT_DATA),
          ...parsed,
          highScores: {
            ...DEFAULT_DATA.highScores,
            ...(parsed.highScores || {})
          },
          settings: {
            ...DEFAULT_DATA.settings,
            ...(parsed.settings || {})
          }
        };
      }
    } catch (_) {
      // Depolama erişilemezse bellekte devam et
    }
  }

  save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (_) {
      // Gizli mod / kota hatasında sessizce geç
    }
  }

  getHighScore(modeId) {
    return this.data.highScores[modeId] || 0;
  }

  getBestOverallScore() {
    return Math.max(
      this.data.highScores.normal || 0,
      this.data.highScores.hard || 0,
      this.data.highScores.endless || 0
    );
  }

  recordScore(modeId, score) {
    const prev = this.getHighScore(modeId);
    const isNewRecord = score > prev;
    if (isNewRecord) {
      this.data.highScores[modeId] = score;
      this.save();
    }
    return isNewRecord;
  }

  getSetting(key) {
    return this.data.settings[key];
  }

  setSetting(key, value) {
    this.data.settings[key] = value;
    this.save();
  }

  isTutorialSeen() {
    return Boolean(this.data.tutorialSeen);
  }

  markTutorialSeen() {
    this.data.tutorialSeen = true;
    this.save();
  }

  incrementGamesPlayed() {
    this.data.gamesPlayed = (this.data.gamesPlayed || 0) + 1;
    this.save();
    return this.data.gamesPlayed;
  }
}

export const saveSystem = new SaveSystem();
