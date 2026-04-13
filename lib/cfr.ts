import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type SectionMeta = { id: string; number: string; subject: string; reserved?: boolean };
export type SubpartMeta = { id: string; title: string; sectionIds: string[] };
export type PartMeta = {
  id: string;
  number: string;
  title: string;
  volume: number;
  subparts: SubpartMeta[];
  sections: SectionMeta[];
};
export type CfrIndex = { parts: PartMeta[] };

export type Section = {
  id: string;
  number: string;
  subject: string;
  html: string;
  partId: string;
  subpartId?: string;
  reserved?: boolean;
};

const root = process.cwd();

let _index: CfrIndex | null = null;
export function getIndex(): CfrIndex {
  if (_index) return _index;
  const raw = readFileSync(resolve(root, 'content/generated/index.json'), 'utf8');
  _index = JSON.parse(raw) as CfrIndex;
  // Filter empty parts
  _index.parts = _index.parts.filter((p) => p.sections.length > 0 && p.title);
  return _index;
}

export function getPart(partId: string): PartMeta | undefined {
  return getIndex().parts.find((p) => p.id === partId);
}

export function getSection(partId: string, sectionNumber: string): Section | null {
  const id = `${partId}-${sectionNumber}`;
  try {
    const raw = readFileSync(resolve(root, 'content/generated/sections', `${id}.json`), 'utf8');
    return JSON.parse(raw) as Section;
  } catch {
    return null;
  }
}

export function getAdjacentSections(partId: string, sectionNumber: string) {
  const part = getPart(partId);
  if (!part) return { prev: null, next: null };
  const idx = part.sections.findIndex((s) => s.number === sectionNumber);
  const prev = idx > 0 ? part.sections[idx - 1] : null;
  const next = idx >= 0 && idx < part.sections.length - 1 ? part.sections[idx + 1] : null;
  return { prev, next };
}

// Curated part groups for the TOC page
export const partGroups: { title: string; blurb: string; partIds: string[] }[] = [
  { title: 'General & Registration', blurb: 'Definitions, registration, pool operators, forex.', partIds: ['1', '3', '4', '5'] },
  { title: 'Practice & Procedure', blurb: 'Rulemaking, investigations, disciplinary review.', partIds: ['7', '9', '10', '11', '12', '13', '14'] },
  { title: 'Reporting', blurb: 'Reports by markets, traders, and reporting firms.', partIds: ['15', '16', '17', '18', '19', '20', '21'] },
  { title: 'Swaps', blurb: 'Cleared swaps, dealers, SDRs, data reporting.', partIds: ['22', '23', '43', '44', '45', '46', '49', '50'] },
  { title: 'Markets & Options', blurb: 'Foreign futures, options, hybrids, ag swaps.', partIds: ['30', '31', '32', '33', '34', '35'] },
  { title: 'DCMs, SEFs, DCOs', blurb: 'Contract markets, execution facilities, clearing.', partIds: ['36', '37', '38', '39', '40', '41'] },
  { title: 'Other Market Rules', blurb: 'AML, foreign boards of trade, Volcker, delivery.', partIds: ['42', '48', '75', '100'] },
  { title: 'Agency Operations', blurb: 'Organization, records, privacy, meetings.', partIds: ['140', '141', '142', '143', '144', '145', '146', '147', '148', '149'] },
  { title: 'Position Limits & Standards', blurb: 'Position limits, trading standards, broker associations.', partIds: ['150', '151', '155', '156'] },
  { title: 'Customer Protection', blurb: 'Privacy, whistleblowers, customer protection, FUMA.', partIds: ['160', '162', '165', '166'] },
  { title: 'Associations & Enforcement', blurb: 'NFA, manipulation, bankruptcy.', partIds: ['170', '171', '180', '190'] },
];
