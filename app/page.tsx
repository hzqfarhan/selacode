'use client';

import { useState } from 'react';
import { History } from '@/components/History';
import { QRPanel } from '@/components/QRPanel';

export default function Page() {
  const [text, setText] = useState('https://selacode.app');
  return (
    <>
      <QRPanel text={text} setText={setText} />
      <History onPick={setText} current={text} />
    </>
  );
}
