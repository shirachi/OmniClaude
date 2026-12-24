#!/usr/bin/env node
// node tools/style-samples.mjs  — renders one 1080x1920 reference frame per art style with the real engine,
// writes library/styles/<style>.png + gallery.png. Same subject in every style: a figure on a hill facing a big sun.
import fs from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { ROOT, ensureDir } from '../engine/lib/paths.mjs';
import { hash, noise1, rgba, lerpColor } from '../engine/lib/math.mjs';
import { loadFonts, drawKinetic, family } from '../engine/lib/text.mjs';
import { sprites } from '../engine/lib/draw.mjs';
import { fx } from '../engine/lib/fx.mjs';
import { loadReel, Renderer } from '../engine/lib/core.mjs';

loadFonts();
const W = 1080, H = 1920, OUT = `${ROOT}/library/styles`;
ensureDir(OUT);
const env = { W, H, scale: 1, style: {}, seed: 'styles' };
const ridge = (x, base, amp, f, seed) => base + noise1(x / f, seed) * amp + noise1(x / (f / 3), seed + 9) * amp * 0.3;
const hillPath = (x, base, amp, f, seed, step = 12) => { x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += step) x.lineTo(px, ridge(px, base, amp, f, seed)); x.lineTo(W, H); x.closePath(); };
function label(x, name, color = '#FFFFFF', bg = 'rgba(0,0,0,0.45)') {
  x.save(); x.font = `700 40px "${family()}"`; const w = x.measureText(name).width;
  x.fillStyle = bg; x.beginPath(); x.roundRect(60, 120, w + 48, 70, 35); x.fill();
  x.fillStyle = color; x.fillText(name, 84, 168); x.restore();
}
function caption(x, opts) { drawKinetic(x, 100, { text: 'THE LONG ROAD HOME', highlight: ['road'], x: 540, y: 1430, size: 78, start: 0, ...opts }); }

