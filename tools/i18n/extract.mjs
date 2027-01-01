// Lists the texts on the built docs, API and tutorial pages that have no translation yet.
// npm run build, then: node tools/i18n/extract.mjs <folder with playwright-core> [out.json]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const [, , pw, out = 'missing.json'] = process.argv;
const { chromium } = createRequire(path.resolve(pw, 'x.js'))('playwright-core');
const root = path.resolve(import.meta.dirname, '../..');
const pages = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? pages(path.join(d, e.name)) : e.name === 'index.html' ? [path.join(d, e.name)] : []));
const files = ['docs', 'api', 'tutorials'].flatMap((a) => pages(path.join(root, 'dist/kit', a)));
const code = fs.readFileSync(path.join(root, 'src/scripts/i18n-units.js'), 'utf8').replace(/^export /gm, '');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.addScriptTag({ content: code });
const seen = {};
for (const f of files) {
  const keys = await page.evaluate((html) => {
    const d = new DOMParser().parseFromString(html, 'text/html');
    const main = d.querySelector('#main');
    if (!main) return [];
    const words = JSON.parse(d.getElementById('kit-i18n').textContent).vi;
    const own = [...main.querySelectorAll('[data-t]')].map((e) => e.dataset.t).filter((k) => !(k in words));
    return [...units(main), ...attrs(main)].map((u) => u.key).concat(own).filter((k) => !(k in words));
  }, fs.readFileSync(f, 'utf8'));
  for (const k of keys) (seen[k] ??= new Set()).add(path.relative(path.join(root, 'dist/kit'), path.dirname(f)).replaceAll('\\', '/'));
}
await browser.close();
const dir = path.join(root, 'src/i18n/kit');
const langs = fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) : [];
const missing = Object.fromEntries(Object.entries(seen).filter(([k]) => !langs.length || langs.some((l) => !(k in l))).map(([k, v]) => [k, [...v]]));
fs.writeFileSync(out, JSON.stringify(missing, null, 1));
console.log(`${files.length} files, ${Object.keys(seen).length} texts, ${Object.keys(missing).length} without a translation`);
