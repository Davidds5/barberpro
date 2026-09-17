const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function createOg() {
  const width = 1200;
  const height = 630;
  
  // 1. Resize logo-guga-gold to 380x380
  const logoPath = path.join(__dirname, '..', 'public', 'images', 'logo-guga-gold.png');
  const logoBuffer = await sharp(logoPath)
    .resize(380, 380, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  // 2. Create circular badge background (480x480) with gold border
  const badgeSvg = `
    <svg width="480" height="480" viewBox="0 0 480 480" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="badgeBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#1e1711" />
          <stop offset="70%" stop-color="#120e0a" />
          <stop offset="100%" stop-color="#080605" />
        </radialGradient>
        <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f3d898" />
          <stop offset="50%" stop-color="#d4af37" />
          <stop offset="100%" stop-color="#96721d" />
        </linearGradient>
      </defs>
      <circle cx="240" cy="240" r="235" fill="url(#badgeBg)" stroke="url(#goldRim)" stroke-width="6" />
      <circle cx="240" cy="240" r="222" fill="none" stroke="#d4af37" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.6" />
      <circle cx="240" cy="240" r="214" fill="none" stroke="#5a402a" stroke-width="1" />
    </svg>
  `;
  
  const badgeBuffer = await sharp(Buffer.from(badgeSvg)).png().toBuffer();
  
  // Composite logo inside badge
  const badgeWithLogo = await sharp(badgeBuffer)
    .composite([{ input: logoBuffer, top: 50, left: 50 }])
    .png()
    .toBuffer();
    
  // 3. Create full 1200x630 background
  const bgSvg = `
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#2a1b10" stop-opacity="0.8" />
          <stop offset="50%" stop-color="#120e0a" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#070605" />
        </radialGradient>
        <linearGradient id="goldLine" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#070605" />
          <stop offset="50%" stop-color="#d4af37" />
          <stop offset="100%" stop-color="#070605" />
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bgGlow)" />
      <rect x="20" y="20" width="1160" height="590" fill="none" stroke="#38281a" stroke-width="2" />
      <rect x="28" y="28" width="1144" height="574" fill="none" stroke="#d4af37" stroke-width="1" opacity="0.25" />
      
      {/* Detalhes de cantos */}
      <polygon points="28,28 48,28 28,48" fill="#d4af37" opacity="0.5" />
      <polygon points="1172,28 1152,28 1172,48" fill="#d4af37" opacity="0.5" />
      <polygon points="28,602 48,602 28,582" fill="#d4af37" opacity="0.5" />
      <polygon points="1172,602 1152,602 1172,582" fill="#d4af37" opacity="0.5" />
    </svg>
  `;
  
  const bgBuffer = await sharp(Buffer.from(bgSvg)).png().toBuffer();
  
  // Composite badge at center of 1200x630 (badge is 480x480, center is left: 360, top: 75)
  const outputPath = path.join(__dirname, '..', 'public', 'images', 'og-barbearia-guga.png');
  await sharp(bgBuffer)
    .composite([{ input: badgeWithLogo, top: 75, left: 360 }])
    .png()
    .toFile(outputPath);
    
  console.log('OG Image successfully created at:', outputPath);
}

createOg().catch(console.error);
