// Set: bethlehem (docs/longform.md §6). Flat-vector barley country, outline-free, matched to eden.mjs (same horizon, scale law and helpers).
// Interface: default { name, variants, marks, draw(ctx, layer, { variant, f, t, state }) }. Stateless: every pixel is a closed form of f.
// Variants: day (barley field, road, reapers at work, town on the hill), night (same place: threshing floor, grain heap, ember fire, stars).
// state: { night: 0..1 (overrides the variant: sky and light), floor: 0..1 (threshing floor, heap and fire; default = night),
//          glance: 0..1 (reapers straighten up one after another and look toward the marks), fire: 0..1 (ember glow, default = floor) }
// Layers: bg = tall sky (drawn up to SKY_TOP for the c4 tilt), sun or moon and stars, hills, town. mid = ground, barley, road, reapers, floor, heap, fire. fg = near barley in the bottom corners, night vignette.
// One ground plane as in Eden: horizon y 590, figure scale linear in (y - 590): s = 0.68 at y 800. The feet band y 760..850 is flat stubble / road / floor.
const X0 = -192, X1 = 2112, Y0 = -108, Y1 = 1188, HOR = 590, INK = '#201713', NIGHT = '#34345e';
export const SKY_TOP = -648; // bg art reaches this y (1.5x frame height of sky above the horizon band)
const clamp = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const disc = (ctx, x, y, rx, ry = rx, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
const smooth = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };

export const EXTRAS = { fire: { x: 1140, y: 838 }, heap: { x: 1470, baseY: 776, topY: 580 }, floor: { x: 1040, y: 812, rx: 620, ry: 80 }, town: { x: 1090, y: 440 } };
const marks = {
  road_L: { x: 300, y: 800, s: 0.68, face: 'right' },        // on the road; a clear walking lane runs right from here along y 800
  field_edge_L: { x: 620, y: 800, s: 0.68, face: 'right' },  // stubble at the foot of the standing barley (glean, kneel)
  field_mid: { x: 860, y: 800, s: 0.68, face: 'right' },
  boaz_R: { x: 1320, y: 800, s: 0.68, face: 'left' },        // night: in front of the grain heap
  reapers_bg: { x: 1740, y: 696, s: 0.34, face: 'left' },    // the cut clearing where the set's own reapers work
  floor_C: { x: 1000, y: 806, s: 0.7, face: 'right' },       // night: centre of the threshing floor, fire to her right
};

// road: cubic from the left foreground up to the town hill, widening toward the viewer
const ROAD = (() => {
  const L = [], R = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28, u = 1 - t, b = (a, p, q, d) => u * u * u * a + 3 * u * u * t * p + 3 * u * t * t * q + t * t * t * d, db = (a, p, q, d) => 3 * u * u * (p - a) + 6 * u * t * (q - p) + 3 * t * t * (d - q);
    const x = b(-240, 520, 800, 1010), y = b(806, 830, 740, 592), dx = db(-240, 520, 800, 1010), dy = db(806, 830, 740, 592), l = Math.hypot(dx, dy), w = 3 + 50 * Math.pow(u, 1.25);
    L.push([x + (dy / l) * w, y - (dx / l) * w]); R.push([x - (dy / l) * w, y + (dx / l) * w]);
  }
  return L.concat(R.reverse());
})();
const frontY = (x) => 748 + 4 * Math.sin(x * 0.01) - 100 * smooth((x - 1450) / 130); // near edge of the standing barley (steps back for the cut clearing)
const stalkH = (x) => 0.4 * 648 * 0.68 * (frontY(x) - HOR) / 210;                    // barley stands about 0.4 of a figure

function hills(ctx, base, amp, freq, ph, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X0, Y1);
  for (let x = X0; x <= X1 + 48; x += 48) ctx.lineTo(x, base - amp * (0.6 * Math.sin(x * freq + ph) + 0.4 * Math.sin(x * freq * 2.3 + ph * 1.7)));
  ctx.lineTo(X1 + 48, Y1); ctx.closePath(); ctx.fill();
}
const HOUSES = (() => { const a = []; for (let i = 0; i < 17; i++) { const x = 850 + hash(i + 3) * 480, r = (x - 1090) / 300, top = 598 - 150 * Math.sqrt(Math.max(0, 1 - r * r * 0.8)); a.push({ x, y: top + 12 + hash(i + 40) * 26, w: 54 + hash(i + 11) * 44, h: 44 + hash(i + 23) * 48, dome: hash(i + 60) > 0.72 }); } return a.sort((p, q) => p.y - q.y); })();

