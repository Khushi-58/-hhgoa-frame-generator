import { useState } from 'react';
import { canvasToBlob, downloadBlob, buildCaption, shareToX } from '../lib/share.js';

export default function ActionBar({ canvasRef, format, builderTitle, disabled }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const getBlob = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvasToBlob(canvas, 'image/png');
  };

  const handleDownload = async () => {
    setBusy(true);
    setNote('');
    try {
      const blob = await getBlob();
      if (blob) downloadBlob(blob, `hhgoa-2026-${format === 'A' ? 'frame' : 'id-card'}.png`);
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    setBusy(true);
    setNote('');
    try {
      const blob = await getBlob();
      if (!blob) return;
      const caption = buildCaption({ format, builderTitle });
      const siteUrl = window.location.origin;
      const result = await shareToX({ blob, caption, siteUrl });
      if (result.method === 'text-only-download') {
        setNote('Image downloaded — attach it in the X composer that just opened.');
      } else if (result.method === 'link-preview') {
        setNote('Opened X with a link — the preview card shows your graphic.');
      }
    } catch (err) {
      setNote('Could not open share — try downloading instead.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
      <div style={{ display: 'flex', gap: 10, width: '100%' }}>
        <button
          onClick={handleDownload}
          disabled={disabled || busy}
          style={btnStyle('secondary')}
        >
          Download
        </button>
        <button
          onClick={handleShare}
          disabled={disabled || busy}
          style={btnStyle('primary')}
        >
          {busy ? 'Preparing…' : 'Share to 𝕏'}
        </button>
      </div>
      {note && (
        <p className="mono" style={{ fontSize: 12, color: 'var(--sand-dim)', margin: 0, textAlign: 'center' }}>
          {note}
        </p>
      )}
    </div>
  );
}

function btnStyle(kind) {
  const base = {
    flex: 1,
    padding: '0.95rem 1rem',
    borderRadius: 14,
    fontWeight: 700,
    fontSize: 15,
    border: 'none',
    transition: 'transform 100ms, opacity 100ms',
  };
  if (kind === 'primary') {
    return { ...base, background: 'linear-gradient(135deg, var(--gold), var(--coral))', color: 'var(--ink)' };
  }
  return { ...base, background: 'var(--panel)', color: 'var(--sand)', border: '1px solid var(--border)' };
}
