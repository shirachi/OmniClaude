// Shared eternity world (sc02-sc04): the gold infinity. Pure function of global frame F (all shots draw identically).
// Low-res 180x320 world blitted at 6x. World units = low-res px at zoom 1; life-dot at the infinity crossing (0,0).
import { pixelLayer, px, sprite } from './pixel.mjs';
import { ICONS, scaleIcon } from './icons.mjs';

export const LY = 192, CXs = 90, BX = 0;
export const ECHO = { dotX: 90, lineY: 200, zoom: 1.15 };
const W = '#FFFFFF', CREAM = '#FFF3C4', GOLD2 = '#FFE58A', GOLD = '#FFC531', AMBER = '#FF9F43', AMB2 = '#C9821F', BROWN = '#7A4A1E';
const ROSE = '#F2C4A0', ROSE2 = '#D99A78', PALE = '#BFD4FF', BLUE = '#6E8FD8', DIM = '#3A4A7A', MUTE = '#8A93A8', MUTE2 = '#C9CEDB', NAVY = '#0C1330', INK = '#070B1E';
const TAU = Math.PI * 2, A0 = 80, K0 = 1.27;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mod = (a, n) => ((a % n) + n) % n;
const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const BGP = ['#070B1E', '#0B1130', '#121844', '#1A1A50', '#251D5A', '#322262', '#40286A'].map(hex);
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let BGIMG = null;

// 3x5 pixel font (only the glyphs we need)
const G = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111',
  Y: '101101010010010', O: '010101101101010', U: '101101101101111', R: '110101110101101', L: '100100100100111', I: '111010010010111', F: '111100110100100', E: '111100110100111', A: '010101111101101', S: '011100010001110', ',': '000000000010100', '?': '111001011000010', ' ': '000000000000000' };
const txtW = (s, k = 1) => (s.length * 4 - 1) * k;
export function txt(p, s, x, y, col, k = 1) { p.fillStyle = col; for (let c = 0; c < s.length; c++) { const g = G[s[c]]; if (!g) continue; for (let i = 0; i < 15; i++) if (g[i] === '1') p.fillRect(x + c * 4 * k + (i % 3) * k, y + Math.floor(i / 3) * k, k, k); } }
export const INF_GLYPH = ['.##.##.', '#..#..#', '#..#..#', '.##.##.'];
export const HEART = { frames: [['.oo...oo.', 'oWWo.oGGo', 'oWCGGGGAo', 'oCGGGGGAo', '.oGGGGAo.', '..oGGAo..', '...oAo...', '....o....']], palette: { o: AMBER, W, C: CREAM, G: GOLD2, A: GOLD } };

export function drawSpark(p, x, y, col = '#FFFFFF', halo = PALE) {
  px(p, x, y, col); p.globalAlpha *= 0.8; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(p, x + a, y + b, halo);
}

// hope branches (world units), all leave the dot upward inside the infinity's V, then arc clear of the lobes
const B1 = (u) => bez([0, 0], [-26, -56], [-46, -70], u);
const B2 = (k, u, F) => { const q = bez([0, 0], [18, -96], [124, -66 - 6 * k], u); const w = 3.2 * Math.sin(u * 11 + k * 1.7 + F / 22) * Math.min(1, u / 0.2) * u; return [q[0] + w * 0.4, q[1] + w]; };
const B3 = (u) => bez([0, 0], [30, -72], [110, -34], u);
const B4 = (u) => [0, -34 * u];

const CAMK = [[750, 5, -14, 1.0, 'inOutCubic'], [830, 0, 0, 1.0, 'inOutSine'], [918, 0, 0, 1.0, 'inOutCubic'], [966, 0, 8, 0.95, 'inOutSine'], [1062, 0, 8, 0.95, 'inOutCubic'],
  [1104, 0, -26, 1.0, 'inOutSine'], [1128, 0, -26, 1.0, 'inOutCubic'], [1156, 0, -36, 0.95, 'inOutSine'], [1206, 0, -38, 0.95, 'inOutCubic'], [1240, 0, -36, 0.95, 'inOutSine'],
  [1330, 0, -34, 0.95, 'inOutCubic'], [1372, 0, -30, 0.95, 'inOutSine'], [1500, 0, -28, 0.95, 'inOutCubic'], [1538, 0, -28, 0.95, 'inOutCubic'], [1580, 0, -8, 1.0, 'inOutSine'], [1630, 0, -8, 1.0, 'inOutCubic'], [1700, 0, -27, 1.0, 'inOutSine'], [1845, 0, -27, 1.0, 'inOutSine']];
function camAt(E, F) {
  if (F <= CAMK[0][0]) return { x: CAMK[0][1], y: CAMK[0][2], zoom: CAMK[0][3] };
  for (let i = 0; i < CAMK.length - 1; i++) { const A = CAMK[i], B = CAMK[i + 1]; if (F >= A[0] && F < B[0]) { const u = (E[A[4]] || E.inOutSine)((F - A[0]) / (B[0] - A[0])); return { x: A[1] + (B[1] - A[1]) * u, y: A[2] + (B[2] - A[2]) * u, zoom: A[3] + (B[3] - A[3]) * u }; } }
  const L = CAMK[CAMK.length - 1]; return { x: L[1], y: L[2], zoom: L[3] };
}
const NOPING = new Set(['e_drop', 'e_shrink', 'e_gold_streak', 'e_dot_center', 'e_ring', 'e_ring_pulse', 'e_stars', 'e_pullback2', 'e_boundary', 'e_cross1', 'e_cross2', 'e_cross3', 'e_scale', 'e_tip_good', 'e_tip_bad', 'e_cross', 'e_light_arrive', 'e_dot_warm', 'e_bow', 'e_scale_dissolve', 'e_rain1', 'e_rain2', 'e_rain3', 'e_gold_fade', 'e_last_dot', 'e_endcard', 'e_otherdots']);
const PING = { e_dust: [0, -20], e_s02b_in: [0, 0], e_fork1: B1(1), e_fork2: [70, -78], e_fork3: B3(1), e_fork4: B4(1), e_pan_b1: B1(0.5), e_paths: [90, -80], e_paths_glow: [60, -70], e_curve: [70, -56], e_fade_dark: B3(0.9), e_linger: B3(1), e_gold_rise: B4(1), e_light_start: [0, -86], e_light_mid: [0, -40], e_rain_start: [0, -40], e_rain_thin: [0, -40], e_s04a_in: [0, 0], e_dim: [0, 0], e_s04b_in: [0, 0] };

