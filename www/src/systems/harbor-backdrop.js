/**
 * systems/harbor-backdrop.js
 * Tamamen üretilmiş PNG'lerden oluşan 4+ katmanlı canlı paralaks liman arka planı:
 * - 21:9 geniş gökyüzü PNG'si (env_sky) + haleli güneş sprite'ı (env_sun)
 * - Hareketli bulutlar ve kanat çırpan martılar
 * - Yatay tekrarlanabilir uzak dağlar/liman kasabası, uzak buharlı gemi ve dönen ışıklı deniz feneri
 * - Yatay tekrarlanabilir 3 katmanlı dalgalar + soldaki çok katlı ahşap gemi/iskele
 */

import { CONFIG } from '../config.js';

export class HarborBackdrop {
  constructor(scene) {
    this.scene = scene;
    this.clouds = [];
    this.gulls = [];
    this.waveLayers = [];

    this._buildSkyAndSun();
    this._buildMountainsAndHarbor();
    this._buildCloudsAndGulls();
    this._buildShipPier();
    this._buildSeaWaves();
  }

  _buildSkyAndSun() {
    // 21:9 geniş güneşli gökyüzü (tüm geniş telefonlarda sıfır kenar boşluğu)
    this.sky = this.scene.add.image(CONFIG.designWidth / 2, 270, 'env_sky')
      .setDepth(0)
      .setDisplaySize(3920, 1460);

    // Deniz derinliği tabanı: dalga katmanlarının alt kenarı görünmesin diye
    // her katmanın altı kendi alt kenar rengiyle doldurulur
    const seaFill = (y, color, depth) => this.scene.add.graphics().setDepth(depth)
      .fillStyle(color, 1).fillRect(-1000, y, 3920, 1500 - y);
    seaFill(903, 0x08a2c9, 63);  // orta dalganın alt kenarını örter
    seaFill(1020, 0x044073, 95); // ön dalganın altı

    // Yumuşak haleli stilize güneş
    this.sun = this.scene.add.image(1490, 200, CONFIG.atlasKey, 'env_sun')
      .setDepth(3)
      .setScale(1.06);
  }

  _buildMountainsAndHarbor() {
    // Yatay tekrarlanabilir uzak dağlar ve liman kasabası
    for (let x = -800; x <= 2600; x += 798) {
      this.scene.add.image(x + 400, 668, CONFIG.atlasKey, 'env_mountains').setDepth(10);
    }

    // Sağda uzakta küçük buharlı gemi
    this.distantShip = this.scene.add.image(1545, 700, CONFIG.atlasKey, 'env_distant_ship')
      .setDepth(15)
      .setScale(0.92);

    // Sağda deniz feneri + dönen ışık huzmesi
    this.lighthouseBeam = this.scene.add.image(1784, 514, CONFIG.atlasKey, 'env_lighthouse_beam')
      .setOrigin(0.02, 0.5)
      .setDepth(16)
      .setAlpha(0.75);

    this.lighthouse = this.scene.add.image(1790, 628, CONFIG.atlasKey, 'env_lighthouse')
      .setDepth(17)
      .setScale(0.98);
  }

  _buildCloudsAndGulls() {
    const cloudDefs = [
      { x: 180, y: 155, frame: 'env_cloud_1', sc: 1.02, spd: 18 },
      { x: 740, y: 112, frame: 'env_cloud_2', sc: 0.9, spd: 13 },
      { x: 1220, y: 175, frame: 'env_cloud_1', sc: 0.82, spd: 22 },
      { x: 1840, y: 126, frame: 'env_cloud_2', sc: 0.98, spd: 15 },
      { x: -320, y: 145, frame: 'env_cloud_2', sc: 0.95, spd: 16 }
    ];
    for (const c of cloudDefs) {
      const spr = this.scene.add.image(c.x, c.y, CONFIG.atlasKey, c.frame)
        .setDepth(6)
        .setScale(c.sc)
        .setAlpha(0.95);
      this.clouds.push({ spr, spd: c.spd });
    }

    const gullDefs = [
      { x: 960, y: 240, spd: 58, phase: 0, sc: 0.88 },
      { x: 1320, y: 195, spd: 46, phase: 1.8, sc: 0.75 },
      { x: 1720, y: 280, spd: 52, phase: 3.1, sc: 0.68 }
    ];
    for (const gd of gullDefs) {
      const spr = this.scene.add.image(gd.x, gd.y, CONFIG.atlasKey, 'env_gull_1')
        .setDepth(12)
        .setScale(gd.sc);
      this.gulls.push({ spr, baseY: gd.y, spd: gd.spd, phase: gd.phase, flapTimer: 0, flapUp: true });
    }
  }

