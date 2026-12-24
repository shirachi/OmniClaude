// @reel sky-sang
// voxel-chibi shepherds' hill props (browser, engine3d), 2026-12-22, The Night the Sky Sang. Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { sheep, staff, wings, hayGlow, lightBurst } from '../../../library/assets/voxel-chibi/props-shephill.mjs';
//   export async function extras(S, W) { const K = kit(S, W), sh = sheep(K, { light: W.cardLight, lamb: true, seed: 3 }); return (f, P, cam) => { sh.set({ pos: [0.4, -0.8, 0.2], ry: -0.3, f, hop: 0 }); }; }
// Contract (as props-tyre.mjs): name(K, options) -> { obj, set({ pos, s, ry, show, f, ... }) }. pos = base centre unless noted. Every set() is a pure function of what you pass: call it every frame.
// Sizes are chibi metres: ground y -0.8, a lineup figure about 0.96 m. Loads in node too (no browser global at top level).
const G = -0.8, D2R = Math.PI / 180, TAU = Math.PI * 2;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel geometry (as props-tyre.mjs) ----------------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.9], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.9], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.07], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.7], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.84]];
/** merged boxes [x, y0, z, w, h, d, '#colour'] (x z centre, y0 bottom), vertex colours with a little baked light; grow = metres added on every side */
function boxGeo(T, list, { grow = 0, skip = null } = {}) {
  const P = [], C = [], I = [], c = new T.Color(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col], bi) => { c.set(col ?? '#ffffff'); FACES.forEach(([, q, sh], fi) => { if (skip?.(bi, fi)) return;
    for (const [a, b, e] of q) { P.push(x - w / 2 - grow + a * (w + 2 * grow), y - grow + b * (h + 2 * grow), z - d / 2 - grow + e * (d + 2 * grow)); C.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** voxel model over a grid of u metres with its low corner at o; fn(ix, iy, iz) -> '#colour' | null */
function voxels(u, [nx, ny, nz], o, fn) {
  const at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? null : fn(x, y, z)), L = [], H = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) { const c = at(x, y, z); if (!c) continue; const h = FACES.map(([n]) => !!at(x + n[0], y + n[1], z + n[2])); if (h.every(Boolean)) continue; L.push([o[0] + (x + 0.5) * u, o[1] + y * u, o[2] + (z + 0.5) * u, u, u, u, c]); H.push(h); }
  return { L, skip: (b, f) => H[b][f] };
}
/** black outline like the cast: a back-face hull pushed d metres away from the lens in depth only, so nearer parts hide its inner edges */
const inkMat = (T, d) => { const m = new T.MeshBasicMaterial({ color: '#1c100a', side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n vec4 farP = projectionMatrix * vec4(mvPosition.xyz * (1.0 + ${d.toFixed(3)} / length(mvPosition.xyz)), 1.0); gl_Position.z = farP.z / farP.w * gl_Position.w;`); }; m.customProgramCacheKey = () => 'ink' + d; return m; };
const flatMat = (T, light) => { const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); if (light) m.color = light; else m.color.setScalar(0.82); return m; };
const canvas = (T, w, h, draw, srgb = true) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const radialTex = (T, stops = [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) => canvas(T, 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, false);
/** a light ray, narrow at the foot (bottom edge) and wider at the tip, soft at both ends and both sides */
const rayTex = (T) => canvas(T, 64, 256, (c, w, h) => { const img = c.createImageData(w, h); for (let y = 0; y < h; y++) { const u = 1 - y / (h - 1), a = ss(0.02, 0.3, u) * (1 - ss(0.45, 1, u)), half = 0.12 + 0.86 * u; for (let x = 0; x < w; x++) { const d = Math.abs((x + 0.5) / w * 2 - 1) / half, i = (y * w + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = 255 * a * Math.max(0, 1 - d * d); } } c.putImageData(img, 0, 0); }, false);
const starTex = (T) => canvas(T, 64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(32, 2); c.quadraticCurveTo(36, 28, 62, 32); c.quadraticCurveTo(36, 36, 32, 62); c.quadraticCurveTo(28, 36, 2, 32); c.quadraticCurveTo(28, 28, 32, 2); c.fill(); }, false);
const glowSprite = (T, par, map, color, order = 8) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); s.renderOrder = order; par.add(s); return s; };
const contact = (T, par, w, d, a) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radialTex(T, [[0, 1], [0.45, 0.75], [0.75, 0.25], [1, 0]]), color: '#14100c', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.y = 0.012; m.renderOrder = 2; par.add(m); return m; };

// ---- sheep ---------------------------------------------------------------------------------------------------------------
const WOOL = { white: ['#fff8ec', '#f6eee0', '#fffdf6', '#ece3d4'], cream: ['#f8e8c8', '#efddba', '#fdf0d4', '#e6d2ac'], warm: ['#eed6b4', '#e4caa6', '#f4dfc0', '#d9bd98'], grey: ['#dcd6d2', '#cfc8c6', '#e8e3df', '#bfb8b8'] };
const SKIN = '#4e3a36', SKIN2 = '#5a4540', HOOF = '#2a1c18';
const geoCache = new WeakMap();   // geometry shared by every sheep of one stage, so a flock of 10 stays cheap
function sheepGeo(T, stage, tone) {
  let by = geoCache.get(stage); if (!by) geoCache.set(stage, (by = {})); if (by[tone]) return by[tone];
  const wool = WOOL[tone] ?? WOOL.white, j = (x, y, z, k = 0) => hash(x * 7.3 + y * 13.7 + z * 3.1 + k);
  const pack = (L, skip = null, line = 0.008) => ({ geo: boxGeo(T, L, { skip }), ink: line ? boxGeo(T, L, { skip, grow: line }) : null });
  const vox = (u, n, o, fn, line) => { const v = voxels(u, n, o, fn); return pack(v.L, v.skip, line); };
  // body: a bumpy wool cloud, origin at its centre
  const BU = 0.024, BN = [12, 10, 12], body = vox(BU, BN, [-6 * BU, -5 * BU, -6 * BU], (x, y, z) => { const X = (x - 5.5) / 5.7, Y = (y - 4.5) / 4.8, Z = (z - 5.5) / 5.9, r = X * X * X * X * 0.35 + X * X * 0.65 + Y * Y + Z * Z; return r < 0.92 + 0.34 * (j(x >> 1, y >> 1, z >> 1) - 0.35) ? pick(wool, j(x >> 1, y >> 1, z >> 1, 4)) : null; });
  // head: dark rounded face with a wool top-knot, origin at the middle of the face
  const HU = 0.02, face = voxels(HU, [9, 8, 5], [-4.5 * HU, -4 * HU, -2.5 * HU], (x, y, z) => { const ex = x === 0 || x === 8, ey = y === 0 || y === 7, ez = z === 0 || z === 4; if (ex + ey + ez >= 2 || (y === 0 && (x < 2 || x > 6)) || (y === 1 && (x === 0 || x === 8))) return null; return z === 4 ? SKIN : j(x, y, z) > 0.5 ? SKIN : SKIN2; });
  const cap = voxels(HU, [9, 4, 6], [-4.5 * HU, 3.2 * HU, -3.4 * HU], (x, y, z) => { const X = (x - 4) / 4.7, Y = (y - 0.6) / 3.1, Z = (z - 2.5) / 3.2; return X * X + Y * Y + Z * Z < 0.95 + 0.4 * (j(x, y, z, 7) - 0.4) ? pick(wool, j(x, y, z, 2)) : null; });
  const head = { geo: [boxGeo(T, face.L, { skip: face.skip }), boxGeo(T, cap.L, { skip: cap.skip })], ink: [boxGeo(T, face.L, { skip: face.skip, grow: 0.007 }), boxGeo(T, cap.L, { skip: cap.skip, grow: 0.007 })] };
  const F = 0.0505;   // face front
  const detail = boxGeo(T, [[0, -0.066, F, 0.064, 0.034, 0.008, '#8a6a62'], [0, -0.046, F + 0.006, 0.024, 0.013, 0.006, '#f29aa4'], [0, -0.06, F + 0.0062, 0.005, 0.014, 0.002, HOOF], [-0.01, -0.063, F + 0.0062, 0.018, 0.005, 0.002, HOOF], [0.01, -0.063, F + 0.0062, 0.018, 0.005, 0.002, HOOF], [-0.07, -0.038, F, 0.022, 0.012, 0.004, '#d9727c'], [0.07, -0.038, F, 0.022, 0.012, 0.004, '#d9727c']]);
  const mouthO = boxGeo(T, [[0, -0.078, F + 0.007, 0.022, 0.026, 0.004, '#2a0f10']]);
  const eyeW = boxGeo(T, [[0, -0.027, 0, 0.042, 0.054, 0.006, '#ffffff'], [0, -0.019, 0, 0.052, 0.038, 0.0055, '#ffffff']]);
  const pupil = boxGeo(T, [[0, -0.02, 0.004, 0.03, 0.04, 0.004, '#140c0a'], [0, -0.014, 0.004, 0.036, 0.028, 0.0036, '#140c0a'], [-0.006, 0.002, 0.0068, 0.013, 0.013, 0.002, '#ffffff'], [0.008, -0.015, 0.0068, 0.006, 0.006, 0.002, '#ffffff']]);
  const lid = boxGeo(T, [[0, -0.006, 0.004, 0.046, 0.009, 0.006, '#140c0a']]);
  // ear: hinge at its inner end, pointing to +x (mirrored for the left)
  const ear = (s) => pack([[s * 0.038, -0.018, 0, 0.076, 0.036, 0.024, SKIN], [s * 0.078, -0.012, 0, 0.012, 0.024, 0.022, SKIN], [s * 0.044, -0.01, 0.0125, 0.048, 0.018, 0.003, '#e59aa0']], null, 0.006);
  const leg = pack([[0, -0.11, 0, 0.046, 0.11, 0.046, SKIN], [0, -0.115, 0.003, 0.052, 0.026, 0.054, HOOF]], null, 0.006);
  const tail = vox(0.022, [4, 4, 3], [-0.044, -0.044, -0.033], (x, y, z) => (((x === 0 || x === 3) && (y === 0 || y === 3)) ? null : pick(wool, j(x, y, z, 11))), 0.007);
  return (by[tone] = { body, head, detail, mouthO, eyeW, pupil, lid, ears: [ear(-1), ear(1)], leg, tail });
}
/** Fluffy sheep: cream wool cloud, dark face, big eyes. Adult 0.42 m tall, lamb 0.28; origin = ground under its middle, face toward +z (ry = 0 faces an az 0 camera).
 *  options: light (pass W.cardLight), lamb, tone 'white' | 'cream' | 'warm' | 'grey', seed (blink clock, breath phase), bpm (dance beat, 104).
 *  set({ pos, ry, s, f, show,
 *    hop 0..1 (one jump played from 0 to 1, about 12 f), hopH 0.12, squash -1..1 (+ flat, - tall), run 0..1 (legs cycle by f), look [x, y] -1..1 (eyes), turn deg (head yaw), tilt deg (head on its side), nod deg (+ looks down),
 *    blink 0..1 (default automatic), startled 0..1 (eyes wide, ears up, mouth o, wool puffs), earFlap 0..1, dance 0..1 (rocks side to side on the beat) })
 *  .head() = world point of the face after the last set. */
export function sheep(K, { light = null, lamb = false, tone = lamb ? 'white' : 'cream', seed = 1, bpm = 104 } = {}) {
  const T = K.T, g = new T.Group(), root = new T.Group(); K.stage.add(g); g.add(root);
  const Q = sheepGeo(T, K.stage, tone), mat = flatMat(T, light), INK = { near: inkMat(T, 0.002), head: inkMat(T, 0.035), limb: inkMat(T, 0.05), body: inkMat(T, 0.11) };
  const mesh = (par, geo, m = mat, cast = false) => { const q = new T.Mesh(geo, m); q.castShadow = cast; par.add(q); return q; };
  const part = (par, p, ink, cast = false) => { mesh(par, p.geo, mat, cast); if (p.ink) mesh(par, p.ink, ink); };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  const upper = grp(root), body = grp(upper, 0, 0.19, -0.02); part(body, Q.body, INK.body, true);
  const tail = grp(body, 0, 0.03, -0.14); part(tail, Q.tail, INK.near);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const l = grp(root, x * 0.068, 0.115, z * 0.064 - 0.01); part(l, Q.leg, INK.limb); return { l, x, z }; });
  const hs = lamb ? 1.16 : 1, head = grp(upper, 0, 0.262, 0.135); head.scale.setScalar(hs);
  Q.head.geo.forEach((geo, i) => { mesh(head, geo, mat, i === 0); mesh(head, Q.head.ink[i], INK.head); });
  mesh(head, Q.detail); const mouthO = mesh(head, Q.mouthO);
  const eyes = [-1, 1].map((s) => { const e = grp(head, s * 0.045, 0.012, 0.056), open = grp(e), w = mesh(open, Q.eyeW), p = mesh(open, Q.pupil), lid = mesh(e, Q.lid); return { s, e, open, w, p, lid }; });
  const ears = [-1, 1].map((s, i) => { const e = grp(head, s * 0.088, 0.026, -0.012); part(e, Q.ears[i], INK.near); return { s, e }; });
  const size = lamb ? 0.66 : 1, shade = contact(T, g, 0.4, 0.4, 0.55), nose = new T.Vector3();
  const blinkAt = (f) => { let t = 14 + 40 * hash(seed), i = 1; while (t <= f + 5) { const d = f - t; if (d >= -1 && d <= 5) return clamp(1 - Math.abs(d - 2) / 2.6); t += 48 + 70 * hash(seed + i * 3.7); i++; } return 0; };
  return { obj: g,
    head() { g.updateMatrixWorld(true); head.localToWorld(nose.set(0, -0.02, 0.07)); K.stage.worldToLocal(nose); return nose.toArray(); },
    set(o = {}) {
      if (!place(g, { pos: o.pos, s: (o.s ?? 1) * size, ry: o.ry, show: o.show })) return this;
      const { f = 0, hop = 0, hopH = 0.12, squash = 0, run = 0, look = [0, 0], turn = 0, tilt = 0, nod = 0, startled = 0, earFlap = 0, dance = 0 } = o, st = clamp(startled);
      const h = clamp(hop), fly = h > 0.2 && h < 0.8 ? (h - 0.2) / 0.6 : 0, air = 4 * fly * (1 - fly), hs2 = h > 0 && h < 1 ? (h <= 0.2 ? Math.sin(Math.PI * h / 0.4) * 0.18 : h < 0.8 ? lerp(0.18, -0.12, ss(0.2, 0.34, h)) * (1 - ss(0.55, 0.8, h)) : 0.18 * Math.sin(Math.PI * (h - 0.8) / 0.2)) : 0;
      const sq = clamp(squash + hs2, -1, 1) , wide = 1 + 0.55 * Math.max(0, sq) * 0.5 - 0.12 * Math.max(0, -sq);
      const beat = (f * bpm) / (60 * 30), rock = dance * Math.sin(beat * Math.PI), bounce = dance * Math.abs(Math.sin(beat * Math.PI)), trot = run * Math.abs(Math.sin(f * 0.85));
      const breath = 1 + 0.012 * Math.sin(f * 0.15 + seed * 2);
      root.position.y = hopH * air + 0.035 * trot + 0.028 * bounce + 0.03 * st; root.rotation.set(0, 0, 0.17 * rock); root.scale.set(wide, 1 - 0.34 * sq, wide);
      body.scale.set(breath + 0.07 * st, breath + 0.07 * st, 1 + 0.05 * st); body.rotation.x = 0.07 * run * Math.sin(f * 0.85);
      tail.rotation.z = 0.35 * Math.sin(f * 0.8) * Math.max(run, dance, st) + 0.05 * Math.sin(f * 0.09 + seed);
      legs.forEach(({ l, x, z }) => { const ph = x * z > 0 ? 0 : Math.PI, swing = run * 0.75 * Math.sin(f * 0.85 + ph), lift = z > 0 ? dance * Math.max(0, x * Math.sin(beat * Math.PI)) : 0;
        l.rotation.set(swing - 0.6 * air * z - 0.5 * lift, 0, x * (0.22 * st + 0.18 * air) - 0.17 * rock); l.position.y = 0.115 + 0.035 * lift + 0.012 * run * Math.max(0, Math.sin(f * 0.85 + ph)); });
      head.position.set(0.012 * rock, 0.262 + 0.014 * st + 0.006 * Math.sin(f * 0.15 + seed * 2 - 0.6), 0.135);
      head.rotation.set((nod - 9 * st) * D2R + 0.1 * run * Math.sin(f * 0.85 - 0.8), turn * D2R, tilt * D2R - 0.27 * rock, 'YXZ');
      mouthO.visible = st > 0.3; mouthO.scale.y = 1;
      const bl = o.blink ?? (st > 0.3 ? 0 : blinkAt(f));
      for (const e of eyes) { const op = 1 - clamp(bl); e.open.visible = op > 0.15; e.open.scale.set(1 + 0.22 * st, Math.max(0.12, op) * (1 + 0.22 * st), 1); e.lid.visible = op <= 0.15; e.p.scale.set(1 - 0.28 * st, 1 - 0.28 * st, 1); e.p.position.set(clamp(look[0], -1, 1) * 0.008, clamp(look[1], -1, 1) * 0.009 - 0.0055 * st, 0); }
      ears.forEach(({ s, e }) => { const flap = earFlap * 0.55 * Math.sin(f * 1.3 + s) + 0.04 * Math.sin(f * 0.1 + seed + s); e.rotation.set(0, 0, s * (-0.28 + 0.72 * st + flap + 0.5 * air + 0.22 * bounce)); });
      shade.material.opacity = 0.55 * (1 - 0.45 * air); shade.scale.setScalar(1 - 0.2 * air);
      return this;
    } };
}

// ---- shepherd's staff ------------------------------------------------------------------------------------------------------
/** Wooden crook 1.1 m, black outline; the hook curls toward +x. pos = the butt on the ground.
 *  options: light (W.cardLight), wood, wrap, grip (height of the hand wrap, the spin pivot, 0.55).
 *  set({ pos, rx, ry, rz, s, show, spin deg (twirls in the plane of the hook about the grip point), twist deg (turns about its own shaft) })
 *  .point(h) = world point at height h on the shaft after the last set (h = grip for a hand). */
export function staff(K, { light = null, wood = ['#9a6a3a', '#8c5e32', '#a87642'], wrap = '#5a3420', grip = 0.55 } = {}) {
  const T = K.T, g = new T.Group(), piv = new T.Group(), body = new T.Group(); K.stage.add(g); g.add(piv); piv.add(body); piv.position.y = grip; body.position.y = -grip;
  const L = [], R = 0.075, W2 = 0.032, TOP = 1.1 - R - W2 / 2, n = 20;
  for (let i = 0; i < n; i++) L.push([0.002 * Math.sin(i * 1.7), (i * TOP) / n, 0, W2 + 0.003 * hash(i), TOP / n + 0.002, W2 + 0.003 * hash(i + 3), pick(wood, hash(i * 5))]);
  for (let i = 0; i <= 22; i++) { const u = i / 22, a = Math.PI - u * Math.PI * 1.32, w = W2 * (1 - 0.3 * u); L.push([R + R * Math.cos(a), TOP + R * Math.sin(a) - w / 2, 0, w, w, w * (1 + 0.004 * i), pick(wood, hash(i * 7 + 2))]); }
  for (let i = 0; i < 6; i++) L.push([0, grip - 0.055 + i * 0.019, 0, W2 + 0.01, 0.013, W2 + 0.01, wrap]);
  L.push([0, 0, 0, W2 + 0.006, 0.03, W2 + 0.006, wrap]);
  const m = new T.Mesh(boxGeo(T, L), flatMat(T, light)); m.castShadow = true; body.add(m); body.add(new T.Mesh(boxGeo(T, L, { grow: 0.007 }), inkMat(T, 0.03)));
  const v = new T.Vector3();
  return { obj: g, point(h = grip) { g.updateMatrixWorld(true); body.localToWorld(v.set(0, h, 0)); K.stage.worldToLocal(v); return v.toArray(); },
    set(o = {}) { if (!place(g, o)) return this; piv.rotation.z = -(o.spin ?? 0) * D2R; body.rotation.y = (o.twist ?? 0) * D2R; return this; } };
}

// ---- angel wings -----------------------------------------------------------------------------------------------------------
/** one right wing painted on a 780 x 800 canvas, root at (60, 470); the longest primary ends near x 756 */
function wingTex(T) {
  return canvas(T, 780, 800, (c) => {
    const feather = (x, y, ang, len, wid, c0, c1) => ({ x, y, ang, len, wid, c0, c1 });
    const path = ({ len, wid }) => { c.beginPath(); c.moveTo(0, -wid * 0.35); c.bezierCurveTo(len * 0.35, -wid * 0.62, len * 0.86, -wid * 0.6, len, 0); c.bezierCurveTo(len * 0.9, wid * 0.62, len * 0.36, wid * 0.6, 0, wid * 0.35); c.closePath(); };
    const at = (f, fn) => { c.save(); c.translate(f.x, f.y); c.rotate(f.ang * D2R); path(f); fn(f); c.restore(); };
    // leading edge: root -> wrist
    const edge = (u) => [(1 - u) * (1 - u) * 60 + 2 * u * (1 - u) * 150 + u * u * 470, (1 - u) * (1 - u) * 450 + 2 * u * (1 - u) * 130 + u * u * 115];
    const layers = [[], [], []];
    for (let i = 0; i < 9; i++) { const u = i / 8, [x, y] = edge(1 - 0.34 * u); layers[0].push(feather(x - 6, y + 8, 10 + 82 * u ** 0.9, 172 + 250 * Math.sin(Math.PI * (0.16 + 0.62 * u)), 66, '#fff6de', '#f2bc52')); }   // primaries
    for (let i = 8; i >= 0; i--) { const u = i / 8, [x, y] = edge(0.06 + 0.66 * u); layers[1].push(feather(x, y + 10, 76 - 14 * u, 190 + 110 * u, 70, '#fffaea', '#f8d684')); }   // secondaries
    for (let i = 0; i < 12; i++) { const u = i / 11, [x, y] = edge(0.03 + 0.95 * u); layers[2].push(feather(x, y + 6, 74 - 46 * u, 96 + 30 * Math.sin(Math.PI * u), 58, '#ffffff', '#ffeec4')); }   // coverts
    const all = layers.flat(), bone = () => { c.beginPath(); c.moveTo(60, 462); c.quadraticCurveTo(150, 130, 470, 115); };
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = '#2a1a0e'; c.lineWidth = 17; for (const f of all) at(f, () => c.stroke()); c.lineWidth = 56; bone(); c.stroke();
    for (const layer of layers) for (const f of layer) at(f, () => { const g = c.createLinearGradient(0, 0, f.len, 0); g.addColorStop(0, f.c0); g.addColorStop(0.55, f.c0); g.addColorStop(1, f.c1); c.fillStyle = g; c.fill(); c.strokeStyle = '#c99440'; c.lineWidth = 4.5; c.stroke(); c.beginPath(); c.moveTo(f.len * 0.2, 0); c.lineTo(f.len * 0.78, 0); c.strokeStyle = 'rgba(214,165,82,0.55)'; c.lineWidth = 3; c.stroke(); });
    c.strokeStyle = '#fffdf4'; c.lineWidth = 40; bone(); c.stroke();
  });
}
/** Pair of large golden-white feathered wings to stand behind a character card, with a soft warm rim glow (no ring, no halo).
 *  options: span (tip to tip, 1.5), lift (root height above the feet, 0.42), back (distance behind the card, 0.05), tint.
 *  set({ pos = the character's ground point (add their y), cam = cam(f) or cam.pos (turns with the card and steps behind it; without it use ry), s = the character's size, f, show,
 *    open 0..1 (0 folded small behind the back, 1 spread), flap 0..1 (strength of the wing beat, driven by f), glow 0..1, phase (offset for choirs) }) */
export function wings(K, { span = 1.5, lift = 0.42, back = 0.05, tint = '#fff4e4' } = {}) {
  const T = K.T, g = new T.Group(), inner = new T.Group(); K.stage.add(g); g.add(inner);
  const tex = wingTex(T), w = span / 2, h = w * (800 / 780), rx = 60 / 780, ry = 470 / 800;
  const geo = new T.PlaneGeometry(w, h); geo.translate(w * (0.5 - rx), h * (ry - 0.5), 0);
  const gmat = new T.MeshBasicMaterial({ map: tex, color: '#ffb23c', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false, side: T.DoubleSide });
  const mat = new T.MeshBasicMaterial({ map: tex, color: new T.Color(tint).multiplyScalar(0.84), alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, fog: false });
  const sides = [-1, 1].map((s) => { const hinge = new T.Group(); hinge.position.set(s * 0.05, lift, 0); hinge.scale.x = s; inner.add(hinge); const turn = new T.Group(); hinge.add(turn);
    const m = new T.Mesh(geo, mat); turn.add(m); const rim = new T.Mesh(geo, gmat); rim.position.z = -0.012; rim.scale.set(1.1, 1.08, 1); rim.renderOrder = 3; turn.add(rim); return { s, hinge, turn }; });
  const soft = radialTex(T, [[0, 0.9], [0.3, 0.55], [0.6, 0.18], [1, 0]]), aura = glowSprite(T, inner, soft, '#ffbe5a', 2), heart = glowSprite(T, inner, soft, '#ffe0a0', 2); aura.position.set(0, lift + 0.12, -0.06); heart.position.set(0, lift + 0.1, -0.04);
  return { obj: g, set(o = {}) {
    const { pos = [0, G, 0], cam = null, s = 1, f = 0, open = 1, flap = 0.35, glow = 0.7, phase = 0, show = true } = o, cp = cam?.pos ?? cam;
    const yaw = cp ? Math.atan2(cp[0] - pos[0], cp[2] - pos[2]) : (o.ry ?? 0);
    if (!place(g, { pos, s, ry: yaw, show })) return this; inner.position.z = -back;
    const k = clamp(open), e = k * k * (3 - 2 * k), beat = Math.sin(f * 0.21 + phase), lag = Math.sin(f * 0.21 + phase - 0.9);
    for (const q of sides) { q.turn.rotation.set(0, (0.1 + 0.9 * (1 - e)) * 0.45 + flap * 0.28 * lag, lerp(-0.85, 0, e) + flap * 0.2 * beat); const sc = lerp(0.42, 1, e); q.turn.scale.set(sc, lerp(0.7, 1, e) * (1 + 0.02 * flap * lag), 1); }
    const gl = clamp(glow), pu = 1 + 0.05 * Math.sin(f * 0.13 + phase);
    const dim = 0.3 + 0.7 * e;   // folded wings overlap: less glow, so bloom does not bleed over the arms
    gmat.opacity = 0.34 * gl * dim; aura.material.opacity = 0.42 * gl * dim; aura.scale.set(span * 1.25 * pu, span * 1.15 * pu, 1); heart.material.opacity = 0.26 * gl * dim; heart.scale.set(0.7 * pu, 0.9 * pu, 1);
    return this;
  } };
}

// ---- glow from the hay -----------------------------------------------------------------------------------------------------
/** Golden soft glow with slow rays and motes rising out of a feeding trough (light only, no figure). pos = the middle of the hay surface.
 *  options: w (width of the hay, 0.5), color.
 *  set({ pos, s, k 0..1 strength, f, show }) */
export function hayGlow(K, { w = 0.5, color = '#ffb53c' } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const soft = radialTex(T), ray = rayTex(T), star = starTex(T);
  const pool = new T.Mesh(new T.PlaneGeometry(w * 1.5, w * 0.9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: soft, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); pool.position.y = 0.015; pool.renderOrder = 6; g.add(pool);
  const halo = glowSprite(T, g, soft, color, 6), core = glowSprite(T, g, soft, '#ffe7a8', 7);
  const rays = Array.from({ length: 9 }, (_, i) => { const r = glowSprite(T, g, ray, i % 2 ? '#ffd880' : color, 7); r.center.set(0.5, 0); return r; });
  const motes = Array.from({ length: 18 }, () => glowSprite(T, g, star, '#ffe39a', 9));
  return { obj: g, set(o = {}) {
    const k = clamp(o.k ?? 1), f = o.f ?? 0; if (!place(g, { pos: o.pos, s: o.s, show: (o.show ?? true) && k > 0.001 })) return this;
    const pu = 1 + 0.06 * Math.sin(f * 0.14) + 0.025 * Math.sin(f * 0.37);
    pool.material.opacity = 0.55 * k; halo.position.set(0, 0.07, 0.02); halo.scale.set(w * 2.1 * pu, w * 1.4 * pu, 1); halo.material.opacity = 0.42 * k; core.position.set(0, 0.04, 0.05); core.scale.set(w * 0.95 * pu, w * 0.5 * pu, 1); core.material.opacity = 0.4 * k;
    rays.forEach((r, i) => { const u = i / 8 - 0.5; r.position.set(u * w * 0.55, -0.01, -0.02); r.material.rotation = -u * 1.25 + 0.06 * Math.sin(f * 0.045 + i * 2.1); const len = (0.5 + 0.36 * hash(i * 3.3)) * (0.35 + 0.65 * k) * (1 + 0.09 * Math.sin(f * 0.08 + i * 1.7)); r.scale.set(0.11 + 0.06 * hash(i), len, 1); r.material.opacity = k * (0.2 + 0.1 * Math.sin(f * 0.11 + i * 2.9)); });
    motes.forEach((m, i) => { const t = (f * (0.0075 + 0.004 * hash(i * 2)) + hash(i * 5)) % 1; m.position.set((hash(i * 7) - 0.5) * w * (0.8 + t * 0.7) + 0.025 * Math.sin(f * 0.07 + i), 0.02 + t * 0.62, 0.06 + (hash(i * 11) - 0.5) * 0.18); m.scale.setScalar(0.022 + 0.022 * hash(i * 13)); m.material.opacity = k * Math.sin(Math.PI * t) * 0.9; m.material.rotation = f * 0.02 + i; });
    return this;
  } };
}

// ---- burst of light --------------------------------------------------------------------------------------------------------
/** Warm gold rays turning slowly round a centre, with drifting twinkles. No white flash: every layer is capped. pos = the centre (put it behind the figures; they cover it).
 *  options: r (reach of the rays, 1.4), rays (16), sparks (40), color.
 *  set({ pos, s, k 0..1 (grows and brightens), f, show }) */
export function lightBurst(K, { r = 1.4, rays = 16, sparks = 40, color = '#ffb233' } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const soft = radialTex(T), ray = rayTex(T), star = starTex(T), halo = glowSprite(T, g, soft, color, 5), core = glowSprite(T, g, soft, '#ffd57a', 5);
  const R = Array.from({ length: rays }, (_, i) => { const q = glowSprite(T, g, ray, i % 2 ? '#ffd370' : color, 6); q.center.set(0.5, 0); return q; });
  const P = Array.from({ length: sparks }, (_, i) => glowSprite(T, g, star, i % 3 ? '#ffe6a6' : '#fff4d4', 9));
  return { obj: g, set(o = {}) {
    const k = clamp(o.k ?? 1), f = o.f ?? 0; if (!place(g, { pos: o.pos, s: o.s, show: (o.show ?? true) && k > 0.001 })) return this;
    const grow = 0.3 + 0.7 * (1 - (1 - k) ** 3), pu = 1 + 0.04 * Math.sin(f * 0.19);
    halo.scale.setScalar(r * 1.7 * grow * pu); halo.material.opacity = 0.42 * k; core.scale.setScalar(r * 0.75 * grow * pu); core.material.opacity = 0.34 * k;
    R.forEach((q, i) => { q.material.rotation = (i / rays) * TAU + f * 0.0045 + 0.09 * (hash(i) - 0.5); const len = r * (i % 2 ? 0.72 : 1.05) * (0.85 + 0.3 * hash(i * 3)) * grow * (1 + 0.07 * Math.sin(f * 0.09 + i * 2.2)); q.scale.set(r * (i % 2 ? 0.15 : 0.24), len, 1); q.material.opacity = k * (i % 2 ? 0.28 : 0.38) * (0.85 + 0.15 * Math.sin(f * 0.13 + i * 1.3)); });
    P.forEach((p, i) => { const a = hash(i * 3.1) * TAU, t = (f * (0.0035 + 0.003 * hash(i * 2)) + hash(i * 5)) % 1, d = r * (0.2 + 0.85 * Math.sqrt(hash(i * 7))) * grow * (0.85 + 0.25 * t), tw = 0.55 + 0.45 * Math.sin(f * (0.16 + 0.1 * hash(i)) + i * 1.9);
      p.position.set(Math.cos(a) * d, Math.sin(a) * d + 0.22 * (t - 0.5), 0.02); p.scale.setScalar((0.028 + 0.05 * hash(i * 11) ** 2) * (0.7 + 0.5 * tw)); p.material.opacity = k * tw * Math.sin(Math.PI * t) ** 0.5; });
    return this;
  } };
}
