/**
 * art/characters.js
 * Popeye (1929 klasik + modern 2.5D), Olive Oyl, Bluto ve kayığın cutout rig parçaları.
 * Tüm karakter parçaları ortalanmış, sağa bakan ve dik duracak şekilde çizilir.
 */

import {
  OUTLINE_COLOR,
  roundRectPath,
  drawSphere3D,
  drawRounded3D,
  drawWoodPlank,
  drawSpecular
} from './palette-utils.js';
import { POPEYE_HEADS, POPEYE_HEAD_PALETTE } from './popeye-head.js';

function drawPopeyeFaceBase(ctx, cx, cy, mood = 'idle') {
  // Boyun / çene tabanı (Popeye'ın ikonik büyük yuvarlak çenesi, sağa bakan profil)
  const skinLight = '#ffd9b3';
  const skinMid = '#f4b382';
  const skinDark = '#cc7d4d';

  // Kulak (sol tarafta, karakter sağa bakıyor)
  drawSphere3D(ctx, cx - 32, cy + 4, 10, 12, skinLight, skinMid, skinDark, 4);

  // Kafa ana hacim
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 22);
  ctx.bezierCurveTo(cx - 28, cy - 42, cx + 24, cy - 42, cx + 28, cy - 16);
  // Büyük öne çıkan çene (sağa doğru)
  ctx.bezierCurveTo(cx + 42, cy - 2, cx + 44, cy + 30, cx + 22, cy + 38);
  ctx.bezierCurveTo(cx + 2, cy + 44, cx - 28, cy + 32, cx - 28, cy + 8);
  ctx.closePath();

  const grad = ctx.createRadialGradient(cx - 8, cy - 14, 6, cx + 4, cy + 6, 52);
  grad.addColorStop(0, skinLight);
  grad.addColorStop(0.62, skinMid);
  grad.addColorStop(1, skinDark);
  ctx.fillStyle = grad;
  ctx.fill();

  // Çene ayrımı + yanak ışığı
  ctx.strokeStyle = 'rgba(145, 70, 35, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx + 18, cy + 25, 11, 0.1, Math.PI * 0.85);
  ctx.stroke();

  drawSpecular(ctx, cx - 6, cy - 14, 11, 6, -0.3, 0.35);

  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 4.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // Büyük yuvarlak burun (sağa bakan)
  drawSphere3D(ctx, cx + 26, cy - 2, 13, 10, '#ffe2c2', '#f7b27d', '#c97546', 4);

  // Gözler (Popeye'ın sol gözü kısık/kapalı, sağ gözü açık ve canlı)
  ctx.save();
  // Arka/sağ göz (açık)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx + 15, cy - 14, 7.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#14172b';
  ctx.beginPath();
  ctx.arc(cx + 17, cy - 14, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + 18.2, cy - 15.8, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Ön göz (klasik kısık çizgi)
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'sad') {
    ctx.moveTo(cx - 10, cy - 16);
    ctx.lineTo(cx + 2, cy - 12);
  } else {
    ctx.moveTo(cx - 11, cy - 14);
    ctx.quadraticCurveTo(cx - 4, cy - 18, cx + 2, cy - 13);
  }
  ctx.stroke();

  // Kaş
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  if (mood === 'power') {
    ctx.moveTo(cx - 12, cy - 24);
    ctx.lineTo(cx + 22, cy - 20);
  } else if (mood === 'sad') {
    ctx.moveTo(cx - 12, cy - 20);
    ctx.lineTo(cx + 2, cy - 26);
  } else {
    ctx.moveTo(cx - 10, cy - 24);
    ctx.quadraticCurveTo(cx + 6, cy - 28, cx + 20, cy - 24);
  }
  ctx.stroke();

  // Ağız
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  if (mood === 'sad') {
    ctx.moveTo(cx + 2, cy + 18);
    ctx.quadraticCurveTo(cx + 14, cy + 10, cx + 26, cy + 18);
  } else if (mood === 'power') {
    ctx.fillStyle = '#ffffff';
    ctx.moveTo(cx + 2, cy + 10);
    ctx.quadraticCurveTo(cx + 18, cy + 12, cx + 30, cy + 6);
    ctx.quadraticCurveTo(cx + 24, cy + 24, cx + 4, cy + 20);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.moveTo(cx + 3, cy + 12);
    ctx.quadraticCurveTo(cx + 18, cy + 20, cx + 30, cy + 11);
  }
  ctx.stroke();
  ctx.restore();

  // Klasik 1929 beyaz denizci şapkası
  ctx.save();
  // Şapka gölgesi
  ctx.fillStyle = 'rgba(20, 20, 45, 0.18)';
  ctx.beginPath();
  ctx.ellipse(cx - 1, cy - 28, 34, 8, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Şapka üst kubbesi
  ctx.translate(cx - 2, cy - 35);
  ctx.rotate(-0.08);
  const capGrad = ctx.createLinearGradient(0, -24, 0, 12);
  capGrad.addColorStop(0, '#ffffff');
  capGrad.addColorStop(0.7, '#e2eef8');
  capGrad.addColorStop(1, '#adc5db');

  ctx.beginPath();
  ctx.moveTo(-30, 8);
  ctx.bezierCurveTo(-34, -18, 34, -22, 34, 6);
  ctx.closePath();
  ctx.fillStyle = capGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Şapka bandı (lacivert)
  drawRounded3D(ctx, -33, 2, 66, 13, 6, '#234a7a', '#102442', 4, false);

  // Şapka siperliği (sağa doğru)
  ctx.beginPath();
  ctx.moveTo(12, 8);
  ctx.quadraticCurveTo(38, 6, 44, 14);
  ctx.quadraticCurveTo(26, 20, 8, 15);
  ctx.closePath();
  ctx.fillStyle = '#15294a';
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 3.8;
  ctx.stroke();
  drawSpecular(ctx, -8, -8, 14, 5, -0.1, 0.55);
  ctx.restore();
}

