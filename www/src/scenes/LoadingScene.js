/**
 * scenes/LoadingScene.js
 * Klasik yükleme ekranı: kodla çizilmiş Popeye + kayık + liman kapak görseli
 * siyah-beyaz başlar, tek texture atlas ve Web Audio SFX buffer'ları üretildikçe
 * soldan sağa doğru renklenir; %100 olunca araya ara ekran girmeden doğrudan MenuScene açılır.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { createArtBuildSteps } from '../art/index.js';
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
      // Kapak tüm geniş ekranı (20:9 dahil) siyah kenar bırakmadan doldursun
      const scaleCover = Math.max(bounds.width / this.coverTexW, bounds.height / this.coverTexH);
      this.coverBw.setScale(scaleCover);
      this.coverColor.setScale(scaleCover);
      this.statusText.setPosition(bounds.centerX, bounds.safeBottom - 36);
    });

    this.targetProgress = 0;
    this.visualProgress = 0;
    this.workDone = false;
    this.transitioned = false;

    this._runBuildPipeline();
  }

  async _runBuildPipeline() {
    const artSteps = createArtBuildSteps(this);
    const totalSteps = artSteps.length + 1; // +1 Web Audio SFX render

    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

    for (let i = 0; i < artSteps.length; i++) {
      await nextFrame();
      artSteps[i].run();
      this.targetProgress = (i + 1) / totalSteps * 0.82;
    }

    await nextFrame();
    await audioSystem.initBuffers();
    this.targetProgress = 1;
    this.workDone = true;
  }

  update(_time, delta) {
    if (this.transitioned) return;
    const dt = Math.min(0.05, delta / 1000);

    // Pürüzsüz soldan sağa renklenme hızı
    const speed = this.workDone ? 1.55 : 0.9;
    this.visualProgress = Math.min(this.targetProgress, this.visualProgress + dt * speed);

    const cropW = Math.round(this.coverTexW * this.visualProgress);
    this.coverColor.setCrop(0, 0, cropW, this.coverTexH);

    const pct = Math.min(100, Math.round(this.visualProgress * 100));
    this.statusText.setText(`${t('loading')} ${pct}%`);

    if (this.workDone && this.visualProgress >= 0.999) {
      this.transitioned = true;
      this.coverColor.setCrop(0, 0, this.coverTexW, this.coverTexH);
      // Tamamen renklenince araya boş/ara ekran girmeden doğrudan Ana Menü
      this.scene.start('MenuScene');
    }
  }
}
