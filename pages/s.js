import Head from 'next/head';
import { COLORS, EVENT } from '../lib/tokens.js';

export default function SharePage({ img, caption, siteUrl }) {
  const title = `I built my ${EVENT.name} frame`;
  const desc = caption || `Generate yours at ${EVENT.name} — ${EVENT.hashtag}`;

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        {img && <meta property="og:image" content={img} />}
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={desc} />
        {img && <meta name="twitter:image" content={img} />}
      </Head>
      <main style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', background: COLORS.ink, color: COLORS.sand, padding: '2rem',
        fontFamily: 'Inter, sans-serif', textAlign: 'center',
      }}>
        {img ? (
          <img src={img} alt="HH Goa 2026 generated graphic"
            style={{ maxWidth: 'min(420px, 90vw)', borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }} />
        ) : (
          <p>This share link has expired or is invalid.</p>
        )}
        <h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: '1.5rem', marginTop: '1.5rem' }}>{title}</h1>
        <p style={{ color: COLORS.sandDim, marginTop: '0.5rem', maxWidth: 420 }}>{desc}</p>
        <a href={siteUrl} style={{
          marginTop: '1.5rem', background: COLORS.coral, color: COLORS.ink, fontWeight: 700,
          padding: '0.85rem 1.75rem', borderRadius: 999, textDecoration: 'none',
        }}>
          Make your own →
        </a>
      </main>
    </>
  );
}

export async function getServerSideProps({ query, req }) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || `${proto}://${req.headers.host}`;
  const img = typeof query.img === 'string' ? query.img : null;
  const caption = typeof query.caption === 'string' ? query.caption : null;

  return { props: { img, caption, siteUrl } };
}
