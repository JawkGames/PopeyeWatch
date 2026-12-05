/**
 * art/index.js
 * Üretilmiş PNG texture multi-atlas'ını (assets/atlas.json), 21:9 gökyüzünü ve
 * 16:9 yükleme kapağını yükler; kapağın siyah-beyaz kopyasını kodla üretir.
 * Görsel listesi ve boyutları tek tablo olarak assets/manifest.json'da tutulur.
 */

import { CONFIG } from '../config.js';

export const ASSET_PATHS = {
  atlasJson: 'assets/atlas.json',
  atlasBase: 'assets/',
  sky: 'assets/env/env_sky.png',
  cover: 'assets/ui/cover.png',
  manifest: 'assets/manifest.json'
};

/**
 * BootScene preload aşamasında sadece kapak görselini kuyruğa alır.
 */
export function queueCoverAsset(scene) {
  if (!scene.textures.exists('cover-color')) {
    scene.load.image('cover-color', ASSET_PATHS.cover);
  }
}

/**
 * LoadingScene preload aşamasında ana multi-atlas'ı ve 21:9 gökyüzünü yükler.
 */
export function queueGameAssets(scene) {
  if (!scene.textures.exists(CONFIG.atlasKey)) {
    scene.load.multiatlas(CONFIG.atlasKey, ASSET_PATHS.atlasJson, ASSET_PATHS.atlasBase);
  }
  if (!scene.textures.exists('env_sky')) {
    scene.load.image('env_sky', ASSET_PATHS.sky);
  }
}

/**
 * Yüklü renkli kapak PNG'sinden (cover-color) siyah-beyaz (cover-bw) dokusunu üretir.
 */
export function buildGrayscaleCover(scene) {
  if (!scene.textures.exists('cover-color')) return;
  if (scene.textures.exists('cover-bw')) scene.textures.remove('cover-bw');

  const srcImg = scene.textures.get('cover-color').getSourceImage();
  const w = srcImg.width;
  const h = srcImg.height;

  const bwTex = scene.textures.createCanvas('cover-bw', w, h);
  const ctx = bwTex.getContext();
  ctx.drawImage(srcImg, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
    d[i] = lum;
    d[i + 1] = lum;
    d[i + 2] = lum;
  }
  ctx.putImageData(imgData, 0, 0);
  bwTex.refresh();
}
