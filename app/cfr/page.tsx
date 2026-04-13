import Link from 'next/link';
import { getIndex, partGroups } from '@/lib/cfr';
import { getAllInterpretations } from '@/lib/interpretations';

export default function ContentsPage() {
  const index = getIndex();
  const interp = getAllInterpretations();
  const byId = new Map(index.parts.map((p) => [p.id, p]));

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-10">
        <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">Contents</div>
        <h1 className="mt-2 font-serif text-4xl tracking-tight">Title 17 · Chapter I</h1>
        <p className="mt-3 max-w-prose text-[color:var(--muted)]">
          {index.parts.length} parts · {index.parts.reduce((n, p) => n + p.sections.length, 0)} sections.
          Sections marked <span className="text-[color:var(--accent)]">●</span> have prediction-market interpretations.
        </p>
      </header>
      <div className="space-y-10">
        {partGroups.map((g) => {
          const groupParts = g.partIds.map((id) => byId.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof byId.get>>[];
          if (!groupParts.length) return null;
          return (
            <section key={g.title}>
              <div className="mb-4 flex items-baseline justify-between border-b hairline border-b pb-2">
                <h2 className="font-serif text-xl tracking-tight">{g.title}</h2>
                <span className="text-xs text-[color:var(--muted)]">{g.blurb}</span>
              </div>
              <ul className="grid gap-2 md:grid-cols-2">
                {groupParts.map((p) => {
                  const annotated = p.sections.filter((s) => interp.has(s.number)).length;
                  return (
                    <li key={p.id}>
                      <Link
                        href={`/cfr/${p.id}`}
                        className="flex items-baseline justify-between gap-3 rounded-md border border-[color:var(--rule)] bg-[color:var(--surface)]/30 px-3 py-2.5 hover:bg-[color:var(--surface)]"
                      >
                        <span className="flex items-baseline gap-2 min-w-0">
                          <span className="sectno font-mono text-xs text-[color:var(--muted)]">Part {p.number}</span>
                          <span className="truncate text-sm">{titleCase(p.title)}</span>
                        </span>
                        <span className="shrink-0 text-xs text-[color:var(--muted)]">
                          {p.sections.length} §{annotated > 0 && <span className="ml-1.5 text-[color:var(--accent)]">● {annotated}</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}

function titleCase(s: string) {
  return s
    .toLowerCase()
    .replace(/(^|\s|-|\/)([a-z])/g, (_, b, c) => b + c.toUpperCase());
}
