// The C# API reference: src/data/api-reference.json (made from the kit's code, see tools/api-reference) as pages.
import data from '../data/api-reference.json';

export interface ApiParam { name: string; type: string; text?: string[] }
export interface ApiMember {
  id: string; kind: string; name: string; decl: string; types?: string[]; summary: string[]; short?: string; remarks?: string[];
  params?: ApiParam[]; returnType?: string; returns?: string[]; exceptions?: { type: string; text?: string[] }[]; example?: string; see?: string[]; json?: string;
}
export interface ApiType {
  id: string; name: string; ns: string; kind: string; isStatic?: boolean; decl: string; summary: string[]; short: string; remarks?: string[];
  remarksTitle?: string; formula?: string; formulaNote?: string; example?: string; see?: string[]; usedBy?: string[]; editors?: string[]; members?: ApiMember[]; nested?: ApiType[];
}

export const API_BUILD = data.build;
export const ASSEMBLY = data.assembly;
export const TYPES = data.types as unknown as ApiType[];
export const REF_BASE = '/kit/api/';

const ROOT = 'RedMapleGS.TurnBased2DRPGKit';
export interface ApiNamespace { ns: string; label: string; slug: string; text: string; use: string; example: string; types: ApiType[] }
// Order, descriptions and examples of the namespace pages.
export const NAMESPACES: ApiNamespace[] = [
  {
    ns: ROOT, label: 'TurnBased2DRPGKit', slug: 'turnbased2drpgkit', use: 'Load a game set and look up its records: classes, traits, gear, units and the checks.', text: 'loading a game set and its records.',
    example: `using ${ROOT};\n\nGameDatabase.Load(GameDatabase.SampleGameSetId, db =>\n{\n    ClassData rider = db.GetClass("class_rider");\n    Debug.Log(rider.name);\n});`,
  },
  {
    ns: `${ROOT}.Rules`, label: 'Rules', slug: 'rules', use: 'The battle math: stats, hits, damage, healing, traits, prices and promotion.', text: 'the battle math, stats, traits, prices and promotion. The same rules run in Playtest, the Damage preview and your exported game.',
    example: `using ${ROOT}.Rules;\n\nStatBlock lv10 = StatRules.AverageAtLevel(archer, 10);   // Lv 10 stats\nint hp = DamageRules.Damage(ctx, db.Combat);\nDamageBreakdown why = DamageRules.Explain(ctx, db.Combat);`,
  },
  {
    ns: `${ROOT}.Scenarios`, label: 'Scenarios', slug: 'scenarios', use: 'Test scenarios from the Scenario Builder: maps, zones, goals and talks.', text: 'the test scenarios of the Scenario Builder, their maps, goals and talks.',
    example: `using ${ROOT}.Scenarios;\n\nScenarioData scenario = db.GetScenario("scn_bridge_ambush");\nvar players = scenario.UnitsOf(Side.Player);\nvar arrivals = scenario.UnitsAppearingOn(2);   // enemies that join on turn 2`,
  },
  {
    ns: `${ROOT}.Battles`, label: 'Battles', slug: 'battles', use: 'The battle screen that plays a scenario, and the events it tells your game.', text: 'the battle screen that plays a scenario, and the events it tells your game.',
    example: `using ${ROOT}.Battles;\n\nbattle.Happened += e =>\n{\n    if (e.Shown && e.Kind == BattleEventKind.Hit) audioSource.PlayOneShot(hitSound);\n};\nbattle.Finished += won => SceneManager.LoadScene(won ? "NextChapter" : "Title");`,
  },
  {
    ns: `${ROOT}.Json`, label: 'Json', slug: 'json', use: 'Write the kit’s data files in the same form as the editor.', text: "write the kit's data files in the same form as the editor.",
    example: `using ${ROOT}.Json;\n\nstring json = DataWriter.WriteClasses(db.Classes, db.GetUnknownFields(db.Paths.classes));`,
  },
].map((n) => ({ ...n, types: TYPES.filter((t) => t.ns === n.ns).sort((a, b) => a.name.localeCompare(b.name, 'en')) }));
if (NAMESPACES.reduce((n, x) => n + x.types.length, 0) !== TYPES.length) throw new Error('api-reference.json has a namespace the site does not know');

