import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', 'public', 'icons');
mkdirSync(root, { recursive: true });

const fg = '#3a0d12';
const accent = '#d6336c';
const accent2 = '#b21f54';
const lightBg = '#fff5f5';

function svgAny() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="SelaCode">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accent2}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="96" ry="96" fill="url(#g)"/>
  <g fill="${lightBg}">
    <rect x="80"  y="80"  width="80" height="80" rx="14"/>
    <rect x="100" y="100" width="40" height="40" rx="6" fill="${accent}"/>
    <rect x="352" y="80"  width="80" height="80" rx="14"/>
    <rect x="372" y="100" width="40" height="40" rx="6" fill="${accent}"/>
    <rect x="80"  y="352" width="80" height="80" rx="14"/>
    <rect x="100" y="372" width="40" height="40" rx="6" fill="${accent}"/>
  </g>
  <g fill="${lightBg}">
    <rect x="200" y="200" width="20" height="20"/>
    <rect x="240" y="200" width="20" height="20"/>
    <rect x="280" y="200" width="20" height="20"/>
    <rect x="200" y="240" width="20" height="20"/>
    <rect x="280" y="240" width="20" height="20"/>
    <rect x="200" y="280" width="20" height="20"/>
    <rect x="240" y="280" width="20" height="20"/>
    <rect x="280" y="280" width="20" height="20"/>
    <rect x="320" y="240" width="20" height="20"/>
    <rect x="320" y="280" width="20" height="20"/>
    <rect x="320" y="200" width="20" height="20"/>
    <rect x="200" y="320" width="20" height="20"/>
    <rect x="240" y="320" width="20" height="20"/>
  </g>
  <g fill="none" stroke="${lightBg}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round">
    <path d="M250 360 C 215 330, 195 305, 220 280 C 245 255, 290 270, 295 240 C 300 210, 270 195, 240 200"/>
  </g>
</svg>`;
}

function svgMaskable() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="SelaCode">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accent2}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <g transform="translate(96 96) scale(0.625)">
    <g fill="${lightBg}">
      <rect x="80"  y="80"  width="80" height="80" rx="14"/>
      <rect x="100" y="100" width="40" height="40" rx="6" fill="${accent}"/>
      <rect x="352" y="80"  width="80" height="80" rx="14"/>
      <rect x="372" y="100" width="40" height="40" rx="6" fill="${accent}"/>
      <rect x="80"  y="352" width="80" height="80" rx="14"/>
      <rect x="100" y="372" width="40" height="40" rx="6" fill="${accent}"/>
    </g>
    <g fill="${lightBg}">
      <rect x="200" y="200" width="20" height="20"/>
      <rect x="240" y="200" width="20" height="20"/>
      <rect x="280" y="200" width="20" height="20"/>
      <rect x="200" y="240" width="20" height="20"/>
      <rect x="280" y="240" width="20" height="20"/>
      <rect x="200" y="280" width="20" height="20"/>
      <rect x="240" y="280" width="20" height="20"/>
      <rect x="280" y="280" width="20" height="20"/>
      <rect x="320" y="240" width="20" height="20"/>
      <rect x="320" y="280" width="20" height="20"/>
      <rect x="320" y="200" width="20" height="20"/>
      <rect x="200" y="320" width="20" height="20"/>
      <rect x="240" y="320" width="20" height="20"/>
    </g>
    <g fill="none" stroke="${lightBg}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round">
      <path d="M250 360 C 215 330, 195 305, 220 280 C 245 255, 290 270, 295 240 C 300 210, 270 195, 240 200"/>
    </g>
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
  { file: 'apple-touch-icon.png', size: 180, source: svg }
];

for (const t of targets) {
  await sharp(Buffer.from(t.source)).resize(t.size, t.size).png().toFile(resolve(root, t.file));
}

console.log('Icons written to', root);