function drawBg(ctx, k, f) {
  const n = (h, a = 0.62) => mix(h, NIGHT, a * k);
  const g = ctx.createLinearGradient(0, SKY_TOP, 0, HOR + 30);
  g.addColorStop(0, mix('#8fcbd2', '#141a3c', k)); g.addColorStop(0.55, mix('#b9dccd', '#262c5c', k)); g.addColorStop(0.85, mix('#ecebc8', '#4f4a80', k)); g.addColorStop(1, mix('#fbe6b4', '#8a6a8c', k));
  ctx.fillStyle = g; ctx.fillRect(X0, SKY_TOP - 60, X1 - X0, Y1 - SKY_TOP + 60);
  if (k > 0) { // stars over the whole tall sky, thinning toward the horizon; a soft band and a crescent moon
    ctx.fillStyle = `rgba(190,180,230,${0.07 * k})`; disc(ctx, 900, -180, 1300, 150, -0.25); disc(ctx, 1000, -210, 900, 70, -0.25);
    for (let i = 0; i < 300; i++) {
      const y = SKY_TOP + Math.pow(hash(i + 900), 0.85) * (520 - SKY_TOP), x = X0 + hash(i + 700) * (X1 - X0), big = hash(i + 800) > 0.9, r = big ? 4.4 : 1.4 + hash(i + 810) * 1.6;
      const a = k * (0.5 + 0.5 * Math.sin(f * (0.03 + hash(i) * 0.05) + i * 1.7)) * (0.55 + 0.45 * hash(i + 820)) * clamp((540 - y) / 160);
      ctx.fillStyle = `rgba(255,${big ? 240 : 248},${big ? 205 : 235},${a})`;
      if (big) poly(ctx, [[x, y - r * 2], [x + r * 0.5, y - r * 0.5], [x + r * 2, y], [x + r * 0.5, y + r * 0.5], [x, y + r * 2], [x - r * 0.5, y + r * 0.5], [x - r * 2, y], [x - r * 0.5, y - r * 0.5]]); else disc(ctx, x, y, r);
    }
    const gl = ctx.createRadialGradient(1560, 150, 20, 1560, 150, 260); gl.addColorStop(0, `rgba(255,240,200,${0.3 * k})`); gl.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gl; ctx.fillRect(1260, -150, 600, 600);
    ctx.fillStyle = `rgba(255,244,214,${k})`; ctx.beginPath(); ctx.arc(1560, 150, 44, -1.9, 1.5); ctx.arc(1538, 138, 40, 1.25, -1.65, true); ctx.fill();
  }
  if (k < 1) { // day sun with soft glow, clouds
    const sx = 400, sy = 210, sr = 60, pulse = 1 + 0.015 * Math.sin(f * 0.04), gl = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 5.2 * pulse);
    gl.addColorStop(0, `rgba(255,244,205,${0.8 * (1 - k)})`); gl.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fffbea'; disc(ctx, sx, sy, sr);
    ctx.fillStyle = '#fffaf0'; ctx.globalAlpha = 0.85 * (1 - k);
    [[820, 190, 0.9], [1500, 140, 1], [1840, 330, 0.6], [120, 380, 0.6], [1200, 320, 0.5]].forEach(([x, y, s], i) => {
      const cx = x + Math.sin(f * 0.0035 + i * 2.1) * 26;
      disc(ctx, cx, y, 120 * s, 30 * s); disc(ctx, cx - 50 * s, y - 20 * s, 54 * s, 34 * s); disc(ctx, cx + 30 * s, y - 30 * s, 70 * s, 44 * s); disc(ctx, cx + 95 * s, y - 10 * s, 44 * s, 26 * s);
    });
    ctx.globalAlpha = 1;
  }
  hills(ctx, 505, 44, 0.0019, 1.4, n('#d9d2ac')); hills(ctx, 552, 30, 0.0031, 3.0, n('#cdc592'));
  ctx.fillStyle = n('#a3ae78'); // olive clumps on the middle ridge
  for (let i = 0; i < 15; i++) { const x = X0 + 40 + i * 158 + hash(i + 5) * 80, y = 552 - 30 * (0.6 * Math.sin(x * 0.0031 + 3) + 0.4 * Math.sin(x * 0.00713 + 5.1)); if (Math.abs(x - 1090) < 360) continue; disc(ctx, x, y - 6, 24 + hash(i) * 14, 17 + hash(i + 9) * 8); disc(ctx, x + 28, y - 2, 18, 13); }
  // town on its hill: mound, winding road, houses back to front, cypress
  ctx.fillStyle = n('#d3c690'); disc(ctx, 1090, 606, 420, 168); ctx.fillStyle = n('#dccf9c'); disc(ctx, 1040, 600, 300, 150);
  ctx.strokeStyle = n('#f0e0b4'); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1008, 594); ctx.quadraticCurveTo(960, 560, 1010, 530); ctx.quadraticCurveTo(1060, 506, 1040, 486); ctx.stroke();
  HOUSES.forEach((h, i) => {
    ctx.fillStyle = n(i % 3 ? '#f6e2b8' : '#eccf9c', 0.5); ctx.fillRect(h.x - h.w / 2, h.y - h.h, h.w, h.h + 30);
    ctx.fillStyle = n('#cfae7c', 0.5); ctx.fillRect(h.x + h.w * 0.22, h.y - h.h, h.w * 0.28, h.h + 30);
    if (h.dome) { ctx.fillStyle = n('#f4e4c2', 0.5); disc(ctx, h.x - h.w * 0.12, h.y - h.h, h.w * 0.3, h.w * 0.24); }
    const lit = hash(i + 77) > 0.4, tw = 0.8 + 0.2 * Math.sin(f * 0.04 + i * 2.3);
    ctx.fillStyle = k > 0.5 && lit ? `rgba(255,214,130,${tw})` : n('#8a5a3c', 0.3); ctx.fillRect(h.x - h.w * 0.3, h.y - h.h + 12, 8, 13); if (h.w > 70) ctx.fillRect(h.x - h.w * 0.02, h.y - h.h + 12, 8, 13);
  });
  ctx.fillStyle = n('#6f8a52'); [[838, 560, 1], [1338, 566, 0.9], [1372, 572, 0.7], [800, 570, 0.7]].forEach(([x, y, s]) => disc(ctx, x, y - 46 * s, 13 * s, 48 * s));
  hills(ctx, 594, 12, 0.0052, 4.1, n('#c9b572'));
}

