'use client';
import dynamic from 'next/dynamic';
import { Component, type ReactNode, useEffect, useState } from 'react';
import { calm, stage } from '@/lib/motion';

const Scene = dynamic(() => import('./Scene'), { ssr: false });

/** If 3D fails for any reason, the page carries on without it. */
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { dispatchEvent(new Event('scene:ready')); }
  render() { return this.state.bad ? <Fallback /> : this.props.children; }
}
/** A still picture of the sculpture, for devices that cannot run 3D smoothly. */
const Fallback = () => <img src="images/sculpture.webp" alt="" className="absolute right-[12%] top-[74px] h-[max(185px,calc(100svh-525px))] max-h-[50svh] opacity-80 md:right-[9%] md:max-h-none md:top-1/2 md:h-[78%] md:-translate-y-1/2 md:translate-x-0" />;

/** False when there is no WebGL, or when the browser would have to draw it without a graphics card. */
const has3D = () => {
  try { const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return !!gl; } catch { return false; }
};

export function Stage() {
  const [mode, setMode] = useState<'wait' | 'none' | 'lite' | 'full'>('wait');
  useEffect(() => {
    if (!has3D()) { setMode('none'); dispatchEvent(new Event('scene:ready')); return; }
    const small = innerWidth < 820 || matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 2;
    // Computers load 3D behind the counter. Phones show the page first, then add 3D when they are free.
    let id: ReturnType<typeof setTimeout> | undefined;
    const later = () => { id = setTimeout(() => setMode('lite'), 900); };
    if (!small) id = setTimeout(() => setMode('full'), 60);
    else { dispatchEvent(new Event('scene:ready')); if (document.documentElement.dataset.open) later(); else addEventListener('site:open', later, { once: true }); }

    const sections = () => [...document.querySelectorAll<HTMLElement>('[data-form]')];
    const onScroll = () => {
      let s = 0; const h = innerHeight;
      for (const el of sections()) s += Math.min(1, Math.max(0, (h - el.getBoundingClientRect().top) / h));
      stage.scroll = s;
    };
    const onMove = (e: PointerEvent) => { stage.mx = (e.clientX / innerWidth) * 2 - 1; stage.my = (e.clientY / innerHeight) * 2 - 1; };
    const onHide = () => { stage.paused = document.hidden; };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', onHide); onScroll();
    return () => { clearTimeout(id); removeEventListener('site:open', later); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onHide); };
  }, []);
  return (
    <div className={`pointer-events-none inset-x-0 top-0 -z-10 h-svh ${mode === 'none' ? 'absolute' : 'fixed'}`} aria-hidden="true">
      {mode === 'none' && <Fallback />}
      {(mode === 'lite' || mode === 'full') && <Safe><Scene lite={mode === 'lite'} still={calm()} /></Safe>}
    </div>
  );
}
