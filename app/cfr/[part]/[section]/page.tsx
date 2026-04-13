import Link from 'next/link';
import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import { getIndex, getPart, getSection, getAdjacentSections } from '@/lib/cfr';
import { getInterpretation, getAllInterpretations } from '@/lib/interpretations';
import { SectionReader } from '@/components/section-reader';

export function generateStaticParams() {
  const out: { part: string; section: string }[] = [];
  for (const p of getIndex().parts) for (const s of p.sections) out.push({ part: p.id, section: s.number });
  return out;
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ part: string; section: string }>;
}) {
  const { part: partId, section: num } = await params;
  const part = getPart(partId);
  const section = getSection(partId, num);
  if (!part || !section) notFound();

  const interp = getInterpretation(section.number);
  const { prev, next } = getAdjacentSections(partId, num);

  let InterpBody: React.ComponentType | null = null;
  if (interp) {
    try {
      const mod: any = await import(`@/content/interpretations/${interp.slug}.mdx`);
      InterpBody = mod.default;
    } catch {}
  }

  return (
    <SectionReader
      part={part}
      section={section}
      interpretation={interp}
      InterpBody={InterpBody}
      prev={prev && { number: prev.number, subject: prev.subject, href: `/cfr/${part.id}/${prev.number}` }}
      next={next && { number: next.number, subject: next.subject, href: `/cfr/${part.id}/${next.number}` }}
    />
  );
}
