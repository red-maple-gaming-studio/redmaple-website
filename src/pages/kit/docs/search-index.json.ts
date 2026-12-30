// What the docs search looks through: every guide and tutorial, one entry per section.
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
const words = (v: unknown): string =>
  typeof v === 'string' ? v : Array.isArray(v) ? v.map(words).join(' ') : v && typeof v === 'object' ? Object.entries(v).filter(([k]) => !['type', 'id', 'image', 'slug'].includes(k)).map(([, x]) => words(x)).join(' ') : '';

export function GET() {
  const out: Entry[] = [];
  for (const p of DOCS_PAGES) {
    let cur: Entry = { title: p.title, section: '', kind: 'Docs', href: docsHref(p.slug), text: '' };
    out.push(cur);
    for (const b of p.blocks) {
      if (b.type === 'h2' || b.type === 'step') {
        cur = { title: p.title, section: b.type === 'h2' ? b.text : b.title, kind: 'Docs', href: `${docsHref(p.slug)}#${b.id}`, text: b.type === 'step' ? words(b.body) : '' };
        out.push(cur);
      } else cur.text = `${cur.text} ${words(b)}`.trim();
    }
  }
  out.push({ title: 'API reference', section: '', kind: 'API', href: REF_BASE, text: 'Every public class, struct, enum and interface in the RedMapleGS namespaces, with its members, parameters, return values and example code.' });
  for (const n of NAMESPACES) out.push({ title: n.ns, section: '', kind: 'API', href: nsHref(n), text: n.use });
  for (const t of TYPES) out.push({ title: t.name, section: '', kind: 'API', href: typeHref(t), text: `${plain(t.summary.join(' '))} ${[...new Set((t.members ?? []).map((m) => m.name))].join(' ')}` });
  for (const t of TUTORIALS) {
    out.push({ title: t.title, section: '', kind: 'Tutorial', href: tutorialHref(t.slug), text: `${t.intro} ${t.before}` });
    t.steps.forEach((s, i) => out.push({ title: t.title, section: s.title, kind: 'Tutorial', href: `${tutorialHref(t.slug)}#step-${i + 1}`, text: s.text }));
  }
  out.push({ title: SERIES.title, section: '', kind: 'Tutorial', href: SERIES_BASE, text: SERIES.intro });
  for (const p of PARTS) {
    out.push({ title: p.title, section: '', kind: 'Tutorial', href: partHref(p.slug), text: `${p.intro} ${p.result}` });
    p.steps.forEach((s, i) => out.push({ title: p.title, section: s.title, kind: 'Tutorial', href: `${partHref(p.slug)}#step-${i + 1}`, text: partSearchText(p, i) }));
  }
  return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } });
}
