// Loads a user-uploaded photo file into an HTMLImageElement, transparently
// converting iPhone HEIC/HEIF files (which most non-Safari browsers can't
// decode natively) to JPEG first.

export async function loadPhotoAsImage(file) {
  let blob = file;

  const looksHeic =
    /heic|heif/i.test(file.type) ||
    /\.(heic|heif)$/i.test(file.name || '');

  if (looksHeic) {
    try {
      const heic2any = (await import('heic2any')).default;
      const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
      blob = Array.isArray(converted) ? converted[0] : converted;
    } catch (err) {
      // Some browsers (Safari) can actually decode HEIC natively already —
      // fall through and let the <img> tag try the original file.
      console.warn('HEIC conversion skipped, trying native decode:', err);
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    return { img, revoke: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw new Error('Could not read this photo. Try a JPG or PNG.');
  }
}
