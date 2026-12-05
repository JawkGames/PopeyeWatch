/**
 * scenes/LoadingScene.js
 * Klasik yükleme ekranı: üretilmiş 16:9 kapak görseli siyah-beyaz başlar;
 * texture multi-atlas, gökyüzü ve Web Audio SFX buffer'ları yüklendikçe
 * soldan sağa doğru renklenir; %100 olunca doğrudan MenuScene açılır.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { queueGameAssets } from '../art/index.js';
import { audioSystem } from '../systems/audio.js';
import { bindResponsiveLayout } from '../systems/layout.js';
import { t } from '../systems/i18n.js';

export class LoadingScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LoadingScene' });
  }

  create() {
    this.cameras.main.setBackgroundColor('#0b2d4d');

    const cx = CONFIG.designWidth / 2;
    const cy = CONFIG.designHeight / 2;

    // Altta siyah-beyaz kapak, üstte soldan sağa kırpılarak açılan renkli kapak
    this.coverBw = this.add.image(cx, cy, 'cover-bw').setDepth(1);
    this.coverColor = this.add.image(cx, cy, 'cover-color').setDepth(2);

    this.coverTexW = this.coverColor.width;
    this.coverTexH = this.coverColor.height;
    this.coverColor.setCrop(0, 0, 0, this.coverTexH);

    // Alt kenarda sade ilerleme etiketi
    this.statusText = this.add.text(cx, CONFIG.designHeight - 58, `${t('loading')} 0%`, {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#fff8d6',
      stroke: '#10182b',
      strokeThickness: 6
    }).setOrigin(0.5).setDepth(10);

    bindResponsiveLayout(this, (bounds) => {
      const scaleCover = Math.max(bounds.width / this.coverTexW, bounds.height / this.coverTexH);
      this.coverBw.setScale(scaleCover);
      this.coverColor.setScale(scaleCover);
      this.statusText.setPosition(bounds.centerX, bounds.safeBottom - 36);
    });

    this.targetProgress = 0;
    this.visualProgress = 0;
    this.workDone = false;
    this.transitioned = false;

    this._startAssetAndAudioLoad();
  }

  _startAssetAndAudioLoad() {
    const audioPromise = audioSystem.initBuffers().then(() => {
      this.audioReady = true;
      this._updateTargetProgress();
    });

    this.atlasProgress = 0;
    this.atlasReady = false;
    this.audioReady = false;

    this.load.setCORS('anonymous');
    queueGameAssets(this);

    // Not: Phaser'da totalToLoad ancak load.start() sonrasi guncellenir;
    // kuyruktaki dosya sayisi load.list.size ile kontrol edilmelidir.
    if (this.load.list.size === 0) {
      this.atlasProgress = 1;
      this.atlasReady = true;
      this._updateTargetProgress();
    } else {
      this.load.on('progress', (p) => {
        this.atlasProgress = p;
        this._updateTargetProgress();
      });
      this.load.on('loaderror', (file) => {
        console.error('[LoadingScene] Dosya yuklenemedi:', file && file.key, file && file.src);
      });
      this.load.once('complete', () => {
        this.atlasProgress = 1;
        this.atlasReady = true;
        this._updateTargetProgress();
      });
      this.load.start();
    }

    Promise.resolve(audioPromise).catch(() => {
      this.audioReady = true;
      this._updateTargetProgress();
    });
  }

  _updateTargetProgress() {
    const audioPart = this.audioReady ? 0.25 : 0.08;
    this.targetProgress = Math.min(1, this.atlasProgress * 0.75 + audioPart);
    if (this.atlasReady && this.audioReady) {
      this.targetProgress = 1;
      this.workDone = true;
    }
  }

  update(_time, delta) {
    if (this.transitioned) return;
    const dt = Math.min(0.05, delta / 1000);

    const speed = this.workDone ? 1.65 : 0.95;
    this.visualProgress = Math.min(this.targetProgress, this.visualProgress + dt * speed);

    const cropW = Math.round(this.coverTexW * this.visualProgress);
    this.coverColor.setCrop(0, 0, cropW, this.coverTexH);

    const pct = Math.min(100, Math.round(this.visualProgress * 100));
    this.statusText.setText(`${t('loading')} ${pct}%`);

    if (this.workDone && this.visualProgress >= 0.999) {
      this.transitioned = true;
      this.coverColor.setCrop(0, 0, this.coverTexW, this.coverTexH);
      // Tamamen renklenince doğrudan Ana Menü açılır
      this.scene.start('MenuScene');
    }
  }
}
