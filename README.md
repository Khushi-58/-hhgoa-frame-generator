# HH Goa 2026 — Frame / ID Card Generator

Upload a photo → get a branded HH Goa 2026 graphic in seconds → download or
share straight to X with `#FrameInGoa`. Built for the HH Goa 2026
shortlisting task.

## What's inside

- **Format A — PFP Frame**: photo front-and-center, wrapped in a sunset-gradient
  ring with the event wordmark and hashtag arced along it. The ring sits
  *inside* the circle X crops profile photos to, so branding always survives
  the crop.
- **Format B — Builder ID Card**: photo + name + stack/role + an
  auto-generated "builder class" title, laid out like an event badge with a
  barcode/serial footer.
- Handles JPG, PNG, and iPhone HEIC uploads (auto-converted in the browser).
- Drag-to-reposition + zoom before generating — no pre-cropping required.
- Download as a real PNG file.
- Share to X: tries the native share sheet with the image directly attached
  (best on mobile) → falls back to a link whose preview card shows the
  actual graphic → falls back to a prefilled tweet + manual attach.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Swap in the real HH Goa logo / brand assets

Right now the branding (wordmark, ring, palm/sun motifs) is drawn
programmatically in `lib/renderFrame.js` and `lib/renderCard.js` — I
couldn't reach hhgoa.com's asset files from this environment, so nothing
here is a placeholder logo, it's an original on-brand treatment. To swap in
official assets once you have them:

1. Drop logo/icon files into `public/brand/`.
2. In `lib/renderFrame.js` / `lib/renderCard.js`, replace the relevant
   `drawArcText` / text wordmark calls with `ctx.drawImage(logoImg, ...)`.
   You'll need to preload the logo once (e.g. in `pages/index.js`) and pass
   it down alongside `img`.
3. Colors live in one place: `lib/tokens.js` → `COLORS`. Update the hex
   values there if you have official brand hex codes — everything else
   (gradients, pills, ring) derives from those tokens.

## Deploy (Vercel, ~2 minutes)

1. Push this folder to a GitHub repo.
2. Go to https://vercel.com/new and import the repo. Framework preset
   auto-detects as Next.js — no config needed.
3. Deploy. You'll get a live `https://your-project.vercel.app` URL — that's
   your submission link.

### Optional: enable the link-preview share fallback

The native Web Share (image directly attached) works with zero setup and
covers most mobile users. If you also want the link-preview fallback to
work (for desktop browsers without Web Share support):

1. In the Vercel dashboard → your project → **Storage** → **Create Database**
   → **Blob**. Connect it to the project.
2. Vercel automatically injects `BLOB_READ_WRITE_TOKEN` into your project's
   environment variables — no manual copying needed.
3. Redeploy. Without this step, download + native share still work fully;
   only the desktop link-preview fallback is unavailable (it fails soft with
   a clear message).

## Project structure

```
lib/
  tokens.js         — colors, event copy, builder-title generator
  canvasHelpers.js  — cover-fit image draw, arc text, palm/sun glyphs, grain
  renderFrame.js    — Format A composer
  renderCard.js     — Format B composer
  loadPhoto.js      — HEIC-aware photo loader
  share.js          — download + 3-tier X share logic
components/
  UploadZone.js     — drag/drop + file picker
  PreviewCanvas.js  — live canvas preview, drag-to-reposition
  ActionBar.js      — Download / Share to X buttons
pages/
  index.js          — main app
  s.js              — server-rendered OG-image share landing page
  api/upload.js     — stores a generated image for the link-preview fallback
```
