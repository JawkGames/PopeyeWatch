/**
 * scenes/PauseScene.js
 * Duraklatma menüsü: Devam Et, Yeniden Başla, Ana Menü.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { createButton } from '../systems/ui-button.js';
import { bindResponsiveLayout } from '../systems/layout.js';
import { t } from '../systems/i18n.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  init(data) {
    this.modeId = (data && data.mode) || 'normal';
  }

  create() {
    const cx = CONFIG.designWidth / 2;
    const cy = CONFIG.designHeight / 2;

    this.add.rectangle(cx, cy, 4200, 2200, 0x061326, 0.68).setInteractive();
    this.add.image(cx, cy, CONFIG.atlasKey, 'ui_panel').setScale(1.38, 1.62);

    this.add.text(cx, cy - 178, t('paused'), {
      fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
      fontSize: '46px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#10182b',
      strokeThickness: 8
    }).setOrigin(0.5);

    createButton(this, {
      x: cx,
      y: cy - 58,
      variant: 'green',
      label: t('resume'),
      fontSize: 32,
      scaleX: 1.06,
      scaleY: 0.92,
      onClick: () => {
        this.scene.stop();
        this.scene.resume('GameScene');
      }
    });

    createButton(this, {
      x: cx,
      y: cy + 52,
      variant: 'gold',
      label: t('restart'),
      fontSize: 30,
      scaleX: 1.06,
      scaleY: 0.92,
      onClick: () => {
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { mode: this.modeId });
      }
    });

    createButton(this, {
      x: cx,
      y: cy + 162,
      variant: 'blue',
      label: t('main_menu'),
      fontSize: 30,
      scaleX: 1.06,
      scaleY: 0.92,
      onClick: () => {
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.start('MenuScene', { mode: this.modeId });
      }
    });

    if (this.input.keyboard) {
      this.input.keyboard.once('keydown-ESC', () => {
        this.scene.stop();
        this.scene.resume('GameScene');
      });
    }

    bindResponsiveLayout(this);
  }
}
