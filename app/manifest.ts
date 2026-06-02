import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SelaCode — Offline QR Code Generator',
    short_name: 'SelaCode',
    description: 'Generate scannable QR codes from any URL or text. Fully offline, installable.',
    start_url: './?source=pwa',
    scope: './',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#fff5f5',
    theme_color: '#d6336c',
    categories: ['utilities', 'productivity', 'tools'],
    lang: 'en',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
    ]
  };
}
