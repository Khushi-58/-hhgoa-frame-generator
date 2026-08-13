import { useRef, useState, useCallback } from 'react';
import { loadPhotoAsImage } from '../lib/loadPhoto.js';

export default function UploadZone({ onPhoto }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name || '')) {
      setStatus('error');
      setErrorMsg('That doesn\'t look like a photo. Try a JPG, PNG, or HEIC.');
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      const { img } = await loadPhotoAsImage(file);
      setStatus('idle');
      onPhoto(img);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message || 'Could not read this photo.');
    }
  }, [onPhoto]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
      style={{
        border: `2px dashed ${dragOver ? 'var(--gold)' : 'var(--border)'}`,
        borderRadius: 16,
        padding: '2.25rem 1.25rem',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragOver ? 'rgba(255,184,77,0.06)' : 'var(--panel)',
        transition: 'border-color 120ms, background 120ms',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.heic,.heif"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div className="mono" style={{ fontSize: 13, color: 'var(--gold)', marginBottom: 8 }}>
        $ upload_photo --any-crop
      </div>
      <div style={{ fontWeight: 700, fontSize: 17 }}>
        {status === 'loading' ? 'reading photo…' : 'Drop a photo, or tap to choose one'}
      </div>
      <div style={{ fontSize: 13, color: 'var(--sand-dim)', marginTop: 6 }}>
        JPG, PNG, or iPhone HEIC · any crop, we'll handle it
      </div>
      {status === 'error' && (
        <div role="alert" style={{ marginTop: 12, color: 'var(--coral)', fontSize: 13, fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}
    </div>
  );
}
