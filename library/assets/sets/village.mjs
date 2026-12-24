// Set: village (docs/longform.md §6). Flat-vector vineyard courtyard, outline-free, matched to eden.mjs / apartment.mjs.
// Interface: default { name, variants, marks, draw(ctx, layer, { variant, f, t, state }) }. Stateless: every pixel is a closed form of f.
// Variants: vineyard_day (vine rows, stone wall, long bare table), feast (same place at evening: cloth, hanging lamps, stone jars, two chairs at the head seat).
// state: { evening: 0..1 (overrides the variant light), cloth: 0..1 (cloth unrolled from the left end; default = evening), lamps: 0..1 (lamp glow; default = evening),
//          jars: 0..6 stone jars at the left end (default 6 at the feast, 0 by day), chairs: bool (default: feast only), grapes: 0..1 (1 = ripe clusters, 0 = spring blossom; default 1),
//          card: x of a blank place card on the table (default none) }
// Layers: bg = sky, sun, hills, hill village. mid = wall, vine rows, ground, lamp poles, jars, chairs, table (everything a figure touches). fg = vine leaves in the top corners, vignette.
// Depth: vine line y 716 (s 0.6, figure 389 px; vines 0.65x of that), table line y 850 (s 0.85, figure 551 px; table top 0.23x, a low feast table that leaves a seated torso visible).
// Seating: table marks are the feet of a figure BEHIND the table. To seat one, lower it by mark.sit px, draw it after 'mid', then call tableFront(ctx, opts) so the table covers its legs.
const X0 = -192, X1 = 2112, Y0 = -108, Y1 = 1188, WALLT = 552, WALLB = 648, VINE = 706, FLOOR = 850, TOPF = 725, TOPN = 757, TX0 = 300, TX1 = 1830, DUSK = '#5b4670';
const clamp = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const disc = (ctx, x, y, rx, ry = rx, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };

export const EXTRAS = { tableX: [TX0, TX1], tableTopY: TOPF, tableItemsY: 741, seatY: 786, sit: 34, chairs: [1450, 1700], jars: [70, 160, 246], vineTopY: 450, lampY: 250 };
const seat = { y: FLOOR, s: 0.85, seatY: EXTRAS.seatY, sit: EXTRAS.sit };
const marks = {
  vine_L: { x: 300, y: 716, s: 0.6, face: 'right' },   // in front of the left vine row (clusters and buds at hand height, y 520..600)
  vine_R: { x: 1620, y: 716, s: 0.6, face: 'left' },
  table_C: { x: 860, ...seat, face: 'right' },          // behind the table; seatY = bench top, sit = px to lower a standing figure
  table_L: { x: 560, ...seat, face: 'right' },
  table_R: { x: 1160, ...seat, face: 'left' },
  head_seat: { x: 1575, ...seat, face: 'left', chairs: EXTRAS.chairs }, // midpoint of the two chairs at the right end
  crowd_bg: { x: 960, y: 716, s: 0.6, face: 'right' },  // open ground between the vine rows, in front of the wall
};

