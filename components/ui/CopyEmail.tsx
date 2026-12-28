'use client';
import { useState } from 'react';
import { site } from '@/content/site';
import { Button } from './Magnetic';

export function CopyEmail({ solid }: { solid?: boolean }) {
  const [text, setText] = useState('Copy email');
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setText('Email copied'); } catch { setText(site.email); }
    setTimeout(() => setText('Copy email'), 3000);
  };
  return <Button solid={solid} onClick={copy}><span aria-live="polite">{text}</span></Button>;
}
