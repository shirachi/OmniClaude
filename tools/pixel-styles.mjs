#!/usr/bin/env node
// node tools/pixel-styles.mjs [--only <id>] — renders the Pixel Art Style Library references with the real engine helpers:
// library/styles/pixel/<id>.png (1080×1920 frame), <id>_sheet.png (character sheet + walk/idle strip), gallery.png.
// Everything is original and drawn in code (pixel-kit: pixel, palette, iso, parallax, pixel-light, figure).
import fs from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { ROOT, ensureDir, parseArgs } from '../engine/lib/paths.mjs';
import { noise1, hash } from '../engine/lib/math.mjs';
import { loadFonts, family } from '../engine/lib/text.mjs';
import { expression } from '../engine/lib/life.mjs';
import { pixelLayer, dither, glowDot } from '../library/assets/pixel-kit/pixel.mjs';
import { loadPalette, quantize } from '../library/assets/pixel-kit/palette.mjs';
import { tile, depthSort, isoShadow, iso } from '../library/assets/pixel-kit/iso.mjs';
import { parallax } from '../library/assets/pixel-kit/parallax.mjs';
import { lightPool, withRim, flicker } from '../library/assets/pixel-kit/pixel-light.mjs';
import { makeFigure } from '../library/assets/pixel-kit/figure.mjs';

loadFonts();
const args = parseArgs(process.argv.slice(2));
const W = 1080, H = 1920, OUT = `${ROOT}/library/styles/pixel`;
ensureDir(OUT);
const ridge = (x, base, amp, f, seed) => Math.round(base + noise1(x / f, seed) * amp + noise1(x / (f / 3), seed + 9) * amp * 0.35);
const fillRidge = (p, w, h, base, amp, f, seed, color) => { p.fillStyle = color; for (let x = 0; x < w; x++) { const y = ridge(x, base, amp, f, seed); p.fillRect(x, y, 1, h - y); } };
const bands = (p, w, y0, y1, colors, lvl = 0.5) => { // dithered sky bands, colors top → bottom
  const n = colors.length, bh = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { p.fillStyle = colors[i]; p.fillRect(0, Math.round(y0 + i * bh), w, Math.ceil(bh) + 1); if (i + 1 < n) dither(p, 0, Math.round(y0 + (i + 1) * bh) - 3, w, 3, colors[i + 1], lvl); }
};
function label(x, name, sub) {
  x.save(); x.font = `700 40px "${family()}"`; const w = Math.max(x.measureText(name).width, 0);
  x.fillStyle = 'rgba(0,0,0,0.55)'; x.beginPath(); x.roundRect(48, 64, w + 48, 70, 35); x.fill();
  x.fillStyle = '#FFFFFF'; x.fillText(name, 72, 112);
  if (sub) { x.font = `500 28px "${family()}"`; const sw = x.measureText(sub).width; x.fillStyle = 'rgba(0,0,0,0.55)'; x.beginPath(); x.roundRect(48, 144, sw + 36, 44, 22); x.fill(); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillText(sub, 66, 175); }
  x.restore();
}
const P = (name) => loadPalette(name).roles;

