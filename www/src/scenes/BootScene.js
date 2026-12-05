/**
 * scenes/BootScene.js
 * Başlangıç sahnesi: platform/immersive ayarlarını yapar, AdMob modülünü hazırlar,
 * kapak PNG'sini yükleyip siyah-beyaz sürümünü oluşturur ve LoadingScene'e geçer.
 */

import * as Phaser from 'phaser';
import { platform } from '../systems/platform-detect.js';
import { adsSystem } from '../systems/ads.js';
import { queueCoverAsset, buildGrayscaleCover } from '../art/index.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    this.load.setCORS('anonymous');
    queueCoverAsset(this);
  }

  create() {
    platform.applyNativeImmersive();
    adsSystem.init();

    // Kapak PNG'sinden siyah-beyaz dokuyu oluştur (yüklemede soldan sağa renklenecek)
    buildGrayscaleCover(this);

    this.scene.start('LoadingScene');
  }
}
