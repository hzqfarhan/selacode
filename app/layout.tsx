import type { Metadata, Viewport } from 'next';
import { I18nProvider } from '@/components/Lang';
import { ToastProvider } from '@/components/Toast';
import { InstallButton } from '@/components/InstallButton';
import { LangSwitcher, ThemeToggle } from '@/components/Lang';
import { SWRegister } from '@/components/SWRegister';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'SelaCode — Offline QR Code Generator',
  description: 'SelaCode generates scannable QR codes for any URL or text, fully offline, installable as a PWA. Red wine dark / pastel red light.',
  applicationName: 'SelaCode',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/icons/icon-192.png', type: 'image/png' }, { url: '/icons/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/icons/icon-192.png' }]
  },
  appleWebApp: {
    capable: true,
    title: 'SelaCode',
    statusBarStyle: 'default'
  },
  formatDetection: { telephone: false }
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffd1d1' },
    { media: '(prefers-color-scheme: dark)', color: '#2a060d' }
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <I18nProvider>
          <ToastProvider>
            <header className="shell" style={{ paddingBottom: 0 }}>
              <div className="topbar">
                <div className="brand">
                  <img src="/icons/seladevslogo.png" alt="" width="36" height="36" style={{ borderRadius: 10 }} />
                  <span>selacode <span className="muted" style={{ fontWeight: 500 }}>by seladevs</span></span>
                </div>
                <div className="controls no-print">
                  <LangSwitcher />
                  <ThemeToggle />
                  <InstallButton />
                </div>
              </div>
            </header>
            <main className="shell">{children}</main>
            <footer className="no-print">
              selacode by seladevs · everything runs locally · no tracking · no servers
            </footer>
            <SWRegister />
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
