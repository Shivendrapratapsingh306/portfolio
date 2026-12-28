'use client';
import { type AnchorHTMLAttributes, type ButtonHTMLAttributes, type PointerEvent, useRef } from 'react';
import { calm } from '@/lib/motion';

const look = (solid?: boolean) => `inline-flex min-h-12 items-center rounded-full px-6 text-[16px] font-medium transition-[transform,background-color,color,border-color] duration-500 ease-out-soft ${solid ? 'bg-text text-bg hover:bg-accent' : 'border border-white/25 bg-bg hover:border-text'}`;

/** Buttons lean a little towards the pointer. */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  return {
    ref,
    onPointerMove: (e: PointerEvent) => {
      const el = ref.current; if (!el || e.pointerType !== 'mouse' || calm()) return;
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.32}px)`;
    },
    onPointerLeave: () => { if (ref.current) ref.current.style.transform = ''; },
  };
}
export function LinkButton({ solid, className = '', ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & { solid?: boolean }) {
  const m = useMagnet<HTMLAnchorElement>(); const out = /^https?:|\.pdf$/.test(p.href || '');
  return <a {...m} {...p} {...(out ? { target: '_blank', rel: 'noopener' } : {})} className={`${look(solid)} ${className}`} />;
}
export function Button({ solid, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { solid?: boolean }) {
  const m = useMagnet<HTMLButtonElement>();
  return <button type="button" {...m} {...p} className={`${look(solid)} ${className}`} />;
}
