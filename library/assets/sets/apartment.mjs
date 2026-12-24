// Set: apartment (Maya's; docs/longform.md §6). Flat-vector one-room flat: door, couch under a window, kitchen run, fridge.
// Interface: default { name, variants, marks, draw(ctx, layer, { variant, f, t, state }) }. Stateless: every pixel is a closed form of f.
// state: { notes: count of sticky notes on the fridge (0..30; note i keeps its slot, so a higher count only adds notes),
//          cabinet: false closes the cabinet under the sink (default open), lamp: false switches the pendant off, night: 0..1 overrides the variant }
// Layers: bg = the view outside the window. mid = wall, floor, door, couch, counter, sink, fridge (everything a figure touches). fg = corner plant, vignette.
// All marks share one floor line (y 850, s 0.85: a figure is about 551 px). Furniture is sized from that figure: door 1.23x, fridge 1.12x, counter top at 0.42x.
// EXTRAS: couch seat height, counter top, note board rectangle, for props and the sit action.
const X0 = -192, X1 = 2112, Y0 = -108, Y1 = 1188, WALL = 800, FLOOR = 850;
const clamp = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const disc = (ctx, x, y, rx, ry = rx, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };

export const EXTRAS = { couchSeatY: 700, counterTopY: 620, counterX: [985, 1590], noteBoard: { x: 1650, y: 205, w: 232, h: 580 }, sinkCabinet: { x: 1405, y: 652, w: 160, h: 146 } };
const marks = {
  door_L: { x: 440, y: FLOOR, s: 0.85, face: 'right' },
  couch_C: { x: 730, y: FLOOR, s: 0.85, face: 'right' },   // feet on the floor in front of the seat (seat top: EXTRAS.couchSeatY)
  counter_L: { x: 970, y: FLOOR, s: 0.85, face: 'right' },
  counter_R: { x: 1290, y: FLOOR, s: 0.85, face: 'left' },
  sink_R: { x: 1270, y: FLOOR, s: 0.85, face: 'right' },   // left of the open cabinet, floor free on her left for a second kneeler
  fridge_R: { x: 1500, y: FLOOR, s: 0.85, face: 'right' }, // note area stays visible to her right
  // stairwell variant only (tagged so tools can filter): tall art, see STAIRS
  stairs_mid: { x: 890, y: 610, s: 0.62, face: 'left', variant: 'stairwell' },    // half-landing, 300 px of flat floor
  landing_top: { x: 1610, y: 310, s: 0.62, face: 'left', variant: 'stairwell' },  // by the top newel; feet at y 850 once the camera has tilted up STAIRS.tilt
};
// 30 note slots on the fridge doors; filled in a fixed hashed order
const NOTE_SLOTS = (() => {
  const rows = [228, 290, 392, 458, 524, 590], a = [];
  rows.forEach((y, r) => { for (let c = 0; c < 5; c++) { const i = r * 5 + c; a.push({ x: 1674 + c * 46 + (hash(i) - 0.5) * 12, y: y + (hash(i + 40) - 0.5) * 14, rot: (hash(i + 80) - 0.5) * 0.34, col: Math.floor(hash(i + 120) * 4), key: hash(i + 7) + (r < 2 ? 0.35 : 0) }); } });
  return a.sort((p, q) => p.key - q.key);
})();
const NOTE_COLS = ['#f6d860', '#f4a9a0', '#a9d9b4', '#f7bd7c'];

function drawBg(ctx, n, f) {
  const g = ctx.createLinearGradient(0, 180, 0, 540);
  g.addColorStop(0, mix('#e98f6a', '#252a52', n)); g.addColorStop(1, mix('#fbdca4', '#5a5682', n));
  ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.fillStyle = mix('#fff1c4', '#f4efe0', n); disc(ctx, 800 - 20 * n, 430 - 150 * n, 30 - 6 * n);
  // skyline with a few lit windows
  [[470, 400, 90], [560, 440, 70], [630, 370, 80], [710, 455, 90], [800, 410, 60], [860, 380, 90], [950, 440, 110]].forEach(([x, y, w], i) => {
    ctx.fillStyle = mix(i % 2 ? '#c98f78' : '#b87f70', i % 2 ? '#3d3c62' : '#34335a', n); ctx.fillRect(x, y, w, 400);
    for (let j = 0; j < 6; j++) { if (hash(i * 9 + j) < 0.45) continue; const tw = 0.75 + 0.25 * Math.sin(f * 0.03 + i * 3 + j * 1.7); ctx.fillStyle = `rgba(255,224,140,${(0.35 + 0.6 * n) * tw})`; ctx.fillRect(x + 12 + (j % 3) * 22, y + 16 + Math.floor(j / 3) * 34, 11, 16); }
  });
}

