/**
 * main.js
 * Phaser 4 oyun motorunu başlatır ve tüm sahneleri kaydeder.
 * Phaser.Scale.RESIZE kullanarak 16:9 güvenli alan + 18:9/19.5:9/20:9 geniş ekranlarda
 * sıfır siyah kenar boşluğu sağlar.
 */

import * as Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { LoadingScene } from './scenes/LoadingScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';

const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#0b2d4d',
  antialias: true,
  roundPixels: false,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720
  },
  input: {
    activePointers: 3
  },
  scene: [
    BootScene,
    LoadingScene,
    MenuScene,
    GameScene,
    PauseScene,
    GameOverScene,
    SettingsScene
  ]
};

window.__POPEYE_WATCH_GAME__ = new Phaser.Game(gameConfig);
