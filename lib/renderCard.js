import { drawPhotoCover, drawPalm, drawSun, drawGrain, roundRect, roundRectPath } from './canvasHelpers.js';
import { COLORS, EVENT, pickBuilderTitle } from './tokens.js';

export const CARD_W = 1080;
export const CARD_H = 1440;

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function drawBarcode(ctx, x, y, w, h, seed, color) {
  let h32 = hashStr(seed + 'barcode');
  const bars = 46;
  let cx = x;
  const barW = w / bars;
  for (let i = 0; i < bars; i++) {
    h32 = (h32 * 1103515245 + 12345) >>> 0;
    const thick = (h32 % 100) / 100 > 0.55;
    if (thick) {
      ctx.fillStyle = color;
      ctx.fillRect(cx, y, barW * 0.6, h);
    }
    cx += barW;
  }
}

/**
 * Format B — Builder ID Card.
 * A vertical event-badge layout: photo + name + stack/role + a generated
 * "builder class" title, framed in the golden-hour identity with a
 * barcode/serial footer like a real hackathon credential.
 *
 * Layout uses fixed pixel offsets (at the canonical 1080x1440 size) rather
 * than compounding relative offsets, so sections can't drift into each
 * other as text lengths vary.
 */
export function renderCard(ctx, { img, offsetX = 0, offsetY = 0, zoom = 1, name = '', stack = '', builderTitle }) {
  const W = CARD_W, H = CARD_H;
  const seed = `${name}|${stack}`;
  const title = builderTitle || pickBuilderTitle(seed);
  const serial = String(1000 + (hashStr(seed) % 9000));

  ctx.clearRect(0, 0, W, H);

  // 1. Base background.
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, 0, W, H);

  // 2. Golden-hour sky wash across the top.
  const skyH = H * 0.36;
  const sky = ctx.createLinearGradient(0, 0, 0, skyH);
  sky.addColorStop(0, COLORS.dusk);
  sky.addColorStop(0.55, COLORS.coral);
  sky.addColorStop(1, COLORS.ink);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, skyH);

  // Sun tucked in the top-right corner, clear of the wordmark below it.
  drawSun(ctx, W * 0.87, H * 0.045, W * 0.038, COLORS.gold, true);

  // 3. Palm skyline silhouette along the horizon, left side only (clear of the sun).
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W * 0.55, skyH);
  ctx.clip();
  drawPalm(ctx, W * 0.06, skyH - 4, 0.85, COLORS.palmDark, 1);
  drawPalm(ctx, W * 0.20, skyH - 2, 0.5, COLORS.palmDark, -1);
  ctx.restore();

  // 4. Header row.
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.sand;
  ctx.font = `600 ${Math.round(W * 0.024)}px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(EVENT.studio, W * 0.07, 64);
  ctx.textAlign = 'right';
  ctx.fillText(EVENT.place, W * 0.62, 64);

  // 5. Wordmark — sized and left-of-center so it never reaches the sun.
  ctx.textAlign = 'center';
  const wordmarkCx = W * 0.44;
  ctx.fillStyle = COLORS.sand;
  ctx.font = `900 ${Math.round(W * 0.076)}px Archivo Black, Arial, sans-serif`;
  ctx.fillText('HH GOA', wordmarkCx, 196);
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('2026', wordmarkCx, 282);

  ctx.font = `600 ${Math.round(W * 0.022)}px 'JetBrains Mono', monospace`;
  ctx.fillStyle = 'rgba(242,232,213,0.85)';
  ctx.fillText(EVENT.dates, wordmarkCx, 324);

  // 6. Photo, in a rounded card with a gradient border ring.
  const photoW = 540, photoH = 540;
  const photoX = (W - photoW) / 2, photoY = 410;
  const borderPad = W * 0.018;

  const ringGrad = ctx.createLinearGradient(photoX, photoY, photoX + photoW, photoY + photoH);
  ringGrad.addColorStop(0, COLORS.gold);
  ringGrad.addColorStop(1, COLORS.coral);
  roundRect(ctx, photoX - borderPad, photoY - borderPad, photoW + borderPad * 2, photoH + borderPad * 2, W * 0.045, ringGrad);

  ctx.save();
  roundRectPath(ctx, photoX, photoY, photoW, photoH, W * 0.032);
  ctx.clip();
  drawPhotoCover(ctx, img, photoX, photoY, photoW, photoH, { offsetX, offsetY, zoom });
  ctx.restore();

  const photoBottom = photoY + photoH; // 950

  // 7. Name.
  const nameY = photoBottom + 108; // 1058
  ctx.font = `900 ${Math.round(W * 0.058)}px Archivo Black, Arial, sans-serif`;
  ctx.fillStyle = COLORS.sand;
  ctx.textAlign = 'center';
  const displayName = (name || 'YOUR NAME HERE').toUpperCase();
  ctx.fillText(displayName.length > 22 ? displayName.slice(0, 22) + '…' : displayName, W / 2, nameY);

  // 8. Stack/role pill.
  const roleText = `$ role: ${stack || 'builder'}`;
  ctx.font = `600 ${Math.round(W * 0.028)}px 'JetBrains Mono', monospace`;
  const roleW = Math.min(ctx.measureText(roleText).width + W * 0.08, W * 0.86);
  const roleY = nameY + 38; // pill top
  const roleH = 60;
  roundRect(ctx, (W - roleW) / 2, roleY, roleW, roleH, roleH / 2, 'rgba(255,184,77,0.12)');
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  roundRectPath(ctx, (W - roleW) / 2, roleY, roleW, roleH, roleH / 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(roleText, W / 2, roleY + roleH * 0.66);

  // 9. Builder class badge.
  const classText = `BUILDER CLASS · ${title.toUpperCase()}`;
  ctx.font = `700 ${Math.round(W * 0.0225)}px 'JetBrains Mono', monospace`;
  const classW = Math.min(ctx.measureText(classText).width + W * 0.07, W * 0.92);
  const classY = roleY + roleH + 34; // pill top
  const classH = 52;
  roundRect(ctx, (W - classW) / 2, classY, classW, classH, classH / 2, COLORS.coral);
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(classText, W / 2, classY + classH * 0.68);

  // 10. Perforated tear line — fixed distance below the class badge.
  const tearY = classY + classH + 46; // ~1290
  ctx.save();
  ctx.strokeStyle = 'rgba(242,232,213,0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(W * 0.06, tearY);
  ctx.lineTo(W * 0.94, tearY);
  ctx.stroke();
  ctx.restore();

  // 11. Footer: barcode + serial + geotag + hashtag.
  const barcodeY = tearY + 46;
  const barcodeH = 46;
  drawBarcode(ctx, W * 0.07, barcodeY, W * 0.34, barcodeH, seed, COLORS.sand);

  ctx.textAlign = 'left';
  ctx.font = `600 ${Math.round(W * 0.02)}px 'JetBrains Mono', monospace`;
  ctx.fillStyle = COLORS.sandDim;
  ctx.fillText(`NO. ${serial}`, W * 0.07, barcodeY + barcodeH + 32);

  ctx.textAlign = 'right';
  ctx.fillText(EVENT.geotag, W * 0.93, barcodeY + 14);
  ctx.fillStyle = COLORS.gold;
  ctx.font = `700 ${Math.round(W * 0.024)}px 'JetBrains Mono', monospace`;
  ctx.fillText(EVENT.hashtag, W * 0.93, barcodeY + barcodeH + 32);

  // 12. Grain for cohesion with Format A.
  drawGrain(ctx, W, H, 0.035);

  return { title, serial };
}
