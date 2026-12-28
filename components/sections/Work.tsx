'use client';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createPortal } from 'react-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Rise, Title } from '@/components/ui/Reveal';
import { Ripple } from '@/components/ui/Ripple';
import { lockScroll } from '@/components/ui/SmoothScroll';
import { projects, type Project } from '@/content/site';
import { calm, stage } from '@/lib/motion';
import { CaseStudy } from './CaseStudy';

const ease = [0.22, 1, 0.36, 1] as const;

export function Work() {
  const root = useRef<HTMLElement>(null), track = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<Project | null>(null); const [ready, setReady] = useState(false);

  // Wide screens: the section holds still and the projects move sideways
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1000px) and (prefers-reduced-motion: no-preference)', () => {
      const far = () => track.current!.scrollWidth - innerWidth;
      const move = gsap.to(track.current, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${far()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      gsap.utils.toArray<HTMLElement>('.shift', track.current!).forEach(el => gsap.fromTo(el, { xPercent: -2 }, { xPercent: 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } }));
    });
    return () => mm.revert();
  }, []);

  // The open project is kept in the address, so Back closes it and links work
  useEffect(() => {
    const read = () => setOpen(projects.find(p => '#' + p.slug === location.hash) || null);
    read(); setReady(true); addEventListener('popstate', read); return () => removeEventListener('popstate', read);
  }, []);
  const show = (p: Project) => { history.pushState(null, '', '#' + p.slug); setOpen(p); };
  const close = useCallback(() => { history.replaceState(null, '', location.pathname + location.search); setOpen(null); }, []);
  useEffect(() => { lockScroll(!!open); stage.paused = !!open; }, [open]);

  return (
    <section id="work" ref={root} data-form className="overflow-clip py-[var(--section)] wide:py-0 wide:flex wide:h-svh wide:items-center">
      <ul ref={track} className="grid gap-20 px-[var(--gutter)] wide:flex wide:w-max wide:items-center wide:gap-[5vw]">
        <li className="wide:w-[30vw]"><Title text="Selected work" className="text-[clamp(3.25rem,7.4vw,8rem)] leading-[0.92] tracking-[-0.03em]" /><Rise i={2} className="mt-6 max-w-[24em] text-white/75">Three products from 2026. Open one to try its main idea, not just read about it.</Rise></li>
        {projects.map(p => (
          <li key={p.slug} className="wide:w-[min(56vw,104svh)]">
            <article data-cursor="View" className="group relative">
              <motion.div layoutId={`shot-${p.slug}`} transition={{ duration: 0.9, ease }} data-frame className="relative aspect-[16/10] overflow-hidden rounded-xl bg-surface">
                <img src={p.image} width={1600} height={1000} alt={p.alt} loading="lazy" className="shift size-full scale-[1.05] object-cover" />
                <Ripple src={p.image} />
              </motion.div>
              <div className="mt-5 grid gap-x-8 gap-y-1 sm:grid-cols-[auto_1fr_auto] sm:items-baseline">
                <h3 className="display text-[clamp(2rem,3vw,3rem)] leading-none"><button type="button" onClick={() => show(p)} className="after:absolute after:inset-0 after:content-['']" aria-haspopup="dialog">{p.name}</button></h3>
                <p className="text-white/75">{p.line}</p><p className="label">{p.role.split(',')[0]}, {p.year}</p>
              </div>
            </article>
          </li>))}
      </ul>
      {ready && open && createPortal(<Panel key={open.slug} p={open} close={close} />, document.body)}
    </section>
  );
}

function Panel({ p, close }: { p: Project; close: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null; box.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>('a[href],button,input')], a = all[0], z = all[all.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === box.current)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    addEventListener('keydown', key); return () => { removeEventListener('keydown', key); before?.focus({ preventScroll: true }); };
  }, [close]);
  const fast = calm() ? 0.01 : 0.6;
  return (
    <motion.div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={p.name} data-lenis-prevent className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-bg outline-none"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: fast, ease }}>
      <div className="gutter sticky top-0 z-10 flex h-18 items-center justify-between bg-bg/90 backdrop-blur"><span>{p.name}</span><button type="button" onClick={close} className="min-h-11 rounded-full border border-white/25 px-5 hover:border-text">Close</button></div>
      <div className="gutter mx-auto max-w-[1500px] pt-8">
        <h2 className="display mb-3 text-huge">{p.name}</h2><p className="mb-10 text-lead text-white/75">{p.line}</p>
        <motion.div layoutId={`shot-${p.slug}`} transition={{ duration: calm() ? 0.01 : 0.9, ease }} className="aspect-[16/10] overflow-hidden rounded-xl bg-surface"><img src={p.image} width={1600} height={1000} alt={p.alt} className="size-full object-cover" /></motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: calm() ? 0 : 0.35, duration: fast, ease }}><CaseStudy p={p} sub="h3" /></motion.div>
    </motion.div>
  );
}