function sheaf(ctx, x, y, h, col, dark) { // bound bundle of stalks, base on y
  ctx.fillStyle = dark; poly(ctx, [[x - h * 0.3, y], [x + h * 0.3, y], [x + h * 0.1, y - h * 0.5], [x + h * 0.34, y - h], [x - h * 0.34, y - h], [x - h * 0.1, y - h * 0.5]]);
  ctx.fillStyle = col; poly(ctx, [[x - h * 0.16, y], [x + h * 0.12, y], [x + h * 0.02, y - h * 0.5], [x + h * 0.12, y - h], [x - h * 0.26, y - h], [x - h * 0.08, y - h * 0.5]]);
  for (let j = -2; j <= 2; j++) disc(ctx, x + j * h * 0.15, y - h * 1.02, h * 0.07, h * 0.15, j * 0.25);
  ctx.fillStyle = '#b05332'; ctx.fillRect(x - h * 0.12, y - h * 0.55, h * 0.24, h * 0.09);
}
function reaper(ctx, x, y, H, i, f, stand, col) { // simple background worker, H px tall; bends and swings a sickle, straightens with stand
  const bend = (1 - stand) * (0.5 + 0.1 * Math.sin(f * 0.09 + i * 2.1)), swing = (1 - stand) * Math.sin(f * 0.18 + i * 2.1), dir = i % 2 ? 1 : -1;
  ctx.save(); ctx.translate(x, y); ctx.scale((dir * H) / 100, H / 100);
  ctx.fillStyle = '#3a2a22'; ctx.fillRect(-9, -13, 7, 13); ctx.fillRect(3, -13, 7, 13);
  ctx.fillStyle = col; poly(ctx, [[-13, -38], [13, -38], [16, -10], [-16, -10]]);
  ctx.translate(0, -36); ctx.rotate(bend);
  poly(ctx, [[-13, 4], [13, 4], [11, -26], [-11, -26]]);
  ctx.fillStyle = '#f4e4c2'; rr(ctx, -17, -50, 12, 30, 5); ctx.fillStyle = '#e2a67a'; disc(ctx, 1, -40, 15); ctx.fillStyle = '#f4e4c2'; ctx.beginPath(); ctx.ellipse(0, -43, 16.5, 14, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#c8643c'; ctx.fillRect(-16.5, -45, 33, 3.5);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(8, -20); ctx.lineTo(24 + swing * 6 - stand * 14, 2 - swing * 5 + stand * 6); ctx.stroke();
  if (stand < 0.6) { ctx.strokeStyle = '#d9cfbb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(30 + swing * 6, -4 - swing * 5, 9, -1.4, 1.6); ctx.stroke(); }
  ctx.restore();
}

function drawMid(ctx, k, f, st) {
  const n = (h, a = 0.5) => mix(h, NIGHT, a * k), fl = clamp(st.floor ?? k), fire = clamp(st.fire ?? fl), glance = clamp(st.glance ?? 0);
  // ground plane: pale stubble, far to near
  const g = ctx.createLinearGradient(0, HOR, 0, Y1); g.addColorStop(0, n('#efdca0')); g.addColorStop(0.45, n('#e2c984')); g.addColorStop(1, n('#cfae68'));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X0, Y1); for (let x = X0; x <= X1 + 64; x += 64) ctx.lineTo(x, HOR + 4 * Math.sin(x * 0.006 + 1)); ctx.lineTo(X1 + 64, Y1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = n('#f3e3ae'); ctx.globalAlpha = 0.5; disc(ctx, 1500, 905, 620, 24); disc(ctx, 520, 960, 520, 22); ctx.globalAlpha = 1;
  // stubble ticks and a few poppies (kept off the feet band y 752..856)
  for (let i = 0; i < 120; i++) {
    const y = HOR + 60 + Math.pow(hash(i + 200), 1.2) * (Y1 - HOR - 70), x = X0 + hash(i + 300) * (X1 - X0), sc = (y - HOR) / 210; if (y > 752 && y < 856) continue;
    if (i % 9 === 0) { ctx.fillStyle = n('#d9583a'); disc(ctx, x, y - 10 * sc, 4.5 * sc); ctx.fillStyle = n('#9a8a4a'); ctx.fillRect(x - 1, y - 8 * sc, 2, 8 * sc); continue; }
    ctx.fillStyle = n('#bf9c4e'); for (let j = -1; j <= 1; j++) poly(ctx, [[x + j * 6 * sc - 2 * sc, y], [x + j * 6 * sc + 2 * sc, y], [x + j * 8 * sc, y - (9 - Math.abs(j) * 3) * sc]]);
  }
  // standing barley: lit top plane, darker front face, swaying stalks and ears along the near edge
  const top = ctx.createLinearGradient(0, HOR, 0, 700); top.addColorStop(0, n('#e9c867')); top.addColorStop(1, n('#e0b54c'));
  ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(X0, HOR + 2); for (let x = X0; x <= X1 + 24; x += 24) ctx.lineTo(x, frontY(x) - stalkH(x) + 3 * Math.sin(x * 0.02 + f * 0.03)); ctx.lineTo(X1 + 24, HOR + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = n('#f2d77e'); ctx.globalAlpha = 0.6; for (let i = 0; i < 5; i++) disc(ctx, ((i * 520 + f * 0.9) % (X1 - X0 + 600)) + X0 - 300, 604 + i * 5, 260, 3 + i); ctx.globalAlpha = 1; // wind bands
  ctx.fillStyle = n('#c9973a'); ctx.beginPath(); ctx.moveTo(X0, frontY(X0)); for (let x = X0; x <= X1 + 24; x += 24) ctx.lineTo(x, frontY(x)); for (let x = X1 + 24; x >= X0; x -= 24) ctx.lineTo(x, frontY(x) - stalkH(x) + 3 * Math.sin(x * 0.02 + f * 0.03)); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 300; i++) {
    const x = X0 + i * 7.7 + hash(i + 400) * 6, by = frontY(x) + 2, h = stalkH(x) * (0.86 + hash(i + 410) * 0.3), sw = Math.sin(f * 0.04 + x * 0.012) * h * 0.07 + (hash(i + 420) - 0.5) * 8, w = h * 0.035 + 1.2;
    ctx.fillStyle = n(['#d7a842', '#e6bf58', '#f0d072'][i % 3]); poly(ctx, [[x - w, by], [x + w, by], [x + sw, by - h]]); disc(ctx, x + sw, by - h, w * 1.5, h * 0.13, sw * 0.02);
  }
  // road
  ctx.fillStyle = n('#f1e2b8'); poly(ctx, ROAD); ctx.fillStyle = n('#e6d3a2'); ctx.globalAlpha = 0.7; disc(ctx, 40, 822, 150, 5); disc(ctx, 330, 836, 90, 4); disc(ctx, 560, 770, 60, 3); ctx.globalAlpha = 1;
  // sheaves in the clearing (always) and reapers at work (day only)
  [[1620, 664, 44], [1790, 672, 48], [1940, 662, 42], [1770, 744, 84]].forEach(([x, y, h]) => { ctx.fillStyle = 'rgba(60,40,10,0.14)'; disc(ctx, x, y + 2, h * 0.5, h * 0.08); sheaf(ctx, x, y, h, n('#ecc660'), n('#c9973a')); });
  if (fl < 1) { ctx.globalAlpha = 1 - fl; [[1580, 704, '#b56a45'], [1690, 682, '#7f8c5a'], [1880, 708, '#6e8796'], [2010, 688, '#c98a5a']].forEach(([x, y, col], i) => { const H = 648 * 0.68 * (y - HOR) / 210; ctx.fillStyle = 'rgba(60,40,10,0.16)'; disc(ctx, x, y + 2, H * 0.24, H * 0.04); reaper(ctx, x, y, H, i, f, smooth(glance * 2.2 - i * 0.4), col); }); ctx.globalAlpha = 1; }
  if (fl > 0) { // threshing floor: packed pale earth, stone rim at the back, grain heap, fork, fire
    const F = EXTRAS.floor, H = EXTRAS.heap; ctx.globalAlpha = fl;
    ctx.fillStyle = n('#b8a070', 0.4); disc(ctx, F.x, F.y + 6, F.rx + 16, F.ry + 12); ctx.fillStyle = n('#ecdcb0', 0.34); disc(ctx, F.x, F.y, F.rx, F.ry); ctx.fillStyle = n('#f6ebc8', 0.3); disc(ctx, F.x - 60, F.y - 4, F.rx * 0.6, F.ry * 0.42);
    ctx.fillStyle = n('#d9cfbb', 0.4); for (let i = 0; i < 15; i++) { const a = Math.PI * (1.08 + i * 0.06); disc(ctx, F.x + Math.cos(a) * (F.rx + 6), F.y + Math.sin(a) * (F.ry + 6) - 4, 20 - (i % 3) * 3, 11); }
    ctx.fillStyle = 'rgba(60,40,10,0.16)'; disc(ctx, H.x, H.baseY + 4, 270, 18);
    ctx.fillStyle = n('#d9a53c', 0.36); ctx.beginPath(); ctx.moveTo(H.x - 250, H.baseY); ctx.quadraticCurveTo(H.x - 120, H.topY + 30, H.x, H.topY); ctx.quadraticCurveTo(H.x + 130, H.topY + 30, H.x + 250, H.baseY); ctx.quadraticCurveTo(H.x, H.baseY + 26, H.x - 250, H.baseY); ctx.fill();
    ctx.fillStyle = n('#ecc45a', 0.3); ctx.beginPath(); ctx.moveTo(H.x - 214, H.baseY - 6); ctx.quadraticCurveTo(H.x - 120, H.topY + 40, H.x - 6, H.topY + 8); ctx.quadraticCurveTo(H.x - 60, H.topY + 110, H.x - 40, H.baseY + 8); ctx.quadraticCurveTo(H.x - 130, H.baseY + 10, H.x - 214, H.baseY - 6); ctx.fill();
    ctx.fillStyle = n('#f6dc86', 0.25); for (let i = 0; i < 40; i++) { const u = hash(i + 600) * 2 - 1, v = hash(i + 640); disc(ctx, H.x + u * 190 * (1 - v * 0.75), H.baseY - 10 - v * (H.baseY - H.topY - 30), 4, 2.4, u); }
    ctx.strokeStyle = n('#8a5a3c', 0.4); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1716, 786); ctx.lineTo(1660, 560); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); for (let j = -1; j <= 1; j++) { ctx.moveTo(1662, 572); ctx.lineTo(1644 + j * 16, 508 + Math.abs(j) * 6); } ctx.stroke();
    const E = EXTRAS.fire; // ring of stones, embers, small flames, rising sparks
    ctx.fillStyle = 'rgba(40,25,15,0.2)'; disc(ctx, E.x, E.y + 8, 62, 12);
    ctx.fillStyle = n('#a59a8a', 0.3); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; disc(ctx, E.x + Math.cos(a) * 44, E.y + Math.sin(a) * 11, 14, 9); }
    ctx.fillStyle = '#5e3a2a'; disc(ctx, E.x, E.y, 36, 9); ctx.fillStyle = mix('#b8432a', '#f08a3c', 0.5 + 0.5 * Math.sin(f * 0.11)); disc(ctx, E.x, E.y - 2, 28, 7);
    for (let i = 0; i < 3; i++) { const h = fire * (44 + i * 20 + 9 * Math.sin(f * 0.31 + i * 2.2) + 5 * Math.sin(f * 0.53 + i)), x = E.x + (i - 1) * 13, w = 11 - i * 2, lx = Math.sin(f * 0.21 + i * 1.3) * 5; ctx.fillStyle = ['#f08a3c', '#f6b24a', '#ffe9a8'][i]; ctx.beginPath(); ctx.moveTo(x - w, E.y - 3); ctx.quadraticCurveTo(x - w * 1.2, E.y - h * 0.5, x + lx, E.y - h); ctx.quadraticCurveTo(x + w * 1.2, E.y - h * 0.5, x + w, E.y - 3); ctx.fill(); }
    for (let i = 0; i < 9; i++) { const u = (hash(i + 30) + f * 0.011 * (0.7 + hash(i + 31) * 0.6)) % 1; ctx.fillStyle = `rgba(255,${200 - u * 90},110,${fire * fl * (1 - u)})`; disc(ctx, E.x + (hash(i + 32) - 0.5) * 30 + Math.sin(f * 0.07 + i * 2) * 14 * u, E.y - 30 - u * 190, 2.6 - u * 1.4); }
    ctx.globalAlpha = 1;
    if (fire > 0) { // warm pool: keeps the floor and the figures mid-light so black limbs read
      const a = fire * fl * (0.34 + 0.03 * Math.sin(f * 0.23) + 0.02 * Math.sin(f * 0.41)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(E.x, E.y - 30, 10, E.x, E.y - 60, 760); gl.addColorStop(0, `rgba(255,170,80,${a})`); gl.addColorStop(0.45, `rgba(255,150,70,${a * 0.42})`); gl.addColorStop(1, 'rgba(255,150,70,0)');
      ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore();
    }
  }
}

