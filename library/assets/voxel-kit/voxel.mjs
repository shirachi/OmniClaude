// Shared voxel pseudo-3D toolkit (library module, no draw export). Pure functions, seeded randomness only.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function rnd(seed) { let x = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const P = (h) => (h[0] === '#' ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : h.match(/[0-9.]+/g).slice(0, 3).map(Number));
export function shade(hex, k) {
  const [r, g, b] = P(hex);
  if (k <= 1) return `rgb(${(r * k) | 0},${(g * k * 0.99) | 0},${Math.min(255, b * (k + 0.07 * (1 - k))) | 0})`;
  const m = Math.min(1, k - 1);
  return `rgb(${(r + (255 - r) * m * 0.8) | 0},${(g + (244 - g) * m * 0.8) | 0},${(b + (216 - b) * m * 0.8) | 0})`;
}
// Oblique box. (x,y)=top-left of FRONT face. yaw>0: side face on right, <0 side face on left.
export function box(ctx, x, y, w, h, d, col, yaw = 0, o = {}) {
  const ox = d * yaw * 0.62, oy = -d * 0.26 * (o.top ?? 1);
  ctx.fillStyle = shade(col, 1.16);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ox, y + oy); ctx.lineTo(x + w + ox, y + oy); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
  if (Math.abs(ox) > 0.5) {
    ctx.fillStyle = shade(col, 0.7); ctx.beginPath();
    if (ox > 0) { ctx.moveTo(x + w, y); ctx.lineTo(x + w + ox, y + oy); ctx.lineTo(x + w + ox, y + h + oy); ctx.lineTo(x + w, y + h); }
    else { ctx.moveTo(x, y); ctx.lineTo(x + ox, y + oy); ctx.lineTo(x + ox, y + h + oy); ctx.lineTo(x, y + h); }
    ctx.closePath(); ctx.fill();
  }
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(col, 1.04)); g.addColorStop(1, shade(col, 0.93));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (o.tex) {
    const n = Math.min(16, Math.floor((w * h) / 1500) + 1), s = o.seed ?? 7;
    for (let i = 0; i < n; i++) {
      const rx = rnd(s * 31 + i * 7) * Math.max(1, w - 10), ry = rnd(s * 17 + i * 13 + 5) * Math.max(1, h - 10);
      ctx.fillStyle = rnd(s + i * 3) > 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(x + rx, y + ry, 10 + rnd(i + s) * 8, 8 + rnd(i * 5 + s) * 8);
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x, y, w, Math.min(3, h));
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, y + h - Math.min(3, h), w, Math.min(3, h));
  ctx.strokeStyle = 'rgba(30,14,8,0.38)'; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, w, h);
}
export function poly(ctx, pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fill(); }
// SIGNATURE MOTIF: stepped gold square glint (plus of squares) + stair-step trim.
export function glint(ctx, x, y, s, a = 1, col = '#F5B325') {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
  ctx.fillRect(x - s / 2, y - s / 2, s, s);
  ctx.fillRect(x - s * 1.5, y - s / 6, s * 3, s / 3); ctx.fillRect(x - s / 6, y - s * 1.5, s / 3, s * 3);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - s / 4, y - s / 4, s / 2, s / 2); ctx.restore();
}
export function stepTrim(ctx, x, y, w, h, col) {
  const s = h / 3; ctx.fillStyle = col;
  for (let cx = x; cx < x + w - s * 2; cx += s * 3) { ctx.fillRect(cx, y + s * 2, s * 2, s); ctx.fillRect(cx + s, y + s, s, s); ctx.fillRect(cx + s * 2, y, s, s * 3); }
}
export function contactShadow(ctx, w, a = 0.3) {
  ctx.save(); ctx.scale(1, 0.18); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(40,20,14,${a})`); g.addColorStop(1, 'rgba(40,20,14,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w, 0, 7); ctx.fill(); ctx.restore();
}

const EX = {
  neutral: { a: 0, r: 0, e: 1, m: 'flat' }, smile: { a: -0.08, r: 5, e: 0.92, m: 'smile' },
  smitten: { a: -0.18, r: 11, e: 1.15, m: 'smile', blush: 1 }, worried: { a: -0.35, r: 4, e: 1.05, m: 'frown', mw: 0.5, sweat: 1 },
  guilty: { a: -0.25, r: -2, e: 0.8, m: 'flat', down: 1, mx: 8 }, sad: { a: -0.45, r: 0, e: 0.9, m: 'frown', mw: 1, tear: 1 },
  sleep: { a: 0, r: 2, e: 0, m: 'tiny', closed: 1 }, pray: { a: -0.15, r: 4, e: 0, m: 'smile', closed: 1, mw: 0.5 },
  strain: { a: 0.5, r: -6, e: 0.45, m: 'teeth' }, deadpan: { a: 0, r: -4, e: 0.55, m: 'flat', lid: 1 },
  angry: { a: 0.55, r: -4, e: 0.8, m: 'frown', mw: 0.8 },
};
export const EXPRESSIONS = Object.keys(EX);

function drawFace(ctx, g) {
  const { S, yaw, expr, mouth, blink, eyes, H, dx } = g, X = EX[expr] ?? EX.neutral;
  const ey = -H * 0.46, ew = 38, ink = '#1B1215';
  const open = X.e * (1 - blink);
  const closed = eyes === 'closed' || X.closed;
  if (eyes === 'covered') {
    box(ctx, -88, ey - 8, 176, 44, H + 14, '#E8DEC4', yaw, { tex: 1, seed: 3 });
    ctx.fillStyle = '#7A6542'; ctx.fillRect(-88 + dx * 0.2, ey - 8, 176, 5); ctx.fillRect(-88 + dx * 0.2, ey + 31, 176, 5);
    ctx.fillStyle = 'rgba(120,95,60,0.22)'; ctx.fillRect(-60 + dx, ey + 8, 34, 4); ctx.fillRect(18 + dx, ey + 18, 30, 4);
    const kx = (yaw >= 0 ? 1 : -1) * 92;
    box(ctx, kx - 12, ey + 2, 26, 30, 24, '#D4C7A6', yaw); ctx.fillStyle = '#7A6542'; ctx.fillRect(kx - 12, ey + 2, 26, 4);
    ctx.fillStyle = '#CFC09C'; ctx.fillRect(kx - 4, ey + 32, 10, 26); ctx.fillRect(kx + 8, ey + 30, 9, 20);
  } else for (const sx of [-1, 1]) {
    const cx = sx * 42 + dx;
    if (closed) { ctx.fillStyle = ink; ctx.fillRect(cx - 20, ey + 22, 40, 9); ctx.fillRect(cx - 20, ey + 15, 8, 8); ctx.fillRect(cx + 12, ey + 15, 8, 8); continue; }
    const eh = Math.max(4, 50 * open), yy = ey + 16 - eh / 2 + (X.down ? 5 : 0);
    ctx.fillStyle = ink; ctx.fillRect(cx - ew / 2, yy, ew, eh);
    if (eh > 10) { const c = X.e > 1.1 ? 11 : 9; ctx.fillStyle = '#fff'; ctx.fillRect(cx + 3, yy + 5, c, c); ctx.fillRect(cx - 12, yy + eh - 12, 4, 4); }
    if (X.lid || open < 0.6) { ctx.fillStyle = shade(S.skin, 0.88); ctx.fillRect(cx - ew / 2 - 2, yy - 3, ew + 4, X.lid ? 18 : 7); }
    if (X.tear) { ctx.fillStyle = '#9FD8F0'; ctx.fillRect(cx + (sx > 0 ? 4 : -10), yy + eh + 4, 7, 16); }
    if (X.blush) { ctx.fillStyle = 'rgba(255,110,120,0.32)'; ctx.fillRect(cx - 18, yy + eh + 12, 36, 14); }
  }
  if (X.sweat) { ctx.fillStyle = '#A9DDF5'; ctx.fillRect(70 + dx * 0.3, ey - 30, 9, 18); ctx.fillRect(72 + dx * 0.3, ey - 36, 5, 6); }
  box(ctx, -11 + dx, ey + 22, 22, 26, 24, shade(S.skin, 0.93), yaw);
  const bh = (S.browH ?? 12) * 1.25, bw = (S.browW ?? 38) * 1.2;
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * 42 + dx, ey - 14 - X.r); ctx.rotate(sx * X.a);
    ctx.fillStyle = S.brow ?? S.hairCol; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-bw / 2, -bh / 2, bw, 3); ctx.restore();
  }
  const my = -H * (S.mouthY ?? 0.16), mc = S.mouthCol ?? '#4A2418', mxx = dx + (X.mx ?? 0);
  if (mouth > 0.04 || X.m === 'teeth') {
    const teeth = X.m === 'teeth', h = teeth ? 20 : 6 + mouth * 30, w = teeth ? 44 : 34 - mouth * 4;
    ctx.fillStyle = mc; ctx.fillRect(mxx - w / 2 - 3, my - 3, w + 6, h + 6);
    ctx.fillStyle = teeth ? '#fff' : mc; ctx.fillRect(mxx - w / 2, my, w, h);
    if (teeth) { ctx.fillStyle = mc; ctx.fillRect(mxx - w / 2, my + h / 2 - 1, w, 3); }
    else if (h > 16) { ctx.fillStyle = '#C85A5A'; ctx.fillRect(mxx - w / 2 + 4, my + h * 0.55, w - 8, h * 0.45); ctx.fillStyle = '#fff'; ctx.fillRect(mxx - w / 2, my, w, 5); }
  } else {
    ctx.fillStyle = mc; const mw = X.m === 'tiny' ? 14 : 28, k = X.mw ?? 1;
    if (X.m === 'smile') { ctx.fillRect(mxx - mw / 2, my + 2, mw, 6); ctx.fillRect(mxx - mw / 2 - 6, my - 4 * k, 7, 6); ctx.fillRect(mxx + mw / 2 - 1, my - 4 * k, 7, 6); }
    else if (X.m === 'frown') { ctx.fillRect(mxx - mw / 2, my, mw, 6); ctx.fillRect(mxx - mw / 2 - 5, my + 6 * k, 7, 6); ctx.fillRect(mxx + mw / 2 - 2, my + 6 * k, 7, 6); }
    else ctx.fillRect(mxx - mw / 2, my + 2, mw, 6);
  }
}

// Generic humanoid. S = spec. Feet center at origin; ~620px tall at scale 1.
export function drawHuman(ctx, t, p = {}, S) {
  const D = { legH: 190, torsoH: 198, headS: 232, torsoW: 150, armW: 46, upL: 92, foL: 88, ...(S.dims ?? {}) };
  const yaw = clamp(p.yaw ?? 0, -1, 1), po = p.pose ?? {}, expr = p.expr ?? 'neutral', seed = S.seed ?? 1;
  const ph = (t + seed * 0.37) % 4.3, blink = p.blink ?? (ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0);
  const id = Math.sin(t * 1.7 + seed) * 0.035, br = Math.sin(t * 2.3 + seed);
  const A = { armL: (po.armL ?? 0) + id, armR: (po.armR ?? 0) - id, elbowL: po.elbowL ?? 0.06, elbowR: po.elbowR ?? 0.06, legL: po.legL ?? 0, legR: po.legR ?? 0, lean: (po.lean ?? 0) + Math.sin(t * 0.9 + seed) * 0.008, headTilt: (po.headTilt ?? 0) + Math.sin(t * 1.1 + seed) * 0.015 };
  const { legH, torsoH, headS: H, torsoW: TW, armW: AW } = D;
  const g = { S, yaw, expr, mouth: p.mouth ?? 0, blink, eyes: p.eyes ?? 'open', H, dx: -yaw * 24, TW, torsoH, hair: p.hair ?? S.hairDefault, D, t, p };
  ctx.save(); ctx.translate(p.x ?? 0, (p.y ?? 0) + (p.offsetY ?? 0));
  const sc = p.scale ?? 1; ctx.scale((S.sx ?? 1) * sc * (p.flip ? -1 : 1), (S.sy ?? 1) * sc);
  if (p.shadow !== false) contactShadow(ctx, 130 * (S.sx ?? 1));
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * (TW * 0.2 + 2), -legH); ctx.rotate(sd < 0 ? A.legR : -A.legL);
    const lw = TW * 0.42, sh = 34;
    box(ctx, -lw / 2, 0, lw, legH - sh, 56, S.legs ?? S.skin, yaw, { tex: 1, seed: 11 + sd });
    if (S.legBand) box(ctx, -lw / 2 - 1, (legH - sh) * 0.55, lw + 2, 22, 58, S.legBand, yaw);
    box(ctx, -lw / 2 - 3, legH - sh, lw + 6, sh, 78, S.shoes ?? '#5A3A24', yaw, { tex: 1, seed: 21 });
    if (S.straps) { ctx.fillStyle = S.straps; ctx.fillRect(-lw / 2, legH - sh - 22, lw, 7); ctx.fillRect(-lw / 2, legH - sh - 40, lw, 7); }
    ctx.restore();
  }
  if (S.skirt) {
    const sk = S.skirt; box(ctx, -TW / 2 - 8, -legH - 6, TW + 16, sk.h + 6, 86, sk.col, yaw, { tex: 1, seed: 5 });
    if (sk.trim) { ctx.fillStyle = sk.trim; ctx.fillRect(-TW / 2 - 8, -legH + sk.h - 22, TW + 16, 16); stepTrim(ctx, -TW / 2 - 8, -legH + sk.h - 46, TW + 16, 18, sk.trim); }
  }
  ctx.save(); ctx.translate(0, -legH); ctx.rotate(A.lean);
  S.hairBack?.(ctx, g);
  const drawArm = (side) => {
    const sd = side === 'L' ? 1 : -1, a = side === 'L' ? A.armL : A.armR, e = side === 'L' ? A.elbowL : A.elbowR;
    ctx.save(); ctx.translate(sd * (TW / 2 + AW / 2 - 2), -torsoH + AW / 2 + 6); ctx.rotate(-sd * a);
    const sleeve = S.sleeve;
    box(ctx, -AW / 2, -AW / 2, AW, D.upL + AW / 2, 46, sleeve ?? S.skin, yaw, { tex: 1, seed: 31 });
    if (S.cuff) { ctx.fillStyle = S.cuff; ctx.fillRect(-AW / 2, -AW / 2 + 2, AW, 8); }
    ctx.translate(0, D.upL); ctx.rotate(sd * e);
    if (side === 'R' && S.spear && p.spear !== false) S.spear(ctx, g, D);
    box(ctx, -AW / 2, -AW / 2 + 2, AW, D.foL + AW / 2 - 2, 46, (sleeve && S.sleeveLen > 1) ? sleeve : S.skin, yaw, { tex: 1, seed: 41 });
    if (S.wrist && p.shackles !== false) { ctx.fillStyle = S.wrist; ctx.fillRect(-AW / 2 - 3, D.foL - 22, AW + 6, 14); ctx.fillStyle = '#9AA0A8'; ctx.fillRect(-AW / 2 - 3, D.foL - 22, AW + 6, 4); }
    box(ctx, -AW / 2 + 2, D.foL - 8, AW - 4, AW - 2, 40, S.skin, yaw);
    ctx.restore();
  };
  drawArm('R');
  box(ctx, -TW / 2, -torsoH, TW, torsoH, 84, S.torso, yaw, { tex: 1, seed: 2 });
  S.torsoExtra?.(ctx, g, D);
  drawArm('L');
  ctx.save(); ctx.translate(0, -torsoH + 8 + br * 1.2); ctx.rotate(A.headTilt);
  { const k = H / 160, gh = { ...g, H: 160 };
    ctx.save(); ctx.translate(0, -H); ctx.scale(k, k); ctx.translate(0, 160);
    S.headBack?.(ctx, gh);
    box(ctx, -80, -160, 160, 160, 147, S.skin, yaw);
    S.headPre?.(ctx, gh);
    drawFace(ctx, gh);
    S.headPost?.(ctx, gh);
    S.hairFront?.(ctx, gh);
    ctx.restore(); }
  ctx.restore();
  ctx.restore(); ctx.restore();
}
// shared hair cap helper
export function hairCap(ctx, g, col, o = {}) {
  const { H, yaw } = g, w = H + 14, dd = H * 0.98;
  box(ctx, -w / 2, -H - 16, w, o.top ?? 44, dd, col, yaw, { tex: 1, seed: o.seed ?? 9 });
  if (o.fringe !== 0) {
    const fh = o.fringe ?? 26; box(ctx, -H / 2 - 2, -H + 22, H + 4, fh, 20, col, yaw, { tex: 1, seed: 10 });
    if (o.uneven) { box(ctx, -H / 2 + 8, -H + 22 + fh, 30, 16, 18, col, yaw); box(ctx, 30, -H + 22 + fh, 36, 22, 18, col, yaw); }
  }
  const sl = o.side ?? 52;
  if (sl > 0) for (const sx of [-1, 1]) box(ctx, sx < 0 ? -H / 2 - 5 : H / 2 - 17, -H + 20, 22, sl + 20, 24, col, yaw, { tex: 1, seed: 12 + sx });
}
