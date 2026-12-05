/**
 * art/ui-art.js
 * Modern 2.5D UI buton panelleri, ikonlar, can/kaçırma kayık simgeleri,
 * skor rozetleri ve 3D parlayan POPEYE WATCH logosu.
 */

import {
  OUTLINE_COLOR,
  roundRectPath,
  drawSphere3D,
  drawRounded3D,
  drawSpecular
} from './palette-utils.js';

function drawPillButton(ctx, w, h, topCol, botCol, rimCol) {
  // Alt 3D kalınlık gölgesi
  drawRounded3D(ctx, 4, 12, w - 8, h - 16, 26, rimCol, rimCol, 4.5, false);
  // Üst parlak yüz
  drawRounded3D(ctx, 4, 4, w - 8, h - 18, 26, topCol, botCol, 4.5, true);
}

function drawRoundButton(ctx, w, h, lightCol, midCol, darkCol) {
  const cx = w / 2;
  const cy = h / 2;
  // Alt 3D derinlik
  drawSphere3D(ctx, cx, cy + 6, w * 0.43, h * 0.43, darkCol, darkCol, '#0c1020', 4.5);
  // Ana yuvarlak gövde
  drawSphere3D(ctx, cx, cy - 2, w * 0.43, h * 0.43, lightCol, midCol, darkCol, 4.5);
}

