/**
 * systems/rig-factory.js
 * Popeye, Olive Oyl ve Bluto için parça parça (cutout rig) animasyon sistemleri.
 * - Popeye: nefes alma, pipo dumanı, kayık yatma/dalgalanma, yakalama (squash & stretch),
 *   üzülme, ıspanak kası şişirme ve yumruk animasyonu.
 * - Olive Oyl: idle, eşya atma, sevinme, korkma.
 * - Bluto: idle yürüme/nefes, kızararak titreme (telegraph), çekiç vurma, sersemleme.
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';

export function createPopeyeRig(scene, x, y, depth = 80) {
  const root = scene.add.container(x, y).setDepth(depth);

  // Su köpüğü halkası (kayığın etrafında sürekli dalgalanır)
  const foamRing = scene.add.image(0, 44, CONFIG.atlasKey, 'fx_foam_ring').setAlpha(0.75);

  // Ispanak modu parlayan yeşil aura
  const aura = scene.add.image(0, -68, CONFIG.atlasKey, 'fx_aura').setAlpha(0).setScale(1.15);

  // Karakter alt-konteyneri (squash & stretch ve kayık sallantısı için)
  const rig = scene.add.container(0, 0);

  // Popeye gövde parçaları (kayık içinde ayakta)
  const bodyGroup = scene.add.container(0, -48);
  const backArm = scene.add.image(-12, -24, CONFIG.atlasKey, 'popeye_arm_front')
    .setOrigin(0.18, 0.5)
    .setScale(0.78)
    .setAngle(-35);
  const legs = scene.add.image(0, 26, CONFIG.atlasKey, 'popeye_legs');
  const torso = scene.add.image(0, -16, CONFIG.atlasKey, 'popeye_torso');
  const headGroup = scene.add.container(2, -96);
  const head = scene.add.image(0, 0, CONFIG.atlasKey, 'popeye_head');
  const pipe = scene.add.image(34, 16, CONFIG.atlasKey, 'popeye_pipe').setOrigin(0.12, 0.5);
  headGroup.add([head, pipe]);

  const frontArm = scene.add.image(-10, -20, CONFIG.atlasKey, 'popeye_arm_front')
    .setOrigin(0.18, 0.5)
    .setScale(0.86)
    .setAngle(-12);

  bodyGroup.add([backArm, legs, torso, headGroup, frontArm]);

  // Kayık (karakterin alt bacaklarını sarar)
  const boat = scene.add.image(0, 4, CONFIG.atlasKey, 'popeye_boat');

  rig.add([bodyGroup, boat]);
  root.add([foamRing, aura, rig]);

  // Küçük pipo dumanı halkaları (havuz)
  const smokePuffs = [];
  for (let i = 0; i < 4; i++) {
    const p = scene.add.image(x, y - 130, CONFIG.atlasKey, 'fx_smoke')
      .setDepth(depth + 2)
      .setAlpha(0);
    smokePuffs.push({ sprite: p, age: i * 0.45, maxAge: 1.8 });
  }

  let isSpinach = false;
  let sadTimer = 0;
  let punchTimer = 0;
  let targetTilt = 0;

  return {
    root,
    rig,
    aura,
    foamRing,

    setPosition(nx, ny) {
      root.setPosition(nx, ny);
    },

    onMove(dir) {
      targetTilt = dir * 0.14;
      scene.tweens.killTweensOf(rig);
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
      scene.tweens.killTweensOf(bodyGroup);
      scene.tweens.add({
        targets: bodyGroup,
        scaleX: 1.16,
        scaleY: 0.85,
        y: -40,
        duration: 85,
        yoyo: true,
        ease: 'Back.easeOut'
      });
      scene.tweens.add({
        targets: [frontArm, backArm],
        angle: -58,
        duration: 90,
        yoyo: true
      });
    },

    onMiss() {
      sadTimer = 1.1;
      if (!isSpinach) head.setFrame('popeye_head_sad');
      scene.tweens.add({
        targets: bodyGroup,
        y: -38,
        duration: 140,
        yoyo: true
      });
    },

    setSpinach(active) {
      isSpinach = Boolean(active);
      frontArm.setFrame(isSpinach ? 'popeye_arm_flex' : 'popeye_arm_front');
      backArm.setFrame(isSpinach ? 'popeye_arm_flex' : 'popeye_arm_front');
      if (isSpinach) {
        head.setFrame('popeye_head_power');
        scene.tweens.add({
          targets: bodyGroup,
          scaleX: 1.14,
          scaleY: 1.14,
          duration: 180,
          yoyo: true,
          ease: 'Back.easeOut'
        });
      } else {
        head.setFrame('popeye_head');
      }
    },

    onPunch() {
      punchTimer = 0.35;
      // Sola (Bluto'ya) dönüp güçlü yumruk salla
      bodyGroup.setScale(-1.12, 1.08);
      frontArm.setAngle(-6);
      scene.tweens.add({
        targets: bodyGroup,
        scaleX: 1,
        scaleY: 1,
        delay: 240,
        duration: 160,
        ease: 'Back.easeOut'
      });
    },

    update(dt, timeSec) {
      // Deniz dalgalanması ve kayık yatma yumuşatması
      const bob = Math.sin(timeSec * 3.4) * 5;
      rig.y = bob;
      targetTilt *= Math.pow(0.06, dt);
      rig.rotation = Phaser.Math.Linear(rig.rotation, targetTilt + Math.sin(timeSec * 2.2) * 0.03, Math.min(1, dt * 12));

      // Köpük halkası nabzı
      const foamPulse = 1 + Math.sin(timeSec * 4.5) * 0.06;
      foamRing.setScale(foamPulse, 0.92 + Math.cos(timeSec * 4.5) * 0.08);

      // Nefes alma
      const breath = Math.sin(timeSec * 4.2);
      headGroup.y = -96 + breath * 2.5;
      pipe.angle = Math.sin(timeSec * 5.2) * 4;

      if (punchTimer > 0) {
        punchTimer -= dt;
      } else {
        frontArm.angle = (isSpinach ? -28 : -14) + Math.sin(timeSec * 4.2) * 7;
        backArm.angle = (isSpinach ? -48 : -34) - Math.sin(timeSec * 4.2) * 6;
      }

      if (sadTimer > 0) {
        sadTimer -= dt;
        if (sadTimer <= 0) {
          head.setFrame(isSpinach ? 'popeye_head_power' : 'popeye_head');
        }
      }

      // Ispanak aurası
      if (isSpinach) {
        aura.alpha = 0.65 + Math.sin(timeSec * 12) * 0.25;
        aura.setScale(1.12 + Math.sin(timeSec * 10) * 0.12);
        aura.rotation += dt * 1.4;
      } else {
        aura.alpha = Math.max(0, aura.alpha - dt * 3);
      }

      // Pipo dumanı halkaları
      const pipeWorldX = root.x + 52;
      const pipeWorldY = root.y - 134 + bob;
      for (const puff of smokePuffs) {
        puff.age += dt;
        if (puff.age >= puff.maxAge) {
          puff.age = 0;
          puff.sprite.setPosition(pipeWorldX, pipeWorldY);
          puff.sprite.setScale(0.35);
        }
        const t = puff.age / puff.maxAge;
        puff.sprite.x += dt * (22 + t * 18);
        puff.sprite.y -= dt * 34;
        puff.sprite.setScale(0.35 + t * 0.85);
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
  const root = scene.add.container(x, y).setDepth(depth);
  const torso = scene.add.image(0, 0, CONFIG.atlasKey, 'olive_torso');
  const arm = scene.add.image(6, -34, CONFIG.atlasKey, 'olive_arm').setOrigin(0.15, 0.5).setAngle(-12);
  const head = scene.add.image(2, -94, CONFIG.atlasKey, 'olive_head');
  root.add([torso, head, arm]);

  let moodTimer = 0;
  let throwAnim = 0;

  return {
    root,

    playThrow() {
      throwAnim = 0.32;
      scene.tweens.add({
        targets: root,
        y: y - 10,
        duration: 90,
        yoyo: true
      });
    },

    playCheer() {
      moodTimer = 1.0;
      head.setFrame('olive_head');
      scene.tweens.add({
        targets: root,
        y: y - 16,
        duration: 120,
        yoyo: true,
        repeat: 1
      });
    },

    playScared() {
      moodTimer = 1.3;
      head.setFrame('olive_head_scared');
      scene.tweens.add({
        targets: root,
        x: x - 8,
        duration: 55,
        yoyo: true,
        repeat: 4
      });
    },

    update(dt, timeSec) {
      head.y = -94 + Math.sin(timeSec * 3.8) * 2.5;
      if (throwAnim > 0) {
        throwAnim -= dt;
        const p = 1 - throwAnim / 0.32;
        arm.angle = -72 + p * 105;
      } else {
        arm.angle = -14 + Math.sin(timeSec * 3.2) * 10;
      }
      if (moodTimer > 0) {
        moodTimer -= dt;
        if (moodTimer <= 0) {
          head.setFrame('olive_head');
        }
      }
    },

    destroy() {
      root.destroy();
    }
  };
}

export function createBlutoRig(scene, x, y, depth = 72) {
  const root = scene.add.container(x, y).setDepth(depth);
  const torso = scene.add.image(0, 0, CONFIG.atlasKey, 'bluto_torso');
  const head = scene.add.image(2, -108, CONFIG.atlasKey, 'bluto_head');

  const armGroup = scene.add.container(10, -34);
  const arm = scene.add.image(0, 0, CONFIG.atlasKey, 'bluto_arm').setOrigin(0.16, 0.5);
  const hammer = scene.add.image(108, -10, CONFIG.atlasKey, 'bluto_hammer').setOrigin(0.14, 0.5).setAngle(-35);
  armGroup.add([hammer, arm]);

  // Sersemleme yıldızları
  const stunStars = [];
  for (let i = 0; i < 3; i++) {
    const s = scene.add.image(0, -172, CONFIG.atlasKey, 'fx_star')
      .setScale(0.65)
      .setTint(0xffe047)
      .setAlpha(0);
    stunStars.push(s);
  }

  root.add([torso, head, armGroup, ...stunStars]);

  let state = 'idle'; // idle | telegraph | slam | stunned
  const baseX = x;
  const baseY = y;

  return {
    root,

    setState(nextState) {
      state = nextState;
      torso.clearTint();
      if (state === 'telegraph') {
        head.setFrame('bluto_head_angry');
        torso.setTint(0xff9988);
      } else if (state === 'slam') {
        head.setFrame('bluto_head_angry');
        scene.tweens.add({
          targets: armGroup,
          angle: 42,
          duration: 110,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            scene.tweens.add({
              targets: armGroup,
              angle: -18,
              duration: 280,
              ease: 'Back.easeOut'
            });
          }
        });
      } else if (state === 'stunned') {
        head.setFrame('bluto_head_stunned');
        scene.tweens.add({
          targets: root,
          angle: -10,
          duration: 150,
          yoyo: true,
          repeat: 3
        });
      } else {
        head.setFrame('bluto_head');
        root.setAngle(0);
      }
    },

    update(dt, timeSec) {
      if (state === 'idle') {
        root.x = baseX + Math.sin(timeSec * 1.4) * 14;
        root.y = baseY + Math.abs(Math.sin(timeSec * 2.8)) * -4;
        armGroup.angle = -24 + Math.sin(timeSec * 2.8) * 10;
        head.y = -108 + Math.sin(timeSec * 3.1) * 2.5;
        stunStars.forEach((s) => s.setAlpha(0));
      } else if (state === 'telegraph') {
        // Vurmadan önce kızarır, çekiç kaldırır ve titrer
        root.x = baseX + 16 + (Math.random() * 10 - 5);
        root.y = baseY + (Math.random() * 6 - 3);
        armGroup.angle = Phaser.Math.Linear(armGroup.angle, -88, Math.min(1, dt * 8));
        stunStars.forEach((s) => s.setAlpha(0));
      } else if (state === 'stunned') {
        root.x = baseX - 18 + Math.sin(timeSec * 6) * 4;
        root.y = baseY + 6;
        armGroup.angle = 32 + Math.sin(timeSec * 5) * 6;
        stunStars.forEach((s, idx) => {
          const ang = timeSec * 4.5 + idx * ((Math.PI * 2) / 3);
          s.setAlpha(1);
          s.setPosition(Math.cos(ang) * 48, -172 + Math.sin(ang) * 16);
          s.rotation = timeSec * 3;
        });
      } else {
        root.x = baseX + 18;
        root.y = baseY;
        stunStars.forEach((s) => s.setAlpha(0));
      }
    },

    destroy() {
      root.destroy();
    }
  };
}
