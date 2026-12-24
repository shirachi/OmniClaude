// voxel-chibi LIFE LAYER (2026-12-06, user rule): chibi cards never stand still and the camera never holds dead.
// Wraps a perf module so every actor gets bouncy idle life and every camera setup gets a slow move, with no code in the perf.
// Applied by tools/chibi-bake.mjs (sprites + rig yaw) and by the generated scenes3d/<shot>.js (browser camera), so both
// sides see the same camera. On by default; a reel opts out with bible/style3d.json "life": false (reels shipped before
// 2026-12-06 carry that key so their bakes stay byte-identical).
//
// Actor life (added on top of whatever the perf poses):
//   breath   squash-and-stretch on a ~2.4 s cycle (sq 1 +- 0.02) with a lagged head bob
//   blink    every 2.2-4.2 s, seeded per actor, 1 in 5 a double blink; only when the pose leaves `blink` undefined
//   tilt     a head-tilt beat every ~3-5 s (3-6 deg, eased 12 f in and out) over a 1 deg sway
//   pop      a 9 f eased squash pop whenever the pose's expr changes (the bounce of a reaction)
// Camera life (per camera setup; a setup starts at a cut or at the end of a move the perf wrote):
//   one of push-in, orbit left, orbit right, push + orbit, crane up, chosen per setup from the shot id; push ~1.4 %/s,
//   orbit ~1.1 deg/s, crane 2 cm/s, eased in over 0.5 s, slowing after 4 s; scaled by shot size (macro 0.25x, close 0.45x, mid 0.7x). Authored moves keep playing; the drift rides on top.
//
// Perf controls:
//   export const LIFE = { cam: false }            locked-off camera for this shot (a deliberate still frame)
//   export const LIFE = { actors: false }         no actor life in this shot
//   export const LIFE = { amt: 0.5, camAmt: 1.5 } scale the actor / camera life
//   export const LIFE = { pop: 0.35 }             smaller reaction bounce only (close-ups: the full 6 % squash moved a head 84 px in one frame, bishop QA 2026-12-15)
//   export const LIFE = { cam: 'push' | 'orbitL' | 'orbitR' | 'pushOrbit' | 'crane' }   force the camera style
// While the layer calls the perf, acting.mjs idle() returns {} and drift() returns the camera unchanged, so perf files
// written before the layer (mix(idle(f, seed), ...), drift(camPath(...))) don't move twice.
//   pose.life = false                              no life on this actor on this frame (a frozen take, a held stunt pose)
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a || 1e-9)); return k * k * (3 - 2 * k); };
const hstr = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const rnd = (seed, i) => { const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
const POP = [-0.45, -0.9, -0.6, -0.1, 0.4, 0.6, 0.45, 0.22, 0.07, 0];   // eased dip and rebound over 9 f (2026-12-15: the old [-1, 0.9, ...] jumped from squash to stretch in ONE frame; all three QA passes flagged it as a head jump)
const pop = (t, amt = 0.06) => { if (t < 0 || t >= POP.length - 1) return 1; const i = Math.floor(t); return 1 + amt * (POP[i] + (POP[i + 1] - POP[i]) * (t - i)); };
const exprKey = (e) => (e == null ? '' : typeof e === 'string' ? e : JSON.stringify(e));

/** Blink amount 0..1 at frame f for a seeded actor (gaps 2.2-4.2 s, 1 in 5 doubled). */
export function autoBlink(f, seed) {
  let t = 20 + Math.floor(rnd(seed, 0) * 50), i = 1;
  while (t <= f + 4) {
    const d = f - t; if (d >= -1 && d <= 4) return clamp(1 - Math.abs(d - 1.5) / 2.5);
    if (rnd(seed, i + 500) < 0.2) { const d2 = f - (t + 7); if (d2 >= -1 && d2 <= 4) return clamp(1 - Math.abs(d2 - 1.5) / 2.5); }
    t += 66 + Math.floor(rnd(seed, i) * 60); i++;
  }
  return 0;
}
/** Head-tilt beat in degrees at frame f (a beat every 90-150 f: ease in 12 f, hold 18-40 f, ease out 12 f). */
export function autoTilt(f, seed) {
  let t = 30 + Math.floor(rnd(seed, 900) * 60), i = 1, out = 0;
  while (t <= f) {
    const hold = 18 + Math.floor(rnd(seed, i + 1300) * 22), deg = (3 + 3 * rnd(seed, i + 1700)) * (rnd(seed, i + 2100) < 0.5 ? -1 : 1), d = f - t;
    if (d < 24 + hold) out = deg * (d < 12 ? ss(0, 12, d) : d < 12 + hold ? 1 : 1 - ss(12 + hold, 24 + hold, d));
    t += 90 + Math.floor(rnd(seed, i + 2500) * 60); i++;
  }
  return out + 1.0 * Math.sin(f * 0.07 + seed * TAU);
}
/** Life on one pose. prevExpr(k) returns the actor's expr k frames earlier (for the reaction pop). */
export function livePose(p, f, seed, amt = 1, prevExpr, popAmt = 1) {
  if (!p || p.hidden || p.life === false || amt <= 0) return p;
  const ph = f * (TAU / 72) + seed * TAU, q = { ...p };
  let sq = (p.sq ?? 1) * (1 + 0.02 * amt * Math.sin(ph));
  if (prevExpr) { const now = exprKey(p.expr); for (let k = 1; k < POP.length; k++) if (exprKey(prevExpr(k)) !== now) { sq *= pop(k - 1, 0.06 * amt * popAmt); break; } }
  q.sq = sq; q.headDy = (p.headDy ?? 0) + 1.4 * amt * Math.sin(ph - 0.9); q.tilt = (p.tilt ?? 0) + amt * autoTilt(f, seed);
  if (p.blink === undefined) q.blink = autoBlink(f, seed);
  return q;
}

const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const STYLES = ['push', 'orbitL', 'pushOrbit', 'orbitR', 'crane'];
// Tight shots get less drift (beyond-our-strength test 2026-12-06: a full-strength push cropped a macro above the eyes and
// pushed a close-up to the frame edge). Scale by lens-to-subject distance: macro (~1.1 m) 0.25x, close (~2.2 m) 0.45x, mid 0.7x, full and wider 1x.
export const sizeScale = (d) => 0.25 + 0.75 * ss(1.0, 4.3, d);
// Long holds saturate: the drift slows after ~4 s so a 7 s setup ends near 5.5 s of travel, not 7.
const sat = (t) => (t < 4 ? t : 4 + 1.5 * (1 - Math.exp(-(t - 4) / 1.5)));
function moveCam(c, style, t, amt) {
  amt *= sizeScale(dist3(c.pos, c.look)); t = sat(t);
  const push = { push: 0.014, pushOrbit: 0.01, crane: 0.004 }[style] ?? 0, arc = { orbitL: 1.1, orbitR: -1.1, pushOrbit: 0.8 }[style] ?? 0, rise = style === 'crane' ? 0.02 : 0;
  const k = Math.max(0.6, 1 - push * amt * t), a = arc * amt * t * D2R, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + (dx * Math.cos(a) + dz * Math.sin(a)) * k, c.look[1] + (c.pos[1] - c.look[1]) * k + rise * amt * t, c.look[2] + (-dx * Math.sin(a) + dz * Math.cos(a)) * k] };
}
/** Camera setups of a raw perf camera over frames 0..n-1: [{ start, moving }] where a setup starts at a cut or when a move ends. */
export function camSetups(cam, n) {
  const prev = globalThis.__chibiLifeCam; globalThis.__chibiLifeCam = true;   // measure the authored moves without drift()
  let C; try { C = Array.from({ length: n }, (_, f) => cam(f)); } finally { globalThis.__chibiLifeCam = prev; }
  const out = [{ start: 0 }];
  let moving = false, moveFrom = 0;
  for (let f = 1; f < n; f++) {
    const a = C[f - 1], b = C[f], d = Math.max(0.3, dist3(b.pos, b.look)), step = (dist3(a.pos, b.pos) + dist3(a.look, b.look)) / d + Math.abs((b.fov ?? 40) - (a.fov ?? 40)) / 40;
    if (step > 0.25) { out.push({ start: f, cut: true }); moving = false; continue; }   // a jump: new setup at once
    const now = step > 0.004;
    if (now && !moving) { moving = true; moveFrom = f; }
    else if (!now && moving) { moving = false; const span = (dist3(C[moveFrom].pos, b.pos) + dist3(C[moveFrom].look, b.look)) / d; if (span > 0.35) out.push({ start: f, after: 'move' }); }   // a reframe under 35 % of the distance stays the same setup
  }
  return out;
}