export const nsOf = (t: ApiType) => NAMESPACES.find((n) => n.ns === t.ns)!;
export const nsHref = (n: ApiNamespace) => `${REF_BASE}${n.slug}/`;
export const typeHref = (t: ApiType) => `${nsHref(nsOf(t))}${t.name.toLowerCase()}/`;
const KINDS = [['class', 'Classes'], ['struct', 'Structs'], ['enum', 'Enums'], ['interface', 'Interfaces']] as const;
/** A namespace's types by kind, A to Z; a kind with no types is left out. */
export const byKind = (n: ApiNamespace) => KINDS.map(([k, label]) => ({ label, types: n.types.filter((t) => t.kind === k) })).filter((g) => g.types.length);
/** Every type in the order of the side menu, for Previous / Next. */
export const inOrder = (n: ApiNamespace) => byKind(n).flatMap((g) => g.types);
export const kindLabel = (t: ApiType) => (t.isStatic ? 'static class' : t.kind);
const BY_NAME = new Map(TYPES.map((t) => [t.name, t]));
export const typeNamed = (name: string) => BY_NAME.get(name);

// ---------- Members ----------
const slug = (name: string) => name.toLowerCase().replace(/^operator /, 'op-').replace(/==/, 'equal').replace(/!=/, 'not-equal').replace(/\+/, 'plus').replace(/-$/, 'minus').replace(/\*/, 'times').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Overloads share one heading, so one anchor. Names that differ only by case get a number. */
export const memberAnchors = (t: ApiType) => {
  const out = new Map<string, string>();
  const used = new Set(['overview', 'example', 'constructors', 'fields', 'properties', 'events', 'methods', 'operators', 'values', 'details', 'remarks', 'see-also', 'used-by', 'members']);
  for (const m of t.members ?? []) {
    const key = `${m.kind === 'constructor' ? 'new ' : ''}${m.name}`;
    if (out.has(key)) continue;
    let s = m.kind === 'constructor' ? 'constructor' : slug(m.name) || 'member';
    while (used.has(s)) s += '-2';
    used.add(s);
    out.set(key, s);
  }
  return out;
};
const ANCHORS = new Map(TYPES.map((t) => [t.name, memberAnchors(t)]));
export const anchorOf = (t: ApiType, m: ApiMember) => (ANCHORS.get(t.name) ?? memberAnchors(t)).get(`${m.kind === 'constructor' ? 'new ' : ''}${m.name}`)!;
export const memberShort = (m: ApiMember) => m.short ?? firstSentence(m.summary.join(' '));
const firstSentence = (s: string) => s.split(/(?<=[a-z0-9)\]"%…`])\.\s(?=[A-Z[`])/)[0].replace(/\.?$/, '.');

/** The page of "Type" or "Type.Member", or null. */
export const refHref = (name: string): string | null => {
  const [tn, mn] = name.split('.');
  const t = BY_NAME.get(tn);
  if (!t) return null;
  if (!mn) return typeHref(t);
  const a = ANCHORS.get(tn)!.get(mn);
  return a ? `${typeHref(t)}#${a}` : null;
};

// ---------- Text ----------
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// One-word names that are also plain English: linked only when the comment links them or a member follows.
const PLAIN = new Set(TYPES.map((t) => t.name).filter((n) => /^[A-Z][a-z]+$/.test(n)));
const NAMES = /\b([A-Z][A-Za-z0-9]+)(\.[A-Za-z]\w*)?/g;
const link = (href: string, label: string) => `<a href="${href}">${esc(label)}</a>`;
const linkNames = (s: string, self?: string) => {
  let out = '', at = 0;
  for (const m of s.matchAll(NAMES)) {
    if (/[\w./\\]/.test(s[m.index - 1] ?? '')) continue; // part of a path or a longer name
    const t = BY_NAME.get(m[1]);
    if (!t) continue;
    const full = m[2] ? refHref(m[1] + m[2]) : null;
    if (m[2] && !full && /^\.(json|cs|md|unity|asset|png)$/.test(m[2])) continue;
    if (!full && (PLAIN.has(m[1]) || m[1] === self)) continue;
    const label = full ? m[0] : m[1];
    out += esc(s.slice(at, m.index)) + link(full ?? typeHref(t), label);
    at = m.index + label.length;
  }
  return out + esc(s.slice(at));
};
/** A comment's text as HTML: [[id|label]] links, `code`, and type names linked to their page. */
export const rich = (s: string, self?: string) =>
  s
    .split(/(\[\[[^\]|]+\|(?:[^\]]|\](?!\]))+\]\]|`[^`]+`)/)
    .map((p) => {
      const l = p.match(/^\[\[([^|]+)\|([\s\S]+)\]\]$/);
      if (l) {
        const label = l[2].replace(new RegExp(`^${self}\\.`), '');
        const href = refHref(l[2]) ?? refHref(l[2].replace(/<.*$/, ''));
        return href && l[2] !== self ? link(href, label) : `<code>${esc(label)}</code>`;
      }
      if (/^`[^`]+`$/.test(p)) return `<code>${esc(p.slice(1, -1))}</code>`;
      return linkNames(p, self);
    })
    .join('');
