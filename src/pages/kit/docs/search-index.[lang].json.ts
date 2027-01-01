// The search index in another language (see search-index.json.ts).
import { I18N } from '../../../data/kit';
import { entries } from './search-index.json';
const files = import.meta.glob<Record<string, string>>('../../../i18n/kit/*.json', { eager: true, import: 'default' });
const noTags = (s: string) => s.replace(/<\d+=(.*?)\/>/g, '$1').replace(/<\/?\d+>/g, '').replace(/‹/g, '<');
// Letters only: the same text may be written with other spaces in the page and here.
const bare = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[\s<>]+/g, '');

export const getStaticPaths = () => Object.keys(files).map((f) => ({ params: { lang: f.split('/').pop()!.slice(0, -5) }, props: { f } }));
export function GET({ params, props }: { params: { lang: string }; props: { f: string } }) {
  const texts = new Map(Object.entries({ ...files[props.f], ...I18N[params.lang] }).map(([k, v]) => [bare(noTags(k)), noTags(v)]));
  return new Response(JSON.stringify(entries((s) => texts.get(bare(s)) ?? s)), { headers: { 'content-type': 'application/json' } });
}
