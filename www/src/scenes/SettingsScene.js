/**
 * scenes/SettingsScene.js
 * Ayarlar ekranı: Müzik, Efektler, Titreşim aç/kapa ve Dil (Türkçe / English).
 * Tüm metinler i18n tablosundan okunur ve dil değiştiğinde anında güncellenir.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { createButton } from '../systems/ui-button.js';
import { bindResponsiveLayout } from '../systems/layout.js';
import { saveSystem } from '../systems/save.js';
import { audioSystem } from '../systems/audio.js';
import { getLang, toggleLang, t } from '../systems/i18n.js';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  init(data) {
    this.returnScene = (data && data.returnScene) || 'MenuScene';
    this.onLanguageChanged = data && data.onLanguageChanged;
  }

  create() {
    const cx = CONFIG.designWidth / 2;
    const cy = CONFIG.designHeight / 2;

    this.add.rectangle(cx, cy, 4200, 2200, 0x061326, 0.72).setInteractive();
    this.add.image(cx, cy, CONFIG.atlasKey, 'ui_panel').setScale(1.62, 1.98);

    this.titleText = this.add.text(cx, cy - 232, '', {
      fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
      fontSize: '46px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#10182b',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.rows = [];
    const defs = [
      { key: 'music',   labelKey: 'music',    y: cy - 125 },
      { key: 'sfx',     labelKey: 'sfx',      y: cy - 35 },
      { key: 'haptics', labelKey: 'haptics',  y: cy + 55 }
    ];

    for (const def of defs) {
      const label = this.add.text(cx - 250, def.y, '', {
        fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0, 0.5);

      const btn = createButton(this, {
        x: cx + 150,
        y: def.y,
        variant: saveSystem.getSetting(def.key) ? 'green' : 'red',
        label: '',
        fontSize: 26,
        scaleX: 0.72,
        scaleY: 0.78,
        onClick: () => {
          const next = !saveSystem.getSetting(def.key);
          saveSystem.setSetting(def.key, next);
          audioSystem.syncVolumes();
          this._refreshUi();
        }
      });

      this.rows.push({ def, label, btn });
    }

    // Dil satırı (TR / EN)
    const langY = cy + 145;
    this.langLabel = this.add.text(cx - 250, langY, '', {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0, 0.5);

    this.langBtn = createButton(this, {
      x: cx + 150,
      y: langY,
      variant: 'gold',
      label: '',
      fontSize: 26,
      scaleX: 0.72,
      scaleY: 0.78,
      onClick: () => {
        toggleLang();
        this._refreshUi();
        if (this.onLanguageChanged) this.onLanguageChanged();
      }
    });

    // Geri butonu
    this.backBtn = createButton(this, {
      x: cx,
      y: cy + 240,
      variant: 'blue',
      label: '',
      fontSize: 30,
      scaleX: 0.95,
      scaleY: 0.86,
      onClick: () => {
        this.scene.stop();
        this.scene.resume(this.returnScene);
      }
    });

    this._refreshUi();
    bindResponsiveLayout(this);
  }

  _refreshUi() {
    this.titleText.setText(t('settings'));
    for (const row of this.rows) {
      const enabled = Boolean(saveSystem.getSetting(row.def.key));
      row.label.setText(t(row.def.labelKey));
      row.btn.setLabel(enabled ? t('on') : t('off'));
      row.btn.setVariant(enabled ? 'green' : 'red');
    }
    this.langLabel.setText(t('language'));
    this.langBtn.setLabel(getLang() === 'tr' ? 'TÜRKÇE' : 'ENGLISH');
    this.backBtn.setLabel(t('back'));
  }
}