// ---------------------------------------------------------------- characters (one model per style)
const CAST = {
  'cinematic-16bit': () => { const r = P('omni-dusk32'); return makeFigure({ h: 40, headRatio: 0.3, cape: true, outline: 'selout', pal: { o: r.sky[0], s: r.skin[2], S: r.skin[1], L: r.skin[3], h: r.stone[1], H: r.stone[0], j: r.stone[2], c: r.cloth_red[2], C: r.cloth_red[1], k: r.cloth_red[3], d: r.cloth_blue[1], D: r.cloth_blue[0], e: r.sky[0], w: r.accent[3], m: r.cloth_red[0], p: r.stone[2], P: r.stone[1] } }); },
  isometric: () => { const r = P('omni-diorama28'); return makeFigure({ h: 20, headRatio: 0.4, outline: 'full', pal: { o: r.bg[0], s: '#F2C4A0', S: '#C98E72', h: r.wood[0], H: r.bg[1], j: r.wood[1], c: r.roof[1], C: r.roof[0], k: r.roof[2], d: r.stone[0], D: r.bg[1], e: r.bg[0], m: r.roof[0] } }); },
  'atmospheric-dark': () => { const r = P('omni-nocturne12'); return makeFigure({ h: 22, headRatio: 0.33, hood: true, cape: true, outline: 'silhouette', prop: 'lantern', pal: { x: r.dark[1], y: r.light[1], w: r.light[2], p: r.dark[3] } }); },
  'expressive-handcrafted': () => { const r = P('omni-warm20'); return makeFigure({ h: 50, headRatio: 0.46, outline: 'full', pal: { o: r.outline[0], s: r.skin[2], S: r.skin[1], L: r.skin[3], h: r.hair[1], H: r.hair[0], j: r.hair[2], c: r.cloth_a[1], C: r.cloth_a[0], k: r.cloth_a[2], d: r.cloth_b[1], D: r.cloth_b[0], e: r.eye[0], w: r.highlight[0], m: r.outline[0], r: r.blush[0] } }); },
  'parallax-environments': () => { const r = P('omni-vista32'); return makeFigure({ h: 24, headRatio: 0.33, cape: true, prop: 'staff', outline: 'selout', pal: { o: r.foreground[0], s: r.skin[1], S: r.skin[0], L: r.skin[2], h: r.rock[0], H: r.foreground[1], j: r.rock[1], c: r.cloth[1], C: r.cloth[0], k: r.cloth[2], d: r.foreground[2], D: r.foreground[1], e: r.foreground[0], p: r.rock[1], P: r.rock[0] } }); },
  'hd-painterly': () => { const r = P('omni-oil64'); return makeFigure({ h: 84, headRatio: 0.15, cape: true, hairLen: 0.8, outline: 'selout', pal: { o: r.shadow[0], s: r.skin[4], S: r.skin[2], L: r.skin[6], h: r.stone[1], H: r.shadow[1], j: r.stone[3], c: r.teal[2], C: r.teal[1], k: r.teal[3], d: r.shadow[2], D: r.shadow[1], e: r.shadow[0], w: r.accent[6], m: r.cloth[2], p: r.stone[3], P: r.stone[1] } }); },
};

