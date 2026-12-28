'use client';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createPortal } from 'react-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Rise, Title } from '@/components/ui/Reveal';
import { Ripple } from '@/components/ui/Ripple';
import { lockScroll, scrollTo } from '@/components/ui/SmoothScroll';
import { projects, type Project } from '@/content/site';
import { calm, stage } from '@/lib/motion';
import { CaseStudy } from './CaseStudy';

const ease = [0.22, 1, 0.36, 1] as const, EASE = 'cubic-bezier(.22,1,.36,1)';

/** The flight: the camera starts before the first project and ends just past the last. One unit is one project. */
const START = -1.45, END = projects.length - 1 + 0.6, GAP = 2.7;
/** Slows down near each project, so there is time to look and click. */
const dwell = (u: number) => u - (Math.sin(u * Math.PI * 2) / (Math.PI * 2)) * 0.82;
/** Where each project sits: x and y as a part of the screen. */
const SPOT = [[-0.1, -0.02], [0.11, 0], [-0.07, -0.02]];
/** The smaller screens around a project: x, y, distance behind it, width. */
const AROUND = [[0.66, -0.4, 0.75, 0.36], [0.98, 0.42, 1.25, 0.4], [-1.05, -0.5, 1.45, 0.42], [-0.62, 0.52, -0.95, 0.24]];
const canFly = '(prefers-reduced-motion: no-preference) and (min-height: 480px)';

type Origin = { left: number; top: number; width: number; height: number } | null;

