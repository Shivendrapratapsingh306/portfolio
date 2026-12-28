'use client';
import { useId, useState } from 'react';

const ALL = [['Deep Ocean', 'deep', '#1d3a78'], ['Arctic Silver', 'arctic', '#c5d0da'], ['Obsidian Black', 'obsidian', '#3a3a3f'], ['Forest Moss', 'forest', '#2f5540'], ['Rose Quartz', 'rose', '#dcbcbf']] as const;

export function Finish({ base }: { base: string }) {
  const [n, set] = useState(0); const [seen, add] = useState([0]); const id = useId();
  return (
    <div className="grid overflow-hidden rounded-xl bg-[#03070d] md:grid-cols-2">
      <div className="grid justify-items-center pt-6">{seen.map(i => <img key={i} src={`${base}images/bottle-${ALL[i][1]}.webp`} width={380} height={740} alt={i === n ? `Sipora bottle in ${ALL[i][0]}` : ''} className={`col-start-1 row-start-1 w-[min(330px,80%)] transition-opacity duration-700 ${i === n ? '' : 'opacity-0'}`} />)}</div>
      <div className="grid content-center gap-6 p-8 md:p-14"><p>Pick a finish. These are pictures from the live 3D page, where you can also turn the bottle.</p>
        <div role="radiogroup" aria-label="Bottle finish" className="flex flex-wrap gap-4">{ALL.map(([t, , c], i) => <input key={t} type="radio" name={id} aria-label={t} checked={n === i} onChange={() => { set(i); add(s => (s.includes(i) ? s : [...s, i])); }} style={{ background: c }} className="size-12 cursor-pointer appearance-none rounded-full border border-white/40 outline-offset-4 checked:outline-2 checked:outline-text focus-visible:outline-2 focus-visible:outline-accent" />)}</div>
        <p role="status" className="display text-title">{ALL[n][0]}</p></div>
    </div>
  );
}
