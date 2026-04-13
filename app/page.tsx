import Link from 'next/link';

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 pt-20 pb-24">
      <div className="mb-10 text-xs uppercase tracking-[0.2em] text-[color:var(--muted)]">
        17 CFR · Chapter I · Commodity Futures Trading Commission
      </div>
      <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
        SeventeenPointOne.
      </h1>
      <p className="mt-6 max-w-prose font-serif text-xl leading-relaxed text-[color:var(--ink)]/90">
        A readable edition of the CFTC's regulations — with a margin commentary focused on what each
        section actually means for <em>prediction markets</em>: event contracts, self-certification,
        clearing, and the edges of §40.11.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Link
          href="/cfr"
          className="rounded-full bg-[color:var(--accent)] px-5 py-2.5 text-sm font-medium text-[color:var(--accent-contrast)] hover:opacity-90"
        >
          Start reading →
        </Link>
        <Link
          href="/cfr/40/40.11"
          className="rounded-full border border-[color:var(--rule)] px-5 py-2.5 text-sm hover:bg-[color:var(--surface)]"
        >
          Jump to §40.11 (event contracts)
        </Link>
      </div>
      <hr className="my-14 hairline" />
      <section className="grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            What this is
          </h3>
          <p className="text-[0.98rem] leading-relaxed">
            Two volumes of Title 17, Chapter I, combined into one continuous reading experience.
            Each section reads like a book — not a PDF — and surfaces prediction-market context
            alongside the statutory text.
          </p>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[color:var(--muted)]">
            How to use
          </h3>
          <p className="text-[0.98rem] leading-relaxed">
            Pick a <em>reading style</em> in the top right. Open any section. Interpretations appear
            as a card at the top and as margin notes; leave a comment on sections you're working
            through.
          </p>
        </div>
      </section>
    </main>
  );
}
