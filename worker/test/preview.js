// The admin page on this computer, with the real posts and a stand-in for GitHub and the sign-in: node test/preview.js, then http://localhost:8799
import fs from 'node:fs';
import http from 'node:http';
import worker from '../src/index.js';
import { env, standIn, token } from './stand-in.js';
const dir = new URL('../../src/content/devlog/', import.meta.url);
const gh = standIn(Object.fromEntries(fs.readdirSync(dir).map((f) => [f, fs.readFileSync(new URL(f, dir), 'utf8')])));
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const ASSETS = {
  fetch: async (r) => {
    const name = new URL(r.url).pathname.slice(1) || 'index.html';
    const file = new URL(`../public/${name}`, import.meta.url);
    return fs.existsSync(file) ? new Response(fs.readFileSync(file), { headers: { 'Content-Type': TYPES[name.split('.').pop()] } }) : new Response('Not found', { status: 404 });
  },
};
http
  .createServer(async (req, res) => {
    const body = await new Response(req).text().catch(() => '');
    // Someone else edits a post, to see the 409 message.
    if (req.url === '/stand-in/edit') return gh.files.set('hello-from-red-maple.md', `${gh.files.get('hello-from-red-maple.md')}\nEdited.\n`), res.end('ok');
    const r = await worker.fetch(new Request(`http://localhost:8799${req.url}`, { method: req.method, headers: { ...req.headers, 'Cf-Access-Jwt-Assertion': await token() }, body: body || undefined }), { ...env, ASSETS });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  })
  .listen(8799, () => console.log('http://localhost:8799'));