function hills(ctx, base, amp, freq, ph, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X0, Y1);
  for (let x = X0; x <= X1 + 48; x += 48) ctx.lineTo(x, base - amp * (0.6 * Math.sin(x * freq + ph) + 0.4 * Math.sin(x * freq * 2.3 + ph * 1.7)));
  ctx.lineTo(X1 + 48, Y1); ctx.closePath(); ctx.fill();
}
function drawBg(ctx, k, f) {
  const g = ctx.createLinearGradient(0, Y0, 0, 600);
  g.addColorStop(0, mix('#a9dcd8', '#4f4577', k)); g.addColorStop(0.6, mix('#dcebd2', '#c9788a', k)); g.addColorStop(1, mix('#f8edcf', '#f6b46e', k));
  ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const sx = 1240 - 160 * k, sy = 190 + 250 * k, sr = 60 + 24 * k, pulse = 1 + 0.015 * Math.sin(f * 0.04), gl = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 5.2 * pulse);
  gl.addColorStop(0, mix('#fff6d8', '#ffd08a', k).replace('rgb', 'rgba').replace(')', ',0.75)')); gl.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.fillStyle = mix('#fffbea', '#ffe2a0', k); disc(ctx, sx, sy, sr);
  ctx.fillStyle = mix('#fffaf0', '#f3b9a0', k); ctx.globalAlpha = 0.85;
  [[420, 170, 0.9], [1650, 240, 0.8], [880, 300, 0.55], [-60, 330, 0.7]].forEach(([x, y, s], i) => { const cx = x + Math.sin(f * 0.0035 + i * 2.1) * 26; disc(ctx, cx, y, 120 * s, 30 * s); disc(ctx, cx - 50 * s, y - 20 * s, 54 * s, 34 * s); disc(ctx, cx + 30 * s, y - 30 * s, 70 * s, 44 * s); disc(ctx, cx + 95 * s, y - 10 * s, 44 * s, 26 * s); });
  ctx.globalAlpha = 1;
  hills(ctx, 440, 50, 0.0019, 0.2, mix('#c9dbb2', '#9a7a9c', k)); hills(ctx, 500, 36, 0.003, 2.6, mix('#b4cd94', '#7d6a8e', k));
  // terraced vine stripes on the middle hill, a small hill village, cypress
  ctx.fillStyle = mix('#a2bf80', '#70648a', k); for (let i = 0; i < 26; i++) { const x = X0 + 30 + i * 90 + hash(i + 3) * 40, y = 500 - 36 * (0.6 * Math.sin(x * 0.003 + 2.6) + 0.4 * Math.sin(x * 0.0069 + 4.42)); if (x > 560 && x < 980) continue; disc(ctx, x, y + 22, 44, 5); disc(ctx, x + 20, y + 44, 52, 5); }
  [[600, 474, 70, 60], [668, 462, 56, 76], [730, 478, 84, 56], [820, 470, 60, 70], [886, 486, 70, 50], [700, 440, 50, 50]].forEach(([x, y, w, h], i) => {
    ctx.fillStyle = mix(i % 2 ? '#f4e4c2' : '#ecd5a8', '#8a6f8e', k * 0.7); ctx.fillRect(x, y, w, h + 60); ctx.fillStyle = mix('#d8c094', '#75608a', k * 0.7); ctx.fillRect(x + w * 0.66, y, w * 0.34, h + 60);
    ctx.fillStyle = mix('#c8643c', '#8a5a6e', k * 0.6); poly(ctx, [[x - 6, y], [x + w + 6, y], [x + w - 8, y - 16], [x + 8, y - 16]]);
    ctx.fillStyle = k > 0.5 ? `rgba(255,220,140,${0.8 + 0.2 * Math.sin(f * 0.04 + i * 2)})` : '#8a5a3c'; ctx.fillRect(x + 12, y + 14, 9, 14);
  });
  ctx.fillStyle = mix('#6f9058', '#4f5070', k); [[570, 530, 1], [972, 536, 0.9], [1004, 544, 0.7], [1380, 520, 0.8], [240, 520, 0.8]].forEach(([x, y, s]) => disc(ctx, x, y - 50 * s, 14 * s, 54 * s));
  hills(ctx, 560, 14, 0.0048, 4.1, mix('#9cbf74', '#6f6f7c', k));
}

