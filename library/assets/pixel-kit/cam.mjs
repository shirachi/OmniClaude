// pixel-kit/cam.mjs (promoted from reels/snowflake-designer/scenes/_cam.mjs, 2026-11-27): custom pixel camera. Call camPath(api, f, keys) at the top of render(), BEFORE any api.layer().
// It overwrites api.camera (x, y, zoom, rot) — timeline camera.moves are empty for 2D shots. pixelLayer applies the camera inside the
// 270x480 buffer, so every move re-pixelates on the grid (never tilted big pixels).
// Units: keys use LOW-RES buffer coords of the point to put at screen centre (cx 135, cy 240 = neutral), zoom (1 = full frame),
// rot in degrees (+ = clockwise roll, i.e. a dutch angle). Path = C1 Catmull-Rom/Hermite through all keys (velocity 0 at the ends
// unless ends:'moving'), so the camera never stops at an interior key. Text drawn outside api.layer stays screen-fixed.
const LW = 270, LH = 480, S = 4;

function herm(keys, f, ends) {
  const n = keys.length, P = keys.map((k) => [k.cx ?? 135, k.cy ?? 240, Math.log(k.zoom ?? 1), k.rot ?? 0]);
  if (n === 1 || f <= keys[0].f) return P[0];
  if (f >= keys[n - 1].f) return P[n - 1];
  let i = 1; while (f > keys[i].f) i++;
  const tan = (j) => {
    if (j === 0 || j === n - 1) {
      if (ends !== 'moving') return [0, 0, 0, 0];
      const a = j === 0 ? 0 : n - 2, b = a + 1, d = keys[b].f - keys[a].f;
      return P[b].map((v, q) => (v - P[a][q]) / d);
    }
    const d = keys[j + 1].f - keys[j - 1].f;
    return P[j + 1].map((v, q) => (v - P[j - 1][q]) / d);
  };
  const f0 = keys[i - 1].f, f1 = keys[i].f, h = f1 - f0, t = (f - f0) / h;
  const m0 = tan(i - 1), m1 = tan(i), t2 = t * t, t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
  return P[i].map((_, q) => h00 * P[i - 1][q] + h10 * h * m0[q] + h01 * P[i][q] + h11 * h * m1[q]);
}

/** keys: [{f, cx, cy, zoom, rot}] (shot-local frames, low-res coords). opts.ends: 'rest' | 'moving'. Returns the camera. */
export function camPath(api, f, keys, opts = {}) {
  const [cx, cy, lz, rot] = herm(keys, f, opts.ends);
  const c = api.camera;
  c.x = cx * S - LW * S / 2; c.y = cy * S - LH * S / 2; c.zoom = Math.exp(lz); c.rot = rot;
  return c;
}
/** zoom punch toward the subject on frames `at` (local): returns a multiplier; e.g. api.camera.zoom *= pulse(f, [56], 0.18). */
export function pulse(f, at, amount = 0.12, decay = 7) {
  let s = 0;
  for (const a of at) { const k = f - a; if (k < 0) continue; s += k < 2 ? k / 2 : Math.exp(-(k - 2) / decay); }
  return 1 + amount * s;
}
/** "punch in and back up": in over `inF` frames before `at`, then springs back past neutral slightly. Multiplier. */
export function punchInOut(f, at, amount = 0.25, inF = 4, outF = 14) {
  const k = f - at;
  if (k < -inF || k > outF * 2) return 1;
  if (k <= 0) { const t = (k + inF) / inF; return 1 + amount * t * t; }
  const t = k / outF; return 1 + amount * Math.exp(-3 * t) * Math.cos(t * 2.2);
}
/** seeded handheld micro-drift in low-res px (adds to api.camera); keep amp ≤ 1.5 for pixel art. */
export function drift(api, f, amp = 1, seed = 1) {
  const n = (t) => Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 0.63 + seed * 2.1) * 0.4;
  api.camera.x += n(f / 23) * amp * S; api.camera.y += n(f / 29 + 5) * amp * S; api.camera.rot += n(f / 31 + 9) * amp * 0.4;
}
