// The kit guides: src/kit/docs/*.md turned into blocks at build time, for src/pages/kit/docs/.
// Only the Markdown the guides use is supported: #, ##, ###, ####, paragraphs, <small>, > tips,
// [SCREENSHOT w5-008-dark: caption] (real shot) or [SCREENSHOT PLACEHOLDER 1440x900: caption] (blank box),
// tables, ``` code, "•" bullet lines and "- **Title**: text" lists. Every line must fit: the build fails otherwise.
import { GUIDE_PAGES } from './kit-api-guide';
import { plain, TYPES } from './kit-api';

export type DocsBlock =
  | { type: 'lead' | 'meta' | 'p' | 'h4'; text: string }
  | { type: 'tip'; title: string; body: string }
  | { type: 'step'; n: number; title: string; id: string; body: string[] }
  | { type: 'h2'; text: string; id: string }
  | { type: 'shot'; caption: string; image?: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'code'; code: string }
  | { type: 'list'; items: string[] }
  | { type: 'guides'; items: { title: string; text: string; slug: string }[] }
  | { type: 'traits'; groups: { label: string; cards: { name: string; description: string; details: string }[] }[] };

export interface DocsPage {
  slug: string; // '' is the docs home
  nav: string;
  group: string;
  title: string;
  chip: string | null;
  toc: { label: string; id: string }[];
  description: string;
  blocks: DocsBlock[];
  /** A C# API page: it has its own route and layout (src/pages/kit/docs/csharp-api/). */
  api?: boolean;
}

interface NavEntry {
  file: string;
  slug: string;
  nav: string;
  group: string;
  titleFromFile?: string;
}

// Side menu order, groups and short labels.
const NAV: NavEntry[] = [
  { file: '01-docs-and-wiki.md', slug: '', nav: 'Docs home', group: 'START' },
  { file: '02-getting-started.md', slug: 'getting-started', nav: 'Getting started', group: 'START' },
  { file: '03-install-and-use-in-your-game.md', slug: 'install-and-use-in-your-game', nav: 'Install and use', group: 'START' },
  { file: '04b-examples.md', slug: 'examples', nav: 'Examples', group: 'START' },
  { file: '04-classes.md', slug: 'classes', nav: 'Classes', group: 'EDITORS' },
  { file: '05-traits.md', slug: 'traits', nav: 'Traits', group: 'EDITORS' },
  { file: '06-class-gear.md', slug: 'class-gear', nav: 'Class gear', group: 'EDITORS' },
  { file: '07-equipment.md', slug: 'equipment', nav: 'Equipment', group: 'EDITORS' },
  { file: '07b-consumables.md', slug: 'consumables', nav: 'Consumables', group: 'EDITORS' },
  { file: '08-damage.md', slug: 'damage', nav: 'Formula', group: 'EDITORS' },
  { file: '08b-terrain.md', slug: 'terrain', nav: 'Terrain', group: 'EDITORS' },
  { file: '08c-portraits.md', slug: 'portraits', nav: 'Portraits', group: 'EDITORS' },
  { file: '09-settings.md', slug: 'settings', nav: 'Settings', group: 'EDITORS' },
  { file: '10-scenario-builder.md', slug: 'scenario-builder', nav: 'Scenario Builder', group: 'TEST' },
  { file: '11-playtest.md', slug: 'playtest', nav: 'Playtest', group: 'TEST' },
  { file: '12-search-and-shortcuts.md', slug: 'search-and-shortcuts', nav: 'Search and shortcuts', group: 'MORE' },
  { file: '13-data-files.md', slug: 'data-files', nav: 'Data files', group: 'MORE' },
  { file: '14b-mcp-instructions.md', slug: 'mcp-instructions', nav: 'MCP instructions', group: 'MORE' },
  { file: '15-changelog.md', slug: 'changelog', nav: 'Changelog', group: 'MORE' },
];

