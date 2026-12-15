import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../preview-dist/', import.meta.url));
function normalizePrefix(value) {
  const trimmed = String(value || '').trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '/') return '';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

const prefix = normalizePrefix(process.env.EXPO_PUBLIC_BASE_PATH);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json',
};

const port = Number(process.env.PORT || 4173);
createServer((request, response) => {
  const url = new URL(request.url || '/', 'http://127.0.0.1');
  let path = decodeURIComponent(url.pathname);
  if (prefix) {
    if (path === prefix) path += '/';
    if (!path.startsWith(`${prefix}/`)) {
      response.writeHead(404);
      response.end('not found');
      return;
    }
    path = path.slice(prefix.length) || '/';
  }
  let relative = path.replace(/^\//, '');
  if (!relative || relative.endsWith('/')) relative += 'index.html';
  const file = normalize(join(root, relative));
  if (!file.startsWith(normalize(root)) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404);
    response.end('missing');
    return;
  }
  response.writeHead(200, {
    'content-type': types[extname(file).toLowerCase()] || 'application/octet-stream',
    'cache-control': 'no-store',
  });
  createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`Preview at http://127.0.0.1:${port}${prefix || ''}/`);
});
