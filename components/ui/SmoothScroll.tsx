'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect } from 'react';
import { calm } from '@/lib/motion';

let lenis: Lenis | null = null;
export const lockScroll = (on: boolean) => { if (lenis) { if (on) lenis.stop(); else lenis.start(); } document.documentElement.style.overflow = on ? 'hidden' : ''; };
export const scrollTo = (y: number | HTMLElement, then?: () => void, duration = 1.2) => { if (lenis) { lenis.scrollTo(y, { duration, onComplete: () => then?.() }); return; } if (typeof y === 'number') window.scrollTo(0, y); else y.scrollIntoView(); then?.(); };

export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (calm()) return;
    lenis = new Lenis({ lerp: 0.11, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); lenis?.destroy(); lenis = null; };
  }, []);
  return null;
}
