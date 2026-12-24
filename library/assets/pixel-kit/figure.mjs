// Parametric pixel figure: ONE character spec → front / side / back views, walk and idle frames, and faces driven by
// engine/lib/life.mjs channels (brow, inner, lids, squint, mouth, open, press, asym, lift, tint). Works from 12 px
// (silhouette) to 96 px (painterly) tall. The spec is the character's model sheet: keep it in bible/characters.json
// `pixel` so the hero looks identical in every shot (lint-pixel checks height and head ratio).
import { pixelLayer } from './pixel.mjs';

const DEF_PAL = {
  o: '#2A1B2E', s: '#F2C4A0', S: '#C98E72', L: '#FFE3C8', h: '#5A3A2A', H: '#3A2420', j: '#8A5A3A',
  c: '#4A6FB0', C: '#2E4880', k: '#7FA2DA', d: '#3A3A5A', D: '#26263E', e: '#1B1230', w: '#FFFFFF', m: '#5A1F2A', r: '#F07A8C',
  x: '#0B0B12', y: '#F6A655', p: '#8A5A3A', P: '#5A3A2A',
};
const SHADOW = { s: 'S', h: 'H', c: 'C', d: 'D', k: 'c', L: 's', j: 'h', p: 'P' };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const even = (v) => (v % 2 ? v + 1 : v);

/**
 * spec: { h: height px, headRatio: 0.15–0.5, pal: {code: hex}, outline: 'full'|'selout'|'none'|'silhouette',
 *         cape: bool, hairLen: 0–1 (hair down the sides), hood: bool, prop: null|'staff'|'lantern' }
 */
