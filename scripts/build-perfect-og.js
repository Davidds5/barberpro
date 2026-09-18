const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function build() {
  const potraceSvg = fs.readFileSync(path.join(__dirname, 'logo-vector.svg'), 'utf8');
  const pathMatch = potraceSvg.match(/d="([^"]+)"/);
  const pathData = pathMatch[1];

  // We want MAXIMUM contrast and sharpness.
  // In the center 630x630 square:
  // Solid vibrant gold (#FFE57F -> #FFC107 -> #FFA000)
  // Bold 16px outer gold rim
  // Sharpened raster output
  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Ultra-vibrant 24k Gold -->
    <linearGradient id="goldBright" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffde7" />
      <stop offset="20%" stop-color="#ffe082" />
      <stop offset="50%" stop-color="#ffb300" />
      <stop offset="85%" stop-color="#ff8f00" />
      <stop offset="100%" stop-color="#ffe57f" />
    </linearGradient>

    <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="30%" stop-color="#ffc107" />
      <stop offset="70%" stop-color="#b26a00" />
      <stop offset="100%" stop-color="#ffe082" />
    </linearGradient>

    <!-- Deep high-contrast dark background -->
    <radialGradient id="badgeDarkBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#140f0a" />
      <stop offset="70%" stop-color="#0a0705" />
      <stop offset="100%" stop-color="#000000" />
    </radialGradient>

    <radialGradient id="canvasBg" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#24140a" stop-opacity="0.95" />
      <stop offset="50%" stop-color="#100a06" />
      <stop offset="100%" stop-color="#020101" />
    </radialGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#canvasBg)" />

  <!-- Outer Luxury Border for 16:9 -->
  <rect x="18" y="18" width="1164" height="594" fill="none" stroke="#3d2a1a" stroke-width="2" />
  <rect x="26" y="26" width="1148" height="578" fill="none" stroke="#ffb300" stroke-width="1.2" opacity="0.3" />

  <!-- Left Info (16:9 Banner) -->
  <g opacity="0.95">
    <text x="175" y="280" text-anchor="middle" fill="#ffca28" font-family="'Segoe UI', Arial, sans-serif" font-size="28" font-weight="900" letter-spacing="4">BARBEARIA</text>
    <text x="175" y="335" text-anchor="middle" fill="#ffffff" font-family="'Segoe UI', Arial, sans-serif" font-size="44" font-weight="900" letter-spacing="6">GUGA</text>
    <text x="175" y="375" text-anchor="middle" fill="#b09e8c" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="2">VILA BANCÁRIA • SP</text>
    <line x1="65" y1="405" x2="285" y2="405" stroke="#ffb300" stroke-width="1.5" opacity="0.4" />
    <text x="175" y="430" text-anchor="middle" fill="#ffb300" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.5">CORTE DEGRADÊ &amp; BARBA</text>
  </g>

  <!-- Right Info (16:9 Banner) -->
  <g opacity="0.95">
    <text x="1025" y="285" text-anchor="middle" fill="#ffca28" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="3">AGENDAMENTO ONLINE</text>
    <text x="1025" y="330" text-anchor="middle" fill="#ffffff" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="2">SEM FILAS</text>
    <line x1="915" y1="365" x2="1135" y2="365" stroke="#ffb300" stroke-width="1.5" opacity="0.4" />
    <text x="1025" y="395" text-anchor="middle" fill="#b09e8c" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="500">Atendimento com Hora Marcada</text>
    <text x="1025" y="425" text-anchor="middle" fill="#25d366" font-family="'Segoe UI', Arial, sans-serif" font-size="15" font-weight="700">WhatsApp: (11) 94008-9101</text>
  </g>

  <!-- CENTER EMBLEM (WhatsApp 1:1 Crop: 285 to 915 horizontally, 0 to 630 vertically) -->
  <g id="centerBadge">
    <!-- Solid Gold Outer Rim (Bold, high-contrast) -->
    <circle cx="600" cy="315" r="290" fill="url(#badgeDarkBg)" stroke="url(#goldRim)" stroke-width="16" />
    <circle cx="600" cy="315" r="270" fill="none" stroke="#ffca28" stroke-width="2.5" opacity="0.6" />

    <!-- Vector Artwork centered and enlarged to max size -->
    <g transform="translate(335, 38) scale(1.29)">
      <!-- Pure crisp solid gold vector -->
      <path d="${pathData}" fill="url(#goldBright)" fill-rule="evenodd" />
    </g>

    <!-- SOLID HIGH-CONTRAST CURVED RIBBON EXACTLY COVERING THE OLD HOLLOW LETTERS -->
    <!-- Positioned diagonally along the arc from left (540, 290) to right (820, 240) -->
    <g transform="translate(680, 266) rotate(-10)">
      <rect x="-140" y="-16" width="280" height="32" rx="16" fill="#000000" stroke="#ffc107" stroke-width="3" />
      <text x="0" y="6" text-anchor="middle" fill="#ffffff" font-family="'Arial Black', Impact, sans-serif" font-size="17" font-weight="900" letter-spacing="5">BARBEARIA</text>
    </g>
  </g>
