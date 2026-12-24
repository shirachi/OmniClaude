#!/usr/bin/env node
// node library/assets/voxel-chibi/sprite-bake.mjs <slug> <shot> [--char scholar] [--perf library/assets/voxel-chibi/perf-happy-sad.mjs] [--face left] [--frames 0,70]
// Bakes the 2D layered-cast character (library/assets/cast-layered, rig2) into a transparent PNG sequence that the 3D scene shows as a
// camera-facing billboard: reels/<slug>/renders/sprites/<shot>/<char>/NNNNN.png + manifest.json (size, feet anchor, px per metre, lamp px per frame).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { drawChar, charHeight, anchors } from '../cast-layered/rig2.mjs';
import { ROOT, parseArgs, ensureDir } from '../../../engine/lib/paths.mjs';
const a = parseArgs(process.argv.slice(2)), [slug, shot] = a._, id = a.char ?? 'scholar', face = a.face ?? 'left';
const P = await import(pathToFileURL(path.resolve(ROOT, a.perf ?? 'library/assets/voxel-chibi/perf-happy-sad.mjs')).href);
const CW = 720, CH = 860, FX = face === 'left' ? 430 : 290, FY = 820, PXH = 660, HEIGHT_M = 1.45, sc = PXH / charHeight(id), rig = anchors(id), b = rig.body;
const EX = { happy: 'happy', smile: 'smile', surprised: 'surprised', sad: { eyes: 'open', brows: 'sad', mouth: 'frown' }, sadClosed: { eyes: 'closed', brows: 'sad', mouth: 'frown' } };
const out = `${ROOT}/reels/${slug}/renders/sprites/${shot}/${id}`; ensureDir(out);
const lerp = (x, y, k) => x + (y - x) * k, SR = b.shoulders.R, len = Math.hypot(b.hands.R[0] - SR[0], b.hands.R[1] - SR[1]);
function lantern(p) { return (ctx, w) => { // hangs from the hand; body units
  const sway = -p.wind * 0.5 + p.flutter * 0.12; ctx.save(); ctx.rotate(sway);
  ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 46); ctx.stroke();
  ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.roundRect(-26, 42, 52, 12, 5); ctx.fill(); ctx.beginPath(); ctx.roundRect(-26, 138, 52, 12, 5); ctx.fill();
  const lit = p.lit; ctx.fillStyle = `rgb(${Math.round(lerp(196, 255, lit))},${Math.round(lerp(170, 226, lit))},${Math.round(lerp(150, 150, lit))})`; ctx.beginPath(); ctx.roundRect(-36, 52, 72, 88, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(190,80,60,0.75)'; ctx.lineWidth = 5; for (const x of [-18, 0, 18]) { ctx.beginPath(); ctx.moveTo(x, 56); ctx.quadraticCurveTo(x * 1.5, 96, x, 136); ctx.stroke(); }
  if (p.smoke > 0) for (let i = 0; i < 4; i++) { const q = Math.min(1, p.smoke * 1.6 - i * 0.16); if (q <= 0) continue; ctx.fillStyle = `rgba(235,235,245,${0.7 * (1 - q)})`; ctx.beginPath(); ctx.arc(-q * 60 + Math.sin(p.f / 6 + i) * 10, 40 - q * 150 - i * 12, 10 + q * 16, 0, 7); ctx.fill(); }
  ctx.restore(); }; }
const frames = a.frames ? String(a.frames).split(',').map(Number) : Array.from({ length: P.N }, (_, i) => i), man = { char: id, w: CW, h: CH, feet: [FX, FY], ppm: PXH / HEIGHT_M, height_m: HEIGHT_M, face, frames: {} };
const cv = createCanvas(CW, CH), ctx = cv.getContext('2d');
for (const f of frames) {
  const p = P.perf(f); ctx.clearRect(0, 0, CW, CH);
  const hand = [lerp(b.hands.R[0] - 6, SR[0] + len * 0.86, p.raise), lerp(b.hands.R[1] - 30, SR[1] - len * 0.18, p.raise)];
  const r = drawChar(ctx, id, { x: FX, y: FY, scale: sc, sx: 1, face, expr: EX[p.expr], blink: p.blink, look: p.look, lean: p.lean, tilt: p.tilt, breath: 0.5 + 0.5 * Math.sin(f / 9), bob: -p.bob * 14,
    arms: { R: { hand }, L: p.walkAmt > 0.1 ? { a: 8 + p.step * 16, b: 6 } : 'down', front: { R: true } }, legs: { L: { lift: Math.max(0, p.step) * 26 }, R: { lift: Math.max(0, -p.step) * 26 } }, hold: { side: 'R', draw: lantern(p) } });
  fs.writeFileSync(`${out}/${String(f).padStart(5, '0')}.png`, await cv.encode('png'));
  man.frames[f] = { lamp: [Math.round(r.hands.R.x), Math.round(r.hands.R.y + 96 * sc)] };
}
fs.writeFileSync(`${out}/manifest.json`, JSON.stringify(man));
console.log(`baked ${frames.length} frames -> reels/${slug}/renders/sprites/${shot}/${id}/`);