// ---------------------------------------------------------------- the six reference frames
const FRAMES = {
  'cinematic-16bit'(x) { // 270×480 ×4: dusk cliff, castle on the far ridge, hero with cape, rim from the sun
    const r = P('omni-dusk32'), hero = CAST['cinematic-16bit']();
    pixelLayer(x, 'c16', (p, w, h) => {
      bands(p, w, 0, 300, [r.sky[1], r.sky[2], r.cloth_red[1], r.cloth_red[2], r.accent[1], r.accent[2]], 0.5);
      p.fillStyle = r.accent[3]; for (let j = -14; j <= 14; j++) { const d = Math.round(Math.sqrt(196 - j * j)); p.fillRect(150 - d, 262 + j, 2 * d, 1); }
      for (let k = 0; k < 6; k++) { const cy = 70 + k * 30, cx = (k * 97) % 260; p.fillStyle = k < 3 ? r.sky[3] : r.cloth_red[3]; p.fillRect(cx, cy, 40 + (k % 3) * 14, 2); p.fillRect(cx + 8, cy - 1, 20, 1); }
      fillRidge(p, w, h, 268, 16, 70, 3, r.cloth_blue[1]);
      p.fillStyle = r.cloth_blue[0]; for (const [tx, tw, th] of [[196, 8, 34], [206, 14, 22], [222, 6, 40], [230, 12, 18]]) p.fillRect(tx, 262 - th, tw, th + 8);
      p.fillStyle = r.accent[2]; p.fillRect(224, 236, 1, 2); p.fillRect(210, 250, 2, 1);
      fillRidge(p, w, h, 300, 12, 50, 7, r.foliage[1]);
      dither(p, 0, 296, w, 10, r.foliage[2], 0.25);
      p.fillStyle = r.stone[1]; for (let y = 352; y < h; y++) { const e = 120 + Math.round((y - 352) * 0.25) + Math.round(noise1(y / 9, 4) * 4); p.fillRect(0, y, e, 1); }
      p.fillStyle = r.stone[2]; for (let y = 352; y < 372; y++) p.fillRect(0, y, 118 + Math.round(noise1(y / 9, 4) * 4), 1);
      p.fillStyle = r.stone[3]; p.fillRect(0, 352, 116, 1);
      for (let i = 0; i < 40; i++) { const gx = Math.round(hash('g', i) * 110), gy = 352 - Math.round(hash('gh', i) * 3); p.fillStyle = i % 3 ? r.foliage[2] : r.foliage[3]; p.fillRect(gx, gy, 1, 352 - gy + 1); }
      withRim(p, (t) => hero.draw(t, 86, 351, { view: 'side', face: expression('resolve', 3) }), r.accent[3], { dir: [1, 0] });
      p.fillStyle = r.foliage[0]; for (let i = 0; i < 70; i++) { const gx = Math.round(hash('f', i) * w), gh = 6 + Math.round(hash('fh', i) * 14); p.fillRect(gx, h - gh, 1 + (i % 2), gh); }
    }, { w: 270, h: 480, scale: 4 });
  },
  isometric(x) { // 270×480 ×4: floating diorama island with houses, trees, water, a villager
    const r = P('omni-diorama28'), vill = CAST.isometric();
    pixelLayer(x, 'iso', (p, w, h) => {
      bands(p, w, 0, h, [r.bg[0], r.bg[1], r.bg[2], r.bg[3]], 0.5);
      for (let i = 0; i < 40; i++) { p.fillStyle = r.wall[2]; p.fillRect(Math.round(hash('st', i) * w), Math.round(hash('sy', i) * 160), 1, 1); }
      const o = { ox: 135, oy: 150 }, items = [];
      const G = 6;
      for (let gx = 0; gx < G; gx++) for (let gy = 0; gy < G; gy++) {
        const water = gx === G - 1 && gy < 3 || gy === G - 1 && gx > 3;
        items.push({ gx, gy, gz: 0, h: 1, f: water ? { top: r.water[2], left: r.water[1], right: r.water[0] } : { top: (gx + gy) % 2 ? r.grass[2] : r.grass[1], left: r.soil[1], right: r.soil[0], edge: r.wall[2] } });
      }
      const house = (gx, gy, floors) => { for (let k = 0; k < floors; k++) items.push({ gx, gy, gz: 1 + k, h: 1, f: { top: r.wall[2], left: r.wall[1], right: r.wall[0] } }); items.push({ gx, gy, gz: 1 + floors, h: 0.5, f: { top: r.roof[2], left: r.roof[1], right: r.roof[0], edge: r.wall[2] } }); };
      house(1, 1, 2); house(3, 1, 1); house(1, 3, 1);
      for (const [gx, gy] of [[4, 4], [0, 4], [3, 3]]) { items.push({ gx, gy, gz: 1, h: 0.5, f: { top: r.wood[2], left: r.wood[1], right: r.wood[0] } }); items.push({ gx, gy, gz: 2, h: 1, f: { top: r.foliage[2], left: r.foliage[1], right: r.foliage[0] } }); }
      items.push({ gx: 4.3, gy: 2.4, gz: 1, char: true });
      for (const it of depthSort(items)) {
        if (it.char) { isoShadow(p, it.gx - 0.5, it.gy - 0.5, r.grass[0], { ...o }); const [sx, sy] = iso(it.gx, it.gy, it.gz, o); vill.draw(p, sx, sy + 8, { face: expression('curious', 3) }); continue; }
        tile(p, it.gx, it.gy, it.gz, it.f, { ...o, h: it.h, hz: 16 });
      }
      // island underside (rock, tapering)
      const [bx, by] = iso(G, G, 0, o);
      for (let j = 0; j < 70; j++) { const half = Math.max(0, 96 - j * 1.6 + Math.round(noise1(j / 5, 2) * 4)); p.fillStyle = j < 6 ? r.soil[0] : j % 9 < 4 ? r.stone[0] : r.bg[3]; p.fillRect(bx - half, by - 8 + j + 16, 2 * half, 1); }
      for (let i = 0; i < 12; i++) { const wx = Math.round(hash('ws', i) * w), wy = 380 + Math.round(hash('wy', i) * 90); p.fillStyle = r.wall[2]; p.fillRect(wx, wy, 6 + (i % 3) * 4, 1); }
    }, { w: 270, h: 480, scale: 4 });
  },
  'atmospheric-dark'(x) { // 180×320 ×6: night forest path, fog bands, rain, a hooded figure with a lantern
    const r = P('omni-nocturne12'), fig = CAST['atmospheric-dark']();
    pixelLayer(x, 'dark', (p, w, h) => {
      bands(p, w, 0, 220, [r.dark[0], r.dark[1], r.dark[2]], 0.5);
      p.fillStyle = r.moon[0]; p.fillRect(128, 40, 6, 6); p.fillRect(127, 41, 8, 4); p.fillStyle = r.moon[1]; p.fillRect(129, 41, 2, 2);
      fillRidge(p, w, h, 170, 14, 30, 11, r.dark[1]);
      for (let i = 0; i < 14; i++) { const tx = Math.round(hash('t', i) * w), th = 60 + Math.round(hash('th', i) * 70); p.fillStyle = r.dark[0]; p.fillRect(tx, 220 - th, 2 + (i % 3), th); for (let j = 0; j < th / 3; j++) { const bw = Math.round((j / (th / 3)) * 7); p.fillRect(tx - bw + 1, 220 - th + j * 3, bw * 2 + 1, 2); } }
      dither(p, 0, 192, w, 14, r.dark[3], 0.3); dither(p, 0, 206, w, 10, r.dark[3], 0.15);
      p.fillStyle = r.dark[0]; p.fillRect(0, 220, w, h - 220);
      lightPool(p, 112, 262, 46, [r.light[1], r.light[0], r.dark[3], r.dark[2], r.dark[1]], { squash: 0.4, edge: 0.5 });
      lightPool(p, 113, 254, 6, [r.light[2], r.light[1]], { squash: 1 });
      withRim(p, (t) => fig.draw(t, 104, 262, { view: 'front', breath: 0 }), r.light[1], { dir: [1, 0] });
      p.fillStyle = r.grey[1]; for (let i = 0; i < 120; i++) { const rx = Math.round(hash('r', i) * w), ry = Math.round(hash('ry', i) * h); const near = Math.abs(rx - 112) < 30 && Math.abs(ry - 240) < 40; p.fillStyle = near ? r.light[1] : r.dark[3]; p.fillRect(rx, ry, 1, 3); }
      p.fillStyle = r.light[1]; p.fillRect(22, 150, 2, 3); p.fillRect(25, 150, 2, 3);
    }, { w: 180, h: 320, scale: 6 });
  },
  'expressive-handcrafted'(x) { // 108×192 ×10 (a close two-shot): surprise vs smug across a table, cartoon marks
    const r = P('omni-warm20'), a = CAST['expressive-handcrafted']();
    pixelLayer(x, 'expr', (p, w, h) => {
      p.fillStyle = r.bg[2]; p.fillRect(0, 0, w, h); p.fillStyle = r.bg[1]; p.fillRect(0, 150, w, h - 150); p.fillStyle = r.bg[0]; p.fillRect(0, 150, w, 1);
      p.fillStyle = r.highlight[0]; p.fillRect(14, 30, 18, 22); p.fillRect(76, 30, 18, 22); p.fillStyle = r.bg[0]; p.fillRect(22, 30, 1, 22); p.fillRect(14, 40, 18, 1); p.fillRect(84, 30, 1, 22); p.fillRect(76, 40, 18, 1);
      a.draw(p, 30, 170, { face: expression('surprise', 4), arms: 'up' });
      a.draw(p, 80, 170, { face: expression('smug', 4), flip: true, palette: { c: r.cloth_b[1], C: r.cloth_b[0], k: r.cloth_b[2], d: r.cloth_a[0], D: r.outline[0], h: r.outline[0], H: r.outline[0], j: r.hair[0] } });
      p.fillStyle = r.hair[2]; p.fillRect(8, 150, 92, 3); p.fillStyle = r.outline[0]; p.fillRect(8, 153, 92, 1); p.fillStyle = r.hair[1]; p.fillRect(12, 154, 3, 30); p.fillRect(93, 154, 3, 30);
      p.fillStyle = r.highlight[0]; p.fillRect(51, 141, 7, 8); p.fillStyle = r.outline[0]; p.fillRect(50, 141, 1, 8); p.fillRect(58, 141, 1, 8); p.fillRect(51, 149, 7, 1); p.fillRect(59, 143, 2, 1); p.fillRect(60, 144, 1, 2); p.fillRect(59, 146, 2, 1);
      p.fillStyle = r.cloth_b[2]; p.fillRect(53, 136, 1, 3); p.fillRect(55, 134, 1, 4);
      p.fillStyle = r.outline[0]; for (const [x0, y0, dx] of [[18, 104, -1], [30, 100, 0], [42, 104, 1]]) for (let k = 0; k < 4; k++) p.fillRect(x0 + dx * k, y0 - k, 1, 1);
      p.fillStyle = r.cloth_b[2]; p.fillRect(44, 120, 2, 3); p.fillRect(44, 119, 1, 1);
      p.fillStyle = r.highlight[0]; for (const [sx, sy] of [[100, 112], [96, 124]]) { p.fillRect(sx, sy - 2, 1, 5); p.fillRect(sx - 2, sy, 5, 1); }
    }, { w: 108, h: 192, scale: 10 });
  },
  'parallax-environments'(x) { // 180×320 ×6: five layers at sunset, traveler on a path, birds
    const r = P('omni-vista32'), trav = CAST['parallax-environments']();
    const layers = [
      { key: 'v-far', w: 360, h: 320, speed: 0.15, draw: (p, w, h) => { fillRidge(p, w, h, 150, 22, 60, 21, r.far[1]); p.fillStyle = r.far[2]; for (let x = 0; x < w; x++) { const y = ridge(x, 150, 22, 60, 21); if (y < 140) p.fillRect(x, y, 1, 2); } } },
      { key: 'v-midfar', w: 360, h: 320, speed: 0.35, draw: (p, w, h) => { fillRidge(p, w, h, 190, 10, 40, 31, r.midfar[1]); for (let i = 0; i < 40; i++) { const tx = Math.round(hash('mt', i) * w), ty = ridge(tx, 190, 10, 40, 31); p.fillStyle = r.midfar[0]; for (let j = 0; j < 10; j++) p.fillRect(tx - Math.round(j / 3), ty - 10 + j, 1 + Math.round(j / 3) * 2, 1); } } },
      { key: 'v-mid', w: 360, h: 320, speed: 1, draw: (p, w, h) => { fillRidge(p, w, h, 232, 4, 50, 41, r.ground[1]); dither(p, 0, 236, w, 6, r.ground[2], 0.3); p.fillStyle = r.rock[2]; for (let x = 0; x < w; x++) { const y = 250 + Math.round(noise1(x / 30, 5) * 3); p.fillRect(x, y, 1, 4); } p.fillStyle = r.ground[0]; p.fillRect(0, 262, w, h - 262); } },
      { key: 'v-fg', w: 360, h: 320, speed: 1.6, draw: (p, w, h) => { p.fillStyle = r.foreground[0]; for (let i = 0; i < 50; i++) { const gx = Math.round(hash('fg', i) * w), gh = 10 + Math.round(hash('fgh', i) * 30); p.fillRect(gx, h - gh, 1 + (i % 2), gh); } for (let j = 0; j < 90; j++) p.fillRect(w - 60 + Math.round(j * 0.4), j, 60, 1); p.fillStyle = r.foreground[1]; for (let i = 0; i < 30; i++) p.fillRect(w - 70 + Math.round(hash('lf', i) * 40), Math.round(hash('ly', i) * 100), 3, 2); } },
    ];
    pixelLayer(x, 'vista', (p, w, h) => {
      bands(p, w, 0, 170, [r.sky[1], r.sky[2], r.sky[3], r.accent[2], r.accent[1]], 0.5);
      p.fillStyle = r.accent[2]; for (let j = -10; j <= 10; j++) { const d = Math.round(Math.sqrt(100 - j * j)); p.fillRect(60 - d, 150 + j, 2 * d, 1); }
      const offs = parallax(p, layers, { x: 40, y: 0 });
      withRim(p, (t) => trav.draw(t, 92, 249, { view: 'side', frame: 2, face: expression('hopeful', 2) }), r.accent[2], { dir: [-1, 0] });
      p.fillStyle = r.foreground[1]; for (const [bx, by, fl] of [[110, 70, 0], [122, 64, 1], [131, 74, 0]]) { p.fillRect(bx, by, 1, 1); p.fillRect(bx - 2, by - fl, 2, 1); p.fillRect(bx + 1, by - fl, 2, 1); }
      void offs;
    }, { w: 180, h: 320, scale: 6 });
  },
  'hd-painterly'(x) { // 360×640 ×3: figure on a cliff before a vast sunrise, light shafts, haze; plate palette-locked
    const r = P('omni-oil64'), fig = CAST['hd-painterly'](), pal = loadPalette('omni-oil64').colors;
    pixelLayer(x, 'oil', (p, w, h) => {
      const g = p.createLinearGradient(0, 0, 0, 420);
      g.addColorStop(0, r.sky[1]); g.addColorStop(0.45, r.sky[4]); g.addColorStop(0.75, r.accent[4]); g.addColorStop(1, r.accent[6]);
      p.fillStyle = g; p.fillRect(0, 0, w, 420);
      const sg = p.createRadialGradient(200, 400, 4, 200, 400, 160); sg.addColorStop(0, r.accent[6]); sg.addColorStop(0.3, r.accent[5]); sg.addColorStop(1, 'rgba(0,0,0,0)');
      p.fillStyle = sg; p.fillRect(0, 200, w, 260);
      for (let k = 0; k < 5; k++) { p.save(); p.globalAlpha = 0.18; p.fillStyle = r.accent[6]; p.beginPath(); p.moveTo(200, 400); p.lineTo(-80 + k * 120, 0); p.lineTo(-40 + k * 120, 0); p.closePath(); p.fill(); p.restore(); }
      for (let c = 0; c < 7; c++) { // soft clustered clouds lit from below by the low sun
        const cy = 110 + c * 36, cx = ((c * 137) % 330) + 10, n = 5 + (c % 3);
        for (let b = 0; b < n; b++) {
          const bx = cx + b * 12 - n * 6 + Math.round(noise1(b, c) * 6), by = cy + Math.round(noise1(b + 3, c) * 4), rr = 10 + Math.round(hash('cr', c, b) * 8);
          const cg = p.createLinearGradient(0, by - rr, 0, by + rr); cg.addColorStop(0, c < 3 ? r.sky[2] : r.sky[4]); cg.addColorStop(0.6, r.cloth[4]); cg.addColorStop(1, r.accent[5]);
          p.fillStyle = cg; p.beginPath(); p.ellipse(bx, by, rr * 1.6, rr * 0.7, 0, 0, Math.PI * 2); p.fill();
        }
      }
      fillRidge(p, w, h, 420, 30, 90, 5, r.haze[1]); fillRidge(p, w, h, 450, 22, 70, 8, r.haze[0]); fillRidge(p, w, h, 480, 26, 60, 12, r.teal[3]);
      fillRidge(p, w, h, 515, 18, 50, 16, r.teal[1]);
      p.fillStyle = r.shadow[1]; for (let y = 470; y < h; y++) { const e = 150 + Math.round((y - 470) * 0.6) + Math.round(noise1(y / 14, 6) * 8); p.fillRect(0, y, e, 1); }
      p.fillStyle = r.stone[2]; for (let y = 470; y < 490; y++) p.fillRect(0, y, 146 + Math.round(noise1(y / 14, 6) * 8) - (y - 470), 1);
      p.fillStyle = r.accent[5]; p.fillRect(0, 470, 144, 1);
      quantize(p, pal, { dither: 0.45 });
      withRim(p, (t) => fig.draw(t, 110, 470, { view: 'back', breath: 0 }), r.accent[5], { dir: [1, -1] });
      for (let i = 0; i < 30; i++) { const ex = Math.round(hash('e', i) * w), ey = 380 + Math.round(hash('ey', i) * 120); p.fillStyle = i % 2 ? r.accent[6] : r.accent[5]; p.fillRect(ex, ey, 1, 1); }
    }, { w: 360, h: 640, scale: 3 });
  },
};