/** Plain text of a comment, for the search and descriptions. */
export const plain = (s: string) => s.replace(/\[\[[^|\]]+\|((?:[^\]]|\](?!\]))+)\]\]/g, '$1').replace(/`/g, '');
/** A C# type with the kit's own types linked. */
export const typeHtml = (s: string) => esc(s).replace(/[A-Za-z_]\w*/g, (w) => (BY_NAME.has(w) && w.length > 1 ? link(typeHref(BY_NAME.get(w)!), w) : w));

// ---------- Code colours ----------
const KEYWORDS = new Set('abstract as async await bool break case catch class const continue default delegate do double else enum event explicit false finally float for foreach get if implicit in init int interface internal is long namespace new null object operator out override params private protected public readonly ref return sealed set static string struct switch this throw true try typeof uint using var virtual void when where while'.split(' '));
export const highlight = (code: string) =>
  code
    .split(/(\/\/[^\n]*|\$?"(?:[^"\\\n]|\\.)*"|\b[A-Za-z_]\w*\b)/)
    .map((t, i, all) => {
      if (i % 2 === 0) return esc(t);
      if (t.startsWith('//')) return `<i>${esc(t)}</i>`;
      if (/^\$?"/.test(t)) return `<s>${esc(t)}</s>`;
      if (KEYWORDS.has(t)) return `<b>${t}</b>`;
      if (/^[A-Z]/.test(t) && !/^[A-Z]$/.test(t)) return `<u>${t}</u>`;
      return all[i + 1]?.startsWith('(') ? `<u>${t}</u>` : t;
    })
    .join('');

// ---------- Links between types ----------
/** Every type name in a type's comments and members. */
const mentions = (t: ApiType) => {
  const text = JSON.stringify([t.summary, t.remarks, (t.members ?? []).map((m) => [m.decl, m.summary, m.remarks, m.returns])]);
  const out = new Map<string, number>();
  for (const m of text.matchAll(/\b[A-Z][A-Za-z0-9]+\b/g)) if (BY_NAME.has(m[0]) && m[0] !== t.name && !PLAIN.has(m[0])) out.set(m[0], (out.get(m[0]) ?? 0) + 1);
  return out;
};
const MENTIONS = new Map(TYPES.map((t) => [t.name, mentions(t)]));
export const seeAlso = (t: ApiType) =>
  t.see ?? [...MENTIONS.get(t.name)!].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 4).map(([n]) => n);
export const usedBy = (t: ApiType) => t.usedBy ?? TYPES.filter((o) => o !== t && MENTIONS.get(o.name)!.has(t.name)).map((o) => o.name);
export const memberSee = (t: ApiType, m: ApiMember) => {
  if (m.see) return m.see;
  const out: string[] = [];
  const add = (n: string) => { if (n !== t.name && n !== `${t.name}.${m.name}` && refHref(n) && !out.includes(n)) out.push(n); };
  for (const s of [...m.summary, ...(m.remarks ?? []), ...(m.returns ?? [])]) for (const l of s.matchAll(/\[\[[^|\]]+\|([\w.]+)\]\]/g)) add(l[1]);
  for (const p of [...(m.types ?? []), m.returnType ?? '']) for (const w of p.matchAll(/[A-Z]\w+/g)) add(w[0]);
  return out.slice(0, 4);
};
