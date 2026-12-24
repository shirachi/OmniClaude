// Set: eden (docs/longform.md §6). Flat-vector garden, outline-free, matched to the layered cast palette.
// Interface: default { name, variants, marks, draw(ctx, layer, { variant, f, t, state }) }. Stateless: every pixel is a closed form of f.
// state: { dusk: 0..1 (overrides the variant, for a sunset inside one shot), gold: 0..1 (echo wash), glint: 0..1 (stepping stones sparkle) }
// Layers: bg = sky, sun, clouds, far hills. mid = ground, path, river, stones, both trees (everything a figure touches). fg = bush, grass, echo rays.
// One ground plane: horizon y 590, figure scale is linear in (y - 590): s = 0.68 at y 800.
// Helpers (prop-shaped): birdPair(ctx, x, y, s, { f, start }), deerPair(ctx, x, y, s, { f, start, dur, to }). STONES = the three stone tops.
const X0 = -192, X1 = 2112, Y0 = -108, Y1 = 1188, HOR = 590, INK = '#201713';
const clamp = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const disc = (ctx, x, y, rx, ry = rx, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };

export const STONES = [{ x: 840, y: 800 }, { x: 960, y: 800 }, { x: 1080, y: 800 }];
const marks = {
  tree_L: { x: 470, y: 782, s: 0.63, face: 'right' },   // clear flat ground right of the left trunk (sleep, sit)
  tree_R: { x: 1542, y: 384, s: 0.68, face: 'left' },   // perch point on top of the low branch (birds, serpent)
  river_L: { x: 640, y: 800, s: 0.68, face: 'right' },
  river_C: { x: 960, y: 800, s: 0.68, face: 'right' },  // on the middle stepping stone
  river_R: { x: 1280, y: 800, s: 0.68, face: 'left' },
  bush_fg: { x: 1700, y: 880, s: 0.92, face: 'left' },  // behind the foreground bush (hide)
  path_far: { x: 1486, y: 690, s: 0.33, face: 'right' },
};

const riverCx = (y) => 960 + (24 + 0.2 * (y - HOR)) * Math.sin(1.6 * Math.log((Math.max(HOR, y) - HOR + 40) / 250)); // bends tighten with distance
const riverHw = (y) => 14 + 0.36 * Math.pow(Math.max(0, y - HOR), 1.15);
function riverPath(ctx, grow = 0, k = 1) {
  ctx.beginPath();
  for (let y = HOR; y <= Y1 + 20; y += 20) { const x = riverCx(y) - (riverHw(y) * k + grow * (0.3 + (y - HOR) / 300)); y === HOR ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  for (let y = Y1 + 20; y >= HOR; y -= 20) ctx.lineTo(riverCx(y) + (riverHw(y) * k + grow * (0.3 + (y - HOR) / 300)), y);
  ctx.closePath();
}
function hills(ctx, base, amp, freq, ph, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X0, Y1);
  for (let x = X0; x <= X1 + 48; x += 48) ctx.lineTo(x, base - amp * (0.6 * Math.sin(x * freq + ph) + 0.4 * Math.sin(x * freq * 2.3 + ph * 1.7)));
  ctx.lineTo(X1 + 48, Y1); ctx.closePath(); ctx.fill();
}
// canopy blobs: [x, y, r, tone 0 dark | 1 mid | 2 light]
const CANOPY_L = [[-90, 60, 210, 0], [70, 190, 180, 0], [270, 60, 220, 0], [450, 150, 160, 0], [300, 230, 130, 0], [-20, 40, 170, 1], [150, 110, 170, 1], [350, 80, 160, 1], [470, 190, 105, 1], [90, -10, 120, 2], [250, 0, 120, 2], [400, 40, 85, 2]];
const CANOPY_R = [[1500, 60, 170, 0], [1700, 110, 200, 0], [1900, 60, 210, 0], [2060, 180, 170, 0], [1820, 200, 120, 0], [1570, 30, 140, 1], [1760, 40, 170, 1], [1960, 90, 160, 1], [1650, -20, 110, 2], [1850, -10, 120, 2], [2020, 40, 90, 2]];
const BUSH = [[1570, 910, 190, 0], [1800, 870, 230, 0], [2030, 900, 230, 0], [1680, 1060, 270, 0], [1960, 1070, 270, 0], [1620, 830, 150, 1], [1840, 800, 170, 1], [2050, 830, 150, 1], [1560, 800, 78, 2], [1710, 745, 92, 2], [1905, 725, 88, 2], [2060, 760, 70, 2]];
function blobs(ctx, list, cols, f, seed, amp) {
  for (let tone = 0; tone < 3; tone++) {
    ctx.fillStyle = cols[tone];
    list.forEach((b, i) => { if (b[3] !== tone) return; const ph = hash(seed + i) * 6.283; disc(ctx, b[0] + Math.sin(f * 0.031 + ph) * amp * (0.5 + tone * 0.35), b[1] + Math.cos(f * 0.023 + ph) * amp * 0.4, b[2]); });
  }
}
function trunk(ctx, x, base, top, w, col, lit) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w * 0.95, base); ctx.quadraticCurveTo(x - w * 0.42, base - 40, x - w * 0.36, top);
  ctx.lineTo(x + w * 0.36, top); ctx.quadraticCurveTo(x + w * 0.42, base - 40, x + w * 1.0, base); ctx.quadraticCurveTo(x, base + 12, x - w * 0.95, base); ctx.fill();
  ctx.fillStyle = lit; ctx.beginPath(); ctx.moveTo(x - w * 0.6, base - 8); ctx.quadraticCurveTo(x - w * 0.36, base - 50, x - w * 0.3, top); ctx.lineTo(x - w * 0.06, top); ctx.quadraticCurveTo(x - w * 0.1, base - 60, x - w * 0.2, base - 6); ctx.fill();
}