// ---------------------------------------------------------------- character sheet per style
const SHEET_BG = { 'cinematic-16bit': ['omni-dusk32', 'sky', 4], isometric: ['omni-diorama28', 'wall', 2], 'atmospheric-dark': ['omni-nocturne12', 'dark', 2], 'expressive-handcrafted': ['omni-warm20', 'bg', 2], 'parallax-environments': ['omni-vista32', 'sky', 3], 'hd-painterly': ['omni-oil64', 'haze', 1] };
const EXPR = ['neutral', 'joy', 'sad', 'anger', 'fear', 'determined'];
function sheet(id) {
  const fig = CAST[id](), [pn, role, idx] = SHEET_BG[id], bg = loadPalette(pn).roles[role][idx];
  const cw = fig.w + 2, rowsH = fig.gridH + 4, bw = cw * Math.max(6, 6), bh = rowsH * 3 + 6;
  const scale = Math.max(1, Math.floor(Math.min(W / bw, 1500 / bh)));
  const c = createCanvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#16161C'; x.fillRect(0, 0, W, H);
  const ox = Math.round((W - bw * scale) / 2), oy = 260;
  pixelLayer(x, 'sheet' + id, (p, w, h) => {
    p.fillStyle = bg; p.fillRect(0, 0, w, h);
    const feet = (row) => 2 + row * rowsH + fig.gridH;
    ['front', 'side', 'back'].forEach((v, i) => fig.draw(p, cw * i + cw / 2, feet(0), { view: v }));
    fig.draw(p, cw * 3 + cw / 2, feet(0), { view: 'front', breath: 1 });
    fig.draw(p, cw * 4 + cw / 2, feet(0), { view: 'front', lids: 1 });
    fig.draw(p, cw * 5 + cw / 2, feet(0), { view: 'front', arms: 'up', face: expression('joy', 4) });
    EXPR.forEach((e, i) => fig.draw(p, cw * i + cw / 2, feet(1), { view: 'front', face: expression(e, 4) }));
    for (let k = 0; k < 6; k++) fig.draw(p, cw * k + cw / 2, feet(2), { view: 'side', frame: k, walkFrames: 6 });
  }, { w: bw, h: bh, scale, x: ox, y: oy });
  label(x, `${id} · character sheet`, `h ${fig.h}px · head ${fig.headH}px · rows: views + breath/blink/arms · ${EXPR.join(', ')} · walk 6f`);
  return c;
}

