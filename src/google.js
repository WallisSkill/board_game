// Checks the ID token the "Sign in with Google" button gives the browser. No secret is needed for this: Google signs
// the token, and its public keys are open to everyone.
// https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
let keys = null; // { at: until when they may be used, list }

async function googleKeys() {
  if (keys && keys.until > Date.now()) return keys.list;
  const res = await fetch(CERTS);
  if (!res.ok) throw new Error(`Google keys: ${res.status}`);
  const age = +(res.headers.get('Cache-Control')?.match(/max-age=(\d+)/)?.[1] || 300);
  keys = { until: Date.now() + age * 1000, list: (await res.json()).keys };
  return keys.list;
}

const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const json = (s) => JSON.parse(new TextDecoder().decode(bytes(s)));

// { sub, email } of the account, or null when the token is not a valid one for this site. email only if Google has
// checked it; nothing but the comparison with ADMIN_EMAIL uses it.
export async function googleUser(token, client, list = googleKeys) {
  const [head, body, sign, more] = String(token || '').split('.');
  if (!client || !sign || more !== undefined) return null;
  let h, b;
  try {
    h = json(head);
    b = json(body);
  } catch {
    return null;
  }
  if (h.alg !== 'RS256') return null;
  const jwk = (await list()).find((k) => k.kid === h.kid);
  if (!jwk) return null;
  const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, alg, false, ['verify']);
  let signed = false;
  try {
    signed = await crypto.subtle.verify(alg, key, bytes(sign), new TextEncoder().encode(`${head}.${body}`));
  } catch {}
  const mine = b.aud === client && ['accounts.google.com', 'https://accounts.google.com'].includes(b.iss) && b.exp * 1000 > Date.now();
  return signed && mine && typeof b.sub === 'string' && b.sub ? { sub: b.sub, email: b.email_verified === true ? String(b.email).toLowerCase() : '' } : null;
}
