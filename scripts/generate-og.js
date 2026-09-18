const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

function getCleanEmblemSvg() {
  return `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Liquid 24k Gold Metallic Gradient -->
    <linearGradient id="goldMetallic" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffde7" />
      <stop offset="18%" stop-color="#fed54f" />
      <stop offset="45%" stop-color="#f59e0b" />
      <stop offset="70%" stop-color="#d97706" />
      <stop offset="88%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#fffbeb" />
    </linearGradient>

    <!-- Outer Gold Ring Gradient -->
    <linearGradient id="goldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="25%" stop-color="#fbbf24" />
      <stop offset="50%" stop-color="#d97706" />
      <stop offset="75%" stop-color="#92400e" />
      <stop offset="100%" stop-color="#fde68a" />
    </linearGradient>

    <!-- Deep Luxury Vignette Background -->
    <radialGradient id="luxBg" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#1e140c" />
      <stop offset="50%" stop-color="#0e0a07" />
      <stop offset="100%" stop-color="#020101" />
    </radialGradient>

    <!-- Center Badge Inner Glow -->
    <radialGradient id="badgeInner" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#2a1a0c" />
      <stop offset="60%" stop-color="#120c06" />
      <stop offset="100%" stop-color="#050302" />
    </radialGradient>

    <!-- Sharp Drop Shadow -->
    <filter id="crispShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000000" flood-opacity="0.95" />
    </filter>
  </defs>

  <!-- Full 1200x630 Canvas -->
  <rect width="1200" height="630" fill="url(#luxBg)" />

  <!-- Outer Frame (16:9 View) -->
  <rect x="18" y="18" width="1164" height="594" fill="none" stroke="#382515" stroke-width="2" />
  <rect x="26" y="26" width="1148" height="578" fill="none" stroke="#f59e0b" stroke-width="1.2" opacity="0.35" />
  <polygon points="26,26 48,26 26,48" fill="#f59e0b" opacity="0.7" />
  <polygon points="1174,26 1152,26 1174,48" fill="#f59e0b" opacity="0.7" />
  <polygon points="26,604 48,604 26,582" fill="#f59e0b" opacity="0.7" />
  <polygon points="1174,604 1152,604 1174,582" fill="#f59e0b" opacity="0.7" />

  <!-- Left Side Branding (16:9 large preview) -->
  <g opacity="0.95">
    <text x="175" y="275" text-anchor="middle" fill="#fbbf24" font-family="'Segoe UI', Roboto, sans-serif" font-size="26" font-weight="900" letter-spacing="5">BARBEARIA</text>
    <text x="175" y="335" text-anchor="middle" fill="#ffffff" font-family="'Segoe UI', Roboto, sans-serif" font-size="46" font-weight="900" letter-spacing="6">GUGA</text>
    <text x="175" y="375" text-anchor="middle" fill="#a89785" font-family="'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="600" letter-spacing="2">VILA BANCÁRIA • SP</text>
    <line x1="65" y1="405" x2="285" y2="405" stroke="#f59e0b" stroke-width="1.5" opacity="0.4" />
    <text x="175" y="430" text-anchor="middle" fill="#f59e0b" font-family="'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" letter-spacing="1.5">CORTE DEGRADÊ &amp; BARBA</text>
  </g>

  <!-- Right Side Branding (16:9 large preview) -->
  <g opacity="0.95">
    <text x="1025" y="280" text-anchor="middle" fill="#fbbf24" font-family="'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="800" letter-spacing="2.5">AGENDAMENTO ONLINE</text>
    <text x="1025" y="325" text-anchor="middle" fill="#ffffff" font-family="'Segoe UI', Roboto, sans-serif" font-size="24" font-weight="800" letter-spacing="2">SEM FILAS</text>
    <line x1="915" y1="360" x2="1135" y2="360" stroke="#f59e0b" stroke-width="1.5" opacity="0.4" />
    <text x="1025" y="390" text-anchor="middle" fill="#a89785" font-family="'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="500">Atendimento com Hora Marcada</text>
    <text x="1025" y="420" text-anchor="middle" fill="#22c55e" font-family="'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700">WhatsApp: (11) 94008-9101</text>
  </g>

  <!-- ============================================================ -->
  <!-- CENTER SQUARE EMBLEM (Centered at 600, 315, Diameter: 570px) -->
  <!-- WhatsApp 1:1 Crop is exactly the center 630x630 area!         -->
  <!-- ============================================================ -->
  <g id="centerBadge" filter="url(#crispShadow)">
    <!-- Outer Heavy Metallic Gold Bezel -->
    <circle cx="600" cy="315" r="285" fill="url(#badgeInner)" stroke="url(#goldBorder)" stroke-width="15" />
    <!-- Inner Accent Ring -->
    <circle cx="600" cy="315" r="268" fill="none" stroke="#fbbf24" stroke-width="2.5" opacity="0.7" />

    <!-- 1. ROYAL BARBER CROWN -->
    <g transform="translate(600, 150)" fill="url(#goldMetallic)" stroke="#000000" stroke-width="2">
      <!-- Crown Base Band -->
      <path d="M -130,55 Q 0,45 130,55 L 125,72 Q 0,62 -125,72 Z" />
      
      <!-- Jewels on Crown Base -->
      <circle cx="-90" cy="62" r="5" fill="#ffffff" stroke="#000000" stroke-width="1" />
      <circle cx="-45" cy="59" r="5" fill="#fef08a" stroke="#000000" stroke-width="1" />
      <circle cx="0" cy="58" r="6" fill="#ffffff" stroke="#000000" stroke-width="1.5" />
      <circle cx="45" cy="59" r="5" fill="#fef08a" stroke="#000000" stroke-width="1" />
      <circle cx="90" cy="62" r="5" fill="#ffffff" stroke="#000000" stroke-width="1" />

      <!-- Crown Body with 5 Royal Points -->
      <path d="M -125,55 
               C -140,20 -115,-15 -85,15 
               C -75,-5 -45,-30 -35,25 
               C -25,-15 0,-65 0,-65 
               C 0,-65 25,-15 35,25 
               C 45,-30 75,-5 85,15 
               C 115,-15 140,20 125,55 
               Z" />
      
      <!-- Orbs at peaks -->
      <circle cx="-85" cy="12" r="8" fill="#fffbeb" stroke="#000000" stroke-width="1.5" />
      <circle cx="0" cy="-65" r="11" fill="#ffffff" stroke="#000000" stroke-width="2" />
      <circle cx="85" cy="12" r="8" fill="#fffbeb" stroke="#000000" stroke-width="1.5" />
    </g>

    <!-- 2. HIGH-IMPACT CRISP BANNER: 'BARBEARIA' -->
    <g transform="translate(600, 255)">
      <!-- Solid Black Luxury Ribbon with Gold Border -->
      <path d="M -155,-17 L 155,-17 Q 165,0 155,17 L -155,17 Q -165,0 -155,-17 Z" 
            fill="#050302" stroke="url(#goldBorder)" stroke-width="3" />
      <!-- Sharp, Bold All-Caps 'BARBEARIA' in Pure White for Maximum Contrast -->
      <text x="0" y="6" text-anchor="middle" fill="#ffffff" 
            font-family="'Segoe UI', Roboto, 'Arial Black', sans-serif" 
            font-size="18" font-weight="900" letter-spacing="6">
        BARBEARIA
      </text>
    </g>

    <!-- 3. MASSIVE, ULTRA-BOLD, RAZOR-SHARP 'GUGA' -->
    <g transform="translate(600, 395)">
      <!-- Outer Black Stroke for Sharp Cutout -->
      <text x="0" y="0" text-anchor="middle" 
            font-family="'Arial Black', Impact, 'Trebuchet MS', sans-serif" 
            font-size="112" font-weight="900" letter-spacing="4"
            fill="#000000" stroke="#000000" stroke-width="20" stroke-linejoin="round">
        GUGA
      </text>
      <!-- Outer Gold Outline -->
      <text x="0" y="0" text-anchor="middle" 
            font-family="'Arial Black', Impact, 'Trebuchet MS', sans-serif" 
            font-size="112" font-weight="900" letter-spacing="4"
            fill="none" stroke="url(#goldBorder)" stroke-width="10" stroke-linejoin="round">
        GUGA
      </text>
      <!-- Inner Deep 24k Gold Solid Fill -->
      <text x="0" y="0" text-anchor="middle" 
            font-family="'Arial Black', Impact, 'Trebuchet MS', sans-serif" 
            font-size="112" font-weight="900" letter-spacing="4"
            fill="url(#goldMetallic)">
        GUGA
      </text>
    </g>

    <!-- 4. BOTTOM TRADITION SUBTITLE -->
    <g transform="translate(600, 460)">
      <text x="0" y="0" text-anchor="middle" fill="#fbbf24" 
            font-family="'Segoe UI', Arial, sans-serif" 
            font-size="13" font-weight="800" letter-spacing="4">
        ★ VILA BANCÁRIA ★
      </text>
    </g>
  </g>
</svg>
  `;
}

