/**
 * art/palette-utils.js
 * 2.5D modern çizgi-film (cartoon 3D) çizim yardımcıları ve tek-atlas paketleyici (AtlasPacker).
 * Gradyan dolgu, ambient occlusion, rim light, specular highlight ve yumuşak dış hat üretir.
 */

export const OUTLINE_COLOR = '#0a0a29';

/**
 * PİKSEL ART AYARLARI — bütün görseller tek yerden piksel arta çevrilir.
 * Her sprite 1/size ölçekte çizilir, renkleri sınırlı palete indirilir, kenarı
 * sertleştirilir, 1 piksellik koyu kontur eklenir ve en yakın komşu ile büyütülür.
 */
export const PIXEL = {
  size: 3,            // 1 sanat pikseli = 3 tasarım pikseli (1920x1080 -> 640x360)
  colors: 14,         // sprite başına en fazla renk
  bigColors: 24,      // büyük çevre sprite'ları için
  outline: [10, 10, 41],
  // Koyu dış kontur alan sprite aileleri
  outlined: /^(popeye_|olive_|bluto_|item_|ui_|env_ship_pier|env_lighthouse$|env_distant_ship)/,
  // Yarı saydam kalan (basamaklı alfa) yumuşak efektler
  soft: /^(fx_shadow|fx_aura|fx_smoke|fx_foam_ring|fx_shockwave|env_lighthouse_beam|env_sun)/,
  big: /^(env_|ui_logo|ui_panel)/
};

/** Median-cut ile renk paleti çıkarır ve her pikseli en yakın palet rengine oturtur. */
function quantizeColors(d, maxColors) {
  const hist = new Map();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const k = ((d[i] >> 2) << 12) | ((d[i + 1] >> 2) << 6) | (d[i + 2] >> 2);
    const e = hist.get(k);
    if (e) { e[3]++; e[0] += d[i]; e[1] += d[i + 1]; e[2] += d[i + 2]; }
    else hist.set(k, [d[i], d[i + 1], d[i + 2], 1]);
  }
  let boxes = [[...hist.values()].map((e) => [e[0] / e[3], e[1] / e[3], e[2] / e[3], e[3]])];
  if (!boxes[0].length) return;
  const range = (box) => {
    let best = 0, ch = 0;
    for (let c = 0; c < 3; c++) {
      let lo = 255, hi = 0;
      for (const p of box) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; }
      const w = (hi - lo) * (c === 1 ? 1.2 : 1);
      if (w > best) { best = w; ch = c; }
    }
    return [best, ch];
  };
  while (boxes.length < maxColors) {
    let bi = -1, bw = 0, bc = 0;
    boxes.forEach((b, i) => {
      if (b.length < 2) return;
      const [w, c] = range(b);
      if (w > bw) { bw = w; bi = i; bc = c; }
    });
    if (bi < 0 || bw < 10) break;
    const box = boxes[bi].sort((a, b) => a[bc] - b[bc]);
    const total = box.reduce((n, p) => n + p[3], 0);
    let acc = 0, cut = 1;
    for (let i = 0; i < box.length - 1; i++) {
      acc += box[i][3];
      if (acc >= total / 2) { cut = i + 1; break; }
    }
    boxes.splice(bi, 1, box.slice(0, cut), box.slice(cut));
  }
  const pal = boxes.map((b) => {
    let r = 0, g = 0, bl = 0, n = 0;
    for (const p of b) { r += p[0] * p[3]; g += p[1] * p[3]; bl += p[2] * p[3]; n += p[3]; }
    return [Math.round(r / n), Math.round(g / n), Math.round(bl / n)];
  });
  const cache = new Map();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let c = cache.get(k);
    if (!c) {
      let bd = 1e9;
      for (const p of pal) {
        const dr = p[0] - d[i], dg = p[1] - d[i + 1], db = p[2] - d[i + 2];
        const dist = dr * dr + dg * dg * 1.4 + db * db;
        if (dist < bd) { bd = dist; c = p; }
      }
      cache.set(k, c);
    }
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
}

/**
 * Küçük (1/size ölçekli) bir tuvali piksel arta çevirir: sert/basamaklı alfa,
 * sınırlı palet ve isteğe bağlı 1 piksellik dış kontur.
 */
export function pixelizeCanvas(canvas, { colors = PIXEL.colors, soft = false, outline = false } = {}) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 3; i < d.length; i += 4) {
    if (soft) d[i] = d[i] < 28 ? 0 : Math.min(255, Math.round(d[i] / 51) * 51);
    else d[i] = d[i] >= 120 ? 255 : 0;
  }
  quantizeColors(d, colors);
  if (outline) {
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    const edge = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (solid(x, y) && !(solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1))) edge.push((y * w + x) * 4);
      }
    }
    for (const i of edge) { d[i] = PIXEL.outline[0]; d[i + 1] = PIXEL.outline[1]; d[i + 2] = PIXEL.outline[2]; d[i + 3] = 255; }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** drawFn'i 1/size ölçekte çizip piksel arta çevrilmiş küçük tuvali döndürür. */
export function renderPixelArt(name, w, h, drawFn, size = PIXEL.size) {
  const cw = Math.ceil(w / size), ch = Math.ceil(h / size);
  const small = document.createElement('canvas');
  small.width = cw; small.height = ch;
  const sctx = small.getContext('2d', { willReadFrequently: true });
  sctx.scale(1 / size, 1 / size);
  drawFn(sctx, w, h);
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  return pixelizeCanvas(small, {
    colors: PIXEL.big.test(name) ? PIXEL.bigColors : PIXEL.colors,
    soft: PIXEL.soft.test(name),
    outline: PIXEL.outlined.test(name)
  });
}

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
   * opts.raw: drawFn hazır bir piksel tuvalidir (elle çizilmiş piksel haritası).
   */
  addSprite(name, w, h, drawFn, opts = {}) {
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

    // Sprite önce piksel arta çevrilir, sonra en yakın komşu ile atlasa büyütülür
    const small = opts.raw ? drawFn : renderPixelArt(name, w, h, drawFn);
    const dw = small.width * PIXEL.size, dh = small.height * PIXEL.size;
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(x, y, w, h);
    this.ctx.clip();
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(small, x + Math.round((w - dw) / 2) + (opts.dx || 0), y + Math.round((h - dh) / 2) + (opts.dy || 0), dw, dh);
    this.ctx.restore();

    this.canvasTex.add(name, 0, x, y, w, h);
    this.frameNames.push(name);

    this.cursorX += w + this.padding;
    if (h > this.rowHeight) this.rowHeight = h;
  }

  /**
   * GPU dokusunu günceller (WebGL için zorunlu).
   */
  /** Hazır piksel haritasını (satır dizgileri + palet) sprite olarak ekler. */
  addPixelMap(name, w, h, rows, palette, opts = {}) {
    const c = document.createElement('canvas');
    c.width = rows[0].length; c.height = rows.length;
    const cx = c.getContext('2d');
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const col = palette[row[x]];
        if (!col) continue;
        cx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
        cx.fillRect(x, y, 1, 1);
      }
    });
    this.addSprite(name, w, h, c, { ...opts, raw: true });
  }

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