function drawMid(ctx, n, f, state) {
  const N = '#47456e', c = (h, a = 0.44) => mix(h, N, a * n), lampOn = state.lamp !== false;
  // wall with the window opening cut out
  const wg = ctx.createLinearGradient(0, Y0, 0, WALL); wg.addColorStop(0, c('#e6bf93')); wg.addColorStop(1, c('#f2d9b4'));
  ctx.fillStyle = wg; ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, WALL - Y0); ctx.rect(590, 225, 290, 265); ctx.fill('evenodd');
  ctx.fillStyle = c('#eccfa6'); for (let x = X0 + 40; x < X1; x += 190) ctx.fillRect(x, Y0, 3, WALL - Y0); // faint wallpaper stripes
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(590, 225, 290, 265);
  // window frame, sill, curtains
  ctx.fillStyle = c('#fbf1dc'); ctx.fillRect(578, 213, 314, 14); ctx.fillRect(578, 488, 314, 14); ctx.fillRect(578, 213, 14, 289); ctx.fillRect(878, 213, 14, 289); ctx.fillRect(730, 225, 10, 265); ctx.fillRect(590, 350, 290, 9);
  ctx.fillStyle = c('#f1e0c0'); ctx.fillRect(562, 500, 346, 16);
  ctx.fillStyle = c('#8a5a3c'); ctx.fillRect(536, 192, 398, 8);
  ctx.fillStyle = c('#c8643c'); poly(ctx, [[546, 198], [612, 198], [600, 380], [606, 520], [548, 520]]); poly(ctx, [[924, 198], [858, 198], [870, 380], [864, 520], [922, 520]]);
  ctx.fillStyle = c('#b05332'); ctx.fillRect(562, 198, 8, 322); ctx.fillRect(586, 198, 6, 322); ctx.fillRect(900, 198, 8, 322); ctx.fillRect(878, 198, 6, 322);
  // small plant on the sill
  ctx.fillStyle = c('#c98a5a'); poly(ctx, [[800, 472], [840, 472], [834, 500], [806, 500]]); ctx.fillStyle = c('#7f9d47'); disc(ctx, 808, 458, 14, 20, -0.5); disc(ctx, 832, 456, 14, 22, 0.5); disc(ctx, 820, 448, 11, 24);
  // framed pictures and clock (high on the wall, above head height)
  ctx.fillStyle = c('#8a5a3c'); rr(ctx, 432, 150, 96, 76, 6); ctx.fillStyle = c('#f6ecd8'); ctx.fillRect(440, 158, 80, 60); ctx.fillStyle = c('#e9a23b'); disc(ctx, 500, 178, 10); ctx.fillStyle = c('#8fa37a'); poly(ctx, [[440, 218], [470, 186], [496, 206], [520, 196], [520, 218]]);
  ctx.fillStyle = c('#8a5a3c'); disc(ctx, 985, 190, 44); ctx.fillStyle = c('#fbf1dc'); disc(ctx, 985, 190, 37);
  { const sec = Math.floor(f / 30), fr = (f % 30) / 30, tick = sec + (fr < 0.2 ? 1 - Math.pow(1 - fr / 0.2, 3) - 1 : 0), a = tick * (Math.PI / 30), m = 0.9 + f / 54000, h = -1.0;
    ctx.strokeStyle = '#3a2a22'; ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(985, 190); ctx.lineTo(985 + Math.sin(h) * 18, 190 - Math.cos(h) * 18); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(985, 190); ctx.lineTo(985 + Math.sin(m) * 27, 190 - Math.cos(m) * 27); ctx.stroke();
    ctx.strokeStyle = '#c8643c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(985, 190); ctx.lineTo(985 + Math.sin(a) * 30, 190 - Math.cos(a) * 30); ctx.stroke(); ctx.fillStyle = '#3a2a22'; disc(ctx, 985, 190, 4); }
  // floor: warm boards, seams kept off the feet line (y 850)
  const fg = ctx.createLinearGradient(0, WALL, 0, Y1); fg.addColorStop(0, c('#c79464', 0.4)); fg.addColorStop(1, c('#b07e52', 0.4));
  ctx.fillStyle = fg; ctx.fillRect(X0, WALL, X1 - X0, Y1 - WALL);
  ctx.fillStyle = c('#a8764c', 0.4); [[884, 3], [938, 4], [1012, 5], [1104, 6]].forEach(([y, h], r) => { ctx.fillRect(X0, y, X1 - X0, h); for (let x = X0 + (r % 2) * 210; x < X1; x += 420) ctx.fillRect(x + hash(r * 31 + x) * 80, y, h, (r < 3 ? [54, 74, 92][r] : 90)); });
  ctx.fillStyle = c('#fbf1dc'); ctx.fillRect(X0, WALL - 22, X1 - X0, 22); ctx.fillStyle = 'rgba(60,30,20,0.14)'; ctx.fillRect(X0, WALL, X1 - X0, 6);
  // door with coat hook
  ctx.fillStyle = c('#fbf1dc'); ctx.fillRect(84, 104, 312, WALL - 104);
  ctx.fillStyle = c('#a9683f'); ctx.fillRect(100, 120, 280, WALL - 120);
  ctx.fillStyle = c('#b97a4c'); rr(ctx, 124, 146, 232, 250, 8); rr(ctx, 124, 424, 232, 340, 8);
  ctx.fillStyle = c('#a9683f'); rr(ctx, 136, 158, 208, 226, 6); rr(ctx, 136, 436, 208, 316, 6);
  ctx.fillStyle = c('#e2b04a'); disc(ctx, 350, 500, 13); ctx.fillStyle = c('#b98a34'); disc(ctx, 350, 503, 6);
  ctx.fillStyle = c('#e2b04a'); rr(ctx, 196, 196, 58, 14, 7); ctx.fillStyle = c('#b98a34'); disc(ctx, 225, 212, 7);
  ctx.fillStyle = c('#6f7a40'); poly(ctx, [[225, 214], [262, 236], [274, 420], [262, 470], [190, 470], [178, 420], [188, 236]]);
  ctx.fillStyle = c('#7f8c4a'); poly(ctx, [[225, 214], [246, 228], [232, 470], [218, 470], [204, 228]]);
  ctx.fillStyle = c('#c8643c'); poly(ctx, [[204, 226], [246, 226], [252, 250], [240, 330], [222, 330], [226, 252], [200, 248]]);
  ctx.fillStyle = 'rgba(60,30,20,0.12)'; ctx.fillRect(380, 120, 8, WALL - 120);
  // couch (against the wall, under the window)
  ctx.fillStyle = 'rgba(60,30,20,0.16)'; disc(ctx, 730, 818, 240, 12);
  ctx.fillStyle = c('#4a3b36'); ctx.fillRect(540, 800, 16, 20); ctx.fillRect(904, 800, 16, 20);
  ctx.fillStyle = c('#5f7888'); rr(ctx, 536, 584, 388, 190, 34);
  ctx.fillStyle = c('#6e8796'); rr(ctx, 512, 640, 66, 168, 26); rr(ctx, 882, 640, 66, 168, 26);
  ctx.fillStyle = c('#7b95a3'); rr(ctx, 566, 696, 328, 60, 16); ctx.fillStyle = c('#6e8796'); rr(ctx, 560, 744, 340, 64, 12);
  ctx.fillStyle = c('#5f7888'); ctx.fillRect(726, 700, 5, 50);
  ctx.fillStyle = c('#e0a84a'); rr(ctx, 590, 622, 92, 84, 20); ctx.fillStyle = c('#f1e2c4'); rr(ctx, 794, 630, 84, 76, 20); ctx.fillStyle = c('#c8643c'); rr(ctx, 812, 660, 48, 10, 5);
  // kitchen: shelf, backsplash, counter, sink, open cabinet
  ctx.fillStyle = c('#f6ead2'); ctx.fillRect(985, 500, 605, 124); ctx.fillStyle = c('#ead9bb'); for (let x = 1030; x < 1590; x += 55) ctx.fillRect(x, 500, 3, 124); ctx.fillRect(985, 560, 605, 3);
  ctx.fillStyle = c('#8a5a3c'); ctx.fillRect(1270, 300, 290, 13); ctx.fillStyle = c('#6f4830'); poly(ctx, [[1290, 313], [1304, 313], [1290, 340]]); poly(ctx, [[1516, 313], [1530, 313], [1530, 340]]);
  [[1292, 52, 70, '#e0a84a'], [1352, 44, 56, '#c8643c'], [1404, 42, 80, '#8fa37a'], [1452, 34, 46, '#6e8796']].forEach(([x, w, h, col]) => { ctx.fillStyle = c(col); rr(ctx, x, 300 - h, w, h, 8); ctx.fillStyle = c('#8a5a3c'); ctx.fillRect(x + 4, 300 - h - 6, w - 8, 8); });
  ctx.fillStyle = c('#c98a5a'); poly(ctx, [[1490, 262], [1540, 262], [1532, 300], [1498, 300]]); ctx.fillStyle = c('#7f9d47'); disc(ctx, 1498, 244, 15, 26, -0.6); disc(ctx, 1532, 242, 15, 28, 0.6); disc(ctx, 1515, 232, 12, 30);
  
  ctx.fillStyle = 'rgba(60,30,20,0.16)'; ctx.fillRect(985, 806, 920, 10);
  ctx.fillStyle = c('#4a3b36'); ctx.fillRect(995, 790, 585, 18);
  ctx.fillStyle = c('#8fa37a'); ctx.fillRect(985, 640, 605, 152);
  ctx.fillStyle = c('#9db088'); [[1000, 190], [1202, 190]].forEach(([x, w]) => { rr(ctx, x, 656, w, 40, 6); rr(ctx, x, 706, w, 76, 6); });
  ctx.fillStyle = c('#e2b04a'); [[1095, 676], [1297, 676], [1095, 716], [1297, 716]].forEach(([x, y]) => rr(ctx, x - 20, y - 4, 40, 8, 4));
  // cabinet under the sink
  const cab = EXTRAS.sinkCabinet;
  if (state.cabinet === false) { ctx.fillStyle = c('#9db088'); rr(ctx, cab.x, cab.y, 76, cab.h - 6, 6); rr(ctx, cab.x + 84, cab.y, 76, cab.h - 6, 6); ctx.fillStyle = c('#e2b04a'); disc(ctx, cab.x + 66, cab.y + 70, 6); disc(ctx, cab.x + 94, cab.y + 70, 6); }
  else {
    ctx.fillStyle = c('#4a3b36', 0.3); ctx.fillRect(cab.x, cab.y, cab.w, cab.h - 6); ctx.fillStyle = c('#5e4b44', 0.3); ctx.fillRect(cab.x, cab.y + cab.h - 26, cab.w, 20);
    ctx.strokeStyle = c('#b9bcc0', 0.3); ctx.lineWidth = 12; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(cab.x + 80, cab.y); ctx.lineTo(cab.x + 80, cab.y + 52); ctx.arc(cab.x + 100, cab.y + 52, 20, Math.PI, 0, true); ctx.lineTo(cab.x + 120, cab.y + 30); ctx.lineTo(cab.x + 160, cab.y + 30); ctx.stroke();
    ctx.fillStyle = c('#8d9196', 0.3); ctx.fillRect(cab.x + 71, cab.y + 18, 18, 9); ctx.fillStyle = c('#6e8796'); rr(ctx, cab.x + 14, cab.y + 82, 34, 40, 6); ctx.fillStyle = c('#e0a84a'); rr(ctx, cab.x + 20, cab.y + 72, 22, 12, 4);
    ctx.fillStyle = c('#9db088'); poly(ctx, [[cab.x, cab.y], [cab.x - 46, cab.y + 10], [cab.x - 46, cab.y + cab.h + 12], [cab.x, cab.y + cab.h - 6]]); poly(ctx, [[cab.x + cab.w, cab.y], [cab.x + cab.w + 24, cab.y + 8], [cab.x + cab.w + 24, cab.y + cab.h + 8], [cab.x + cab.w, cab.y + cab.h - 6]]);
    ctx.fillStyle = c('#7f936b'); poly(ctx, [[cab.x - 46, cab.y + 10], [cab.x - 52, cab.y + 10], [cab.x - 52, cab.y + cab.h + 12], [cab.x - 46, cab.y + cab.h + 12]]);
  }
  ctx.fillStyle = c('#fbf1dc'); rr(ctx, 975, 618, 625, 24, 6); ctx.fillStyle = c('#e6d6b8'); ctx.fillRect(979, 636, 617, 6);
  ctx.fillStyle = c('#c9ccd0'); rr(ctx, 1410, 614, 150, 12, 5);
  ctx.strokeStyle = c('#b9bcc0'); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1530, 616); ctx.lineTo(1530, 560); ctx.arc(1508, 560, 22, 0, Math.PI, true); ctx.lineTo(1486, 574); ctx.stroke();
  ctx.fillStyle = c('#c98a5a'); rr(ctx, 1336, 566, 44, 54, 8); ctx.strokeStyle = c('#8a5a3c'); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1348, 570); ctx.lineTo(1340, 520); ctx.moveTo(1360, 570); ctx.lineTo(1362, 512); ctx.moveTo(1370, 570); ctx.lineTo(1382, 524); ctx.stroke();
  // fridge with sticky notes
  ctx.fillStyle = c('#d9cfbd'); rr(ctx, 1612, 186, 300, 622, 18); ctx.fillStyle = c('#f6f0e3'); rr(ctx, 1622, 190, 280, 150, 14); rr(ctx, 1622, 348, 280, 448, 14);
  ctx.fillStyle = c('#b9bcc0'); rr(ctx, 1634, 222, 9, 90, 4); rr(ctx, 1634, 372, 9, 170, 4);
  ctx.fillStyle = c('#4a3b36'); ctx.fillRect(1626, 806, 30, 10); ctx.fillRect(1868, 806, 30, 10);
  const count = Math.max(0, Math.min(NOTE_SLOTS.length, Math.round(state.notes ?? 0)));
  for (let i = 0; i < count; i++) {
    const s = NOTE_SLOTS[i]; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
    ctx.fillStyle = 'rgba(60,30,20,0.14)'; ctx.fillRect(-19, -17, 42, 42); ctx.fillStyle = c(NOTE_COLS[s.col], 0.3); ctx.fillRect(-21, -21, 42, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-21, -21, 42, 8); ctx.fillStyle = 'rgba(58,42,34,0.7)';
    for (let l = 0; l < 3; l++) ctx.fillRect(-14, -7 + l * 9, 14 + hash(i * 3 + l) * 14, 3);
    ctx.restore();
  }
  // pendant lamp over the counter
  ctx.fillStyle = c('#4a3b36'); ctx.fillRect(1168, Y0, 4, 160 - Y0); ctx.fillStyle = c('#e0a84a', lampOn ? 0 : 0.44); poly(ctx, [[1142, 150], [1198, 150], [1232, 208], [1108, 208]]);
  ctx.fillStyle = lampOn ? '#fff3c8' : c('#cfc6b4'); disc(ctx, 1170, 210, 26, 9);
  if (n > 0) { // night: the room falls off away from the lamp, values stay mid-light so the black limbs still read
    const v = ctx.createRadialGradient(1170, 420, 260, 1170, 420, 1500); v.addColorStop(0, 'rgba(34,32,70,0)'); v.addColorStop(1, `rgba(34,32,70,${0.3 * n})`); ctx.fillStyle = v; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  }
  if (lampOn) {
    const a = (0.2 + 0.16 * n) * (1 + 0.025 * Math.sin(f * 0.05)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(1170, 225, 10, 1170, 300, 620); gl.addColorStop(0, `rgba(255,214,140,${a})`); gl.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    ctx.restore();
  }
  if (n < 1) { // evening: low sun through the window lays a soft patch on the floor (off the feet line)
    ctx.fillStyle = `rgba(255,214,150,${0.2 * (1 - n)})`; poly(ctx, [[520, 930], [800, 930], [700, 1060], [380, 1060]]);
  }
}