function vineRow(ctx, xa, xb, f, c, grapes, seed) {
  const bark = c('#8a5a3c'), leaf = [c('#5f8240'), c('#7f9f49'), c('#a6bd5e')];
  ctx.fillStyle = 'rgba(40,50,20,0.14)'; ctx.fillRect(xa, VINE - 4, xb - xa, 12);
  for (let x = xa + 40; x < xb; x += 172) { // post, twisting trunk
    ctx.fillStyle = c('#a8744c'); ctx.fillRect(x - 7, 470, 14, VINE - 468);
    ctx.strokeStyle = bark; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 30, VINE + 2); ctx.bezierCurveTo(x + 44, 640, x - 6, 600, x + 22, 540); ctx.bezierCurveTo(x + 34, 510, x + 8, 500, x + 12, 482); ctx.stroke();
  }
  ctx.fillStyle = bark; ctx.fillRect(xa, 480, xb - xa, 7); ctx.fillRect(xa, 560, xb - xa, 5);
  for (let tone = 0; tone < 3; tone++) { // leaf masses along the top rail, lighter tones higher
    ctx.fillStyle = leaf[tone];
    for (let i = 0, x = xa - 10; x < xb + 20; x += 44, i++) { const h = hash(seed + i * 3 + tone * 17), ph = h * 6.283, r = 50 - tone * 9 + h * 14; disc(ctx, x + (h - 0.5) * 30 + Math.sin(f * 0.031 + ph) * 3 * (0.6 + tone * 0.4), 512 - tone * 24 + hash(seed + i + tone * 5) * 34 + Math.cos(f * 0.023 + ph) * 1.5, r, r * 0.82); }
  }
  for (let i = 0, x = xa + 60; x < xb - 30; x += 96, i++) { // hanging clusters or blossom
    const cx = x + hash(seed + i + 50) * 40, cy = 572 + hash(seed + i + 60) * 22, sw = Math.sin(f * 0.03 + i) * 1.5;
    if (grapes > 0) { ctx.globalAlpha = grapes; for (let r = 0; r < 4; r++) for (let j = 0; j <= 3 - r; j++) { ctx.fillStyle = c((r + j) % 2 ? '#6b4a8a' : '#84609e'); disc(ctx, cx + sw * r * 0.4 + (j - (3 - r) / 2) * 11, cy + r * 10, 7); } ctx.globalAlpha = 1; }
    if (grapes < 1) { ctx.globalAlpha = 1 - grapes; ctx.fillStyle = c('#fbf3dc', 0.15); for (let p = 0; p < 5; p++) disc(ctx, cx + Math.cos(p * 1.257) * 6, cy - 30 + Math.sin(p * 1.257) * 6, 4.5); ctx.fillStyle = c('#e9a23b'); disc(ctx, cx, cy - 30, 3); ctx.globalAlpha = 1; }
  }
}
const lampPts = (() => { const a = []; [[130, 1010], [1010, 1890]].forEach(([xa, xb]) => { for (let j = 1; j <= 4; j++) { const u = j / 5; a.push([xa + (xb - xa) * u, 150 + 300 * u * (1 - u)]); } }); return a; })();

