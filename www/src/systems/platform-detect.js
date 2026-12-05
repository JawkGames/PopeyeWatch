/**
 * systems/platform-detect.js
 * Uygulama (Capacitor/Android) vs tarayıcı algılama, safe-area (çentik) okuma,
 * tarayıcı tam ekran + yatay yön kilidi ve titreşim (haptics) yardımcıları.
 */

import { saveSystem } from './save.js';

export const platform = {
  /**
   * Kod Capacitor native uygulaması içinde mi çalışıyor?
   */
  isNativeApp() {
    try {
      const cap = window.Capacitor;
      if (cap) {
        if (typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return true;
        const p = typeof cap.getPlatform === 'function' ? cap.getPlatform() : cap.platform;
        if (p === 'android' || p === 'ios') return true;
      }
      if (window.location && window.location.protocol === 'capacitor:') return true;
      // Android WebView içinde Capacitor köprüsü olmadan çalışan yerel paket kontrolü
      const ua = navigator.userAgent || '';
      if (/; wv\)/i.test(ua) && window.location.hostname === 'localhost') return true;
    } catch (_) {
      // yoksay
    }
    return false;
  },

  /**
   * Sadece tarayıcıda görünmesi gereken öğeler (Tam Ekran butonu vb.) gösterilsin mi?
   */
  shouldShowBrowserOnlyUi() {
    return !this.isNativeApp();
  },

  /**
   * CSS env(safe-area-inset-*) değerlerini piksel olarak okur.
   */
  getSafeAreaInsets() {
    try {
      const style = getComputedStyle(document.documentElement);
      const parsePx = (v) => Math.max(0, parseFloat(v) || 0);
      return {
        top: parsePx(style.getPropertyValue('--sat')),
        right: parsePx(style.getPropertyValue('--sar')),
        bottom: parsePx(style.getPropertyValue('--sab')),
        left: parsePx(style.getPropertyValue('--sal'))
      };
    } catch (_) {
      return { top: 0, right: 0, bottom: 0, left: 0 };
    }
  },

  isFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  },

  /**
   * Tarayıcıda tam ekrana geçer ve destekleniyorsa yatay (landscape) yönü kilitler.
   */
  async toggleFullscreenLandscape() {
    try {
      if (this.isFullscreen()) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        if (screen.orientation && screen.orientation.unlock) {
          try { screen.orientation.unlock(); } catch (_) {}
        }
        return false;
      } else {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          await el.requestFullscreen({ navigationUI: 'hide' });
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        }
        if (screen.orientation && screen.orientation.lock) {
          try { await screen.orientation.lock('landscape'); } catch (_) {}
        }
        return true;
      }
    } catch (_) {
      return this.isFullscreen();
    }
  },

  /**
   * Capacitor Android uygulamasında immersive tam ekranı tetikler (plugin varsa).
   */
  async applyNativeImmersive() {
    if (!this.isNativeApp()) return;
    try {
      const plugins = window.Capacitor && window.Capacitor.Plugins;
      if (plugins && plugins.StatusBar && plugins.StatusBar.hide) {
        await plugins.StatusBar.hide();
      }
    } catch (_) {
      // Native MainActivity zaten immersive ayarlı olacak (README'de belgeli)
    }
  },

  /**
   * Kısa titreşim (Haptics) — ayarlardan kapatılabilir.
   */
  triggerHaptics(kind = 'light') {
    if (!saveSystem.getSetting('haptics')) return;
    try {
      const plugins = window.Capacitor && window.Capacitor.Plugins;
      if (plugins && plugins.Haptics) {
        if (kind === 'heavy' && plugins.Haptics.impact) {
          plugins.Haptics.impact({ style: 'HEAVY' });
          return;
        }
        if (kind === 'medium' && plugins.Haptics.impact) {
          plugins.Haptics.impact({ style: 'MEDIUM' });
          return;
        }
        if (plugins.Haptics.impact) {
          plugins.Haptics.impact({ style: 'LIGHT' });
          return;
        }
      }
      if (navigator.vibrate) {
        const pattern = kind === 'heavy' ? [35, 25, 45] : kind === 'medium' ? 25 : 14;
        navigator.vibrate(pattern);
      }
    } catch (_) {
      // desteklenmeyen cihazda sessizce geç
    }
  }
};
