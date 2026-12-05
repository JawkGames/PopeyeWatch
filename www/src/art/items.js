/**
 * art/items.js
 * Düşen eşyaların (Şişe, Ananas, Çekiç, Çapa, Ispanak, Bomba) ve
 * parçacık/su sıçraması/gölge efektlerinin 2.5D prosedürel çizimleri.
 */

import {
  OUTLINE_COLOR,
  roundRectPath,
  drawSphere3D,
  drawRounded3D,
  drawWoodPlank,
  drawSpecular
} from './palette-utils.js';

export function buildItemAndFxArt(packer) {
  // 1) ŞİŞE (parlak turkuaz-yeşil cam şişe + mantar tıpa)
  packer.addSprite('item_bottle', 88, 112, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Mantar tıpa
    drawRounded3D(ctx, cx - 10, 10, 20, 16, 4, '#e6b26e', '#996026', 3.5, false);

    // Şişe gövdesi
    ctx.beginPath();
    ctx.moveTo(cx - 11, 24);
    ctx.lineTo(cx + 11, 24);
    ctx.lineTo(cx + 12, 42);
    ctx.bezierCurveTo(cx + 28, 48, cx + 28, 66, cx + 26, 94);
    ctx.quadraticCurveTo(cx + 24, 102, cx, 102);
    ctx.quadraticCurveTo(cx - 24, 102, cx - 26, 94);
    ctx.bezierCurveTo(cx - 28, 66, cx - 28, 48, cx - 12, 42);
    ctx.closePath();

    const g = ctx.createLinearGradient(cx - 26, 24, cx + 26, 102);
    g.addColorStop(0, '#9ef5ff');
    g.addColorStop(0.45, '#29c7c9');
    g.addColorStop(1, '#0b6a7a');
    ctx.fillStyle = g;
    ctx.fill();

    // Etiket
    drawRounded3D(ctx, cx - 19, 62, 38, 24, 5, '#fff6d6', '#e6c88a', 2.8, false);
    ctx.fillStyle = '#d63031';
    ctx.fillRect(cx - 11, 71, 22, 5);

    // Dış hat
    ctx.beginPath();
    ctx.moveTo(cx - 11, 24);
    ctx.lineTo(cx + 11, 24);
    ctx.lineTo(cx + 12, 42);
    ctx.bezierCurveTo(cx + 28, 48, cx + 28, 66, cx + 26, 94);
    ctx.quadraticCurveTo(cx + 24, 102, cx, 102);
    ctx.quadraticCurveTo(cx - 24, 102, cx - 26, 94);
    ctx.bezierCurveTo(cx - 28, 66, cx - 28, 48, cx - 12, 42);
    ctx.closePath();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Cam parlama
    drawSpecular(ctx, cx - 12, 56, 5, 16, 0.1, 0.65);
    ctx.restore();
  });

  // 2) ANANAS (altın sarısı çapraz dokulu gövde + hacimli yeşil taç)
  packer.addSprite('item_pineapple', 96, 118, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Yeşil yaprak tacı
    const leaves = [
      { ang: -0.55, len: 34, w: 11, col: '#2ecc71' },
      { ang: 0.55, len: 34, w: 11, col: '#27ae60' },
      { ang: -0.25, len: 42, w: 12, col: '#44e589' },
      { ang: 0.25, len: 42, w: 12, col: '#2ecc71' },
      { ang: 0, len: 46, w: 13, col: '#5af29b' }
    ];
    for (const lf of leaves) {
      ctx.save();
      ctx.translate(cx, 44);
      ctx.rotate(lf.ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-lf.w, -lf.len * 0.55, 0, -lf.len);
      ctx.quadraticCurveTo(lf.w, -lf.len * 0.55, 0, 0);
      ctx.fillStyle = lf.col;
      ctx.fill();
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    // Gövde (2.5D altın oval)
    drawSphere3D(ctx, cx, 74, 29, 34, '#fff176', '#ffb300', '#c76b00', 4.5);

    // Ananas çapraz baklava çizgileri
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, 74, 26, 31, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(155, 72, 0, 0.45)';
    ctx.lineWidth = 2.6;
    for (let i = -40; i <= 40; i += 14) {
      ctx.beginPath();
      ctx.moveTo(cx + i - 25, 42);
      ctx.lineTo(cx + i + 25, 108);
      ctx.moveTo(cx + i + 25, 42);
      ctx.lineTo(cx + i - 25, 108);
      ctx.stroke();
    }
    ctx.restore();
    drawSpecular(ctx, cx - 10, 60, 8, 12, -0.35, 0.45);
    ctx.restore();
  });

  // 3) ÇEKİÇ (ahşap sap + parlak 2.5D metal baş)
  packer.addSprite('item_hammer', 102, 106, (ctx, w) => {
    const cx = w / 2;
    ctx.save();
    // Sap
    drawWoodPlank(ctx, cx - 10, 34, 20, 62, '#e8a85e', '#8f4f1c', 4);
    // Metal baş
    ctx.beginPath();
    ctx.moveTo(16, 22);
    ctx.lineTo(68, 22);
    ctx.quadraticCurveTo(88, 24, 90, 44);
    ctx.quadraticCurveTo(76, 38, 66, 44);
    ctx.lineTo(16, 44);
    ctx.closePath();

    const mg = ctx.createLinearGradient(0, 18, 0, 46);
    mg.addColorStop(0, '#eef5ff');
    mg.addColorStop(0.5, '#96a8c4');
    mg.addColorStop(1, '#47556b');
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4.4;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Vurma ucu halkası
    drawRounded3D(ctx, 12, 19, 14, 28, 5, '#dce8fa', '#697a96', 4, true);
    drawSpecular(ctx, 46, 28, 14, 4, 0, 0.65);
    ctx.restore();
  });

  // 4) ÇAPA (ağır lacivert-çelik gemi çapası)
  packer.addSprite('item_anchor', 104, 112, (ctx, w) => {
    const cx = w / 2;
    ctx.save();
    // Üst halka
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(cx, 22, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd15c';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Ana dikey gövde ve yatay kol
    drawRounded3D(ctx, cx - 26, 36, 52, 14, 7, '#99b0cf', '#394b66', 4, true);
    drawRounded3D(ctx, cx - 9, 28, 18, 68, 8, '#a7bede', '#364863', 4, true);

    // Kavisli çapa kolları
    ctx.beginPath();
    ctx.arc(cx, 62, 34, 0.22, Math.PI - 0.22);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = '#667f9e';
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.strokeStyle = '#b9d1f0';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Sivri ok uçları
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + dir * 34, 68);
      ctx.rotate(dir * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(10, 6);
      ctx.lineTo(-10, 6);
      ctx.closePath();
      ctx.fillStyle = '#b9d1f0';
      ctx.fill();
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.lineWidth = 3.8;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  });

  // 5) ISPANAK KONSERVESİ (nadir güç, parlayan yeşil kutu)
  packer.addSprite('item_spinach', 98, 112, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Dış yeşil enerji halesi
    const glow = ctx.createRadialGradient(cx, h / 2, 14, cx, h / 2, 48);
    glow.addColorStop(0, 'rgba(64, 255, 118, 0.58)');
    glow.addColorStop(1, 'rgba(64, 255, 118, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Konserve gövdesi
    drawRounded3D(ctx, cx - 30, 22, 60, 74, 12, '#3ef075', '#138a3b', 4.5, true);

    // Altın etiket bandı
    drawRounded3D(ctx, cx - 28, 42, 56, 34, 4, '#ffe566', '#e09f00', 3, false);

    // Ispanak yaprağı amblemi
    ctx.fillStyle = '#18a847';
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 70);
    ctx.bezierCurveTo(cx - 18, 64, cx - 16, 46, cx, 44);
    ctx.bezierCurveTo(cx + 16, 46, cx + 18, 64, cx, 70);
    ctx.fill();
    ctx.stroke();

    // Metal üst kapak elipsi
    ctx.beginPath();
    ctx.ellipse(cx, 24, 29, 9, 0, 0, Math.PI * 2);
    const cg = ctx.createLinearGradient(cx - 29, 15, cx + 29, 33);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.5, '#b6c6d9');
    cg.addColorStop(1, '#68788f');
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4;
    ctx.stroke();

    drawSpecular(ctx, cx - 14, 52, 5, 16, 0, 0.55);
    ctx.restore();
  });

  // 6) BOMBA / BARUT FIÇISI (zararlı — kırmızı uyarı + yanan fitil)
  packer.addSprite('item_bomb', 102, 114, (ctx, w) => {
    const cx = w / 2;
    ctx.save();
    // Fitil
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, 32);
    ctx.quadraticCurveTo(cx + 14, 12, cx + 26, 16);
    ctx.stroke();
    ctx.strokeStyle = '#f2c97d';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Fitil kıvılcımı
    drawSphere3D(ctx, cx + 28, 16, 11, 11, '#ffffff', '#ffdd33', '#ff4500', 2.5);

    // Metal fitil yuvası
    drawRounded3D(ctx, cx - 12, 26, 24, 14, 5, '#7c8aa3', '#2e3545', 3.8, false);

    // Ana siyah/lacivert bomba küresi
    drawSphere3D(ctx, cx, 68, 34, 34, '#6b7591', '#262b3d', '#0f111c', 4.8);

    // Kırmızı tehlike bandı + X simgesi
    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 11, 58);
    ctx.lineTo(cx + 11, 78);
    ctx.moveTo(cx + 11, 58);
    ctx.lineTo(cx - 11, 78);
    ctx.stroke();

    drawSpecular(ctx, cx - 13, 52, 8, 5, -0.5, 0.5);
    ctx.restore();
  });

  // --- EFEKT VE PARÇACIK DOKULARI ---
  // Su üstü / zemin elips gölgesi
  packer.addSprite('fx_shadow', 96, 36, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2 - 4);
    g.addColorStop(0, 'rgba(6, 22, 46, 0.58)');
    g.addColorStop(0.7, 'rgba(6, 22, 46, 0.25)');
    g.addColorStop(1, 'rgba(6, 22, 46, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w / 2 - 4, h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Yıldız parçacığı (yakalama + kombo)
  packer.addSprite('fx_star', 48, 48, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 20 : 8.5;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 90, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  // Parlak damla / kıvılcım
  packer.addSprite('fx_drop', 32, 32, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.35, h * 0.35, 2, w / 2, h / 2, 13);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.65, '#c4f4ff');
    g.addColorStop(1, 'rgba(120, 225, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 13, 0, Math.PI * 2);
    ctx.fill();
  });

  // Su sıçraması tacı
  packer.addSprite('fx_splash', 128, 76, (ctx, w, h) => {
    const cx = w / 2;
    const g = ctx.createLinearGradient(0, 8, 0, h);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#9beeff');
    g.addColorStop(1, 'rgba(41, 182, 246, 0.1)');

    ctx.beginPath();
    ctx.moveTo(14, h - 8);
    ctx.quadraticCurveTo(22, 22, 34, 16);
    ctx.quadraticCurveTo(42, 42, 50, 38);
    ctx.quadraticCurveTo(60, 8, cx, 6);
    ctx.quadraticCurveTo(68, 8, 78, 38);
    ctx.quadraticCurveTo(86, 42, 94, 16);
    ctx.quadraticCurveTo(106, 22, w - 14, h - 8);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // Kayık etrafındaki köpük halkası
  packer.addSprite('fx_foam_ring', 240, 44, (ctx, w, h) => {
    ctx.strokeStyle = 'rgba(240, 252, 255, 0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w / 2 - 12, h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w / 2 - 26, h / 2 - 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Pipo dumanı bulutçuğu
  packer.addSprite('fx_smoke', 44, 44, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2 - 4, h / 2 - 4, 3, w / 2, h / 2, 18);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    g.addColorStop(0.65, 'rgba(225, 238, 250, 0.55)');
    g.addColorStop(1, 'rgba(225, 238, 250, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 18, 0, Math.PI * 2);
    ctx.fill();
  });

  // Ispanak modu parlayan yeşil aura
  packer.addSprite('fx_aura', 220, 220, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 24, cx, cy, 106);
    g.addColorStop(0, 'rgba(90, 255, 130, 0.65)');
    g.addColorStop(0.55, 'rgba(46, 213, 115, 0.28)');
    g.addColorStop(1, 'rgba(46, 213, 115, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 106, 0, Math.PI * 2);
    ctx.fill();
  });

  // Yumruk şok dalgası (sola doğru fırlayan parlak enerji hilali)
  packer.addSprite('fx_shockwave', 110, 148, (ctx, w, h) => {
    ctx.save();
    const g = ctx.createLinearGradient(0, h / 2, w, h / 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, '#66ff99');
    g.addColorStop(0.8, '#ffea54');
    g.addColorStop(1, 'rgba(255, 234, 84, 0)');
    ctx.beginPath();
    ctx.moveTo(w - 14, 14);
    ctx.bezierCurveTo(10, 24, 10, h - 24, w - 14, h - 14);
    ctx.bezierCurveTo(42, h - 32, 42, 32, w - 14, 14);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  });
}
