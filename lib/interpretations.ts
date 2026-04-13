import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import matter from 'gray-matter';

export type MarginNote = { anchor?: string; body: string };
export type InterpretationMeta = {
  section: string; // e.g. "40.11"
  summary: string;
  marginNotes: MarginNote[];
  slug: string; // mdx file slug used for dynamic import
};

const dir = resolve(process.cwd(), 'content/interpretations');

let _all: Map<string, InterpretationMeta> | null = null;

export function getAllInterpretations(): Map<string, InterpretationMeta> {
  if (_all) return _all;
  _all = new Map();
  if (!existsSync(dir)) return _all;
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.mdx')) continue;
    const raw = readFileSync(resolve(dir, file), 'utf8');
    const { data } = matter(raw);
    const slug = file.replace(/\.mdx$/, '');
    const section = String(data.section ?? slug);
    _all.set(section, {
      section,
      slug,
      summary: String(data.summary ?? ''),
      marginNotes: Array.isArray(data.marginNotes) ? (data.marginNotes as MarginNote[]) : [],
    });
  }
  return _all;
}

export function getInterpretation(section: string): InterpretationMeta | null {
  return getAllInterpretations().get(section) ?? null;
}