export function buildCharacterArt(packer) {
  // --- POPEYE ---
  // Kafa: elle çizilmiş piksel haritası (boyun ekseni sprite ortasında)
  const headOpts = { dx: 9, dy: 6 };
  packer.addPixelMap('popeye_head', 150, 132, POPEYE_HEADS.idle, POPEYE_HEAD_PALETTE, headOpts);
  packer.addPixelMap('popeye_head_sad', 150, 132, POPEYE_HEADS.sad, POPEYE_HEAD_PALETTE, headOpts);
  packer.addPixelMap('popeye_head_power', 150, 132, POPEYE_HEADS.power, POPEYE_HEAD_PALETTE, headOpts);

  // Pipo (sağa doğru uzanan mısır koçanı pipo)
  packer.addSprite('popeye_pipe', 66, 44, (ctx) => {
    ctx.save();
    // Sap
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, 22);
    ctx.quadraticCurveTo(28, 26, 44, 24);
    ctx.stroke();
    ctx.strokeStyle = '#d49a4a';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Pipo haznesi
    drawRounded3D(ctx, 38, 8, 20, 26, 7, '#f7d176', '#b87424', 3.8, true);
    // Köz
    ctx.fillStyle = '#ff6b2b';
    ctx.beginPath();
    ctx.ellipse(48, 10, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Popeye gövde (1929 klasik lacivert denizci gömleği + kırmızı yaka + sarı düğmeler)
  packer.addSprite('popeye_torso', 112, 114, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Gövde formu
    ctx.beginPath();
    ctx.moveTo(cx - 34, 18);
    ctx.lineTo(cx + 34, 18);
    ctx.quadraticCurveTo(cx + 42, 62, cx + 30, 100);
    ctx.lineTo(cx - 30, 100);
    ctx.quadraticCurveTo(cx - 42, 62, cx - 34, 18);
    ctx.closePath();

    const g = ctx.createLinearGradient(cx - 34, 16, cx + 34, 100);
    g.addColorStop(0, '#2a4d7c');
    g.addColorStop(0.55, '#193257');
    g.addColorStop(1, '#0e1d36');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Kırmızı denizci yakası + fular
    ctx.beginPath();
    ctx.moveTo(cx - 28, 16);
    ctx.lineTo(cx + 28, 16);
    ctx.lineTo(cx + 12, 48);
    ctx.lineTo(cx - 6, 48);
    ctx.closePath();
    const rg = ctx.createLinearGradient(cx, 16, cx, 48);
    rg.addColorStop(0, '#ff5964');
    rg.addColorStop(1, '#b81d2c');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Sarı düğmeler (sağa bakan göğüs hizasında)
    for (const dy of [58, 76, 90]) {
      drawSphere3D(ctx, cx + 12, dy, 5.5, 5.5, '#fff3a1', '#ffca28', '#c78300', 2.6);
    }

    // Kenar parlaklığı
    drawSpecular(ctx, cx - 18, 52, 7, 22, 0.08, 0.16);
    ctx.restore();
  });

  // Popeye bacaklar (kayık içinde kısa duruş)
  packer.addSprite('popeye_legs', 96, 62, (ctx, w) => {
    const cx = w / 2;
    drawRounded3D(ctx, cx - 28, 6, 24, 34, 8, '#3668a8', '#1c3e6b', 4, false);
    drawRounded3D(ctx, cx + 4, 6, 24, 34, 8, '#3668a8', '#1c3e6b', 4, false);
    // Botlar (sağa bakan)
    drawRounded3D(ctx, cx - 30, 34, 34, 20, 9, '#444658', '#181924', 4, true);
    drawRounded3D(ctx, cx + 2, 34, 36, 20, 9, '#444658', '#181924', 4, true);
  });

  // Popeye ikonik kocaman ön kollu kol + çapa dövmesi (sağa uzanır)
  const drawPopeyeArm = (ctx, isFlex) => {
    ctx.save();
    // Lacivert kol yeni
    drawRounded3D(ctx, 8, 22, 36, 28, 12, '#2a4d7c', '#122645', 4, true);

    // Dev ön kol (sağa doğru şişen)
    const rx = isFlex ? 42 : 31;
    const ry = isFlex ? 30 : 21;
    const cx = isFlex ? 74 : 68;
    const cy = 36;

    if (isFlex) {
      // Yeşil ıspanak parıltısı
      const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, 52);
      aura.addColorStop(0, 'rgba(84, 255, 130, 0.6)');
      aura.addColorStop(1, 'rgba(84, 255, 130, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSphere3D(ctx, cx, cy, rx, ry, '#ffe0be', '#f2ae78', '#c47444', 4.5);

    // Çapa dövmesi (ön kolun ortasında)
    ctx.save();
    ctx.translate(cx - 2, cy + 2);
    ctx.strokeStyle = '#163d70';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10);
    ctx.moveTo(-7, -4);
    ctx.lineTo(7, -4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 4, 8, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.restore();

    // Yumruk (sağ uçta)
    drawSphere3D(ctx, cx + rx - 4, cy + 2, isFlex ? 19 : 15, isFlex ? 18 : 14, '#ffe2c2', '#f2ad78', '#bd6f42', 4.2);
    ctx.restore();
  };

  packer.addSprite('popeye_arm_front', 132, 74, (ctx) => drawPopeyeArm(ctx, false));
  packer.addSprite('popeye_arm_flex', 148, 86, (ctx) => drawPopeyeArm(ctx, true));

  // Popeye'ın küçük 2.5D ahşap kayığı
  packer.addSprite('popeye_boat', 236, 98, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Kayık iç boşluğu (koyu ahşap)
    ctx.beginPath();
    ctx.moveTo(20, 34);
    ctx.quadraticCurveTo(cx, 20, w - 18, 30);
    ctx.lineTo(w - 30, 56);
    ctx.lineTo(30, 56);
    ctx.closePath();
    ctx.fillStyle = '#572c0e';
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Oturak tahtası
    drawWoodPlank(ctx, 52, 34, w - 104, 14, '#d9934c', '#8c4d19', 3);

    // Kayık dış gövdesi (kavisli 2.5D tekne)
    ctx.beginPath();
    ctx.moveTo(14, 34);
    ctx.quadraticCurveTo(cx, 44, w - 12, 28); // üst küpeşte (sağ burun hafif yukarı)
    ctx.bezierCurveTo(w - 22, 68, w - 50, 88, cx + 10, 90);
    ctx.lineTo(cx - 48, 90);
    ctx.bezierCurveTo(44, 88, 22, 68, 14, 34);
    ctx.closePath();

    const hullGrad = ctx.createLinearGradient(0, 28, 0, 92);
    hullGrad.addColorStop(0, '#e39e52');
    hullGrad.addColorStop(0.5, '#b66927');
    hullGrad.addColorStop(1, '#6f3812');
    ctx.fillStyle = hullGrad;
    ctx.fill();

    // Ahşap kaburga çizgileri + kırmızı/beyaz denizci şeridi
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#ff4d5a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(10, 48);
    ctx.quadraticCurveTo(cx, 58, w - 10, 44);
    ctx.stroke();

    ctx.strokeStyle = '#fff5db';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(10, 54);
    ctx.quadraticCurveTo(cx, 64, w - 10, 50);
    ctx.stroke();

    // Alt gölge (suya yakın AO)
    ctx.fillStyle = 'rgba(10, 25, 48, 0.35)';
    ctx.fillRect(0, 74, w, 24);
    ctx.restore();

    // Dış hat
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Küpeşte parlak kenar
    ctx.strokeStyle = '#ffd79a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(22, 36);
    ctx.quadraticCurveTo(cx, 46, w - 20, 31);
    ctx.stroke();

    // Sağ burunda sarı pirinç halka
    drawSphere3D(ctx, w - 26, 46, 7, 7, '#fff3a1', '#f5b822', '#a86900', 2.8);
    ctx.restore();
  });

  // --- OLIVE OYL (İnce uzun, siyah topuzlu, kırmızı bluzlu, sağa bakan) ---
  const drawOliveHead = (ctx, w, h, scared = false) => {
    const cx = w / 2;
    const cy = h / 2 + 8;

    // Siyah topuz (arka/sol)
    drawSphere3D(ctx, cx - 26, cy - 10, 15, 14, '#4c4e66', '#1f2030', '#0c0d16', 4);
    // Saç kütlesi
    drawSphere3D(ctx, cx - 6, cy - 14, 21, 18, '#46485e', '#1c1d2b', '#0b0c14', 4);

    // Yüz (ince oval, sağa bakan)
    drawSphere3D(ctx, cx + 4, cy + 2, 18, 22, '#ffe5cc', '#f7be90', '#cc8657', 4);
    // Burun
    drawSphere3D(ctx, cx + 22, cy + 1, 7, 5, '#ffe8d2', '#f7be90', '#c88052', 3.2);

    // Göz
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx + 12, cy - 6, 5.5, scared ? 7.5 : 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.fillStyle = '#15182b';
    ctx.beginPath();
    ctx.arc(cx + 13.5, cy - 6, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Kirpik
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy - 12);
    ctx.lineTo(cx + 6, cy - 16);
    ctx.stroke();

    // Ağız
    ctx.beginPath();
    if (scared) {
      ctx.fillStyle = '#8c1d30';
      ctx.ellipse(cx + 13, cy + 12, 5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#d62839';
      ctx.lineWidth = 3.5;
      ctx.moveTo(cx + 6, cy + 11);
      ctx.quadraticCurveTo(cx + 14, cy + 17, cx + 20, cy + 10);
      ctx.stroke();
    }
  };

  packer.addSprite('olive_head', 100, 96, (ctx, w, h) => drawOliveHead(ctx, w, h, false));
  packer.addSprite('olive_head_scared', 100, 96, (ctx, w, h) => drawOliveHead(ctx, w, h, true));

  packer.addSprite('olive_torso', 88, 134, (ctx, w) => {
    const cx = w / 2;
    // Kırmızı bluz
    drawRounded3D(ctx, cx - 20, 10, 40, 56, 14, '#ff5964', '#b81928', 4, true);
    // Beyaz yaka
    drawRounded3D(ctx, cx - 16, 6, 32, 14, 6, '#ffffff', '#d8e4f0', 3, false);
    // Sarı kemer
    drawRounded3D(ctx, cx - 22, 60, 44, 12, 5, '#ffe066', '#d48b00', 3, false);
    // Uzun siyah etek
    ctx.beginPath();
    ctx.moveTo(cx - 20, 70);
    ctx.lineTo(cx + 20, 70);
    ctx.lineTo(cx + 28, 124);
    ctx.lineTo(cx - 26, 124);
    ctx.closePath();
    const eg = ctx.createLinearGradient(cx - 26, 70, cx + 28, 124);
    eg.addColorStop(0, '#3a3d52');
    eg.addColorStop(1, '#141521');
    ctx.fillStyle = eg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  packer.addSprite('olive_arm', 84, 34, (ctx) => {
    drawRounded3D(ctx, 8, 8, 50, 16, 8, '#ff5964', '#b81928', 3.5, true);
    drawSphere3D(ctx, 64, 16, 10, 9, '#ffe5cc', '#f5b889', '#c88052', 3.5);
  });

  // --- BLUTO (İri, siyah sakallı, kocaman kollu, denizci kıyafetli, sağa bakan) ---
  const drawBlutoHead = (ctx, w, h, mood = 'idle') => {
    const cx = w / 2;
    const cy = h / 2 + 12;

    const skinLight = mood === 'angry' ? '#ffb2a3' : '#ffd0ab';
    const skinMid = mood === 'angry' ? '#f06a5b' : '#e69f72';
    const skinDark = mood === 'angry' ? '#a82c25' : '#ad653d';

    // İri kafa
    drawSphere3D(ctx, cx, cy - 6, 34, 34, skinLight, skinMid, skinDark, 4.8);

    // Gür siyah sakal (alt yarıyı kaplar)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 4);
    ctx.bezierCurveTo(cx - 34, cy + 36, cx + 38, cy + 44, cx + 38, cy + 4);
    ctx.quadraticCurveTo(cx + 22, cy - 4, cx + 4, cy + 4);
    ctx.quadraticCurveTo(cx - 14, cy + 2, cx - 32, cy - 4);
    ctx.closePath();
    const bg = ctx.createLinearGradient(cx, cy - 6, cx, cy + 38);
    bg.addColorStop(0, '#383b4f');
    bg.addColorStop(0.5, '#191b28');
    bg.addColorStop(1, '#0b0c14');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.restore();

    // Burun
    drawSphere3D(ctx, cx + 24, cy - 4, 11, 9, skinLight, skinMid, skinDark, 3.8);

    // Gözler + çatık kaş
    if (mood === 'stunned') {
      // Sersemlemiş spiral/X gözler
      ctx.strokeStyle = OUTLINE_COLOR;
      ctx.lineWidth = 4;
      for (const gx of [cx + 2, cx + 20]) {
        ctx.beginPath();
        ctx.moveTo(gx - 6, cy - 22);
        ctx.lineTo(gx + 6, cy - 10);
        ctx.moveTo(gx + 6, cy - 22);
        ctx.lineTo(gx - 6, cy - 10);
        ctx.stroke();
      }
    } else {
      for (const gx of [cx + 2, cx + 20]) {
        ctx.fillStyle = mood === 'angry' ? '#ffe082' : '#ffffff';
        ctx.beginPath();
        ctx.ellipse(gx, cy - 16, 6.5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = OUTLINE_COLOR;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#141522';
        ctx.beginPath();
        ctx.arc(gx + 2, cy - 16, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Kalın çatık siyah kaşlar
      ctx.strokeStyle = '#11121c';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 27);
      ctx.lineTo(cx + 12, cy - 21);
      ctx.lineTo(cx + 28, cy - 26);
      ctx.stroke();
    }

    // Ağız (sakal içinde)
    ctx.fillStyle = mood === 'angry' ? '#ffffff' : '#85182a';
    ctx.beginPath();
    ctx.ellipse(cx + 14, cy + 12, 12, mood === 'angry' ? 7 : 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Koyu denizci kaptan şapkası
    drawRounded3D(ctx, cx - 34, cy - 52, 68, 22, 10, '#3a4b6b', '#192236', 4.2, true);
    drawRounded3D(ctx, cx - 36, cy - 34, 78, 11, 5, '#1b2030', '#0d1018', 3.5, false);
    drawSphere3D(ctx, cx + 6, cy - 42, 6, 6, '#fff099', '#f5b822', '#a86900', 2.4);
  };

  packer.addSprite('bluto_head', 148, 146, (ctx, w, h) => drawBlutoHead(ctx, w, h, 'idle'));
  packer.addSprite('bluto_head_angry', 148, 146, (ctx, w, h) => drawBlutoHead(ctx, w, h, 'angry'));
  packer.addSprite('bluto_head_stunned', 148, 146, (ctx, w, h) => drawBlutoHead(ctx, w, h, 'stunned'));

  packer.addSprite('bluto_torso', 156, 152, (ctx, w) => {
    const cx = w / 2;
    // İri gövde (koyu lacivert/siyah çizgili denizci kazağı)
    drawRounded3D(ctx, cx - 58, 12, 116, 118, 36, '#394661', '#1a2133', 5, true);
    // Koyu kırmızı kemer + pirinç toka
    drawRounded3D(ctx, cx - 54, 106, 108, 22, 8, '#a62639', '#61101d', 4, false);
    drawRounded3D(ctx, cx + 6, 103, 24, 28, 5, '#ffe066', '#b87600', 3.5, true);
    // Yakada beyaz atlet V'si
    ctx.fillStyle = '#edf4fc';
    ctx.beginPath();
    ctx.moveTo(cx - 14, 14);
    ctx.lineTo(cx + 20, 14);
    ctx.lineTo(cx + 6, 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  });

  packer.addSprite('bluto_arm', 142, 74, (ctx) => {
    drawRounded3D(ctx, 8, 16, 52, 40, 18, '#394661', '#1a2133', 4.5, true);
    drawSphere3D(ctx, 82, 37, 32, 24, '#ffd0ab', '#e69f72', '#a8613a', 4.5);
    drawSphere3D(ctx, 118, 38, 18, 18, '#ffd4b3', '#e69f72', '#a8613a', 4.5);
  });

  packer.addSprite('bluto_hammer', 150, 116, (ctx) => {
    // Uzun ahşap sap (sağa doğru)
    drawWoodPlank(ctx, 10, 48, 100, 20, '#e39e52', '#8f4f1c', 4);
    // Dev demir tokmak başı
    drawRounded3D(ctx, 90, 14, 48, 88, 14, '#8d9cb5', '#3d485c', 4.8, true);
    // Metal perçinler
    drawSphere3D(ctx, 114, 30, 5, 5, '#e8f1ff', '#9aa9c4', '#4d5970', 2.2);
    drawSphere3D(ctx, 114, 86, 5, 5, '#e8f1ff', '#9aa9c4', '#4d5970', 2.2);
  });
}
