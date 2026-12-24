// heavens-declare camera trajectory (owner: Agent 2), blueprint v2 + prototype QA fixes (P2 P3 P4 P6 P9 P10 P11). PURE ESM: no three, no DOM.
// One closed-form function cam(t), t in reel seconds, period T. Origin = C (the scroller's chest on the couch). Y up = the orbit axis. Units: metres (float64).
// position = r (cos el cos th, sin el, cos el sin th);  th = TH0 + 2 pi 4 t / T (never eased);  log10 r = periodic piecewise-linear skeleton + Hann-kernel corner blends (C3).
export const T = 56.0594, TURNS = 4, D2R = Math.PI / 180;
export const FOV = 60;                                        // one constant vertical field of view (36 deg horizontal)
export const TH0_DEG = 50, TH0 = TH0_DEG * D2R;               // azimuth at t = 0. The scroller faces +x (azimuth 0 = TH0 - 50), so frame 0 is a three-quarter front.
export const AU = 1.495978707e11, LY = 9.4607e15, RE = 6.371e6; // facts.md constants (m)
export const KLY = 1e3 * LY, GLY = 1e9 * LY;
export const GROUND_Y = -1.0;                                 // floor / town ground level (m) relative to C (seated chest ~1 m above the floor)
export const N60 = 3364;                                      // frames at 60 fps
export const timeOfFrame = (F, N) => ((((F % N) + N) % N) * T) / N; // t = k T / N: the frame grid closes exactly, frame N == frame 0
export const azDeg = (t) => TH0_DEG + (360 * TURNS * t) / T;  // unwrapped azimuth (deg)
const PI = Math.PI, lg = Math.log10;
export const dir = (azD, elD) => [Math.cos(elD * D2R) * Math.cos(azD * D2R), Math.sin(elD * D2R), Math.cos(elD * D2R) * Math.sin(azD * D2R)];
const mul = (v, s) => [v[0] * s, v[1] * s, v[2] * s];

// ---- fixed world landmarks (metres from C). The single source of truth for Agents 2 and 3. Distances are true, directions are schematic. ----
export const SUN_AZ = TH0_DEG + 165, SUN_EL = 9;              // deg, trajectory convention (cos az, sin az on x,z). Kit look(): sunAz = 90 - SUN_AZ, sunElev = SUN_EL.
export const SUN_DIR = dir(SUN_AZ, SUN_EL);                   // unit vector from C toward the Sun, fixed for the whole reel
// ecliptic stand-in: the plane through C and the Sun whose normal is closest to the axis; ECL_B is the in-plane unit vector 90 deg from the Sun
export const ECL_N = (() => { const s = SUN_DIR, d = s[1], n = [-d * s[0], 1 - d * s[1], -d * s[2]], l = Math.hypot(...n); return n.map((v) => v / l); })();
export const ECL_B = [ECL_N[1] * SUN_DIR[2] - ECL_N[2] * SUN_DIR[1], ECL_N[2] * SUN_DIR[0] - ECL_N[0] * SUN_DIR[2], ECL_N[0] * SUN_DIR[1] - ECL_N[1] * SUN_DIR[0]];
export const inEcl = (deg, d) => SUN_DIR.map((v, i) => (v * Math.cos(deg * D2R) + ECL_B[i] * Math.sin(deg * D2R)) * d);
export const MOON_DEG = -50;                                  // the Moon sits 50 deg off the Sun line on its orbit ring (keeps it below the top-bar zone while in frame)
export const LM = {
  C: [0, 0, 0],
  earth: [0, -RE + GROUND_Y, 0],                              // Earth centre: straight down the axis
  sun: mul(SUN_DIR, AU),
  moon: inEcl(MOON_DEG, 3.844e8),
  bh1: mul(dir(TH0_DEG + 200, -76), 1560 * LY),               // Gaia BH1 marker, 1,560 ly from HOME, near the down-axis so it stays 4-12 deg from HOME through H5
  gal: mul(dir(TH0_DEG + 78.5, 0), 26e3 * LY),                // galactic centre: on the camera's side of HOME when H6 ends (45.1 s), so the framing releases without a pan
  cross: [0, 0, 0],                                           // the cross intersection is HOME: upright = the axis, crossbar along CROSS_BAR; the fall goes through it
};
export const T_CROSS_FACE = 50.8;                             // blueprint section 13c: the crossbar is face-on to the camera at 50.8 s, mid-verse (was 52.6, section 9)
export const CROSS_BAR = dir(azDeg(T_CROSS_FACE) + 90, 0);    // horizontal unit vector along the crossbar

