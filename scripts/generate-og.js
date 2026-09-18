const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function main() {
  const potraceSvg = fs.readFileSync(path.join(__dirname, 'logo-vector.svg'), 'utf8');
  const pathMatch = potraceSvg.match(/d="([^"]+)"/);
  if (!pathMatch) {
    throw new Error('Path not found');
  }
  const pathData = pathMatch[1];

  // 1. Full 1200x630 OpenGraph Banner (Optimized for both 16:9 and center 1:1 WhatsApp square crop)
  const fullSvg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="goldMain" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff8d6" />
      <stop offset="25%" stop-color="#f5c542" />
      <stop offset="50%" stop-color="#d4af37" />
      <stop offset="75%" stop-color="#aa7c11" />
      <stop offset="100%" stop-color="#fceda2" />
    </linearGradient>

    <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe89e" />
      <stop offset="35%" stop-color="#d4af37" />
      <stop offset="70%" stop-color="#8c6114" />
      <stop offset="100%" stop-color="#ffecb3" />
    </linearGradient>

    <radialGradient id="badgeBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1e160e" />
      <stop offset="70%" stop-color="#110d08" />
      <stop offset="100%" stop-color="#070504" />
    </radialGradient>

    <radialGradient id="bgGlow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#2c1d10" stop-opacity="0.9" />
      <stop offset="45%" stop-color="#140e09" stop-opacity="0.95" />
      <stop offset="100%" stop-color="#060504" />
    </radialGradient>

    <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="15" flood-color="#000000" flood-opacity="0.95" />
    </filter>
  </defs>

  <!-- Background 1200x630 -->
  <rect width="1200" height="630" fill="url(#bgGlow)" />

  <!-- Borders -->
  <rect x="16" y="16" width="1168" height="598" fill="none" stroke="#332316" stroke-width="1.5" />
  <rect x="24" y="24" width="1152" height="582" fill="none" stroke="#d4af37" stroke-width="1" opacity="0.25" />
  <polygon points="24,24 44,24 24,44" fill="#d4af37" opacity="0.6" />
  <polygon points="1176,24 1156,24 1176,44" fill="#d4af37" opacity="0.6" />
  <polygon points="24,606 44,606 24,586" fill="#d4af37" opacity="0.6" />
  <polygon points="1176,606 1156,606 1176,586" fill="#d4af37" opacity="0.6" />

  <!-- Left Side info for 16:9 view -->
  <g opacity="0.9">
    <text x="180" y="285" text-anchor="middle" fill="#f5c542" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="900" letter-spacing="4">BARBEARIA</text>
    <text x="180" y="335" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="900" letter-spacing="6">GUGA</text>
    <text x="180" y="375" text-anchor="middle" fill="#a89785" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" letter-spacing="2">EST. 2024</text>
    <line x1="70" y1="405" x2="290" y2="405" stroke="#d4af37" stroke-width="1" opacity="0.4" />
    <text x="180" y="430" text-anchor="middle" fill="#d4af37" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" letter-spacing="1">VILA BANCÁRIA • SP</text>
  </g>

  <!-- Right Side info for 16:9 view -->
  <g opacity="0.9">
    <text x="1020" y="290" text-anchor="middle" fill="#f5c542" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" letter-spacing="3">AGENDAMENTO ONLINE</text>
    <text x="1020" y="332" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" letter-spacing="2">SEM FILAS</text>
    <line x1="910" y1="365" x2="1130" y2="365" stroke="#d4af37" stroke-width="1" opacity="0.4" />
    <text x="1020" y="395" text-anchor="middle" fill="#a89785" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="500">Cortes Degradê &amp; Barba</text>
    <text x="1020" y="425" text-anchor="middle" fill="#25d366" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700">WhatsApp: (11) 94008-9101</text>
  </g>

  <!-- Center Badge (Fits 1:1 square crop perfectly with high definition) -->
  <g id="centerBadge" filter="url(#dropShadow)">
    <circle cx="600" cy="315" r="280" fill="url(#badgeBg)" stroke="url(#goldRim)" stroke-width="7" />
    <circle cx="600" cy="315" r="268" fill="none" stroke="#d4af37" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.75" />
    <circle cx="600" cy="315" r="260" fill="none" stroke="#523b24" stroke-width="1" />
    
    <!-- Vector Emblem (Centered and maximized for crispness) -->
    <g transform="translate(355, 66) scale(1.19)">
      <path d="${pathData}" fill="#000000" opacity="0.85" transform="translate(0, 3)" fill-rule="evenodd" />
      <path d="${pathData}" fill="url(#goldMain)" fill-rule="evenodd" />
    </g>
  </g>
</svg>
`;

  // Generate 1200x630 OG Buffer
  const ogBuffer = await sharp(Buffer.from(fullSvg), { density: 150 })
    .png({ quality: 95 })
    .toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga.png'), ogBuffer);
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'opengraph-image.png'), ogBuffer);

  // 2. Ultra-crisp Square Logo PNG (transparent background, high-res 1024x1024)
  const squareSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="goldMainSq" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff8d6" />
      <stop offset="25%" stop-color="#f5c542" />
      <stop offset="50%" stop-color="#d4af37" />
      <stop offset="75%" stop-color="#aa7c11" />
      <stop offset="100%" stop-color="#fceda2" />
    </linearGradient>
  </defs>
  <g transform="translate(45, 30) scale(2.26)">
    <path d="${pathData}" fill="#000000" opacity="0.75" transform="translate(0, 3)" fill-rule="evenodd" />
    <path d="${pathData}" fill="url(#goldMainSq)" fill-rule="evenodd" />
  </g>
</svg>
`;
  const squareLogoBuffer = await sharp(Buffer.from(squareSvg), { density: 150 })
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'logo-guga-gold.png'), squareLogoBuffer);

  // 3. Crisp Icons (Apple icon 180x180, Favicon 64x64, 32x32) with dark luxury badge
  const iconBadgeSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="goldMainIcon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff8d6" />
      <stop offset="25%" stop-color="#f5c542" />
      <stop offset="50%" stop-color="#d4af37" />
      <stop offset="75%" stop-color="#aa7c11" />
      <stop offset="100%" stop-color="#fceda2" />
    </linearGradient>
    <radialGradient id="iconBg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1e160e" />
      <stop offset="70%" stop-color="#110d08" />
      <stop offset="100%" stop-color="#070504" />
    </radialGradient>
    <linearGradient id="iconRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe89e" />
      <stop offset="50%" stop-color="#d4af37" />
      <stop offset="100%" stop-color="#8c6114" />
    </linearGradient>
  </defs>
  <circle cx="256" cy="256" r="248" fill="url(#iconBg)" stroke="url(#iconRim)" stroke-width="12" />
  <circle cx="256" cy="256" r="236" fill="none" stroke="#d4af37" stroke-width="2" stroke-dasharray="8 6" opacity="0.75" />
  <g transform="translate(38, 30) scale(1.06)">
    <path d="${pathData}" fill="url(#goldMainIcon)" fill-rule="evenodd" />
  </g>
</svg>
`;

  const appleIcon = await sharp(Buffer.from(iconBadgeSvg))
    .resize(180, 180)
    .png()
    .toBuffer();

  const icon64 = await sharp(Buffer.from(iconBadgeSvg))
    .resize(64, 64)
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'apple-icon.png'), appleIcon);
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'icon.png'), icon64);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'icon.png'), icon64);

  console.log('✅ All assets successfully rebuilt with vector precision!');
}

main().catch(console.error);