export function drawEternity(ctx, f, api) {
  const F = api.F, H = api.hash, E = api.ease, LC = api.lerpColor;
  const EV = {}; for (const e of api.timeline.events) EV[e.id] = e.frame;
  const since = (id) => F - EV[id];
  const sm = (a, b, e = 'inOutSine') => (E[e] || E.inOutSine)(cl((F - a) / (b - a)));
  const pulse = (id, T = 10) => (since(id) >= 0 ? Math.exp(-since(id) / T) : 0);
  const pop = (id, k = 170, c = 0.35) => (since(id) >= 0 ? api.spring(since(id), { k, c }) : 0);
  const cam = camAt(E, F), z = cam.zoom, sway = sm(762, 830);
  const ox = Math.round(90 - (cam.x + 0.6 * Math.sin(F / 71) * sway) * z), oy = Math.round(192 - (cam.y + 0.5 * Math.sin(F / 53) * sway) * z);
  const X = (wx) => ox + Math.round(wx * z), Y = (wy) => oy + Math.round(wy * z);
  const bA = 1 + 0.012 * Math.sin(F / 45), bK = 1 + 0.035 * Math.sin(F / 45 + 1.3);
  const inf = (t) => { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return [A0 * bA * c / d, A0 * bA * K0 * bK * s * c / d]; };
  const calm = sm(1640, 1664) * (0.75 + 0.25 * sm(1692, 1712));
  const inCalm = (y) => calm > 0.05 && y > 110 && y < 186;
  const bgk = 0.2 + 0.8 * sm(752, 806, 'outCubic');
  const h = F >= 826 ? Math.PI : Math.PI * (1 - Math.pow(1 - cl((F - 750) / 76), 2.2));
  const visT = (t) => Math.abs(mod(t + Math.PI, TAU) - Math.PI) <= h + 1e-9;
  const warm = sm(1470, 1494, 'outCubic');
  const brA = 1 - sm(1500, 1536);
  const dotX = X(0), dotY = Y(0);
  const glowsB = [], glows = [];
  let shield = null, dotDraw = null;
  const G1 = (x, y, rd, col, a) => glows.push([x, y, rd, col, a]);

  // ---------- background: navy warming to indigo-violet around the infinity, pixel god-rays, gold star field ----------
  pixelLayer(ctx, 'e_bg', (p) => {
    if (!BGIMG) BGIMG = p.createImageData(180, 320);
    const d = BGIMG.data, br = 1 + 0.025 * Math.sin(F / 50), rx = 124 * z * br, ry = 80 * z * br, rayA = 0.2 * sm(780, 840);
    const beams = []; for (let b = 0; b < 6; b++) beams.push([[-0.95, -0.55, -0.2, 0.16, 0.5, 0.88][b] + 0.05 * Math.sin(F / 83 + b * 1.7), 0.045 + 0.018 * Math.sin(F / 61 + b * 2.3)]);
    for (let y = 0; y < 320; y++) {
      const dy = (y - dotY) / ry, dy2 = dy * dy, vb = 0.08 + 0.12 * cl(1 - Math.abs(y - dotY) / 240);
      const cf = inCalm(y) ? 1 - 0.55 * calm * cl(Math.min(y - 110, 186 - y) / 10) : 1;
      for (let x = 0; x < 180; x++) {
        const dx = (x - dotX) / rx, e = dx * dx + dy2; let v = vb;
        if (e < 1) { const g = 1 - Math.sqrt(e); v += 0.82 * g * Math.sqrt(g); }
        if (rayA > 0 && y < dotY - 4 && cf === 1) {
          const ang = Math.atan2(x - dotX, dotY - y), fall = cl(1 - (dotY - y) / 230);
          for (let b = 0; b < 6; b++) { const da = Math.abs(ang - beams[b][0]); if (da < beams[b][1]) v += rayA * fall * (da < beams[b][1] * 0.5 ? 1 : 0.55); }
        }
        v *= bgk * cf;
        let L = Math.floor(v * 7 + BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5); L = L < 0 ? 0 : L > 6 ? 6 : L;
        const c = BGP[L], o = (y * 180 + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    p.putImageData(BGIMG, 0, 0);
    const sf = since('e_stars');
    for (let i = 0; i < 230; i++) {
      const dp = [0.15, 0.25, 0.4][i % 3];
      const x = Math.round(mod(H('sx', i) * 240 - cam.x * dp * z, 240) - 30), y = Math.round(mod(H('sy', i) * 380 - cam.y * dp * z, 380) - 30);
      if (x < 0 || x > 179 || y < 0 || y > 319 || inCalm(y)) continue;
      const born = 752 + H('sb', i) * 60; if (F < born) continue;
      const on = Math.floor((F + H('tp', i) * 90) / 2) % 9 === 0, r = H('sc', i), col = r < 0.42 ? GOLD2 : r < 0.66 ? W : r < 0.84 ? GOLD : ROSE;
      const ft = sf - H('sf', i) * 8, flare = i % 4 === 0 && ft >= 0 && ft < 16;
      p.globalAlpha = on || flare ? 1 : (0.3 + 0.45 * H('sa', i)) * cl((F - born) / 10); px(p, x, y, flare ? W : col);
      if ((on && i % 3 === 2) || flare) { p.globalAlpha = flare ? 0.8 * (1 - ft / 16) : 0.55; const c2 = flare ? GOLD2 : ROSE; px(p, x - 1, y, c2); px(p, x + 1, y, c2); px(p, x, y - 1, c2); px(p, x, y + 1, c2); if (flare && i % 8 === 0) { px(p, x - 2, y, GOLD); px(p, x + 2, y, GOLD); px(p, x, y - 2, GOLD); px(p, x, y + 2, GOLD); } }
    }
    p.globalAlpha = 1;
  });

  // soft glow behind the band (few sprites, low alpha: warmth, not haze)
  for (let i = 0; i < 12; i++) { const t = TAU * i / 12 + F * 0.004; if (!visT(t)) continue; const q = inf(t); glowsB.push([X(q[0]), Y(q[1]), 80 * z, GOLD, 0.07]); }
  for (const [gx, gy, rd, col, a] of glowsB) api.sprites.draw(ctx, api.sprites.glow(col, 96), gx * 6 + 3, gy * 6 + 3, rd / 96, a);

  // ---------- main pixel layer ----------
  pixelLayer(ctx, 'e_inf', (p) => {
    const ptsFor = (ta, tb) => { const n = Math.max(1, Math.ceil(Math.abs(tb - ta) * 112 * z)), out = []; let lx = 1e9, ly = 1e9; for (let i = 0; i <= n; i++) { const q = inf(ta + (tb - ta) * i / n), x = X(q[0]), y = Y(q[1]); if (x !== lx || y !== ly) { out.push(x, y); lx = x; ly = y; } } return out; };
    const stamp = (pts, r, col, a = 1) => {
      if (a <= 0.01) return; p.fillStyle = col; p.globalAlpha = Math.min(1, a); const rows = [];
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) { const h2 = r * r - dy * dy; if (h2 >= 0) rows.push(dy, Math.floor(Math.sqrt(h2))); }
      for (let i = 0; i < pts.length; i += 2) for (let j = 0; j < rows.length; j += 2) p.fillRect(pts[i] - rows[j + 1], pts[i + 1] + rows[j], 2 * rows[j + 1] + 1, 1);
    };
    const path = (fn, u0, u1, col, a, th = 1) => {
      if (a <= 0.01 || u1 <= u0) return; const n = Math.max(4, Math.ceil(200 * z * (u1 - u0))), P = [];
      for (let i = 0; i <= n; i++) { const q = fn(u0 + (u1 - u0) * i / n); P.push(X(q[0]), Y(q[1])); }
      p.globalAlpha = a * 0.75; p.fillStyle = INK; for (let i = 0; i < P.length; i += 2) p.fillRect(P[i], P[i + 1] + 1, th, 1);
      p.globalAlpha = a; p.fillStyle = col; for (let i = 0; i < P.length; i += 2) p.fillRect(P[i], P[i + 1], th, 1);
    };
    const plate = (x, y, w, hh, a, border = GOLD2) => { p.globalAlpha = 0.88 * a; p.fillStyle = NAVY; p.fillRect(x, y, w, hh); p.globalAlpha = a; p.fillStyle = border; p.fillRect(x, y - 1, w, 1); p.fillRect(x, y + hh, w, 1); p.fillRect(x - 1, y, 1, hh); p.fillRect(x + w, y, 1, hh); };
    const star4 = (x, y, r, col, a) => { p.globalAlpha = a; px(p, x, y, W); p.fillStyle = col; for (let k = 1; k <= r; k++) { p.globalAlpha = a * (1 - (k - 1) / (r + 1)); p.fillRect(x + k, y, 1, 1); p.fillRect(x - k, y, 1, 1); p.fillRect(x, y + k, 1, 1); p.fillRect(x, y - k, 1, 1); } };

    // ---- the infinity band ----
    const band = h >= Math.PI ? ptsFor(0, TAU) : ptsFor(-h, h);
    stamp(band, 5.6, ROSE2, 0.2);
    stamp(band, 4.2, AMB2); stamp(band, 3.4, AMBER); stamp(band, 2.5, GOLD); stamp(band, 1.5, GOLD2); stamp(band, 1.0, W, 0.95);
    if (h < Math.PI) { // fresh light near the racing heads
      stamp(ptsFor(h - 0.7, h), 1.6, W, 0.8); stamp(ptsFor(-h, -h + 0.7), 1.6, W, 0.8);
      const fl = 1 + 0.8 * pulse('e_gold_streak', 8);
      for (const sg of [1, -1]) { const q = inf(sg * h), hx = X(q[0]), hy = Y(q[1]); stamp([hx, hy], 3.6 * Math.min(1.3, fl), CREAM, 0.9); stamp([hx, hy], 2.2, W); G1(hx, hy, 120 * fl, W, 0.55); G1(hx, hy, 220, GOLD, 0.3); }
      for (let j = 0; j < 46; j++) { // spark trail shed by the heads (closed form)
        const fe = 750 + Math.floor(j * 1.7), age = F - fe; if (age < 0 || age > 18) continue;
        const he = Math.PI * (1 - Math.pow(1 - cl((fe - 750) / 76), 2.2)), q = inf((j % 2 ? 1 : -1) * he), an = H('hs', j) * TAU, v = 0.8 + 2.2 * H('hv', j), dd = v * (1 - Math.exp(-0.15 * age)) / 0.15;
        p.globalAlpha = 1 - age / 18; px(p, X(q[0]) + Math.cos(an) * dd, Y(q[1]) + Math.sin(an) * dd + 0.02 * age * age, j % 3 ? GOLD2 : W);
      }
    }
    // flowing pulses (one lap ~7.3 s), sparkles riding the curve
    for (let k = 0; k < 5; k++) {
      const tp = TAU * mod(F / 220 + k / 5, 1); if (!visT(tp)) continue;
      stamp(ptsFor(tp - 0.11, tp + 0.11), 2.3, CREAM, 0.85); stamp(ptsFor(tp - 0.05, tp + 0.05), 1.6, W);
      const q = inf(tp); G1(X(q[0]), Y(q[1]), 44 * z, CREAM, 0.2);
    }
    const WAVES = [['e_pullback2', 1], ['e_boundary', 1.2], ['e_light_arrive', 1.3], ['e_dot_warm', 1], ['e_endcard', 0.7], ['e_gold_fade', 0.8], ['e_last_dot', 0.9]];
    for (const [id, str] of WAVES) {
      const s = since(id); if (s < 0 || s > 48 || h < Math.PI) continue;
      const off = Math.PI / 2 * E.outCubic(s / 48), a = str * (1 - s / 48);
      for (const c0 of [Math.PI / 2, 1.5 * Math.PI]) for (const sg of [-1, 1]) { const tp = c0 + sg * off; stamp(ptsFor(tp - 0.08, tp + 0.08), 2.2, W, a); const q = inf(tp); G1(X(q[0]), Y(q[1]), 70, GOLD2, 0.4 * a); }
    }
    for (let i = 0; i < 44; i++) {
      const tt = TAU * mod(H('rp', i) + F / (170 + 160 * H('rs', i)), 1); if (!visT(tt)) continue;
      const q = inf(tt), q2 = inf(tt + 0.01), nx = -(q2[1] - q[1]), ny = q2[0] - q[0], nl = Math.hypot(nx, ny) || 1;
      const off = (H('rn', i) - 0.5) * 2 * (3 + 5 * H('rm', i)) * (0.7 + 0.3 * Math.sin(F / 17 + i));
      const x = X(q[0]) + Math.round(nx / nl * off), y = Y(q[1]) + Math.round(ny / nl * off);
      const on = Math.floor((F + H('rt', i) * 60) / 2) % 6 === 0;
      if (on) star4(x, y, 2, i % 3 ? GOLD2 : ROSE, 1); else { p.globalAlpha = 0.85; px(p, x, y, i % 3 === 0 ? ROSE : i % 3 === 1 ? CREAM : GOLD2); }
    }
    p.globalAlpha = 1;

    // ---- ignition at the earthly tip (f750, local only) + earthly line collapsing into the dot ----
    const t0 = F - 750;
    if (t0 >= 0 && t0 < 18) {
      const q = inf(0), tx = X(q[0]), ty = Y(q[1]), a = 1 - t0 / 18, L = 34 * E.outCubic(Math.min(1, (t0 + 1) / 6));
      for (let k = 0; k < 12; k++) { const an = k / 12 * TAU + 0.13, l = L * (0.5 + 0.5 * H('ray', k)); for (let r = 3; r < l; r++) { p.globalAlpha = a * (1 - r / l * 0.7); px(p, tx + Math.cos(an) * r, ty + Math.sin(an) * r, r < 8 ? W : k % 2 ? GOLD2 : GOLD); } }
      const rr = 3 + 26 * E.outCubic(cl(t0 / 16)), n = Math.ceil(rr * 6); for (let i = 0; i < n; i++) { const an = i / n * TAU; p.globalAlpha = a; px(p, tx + Math.cos(an) * rr, ty + Math.sin(an) * rr, i % 2 ? GOLD2 : W); }
      G1(tx, ty, 160 * (0.5 + 0.5 * a), GOLD2, 0.45 * a); G1(tx, ty, 70, W, 0.6 * a);
    }
    if (F < 800) {
      const e = E.inOutCubic(cl((F - 756) / 42)), x0 = X(-85 * (1 - e)), x1 = X(80 * (1 - e));
      p.globalAlpha = 0.9; p.fillStyle = LC('#A9B4C4', MUTE, e); p.fillRect(x0, dotY, Math.max(1, x1 - x0 + 1), 1);
    }

    // ---- n13: people of every colour walk to the infinity and join its flow ----
    const evs = [EV.e_cross1, EV.e_cross2, EV.e_cross3], PC = ['#4DD6C1', '#F2A0B8', '#FF9F43', '#B79CF2', '#9DB8F2', '#E8553F', '#C9CEDB', '#FFE58A', '#4DD6C1', '#F2A0B8'];
    if (F >= 966 && F < 1140) for (let i = 0; i < 9; i++) {
      const prim = i < 3, evf = prim ? evs[i] : 984 + Math.floor(H('pe', i) * 66), sp = 966 + i * 2;
      const tt = prim ? [0.55, 3.75, 1.05][i] : (H('pt', i) < 0.5 ? 0.25 + 1.1 * H('pu', i) : Math.PI + 0.25 + 1.1 * H('pu', i));
      const tq = inf(tt), sx0 = tq[0] + (H('px', i) - 0.5) * 30, sy0 = tq[1] + 50 + 18 * H('py', i);
      if (F <= evf) {
        const u = E.inOutSine(cl((F - sp) / (evf - sp))), wx = sx0 + (tq[0] - sx0) * u, wy = sy0 + (tq[1] + 6 - sy0) * u;
        const x = X(wx), y = Y(wy), fr = Math.floor(F / 4 + i) % 2, a = cl((F - sp) / 8), col = PC[i];
        const R2 = (cx2, cy2, w2, h2, c2) => { p.fillStyle = c2; p.fillRect(x + cx2 * 2, y + cy2 * 2, w2 * 2, h2 * 2); };
        p.globalAlpha = a; R2(0, -5, 1, 1, ROSE); R2(-1, -4, 3, 1, col); R2(0, -3, 1, 1, col); R2(-1 + fr * 2, -2, 1, 1, col); R2(1 - fr * 2, -2, 1, 1, LC(col, INK, 0.45));
        if (prim) G1(x, y - 2, 26, PALE, 0.3 * a);
      } else {
        const age = F - evf, fa = cl(1 - (age - 60) / 30), q = inf(tt + age * 0.022), x = X(q[0]), y = Y(q[1]);
        if (fa > 0) { star4(x, y, age < 10 ? 3 : 1, PC[i], fa); G1(x, y, prim ? 60 : 36, GOLD, 0.4 * fa); }
        if (age < 14) { const r = 2 + age * 1.3, n = Math.ceil(r * 5), jq = inf(tt); for (let k = 0; k < n; k++) { const an = k / n * TAU; p.globalAlpha = 1 - age / 14; px(p, X(jq[0]) + Math.cos(an) * r, Y(jq[1]) + Math.sin(an) * r, k % 2 ? PC[i] : W); } }
      }
    }
    p.globalAlpha = 1;
    // dust of light off the band (e_dust)
    { const s = since('e_dust'); if (s >= 0 && s < 60) for (let i = 0; i < 40; i++) { const q = inf(H('du', i) * TAU), v = 0.3 + 0.8 * H('dv', i), an = -Math.PI / 2 + (H('da', i) - 0.5) * 2.2; p.globalAlpha = cl(1.4 * (1 - s / 60)); px(p, X(q[0] + Math.cos(an) * v * s * 0.5), Y(q[1] + Math.sin(an) * v * s * 0.5), i % 2 ? GOLD2 : ROSE); } }

    // ---- the four hopes ----
    const grow = (id, dur = 28) => (F < EV[id] ? 0 : E.outCubic(cl((F - EV[id]) / dur)));
    if (F >= 1062 && brA > 0.01) {
      const fk = (id) => 0.6 + 0.4 * pulse(id, 14);
      // B1: good enough -> balance scale
      path(B1, 0, grow('e_fork1'), '#9DB8F2', 0.9 * brA * fk('e_fork1'));
      if (F >= EV.e_scale) {
        const tl = -1 * (F >= EV.e_tip_good ? api.spring(F - EV.e_tip_good, { k: 140, c: 0.3 }) : 0) + 1.8 * (F >= EV.e_tip_bad ? api.spring(F - EV.e_tip_bad, { k: 140, c: 0.3 }) : 0) + (F > 1190 ? 0.3 * Math.sin((F - 1190) / 8) : 0.12 * Math.sin(F / 7));
        const tc = cl(tl, -1.2, 1.2), def = scaleIcon(tc), k = 2, t = Math.round(tc * 3), drop = Math.round(8 * (1 - pop('e_scale', 200, 0.4)));
        const e1 = B1(1), ox2 = X(e1[0]) - 17, oy2 = Y(e1[1]) - 28 - drop, cr = F - 1508, a = F >= 1522 ? 0 : cl(since('e_scale') / 4) * brA;
        if (F >= 1522) { /* gone */ } else if (cr > 0) { for (let j = 0; j < def.h; j++) for (let i = 0; i < def.w; i++) { const ch = def.frames[0][j][i]; if (ch === '.' || H('cb', i, j) > 0.45) continue; const tq = cr * (0.6 + H('cv', i, j)); p.globalAlpha = a * cl(1 - cr / 14); p.fillStyle = def.palette[ch]; p.fillRect(ox2 + i * k + Math.round((H('cx', i, j) - 0.5) * tq), oy2 + j * k + Math.round(0.25 * tq * tq * 0.5), k, k); } p.globalAlpha = 1; } else {
        p.globalAlpha = a; p.fillStyle = INK; for (let j = 0; j < def.h; j++) for (let i = 0; i < def.w; i++) if (def.frames[0][j][i] !== '.') p.fillRect(ox2 + i * k + 1, oy2 + j * k + 1, k, k);
        sprite(p, def, ox2, oy2, { scale: k, alpha: a });
        p.globalAlpha = a; p.fillStyle = GOLD; p.fillRect(ox2, oy2 + (5 + t) * k, 3 * k, 3 * k); p.fillStyle = '#8A93A8'; p.fillRect(ox2 + 14 * k, oy2 + (5 - t) * k, 3 * k, 3 * k); }
        G1(X(e1[0]), oy2 + 14, 80, GOLD, 0.16 * a);
      }
      // B2: several soft winding paths + neutral signpost of winding arrows
      const C2 = ['#4DD6C1', '#B79CF2', '#9DB8F2', '#F2A0B8'], gp = F < EV.e_paths ? grow('e_fork2') * 0.25 : 0.25 + 0.75 * E.outCubic(cl((F - EV.e_paths) / 44));
      const glow2 = 0.25 * sm(1248, 1290), rec = 1 - 0.4 * sm(1290, 1350);
      for (let k = 0; k < 4; k++) path((u) => B2(k, u, F), 0, k === 3 && F >= EV.e_curve ? Math.min(gp, 0.62) : gp, C2[k], (0.6 + glow2) * brA * rec);
      if (F >= EV.e_paths) {
        const s = since('e_paths'), q = B2(1, 0.62, 0), bx = X(q[0]), by = Y(q[1]) - 1, lift = Math.round(10 * pop('e_paths', 220, 0.45)), a = cl(s / 5) * brA * rec;
        p.globalAlpha = a; p.fillStyle = MUTE; p.fillRect(bx, by - lift, 1, lift); plate(bx - 9, by - lift - 10, 19, 9, a, MUTE2);
        for (let r = 0; r < 3; r++) { p.fillStyle = C2[r]; p.globalAlpha = a; for (let i = 0; i < 12; i++) p.fillRect(bx - 7 + i, by - lift - 8 + r * 3 + Math.round(Math.sin(i * 0.9 + r * 1.3 + F / 8) * 0.8), 1, 1); p.fillRect(bx + 5, by - lift - 9 + r * 3, 1, 1); p.fillRect(bx + 5, by - lift - 7 + r * 3, 1, 1); }
      }
      if (F >= EV.e_curve) { const cu = E.inOutSine(cl((F - EV.e_curve) / 26)), a0 = B2(3, 0.62, F), b0 = B3(0.8); path((u) => bez(a0, [a0[0] + 18, a0[1] + 4], b0, u), 0, cu, C2[3], 0.7 * brA * rec); }
      // B3: path into darkness + dissolving "?" sign
      const fd = F >= EV.e_fade_dark ? cl((F - EV.e_fade_dark) / 40) : 0, g3 = grow('e_fork3');
      for (let i = 0; i <= 140; i++) { const u = g3 * i / 140, a = brA * 0.75 * cl(1 - fd * (0.9 + 1.5 * u)); if (a <= 0.02) continue; const q = B3(u); p.globalAlpha = a * 0.7; px(p, X(q[0]), Y(q[1]) + 1, INK); p.globalAlpha = a; px(p, X(q[0]), Y(q[1]), '#6B7BA8'); }
      if (F >= EV.e_curve) {
        const q = B3(1), qx = X(q[0]) - 3, qy = Y(q[1]) - 15, a = cl(since('e_curve') / 6) * brA * (F >= EV.e_linger ? cl(1 - (F - EV.e_linger) / 30) : 1);
        for (let i = 0; i < 15; i++) { const g = G['?'][i]; if (g !== '1') continue; const gx = i % 3, gy = Math.floor(i / 3); if (fd > 0 && H('qd', gx, gy) < fd * 0.8) { const tq = (fd - H('qd', gx, gy) / 0.8) * 40; p.globalAlpha = a * cl(1 - tq / 20); p.fillStyle = DIM; p.fillRect(qx + gx * 2 + Math.round(tq * 0.3), qy + gy * 2 + Math.round(tq * 0.5), 2, 2); continue; } p.globalAlpha = a; p.fillStyle = MUTE; p.fillRect(qx + gx * 2, qy + gy * 2, 2, 2); }
      }
      if (F >= EV.e_linger) { const q = B3(0.93), la = (0.45 + 0.35 * Math.sin(F / 9)) * brA * cl(1 - (F - 1372) / 30); p.globalAlpha = la; px(p, X(q[0]), Y(q[1]), '#9DB8F2'); G1(X(q[0]), Y(q[1]), 34, BLUE, 0.22 * la); }
      // B4: gold rises to the cross
      const g4 = grow('e_fork4'), rise = F >= EV.e_gold_rise ? E.inOutSine(cl((F - EV.e_gold_rise) / 34)) : 0;
      path(B4, 0, g4, PALE, 0.8 * brA);
      if (rise > 0) { path(B4, 0, rise, GOLD, brA, 2); const q = B4(rise); if (rise < 1) { star4(X(q[0]), Y(q[1]), 3, GOLD2, brA); G1(X(q[0]), Y(q[1]), 90, GOLD, 0.5 * brA); } }
      if (F >= EV.e_gold_rise + 20) { // small rise of light
        const ma = sm(EV.e_gold_rise + 20, EV.e_cross) * brA, mx = X(0), my = Y(-34) + 3;
        for (let dx = -18; dx <= 18; dx++) { const hh = Math.round(6 * (1 - (dx / 18) ** 2)); for (let j = 0; j <= hh; j++) { const y = my - hh + j; p.globalAlpha = ma * (1 - Math.abs(dx) / 22); p.fillStyle = j === 0 ? CREAM : j === 1 ? GOLD2 : BAY[(y & 3) * 4 + ((mx + dx) & 3)] < 9 ? GOLD : AMB2; p.fillRect(mx + dx, y, 1, 1); } }
        G1(mx, my - 2, 120, GOLD, 0.35 * ma);
      }
      // the cross
      if (F >= EV.e_cross - 8) {
        const s = since('e_cross'), cxs = X(0), ct = F < 1519 ? 0 : E.outCubic(cl((F - 1519) / 12)), by = Y(-34) + Math.round((dotY - 12 - Y(-34)) * ct), cA = F < 1531 ? 1 : 0, shk = 1 - 0.78 * ct;
        if (s < 0) { star4(cxs, by - 4, 2 + Math.round((s + 8) / 2), CREAM, cA); G1(cxs, by - 4, 60 + 8 * (s + 8), GOLD2, 0.4 * cA); }
        else {
          const Hc = Math.max(6, Math.round(76 * shk * pop('e_cross', 190, 0.42))), T = Math.max(3, Math.round(Hc / 6)), top = by - Hc, cyc = top + Math.round(Hc / 3);
          const bloom = sm(EV.e_cross_glow, EV.e_cross_glow + 30, 'outCubic'), rh = Math.round(Hc * 0.43 + 1.5 * Math.sin(F / 20));
          for (let ring = 0; ring < (bloom > 0.05 ? 2 : 1); ring++) { const R = rh + ring * 6, n = Math.ceil(R * 6.6); for (let i = 0; i < n; i++) { if ((i + (F >> 2) * (ring ? -1 : 1)) % 7 > (ring ? 2 : 4)) continue; const an = i / n * TAU; p.globalAlpha = (ring ? 0.45 * bloom : 0.55 + 0.35 * bloom) * cA; px(p, cxs + Math.cos(an) * R, cyc + Math.sin(an) * R, i % 2 ? GOLD2 : ROSE); } }
          for (let i = 0; i < 90 * bloom; i++) { const an = H('cg', i) * TAU, r = (T + 2) + H('cr', i) * (rh - T - 3); if (BAY[i & 15] > 6) continue; p.globalAlpha = 0.35 * cA; px(p, cxs + Math.cos(an) * r, cyc + Math.sin(an) * r, CREAM); }
          drawCross(p, H, cxs, by, Hc, s < 2, cA);
          { const pu = 0.75 + 0.25 * Math.sin(F / 14), nr = 6, R0 = rh + 1, L = 2 + Math.round(2 * pu); // crisp rays + halo
            for (let k = 0; k < nr; k++) { const an = -Math.PI / 2 + (k + 0.5) / nr * TAU + 0.08 * Math.sin(F / 40); for (let j = 0; j < L; j++) { p.globalAlpha = cA * bloom * (1 - j / (L + 1)) * 0.9; px(p, cxs + Math.cos(an) * (R0 + 4 + j), cyc + Math.sin(an) * (R0 + 4 + j), j ? GOLD2 : CREAM); } }
            for (let k = 0; k < 4; k++) { const ph = (Math.floor(F / 4) + k * 5) % 16; if (ph > 3) continue; const an = k * 1.7 + 0.5, r = Math.round(Hc * (0.2 + 0.25 * H('tw', k))), sx = Math.round(cxs + Math.cos(an) * (r + 6)), sy = Math.round(cyc + Math.sin(an) * (r + 6)); p.globalAlpha = cA; px(p, sx, sy, W); if (ph === 1 || ph === 2) for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { p.globalAlpha = cA * 0.7; px(p, sx + a2, sy + b2, GOLD2); } } }
          for (let k = 0; k < 7; k++) { const ph = Math.floor((F + k * 13) / 3) % 10; if (ph > 2) continue; const an = k / 7 * TAU + 0.4, r = rh + 3 + 5 * H('ck', k); star4(Math.round(cxs + Math.cos(an) * r), Math.round(cyc + Math.sin(an) * r), ph === 1 ? 3 : 2, GOLD2, cA); }
          G1(cxs, cyc, (150 + 170 * bloom) * shk, GOLD, (0.2 + 0.22 * bloom) * cA);
          if (s < 30) for (let i = 0; i < 30; i++) { const an = H('cb', i) * TAU, v = 0.6 + 2.6 * H('cv', i), dd = v * (1 - Math.exp(-0.09 * s)) / 0.09; p.globalAlpha = 1 - s / 30; px(p, cxs + Math.cos(an) * dd, cyc + Math.sin(an) * dd, i % 2 ? GOLD2 : W); }
          // n19: a heart of light leaves the cross and floats down to the dot
          if (F >= EV.e_light_start && F <= EV.e_light_arrive) {
            const u = E.inOutSine(cl((F - EV.e_light_start) / (EV.e_light_arrive - EV.e_light_start))), hy = Math.round(cyc + (dotY - 2 - cyc) * u), hx = cxs + Math.round(5 * Math.sin(u * Math.PI * 2) * (1 - u));
            for (let i = 0; i < 20; i++) { const tu = cl(u - 0.012 * i), ty = cyc + (dotY - cyc) * tu; p.globalAlpha = (1 - i / 20) * 0.9; px(p, cxs + Math.round(5 * Math.sin(tu * Math.PI * 2) * (1 - tu)) + Math.round((H('ht', i, F >> 1) - 0.5) * 6), ty, i % 2 ? GOLD2 : CREAM); }
            const beat = 1 + (Math.floor(F / 6) % 2 === 0 ? 0 : 0);
            sprite(p, HEART, hx - 9 * beat, hy - 8 * beat, { scale: 2 }); G1(hx, hy, 130, GOLD, 0.55); G1(hx, hy, 50, W, 0.4);
          }
        }
      }
    }

    if (F >= 1531 && F < 1545) { const sb = F - 1531, bx = dotX, byy = dotY - 20; for (let i = 0; i < 18; i++) { const an = H('sp', i) * TAU, v = 0.8 + 2.2 * H('spv', i), dd = v * (1 - Math.exp(-0.15 * sb)) / 0.15; p.globalAlpha = 1 - sb / 14; px(p, bx + Math.cos(an) * dd, byy + Math.sin(an) * dd * 0.8, i % 2 ? GOLD2 : W); } p.globalAlpha = 1; }
    // ---- n20: the gift box opens with light; the scale crumbles beside it ----
    if (F >= 1518 && F < 1600) {
      const g = pop('e_s03d_in', 200, 0.42), fa = 1 - sm(1584, 1598), bw = Math.max(2, Math.round(22 * g)), bh = Math.max(2, Math.round(14 * g));
      const x0 = dotX - (bw >> 1), yb = dotY - 8, y0 = yb - bh + 1, op = since('e_bow') >= 0 ? api.spring(since('e_bow'), { k: 160, c: 0.4 }) : 0;
      if (op > 0) { // light pouring out of the box
        const L = 34 * op;
        for (let k = 0; k < 9; k++) { const an = -Math.PI / 2 + (k - 4) * 0.2 + 0.03 * Math.sin(F / 9 + k); for (let r = 0; r < L * (0.6 + 0.4 * H('gr', k)); r++) { if (BAY[(r + k * 5) & 15] > 10) continue; p.globalAlpha = fa * (1 - r / L) * 0.9; px(p, dotX + Math.cos(an) * r, y0 - 1 + Math.sin(an) * r, k % 2 ? CREAM : GOLD2); } }
        G1(dotX, y0 - 4, 170 * op, GOLD2, 0.45 * fa); G1(dotX, y0, 60, W, 0.35 * fa);
        for (let i = 0; i < 16; i++) { const tt = mod(F - EV.e_bow - i * 3, 30); if (F - EV.e_bow < i * 3) continue; const sx = dotX + Math.round((H('gs', i) - 0.5) * 12 * (1 - tt / 30)), sy = y0 - 10 + Math.round((dotY - y0 + 10) * E.inQuad(tt / 30)); p.globalAlpha = fa * 0.9; px(p, sx, sy, i % 2 ? GOLD2 : W); }
      }
      p.globalAlpha = fa; p.fillStyle = BROWN; p.fillRect(x0 - 1, y0 - 1, bw + 2, bh + 2);
      p.fillStyle = ROSE2; p.fillRect(x0, y0, bw, bh); p.fillStyle = ROSE; p.fillRect(x0, y0, 2, bh); p.fillStyle = '#A8705A'; p.fillRect(x0 + bw - 2, y0, 2, bh); p.fillRect(x0, yb, bw, 1);
      const rb = Math.max(1, Math.round(4 * g)); p.fillStyle = GOLD; p.fillRect(dotX - (rb >> 1), y0, rb, bh); p.fillStyle = GOLD2; p.fillRect(dotX - (rb >> 1), y0, 1, bh);
      const lift = Math.round(12 * op), tilt = Math.round(3 * op), ly = y0 - 5 - lift;
      for (let i = -1; i <= bw; i++) { const yy = ly + Math.round(tilt * (i / bw)); p.fillStyle = BROWN; p.fillRect(x0 + i, yy - 1, 1, 6); p.fillStyle = i < 1 ? ROSE : i > bw - 3 ? '#A8705A' : ROSE2; p.fillRect(x0 + i, yy, 1, 4); if (Math.abs(x0 + i - dotX) <= (rb >> 1)) { p.fillStyle = GOLD; p.fillRect(x0 + i, yy, 1, 4); } }
      if (F >= EV.e_bow) { const sc = since('e_bow') < 3 ? 3 : 2; sprite(p, ICONS.bow, dotX - 5 * sc, ly - 9 * sc + 1 + Math.round(Math.sin(F / 10)), { scale: sc, palette: { o: AMB2, r: GOLD2 }, alpha: fa }); }
      // the scale, beside the gift, crumbles: grace is not earned
      if (false && F >= 1528) {
        const def = scaleIcon(0.15 * Math.sin(F / 9)), k = 2, sx0 = dotX - 60, sy0 = dotY - 30, a = cl((F - 1528) / 10) * fa, cs = since('e_scale_dissolve');
        for (let j = 0; j < def.h; j++) for (let i = 0; i < def.w; i++) {
          const ch = def.frames[0][j][i]; if (ch === '.') continue;
          const tq = cs - H('sd', i, j) * 14; let x = sx0 + i * k, y = sy0 + j * k, aa = a;
          if (tq > 0) { x += Math.round((H('sx2', i, j) - 0.5) * tq * 0.6); y += Math.round(0.5 * 0.3 * tq * tq); aa *= cl(1 - tq / 22); }
          if (aa <= 0.02) continue; p.globalAlpha = aa; p.fillStyle = tq > 0 ? (H('sc2', i, j) < 0.5 ? DIM : MUTE) : def.palette[ch]; p.fillRect(x, y, k, k);
        }
        if (cs < 0) { p.globalAlpha = a; p.fillStyle = GOLD; p.fillRect(sx0, sy0 + 5 * k, 3 * k, 3 * k); p.fillStyle = MUTE; p.fillRect(sx0 + 14 * k, sy0 + 5 * k, 3 * k, 3 * k); }
      }
      p.globalAlpha = 1;
    }

    // ---- n21: storm cloud rains on the dot; a soft shield of light keeps it glowing ----
    const stA = sm(1584, 1596) * (1 - sm(1646, 1672));
    if (stA > 0.01) {
      const cxc = dotX + Math.round(2 * Math.sin(F / 23)), cyc = dotY - 50 - Math.round(10 * sm(1646, 1672)), dens = F < 1644 ? sm(1590, 1610) : 1 - sm(1644, 1656);
      const sh = 15, shA = stA * (0.55 + 0.45 * Math.max(pulse('e_rain1', 6), pulse('e_rain2', 6), pulse('e_rain3', 6)));
      const surf = (x) => { const dx = x - dotX; return Math.abs(dx) <= sh ? dotY - Math.round(Math.sqrt(sh * sh - dx * dx)) : 999; };
      for (let i = 0; i < 46; i++) { // rain from the cloud only
        if (H('rv', i) > dens) continue;
        const x = cxc - 20 + Math.round(H('rx', i) * 40), ye = Math.min(surf(x), dotY + 14), per = Math.ceil((ye - cyc) / 5) + 4, t = mod(F + Math.floor(H('rq', i) * per), per), y = cyc + 6 + t * 5;
        if (y < ye) { p.globalAlpha = 0.9 * stA; px(p, x, y, PALE); px(p, x, y - 1, BLUE); px(p, x, y - 2, BLUE); px(p, x, y - 3, DIM); }
        else if (y < ye + 10) { const s = (y - ye) / 5; p.globalAlpha = 0.8 * stA * (1 - s / 2); px(p, x - 1 - s, ye - 1 - s, PALE); px(p, x + 1 + s, ye - 1 - s, PALE); }
      }
      for (const id of ['e_rain1', 'e_rain2', 'e_rain3']) { // aimed drops hit the shield over the dot
        const s = since(id), x = dotX + (id === 'e_rain2' ? -3 : id === 'e_rain3' ? 3 : 0), ye = surf(x);
        if (s <= 0 && s > -9) { const y = ye + s * 5; p.globalAlpha = stA; px(p, x, y, W); px(p, x, y - 1, PALE); px(p, x, y - 2, PALE); px(p, x, y - 3, BLUE); }
        if (s >= 0 && s < 12) for (let k = 0; k < 10; k++) { const an = -Math.PI + Math.PI * (k / 9), v = 1.4 + 1.2 * H(id, k); p.globalAlpha = stA * (1 - s / 12); px(p, x + Math.cos(an) * v * s, ye + Math.sin(an) * v * s + 0.2 * s * s, k % 2 ? GOLD2 : PALE); }
      }
      shield = [sh, shA];
      G1(dotX, dotY - 6, 90, GOLD2, 0.1 * shA);
      // cloud (union of discs, 3 tones)
      const blobs = [[-20, 3, 9], [-7, -3, 12], [8, -1, 11], [21, 3, 8], [0, 4, 10]];
      for (const [tone, dy] of [['#2A3358', 1], ['#4A5680', 0], ['#6E7FA8', -1]]) {
        p.globalAlpha = stA; p.fillStyle = tone;
        for (const [bx, by0, r] of blobs) { const rr = tone === '#6E7FA8' ? r - 2 : r; for (let j = -rr; j <= rr; j++) { const w = Math.floor(Math.sqrt(rr * rr - j * j)); if (tone !== '#2A3358' && j > (tone === '#4A5680' ? rr - 2 : -1)) continue; p.fillRect(cxc + bx - w, cyc + by0 + j + dy, 2 * w + 1, 1); } }
      }
      p.globalAlpha = 1;
    }

    // ---- the life dot (muted earthly life, later warmed to gold) ----
    if (F >= 790) {
      const s = since('e_dot_center'), dropHit = Math.max(pulse('e_rain1', 3), pulse('e_rain2', 3), pulse('e_rain3', 3)) > 0.6;
      const R = warm > 0.5 ? (dropHit ? 2 : 3) + (pulse('e_last_dot', 6) > 0.5 ? 1 : 0) : 1 + (s >= 0 && s < 5 ? 1 : 0);
      const a = cl((F - 790) / 6);
      dotDraw = (p) => {
      if (since('e_ring') >= 8 && F < 918) return; // magnifier shows the enlarged dot
      p.globalAlpha = 0.95 * a; if (warm > 0.5) { p.fillStyle = INK; for (let j = -R - 1; j <= R + 1; j++) { const w = Math.floor(Math.sqrt((R + 1.6) ** 2 - j * j)); p.fillRect(dotX - w, dotY + j, 2 * w + 1, 1); } } else { p.fillStyle = INK; for (let j = -R - 2; j <= R + 2; j++) { const w = Math.floor(Math.sqrt((R + 2.4) ** 2 - j * j)); p.fillRect(dotX - w, dotY + j, 2 * w + 1, 1); } }
      const cOut = LC(MUTE, GOLD, warm), cMid = LC(MUTE2, GOLD2, warm), cIn = LC(MUTE2, W, warm);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const m = Math.abs(i) + Math.abs(j); if (m > R) continue; p.globalAlpha = a; px(p, dotX + i, dotY + j, m === 0 ? cIn : m < R ? cMid : cOut); }
      if (warm > 0.5) { const tw = Math.floor(F / 3) % 8; if (tw < 3) { p.globalAlpha = 0.85; p.fillStyle = CREAM; const L = R + 2 + tw; p.fillRect(dotX - L, dotY, L - R - 1, 1); p.fillRect(dotX + R + 2, dotY, L - R - 1, 1); p.fillRect(dotX, dotY - L, 1, L - R - 1); p.fillRect(dotX, dotY + R + 2, 1, L - R - 1); } }
      if (shield) { const [sh, shA] = shield; for (let i = 0; i < 70; i++) { const an = Math.PI + Math.PI * i / 69; p.globalAlpha = shA * (0.55 + 0.45 * Math.sin(i * 0.45 - F / 4) ** 2); px(p, dotX + Math.cos(an) * sh, dotY + Math.sin(an) * sh, i % 3 ? GOLD2 : CREAM); if (i % 2 === 0) { p.globalAlpha *= 0.45; px(p, dotX + Math.cos(an) * (sh - 1), dotY + Math.sin(an) * (sh - 1), GOLD); } } }
      };
      if (s >= 0 && s < 22) for (let i = 0; i < 18; i++) { const an = H('dp', i) * TAU, v = 1 + 3 * H('dq', i), dd = v * (1 - Math.exp(-0.12 * s)) / 0.12; p.globalAlpha = 1 - s / 22; px(p, dotX + Math.cos(an) * dd, dotY + Math.sin(an) * dd, i % 2 ? MUTE2 : W); }
      const la = since('e_light_arrive'); if (la >= 0 && la < 34) for (let i = 0; i < 36; i++) { const an = H('la', i) * TAU, v = 0.8 + 3.4 * H('lv', i), dd = v * (1 - Math.exp(-0.08 * la)) / 0.08; p.globalAlpha = 1 - la / 34; px(p, dotX + Math.cos(an) * dd, dotY + Math.sin(an) * dd, i % 3 ? GOLD2 : W); }
      const gR = 46 + 60 * warm + 70 * pulse('e_dot_warm', 24) + 40 * pulse('e_light_arrive', 16), idle = 0.85 + 0.15 * Math.sin(F / 7);
      G1(dotX, dotY, gR, LC(PALE, GOLD, warm), (0.22 + 0.22 * warm) * idle * a);
    }

    // ---- n11: magnifier ring + "YOUR LIFE" label ----
    const mg = since('e_ring');
    if (mg >= 0 && F < 926) {
      const sc = E.outBack(cl(mg / 10)), fo = 1 - sm(896, 924), rr = Math.max(2, Math.round(13 * sc + 2 * pulse('e_ring_pulse', 6)));
      p.globalAlpha = fo * 0.35; for (let j = -rr; j <= rr; j++) { const w = Math.floor(Math.sqrt(rr * rr - j * j)); for (let i = -w; i <= w; i++) if (BAY[((dotY + j) & 3) * 4 + ((dotX + i) & 3)] < 3) px(p, dotX + i, dotY + j, CREAM); }
      if (sc > 0.6) { p.globalAlpha = fo; p.fillStyle = INK; for (let j = -5; j <= 5; j++) { const w = Math.floor(Math.sqrt(30 - j * j)); p.fillRect(dotX - w, dotY + j, 2 * w + 1, 1); } for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const m = Math.abs(i) + Math.abs(j); if (m > 3) continue; px(p, dotX + i, dotY + j, m === 0 ? MUTE2 : m < 3 ? MUTE2 : MUTE); } }
      for (const [r, c] of [[rr + 2, BROWN], [rr + 1, AMB2], [rr, GOLD2]]) { const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) { const an = i / n * TAU; p.globalAlpha = fo; px(p, dotX + Math.cos(an) * r, dotY + Math.sin(an) * r, c); } }
      for (let i = 0; i < 6; i++) { const an = -2.4 + i * 0.12; p.globalAlpha = fo; px(p, dotX + Math.cos(an) * (rr - 2), dotY + Math.sin(an) * (rr - 2), W); }
      for (let i = 0; i < Math.round(10 * sc); i++) { const d = rr + 3 + i; p.globalAlpha = fo; p.fillStyle = BROWN; p.fillRect(dotX + Math.round(d * 0.707) - 1, dotY + Math.round(d * 0.707), 3, 2); p.fillStyle = AMB2; p.fillRect(dotX + Math.round(d * 0.707), dotY + Math.round(d * 0.707), 2, 1); }
      const lb = since('e_ring') - 6;
      if (lb >= 0) { const ly = dotY - 46 + Math.round(5 * (1 - E.outBack(cl(lb / 10)))), la = fo * cl(lb / 5), s2 = 'YOUR LIFE', w = txtW(s2);
        p.globalAlpha = la; p.fillStyle = GOLD2; for (let y = ly + 10; y < dotY - rr - 3; y += 2) p.fillRect(dotX, y, 1, 1);
        plate(dotX - (w >> 1) - 3, ly, w + 6, 9, la); txt(p, s2, dotX - (w >> 1), ly + 2, W); }
    }
    // ---- n12: YEARS counter spinning 1 -> 1,000 -> 1,000,000 -> infinity ----
    if (F >= 897 && F < 968) {
      const a = cl((F - 897) / 5) * (1 - sm(956, 966)), cx = dotX, cy = Y(-56), stg = [[897, '1'], [912, '1,000'], [925, '1,000,000']];
      let s = '1'; for (const [f0, v] of stg) if (F >= f0) s = v;
      const nxt = stg.find(([f0]) => f0 > F), rolling = nxt && nxt[0] - F <= 4 || (F >= 934 && F < 939);
      if (rolling) s = s.replace(/\d/g, (m, i) => String(Math.floor(H('dg', i, F) * 10)));
      const isInf = F >= 939, w = isInf ? 21 : txtW(s, 2), pw = Math.max(w, txtW('YEARS')) + 10;
      plate(cx - (pw >> 1), cy - 9, pw, 21, a);
      if (isInf) { const sc = 3, bump = Math.round(2 * (1 - E.outBack(cl((F - 939) / 8)))); p.globalAlpha = a; p.fillStyle = GOLD; for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) if (INF_GLYPH[j][i] === '#') p.fillRect(cx - 10 + i * sc, cy - 7 + j * sc - bump, sc, sc); p.fillStyle = W; p.fillRect(cx - 7, cy - 4 - bump, 1, 1); p.fillRect(cx + 5, cy - 4 - bump, 1, 1); G1(cx, cy - 2, 70, GOLD, 0.3 * a); }
      else { p.globalAlpha = a; txt(p, s, cx - (w >> 1), cy - 7, rolling ? GOLD2 : W, 2); }
      p.globalAlpha = a; txt(p, 'YEARS', cx - (txtW('YEARS') >> 1), cy + 5, GOLD2);
    }
    p.globalAlpha = 1;
  });
  for (const [gx, gy, rd, col, a] of glows) if (a > 0.01) api.sprites.draw(ctx, api.sprites.glow(col, 96), gx * 6 + 3, gy * 6 + 3, rd / 96, Math.min(1, a));
  if (dotDraw) pixelLayer(ctx, 'e_dot', (p) => { dotDraw(p); p.globalAlpha = 1; });

  // ---------- fg: rising gold motes + event pings ----------
  pixelLayer(ctx, 'e_fg', (p) => {
    const n = F < 780 ? 10 : 56;
    for (let i = 0; i < n; i++) {
      const sp = 0.12 + 0.3 * H('ms', i), x = Math.round(mod(H('mx', i) * 200 - cam.x * z * 0.5 + 3 * Math.sin(F / 30 + i), 200) - 10), y = Math.round(mod(H('my', i) * 360 - F * sp - cam.y * z * 0.5, 360) - 20);
      if (inCalm(y) || x < 0 || x > 179) continue;
      const on = Math.floor((F + i * 5) / 3) % 5 === 0; p.globalAlpha = (on ? 0.95 : 0.5) * (F < 780 ? 0.4 : 1);
      px(p, x, y, i % 3 === 0 ? ROSE : i % 3 === 1 ? GOLD2 : GOLD); if (on && i % 4 === 0) { p.globalAlpha *= 0.5; px(p, x, y - 1, GOLD); px(p, x, y + 1, GOLD); }
    }
    for (const e of api.timeline.events) {
      if (e.frame < 750 || NOPING.has(e.id) || e.frame > F || F - e.frame > 11) continue;
      const t = F - e.frame, q = PING[e.id] ?? [0, 0], x = X(q[0]), y = Y(q[1]), r = 3 + t * 1.6, nn = Math.max(8, Math.ceil(r * 5));
      for (let i = 0; i < nn; i++) { if (i % 2) continue; const an = i / nn * TAU, yy = y + Math.sin(an) * r; if (inCalm(yy)) continue; p.globalAlpha = 0.8 * (1 - t / 12); px(p, x + Math.cos(an) * r, yy, e.kind === 'impact' ? W : GOLD2); }
    }
    p.globalAlpha = 1;
  });
}

