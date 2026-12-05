/**
 * scenes/GameScene.js
 * Ana oyun sahnesi:
 * - 5 şeritli lane snapping + yumuşak yatma ve su izi
 * - Object pooling (düşen eşyalar, parçacıklar, su sıçramaları, uçan puan yazıları)
 * - Veri tabanlı eşya tablosu ve zorluk eğrisi (config.js)
 * - Bluto çekiç yağmuru (öncesinde kızarma + titreme uyarısı)
 * - 8 saniyelik Ispanak Modu (mıknatıs, x2 puan, hız, YUMRUK şok dalgası -> Bluto sersemleme)
 * - Kombo sistemi, 200 ve 500 puanda TEMİZ SAYFA, hit-stop, ekran sarsıntısı, haptics
 * - İlk açılışta 3 adımlık görsel öğretici
 */

import * as Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { HarborBackdrop } from '../systems/harbor-backdrop.js';
import { createPopeyeRig, createOliveRig, createBlutoRig } from '../systems/rig-factory.js';
import { GameInputController } from '../systems/input.js';
import { createButton, createRoundButton, createFullscreenButton } from '../systems/ui-button.js';
import { bindResponsiveLayout } from '../systems/layout.js';
import { audioSystem } from '../systems/audio.js';
import { platform } from '../systems/platform-detect.js';
import { saveSystem } from '../systems/save.js';
import { t } from '../systems/i18n.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.modeId = (data && data.mode) || 'normal';
    this.modeCfg = CONFIG.modes[this.modeId] || CONFIG.modes.normal;
  }

  create() {
    this.timeSec = 0;
    this.elapsedSec = 0;
    this.score = 0;
    this.misses = 0;
    this.streak = 0;
    this.comboMult = 1;
    this.maxCombo = 0;
    this.isGameOver = false;
    this.isTutorialOpen = false;
    this.usedRewardedContinue = false;
    this.cleanSlateTriggered = new Set();

    // Hit-stop (kısa vuruş donması)
    this.hitStopMs = 0;

    // Popeye şerit durumu
    this.currentLane = 2; // Orta şerit
    this.popeyeX = CONFIG.lanes.xPositions[this.currentLane];

    // Ispanak Modu durumu
    this.spinachTimerMs = 0;
    this.punchUsedThisSpinach = false;
    this.spinachParticleAcc = 0;

    // Bluto durumu
    this.blutoState = 'idle'; // idle | telegraph | stunned
    this.blutoTimerMs = 11000 * this.modeCfg.blutoIntervalMult;
    this.blutoStunMs = 0;

    // Eşya üretim sayacı
    this.spawnTimerMs = 950;

    // 1) Canlı liman arka planı + 3 karakter cutout rig'i
    this.backdrop = new HarborBackdrop(this);
    this.olive = createOliveRig(this, CONFIG.lanes.oliveX, CONFIG.lanes.oliveY, 70);
    this.bluto = createBlutoRig(this, CONFIG.lanes.blutoStandX, CONFIG.lanes.blutoStandY, 72);
    this.popeye = createPopeyeRig(this, this.popeyeX, CONFIG.lanes.boatY, 80);

    // 2) Nesne havuzlarını (Object Pools) oluştur
    this._createPools();

    // 3) HUD ve kontroller
    this._createHud();
    this._createPunchButton();

    this.controls = new GameInputController(this, {
      onMoveLeft: () => this._moveLane(-1),
      onMoveRight: () => this._moveLane(1),
      onPunch: () => this._tryPunchBluto(),
      onPause: () => this._openPause()
    });

    // 4) Ekran oranı ve safe-area konumlandırması
    this.currentBounds = null;
    bindResponsiveLayout(this, (bounds) => {
      this.currentBounds = bounds;
      this._layoutHud(bounds);
      if (this.controls) this.controls.layout(bounds);
    });

    // Temizlik
    this.events.once('shutdown', () => {
      audioSystem.setSpinachMode(false);
      if (this.controls) this.controls.destroy();
    });

    audioSystem.setSpinachMode(false);
    audioSystem.playMusic('game');

    // İlk açılışta 3 adımlık kısa görsel öğretici
    if (!saveSystem.isTutorialSeen()) {
      this._showTutorial(0);
    }
  }

  _createPools() {
    // Düşen eşyalar havuzu (her birinin kendi su gölgesi var)
    this.itemPool = [];
    for (let i = 0; i < CONFIG.pools.items; i++) {
      const shadow = this.add.image(0, CONFIG.lanes.waterSplashY, CONFIG.atlasKey, 'fx_shadow')
        .setDepth(68)
        .setVisible(false);
      const marker = this.add.image(0, CONFIG.lanes.waterSplashY, CONFIG.atlasKey, 'fx_foam_ring')
        .setDepth(69)
        .setVisible(false);
      const sprite = this.add.image(0, 0, CONFIG.atlasKey, 'item_bottle')
        .setDepth(84)
        .setVisible(false);
      this.itemPool.push({
        active: false,
        sprite,
        shadow,
        marker,
        def: null,
        lane: 0,
        startX: 0,
        startY: 0,
        targetX: 0,
        targetY: 0,
        arcHeight: 200,
        elapsedMs: 0,
        durationMs: 2000,
        magnetized: false
      });
    }

    // Parçacık havuzu (yıldız, damla, enerji, kıvılcım)
    this.particlePool = [];
    for (let i = 0; i < CONFIG.pools.particles; i++) {
      const spr = this.add.image(0, 0, CONFIG.atlasKey, 'fx_star')
        .setDepth(130)
        .setVisible(false);
      this.particlePool.push({
        active: false,
        sprite: spr,
        vx: 0,
        vy: 0,
        gravity: 0,
        age: 0,
        maxAge: 0.6,
        startScale: 1,
        endScale: 0,
        spin: 0
      });
    }

    // Su sıçrama tacı havuzu
    this.splashPool = [];
    for (let i = 0; i < CONFIG.pools.splashes; i++) {
      const spr = this.add.image(0, 0, CONFIG.atlasKey, 'fx_splash')
        .setOrigin(0.5, 0.85)
        .setDepth(92)
        .setVisible(false);
      this.splashPool.push({ active: false, sprite: spr });
    }

    // Uçan puan / bildirim metni havuzu
    this.floatTextPool = [];
    for (let i = 0; i < CONFIG.pools.floatingTexts; i++) {
      const txt = this.add.text(0, 0, '', {
        fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#ffe047',
        stroke: '#14172b',
        strokeThickness: 6
      }).setOrigin(0.5).setDepth(190).setVisible(false);
      this.floatTextPool.push({ active: false, text: txt });
    }
  }

  _createHud() {
    // Sol üst: Duraklat butonu
    this.pauseBtn = createRoundButton(this, {
      x: 0,
      y: 0,
      variant: 'blue',
      iconFrame: 'ico_pause',
      scale: 0.66,
      depth: 250,
      onClick: () => this._openPause()
    });

    // Sol üst: 3 Can / Kaçırma simgesi
    this.lifeIcons = [];
    for (let i = 0; i < CONFIG.maxMisses; i++) {
      const ic = this.add.image(0, 0, CONFIG.atlasKey, 'ui_life_ok')
        .setDepth(245)
        .setScale(0.95);
      this.lifeIcons.push(ic);
    }

    // Orta üst: Mod etiketi + zıplayan Kombo yazısı + Ispanak süre çubuğu
    this.modeTitleText = this.add.text(CONFIG.designWidth / 2, 0, t(this.modeCfg.labelKey), {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#d9f4ff',
      stroke: '#0e2240',
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(245);

    this.comboText = this.add.text(CONFIG.designWidth / 2, 0, '', {
      fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#16172b',
      strokeThickness: 8
    }).setOrigin(0.5).setDepth(245).setAlpha(0);

    // Ispanak süresi göstergesi
    this.spinachBarBg = this.add.graphics().setDepth(244).setVisible(false);
    this.spinachBarFill = this.add.graphics().setDepth(245).setVisible(false);
    this.spinachBarLabel = this.add.text(0, 0, t('spinach_mode'), {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#7dffaa',
      stroke: '#0b2b18',
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(246).setVisible(false);

    // Sağ üst: Skor rozeti
    this.scoreBadge = this.add.container(0, 0).setDepth(245);
    const badgeBg = this.add.image(0, 0, CONFIG.atlasKey, 'ui_badge');
    this.scoreLabelText = this.add.text(0, -15, t('score'), {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#9be8ff'
    }).setOrigin(0.5);
    this.scoreValueText = this.add.text(0, 14, '0', {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '34px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#10182b',
      strokeThickness: 5
    }).setOrigin(0.5);
    this.scoreBadge.add([badgeBg, this.scoreLabelText, this.scoreValueText]);

    // Sağ üst: Tam Ekran Butonu (skorun hemen altında, SADECE tarayıcıda)
    this.fullscreenBtn = createFullscreenButton(this, 250);

    // Büyük merkez duyuru metni (TEMİZ SAYFA!, BLUTO YAĞMURU!, ISPANAK MODU!)
    this.bannerText = this.add.text(CONFIG.designWidth / 2, 340, '', {
      fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
      fontSize: '64px',
      fontStyle: 'bold',
      color: '#fff59d',
      stroke: '#14172b',
      strokeThickness: 11
    }).setOrigin(0.5).setDepth(260).setAlpha(0);
  }

  _createPunchButton() {
    // Ispanak Modunda Popeye'ın yanında açılan parlayan YUMRUK butonu
    this.punchBtn = createRoundButton(this, {
      x: this.popeyeX,
      y: CONFIG.lanes.boatY - 220,
      variant: 'red',
      iconFrame: 'ico_punch',
      label: t('punch'),
      scale: 1.08,
      depth: 248,
      onPress: () => this._tryPunchBluto()
    });
    this.punchBtn.setVisible(false);
  }

  _layoutHud(bounds) {
    if (!bounds) return;
    this.pauseBtn.setPosition(bounds.safeLeft + 46, bounds.safeTop + 44);
    for (let i = 0; i < this.lifeIcons.length; i++) {
      this.lifeIcons[i].setPosition(bounds.safeLeft + 132 + i * 68, bounds.safeTop + 44);
    }

    this.modeTitleText.setPosition(bounds.centerX, bounds.safeTop + 24);
    this.comboText.setPosition(bounds.centerX, bounds.safeTop + 72);

    this.spinachBarY = bounds.safeTop + 122;
    this.spinachBarLabel.setPosition(bounds.centerX, this.spinachBarY - 22);

    this.scoreBadge.setPosition(bounds.safeRight - 135, bounds.safeTop + 42);
    if (this.fullscreenBtn) {
      this.fullscreenBtn.setPosition(bounds.safeRight - 46, bounds.safeTop + 132);
    }
  }

  _openPause() {
    if (this.isGameOver || this.isTutorialOpen) return;
    this.scene.pause();
    this.scene.launch('PauseScene', { mode: this.modeId });
  }

  // --- HAREKET (5 ŞERİT + LANE SNAPPING + SU İZİ) ---
  _moveLane(delta) {
    if (this.isGameOver || this.isTutorialOpen) return;
    const nextLane = Phaser.Math.Clamp(this.currentLane + delta, 0, CONFIG.lanes.count - 1);
    if (nextLane === this.currentLane) return;

    const dir = nextLane > this.currentLane ? 1 : -1;
    this.currentLane = nextLane;
    const targetX = CONFIG.lanes.xPositions[this.currentLane];
    const dur = this.spinachTimerMs > 0 ? CONFIG.lanes.spinachMoveTweenMs : CONFIG.lanes.moveTweenMs;

    this.popeye.onMove(dir);
    audioSystem.playSfx('move_boat');
    platform.triggerHaptics('light');

    // Kayığın arkasında su izi köpük damlaları bırak
    this._emitParticles(this.popeyeX - dir * 55, CONFIG.lanes.boatY + 34, 5, {
      frame: 'fx_drop',
      tint: 0xdff8ff,
      speedMin: 60,
      speedMax: 160,
      vyMin: -120,
      vyMax: -35,
      gravity: 420,
      scale: 0.72,
      life: 0.42
    });

    this.tweens.killTweensOf(this.popeye.root);
    this.tweens.add({
      targets: this.popeye.root,
      x: targetX,
      duration: dur,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        this.popeyeX = this.popeye.root.x;
      },
      onComplete: () => {
        this.popeyeX = targetX;
      }
    });
  }

  // --- ZORLUK EĞRİSİ HESAPLAMA (CONFIG.difficultyCurve) ---
  _getCurrentDifficulty() {
    const curve = CONFIG.difficultyCurve;
    let tier = curve[0];
    for (let i = 0; i < curve.length; i++) {
      if (this.score >= curve[i].minScore || this.elapsedSec >= curve[i].minSec) {
        tier = curve[i];
      }
    }

    const endlessBoost = this.modeCfg.endlessScale > 0
      ? 1 + this.elapsedSec * this.modeCfg.endlessScale
      : 1;

    return {
      speedScale: tier.speedScale * this.modeCfg.speedMult * endlessBoost,
      spawnIntervalMs: Math.max(460, tier.spawnIntervalMs / (this.modeCfg.spawnRateMult * endlessBoost)),
      maxConcurrent: Phaser.Math.Clamp(tier.maxConcurrent + this.modeCfg.maxConcurrentBonus, 1, CONFIG.lanes.count),
      bombChance: Math.min(0.32, tier.bombChance * this.modeCfg.bombMult),
      blutoIntervalMs: Math.max(6800, tier.blutoIntervalMs * this.modeCfg.blutoIntervalMult / Math.sqrt(endlessBoost)),
      rainCount: Phaser.Math.Clamp(tier.rainCount + (this.modeCfg.rainCountBonus || 0), 1, CONFIG.lanes.count)
    };
  }

  // --- EŞYA ÜRETME (OBJECT POOLING + VERİ TABANLI TABLO) ---
  /** Ağırlıklı rastgele seçim (tek ortak fonksiyon). */
  _weightedPick(pool, fallback) {
    let total = 0;
    for (const it of pool) total += it.weight;
    let roll = Math.random() * total;
    for (const it of pool) {
      roll -= it.weight;
      if (roll <= 0) return it;
    }
    return fallback;
  }

  _pickItemDef(diff, forceNonBomb = false) {
    const all = Object.values(CONFIG.items);
    // Zararlı eşyalar (çekiç, bomba): Bluto atar, kaçmak gerekir
    if (!forceNonBomb && Math.random() < diff.bombChance * 1.5) {
      return this._weightedPick(all.filter((it) => it.isHarmful), CONFIG.items.bomb);
    }
    // Ispanak zaten aktifse tekrar üretme
    const pool = all.filter((it) => !it.isHarmful && !(it.isSpinach && this.spinachTimerMs > 0));
    return this._weightedPick(pool, CONFIG.items.bottle);
  }

  /**
   * Bir şeride düşecek eşyanın adil olup olmadığını kontrol eder:
   * - İyi eşya ile zararlı eşya aynı şeride yakın zamanda düşmez.
   * - Aynı anlarda düşen iyi eşyalar, oyuncunun yetişebileceği kadar yakın şeritlerdedir.
   */
  _isLaneFair(lane, def, landInMs) {
    const L = CONFIG.lanes;
    for (const o of this.itemPool) {
      if (!o.active) continue;
      const otherLand = o.durationMs - o.elapsedMs;
      const gap = Math.abs(otherLand - landInMs);
      if (o.lane === lane && def.isHarmful !== o.def.isHarmful && gap < L.sameLaneHarmfulGapMs) return false;
      if (!def.isHarmful && !o.def.isHarmful && Math.abs(o.lane - lane) * L.reachMsPerLane > gap) return false;
    }
    return true;
  }

  /** Adil şeritlerden rastgele birini seçer; hiçbiri uygun değilse null döner. */
  _pickFairLane(def, landInMs) {
    const lanes = Phaser.Utils.Array.Shuffle([...Array(CONFIG.lanes.count).keys()]);
    return lanes.find((ln) => this._isLaneFair(ln, def, landInMs)) ?? null;
  }

  _spawnItem(laneIndex = null, forcedDef = null, isRain = false) {
    const slot = this.itemPool.find((p) => !p.active);
    if (!slot) return false;

    const diff = this._getCurrentDifficulty();
    let def = forcedDef || this._pickItemDef(diff, isRain && Math.random() < 0.72);
    const flightMs = (d) => (d.flightDurationMs / diff.speedScale) * (isRain ? 0.92 : 1);
    let durationMs = flightMs(def);
    let lane = laneIndex;
    if (lane === null) {
      lane = this._pickFairLane(def, durationMs);
      if (lane === null) return false; // şu an adil yer yok, kısa süre sonra tekrar denenir
    } else if (!this._isLaneFair(lane, def, durationMs)) {
      // Fırtınada şerit sabit: zararlı çakışıyorsa iyi eşyaya çevir, iyi de çakışıyorsa atla
      if (def.isHarmful) {
        def = this._pickItemDef(diff, true);
        durationMs = flightMs(def);
      }
      if (!this._isLaneFair(lane, def, durationMs)) return false;
    }

    const byBluto = def.thrower === 'bluto';
    const startX = isRain ? CONFIG.lanes.xPositions[lane] - 90 : (byBluto ? CONFIG.lanes.blutoThrowX : CONFIG.lanes.oliveThrowX);
    const startY = isRain ? 150 : (byBluto ? CONFIG.lanes.blutoThrowY : CONFIG.lanes.oliveThrowY);
    const targetX = CONFIG.lanes.xPositions[lane];
    const targetY = CONFIG.lanes.waterSplashY;

    slot.active = true;
    slot.def = def;
    slot.lane = lane;
    slot.startX = startX;
    slot.startY = startY;
    slot.targetX = targetX;
    slot.targetY = targetY;
    slot.arcHeight = isRain ? 95 : def.arcHeight + lane * 26;
    slot.elapsedMs = 0;
    slot.durationMs = durationMs;
    slot.magnetized = false;

    slot.sprite.setFrame(def.frame);
    slot.sprite.setPosition(startX, startY);
    slot.sprite.setScale(def.scale);
    slot.sprite.setRotation(0);
    slot.sprite.setVisible(true);

    slot.shadow.setPosition(targetX, CONFIG.lanes.waterSplashY + 4);
    slot.shadow.setScale(0.22);
    slot.shadow.setAlpha(0.15);
    slot.shadow.setVisible(true);

    // Düşeceği şeridi baştan gösteren işaret (iyi eşya: sarı, zararlı: kırmızı)
    slot.marker.setPosition(targetX, CONFIG.lanes.waterSplashY + 6);
    slot.marker.setTint(def.isHarmful ? 0xff4d4d : 0xffe66b);
    slot.marker.setVisible(true);

    if (!isRain) {
      if (byBluto) {
        // Zararlı eşyayı Bluto fırlatır
        if (this.blutoState === 'idle') {
          this.bluto.setState('slam');
          this.time.delayedCall(380, () => {
            if (this.blutoState === 'idle') this.bluto.setState('idle');
          });
        }
      } else {
        this.olive.playThrow();
      }
      audioSystem.playSfx('throw');
    }
    return true;
  }

  // --- BLUTO ÇEKİÇ YAĞMUR DALGASI ---
  _updateBluto(dtMs, diff) {
    if (this.blutoState === 'stunned') {
      this.blutoStunMs -= dtMs;
      if (this.blutoStunMs <= 0) {
        this.blutoState = 'idle';
        this.bluto.setState('idle');
        this.blutoTimerMs = diff.blutoIntervalMs;
      }
      return;
    }

    this.blutoTimerMs -= dtMs;

    if (this.blutoState === 'idle' && this.blutoTimerMs <= CONFIG.blutoTelegraphMs) {
      // Vurmadan hemen önce kızarır ve titrer
      this.blutoState = 'telegraph';
      this.bluto.setState('telegraph');
      this.olive.playScared();
      audioSystem.playSfx('bluto_warn');
    }

    if (this.blutoState === 'telegraph' && this.blutoTimerMs <= 0) {
      this.blutoState = 'idle';
      this.bluto.setState('slam');
      this.backdrop.shakeShip();
      this.cameras.main.shake(260, 0.011);
      audioSystem.playSfx('bluto_slam');
      platform.triggerHaptics('medium');
      this._showBanner(t('bluto_rain'), '#ff8787');

      // Birden fazla farklı şeritten aynı anda eşya yağmuru!
      // Aynı anda düşenler yan yana şeritlerde olur (oyuncu yetişebilsin)
      const startLane = Phaser.Math.Between(0, CONFIG.lanes.count - diff.rainCount);
      const lanes = Array.from({ length: diff.rainCount }, (_, i) => startLane + i);
      if (Math.random() < 0.5) lanes.reverse();
      lanes.forEach((ln, idx) => {
        this.time.delayedCall(idx * 180, () => {
          if (!this.isGameOver && this.blutoState !== 'stunned') {
            this._spawnItem(ln, null, true);
          }
        });
      });

      this.time.delayedCall(450, () => {
        if (this.blutoState === 'idle') this.bluto.setState('idle');
      });

      this.blutoTimerMs = diff.blutoIntervalMs;
    }
  }

  // --- ISPANAK MODU & YUMRUK ŞOK DALGASI ---
  _activateSpinach() {
    this.spinachTimerMs = CONFIG.spinachDurationMs;
    this.punchUsedThisSpinach = false;
    this.popeye.setSpinach(true);
    audioSystem.playSfx('spinach_power');
    audioSystem.setSpinachMode(true);
    platform.triggerHaptics('medium');
    this._showBanner(t('spinach_mode'), '#7dffaa');

    this.spinachBarBg.setVisible(true);
    this.spinachBarFill.setVisible(true);
    this.spinachBarLabel.setVisible(true);
    this.punchBtn.setVisible(true);
  }

  _deactivateSpinach() {
    this.spinachTimerMs = 0;
    this.popeye.setSpinach(false);
    audioSystem.setSpinachMode(false);
    this.spinachBarBg.setVisible(false);
    this.spinachBarFill.setVisible(false);
    this.spinachBarLabel.setVisible(false);
    this.punchBtn.setVisible(false);
  }

  _tryPunchBluto() {
    if (this.isGameOver || this.isTutorialOpen) return;
    if (this.spinachTimerMs <= 0 || this.punchUsedThisSpinach) return;

    this.punchUsedThisSpinach = true;
    this.punchBtn.setVisible(false);

    this.popeye.onPunch();
    audioSystem.playSfx('punch_wave');
    platform.triggerHaptics('heavy');
    this.hitStopMs = CONFIG.hitStopPunchMs;

    // Popeye'dan Bluto'ya uçan parlak şok dalgası
    const wave = this.add.image(this.popeyeX - 70, CONFIG.lanes.boatY - 90, CONFIG.atlasKey, 'fx_shockwave')
      .setDepth(145)
      .setScale(0.9);

    this.tweens.add({
      targets: wave,
      x: 295,
      y: 520,
      scaleX: 1.55,
      scaleY: 1.55,
      duration: 340,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        wave.destroy();
        this._stunBlutoFromPunch();
      }
    });
  }

  _stunBlutoFromPunch() {
    this.blutoState = 'stunned';
    this.blutoStunMs = CONFIG.blutoStunDurationMs;
    this.bluto.setState('stunned');
    this.olive.playCheer();
    this.backdrop.shakeShip();
    this.cameras.main.shake(320, 0.015);
    audioSystem.playSfx('bluto_stun');

    const bonus = CONFIG.blutoPunchBonus * CONFIG.spinachScoreMultiplier;
    this._addScore(bonus, 310, 480, true);
    this._showBanner(t('bluto_ko', { bonus }), '#ffe047');

    this._emitParticles(295, 510, 22, {
      frame: 'fx_star',
      tint: 0xffe047,
      speedMin: 140,
      speedMax: 420,
      vyMin: -320,
      vyMax: 80,
      gravity: 480,
      scale: 1.0,
      life: 0.78
    });
  }

  // --- YAKALAMA / KAÇIRMA / BOMBA / PUAN / TEMİZ SAYFA ---
  _handleCatch(slot) {
    const def = slot.def;
    const x = slot.sprite.x;
    const y = slot.sprite.y;
    this._recycleItem(slot);

    if (def.isHarmful) {
      // BOMBA YAKALANDI!
      audioSystem.playSfx('bomb_hit');
      platform.triggerHaptics('heavy');
      this.hitStopMs = CONFIG.hitStopBombMs;
      this.cameras.main.shake(340, 0.018);
      this.popeye.onMiss();
      this._resetCombo();

      this._emitParticles(x, y, 22, {
        frame: 'fx_star',
        tint: 0xff5a2a,
        speedMin: 120,
        speedMax: 390,
        vyMin: -340,
        vyMax: 90,
        gravity: 560,
        scale: 0.95,
        life: 0.65
      });

      this._registerMiss(x, y - 30);
      return;
    }

    // İYİ EŞYA YAKALANDI!
    this.popeye.onCatch();
    audioSystem.playSfx(def.catchSfx, 1 + Math.min(0.28, this.streak * 0.015));
    platform.triggerHaptics('light');
    this.hitStopMs = CONFIG.hitStopCatchMs;
    this.cameras.main.shake(95, 0.004);

    if (def.isSpinach) {
      this._activateSpinach();
    }

    // Kombo güncelle
    this.streak += 1;
    if (this.streak > this.maxCombo) this.maxCombo = this.streak;

    const prevMult = this.comboMult;
    this.comboMult = 1;
    for (const tier of CONFIG.comboTiers) {
      if (this.streak >= tier.streak) this.comboMult = tier.mult;
    }
    if (this.comboMult > prevMult) {
      audioSystem.playSfx('combo_up');
      this._emitParticles(this.comboText.x, this.comboText.y, 12, {
        frame: 'fx_star',
        tint: 0xffe047,
        speedMin: 80,
        speedMax: 240,
        vyMin: -160,
        vyMax: 120,
        gravity: 160,
        scale: 0.72,
        life: 0.52
      });
    }
    this._updateComboHud();

    // Puan hesaplama (kombo x ıspanak x2)
    const spinachMult = this.spinachTimerMs > 0 ? CONFIG.spinachScoreMultiplier : 1;
    const gained = def.points * this.comboMult * spinachMult;
    this._addScore(gained, x, y - 24, true);

    // Yakalama yıldız / ışık patlaması
    this._emitParticles(x, y, 12, {
      frame: 'fx_star',
      tint: def.particleColor,
      speedMin: 100,
      speedMax: 310,
      vyMin: -280,
      vyMax: -40,
      gravity: 480,
      scale: 0.85,
      life: 0.55
    });
  }

  _handleWaterImpact(slot) {
    const def = slot.def;
    const x = slot.sprite.x;
    const y = CONFIG.lanes.waterSplashY;
    this._recycleItem(slot);

    // Su sıçraması tacı + su damlaları
    this._spawnSplash(x, y);
    audioSystem.playSfx('splash');

    this._emitParticles(x, y - 10, 10, {
      frame: 'fx_drop',
      tint: 0xbef5ff,
      speedMin: 80,
      speedMax: 240,
      vyMin: -320,
      vyMax: -120,
      gravity: 780,
      scale: 0.85,
      life: 0.55
    });

    if (def.isHarmful) {
      // Bombadan başarıyla kaçıldı -> bonus puan!
      const bonus = def.dodgeBonus * (this.spinachTimerMs > 0 ? CONFIG.spinachScoreMultiplier : 1);
      audioSystem.playSfx('dodge_bonus');
      this._addScore(bonus, x, y - 55, true);
      this._spawnFloatingText(x, y - 95, t('dodge_bonus', { bonus }), '#7dffaa', false);
      return;
    }

    if (def.missPenalty > 0) {
      // Kaçırılan eşya -> can gider, kombo sıfırlanır
      this.popeye.onMiss();
      this._resetCombo();
      this._registerMiss(x, y - 48);
    }
  }

  _registerMiss(x, y) {
    this.misses += 1;
    audioSystem.playSfx('miss');
    this._spawnFloatingText(x, y, t('missed'), '#ff6b78', false);
    this._refreshLifeHud();

    if (this.misses >= CONFIG.maxMisses) {
      this._triggerGameOver();
    }
  }

  _addScore(points, fromX, fromY, flyToScore = true) {
    const prevScore = this.score;
    this.score += points;

    // Uçan puan yazısı skora doğru uçar
    this._spawnFloatingText(fromX, fromY, `+${points}`, '#ffe047', flyToScore);

    this.scoreValueText.setText(String(this.score));
    this.tweens.killTweensOf(this.scoreBadge);
    this.scoreBadge.setScale(1);
    this.tweens.add({
      targets: this.scoreBadge,
      scaleX: 1.14,
      scaleY: 1.14,
      duration: 90,
      yoyo: true
    });

    // Klasik 200 ve 500 puan TEMİZ SAYFA kontrolü
    for (const milestone of CONFIG.cleanSlateScores) {
      if (prevScore < milestone && this.score >= milestone && !this.cleanSlateTriggered.has(milestone)) {
        this.cleanSlateTriggered.add(milestone);
        this._triggerCleanSlate();
      }
    }
  }

  _triggerCleanSlate() {
    this.misses = 0;
    this._refreshLifeHud();
    this.olive.playCheer();
    audioSystem.playSfx('clean_slate');
    platform.triggerHaptics('medium');
    this._showBanner(t('clean_slate'), '#7dffaa');

    this._emitParticles(CONFIG.designWidth / 2, 340, 28, {
      frame: 'fx_star',
      tint: 0xffe047,
      speedMin: 160,
      speedMax: 480,
      vyMin: -320,
      vyMax: 160,
      gravity: 340,
      scale: 1.05,
      life: 0.9
    });
  }

  _resetCombo() {
    this.streak = 0;
    this.comboMult = 1;
    this._updateComboHud();
  }

  _updateComboHud() {
    if (this.streak >= 2) {
      this.comboText.setText(`${t('combo')} x${this.comboMult} (${this.streak})`);
      this.comboText.setAlpha(1);
      this.tweens.killTweensOf(this.comboText);
      const bump = 1 + Math.min(0.45, this.comboMult * 0.08);
      this.comboText.setScale(bump * 1.18);
      this.tweens.add({
        targets: this.comboText,
        scaleX: bump,
        scaleY: bump,
        duration: 180,
        ease: 'Back.easeOut'
      });
    } else {
      this.comboText.setAlpha(0);
    }
  }

  _refreshLifeHud() {
    const remaining = Math.max(0, CONFIG.maxMisses - this.misses);
    for (let i = 0; i < this.lifeIcons.length; i++) {
      const ok = i < remaining;
      this.lifeIcons[i].setFrame(ok ? 'ui_life_ok' : 'ui_life_miss');
      if (!ok) {
        this.tweens.add({
          targets: this.lifeIcons[i],
          scaleX: 1.25,
          scaleY: 1.25,
          duration: 120,
          yoyo: true
        });
      }
    }
  }

  _triggerGameOver() {
    this.isGameOver = true;
    this.controls.setEnabled(false);
    this._deactivateSpinach();
    audioSystem.playSfx('game_over');

    const isNewRecord = saveSystem.recordScore(this.modeId, this.score);
    const highScore = saveSystem.getHighScore(this.modeId);

    this.time.delayedCall(550, () => {
      this.scene.pause();
      this.scene.launch('GameOverScene', {
        mode: this.modeId,
        score: this.score,
        highScore,
        isNewRecord,
        maxCombo: this.maxCombo,
        canContinueWithAd: !this.usedRewardedContinue
      });
    });
  }

  /**
   * GameOverScene'den ödüllü reklam izlenince çağrılır.
   */
  continueAfterAd() {
    this.usedRewardedContinue = true;
    this.isGameOver = false;
    this.misses = Math.max(0, CONFIG.maxMisses - 2); // 2 can hakkı ile devam
    this._refreshLifeHud();

    // Ekrandaki tüm aktif eşyaları temizle ki haksız ölüm olmasın
    for (const slot of this.itemPool) {
      if (slot.active) this._recycleItem(slot);
    }

    this.controls.setEnabled(true);
    this.spawnTimerMs = 1000;
    this._showBanner(t('resume'), '#7dffaa');
    this.scene.resume();
  }

  // --- HAVUZ YARDIMCILARI ---
  _recycleItem(slot) {
    slot.active = false;
    slot.sprite.setVisible(false);
    slot.shadow.setVisible(false);
    slot.marker.setVisible(false);
  }

  _emitParticles(x, y, count, opts) {
    let emitted = 0;
    for (const p of this.particlePool) {
      if (p.active) continue;
      p.active = true;
      p.age = 0;
      p.maxAge = (opts.life || 0.55) * (0.75 + Math.random() * 0.45);
      p.gravity = opts.gravity || 300;
      p.startScale = (opts.scale || 0.8) * (0.7 + Math.random() * 0.5);
      p.endScale = 0.05;
      p.spin = (Math.random() - 0.5) * 8;

      const ang = Math.random() * Math.PI * 2;
      const spd = Phaser.Math.FloatBetween(opts.speedMin || 60, opts.speedMax || 220);
      p.vx = Math.cos(ang) * spd;
      p.vy = opts.vyMin !== undefined
        ? Phaser.Math.FloatBetween(opts.vyMin, opts.vyMax)
        : Math.sin(ang) * spd;

      p.sprite.setFrame(opts.frame || 'fx_star');
      p.sprite.setTint(opts.tint || 0xffffff);
      p.sprite.setPosition(x, y);
      p.sprite.setScale(p.startScale);
      p.sprite.setAlpha(1);
      p.sprite.setVisible(true);

      emitted++;
      if (emitted >= count) break;
    }
  }

  _spawnSplash(x, y) {
    const sp = this.splashPool.find((s) => !s.active);
    if (!sp) return;
    sp.active = true;
    sp.sprite.setPosition(x, y);
    sp.sprite.setScale(0.35, 0.25);
    sp.sprite.setAlpha(1);
    sp.sprite.setVisible(true);

    this.tweens.add({
      targets: sp.sprite,
      scaleX: 1.18,
      scaleY: 1.15,
      alpha: 0,
      duration: 360,
      ease: 'Quad.easeOut',
      onComplete: () => {
        sp.active = false;
        sp.sprite.setVisible(false);
      }
    });
  }

  _spawnFloatingText(x, y, label, color, flyToScore) {
    const slot = this.floatTextPool.find((f) => !f.active);
    if (!slot) return;
    slot.active = true;
    slot.text.setText(label);
    slot.text.setColor(color);
    slot.text.setPosition(x, y);
    slot.text.setScale(0.6);
    slot.text.setAlpha(1);
    slot.text.setVisible(true);

    const destX = flyToScore ? this.scoreBadge.x : x;
    const destY = flyToScore ? this.scoreBadge.y : y - 90;

    this.tweens.add({
      targets: slot.text,
      x: destX,
      y: destY,
      scaleX: flyToScore ? 0.72 : 1.05,
      scaleY: flyToScore ? 0.72 : 1.05,
      alpha: 0,
      duration: flyToScore ? 680 : 750,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        slot.active = false;
        slot.text.setVisible(false);
      }
    });
  }

  _showBanner(label, color = '#fff59d') {
    this.tweens.killTweensOf(this.bannerText);
    this.bannerText.setText(label);
    this.bannerText.setColor(color);
    this.bannerText.setScale(0.45);
    this.bannerText.setAlpha(1);
    this.tweens.add({
      targets: this.bannerText,
      scaleX: 1.06,
      scaleY: 1.06,
      duration: 210,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: this.bannerText,
          alpha: 0,
          y: 300,
          delay: 680,
          duration: 340,
          onComplete: () => {
            this.bannerText.y = 340;
          }
        });
      }
    });
  }

  // --- İLK AÇILIŞ 3 ADIMLIK GÖRSEL ÖĞRETİCİ ---
  _showTutorial(stepIdx) {
    this.isTutorialOpen = true;
    if (this.controls) this.controls.setEnabled(false);

    if (this.tutorialGroup) {
      this.tutorialGroup.destroy(true);
    }

    const cx = CONFIG.designWidth / 2;
    const cy = CONFIG.designHeight / 2;
    const group = this.add.container(0, 0).setDepth(320);
    this.tutorialGroup = group;

    const dim = this.add.rectangle(cx, cy, 4200, 2200, 0x061429, 0.72).setInteractive();
    const panel = this.add.image(cx, cy, CONFIG.atlasKey, 'ui_panel').setScale(1.85, 1.58);

    const steps = [
      {
        title: t('tut_step_1_title'),
        body: t('tut_step_1_body'),
        icons: ['ico_left', 'popeye_idle', 'ico_right']
      },
      {
        title: t('tut_step_2_title'),
        body: t('tut_step_2_body'),
        icons: ['item_bottle', 'item_pineapple', 'item_anchor', 'item_spinach']
      },
      {
        title: t('tut_step_3_title'),
        body: t('tut_step_3_body'),
        icons: ['item_bomb', 'ui_life_ok']
      }
    ];

    const step = steps[stepIdx];
    const titleTxt = this.add.text(cx, cy - 165, step.title, {
      fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#10182b',
      strokeThickness: 7
    }).setOrigin(0.5);

    const iconNodes = [];
    const spacing = 128;
    const startIx = cx - ((step.icons.length - 1) * spacing) / 2;
    step.icons.forEach((frame, i) => {
      const sp = this.add.image(startIx + i * spacing, cy - 42, CONFIG.atlasKey, frame);
      if (frame === 'popeye_idle') sp.setScale(0.62);
      else if (frame === 'ico_left' || frame === 'ico_right') sp.setScale(1.1);
      else sp.setScale(0.95);
      iconNodes.push(sp);
    });

    const bodyTxt = this.add.text(cx, cy + 72, step.body, {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#eef8ff',
      align: 'center',
      wordWrap: { width: 740, useAdvancedWrap: true }
    }).setOrigin(0.5);

    const isLast = stepIdx === steps.length - 1;
    const nextBtn = createButton(this, {
      x: cx,
      y: cy + 172,
      variant: isLast ? 'green' : 'gold',
      label: isLast ? t('tut_start') : t('tut_next'),
      fontSize: 32,
      scaleX: 0.96,
      scaleY: 0.88,
      depth: 330,
      onClick: () => {
        if (isLast) {
          saveSystem.markTutorialSeen();
          this.isTutorialOpen = false;
          group.destroy(true);
          this.tutorialGroup = null;
          if (this.controls) this.controls.setEnabled(true);
        } else {
          this._showTutorial(stepIdx + 1);
        }
      }
    });

    group.add([dim, panel, titleTxt, ...iconNodes, bodyTxt, nextBtn]);
  }

  // --- ANA DÖNGÜ (SABİT 60 FPS, OBJECT POOLING) ---
  update(_time, delta) {
    const dtMs = Math.min(50, delta);
    const dt = dtMs / 1000;
    this.timeSec += dt;

    // Arka plan ve karakterler öğretici/hit-stop hariç canlı aksın
    this.backdrop.update(dt, this.timeSec);
    this.olive.update(dt, this.timeSec);
    this.bluto.update(dt, this.timeSec);
    this.popeye.update(dt, this.timeSec);

    // Parçacık havuzunu her zaman güncelle
    this._updateParticles(dt);

    if (this.isGameOver || this.isTutorialOpen) return;

    // Hit-stop (çok kısa vuruş donması)
    if (this.hitStopMs > 0) {
      this.hitStopMs -= dtMs;
      return;
    }

    this.elapsedSec += dt;
    const diff = this._getCurrentDifficulty();

    // 1) Ispanak Modu sayacı + yeşil parçacıklar + YUMRUK butonu konumu
    if (this.spinachTimerMs > 0) {
      this.spinachTimerMs -= dtMs;
      this._drawSpinachBar();

      if (!this.punchUsedThisSpinach) {
        const pulse = 1.06 + Math.sin(this.timeSec * 12) * 0.08;
        this.punchBtn.setScale(pulse);
        this.punchBtn.setPosition(
          Phaser.Math.Clamp(this.popeyeX - 138, 430, 1580),
          CONFIG.lanes.boatY - 178
        );
      }

      this.spinachParticleAcc += dt;
      if (this.spinachParticleAcc > 0.085) {
        this.spinachParticleAcc = 0;
        this._emitParticles(
          this.popeyeX + Phaser.Math.Between(-50, 50),
          CONFIG.lanes.boatY - 40,
          1,
          {
            frame: 'fx_star',
            tint: 0x54ff88,
            speedMin: 20,
            speedMax: 70,
            vyMin: -170,
            vyMax: -90,
            gravity: -20,
            scale: 0.62,
            life: 0.55
          }
        );
      }

      if (this.spinachTimerMs <= 0) {
        this._deactivateSpinach();
      }
    }

    // 2) Bluto çekiç yağmuru kontrolü
    this._updateBluto(dtMs, diff);

    // 3) Yeni eşya üretimi
    const activeCount = this.itemPool.reduce((acc, s) => acc + (s.active ? 1 : 0), 0);
    this.spawnTimerMs -= dtMs;
    if (this.spawnTimerMs <= 0 && activeCount < diff.maxConcurrent) {
      const spawned = this._spawnItem(null, null, false);
      this.spawnTimerMs = spawned ? diff.spawnIntervalMs * Phaser.Math.FloatBetween(0.86, 1.16) : 120;
    }

    // 4) Aktif düşen eşyaları güncelle
    const catchY = CONFIG.lanes.catchY;
    const isSpinach = this.spinachTimerMs > 0;

    let incomingGood = false;

    for (const slot of this.itemPool) {
      if (!slot.active) continue;
      const def = slot.def;
      slot.elapsedMs += dtMs;
      const prog = Math.min(1.05, slot.elapsedMs / slot.durationMs);

      let x;
      let y;

      if (slot.magnetized) {
        // Ispanak mıknatısı Popeye'a doğru çeker
        const dx = this.popeyeX - slot.sprite.x;
        const dy = (catchY - 35) - slot.sprite.y;
        const dist = Math.hypot(dx, dy) || 1;
        const step = CONFIG.spinachMagnetStrength * dt;
        x = slot.sprite.x + (dx / dist) * Math.min(step, dist);
        y = slot.sprite.y + (dy / dist) * Math.min(step, dist);
      } else {
        // Parabolik kavisli düşüş
        // Yatayda hedef şeride erken varır, sonra neredeyse dik düşer
        x = Phaser.Math.Linear(slot.startX, slot.targetX, 1 - Math.pow(1 - Math.min(1, prog), CONFIG.lanes.approachCurve));
        const linearY = Phaser.Math.Linear(slot.startY, slot.targetY, prog);
        const arc = Math.sin(prog * Math.PI) * slot.arcHeight;
        // Ananas zıplama hareketi
        const bounce = def.bounceAmp > 0
          ? Math.abs(Math.sin(prog * Math.PI * def.bounceFreq)) * def.bounceAmp * (1 - prog * 0.4)
          : 0;
        y = linearY - arc - bounce;

        // Ispanak mıknatıs kontrolü (sadece yararlı eşyalar, bombalar çekilmez!)
        if (isSpinach && !def.isHarmful && prog > 0.2) {
          // Eliptik alan: yanlara aynı, yukarıya iki kat uzaktan çeker
          const R = CONFIG.spinachMagnetRadius;
          const nx = (x - this.popeyeX) / R;
          const ny = (y - catchY) / (y < catchY ? R * CONFIG.spinachMagnetHeightMult : R);
          if (nx * nx + ny * ny <= 1) {
            slot.magnetized = true;
          }
        }
      }

      slot.sprite.setPosition(x, y);
      slot.sprite.rotation += def.spinSpeed * dt;

      // Suya yaklaştıkça büyüyen gölge (derinlik hissi)
      const shadowRatio = Phaser.Math.Clamp((y - 250) / (CONFIG.lanes.waterSplashY - 250), 0.15, 1.0);
      slot.shadow.setPosition(x, CONFIG.lanes.waterSplashY + 4);
      slot.shadow.setScale(0.24 + shadowRatio * 0.85);
      slot.shadow.setAlpha(0.12 + shadowRatio * 0.58);

      // İşaret: eşya yaklaştıkça büyür ve belirginleşir
      const near = Phaser.Math.Clamp(prog, 0, 1);
      slot.marker.setScale(0.75 + near * 0.5, 0.8 + near * 0.45);
      slot.marker.setAlpha(0.55 + near * 0.45 * (0.75 + Math.sin(this.timeSec * 14) * 0.25));

      // Yakalama çarpışma kontrolü (Popeye kayığının üstü)
      const catchHalfW = def.isHarmful
        ? CONFIG.lanes.harmfulHalfWidth
        : CONFIG.lanes.catchHalfWidth + (isSpinach ? 34 : 0);
      const overPopeye = Math.abs(x - this.popeyeX) <= catchHalfW;
      // Popeye'ın bulunduğu yere iyi bir eşya düşüyorsa kollarını kaldırsın
      if (!def.isHarmful && prog >= CONFIG.lanes.readyProgress && Math.abs(slot.targetX - this.popeyeX) <= CONFIG.lanes.catchHalfWidth) {
        incomingGood = true;
      }
      // Eşya Popeye'ın ellerine, kollarının arasına, gövdesine ya da kayığına değdiği an yakalanır
      if (y >= CONFIG.lanes.boatY - CONFIG.lanes.catchTopOffset && y <= CONFIG.lanes.waterSplashY && overPopeye) {
        this._handleCatch(slot);
        continue;
      }

      // Denize düşme kontrolü
      if (y >= CONFIG.lanes.waterSplashY || prog >= 1.02) {
        this._handleWaterImpact(slot);
      }
    }

    this.popeye.setReady(incomingGood);
  }

  _drawSpinachBar() {
    const ratio = Phaser.Math.Clamp(this.spinachTimerMs / CONFIG.spinachDurationMs, 0, 1);
    const barW = 300;
    const barH = 18;
    const bx = CONFIG.designWidth / 2 - barW / 2;
    const by = this.spinachBarY || 140;

    this.spinachBarBg.clear();
    this.spinachBarBg.fillStyle(0x0b2238, 0.85);
    this.spinachBarBg.fillRoundedRect(bx - 3, by - 3, barW + 6, barH + 6, 10);

    this.spinachBarFill.clear();
    this.spinachBarFill.fillStyle(0x3ef075, 1);
    this.spinachBarFill.fillRoundedRect(bx, by, Math.max(8, barW * ratio), barH, 8);
  }

  _updateParticles(dt) {
    for (const p of this.particlePool) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        p.sprite.setVisible(false);
        continue;
      }
      p.vy += p.gravity * dt;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.sprite.rotation += p.spin * dt;
      const t = p.age / p.maxAge;
      const sc = Phaser.Math.Linear(p.startScale, p.endScale, t);
      p.sprite.setScale(sc);
      p.sprite.setAlpha(1 - t);
    }
  }
}