export function makeFigure(spec) {
  const S0 = { h: 32, headRatio: 0.3, outline: 'selout', cape: false, hairLen: 0.5, hood: false, prop: null, ...spec };
  const pal = { ...DEF_PAL, ...(spec.pal ?? {}) };
  const H = S0.h, headH = Math.max(4, Math.round(H * S0.headRatio)), headW = even(Math.max(4, Math.round(headH * 0.9)));
  const k = clamp(0.8 + (0.42 - S0.headRatio) * 3.7, 0.8, 1.9);
  const real = S0.headRatio < 0.3; // realistic proportions: tapered torso, thin separated legs, long arms
  const torsoW = even(Math.max(4, Math.round(headW * k))), armW = real ? Math.max(2, Math.round(torsoW * 0.17)) : Math.max(1, Math.round(torsoW * 0.2));
  const torsoH = Math.max(2, Math.round((H - headH) * (real ? 0.42 : 0.5))), legH = H - headH - torsoH;
  const waistIn = real ? Math.max(1, Math.round(torsoW * 0.14)) : 0;
  const legW = real ? Math.max(2, Math.round(torsoW * 0.3)) : Math.max(1, torsoW / 2 - (torsoW >= 8 ? 1 : 0));
  const armGap = torsoW >= 8 ? 1 : 0;
  const W = Math.max(headW, torsoW + 2 * armW) + 8 + (S0.prop ? 4 : 0), GH = H + 4;
  const cache = new Map();

  function build(o) {
    const { view = 'front', frame = null, walkFrames = 6, face = {}, lids = 0, gaze = [0, 0], breath = 0, pose = {}, arms = 'down' } = o;
    const g = Array.from({ length: GH }, () => Array(W).fill('.'));
    const cx = W >> 1;
    const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < GH) g[y][x] = c; };
    const get = (x, y) => (x >= 0 && x < W && y >= 0 && y < GH ? g[y][x] : '.');
    // shaded rect: light from the top-left → right ~30% shadow, top-left pixel light
    const part = (x0, y0, w, h, c, o2 = {}) => {
      const sh = o2.flat ? 0 : Math.max(w >= 4 ? 1 : 0, Math.floor(w * 0.3));
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x0 + i, y0 + j, i >= w - sh ? (SHADOW[c] ?? c) : c);
      if (!o2.flat && w >= 4 && h >= 3 && o2.light) set(x0, y0, o2.light);
    };
    const N = Math.max(2, walkFrames), ph = frame == null ? null : ((frame % N) + N) % N, ang = ph == null ? 0 : (2 * Math.PI * ph) / N;
    const bob = ph != null && Math.abs(Math.sin(ang)) < 0.5 ? 0 : ph != null ? 1 : 0; // up on passing frames
    const up = (breath > 0.5 ? 1 : 0) + (ph != null ? bob : 0), squat = (pose.cog ?? 0) < -0.3 ? 1 : 0;
    const feetY = GH - 2, legTop = feetY - legH + 1 + squat;
    const torsoTop = legTop - torsoH - up + squat, headTop = torsoTop - headH;
    const tL = cx - torsoW / 2, hL = cx - headW / 2;

    // ---- legs
    if (view === 'side') {
      const stride = Math.max(1, Math.round(legH * 0.35)), dx = ph == null ? 0 : Math.round(Math.sin(ang) * stride);
      const lw = Math.max(1, Math.round(legW * 0.8)), lx = cx - (lw >> 1);
      part(lx - dx, legTop, lw, legH - (ph != null && dx < 0 ? 0 : 0), 'D', { flat: true });
      part(lx + dx, legTop, lw, legH, 'd', { flat: true });
    } else {
      const lift = Math.max(1, Math.round(legH * 0.15));
      const la = ph == null ? 0 : Math.round(Math.max(0, Math.sin(ang)) * lift), ra = ph == null ? 0 : Math.round(Math.max(0, -Math.sin(ang)) * lift);
      part(tL + waistIn, legTop, legW, legH - squat - la, 'd', { flat: legW < 3 });
      part(tL + torsoW - waistIn - legW, legTop, legW, legH - squat - ra, 'd', { flat: legW < 3 });
      if (legH >= 6) for (const lx of [tL + waistIn, tL + torsoW - waistIn - legW]) for (let i = 0; i < legW; i++) { const fy = feetY - (lx === tL + waistIn ? la : ra); if (fy >= legTop) set(lx + i, fy, 'D'); }
    }
    // ---- cape behind the torso
    if (S0.cape && view !== 'side') for (let j = 0; j < torsoH + Math.round(legH * 0.6); j++) for (let i = -1; i <= torsoW; i++) if (view === 'back' || i < 0 || i >= torsoW) set(tL + i, torsoTop + 1 + j, view === 'back' ? (i >= torsoW - 2 ? 'C' : 'c') : 'C');
    if (S0.cape && view === 'side') for (let j = 0; j < torsoH + Math.round(legH * 0.6); j++) set(cx - (torsoW >> 2) - 2 - (j > torsoH && ph != null ? (ph & 1) : 0), torsoTop + 1 + j, 'C');
    // ---- torso
    if (view === 'side') part(cx - (torsoW >> 2) - 1, torsoTop, Math.max(2, (torsoW >> 1) + 1), torsoH, 'c', { light: 'k' });
    else {
      part(tL, torsoTop, torsoW, torsoH, 'c', { light: 'k' });
      if (waistIn) for (let j = 0; j < torsoH; j++) { const t = (j - torsoH * 0.35) / (torsoH * 0.65), inset = t > 0 ? Math.round(t * waistIn) : 0; for (let i = 0; i < inset; i++) { set(tL + i, torsoTop + j, '.'); set(tL + torsoW - 1 - i, torsoTop + j, '.'); } }
    }
    // ---- arms
    const armUp = (pose.shoulders ?? 0) > 0.4 || arms === 'up' ? 1 : 0, out = (pose.open ?? 0) > 0.6 || arms === 'out' ? 1 : 0;
    const al = real ? torsoH + Math.round(legH * 0.3) : Math.max(2, torsoH - 1);
    if (view === 'side') {
      const sw = ph == null ? 0 : Math.round(-Math.sin(ang) * Math.max(1, Math.round(al * 0.3)));
      const ax = cx - 1 + sw; part(ax, torsoTop + 1 - armUp, armW, al, 'C', { flat: true }); set(ax, torsoTop + al + 1 - armUp, 's');
    } else if (arms === 'up') {
      for (const s of [-1, 1]) { const ax = s < 0 ? tL - armW : tL + torsoW; part(ax, torsoTop - al + 2, armW, al, s < 0 ? 'c' : 'C', { flat: true }); set(ax, torsoTop - al + 1, 's'); }
    } else {
      const swL = ph == null ? 0 : Math.round(-Math.sin(ang)), swR = -swL;
      const ag = armGap + out, aL = tL - armW - ag, aR = tL + torsoW + ag, yL = torsoTop + 1 - armUp + Math.max(0, swL), yR = torsoTop + 1 - armUp + Math.max(0, swR);
      part(aL, yL, armW, al, armGap ? 'c' : 'C', { flat: true }); part(aR, yR, armW, al, 'C', { flat: true });
      if (armGap) { for (let j = 0; j < 2; j++) { set(aL + armW, yL + j, 'c'); set(aR - 1, yR + j, 'C'); } } // shoulders join the torso
      for (let i = 0; i < armW; i++) { set(aL + i, yL + al, 's'); set(aR + i, yR + al, 'S'); }
    }
    // ---- prop
    if (S0.prop === 'staff') for (let y = torsoTop - 3; y <= feetY; y++) set(tL + torsoW + armW + 1 + out, y, 'p');
    if (S0.prop === 'lantern') { const lx = tL + torsoW + armW + out, ly = torsoTop + al + 1; set(lx, ly, 'p'); for (let j = 1; j <= 3; j++) for (let i = -1; i <= 1; i++) set(lx + i, ly + j, j === 2 && i === 0 ? 'w' : 'y'); }
    // ---- head
    const corner = headW >= 6;
    for (let j = 0; j < headH; j++) for (let i = 0; i < headW; i++) {
      if (corner && (j === 0 || j === headH - 1) && (i === 0 || i === headW - 1)) continue;
      set(hL + i, headTop + j, i >= headW - Math.max(1, Math.floor(headW * 0.18)) ? 'S' : 's');
    }
    // hair / hood
    const hairRows = Math.max(1, Math.round(headH * (S0.hood ? 0.45 : 0.32)));
    const sideRows = Math.round(headH * (S0.hood ? 0.95 : 0.3 + S0.hairLen * 0.5));
    const HC = S0.hood ? 'c' : 'h', HS = S0.hood ? 'C' : 'H', HL = S0.hood ? 'k' : 'j';
    if (view === 'back') {
      for (let j = 0; j < headH; j++) for (let i = 0; i < headW; i++) if (get(hL + i, headTop + j) !== '.') set(hL + i, headTop + j, i >= headW - Math.max(1, headW >> 2) ? HS : HC);
    } else if (view === 'side') {
      for (let j = 0; j < headH; j++) for (let i = 0; i < headW; i++) if (get(hL + i, headTop + j) !== '.' && (j < hairRows || (i < headW * 0.5 && j < sideRows))) set(hL + i, headTop + j, i < 2 ? HS : HC);
      if (headW >= 8) set(hL + headW, headTop + Math.round(headH * 0.62), 's'); // nose
    } else {
      for (let j = 0; j < headH; j++) for (let i = 0; i < headW; i++) {
        if (get(hL + i, headTop + j) === '.') continue;
        if (j < hairRows || ((i === 0 || i === headW - 1 || (S0.hood && (i === 1 || i === headW - 2))) && j < sideRows)) set(hL + i, headTop + j, i >= headW - Math.max(1, headW >> 2) ? HS : HC);
      }
      if (headW >= 8 && !S0.hood) { set(hL + 2, headTop + 1, HL); set(hL + 3, headTop + 1, HL); }
    }
    if (S0.hood && view !== 'back') { for (let i = -1; i <= headW; i++) set(hL + i, headTop - 1, i < 0 || i === headW ? '.' : HC); }
    // ---- face (front and side)
    if (view !== 'back') {
      const lift = (face.lift ?? 0) < -0.3 ? 1 : (face.lift ?? 0) > 0.35 && headH >= 10 ? -1 : 0;
      const eh0 = headH >= 22 ? 4 : headH >= 12 ? 3 : headH >= 7 ? 2 : 1, ew = headW >= 16 ? 2 : 1;
      const closure = clamp((face.lids ?? 0.15) * 0.7 + (lids ?? 0));
      let eh = Math.round(eh0 * (1 - closure)) - Math.round((face.squint ?? 0) * eh0 * 0.5);
      if ((face.lids ?? 0.15) < 0.05 && headH >= 12) eh = Math.max(eh, eh0); // wide
      const ey = headTop + Math.round(headH * 0.62) + lift, d = Math.max(1, Math.round(headW * 0.2));
      const gx = Math.abs(gaze[0]) > 0.5 ? Math.sign(gaze[0]) : 0;
      const eyesX = view === 'side' ? [hL + headW - 2 - (ew - 1)] : [cx - d - ew, cx + d];
      for (const ex of eyesX) {
        if (eh <= 0) { for (let i = 0; i < ew; i++) set(ex + i, ey, headH >= 10 ? 'H' : 'e'); continue; }
        for (let j = 0; j < eh; j++) for (let i = 0; i < ew; i++) set(ex + i + (ew === 1 && headW >= 10 ? gx : 0), ey - j, 'e');
        if (ew >= 2 && eh >= 3) set(ex + (gx > 0 ? 1 : 0), ey - eh + 1, 'w');
        else if (eh >= 3) set(ex, ey - eh + 1, 'w');
      }
      // brows
      if (headH >= 8) {
        const b = face.brow ?? 0, inner = face.inner ?? 0;
        const by = ey - eh0 - 1 - (b > 0.35 ? 1 : 0) + (b < -0.35 ? 1 : 0);
        for (const [n, ex] of eyesX.entries()) {
          const towardCenter = view === 'side' ? -1 : n === 0 ? 1 : -1;
          const outerX = towardCenter > 0 ? ex - (headW >= 12 ? 1 : 0) : ex + ew - 1 + (headW >= 12 ? 1 : 0);
          const innerX = towardCenter > 0 ? ex + ew - 1 : ex;
          const innerY = by - (inner > 0.5 ? 1 : 0) + (b < -0.5 ? 1 : 0);
          const asymY = (face.asym ?? 0) > 0.4 && n === 1 ? -1 : 0;
          set(outerX, by + asymY, HS); set(innerX, innerY + asymY, HS);
          if (headW >= 14) set(Math.round((outerX + innerX) / 2), Math.round((by + innerY) / 2) + asymY, HS);
        }
      }
      // mouth
      const my = Math.min(headTop + headH - 2, Math.max(ey + 2, headTop + Math.round(headH * 0.84))) + lift;
      let mw = Math.max(1, Math.round(headW * 0.26)); mw = Math.max(1, mw - Math.round((face.press ?? 0) * mw * 0.5));
      const mL = view === 'side' ? hL + headW - mw - 1 : cx - Math.ceil(mw / 2), mo = face.mouth ?? 0, open = face.open ?? 0;
      const oh = open > 0.25 ? Math.max(1, Math.round(open * Math.max(1, headH * 0.16))) : 0;
      for (let i = 0; i < mw; i++) {
        const edge = i === 0 || i === mw - 1, asym = (face.asym ?? 0) > 0.4 && i === mw - 1 ? -1 : 0;
        const y = my + (edge && mw >= 3 ? (mo > 0.3 ? -1 : mo < -0.3 ? 1 : 0) : 0) + asym;
        set(mL + i, y, 'm');
        for (let j = 1; j <= oh; j++) if (!edge || mw < 3) set(mL + i, y + j, 'm');
      }
      if (headW >= 10 && ['rosy', 'gold', 'red'].includes(face.tint) && view === 'front') { set(cx - d - ew - 1, ey + 1, 'r'); set(cx + d + ew, ey + 1, 'r'); }
    }
    // ---- outline pass
    const src = g.map((r) => r.slice()), filled = (x, y) => x >= 0 && x < W && y >= 0 && y < GH && src[y][x] !== '.';
    if (S0.outline === 'silhouette') {
      for (let y = 0; y < GH; y++) for (let x = 0; x < W; x++) if (src[y][x] !== '.' && !'wy'.includes(src[y][x])) g[y][x] = 'x';
    } else if (S0.outline !== 'none') {
      for (let y = 0; y < GH; y++) for (let x = 0; x < W; x++) {
        if (filled(x, y)) continue;
        const nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].find(([a, b]) => filled(a, b));
        if (!nb) continue;
        if (S0.outline === 'selout' && (nb[0] > x || nb[1] > y)) { const m = src[nb[1]][nb[0]]; g[y][x] = SHADOW[m] && SHADOW[m] !== m ? SHADOW[m] : 'o'; }
        else g[y][x] = 'o';
      }
    }
    return g;
  }

  function key(o) {
    const f = o.face ?? {}, r = (v) => Math.round((v ?? 0) * 10);
    return [o.view, o.frame, o.walkFrames, r(f.brow), r(f.inner), r(f.lids), r(f.squint), r(f.mouth), r(f.open), r(f.press), r(f.asym), r(f.lift), f.tint, r(o.lids), Math.sign(Math.round(o.gaze?.[0] ?? 0)), o.breath > 0.5 ? 1 : 0, r(o.pose?.cog), r(o.pose?.shoulders), r(o.pose?.open), o.arms].join(',');
  }
  /** Draw with feet at (x, feetY) in buffer pixels. o: view, frame, walkFrames, face, lids, gaze, breath, pose, arms, flip, flash, palette */
  function draw(p, x, feetY, o = {}) {
    const k2 = key(o); let g = cache.get(k2);
    if (!g) { g = build(o); if (cache.size > 400) cache.clear(); cache.set(k2, g); }
    const P = { ...pal, ...(o.palette ?? {}) }, x0 = Math.round(x) - (W >> 1), y0 = Math.round(feetY) - (GH - 2);
    for (let j = 0; j < GH; j++) for (let i = 0; i < W; i++) {
      const c = g[j][o.flip ? W - 1 - i : i]; if (c === '.') continue;
      p.fillStyle = o.flash ?? P[c] ?? '#FF00FF'; p.fillRect(x0 + i, y0 + j, 1, 1);
    }
  }
  return { spec: S0, h: H, headH, headW, torsoW, w: W, gridH: GH, draw, palette: pal };
}

export const preview = { params: {}, size: 200 };
export function draw(ctx, t, params = {}) {
  const fig = makeFigure({ h: 32, headRatio: 0.38, cape: true });
  ctx.save(); ctx.translate(-100, -100);
  pixelLayer(ctx, 'figpv', (p) => {
    p.fillStyle = '#E8DCC8'; p.fillRect(0, 0, 50, 50);
    fig.draw(p, 13, 44, { view: 'front', face: { mouth: 0.6 } }); fig.draw(p, 37, 44, { view: 'side', frame: 1 });
  }, { scale: 4, w: 50, h: 50 });
  ctx.restore();
}
