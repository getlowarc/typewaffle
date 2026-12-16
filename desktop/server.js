import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Store } from './store.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 1e6) throw new Error('Too large');
  }
  return body ? JSON.parse(body) : {};
}

export function startServer({ port = 0, dataDir, openFolder = () => {} }) {
  const store = new Store(dataDir, path.join(ROOT, 'corpus'));

  // Each returns the parts of the page's state that it changed.
  const routes = {
    'GET /api/state': () => store.state(),
    'POST /api/runs': (body) => { store.addRun(body); },
    'DELETE /api/runs': () => { store.clearRuns(); return { runs: store.runs }; },
    'PUT /api/settings': (body) => { store.saveSettings(body); },
    'POST /api/passages': (body) => { store.savePassage(body); return { passages: store.passages }; },
    'DELETE /api/passages': (body) => { store.deletePassage(body.id); return { passages: store.passages }; },
    'POST /api/folder': () => { openFolder(dataDir); },
  };

  const server = http.createServer(async (req, res) => {
    const send = (status, type, body) => {
      res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(body);
    };
    // Only this app's own page may talk to the server.
    const self = `127.0.0.1:${server.address().port}`;
    const { host, origin } = req.headers;
    if (host !== self || (origin && origin !== `http://${self}`)) return send(403, 'text/plain', 'Forbidden');

    const { pathname } = new URL(req.url, `http://${self}`);
    const route = routes[`${req.method} ${pathname}`];
    if (route) {
      try {
        const changed = await route(await readBody(req));
        return send(200, 'application/json', JSON.stringify(changed ?? {}));
      } catch (err) {
        return send(400, 'application/json', JSON.stringify({ error: err.message }));
      }
    }

    const file = path.join(PUBLIC, pathname === '/' ? 'index.html' : decodeURIComponent(pathname));
    if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return send(404, 'text/plain', 'Not found');
    }
    send(200, TYPES[path.extname(file)] ?? 'application/octet-stream', fs.readFileSync(file));
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}/`));
  });
}

// `npm run web` serves the same app to a browser, with its data in ./data.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(await startServer({
    port: Number(process.env.PORT ?? 4747),
    dataDir: process.env.TYPING_DATA ?? path.join(ROOT, 'data'),
  }));
}