const SHOTS_PATH = '/kit/shots/';
const files = import.meta.glob('../kit/docs/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const read = (file: string) => {
  const md = files[`../kit/docs/${file}`];
  if (!md) throw new Error('Missing kit guide: ' + file);
  return md;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function parse(md: string, meta: NavEntry): Omit<DocsPage, "slug" | "nav" | "group"> {
  const comments: string[] = [];
  // Pull out comments; keep only layout hints.
  const body = md.replace(/<!--([\s\S]*?)-->/g, (_, c) => {
    comments.push(c.trim());
    return '\n';
  });
  const hint = (prefix: string) => {
    const c = comments.find((x) => x.startsWith(prefix));
    return c ? c.slice(prefix.length).trim() : null;
  };
  const toc = (hint('On this page:') || '').split('|').map((s) => s.trim()).filter(Boolean);
  const chip = hint('chip:');

  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const blocks: any[] = [];
  let title = '';
  let i = 0;
  let leadDone = false;
  let inTraits = false;
  let traitGroups: any[] | null = null;
  let pendingNames: string[] = [];
  let pendingDesc: string[] = [];
  let pendingDetails: string[] = [];

  const flushTraits = () => {
    if (!traitGroups || !pendingNames.length) return;
    const group = traitGroups[traitGroups.length - 1];
    pendingNames.forEach((name, k) =>
      group.cards.push({ name, description: pendingDesc[k] || '', details: pendingDetails[k] || '' }),
    );
    pendingNames = [];
    pendingDesc = [];
    pendingDetails = [];
  };
  const lastStep = () => {
    const b = blocks[blocks.length - 1];
    return b && b.type === 'step' ? b : null;
  };

  while (i < lines.length) {
    const line = lines[i].trimEnd();
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      title = line.slice(2).trim();
      i++;
      continue;
    }
    if (line.startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++;
      blocks.push({ type: 'code', code: code.join('\n') });
      continue;
    }
    if (line.startsWith('### ')) {
      const m = line.slice(4).match(/^Step (\d+):\s*(.+)$/);
      if (!m) throw new Error(`${meta.file}: unexpected ### heading "${line}"`);
      blocks.push({ type: 'step', n: +m[1], title: m[2].trim(), id: slugify(m[2]), body: [] });
      leadDone = true;
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      const text = line.slice(3).trim();
      blocks.push({ type: 'h2', text, id: slugify(text) });
      if (/^Sample traits/.test(text)) inTraits = true;
      leadDone = true;
      i++;
      continue;
    }
    if (line.startsWith('#### ')) {
      const text = line.slice(5).trim();
      if (inTraits) {
        // Names come one or two at a time ("#### Tough", "#### Lucky"), then their descriptions,
        // then their details, in the same order. Close the last set only once its text was read.
        if (text === text.toUpperCase() || pendingDesc.length) flushTraits();
        if (text === text.toUpperCase()) {
          if (!traitGroups) {
            traitGroups = [];
            blocks.push({ type: 'traits', groups: traitGroups });
          }
          traitGroups.push({ label: text, cards: [] });
        } else {
          pendingNames.push(text);
        }
      } else {
        blocks.push({ type: 'h4', text });
      }
      i++;
      continue;
    }
    if (line.startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, '').trim());
      const t = quote[0].match(/^\*\*(.+?)\*\*$/);
      blocks.push({ type: 'tip', title: t ? t[1] : '', body: (t ? quote.slice(1) : quote).join(' ').trim() });
      leadDone = true;
      continue;
    }
    if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i++].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
      }
      blocks.push({ type: 'table', head: rows[0], rows: rows.slice(1) });
      continue;
    }
    const shot = line.match(/^\[SCREENSHOT (?:PLACEHOLDER \d+x\d+|(w\d-[\w-]+)):\s*(.+)\]$/);
    if (shot) {
      const image = shot[1] ? `${SHOTS_PATH}${shot[1]}.webp` : undefined;
      blocks.push(image ? { type: 'shot', caption: shot[2].trim(), image } : { type: 'shot', caption: shot[2].trim() });
      leadDone = true;
      i++;
      continue;
    }
    const small = line.match(/^<small>(.*)<\/small>$/);
    if (small) {
      blocks.push({ type: 'meta', text: small[1].trim() });
      i++;
      continue;
    }
    if (line.startsWith('•')) {
      const items: any[] = [];
      while (i < lines.length && (lines[i].startsWith('•') || !lines[i].trim())) {
        if (lines[i].trim()) items.push(lines[i].replace(/^•\s*/, '').trim());
        i++;
      }
      blocks.push({ type: 'list', items });
      continue;
    }
    if (line.startsWith('- ')) {
      const items: any[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        const m = lines[i++].slice(2).match(/^\*\*(.+?)\*\*:\s*(.+)$/);
        if (!m) throw new Error(`${meta.file}: unexpected list item`);
        items.push({ title: m[1], text: m[2].trim() });
      }
      blocks.push({ type: 'guides', items });
      continue;
    }
    // Paragraph (one line each in these files).
    const text = line.trim();
    i++;
    if (inTraits && traitGroups) {
      if (text.startsWith('Tooltip:')) pendingDetails.push(text);
      else pendingDesc.push(text);
      continue;
    }
    if (toc.includes(text)) {
      // A bare line listed under "On this page" is a section heading (Guides, Keyboard shortcuts, versions).
      blocks.push({ type: 'h2', text, id: slugify(text) });
      leadDone = true;
      continue;
    }
    const step = lastStep();
    if (step) {
      step.body.push(text);
      continue;
    }
    if (!leadDone) {
      blocks.push({ type: 'lead', text });
      leadDone = true;
      continue;
    }
    blocks.push({ type: 'p', text });
  }
  flushTraits();

  // Docs home: link each guide card to its page.
  for (const b of blocks) {
    if (b.type !== 'guides') continue;
    for (const item of b.items) {
      const target = item.title === 'C# API' ? { slug: 'csharp-api' } : NAV.find((n) => n.titleFromFile === item.title);
      if (!target) throw new Error(`${meta.file}: no page for guide "${item.title}"`);
      item.slug = target.slug;
    }
  }

  // "On this page" links point at the step or heading with the same text.
  const anchors = blocks.filter((b) => b.type === 'step' || b.type === 'h2');
  const tocLinks = toc.map((label, k) => {
    // Exact match first; the TOC can drop a trailing note such as "(optional)". Some pages use short
    // labels ("New class" for step 1); when the TOC has one label per heading, fall back to position.
    const target =
      anchors.find((b) => (b.title || b.text) === label) ||
      anchors.find((b) => (b.title || b.text).startsWith(label)) ||
      (toc.length === anchors.length ? anchors[k] : undefined);
    if (!target) throw new Error(`${meta.file}: "On this page" entry "${label}" has no heading`);
    return { label, id: target.id };
  });

  const lead = blocks.find((b) => b.type === 'lead');
  return { title, chip, toc: tocLinks, description: lead ? lead.text : title, blocks };
}

