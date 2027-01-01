// Gives every docs, API and tutorial page a small file per language with just its own texts: /kit/i18n/<page>.<lang>.json.
// The translations are in src/i18n/kit/<lang>.json, English text first. See tools/i18n/README.md.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = new URL('../../src/i18n/kit/', import.meta.url);
// Words the scripts write (src/scripts/kit.ts, docs/search.astro): not in the HTML.
const SCRIPTS = new Set(['Copy', 'Copied', 'Press Ctrl+C', 'Show fewer', '{n} types found', '1 type found', 'No types match.', 'Link to {name}', '{name} types']);
const SEARCH = new Set(['{n} results for “{q}”', '1 result for “{q}”', ', best 20 shown', 'Nothing found for “{q}”', 'The search could not load. Reload the page to try again.', 'Tutorial', 'Docs']);

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, x, n) => (d ? String.fromCodePoint(+d) : x ? String.fromCodePoint(parseInt(x, 16)) : (ENT[n] ?? m)));
// Letters only, so that tags and line breaks between words make no difference.
const bare = (s) => s.replace(/[\s<>‹]+/g, '');
const bareKey = (k) => bare(k.replace(/<\d+=(.*?)\/>/g, '$1').replace(/<\/?\d+>/g, ''));
const bareHtml = (html) => {
  const main = html.slice(html.indexOf('<main'));
  const attrs = [...main.matchAll(/\s(?:alt|aria-label|placeholder|data-t)="([^"]*)"/g)].map((m) => m[1]).join('\n');
  return bare(decode(`${main.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '')}\n${attrs}`));
};
const load = async () => Promise.all((await fs.readdir(DIR)).map(async (f) => [f.slice(0, -5), JSON.parse(await fs.readFile(new URL(f, DIR), 'utf8'))]));
const pages = async (dir) => (await fs.readdir(dir, { recursive: true })).filter((f) => f.endsWith('index.html')).map((f) => path.join(dir, f));

export default () => ({
  name: 'kit-i18n',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const kit = path.join(fileURLToPath(dir), 'kit');
      const langs = await load();
      const keys = [...new Set(langs.flatMap(([, d]) => Object.keys(d)))].map((k) => [k, bareKey(k)]);
      let files = 0;
      for (const f of (await Promise.all(['docs', 'api', 'tutorials'].map((a) => pages(path.join(kit, a))))).flat()) {
        const html = await fs.readFile(f, 'utf8');
        const at = html.match(/<html[^>]* data-i18n="([^"]+)"/)?.[1];
        if (!at) continue;
        const text = bareHtml(html);
        const own = keys.filter(([k, b]) => SCRIPTS.has(k) || (at.includes('search') && SEARCH.has(k)) || text.includes(b)).map(([k]) => k);
        for (const [lang, d] of langs) {
          const out = path.join(fileURLToPath(dir), `${at}.${lang}.json`);
          await fs.mkdir(path.dirname(out), { recursive: true });
          await fs.writeFile(out, JSON.stringify(Object.fromEntries(own.filter((k) => k in d).map((k) => [k, d[k]]))));
          files++;
        }
      }
      logger.info(`${files} translation files`);
    },
    // npm run dev: the whole language, for any page.
    'astro:server:setup': ({ server }) => {
      server.middlewares.use(async (req, res, next) => {
        const lang = req.url?.match(/^\/kit\/i18n\/.*\.([\w-]+)\.json/)?.[1];
        const d = lang && (await load()).find(([l]) => l === lang)?.[1];
        if (!d) return next();
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify(d));
      });
    },
  },
});
