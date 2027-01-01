// For the tests: a real signing key, a stand-in for Access' key list and a stand-in for GitHub with its own posts.
import { createHash } from 'node:crypto';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';

export const TEAM = 'test-team.cloudflareaccess.com';
export const env = { TEAM_DOMAIN: TEAM, POLICY_AUD: 'test-aud', GITHUB_TOKEN: 'stand-in' };
const keys = await generateKeyPair('RS256');
const other = await generateKeyPair('RS256');
const jwks = { keys: [{ ...(await exportJWK(keys.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }] };
export const token = (claims = {}, o = {}) =>
  new SignJWT({ email: 'someone@neoprototype.ca', ...claims })
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer(o.issuer ?? `https://${TEAM}`)
    .setAudience(o.audience ?? 'test-aud')
    .setExpirationTime(o.exp ?? '5m')
    .sign(o.forged ? other.privateKey : keys.privateKey);

export const sha = (t) => createHash('sha1').update(`blob ${Buffer.byteLength(t)}\0${t}`).digest('hex');
export function standIn(files) {
  const gh = { files: new Map(Object.entries(files)), head: 'a'.repeat(40), commits: [], calls: 0, beforeSave: null };
  const real = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input?.url ?? input);
    if (url === `https://${TEAM}/cdn-cgi/access/certs`) return Response.json(jwks);
    if (url !== 'https://api.github.com/graphql') return real(input, init);
    gh.calls++;
    const { query, variables } = JSON.parse(init.body);
    if (!query.includes('mutation'))
      return Response.json({ data: { repository: { ref: { target: { oid: gh.head } }, object: { entries: [...gh.files].map(([name, text]) => ({ name, type: 'blob', object: { oid: sha(text), text, isTruncated: false } })) } } } });
    gh.beforeSave?.();
    gh.beforeSave = null;
    const i = variables.input;
    if (i.expectedHeadOid !== gh.head) return Response.json({ data: { createCommitOnBranch: null }, errors: [{ type: 'STALE_DATA', message: 'moved' }] });
    for (const a of i.fileChanges.additions) gh.files.set(a.path.split('/').pop(), Buffer.from(a.contents, 'base64').toString('utf8'));
    gh.head = sha(gh.head + Math.random());
    gh.commits.push(i);
    return Response.json({ data: { createCommitOnBranch: { commit: { oid: gh.head } } } });
  };
  return gh;
}