</svg>
`;

  // Render SVG and apply crisp sharpening so when WhatsApp scales down, it stays sharp and in focus!
  const rendered = await sharp(Buffer.from(svg))
    .resize(1200, 630)
    .sharpen({ sigma: 1.2, m1: 1.2, m2: 0.5 })
    .png({ quality: 92, compressionLevel: 8 })
    .toBuffer();

  console.log('PNG size:', rendered.length, 'bytes');

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga.png'), rendered);
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'opengraph-image.png'), rendered);

  // Extract center 630x630 and resize to 80x80 and 60x60 (WhatsApp Web thumbnail)
  await sharp(rendered)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(80, 80)
    .sharpen({ sigma: 1.0 })
    .toFile(path.join(__dirname, '..', 'test-final-80.png'));

  await sharp(rendered)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(60, 60)
    .sharpen({ sigma: 1.0 })
    .toFile(path.join(__dirname, '..', 'test-final-60.png'));

  // Also build icon.png and apple-icon.png
  const iconSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="goldBright" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffde7" />
      <stop offset="25%" stop-color="#ffe082" />
      <stop offset="50%" stop-color="#ffb300" />
      <stop offset="85%" stop-color="#ff8f00" />
      <stop offset="100%" stop-color="#ffe57f" />
    </linearGradient>
    <radialGradient id="badgeDarkBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#140f0a" />
      <stop offset="70%" stop-color="#0a0705" />
      <stop offset="100%" stop-color="#000000" />
    </radialGradient>
  </defs>
  <circle cx="256" cy="256" r="246" fill="url(#badgeDarkBg)" stroke="#ffc107" stroke-width="18" />
  <g transform="translate(30, 20) scale(1.1)">
    <path d="${pathData}" fill="url(#goldBright)" fill-rule="evenodd" />
  </g>
  <g transform="translate(320, 215) rotate(-10)">
    <rect x="-115" y="-14" width="230" height="28" rx="14" fill="#000000" stroke="#ffc107" stroke-width="2.5" />
    <text x="0" y="5" text-anchor="middle" fill="#ffffff" font-family="'Arial Black', Impact, sans-serif" font-size="14" font-weight="900" letter-spacing="4">BARBEARIA</text>
  </g>
</svg>
`;

  const appleBuffer = await sharp(Buffer.from(iconSvg)).resize(180, 180).sharpen({ sigma: 0.8 }).png().toBuffer();
  const icon64Buffer = await sharp(Buffer.from(iconSvg)).resize(64, 64).sharpen({ sigma: 0.8 }).png().toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'apple-icon.png'), appleBuffer);
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'icon.png'), icon64Buffer);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'icon.png'), icon64Buffer);

  console.log('✅ Rebuilt with maximum optical focus & sharpness!');
}

build().catch(console.error);
