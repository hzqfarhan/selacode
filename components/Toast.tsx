'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

type ToastTone = 'info' | 'success' | 'error';
interface ToastItem { id: number; text: string; tone: ToastTone }

const ToastCtx = createContext<{ show: (text: string, tone?: ToastTone) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const show = useCallback((text: string, tone: ToastTone = 'info') => {
    const id = ++idRef.current;
    setItems((cur) => [...cur, { id, text, tone }]);
    setTimeout(() => {
      setItems((cur) => cur.filter((x) => x.id !== id));
    }, 2600);
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="toast" data-tone={t.tone}>{t.text}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) {
    return { show: (_text: string, _tone?: ToastTone) => {} };
  }
  return ctx;
}

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    const savedRaw = typeof localStorage !== 'undefined' ? localStorage.getItem('selacode.theme') : null;
    const saved = (savedRaw === 'light' || savedRaw === 'dark') ? savedRaw : null;
    const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const initial: 'light' | 'dark' = saved ?? (mq?.matches ? 'dark' : 'light');
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  function toggle() {
    setTheme((t) => {
      const next = t === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('selacode.theme', next); } catch {}
      return next;
    });
  }

  return { theme, toggle };
}
