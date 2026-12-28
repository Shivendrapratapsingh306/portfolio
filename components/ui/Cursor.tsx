'use client';
import { useEffect, useRef, useState } from 'react';
import { calm } from '@/lib/motion';

/** A small ring that follows the pointer and grows into a label over things you can open or try. The normal pointer stays visible. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState(''); const [on, setOn] = useState(false);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || calm()) return;
    let x = 0, y = 0, cx = 0, cy = 0, id = 0;
    const move = (e: PointerEvent) => {
      if (!x && !y) { cx = e.clientX; cy = e.clientY; }
      x = e.clientX; y = e.clientY; setOn(true);
      setLabel((e.target as Element).closest?.<HTMLElement>('[data-cursor]')?.dataset.cursor || '');
      if (!id) id = requestAnimationFrame(loop);
    };
    const loop = () => {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      if (ref.current) ref.current.style.transform = `translate(${cx}px, ${cy}px)`;
      id = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const out = () => setOn(false);
    addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', out);
    return () => { cancelAnimationFrame(id); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); };
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[70]">
      <div className={`grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-all duration-500 ease-out-soft ${on ? 'opacity-100' : 'opacity-0'} ${label ? 'size-22 bg-accent text-bg' : 'size-8 border border-white/40'}`}>
        <span className="text-[15px] font-semibold">{label}</span>
      </div>
    </div>
  );
}
