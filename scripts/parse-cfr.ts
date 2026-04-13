import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLParser } from 'fast-xml-parser';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

type Section = {
  id: string;
  number: string;
  subject: string;
  html: string;
  partId: string;
  subpartId?: string;
  reserved?: boolean;
};
type Subpart = { id: string; title: string; sectionIds: string[] };
type Part = {
  id: string;
  number: string;
  title: string;
  subparts: Subpart[];
  sectionIds: string[];
  volume: number;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  preserveOrder: true,
  trimValues: false,
  processEntities: true,
  ignoreDeclaration: true,
  ignorePiTags: true,
});

function textOf(nodes: any): string {
  if (!Array.isArray(nodes)) return '';
  let out = '';
  for (const n of nodes) {
    if (n['#text'] !== undefined) out += String(n['#text']);
    else {
      const key = Object.keys(n).find((k) => k !== ':@' && k !== '#text');
      if (key) out += textOf(n[key]);
    }
  }
  return out;
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function htmlOfChildren(nodes: any): string {
  if (!Array.isArray(nodes)) return '';
  let out = '';
  for (const n of nodes) {
    if (n['#text'] !== undefined) {
      out += escapeHtml(String(n['#text']));
      continue;
    }
    const key = Object.keys(n).find((k) => k !== ':@');
    if (!key) continue;
    const children = n[key];
    const attrs = n[':@'] || {};
    switch (key) {
      case 'P':
      case 'FP':
        out += `<p>${htmlOfChildren(children)}</p>`;
        break;
      case 'E': {
        const t = attrs['@_T'];
        if (t === '03' || t === '04') out += `<em>${htmlOfChildren(children)}</em>`;
        else if (t === '02') out += `<strong>${htmlOfChildren(children)}</strong>`;
        else out += htmlOfChildren(children);
        break;
      }
      case 'HD': {
        const src = attrs['@_SOURCE'];
        const level = src === 'HED' ? 3 : src === 'HD1' ? 4 : 5;
        out += `<h${level}>${htmlOfChildren(children)}</h${level}>`;
        break;
      }
      case 'EXTRACT':
        out += `<blockquote>${htmlOfChildren(children)}</blockquote>`;
        break;
      case 'NOTE':
      case 'NOTES':
        out += `<aside class="note">${htmlOfChildren(children)}</aside>`;
        break;
      case 'CITA':
        out += `<p class="cita">${htmlOfChildren(children)}</p>`;
        break;
      case 'AUTH':
        out += `<p class="auth"><strong>Authority:</strong> ${htmlOfChildren(children)}</p>`;
        break;
      case 'SOURCE':
        out += `<p class="source"><strong>Source:</strong> ${htmlOfChildren(children)}</p>`;
        break;
      case 'EFFDNOT':
        out += `<p class="effdnot">${htmlOfChildren(children)}</p>`;
        break;
      case 'FTREF':
      case 'FTNT':
        out += `<sup class="ftnt">${htmlOfChildren(children)}</sup>`;
        break;
      case 'PRTPAGE':
      case 'SECHD':
      case 'EAR':
        break;
      case 'TABLE':
      case 'GPOTABLE':
        out += `<div class="table-wrap"><em>[table omitted]</em></div>`;
        break;
      default:
        out += htmlOfChildren(children);
    }
  }
  return out;
}

function findChildren(node: any, tag: string): any[] {
  if (!Array.isArray(node)) return [];
  return node.filter((n) => Object.keys(n).some((k) => k === tag));
}

function getChild(node: any, tag: string): any {
  if (!Array.isArray(node)) return null;
  const n = node.find((x) => Object.keys(x).some((k) => k === tag));
  return n ? n[tag] : null;
}

function parseSectNoNumber(raw: string): string {
  // e.g., "§ 1.3" -> "1.3"
  return raw.replace(/^§\s*/, '').trim();
}

const parts: Part[] = [];
const sections = new Map<string, Section>();

function walkPart(partNode: any[], volume: number) {
  const hd = textOf(getChild(partNode, 'HD') || []).trim();
  // e.g. "PART 1—GENERAL REGULATIONS..."
  const match = hd.match(/^PART\s+([\w.]+)\s*[—–-]\s*(.+)$/i);
  const partNumber = match ? match[1] : hd.split(/\s+/)[1] || '';
  const partTitle = match ? match[2] : hd;
  const partId = partNumber;
  const part: Part = { id: partId, number: partNumber, title: partTitle, subparts: [], sectionIds: [], volume };

  const processSections = (container: any[], subpartId?: string) => {
    for (const node of container) {
      const key = Object.keys(node).find((k) => k !== ':@');
      if (key === 'SECTION') {
        const s = node.SECTION;
        const sectno = textOf(getChild(s, 'SECTNO') || []).trim();
        const number = parseSectNoNumber(sectno);
        if (!number) continue;
        const reservedNode = getChild(s, 'RESERVED');
        const subjNode = getChild(s, 'SUBJECT');
        const subject = textOf(subjNode || []).trim().replace(/\.$/, '');
        // Body: everything after SECTNO/SUBJECT
        const bodyNodes = s.filter((c: any) => {
          const k = Object.keys(c).find((x) => x !== ':@');
          return k && k !== 'SECTNO' && k !== 'SUBJECT' && k !== 'RESERVED';
        });
        const html = htmlOfChildren(bodyNodes);
        const id = `${partId}-${number}`;
        const section: Section = {
          id,
          number,
          subject: subject || (reservedNode ? '[Reserved]' : ''),
          html,
          partId,
          subpartId,
          reserved: !!reservedNode,
        };
        sections.set(id, section);
        part.sectionIds.push(id);
        if (subpartId) {
          const sp = part.subparts.find((x) => x.id === subpartId);
          if (sp) sp.sectionIds.push(id);
        }
      }
    }
  };

  // Walk top-level content of the part
  for (const node of partNode) {
    const key = Object.keys(node).find((k) => k !== ':@');
    if (key === 'SUBPART') {
      const sp = node.SUBPART;
      const title = textOf(getChild(sp, 'HD') || []).trim();
      const spId = title.replace(/^Subpart\s+/i, '').split(/[—–-]/)[0].trim() || `sp-${part.subparts.length}`;
      part.subparts.push({ id: spId, title, sectionIds: [] });
      processSections(sp, spId);
    } else if (key === 'SECTION') {
      processSections([node]);
    }
  }

  parts.push(part);
}

function walkVolume(xmlPath: string, volume: number) {
  const xml = readFileSync(xmlPath, 'utf8');
  const tree = parser.parse(xml);
  // tree is an array of top-level items. Find CFRGRANULE > CHAPTER > (PART ...)
  const root = getChild(tree, 'CFRGRANULE');
  if (!root) throw new Error('CFRGRANULE not found');
  const chapter = getChild(root, 'CHAPTER');
  if (!chapter) throw new Error('CHAPTER not found');
  for (const node of chapter) {
    const key = Object.keys(node).find((k) => k !== ':@');
    if (key === 'PART') walkPart(node.PART, volume);
  }
}

console.log('Parsing volume 1…');
walkVolume(resolve(root, 'source-xml/vol1.xml'), 1);
console.log('Parsing volume 2…');
walkVolume(resolve(root, 'source-xml/vol2.xml'), 2);

parts.sort((a, b) => {
  const na = parseInt(a.number, 10);
  const nb = parseInt(b.number, 10);
  return na - nb;
});

const outDir = resolve(root, 'content/generated');
mkdirSync(outDir, { recursive: true });

// Slim index (no HTML) for client navigation
const index = {
  parts: parts.map((p) => ({
    id: p.id,
    number: p.number,
    title: p.title,
    volume: p.volume,
    subparts: p.subparts.map((sp) => ({ id: sp.id, title: sp.title, sectionIds: sp.sectionIds })),
    sections: p.sectionIds.map((sid) => {
      const s = sections.get(sid)!;
      return { id: s.id, number: s.number, subject: s.subject, reserved: s.reserved };
    }),
  })),
};
writeFileSync(resolve(outDir, 'index.json'), JSON.stringify(index));

// Per-section HTML
mkdirSync(resolve(outDir, 'sections'), { recursive: true });
for (const s of sections.values()) {
  writeFileSync(resolve(outDir, 'sections', `${s.id}.json`), JSON.stringify(s));
}

console.log(`Done. ${parts.length} parts, ${sections.size} sections.`);
