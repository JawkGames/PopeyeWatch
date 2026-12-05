/**
 * systems/rig-factory.js
 * Poz kareli (sprite-frame) karakter animasyon sistemleri:
 * - Popeye: 6 poz (popeye_idle, popeye_catch, popeye_sad, popeye_spinach, popeye_punch, popeye_move)
 * - Olive Oyl: 4 poz (olive_idle, olive_throw, olive_cheer, olive_scared)
 * - Bluto: 4 poz (bluto_idle, bluto_angry, bluto_slam, bluto_stunned)
 * Dışa dönük API (onMove, onCatch, onMiss, setSpinach, onPunch, playThrow, playCheer,
 * playScared, setState, update, destroy) aynen korunur.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';

export function createPopeyeRig(scene, x, y, depth = 80) {
  const root = scene.add.container(x, y).setDepth(depth);

  // Su köpüğü halkası (kayığın altında sürekli dalgalanır)
  const foamRing = scene.add.image(0, 44, CONFIG.atlasKey, 'fx_foam_ring')
    .setAlpha(0.82)
    .setScale(1.06);

  // Ispanak modu parlayan yeşil enerji halesi
  const aura = scene.add.image(0, -52, CONFIG.atlasKey, 'fx_aura')
    .setAlpha(0)
    .setScale(1.22);

  // Tek sprite poz karesi konteyneri (kayık + Popeye tek parça)
  const rig = scene.add.container(0, 0);
  const sprite = scene.add.image(0, 56, CONFIG.atlasKey, 'popeye_idle')
    .setOrigin(0.5, 1.0)
    .setScale(1.04);
  rig.add(sprite);

  root.add([foamRing, aura, rig]);

  // Pipo dumanı halkaları (havuz)
  const smokePuffs = [];
  for (let i = 0; i < 4; i++) {
    const p = scene.add.image(x, y - 130, CONFIG.atlasKey, 'fx_smoke')
      .setDepth(depth + 2)
      .setAlpha(0);
    smokePuffs.push({ sprite: p, age: i * 0.45, maxAge: 1.8 });
  }

  let isSpinach = false;
  let poseTimer = 0;
  let currentPose = 'idle'; // idle | move | catch | sad | punch
  let targetTilt = 0;
  let isReady = false; // bulunduğu şeride eşya düşüyor: kollar yukarıda bekler

  const syncBaseFrame = () => {
    sprite.setFlipX(false);
    sprite.setFrame(isReady ? 'popeye_catch' : (isSpinach ? 'popeye_spinach' : 'popeye_idle'));
    currentPose = 'idle';
  };

  return {
    root,
    rig,
    aura,
    foamRing,

    setPosition(nx, ny) {
      root.setPosition(nx, ny);
    },

    setReady(ready) {
      if (ready === isReady) return;
      isReady = ready;
      if (currentPose === 'idle') syncBaseFrame();
    },

    onMove(dir) {
      targetTilt = dir * 0.14;
      if (currentPose !== 'punch' && currentPose !== 'catch' && !isReady) {
        currentPose = 'move';
        poseTimer = 0.22;
        sprite.setFlipX(false);
        sprite.setFrame(isSpinach ? 'popeye_spinach' : 'popeye_move');
      }
      scene.tweens.killTweensOf(rig);
      rig.setScale(1, 1);
      scene.tweens.add({
        targets: rig,
        scaleX: 1.08,
        scaleY: 0.93,
        duration: 75,
        yoyo: true,
        ease: 'Quad.easeOut'
      });
    },

    onCatch() {
      currentPose = 'catch';
      poseTimer = 0.2;
      sprite.setFlipX(false);
      sprite.setFrame('popeye_catch');
      scene.tweens.killTweensOf(rig);
      rig.setScale(1, 1);
      scene.tweens.add({
        targets: rig,
        scaleX: 1.14,
        scaleY: 0.87,
        duration: 85,
        yoyo: true,
        ease: 'Back.easeOut'
      });
    },

    onMiss() {
      currentPose = 'sad';
      poseTimer = 1.05;
      sprite.setFlipX(false);
      sprite.setFrame('popeye_sad');
      scene.tweens.killTweensOf(rig);
      rig.setScale(1, 1);
      scene.tweens.add({
        targets: rig,
        scaleX: 0.94,
        scaleY: 1.06,
        duration: 140,
        yoyo: true
      });
    },

    setSpinach(active) {
      isSpinach = Boolean(active);
      if (isSpinach) {
        sprite.setFlipX(false);
        sprite.setFrame('popeye_spinach');
        currentPose = 'idle';
        poseTimer = 0;
        scene.tweens.killTweensOf(rig);
        rig.setScale(1, 1);
        scene.tweens.add({
          targets: rig,
          scaleX: 1.15,
          scaleY: 1.15,
          duration: 180,
          yoyo: true,
          ease: 'Back.easeOut'
        });
      } else if (currentPose === 'idle') {
        syncBaseFrame();
      }
    },

    onPunch() {
      currentPose = 'punch';
      poseTimer = 0.45;
      // Sola (Bluto'ya) dönüp dev sol yumruk salla
      sprite.setFlipX(true);
      sprite.setFrame('popeye_punch');
      scene.tweens.killTweensOf(rig);
      rig.setScale(1, 1);
      scene.tweens.add({
        targets: rig,
        scaleX: 1.14,
        scaleY: 0.95,
        duration: 110,
        yoyo: true,
        ease: 'Back.easeOut'
      });
    },

    update(dt, timeSec) {
      // Deniz dalgalanması ve kayık yatma yumuşatması
      const bob = Math.sin(timeSec * 3.4) * 5;
      rig.y = bob;
      targetTilt *= Math.pow(0.06, dt);
      rig.rotation = Phaser.Math.Linear(
        rig.rotation,
        targetTilt + Math.sin(timeSec * 2.2) * 0.032,
        Math.min(1, dt * 12)
      );

      // Hafif canlı nefes alma (scaleY mikro salınım)
      const breath = 1 + Math.sin(timeSec * 4.2) * 0.018;
      sprite.scaleY = 1.04 * breath;
      sprite.scaleX = 1.04 / Math.sqrt(breath);

      // Poz süresi bitince bekleme / ıspanak karesine dön
      if (poseTimer > 0) {
        poseTimer -= dt;
        if (poseTimer <= 0) {
          syncBaseFrame();
        }
      }

      // Köpük halkası nabzı
      const foamPulse = 1.04 + Math.sin(timeSec * 4.5) * 0.06;
      foamRing.setScale(foamPulse, 0.92 + Math.cos(timeSec * 4.5) * 0.08);

      // Ispanak aurası
      if (isSpinach) {
        aura.alpha = 0.72 + Math.sin(timeSec * 12) * 0.22;
        aura.setScale(1.18 + Math.sin(timeSec * 10) * 0.12);
        aura.rotation += dt * 1.4;
      } else {
        aura.alpha = Math.max(0, aura.alpha - dt * 3);
      }

      // Pipo dumanı halkaları
      // Duman, o anki karedeki pipo ağzından çıkar
      const tip = CONFIG.popeyePipeTip[sprite.frame.name] || CONFIG.popeyePipeTip.popeye_idle;
      const tipDx = (tip[0] - sprite.frame.width / 2) * sprite.scaleX;
      const pipeWorldX = root.x + (sprite.flipX ? -tipDx : tipDx);
      const pipeWorldY = root.y + sprite.y - (sprite.frame.height - tip[1]) * sprite.scaleY - 6 + bob;
      for (const puff of smokePuffs) {
        puff.age += dt;
        if (puff.age >= puff.maxAge) {
          puff.age = 0;
          puff.sprite.setPosition(pipeWorldX, pipeWorldY);
          puff.sprite.setScale(0.32);
        }
        const t = puff.age / puff.maxAge;
        puff.sprite.x += dt * (20 + t * 18);
        puff.sprite.y -= dt * 34;
        puff.sprite.setScale(0.32 + t * 0.78);
        puff.sprite.setAlpha(Math.sin(t * Math.PI) * 0.65);
      }
    },

    destroy() {
      for (const p of smokePuffs) p.sprite.destroy();
      root.destroy();
    }
  };
}

export function createOliveRig(scene, x, y, depth = 70) {
  // Yeni gemi/iskele üst güverte hizasına ayak basacak şekilde (origin 0.5, 1.0)
  const deckX = x - 12;
  const deckY = y + 188;
  const root = scene.add.container(deckX, deckY).setDepth(depth);
  const sprite = scene.add.image(0, 0, CONFIG.atlasKey, 'olive_idle')
    .setOrigin(0.5, 1.0)
    .setScale(0.95);
  root.add(sprite);

  let poseTimer = 0;

  return {
    root,

    playThrow() {
      poseTimer = 0.42;
      sprite.setFrame('olive_throw');
      scene.tweens.killTweensOf(root);
      root.y = deckY;
      scene.tweens.add({
        targets: root,
        y: deckY - 10,
        duration: 90,
        yoyo: true
      });
    },

    playCheer() {
      poseTimer = 1.05;
      sprite.setFrame('olive_cheer');
      scene.tweens.killTweensOf(root);
      root.y = deckY;
      scene.tweens.add({
        targets: root,
        y: deckY - 18,
        duration: 120,
        yoyo: true,
        repeat: 1
      });
    },

    playScared() {
      poseTimer = 1.3;
      sprite.setFrame('olive_scared');
      scene.tweens.killTweensOf(root);
      root.x = deckX;
      scene.tweens.add({
        targets: root,
        x: deckX - 8,
        duration: 55,
        yoyo: true,
        repeat: 4,
        onComplete: () => {
          root.x = deckX;
        }
      });
    },

    update(dt, timeSec) {
      const breath = 1 + Math.sin(timeSec * 3.8) * 0.018;
      sprite.scaleY = 0.95 * breath;
      sprite.scaleX = 0.95 / Math.sqrt(breath);

      if (poseTimer > 0) {
        poseTimer -= dt;
        if (poseTimer <= 0) {
          sprite.setFrame('olive_idle');
        }
      }
    },

    destroy() {
      root.destroy();
    }
  };
}

export function createBlutoRig(scene, x, y, depth = 72) {
  // Yeni ahşap alt iskele platformuna ayak basacak şekilde (origin 0.5, 1.0)
  const baseX = x - 10;
  const baseY = y + 188;
  const root = scene.add.container(baseX, baseY).setDepth(depth);
  const sprite = scene.add.image(0, 0, CONFIG.atlasKey, 'bluto_idle')
    .setOrigin(0.5, 1.0)
    .setScale(1.0);

  // Sersemleme dönen yıldızları
  const stunStars = [];
  for (let i = 0; i < 3; i++) {
    const s = scene.add.image(0, -215, CONFIG.atlasKey, 'fx_star')
      .setScale(0.58)
      .setAlpha(0);
    stunStars.push(s);
  }

  root.add([sprite, ...stunStars]);

  let state = 'idle'; // idle | telegraph | slam | stunned

  return {
    root,

    setState(nextState) {
      state = nextState;
      sprite.clearTint();
      scene.tweens.killTweensOf(root);
      root.setAngle(0);

      if (state === 'telegraph') {
        sprite.setFrame('bluto_angry');
        sprite.setTint(0xffb5a8);
      } else if (state === 'slam') {
        sprite.setFrame('bluto_slam');
        scene.tweens.add({
          targets: sprite,
          scaleX: 1.12,
          scaleY: 0.9,
          duration: 110,
          yoyo: true,
          ease: 'Cubic.easeOut'
        });
      } else if (state === 'stunned') {
        sprite.setFrame('bluto_stunned');
        scene.tweens.add({
          targets: root,
          angle: -8,
          duration: 160,
          yoyo: true,
          repeat: 3
        });
      } else {
        sprite.setFrame('bluto_idle');
      }
    },

    update(dt, timeSec) {
      if (state === 'idle') {
        // İskele sabit: Bluto yerinde durur, sadece nefes alır
        root.x = baseX;
        root.y = baseY;
        const breath = 1 + Math.sin(timeSec * 3.1) * 0.02;
        sprite.scaleY = breath;
        sprite.scaleX = 1 / Math.sqrt(breath);
        stunStars.forEach((s) => s.setAlpha(0));
      } else if (state === 'telegraph') {
        // Vurmadan hemen önce kızarır ve titrer
        root.x = baseX + 12 + (Math.random() * 10 - 5);
        root.y = baseY + (Math.random() * 6 - 3);
        sprite.scaleX = 1.04;
        sprite.scaleY = 1.04;
        stunStars.forEach((s) => s.setAlpha(0));
      } else if (state === 'stunned') {
        root.x = baseX - 16 + Math.sin(timeSec * 6) * 4;
        root.y = baseY + 4;
        stunStars.forEach((s, idx) => {
          const ang = timeSec * 4.5 + idx * ((Math.PI * 2) / 3);
          s.setAlpha(1);
          s.setPosition(Math.cos(ang) * 48, -215 + Math.sin(ang) * 14);
          s.rotation = timeSec * 3;
        });
      } else {
        root.x = baseX + 14;
        root.y = baseY;
        stunStars.forEach((s) => s.setAlpha(0));
      }
    },

    destroy() {
      root.destroy();
    }
  };
}