// ---- periodic smoothed-skeleton curve: corners [t, value, h]; blend lives in [t-h, t+h]; outside the blends the curve is exactly the straight line ----
const eH = (x, h, o) => {
  if (x <= -h || x >= h) return 0;
  if (o === 0) return x / 2 + (x * x) / (4 * h) - (h * Math.cos((PI * x) / h)) / (2 * PI * PI) + h / 4 - h / (2 * PI * PI) - (x >= 0 ? x : 0);
  if (o === 1) return 0.5 + x / (2 * h) + Math.sin((PI * x) / h) / (2 * PI) - (x >= 0 ? 1 : 0);
  return (1 + Math.cos((PI * x) / h)) / (2 * h);
};
export function curve(corners, P = T) {
  const n = corners.length;
  const s = corners.map((a, k) => { const b = corners[(k + 1) % n]; return (b[1] - a[1]) / ((k + 1 < n ? b[0] : b[0] + P) - a[0]); });
  const ds = s.map((v, k) => v - s[(k + n - 1) % n]);
  const ev = (t, o) => {
    t = ((t % P) + P) % P;
    let k = n - 1; for (let i = 0; i < n; i++) { if (t >= corners[i][0]) k = i; else break; }
    let v = o === 0 ? (t >= corners[0][0] ? corners[k][1] + s[k] * (t - corners[k][0]) : corners[0][1] + s[n - 1] * (t - corners[0][0])) : o === 1 ? s[k] : 0;
    for (let i = 0; i < n; i++) for (let m = -1; m <= 1; m++) { const x = t - corners[i][0] - m * P; if (x > -corners[i][2] && x < corners[i][2]) v += ds[i] * eH(x, corners[i][2], o); }
    return v;
  };
  return { f: (t) => ev(t, 0), d1: (t) => ev(t, 1), d2: (t) => ev(t, 2), corners };
}

// ---- distance: log10(r/m). Holds are exact straight lines in log r over their whole span; transit blends sit inside the transits. ----
export const SH = 0.062;                                      // one slope for the six holds (decades/s); the blueprint ranges keep their geometric mean
const hold = (id, t0, t1, a, b) => { const gm = Math.sqrt(a * b), k = 10 ** ((SH * (t1 - t0)) / 2); return [id, t0, gm / k, t1, gm * k]; };
export const HOLDS = [ // [id, t0, r0, t1, r1]
  hold('H1', 15.11, 18.61, 1.2e6, 2.4e6), hold('H2', 20.36, 23.87, 2.3e7, 3.8e7), hold('H3', 25.62, 29.12, 7e8, 1.2e9), hold('H4', 30.87, 34.38, 6.6 * AU, 10.9 * AU),
  hold('H5', 36.13, 39.63, 4600 * LY, 7500 * LY), hold('H6', 41.39, 44.89, 200 * KLY, 330 * KLY), ['U', 46.64, 20 * GLY, 51.54, 45 * GLY]];
