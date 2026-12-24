// @reel pool-five-porches
// props-bethesda.mjs: feet, splash, ripples, mat, shovel, stone hit, thrown earth and year plate. Proof: reels/pool-five-porches/_proof/props.
//   import { sandalFeet, stepLegs, splash, ripples, mat, shovel, stoneHit, earth, yearPlate } from '../../../library/assets/voxel-chibi/props-bethesda.mjs';
//   export async function extras(S, W) { const K = kit(S, W), ft = sandalFeet(K), sp = splash(K, { f0: 0, pos }); return (f, ps, c) => { ft.set({ pos, step: 1 }); sp.set({ f }); }; }
// Contract: name(K, options) -> { obj, set({ pos, s, ry, show, ... }) }. set() is pure in f: call it every frame. Chibi metres, ground y -0.8.
//
//   sandalFeet  pos = the surface between the two soles (water or floor). set({ pos, ry, s, step 0..1 = in the air .. landed, toeOut 0.3 })      { gap 0.44, legH 1.15, hem: colour | null, sink 0.008 }
//   splash      splash(K, { f0, pos, s, seed, twin, r 0.17, h 0.34, back, front }).set({ f, pos?, f0? })   crown of jets, beads, drops, foam rings; gone after 36 f.
//               twin = sandalFeet's gap: one crown per foot. back / front = height of the far / near side (0..1), keeps a face and the sandals clear
//   ripples     ripples(K, { r 0.8, n 4, period 48 }).set({ pos (on the water), k 0..1, f, s })
//   mat         1.0 (x) x 0.45 (z), pos = floor under its middle. set({ pos, ry, s, roll 0..1, stand 0..1 (the finished roll on end) }). Rolls from +x toward -x; at roll 1 it is tied.
//               set({ carry: true, pos, ry, rz }) = only the finished roll (0.45 long along z, r 0.09), pos = ITS CENTRE. matRollAt(roll) = x of the roll's axis on the mat.
//   shovel      pos = where the blade edge strikes. set({ pos, ry, s, hit 0..1 = raised .. struck, tilt 0.95 }). Handle leans toward +x by tilt rad; the grip end stays near the hands
//               (about 0.74 * s up the handle), so swinging only moves the blade. tilt 1.7 = blade level, for throwing earth.
//   stoneHit    stoneHit(K, { f0, pos, s, stone: true }).set({ f })     flash, sparks, chips, dust (30 f); stone = the pale slab under the blade (stays). pos = its top
//   earth       earth(K, { f0, pos, dir: [1, 0, 0], s }).set({ f })     clods fly from pos along dir, land at pos.y - drop (default 0) and stay
//   yearPlate   yearPlate(K, { text, h 0.22 }).set({ pos (centre), cam, s 0 hides, text, f, f0 })   parallel to the lens, shrinks by itself so it never leaves the frame
const G = -0.8, PI = Math.PI;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; }, outCubic = (k) => 1 - (1 - clamp(k)) ** 3;
const INK = '#1c100a';