function drawFg(ctx, n, f) {
  // out-of-focus plant in the bottom-right corner (past the fridge)
  const N = '#47456e', c = (h) => mix(h, N, 0.5 * n);
  ctx.fillStyle = c('#b56a45'); poly(ctx, [[1940, 960], [2112, 960], [2112, Y1], [1960, Y1]]);
  [[1950, 900, -0.9, 150], [2000, 850, -0.4, 190], [2060, 830, 0.1, 210], [2100, 880, 0.5, 160], [1930, 960, -1.2, 110]].forEach(([x, y, r, len], i) => {
    ctx.fillStyle = c(i % 2 ? '#5f8240' : '#7f9f49'); ctx.save(); ctx.translate(2040, 970); ctx.rotate(r + Math.sin(f * 0.02 + i) * 0.012); disc(ctx, 0, -len * 0.55, len * 0.2, len * 0.55); ctx.restore();
  });
  // soft warm vignette
  const v = ctx.createRadialGradient(960, 500, 700, 960, 500, 1500); v.addColorStop(0, 'rgba(60,30,30,0)'); v.addColorStop(1, `rgba(${n > 0.5 ? '24,22,56' : '70,34,24'},${0.26 + 0.1 * n})`);
  ctx.fillStyle = v; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
}

// ---- stairwell variant (c4_s08): the building's stairs in side view, drawn 1.5x frame height for a tilt up.
// Tall-art convention: frame space is unchanged at tilt 0 (y 0..1080); the art continues upward to y = -STAIRS.tilt (plus overscan, artTop).
// The camera tilts by translating the layers down by 0..STAIRS.tilt px. Stairs rise left to right: ground floor (y 850) -> half-landing (y 610) -> top landing (y 310).
// Figures are s 0.62 (about 402 px); risers 24-25 px (half a leg), handrail 150 px above the treads (hip height, behind the cast).
const FL1 = { x0: 300, y0: 850, run: 44, rise: 24, n: 10 }, FL2 = { x0: 1040, y0: 610, run: 40, rise: 25, n: 12 }, ST_TOP = -702;
export const STAIRS = {
  tilt: 540, artTop: ST_TOP, floorY: 850, midY: 610, topY: 310, flights: [FL1, FL2], path: [[300, 850], [740, 610], [1040, 610], [1520, 310]],
  yAt(x) { for (const fl of [FL2, FL1]) if (x >= fl.x0) return fl.y0 - fl.rise * Math.min(fl.n, Math.floor((x - fl.x0) / fl.run) + 1); return 850; }, // feet y at x (stepped)
};
function drawStairBg(ctx, f) {
  ctx.fillStyle = '#fbdca4'; ctx.fillRect(X0, ST_TOP, X1 - X0, Y1 - ST_TOP);
  ctx.save(); ctx.translate(-170, -640); drawBg(ctx, 0, f); ctx.restore(); // the same evening skyline, seen through the stair window
}
function drawStairMid(ctx, f) {
  const WIN = [400, -400, 300, 290];
  const wg = ctx.createLinearGradient(0, ST_TOP, 0, WALL); wg.addColorStop(0, '#e2b98c'); wg.addColorStop(1, '#f2d9b4');
  ctx.fillStyle = wg; ctx.beginPath(); ctx.rect(X0, ST_TOP, X1 - X0, WALL - ST_TOP); ctx.rect(...WIN); ctx.fill('evenodd');
  ctx.fillStyle = '#eccfa6'; for (let x = X0 + 40; x < X1; x += 190) ctx.fillRect(x, ST_TOP, 3, WALL - ST_TOP);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(...WIN);
  ctx.fillStyle = '#fbf1dc'; ctx.fillRect(388, -412, 324, 14); ctx.fillRect(388, -112, 324, 14); ctx.fillRect(388, -412, 14, 314); ctx.fillRect(698, -412, 14, 314); ctx.fillRect(545, -400, 10, 290); ctx.fillRect(400, -262, 300, 9);
  ctx.fillStyle = '#f1e0c0'; ctx.fillRect(372, -100, 356, 16);
  ctx.fillStyle = 'rgba(255,224,170,0.16)'; poly(ctx, [[712, -398], [712, -112], [1180, 250], [1180, -40]]); // evening light from the window across the wall
  // ground floor: boards, skirting, mailboxes and a door mat under the top landing
  const fg = ctx.createLinearGradient(0, WALL, 0, Y1); fg.addColorStop(0, '#c79464'); fg.addColorStop(1, '#b07e52'); ctx.fillStyle = fg; ctx.fillRect(X0, WALL, X1 - X0, Y1 - WALL);
  ctx.fillStyle = '#a8764c'; [[884, 3], [938, 4], [1012, 5], [1104, 6]].forEach(([y, h], r) => { ctx.fillRect(X0, y, X1 - X0, h); for (let x = X0 + (r % 2) * 210; x < X1; x += 420) ctx.fillRect(x + hash(r * 31 + x) * 80, y, h, (r < 3 ? [54, 74, 92][r] : 90)); });
  ctx.fillStyle = '#fbf1dc'; ctx.fillRect(X0, WALL - 22, X1 - X0, 22); ctx.fillStyle = 'rgba(60,30,20,0.14)'; ctx.fillRect(X0, WALL, X1 - X0, 6);
  ctx.fillStyle = '#8a5a3c'; rr(ctx, 1630, 452, 300, 120, 8); [0, 1, 2, 3].forEach((i) => { ctx.fillStyle = i % 2 ? '#6e8796' : '#7b95a3'; rr(ctx, 1642 + i * 70, 464, 62, 96, 5); ctx.fillStyle = '#4a3b36'; ctx.fillRect(1654 + i * 70, 482, 38, 5); ctx.fillStyle = '#e2b04a'; disc(ctx, 1673 + i * 70, 532, 5); });
  ctx.fillStyle = 'rgba(60,30,20,0.10)'; ctx.fillRect(1520, 344, X1 - 1520, 14);
  // top landing: skirting and Maya's front door
  ctx.fillStyle = '#fbf1dc'; ctx.fillRect(1520, 284, X1 - 1520, 22);
  ctx.save(); ctx.translate(-90, 0); ctx.fillStyle = '#fbf1dc'; ctx.fillRect(1764, -196, 292, 502); ctx.fillStyle = '#a9683f'; ctx.fillRect(1780, -180, 260, 486);
  ctx.fillStyle = '#b97a4c'; rr(ctx, 1802, -158, 216, 190, 8); rr(ctx, 1802, 54, 216, 228, 8); ctx.fillStyle = '#a9683f'; rr(ctx, 1814, -146, 192, 166, 6); rr(ctx, 1814, 66, 192, 204, 6);
  ctx.fillStyle = '#e2b04a'; disc(ctx, 1806, 44, 12); ctx.fillStyle = '#b98a34'; disc(ctx, 1806, 47, 5); ctx.fillStyle = '#e2b04a'; rr(ctx, 1886, -128, 48, 30, 6); ctx.restore();
  // handrail and balusters (behind the cast)
  const steps = []; [FL1, FL2].forEach((fl) => { for (let i = 0; i < fl.n; i++) steps.push([fl.x0 + i * fl.run, fl.y0 - (i + 1) * fl.rise, fl.run]); });
  ctx.fillStyle = '#b97a4c'; steps.forEach(([x, y, run]) => ctx.fillRect(x + run / 2 - 3, y - 150, 6, 150)); for (let x = 790; x < 1040; x += 50) ctx.fillRect(x - 3, 460, 6, 150);
  ctx.strokeStyle = '#8a5a3c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(306, 690); ctx.lineTo(740, 454); ctx.lineTo(1040, 454); ctx.lineTo(1520, 154); ctx.stroke();
  ctx.fillStyle = '#8a5a3c'; [[306, 850], [740, 610], [1040, 610], [1520, 310]].forEach(([x, y]) => { rr(ctx, x - 8, y - 172, 16, 172, 4); disc(ctx, x, y - 176, 12); });
  // the stair itself: one stepped mass, cream treads, a cupboard under the half-landing
  ctx.fillStyle = '#d2a678'; ctx.beginPath(); ctx.moveTo(FL1.x0, 858); ctx.lineTo(FL1.x0, 850);
  steps.forEach(([x, y, run]) => { ctx.lineTo(x, y); ctx.lineTo(x + run, y); }); ctx.lineTo(X1, 310); ctx.lineTo(X1, 344); ctx.lineTo(1520, 344); ctx.lineTo(1520, 858); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c4976a'; ctx.fillRect(1496, 344, 24, 514); ctx.fillRect(300, 846, 1220, 12);
  ctx.fillStyle = 'rgba(60,30,20,0.10)'; steps.forEach(([x, y, run], i) => ctx.fillRect(x, y + 5, 5, (i < FL1.n ? FL1.rise : FL2.rise)));
  ctx.fillStyle = '#fbf1dc'; steps.forEach(([x, y, run]) => rr(ctx, x - 5, y - 5, run + 5, 10, 3)); rr(ctx, 735, 605, 310, 10, 3); rr(ctx, 1515, 305, X1 - 1515, 10, 3);
  ctx.fillStyle = '#dcb488'; rr(ctx, 800, 650, 180, 188, 8); ctx.fillStyle = '#d2a678'; rr(ctx, 812, 662, 156, 164, 6); ctx.fillStyle = '#e2b04a'; disc(ctx, 956, 744, 7);
  ctx.fillStyle = '#dcb488'; poly(ctx, [[1090, 640], [1440, 420], [1440, 826], [1090, 826]]); ctx.fillStyle = '#d2a678'; poly(ctx, [[1102, 652], [1428, 446], [1428, 814], [1102, 814]]);
  // potted plant on the ground floor (sways a little), mat at the foot of the stairs
  ctx.fillStyle = 'rgba(60,30,20,0.16)'; disc(ctx, 1990, 812, 70, 9); ctx.fillStyle = '#c98a5a'; poly(ctx, [[1946, 730], [2034, 730], [2022, 810], [1958, 810]]);
  [[-0.7, 150], [-0.25, 190], [0.2, 180], [0.65, 140]].forEach(([r, len], i) => { ctx.fillStyle = i % 2 ? '#5f8240' : '#7f9f49'; ctx.save(); ctx.translate(1990, 736); ctx.rotate(r + Math.sin(f * 0.02 + i) * 0.014); disc(ctx, 0, -len * 0.55, len * 0.2, len * 0.55); ctx.restore(); });
  // pendant lamp over the top landing, low sun patch on the floor
  ctx.fillStyle = '#4a3b36'; ctx.fillRect(1658, ST_TOP, 4, 290); ctx.fillStyle = '#e0a84a'; poly(ctx, [[1632, -420], [1688, -420], [1722, -362], [1598, -362]]); ctx.fillStyle = '#fff3c8'; disc(ctx, 1660, -360, 26, 9);
  const a = 0.22 * (1 + 0.025 * Math.sin(f * 0.05)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(1660, -345, 10, 1660, -270, 620); gl.addColorStop(0, `rgba(255,214,140,${a})`); gl.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = gl; ctx.fillRect(X0, ST_TOP, X1 - X0, Y1 - ST_TOP); ctx.restore();
  ctx.fillStyle = 'rgba(255,214,150,0.2)'; poly(ctx, [[-60, 930], [230, 930], [150, 1060], [-192, 1060]]);
}
function drawStairFg(ctx, f) {
  [[0.9, 150], [0.4, 190], [-0.1, 210], [-0.5, 160], [1.2, 110]].forEach(([r, len], i) => { ctx.fillStyle = i % 2 ? '#5f8240' : '#7f9f49'; ctx.save(); ctx.translate(-120, 1010); ctx.rotate(r + Math.sin(f * 0.02 + i) * 0.012); disc(ctx, 0, -len * 0.55, len * 0.2, len * 0.55); ctx.restore(); });
  ctx.fillStyle = '#b56a45'; poly(ctx, [[-192, 1000], [-20, 1000], [-40, Y1], [-192, Y1]]);
  const v = ctx.createRadialGradient(960, 240, 780, 960, 240, 1700); v.addColorStop(0, 'rgba(60,30,30,0)'); v.addColorStop(1, 'rgba(70,34,24,0.28)');
  ctx.fillStyle = v; ctx.fillRect(X0, ST_TOP, X1 - X0, Y1 - ST_TOP);
}

export default {
  name: 'apartment', variants: ['evening', 'night', 'stairwell'], marks,
  draw(ctx, layer, { variant = 'evening', f = 0, state } = {}) {
    if (variant === 'stairwell') { ctx.save(); if (layer === 'bg') drawStairBg(ctx, f); else if (layer === 'mid') drawStairMid(ctx, f); else if (layer === 'fg') drawStairFg(ctx, f); ctx.restore(); return; }
    const st = state ?? {}, n = st.night != null ? clamp(st.night) : variant === 'night' ? 1 : 0;
    ctx.save();
    if (layer === 'bg') drawBg(ctx, n, f); else if (layer === 'mid') drawMid(ctx, n, f, st); else if (layer === 'fg') drawFg(ctx, n, f);
    ctx.restore();
  },
};