const styles = {
  'flat-vector'(x) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFB86B'); g.addColorStop(1, '#FF7A7A'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#FFE8A3'; x.beginPath(); x.arc(560, 760, 260, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.85)'; for (const [cx, cy, s] of [[230, 420, 1], [850, 560, 0.8]]) { x.beginPath(); x.roundRect(cx - 120 * s, cy, 240 * s, 70 * s, 35 * s); x.fill(); x.beginPath(); x.arc(cx - 20 * s, cy, 55 * s, 0, Math.PI * 2); x.fill(); }
    [['#E8606A', 1050, 90, 500, 3], ['#B5446E', 1180, 70, 420, 5], ['#6B2D5C', 1330, 50, 600, 7]].forEach(([c, b, a, f, s]) => { x.fillStyle = c; hillPath(x, b, a, f, s); x.fill(); });
    const fx0 = 600, fy = ridge(600, 1330, 50, 600, 7);
    x.fillStyle = 'rgba(60,20,50,0.35)'; x.beginPath(); x.ellipse(fx0 + 120, fy + 6, 160, 18, 0, 0, Math.PI * 2); x.fill(); // long shadow
    x.fillStyle = '#2E1A47'; x.beginPath(); x.roundRect(fx0 - 45, fy - 230, 90, 200, 45); x.fill(); // pill body
    x.fillStyle = '#FFD9B8'; x.beginPath(); x.arc(fx0, fy - 280, 62, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#2E1A47'; x.beginPath(); x.arc(fx0 + 22, fy - 285, 8, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(fx0 - 6, fy - 285, 8, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#FFB86B'; x.fillRect(fx0 - 45, fy - 150, 90, 22); // scarf accent
    fx.vignette(x, 0, { strength: 0.12 }, env);
    label(x, 'FLAT VECTOR'); caption(x, { color: '#FFFFFF', hlColor: '#FFE8A3', stroke: { color: '#2E1A47', width: 12 } });
  },
  'neon-glow'(x) {
    const g = x.createRadialGradient(540, 780, 50, 540, 900, 1400); g.addColorStop(0, '#1A1446'); g.addColorStop(1, '#05070F'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { const s = 1 + 3 * hash('st', i); sprites.draw(x, sprites.glow(i % 3 ? '#8FD8FF' : '#FF6AD5', 16), hash('sx', i) * W, hash('sy', i) * 1200, s / 8, 0.8); }
    const ring = (r, c, w, a) => { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = c; x.globalAlpha = a; x.lineWidth = w; x.beginPath(); x.arc(540, 760, r, 0, Math.PI * 2); x.stroke(); x.restore(); };
    sprites.draw(x, sprites.glow('#FF6AD5', 128), 540, 760, 5, 0.55); ring(250, '#FF6AD5', 26, 0.35); ring(250, '#FFD1F3', 8, 1);
    for (let k = 0; k < 9; k++) { const y = 700 + k * 24; x.strokeStyle = '#05070F'; x.lineWidth = 9; x.beginPath(); x.moveTo(240, y); x.lineTo(840, y); x.stroke(); }
    [['#00E5FF', 1100, 110, 520, 3], ['#7C4DFF', 1230, 80, 420, 5], ['#FF6AD5', 1360, 50, 600, 7]].forEach(([c, b, a, f, s]) => {
      x.fillStyle = '#05070F'; hillPath(x, b, a, f, s); x.fill();
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = c; x.lineWidth = 6; x.shadowColor = c; x.shadowBlur = 24;
      x.beginPath(); for (let px = 0; px <= W; px += 12) { const py = ridge(px, b, a, f, s); px ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.restore();
    });
    const fx0 = 600, fy = ridge(600, 1360, 50, 600, 7);
    x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#00E5FF'; x.lineWidth = 7; x.lineCap = 'round'; x.shadowColor = '#00E5FF'; x.shadowBlur = 20;
    x.beginPath(); x.arc(fx0, fy - 250, 40, 0, Math.PI * 2); x.moveTo(fx0, fy - 210); x.lineTo(fx0, fy - 90); x.moveTo(fx0, fy - 90); x.lineTo(fx0 - 35, fy); x.moveTo(fx0, fy - 90); x.lineTo(fx0 + 35, fy);
    x.moveTo(fx0, fy - 180); x.lineTo(fx0 - 50, fy - 120); x.moveTo(fx0, fy - 180); x.lineTo(fx0 + 55, fy - 230); x.stroke(); x.restore();
    fx.bloom(x, 0, { strength: 0.45, threshold: 0.5 }, env); fx.vignette(x, 0, { strength: 0.25 }, env);
    label(x, 'NEON GLOW', '#00E5FF', 'rgba(5,7,15,0.7)'); caption(x, { color: '#FFFFFF', hlColor: '#FF6AD5', stroke: { color: '#05070F', width: 12 } });
  },
  'paper-cutout'(x) {
    x.fillStyle = '#EFE3C8'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(120,90,50,${0.03 + 0.05 * hash('pp', i)})`; x.fillRect(hash('px', i) * W, hash('py', i) * H, 2, 2); }
    const torn = (pts, fill, shadow = true) => {
      const jag = pts.map(([px, py], i) => [px + (hash('tx', px, py) - 0.5) * 6, py + (hash('ty', i, px) - 0.5) * 6]);
      const path = () => { x.beginPath(); jag.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); };
      if (shadow) { x.save(); x.translate(8, 10); x.fillStyle = 'rgba(60,40,20,0.28)'; path(); x.fill(); x.restore(); }
      x.fillStyle = fill; path(); x.fill();
      x.save(); path(); x.clip(); for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(255,255,255,${0.04 * hash('fb', i)})`; x.fillRect(hash('fx', i, fill) * W, hash('fy', i, fill) * H, 3, 3); } x.restore();
    };
    torn(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, r = 230 + (i % 2) * 40; return [540 + Math.cos(a) * r, 760 + Math.sin(a) * r]; }), '#E2A33B');
    torn(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return [540 + Math.cos(a) * 190, 760 + Math.sin(a) * 190]; }), '#F2C14E', false);
    [['#C96B4A', 1080, 90, 500, 3], ['#8C9A5B', 1210, 70, 420, 5], ['#4E5D3A', 1350, 50, 600, 7]].forEach(([c, b, a, f, s]) =>
      torn([[0, H], ...Array.from({ length: 46 }, (_, i) => [i * 24, ridge(i * 24, b, a, f, s)]), [W, H]], c));
    const fx0 = 600, fy = ridge(600, 1350, 50, 600, 7);
    torn([[fx0 - 50, fy - 40], [fx0 + 50, fy - 40], [fx0 + 40, fy - 220], [fx0 - 40, fy - 220]], '#3D5A80');
    torn(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [fx0 + Math.cos(a) * 55, fy - 280 + Math.sin(a) * 55]; }), '#F1C6A0');
    torn([[fx0 - 30, fy - 40], [fx0 - 10, fy - 40], [fx0 - 18, fy + 5], [fx0 - 38, fy + 5]], '#2B2D42'); torn([[fx0 + 10, fy - 40], [fx0 + 30, fy - 40], [fx0 + 38, fy + 5], [fx0 + 18, fy + 5]], '#2B2D42');
    x.fillStyle = '#2B2D42'; x.beginPath(); x.arc(fx0 + 18, fy - 285, 7, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(220,90,80,0.5)'; x.beginPath(); x.arc(fx0 + 30, fy - 262, 10, 0, Math.PI * 2); x.fill();
    fx.vignette(x, 0, { strength: 0.15 }, env);
    label(x, 'PAPER CUT-OUT', '#3B2A1A', 'rgba(239,227,200,0.9)'); caption(x, { color: '#3B2A1A', hlColor: '#C0392B', plate: { color: '#F7EEDC', alpha: 0.95 } });
  },
  'ink-storybook'(x) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F3E6C4'); g.addColorStop(1, '#D9C08F'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 7000; i++) { x.fillStyle = `rgba(90,60,30,${0.05 * hash('pa', i)})`; x.fillRect(hash('pb', i) * W, hash('pc', i) * H, 3, 2); }
    x.fillStyle = '#B3261E'; x.beginPath(); x.arc(560, 720, 240, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(179,38,30,0.18)'; x.beginPath(); x.arc(560, 720, 330, 0, Math.PI * 2); x.fill();
    [[0.35, 1060, 100, 520, 3], [0.6, 1200, 70, 420, 5], [0.95, 1340, 55, 600, 7]].forEach(([a, b, am, f, s]) => {
      const gg = x.createLinearGradient(0, b - 100, 0, b + 300); gg.addColorStop(0, `rgba(20,16,14,${a})`); gg.addColorStop(1, `rgba(20,16,14,${a * 0.6})`);
      x.fillStyle = gg; hillPath(x, b, am, f, s); x.fill();
    });
    const fx0 = 600, fy = ridge(600, 1340, 55, 600, 7);
    x.fillStyle = '#141010'; x.beginPath(); // cloaked silhouette with wind-blown cape (brush-like curves)
    x.moveTo(fx0 - 40, fy); x.quadraticCurveTo(fx0 - 55, fy - 150, fx0 - 25, fy - 230); x.arc(fx0, fy - 265, 42, Math.PI * 0.75, Math.PI * 2.25);
    x.quadraticCurveTo(fx0 + 60, fy - 200, fx0 + 190, fy - 175); x.quadraticCurveTo(fx0 + 110, fy - 120, fx0 + 160, fy - 60); x.quadraticCurveTo(fx0 + 70, fy - 70, fx0 + 40, fy); x.closePath(); x.fill();
    x.fillStyle = '#F2B544'; x.beginPath(); x.arc(fx0 - 18, fy - 270, 5, 0, Math.PI * 2); x.fill(); // single eye glint
    for (let i = 0; i < 70; i++) { const r = 2 + 12 * hash('sp', i) ** 3; x.fillStyle = 'rgba(20,16,14,0.85)'; x.beginPath(); x.arc(80 + hash('sx2', i) * 300, 1500 + hash('sy2', i) * 260, r, 0, Math.PI * 2); x.fill(); }
    fx.grain(x, 0, { amount: 0.02 }, env); fx.vignette(x, 0, { strength: 0.28, color: '#2A1A0A' }, env);
    label(x, 'INK STORYBOOK', '#F3E6C4', 'rgba(20,16,14,0.75)'); caption(x, { color: '#F7EEDC', hlColor: '#E8483B', stroke: { color: '#141010', width: 12 } });
  },
  'pixel-art'(x) {
    const pw = 180, ph = 320, c = createCanvas(pw, ph), p = c.getContext('2d');
    const bands = ['#2B1B4F', '#4B2A6E', '#7B3F8C', '#B8577F', '#E9806E', '#F6B26B'];
    p.fillStyle = bands[bands.length - 1]; p.fillRect(0, 0, pw, ph); // base fill so no gap shows under the bands
    bands.forEach((col, i) => { p.fillStyle = col; p.fillRect(0, i * 26, pw, 26); if (i < bands.length - 1) { p.fillStyle = bands[i + 1]; for (let y = i * 26 + 20; y < i * 26 + 26; y++) for (let xx = (y % 2); xx < pw; xx += 2) p.fillRect(xx, y, 1, 1); } });
    p.fillStyle = '#FFE08A'; for (let y = -30; y <= 30; y++) for (let xx = -30; xx <= 30; xx++) if (xx * xx + y * y <= 900) p.fillRect(92 + xx, 120 + y, 1, 1);
    p.fillStyle = '#F6B26B'; for (let k = 0; k < 5; k++) p.fillRect(60, 112 + k * 6, 64, 2);
    [['#3E2A5C', 182, 10, 40, 3], ['#2A1E44', 200, 8, 30, 5], ['#1A1230', 220, 6, 45, 7]].forEach(([col, b, a, f, s]) => { p.fillStyle = col; for (let xx = 0; xx < pw; xx++) { const yy = Math.round(b + noise1(xx / f, s) * a); p.fillRect(xx, yy, 1, ph - yy); } });
    const sx = 100, sy = Math.round(220 + noise1(100 / 45, 7) * 6);
    const spr = ['..KKKK..', '.KSSSSK.', '.KSKSKS.', '.KSSSSK.', '..KRRK..', '.KRRRRK.', 'KRRRRRRK', '.KBBBBK.', '.KB..BK.', '.KK..KK.'];
    const pal = { K: '#120C1E', S: '#F2C29B', R: '#D9455F', B: '#3A4D8F' };
    const k = 2; // 2x sprite scale in the low-res buffer so the character reads at phone size
    spr.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) { p.fillStyle = pal[ch]; p.fillRect(sx - 8 + i * k, sy - spr.length * k + j * k, k, k); } }));
    p.fillStyle = '#FFFFFF'; for (let i = 0; i < 30; i++) p.fillRect(Math.floor(hash('ps', i) * pw), Math.floor(hash('pq', i) * 90), 1, 1);
    x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, W, H); x.imageSmoothingEnabled = true;
    x.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2); // light scanlines
    label(x, 'PIXEL ART', '#FFE08A', 'rgba(18,12,30,0.8)'); caption(x, { color: '#FFFFFF', hlColor: '#FFE08A', stroke: { color: '#120C1E', width: 12 } });
  },
};

