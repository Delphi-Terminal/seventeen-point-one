import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getIndex, getPart } from '@/lib/cfr';
import { getAllInterpretations } from '@/lib/interpretations';

export function generateStaticParams() {
  return getIndex().parts.map((p) => ({ part: p.id }));
}

export default async function PartPage({ params }: { params: Promise<{ part: string }> }) {
  const { part: partId } = await params;
  const part = getPart(partId);
  if (!part) notFound();
  const interp = getAllInterpretations();

  const grouped = part.subparts.length
    ? part.subparts.map((sp) => ({
        title: sp.title,
        sections: sp.sectionIds
          .map((sid) => part.sections.find((s) => s.id === sid))
          .filter(Boolean) as typeof part.sections,
      }))
    : [{ title: '', sections: part.sections }];

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <nav className="mb-4 text-xs text-[color:var(--muted)]">
        <Link href="/cfr" className="hover:underline">Contents</Link>
        <span className="mx-2">/</span>
        <span>Part {part.number}</span>
      </nav>
      <h1 className="font-serif text-3xl tracking-tight">
        <span className="text-[color:var(--muted)]">Part {part.number}.</span>{' '}
        {titleCase(part.title)}
      </h1>
      <p className="mt-2 text-sm text-[color:var(--muted)]">
        {part.sections.length} sections · Volume {part.volume}
      </p>
      <div className="mt-10 space-y-10">
        {grouped.map((g, i) => (
          <section key={i}>
            {g.title && (
              <h2 className="mb-3 border-b hairline border-b pb-1 font-serif text-lg tracking-tight">
                {g.title}
              </h2>
            )}
            <ul className="divide-y divide-[color:var(--rule)]">
              {g.sections.map((s) => {
                const has = interp.has(s.number);
                return (
                  <li key={s.id}>
                    <Link
                      href={`/cfr/${part.id}/${s.number}`}
                      className="flex items-baseline gap-4 py-2.5 hover:bg-[color:var(--surface)]/50"
                    >
                      <span className="sectno w-20 shrink-0 font-mono text-xs text-[color:var(--muted)]">
                        § {s.number}
                      </span>
                      <span className="flex-1 text-[0.98rem]">
                        {s.reserved ? <em className="text-[color:var(--muted)]">[Reserved]</em> : s.subject}
                      </span>
                      {has && <span className="text-[color:var(--accent)]">●</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/(^|\s|-|\/)([a-z])/g, (_, b, c) => b + c.toUpperCase());
}