const ids = args.only ? [args.only] : Object.keys(FRAMES);
const SUB = { 'cinematic-16bit': '270×480 ×4 · omni-dusk32 · selout, hue-shifted ramps', isometric: '270×480 ×4 · omni-diorama28 · 2:1 tiles, 3-face light', 'atmospheric-dark': '180×320 ×6 · omni-nocturne12 · silhouette + light pool', 'expressive-handcrafted': '108×192 ×10 (close-up) · omni-warm20 · faces from life.mjs', 'parallax-environments': '180×320 ×6 · omni-vista32 · 4 parallax layers', 'hd-painterly': '360×640 ×3 · omni-oil64 · palette-locked plate' };
const files = [];
for (const id of ids) {
  const t0 = performance.now(), c = createCanvas(W, H), x = c.getContext('2d');
  x.imageSmoothingEnabled = false; FRAMES[id](x); label(x, id, SUB[id]);
  fs.writeFileSync(`${OUT}/${id}.png`, await c.encode('png'));
  fs.writeFileSync(`${OUT}/${id}_sheet.png`, await sheet(id).encode('png'));
  files.push(`${OUT}/${id}.png`);
  console.log(`${id.padEnd(24)} frame + sheet  ${(performance.now() - t0).toFixed(0)} ms`);
}
if (!args.only) {
  const { loadImage } = await import('@napi-rs/canvas');
  const cols = 3, gw = 360, gh = 640, g = createCanvas(gw * cols, gh * 2), gx = g.getContext('2d');
  for (let i = 0; i < files.length; i++) gx.drawImage(await loadImage(fs.readFileSync(files[i])), (i % cols) * gw, Math.floor(i / cols) * gh, gw, gh);
  fs.writeFileSync(`${OUT}/gallery.png`, await g.encode('png'));
  console.log('gallery.png');
}