function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }
const group = (K, par = K.stage) => { const g = new K.T.Group(); par.add(g); return g; };
const lam = (T, c, e = 0.3) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: e });
const inkM = (T) => new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
/** box with rounded edges (chunky toy) */
function roundGeo(T, w, h, d, r, taper = 1) {
  const g = new T.BoxGeometry(w, h, d, 8, 8, 8), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(); r = Math.min(r, w / 2, h / 2, d / 2);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(clamp(v.x, -w / 2 + r, w / 2 - r), clamp(v.y, -h / 2 + r, h / 2 - r), clamp(v.z, -d / 2 + r, d / 2 - r)); v.sub(c); if (v.lengthSq() > 1e-12) v.setLength(r); v.add(c); const k = lerp(1, taper, v.y / h + 0.5); p.setXYZ(i, v.x * k, v.y, v.z * k); }
  g.computeVertexNormals(); return g;
}
/** rounded block with a dark outline. pos = centre */
function toy(T, par, [w, h, d], [x, y, z], color, { r = 0.02, o = 0.008, e = 0.3, taper = 1, mat = null } = {}) {
  const m = new T.Mesh(roundGeo(T, w, h, d, r, taper), mat ?? lam(T, color, e)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m);
  if (o) m.add(new T.Mesh(roundGeo(T, w + 2 * o, h + 2 * o, d + 2 * o, r + o, taper), inkM(T)));
  return m;
}
/** instanced cubes with outlines: put(i, [x, y, z], [w, h, d], rx, ry, rz, colour?) ; off(i) ; done() */
/** unit box (top face narrowed to `tip`, base at y -0.5) with baked face shading and an optional bottom-to-top colour ramp */
function shadedGeo(T, tip = 1, ramp = null) {
  const g = new T.BoxGeometry(1, 1, 1, 1, ramp ? ramp.length - 1 : 1, 1), p = g.attributes.position, nm = g.attributes.normal, col = [], c = new T.Color(), d = new T.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.5, k = lerp(1, tip, y), nx = nm.getX(i), ny = nm.getY(i), sh = ny > 0.5 ? 1 : ny < -0.5 ? 0.62 : Math.abs(nx) > 0.5 ? 0.74 : 0.9; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    if (ramp) { const q = clamp(y) * (ramp.length - 1), j = Math.min(ramp.length - 2, Math.floor(q)); c.set(ramp[j]).lerp(d.set(ramp[j + 1]), q - j); } else c.set('#ffffff'); col.push(c.r * sh, c.g * sh, c.b * sh); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
function cubes(T, par, n, color, { o = 0.006, e = 0.35, glow = false, water = false, tip = 1, ramp = null } = {}) {
  const geo = water ? shadedGeo(T, tip, ramp) : new T.BoxGeometry(1, 1, 1), hull = water && tip < 1 ? shadedGeo(T, tip) : geo, mk = (m) => { const im = new T.InstancedMesh(geo, m, n); im.frustumCulled = false; par.add(im); return im; };
  const a = mk(glow || water ? new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, vertexColors: water }) : new T.MeshLambertMaterial({ color: '#ffffff' })), b = o ? mk(inkM(T)) : null; if (b) { b.geometry = hull; if (water) b.material = new T.MeshBasicMaterial({ color: '#06343c', side: T.BackSide, toneMapped: false }); }
  if (!glow && !water) a.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance = diffuseColor.rgb * ${e.toFixed(3)};`); };
  if (!glow && !water) a.material.customProgramCacheKey = () => `bth-cube-${e.toFixed(3)}`;
  const M = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(), c = new T.Color(color);
  for (let i = 0; i < n; i++) a.setColorAt(i, c);
  const put = (i, pos, size, rx = 0, ry = 0, rz = 0, col = null) => { p.set(...pos); q.setFromEuler(eu.set(rx, ry, rz)); a.setMatrixAt(i, M.compose(p, q, s.set(...size))); if (b) b.setMatrixAt(i, M.compose(p, q, s.set(size[0] + 2 * o, size[1] + 2 * o, size[2] + 2 * o))); if (col) a.setColorAt(i, c.set(col)); };
  const off = (i) => { M.makeScale(0, 0, 0); a.setMatrixAt(i, M); if (b) b.setMatrixAt(i, M); };
  return { a, b, put, off, done() { a.instanceMatrix.needsUpdate = true; if (b) b.instanceMatrix.needsUpdate = true; if (a.instanceColor) a.instanceColor.needsUpdate = true; } };
}
const texCache = new WeakMap();
function soft(T) { let t = texCache.get(T); if (t) return t; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.35, 0.75], [0.66, 0.28], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); t = new T.CanvasTexture(cv); texCache.set(T, t); return t; }
const sprite = (T, par, color, add = false) => { const s = new T.Sprite(new T.SpriteMaterial({ map: soft(T), color, transparent: true, depthWrite: false, opacity: 0, blending: add ? T.AdditiveBlending : T.NormalBlending, toneMapped: !add })); s.renderOrder = 5; par.add(s); return s; };

// ---- the pair of sandalled legs ----------------------------------------------------------------------------------------
/** one solid foot seen from above: narrow round heel, wide round toe end, flat underside (y 0), top falling from the ankle to the toes.
 *  grow = skin of extra thickness, [za, zb] = cut out only that slice, so a strap hugs the foot exactly */
function footGeo(T, { grow = 0, za = -1, zb = 1, sole = 0 } = {}) {
  const Z0 = -0.095, Z1 = 0.205, g = new T.BoxGeometry(1, 1, 1, 14, 6, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5, z = lerp(Math.max(Z0 - grow, za), Math.min(Z1 + grow, zb), p.getZ(i) + 0.5), q = clamp((z - Z0) / (Z1 - Z0));
    const cap = (d, len) => Math.sqrt(clamp(1 - (1 - clamp(d / len)) ** 2)), end = Math.max(0.2, Math.min(cap(z - Z0 + grow, 0.075), cap(Z1 + grow - z, 0.11))), half = (lerp(0.062, 0.083, ss(0.1, 0.75, q)) + grow) * end;
    const top = sole ? sole : (lerp(0.125, 0.074, ss(0.3, 0.95, q)) + grow) * lerp(0.55, 1, end), round = sole ? 1 - 0.08 * Math.abs(u) ** 6 : Math.sqrt(1 - 0.5 * Math.abs(u) ** 3);
    p.setXYZ(i, u * half * (sole ? 1 : 1 - 0.14 * v * v), v * top * (v > 0.5 ? round : 1), z); }
  g.computeVertexNormals(); return g;
}
export function sandalFeet(K, { gap = 0.44, legH = 1.15, hem = null, hemAt = 0.72, sink = 0.008, leather = '#b86a2c', sole = '#cf9350', skin = '#553a2c' } = {}) {
  const T = K.T, g = group(K), feet = [-1, 1].map((side) => {
    const f = new T.Group(), body = new T.Group(); g.add(f); f.add(body);
    const part = (geo, hull, color, y, e = 0.3) => { const m = new T.Mesh(geo, lam(T, color, e)); m.position.y = y; m.castShadow = m.receiveShadow = true; body.add(m); if (hull) m.add(new T.Mesh(hull, inkM(T))); return m; };
    part(footGeo(T, { grow: 0.02, sole: 0.042 }), footGeo(T, { grow: 0.031, sole: 0.052 }).translate(0, -0.005, 0), sole, 0, 0.34);   // sole, the same outline as the foot
    part(footGeo(T), footGeo(T, { grow: 0.009 }), skin, 0.038);                                                                       // the foot, one piece
    for (const [za, zb] of [[0.018, 0.046], [0.097, 0.125]]) part(footGeo(T, { grow: 0.008, za, zb }), footGeo(T, { grow: 0.014, za: za - 0.006, zb: zb + 0.006 }), leather, 0.037, 0.42);   // two straps across
    for (const x of [-0.022, 0.006, 0.029]) { const m = toy(T, body, [0.0055, 0.007, 0.05], [-side * x, 0.107 - 0.1 * Math.abs(x), 0.173], INK, { r: 0.002, o: 0 }); m.rotation.x = 0.34; }   // toe creases, big toe inside
    toy(T, body, [0.074, legH, 0.074], [0, 0.11 + legH / 2, -0.035], skin, { r: 0.036, taper: 1.3 });                    // shin
    toy(T, body, [0.108, 0.27, 0.11], [0, 0.45, -0.042], skin, { r: 0.054, taper: 0.9 });                                // calf
    toy(T, body, [0.108, 0.042, 0.108], [0, 0.19, -0.035], leather, { r: 0.018, o: 0.007, e: 0.42 });                  // the strap round the ankle
    if (hem) { const h = legH + 0.11 - hemAt; toy(T, body, [0.19, h, 0.18], [0, hemAt + h / 2, -0.035], hem, { r: 0.04, taper: 0.92, e: 0.2 }); toy(T, body, [0.208, 0.04, 0.198], [0, hemAt + 0.01, -0.035], '#d9b25e', { r: 0.018, o: 0.006 }); }
    return { f, side };
  });
  return { obj: g, set(o = {}) {
    place(g, o); const step = o.step ?? 1;
    feet.forEach(({ f, side }) => { const k = clamp((step - (side > 0 ? 0.14 : 0)) / 0.86), up = 1 - k * k, sq = step >= 1 ? 0 : Math.max(0, (k - 0.86) / 0.14) * (1 - Math.max(0, (k - 0.95) / 0.05));
      f.position.set(side * (gap / 2 + 0.05 * up), up * (0.55 + 0.1 * (side > 0)) - sink * k, side * 0.035 + 0.06 * up); f.rotation.set(0.42 * up, side * (o.toeOut ?? 0.3), side * 0.09 * up, 'YXZ'); f.scale.set(1 + 0.12 * sq, 1 - 0.12 * sq, 1 + 0.12 * sq); });
    return this; } };
}

/** one person stepping into the water, seen from the thighs down: one tunic with folds across both legs, slim dark limbs like the cast's, strapped sandals.
 *  pos = the water under the landed foot, toes along +z turned by ry. set({ pos, ry, s, land 0..1 = lead foot in the air .. in the water, next 0..1 = rear foot lifted behind .. landed beside it, f }) */
export function stepLegs(K, { cloth = '#7b3b5e', trim = '#e0b45c', hemY = 0.47, skin = '#3a2418', leather = '#d0782c', sole = '#e0a55c' } = {}) {
  const T = K.T, g = group(K), Y = new T.Vector3(0, 1, 0), va = new T.Vector3(), vb = new T.Vector3();
  const foot = () => { const b = new T.Group(); g.add(b); const part = (geo, hull, color, y, e) => { const m = new T.Mesh(geo, lam(T, color, e)); m.position.y = y; m.castShadow = true; b.add(m); m.add(new T.Mesh(hull, inkM(T))); };
    part(footGeo(T, { grow: 0.02, sole: 0.042 }), footGeo(T, { grow: 0.031, sole: 0.052 }).translate(0, -0.005, 0), sole, 0, 0.4); part(footGeo(T), footGeo(T, { grow: 0.009 }), skin, 0.038, 0.4);
    for (const [za, zb] of [[0.0, 0.034], [0.092, 0.126]]) part(footGeo(T, { grow: 0.008, za, zb }), footGeo(T, { grow: 0.014, za: za - 0.006, zb: zb + 0.006 }), leather, 0.037, 0.5);
    toy(T, b, [0.088, 0.036, 0.088], [0, 0.175, -0.035], leather, { r: 0.016, o: 0.007, e: 0.5 }); b.scale.setScalar(0.82); return b; };
  const limb = (w) => { const m = toy(T, g, [w, 1, w], [0, 0, 0], skin, { r: w / 2, o: 0.008, e: 0.4 }); return (a, b) => { va.set(...a); vb.set(...b); m.position.copy(va).add(vb).multiplyScalar(0.5); vb.sub(va); const l = vb.length(); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, vb.normalize()); }; };
  const F = [foot(), foot()], shin = [limb(0.056), limb(0.056)], thigh = [limb(0.066), limb(0.066)];
  // the tunic: one bell across both legs, darker folds, a trimmed hem that lifts at the back where the rear leg swings
  const sk = new T.Group(); g.add(sk); const H = 1.5; toy(T, sk, [0.27, H, 0.37], [0, H / 2, 0], cloth, { r: 0.07, taper: 0.8, e: 0.32, o: 0.01 }); toy(T, sk, [0.29, 0.045, 0.39], [0, 0.03, 0], trim, { r: 0.022, o: 0.008, e: 0.4 });
  const dark = '#' + new T.Color(cloth).multiplyScalar(0.62).getHexString();
  for (const [x, z, h] of [[-0.151, -0.12, 0.62], [-0.151, 0.03, 0.44], [-0.151, 0.15, 0.7], [0.151, -0.1, 0.5], [0.151, 0.1, 0.66]]) toy(T, sk, [0.012, h, 0.022], [x * 0.89, 0.07 + h / 2, z], dark, { r: 0.005, o: 0 });
  for (const [x, h] of [[-0.08, 0.55], [0.02, 0.75], [0.1, 0.45]]) toy(T, sk, [0.022, h, 0.012], [x, 0.07 + h / 2, 0.182], dark, { r: 0.005, o: 0 });
  // the near arm hangs beside the tunic and swings as he steps, so the cropped figure reads as a person
  const arm = new T.Group(); g.add(arm); arm.position.set(0.2, 1.52, 0.02); toy(T, arm, [0.12, 0.42, 0.13], [0, -0.2, 0], cloth, { r: 0.045, taper: 0.8, e: 0.32, o: 0.01 }); toy(T, arm, [0.13, 0.035, 0.14], [0, -0.41, 0], trim, { r: 0.016, o: 0.008, e: 0.4 });
  toy(T, arm, [0.05, 0.2, 0.05], [0, -0.5, 0], skin, { r: 0.024, o: 0.008, e: 0.4 }); toy(T, arm, [0.09, 0.1, 0.08], [0, -0.63, 0.01], skin, { r: 0.038, o: 0.008, e: 0.4 });
  return { obj: g, set(o = {}) { place(g, o); arm.rotation.set(-0.35 + 0.6 * (o.next ?? 0) + 0.03 * Math.sin((o.f ?? 0) * 0.3), 0, 0.16); const l = 1 - (o.land ?? 1), n = 1 - (o.next ?? 0), sw = 0.02 * Math.sin((o.f ?? 0) * 0.5);
    const P = [[0.07, 0.4 * l, 0.02 + 0.1 * l], [-0.07, 0.3 * n + 0.1 * Math.sin(PI * n), -0.4 * n]], pit = [-0.25 * l, 0.85 * n], hip = [[0.07, hemY + 0.14, 0.02], [-0.07, hemY + 0.14, -0.04]];
    P.forEach((p, i) => { F[i].position.set(...p); F[i].rotation.set(pit[i], 0, 0); const c = Math.cos(pit[i]), s = Math.sin(pit[i]), ank = [p[0], p[1] + 0.09 * c + 0.029 * s, p[2] + 0.09 * s - 0.029 * c], bend = i ? n : l * 0.6, knee = [p[0], lerp((ank[1] + hip[i][1]) / 2, hemY - 0.12, bend), lerp((ank[2] + hip[i][2]) / 2, 0.08, bend)]; shin[i](ank, knee); thigh[i](knee, hip[i]); });
    sk.position.set(0, hemY, -0.02); sk.rotation.set(0.1 + sw, 0, 0); return this; } };
}

// ---- splash -------------------------------------------------------------------------------------------------------------
export function splash(K, { f0 = 0, pos = [0, G, 0], s = 1, seed = 0, back = 0.45, front = 0.45, h = 0.34, r = 0.17, twin = 0 } = {}) {
  const T = K.T, g = group(K), at = twin ? [-twin / 2, twin / 2] : [0], C = at.length, NS = 18, ND = 22, NF = 2, SEG = 26, NB = 14, MID = '#16c2e0', PALE = '#8aeefc', WHITE = '#d6fbff';
  const jet = cubes(T, g, C * NS, '#ffffff', { o: 0.006, water: true, tip: 0.62, ramp: ['#087f9c', '#12b4d6', '#3fd2ee', '#d6fbff'] }), bead = cubes(T, g, C * NS, WHITE, { o: 0.005, water: true }), drop = cubes(T, g, C * ND, WHITE, { o: 0.0045, water: true }),
    foam = cubes(T, g, C * NF * SEG, WHITE, { o: 0.0035, water: true }), boil = cubes(T, g, C * NB, WHITE, { o: 0.004, water: true });
  g.position.set(...pos); const eu = new T.Euler(), q4 = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), dir = new T.Vector3();
  return { obj: g, set(o = {}) {
    const f = (o.f ?? 0) - (o.f0 ?? f0), on = f >= 0 && f < 40 && (o.show ?? true); g.visible = on; if (o.pos) g.position.set(...o.pos); g.scale.setScalar(o.s ?? s); if (!on) return this;
    const t = (f + 2.2) / 30, u = clamp((f + 4) / 24), arch = Math.sin(PI * u ** 0.6), R = r * (0.72 + 0.45 * outCubic((f + 3) / 16)), fade = 1 - ss(0.62, 1, u);
    // with twin, nothing rises in the gap between the feet (a face stays clear behind it) or in front of the sandals
    const gapX = twin / 2 - 0.035, inGap = (x, y) => twin && y > 0.17 && Math.abs(x) < gapX;
    at.forEach((cx, c) => { const sd = seed + c * 41, side = twin ? Math.sign(cx) : 0;
      // the crown wall: contiguous flaring columns, every third one a tall point with a white cap and a bead flying off it
      for (let i = 0; i < NS; i++) { const id = c * NS + i, a = (i / NS) * 2 * PI + c * 0.17, sn = Math.sin(a), cs = Math.cos(a), point = i % 3 === 0, near = side ? ss(0.0, 0.55, sn) : 0,
        H0 = h * [0.95, 0.52, 0.36][i % 3] * (0.82 + 0.36 * hash(i * 3.3 + sd)) * lerp(1, back, ss(0.1, -0.7, sn)) * lerp(1, side ? 1 : front, ss(0.3, 0.9, sn)) * lerp(1, 0.34, near) * (side && side * cs > 0.2 ? 1.5 : 1) * arch,
        H = side && -side * cs > 0.15 ? Math.min(H0, 0.15) : H0, lean = 0.28 + 0.6 * u, w = ((2 * PI * R) / NS) * (0.4 + 0.66 * fade);
        if (H < 0.012) { jet.off(id); bead.off(id); continue; }
        dir.set(cs * Math.sin(lean), Math.cos(lean), sn * Math.sin(lean) * 0.85).normalize(); q4.setFromAxisAngle(Y, PI / 2 - a); const tiltQ = new T.Quaternion().setFromUnitVectors(Y, dir); eu.setFromQuaternion(tiltQ.multiply(q4));
        const bx = cx + cs * R, bz = sn * R * (0.84 + 0.45 * near), len = H / Math.cos(lean);
        jet.put(id, [bx + dir.x * len / 2, dir.y * len / 2, bz + dir.z * len / 2], [w * 1.08, len, w * 0.6], eu.x, eu.y, eu.z);
        if (!point || near > 0.3 || (side && -side * cs > 0.15 && H > 0.12)) { bead.off(id); continue; }
        const ahead = len + 0.04 + 0.09 * u, bs = (0.03 + 0.016 * hash(i * 9 + sd)) * (0.35 + 0.65 * fade);
        bead.put(id, [bx + dir.x * ahead, dir.y * ahead - 0.1 * u * u, bz + dir.z * ahead], [bs, bs * 1.2, bs], eu.x, eu.y, eu.z, WHITE); }
      for (let i = 0; i < ND; i++) { const id = c * ND + i, a = hash(i * 1.7 + sd) * 2 * PI, sn = Math.sin(a), v = 0.15 + 0.6 * hash(i * 2.9 + sd), vy = (0.7 + 1.6 * hash(i * 4.3 + sd) ** 1.5) * lerp(1, back + 0.15, ss(0.1, -0.7, sn)), y = 0.04 + vy * t - 3.4 * t * t, sz = 0.012 + 0.026 * hash(i * 5.5 + sd) ** 2;
        const rr = r * 0.8 + v * t, dx = cx + Math.cos(a) * rr; if (y < 0 || inGap(dx, y) || (twin && sn > 0.25 && y > 0.11)) { drop.off(id); continue; } drop.put(id, [dx, y * (h / 0.34), sn * rr * 0.8], [sz, sz * 1.4, sz], 3 * t * hash(i), a, 2 * t, [MID, PALE, WHITE, WHITE][i % 4]); }
      for (let n = 0; n < NF; n++) { const q = clamp((f - n * 6) / 30), rr = r * (1.45 + n * 0.12) + 0.4 * outCubic(q), w = 0.035 * (1 - q) * (n ? 0.7 : 1);
        for (let i = 0; i < SEG; i++) { const a = (i / SEG) * 2 * PI + n * 0.12 + c * 0.1, id = c * NF * SEG + n * SEG + i; if (f < n * 6 || q >= 1) { foam.off(id); continue; } foam.put(id, [cx + Math.cos(a) * rr * 1.05, 0.006, Math.sin(a) * rr * 0.82], [w * (0.7 + 0.7 * hash(id)), w * 0.55, w * 1.7], 0, -a, 0, i % 4 ? WHITE : PALE); } }
      for (let i = 0; i < NB; i++) { const id = c * NB + i, a = (i / NB) * 2 * PI, k = 1 - ss(12, 30, f), sz = (0.028 + 0.022 * hash(i + sd)) * k * (side && Math.sin(a) > 0.2 ? 0.75 : 1), rr = R * (0.95 + 0.14 * hash(i * 3 + sd)); if (sz < 0.004) { boil.off(id); continue; } boil.put(id, [cx + Math.cos(a) * rr, sz * 0.3, Math.sin(a) * rr * (side && Math.sin(a) > 0.2 ? 1.25 : 0.83)], [sz, sz * 0.7, sz], 0, a * 3, 0, [PALE, WHITE, MID][i % 3]); }
    });
    jet.done(); bead.done(); drop.done(); foam.done(); boil.done(); return this; } };
}

// ---- rings on the water -------------------------------------------------------------------------------------------------
export function ripples(K, { r = 0.8, n = 4, period = 48, size = 0.04, seed = 0 } = {}) {
  const T = K.T, g = group(K), SEG = 72, crest = cubes(T, g, n * SEG, '#ffffff', { o: 0, water: true }), trough = cubes(T, g, n * SEG, '#0a5560', { o: 0, water: true });
  return { obj: g, set(o = {}) { const k = o.k ?? 1, f = o.f ?? 0; place(g, o); g.visible = (o.show ?? true) && k > 0.01; if (!g.visible) return this;
    for (let i = 0; i < n; i++) { const q = ((f / period + i / n) % 1 + 1) % 1, rr = 0.07 + r * q, a0 = ss(0, 0.1, q) * (1 - q) ** 0.6 * clamp(k), w = size * a0, seg = (2 * PI * rr) / SEG;
      for (let j = 0; j < SEG; j++) { const id = i * SEG + j, a = (j / SEG) * 2 * PI, wob = 1 + 0.018 * Math.sin(a * 7 + i * 2 + f * 0.16), x = Math.cos(a) * rr * wob, z = Math.sin(a) * rr * wob, hi = Math.sin(a * 3 + i + seed - f * 0.09);
        if (w < 0.003) { crest.off(id); trough.off(id); continue; }
        crest.put(id, [x, w * 0.22, z], [w * (0.8 + 0.25 * hi), w * 0.55, seg * 1.06], 0, -a, 0, hi > 0.62 ? '#d6fbff' : hi > -0.3 ? '#7fe8fa' : '#2cc4de');
        const r2 = rr * wob - w * 0.95; trough.put(id, [Math.cos(a) * r2, 0.002, Math.sin(a) * r2], [w * 0.9, 0.004, seg * 1.06], 0, -a, 0); } }
    crest.done(); trough.done(); return this; } };
}

// ---- woven reed mat -----------------------------------------------------------------------------------------------------
const MAT = { L: 1.0, D: 0.45, th: 0.022, r0: 0.026 };
const rAt = (s) => Math.sqrt(MAT.r0 * MAT.r0 + (MAT.th * s) / PI);
/** local x of the roll's axis on the mat at this roll amount */
export const matRollAt = (roll) => -MAT.L / 2 + MAT.L * (1 - clamp(roll));
export function mat(K, { reed = '#d9b362', reed2 = '#c29a4c', stripe = '#14655f', stripe2 = '#1d8a7a' } = {}) {
  const T = K.T, g = group(K), body = new T.Group(); g.add(body);
  const NX = 64, NZ = 11, { L, D, th } = MAT, dx = L / NX, dz = D / NZ, cell = cubes(T, body, NX * NZ, reed, { o: 0.0045, e: 0.34 });
  const cord = [-1, 1].map((q) => { const c = new T.Group(); body.add(c); const m = new T.Mesh(new T.TorusGeometry(1, 0.075, 8, 36), lam(T, '#6e3f1c', 0.35)); c.add(m); m.add(new T.Mesh(new T.TorusGeometry(1, 0.125, 8, 36), inkM(T))); c.position.z = q * D * 0.27; return c; });
  const knot = toy(T, body, [0.04, 0.035, 0.035], [0, 0, D * 0.27], '#6e3f1c', { r: 0.012 });
  const colorOf = (i, j) => { const band = j === 1 || j === 2 || j === 8 || j === 9 ? 1 : j === 5 ? 2 : 0, edge = i < 3 || i >= NX - 3; const even = (Math.floor(i / 2) + j) % 2; return edge ? (even ? stripe : stripe2) : band === 1 ? (even ? stripe : stripe2) : band === 2 ? (even ? stripe2 : reed2) : (even ? reed : reed2); };
  return { obj: g, set(o = {}) {
    const carry = !!o.carry, roll = carry ? 1 : clamp(o.roll ?? 0), stand = o.stand ?? 0; place(g, o); const xf = matRollAt(roll), Lr = L * roll, R = rAt(Lr) + th / 2, sA = (s) => (2 * PI * (rAt(s) - MAT.r0)) / th, top = sA(Lr);
    for (let i = 0; i < NX; i++) { const x = -L / 2 + (i + 0.5) * dx, u = x - xf; let px, py, a = 0, len = dx * 1.04;
      if (u <= 0 || roll <= 0) { px = x; py = th / 2; }
      else { const s = L / 2 - x, rr = rAt(Math.max(0, s)); a = top - sA(Math.max(0, s)); px = xf + rr * Math.sin(a); py = R - rr * Math.cos(a); len = dx * 1.12; }
      for (let j = 0; j < NZ; j++) { const id = i * NZ + j, weave = (Math.floor(i / 2) + j) % 2, z = -D / 2 + (j + 0.5) * dz + (i < 1 || i >= NX - 1 ? 0.002 : 0); cell.put(id, [px, py + (roll <= 0 || u <= 0 ? weave * 0.004 : 0), z], [len, th * (0.82 + 0.18 * weave), dz * 0.98], 0, 0, a, colorOf(i, j)); } }
    cell.done(); const tied = ss(0.93, 1, roll); cord.forEach((c) => { c.visible = tied > 0; c.position.set(xf, R, c.position.z); c.scale.set(R * (0.99 + 0.4 * (1 - tied)), R * (0.99 + 0.4 * (1 - tied)), 0.1); }); knot.visible = tied > 0.5; knot.position.set(xf, 2 * R + 0.012, D * 0.27);
    if (carry) body.position.set(-xf, -R, 0); else body.position.set(0, 0, 0);
    body.rotation.set(0, 0, 0); if (!carry && stand > 0 && roll > 0.93) { const a = (stand * PI) / 2; body.rotation.x = -a; body.position.set(0, lerp(R, D / 2, stand) - R * Math.cos(a), R * Math.sin(a)); }
    return this; } };
}

// ---- shovel and the strike ----------------------------------------------------------------------------------------------
export function shovel(K, { wood = '#a8713c', steel = '#76909f' } = {}) {
  const T = K.T, g = group(K), arm = new T.Group(), tool = new T.Group(); g.add(arm); arm.add(tool); const PIV = 0.74;
  toy(T, tool, [0.19, 0.17, 0.028], [0, 0.125, 0], steel, { r: 0.012, o: 0.009, e: 0.3 });                          // blade
  toy(T, tool, [0.14, 0.06, 0.024], [0, 0.028, 0], '#b4cdd9', { r: 0.012, o: 0.008, e: 0.4 });                        // edge
  for (const x of [-0.09, 0.09]) toy(T, tool, [0.022, 0.16, 0.048], [x, 0.135, 0], steel, { r: 0.01, o: 0.006 });
  toy(T, tool, [0.055, 0.12, 0.052], [0, 0.245, 0], '#6d7780', { r: 0.02 });                                          // socket
  toy(T, tool, [0.042, 0.5, 0.042], [0, 0.54, 0], wood, { r: 0.018 });
  for (const x of [-0.052, 0.052]) toy(T, tool, [0.032, 0.11, 0.034], [x, 0.83, 0], wood, { r: 0.012 });
  for (const y of [0.782, 0.886]) toy(T, tool, [0.14, 0.036, 0.038], [0, y, 0], wood, { r: 0.015 });
  return { obj: g, set(o = {}) { place(g, o); const hit = clamp(o.hit ?? 1), back = hit < 0.3 ? -0.14 * Math.sin((hit / 0.3) * PI) : 0, k = clamp(hit) ** 2.2;
    const tilt = -(o.tilt ?? 0.95), raise = (1 - k) - back; arm.position.set(PIV * Math.sin(-tilt) + 0.04 * raise, PIV * Math.cos(tilt) + 0.06 * raise, 0); arm.rotation.z = tilt - 0.42 * raise; tool.position.set(0, -PIV, 0); return this; } };
}

export function stoneHit(K, { f0 = 0, pos = [0, G, 0], s = 1, seed = 0, stone = false } = {}) {
  const T = K.T, g = group(K), fx = new T.Group(); g.add(fx);
  if (stone) { for (const [w, h, d, x, y, z, c] of [[0.26, 0.17, 0.3, -0.135, -0.086, 0, '#857d6e'], [0.23, 0.165, 0.32, 0.12, -0.089, 0.01, '#777062'], [0.2, 0.11, 0.22, -0.37, -0.115, 0.05, '#6e675c'], [0.17, 0.09, 0.2, 0.33, -0.125, -0.03, '#8a8170']]) toy(T, g, [w, h, d], [x, y, z], c, { r: 0.014, o: 0.008, e: 0.14 });
    for (const [x, y, len, a] of [[0.012, -0.03, 0.07, 1.1], [0.035, -0.082, 0.065, 2.1], [0.012, -0.128, 0.055, 1.25]]) { const m = toy(T, g, [len, 0.011, 0.004], [x, y, 0.166], INK, { r: 0.002, o: 0 }); m.rotation.z = a; } }
  const NS = 22, sparks = cubes(T, fx, NS, '#ffe27a', { o: 0.0022, water: true, tip: 0.1 }), chips = cubes(T, fx, 14, '#cdb98f', { o: 0.005, e: 0.3 }), dust = Array.from({ length: 16 }, (_, i) => sprite(T, fx, i % 2 ? '#e8d5a8' : '#cdb184')), star = Array.from({ length: 2 }, (_, i) => sprite(T, fx, i ? '#fffbe8' : '#ffb52e', true));
  const rays = cubes(T, fx, 9, '#fff3b0', { o: 0.004, glow: true, tip: 1 });
  g.position.set(...pos);
  return { obj: g, set(o = {}) {
    const f = (o.f ?? 0) - (o.f0 ?? f0); g.visible = o.show ?? true; if (o.pos) g.position.set(...o.pos); g.scale.setScalar(o.s ?? s); fx.visible = f >= 0 && f < 34; if (!fx.visible) return this; const t = (f + 1.6) / 30;
    for (let i = 0; i < NS; i++) { const a = 0.12 + (PI - 0.24) * hash(i * 1.9 + seed), v = 0.7 + 1.5 * hash(i * 3.1 + seed), z = (hash(i * 7.7) - 0.3) * 0.7, vx = Math.cos(a) * v, vy = Math.sin(a) * v - 7 * t, life = 1 - f / (7 + 9 * hash(i * 5.3));
      if (life <= 0) { sparks.off(i); continue; } const x = vx * t, y = Math.sin(a) * v * t - 3.5 * t * t, len = (0.05 + 0.08 * hash(i)) * (0.4 + 0.6 * life); sparks.put(i, [x, y + 0.02, z * t + 0.06], [0.016 * (0.5 + life), len, 0.016 * (0.5 + life)], 0, 0, Math.atan2(vy, vx) - PI / 2, ['#fff2a0', '#ffb300', '#ff6a00'][i % 3]); }
    for (let i = 0; i < 14; i++) { const a = hash(i * 2.3 + seed) * 2 * PI, v = 0.2 + 0.6 * hash(i * 4.1), vy = 0.6 + 1.3 * hash(i * 6.3), y = vy * t - 4 * t * t, land = y < 0, tt = land ? vy / 4 : t, sz = 0.018 + 0.028 * hash(i * 9); chips.put(i, [Math.cos(a) * v * tt, Math.max(sz / 2, y), Math.sin(a) * v * tt * 0.6 + 0.04], [sz, sz * 0.8, sz], 7 * tt, 5 * tt * hash(i), 0, ['#d9c8a0', '#bda77d', '#e8dab6'][i % 3]); }
    const q = clamp(f / 30), e = outCubic(q); dust.forEach((d, i) => { const a = (i / 16) * 2 * PI + hash(i), rr = (0.09 + 0.3 * hash(i * 3)) * (0.35 + e); d.position.set(Math.cos(a) * rr, 0.03 + 0.14 * e * hash(i * 5), Math.sin(a) * rr * 0.55); d.scale.setScalar(0.1 + 0.2 * e * (0.6 + hash(i * 7))); d.material.opacity = 0.62 * (1 - q) ** 1.2; });
    const fl = clamp(1 - f / 6); star.forEach((d, i) => { d.position.set(0, 0.03, 0.08); d.scale.setScalar((i ? 0.19 : 0.5) * (0.6 + 0.6 * fl)); d.material.opacity = fl * (i ? 0.9 : 0.55); });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 1.16 - 0.25, rr = 0.1 + 0.022 * f + 0.03 * (i % 2), len = (i % 2 ? 0.07 : 0.11) * clamp(1 - f / 8); if (len <= 0) { rays.off(i); continue; } rays.put(i, [Math.cos(a) * rr, Math.sin(a) * rr + 0.02, 0.09], [len * 1.5, 0.024 * clamp(1 - f / 9), 0.012], 0, 0, a, i % 2 ? '#ffb300' : '#fff2a0'); }
    sparks.done(); chips.done(); rays.done(); return this; } };
}

// ---- thrown earth --------------------------------------------------------------------------------------------------------
export function earth(K, { f0 = 0, pos = [0, G, 0], dir = [1, 0, 0], s = 1, seed = 0, n = 70, drop = 0 } = {}) {
  const T = K.T, g = group(K), clods = cubes(T, g, n, '#6b4526', { o: 0.0055, e: 0.16 }), dust = Array.from({ length: 12 }, (_, i) => sprite(T, g, i % 2 ? '#b98c58' : '#d0a974'));
  const dl = Math.hypot(dir[0], dir[2]) || 1, dx = dir[0] / dl, dz = dir[2] / dl; g.position.set(...pos);
  return { obj: g, set(o = {}) {
    const f = (o.f ?? 0) - (o.f0 ?? f0), on = f >= 0 && (o.show ?? true); g.visible = on; if (o.pos) g.position.set(...o.pos); g.scale.setScalar(o.s ?? s); if (!on) return this; const t = (f + 2) / 30;
    for (let i = 0; i < n; i++) { const along = 0.35 + 0.6 * hash(i * 1.3 + seed), side = (hash(i * 2.7 + seed) - 0.5) * 0.4, vy = 0.55 + 0.9 * hash(i * 3.9 + seed), d = (i / n) * 0.19, tt = Math.max(0, t - d), sz = 0.022 + 0.06 * hash(i * 5.1) ** 2.2, floor = -drop + sz * 0.4,
      tl = (vy + Math.sqrt(vy * vy + 2 * 7 * Math.max(0, 0.05 - floor))) / 7, k = Math.min(tt, tl), y = k >= tl ? floor : 0.05 + vy * k - 3.5 * k * k;
      clods.put(i, [dx * along * k - dz * side * k * 2, y, dz * along * k + dx * side * k * 2], [sz, sz * 0.85, sz], 6 * k * hash(i), 5 * k * hash(i + 2), 0, ['#6b4526', '#4f311b', '#825a30', '#432915', '#96703f'][i % 5]); }
    const q = clamp(f / 34); dust.forEach((d, i) => { const a = hash(i * 3.3), e = outCubic(q), rr = e * (0.08 + 0.4 * a); d.position.set(dx * rr + (hash(i) - 0.5) * 0.14, 0.05 + 0.34 * e * hash(i * 7) - 0.1 * q * q, dz * rr + (hash(i * 9) - 0.5) * 0.14); d.scale.setScalar(0.12 + 0.24 * e); d.material.opacity = 0.55 * (1 - q) ** 1.2; });
    clods.done(); return this; } };
}

// ---- year / place plate ---------------------------------------------------------------------------------------------------
export function yearPlate(K, { text = '38 YEARS?', h = 0.22, bg = '#fffaea', ink = '#1d130b', rim = '#c99a3e', font = 'Arial Black, Arial', onTop = true } = {}) {
  const T = K.T, g = group(K), cv = document.createElement('canvas'), cx = cv.getContext('2d'), H = 300, F = `900 176px ${font}`;
  let tex = null, cur = null, wm = h * 3;
  const mk = (ro) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, fog: false, depthTest: !onTop, depthWrite: false })); m.renderOrder = ro; m.frustumCulled = false; g.add(m); return m; };
  const shadow = mk(40), face = mk(41); shadow.material.color.set('#000000');
  const box = (x, y, w, hh, r, c) => { cx.fillStyle = c; cx.beginPath(); cx.roundRect(x, y, w, hh, r); cx.fill(); };
  const draw = (txt) => { if (txt === cur) return; cur = txt; cx.font = F; const W = Math.ceil(cx.measureText(txt).width) + 180; cv.width = W; cv.height = H; wm = (h * W) / H;
    box(0, 0, W, H, 54, INK); box(14, 14, W - 28, H - 28, 42, rim); box(34, 34, W - 68, H - 68, 28, INK); box(42, 42, W - 84, H - 84, 22, bg);
    cx.font = F; cx.fillStyle = ink; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; const m = cx.measureText(txt); cx.fillText(txt, W / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    tex?.dispose(); tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; for (const p of [face, shadow]) { p.material.map = tex; p.material.needsUpdate = true; }
    face.scale.set(wm, h, 1); shadow.scale.set(wm, h, 1); shadow.position.set(h * 0.06, -h * 0.09, -0.004); shadow.material.opacity = 0.38; };
  draw(text); let want = text;
  return { obj: g, set(o = {}) {
    if (o.text !== undefined) want = o.text; draw(want); let s = o.s ?? 1; const pop = o.f != null && o.f0 != null; if (pop) s *= o.f < o.f0 ? 0 : outBack((o.f - o.f0 + 1) / 8, 2.2);
    g.visible = (o.show ?? true) && s > 0.01; if (o.pos) g.position.set(...o.pos); const c = o.cam;
    if (c) { const V = new T.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]).normalize(), right = new T.Vector3().crossVectors(V, new T.Vector3(0, 1, 0)).normalize(), up = new T.Vector3().crossVectors(right, V), d = new T.Vector3(g.position.x - c.pos[0], g.position.y - c.pos[1], g.position.z - c.pos[2]);
      g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, up, V.clone().negate()));
      if (c.roll) g.rotateZ((c.roll * PI) / 180);
      const z = Math.max(0.05, d.dot(V)), tan = Math.tan(((c.fov ?? 40) * PI) / 360), halfW = z * tan * (1080 / 1920), halfH = z * tan, off = d.dot(right), fit = (2 * Math.max(0.05, halfW * 0.92 - Math.abs(off))) / (wm * 1.06), fitH = (2 * Math.max(0.02, halfH * 0.95 - Math.abs(d.dot(up)))) / (h * 1.2);
      s = Math.min(s, fit, fitH); }
    g.scale.setScalar(Math.max(0.001, s)); return this; } };
}
