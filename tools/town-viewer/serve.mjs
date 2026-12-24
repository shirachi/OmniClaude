#!/usr/bin/env node
// Town viewer server: look around the heavens-declare voxel town in a browser.
//   node tools/town-viewer/serve.mjs [--port 5178]
// Then open http://localhost:5178/
// Serves the project folder read-only (no caching), so the page always loads the LIVE files in
// reels/heavens-declare/scenes3d/. Nothing is written anywhere.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const pi = process.argv.indexOf('--port');
const PORT = pi > 0 ? +process.argv[pi + 1] : 5178;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.gltf': 'model/gltf+json', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.wasm': 'application/wasm' };
const inside = (p) => p === ROOT || p.startsWith(ROOT + path.sep);

const srv = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let u = decodeURIComponent(url.pathname);
    // newest change time of the shared town files (_*.js) in a folder: the page polls this to reload by itself after an edit
    if (u === '/__stamp') {
      const dir = path.resolve(ROOT, url.searchParams.get('dir') || 'reels/heavens-declare/scenes3d');
      let stamp = 0;
      if (inside(dir) && fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.startsWith('_') && f.endsWith('.js')) stamp = Math.max(stamp, fs.statSync(path.join(dir, f)).mtimeMs);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ stamp }));
    }
    if (u === '/') u = '/tools/town-viewer/index.html';
    const p = path.resolve(ROOT, '.' + u);
    if (!inside(p) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(p).pipe(res);
  } catch { res.writeHead(500); res.end(); }
});
srv.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use: the viewer is probably already running. Open http://localhost:${PORT}/` : e.message); process.exit(1); });
srv.listen(PORT, '127.0.0.1', () => console.log(`Town viewer running. Open http://localhost:${PORT}/  (leave this window open; Ctrl+C stops it)`));
