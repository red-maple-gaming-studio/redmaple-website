import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { readPost, withStatus } from '../src/posts.js';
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

test('posts come with their cover and an excerpt', () => {
  const read = (front, body = '') => readPost('x.md', 'sha', `---\ntitle: X\n${front}---\n${body}`);
  const p = read('cover: /devlog/team.webp\nsummary: "Who we are: a team."\n', '\nText\n');
  assert.deepEqual([p.cover, p.excerpt], ['/devlog/team.webp', 'Who we are: a team.']);
  assert.equal(read('tag: kit\n', '\n## Head\n\n<figure>\n</figure>\n\nWe *made* a\n[kit](/kit/).\n\nMore\n').excerpt, 'We made a kit.');
  const long = read('tag: kit\n', 'word '.repeat(200)).excerpt;
  assert.ok(long.length <= 241 && long.endsWith('word…'));
  assert.equal(read('tag: kit\n').excerpt, '');
  for (const c of ['//evil.com/a.png', 'https://evil.com/a.png', '/../a.png', '/a/../b.png', '/a.html', '[1]', 'javascript:x.png', '/a.png?x']) assert.equal(read(`cover: ${c}\n`).cover, null, c);
  assert.equal(read('tag: kit\n').cover, null);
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

test('a coming soon entry has a status like any post', async () => {
  const soon = '---\ntitle: Later\ntag: dragon\nsummary: x\nsoon: true\nstatus: draft\n---\n';
  const gh = standIn({ 'first.md': A, 'later.md': soon });
  const later = (await (await ask('/api/posts')).json()).posts.find((p) => p.id === 'later');
  assert.deepEqual([later.status, later.soon, later.date], ['draft', true, null]);
  assert.equal((await save([{ id: 'later', sha: later.sha, status: 'published' }])).status, 200);
  assert.equal(gh.files.get('later.md'), soon.replace('draft', 'published'));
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