function drawTable(ctx, k, f, st, front = false) {
  const c = (h, a = 0.3) => mix(h, DUSK, a * k), cl = clamp(st.cloth ?? k), L = clamp(st.lamps ?? k), IY = EXTRAS.tableItemsY;
  ctx.fillStyle = 'rgba(60,30,20,0.16)'; disc(ctx, (TX0 + TX1) / 2, 893, (TX1 - TX0) / 2 + 14, 12);
  const legs = [TX0 + 44, 800, 1300, TX1 - 70];
  ctx.fillStyle = c('#7a4e32'); legs.forEach((x) => ctx.fillRect(x + 12, TOPN, 18, 112));
  ctx.fillStyle = c('#8a5a3c'); legs.forEach((x) => ctx.fillRect(x, TOPN + 20, 26, 118));
  ctx.fillStyle = c('#a9683f'); ctx.fillRect(TX0 + 10, TOPN, TX1 - TX0 - 20, 30);
  ctx.fillStyle = c('#c98a5a'); poly(ctx, [[TX0 + 16, TOPF], [TX1 - 16, TOPF], [TX1, TOPN], [TX0, TOPN]]);
  ctx.fillStyle = c('#d79c6a'); poly(ctx, [[TX0 + 60, TOPF + 6], [TX1 - 300, TOPF + 6], [TX1 - 320, TOPF + 14], [TX0 + 50, TOPF + 14]]);
  ctx.fillStyle = c('#b97a4c'); ctx.fillRect(TX0, TOPN, TX1 - TX0, 9);
  if (cl > 0) { // cloth unrolls from the left: top sheet, scalloped drop, terracotta band
    const xa = TX0 - 8, xe = xa + (TX1 - TX0 + 16) * cl, n = Math.max(1, Math.round((xe - xa) / 64)), w = (xe - xa) / n;
    ctx.fillStyle = c('#fbf1dc', 0.16); poly(ctx, [[xa + 20, TOPF - 2], [xe - 20, TOPF - 2], [xe, TOPN], [xa, TOPN]]);
    ctx.fillStyle = c('#f4e6c8', 0.16); ctx.beginPath(); ctx.moveTo(xa, TOPN); ctx.lineTo(xe, TOPN); ctx.lineTo(xe, 836); for (let i = n - 1; i >= 0; i--) ctx.quadraticCurveTo(xa + (i + 0.5) * w, 858, xa + i * w, 836); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c('#e9d8b4', 0.16); for (let i = 1; i < n; i += 2) ctx.fillRect(xa + i * w - 3, TOPN + 8, 6, 70);
    ctx.fillStyle = c('#c8643c', 0.2); ctx.fillRect(xa, 812, xe - xa, 8); ctx.fillStyle = c('#e0a84a', 0.2); ctx.fillRect(xa, 824, xe - xa, 3);
    ctx.fillStyle = 'rgba(60,30,20,0.08)'; ctx.fillRect(xa, TOPN, xe - xa, 7);
  }
  const cup = (x) => { ctx.fillStyle = c('#c98a5a'); poly(ctx, [[x - 11, IY - 26], [x + 11, IY - 26], [x + 7, IY], [x - 7, IY]]); ctx.fillStyle = c('#7a3a2a'); disc(ctx, x, IY - 26, 11, 3); };
  const bowl = (x, col) => { ctx.fillStyle = c('#6b4a8a'); for (let j = 0; j < 7; j++) disc(ctx, x - 24 + j * 8, IY - 22 - (j % 3) * 7, 8); ctx.fillStyle = c(col); ctx.beginPath(); ctx.ellipse(x, IY - 18, 38, 22, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(x - 12, IY - 2, 24, 5); };
  const bread = (x) => { ctx.fillStyle = c('#f1e2c4'); disc(ctx, x, IY + 2, 44, 7); ctx.fillStyle = c('#d9a050'); ctx.beginPath(); ctx.ellipse(x, IY, 32, 20, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = c('#e9bd6e'); ctx.beginPath(); ctx.ellipse(x - 6, IY - 4, 20, 10, 0, Math.PI, 0); ctx.fill(); };
  const jug = (x) => { ctx.fillStyle = c('#b56a45'); disc(ctx, x, IY - 26, 24, 28); ctx.fillRect(x - 10, IY - 70, 20, 24); disc(ctx, x, IY - 70, 14, 5); ctx.strokeStyle = c('#b56a45'); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + 20, IY - 44, 15, -1.3, 1.3); ctx.stroke(); ctx.fillStyle = c('#c98a5a'); disc(ctx, x - 8, IY - 32, 8, 14); };
  const oil = (x, i) => { // clay lamp with a breathing flame
    const fl = 15 + 3 * Math.sin(f * 0.33 + i * 2.1) + 2 * Math.sin(f * 0.57 + i), lx = Math.sin(f * 0.19 + i * 1.7) * 2.5;
    ctx.fillStyle = c('#b56a45'); disc(ctx, x, IY - 7, 20, 9); poly(ctx, [[x + 12, IY - 12], [x + 30, IY - 14], [x + 14, IY - 3]]); ctx.fillRect(x - 8, IY - 2, 16, 4);
    if (L > 0) { ctx.globalAlpha = L; ctx.fillStyle = '#f6b24a'; ctx.beginPath(); ctx.moveTo(x + 23, IY - 13); ctx.quadraticCurveTo(x + 19, IY - 13 - fl * 0.5, x + 27 + lx, IY - 13 - fl); ctx.quadraticCurveTo(x + 35, IY - 13 - fl * 0.5, x + 31, IY - 13); ctx.fill(); ctx.fillStyle = '#fff3c8'; disc(ctx, x + 27, IY - 17, 3, 4.5); ctx.globalAlpha = 1; }
  };
  if (k > 0.5) { [[430, 'b'], [500, 'c'], [700, 'o'], [770, 'r'], [1010, 'c'], [1050, 'g'], [1300, 'o'], [1370, 'c'], [1470, 'r'], [1660, 'g'], [1722, 'c'], [1775, 'o']].forEach(([x, t], i) => { if (x > TX0 + (TX1 - TX0) * cl) return; t === 'c' ? cup(x) : t === 'o' ? oil(x, i) : t === 'r' ? bread(x) : t === 'b' ? jug(x) : bowl(x, '#e0a84a'); }); }
  else { jug(700); cup(760); bowl(1020, '#8fa37a'); cup(1310); bread(1420); }
  if (st.card != null) { ctx.fillStyle = c('#e6d6b8', 0.15); poly(ctx, [[st.card - 22, IY + 4], [st.card + 22, IY + 4], [st.card + 18, IY - 22], [st.card - 18, IY - 22]]); ctx.fillStyle = c('#fffaf0', 0.1); poly(ctx, [[st.card - 20, IY + 2], [st.card + 20, IY + 2], [st.card + 17, IY - 21], [st.card - 17, IY - 21]]); }
  if (L > 0 && k > 0.5 && !front) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; [700, 1300, 1775].forEach((x, i) => { if (x > TX0 + (TX1 - TX0) * cl) return; const a = L * (0.2 + 0.02 * Math.sin(f * 0.27 + i * 2)), gl = ctx.createRadialGradient(x + 27, IY - 24, 2, x + 27, IY - 24, 150); gl.addColorStop(0, `rgba(255,200,120,${a})`); gl.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 150, IY - 200, 354, 354); }); ctx.restore(); }
}
/** Redraws the table over the cast: call after drawing figures seated behind it (same ctx transform as the 'mid' layer). */
export function tableFront(ctx, { variant = 'vineyard_day', f = 0, state } = {}) { const st = state ?? {}; drawTable(ctx, st.evening != null ? clamp(st.evening) : variant === 'feast' ? 1 : 0, f, st, true); }

