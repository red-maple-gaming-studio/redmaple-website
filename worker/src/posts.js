// The devlog posts in the GitHub repository: read them, and change their status. Nothing else can be changed from here.
import { parse } from 'yaml';

const REPO = { owner: 'red-maple-gaming-studio', name: 'redmaple-website' };
const BRANCH = 'main';
const FOLDER = 'src/content/devlog';
export const STATUSES = ['published', 'draft', 'hidden'];

/** An answer for the page: a status code and words people can act on. */
export class Problem extends Error {
  constructor(code, message, more = {}) {
    super(message);
    this.code = code;
    this.more = more;
  }
}

async function github(env, query, variables) {
  if (!env.GITHUB_TOKEN) throw new Problem(503, 'The GitHub token is not set up yet.');
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'devlog-admin' },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 401) throw new Problem(502, 'GitHub did not accept the token. It may have expired.');
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Problem(502, `GitHub did not answer as expected (${res.status}).`);
  return body;
}

const FRONT = /^(\uFEFF?---\r?\n)([\s\S]*?\r?\n)(---[ \t]*(?:\r?\n|$))/;

/** The post's summary, or else its first paragraph as plain text. The page cuts it to two lines. */
function excerpt(summary, body) {
  if (summary) return String(summary);
  const first = body.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).find((p) => p && !/^(#|<|!\[|>|[-*+] |\d+\. |```|---)/.test(p)) ?? '';
  const text = first.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]*>|[*`]/g, '').replace(/\s+/g, ' ');
  return text.length > 240 ? `${text.slice(0, 240).replace(/\s\S*$/, '')}…` : text;
}
/** The cover's path on the site, or null. Only a plain path: the page adds the site's address. */
const cover = (path) => (typeof path === 'string' && /^\/[\w-][\w./-]*\.(webp|png|jpe?g|svg|gif|avif)$/i.test(path) && !path.includes('..') && !path.includes('//') ? path : null);

/** What the page shows of a post. */
export function readPost(name, sha, text) {
  const front = FRONT.exec(text);
  let data;
  try {
    data = parse(front?.[2] ?? '') ?? {};
  } catch {
    data = {};
  }
  const status = data.status ?? 'published';
  return {
    id: name.slice(0, -3),
    sha,
    title: String(data.title ?? name),
    excerpt: excerpt(data.summary, text.slice(front?.[0].length ?? 0)),
    cover: cover(data.cover),
    tag: String(data.tag ?? ''),
    date: data.date ? String(data.date instanceof Date ? data.date.toISOString() : data.date).slice(0, 10) : null,
    soon: data.soon === true,
    status: STATUSES.includes(status) ? status : null,
  };
}

/** The file with its new status. Every other character stays as it was. */
export function withStatus(text, status) {
  const m = FRONT.exec(text);
  if (!m) throw new Problem(422, 'This post has no front matter.');
  const [all, open, front, close] = m;
  const lines = front.match(/^status:.*$/gm) ?? [];
  if (lines.length > 1) throw new Problem(422, 'This post has more than one status line. Fix the file first.');
  const end = open.endsWith('\r\n') ? '\r\n' : '\n';
  const next = lines.length ? front.replace(/^status:[^\r\n]*/m, `status: ${status}`) : status === 'published' ? front : `${front}status: ${status}${end}`;
  return open + next + close + text.slice(all.length);
}

/** The newest commit of main, and every post in it. */
async function load(env) {
  const { data, errors } = await github(
    env,
    `query ($owner: String!, $name: String!, $branch: String!, $folder: String!) {
      repository(owner: $owner, name: $name) {
        ref(qualifiedName: $branch) { target { oid } }
        object(expression: $folder) { ... on Tree { entries { name type object { oid ... on Blob { text isTruncated } } } } }
      }
    }`,
    { ...REPO, branch: `refs/heads/${BRANCH}`, folder: `${BRANCH}:${FOLDER}` },
  );
  const repo = data?.repository;
  if (errors?.length || !repo?.ref || !repo.object?.entries) throw new Problem(502, 'GitHub did not return the posts. Check that the token may read this repository.');
  const files = repo.object.entries.filter((e) => e.type === 'blob' && /^[a-z0-9][a-z0-9-]*\.md$/i.test(e.name) && typeof e.object?.text === 'string' && !e.object.isTruncated);
  return { head: repo.ref.target.oid, files: new Map(files.map((e) => [e.name.slice(0, -3), { name: e.name, sha: e.object.oid, text: e.object.text }])) };
}

/** Newest first; posts with no date (coming soon) at the top. */
export async function listPosts(env) {
  const { files } = await load(env);
  return [...files.values()].map((f) => readPost(f.name, f.sha, f.text)).sort((a, b) => (b.date ?? '9').localeCompare(a.date ?? '9'));
}

/** Checks what the page sent: [{ id, sha, status }], each post once. */
export function readChanges(body) {
  const list = body?.changes;
  if (!Array.isArray(list) || !list.length || list.length > 100) throw new Problem(400, 'There is nothing to save.');
  const seen = new Set();
  return list.map((c) => {
    if (typeof c?.id !== 'string' || typeof c.sha !== 'string' || !/^[0-9a-f]{40}$/.test(c.sha) || seen.has(c.id)) throw new Problem(400, 'The changes could not be read.');
    if (!STATUSES.includes(c.status)) throw new Problem(400, 'A status can only be published, draft or hidden.');
    seen.add(c.id);
    return { id: c.id, sha: c.sha, status: c.status };
  });
}

const base64 = (text) => {
  let s = '';
  for (const b of new TextEncoder().encode(text)) s += String.fromCharCode(b);
  return btoa(s);
};

/** Saves all changes as one commit on main. 409 when a post was changed since the page read it. */
export async function savePosts(env, changes) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { head, files } = await load(env);
    const stale = changes.filter((c) => files.get(c.id)?.sha !== c.sha).map((c) => c.id);
    if (stale.length) throw new Problem(409, 'Someone changed these posts since you opened this page. Nothing was saved.', { stale });
    if (changes.some((c) => readPost('', '', files.get(c.id).text).soon)) throw new Problem(422, 'A "Coming soon" entry is not a post yet, so it has no status. Nothing was saved.');
    // Paths come from the list GitHub gave, never from the request.
    const edits = changes.map((c) => ({ ...c, file: files.get(c.id), text: withStatus(files.get(c.id).text, c.status) })).filter((e) => e.text !== e.file.text);
    if (!edits.length) return { commit: null, saved: 0 };
    const title = (e) => readPost(e.file.name, e.sha, e.text).title.replace(/\s+/g, ' ');
    const headline = edits.length === 1 ? `Devlog: "${title(edits[0])}" is now ${edits[0].status}` : `Devlog: new status for ${edits.length} posts`;
    const { data, errors } = await github(
      env,
      `mutation ($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }`,
      {
        input: {
          branch: { repositoryNameWithOwner: `${REPO.owner}/${REPO.name}`, branchName: BRANCH },
          expectedHeadOid: head,
          message: { headline, body: `${edits.map((e) => `- ${title(e)}: ${e.status}`).join('\n')}\n\nSaved from the devlog admin.` },
          fileChanges: { additions: edits.map((e) => ({ path: `${FOLDER}/${e.file.name}`, contents: base64(e.text) })) },
        },
      },
    );
    const commit = data?.createCommitOnBranch?.commit?.oid;
    if (commit) return { commit, saved: edits.length };
    // main moved on between reading and saving: read again. If these posts are unchanged, the save goes through.
    if (!errors?.some((e) => e.type === 'STALE_DATA')) throw new Problem(502, 'GitHub did not save the change. Check that the token may write to this repository.');
  }
  throw new Problem(409, 'The site is being changed by someone else right now. Nothing was saved. Try again.');
}