// First pass: titles, so guide cards can find their pages.
for (const n of NAV) n.titleFromFile = (read(n.file).match(/^# (.+)$/m) ?? [])[1]?.trim();

// The C# API group: the 4 Guide pages and the reference. Their blocks here are for the search.
const API_PAGES: DocsPage[] = [
  ...GUIDE_PAGES.map((g) => ({
    slug: g.slug,
    nav: g.title,
    title: g.title,
    description: g.lead,
    toc: [],
    blocks: [
      { type: 'lead', text: g.lead },
      ...g.sections.flatMap((s) => s.parts).flatMap((p) => [{ type: 'h2', text: p.title, id: p.id }, ...p.blocks.map((b) => (b.type === 'shot' ? { type: 'p', text: b.caption } : b))]),
    ] as DocsBlock[],
  })),
  {
    slug: 'csharp-api/reference',
    nav: 'API reference',
    title: 'API reference',
    description: `Every public class, struct, enum and interface of the kit: ${TYPES.length} types with their members, parameters, return values and example code.`,
    toc: [],
    blocks: [{ type: 'lead', text: plain('Every public class, struct, enum and interface in the RedMapleGS namespaces, with its members, parameters, return values and example code.') }] as DocsBlock[],
  },
].map((p) => ({ ...p, group: 'C# API', chip: null, api: true }));

const pages: DocsPage[] = NAV.map((n) => ({ slug: n.slug, nav: n.nav, group: n.group, ...parse(read(n.file), n) }));
const more = pages.findIndex((p) => p.group === 'MORE');
export const DOCS_PAGES: DocsPage[] = [...pages.slice(0, more), ...API_PAGES, ...pages.slice(more)];
export const DOCS_GROUPS = ['START', 'EDITORS', 'TEST', 'C# API', 'MORE'];
/** The side menu, with the page at this slug marked. */
export const docsMenu = (slug: string) =>
  DOCS_GROUPS.map((g) => ({ label: g, items: DOCS_PAGES.filter((p) => p.group === g).map((p) => ({ href: docsHref(p.slug), label: p.nav, current: p.slug === slug })) }));
export const docsHref = (slug: string) => (slug ? `/kit/docs/${slug}/` : '/kit/docs/');
