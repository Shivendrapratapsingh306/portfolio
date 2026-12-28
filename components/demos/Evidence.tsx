'use client';
import { useState } from 'react';

const LINES = ['An index is like the index of a book.', 'It makes reads faster, but writes get slower.', 'So I would not add one to every column.', 'For example, I would index the email in a users table.'];
const NOTES = [['You explained the trade-off clearly.', 2], ['You backed it up with a real example.', 4], ['Your answer on sharding was strong.', 9]] as const;

export function Evidence() {
  const [pick, setPick] = useState(-1); const line = pick < 0 ? 0 : NOTES[pick][1], real = line <= LINES.length;
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-14">
      <div><p className="label mb-4">What the candidate said</p>
        <ol>{LINES.map((t, i) => <li key={t} className={`grid grid-cols-[2rem_1fr] rounded-lg px-3 py-2.5 transition-colors duration-500 ${line === i + 1 ? 'bg-accent text-bg' : ''}`}><span className="tabular-nums">{i + 1}</span>{t}</li>)}</ol></div>
      <div><p className="label mb-4">What the AI wrote. Pick one.</p>
        <div className="grid gap-3">{NOTES.map(([t, n], i) => <button key={t} type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className={`rounded-lg border px-4 py-3 text-left transition-colors duration-500 ${pick === i ? 'border-text' : 'border-white/20 hover:border-white/50'}`}>{t}<span className="block text-[15px] text-muted">Points to line {n}</span></button>)}</div>
        <p role="status" className="mt-4 min-h-[3.4em]">{pick < 0 ? '' : real ? `Line ${line} exists, so this comment is allowed.` : `There is no line ${line}. The AI report is thrown away, and measured results are shown instead.`}</p></div>
    </div>
  );
}