// Latin cross, procedural pixel shading: crossbar at 1/3 height, crossbar width = H/1.6, beam = H/6.
export function drawCross(p, H, cx, by, Hc, flash, a) {
  const T = Math.max(3, Math.round(Hc / 6)), Wd = Math.round(Hc / 1.6), top = by - Hc;
  const ux0 = cx - (T >> 1), ux1 = ux0 + T - 1, cy0 = top + Math.round(Hc / 3) - (T >> 1), cy1 = cy0 + T - 1, bx0 = cx - (Wd >> 1), bx1 = bx0 + Wd - 1;
  const ins = (x, y) => (x >= ux0 && x <= ux1 && y >= top && y <= by) || (x >= bx0 && x <= bx1 && y >= cy0 && y <= cy1);
  p.save(); p.globalAlpha = a;
  for (let y = top - 1; y <= by + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
    let c;
    if (!ins(x, y)) { if (ins(x - 1, y) || ins(x + 1, y) || ins(x, y - 1) || ins(x, y + 1)) c = BROWN; else continue; }
    else if (flash) c = W;
    else if (!ins(x - 1, y) || !ins(x, y - 1)) c = W;
    else if (!ins(x + 1, y) || !ins(x, y + 1)) c = AMB2;
    else if (!ins(x + 2, y) || !ins(x, y + 2)) c = AMBER;
    else if (!ins(x - 2, y) || !ins(x, y - 2)) c = CREAM; // inner bevel line
    else { const inBar = y >= cy0 && y <= cy1, g = inBar ? H('cgb', Math.floor((x - cx) / 3), y - top) : H('cgu', x - cx, Math.floor((y - top) / 3)); c = x > cx + 1 && g < 0.5 ? '#EBAA2C' : g < 0.1 ? '#EBAA2C' : g > 0.93 ? GOLD2 : GOLD; }
    p.fillStyle = c; p.fillRect(x, y, 1, 1);
  }
  p.restore();
}

export function hitEvents(api) {
  const s = api.shot;
  for (const e of api.timeline.events) if (e.frame >= s.start && e.frame < s.end && api.since(e.id) === 0) api.hit(e.id);
}
