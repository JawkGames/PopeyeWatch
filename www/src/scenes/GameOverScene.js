/**
 * scenes/GameOverScene.js
 * Oyun sonu ekranı: Skor, rekor (yeni rekorsa yıldızlı kutlama), en uzun kombo,
 * Tekrar Oyna, Ana Menü ve oyun başına 1 kez "Reklam izle ve devam et" (ödüllü reklam).
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { createButton } from '../systems/ui-button.js';
import { bindResponsiveLayout } from '../systems/layout.js';
import { adsSystem } from '../systems/ads.js';
import { audioSystem } from '../systems/audio.js';
import { t } from '../systems/i18n.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.modeId = (data && data.mode) || 'normal';
    this.score = (data && data.score) || 0;
    this.highScore = (data && data.highScore) || 0;
    this.isNewRecord = Boolean(data && data.isNewRecord);
    this.maxCombo = (data && data.maxCombo) || 0;
    this.canContinueWithAd = Boolean(data && data.canContinueWithAd);
  }

  create() {
    const cx = CONFIG.designWidth / 2;
    const cy = CONFIG.designHeight / 2;

    this.add.rectangle(cx, cy, 4200, 2200, 0x061326, 0.72).setInteractive();
    this.add.image(cx, cy, CONFIG.atlasKey, 'ui_panel').setScale(1.68, 2.02);

    this.add.text(cx, cy - 236, t('game_over'), {
      fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
      fontSize: '50px',
      fontStyle: 'bold',
      color: '#ff6b78',
      stroke: '#121526',
      strokeThickness: 9
    }).setOrigin(0.5);

    if (this.isNewRecord) {
      const recBadge = this.add.text(cx, cy - 174, `★ ${t('new_record')} ★`, {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#ffe047',
        stroke: '#121526',
        strokeThickness: 7
      }).setOrigin(0.5);

      this.tweens.add({
        targets: recBadge,
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this._playNewRecordConfetti(cx, cy - 174);
    }

    // İstatistik satırları
    const stats = [
      { label: t('score'), value: String(this.score), y: cy - 110, color: '#ffe047' },
      { label: t('best'), value: String(this.highScore), y: cy - 56, color: '#9be8ff' },
      { label: t('max_combo'), value: `${this.maxCombo}`, y: cy - 4, color: '#7dffaa' }
    ];

    for (const st of stats) {
      this.add.text(cx - 210, st.y, st.label, {
        fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#d9eeff'
      }).setOrigin(0, 0.5);

      this.add.text(cx + 210, st.y, st.value, {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: st.color,
        stroke: '#10182b',
        strokeThickness: 5
      }).setOrigin(1, 0.5);
    }

    // Ödüllü reklamla devam et (oyun başına 1 kez)
    let nextBtnY = cy + 92;
    if (this.canContinueWithAd) {
      this.adBusy = false;
      this.adBtn = createButton(this, {
        x: cx,
        y: nextBtnY,
        variant: 'green',
        label: t('watch_ad_continue'),
        fontSize: 25,
        scaleX: 1.54,
        scaleY: 0.92,
        onClick: async () => {
          if (this.adBusy) return;
          this.adBusy = true;
          this.adBtn.setLabel(t('ad_loading'));
          const rewarded = await adsSystem.showRewardedContinue();
          if (rewarded) {
            const gameScene = this.scene.get('GameScene');
            this.scene.stop();
            if (gameScene && gameScene.continueAfterAd) {
              gameScene.continueAfterAd();
            }
          } else {
            this.adBusy = false;
            this.adBtn.setLabel(t('watch_ad_continue'));
          }
        }
      });
      nextBtnY += 110;
    }

    // Tekrar Oyna & Ana Menü yan yana
    createButton(this, {
      x: cx - 156,
      y: nextBtnY,
      variant: 'gold',
      label: t('play_again'),
      fontSize: 26,
      scaleX: 1.02,
      scaleY: 0.92,
      onClick: async () => {
        await adsSystem.onGameFinished();
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { mode: this.modeId });
      }
    });

    createButton(this, {
      x: cx + 156,
      y: nextBtnY,
      variant: 'blue',
      label: t('main_menu'),
      fontSize: 26,
      scaleX: 1.02,
      scaleY: 0.92,
      onClick: async () => {
        await adsSystem.onGameFinished();
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.start('MenuScene', { mode: this.modeId });
      }
    });

    bindResponsiveLayout(this);
  }

  _playNewRecordConfetti(cx, cy) {
    audioSystem.playSfx('clean_slate');
    const colors = [0xffe047, 0x5cf28c, 0x59c3ff, 0xff7885];
    for (let i = 0; i < 18; i++) {
      const star = this.add.image(cx, cy, CONFIG.atlasKey, 'fx_star')
        .setDepth(210)
        .setTint(colors[i % colors.length])
        .setScale(Phaser.Math.FloatBetween(0.55, 1.05));
      const ang = (Math.PI * 2 / 18) * i + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.Between(140, 320);
      this.tweens.add({
        targets: star,
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist + 70,
        alpha: 0,
        rotation: Phaser.Math.FloatBetween(-4, 4),
        duration: Phaser.Math.Between(700, 1150),
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy()
      });
    }
  }
}