function drawMid(ctx, k, f, st) {
  const c = (h, a = 0.3) => mix(h, DUSK, a * k), L = clamp(st.lamps ?? k), feast = k > 0.5;
  // ground: grass under the vines, warm packed earth where the table stands
  const g = ctx.createLinearGradient(0, 590, 0, Y1); g.addColorStop(0, c('#b5cf80')); g.addColorStop(0.12, c('#a6c26c')); g.addColorStop(0.2, c('#ecd9a6')); g.addColorStop(0.5, c('#e2c88e')); g.addColorStop(1, c('#cfae74'));
  ctx.fillStyle = g; ctx.fillRect(X0, 590, X1 - X0, Y1 - 590);
  ctx.fillStyle = c('#a6c26c'); for (let x = X0; x < X1; x += 38) { const h = 10 + hash(x) * 10; poly(ctx, [[x, 716], [x + 40, 716], [x + 20 + Math.sin(f * 0.04 + x) * 2, 716 + h]]); } // grass edge into the earth
  ctx.fillStyle = c('#f3e3b8'); ctx.globalAlpha = 0.55; disc(ctx, 700, 945, 640, 26); disc(ctx, 1500, 1010, 520, 22); ctx.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const y = 905 + hash(i + 200) * 260, x = X0 + hash(i + 300) * (X1 - X0); ctx.fillStyle = c(i % 3 ? '#d6b982' : '#c9a86e'); disc(ctx, x, y, 7 + hash(i) * 9, 3); } // pebbles, below the feet band
  // stone wall
  ctx.fillStyle = c('#d9cfbb'); ctx.fillRect(X0, WALLT, X1 - X0, WALLB - WALLT);
  for (let r = 0; r < 3; r++) for (let x = X0 - (r % 2) * 46, i = 0; x < X1; i++) { const w = 62 + hash(i * 7 + r * 31) * 50; ctx.fillStyle = c(['#cdbfa6', '#e4dac6', '#d2c5ad'][(i + r) % 3]); rr(ctx, x + 3, WALLT + 14 + r * 27, w - 6, 22, 8); x += w; }
  ctx.fillStyle = c('#e9e1cf'); rr(ctx, X0, WALLT - 6, X1 - X0, 18, 8); ctx.fillStyle = 'rgba(60,40,20,0.14)'; ctx.fillRect(X0, WALLB - 6, X1 - X0, 12);
  const grapes = clamp(st.grapes ?? 1);
  vineRow(ctx, X0, 760, f, c, grapes, 11); vineRow(ctx, 1160, X1, f, c, grapes, 53);
  if (feast) { // lamp poles, swagged cord, hanging lanterns
    ctx.fillStyle = c('#8a5a3c'); [130, 1010, 1890].forEach((x) => { ctx.fillRect(x - 6, 140, 12, VINE - 136); disc(ctx, x, 138, 10); });
    ctx.strokeStyle = c('#6f4830'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(130, 150); ctx.quadraticCurveTo(570, 300, 1010, 150); ctx.quadraticCurveTo(1450, 300, 1890, 150); ctx.stroke();
    ctx.fillStyle = c('#c8643c', 0.2); for (let x = 180; x < 1880; x += 88) { if (Math.abs(x - 1010) < 30) continue; const u = ((x - 130) % 880) / 880, y = 150 + 300 * u * (1 - u); poly(ctx, [[x - 13, y - 2], [x + 13, y - 2], [x + Math.sin(f * 0.04 + x) * 2, y + 28]]); }
    lampPts.forEach(([x, y], i) => { const sw = Math.sin(f * 0.025 + i * 1.3) * 3; ctx.fillStyle = c('#6f4830'); ctx.fillRect(x - 1.5 + sw * 0.3, y, 3, 22); ctx.fillStyle = c('#8a5a3c'); rr(ctx, x - 15 + sw, y + 20, 30, 8, 3); rr(ctx, x - 12 + sw, y + 62, 24, 7, 3); ctx.fillStyle = mix('#e9cf9a', '#ffe9a8', L); rr(ctx, x - 13 + sw, y + 27, 26, 36, 9); ctx.fillStyle = mix('#d9b878', '#fffbe0', L); disc(ctx, x + sw, y + 47, 6, 10); });
  }
  const jars = Math.round(st.jars ?? (feast ? 6 : 0)); // stone water jars at the left end (three in frame, three past the edge)
  [[-150, 838], [-64, 868], [70, 846], [160, 872], [246, 850], [-10, 824]].slice(0, jars).sort((a, b) => a[1] - b[1]).forEach(([x, y]) => {
    ctx.fillStyle = 'rgba(60,30,20,0.16)'; disc(ctx, x, y + 2, 58, 9);
    ctx.fillStyle = c('#b8ab94'); ctx.beginPath(); ctx.moveTo(x - 30, y - 196); ctx.bezierCurveTo(x - 74, y - 150, x - 60, y - 30, x - 30, y); ctx.lineTo(x + 30, y); ctx.bezierCurveTo(x + 60, y - 30, x + 74, y - 150, x + 30, y - 196); ctx.fill();
    ctx.fillStyle = c('#d9cfbb'); ctx.beginPath(); ctx.moveTo(x - 30, y - 196); ctx.bezierCurveTo(x - 74, y - 150, x - 60, y - 30, x - 30, y); ctx.lineTo(x + 6, y); ctx.bezierCurveTo(x + 30, y - 40, x + 36, y - 150, x + 8, y - 196); ctx.fill();
    ctx.fillStyle = c('#e9e1cf'); disc(ctx, x, y - 198, 36, 9); ctx.fillStyle = c('#4a3b36'); disc(ctx, x, y - 198, 27, 6);
  });
  if (st.chairs ?? feast) EXTRAS.chairs.forEach((x, i) => { // two high-backed chairs behind the table end
    ctx.fillStyle = c('#8a5a3c'); rr(ctx, x - 78, 452, 156, 380, [70, 70, 8, 8]); ctx.fillStyle = c('#a9683f'); rr(ctx, x - 64, 466, 128, 290, [58, 58, 8, 8]); ctx.fillStyle = c('#d9a878'); rr(ctx, x - 50, 482, 100, 260, [46, 46, 8, 8]);
    for (let j = 0; j < 7; j++) { const lx = x - 60 + j * 20, ly = 472 - Math.sin((j / 6) * Math.PI) * 24 + Math.sin(f * 0.03 + i + j) * 1; ctx.fillStyle = c(j % 2 ? '#7f9f49' : '#5f8240'); disc(ctx, lx, ly, 15, 10, (j - 3) * 0.2); if (j % 2) { ctx.fillStyle = c('#fbf3dc', 0.1); disc(ctx, lx, ly - 2, 6); } }
  });
  drawTable(ctx, k, f, st);
  if (k > 0) { // evening: cool falloff at the edges, warm pool from the lanterns over the table (values stay mid-light so black limbs read)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    lampPts.forEach(([x, y], i) => { const a = L * (0.26 + 0.025 * Math.sin(f * 0.05 + i * 1.9)), gl = ctx.createRadialGradient(x, y + 46, 4, x, y + 46, 230); gl.addColorStop(0, `rgba(255,205,120,${a})`); gl.addColorStop(1, 'rgba(255,205,120,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 230, y - 184, 460, 460); });
    const gl = ctx.createRadialGradient(1010, 640, 60, 1010, 640, 1200); gl.addColorStop(0, `rgba(255,190,110,${0.15 * L})`); gl.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    ctx.restore();
  }
}

