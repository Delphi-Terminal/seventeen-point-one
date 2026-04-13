'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { themes, defaultTheme, type ThemeId } from '@/lib/themes';
import { cn } from '@/lib/cn';

export function SiteHeader() {
  const [theme, setTheme] = useState<ThemeId>(defaultTheme);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const t = localStorage.getItem('spo-theme') as ThemeId | null;
      if (t) setTheme(t);
    } catch {}
  }, []);

  const apply = (id: ThemeId) => {
    setTheme(id);
    document.documentElement.setAttribute('data-theme', id);
    try { localStorage.setItem('spo-theme', id); } catch {}
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--rule)] bg-[color:var(--bg)]/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-serif text-[1.05rem] font-semibold tracking-tight">SeventeenPointOne</span>
          <span className="hidden text-xs text-[color:var(--muted)] sm:inline">17 CFR · Chapter I</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/cfr"
            className="rounded-md px-3 py-1.5 text-[color:var(--ink)] hover:bg-[color:var(--surface)]"
          >
            Contents
          </Link>
          <div className="relative">
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-md px-3 py-1.5 hover:bg-[color:var(--surface)]"
            >
              <span className="h-3 w-3 rounded-full border border-[color:var(--rule)] bg-[color:var(--accent)]" />
              <span>Reading style</span>
              <span className="text-[color:var(--muted)]">· {theme}</span>
            </button>
            {open && (
              <div className="absolute right-0 mt-1 w-64 overflow-hidden rounded-lg border border-[color:var(--rule)] bg-[color:var(--bg)] shadow-lg">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => apply(t.id)}
                    className={cn(
                      'flex w-full items-start gap-3 border-b border-[color:var(--rule)] px-3 py-2 text-left last:border-b-0 hover:bg-[color:var(--surface)]',
                      t.id === theme && 'bg-[color:var(--surface)]'
                    )}
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[color:var(--accent)]" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{t.label}</span>
                      <span className="block text-xs text-[color:var(--muted)]">{t.description}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
