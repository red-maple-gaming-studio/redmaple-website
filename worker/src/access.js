// Who is asking: the signed token Cloudflare Access adds to every request it lets through.
import { createRemoteJWKSet, jwtVerify } from 'jose';

const DOMAIN = '@neoprototype.ca';
const keySets = new Map();

/** The signed-in person's email, or null. Anything missing, wrong or not set up means null. */
export async function signedIn(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  const team = env.TEAM_DOMAIN?.trim();
  const audience = env.POLICY_AUD?.trim();
  if (!token || !audience || !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team ?? '')) return null;
  const issuer = `https://${team}`;
  if (!keySets.has(issuer)) keySets.set(issuer, createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`)));
  try {
    const { payload } = await jwtVerify(token, keySets.get(issuer), { issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp', 'email'] });
    const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
    return /^[^@\s]+@[^@\s]+$/.test(email) && email.endsWith(DOMAIN) ? email : null;
  } catch {
    return null;
  }
}
