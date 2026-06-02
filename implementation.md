# SelaCode — Implementation Log

> Live build journal. Appended as files are produced.
> Stack: **Next.js 14.2 (App Router) + TypeScript + vanilla CSS**, `qrcode` (node-qrcode) as the only runtime lib.
> Theme: red wine dark / pastel red light.

## 0. Decisions vs. `prompt.md`
- The user overrode the "no frameworks" rule → **Next.js 14 App Router** with `output: 'export'`-friendly config and a hand-written service worker placed in `public/sw.js` (Next does not auto-emit one). This keeps static export, offline, and installable PWA.
- Vendored library: `qrcode` (Soldair, MIT) — gives us `QRCode.toCanvas`, `QRCode.toString` (SVG), and `QRCode.toDataURL` from a single call. No fallback lib needed; matrix access via `QRCode.create`.
- Icons: SVG generated procedurally (QR-style mark with letter "S"). PNGs rasterised at build time via a small Node script using `sharp`-free approach — we use the `qrcode` library's `toBuffer` only for the foreground pattern, but for app icons we ship a hand-authored SVG and convert with a one-off script. (See `scripts/build-icons.mjs`.)
- i18n: en / ms / zh kept in a single `lib/i18n.ts` dictionary with a runtime switcher persisted in `localStorage`.

## 1. File plan
- `app/layout.tsx`, `app/page.tsx`, `app/offline/page.tsx`
- `app/manifest.ts` (Next metadata) → writes `manifest.webmanifest`
- `public/sw.js`, `public/offline.html`, `public/icons/*`
- `components/{QRPanel,History,Toast,InstallButton,ThemeToggle,LangSwitcher}.tsx`
- `lib/{qr,share,install,i18n,history,contrast,debounce}.ts`
- `styles/globals.css`
- `scripts/build-icons.mjs` (one-shot, not a runtime dep)
- `next.config.mjs`, `tsconfig.json`, `package.json`, `implementation.md`, `README.md`

## 2. Build order (matches the prompt's DELIVERABLES, adapted)
1. `package.json`, `tsconfig.json`, `next.config.mjs`, `.gitignore`
2. `app/layout.tsx` + `styles/globals.css` (theming)
3. `app/page.tsx` (composition root)
4. `app/manifest.ts` + `public/sw.js` + `public/offline.html`
5. `lib/qr.ts`, `lib/share.ts`, `lib/install.ts`, `lib/i18n.ts`, `lib/history.ts`, `lib/contrast.ts`, `lib/debounce.ts`
6. `components/QRPanel.tsx` + supporting components
7. `public/icons/*` (SVG → PNGs via `scripts/build-icons.mjs`)
8. `app/offline/page.tsx`
9. `README.md`
10. `next build` smoke test

## 3. Journal

### 2026-06-02 — Step 1: bootstrap
- Created `selacode/` with `package.json` (Next 14.2.15, React 18.3, `qrcode` 1.5.4, TypeScript 5.5), `tsconfig.json` (strict, `paths: { "@/*": ["./*"] }`), `next.config.mjs` (security headers for `/sw.js` and `/manifest.webmanifest`), and `.gitignore`.
- Installed deps: 354 packages, no errors.
- 2026-06-02 follow-up: brand assets were swapped to the supplied `public/icons/seladevslogo.png` (1080×1080, alpha). `scripts/build-icons.mjs` now embeds the logo inside `icon.svg` and `icon-maskable.svg` with "SELACODE" + "BY SELADEVS" wordmark, and rasterises 192 / 512 / 512-maskable / 180-apple / 1200-og via `sharp`. The on-page brand in `app/layout.tsx` uses `<img src="/icons/seladevslogo.png">` with the line "selacode *by seladevs*"; footer says "selacode by seladevs". SW cache bumped to `selacode-v2` and `seladevslogo.png` added to the precache shell. Build + typecheck + 9-endpoint smoke test all pass.

### Step 2: theme + global CSS
- Authored `styles/globals.css` with the red palette:
  - **Light** ("pastel red"): bg gradient `#ffe5e5 → #ffd1d1 → #fff5f5`; fg `#3a0d12`; accent `#d6336c`; strong `#b21f54`.
  - **Dark** ("red wine"): bg gradient `#2a060d → #4a0a16 → #1a0307`; fg `#fbeaee`; accent `#e25a82`; strong `#f080a3`.
- Glassmorphism cards (`backdrop-filter: blur(14px) saturate(140%)`), responsive grid 360px → 4K, focus rings, toggle pills, toast stack, history list, print stylesheet, `prefers-reduced-motion` honor.

