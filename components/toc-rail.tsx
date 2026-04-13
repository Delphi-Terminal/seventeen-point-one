import Link from 'next/link';
import { cn } from '@/lib/cn';

export function TocRail({
  partId,
  partNumber,
  sections,
  currentNumber,
}: {
  partId: string;
  partNumber: string;
  sections: { id: string; number: string; subject: string; reserved?: boolean }[];
  currentNumber: string;
}) {
  return (
    <nav className="max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 text-sm">
      <div className="sectno mb-2 font-mono text-[0.7rem] uppercase tracking-wider text-[color:var(--muted)]">
        Part {partNumber}
      </div>
      <ul className="space-y-0.5">
        {sections.map((s) => (
          <li key={s.id}>
            <Link
              href={`/cfr/${partId}/${s.number}`}
              className={cn(
                'block rounded px-2 py-1 text-[0.82rem] leading-snug text-[color:var(--muted)] hover:bg-[color:var(--surface)] hover:text-[color:var(--ink)]',
                s.number === currentNumber && 'bg-[color:var(--surface)] text-[color:var(--ink)] font-medium'
              )}
            >
              <span className="sectno mr-1.5 font-mono text-[0.7rem] text-[color:var(--muted)]">§ {s.number}</span>
              <span className="line-clamp-2">{s.reserved ? '[Reserved]' : s.subject}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
