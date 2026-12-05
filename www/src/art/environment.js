/**
 * art/environment.js
 * Liman ortamı: çok katlı ahşap gemi/iskele, deniz feneri ve ışık huzmesi,
 * uzak gemi silueti, dağlar/liman kasabası, bulutlar, martılar, katmanlı dalgalar
 * ve yükleme ekranı kapak görseli (renkli + siyah-beyaz).
 */

import {
  pixelizeCanvas,
  OUTLINE_COLOR,
  roundRectPath,
  drawSphere3D,
  drawRounded3D,
  drawWoodPlank,
  drawSpecular
} from './palette-utils.js';

export function buildEnvironmentArt(packer) {
  // 1) SOLDAKİ BÜYÜK ÇOK KATLI AHŞAP GEMİ / İSKELE YAPISI
  packer.addSprite('env_ship_pier', 460, 760, (ctx, w, h) => {
    ctx.save();
    // İskele alt ahşap kazıkları (suya inen)
    for (const px of [58, 178, 304, 386]) {
      drawWoodPlank(ctx, px, 560, 34, 195, '#8c5324', '#4d280d', 3.5);
    }

    // Alt güverte arka duvarı (gölge derinlik)
    drawRounded3D(ctx, 10, 410, 390, 260, 12, '#693c1b', '#3b1e0a', 4, false);

    // Gemi gövdesi alt borda (yatay kalaslar + pirinç lombozlar)
    for (let y = 570; y < 710; y += 34) {
      drawWoodPlank(ctx, 0, y, 424, 32, '#c87e3a', '#7c4317', 3.5);
    }

    // Lomboz pencereleri (parlak cam + pirinç çerçeve)
    for (const lx of [105, 225, 338]) {
      drawSphere3D(ctx, lx, 636, 25, 25, '#ffe78a', '#d4931d', '#7a4d06', 4);
      drawSphere3D(ctx, lx, 636, 17, 17, '#a8ecff', '#2c8bc9', '#103b66', 3);
    }

    // Bluto'nun vurduğu ana kalın ahşap direk / sütun (sağ kenarda)
    drawWoodPlank(ctx, 356, 200, 46, 420, '#e39e52', '#8a4a17', 4.5);
    // Direk üstü demir kelepçeler
    drawRounded3D(ctx, 351, 315, 56, 18, 6, '#8798b5', '#3c485e', 3.5, true);
    drawRounded3D(ctx, 351, 495, 56, 18, 6, '#8798b5', '#3c485e', 3.5, true);

    // Orta kat döşemesi (Bluto'nun durduğu alt güverte tabanı)
    drawWoodPlank(ctx, 0, 560, 434, 28, '#e3a054', '#94511a', 4);

    // Üst güverte zemini (Olive Oyl'un durduğu balkon/güverte)
    drawWoodPlank(ctx, 0, 358, 426, 30, '#e8a85c', '#99551e', 4.2);

    // Üst güverte arka kabin duvarı ve kapı
    drawRounded3D(ctx, 10, 150, 215, 210, 14, '#c47b39', '#7d4418', 4.2, false);
    drawWoodPlank(ctx, 42, 212, 84, 146, '#9c5a24', '#5c3010', 3.5);
    drawSphere3D(ctx, 112, 286, 6, 6, '#fff29c', '#e6a817', '#8c5a00', 2.4);
    // Kabin çatısı (kırmızı-beyaz çizgili tente)
    for (let i = 0; i < 6; i++) {
      const col = i % 2 === 0 ? '#ff5260' : '#fff8e8';
      const dark = i % 2 === 0 ? '#b51c2a' : '#d8cdb4';
      drawRounded3D(ctx, 6 + i * 38, 124, 40, 38, 10, col, dark, 3.2, true);
    }

    // Üst güverte korkulukları (tırabzan)
    for (let rx = 20; rx <= 392; rx += 54) {
      drawWoodPlank(ctx, rx, 294, 14, 66, '#d9934c', '#824616', 3);
    }
    drawWoodPlank(ctx, 0, 284, 422, 18, '#f0b36a', '#a35d20', 4);

    // Gemi direği tepesi & kırmızı bayrak
    drawWoodPlank(ctx, 366, 20, 24, 190, '#d9934c', '#824616', 3.8);
    ctx.beginPath();
    ctx.moveTo(390, 34);
    ctx.quadraticCurveTo(426, 26, 452, 46);
    ctx.quadraticCurveTo(426, 62, 390, 68);
    ctx.closePath();
    ctx.fillStyle = '#ff4757';
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Halat süsleri
    ctx.strokeStyle = '#e8c488';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(220, 148);
    ctx.quadraticCurveTo(295, 220, 368, 152);
    ctx.stroke();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Sarılı halat bobini (alt güverte köşesinde)
    drawSphere3D(ctx, 76, 540, 26, 16, '#f2d49b', '#c79954', '#7d5622', 3.5);
    ctx.restore();
  });

  // 2) DENİZ FENERİ (sağ uzakta)
  packer.addSprite('env_lighthouse', 140, 290, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Kaya tabanı
    drawSphere3D(ctx, cx, h - 22, 62, 26, '#8d99ae', '#5b667a', '#313947', 4);

    // Fener kulesi (daralan silindir, kırmızı-beyaz şeritli)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 32, h - 30);
    ctx.lineTo(cx - 20, 74);
    ctx.lineTo(cx + 20, 74);
    ctx.lineTo(cx + 32, h - 30);
    ctx.closePath();
    ctx.clip();

    const stripes = 5;
    const sh = (h - 104) / stripes;
    for (let i = 0; i < stripes; i++) {
      const y = 74 + i * sh;
      const g = ctx.createLinearGradient(cx - 34, y, cx + 34, y);
      if (i % 2 === 0) {
        g.addColorStop(0, '#ff6b78');
        g.addColorStop(0.55, '#e63946');
        g.addColorStop(1, '#9c1a26');
      } else {
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.55, '#e6f0fa');
        g.addColorStop(1, '#a9bfd6');
      }
      ctx.fillStyle = g;
      ctx.fillRect(cx - 36, y, 72, sh + 2);
    }
    ctx.restore();

    // Kule dış hat
    ctx.beginPath();
    ctx.moveTo(cx - 32, h - 30);
    ctx.lineTo(cx - 20, 74);
    ctx.lineTo(cx + 20, 74);
    ctx.lineTo(cx + 32, h - 30);
    ctx.closePath();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Fener camı (parlayan sarı ışık)
    drawRounded3D(ctx, cx - 26, 66, 52, 12, 4, '#43536b', '#1e2838', 3.5, false);
    drawRounded3D(ctx, cx - 18, 36, 36, 32, 6, '#fffad1', '#ffd24c', 3.5, true);

    // Kırmızı kubbe çatı
    ctx.beginPath();
    ctx.moveTo(cx - 24, 38);
    ctx.quadraticCurveTo(cx, 6, cx + 24, 38);
    ctx.closePath();
    ctx.fillStyle = '#e63946';
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.8;
    ctx.stroke();
    drawSphere3D(ctx, cx, 14, 5, 5, '#fff5a8', '#f5b822', '#9c6600', 2.4);
    ctx.restore();
  });

  // 3) DENİZ FENERİ DÖNEN IŞIK HUZMESİ
  packer.addSprite('env_lighthouse_beam', 360, 120, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, h / 2, w, h / 2);
    g.addColorStop(0, 'rgba(255, 248, 175, 0.58)');
    g.addColorStop(0.55, 'rgba(255, 240, 145, 0.22)');
    g.addColorStop(1, 'rgba(255, 240, 145, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, h / 2 - 8);
    ctx.lineTo(w, 4);
    ctx.lineTo(w, h - 4);
    ctx.lineTo(0, h / 2 + 8);
    ctx.closePath();
    ctx.fill();
  });

  // 4) SAĞDA UZAKTAKİ KÜÇÜK GEMİ SİLUETİ
  packer.addSprite('env_distant_ship', 210, 114, (ctx, w, h) => {
    ctx.save();
    // Bacalar
    drawRounded3D(ctx, 84, 24, 18, 34, 4, '#ff6b6b', '#b82534', 3, false);
    drawRounded3D(ctx, 112, 30, 16, 28, 4, '#ff6b6b', '#b82534', 3, false);
    // Üst kabin
    drawRounded3D(ctx, 64, 48, 80, 26, 6, '#f4f8fc', '#b6cae0', 3.2, true);
    // Tekne gövdesi
    ctx.beginPath();
    ctx.moveTo(18, 70);
    ctx.lineTo(w - 14, 68);
    ctx.lineTo(w - 30, 98);
    ctx.lineTo(34, 98);
    ctx.closePath();
    const hg = ctx.createLinearGradient(0, 68, 0, 98);
    hg.addColorStop(0, '#3e5e87');
    hg.addColorStop(1, '#1d3352');
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  });

  // 5) HACİMLİ 2.5D BULUTLAR
  const drawCloud = (ctx, w, h, variant) => {
    ctx.save();
    const g = ctx.createLinearGradient(0, 14, 0, h - 10);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#eef8ff');
    g.addColorStop(1, '#c3e2fa');

    ctx.fillStyle = g;
    ctx.beginPath();
    if (variant === 1) {
      ctx.arc(64, 68, 30, 0, Math.PI * 2);
      ctx.arc(106, 52, 40, 0, Math.PI * 2);
      ctx.arc(154, 58, 34, 0, Math.PI * 2);
      ctx.arc(192, 72, 24, 0, Math.PI * 2);
    } else {
      ctx.arc(54, 64, 24, 0, Math.PI * 2);
      ctx.arc(96, 48, 36, 0, Math.PI * 2);
      ctx.arc(140, 64, 26, 0, Math.PI * 2);
    }
    ctx.fill();
    drawSpecular(ctx, 102, 34, 22, 8, -0.1, 0.55);
    ctx.restore();
  };
  packer.addSprite('env_cloud_1', 240, 108, (ctx, w, h) => drawCloud(ctx, w, h, 1));
  packer.addSprite('env_cloud_2', 196, 100, (ctx, w, h) => drawCloud(ctx, w, h, 2));

  // 6) UÇAN MARTILAR (2 kanat karesi)
  const drawGull = (ctx, w, h, up) => {
    const cx = w / 2;
    const cy = h / 2 + 4;
    ctx.save();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (up) {
      ctx.moveTo(10, cy - 12);
      ctx.quadraticCurveTo(cx - 10, cy - 18, cx, cy);
      ctx.quadraticCurveTo(cx + 10, cy - 18, w - 10, cy - 12);
    } else {
      ctx.moveTo(10, cy + 10);
      ctx.quadraticCurveTo(cx - 10, cy - 6, cx, cy);
      ctx.quadraticCurveTo(cx + 10, cy - 6, w - 10, cy + 10);
    }
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  };
  packer.addSprite('env_gull_1', 64, 42, (ctx, w, h) => drawGull(ctx, w, h, true));
  packer.addSprite('env_gull_2', 64, 42, (ctx, w, h) => drawGull(ctx, w, h, false));

  // Güneş (basamaklı piksel hale)
  packer.addSprite('env_sun', 348, 348, (ctx, w, h) => {
    const rings = [[170, 'rgba(255,230,122,0.22)'], [112, 'rgba(255,241,168,0.42)'], [68, 'rgba(255,251,224,1)']];
    for (const [r, col] of rings) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 7) UZAK DAĞLAR + LİMAN SİLUETİ (yatay tekrarlanabilir)
  packer.addSprite('env_mountains', 800, 190, (ctx, w, h) => {
    // Uzak tepeler
    const gFar = ctx.createLinearGradient(0, 20, 0, h);
    gFar.addColorStop(0, '#8cc2e8');
    gFar.addColorStop(1, '#5897c7');
    ctx.fillStyle = gFar;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, 108);
    ctx.quadraticCurveTo(120, 26, 250, 96);
    ctx.quadraticCurveTo(400, 18, 560, 102);
    ctx.quadraticCurveTo(680, 44, w, 108);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Yakın yeşil-mavi burun ve minik liman evleri
    const gNear = ctx.createLinearGradient(0, 80, 0, h);
    gNear.addColorStop(0, '#5ea88e');
    gNear.addColorStop(1, '#316f85');
    ctx.fillStyle = gNear;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, 146);
    ctx.quadraticCurveTo(160, 96, 330, 144);
    ctx.quadraticCurveTo(510, 102, 690, 148);
    ctx.quadraticCurveTo(750, 130, w, 146);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Renkli minik liman evleri silueti
    const houses = [
      { x: 145, y: 120, w: 22, h: 20, c: '#ffe3b3' },
      { x: 170, y: 114, w: 26, h: 26, c: '#ffd1dc' },
      { x: 520, y: 120, w: 24, h: 22, c: '#fff3c4' },
      { x: 548, y: 125, w: 20, h: 17, c: '#d2f0ff' }
    ];
    for (const hs of houses) {
      ctx.fillStyle = hs.c;
      ctx.fillRect(hs.x, hs.y, hs.w, hs.h);
      ctx.fillStyle = '#d9534f';
      ctx.beginPath();
      ctx.moveTo(hs.x - 3, hs.y);
      ctx.lineTo(hs.x + hs.w / 2, hs.y - 10);
      ctx.lineTo(hs.x + hs.w + 3, hs.y);
      ctx.closePath();
      ctx.fill();
    }
  });

  // 8) KATMANLI ANİMASYONLU DALGA ŞERİTLERİ (yatay tile edilebilir 512px)
  const drawWaveStrip = (ctx, w, h, topCol, botCol, foamAlpha, crests) => {
    const g = ctx.createLinearGradient(0, 10, 0, h);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol);

    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, 28);
    const step = w / crests;
    for (let i = 0; i < crests; i++) {
      const x0 = i * step;
      ctx.bezierCurveTo(
        x0 + step * 0.25, 6,
        x0 + step * 0.75, 48,
        x0 + step, 28
      );
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();

    // Köpük ve güneş parıltısı
    ctx.strokeStyle = `rgba(240, 253, 255, ${foamAlpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    for (let i = 0; i < crests; i++) {
      const x0 = i * step;
      ctx.bezierCurveTo(
        x0 + step * 0.25, 6,
        x0 + step * 0.75, 48,
        x0 + step, 28
      );
    }
    ctx.stroke();

    // Su içi ışık şeritleri
    ctx.fillStyle = `rgba(255, 255, 255, ${foamAlpha * 0.25})`;
    for (let i = 0; i < crests; i++) {
      ctx.beginPath();
      ctx.ellipse(i * step + step * 0.35, 58, 36, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  packer.addSprite('env_wave_back', 512, 110, (ctx, w, h) =>
    drawWaveStrip(ctx, w, h, '#29a8eb', '#136eb3', 0.45, 3)
  );
  packer.addSprite('env_wave_mid', 512, 120, (ctx, w, h) =>
    drawWaveStrip(ctx, w, h, '#2ec3ff', '#0f6cb8', 0.65, 2)
  );
  packer.addSprite('env_wave_front', 512, 130, (ctx, w, h) =>
    drawWaveStrip(ctx, w, h, '#1995db', '#08467d', 0.85, 2)
  );
}

/**
 * Yükleme ekranı için tam ekran kapak görselini (renkli + siyah-beyaz) kodla çizer.
 * Siyah-beyaz versiyon başlangıçta görünür, yükleme ilerledikçe renkli versiyon soldan sağa açılır.
 */
export function generateCoverTextures(scene) {
  const W = 1280;
  const H = 720;

  if (scene.textures.exists('cover-color')) scene.textures.remove('cover-color');
  if (scene.textures.exists('cover-bw')) scene.textures.remove('cover-bw');

  const colorTex = scene.textures.createCanvas('cover-color', W, H);
  const ctx = colorTex.getContext();

  // 1) Güneşli gökyüzü gradyanı
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
  sky.addColorStop(0, '#1e90ff');
  sky.addColorStop(0.58, '#6fd3ff');
  sky.addColorStop(1, '#fff0b3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Güneş ve ışınlar
  const sunX = W * 0.72;
  const sunY = H * 0.24;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 220);
  sunGlow.addColorStop(0, 'rgba(255, 252, 210, 0.95)');
  sunGlow.addColorStop(0.4, 'rgba(255, 220, 95, 0.45)');
  sunGlow.addColorStop(1, 'rgba(255, 220, 95, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffbe0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 58, 0, Math.PI * 2);
  ctx.fill();

  // Kabarık bulutlar
  const paintCloud = (cx, cy, sc) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-40, 10, 28, 0, Math.PI * 2);
    ctx.arc(0, -4, 38, 0, Math.PI * 2);
    ctx.arc(42, 8, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  paintCloud(290, 118, 1.1);
  paintCloud(980, 128, 0.9);
  paintCloud(560, 82, 0.72);

  // Uzak liman dağları + deniz feneri
  ctx.fillStyle = '#5a97c4';
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.quadraticCurveTo(320, 320, 620, 420);
  ctx.quadraticCurveTo(920, 310, W, 420);
  ctx.lineTo(W, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();

  // Fener silueti (sağda)
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(1068, 430);
  ctx.lineTo(1078, 300);
  ctx.lineTo(1106, 300);
  ctx.lineTo(1116, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1075, 336, 34, 24);
  ctx.fillRect(1072, 384, 40, 24);
  ctx.fillStyle = '#ffdf5e';
  ctx.fillRect(1080, 276, 24, 24);

  // Deniz katmanları
  const sea = ctx.createLinearGradient(0, 420, 0, H);
  sea.addColorStop(0, '#2bb8f7');
  sea.addColorStop(0.55, '#1276bf');
  sea.addColorStop(1, '#083b6e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, W, H - 420);

  // Dalga çizgileri
  for (let row = 0; row < 4; row++) {
    const yy = 458 + row * 68;
    ctx.strokeStyle = `rgba(235, 252, 255, ${0.28 + row * 0.14})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 120) {
      ctx.moveTo(x, yy);
      ctx.quadraticCurveTo(x + 60, yy - 16, x + 120, yy);
    }
    ctx.stroke();
  }

  // Sol tarafta ahşap liman gemisi
  drawWoodPlank(ctx, -10, 260, 260, 320, '#c97e38', '#6e3812', 4);
  drawWoodPlank(ctx, -10, 236, 276, 28, '#e8a656', '#8f4f1c', 4);
  drawWoodPlank(ctx, 215, 110, 30, 340, '#e39e52', '#7a3f14', 4);

  // Büyük kahraman Popeye + Kayık (ortada odak)
  ctx.save();
  ctx.translate(W * 0.52, H * 0.72);
  // Kayık
  ctx.beginPath();
  ctx.moveTo(-175, -10);
  ctx.quadraticCurveTo(0, 12, 185, -20);
  ctx.bezierCurveTo(165, 62, 110, 92, 10, 95);
  ctx.lineTo(-95, 95);
  ctx.bezierCurveTo(-140, 88, -165, 52, -175, -10);
  ctx.closePath();
  const bg = ctx.createLinearGradient(0, -16, 0, 95);
  bg.addColorStop(0, '#e6a054');
  bg.addColorStop(0.55, '#b66824');
  bg.addColorStop(1, '#66320d');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Popeye gövde (kahraman poz)
  drawRounded3D(ctx, -56, -148, 112, 140, 26, '#2b4f82', '#122442', 6, true);
  // Kırmızı yaka
  ctx.fillStyle = '#ff4d5a';
  ctx.beginPath();
  ctx.moveTo(-42, -146);
  ctx.lineTo(42, -146);
  ctx.lineTo(14, -92);
  ctx.lineTo(-10, -92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Dev ön kol + çapa
  drawSphere3D(ctx, 94, -84, 52, 34, '#ffe1bf', '#f2ae78', '#bd6f42', 5.5);
  drawSphere3D(ctx, 148, -82, 26, 25, '#ffe3c4', '#f2ae78', '#bd6f42', 5);
  // Sol kol yukarı kaldırılmış (ıspanak kutusu tutuyor)
  drawSphere3D(ctx, -84, -108, 42, 28, '#ffe1bf', '#f2ae78', '#bd6f42', 5.5);
  drawRounded3D(ctx, -138, -178, 56, 68, 10, '#3ef075', '#138a3b', 4.5, true);
  drawRounded3D(ctx, -136, -158, 52, 28, 4, '#ffe566', '#d49000', 3, false);

  // Kafa + şapka
  drawSphere3D(ctx, 4, -206, 52, 54, '#ffddb8', '#f4b280', '#c47647', 5.5);
  drawSphere3D(ctx, 46, -206, 18, 14, '#ffe4c7', '#f4b280', '#c47647', 4.5);
  // Şapka
  drawRounded3D(ctx, -54, -276, 108, 36, 18, '#ffffff', '#b8cfe6', 5, true);
  drawRounded3D(ctx, -56, -246, 114, 18, 7, '#22497a', '#0f2240', 4.5, false);
  // Pipo
  drawRounded3D(ctx, 32, -182, 46, 12, 5, '#d69949', '#8a5219', 3.5, false);
  drawRounded3D(ctx, 68, -206, 26, 36, 8, '#f7d176', '#b56f21', 4, true);
  ctx.restore();

  // Kapak başlığı (üst merkez)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 88px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#141c38';
  ctx.strokeText('POPEYE WATCH', W / 2, 118);
  const tg = ctx.createLinearGradient(0, 72, 0, 158);
  tg.addColorStop(0, '#fff7a8');
  tg.addColorStop(0.52, '#ffbe26');
  tg.addColorStop(1, '#e86f12');
  ctx.fillStyle = tg;
  ctx.fillText('POPEYE WATCH', W / 2, 118);
  ctx.restore();

  colorTex.refresh();

  // Kapağı da piksel arta çevir (kapak 1280 genişlikte: 2 px = oyundaki 3 px)
  const small = document.createElement('canvas');
  small.width = W / 2; small.height = H / 2;
  small.getContext('2d', { willReadFrequently: true }).drawImage(colorTex.getSourceImage(), 0, 0, W / 2, H / 2);
  pixelizeCanvas(small, { colors: 40 });
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, W, H);
  ctx.restore();

  // Siyah-beyaz (grayscale) kopyasını piksellerden üret
  const bwTex = scene.textures.createCanvas('cover-bw', W, H);
  const bwCtx = bwTex.getContext();
  bwCtx.drawImage(colorTex.getSourceImage(), 0, 0);
  const imgData = bwCtx.getImageData(0, 0, W, H);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
    d[i] = lum;
    d[i + 1] = lum;
    d[i + 2] = lum;
  }
  bwCtx.putImageData(imgData, 0, 0);
  bwTex.refresh();
}