function drawFg(ctx, k, f) {
  const c = (h) => mix(h, DUSK, 0.4 * k), cols = [c('#4f7438'), c('#6f9344'), c('#93b055')];
  // vine leaves hanging into the top corners (above every head) and a soft vignette
  const LV = [[-120, -40, 210, 0], [80, -70, 190, 0], [270, -90, 150, 0], [-150, 150, 130, 0], [-60, 20, 150, 1], [140, -40, 140, 1], [320, -70, 100, 1], [-130, 110, 90, 1], [20, 60, 80, 2], [210, 20, 70, 2], [-90, 190, 50, 2],
    [2040, -40, 210, 0], [1850, -80, 180, 0], [1670, -100, 140, 0], [2080, 150, 120, 0], [1980, 20, 150, 1], [1790, -40, 130, 1], [2060, 110, 90, 1], [1900, 60, 80, 2], [1720, 10, 64, 2], [2020, 190, 50, 2]];
  for (let tone = 0; tone < 3; tone++) { ctx.fillStyle = cols[tone]; LV.forEach((b, i) => { if (b[3] !== tone) return; const ph = hash(i + 71) * 6.283; disc(ctx, b[0] + Math.sin(f * 0.031 + ph) * 3 * (0.5 + tone * 0.35), b[1] + Math.cos(f * 0.023 + ph) * 1.4, b[2]); }); }
  [[60, 196], [250, 118], [1880, 150], [1700, 96]].forEach(([x, y], i) => { const sw = Math.sin(f * 0.03 + i) * 2; for (let r = 0; r < 4; r++) for (let j = 0; j <= 3 - r; j++) { ctx.fillStyle = c((r + j) % 2 ? '#6b4a8a' : '#84609e'); disc(ctx, x + sw * r * 0.5 + (j - (3 - r) / 2) * 15, y + r * 14, 10); } });
  const v = ctx.createRadialGradient(960, 520, 720, 960, 520, 1500); v.addColorStop(0, 'rgba(60,30,30,0)'); v.addColorStop(1, `rgba(${k > 0.5 ? '40,26,60' : '70,34,24'},${0.2 + 0.14 * k})`);
  ctx.fillStyle = v; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
}

export default {
  name: 'village', variants: ['vineyard_day', 'feast'], marks,
  draw(ctx, layer, { variant = 'vineyard_day', f = 0, state } = {}) {
    const st = state ?? {}, k = st.evening != null ? clamp(st.evening) : variant === 'feast' ? 1 : 0;
    ctx.save();
    if (layer === 'bg') drawBg(ctx, k, f); else if (layer === 'mid') drawMid(ctx, k, f, st); else if (layer === 'fg') drawFg(ctx, k, f);
    ctx.restore();
  },
};
