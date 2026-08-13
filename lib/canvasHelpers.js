// Low-level canvas drawing helpers shared by both formats.

/** Draws `img` into the rect (dx,dy,dw,dh) using cover-fit, with user pan/zoom.
 *  offsetX/offsetY are in [-1, 1] (fraction of available drag room).
 *  zoom >= 1 (1 = tightest cover fit). */
export function drawPhotoCover(ctx, img, dx, dy, dw, dh, { offsetX = 0, offsetY = 0, zoom = 1 } = {}) {
  const iw = img.width, ih = img.height;
  const targetRatio = dw / dh;
  const srcRatio = iw / ih;

  let sw, sh;
  if (srcRatio > targetRatio) {
    sh = ih / zoom;
    sw = sh * targetRatio;
  } else {
    sw = iw / zoom;
    sh = sw / targetRatio;
  }

  const maxOffX = (iw - sw) / 2;
  const maxOffY = (ih - sh) / 2;
  const sx = (iw - sw) / 2 + offsetX * maxOffX;
  const sy = (ih - sh) / 2 + offsetY * maxOffY;

  ctx.save();
  roundRectPath(ctx, dx, dy, dw, dh, 0);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radii = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
  ctx.beginPath();
  ctx.moveTo(x + radii.tl, y);
  ctx.lineTo(x + w - radii.tr, y);
  ctx.arcTo(x + w, y, x + w, y + radii.tr, radii.tr);
  ctx.lineTo(x + w, y + h - radii.br);
  ctx.arcTo(x + w, y + h, x + w - radii.br, y + h, radii.br);
  ctx.lineTo(x + radii.bl, y + h);
  ctx.arcTo(x, y + h, x, y + h - radii.bl, radii.bl);
  ctx.lineTo(x, y + radii.tl);
  ctx.arcTo(x, y, x + radii.tl, y, radii.tl);
  ctx.closePath();
}

export function roundRect(ctx, x, y, w, h, r, fillStyle) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
}

/** Draws text curved along a circular arc, centered on `centerAngle` (radians, 0 = right, PI/2 = down). */
export function drawArcText(ctx, text, cx, cy, radius, centerAngle, { font, color, letterSpacing = 0.045, direction = 1 } = {}) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const angles = [...text].map(ch => ctx.measureText(ch).width / radius + letterSpacing);
  const total = angles.reduce((a, b) => a + b, 0);
  let angle = centerAngle - (direction * total) / 2;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const chAngle = angles[i];
    angle += (direction * chAngle) / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + (direction > 0 ? Math.PI / 2 : -Math.PI / 2));
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    angle += (direction * chAngle) / 2;
  }
  ctx.restore();
}

/** A simple layered palm-frond silhouette, drawn with its base at (x, baseY). */
export function drawPalm(ctx, x, baseY, scale = 1, color = '#16261C', flip = 1) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale * flip, scale);
  ctx.fillStyle = color;

  // trunk
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.quadraticCurveTo(6, -40, 2, -90);
  ctx.lineTo(10, -92);
  ctx.quadraticCurveTo(14, -42, 6, 2);
  ctx.closePath();
  ctx.fill();

  // fronds
  const fronds = [
    [-1.4, -0.05], [-1.0, -0.55], [-0.4, -0.95], [0.2, -1.0], [0.9, -0.7], [1.4, -0.15],
  ];
  fronds.forEach(([dx, dy]) => {
    ctx.save();
    ctx.translate(6, -92);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dx * 60, dy * 60 - 10, dx * 100, dy * 90);
    ctx.quadraticCurveTo(dx * 70, dy * 55, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

/** A minimal sun glyph: a filled circle with a few short rays. */
export function drawSun(ctx, x, y, r, color = '#FFB84D', rays = true) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (rays) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, r * 0.16);
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r1 = r * 1.5, r2 = r * 1.95;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
      ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Subtle film-grain noise, cached as a small tile pattern for performance. */
let grainPatternCache = null;
export function drawGrain(ctx, w, h, alpha = 0.05) {
  if (typeof document === 'undefined') return; // no-op outside the browser (e.g. server-side test renders)
  if (!grainPatternCache) {
    const tile = document.createElement('canvas');
    tile.width = 128; tile.height = 128;
    const tctx = tile.getContext('2d');
    const id = tctx.createImageData(128, 128);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = Math.random() * 255;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = 255;
    }
    tctx.putImageData(id, 0, 0);
    grainPatternCache = tile;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'overlay';
  const pattern = ctx.createPattern(grainPatternCache, 'repeat');
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, align = 'left') {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const prevAlign = ctx.textAlign;
  ctx.textAlign = align;
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  ctx.textAlign = prevAlign;
  return lines.length;
}
