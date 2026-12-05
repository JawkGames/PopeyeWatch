/**
 * scenes/SettingsScene.js
 * Ayarlar ekranı: Müzik, Efektler, Titreşim aç/kapa ve Dil seçimi (liste penceresi).
 * Tüm metinler i18n tablosundan okunur ve dil değiştiğinde anında güncellenir.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { createButton } from '../systems/ui-button.js';
import { bindResponsiveLayout } from '../systems/layout.js';
import { saveSystem } from '../systems/save.js';
import { audioSystem } from '../systems/audio.js';
import { getLang, getLangInfo, setLang, LANGUAGES, t } from '../systems/i18n.js';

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

    // Dil satırı: basınca dil listesi penceresi açılır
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
      onClick: () => this._openLangPicker()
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

  /** Tüm dilleri ızgara halinde gösteren seçim penceresi (lang/index.js listesinden üretilir). */
  _openLangPicker() {
    if (this.langPicker) return;
    const cx = CONFIG.designWidth / 2;
    const cy = CONFIG.designHeight / 2;
    const cols = 4;
    const rows = Math.ceil(LANGUAGES.length / cols);
    const cellW = 250;
    const cellH = 96;
    const gridTop = cy - ((rows - 1) * cellH) / 2 - 10;

    const picker = this.add.container(0, 0).setDepth(600);
    const blocker = this.add.rectangle(cx, cy, 4200, 2200, 0x061326, 0.6).setInteractive();
    const panel = this.add.image(cx, cy, CONFIG.atlasKey, 'ui_panel').setScale(2.85, 2.05);
    const title = this.add.text(cx, gridTop - 112, t('language'), {
      fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#10182b',
      strokeThickness: 8
    }).setOrigin(0.5);
    picker.add([blocker, panel, title]);

    const current = getLang();
    LANGUAGES.forEach((lang, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const btn = createButton(this, {
        x: cx + (col - (cols - 1) / 2) * cellW,
        y: gridTop + row * cellH,
        variant: lang.code === current ? 'green' : 'blue',
        label: lang.name,
        fontSize: 26,
        scaleX: 0.92,
        scaleY: 0.78,
        depth: 601,
        onClick: () => {
          setLang(lang.code);
          this._closeLangPicker();
          this._refreshUi();
          if (this.onLanguageChanged) this.onLanguageChanged();
        }
      });
      picker.add(btn);
    });

    const closeBtn = createButton(this, {
      x: cx,
      y: gridTop + rows * cellH + 30,
      variant: 'gold',
      label: t('back'),
      fontSize: 28,
      scaleX: 0.9,
      scaleY: 0.8,
      depth: 601,
      onClick: () => this._closeLangPicker()
    });
    picker.add(closeBtn);
    this.langPicker = picker;
  }

  _closeLangPicker() {
    if (!this.langPicker) return;
    this.langPicker.destroy();
    this.langPicker = null;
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
    this.langBtn.setLabel(getLangInfo().name);
    this.backBtn.setLabel(t('back'));
  }
}