/** Wrap a perf module namespace. opts: { id (shot id, seeds styles), len (frames incl. pad) }. Returns a perf-shaped object. */
export function withLife(P, { id = 's', len = 150 } = {}) {
  const L = P.LIFE ?? {}, amt = L.actors === false ? 0 : L.amt ?? 1, popAmt = L.pop ?? 1, camAmt = L.cam === false ? 0 : L.camAmt ?? 1, base = hstr(id);
  const out = { ...P };
  if (camAmt > 0 && typeof P.cam === 'function') {
    const setups = camSetups(P.cam, len), rawCam = P.cam;
    out.cam = (f) => {
      globalThis.__chibiLifeCam = true; let c; try { c = rawCam(f); } finally { globalThis.__chibiLifeCam = false; } let si = 0; for (let i = 0; i < setups.length; i++) if (setups[i].start <= f) si = i;
      const styleOf = (i) => (typeof L.cam === 'string' ? L.cam : STYLES[(Math.floor(base * 5) + i) % STYLES.length]);
      const ease = (t) => (t < 0.5 ? (t * t) / 1.0 : t - 0.25);   // eased start: velocity ramps from 0 over 0.5 s
      // A setup that starts where an authored move ends (no cut) must not drop the last setup's drift in one frame: that snapped the
      // picture 5-20 px (call-no-father QA 2026-12-11). Ease the leftover drift out over 45 f instead. Cuts still reset at once.
      if (setups[si].after) { const k = 1 - ss(0, 45, f - setups[si].start); if (k > 0) c = moveCam(c, styleOf(si - 1), ease((setups[si].start - setups[si - 1].start) / 30) * k, camAmt); }
      return moveCam(c, styleOf(si), ease(Math.max(0, f - setups[si].start) / 30), camAmt);
    };
  }
  if (amt > 0) {
    const seedOf = (aid) => hstr(`${aid}`);
    if (P.ACTORS && typeof P.poses === 'function') {
      const cache = new Map(), raw = (f) => { if (!cache.has(f)) { if (cache.size > 64) cache.clear(); globalThis.__chibiLifeActors = true; try { cache.set(f, P.poses(f) ?? {}); } finally { globalThis.__chibiLifeActors = false; } } return cache.get(f); };
      out.poses = (f) => { const ps = raw(f), o = {}; for (const k of Object.keys(ps)) o[k] = livePose(ps[k], f, seedOf(k), amt, (j) => raw(Math.max(0, f - j))?.[k]?.expr, popAmt); return o; };
    } else if (typeof P.pose === 'function') {
      const aid = (P.CHAR ?? 'scholar').replace(':', '_');
      const rawPose = (f) => { globalThis.__chibiLifeActors = true; try { return P.pose(f); } finally { globalThis.__chibiLifeActors = false; } };
      out.pose = (f) => livePose(rawPose(f), f, seedOf(aid), amt, (j) => rawPose(Math.max(0, f - j))?.expr, popAmt);
    }
  }
  return out;
}
