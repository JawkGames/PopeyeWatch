/**
 * systems/layout.js
 * 1920x1080 güvenli oyun alanını koruyarak 18:9 / 19.5:9 / 20:9 geniş telefonlarda
 * sıfır siyah kenar boşluğu ve çentik (safe-area) uyumlu UI köşe konumlandırması sağlar.
 */

import { CONFIG } from '../config.js';
import { platform } from './platform-detect.js';

/**
 * Kamerayı tasarım merkezine (960, 540) odaklar ve ekran oranına göre zoom ayarlar.
 */
export function fitCamera(scene) {
  const cam = scene.cameras && scene.cameras.main;
  if (!cam) return null;

  const w = Math.max(1, scene.scale.width);
  const h = Math.max(1, scene.scale.height);
  const zoom = Math.min(w / CONFIG.designWidth, h / CONFIG.designHeight);

  cam.setZoom(zoom);
  cam.centerOn(CONFIG.designWidth / 2, CONFIG.designHeight / 2);

  return getUiBounds(scene);
}

/**
 * Görünür dünya sınırlarını ve safe-area (çentik) boşluklu güvenli UI kenarlarını döndürür.
 */
export function getUiBounds(scene) {
  const cam = scene.cameras && scene.cameras.main;
  const w = Math.max(1, scene.scale.width);
  const h = Math.max(1, scene.scale.height);
  const zoom = cam ? Math.max(0.05, cam.zoom) : Math.min(w / CONFIG.designWidth, h / CONFIG.designHeight);

  const visibleW = w / zoom;
  const visibleH = h / zoom;
  const cx = CONFIG.designWidth / 2;
  const cy = CONFIG.designHeight / 2;

  const left = cx - visibleW / 2;
  const right = cx + visibleW / 2;
  const top = cy - visibleH / 2;
  const bottom = cy + visibleH / 2;

  const insets = platform.getSafeAreaInsets();
  const pad = 26;

  return {
    left,
    right,
    top,
    bottom,
    width: visibleW,
    height: visibleH,
    centerX: cx,
    centerY: cy,
    safeLeft: left + pad + insets.left / zoom,
    safeRight: right - pad - insets.right / zoom,
    safeTop: top + pad + insets.top / zoom,
    safeBottom: bottom - pad - insets.bottom / zoom
  };
}

/**
 * Sahneye otomatik resize dinleyicisi bağlar ve sahne kapanınca temizler.
 */
export function bindResponsiveLayout(scene, onLayout) {
  const apply = () => {
    const bounds = fitCamera(scene);
    if (bounds && onLayout) onLayout(bounds);
  };
  apply();
  scene.scale.on('resize', apply);
  scene.events.once('shutdown', () => {
    scene.scale.off('resize', apply);
  });
  scene.events.once('destroy', () => {
    scene.scale.off('resize', apply);
  });
}
