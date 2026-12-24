// PNG sprite-sheet loader for approved third-party (or hand-made) pixel sprites. Synchronous decode, so a scene can
// load at module top level:  const knight = loadSheet(new URL('../assets/sprites/knight/derived/knight.png', import.meta.url), { fw: 16, fh: 24 });
// Refuses any image that has no SOURCE.json in its asset folder (provenance rule, tools/asset-provenance.mjs), unless
// { own: true } marks it as art made for this reel (keep those in assets/own/). Every PNG under the reel's assets/ is part
// of the render cache hash.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Image } from '@napi-rs/canvas';

function findRecord(file) {
  let d = path.dirname(file);
  for (let i = 0; i < 4; i++) { if (fs.existsSync(path.join(d, 'SOURCE.json'))) return path.join(d, 'SOURCE.json'); if (path.basename(d) === 'sprites') break; d = path.dirname(d); }
  return null;
}

/** Load a PNG sheet. o: { fw, fh (frame size; default = whole image), own: false }. Returns { img, w, h, frames, record, draw }. */
export function loadSheet(src, o = {}) {
  const file = src instanceof URL ? fileURLToPath(src) : String(src);
  if (!/\.png$/i.test(file)) throw new Error(`loadSheet: PNG only (${file})`);
  const rec = findRecord(file);
  if (!rec && !o.own) throw new Error(`loadSheet: ${file} has no SOURCE.json in its asset folder (copy the whole record folder into assets/sprites/, or pass { own: true } for art made for this reel)`);
  const img = new Image(); img.src = fs.readFileSync(file);
  if (!img.width) throw new Error(`loadSheet: could not decode ${file}`);
  const fw = o.fw ?? img.width, fh = o.fh ?? img.height, cols = Math.floor(img.width / fw), rows = Math.floor(img.height / fh);
  const record = rec ? JSON.parse(fs.readFileSync(rec, 'utf8')) : null;
  /** Draw frame i (row-major) with its bottom-center at (x, y) in buffer pixels. o2: { flip, scale = 1, alpha } */
  function draw(p, i, x, y, o2 = {}) {
    const n = cols * rows, k = ((Math.floor(i) % n) + n) % n, sx = (k % cols) * fw, sy = Math.floor(k / cols) * fh, s = o2.scale ?? 1;
    const dx = Math.round(x - (fw * s) / 2), dy = Math.round(y - fh * s);
    p.save(); p.imageSmoothingEnabled = false; if (o2.alpha != null) p.globalAlpha *= o2.alpha;
    if (o2.flip) { p.translate(dx + fw * s, dy); p.scale(-1, 1); p.drawImage(img, sx, sy, fw, fh, 0, 0, fw * s, fh * s); }
    else p.drawImage(img, sx, sy, fw, fh, dx, dy, fw * s, fh * s);
    p.restore();
  }
  return { img, w: img.width, h: img.height, fw, fh, frames: cols * rows, record, draw };
}

export const preview = { params: {}, size: 200 };
export function draw(ctx) { ctx.save(); ctx.fillStyle = '#222'; ctx.fillRect(-100, -100, 200, 200); ctx.fillStyle = '#ddd'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('loadSheet(png)', 0, 6); ctx.restore(); }
