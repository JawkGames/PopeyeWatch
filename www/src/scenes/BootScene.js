/**
 * scenes/BootScene.js
 * Başlangıç sahnesi: platform/immersive ayarlarını yapar, AdMob modülünü hazırlar,
 * yükleme ekranı kapak dokularını üretip doğrudan LoadingScene'e geçer.
 */

import * as Phaser from 'phaser';
import { platform } from '../systems/platform-detect.js';
import { adsSystem } from '../systems/ads.js';
import { generateCoverTextures } from '../art/index.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    platform.applyNativeImmersive();
    adsSystem.init();

    // Yükleme ekranının siyah-beyaz -> renkli kapak görsellerini hemen üret
    generateCoverTextures(this);

    this.scene.start('LoadingScene');
  }
}
