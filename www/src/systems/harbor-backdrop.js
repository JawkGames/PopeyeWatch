/**
 * systems/harbor-backdrop.js
 * 4+ katmanlı canlı paralaks liman arka planı:
 * - Geniş gökyüzü gradyanı ve güneş (20:9 geniş ekranlarda bile sıfır boşluk)
 * - Hareketli bulutlar ve kanat çırpan martılar
 * - Uzak dağlar/liman kasabası, uzak gemi silueti ve dönen ışıklı deniz feneri
 * - Katmanlı animasyonlu dalgalar + soldaki büyük ahşap gemi/iskele yapısı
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
    // Geniş ekranlar (-900..2820, -300..1400) için Graphics ile tek seferlik gökyüzü + derin deniz zemini
    // Piksel art: gradyan yerine düz renk bantları
    const g = this.scene.add.graphics().setDepth(0);
    const bands = (y0, y1, top, bot, bandH) => {
      const n = Math.ceil((y1 - y0) / bandH);
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0;
        const c = [16, 8, 0].reduce((acc, sh) => {
          const a = (top >> sh) & 255, b = (bot >> sh) & 255;
          return acc | (Math.round(a + (b - a) * t) << sh);
        }, 0);
        g.fillStyle(c, 1);
        g.fillRect(-1000, y0 + i * bandH, 3920, bandH + 1);
      }
    };
    bands(-400, 480, 0x1f9aff, 0x8be0ff, 48);
    bands(480, 744, 0x8be0ff, 0xfff1b8, 33);
    // Deniz temel rengi (dalgaların arkası + altı)
    bands(744, 1480, 0x1890d8, 0x073b6e, 60);

    this.scene.add.image(1490, 210, CONFIG.atlasKey, 'env_sun').setDepth(2);
  }

  _buildMountainsAndHarbor() {
    // Katman 2: Uzak dağlar ve güneşli liman kasabası (geniş ekran boyunca tekrarlı)
    for (let x = -800; x <= 2600; x += 798) {
      this.scene.add.image(x + 400, 668, CONFIG.atlasKey, 'env_mountains').setDepth(10);
    }

    // Sağda uzakta küçük gemi silueti
    this.distantShip = this.scene.add.image(1545, 704, CONFIG.atlasKey, 'env_distant_ship')
      .setDepth(15);

    // Sağda deniz feneri + dönen ışık huzmesi
    this.lighthouseBeam = this.scene.add.image(1788, 534, CONFIG.atlasKey, 'env_lighthouse_beam')
      .setOrigin(0.02, 0.5)
      .setDepth(16)
      .setAlpha(0.72);

    this.lighthouse = this.scene.add.image(1790, 634, CONFIG.atlasKey, 'env_lighthouse')
      .setDepth(17);
  }

  _buildCloudsAndGulls() {
    // Katman 2.5: Hareketli bulutlar
    const cloudDefs = [
      { x: 180, y: 155, frame: 'env_cloud_1', sc: 1.05, spd: 18 },
      { x: 740, y: 110, frame: 'env_cloud_2', sc: 0.9, spd: 13 },
      { x: 1220, y: 175, frame: 'env_cloud_1', sc: 0.82, spd: 22 },
      { x: 1840, y: 126, frame: 'env_cloud_2', sc: 1.0, spd: 15 },
      { x: -320, y: 145, frame: 'env_cloud_2', sc: 0.95, spd: 16 }
    ];
    for (const c of cloudDefs) {
      const spr = this.scene.add.image(c.x, c.y, CONFIG.atlasKey, c.frame)
        .setDepth(6)
        .setScale(c.sc)
        .setAlpha(0.92);
      this.clouds.push({ spr, spd: c.spd });
    }

    // Uçan martılar
    const gullDefs = [
      { x: 960, y: 240, spd: 58, phase: 0, sc: 0.85 },
      { x: 1320, y: 195, spd: 46, phase: 1.8, sc: 0.72 },
      { x: 1720, y: 280, spd: 52, phase: 3.1, sc: 0.65 }
    ];
    for (const gd of gullDefs) {
      const spr = this.scene.add.image(gd.x, gd.y, CONFIG.atlasKey, 'env_gull_1')
        .setDepth(12)
        .setScale(gd.sc);
      this.gulls.push({ spr, baseY: gd.y, spd: gd.spd, phase: gd.phase, flapTimer: 0, flapUp: true });
    }
  }

  _buildShipPier() {
    // Sol taraftaki büyük çok katlı ahşap gemi/iskele
    this.shipPier = this.scene.add.image(210, 560, CONFIG.atlasKey, 'env_ship_pier')
      .setDepth(45);
    this.shipPierBaseX = 210;
  }

  _buildSeaWaves() {
    // 3 katmanlı kesintisiz kayan dalgalar (arka, orta — kayık buradan geçer — ve ön)
    const configs = [
      { frame: 'env_wave_back',  y: 775, depth: 25, speed: 28, ampY: 5 },
      { frame: 'env_wave_mid',   y: 856, depth: 62, speed: -42, ampY: 7 },
      { frame: 'env_wave_front', y: 958, depth: 96, speed: 58, ampY: 9 }
    ];

    const tileW = 510;
    const count = 8; // 8 * 510 = 4080px, en geniş ekranları fazlasıyla kaplar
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

  /**
   * Bluto direğe vurduğunda gemiyi sarsar.
   */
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
    // Bulutlar
    for (const c of this.clouds) {
      c.spr.x += c.spd * dt;
      if (c.spr.x > 2550) c.spr.x = -550;
    }

    // Martılar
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

    // Uzak gemi hafif salınım
    if (this.distantShip) {
      this.distantShip.y = 704 + Math.sin(timeSec * 1.6) * 4;
      this.distantShip.rotation = Math.sin(timeSec * 1.1) * 0.025;
    }

    // Deniz feneri dönen ışık huzmesi
    if (this.lighthouseBeam) {
      this.lighthouseBeam.rotation = Math.sin(timeSec * 0.85) * 0.65 - 0.12;
      this.lighthouseBeam.alpha = 0.45 + Math.abs(Math.cos(timeSec * 0.85)) * 0.35;
    }

    // Katmanlı dalgalar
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
