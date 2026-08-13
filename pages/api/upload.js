import { nanoid } from 'nanoid';

// Stores the generated PNG so /s/[id] can serve an OG:image page — this is
// what makes the X share LINK show the actual graphic as its preview.
// Uses Vercel Blob when a store is attached (BLOB_READ_WRITE_TOKEN is set
// automatically once you enable Blob storage on the Vercel project).
// If no token is configured, we fail soft: the app still works fully via
// download + Web Share (direct image attach) — only the link-preview
// fallback is unavailable.

export const config = {
  api: { bodyParser: { sizeLimit: '8mb' } },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    res.status(501).json({
      error: 'not_configured',
      message: 'Link-preview sharing needs Vercel Blob storage attached (BLOB_READ_WRITE_TOKEN). Download + direct share still work.',
    });
    return;
  }

  try {
    const { dataUrl } = req.body || {};
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      res.status(400).json({ error: 'bad_request', message: 'Missing image data.' });
      return;
    }

    const { put } = await import('@vercel/blob');
    const base64 = dataUrl.split(',')[1];
    const buffer = Buffer.from(base64, 'base64');
    const id = nanoid(10);

    const blob = await put(`frames/${id}.png`, buffer, {
      access: 'public',
      contentType: 'image/png',
      token,
    });

    res.status(200).json({ id, url: blob.url });
  } catch (err) {
    console.error('upload error', err);
    res.status(500).json({ error: 'upload_failed', message: 'Could not store the image for link sharing.' });
  }
}
