/**
 * scenes/MenuScene.js
 * Ana Menü: canlı liman arka planı, idle animasyonlu Popeye/Olive/Bluto,
 * 3D parlayan logo, mod seçimi (Normal / Zor / Sonsuz), OYNA, Ayarlar,
 * en yüksek skor ve sadece tarayıcıda görünen Tam Ekran butonu.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { HarborBackdrop } from '../systems/harbor-backdrop.js';
import { createPopeyeRig, createOliveRig, createBlutoRig } from '../systems/rig-factory.js';
import { createButton, createRoundButton, createFullscreenButton } from '../systems/ui-button.js';
import { bindResponsiveLayout } from '../systems/layout.js';
import { saveSystem } from '../systems/save.js';
import { audioSystem } from '../systems/audio.js';
import { t } from '../systems/i18n.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  init(data) {
    this.selectedMode = (data && data.mode) || 'normal';
  }

  create() {
    this.timeSec = 0;

    // Canlı liman sahnesi + idle karakterler
    this.backdrop = new HarborBackdrop(this);
    this.olive = createOliveRig(this, CONFIG.lanes.oliveX, CONFIG.lanes.oliveY, 70);
    this.bluto = createBlutoRig(this, CONFIG.lanes.blutoStandX, CONFIG.lanes.blutoStandY, 72);
    this.popeye = createPopeyeRig(this, CONFIG.menuPopeyeX, CONFIG.lanes.boatY, 80);

    // 3D Parlayan Oyun Logosu
    this.logo = this.add.image(CONFIG.designWidth / 2 + 120, 184, CONFIG.atlasKey, 'ui_logo')
      .setDepth(180)
      .setScale(0.82);

    this.tweens.add({
      targets: this.logo,
      y: 196,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Mod seçimi düğmeleri (Normal / Zor / Sonsuz)
    const centerX = CONFIG.designWidth / 2 + 120;
    this.modeButtons = {};
    const modeKeys = ['normal', 'hard', 'endless'];
    modeKeys.forEach((mKey, idx) => {
      const mx = centerX + (idx - 1) * 248;
      const btn = createButton(this, {
        x: mx,
        y: 392,
        variant: mKey === this.selectedMode ? 'gold' : 'dark',
        label: t(CONFIG.modes[mKey].labelKey),
        fontSize: 27,
        scaleX: 0.82,
        scaleY: 0.82,
        depth: 200,
        onClick: () => this._selectMode(mKey)
      });
      this.modeButtons[mKey] = btn;
    });

    // Seçili mod açıklaması + o modun rekoru
    this.modeDescText = this.add.text(centerX, 464, '', {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#fff9e6',
      stroke: '#101c36',
      strokeThickness: 6
    }).setOrigin(0.5).setDepth(200);

    // Büyük OYNA butonu
    this.playBtn = createButton(this, {
      x: centerX,
      y: 576,
      variant: 'green',
      label: t('play'),
      fontSize: 44,
      scaleX: 1.24,
      scaleY: 1.18,
      depth: 200,
      onClick: () => {
        this.scene.start('GameScene', { mode: this.selectedMode });
      }
    });

    // Ayarlar butonu
    this.settingsBtn = createButton(this, {
      x: centerX,
      y: 696,
      variant: 'blue',
      label: t('settings'),
      fontSize: 30,
      scaleX: 0.94,
      scaleY: 0.88,
      depth: 200,
      onClick: () => {
        this.scene.launch('SettingsScene', {
          returnScene: 'MenuScene',
          onLanguageChanged: () => this._refreshTexts()
        });
        this.scene.pause();
      }
    });

    // Sağ üst: En Yüksek Skor Rozeti
    this.scoreBadge = this.add.container(0, 0).setDepth(220);
    const badgeBg = this.add.image(0, 0, CONFIG.atlasKey, 'ui_badge');
    this.bestLabelText = this.add.text(0, -14, t('high_score'), {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#9be8ff'
    }).setOrigin(0.5);
    this.bestValueText = this.add.text(0, 14, '0', {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#10182b',
      strokeThickness: 5
    }).setOrigin(0.5);
    this.scoreBadge.add([badgeBg, this.bestLabelText, this.bestValueText]);

    // Sağ üst: Tam Ekran Butonu (skorun hemen altında, SADECE tarayıcıda)
    this.fullscreenBtn = createFullscreenButton(this, 230);

    // Sağ alt köşe sürüm bilgisi
    this.versionText = this.add.text(0, 0, `v${CONFIG.surum}`, {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#d9f2ff',
      stroke: '#0d223d',
      strokeThickness: 4
    }).setOrigin(1, 1).setDepth(220);

    // Sol üst hızlı ayar ikonu
    this.settingsRoundBtn = createRoundButton(this, {
      x: 0,
      y: 0,
      variant: 'blue',
      iconFrame: 'ico_settings',
      scale: 0.68,
      depth: 220,
      onClick: () => {
        this.scene.launch('SettingsScene', {
          returnScene: 'MenuScene',
          onLanguageChanged: () => this._refreshTexts()
        });
        this.scene.pause();
      }
    });

    this._selectMode(this.selectedMode);
    this._refreshTexts();

    bindResponsiveLayout(this, (bounds) => {
      this.scoreBadge.setPosition(bounds.safeRight - 135, bounds.safeTop + 42);
      if (this.fullscreenBtn) {
        this.fullscreenBtn.setPosition(bounds.safeRight - 46, bounds.safeTop + 132);
      }
      this.settingsRoundBtn.setPosition(bounds.safeLeft + 48, bounds.safeTop + 48);
      this.versionText.setPosition(bounds.safeRight - 10, bounds.safeBottom - 8);
    });

    audioSystem.setSpinachMode(false);
    audioSystem.playMusic('menu');
  }

  _selectMode(modeId) {
    this.selectedMode = modeId;
    for (const [key, btn] of Object.entries(this.modeButtons)) {
      btn.setVariant(key === modeId ? 'gold' : 'dark');
    }
    this._refreshTexts();
  }

  _refreshTexts() {
    this.playBtn.setLabel(t('play'));
    this.settingsBtn.setLabel(t('settings'));
    this.bestLabelText.setText(t('high_score'));

    for (const [key, btn] of Object.entries(this.modeButtons)) {
      btn.setLabel(t(CONFIG.modes[key].labelKey));
    }

    const modeCfg = CONFIG.modes[this.selectedMode];
    const modeBest = saveSystem.getHighScore(this.selectedMode);
    this.bestValueText.setText(String(modeBest));
    this.modeDescText.setText(`${t(modeCfg.descKey)}  •  ${t('best')}: ${modeBest}`);
  }

  update(_time, delta) {
    const dt = Math.min(0.05, delta / 1000);
    this.timeSec += dt;
    this.backdrop.update(dt, this.timeSec);
    this.olive.update(dt, this.timeSec);
    this.bluto.update(dt, this.timeSec);
    this.popeye.update(dt, this.timeSec);
  }
}
