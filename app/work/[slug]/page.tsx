import type { Metadata } from 'next';
import Link from 'next/link';
import { CaseStudy } from '@/components/sections/CaseStudy';
import { projects } from '@/content/site';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => projects.find(p => p.slug === slug)!;

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(p => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  return { title: p.name, description: p.line, openGraph: { title: p.name, description: p.line, images: [`/${p.image}`] } };
}
export default async function Page({ params }: Props) {
  const p = find((await params).slug), next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <main>
      <div className="gutter mx-auto max-w-[1500px] pt-8">
        <Link href="/#work" className="inline-flex min-h-11 items-center underline underline-offset-8">All work</Link>
        <h1 className="display mb-3 mt-10 text-huge">{p.name}</h1><p className="mb-10 text-lead text-white/75">{p.line}</p>
        <img src={`/${p.image}`} width={1600} height={1000} alt={p.alt} className="h-auto w-full rounded-xl" />
      </div>
      <CaseStudy p={p} base="/" />
      <div className="gutter border-t border-white/15 py-12"><Link href={`/work/${next.slug}`} className="display text-title underline decoration-accent decoration-1 underline-offset-8">Next: {next.name}</Link></div>
    </main>
  );
}
