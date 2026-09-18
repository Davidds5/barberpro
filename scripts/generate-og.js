const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function buildV4() {
  const potraceSvg = fs.readFileSync(path.join(__dirname, 'logo-vector.svg'), 'utf8');
  const pathMatch = potraceSvg.match(/d="([^"]+)"/);
  const pathData = pathMatch[1];

  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- 24K Brilliant Gold Metallic Gradient -->
    <linearGradient id="gold24k" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffde7" />
      <stop offset="20%" stop-color="#ffe082" />
      <stop offset="50%" stop-color="#ffb300" />
      <stop offset="80%" stop-color="#ff8f00" />
      <stop offset="100%" stop-color="#ffe57f" />
    </linearGradient>

    <!-- Outer Rim Metallic Gradient -->
    <linearGradient id="rim24k" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="30%" stop-color="#ffc107" />
      <stop offset="70%" stop-color="#c67c00" />
      <stop offset="100%" stop-color="#ffe082" />
    </linearGradient>

    <!-- Deep Luxury Contrast Background -->
    <radialGradient id="badgeBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#16100a" />
      <stop offset="70%" stop-color="#0a0704" />
      <stop offset="100%" stop-color="#000000" />
    </radialGradient>

    <radialGradient id="canvasBg" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#241409" stop-opacity="0.95" />
      <stop offset="50%" stop-color="#100905" />
      <stop offset="100%" stop-color="#020101" />
    </radialGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#canvasBg)" />

  <!-- Outer Borders (16:9 View) -->
  <rect x="18" y="18" width="1164" height="594" fill="none" stroke="#3d2a1a" stroke-width="2" />
  <rect x="26" y="26" width="1148" height="578" fill="none" stroke="#ffb300" stroke-width="1.2" opacity="0.3" />
  <polygon points="26,26 46,26 26,46" fill="#ffb300" opacity="0.6" />
  <polygon points="1174,26 1154,26 1174,46" fill="#ffb300" opacity="0.6" />
  <polygon points="26,604 46,604 26,584" fill="#ffb300" opacity="0.6" />
  <polygon points="1174,604 1154,604 1174,584" fill="#ffb300" opacity="0.6" />

  <!-- Left Side Text (16:9 Banner) -->
  <g opacity="0.95">
    <text x="175" y="280" text-anchor="middle" fill="#ffca28" font-family="'Segoe UI', Arial, sans-serif" font-size="28" font-weight="900" letter-spacing="4">BARBEARIA</text>
    <text x="175" y="335" text-anchor="middle" fill="#ffffff" font-family="'Segoe UI', Arial, sans-serif" font-size="44" font-weight="900" letter-spacing="6">GUGA</text>
    <text x="175" y="375" text-anchor="middle" fill="#b09e8c" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="2">VILA BANCÁRIA • SP</text>
    <line x1="65" y1="405" x2="285" y2="405" stroke="#ffb300" stroke-width="1.5" opacity="0.4" />
    <text x="175" y="430" text-anchor="middle" fill="#ffb300" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.5">CORTE DEGRADÊ &amp; BARBA</text>
  </g>

  <!-- Right Side Text (16:9 Banner, with plenty of margin) -->
  <g opacity="0.95">
    <text x="1015" y="285" text-anchor="middle" fill="#ffca28" font-family="'Segoe UI', Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="2.5">AGENDAMENTO ONLINE</text>
    <text x="1015" y="330" text-anchor="middle" fill="#ffffff" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="2">SEM FILAS</text>
    <line x1="915" y1="365" x2="1115" y2="365" stroke="#ffb300" stroke-width="1.5" opacity="0.4" />
    <text x="1015" y="395" text-anchor="middle" fill="#b09e8c" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="500">Atendimento com Hora Marcada</text>
    <text x="1015" y="425" text-anchor="middle" fill="#25d366" font-family="'Segoe UI', Arial, sans-serif" font-size="15" font-weight="700">WhatsApp: (11) 94008-9101</text>
  </g>

  <!-- CENTER EMBLEM: Clean, pure, high-contrast, razor-sharp (Centered at 600, 315) -->
  <g id="centerBadge">
    <!-- Solid Gold Outer Rim (16px thick, zero blur) -->
    <circle cx="600" cy="315" r="285" fill="url(#badgeBg)" stroke="url(#rim24k)" stroke-width="16" />
    <circle cx="600" cy="315" r="266" fill="none" stroke="#ffca28" stroke-width="2.5" opacity="0.6" />

    <!-- Pure crisp vector artwork (no awkward overlays, pure original emblem in solid 24k gold) -->
    <g transform="translate(338, 42) scale(1.27)">
      <!-- Drop shadow for vector definition -->
      <path d="${pathData}" fill="#000000" opacity="0.8" transform="translate(0, 3)" fill-rule="evenodd" />
      <!-- Main golden vector -->
      <path d="${pathData}" fill="url(#gold24k)" fill-rule="evenodd" />
    </g>
  </g>
</svg>
`;

  // Render and apply unsharp mask for razor-sharp downscaling
  const buffer = await sharp(Buffer.from(svg))
    .resize(1200, 630)
    .sharpen({ sigma: 1.2, m1: 1.2, m2: 0.5 })
    .png({ quality: 92, compressionLevel: 8 })
    .toBuffer();

  console.log('Built og-barbearia-guga-v4.png, size:', buffer.length, 'bytes');

  // Save new unique filename
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga-v4.png'), buffer);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga.png'), buffer);

  // Generate 80x80 preview
  await sharp(buffer)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(80, 80)
    .sharpen({ sigma: 1.0 })
    .toFile(path.join(__dirname, '..', 'v4-thumb-80.png'));

  console.log('✅ Done v4!');
}

buildV4().catch(console.error);
