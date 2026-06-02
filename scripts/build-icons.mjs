import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', 'public', 'icons');
mkdirSync(root, { recursive: true });

const source = resolve(root, 'seladevslogo.png');
const meta = await sharp(source).metadata();
if (!meta.width || !meta.height) throw new Error('Could not read seladevslogo.png');

const srcBuf = await sharp(source).png().toBuffer();
const srcB64 = srcBuf.toString('base64');

const accent = '#d6336c';
const accent2 = '#b21f54';
const wine = '#2a060d';

function svgAny() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" role="img" aria-label="selacode by seladevs">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accent2}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="96" ry="96" fill="url(#g)"/>
  <image x="96" y="56" width="320" height="320" xlink:href="data:image/png;base64,${srcB64}"/>
  <text x="256" y="448" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif" font-weight="800" font-size="46" letter-spacing="2" fill="#fff">SELACODE</text>
  <text x="256" y="486" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif" font-weight="500" font-size="22" letter-spacing="3" fill="#fff" opacity="0.85">BY SELADEVS</text>
</svg>`;
}

function svgMaskable() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" role="img" aria-label="selacode by seladevs">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accent2}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <g transform="translate(64 80) scale(0.535)">
    <image x="0" y="0" width="320" height="320" xlink:href="data:image/png;base64,${srcB64}"/>
    <text x="160" y="392" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif" font-weight="800" font-size="86" letter-spacing="3" fill="#fff">SELACODE</text>
    <text x="160" y="438" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif" font-weight="500" font-size="40" letter-spacing="6" fill="#fff" opacity="0.85">BY SELADEVS</text>
  </g>
</svg>`;
}

const svg = svgAny();
const maskable = svgMaskable();
writeFileSync(resolve(root, 'icon.svg'), svg);
writeFileSync(resolve(root, 'icon-maskable.svg'), maskable);

const targets = [
  { file: 'icon-192.png', size: 192, source: svg },
  { file: 'icon-512.png', size: 512, source: svg },
  { file: 'icon-maskable-512.png', size: 512, source: maskable },
  { file: 'apple-touch-icon.png', size: 180, source: svg },
  { file: 'selacode-og.png', size: 1200, source: svg }
];

for (const t of targets) {
  await sharp(Buffer.from(t.source)).resize(t.size, t.size).png().toFile(resolve(root, t.file));
}

console.log('Icons regenerated from seladevslogo.png →', root);