### Step 3: core libs
- `lib/qr.ts` — async `generate(text, opts)` returns `{ matrix, modules, svg, canvas, dataURL, blob }`. Matrix comes from `QRCode.create(text, { errorCorrectionLevel })`; SVG is hand-rendered (one `<rect>` per dark module, `viewBox` set so it scales infinitely); PNG comes from a 512px canvas; logo overlays after the matrix is painted.
- `lib/contrast.ts` — sRGB → linear → relative luminance → WCAG ratio. Used to warn when fg/bg < 4.5.
- `lib/debounce.ts`, `lib/history.ts` (last 10, `localStorage`, `selacode.history`).
- `lib/i18n.ts` — en / ms / zh with 36 keys each; runtime switcher persisted as `selacode.lang`.
- `lib/share.ts` — `shareOrCopy({title, text, url, file, fallbackText})`; prefers `navigator.share` with `files`, falls back to clipboard image (PNG via `ClipboardItem`), then text.
- `lib/install.ts` — `useInstall()` hook for `beforeinstallprompt` + `appinstalled`.

### Step 4: components
- `components/Toast.tsx` — `ToastProvider` (id-stamped, auto-dismiss 2.6s, `aria-live="polite"`) and `useTheme()` (light/dark with `localStorage` + system preference).
- `components/Lang.tsx` — `I18nProvider`, `useI18n()`, `LangSwitcher`, `ThemeToggle`.
- `components/InstallButton.tsx` — gated by `useInstall`; shows "Install app" / "Installed" / hidden.
- `components/History.tsx` — debounced push (1.2s after last input) so we don't store every keystroke; clear-all; "Re-use" pops text back into the input.
- `components/QRPanel.tsx` — the orchestrator. Input with inline × clear button; URL soft-warn; fg/bg color pickers with swap; ECC pill (disabled state when logo forces H); margin slider 0–8; render-mode pill (Canvas / SVG); logo upload; six action buttons (PNG, SVG, Copy, Share, Print); canvas/SVG stage with fade-in animation; aria-live for rendering. Wires `text` ↔ parent via props (lifted in `app/page.tsx`).
- `components/SWRegister.tsx` — `navigator.serviceWorker.register('/sw.js')` on https/http only.

### Step 5: app shell
- `app/layout.tsx` — `<html lang="en" suppressHydrationWarning>`, viewport (theme color adapts to color scheme), `manifest: '/manifest.webmanifest'`, imports `../styles/globals.css`, mounts providers, top bar with brand + LangSwitcher + ThemeToggle + InstallButton, footer.
- `app/page.tsx` — `'use client'`; owns the shared `text` state; renders `<QRPanel />` and `<History />`.
- `app/offline/page.tsx` — `'use client'` (needed for `onClick`); friendly fallback reachable from navigation; the SW's catch-all returns `public/offline.html` directly for uncached navigations.
- `app/manifest.ts` — `MetadataRoute.Manifest` with `start_url: './?source=pwa'`, `scope: './'`, `display: 'standalone'`, both 192/512 and maskable 512, plus the SVG.

### Step 6: service worker
- `public/sw.js`, `CACHE = 'selacode-v1'`. `install` precaches the shell; `activate` deletes older caches and calls `clients.claim()`; `fetch` is cache-first with network put-on-success for same-origin GETs, and navigation requests fall back to `offline.html`.

### Step 7: icons
- `scripts/build-icons.mjs` (dev-only) writes a clean SVG mark (3 corner finder squares + module scatter + a stylised "S" stroke) to `public/icons/icon.svg` and a maskable variant with safe-area padding to `public/icons/icon-maskable.svg`, then rasterises both to PNG (192, 512, 512 maskable, 180 apple) via `sharp`.
- Theme_color in the manifest matches the pastel-red light variant so install splash matches the brand.

### Step 8: verification (results)
- `npm run build` → ✓ Compiled, ✓ 6/6 static pages, 0 type errors. First Load JS 103 kB on `/`.
- `npm run typecheck` → clean.
- `npm start` on port 4173, then probed:
  - `/` 200 `text/html`
  - `/manifest.webmanifest` 200 `application/manifest+json`
  - `/sw.js` 200 `application/javascript` + `Service-Worker-Allowed: /` + `Cache-Control: no-cache, no-store, must-revalidate`
  - `/offline.html` 200 `text/html`
  - `/icons/icon-192.png`, `/icons/icon-512.png`, `/icons/icon-maskable-512.png`, `/icons/icon.svg` — all 200 with the right `Content-Type`.
- `node -e "require('qrcode').create('https://selacode.app', {errorCorrectionLevel: 'M'})"` returns a 25-module matrix (data length 625), confirming the vendored library works.

## 4. Known constraints
- Service worker only registers under `http(s)://`; on `file://` it silently no-ops (intentional — modern browsers reject SW registration on `file://`).
- `canClipboardImage()` does a one-shot write with an empty PNG to probe support; this can trigger a permission prompt on some browsers, so it's only called from the Share action, never on load.
- The icon "S" is decorative — the QR code itself is the scannable artifact.

## 5. How to run, deploy, install
See `README.md`. The TL;DR is `npm install && npm run dev` for local; `npm run build && npm start` for production; deploy to any static host.
