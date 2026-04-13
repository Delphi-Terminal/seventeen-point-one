import Link from 'next/link';
import type { PartMeta, Section } from '@/lib/cfr';
import type { InterpretationMeta } from '@/lib/interpretations';
import { TocRail } from '@/components/toc-rail';

type NavLink = { number: string; subject: string; href: string } | null;

export function SectionReader({
  part,
  section,
  interpretation,
  InterpBody,
  prev,
  next,
}: {
  part: PartMeta;
  section: Section;
  interpretation: InterpretationMeta | null;
  InterpBody: React.ComponentType | null;
  prev: NavLink;
  next: NavLink;
}) {
  return (
    <main className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 py-10 lg:grid-cols-[220px_minmax(0,1fr)_260px] lg:px-8">
      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <TocRail partId={part.id} partNumber={part.number} sections={part.sections} currentNumber={section.number} />
        </div>
      </aside>

      <article className="min-w-0">
        <nav className="mb-3 text-xs text-[color:var(--muted)]">
          <Link href="/cfr" className="hover:underline">Contents</Link>
          <span className="mx-2">/</span>
          <Link href={`/cfr/${part.id}`} className="hover:underline">Part {part.number}</Link>
        </nav>

        <header className="mb-6">
          <div className="sectno mb-1 font-mono text-sm tracking-tight text-[color:var(--muted)]">
            § {section.number}
          </div>
          <h1 className="font-serif text-4xl leading-[1.1] tracking-tight">
            {section.reserved ? <em>[Reserved]</em> : section.subject}
          </h1>
        </header>

        {interpretation && (
          <section className="mb-8 rounded-lg border border-[color:var(--rule)] bg-[color:var(--surface)]/60 p-5">
            <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[color:var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]" />
              Prediction-markets interpretation
            </div>
            <p className="font-serif text-lg leading-relaxed">{interpretation.summary}</p>
            {InterpBody && (
              <div className="prose-reader mt-4 text-[0.97rem]">
                <InterpBody />
              </div>
            )}
            <p className="mt-3 text-xs italic text-[color:var(--muted)]">
              AI-drafted commentary. Not legal advice.
            </p>
          </section>
        )}

        <div className="relative">
          <div
            className="prose-reader max-w-prose font-serif text-[1.02rem]"
            dangerouslySetInnerHTML={{ __html: section.html || '<p class="text-[color:var(--muted)]"><em>This section is reserved.</em></p>' }}
          />
        </div>

        <nav className="mt-14 grid gap-3 border-t hairline pt-6 md:grid-cols-2">
          {prev ? (
            <Link href={prev.href} className="rounded-md border border-[color:var(--rule)] px-4 py-3 hover:bg-[color:var(--surface)]">
              <div className="text-xs text-[color:var(--muted)]">← Previous</div>
              <div className="sectno font-mono text-xs">§ {prev.number}</div>
              <div className="truncate text-sm">{prev.subject}</div>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={next.href} className="rounded-md border border-[color:var(--rule)] px-4 py-3 text-right hover:bg-[color:var(--surface)]">
              <div className="text-xs text-[color:var(--muted)]">Next →</div>
              <div className="sectno font-mono text-xs">§ {next.number}</div>
              <div className="truncate text-sm">{next.subject}</div>
            </Link>
          ) : <span />}
        </nav>

      </article>

      <aside className="hidden lg:block">
        <div className="sticky top-20 space-y-4">
          {interpretation?.marginNotes.length ? (
            interpretation.marginNotes.map((note, i) => (
              <div
                key={i}
                className="border-l-2 border-[color:var(--accent)] bg-[color:var(--surface)]/40 px-3 py-2 text-[0.85rem] leading-relaxed text-[color:var(--ink)]/90"
              >
                {note.anchor && (
                  <div className="mb-1 font-mono text-[0.7rem] uppercase tracking-wider text-[color:var(--muted)]">
                    {note.anchor}
                  </div>
                )}
                {note.body}
              </div>
            ))
          ) : (
            <div className="text-[0.8rem] italic text-[color:var(--muted)]">
              No margin notes yet for this section.
            </div>
          )}
        </div>
      </aside>
    </main>
  );
}
