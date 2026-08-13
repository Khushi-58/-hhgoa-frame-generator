import { EVENT } from './tokens.js';

export function canvasToBlob(canvas, type = 'image/png', quality = 0.95) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function buildCaption({ format, builderTitle }) {
  const base = format === 'B' && builderTitle
    ? `Just got my HH Goa 2026 Builder ID — ${builderTitle}. `
    : `Just made my HH Goa 2026 profile frame. `;
  return `${base}Make yours 👉 ${EVENT.hashtag}`;
}

/**
 * Tries, in order:
 *  1. Web Share API with the actual image file attached (best on mobile —
 *     opens the X app / share sheet with the image already attached).
 *  2. A stored copy + X intent with a link, so X's link-preview card shows
 *     the generated graphic as og:image.
 *  3. A plain X intent with prefilled text; the image is downloaded so the
 *     person can attach it manually in the composer.
 */
export async function shareToX({ blob, caption, siteUrl }) {
  const file = new File([blob], 'hhgoa-2026.png', { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: caption, title: 'HH Goa 2026' });
      return { method: 'native-share' };
    } catch (err) {
      if (err?.name === 'AbortError') return { method: 'cancelled' };
      // fall through to link/text fallback
    }
  }

  try {
    const dataUrl = await blobToDataUrl(blob);
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl }),
    });
    if (res.ok) {
      const { url } = await res.json();
      const shareUrl = `${siteUrl}/s?img=${encodeURIComponent(url)}&caption=${encodeURIComponent(caption)}`;
      openIntent(caption, shareUrl);
      return { method: 'link-preview' };
    }
  } catch (err) {
    // ignore, fall through
  }

  downloadBlob(blob, 'hhgoa-2026.png');
  openIntent(caption, null);
  return { method: 'text-only-download' };
}

function openIntent(text, url) {
  const params = new URLSearchParams({ text });
  if (url) params.set('url', url);
  window.open(`https://twitter.com/intent/tweet?${params.toString()}`, '_blank', 'noopener,noreferrer');
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