  _buildShipPier() {
    this.shipPier = this.scene.add.image(210, 560, CONFIG.atlasKey, 'env_ship_pier')
      .setDepth(45);
    this.shipPierBaseX = 210;
  }

  _buildSeaWaves() {
    // 3 katmanlı dikişsiz tekrarlanabilir dalgalar
    const configs = [
      { frame: 'env_wave_back',  y: 778, depth: 25, speed: 28, ampY: 5 },
      { frame: 'env_wave_mid',   y: 862, depth: 62, speed: -42, ampY: 7 },
      { frame: 'env_wave_front', y: 970, depth: 96, speed: 58, ampY: 9 }
    ];

    const tileW = 510;
    const count = 8;
    for (const cfg of configs) {
      const sprites = [];
      for (let i = 0; i < count; i++) {
        const s = this.scene.add.image(-1020 + i * tileW, cfg.y, CONFIG.atlasKey, cfg.frame)
          .setOrigin(0, 0.5)
          .setDepth(cfg.depth);
        sprites.push(s);
      }
      this.waveLayers.push({ ...cfg, sprites, tileW, offset: 0 });
    }
  }

  shakeShip() {
    this.scene.tweens.killTweensOf(this.shipPier);
    this.shipPier.x = this.shipPierBaseX;
    this.scene.tweens.add({
      targets: this.shipPier,
      x: this.shipPierBaseX + 12,
      duration: 45,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.shipPier.x = this.shipPierBaseX;
      }
    });
  }

  update(dt, timeSec) {
    if (this.sun) {
      this.sun.rotation += dt * 0.08;
      this.sun.setScale(1.04 + Math.sin(timeSec * 1.4) * 0.03);
    }

    for (const c of this.clouds) {
      c.spr.x += c.spd * dt;
      if (c.spr.x > 2550) c.spr.x = -550;
    }

    for (const g of this.gulls) {
      g.spr.x -= g.spd * dt;
      g.spr.y = g.baseY + Math.sin(timeSec * 2.4 + g.phase) * 16;
      if (g.spr.x < -450) g.spr.x = 2450;
      g.flapTimer += dt;
      if (g.flapTimer > 0.28) {
        g.flapTimer = 0;
        g.flapUp = !g.flapUp;
        g.spr.setFrame(g.flapUp ? 'env_gull_1' : 'env_gull_2');
      }
    }

    if (this.distantShip) {
      this.distantShip.y = 700 + Math.sin(timeSec * 1.6) * 4;
      this.distantShip.rotation = Math.sin(timeSec * 1.1) * 0.025;
    }

    if (this.lighthouseBeam) {
      this.lighthouseBeam.rotation = Math.sin(timeSec * 0.85) * 0.65 - 0.12;
      this.lighthouseBeam.alpha = 0.48 + Math.abs(Math.cos(timeSec * 0.85)) * 0.34;
    }

    for (const layer of this.waveLayers) {
      layer.offset = (layer.offset + layer.speed * dt) % layer.tileW;
      if (layer.offset > 0) layer.offset -= layer.tileW;
      const waveY = layer.y + Math.sin(timeSec * 2.2 + layer.depth) * layer.ampY;
      for (let i = 0; i < layer.sprites.length; i++) {
        layer.sprites[i].x = -1020 + i * layer.tileW + layer.offset;
        layer.sprites[i].y = waveY;
      }
    }
  }
}
