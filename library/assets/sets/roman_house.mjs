// Set: roman_house (docs/longform.md §6). Flat-vector Corinth house: a courtyard room open to the garden through four columns,
// benches along the low walls, a reading spot (floor roundel, stool, scroll box, lamp stand) in the middle.
// Interface: default { name, variants, marks, draw(ctx, layer, { variant, f, t, state }) }. Stateless: every pixel is a closed form of f.
// Variants: day (house church), lamp (the same household at evening by oil lamps). state: { lamp: 0..1 overrides the variant (day-to-lamp dissolve) }
// Layers: bg = sky, far wing of the house, cypresses, garden. mid = walls, beam, columns, benches, floor, lamps (everything a figure touches). fg = corner jar, leaves, vignette.
// One floor plane: wall line y 770, figure scale s = 0.66 + (y - 830) * 0.002 (EXTRAS.scaleAt). A figure on the marks is 390-470 px;
// columns are 640 px (about 1.8x the figure standing beside them), bench seat 0.27x, doorway 1.23x.
const X0 = -192, X1 = 2112, Y0 = -108, Y1 = 1188, FL = 770, N = '#573a5c';
const clamp = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const disc = (ctx, x, y, rx, ry = rx, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
const sAt = (y) => Math.round((0.66 + (y - 830) * 0.002) * 100) / 100;
const COLS = [250, 690, 1230, 1670];
const LAMPS = [{ x: 1118, y: 462, r: 620, kind: 'stand' }, { x: 470, y: 268, r: 520, kind: 'hang' }, { x: 1450, y: 268, r: 520, kind: 'hang' }, { x: 62, y: 448, r: 360, kind: 'niche' }];
const flick = (f, i) => 1 + 0.05 * Math.sin(f * 0.37 + i * 2.1) + 0.03 * Math.sin(f * 0.83 + i * 5.3);

export const EXTRAS = { floorY: FL, scaleAt: sAt, benchSeatY: 690, benches: [[330, 610], [1310, 1590]], readingSpot: { x: 960, y: 812 }, stool: { x: 836, seatY: 700 }, lamps: LAMPS, doorway: { x: 1812, y: 330, w: 196, h: 440 } };
const marks = {
  reader_C: { x: 960, y: 812, s: sAt(812), face: 'right' },   // on the floor roundel, a step upstage of the group walk line
  group_L: { x: 430, y: 840, s: sAt(840), face: 'right' },    // about 500 px of clear floor around each group mark
  group_R: { x: 1490, y: 840, s: sAt(840), face: 'left' },
  couple_L: { x: 590, y: 836, s: sAt(836), face: 'right' },
  couple_R: { x: 1310, y: 836, s: sAt(836), face: 'left' },
  kids_fg: { x: 780, y: 860, s: sAt(860), face: 'right' },    // children sit on the floor in front of the reader
  servant_R: { x: 1700, y: 816, s: sAt(816), face: 'left' },  // just inside the doorway
};

function drawBg(ctx, n, f) {
  const g = ctx.createLinearGradient(0, Y0, 0, 640);
  g.addColorStop(0, mix('#a9d6d6', '#252a52', n)); g.addColorStop(0.65, mix('#e3ecd2', '#4a4878', n)); g.addColorStop(1, mix('#f8ebc9', '#6a5c8a', n));
  ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  if (n > 0) { // stars and a low moon
    for (let i = 0; i < 46; i++) { ctx.fillStyle = `rgba(255,244,214,${n * (0.45 + 0.35 * Math.sin(f * 0.05 + i * 2.4))})`; disc(ctx, X0 + hash(i) * (X1 - X0), 140 + hash(i + 60) * 260, 1.6 + hash(i + 90) * 1.8); }
    ctx.fillStyle = `rgba(244,239,224,${n})`; disc(ctx, 590, 214, 28);
  }
  ctx.fillStyle = mix('#fffaf0', '#6d6a98', n); [[380, 250, 1], [860, 200, 0.8], [1500, 300, 0.9]].forEach(([x, y, k], i) => { const dx = Math.sin(f * 0.004 + i * 2) * 14; disc(ctx, x + dx, y, 74 * k, 22 * k); disc(ctx, x + dx + 56 * k, y + 8, 60 * k, 18 * k); disc(ctx, x + dx - 50 * k, y + 9, 52 * k, 16 * k); });
  // far wing of the house across the garden: tiled roof, plain wall, a small window
  ctx.fillStyle = mix('#ecd3a8', '#4b4772', n); ctx.fillRect(X0, 430, X1 - X0, 340);
  ctx.fillStyle = mix('#c8643c', '#56406a', n); poly(ctx, [[X0, 372], [X1, 372], [X1, 438], [X0, 438]]);
  ctx.fillStyle = mix('#b05332', '#4a3760', n); for (let x = X0 + 10; x < X1; x += 46) ctx.fillRect(x, 372, 5, 66); ctx.fillRect(X0, 432, X1 - X0, 8);
  [[420, 0], [1470, 1]].forEach(([x, i]) => { ctx.fillStyle = mix('#8a5a3c', '#3b3358', n); rr(ctx, x - 44, 486, 88, 104, [44, 44, 4, 4]); if (n > 0) { ctx.fillStyle = `rgba(255,196,120,${0.5 * n * flick(f, 7 + i)})`; rr(ctx, x - 34, 498, 68, 92, [34, 34, 2, 2]); } });
  // cypresses and the garden hedge
  [[800, 250, 46], [905, 320, 38], [1120, 280, 42], [330, 300, 40], [1600, 270, 44]].forEach(([x, top, w], i) => { ctx.fillStyle = mix(i % 2 ? '#5f8240' : '#557a3c', '#2f3a52', n); const sw = Math.sin(f * 0.02 + i * 1.7) * 3; ctx.beginPath(); ctx.moveTo(x - w, 700); ctx.quadraticCurveTo(x - w * 0.9, top + 120, x + sw, top); ctx.quadraticCurveTo(x + w * 0.9, top + 120, x + w, 700); ctx.fill(); });
  ctx.fillStyle = mix('#b9c27a', '#3a4560', n); ctx.fillRect(X0, 690, X1 - X0, Y1 - 690);
  ctx.fillStyle = mix('#7f9d47', '#34455a', n); for (let x = X0; x < X1; x += 92) disc(ctx, x + hash(x) * 30, 688 + hash(x + 5) * 10, 66, 40);
  ctx.fillStyle = mix('#93ad55', '#3b4d60', n); for (let x = X0 + 40; x < X1; x += 130) disc(ctx, x, 676 + hash(x + 9) * 8, 40, 22);
  ctx.fillStyle = mix('#e9d7ae', '#4d4a70', n); poly(ctx, [[860, 730], [1060, 730], [1130, 780], [790, 780]]); // garden path to the opening
}

function lampBody(ctx, x, y, c, lit, f, i, k = 1) {
  ctx.fillStyle = c('#b98a34', 0.25); disc(ctx, x, y, 22 * k, 8 * k); ctx.fillStyle = c('#8a6a3a', 0.25); disc(ctx, x, y + 3 * k, 16 * k, 5 * k); rr(ctx, x + 16 * k, y - 4 * k, 14 * k, 6 * k, 3);
  if (lit > 0) { const fx = x + 28 * k, fy = y - 4 * k, sw = Math.sin(f * 0.41 + i * 1.9) * 2.4 * k, h = (20 + 3 * Math.sin(f * 0.6 + i)) * k;
    ctx.fillStyle = `rgba(255,170,70,${lit})`; ctx.beginPath(); ctx.moveTo(fx - 6 * k, fy); ctx.quadraticCurveTo(fx - 7 * k, fy - h * 0.5, fx + sw, fy - h); ctx.quadraticCurveTo(fx + 7 * k, fy - h * 0.5, fx + 6 * k, fy); ctx.fill();
    ctx.fillStyle = `rgba(255,240,190,${lit})`; disc(ctx, fx + sw * 0.3, fy - h * 0.3, 3.4 * k, h * 0.3); }
}

function drawMid(ctx, n, f) {
  const c = (h, a = 0.5) => mix(h, N, a * n);
  // side walls: red panels over an ochre dado
  [[X0, 218 - X0], [1702, X1 - 1702]].forEach(([x, w]) => {
    ctx.fillStyle = c('#b9573a'); ctx.fillRect(x, 130, w, 440); ctx.fillStyle = c('#f1e0c0'); ctx.fillRect(x, 560, w, 22); ctx.fillStyle = c('#d9a55a'); ctx.fillRect(x, 582, w, FL - 582);
    ctx.fillStyle = c('#c96a48'); ctx.fillRect(x, 150, w, 8); ctx.fillStyle = c('#c79248'); ctx.fillRect(x, 604, w, 6);
  });
  // left wall: scroll cupboard and a lamp niche
  ctx.fillStyle = c('#8a5a3c'); rr(ctx, -70, 196, 250, 150, 8); ctx.fillStyle = c('#5e4b44'); ctx.fillRect(-58, 208, 226, 60); ctx.fillRect(-58, 276, 226, 60);
  for (let i = 0; i < 12; i++) { const x = -40 + (i % 6) * 38, y = 246 + Math.floor(i / 6) * 68; if (hash(i + 3) < 0.2) continue; ctx.fillStyle = c('#f1e0c0'); disc(ctx, x, y, 15); ctx.fillStyle = c(['#c8643c', '#e0a84a', '#6e8796'][i % 3]); disc(ctx, x, y, 6); }
  ctx.fillStyle = c('#8f3f2a'); rr(ctx, 6, 384, 112, 84, [56, 56, 0, 0]); ctx.fillStyle = c('#f1e0c0'); ctx.fillRect(-4, 466, 132, 10);
  // right wall: doorway with a half-drawn curtain
  const d = EXTRAS.doorway; ctx.fillStyle = c('#f1e0c0'); ctx.fillRect(d.x - 16, d.y - 16, d.w + 32, d.h + 16); ctx.fillStyle = c('#6b4a4a', 0.35); ctx.fillRect(d.x, d.y, d.w, d.h);
  { const sw = Math.sin(f * 0.018) * 4; ctx.fillStyle = c('#6e8796'); poly(ctx, [[d.x, d.y], [d.x + d.w, d.y], [d.x + d.w, d.y + d.h], [d.x + 96 + sw, d.y + d.h], [d.x + 70 + sw * 0.5, d.y + 250], [d.x + 20, d.y + 120]]);
    ctx.fillStyle = c('#5f7888'); [128, 160].forEach((o) => poly(ctx, [[d.x + o, d.y], [d.x + o + 10, d.y], [d.x + o + 6 + sw * 0.4, d.y + d.h], [d.x + o - 6 + sw * 0.4, d.y + d.h]])); ctx.fillStyle = c('#8a5a3c'); ctx.fillRect(d.x - 16, d.y - 6, d.w + 32, 8); }
  // low walls between the outer columns
  [[250, 690], [1230, 1670]].forEach(([a, b]) => { ctx.fillStyle = c('#ecd3a8'); ctx.fillRect(a, 640, b - a, FL - 640); ctx.fillStyle = c('#e0c193'); ctx.fillRect(a, 716, b - a, 6); ctx.fillStyle = c('#fbf1dc'); ctx.fillRect(a, 628, b - a, 14); });
  // floor: warm stone, border band along the wall, seams and the reading roundel kept off the feet band (800-866 is plain)
  const fg = ctx.createLinearGradient(0, FL, 0, Y1); fg.addColorStop(0, c('#dcb98e', 0.42)); fg.addColorStop(1, c('#c49d72', 0.42));
  ctx.fillStyle = fg; ctx.fillRect(X0, FL, X1 - X0, Y1 - FL);
  ctx.fillStyle = c('#b9573a', 0.42); ctx.fillRect(X0, 780, X1 - X0, 5); ctx.fillStyle = c('#f1e0c0', 0.42); ctx.fillRect(X0, 785, X1 - X0, 4);
  ctx.fillStyle = c('#e8cfa6', 0.42); disc(ctx, 960, 826, 250, 38); ctx.fillStyle = c('#e2c598', 0.42); disc(ctx, 960, 826, 226, 32);
  ctx.fillStyle = c('#b98f64', 0.42); [[892, 3], [958, 4], [1040, 5], [1130, 6]].forEach(([y, h], r) => { ctx.fillRect(X0, y, X1 - X0, h); for (let x = X0 + (r % 2) * 180; x < X1; x += 360) ctx.fillRect(x + hash(r * 17 + x) * 60, y, h, [66, 82, 90, 70][r]); });
  ctx.fillStyle = 'rgba(60,30,20,0.13)'; ctx.fillRect(X0, FL, 218 - X0, 6); ctx.fillRect(250, FL, 440, 6); ctx.fillRect(1230, FL, 440, 6); ctx.fillRect(1702, FL, X1 - 1702, 6);
  if (n < 1) { ctx.fillStyle = `rgba(255,236,180,${0.2 * (1 - n)})`; poly(ctx, [[730, 884], [1190, 884], [1330, 1030], [640, 1030]]); } // daylight through the opening
  // beam and cornice
  ctx.fillStyle = c('#8a5a3c'); ctx.fillRect(X0, Y0, X1 - X0, 118 - Y0); ctx.fillStyle = c('#6f4830'); for (let x = X0 + 30; x < X1; x += 120) ctx.fillRect(x, 70, 56, 48);
  ctx.fillStyle = c('#fbf1dc'); ctx.fillRect(X0, 114, X1 - X0, 18);
  // columns
  COLS.forEach((x) => {
    ctx.fillStyle = 'rgba(60,30,20,0.14)'; disc(ctx, x + 6, 774, 62, 9);
    ctx.fillStyle = c('#f4e6ca'); ctx.fillRect(x - 30, 168, 60, 580); ctx.fillStyle = c('#fff8e8'); ctx.fillRect(x - 30, 168, 11, 580); ctx.fillStyle = c('#e0cba6'); ctx.fillRect(x + 17, 168, 13, 580); ctx.fillStyle = c('#eadab8'); ctx.fillRect(x - 8, 168, 3, 580); ctx.fillRect(x + 6, 168, 3, 580);
    ctx.fillStyle = c('#fbf1dc'); rr(ctx, x - 46, 130, 92, 20, 4); ctx.fillStyle = c('#eedfc2'); rr(ctx, x - 37, 150, 74, 20, 8);
    ctx.fillStyle = c('#eedfc2'); rr(ctx, x - 38, 736, 76, 16, 8); ctx.fillStyle = c('#e2d0ae'); rr(ctx, x - 48, 750, 96, 22, 4);
  });
  // benches with cushions
  EXTRAS.benches.forEach(([a, b], i) => {
    ctx.fillStyle = 'rgba(60,30,20,0.15)'; disc(ctx, (a + b) / 2, 790, (b - a) / 2 + 10, 8);
    ctx.fillStyle = c('#6f4830'); [a + 14, (a + b) / 2 - 8, b - 30].forEach((x) => ctx.fillRect(x, 704, 16, 86)); ctx.fillStyle = c('#8a5a3c'); ctx.fillRect(a + 10, 708, b - a - 20, 16);
    ctx.fillStyle = c('#a9683f'); rr(ctx, a, 690, b - a, 20, 5);
    [['#c8643c', 14, 82], ['#e0a84a', 108, 70], ['#6e8796', 190, 78]].forEach(([col, o, w], j) => { ctx.fillStyle = c(col); rr(ctx, (i ? b - o - w : a + o), 674, w, 20, 9); });
  });
  // reading spot: folding stool, scroll box, lamp stand
  const st = EXTRAS.stool; ctx.fillStyle = 'rgba(60,30,20,0.14)'; disc(ctx, st.x, 800, 62, 8);
  ctx.fillStyle = c('#6f4830'); poly(ctx, [[st.x - 46, 710], [st.x - 34, 710], [st.x + 46, 800], [st.x + 34, 800]]); poly(ctx, [[st.x + 46, 710], [st.x + 34, 710], [st.x - 46, 800], [st.x - 34, 800]]);
  ctx.fillStyle = c('#a9683f'); rr(ctx, st.x - 54, 700, 108, 14, 5); ctx.fillStyle = c('#c8643c'); rr(ctx, st.x - 46, 688, 92, 16, 8);
  ctx.fillStyle = 'rgba(60,30,20,0.14)'; disc(ctx, 716, 800, 44, 7); ctx.fillStyle = c('#f1e0c0'); [[700, 734], [722, 730], [738, 738]].forEach(([x, y]) => rr(ctx, x - 9, y - 22, 18, 40, 8)); ctx.fillStyle = c('#c8643c'); disc(ctx, 722, 712, 5);
  ctx.fillStyle = c('#c98a5a'); rr(ctx, 682, 738, 68, 62, 8); ctx.fillStyle = c('#b56a45'); ctx.fillRect(682, 752, 68, 6); ctx.fillRect(682, 782, 68, 6);
  const L = LAMPS, lit = n;
  ctx.fillStyle = 'rgba(60,30,20,0.14)'; disc(ctx, L[0].x - 28, 802, 48, 7); ctx.fillStyle = c('#8a6a3a', 0.25); ctx.fillRect(L[0].x - 31, 470, 6, 326); poly(ctx, [[L[0].x - 28, 770], [L[0].x + 6, 802], [L[0].x - 4, 802], [L[0].x - 28, 784], [L[0].x - 52, 802], [L[0].x - 62, 802]]); disc(ctx, L[0].x - 28, 470, 26, 6); disc(ctx, L[0].x - 28, 620, 9, 5);
  lampBody(ctx, L[0].x - 28, L[0].y - 2, c, lit, f, 0);
  [1, 2].forEach((i) => { ctx.fillStyle = c('#6f5a34', 0.25); ctx.fillRect(L[i].x - 30, 130, 3, 132); ctx.fillRect(L[i].x + 2, 130, 3, 132); lampBody(ctx, L[i].x - 28, L[i].y + 2, c, lit, f, i, 1.15); });
  lampBody(ctx, L[3].x - 28, L[3].y + 12, c, lit, f, 3, 0.9);
  // potted bay by the right column
  ctx.fillStyle = 'rgba(60,30,20,0.14)'; disc(ctx, 1760, 800, 52, 7); ctx.fillStyle = c('#c98a5a'); poly(ctx, [[1722, 730], [1798, 730], [1788, 800], [1732, 800]]); ctx.fillStyle = c('#b56a45'); ctx.fillRect(1718, 724, 84, 12);
  [[-22, 0.5, 0], [22, -0.5, 1], [0, 0, 2], [-10, 0.22, 1], [12, -0.25, 0]].forEach(([dx, r, t], i) => { ctx.fillStyle = c(['#5f8240', '#7f9d47', '#93ad55'][t]); disc(ctx, 1760 + dx + Math.sin(f * 0.022 + i) * 1.5, 680 - t * 14, 24, 56, -r); });
  if (n > 0) { // evening: the room falls off away from the lamps; values stay mid so black limbs read
    const v = ctx.createRadialGradient(960, 520, 300, 960, 520, 1500); v.addColorStop(0, 'rgba(44,26,60,0)'); v.addColorStop(1, `rgba(44,26,60,${0.3 * n})`); ctx.fillStyle = v; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    L.forEach((l, i) => { const a = (i ? 0.34 : 0.48) * n * flick(f, i), gl = ctx.createRadialGradient(l.x, l.y, 8, l.x, l.y + 40, l.r); gl.addColorStop(0, `rgba(255,196,110,${a})`); gl.addColorStop(0.35, `rgba(255,170,90,${a * 0.42})`); gl.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); });
    ctx.fillStyle = `rgba(255,190,110,${0.16 * n * flick(f, 0)})`; disc(ctx, 960, 846, 420, 60); // lamp pool on the floor
    ctx.restore();
  }
}

