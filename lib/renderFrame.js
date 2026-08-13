import { drawPhotoCover, drawArcText, drawPalm, drawSun, drawGrain, roundRectPath } from './canvasHelpers.js';
import { COLORS, EVENT } from './tokens.js';

export const FRAME_SIZE = 1080;

/**
 * Format A — PFP Frame/Overlay.
 * The photo fills the whole square (front & center). A sunset-gradient ring
 * band sits INSIDE the circle that X will crop the avatar to, so branding
 * always survives the circular crop. Corner motifs + arced wordmark live
 * inside that same safe circle.
 */
export function renderFrame(ctx, { img, offsetX = 0, offsetY = 0, zoom = 1 }) {
  const S = FRAME_SIZE;
  ctx.clearRect(0, 0, S, S);

  // 1. Photo, full-bleed cover fit — front and center.
  drawPhotoCover(ctx, img, 0, 0, S, S, { offsetX, offsetY, zoom });

  const cx = S / 2, cy = S / 2;
  const circleR = S / 2; // X's circular crop boundary

  // 2. Soft vignette so the ring band reads clearly against any photo.
  const vignette = ctx.createRadialGradient(cx, cy, circleR * 0.62, cx, cy, circleR * 0.98);
  vignette.addColorStop(0, 'rgba(20,17,15,0)');
  vignette.addColorStop(1, 'rgba(20,17,15,0.55)');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, circleR, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, S, S);
  ctx.restore();

  // 3. Gradient ring band, safely inside the circular crop.
  const outerR = circleR * 0.965;
  const innerR = circleR * 0.86;
  const ringGrad = ctx.createLinearGradient(0, cy - outerR, 0, cy + outerR);
  ringGrad.addColorStop(0, COLORS.gold);
  ringGrad.addColorStop(0.5, COLORS.coral);
  ringGrad.addColorStop(1, COLORS.dusk);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.fillStyle = ringGrad;
  ctx.fill('evenodd');
  ctx.restore();

  // thin inner + outer hairlines for crispness
  ctx.save();
  ctx.strokeStyle = 'rgba(20,17,15,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, outerR, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // 4. Arced wordmark along the top of the ring band.
  const textR = (outerR + innerR) / 2;
  drawArcText(ctx, `${EVENT.name}  ·  ${EVENT.dates}  ·  `, cx, cy, textR, -Math.PI / 2, {
    font: `700 ${Math.round(S * 0.028)}px 'JetBrains Mono', monospace`,
    color: COLORS.ink,
    direction: 1,
    letterSpacing: 0.05,
  });

  // 5. Hashtag along the bottom of the ring band.
  drawArcText(ctx, `${EVENT.hashtag}  ·  ${EVENT.place}  ·  `, cx, cy, textR, Math.PI / 2, {
    font: `700 ${Math.round(S * 0.026)}px 'JetBrains Mono', monospace`,
    color: COLORS.ink,
    direction: -1,
    letterSpacing: 0.05,
  });

  // 6. Small palm + sun motifs tucked at the bottom, inside the safe circle.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.clip();
  drawSun(ctx, cx, S * 0.965, S * 0.032, COLORS.gold, false);
  ctx.restore();

  // 7. Subtle grain for texture across the whole frame.
  drawGrain(ctx, S, S, 0.035);
}