const files = [];
for (const [name, draw] of Object.entries(styles)) {
  const c = createCanvas(W, H), x = c.getContext('2d');
  draw(x);
  const f = `${OUT}/${name}.png`; fs.writeFileSync(f, await c.encode('png')); files.push(f); console.log('wrote', f.replace(ROOT + '/', ''));
}
// voxel 2.5D: a real frame from the samson-story reel (the existing look, for comparison)
if (fs.existsSync(`${ROOT}/reels/samson-story/timeline.json`)) {
  const R = await loadReel('samson-story'), r = new Renderer(R, W, H), c = r.frame(200);
  const x = c.getContext('2d'); label(x, 'VOXEL 2.5D (samson)');
  const f = `${OUT}/voxel-2-5d.png`; fs.writeFileSync(f, await c.encode('png')); files.push(f); console.log('wrote', f.replace(ROOT + '/', ''));
}
// gallery 3x2
const gw = 360, gh = 640, cols = 3, rows = Math.ceil(files.length / cols), g = createCanvas(gw * cols, gh * rows), gx = g.getContext('2d');
const { loadImage } = await import('@napi-rs/canvas');
for (let i = 0; i < files.length; i++) gx.drawImage(await loadImage(fs.readFileSync(files[i])), (i % cols) * gw, Math.floor(i / cols) * gh, gw, gh);
fs.writeFileSync(`${OUT}/gallery.png`, await g.encode('png'));
console.log('wrote library/styles/gallery.png');
