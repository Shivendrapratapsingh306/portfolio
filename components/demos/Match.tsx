'use client';
import { useId, useState } from 'react';

/** The app's formula: 40 for filling gaps, 20 interests, 20 free time, 10 experience, 10 distance. */
const ASK = [
  { q: 'They do', o: [['Backend', 0.75], ['Backend and design', 1], ['Frontend', 0]] },
  { q: 'Interests in common', o: [['None', 0], ['AI', 1 / 3], ['AI and EdTech', 1]] },
  { q: 'Free when Aman is free', o: [['Never', 0], ['Evenings', 0.5], ['Evenings and weekends', 1]] },
  { q: 'Where they study', o: [['Same college', 1], ['Same city', 0.6], ['Another city', 0.3]] },
] as const;
const BARS = [['Fills a gap', 40], ['Interests', 20], ['Free time', 20], ['Experience', 10], ['Distance', 10]] as const;

export function Match() {
  const [a, set] = useState([0, 1, 1, 0]); const id = useId();
  const v = [ASK[0].o[a[0]][1], ASK[1].o[a[1]][1], ASK[2].o[a[2]][1], 0.75, ASK[3].o[a[3]][1]];
  const total = Math.round(v.reduce<number>((s, k, i) => s + k * BARS[i][1], 0));
  return (
    <div className="grid gap-10 md:grid-cols-[1.15fr_0.85fr] md:gap-16">
      <div className="grid gap-6"><p>Aman does frontend and needs backend and design. Change the other person and watch the score.</p>
        {ASK.map((g, i) => <fieldset key={g.q}><legend className="label mb-3">{g.q}</legend><div className="flex flex-wrap gap-2">{g.o.map(([t], j) => (
          <label key={t} className="relative cursor-pointer"><input type="radio" name={id + i} checked={a[i] === j} onChange={() => set(a.map((x, n) => (n === i ? j : x)))} className="peer absolute inset-0 cursor-pointer opacity-0" /><span className="flex min-h-11 items-center rounded-full border border-white/20 px-4 transition-colors duration-500 peer-checked:border-accent peer-checked:bg-accent peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent">{t}</span></label>))}</div></fieldset>)}</div>
      <div><p role="status" className="flex items-baseline gap-3"><b className="display text-[clamp(6rem,11vw,10rem)] font-normal leading-none tabular-nums">{total}</b><span className="text-muted">out of 100</span></p>
        <p className="mb-6 mt-3 min-h-[3.2em]">{a[0] === 2 ? 'Same skill, so the team still has no backend.' : total >= 80 ? 'A strong match. They cover what Aman is missing.' : total >= 55 ? 'A good match.' : 'They fill the gap, but would struggle to work together.'}</p>
        <ul className="grid gap-3 text-[16px]">{BARS.map(([n, m], i) => <li key={n} className="grid grid-cols-[1fr_auto] gap-y-1.5"><span>{n}</span><span className="text-muted tabular-nums">{Math.round(v[i] * m)} of {m}</span><span className="col-span-2 h-px bg-white/15"><i className="block h-px origin-left bg-accent transition-transform duration-700 ease-out-soft" style={{ transform: `scaleX(${v[i]})` }} /></span></li>)}</ul></div>
    </div>
  );
}