async function buildAll() {
  const svg = getCleanEmblemSvg();

  // 1. Render 1200x630
  const buffer1200 = await sharp(Buffer.from(svg))
    .resize(1200, 630)
    .sharpen({ sigma: 1.2, m1: 1.2, m2: 0.5 })
    .png({ quality: 92, compressionLevel: 8 })
    .toBuffer();

  // Save to target OG locations with new v5 name!
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga-v5.png'), buffer1200);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga.png'), buffer1200);

  // 2. Center square 630x630 extracted and resized to 80x80 and 60x60
  await sharp(buffer1200)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(80, 80)
    .sharpen({ sigma: 0.8 })
    .toFile(path.join(__dirname, '..', 'clean-80.png'));

  await sharp(buffer1200)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(60, 60)
    .sharpen({ sigma: 0.8 })
    .toFile(path.join(__dirname, '..', 'clean-60.png'));

  // 3. Update BarberEmblem logo and icons!
  const squareIcon = await sharp(buffer1200)
    .extract({ left: (1200 - 630) / 2, top: 0, width: 630, height: 630 })
    .resize(512, 512)
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'images', 'logo-guga-gold.png'), squareIcon);

  const icon64 = await sharp(squareIcon).resize(64, 64).sharpen({ sigma: 0.8 }).png().toBuffer();
  const apple180 = await sharp(squareIcon).resize(180, 180).sharpen({ sigma: 0.8 }).png().toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'icon.png'), icon64);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'icon.png'), icon64);
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'app', 'apple-icon.png'), apple180);

  console.log('✅ og-barbearia-guga-v5.png generated successfully, size:', buffer1200.length, 'bytes');
}

buildAll().catch(console.error);
