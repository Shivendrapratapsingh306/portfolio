import { Evidence } from '@/components/demos/Evidence';
import { Finish } from '@/components/demos/Finish';
import { Match } from '@/components/demos/Match';
import { LinkButton } from '@/components/ui/Magnetic';
import type { Project } from '@/content/site';

const DEMO = {
  oracy: { title: 'Can the AI make things up about you?', note: 'A simplified version of the check in the app, with a sample answer.' },
  teamup: { title: 'Who should Aman team up with?', note: 'Same formula as the app, which was the team’s work. The other person is one experience level above Aman.' },
  sipora: { title: 'Try the finishes', note: '' },
};

/** Used in the pop-over on the home page and on each project’s own page. */
export function CaseStudy({ p, base = '', sub: H = 'h2' }: { p: Project; base?: string; sub?: 'h2' | 'h3' }) {
  const d = DEMO[p.slug];
  return (
    <div className="gutter mx-auto grid max-w-[1500px] gap-[clamp(72px,11vh,130px)] pb-24 pt-12">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:gap-20">
        <div><p className="label mb-5">Problem</p><p className="display text-[clamp(1.75rem,3vw,3rem)] leading-[1.14]">{p.problem}</p></div>
        <div><dl className="grid content-start text-[16px] [&>div]:grid [&>div]:grid-cols-[6rem_1fr] [&>div]:gap-4 [&>div]:border-t [&>div]:border-white/15 [&>div]:py-3.5 [&_dt]:text-muted">
          <div><dt>Role</dt><dd>{p.role}</dd></div><div><dt>Team</dt><dd>{p.team}</dd></div><div><dt>Year</dt><dd>{p.year}</dd></div><div><dt>Built with</dt><dd>{p.tags.join(', ')}</dd></div>
        </dl>
        <div className="flex flex-wrap gap-3 border-t border-white/15 pt-6"><LinkButton solid href={p.live}>Open {p.name}</LinkButton><LinkButton href={p.code}>View code</LinkButton></div></div>
      </div>

      <section aria-label="Try it"><p className="label mb-4">Try it</p><H className="display mb-10 text-title">{d.title}</H>
        {p.slug === 'oracy' ? <Evidence /> : p.slug === 'teamup' ? <Match /> : <Finish base={base} />}
        {d.note && <p className="mt-8 text-[15px] text-muted">{d.note}</p>}</section>

      <section aria-label="Key decisions"><p className="label mb-8">Key decisions</p>
        <ul className="grid gap-10 md:grid-cols-3 md:gap-12">{p.decisions.map(x => <li key={x.title} className="border-t border-white/25 pt-5"><H className="display mb-3 text-[1.75rem] leading-[1.15]">{x.title}</H><p className="text-white/75">{x.text}</p></li>)}</ul></section>

      {p.screen && <figure><img src={base + p.screen.src} width={p.screen.width} height={p.screen.height} alt={p.screen.alt} loading="lazy" className="mx-auto h-auto w-full max-w-[1100px] rounded-xl" /><figcaption className="mx-auto mt-4 max-w-[1100px] text-[15px] text-muted">{p.screen.caption}</figcaption></figure>}

      <section aria-label="Result"><p className="label mb-8">Result</p>
        <ul className="grid gap-8 sm:grid-cols-3">{p.numbers.map(n => <li key={n.label} className="border-t border-white/25 pt-4"><b className="display block text-[clamp(4rem,8vw,8.5rem)] font-normal leading-none tracking-[-0.03em]">{n.value}</b><span className="mt-3 block max-w-[16em] text-white/75">{n.label}</span></li>)}</ul>
        <p className="mt-10 max-w-[44em] text-muted">{p.note}</p></section>

      <section aria-label="What comes next" className="border-t border-white/15 pt-8"><p className="label mb-5">What I would do next</p><p className="display max-w-[22em] text-[clamp(1.75rem,3vw,3rem)] leading-[1.14]">{p.next}</p></section>
    </div>
  );
}
