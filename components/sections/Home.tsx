'use client';
import { useEffect, useState } from 'react';
import { CopyEmail } from '@/components/ui/CopyEmail';
import { LinkButton } from '@/components/ui/Magnetic';
import { Rise, Title } from '@/components/ui/Reveal';
import { scrollTo } from '@/components/ui/SmoothScroll';
import { site } from '@/content/site';

export function Header() {
  return (
    <header className="gutter absolute inset-x-0 top-0 z-30 flex h-20 items-center justify-between gap-6">
      <a href="#top" className="font-medium">Shivendra</a>
      <nav aria-label="Main" className="flex gap-5 sm:gap-8">{[['Work', '#work'], ['About', '#about'], ['Contact', '#contact']].map(([t, h]) => <a key={h} href={h} className="flex min-h-11 items-center underline-offset-8 hover:underline">{t}</a>)}</nav>
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" className="gutter relative flex min-h-svh flex-col justify-end pb-[clamp(28px,5vh,56px)] pt-28">
      <Title as="h1" text={site.name} className="max-w-[7.2em] text-huge" />
      <div className="mt-[clamp(24px,4vh,48px)] flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
        <Rise i={5} className="max-w-[35em]"><p className="text-lead">{site.line}</p><p className="mt-2 text-white/75">{site.intro}</p></Rise>
        <Rise i={7} className="flex flex-wrap gap-3"><LinkButton solid href="#work">View work</LinkButton><LinkButton href={site.resume}>Download resume</LinkButton>{site.booking ? <LinkButton href={site.booking}>Book a call</LinkButton> : <CopyEmail />}</Rise>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" data-form className="gutter section flex min-h-[125svh] flex-col justify-center">
      <div className="max-w-[40rem] max-md:pt-[42svh] min-[1500px]:max-w-[46rem]">
        <Title text="Design that survives being built" className="text-[clamp(2.75rem,6vw,6.5rem)] leading-[0.96] tracking-[-0.025em]" />
        <div className="mt-10 grid gap-5 text-lead">{site.about.map((t, i) => <Rise key={i} i={i}>{t}</Rise>)}</div>
        <Rise className="mt-12 grid gap-8 border-t border-white/15 pt-8 text-[16px] sm:grid-cols-2">
          <div><p className="label mb-3">Studying</p><p>{site.education}</p><p className="mt-3 text-white/75">{site.location}. {site.availability}.</p></div>
          <div><p className="label mb-3">Tools</p><p>{site.tools.join(', ')}</p></div>
        </Rise>
      </div>
    </section>
  );
}

export function Capabilities() {
  return (
    <section data-form className="gutter section">
      <Title text="What I can do for a team" className="max-w-[12em] text-title" />
      <ul className="mt-14 max-w-[1180px]">{site.capabilities.map((c, i) => (
        <Rise as="li" key={c.title} i={i} className="group grid gap-x-10 gap-y-2 border-t border-white/15 py-7 last:border-b md:grid-cols-[1.1fr_1.25fr_0.6fr] md:items-baseline">
          <h3 className="display text-[clamp(2rem,3.6vw,3.5rem)] leading-none transition-[transform,color] duration-700 ease-out-soft group-hover:translate-x-4 group-hover:text-accent">{c.title}</h3><p className="text-white/80">{c.text}</p><p className="text-[15px] text-muted">{c.proof}</p>
        </Rise>))}</ul>
      <div className="mt-[var(--section)] grid items-end gap-12 md:grid-cols-[auto_1fr] md:gap-24">
        <div><Title text={site.recognition.big} className="text-huge" /><Rise className="mt-6 text-lead">{site.recognition.of}<br /><span className="text-white/75">{site.recognition.where}</span></Rise></div>
        <Rise as="ul" i={2} className="text-[16px]">{site.certificates.map(c => <li key={c} className="border-t border-white/15 py-3.5">{c}</li>)}</Rise>
      </div>
    </section>
  );
}

function Clock() {
  const [t, set] = useState('');
  useEffect(() => { const f = () => set(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date())); f(); const id = setInterval(f, 10000); return () => clearInterval(id); }, []);
  return <span className="tabular-nums">{t && `${t} in India`}</span>;
}

export function Contact() {
  const links = [['GitHub', site.github], ['LinkedIn', site.linkedin], ['Behance', site.behance]].filter(l => l[1]);
  return (
    <footer id="contact" data-form className="gutter flex min-h-svh flex-col justify-between pb-8 pt-[var(--section)]">
      <div className="my-auto text-center">
        <Title text="Let’s build something people keep using" className="mx-auto max-w-[8.4em] text-[clamp(3rem,9vw,10rem)] leading-[0.92] tracking-[-0.03em]" />
        <Rise i={5} className="mt-10"><a href={`mailto:${site.email}`} className="text-lead underline decoration-accent underline-offset-8 [overflow-wrap:anywhere]">{site.email}</a></Rise>
        <Rise i={6} className="mt-8 flex flex-wrap justify-center gap-3"><CopyEmail solid /><LinkButton href={site.resume}>Download resume</LinkButton>{site.booking && <LinkButton href={site.booking}>Book a call</LinkButton>}</Rise>
      </div>
      <div className="mt-16 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-white/15 pt-6 text-[15px]">
        <span>{site.name}, 2026</span><Clock />
        <span className="flex gap-6">{links.map(([t, h]) => <a key={t} href={h} target="_blank" rel="noopener" className="py-1 underline underline-offset-4">{t}</a>)}<button type="button" onClick={() => scrollTo(0)} className="py-1 underline underline-offset-4">Back to top</button></span>
      </div>
    </footer>
  );
}
