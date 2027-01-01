import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { withStatus } from '../src/posts.js';
import { env, sha, standIn, token } from './stand-in.js';

const A = '---\ntitle: "First: ünï"\ntag: news\ndate: 2026-11-01 # a note\nsummary: One\n---\n\nText\nstatus: not this one\n';
const B = '---\r\ntitle: Second\r\ntag: kit\r\ndate: 2026-12-01\r\nstatus: hidden # why\r\nsummary: Two\r\n---\r\nText\r\n';
const fresh = () => standIn({ 'first.md': A, 'second.md': B, 'README.txt': 'x' });
const assets = { ASSETS: { fetch: async () => new Response('page') } };
const ask = async (path, { jwt, method = 'GET', body, headers = {}, e = {} } = {}) => {
  const h = { ...headers };
  if (jwt !== null) h['Cf-Access-Jwt-Assertion'] = jwt ?? (await token());
  if (body) Object.assign(h, { Origin: 'https://admin.test', 'Content-Type': 'application/json', ...headers });
  return worker.fetch(new Request(`https://admin.test${path}`, { method, headers: h, body: body && JSON.stringify(body) }), { ...env, ...assets, ...e });
};
const save = (changes, o = {}) => ask('/api/save', { method: 'POST', body: { changes }, ...o });

test('only people signed in at neoprototype.ca', async () => {
  const gh = fresh();
  const bad = {
    none: null,
    rubbish: 'a.b.c',
    forged: await token({}, { forged: true }),
    'other app': await token({}, { audience: 'other' }),
    'other team': await token({}, { issuer: 'https://evil.cloudflareaccess.com' }),
    expired: await token({}, { exp: Math.floor(Date.now() / 1000) - 120 }),
    gmail: await token({ email: 'x@gmail.com' }),
    lookalike: await token({ email: 'x@evilneoprototype.ca' }),
    subdomain: await token({ email: 'x@neoprototype.ca.evil.com' }),
    'two @': await token({ email: 'x@gmail.com@neoprototype.ca' }),
    'no email': await token({ email: undefined }),
  };
  for (const [name, jwt] of Object.entries(bad)) for (const path of ['/', '/admin/', '/admin.js', '/api/me', '/api/posts']) assert.equal((await ask(path, { jwt })).status, 403, `${name} ${path}`);
  assert.equal((await save([{ id: 'first', sha: sha(A), status: 'draft' }], { jwt: bad.gmail })).status, 403);
  for (const e of [{ TEAM_DOMAIN: '' }, { POLICY_AUD: '' }]) assert.equal((await ask('/', { e })).status, 403, 'not set up');
  assert.equal(gh.calls, 0);
  assert.deepEqual(await (await ask('/api/me')).json(), { email: 'someone@neoprototype.ca' });
  assert.equal((await ask('/')).status, 200);
});

test('posts come with sha and status, newest first', async () => {
  fresh();
  const { posts } = await (await ask('/admin/api/posts')).json();
  assert.deepEqual(posts.map((p) => [p.id, p.sha, p.status, p.date]), [['second', sha(B), 'hidden', '2026-12-01'], ['first', sha(A), 'published', '2026-11-01']]);
});

test('a save is one commit and changes only the status line', async () => {
  const gh = fresh();
  const res = await save([{ id: 'first', sha: sha(A), status: 'draft' }, { id: 'second', sha: sha(B), status: 'published' }]);
  assert.equal(res.status, 200);
  assert.equal(gh.commits.length, 1);
  assert.equal(gh.commits[0].branch.branchName, 'main');
  assert.equal(JSON.stringify(gh.commits).includes('someone@'), false, 'no email in the public history');
  assert.equal(gh.files.get('first.md'), A.replace('summary: One\n', 'summary: One\nstatus: draft\n'));
  assert.equal(gh.files.get('second.md'), B.replace('status: hidden # why', 'status: published'));
  assert.equal(withStatus(A, 'published'), A);
});

test('409 on a stale sha, and nothing is saved', async () => {
  const gh = fresh();
  const res = await save([{ id: 'first', sha: sha(A), status: 'draft' }, { id: 'second', sha: 'b'.repeat(40), status: 'draft' }]);
  assert.equal(res.status, 409);
  assert.deepEqual((await res.json()).stale, ['second']);
  assert.equal(gh.commits.length, 0);
});

test('main moves during the save: fine for other files, 409 for the same post', async () => {
  let gh = fresh();
  gh.beforeSave = () => (gh.head = 'c'.repeat(40));
  assert.equal((await save([{ id: 'first', sha: sha(A), status: 'draft' }])).status, 200);
  assert.equal(gh.commits.length, 1);
  gh = fresh();
  gh.beforeSave = () => ((gh.head = 'd'.repeat(40)), gh.files.set('first.md', `${A}more`));
  assert.equal((await save([{ id: 'first', sha: sha(A), status: 'draft' }])).status, 409);
  assert.equal(gh.commits.length, 0);
});

test('nothing but the three statuses, in the posts folder, from this page', async () => {
  const gh = fresh();
  for (const c of [{ status: 'deleted' }, { status: 'draft\ntitle: x' }, { status: ['draft'] }, { sha: 'x' }]) assert.equal((await save([{ id: 'first', sha: sha(A), status: 'draft', ...c }])).status, 400);
  for (const id of ['../../pages/index', 'README', 'first.md', '__proto__']) assert.equal((await save([{ id, sha: sha(A), status: 'draft' }])).status, 409);
  assert.equal((await save([])).status, 400);
  assert.equal((await save([{ id: 'first', sha: sha(A), status: 'draft' }], { headers: { Origin: 'https://evil.test' } })).status, 403);
  assert.equal((await ask('/api/save')).status, 404);
  assert.equal((await save([{ id: 'first', sha: sha(A), status: 'draft' }], { e: { GITHUB_TOKEN: undefined } })).status, 503);
  assert.equal(gh.commits.length, 0);
});
