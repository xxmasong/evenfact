// Public front door for Evenfact. Reading is open; the cookie only chooses
// between the product landing page and the application shell.
import { createServer, request as httpRequest } from 'node:http';
import { connect } from 'node:net';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.SITE_PORT || 5100);
const HOST = process.env.SITE_HOST || '0.0.0.0';
const UPSTREAM = process.env.SITE_UPSTREAM ? new URL(process.env.SITE_UPSTREAM) : null;
const PUBLIC_DIR = join(here, 'public');
const COOKIE = 'nv_app';

if (!UPSTREAM) {
  console.error('Set SITE_UPSTREAM');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};
const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
};

const secure = (req) => req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket.encrypted);
const appCookie = (req, maxAge = 31536000) => `${COOKIE}=${maxAge ? '1' : ''}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure(req) ? '; Secure' : ''}`;
const hasAppCookie = (req) => String(req.headers.cookie || '').split(';').some((part) => part.trim() === `${COOKIE}=1`);
const clientIp = (req) => String(req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '').split(',')[0].trim();

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(body);
}
const redirect = (res, location, headers = {}) => send(res, 303, '', { location, ...headers });

async function serveFile(res, urlPath, cache = 'no-cache', headers = {}) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^([/\\])+/, '');
  const file = join(PUBLIC_DIR, clean);
  if (!file.startsWith(PUBLIC_DIR)) return false;
  try {
    const info = await stat(file);
    if (!info.isFile()) return false;
    send(res, 200, await readFile(file), {
      'content-type': TYPES[extname(file)] || 'application/octet-stream',
      'cache-control': cache,
      ...headers,
    });
    return true;
  } catch { return false; }
}

function forwardHeaders(req) {
  const headers = { ...req.headers };
  headers['x-forwarded-for'] = clientIp(req);
  headers['x-forwarded-proto'] = headers['x-forwarded-proto'] || (secure(req) ? 'https' : 'http');
  headers['x-forwarded-host'] = headers.host || '';
  headers['accept-encoding'] = 'identity';
  return headers;
}

const HEAD = '<meta name="evenfact-app" content="1"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/site/maintenance.css">';
const BODY = '<div class="evenfact-maintenance-host" role="status" aria-live="polite"></div><script src="/site/maintenance.js" defer></script><script src="/site/register-sw.js" defer></script>';

function proxy(req, res) {
  const upstream = httpRequest({
    host: UPSTREAM.hostname,
    port: UPSTREAM.port || 80,
    method: req.method,
    path: req.url,
    headers: forwardHeaders(req),
  }, (up) => {
    const type = String(up.headers['content-type'] || '');
    if (!type.includes('text/html') || up.headers['content-encoding']) {
      res.writeHead(up.statusCode || 502, { ...up.headers, ...SECURITY_HEADERS });
      up.pipe(res);
      return;
    }
    const chunks = [];
    up.on('data', (chunk) => chunks.push(chunk));
    up.on('end', () => {
      const html = Buffer.concat(chunks).toString()
        .replace(/<\/head>/i, `${HEAD}</head>`)
        .replace(/<\/body>(?![\s\S]*<\/body>)/i, `${BODY}</body>`);
      const headers = { ...up.headers, ...SECURITY_HEADERS };
      // Only a real page visit counts as "using the app"; background fetches
      // must not bring the cookie back after sign-out.
      if ((req.headers['sec-fetch-mode'] || 'navigate') === 'navigate') headers['set-cookie'] = appCookie(req);
      delete headers['content-length'];
      res.writeHead(up.statusCode || 200, headers);
      res.end(html);
    });
  });
  upstream.on('error', () => send(res, 502, 'The app is not answering right now.', { 'content-type': 'text/plain' }));
  req.pipe(upstream);
}

async function handle(req, res) {
  const path = new URL(req.url, 'http://local').pathname;
  if (path === '/healthz') return send(res, 200, 'ok', { 'content-type': 'text/plain' });
  if (path.startsWith('/site/')) {
    if (await serveFile(res, path.slice(6), 'public, max-age=3600')) return;
    return send(res, 404, 'Not found');
  }
  if (['/manifest.webmanifest', '/sw.js', '/offline.html'].includes(path)) {
    if (await serveFile(res, path.slice(1))) return;
  }
  if (path === '/terms' || path === '/privacy') {
    if (await serveFile(res, `${path.slice(1)}.html`)) return;
  }
  if (path === '/browse') return redirect(res, '/', { 'set-cookie': appCookie(req) });
  if (path === '/logout') return redirect(res, '/', { 'set-cookie': appCookie(req, 0) });

  const page = req.method === 'GET' || req.method === 'HEAD';
  if (page && !hasAppCookie(req) && path === '/') {
    if (await serveFile(res, 'landing.html', 'no-cache', { vary: 'cookie' })) return;
  }
  if (page && !hasAppCookie(req) && path === '/status') {
    if (await serveFile(res, 'status.html', 'no-cache', { vary: 'cookie' })) return;
  }
  return proxy(req, res);
}

const server = createServer((req, res) => handle(req, res).catch((error) => {
  console.error(error);
  if (!res.headersSent) send(res, 500, 'Something went wrong.');
  else res.end();
}));

server.on('upgrade', (req, socket, head) => {
  if (!UPSTREAM) return socket.end('HTTP/1.1 502 Bad Gateway\r\n\r\n');
  const up = connect(Number(UPSTREAM.port || 80), UPSTREAM.hostname, () => {
    const headers = forwardHeaders(req);
    delete headers['accept-encoding'];
    up.write(`${[`${req.method} ${req.url} HTTP/1.1`, ...Object.entries(headers).map(([key, value]) => `${key}: ${value}`)].join('\r\n')}\r\n\r\n`);
    if (head?.length) up.write(head);
    up.pipe(socket).pipe(up);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});

server.listen(PORT, HOST, () => console.log(`front door on ${HOST}:${PORT}`));
