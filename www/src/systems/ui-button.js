/**
 * systems/ui-button.js
 * Tüm UI butonlarını tek bir ortak bileşenden üretir:
 * 2.5D dokulu gövde, basınca küçülme animasyonu, ses, titreşim ve dinamik etiket.
 */

import { CONFIG } from '../config.js';
import { audioSystem } from './audio.js';
import { platform } from './platform-detect.js';

/**
 * Standart hap (pill) şeklinde modern 3D buton.
 */
export function createButton(scene, {
  x = 0,
  y = 0,
  variant = 'gold',
  label = '',
  fontSize = 32,
  scaleX = 1,
  scaleY = 1,
  depth = 200,
  onClick = null
}) {
  const frame = `ui_btn_${variant}`;
  const container = scene.add.container(x, y).setDepth(depth);

  const bg = scene.add.image(0, 0, CONFIG.atlasKey, frame);
  bg.setScale(scaleX, scaleY);

  const text = scene.add.text(0, -4, label, {
    fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
    fontSize: `${fontSize}px`,
    fontStyle: 'bold',
    color: variant === 'gold' ? '#1c1d30' : '#ffffff',
    stroke: variant === 'gold' ? '#fff7cc' : '#14172b',
    strokeThickness: variant === 'gold' ? 3 : 5
  }).setOrigin(0.5);

  container.add([bg, text]);

  // Uzun çeviriler butondan taşmasın: etiket gövde genişliğine sığacak kadar küçülür
  const fitLabel = () => {
    text.setScale(1);
    const maxW = bg.displayWidth * 0.82;
    if (text.width > maxW) text.setScale(maxW / text.width);
  };
  fitLabel();

  const hitW = bg.displayWidth;
  const hitH = bg.displayHeight;
  container.setSize(hitW, hitH);
  container.setInteractive({ useHandCursor: true });

  const baseScale = 1;
  container.on('pointerover', () => {
    scene.tweens.add({ targets: container, scaleX: baseScale * 1.04, scaleY: baseScale * 1.04, duration: 90 });
  });
  container.on('pointerout', () => {
    scene.tweens.add({ targets: container, scaleX: baseScale, scaleY: baseScale, duration: 90 });
  });
  container.on('pointerdown', () => {
    audioSystem.playSfx('ui_click');
    platform.triggerHaptics('light');
    scene.tweens.add({ targets: container, scaleX: baseScale * 0.92, scaleY: baseScale * 0.92, duration: 70 });
  });
  container.on('pointerup', () => {
    scene.tweens.add({ targets: container, scaleX: baseScale, scaleY: baseScale, duration: 90 });
    if (onClick) onClick();
  });

  container.setLabel = (newLabel) => {
    text.setText(newLabel);
    fitLabel();
  };
  container.setVariant = (newVariant) => {
    bg.setFrame(`ui_btn_${newVariant}`);
    text.setColor(newVariant === 'gold' ? '#1c1d30' : '#ffffff');
    text.setStroke(newVariant === 'gold' ? '#fff7cc' : '#14172b', newVariant === 'gold' ? 3 : 5);
  };
  container.bg = bg;
  container.labelText = text;
  return container;
}

/**
 * Yuvarlak ikonlu dokunmatik buton (SOL/SAĞ, Duraklat, Tam Ekran, Yumruk, Ayarlar).
 */
export function createRoundButton(scene, {
  x = 0,
  y = 0,
  variant = 'blue',
  iconFrame = null,
  label = '',
  scale = 1,
  depth = 200,
  onPress = null,
  onClick = null
}) {
  const frame = `ui_round_${variant}`;
  const container = scene.add.container(x, y).setDepth(depth).setScale(scale);

  const bg = scene.add.image(0, 0, CONFIG.atlasKey, frame);
  container.add(bg);

  let icon = null;
  if (iconFrame) {
    icon = scene.add.image(0, -3, CONFIG.atlasKey, iconFrame);
    container.add(icon);
  }

  let text = null;
  if (label) {
    text = scene.add.text(0, icon ? 34 : -2, label, {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#14172b',
      strokeThickness: 5
    }).setOrigin(0.5);
    container.add(text);
  }

  container.setSize(124, 124);
  container.setInteractive({ useHandCursor: true });

  container.on('pointerdown', (pointer, lx, ly, event) => {
    if (event && event.stopPropagation) event.stopPropagation();
    audioSystem.playSfx('ui_click');
    platform.triggerHaptics('light');
    scene.tweens.add({ targets: container, scaleX: scale * 0.89, scaleY: scale * 0.89, duration: 65 });
    if (onPress) onPress(pointer);
  });

  const resetScale = () => {
    scene.tweens.add({ targets: container, scaleX: scale, scaleY: scale, duration: 90 });
  };

  container.on('pointerout', resetScale);
  container.on('pointerup', (pointer, lx, ly, event) => {
    if (event && event.stopPropagation) event.stopPropagation();
    resetScale();
    if (onClick) onClick(pointer);
  });

  container.setIcon = (newFrame) => {
    if (icon) icon.setFrame(newFrame);
  };
  container.setLabel = (newText) => {
    if (text) text.setText(newText);
  };
  container.baseScale = scale;
  return container;
}

/**
 * Sağ üstte skorun hemen altında duran Tam Ekran butonu.
 * SADECE tarayıcıda oluşturulur; Capacitor uygulamasında otomatik gizlenir (null döner).
 */
export function createFullscreenButton(scene, depth = 250) {
  if (!platform.shouldShowBrowserOnlyUi()) {
    return null;
  }

  const getIcon = () => (platform.isFullscreen() ? 'ico_fullscreen_exit' : 'ico_fullscreen');

  const btn = createRoundButton(scene, {
    x: 0,
    y: 0,
    variant: 'gold',
    iconFrame: getIcon(),
    scale: 0.68,
    depth,
    onClick: async () => {
      await platform.toggleFullscreenLandscape();
      btn.setIcon(getIcon());
    }
  });

  const onFsChange = () => {
    if (btn && btn.active) {
      btn.setIcon(getIcon());
    }
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  scene.events.once('shutdown', () => {
    document.removeEventListener('fullscreenchange', onFsChange);
    document.removeEventListener('webkitfullscreenchange', onFsChange);
  });

  return btn;
}
