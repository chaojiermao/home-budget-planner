// HomeLedger local server (Node 22, standard library only).
//
// Serves the site in app/ at http://localhost:8080 so it can be opened in a
// browser while it is being built — the site itself needs no build step and
// no server, any static host will do. Usage:
//
//   node serve.ts            serves on port 8080
//   node serve.ts --port 8123   serves on port 8123
//
// This is a development convenience only: it binds to 127.0.0.1, answers
// with the content types a browser expects, refuses any path that escapes
// app/, and does nothing else.

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// The site root: the app/ folder beside this file.
const siteRoot = resolve(fileURLToPath(new URL('./app', import.meta.url)));

// Pick the port from --port <n> when given, falling back to 8080.
const argv = process.argv.slice(2);
const flagAt = argv.indexOf('--port');
const wanted = flagAt === -1 ? NaN : Number(argv[flagAt + 1]);
const port = Number.isInteger(wanted) && wanted > 0 && wanted < 65536 ? wanted : 8080;

// Content types for the files the site is made of; anything else is sent as
// a generic byte stream rather than guessed at.
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

function notFound(response, status, message) {
  response.writeHead(status).end(message);
}

createServer((request, response) => {
  const requestUrl = new URL(request.url ?? '/', 'http://localhost');
  let requestedPath;
  try {
    requestedPath = decodeURIComponent(requestUrl.pathname);
  } catch {
    notFound(response, 400, 'bad request');
    return;
  }
  if (requestedPath.endsWith('/')) requestedPath += 'index.html';

  // Resolve inside app/ and refuse anything that climbs out of it.
  const filePath = resolve(join(siteRoot, normalize(requestedPath)));
  if (filePath !== siteRoot && !filePath.startsWith(siteRoot + sep)) {
    notFound(response, 403, 'forbidden');
    return;
  }

  let fileSize;
  try {
    const info = statSync(filePath);
    if (!info.isFile()) throw new Error('not a file');
    fileSize = info.size;
  } catch {
    notFound(response, 404, 'not found');
    return;
  }

  response.writeHead(200, {
    'content-type': contentTypes[extname(filePath).toLowerCase()] ?? 'application/octet-stream',
    'content-length': fileSize,
    'cache-control': 'no-store',
  });
  createReadStream(filePath).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`HomeLedger is on http://localhost:${port}`);
});
