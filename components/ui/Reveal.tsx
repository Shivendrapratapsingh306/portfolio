'use client';
import { type CSSProperties, type ElementType, type ReactNode } from 'react';
import { useShown } from '@/lib/motion';

const step = (i: number) => ({ '--i': i }) as CSSProperties;

/** A heading that rises word by word. Screen readers get the plain sentence. */
export function Title({ as: Tag = 'h2', text, className = '', id }: { as?: ElementType; text: string; className?: string; id?: string }) {
  const ref = useShown<HTMLHeadingElement>();
  return (
    <Tag ref={ref} id={id} className={`display ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.split(' ').map((w, i) => <span key={i}><span className="word"><span style={step(i)}>{w}</span></span>{' '}</span>)}</span>
    </Tag>
  );
}
export function Rise({ as: Tag = 'div', i = 0, className = '', children }: { as?: ElementType; i?: number; className?: string; children: ReactNode }) {
  const ref = useShown<HTMLDivElement>();
  return <Tag ref={ref} className={`rise ${className}`} style={step(i)}>{children}</Tag>;
}
