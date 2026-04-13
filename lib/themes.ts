export type ThemeId = 'paper' | 'editorial' | 'terminal' | 'dusk';

export const themes: { id: ThemeId; label: string; description: string }[] = [
  { id: 'paper', label: 'Paper', description: 'Warm cream, serif, generous leading' },
  { id: 'editorial', label: 'Editorial', description: 'White grid, display serif, crimson accent' },
  { id: 'terminal', label: 'Terminal', description: 'Mono numerals, sans body, electric blue' },
  { id: 'dusk', label: 'Dusk', description: 'Dark mode, muted ink, amber accent' },
];

export const defaultTheme: ThemeId = 'paper';