function drawBg(ctx, k, gold, f) {
  const g = ctx.createLinearGradient(0, Y0, 0, HOR + 30);
  g.addColorStop(0, mix('#a9dcd8', '#4f4577', k)); g.addColorStop(0.6, mix('#dcebd2', '#c9788a', k)); g.addColorStop(1, mix('#f8edcf', '#f6b46e', k));
  ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // sun: high and pale by day, low and orange at dusk
  const sx = 1010 - 60 * k, sy = 215 + 300 * k, sr = 62 + 26 * k, pulse = 1 + 0.015 * Math.sin(f * 0.04);
  const gl = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 5.2 * pulse);
  gl.addColorStop(0, mix('#fff6d8', '#ffd08a', k).replace('rgb', 'rgba').replace(')', ',0.75)')); gl.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.fillStyle = mix('#fffbea', '#ffe2a0', k); disc(ctx, sx, sy, sr);
  // clouds (slow closed-form drift)
  ctx.fillStyle = mix('#fffaf0', '#f3b9a0', k); ctx.globalAlpha = 0.85;
  [[330, 250, 1], [1260, 150, 0.8], [760, 330, 0.6], [1820, 330, 0.7], [-40, 400, 0.7]].forEach(([x, y, s], i) => {
    const cx = x + Math.sin(f * 0.0035 + i * 2.1) * 26;
    disc(ctx, cx, y, 120 * s, 30 * s); disc(ctx, cx - 50 * s, y - 20 * s, 54 * s, 34 * s); disc(ctx, cx + 30 * s, y - 30 * s, 70 * s, 44 * s); disc(ctx, cx + 95 * s, y - 10 * s, 44 * s, 26 * s);
  });
  ctx.globalAlpha = 1;
  hills(ctx, 500, 46, 0.0021, 0.6, mix('#c3d9b4', '#9a7a9c', k));
  hills(ctx, 548, 34, 0.0034, 2.2, mix('#aecb93', '#7d6a8e', k));
  // distant tree clumps on the middle ridge
  ctx.fillStyle = mix('#8fb57a', '#655c80', k);
  for (let i = 0; i < 16; i++) { const x = X0 + 60 + i * 150 + hash(i + 3) * 70, y = 548 - 34 * (0.6 * Math.sin(x * 0.0034 + 2.2) + 0.4 * Math.sin(x * 0.00782 + 3.74)); disc(ctx, x, y - 6, 26 + hash(i) * 16, 20 + hash(i + 9) * 10); disc(ctx, x + 30, y - 2, 20, 15); }
  hills(ctx, 592, 16, 0.0052, 4.1, mix('#9cbf74', '#6f6f7c', k));
  if (gold > 0) { ctx.fillStyle = `rgba(255,208,120,${0.16 * gold})`; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
}

