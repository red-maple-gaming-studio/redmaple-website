// The C# API guide: src/kit/docs/14-csharp-api.md split into its 4 pages. Supported: ## sections, ### headings,
// paragraphs, tables, ~~~ code and [SCREENSHOT …]. Any other line stops the build.
import md from '../kit/docs/14-csharp-api.md?raw';
import { refHref, rich, typeNamed } from './kit-api';

export type GuideBlock =
  | { type: 'p'; text: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'code'; code: string }
  | { type: 'shot'; image: string; caption: string };
export interface GuidePart { id: string; title: string; blocks: GuideBlock[]; see: string[] }
export interface GuideSection { id: string; title: string; parts: GuidePart[] }
export interface GuidePage { n: number; slug: string; title: string; lead: string; sections: GuideSection[] }

const PAGES = [
  { slug: '', title: 'Get started', sections: ['Before you start', 'Load the data'], lead: 'Load a game set from your own game code, look things up by ID, run the checks and show the pictures. Page 1 of the 4 Guide pages; every type name links to its page in the API reference.' },
  { slug: 'stats-and-attacks', title: 'Stats and attacks', sections: ['Stats and growth', 'Attacks and healing'], lead: 'Work out a unit’s stats at any level, then roll hits, crits, damage and heals with the same rules as the editor. Page 2 of the 4 Guide pages.' },
  { slug: 'traits-and-prices', title: 'Traits and prices', sections: ['Traits', 'Promotions and prices'], lead: 'Run a unit’s traits, add your own trait actions, promote units and work out what things sell for. Page 3 of the 4 Guide pages.' },
  { slug: 'scenarios-and-data', title: 'Scenarios and data', sections: ['Scenarios and battles', 'Write data'], lead: 'Read a scenario and its map, play it on screen or in your own loop, and write the data files. Page 4 of the 4 Guide pages.' },
];
// The "See in API reference" line, where the types named in the text are not the best pick.
const SEE: Record<string, string[]> = {
  Namespaces: [],
  'Where to read more': [],
  GameDatabase: ['GameDatabase', 'CreationDatabase', 'DataPaths', 'GameSetIndex'],
  Lookups: ['CreationDatabase', 'UnitValues', 'CombatRules'],
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const typesIn = (blocks: GuideBlock[]) => {
  const out: string[] = [];
  for (const b of blocks)
    for (const m of JSON.stringify(b).matchAll(/\b[A-Z]\w+/g))
      if (typeNamed(m[0]) && /[a-z][A-Z]/.test(m[0]) && !out.includes(m[0])) out.push(m[0]);
  return out.slice(0, 6);
};

const sections: GuideSection[] = [];
const lines = md.replace(/\r\n/g, '\n').split('\n');
for (let i = 0; i < lines.length; ) {
  const line = lines[i++].trimEnd();
  if (!line || line.startsWith('# ')) continue;
  if (line.startsWith('## ')) { sections.push({ id: slugify(line.slice(3)), title: line.slice(3), parts: [] }); continue; }
  const section = sections.at(-1);
  if (!section) continue; // the first line under the title is not used: each page has its own lead
  if (line.startsWith('### ')) { section.parts.push({ id: slugify(line.slice(4)), title: line.slice(4), blocks: [], see: [] }); continue; }
  const part = section.parts.at(-1);
  if (!part) throw new Error(`14-csharp-api.md: text before the first ### of "${section.title}"`);
  if (line === '~~~') {
    const code: string[] = [];
    while (i < lines.length && lines[i] !== '~~~') code.push(lines[i++]);
    i++;
    part.blocks.push({ type: 'code', code: code.join('\n') });
  } else if (line.startsWith('|')) {
    const rows = [line];
    while (lines[i]?.startsWith('|')) rows.push(lines[i++]);
    const cells = rows.map((r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())).filter((r) => !r.every((c) => /^-+$/.test(c)));
    part.blocks.push({ type: 'table', head: cells[0], rows: cells.slice(1) });
  } else if (line.startsWith('[')) {
    const m = line.match(/^\[SCREENSHOT (w\d-[\w-]+): (.+)\]$/);
    if (!m) throw new Error('14-csharp-api.md: unexpected line ' + line);
    part.blocks.push({ type: 'shot', image: `/kit/shots/${m[1]}.webp`, caption: m[2] });
  } else if (/^[#>*-]/.test(line)) throw new Error('14-csharp-api.md: unexpected line ' + line);
  else part.blocks.push({ type: 'p', text: line });
}
for (const s of sections) for (const p of s.parts) p.see = (SEE[p.title] ?? typesIn(p.blocks)).filter((n) => refHref(n));

export const GUIDE_BASE = 'csharp-api';
export const GUIDE_PAGES: GuidePage[] = PAGES.map((p, i) => ({
  n: i + 1,
  slug: p.slug ? `${GUIDE_BASE}/${p.slug}` : GUIDE_BASE,
  title: p.title,
  lead: p.lead,
  sections: p.sections.map((t) => {
    const s = sections.find((x) => x.title === t);
    if (!s) throw new Error('14-csharp-api.md: no section ' + t);
    return s;
  }),
}));
if (GUIDE_PAGES.flatMap((p) => p.sections).length !== sections.length) throw new Error('14-csharp-api.md: a section is on no page');
/** A list or call in a table: "GetClass, TryGetClass" are members of CreationDatabase. */
export const cellHtml = (s: string, lookups: boolean) =>
  lookups ? s.split(/(\w+)/).map((w, i) => (i % 2 && refHref(`CreationDatabase.${w}`) ? `<a href="${refHref(`CreationDatabase.${w}`)}">${w}</a>` : w)).join('') : rich(s);
