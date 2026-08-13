import { useState, useRef, useCallback } from 'react';
import Head from 'next/head';
import UploadZone from '../components/UploadZone.js';
import PreviewCanvas from '../components/PreviewCanvas.js';
import ActionBar from '../components/ActionBar.js';
import { EVENT } from '../lib/tokens.js';

const DEFAULT_TRANSFORM = { offsetX: 0, offsetY: 0, zoom: 1 };

export default function Home() {
  const [format, setFormat] = useState('A');
  const [img, setImg] = useState(null);
  const [transform, setTransform] = useState(DEFAULT_TRANSFORM);
  const [name, setName] = useState('');
  const [stack, setStack] = useState('');
  const [builderTitle, setBuilderTitle] = useState('');
  const canvasRef = useRef(null);

  const handlePhoto = useCallback((image) => {
    setImg(image);
    setTransform(DEFAULT_TRANSFORM);
  }, []);

  const handleRendered = useCallback((meta) => {
    if (meta?.title) setBuilderTitle(meta.title);
  }, []);

  return (
    <>
      <Head>
        <title>HH Goa 2026 · Frame &amp; ID Generator</title>
        <meta name="description" content={`Upload a photo, get a branded HH Goa 2026 graphic in seconds. Post it with ${EVENT.hashtag}.`} />
        <meta property="og:title" content="HH Goa 2026 · Frame & ID Generator" />
        <meta property="og:description" content={`Upload a photo, get a branded HH Goa 2026 graphic in seconds. ${EVENT.hashtag}`} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>

      <div style={{ maxWidth: 480, margin: '0 auto', padding: '1.5rem 1.25rem 2.5rem', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <header style={{ marginBottom: '1.5rem' }}>
          <div className="mono" style={{ fontSize: 12, color: 'var(--gold)', letterSpacing: '0.08em', marginBottom: 6 }}>
            {EVENT.studio} · {EVENT.place}
          </div>
          <h1 className="display" style={{ fontSize: '2rem', lineHeight: 1.05, margin: 0, letterSpacing: '-0.01em' }}>
            HH GOA <span style={{ color: 'var(--gold)' }}>2026</span>
          </h1>
          <p style={{ color: 'var(--sand-dim)', marginTop: 8, fontSize: 15, lineHeight: 1.5 }}>
            Upload a photo. Get a branded graphic in seconds. Post it with{' '}
            <span className="mono" style={{ color: 'var(--coral)' }}>{EVENT.hashtag}</span>.
          </p>
        </header>

        <FormatTabs format={format} setFormat={setFormat} />

        <div style={{ marginTop: '1.25rem' }}>
          <UploadZone onPhoto={handlePhoto} />
        </div>

        {img && (
          <>
            <div style={{ marginTop: '1.5rem' }}>
              <PreviewCanvas
                ref={canvasRef}
                format={format}
                img={img}
                transform={transform}
                setTransform={setTransform}
                name={name}
                stack={stack}
                onRendered={handleRendered}
              />
            </div>

            <div style={{ marginTop: '1rem' }}>
              <label className="mono" style={{ fontSize: 12, color: 'var(--sand-dim)', display: 'block', marginBottom: 6 }}>
                zoom
              </label>
              <input
                type="range"
                min="1"
                max="2.5"
                step="0.01"
                value={transform.zoom}
                onChange={(e) => setTransform((t) => ({ ...t, zoom: parseFloat(e.target.value) }))}
                style={{ width: '100%' }}
              />
            </div>

            {format === 'B' && (
              <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Field label="name" value={name} onChange={setName} placeholder="Your name" maxLength={28} />
                <Field label="stack / role" value={stack} onChange={setStack} placeholder="e.g. full-stack, design, ML" maxLength={28} />
                {builderTitle && (
                  <p className="mono" style={{ fontSize: 12, color: 'var(--sand-dim)', margin: 0 }}>
                    builder class (auto-generated): <span style={{ color: 'var(--coral)' }}>{builderTitle}</span>
                  </p>
                )}
              </div>
            )}

            <div style={{ marginTop: '1.5rem' }}>
              <ActionBar canvasRef={canvasRef} format={format} builderTitle={builderTitle} disabled={!img} />
            </div>
          </>
        )}

        <footer style={{ marginTop: 'auto', paddingTop: '2.5rem', textAlign: 'center' }}>
          <p className="mono" style={{ fontSize: 11, color: 'var(--sand-dim)', opacity: 0.7 }}>
            {EVENT.geotag} · {EVENT.dates}
          </p>
        </footer>
      </div>
    </>
  );
}

function FormatTabs({ format, setFormat }) {
  return (
    <div role="tablist" aria-label="Graphic format" style={{ display: 'flex', gap: 6, background: 'var(--panel)', padding: 4, borderRadius: 12, border: '1px solid var(--border)' }}>
      {[
        { id: 'A', label: 'PFP Frame' },
        { id: 'B', label: 'Builder ID Card' },
      ].map((opt) => (
        <button
          key={opt.id}
          role="tab"
          aria-selected={format === opt.id}
          onClick={() => setFormat(opt.id)}
          style={{
            flex: 1,
            padding: '0.65rem 0.5rem',
            borderRadius: 9,
            border: 'none',
            fontWeight: 700,
            fontSize: 13.5,
            background: format === opt.id ? 'linear-gradient(135deg, var(--gold), var(--coral))' : 'transparent',
            color: format === opt.id ? 'var(--ink)' : 'var(--sand-dim)',
            transition: 'all 120ms',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, maxLength }) {
  return (
    <div>
      <label className="mono" style={{ fontSize: 12, color: 'var(--sand-dim)', display: 'block', marginBottom: 6 }}>
        {label}
      </label>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '0.75rem 0.9rem',
          borderRadius: 10,
          border: '1px solid var(--border)',
          background: 'var(--panel)',
          color: 'var(--sand)',
          fontSize: 15,
          fontFamily: 'inherit',
        }}
      />
    </div>
  );
}
