/**
 * art/palette-utils.js
 * 2.5D modern çizgi-film (cartoon 3D) çizim yardımcıları ve tek-atlas paketleyici (AtlasPacker).
 * Gradyan dolgu, ambient occlusion, rim light, specular highlight ve yumuşak dış hat üretir.
 */

export const OUTLINE_COLOR = '#1b1a2e';

/**
 * Tek bir CanvasTexture üzerinde tüm sprite'ları paketleyen basit raf (shelf) paketleyici.
 */
export class AtlasPacker {
  constructor(scene, key, width = 2048, height = 2048) {
    this.scene = scene;
    this.key = key;
    this.width = width;
    this.height = height;
    this.padding = 6;
    this.cursorX = this.padding;
    this.cursorY = this.padding;
    this.rowHeight = 0;

    if (scene.textures.exists(key)) {
      scene.textures.remove(key);
    }
    this.canvasTex = scene.textures.createCanvas(key, width, height);
    this.ctx = this.canvasTex.getContext();
    this.ctx.clearRect(0, 0, width, height);
    this.frameNames = [];
  }

  /**
   * Atlas içinde yeni bir sprite alanı ayırır ve drawFn(ctx, w, h) ile çizer.
   */
  addSprite(name, w, h, drawFn) {
    if (this.cursorX + w + this.padding > this.width) {
      this.cursorX = this.padding;
      this.cursorY += this.rowHeight + this.padding;
      this.rowHeight = 0;
    }

    if (this.cursorY + h + this.padding > this.height) {
      console.warn(`[AtlasPacker] Atlas alanı doldu: ${name}`);
      return;
    }

    const x = this.cursorX;
    const y = this.cursorY;

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(x, y, w, h);
    this.ctx.clip();
    this.ctx.translate(x, y);
    drawFn(this.ctx, w, h);
    this.ctx.restore();

    this.canvasTex.add(name, 0, x, y, w, h);
    this.frameNames.push(name);

    this.cursorX += w + this.padding;
    if (h > this.rowHeight) this.rowHeight = h;
  }

  /**
   * GPU dokusunu günceller (WebGL için zorunlu).
   */
  finish() {
    this.canvasTex.refresh();
    return this.canvasTex;
  }
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * 2.5D küresel / elipsoid parça (ışık sol-üstten, rim light, specular highlight, dış hat).
 */
export function drawSphere3D(ctx, cx, cy, rx, ry, lightCol, midCol, darkCol, lineW = 4.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);

  const grad = ctx.createRadialGradient(-rx * 0.34, -rx * 0.34, rx * 0.08, 0, 0, rx * 1.08);
  grad.addColorStop(0, lightCol);
  grad.addColorStop(0.58, midCol);
  grad.addColorStop(1, darkCol);

  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Alt-sağ yumuşak kenar ışığı (rim light)
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.arc(rx * 0.14, rx * 0.14, rx * 0.96, 0.15, Math.PI * 0.85);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = Math.max(2, rx * 0.12);
  ctx.stroke();

  // Üst-sol parlak nokta (specular)
  ctx.beginPath();
  ctx.ellipse(-rx * 0.32, -rx * 0.36, rx * 0.28, rx * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fill();
  ctx.restore();

  // Modern yumuşak dış hat
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = lineW;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

/**
 * 2.5D yuvarlatılmış dikdörtgen (buton, gövde, ahşap kutu).
 */
export function drawRounded3D(ctx, x, y, w, h, r, topCol, botCol, lineW = 4.5, glossy = true) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, botCol);

  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Üst parlaklık
  if (glossy) {
    roundRectPath(ctx, x + 4, y + 3, w - 8, h * 0.42, Math.max(4, r - 3));
    const g2 = ctx.createLinearGradient(x, y, x, y + h * 0.45);
    g2.addColorStop(0, 'rgba(255,255,255,0.44)');
    g2.addColorStop(1, 'rgba(255,255,255,0.03)');
    ctx.fillStyle = g2;
    ctx.fill();
  }
  // Alt gölge bandı (ambient occlusion)
  ctx.fillStyle = 'rgba(12, 16, 40, 0.22)';
  ctx.fillRect(x, y + h - Math.max(6, h * 0.14), w, Math.max(6, h * 0.14));
  ctx.restore();

  if (lineW > 0) {
    roundRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = OUTLINE_COLOR;
    ctx.lineWidth = lineW;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Ahşap dokulu 2.5D kalas çizimi.
 */
export function drawWoodPlank(ctx, x, y, w, h, lightCol = '#da9750', darkCol = '#8f4f1c', lineW = 3.5) {
  drawRounded3D(ctx, x, y, w, h, 6, lightCol, darkCol, lineW, false);
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 6);
  ctx.clip();
  // Ahşap damarları
  ctx.strokeStyle = 'rgba(65, 30, 8, 0.25)';
  ctx.lineWidth = 2;
  const rows = Math.max(2, Math.floor(h / 14));
  for (let i = 1; i < rows; i++) {
    const yy = y + (h / rows) * i;
    ctx.beginPath();
    ctx.moveTo(x + 6, yy);
    ctx.bezierCurveTo(x + w * 0.33, yy - 3, x + w * 0.66, yy + 3, x + w - 6, yy);
    ctx.stroke();
  }
  // Üst ışık kenarı
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 3);
  ctx.lineTo(x + w - 5, y + 3);
  ctx.stroke();
  ctx.restore();
}

/**
 * Yumuşak parıltı (specular) elipsi.
 */
export function drawSpecular(ctx, x, y, rx, ry, rot = -0.4, alpha = 0.55) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.fill();
  ctx.restore();
}