function drawMid(ctx, k, gold, f, state) {
  // ground plane (flat; soft far-to-near gradient)
  const g = ctx.createLinearGradient(0, HOR, 0, Y1);
  g.addColorStop(0, mix('#b5cf80', '#8e8c78', k)); g.addColorStop(0.45, mix('#9fc068', '#7f8468', k)); g.addColorStop(1, mix('#86ab55', '#6a755c', k));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X0, Y1);
  for (let x = X0; x <= X1 + 64; x += 64) ctx.lineTo(x, HOR + 5 * Math.sin(x * 0.006 + 1));
  ctx.lineTo(X1 + 64, Y1); ctx.closePath(); ctx.fill();
  // soft light bands across the meadow (depth)
  ctx.fillStyle = mix('#c4d98e', '#a09a80', k); ctx.globalAlpha = 0.5;
  disc(ctx, 380, 640, 520, 16); disc(ctx, 1560, 668, 460, 14); disc(ctx, 330, 905, 560, 26); ctx.globalAlpha = 1;
  // path to path_far (right bank, narrowing to the horizon)
  ctx.fillStyle = mix('#ead9a6', '#b79c8a', k); ctx.beginPath();
  const pc = (y) => 1500 - 30 * ((y - HOR) / 210), pw = (y) => 5 + (y - HOR) * 0.2;
  for (let y = HOR + 2; y <= 860; y += 12) { const x = pc(y) - pw(y); y === HOR + 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  for (let y = 860; y >= HOR + 2; y -= 12) ctx.lineTo(pc(y) + pw(y), y);
  ctx.closePath(); ctx.fill();
  // river: sand rim, water, light core, flowing shimmer
  ctx.fillStyle = mix('#eadba8', '#a8937f', k); riverPath(ctx, 12); ctx.fill();
  const w = ctx.createLinearGradient(0, HOR, 0, Y1);
  w.addColorStop(0, mix('#c4e8e0', '#e9a983', k)); w.addColorStop(0.35, mix('#8fd1cb', '#9a86ad', k)); w.addColorStop(1, mix('#6fbdbd', '#6f73a4', k));
  ctx.fillStyle = w; riverPath(ctx); ctx.fill();
  ctx.save(); riverPath(ctx); ctx.clip();
  ctx.fillStyle = mix('#b4e4dc', '#c79aa6', k); ctx.globalAlpha = 0.22; riverPath(ctx, 0, 0.5); ctx.fill();
  ctx.fillStyle = mix('#ffffff', '#ffe0b0', k);
  for (let i = 0; i < 54; i++) {
    const u = (hash(i) + f * 0.0011 * (0.7 + hash(i + 20) * 0.6)) % 1, y = HOR + 8 + Math.pow(u, 1.7) * (Y1 - HOR), sc = (y - HOR) / 210;
    const x = riverCx(y) + (hash(i + 50) * 2 - 1) * riverHw(y) * 0.86 + Math.sin(f * 0.03 + i) * 5 * sc, len = (16 + hash(i + 9) * 40) * sc;
    ctx.globalAlpha = Math.max(0, 0.2 + 0.2 * Math.sin(f * 0.07 + i * 2.1)) * Math.min(1, u * 8, (1 - u) * 8);
    disc(ctx, x, y, len, Math.max(1.2, 2.6 * sc));
  }
  ctx.restore();
  // stepping stones: flat tops, soft side, breathing ripple ring
  const glint = clamp(state.glint ?? 0);
  STONES.forEach((s, i) => {
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(f * 0.06 + i * 2); disc(ctx, s.x, s.y + 14, 55 + 3 * Math.sin(f * 0.05 + i), 15);
    ctx.globalAlpha = 1; ctx.fillStyle = mix('#7fc4c0', '#7c7ca6', k); disc(ctx, s.x, s.y + 13, 49, 12);
    ctx.fillStyle = mix('#a59a8a', '#77697a', k); disc(ctx, s.x, s.y + 11, 43, 13);
    ctx.fillStyle = mix('#a59a8a', '#77697a', k); ctx.fillRect(s.x - 43, s.y, 86, 11);
    ctx.fillStyle = mix('#d9cfbb', '#b09c9c', k); disc(ctx, s.x, s.y, 43, 12);
    ctx.fillStyle = mix('#e9e1cf', '#c7b0a8', k); disc(ctx, s.x - 8, s.y - 2, 25, 6);
    if (glint > 0) { const a = glint * (0.6 + 0.4 * Math.sin(f * 0.22 + i * 1.9)), r = 20 * a; ctx.fillStyle = `rgba(255,250,220,${a})`; poly(ctx, [[s.x + 22, s.y - 6 - r], [s.x + 26, s.y - 10], [s.x + 22 + r, s.y - 6], [s.x + 26, s.y - 2], [s.x + 22, s.y - 6 + r], [s.x + 18, s.y - 2], [s.x + 22 - r, s.y - 6], [s.x + 18, s.y - 10]]); }
  });
  // grass tufts and flowers (kept off the river, the path and the feet band y 760..835)
  for (let i = 0; i < 110; i++) {
    const y = HOR + 22 + Math.pow(hash(i + 200), 1.3) * (Y1 - HOR - 30), x = X0 + hash(i + 300) * (X1 - X0), sc = (y - HOR) / 210;
    if (Math.abs(x - riverCx(y)) < riverHw(y) + 26 * sc + 14 || (y > 752 && y < 838) || (Math.abs(x - 1480) < 80 && y < 860)) continue;
    if (i % 4 === 0) { ctx.fillStyle = ['#fbf3dc', '#f2b6a0', '#f6d98a'][i % 3]; disc(ctx, x, y, 4.2 * sc); disc(ctx, x + 9 * sc, y + 4 * sc, 3.4 * sc); ctx.fillStyle = mix('#e9a23b', '#c98a5a', k); disc(ctx, x, y, 1.6 * sc); continue; }
    const sw = Math.sin(f * 0.04 + i) * 2.5 * sc; ctx.fillStyle = mix('#7fa24c', '#5f6c58', k);
    for (let j = -1; j <= 1; j++) poly(ctx, [[x + j * 6 * sc - 3 * sc, y], [x + j * 6 * sc + 3 * sc, y], [x + j * 9 * sc + sw, y - (15 - Math.abs(j) * 4) * sc]]);
  }
  // trees
  const bark = mix('#8a5a3c', '#5e4650', k), barkLit = mix('#a8744c', '#8a6258', k), leaf = [mix('#5f8240', '#47554f', k), mix('#7f9f49', '#5f6f5a', k), mix('#a6bd5e', '#9a8f66', k)];
  ctx.fillStyle = 'rgba(40,50,20,0.16)'; disc(ctx, 290, 772, 210, 20); disc(ctx, 1640, 768, 190, 18);
  trunk(ctx, 250, 768, 240, 62, bark, barkLit);
  blobs(ctx, CANOPY_L, leaf, f, 11, 4);
  trunk(ctx, 1650, 764, 210, 58, bark, barkLit);
  // low branch of tree_R (serpent / bird perch); tip stops short of river_R's head
  ctx.fillStyle = bark; ctx.beginPath(); ctx.moveTo(1640, 418); ctx.quadraticCurveTo(1550, 368, 1430, 366); ctx.lineTo(1424, 378); ctx.quadraticCurveTo(1548, 392, 1636, 462); ctx.closePath(); ctx.fill();
  ctx.fillStyle = barkLit; ctx.beginPath(); ctx.moveTo(1620, 410); ctx.quadraticCurveTo(1548, 371, 1440, 367); ctx.lineTo(1440, 372); ctx.quadraticCurveTo(1548, 378, 1616, 418); ctx.closePath(); ctx.fill();
  const tw = Math.sin(f * 0.033 + 2) * 2.5;
  ctx.fillStyle = leaf[0]; disc(ctx, 1432 + tw, 352, 34, 24); ctx.fillStyle = leaf[1]; disc(ctx, 1420 + tw, 344, 24, 17); ctx.fillStyle = leaf[2]; disc(ctx, 1412 + tw, 338, 12, 9);
  ctx.fillStyle = leaf[1]; disc(ctx, 1606 + tw * 0.6, 372, 30, 20); ctx.fillStyle = leaf[2]; disc(ctx, 1598 + tw * 0.6, 364, 14, 10);
  blobs(ctx, CANOPY_R, leaf, f, 37, 4);
  if (gold > 0) { ctx.fillStyle = `rgba(255,205,110,${0.13 * gold})`; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
}

function drawFg(ctx, k, gold, f) {
  blobs(ctx, BUSH, [mix('#4f7438', '#3f4c4a', k), mix('#6f9344', '#566656', k), mix('#93b055', '#857f60', k)], f, 71, 3);
  [[1600, 800], [1745, 740], [1890, 716], [2040, 790], [1660, 900], [1830, 880], [1990, 930]].forEach(([x, y], i) => {
    const sx = x + Math.sin(f * 0.031 + i) * 2; ctx.fillStyle = i % 2 ? '#fbf3dc' : mix('#e98f6a', '#b9737a', k);
    for (let p = 0; p < 5; p++) disc(ctx, sx + Math.cos(p * 1.257) * 8, y + Math.sin(p * 1.257) * 8, 6); ctx.fillStyle = '#e9a23b'; disc(ctx, sx, y, 4.5);
  });
  // foreground grass, bottom-left corner (below y 900, never over a mark)
  for (let i = 0; i < 34; i++) {
    const x = X0 + i * 21 + hash(i + 500) * 14, h = 110 + hash(i + 510) * 150 - i * 2.2, sw = Math.sin(f * 0.035 + i * 0.7) * 10;
    ctx.fillStyle = i % 3 ? mix('#5c8238', '#48584c', k) : mix('#7fa248', '#647258', k);
    ctx.beginPath(); ctx.moveTo(x - 13, Y1); ctx.quadraticCurveTo(x - 4, Y1 - h * 0.5, x + sw + 14, Y1 - h); ctx.quadraticCurveTo(x + 10, Y1 - h * 0.5, x + 13, Y1); ctx.fill();
  }
  if (gold > 0) { // echo: soft gold rays from the upper left
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const a = gold * (0.05 + 0.02 * Math.sin(f * 0.02 + i * 1.7)), x = 80 + i * 330; ctx.fillStyle = `rgba(255,220,140,${a})`; poly(ctx, [[x, Y0], [x + 150, Y0], [x + 900, Y1], [x + 520, Y1]]); }
    ctx.restore();
  }
}

