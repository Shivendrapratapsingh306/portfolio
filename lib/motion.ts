'use client';
import { useEffect, useRef } from 'react';

export const calm = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shared between the page and the 3D scene. Plain values, so scrolling never re-renders React. */
export const stage = { scroll: 0, mx: 0, my: 0, paused: false, ready: false, open: false, touched: false, near: false, flight: 0, swarm: 0, aside: 0, asideTo: 0 };

/** Adds the class "shown" the first time an element enters the screen. */
export function useShown<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('shown'); io.disconnect(); } }, { rootMargin: '0px 0px 4% 0px' });
    const go = () => io.observe(el);
    if (document.documentElement.dataset.open) go(); else addEventListener('site:open', go, { once: true });
    return () => { io.disconnect(); removeEventListener('site:open', go); };
  }, []);
  return ref;
}