export function Work() {
  const root = useRef<HTMLElement>(null), heading = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), goTo = useRef<(i: number, then?: () => void) => void>(() => {});
  const [open, setOpen] = useState<Project | null>(null); const [ready, setReady] = useState(false); const [now, setNow] = useState(-1);
  const from = useRef<Origin>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(), el = root.current!;
    mm.add(canFly, () => {
      const cards = [...el.querySelectorAll<HTMLElement>('[data-z]')].map(node => ({ node, z: +node.dataset.z!, x: +node.dataset.x!, y: +node.dataset.y!, main: node.dataset.main !== undefined }));
      let cam = START, wanted = START, mx = 0, my = 0, current = -2, live = false;
      const trigger = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: t => { wanted = START + t.progress * (END - START); }, onRefresh: t => { wanted = START + t.progress * (END - START); } });
      const tick = (_: number, ms: number) => {
        const box = el.getBoundingClientRect(), H = innerHeight, W = document.documentElement.clientWidth, dt = Math.min(0.05, ms / 1000);
        stage.swarm = box.top < H * 0.55 && box.bottom > H * 0.75 ? 1 : 0;
        const k = 1 - Math.exp(-dt * 5); stage.aside += (stage.asideTo - stage.aside) * k; if (Math.abs(stage.aside) < 0.001) stage.aside = 0;
        const seen = box.top < H && box.bottom > 0; if (!seen && !live) return; live = seen;
        cam += (wanted - cam) * (1 - Math.exp(-dt * 12)); mx += (stage.mx - mx) * k; my += (stage.my - my) * k;
        const at = cam < -0.5 ? cam : dwell(cam), tall = W < 820; stage.flight = at;

        // Opening a project moves the whole scene into the space on the right
        const small = 1 - stage.aside * 0.94, cx = W / 2 + (stage.aside * W) / 2, cy = H * (tall ? 0.42 : 0.44);
        const intro = Math.min(1, Math.max(0, (cam + 1.16) / 0.3)); // the projects wait until the heading has gone past
        const put = (node: HTMLElement, x: number, y: number, d: number, far: number, light = intro) => {
          const shown = d > -0.8 && d < far;
          if (!shown) { if (node.style.visibility !== 'hidden') node.style.visibility = 'hidden'; return 0; }
          const s = 1 / (1 + d), o = Math.min(1, (far - d) / 1.6, (d + 0.74) / 0.4) * light;
          node.style.visibility = o > 0.01 ? 'visible' : 'hidden'; node.style.opacity = String(Math.max(0, o)); node.style.pointerEvents = o > 0.5 && d < 4 ? 'auto' : 'none'; node.style.zIndex = String(Math.round(1000 - d * 100));
          node.style.transform = `translate3d(${cx + (x * W * s - mx * 26 * s) * small}px, ${cy + (y * H * s - my * 18 * s) * small}px, 0) translate(-50%, -50%) scale(${s * small})`;
          return o;
        };
        for (const c of cards) put(c.node, c.x * (tall && c.main ? 0 : 1), c.y, c.z - at * GAP, c.main ? 6.6 : 5.6);
        const h = heading.current!; put(h, 0, 0, (-1.36 - at) * GAP, 9, 1);
        if (h.style.visibility === 'hidden') { h.style.visibility = 'visible'; h.style.opacity = '0'; h.style.pointerEvents = 'none'; } // still there for screen readers
        const next = at > -0.55 && at < projects.length - 0.62 ? Math.max(0, Math.round(at)) : -1;
        if (next !== current) { current = next; setNow(next); }
        bar.current!.style.opacity = String(box.top < H * 0.3 && box.bottom > H * 0.9 ? 1 - Math.min(1, stage.aside * 4) : 0);
      };
      gsap.ticker.add(tick);
      goTo.current = (i, then) => {
        const y = trigger.start + ((i - START) / (END - START)) * (trigger.end - trigger.start), far = Math.abs(cam - i);
        if (far < 0.14) then?.(); else scrollTo(y, then, Math.min(1.5, 0.7 + far * 0.5));
      };
      return () => { gsap.ticker.remove(tick); trigger.kill(); stage.swarm = 0; stage.flight = 0; stage.aside = 0; goTo.current = (_, then) => then?.(); cards.forEach(c => c.node.removeAttribute('style')); heading.current?.removeAttribute('style'); };
    });
    if (!matchMedia(canFly).matches) goTo.current = (_, then) => then?.();
    return () => mm.revert();
  }, []);

  // The open project is kept in the address, so Back closes it and links work
  useEffect(() => {
    const read = () => setOpen(projects.find(p => '#' + p.slug === location.hash) || null);
    read(); setReady(true); addEventListener('popstate', read); return () => removeEventListener('popstate', read);
  }, []);
  const show = (i: number) => goTo.current(i, () => {
    const r = root.current!.querySelector(`[data-main="${i}"]`)?.getBoundingClientRect();
    from.current = r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null;
    history.pushState(null, '', '#' + projects[i].slug); setOpen(projects[i]);
  });
  const close = useCallback(() => { history.replaceState(null, '', location.pathname + location.search); setOpen(null); }, []);
  useEffect(() => {
    lockScroll(!!open);
    // Wide screens keep the scene visible beside the project. Elsewhere it is covered, so it can rest.
    const beside = innerWidth >= 1000 && matchMedia(canFly).matches;
    stage.asideTo = open && beside ? 0.7 : 0; stage.paused = !!open && !beside;
    const id = setTimeout(() => dispatchEvent(new Event('cursor:look')), 60); return () => clearTimeout(id);
  }, [open]);

  return (
    <section id="work" ref={root} data-form className="flight">
      <div className="flight-pin">
        <div ref={heading} className="flight-title"><Title text="Selected work" className="text-[clamp(3.5rem,11vw,12rem)] leading-[0.9] tracking-[-0.03em]" /><Rise i={2} className="mt-5 text-lead text-white/75">Three products from 2026. Scroll to fly through them, and open one to try it.</Rise></div>
        <ul className="flight-list">{projects.map((p, i) => (
          <li key={p.slug}>
            <div className="flight-card" data-main={i} data-z={i * GAP} data-x={SPOT[i % 3][0]} data-y={SPOT[i % 3][1]} data-cursor="View" data-frame onClick={() => show(i)}>
              <img src={p.image} width={1600} height={1000} alt={p.alt} loading="lazy" className="size-full object-cover" /><Ripple src={p.image} />
            </div>
            <div className={`flight-info ${now === i ? 'is-now' : ''}`}>
              <h3 className="display text-[clamp(2.75rem,6vw,6rem)] leading-[0.9] tracking-[-0.02em]"><button type="button" onClick={() => show(i)} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) goTo.current(i); }} aria-haspopup="dialog">{p.name}</button></h3>
              <div><p>{p.line}</p><p className="label mt-1">{p.role.split(',')[0]}, {p.year}</p></div>
            </div>
          </li>))}</ul>
        <div aria-hidden="true">{projects.flatMap((p, i) => p.screens.map((src, n) => {
          const [x, y, back, w] = AROUND[n % AROUND.length], side = i % 2 ? -1 : 1;
          return <div key={src} className="flight-card flight-small" style={{ '--w': w } as React.CSSProperties} data-z={i * GAP + back} data-x={x * side} data-y={y} data-cursor="View" data-frame onClick={() => show(i)}><img src={src} width={960} height={600} alt="" loading="lazy" className="size-full object-cover" /></div>;
        }))}</div>
        <div ref={bar} className="flight-bar"><span className="tabular-nums" aria-hidden="true">{now >= 0 ? `${now + 1} of ${projects.length}` : ''}</span><button type="button" onClick={() => scrollTo(document.getElementById('about')!)} className="min-h-11 rounded-full bg-text px-5 font-medium text-bg transition-colors duration-500 hover:bg-accent">Skip to About</button></div>
      </div>
      {ready && open && createPortal(<Panel key={open.slug} p={open} close={close} from={from} />, document.body)}
    </section>
  );
}