function drawFg(ctx, k, f) {
  const n = (h) => mix(h, NIGHT, 0.6 * k);
  // near barley in the two bottom corners (below y 900 across the middle, never over a mark)
  for (let i = 0; i < 64; i++) {
    const left = i < 30, j = left ? i : i - 30, x = left ? X0 + j * 22 + hash(i + 500) * 14 : X1 - j * 22 - hash(i + 500) * 14, fall = left ? j * 5.2 : j * 4.6;
    const h = 260 + hash(i + 510) * 130 - fall, sw = Math.sin(f * 0.035 + i * 0.7) * 12 + (left ? 16 : -16); if (h < 60) continue;
    ctx.fillStyle = n(['#c08f34', '#d7a842', '#e6bf58'][i % 3]);
    ctx.beginPath(); ctx.moveTo(x - 7, Y1); ctx.quadraticCurveTo(x - 2, Y1 - h * 0.5, x + sw, Y1 - h); ctx.quadraticCurveTo(x + 5, Y1 - h * 0.5, x + 7, Y1); ctx.fill();
    disc(ctx, x + sw * 1.08, Y1 - h - 22, 9, 34, sw * 0.012);
  }
  if (k > 0) { const v = ctx.createRadialGradient(1000, 640, 620, 1000, 640, 1500); v.addColorStop(0, 'rgba(20,20,52,0)'); v.addColorStop(1, `rgba(20,20,52,${0.3 * k})`); ctx.fillStyle = v; ctx.fillRect(X0, SKY_TOP - 60, X1 - X0, Y1 - SKY_TOP + 60); }
}

export default {
  name: 'bethlehem', variants: ['day', 'night'], marks,
  draw(ctx, layer, { variant = 'day', f = 0, state } = {}) {
    const st = state ?? {}, k = st.night != null ? clamp(st.night) : variant === 'night' ? 1 : 0;
    ctx.save();
    if (layer === 'bg') drawBg(ctx, k, f); else if (layer === 'mid') drawMid(ctx, k, f, { ...st, floor: st.floor ?? k }); else if (layer === 'fg') drawFg(ctx, k, f);
    ctx.restore();
  },
};
