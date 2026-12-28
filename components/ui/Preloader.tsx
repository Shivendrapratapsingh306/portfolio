'use client';
import { useEffect, useRef, useState } from 'react';
import { calm } from '@/lib/motion';
import { site } from '@/content/site';

const open = () => { document.documentElement.dataset.open = '1'; dispatchEvent(new Event('site:open')); };

/** Counts to 100 while the 3D scene loads. Never holds the page for more than 2.2 seconds. */
export function Preloader() {
  const num = useRef<HTMLSpanElement>(null); const [state, setState] = useState<'on' | 'leaving' | 'gone'>('on');
  useEffect(() => {
    if (calm() || document.documentElement.dataset.open) { open(); setState('gone'); return; }
    const t0 = performance.now(); let ready = innerWidth < 820, shown = 0, id = 0;
    const onReady = () => { ready = true; }; addEventListener('scene:ready', onReady);
    const tick = (t: number) => {
      const s = (t - t0) / 1000, goal = ready || s > 2 ? 100 : 88 * (1 - Math.exp(-s * 1.9));
      shown += Math.max(0.4, (goal - shown) * 0.13); shown = Math.min(shown, goal);
      if (num.current) num.current.textContent = String(Math.floor(shown));
      if (shown >= 99.9 && s > 0.7) { open(); setState('leaving'); setTimeout(() => setState('gone'), 1000); } else id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(id); removeEventListener('scene:ready', onReady); };
  }, []);
  if (state === 'gone') return null;
  return (
    <div role="status" className={`preloader gutter fixed inset-0 z-[80] flex flex-col justify-between bg-bg py-8 transition-transform duration-1000 ease-out-soft ${state === 'leaving' ? '-translate-y-full' : ''}`}>
      <span className="label">Loading</span>
      <div className="flex items-end justify-between gap-6"><span className="display text-title">{site.name}</span><span ref={num} aria-hidden="true" className="display text-huge tabular-nums">0</span></div>
    </div>
  );
}
