'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { debounce } from '@/lib/debounce';
import { contrastRatio } from '@/lib/contrast';
import { downloadBlob, downloadText, ECC, generate, GenerateResult } from '@/lib/qr';
import { shareOrCopy, writeImageToClipboard, writeTextToClipboard } from '@/lib/share';
import { useI18n } from './Lang';
import { useToast } from './Toast';

const ECC_LEVELS: ECC[] = ['L', 'M', 'Q', 'H'];

function safeFilename(text: string) {
  const base = text.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '');
  return (base || 'qrcode').slice(0, 40);
}

function isLikelyUrl(s: string) {
  if (!s) return false;
  return /^(https?:\/\/|www\.)[^\s]+/i.test(s) || /\.[a-z]{2,}(\/|$)/i.test(s);
}

export function QRPanel({ text, setText }: { text: string; setText: (v: string) => void }) {
  const { t } = useI18n();
  const { show } = useToast();

  const [fg, setFg] = useState('#3a0d12');
  const [bg, setBg] = useState('#fff5f5');
  const [ecc, setEcc] = useState<ECC>('M');
  const [margin, setMargin] = useState(4);
  const [render, setRender] = useState<'canvas' | 'svg'>('canvas');
  const [logo, setLogo] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [rendering, setRendering] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const ratio = useMemo(() => contrastRatio(fg, bg), [fg, bg]);
  const lowContrast = ratio !== null && ratio < 4.5;
  const urlWarn = text.length > 0 && !isLikelyUrl(text);

  const doRender = useCallback(async (t: string) => {
    if (!t.trim()) {
      setResult(null);
      return;
    }
    setRendering(true);
    try {
      const effectiveEcc: ECC = logo ? 'H' : ecc;
      const r = await generate(t, { ecc: effectiveEcc, margin, fg, bg, logoDataUrl: logo });
      setResult(r);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed';
      show(msg, 'error');
    } finally {
      setRendering(false);
    }
  }, [bg, ecc, fg, logo, margin, show]);

  const debouncedRender = useMemo(() => debounce(doRender, 150), [doRender]);

  useEffect(() => {
    debouncedRender(text);
  }, [text, debouncedRender]);

  function pickLogo(file: File) {
    if (!file.type.startsWith('image/')) {
      show('Logo must be an image', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(String(reader.result));
    reader.readAsDataURL(file);
  }

  function onDownloadPng() {
    if (!result) return;
    downloadBlob(result.blob, `${safeFilename(text)}.png`);
    show(t('downloaded'), 'success');
  }

  function onDownloadSvg() {
    if (!result) return;
    downloadText(result.svg, `${safeFilename(text)}.svg`, 'image/svg+xml');
    show(t('downloaded'), 'success');
  }

  async function onCopy() {
    if (!result) return;
    try {
      if (typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write) {
        await writeImageToClipboard(result.blob);
        show(t('copiedPng'), 'success');
        return;
      }
    } catch {}
    await writeTextToClipboard(text);
    show(t('copied'), 'success');
  }

  async function onShare() {
    if (!result) return;
    const res = await shareOrCopy({
      title: t('appName'),
      text: text,
      file: { blob: result.blob, name: `${safeFilename(text)}.png`, mime: 'image/png' },
      fallbackText: text
    });
    if (res.method === 'share') show(t('shared'), 'success');
    else if (res.method === 'clipboard-image') show(t('copiedPng'), 'success');
    else if (res.method === 'clipboard-text') show(t('copied'), 'success');
    else show(t('shareUnavailable'), 'error');
  }

  function onPrint() {
    window.print();
  }

  function swapColors() {
    setFg((a) => { setBg(a); return bg; });
  }

  return (
    <section className="card" aria-labelledby="qr-title">
      <h1 id="qr-title" style={{ margin: 0, fontSize: '1.2rem' }}>{t('appName')}</h1>
      <p className="muted" style={{ marginTop: 4 }}>{t('tagline')}</p>

      <div className="row" style={{ marginTop: '1rem' }}>
        <label htmlFor="qr-input">{t('placeholder')}</label>
        <div className="input-wrap">
          <input
            id="qr-input"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoFocus
            enterKeyHint="go"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('placeholder')}
            aria-describedby="qr-warn"
          />
          {text && (
            <button type="button" className="clear" aria-label={t('clear')} onClick={() => setText('')}>×</button>
          )}
        </div>
        {urlWarn && <div id="qr-warn" className="warn">{t('urlWarn')}</div>}
      </div>

      <div className="grid" style={{ marginTop: '1rem' }}>
        <div>
          <div className="row two">
            <div className="row">
              <label htmlFor="fg">{t('fg')}</label>
              <div className="color-row">
                <input id="fg" type="color" value={fg} onChange={(e) => setFg(e.target.value)} aria-label={t('fg')} />
                <span className="hex">{fg.toUpperCase()}</span>
                <button type="button" onClick={swapColors} aria-label={t('swap')}>{t('swap')}</button>
              </div>
            </div>
            <div className="row">
              <label htmlFor="bg">{t('bg')}</label>
              <div className="color-row">
                <input id="bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} aria-label={t('bg')} />
                <span className="hex">{bg.toUpperCase()}</span>
              </div>
            </div>
          </div>
          {lowContrast && <div className="warn" role="alert">{t('contrastWarn')} ({ratio?.toFixed(2)})</div>}

          <div className="row two" style={{ marginTop: '0.6rem' }}>
            <div className="row">
              <label>{t('ecc')}</label>
              <div className="toggle" role="group" aria-label={t('ecc')}>
                {ECC_LEVELS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={ecc === l && !logo}
                    onClick={() => setEcc(l)}
                  >{t(`ecc${l}`)}</button>
                ))}
              </div>
              {logo && <div className="muted">H · 30% (auto)</div>}
            </div>
            <div className="row">
              <label htmlFor="margin">{t('margin')}: {margin}</label>
              <input
                id="margin"
                type="range"
                min={0}
                max={8}
                step={1}
                value={margin}
                onChange={(e) => setMargin(parseInt(e.target.value, 10))}
              />
            </div>
          </div>

          <details className="adv" style={{ marginTop: '0.6rem' }}>
            <summary>{t('advSettings')}</summary>
            <div className="row two" style={{ marginTop: '0.4rem' }}>
              <div className="row">
                <label>{t('render')}</label>
                <div className="toggle" role="group" aria-label={t('render')}>
                  <button type="button" aria-pressed={render === 'canvas'} onClick={() => setRender('canvas')}>{t('renderCanvas')}</button>
                  <button type="button" aria-pressed={render === 'svg'} onClick={() => setRender('svg')}>{t('renderSvg')}</button>
                </div>
              </div>
              <div className="row">
                <label htmlFor="logo-input">{t('logo')}</label>
                <div className="color-row">
                  <input
                    id="logo-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) pickLogo(f);
                    }}
                    style={{ width: 'auto' }}
                  />
                  {logo && (
                    <>
                      <img src={logo} alt="logo" className="logo-preview" />
                      <button type="button" onClick={() => setLogo(null)}>{t('removeLogo')}</button>
                    </>
                  )}
                </div>
                <span className="muted">{t('logoHint')}</span>
              </div>
            </div>
          </details>

          <div className="actions" style={{ marginTop: '1rem' }}>
            <button type="button" className="primary" onClick={onDownloadPng} disabled={!result}>{t('downloadPng')}</button>
            <button type="button" onClick={onDownloadSvg} disabled={!result}>{t('downloadSvg')}</button>
            <button type="button" onClick={onCopy} disabled={!result}>{t('copy')}</button>
            <button type="button" onClick={onShare} disabled={!result}>{t('share')}</button>
            <button type="button" onClick={onPrint} disabled={!result}>{t('print')}</button>
          </div>
        </div>

        <div>
          <div ref={stageRef} className="qr-stage" aria-live="polite">
            {!result && <div className="qr-empty">{t('empty')}</div>}
            {result && render === 'canvas' && (
              <canvas
                ref={(el) => {
                  if (el && result) {
                    el.width = result.canvas.width;
                    el.height = result.canvas.height;
                    const c = el.getContext('2d');
                    c?.drawImage(result.canvas, 0, 0);
                  }
                }}
                className="qr-fade"
                aria-label={`QR code for ${text}`}
              />
            )}
            {result && render === 'svg' && (
              <div
                className="qr-fade"
                aria-label={`QR code for ${text}`}
                style={{ width: '100%', display: 'grid', placeItems: 'center' }}
                dangerouslySetInnerHTML={{ __html: result.svg }}
              />
            )}
            {rendering && <div className="sr-only">Rendering</div>}
          </div>
          <p className="muted no-print" style={{ marginTop: '0.5rem', textAlign: 'center', wordBreak: 'break-all' }}>{text}</p>
        </div>
      </div>
    </section>
  );
}
