'use client';

import { useEffect, useRef, useState } from 'react';
import { useI18n } from './Lang';
import { clearHistory, HistoryItem, loadHistory, pushHistory, saveHistory } from '@/lib/history';

export function History({ onPick, current }: { onPick: (t: string) => void; current: string }) {
  const { t } = useI18n();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const lastPushed = useRef('');
  useEffect(() => {
    setItems(loadHistory());
  }, []);

  useEffect(() => {
    const value = current.trim();
    if (!value || value === lastPushed.current) return;
    const t = setTimeout(() => {
      setItems((cur) => {
        const next = pushHistory(cur, value);
        saveHistory(next);
        lastPushed.current = value;
        return next;
      });
    }, 1200);
    return () => clearTimeout(t);
  }, [current]);

  function clear() {
    clearHistory();
    setItems([]);
    lastPushed.current = '';
  }

  return (
    <section className="card" aria-labelledby="history-title">
      <div className="topbar" style={{ padding: 0 }}>
        <h2 id="history-title" style={{ margin: 0, fontSize: '1rem' }}>{t('history')}</h2>
        {items.length > 0 && (
          <button type="button" onClick={clear} className="no-print">{t('clearHistory')}</button>
        )}
      </div>
      <div className="history" style={{ marginTop: '0.6rem' }}>
        {items.length === 0 && <p className="muted">{t('historyEmpty')}</p>}
        {items.map((it) => (
          <div key={`${it.at}-${it.text}`} className="history-item">
            <span className="text" title={it.text}>{it.text}</span>
            <button type="button" onClick={() => onPick(it.text)}>{t('reuse')}</button>
          </div>
        ))}
      </div>
    </section>
  );
}