function Panel({ p, close, from }: { p: Project; close: () => void; from: React.RefObject<Origin> }) {
  const box = useRef<HTMLDivElement>(null), shot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null; box.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>('a[href],button,input')], a = all[0], z = all[all.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === box.current)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    addEventListener('keydown', key); return () => { removeEventListener('keydown', key); before?.focus({ preventScroll: true }); };
  }, [close]);

  // The picture you pressed travels to its place in the panel
  useEffect(() => {
    const a = from.current, el = shot.current; from.current = null; if (!a || !el || calm()) return;
    const b = el.getBoundingClientRect(), ghost = el.querySelector('img')!.cloneNode() as HTMLImageElement;
    ghost.alt = ''; ghost.setAttribute('aria-hidden', 'true'); ghost.className = 'fixed z-[60] rounded-xl object-cover pointer-events-none max-w-none';
    Object.assign(ghost.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px', transformOrigin: '0 0' });
    document.body.append(ghost); el.style.opacity = '0';
    const run = ghost.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: 'none' }], { duration: 850, easing: EASE });
    const done = () => { el.style.opacity = ''; ghost.remove(); }; run.onfinish = done; run.oncancel = done;
    return () => { run.cancel(); };
  }, [from]);

  const fast = calm() ? 0.01 : 0.6;
  return (
    <>
      <div className="panel-rest fixed inset-0 z-[49]" data-cursor="Close" onClick={close} aria-hidden="true" />
      <motion.div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={p.name} data-lenis-prevent className="panel fixed inset-y-0 left-0 z-50 w-full overflow-y-auto overscroll-contain bg-bg outline-none"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: fast, ease }}>
        <div className="gutter sticky top-0 z-10 flex h-18 items-center justify-between bg-bg/90 backdrop-blur"><span>{p.name}</span><button type="button" onClick={close} className="min-h-11 rounded-full border border-white/25 px-5 hover:border-text">Close</button></div>
        <div className="gutter mx-auto max-w-[1500px] pt-4">
          <div ref={shot} className="aspect-[16/10] overflow-hidden rounded-xl bg-surface"><img src={p.image} width={1600} height={1000} alt={p.alt} className="size-full object-cover" /></div>
          <h2 className="display mb-3 mt-12 text-huge">{p.name}</h2><p className="text-lead text-white/75">{p.line}</p>
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: calm() ? 0 : 0.35, duration: fast, ease }}><CaseStudy p={p} sub="h3" /></motion.div>
      </motion.div>
    </>
  );
}
