// The devlog admin: a page and a small API, both only for people signed in with Google at neoprototype.ca.
import { signedIn } from './access.js';
import { Problem, listPosts, readChanges, savePosts } from './posts.js';

// From the site come the posts' covers, and the page looks there whether a change is live.
const SAFE = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' https://redmaple.neoprototype.ca; font-src 'self'; connect-src 'self' https://redmaple.neoprototype.ca; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...SAFE, 'Content-Type': 'application/json; charset=utf-8' } });

async function api(path, request, env, email) {
  if (path === '/api/me' && request.method === 'GET') return json({ email });
  if (path === '/api/posts' && request.method === 'GET') return json({ posts: await listPosts(env) });
  if (path === '/api/save' && request.method === 'POST') {
    // Only from this page, not from another site in the same browser.
    if (request.headers.get('Origin') !== new URL(request.url).origin || !request.headers.get('Content-Type')?.startsWith('application/json')) throw new Problem(403, 'This request did not come from the admin page.');
    const changes = readChanges(await request.json().catch(() => null));
    const result = await savePosts(env, changes);
    console.log(JSON.stringify({ saved: result, by: email, changes })); // the Worker's own log, not the public repository
    return json(result);
  }
  throw new Problem(404, 'Not found.');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // The same Worker can stand at the top of its own address or under /admin/.
    if (url.pathname === '/admin') return Response.redirect(`${url.origin}/admin/`, 302);
    const path = url.pathname.replace(/^\/admin\//, '/');
    const isApi = path.startsWith('/api/');
    const email = await signedIn(request, env);
    if (!email) return isApi ? json({ error: 'You are not signed in.' }, 403) : new Response('You are not signed in.', { status: 403, headers: { ...SAFE, 'Content-Type': 'text/plain; charset=utf-8' } });
    if (isApi) {
      try {
        return await api(path, request, env, email);
      } catch (e) {
        if (e instanceof Problem) return json({ error: e.message, ...e.more }, e.code);
        console.error(e instanceof Error ? e.message : 'unknown error');
        return json({ error: 'Something went wrong. Nothing was saved.' }, 500);
      }
    }
    const file = await env.ASSETS.fetch(new Request(new URL(path, url.origin), { method: request.method, headers: request.headers }));
    const out = new Response(file.body, file);
    for (const [k, v] of Object.entries(SAFE)) out.headers.set(k, v);
    return out;
  },
};
