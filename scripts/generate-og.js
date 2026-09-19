const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function buildOriginalSharp() {
  const potraceSvg = fs.readFileSync(path.join(__dirname, 'logo-vector.svg'), 'utf8');
  const pathMatch = potraceSvg.match(/d="([^"]+)"/);
  const pathData = pathMatch[1];

  // EXACT original composition (No lateral text, no slogan changes!)
  // Just the luxury canvas, corner details, and the centered circular emblem with the original logo,
  // but enlarged to fill the WhatsApp 1:1 crop and rendered with maximum vector sharpness.
  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Ultra-sharp 24k Gold Gradient -->
    <linearGradient id="gold24k" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffde7" />
      <stop offset="20%" stop-color="#ffe082" />
      <stop offset="50%" stop-color="#ffb300" />
      <stop offset="80%" stop-color="#ff8f00" />
      <stop offset="100%" stop-color="#ffe57f" />
    </linearGradient>

    <!-- Outer Rim Metallic Gradient -->
    <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="30%" stop-color="#ffc107" />
      <stop offset="70%" stop-color="#c67c00" />
      <stop offset="100%" stop-color="#ffe082" />
    </linearGradient>

    <!-- Deep Luxury Contrast Background -->
    <radialGradient id="badgeBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#18110a" />
      <stop offset="70%" stop-color="#0c0805" />
      <stop offset="100%" stop-color="#030201" />
    </radialGradient>

    <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2a1b10" stop-opacity="0.85" />
      <stop offset="50%" stop-color="#120e0a" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#070605" />
    </radialGradient>

    <filter id="crispShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.95" />
    </filter>
  </defs>

  <!-- Original 1200x630 background with borders and corner accents -->
  <rect width="1200" height="630" fill="url(#bgGlow)" />
  <rect x="20" y="20" width="1160" height="590" fill="none" stroke="#38281a" stroke-width="2" />
  <rect x="28" y="28" width="1144" height="574" fill="none" stroke="#d4af37" stroke-width="1" opacity="0.3" />

  <!-- Corner details (from original design) -->
  <polygon points="28,28 48,28 28,48" fill="#d4af37" opacity="0.6" />
  <polygon points="1172,28 1152,28 1172,48" fill="#d4af37" opacity="0.6" />
  <polygon points="28,602 48,602 28,582" fill="#d4af37" opacity="0.6" />
  <polygon points="1172,602 1152,602 1172,582" fill="#d4af37" opacity="0.6" />

  <!-- CENTER EMBLEM: Fits 630x630 WhatsApp crop, maximized for sharpness -->
  <!-- Centered exactly at cx=600, cy=315, r=280 (Diameter: 560px) -->
  <g id="centerBadge" filter="url(#crispShadow)">
    <circle cx="600" cy="315" r="280" fill="url(#badgeBg)" stroke="url(#goldRim)" stroke-width="8" />
    <circle cx="600" cy="315" r="265" fill="none" stroke="#d4af37" stroke-width="2" stroke-dasharray="8 6" opacity="0.75" />
    <circle cx="600" cy="315" r="255" fill="none" stroke="#5a402a" stroke-width="1.5" />

    <!-- Original Vector Logo (Centered and scaled to 490x498, filling the badge) -->
    <!-- ViewBox is 0 0 412 418. Scale 1.20: width 494, height 501 -->
    <!-- x = 600 - 494.4/2 = 352.8, y = 315 - 501.6/2 = 64.2 -->
    <g transform="translate(353, 64) scale(1.20)">
      <!-- Sharp drop shadow for depth -->
      <path d="${pathData}" fill="#000000" opacity="0.8" transform="translate(0, 3)" fill-rule="evenodd" />
      <!-- Pure crisp 24k gold original logo -->
      <path d="${pathData}" fill="url(#gold24k)" fill-rule="evenodd" />
    </g>
  </g>
</svg>
`;

  // Render 1200x630
  const buffer1200 = await sharp(Buffer.from(svg))
    .resize(1200, 630)
    .sharpen({ sigma: 1.2, m1: 1.2, m2: 0.5 })
    .png({ quality: 92, compressionLevel: 8 })
    .toBuffer();

  // Save to target OG locations
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga.png'), buffer1200);

  // Extract center 630x630 and check thumbnail at 80x80 and 60x60
  await sharp(buffer1200)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(80, 80)
    .sharpen({ sigma: 0.8 })
    .toFile(path.join(__dirname, '..', 'test-orig-80.png'));

  await sharp(buffer1200)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(60, 60)
    .sharpen({ sigma: 0.8 })
    .toFile(path.join(__dirname, '..', 'test-orig-60.png'));

  // Update logo-guga-gold.png for the website header/components
  const squareLogo = await sharp(buffer1200)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(512, 512)
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'logo-guga-gold.png'), squareLogo);

  const icon64 = await sharp(squareLogo).resize(64, 64).sharpen({ sigma: 0.8 }).png().toBuffer();
  const apple180 = await sharp(squareLogo).resize(180, 180).sharpen({ sigma: 0.8 }).png().toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'icon.png'), icon64);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'icon.png'), icon64);
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'apple-icon.png'), apple180);

  console.log('✅ Original logo sharp build complete, size:', buffer1200.length, 'bytes');
}

buildOriginalSharp().catch(console.error);
