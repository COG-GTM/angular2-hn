// Minimal static server with SPA fallback for a production build: node serve.mjs <distDir> <port>
import http from 'http';
import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream';

const [dir = '../dist/angular-hnpwa', port = '4200'] = process.argv.slice(2);
const root = path.resolve(fs.existsSync(path.join(dir, 'browser', 'index.html')) ? path.join(dir, 'browser') : dir);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

function resolveFile(url) {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(url, 'http://x').pathname);
  } catch {
    return null;
  }
  const file = path.resolve(root, '.' + urlPath);
  const rel = path.relative(root, file);
  if (rel.startsWith('..') || path.isAbsolute(rel) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    return path.join(root, 'index.html');
  }
  return file;
}

http.createServer((req, res) => {
  const file = resolveFile(req.url);
  if (!file) {
    res.writeHead(400).end('Bad Request');
    return;
  }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  // pipeline destroys the file stream if the client disconnects early
  pipeline(fs.createReadStream(file), res, () => {});
}).listen(+port, '127.0.0.1', () => console.log(`serving ${root} on http://localhost:${port}`));
