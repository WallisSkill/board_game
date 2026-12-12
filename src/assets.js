// The page and its files, stamped with the deployed version so that no browser or cache mixes two of them.
//   /                 never cached. Its scripts and styles point to /v/<version>/…, and since the modules import each
//                     other by relative path, every one of them is loaded from there as well.
//   /v/<version>/…    the same files as without the prefix. A new deploy means new addresses, so browsers and
//                     Cloudflare may keep these for good.
//   /version          the version running now; open pages compare it with their own (public/version.js).
const FOREVER = 'public, max-age=31536000, immutable';
const with_ = (res, headers) => {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(headers)) r.headers.set(k, v);
  return r;
};

export async function serve(req, env) {
  const url = new URL(req.url), ver = env.VERSION?.id || 'dev';
  if (url.pathname === '/version') return new Response(ver, { headers: { 'Cache-Control': 'no-store' } });

  const m = url.pathname.match(/^\/v\/([\w-]+)(\/.+)$/);
  if (m) {
    url.pathname = m[2];
    const res = await env.ASSETS.fetch(new Request(url, req));
    // An older page may still ask for a file it loads late. It gets today's file, which must not be kept
    // under yesterday's address; nor does a local server keep anything while files are being edited.
    const keep = m[1] === ver && ver !== 'dev' && url.hostname !== '127.0.0.1' && url.hostname !== 'localhost';
    return res.ok || res.status === 304 ? with_(res, { 'Cache-Control': keep ? FOREVER : 'no-store' }) : res;
  }

  if (url.pathname === '/' || url.pathname === '/index.html') {
    url.pathname = '/';
    const res = await env.ASSETS.fetch(new Request(url, { headers: { Accept: 'text/html' } }));
    const html = (await res.text())
      .replace(/(<(?:link rel="stylesheet"|script type="module") (?:href|src)=")\//g, `$1/v/${ver}/`)
      .replace('<head>', `<head>\n<meta name="version" content="${ver}">`);
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  return env.ASSETS.fetch(req);
}
