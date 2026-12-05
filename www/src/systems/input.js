/**
 * systems/input.js
 * Oyun içi kontroller:
 * - Büyük SOL / SAĞ dokunmatik butonlar (PC ve tarayıcıda da HER ZAMAN görünür)
 * - Ekranın sol/sağ yarısına dokunma ve sola/sağa kaydırma (swipe)
 * - Klavye ok tuşları, A/D, Space (yumruk) ve ESC/P (duraklat)
 */

import { createRoundButton } from './ui-button.js';

export class GameInputController {
  constructor(scene, callbacks) {
    this.scene = scene;
    this.callbacks = callbacks || {};
    this.enabled = true;
    this.dragStartX = null;
    this.dragConsumed = false;

    this._createTouchButtons();
    this._bindPointerGestures();
    this._bindKeyboard();
  }

  _createTouchButtons() {
    // Büyük, kolay basılan SOL ve SAĞ butonları (her platformda görünür)
    this.leftBtn = createRoundButton(this.scene, {
      x: 130,
      y: 930,
      variant: 'blue',
      iconFrame: 'ico_left',
      scale: 1.38,
      depth: 240,
      onPress: () => {
        if (this.enabled && this.callbacks.onMoveLeft) this.callbacks.onMoveLeft();
      }
    });
    this.leftBtn.setAlpha(0.92);

    this.rightBtn = createRoundButton(this.scene, {
      x: 1790,
      y: 930,
      variant: 'blue',
      iconFrame: 'ico_right',
      scale: 1.38,
      depth: 240,
      onPress: () => {
        if (this.enabled && this.callbacks.onMoveRight) this.callbacks.onMoveRight();
      }
    });
    this.rightBtn.setAlpha(0.92);
  }

  _bindPointerGestures() {
    this._onPointerDown = (pointer, currentlyOver) => {
      if (!this.enabled) return;
      // Bir UI butonuna basıldıysa ekran yarısı / swipe tetikleme
      if (currentlyOver && currentlyOver.length > 0) return;
      this.dragStartX = pointer.x;
      // Ekranın sol / sağ yarısına dokunur dokunmaz hareket et (bekleme yok)
      const half = this.scene.scale.width / 2;
      if (pointer.x < half) {
        if (this.callbacks.onMoveLeft) this.callbacks.onMoveLeft();
      } else if (this.callbacks.onMoveRight) {
        this.callbacks.onMoveRight();
      }
      this.dragConsumed = true;
    };

    this._onPointerMove = (pointer) => {
      if (!this.enabled || !pointer.isDown || this.dragStartX === null) return;
      const dx = pointer.x - this.dragStartX;
      const swipeThreshold = Math.max(42, this.scene.scale.width * 0.045);
      if (Math.abs(dx) >= swipeThreshold) {
        if (dx < 0 && this.callbacks.onMoveLeft) this.callbacks.onMoveLeft();
        if (dx > 0 && this.callbacks.onMoveRight) this.callbacks.onMoveRight();
        this.dragStartX = pointer.x;
        this.dragConsumed = true;
      }
    };

    this._onPointerUp = (pointer, currentlyOver) => {
      if (!this.enabled) return;
      if (this.dragStartX === null) return;
      const wasConsumed = this.dragConsumed;
      this.dragStartX = null;
      this.dragConsumed = false;
      if (wasConsumed) return;
      if (currentlyOver && currentlyOver.length > 0) return;

      // Ekranın sol / sağ yarısına dokunma
      const half = this.scene.scale.width / 2;
      if (pointer.x < half) {
        if (this.callbacks.onMoveLeft) this.callbacks.onMoveLeft();
      } else {
        if (this.callbacks.onMoveRight) this.callbacks.onMoveRight();
      }
    };

    this.scene.input.on('pointerdown', this._onPointerDown);
    this.scene.input.on('pointermove', this._onPointerMove);
    this.scene.input.on('pointerup', this._onPointerUp);
  }

  _bindKeyboard() {
    if (!this.scene.input.keyboard) return;
    this._onKeyDown = (event) => {
      if (!this.enabled) return;
      const code = event.code;
      if (code === 'ArrowLeft' || code === 'KeyA') {
        if (this.callbacks.onMoveLeft) this.callbacks.onMoveLeft();
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        if (this.callbacks.onMoveRight) this.callbacks.onMoveRight();
      } else if (code === 'Space' || code === 'Enter') {
        if (this.callbacks.onPunch) this.callbacks.onPunch();
      } else if (code === 'Escape' || code === 'KeyP') {
        if (this.callbacks.onPause) this.callbacks.onPause();
      }
    };
    this.scene.input.keyboard.on('keydown', this._onKeyDown);
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
  }

  layout(bounds) {
    if (!bounds) return;
    this.leftBtn.setPosition(bounds.safeLeft + 102, bounds.safeBottom - 102);
    this.rightBtn.setPosition(bounds.safeRight - 102, bounds.safeBottom - 102);
  }

  destroy() {
    this.scene.input.off('pointerdown', this._onPointerDown);
    this.scene.input.off('pointermove', this._onPointerMove);
    this.scene.input.off('pointerup', this._onPointerUp);
    if (this.scene.input.keyboard && this._onKeyDown) {
      this.scene.input.keyboard.off('keydown', this._onKeyDown);
    }
    if (this.leftBtn) this.leftBtn.destroy();
    if (this.rightBtn) this.rightBtn.destroy();
  }
}
