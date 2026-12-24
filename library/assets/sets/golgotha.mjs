// Plate: golgotha (blueprint §0 note 2). A hill at dusk with one empty cross in silhouette on the hilltop, a quiet sky. Reverent and still.
// Interface: default { name, variants, marks, draw(ctx, layer, { variant, f, t, state }) }. Stateless: every pixel is a closed form of f.
// state: { rim: 0..1 } adds the warm rim light for the close-up (glow behind the hill, lit ridge and cross edge, warm ground). Default 0.
// A plate: one depth, no parallax. bg = sky, glow, cloud bands, far ridge. mid = hill, cross, ground. fg = warm air (rim only), vignette.
// hill_C (x 620, s 1) is sized for the close-up: the cross (EXTRAS.cross, x 1440) is 820 px to his right, so it leaves a 1.6x close-up on his head.
// The only motion is a cloud drift of a few pixels per minute and a 1% breath in the glow.
const X0 = -192, X1 = 2112, Y0 = -108, Y1 = 1188;
const clamp = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const disc = (ctx, x, y, rx, ry = rx, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };

const CROSS = { x: 1440, base: 396, top: 196, beamY: 250, half: 64, w: 17 };
export const EXTRAS = { cross: CROSS, groundY: 800, glow: { x: 1560, y: 770 } };
const marks = { hill_C: { x: 620, y: 850, s: 1, face: 'right' } }; // flat ground at the foot of the hill, sky behind his head
const hillY = (x) => 812 - 424 * Math.exp(-Math.pow((x - CROSS.x) / 400, 2)) - 26 * Math.exp(-Math.pow((x - 1010) / 190, 2));
function hill(ctx, dx, dy) { ctx.beginPath(); ctx.moveTo(X0, Y1); for (let x = X0; x <= X1 + 24; x += 24) ctx.lineTo(x + dx, hillY(x) + dy); ctx.lineTo(X1 + 24, Y1); ctx.closePath(); ctx.fill(); }
function cross(ctx, dx, dy) { const c = CROSS; ctx.fillRect(c.x - c.w / 2 + dx, c.top + dy, c.w, c.base - c.top + 8); ctx.fillRect(c.x - c.half + dx, c.beamY + dy, c.half * 2, c.w - 2); }

function drawBg(ctx, r, f) {
  const g = ctx.createLinearGradient(0, Y0, 0, 800);
  g.addColorStop(0, mix('#4f4577', '#5d4c80', r)); g.addColorStop(0.58, mix('#c9788a', '#dc8c86', r)); g.addColorStop(1, mix('#f6b46e', '#ffcf8a', r));
  ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const e = EXTRAS.glow, a = (0.22 + 0.34 * r) * (1 + 0.01 * Math.sin(f * 0.03));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(e.x, e.y, 20, e.x, e.y, 760 + 200 * r); gl.addColorStop(0, `rgba(255,214,150,${a})`); gl.addColorStop(0.45, `rgba(255,170,110,${a * 0.4})`); gl.addColorStop(1, 'rgba(255,150,100,0)'); ctx.fillStyle = gl; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.restore();
  // long flat cloud bands
  [[300, 236, 520, 30, 0], [1250, 150, 640, 26, 1], [820, 372, 420, 22, 0], [1780, 420, 460, 26, 1], [160, 520, 520, 22, 1], [1180, 566, 380, 16, 0]].forEach(([x, y, w, h, t], i) => {
    const dx = Math.sin(f * 0.0016 + i * 1.3) * 7; ctx.fillStyle = mix(t ? '#b56f8c' : '#8a6494', t ? '#f0a888' : '#c98a96', 0.25 + 0.4 * r + (y / 600) * 0.3);
    rr(ctx, x - w / 2 + dx, y, w, h, h / 2); rr(ctx, x - w * 0.3 + dx, y - h * 0.55, w * 0.5, h, h / 2); rr(ctx, x - w * 0.1 + dx, y + h * 0.5, w * 0.7, h * 0.8, h / 2);
  });
  // far ridge
  ctx.fillStyle = mix('#9c6c84', '#b97f80', r); ctx.beginPath(); ctx.moveTo(X0, Y1); for (let x = X0; x <= X1 + 48; x += 48) ctx.lineTo(x, 742 - 34 * (0.6 * Math.sin(x * 0.0021 + 1.2) + 0.4 * Math.sin(x * 0.0052 + 0.4))); ctx.lineTo(X1 + 48, Y1); ctx.closePath(); ctx.fill();
}

