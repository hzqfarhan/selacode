'use client';

import { useEffect, useState } from 'react';
import { useI18n } from './Lang';
import { useInstall } from '@/lib/install';

export function InstallButton() {
  const { canInstall, installed, install } = useInstall();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  if (installed) return <button type="button" disabled>{t('installed')}</button>;
  if (!canInstall) return null;
  return (
    <button type="button" className="primary" onClick={() => install()}>
      {t('install')}
    </button>
  );
}