/** Two small birds that fly in from the upper right and settle side by side. x,y = perch point between them; start = first frame of the flight (omit: already perched). */
export function birdPair(ctx, x, y, s = 1, { f = 0, start = -9999 } = {}) {
  for (let i = 0; i < 2; i++) {
    const lf = f - start - i * 8, T = 28; if (lf < 0) continue;
    const u = clamp(lf / T), e = 1 - Math.pow(1 - u, 3), dir = i ? -1 : 1, px = x + (i ? 30 : -30) * s;
    const bx = px + (1 - e) * (640 + i * 90) * s, by = y - (1 - e) * 380 * s - Math.sin(u * Math.PI) * 46 * s, fly = u < 1;
    const land = fly ? 0 : lf - T, sq = 0.2 * Math.exp(-land / 5) * Math.cos(land * 0.8) * (fly ? 0 : 1);
    const cyc = ((lf + i * 37) % 96), tilt = fly ? 0 : (cyc < 10 ? Math.sin((cyc / 10) * Math.PI) * 0.35 : 0), flap = fly ? Math.sin(lf * 1.3) : 0;
    ctx.save(); ctx.translate(bx, by); ctx.scale(s * (fly ? -1 : dir), s); ctx.scale(1 + sq * 0.6, 1 - sq);
    if (!fly) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-3, -5); ctx.moveTo(4, 0); ctx.lineTo(4, -5); ctx.stroke(); }
    const body = i ? '#e0a84a' : '#c8643c', dark = i ? '#b9822f' : '#9a4a2c';
    ctx.fillStyle = dark; poly(ctx, [[-12, -16], [-34, -10], [-31, -21]]);
    ctx.fillStyle = body; disc(ctx, 0, -15, 17, 12, -0.2); ctx.fillStyle = '#f6e3bd'; disc(ctx, 4, -11, 11, 7, -0.2);
    ctx.save(); ctx.translate(12, -27); ctx.rotate(-tilt); ctx.fillStyle = body; disc(ctx, 0, 0, 9); ctx.fillStyle = '#e9a23b'; poly(ctx, [[7, -3], [17, 1], [7, 4]]); ctx.fillStyle = INK; disc(ctx, 3, -2, 1.9); ctx.restore();
    ctx.save(); ctx.translate(-3, -18); ctx.rotate(fly ? -0.9 * flap - 0.5 : 0.15); ctx.fillStyle = dark; disc(ctx, -5, fly ? -8 : 2, fly ? 8 : 11, fly ? 15 : 7); ctx.restore();
    ctx.restore();
  }
}