function drawMid(ctx, r) {
  // warm rim: the lit shapes sit a few pixels up and toward the light, the dark silhouette covers the rest
  if (r > 0) { ctx.fillStyle = `rgba(255,206,132,${r})`; hill(ctx, 0, -5); cross(ctx, 4, -3); }
  ctx.fillStyle = mix('#4d3654', '#553a52', r); hill(ctx, 0, 0); cross(ctx, 0, 0);
  // ground: flat and clear where feet rest
  const top = (x) => 800 + 5 * Math.sin(x * 0.004 + 0.6) + 3 * Math.sin(x * 0.011);
  if (r > 0) { ctx.fillStyle = `rgba(255,206,132,${0.8 * r})`; ctx.beginPath(); ctx.moveTo(X0, Y1); for (let x = X0; x <= X1 + 32; x += 32) ctx.lineTo(x, top(x) - 4); ctx.lineTo(X1 + 32, Y1); ctx.closePath(); ctx.fill(); }
  const g = ctx.createLinearGradient(0, 796, 0, Y1); g.addColorStop(0, mix('#946a72', '#b98670', r)); g.addColorStop(1, mix('#70505e', '#8a6060', r));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X0, Y1); for (let x = X0; x <= X1 + 32; x += 32) ctx.lineTo(x, top(x)); ctx.lineTo(X1 + 32, Y1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix('#886068', '#a9786a', r); [[240, 930, 330, 12], [1130, 900, 420, 12], [1660, 1010, 380, 14], [640, 1040, 460, 14]].forEach(([x, y, w, h]) => disc(ctx, x, y, w, h));
  // stones and dry tufts, off the feet line
  [[1010, 826, 30], [1068, 834, 17], [1620, 880, 40], [250, 900, 34], [316, 912, 16], [1320, 1000, 46], [820, 980, 24]].forEach(([x, y, w], i) => { ctx.fillStyle = mix('#5e4258', '#6e4c56', r); disc(ctx, x, y, w, w * 0.42); ctx.fillStyle = mix('#a67a80', '#f0bc8c', r); disc(ctx, x + w * 0.22, y - w * 0.14, w * 0.6, w * 0.2); });
  [[150, 846], [1180, 862], [1760, 842], [460, 960], [1500, 950], [930, 1050]].forEach(([x, y], i) => { ctx.fillStyle = mix('#5e4258', '#6e4c56', r); for (let j = 0; j < 4; j++) { const dx = (j - 1.5) * 9, h = 20 + hash(i * 5 + j) * 18; poly(ctx, [[x + dx - 3, y], [x + dx + 3, y], [x + dx + (j - 1.5) * 5, y - h]]); } });
  if (r > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(760, 860); ctx.scale(1, 0.13); const p = ctx.createRadialGradient(0, 0, 10, 0, 0, 620); p.addColorStop(0, `rgba(255,190,120,${0.2 * r})`); p.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = p; ctx.fillRect(-700, -700, 1400, 1400); ctx.restore(); }
}

function drawFg(ctx, r) {
  if (r > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const w = ctx.createRadialGradient(1700, 520, 100, 1700, 520, 1700); w.addColorStop(0, `rgba(255,190,120,${0.16 * r})`); w.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = w; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore(); }
  const v = ctx.createRadialGradient(1060, 520, 640, 1060, 520, 1500); v.addColorStop(0, 'rgba(40,24,56,0)'); v.addColorStop(1, `rgba(40,24,56,${0.36 - 0.1 * r})`);
  ctx.fillStyle = v; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
}

export default {
  name: 'golgotha', variants: ['dusk'], marks,
  draw(ctx, layer, { f = 0, state } = {}) {
    const r = clamp(state?.rim ?? 0);
    ctx.save();
    if (layer === 'bg') drawBg(ctx, r, f); else if (layer === 'mid') drawMid(ctx, r); else if (layer === 'fg') drawFg(ctx, r);
    ctx.restore();
  },
};