export const R_MAX = 46.5 * GLY, R0 = 2.2;
export const T_DROP = 13.36, T_EXIT = 6.35, T_RET = 55.30, T_LAND = (3324 * T) / N60; // the landing deceleration ends on f3324 (55.393 s, the boom)
const HT = 0.4, HD = 0.22, HP = 0.5, HM = 0.4, HB = 0.2, HL = 0.25, HF = 0.05; // blend half-widths (s): transits, drop, peak, plunge start, fall end, loop turn, fall gear changes
const SM = -0.2, TM = 53.4;                               // the fall starts gently at SM decades/s (cross and verse read); the plunge blend opens at TM - HM = 53.0
const FAST = [17.6, 13.4];                                // log10 r range the fall crosses at double speed (the emptiest decades, 0.4 ly down to 170 AU)
function buildL(tp) {
  const c = [[T_EXIT, lg(4.5), HT], [8.10, lg(14), HT], [9.85, lg(30), HT], [11.60, lg(65), HT]];
  const sA = lg(160 / 65) / (T_DROP - 11.60); c.push([T_DROP + HD, lg(160) + sA * HD, HD]);      // the launch eases in from the drop (13.36) and is at full speed by 13.80
  let pv = 0;
  HOLDS.forEach(([id, t0, r0, t1, r1], i) => {
    const sl = lg(r1 / r0) / (t1 - t0); c.push([t0 - HT, lg(r0) - sl * HT, HT]);
    if (i < HOLDS.length - 1) c.push([t1 + HT, lg(r1) + sl * HT, HT]);
    else { pv = lg(r1) + sl * (tp - t1); c.push([tp, pv, HP], [TM, pv + SM * (TM - tp), HM]); } // the peak corner, then the plunge corner
  });
  const s0 = lg(4.5 / R0) / T_EXIT, loop = [T - HL, lg(R0) - s0 * HL, HL];                         // turn-around ends exactly at T: r(0) = 2.2, r'(0) = s0, r''(0) = 0
  const sL = (loop[1] - lg(2.6)) / (loop[0] - T_LAND), bot = [T_LAND - HB, lg(2.6) - sL * HB, HB];
  const Lm = pv + SM * (TM - tp), D1 = Lm - FAST[0], D2 = FAST[0] - FAST[1], D3 = FAST[1] - bot[1], s1 = (D1 + D3 + D2 / 2) / (bot[0] - TM), tA = TM + D1 / s1, tB = tA + D2 / (2 * s1);
  c.push([tA, FAST[0], HF], [tB, FAST[1], HF], bot, loop);
  return curve(c);
}
const peakOf = (Lc, tp) => { let a = tp - HP, b = tp; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Lc.d1(m) > 0) a = m; else b = m; } return (a + b) / 2; };
const TP = (() => { let a = 51.6, b = 52.6; for (let i = 0; i < 80; i++) { const m = (a + b) / 2, Lc = buildL(m); if (Lc.f(peakOf(Lc, m)) < lg(R_MAX)) a = m; else b = m; } return (a + b) / 2; })();
export const Lc = buildL(TP);
export const T_PEAK = peakOf(Lc, TP);                        // instant of maximum distance (46.5 Gly)
export const logR = (t) => Lc.f(t), radialRate = (t) => Lc.d1(t); // decades/s (signed): drives star streaks
export const rOf = (t) => 10 ** Lc.f(t);

// ---- elevation and framing pitch (deg): same curve machinery, flat across the loop point ----
// v3: <= 25 deg from 48.6 s to 53.0 s (the cross forms with the verse at 48.9).
// 10 deg at frame 0, up to 20 deg behind the couch (4.3-5.5 s) so the sight line to the TV clears the scroller's head, 12.5 deg through the exit window
const Ec = curve([[2.9, 10, 0.5], [4.3, 20, 0.5], [5.5, 20, 0.4], [6.3, 12.5, 0.3], [7.0, 12.5, 0.4], [13.0, 35, 0.6], [14.9, 25, 0.5], [18.7, 25, 0.5], [20.3, 55, 0.5], [45.6, 55, 0.8], [48.2, 23, 0.4], [53.0, 23, 0.5], [55.25, 10, 0.4]]);
// pitch > 0 tilts the camera down, which lifts the look target in frame (subject in the upper two thirds, caption band 1060-1300 clear)
// Keyframe-proof reframe: each hold's subject is centred at 40-45 % of frame height (caption band y 1320-1500); the cross intersection stays at 36 %.
const Pc = curve([[13.6, 4, 0.5], [15.0, -2, 0.4], [18.7, -2, 0.4], [20.3, 11, 0.4], [23.9, 11, 0.4], [25.5, 6.6, 0.4], [29.4, 6.6, 0.5], [30.7, 5, 0.5], [34.5, 5, 0.5], [35.6, 8.5, 0.5], [39.8, 8.5, 0.5], [41.0, 5, 0.5], [45.0, 5, 0.5], [46.4, 5.5, 0.5], [47.3, 5.5, 0.4], [48.3, 9.5, 0.5], [54.2, 9.5, 0.4], [55.25, 4, 0.3]]);
export const elDeg = (t) => Ec.f(t), fovDeg = () => FOV, pitchDeg = (t) => Pc.f(t);

