/**
 * systems/ads.js
 * Capacitor AdMob reklam modülü.
 * - Uygulamada (Capacitor): gerçek @capacitor-community/admob eklentisini çağırır.
 * - Tarayıcıda: reklam çağrılarını sessizce simüle eder.
 * Tüm reklam ID'leri config.js içinde tek merkezde tutulur (şu an TEST ID'leridir).
 */

import { CONFIG } from '../config.js';
import { platform } from './platform-detect.js';
import { saveSystem } from './save.js';

class AdsSystem {
  constructor() {
    this.initialized = false;
    this.interstitialReady = false;
    this.rewardedReady = false;
  }

  _getPlugin() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  }

  async init() {
    if (this.initialized) return;
    this.initialized = true;

    if (!platform.isNativeApp()) {
      this.interstitialReady = true;
      this.rewardedReady = true;
      return;
    }

    const AdMob = this._getPlugin();
    if (!AdMob) return;

    try {
      await AdMob.initialize({
        initializeForTesting: CONFIG.ads.isTestMode
      });
      this.preloadInterstitial();
      this.preloadRewarded();
    } catch (err) {
      console.warn('[ads] AdMob init hatası:', err);
    }
  }

  async preloadInterstitial() {
    if (!platform.isNativeApp()) return;
    const AdMob = this._getPlugin();
    if (!AdMob) return;
    try {
      await AdMob.prepareInterstitial({
        adId: CONFIG.ads.android.interstitialId,
        isTesting: CONFIG.ads.isTestMode
      });
      this.interstitialReady = true;
    } catch (_) {
      this.interstitialReady = false;
    }
  }

  async preloadRewarded() {
    if (!platform.isNativeApp()) return;
    const AdMob = this._getPlugin();
    if (!AdMob) return;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: CONFIG.ads.android.rewardedId,
        isTesting: CONFIG.ads.isTestMode
      });
      this.rewardedReady = true;
    } catch (_) {
      this.rewardedReady = false;
    }
  }

  /**
   * Her N oyun sonunda bir geçiş (interstitial) reklamı gösterir.
   */
  async onGameFinished() {
    const count = saveSystem.incrementGamesPlayed();
    const everyN = Math.max(1, CONFIG.ads.interstitialEveryNGames || 3);
    if (count % everyN !== 0) return false;

    if (!platform.isNativeApp()) {
      // Tarayıcıda sessiz simülasyon
      return true;
    }

    const AdMob = this._getPlugin();
    if (!AdMob) return false;

    try {
      if (!this.interstitialReady) {
        await this.preloadInterstitial();
      }
      await AdMob.showInterstitial();
      this.interstitialReady = false;
      this.preloadInterstitial();
      return true;
    } catch (_) {
      this.interstitialReady = false;
      this.preloadInterstitial();
      return false;
    }
  }

  /**
   * "Reklam izle ve devam et" ödüllü reklamını gösterir.
   * Ödül kazanılırsa true döner.
   */
  async showRewardedContinue() {
    if (!platform.isNativeApp()) {
      // Tarayıcı test modunda kısa gecikmeyle başarılı simülasyon
      await new Promise((r) => setTimeout(r, 320));
      return true;
    }

    const AdMob = this._getPlugin();
    if (!AdMob) return false;

    try {
      if (!this.rewardedReady) {
        await this.preloadRewarded();
      }
      const reward = await AdMob.showRewardVideoAd();
      this.rewardedReady = false;
      this.preloadRewarded();
      return Boolean(reward);
    } catch (_) {
      this.rewardedReady = false;
      this.preloadRewarded();
      return false;
    }
  }
}

export const adsSystem = new AdsSystem();
