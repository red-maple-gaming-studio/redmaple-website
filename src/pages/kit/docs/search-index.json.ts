// What the docs search looks through: every guide and tutorial, one entry per section.
// search-index.[lang].json.ts has the same entries, in the same order, in the other languages.
import { DOCS_PAGES, docsHref } from '../../../lib/kit-docs';
import { NAMESPACES, REF_BASE, TYPES, nsHref, plain, typeHref } from '../../../lib/kit-api';
import { TUTORIALS, tutorialHref } from '../../../data/kit';
import { PARTS, SERIES, SERIES_BASE, partHref, partSearchText } from '../../../data/ember-oath';
export interface Entry {
  title: string;
  section: string;
  kind: string;
  href: string;
  text: string;
}
/** Turns an English text into another language, or leaves it. */
export type Turn = (text: string) => string;
const words = (v: unknown, tr: Turn): string =>
  typeof v === 'string' ? tr(v) : Array.isArray(v) ? v.map((x) => words(x, tr)).join(' ') : v && typeof v === 'object' ? Object.entries(v).filter(([k]) => !['type', 'id', 'image', 'slug'].includes(k)).map(([, x]) => words(x, tr)).join(' ') : '';

export function entries(tr: Turn = (s) => s) {
  const out: Entry[] = [];
  for (const p of DOCS_PAGES) {
    let cur: Entry = { title: tr(p.title), section: '', kind: tr('Docs'), href: docsHref(p.slug), text: '' };
    out.push(cur);
    for (const b of p.blocks) {
      if (b.type === 'h2' || b.type === 'step') {
        cur = { title: tr(p.title), section: tr(b.type === 'h2' ? b.text : b.title), kind: tr('Docs'), href: `${docsHref(p.slug)}#${b.id}`, text: b.type === 'step' ? words(b.body, tr) : '' };
        out.push(cur);
      } else cur.text = `${cur.text} ${words(b, tr)}`.trim();
    }
  }
  out.push({ title: tr('API reference'), section: '', kind: 'API', href: REF_BASE, text: tr('Every public class, struct, enum and interface in the RedMapleGS namespaces, built from the kit’s own code comments. Pick a type in the sidebar to see its members, parameters, return values and example code. New to the code? Start with the C# API guide in Docs.') });
  for (const n of NAMESPACES) out.push({ title: n.ns, section: '', kind: 'API', href: nsHref(n), text: tr(n.use) });
  for (const t of TYPES) out.push({ title: t.name, section: '', kind: 'API', href: typeHref(t), text: `${t.summary.map((s) => tr(plain(s))).join(' ')} ${[...new Set((t.members ?? []).map((m) => m.name))].join(' ')}` });
  for (const t of TUTORIALS) {
    out.push({ title: tr(t.title), section: '', kind: tr('Tutorial'), href: tutorialHref(t.slug), text: `${tr(t.intro)} ${tr(t.before)}` });
    t.steps.forEach((s, i) => out.push({ title: tr(t.title), section: tr(s.title), kind: tr('Tutorial'), href: `${tutorialHref(t.slug)}#step-${i + 1}`, text: tr(s.text) }));
  }
  out.push({ title: tr(SERIES.title), section: '', kind: tr('Tutorial'), href: SERIES_BASE, text: tr(SERIES.intro) });
  for (const p of PARTS) {
    out.push({ title: tr(p.title), section: '', kind: tr('Tutorial'), href: partHref(p.slug), text: `${tr(p.intro)} ${tr(p.result)}` });
    p.steps.forEach((s, i) => out.push({ title: tr(p.title), section: tr(s.title), kind: tr('Tutorial'), href: `${partHref(p.slug)}#step-${i + 1}`, text: partSearchText(p, i, tr) }));
  }
  return out;
}
export const GET = () => new Response(JSON.stringify(entries()), { headers: { 'content-type': 'application/json' } });