// ---- framing offset: look target = C + sum u_i(t) g(r / rSat_i) P_i ----
// g = q / (1 + q^8)^(1/8): the offset grows in proportion to r (so its angle in frame depends only on where the camera is on its orbit, not on the radial
// speed) and saturates on the landmark at the hold distance. u is a slow C3 arming gate; it is 0 for the whole fall. See qa/proto_notes.md, heading table.
export const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * u * (u * (u * 6 - 15) + 10); };
export const LOOK = [ // [landmark, rSat, gate curve]
  ['sun', HOLDS[3][2], curve([[28.2, 0, 0.5], [30.9, 1, 0.5], [36.3, 1, 0.5], [37.8, 0, 0.5]])],
  ['gal', HOLDS[5][2], curve([[39.4, 0, 0.4], [41.6, 1, 0.4], [46.6, 1, 0.4], [48.0, 0, 0.4]])]];
export function targetOf(t, r) {
  const o = [0, 0, 0];
  for (const [k, rs, gate] of LOOK) { const u = gate.f(t); if (u <= 1e-9) continue; const P = LM[k], q = r / rs, g = (q / (1 + q ** 8) ** 0.125) * u; o[0] += P[0] * g; o[1] += P[1] * g; o[2] += P[2] * g; }
  return o;
}

// ---- the camera ----
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
export function cam(tt) {
  const t = ((tt % T) + T) % T, L = Lc.f(t), r = 10 ** L, th = TH0 + (2 * PI * TURNS * t) / T, el = Ec.f(t) * D2R, fov = FOV, pd = Pc.f(t) * D2R;
  const pos = [r * Math.cos(el) * Math.cos(th), r * Math.sin(el), r * Math.cos(el) * Math.sin(th)];
  const target = targetOf(t, r);
  let fwd = norm([target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]]);
  const heading = Math.atan2(fwd[2], fwd[0]) / D2R;           // view heading before the pitch offset (deg, wrapped)
  const right = norm(cross3(fwd, [0, 1, 0])); let up = cross3(right, fwd);
  const cp = Math.cos(pd), sp = Math.sin(pd), f2 = [fwd[0] * cp - up[0] * sp, fwd[1] * cp - up[1] * sp, fwd[2] * cp - up[2] * sp];
  up = [up[0] * cp + fwd[0] * sp, up[1] * cp + fwd[1] * sp, up[2] * cp + fwd[2] * sp]; fwd = f2;
  return { t, r, L, rate: Lc.d1(t), az: azDeg(t), el: Ec.f(t), fov, pitch: Pc.f(t), heading, pos, target, right, up, fwd };
}
// world point (metres from C) -> design px on the 1080x1920 frame. z = depth along the view axis in metres (<= 0: behind the camera).
export function project(c, P, W = 1080, H = 1920) {
  const v = [P[0] - c.pos[0], P[1] - c.pos[1], P[2] - c.pos[2]], z = v[0] * c.fwd[0] + v[1] * c.fwd[1] + v[2] * c.fwd[2];
  const f = H / 2 / Math.tan((c.fov * D2R) / 2), x = v[0] * c.right[0] + v[1] * c.right[1] + v[2] * c.right[2], y = v[0] * c.up[0] + v[1] * c.up[1] + v[2] * c.up[2];
  const sx = W / 2 + (x / z) * f, sy = H / 2 - (y / z) * f;
  return { x: sx, y: sy, z, on: z > 0 && sx >= 0 && sx <= W && sy >= 0 && sy <= H, dist: Math.hypot(v[0], v[1], v[2]) };
}
// room plan (couch frame = world axes: the scroller faces +x). The exit is in the side wall on the scroller's right (z = zExit), the return in the TV wall (x = xTV).
export const ROOM = (() => { const e = cam(T_EXIT).pos, r = cam(T_RET).pos; return { exit: e, ret: r, zExit: e[2], xTV: r[0], xBack: r[0] - 8.3, zFar: e[2] + 5.6, floor: GROUND_Y, ceil: 1.9, tv: [r[0] - 0.08, 0.2, -0.45], headTop: [0.05, 0.42, 0] }; })();