function drawFg(ctx, n, f) {
  const c = (h) => mix(h, N, 0.55 * n);
  // out-of-focus storage jar in the bottom-left corner, leaves in the bottom-right
  ctx.fillStyle = c('#b56a45'); disc(ctx, -70, 1090, 170, 230); ctx.fillStyle = c('#a55c3a'); rr(ctx, -130, 850, 120, 60, 16); ctx.fillStyle = c('#c47a52'); disc(ctx, -120, 1040, 46, 150, 0.1);
  [[-0.9, 150], [-0.4, 190], [0.1, 210], [0.5, 160], [-1.2, 110]].forEach(([r, len], i) => { ctx.fillStyle = c(i % 2 ? '#5f8240' : '#7f9f49'); ctx.save(); ctx.translate(2050, 1010); ctx.rotate(r + Math.sin(f * 0.02 + i) * 0.012); disc(ctx, 0, -len * 0.55, len * 0.2, len * 0.55); ctx.restore(); });
  const v = ctx.createRadialGradient(960, 500, 700, 960, 500, 1500); v.addColorStop(0, 'rgba(60,30,30,0)'); v.addColorStop(1, n > 0.5 ? `rgba(26,20,52,${0.3 + 0.12 * n})` : 'rgba(70,34,24,0.26)');
  ctx.fillStyle = v; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
}

export default {
  name: 'roman_house', variants: ['day', 'lamp'], marks,
  draw(ctx, layer, { variant = 'day', f = 0, state } = {}) {
    const st = state ?? {}, n = st.lamp != null ? clamp(st.lamp) : variant === 'lamp' ? 1 : 0;
    ctx.save();
    if (layer === 'bg') drawBg(ctx, n, f); else if (layer === 'mid') drawMid(ctx, n, f); else if (layer === 'fg') drawFg(ctx, n, f);
    ctx.restore();
  },
};