/** A deer pair walking from x to opts.to along ground line y. s = 1 draws the stag about 125 px tall. Stateless walk: leg phase is bound to distance travelled. */
export function deerPair(ctx, x, y, s = 1, { f = 0, start = 0, dur = 240, to = x + 900 } = {}) {
  const u = clamp((f - start) / dur), e = u * u * (3 - 2 * u), dir = to >= x ? 1 : -1, dist = Math.abs(to - x) * e, move = Math.min(1, 6 * u * (1 - u) * 1.6);
  for (let i = 1; i >= 0; i--) {
    const k = i ? 0.84 : 1, ph = dist / (15 * s * k) + i * 1.3, bob = Math.sin(ph * 2) * 1.5 * move, ear = Math.sin(f * 0.11 + i * 2) > 0.92 ? 0.4 : 0;
    ctx.save(); ctx.translate(x + dir * (dist - i * 130 * s), y - i * 5 * s); ctx.scale(s * k * dir, s * k);
    const coat = i ? '#c7925c' : '#b47a48', far = i ? '#a87747' : '#96623a', cream = '#f1dfb8';
    const leg = (lx, a, col) => { ctx.save(); ctx.translate(lx, -56); ctx.rotate(a); ctx.fillStyle = col; poly(ctx, [[-5, 0], [5, 0], [2.5, 56], [-2.5, 56]]); ctx.restore(); };
    const sw = Math.sin(ph) * 0.36 * move;
    leg(-26, -sw, far); leg(26, sw, far);
    ctx.translate(0, bob);
    ctx.fillStyle = cream; disc(ctx, -44, -76, 8, 10);
    ctx.fillStyle = coat; disc(ctx, 0, -68, 46, 21); poly(ctx, [[24, -80], [46, -116], [62, -110], [44, -58]]);
    ctx.fillStyle = cream; disc(ctx, 2, -56, 34, 9);
    ctx.fillStyle = coat; disc(ctx, 60, -117, 15, 9.5, 0.25); poly(ctx, [[46, -122], [40 - ear * 8, -142], [54, -127]]);
    ctx.fillStyle = INK; disc(ctx, 60, -120, 2); disc(ctx, 74, -113, 2.4);
    if (!i) { ctx.strokeStyle = cream; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(52, -126); ctx.lineTo(48, -152); ctx.lineTo(38, -164); ctx.moveTo(48, -152); ctx.lineTo(60, -162); ctx.moveTo(50, -140); ctx.lineTo(62, -146); ctx.stroke(); }
    ctx.fillStyle = cream; disc(ctx, -12, -78, 3); disc(ctx, 2, -82, 3); disc(ctx, -24, -72, 2.6);
    ctx.translate(0, -bob); leg(-32, sw, coat); leg(32, -sw, coat);
    ctx.restore();
  }
}

export default {
  name: 'eden', variants: ['day', 'dusk', 'echo'], marks,
  draw(ctx, layer, { variant = 'day', f = 0, state } = {}) {
    const st = state ?? {}, k = st.dusk != null ? clamp(st.dusk) : variant === 'dusk' ? 1 : 0, gold = st.gold != null ? clamp(st.gold) : variant === 'echo' ? 1 : 0;
    ctx.save();
    if (layer === 'bg') drawBg(ctx, k, gold, f); else if (layer === 'mid') drawMid(ctx, k, gold, f, st); else if (layer === 'fg') drawFg(ctx, k, gold, f);
    ctx.restore();
  },
};
