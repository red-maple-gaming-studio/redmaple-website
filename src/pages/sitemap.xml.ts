import type { APIRoute } from 'astro';
import { GAME_URL, NAV } from '../data/site';
import { KIT_TABS, TUTORIALS, tutorialHref } from '../data/kit';
import { PARTS, SERIES_BASE, partHref } from '../data/ember-oath';
import { DOCS_PAGES, docsHref } from '../lib/kit-docs';
import { NAMESPACES, TYPES, nsHref, typeHref } from '../lib/kit-api';
import { POSTS, postHref } from '../lib/devlog';

export const GET: APIRoute = ({ site }) => {
  const paths = new Set(['/', ...NAV.map((n) => n.href), GAME_URL, ...POSTS.map(postHref), '/press-kit/', '/sprite-lab/', '/cookies/', ...KIT_TABS.map((t) => t.href), ...DOCS_PAGES.map((p) => docsHref(p.slug)), ...NAMESPACES.map(nsHref), ...TYPES.map(typeHref), ...TUTORIALS.map((t) => tutorialHref(t.slug)), SERIES_BASE, ...PARTS.map((p) => partHref(p.slug))]);
  const urls = [...paths].map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