export function buildUiArt(packer) {
  // 1) 3D Yuvarlatılmış Buton Arka Planları
  packer.addSprite('ui_btn_gold', 280, 96, (ctx, w, h) =>
    drawPillButton(ctx, w, h, '#ffe866', '#f59f00', '#9e5900')
  );
  packer.addSprite('ui_btn_green', 280, 96, (ctx, w, h) =>
    drawPillButton(ctx, w, h, '#5cf28c', '#18b352', '#0b662d')
  );
  packer.addSprite('ui_btn_blue', 280, 96, (ctx, w, h) =>
    drawPillButton(ctx, w, h, '#59c3ff', '#1678d9', '#0a3d7a')
  );
  packer.addSprite('ui_btn_red', 280, 96, (ctx, w, h) =>
    drawPillButton(ctx, w, h, '#ff7885', '#d92538', '#7d0e1a')
  );
  packer.addSprite('ui_btn_dark', 280, 96, (ctx, w, h) =>
    drawPillButton(ctx, w, h, '#3d5a80', '#1d3352', '#0d1a2e')
  );

  // 2) Yuvarlak Dokunmatik Butonlar (SOL/SAĞ, Duraklat, Tam Ekran, Yumruk)
  packer.addSprite('ui_round_blue', 120, 120, (ctx, w, h) =>
    drawRoundButton(ctx, w, h, '#7ad5ff', '#1e88e5', '#0b4482')
  );
  packer.addSprite('ui_round_gold', 120, 120, (ctx, w, h) =>
    drawRoundButton(ctx, w, h, '#fff08a', '#f7a600', '#9c5c00')
  );
  packer.addSprite('ui_round_green', 120, 120, (ctx, w, h) =>
    drawRoundButton(ctx, w, h, '#7dffaa', '#1ec45d', '#0b6e30')
  );
  packer.addSprite('ui_round_red', 120, 120, (ctx, w, h) =>
    drawRoundButton(ctx, w, h, '#ff8c97', '#e62e42', '#82101d')
  );

  // 3) Modern Panel & Skor Rozeti
  packer.addSprite('ui_panel', 480, 320, (ctx, w, h) => {
    // Altın dış çerçeve + lacivert derin iç dolgu
    drawRounded3D(ctx, 6, 6, w - 12, h - 12, 30, '#ffe066', '#c27a08', 5, true);
    drawRounded3D(ctx, 18, 18, w - 36, h - 36, 22, '#1d436e', '#0e2440', 4, false);
    // Köşe pirinç vidalar
    for (const [vx, vy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      drawSphere3D(ctx, vx, vy, 7, 7, '#fff3a8', '#f0b122', '#8c5a00', 2.5);
    }
  });

  packer.addSprite('ui_badge', 270, 80, (ctx, w, h) => {
    drawRounded3D(ctx, 4, 4, w - 8, h - 8, 22, '#1e426e', '#0d223d', 4.5, true);
    roundRectPath(ctx, 8, 8, w - 16, h - 16, 18);
    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // 4) Can / Kaçırma İkonları (sağlam kayık vs batan kırık kayık)
  packer.addSprite('ui_life_ok', 66, 54, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Parlak kırmızı kalp + altın parıltı
    ctx.beginPath();
    ctx.moveTo(cx, 44);
    ctx.bezierCurveTo(cx - 28, 28, cx - 28, 6, cx - 12, 8);
    ctx.bezierCurveTo(cx - 3, 9, cx, 16, cx, 18);
    ctx.bezierCurveTo(cx, 16, cx + 3, 9, cx + 12, 8);
    ctx.bezierCurveTo(cx + 28, 6, cx + 28, 28, cx, 44);
    ctx.closePath();
    const g = ctx.createRadialGradient(cx - 8, 16, 4, cx, 24, 28);
    g.addColorStop(0, '#ff9aa4');
    g.addColorStop(0.5, '#ff3b4e');
    g.addColorStop(1, '#a31020');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.8;
    ctx.stroke();
    drawSpecular(ctx, cx - 9, 17, 6, 3.5, -0.4, 0.65);
    ctx.restore();
  });

  packer.addSprite('ui_life_miss', 66, 54, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();
    // Sönük çatlak kalp
    ctx.beginPath();
    ctx.moveTo(cx, 44);
    ctx.bezierCurveTo(cx - 28, 28, cx - 28, 6, cx - 12, 8);
    ctx.bezierCurveTo(cx - 3, 9, cx, 16, cx, 18);
    ctx.bezierCurveTo(cx, 16, cx + 3, 9, cx + 12, 8);
    ctx.bezierCurveTo(cx + 28, 6, cx + 28, 28, cx, 44);
    ctx.closePath();
    ctx.fillStyle = '#3c465c';
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Kırık zikzak çizgisi
    ctx.strokeStyle = '#ff6b78';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx - 5, 25);
    ctx.lineTo(cx + 5, 32);
    ctx.lineTo(cx - 2, 41);
    ctx.stroke();
    ctx.restore();
  });

  // 5) İKONLAR (64x64)
  const addIcon = (name, drawFn) => {
    packer.addSprite(name, 64, 64, (ctx, w, h) => {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      drawFn(ctx, w / 2, h / 2);
      ctx.restore();
    });
  };

  addIcon('ico_left', (ctx, cx, cy) => {
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx + 12, cy - 20);
    ctx.lineTo(cx + 12, cy + 20);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  addIcon('ico_right', (ctx, cx, cy) => {
    ctx.beginPath();
    ctx.moveTo(cx + 18, cy);
    ctx.lineTo(cx - 12, cy - 20);
    ctx.lineTo(cx - 12, cy + 20);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  addIcon('ico_pause', (ctx, cx, cy) => {
    drawRounded3D(ctx, cx - 16, cy - 18, 12, 36, 4, '#ffffff', '#d0e2f5', 3.5, false);
    drawRounded3D(ctx, cx + 4, cy - 18, 12, 36, 4, '#ffffff', '#d0e2f5', 3.5, false);
  });

  addIcon('ico_fullscreen', (ctx, cx, cy) => {
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 9;
    const drawCorners = () => {
      const s = 17;
      const l = 10;
      ctx.beginPath();
      // sol üst
      ctx.moveTo(cx - s, cy - s + l); ctx.lineTo(cx - s, cy - s); ctx.lineTo(cx - s + l, cy - s);
      // sağ üst
      ctx.moveTo(cx + s - l, cy - s); ctx.lineTo(cx + s, cy - s); ctx.lineTo(cx + s, cy - s + l);
      // sol alt
      ctx.moveTo(cx - s, cy + s - l); ctx.lineTo(cx - s, cy + s); ctx.lineTo(cx - s + l, cy + s);
      // sağ alt
      ctx.moveTo(cx + s - l, cy + s); ctx.lineTo(cx + s, cy + s); ctx.lineTo(cx + s, cy + s - l);
      ctx.stroke();
    };
    drawCorners();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    drawCorners();
  });

  addIcon('ico_fullscreen_exit', (ctx, cx, cy) => {
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 9;
    const drawIn = () => {
      const s = 17;
      const m = 6;
      ctx.beginPath();
      ctx.moveTo(cx - s, cy - m); ctx.lineTo(cx - m, cy - m); ctx.lineTo(cx - m, cy - s);
      ctx.moveTo(cx + s, cy - m); ctx.lineTo(cx + m, cy - m); ctx.lineTo(cx + m, cy - s);
      ctx.moveTo(cx - s, cy + m); ctx.lineTo(cx - m, cy + m); ctx.lineTo(cx - m, cy + s);
      ctx.moveTo(cx + s, cy + m); ctx.lineTo(cx + m, cy + m); ctx.lineTo(cx + m, cy + s);
      ctx.stroke();
    };
    drawIn();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    drawIn();
  });

  addIcon('ico_settings', (ctx, cx, cy) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    const teeth = 8;
    for (let i = 0; i < teeth * 2; i++) {
      const r = i % 2 === 0 ? 22 : 15;
      const a = (Math.PI / teeth) * i;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1b3d66';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  addIcon('ico_punch', (ctx, cx, cy) => {
    // Güçlü yumruk simgesi
    drawSphere3D(ctx, cx, cy + 2, 20, 18, '#ffe6a3', '#ffb703', '#c96f00', 4);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = 3;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - 12);
      ctx.lineTo(cx + dx, cy + 2);
      ctx.stroke();
    }
  });

  // 6) 3D PARLAYAN POPEYE WATCH LOGOSU
  packer.addSprite('ui_logo', 760, 210, (ctx, w, h) => {
    const cx = w / 2;
    ctx.save();

    // Arka denizci şeridi / pankart
    drawRounded3D(ctx, 42, 34, w - 84, 146, 44, '#1c4478', '#0a1e3b', 6, true);
    roundRectPath(ctx, 52, 44, w - 104, 126, 36);
    ctx.strokeStyle = '#ffd447';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Sol ve sağ küçük çapalar
    for (const ax of [104, w - 104]) {
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ax, 76);
      ctx.lineTo(ax, 130);
      ctx.moveTo(ax - 14, 92);
      ctx.lineTo(ax + 14, 92);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ax, 114, 18, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }

    // 3D kalın gölgeli harfler
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 76px "Trebuchet MS", "Arial Black", sans-serif';

    // Derin 3D ekstrüzyon
    for (let d = 8; d >= 1; d--) {
      ctx.fillStyle = d > 4 ? '#14172b' : '#9c4308';
      ctx.fillText('POPEYE WATCH', cx, 98 + d);
    }
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#14172b';
    ctx.strokeText('POPEYE WATCH', cx, 98);

    const tg = ctx.createLinearGradient(0, 56, 0, 134);
    tg.addColorStop(0, '#fffbd6');
    tg.addColorStop(0.42, '#ffd633');
    tg.addColorStop(0.85, '#ff8c1a');
    tg.addColorStop(1, '#d9480f');
    ctx.fillStyle = tg;
    ctx.fillText('POPEYE WATCH', cx, 98);

    // Alt başlık şeridi
    ctx.font = '800 24px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#9be8ff';
    ctx.fillText('HARBOR CATCH EDITION', cx, 152);
    ctx.restore();
  });
}
