// voxel-chibi Tyre props (browser, engine3d), 2026-12-17, crumbs-under-the-table. Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { puppy, longTable, crumb, wordPlate, blanket, handPoint, longShadow, TABLE } from '../../../library/assets/voxel-chibi/props-tyre.mjs';
//   export async function extras(S, W) { const K = kit(S, W), dog = puppy(K, { light: W.cardLight }); return (f) => { dog.set({ pos: [0.1, -0.8, -0.6], f, sit: 1, wag: 1, pant: 1, lookUp: 25 }); }; }
// Contract (as props-home.mjs): name(K, options) -> { obj, set({ pos, s, ry, show, ... }) }. pos = base centre unless noted. Every set() is a pure function of what you pass: call it every frame.
// Sizes are chibi metres: ground y -0.8, a lineup figure about 0.96 m. Loads in node too (no browser global at top level). README.md has the table; proof reels/_set_tyre_proof.
const G = -0.8, D2R = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel geometry ----------------------------------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.9], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.9], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.07], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.66], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.82]];
/** merged boxes [x, y0, z, w, h, d, '#colour'] (x z centre, y0 bottom) with vertex colours; shaded = bake a little light per face (for unlit materials); grow = metres added on every side */
function boxGeo(T, list, { shaded = false, grow = 0, skip = null } = {}) {
  const P = [], N = [], C = [], I = [], c = new T.Color(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col], bi) => { c.set(col ?? '#ffffff'); FACES.forEach(([n, q, sh], fi) => { if (skip?.(bi, fi)) return; const k = shaded ? sh : 1;
    for (const [a, b, e] of q) { P.push(x - w / 2 - grow + a * (w + 2 * grow), y - grow + b * (h + 2 * grow), z - d / 2 - grow + e * (d + 2 * grow)); N.push(...n); C.push(Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** voxel model: fn(ix, iy, iz) -> '#colour' | null over a [nx, ny, nz] grid of u metres, grid origin at o (its low corner). Returns the box list and a hidden-face test. */
function voxels(u, [nx, ny, nz], o, fn) {
  const at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? null : fn(x, y, z)), L = [], H = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) { const c = at(x, y, z); if (!c) continue; const h = FACES.map(([n]) => !!at(x + n[0], y + n[1], z + n[2])); if (h.every(Boolean)) continue; L.push([o[0] + (x + 0.5) * u, o[1] + y * u, o[2] + (z + 0.5) * u, u, u, u, c]); H.push(h); }
  return { L, skip: (b, f) => H[b][f] };
}
/** lit prop material: vertex colours with a share of self-light, like the sets' voxel kits */
const litMat = (T, E = 0.3) => { const m = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: E, fog: false }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); }; m.customProgramCacheKey = () => 'tyre-lit'; return m; };
const radialTex = (T, stops = [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); };
const contact = (T, par, w, d, a, color = '#2a1a10') => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radialTex(T, [[0, 1], [0.45, 0.75], [0.75, 0.25], [1, 0]]), color, transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.y = 0.028; m.renderOrder = 2; par.add(m); return m; };

// ---- the puppy ---------------------------------------------------------------------------------------------------------
/** Blocky voxel puppy, 0.38 m tall, nose toward +z (ry turns it; ry = 0 faces an az 0 camera). Unlit like the cast cards, with the cast's dark outline: pass light: W.cardLight so it
 *  takes the same light as the characters. options: coat, dark (ears, back), cream (muzzle, chest, paws), seed (blink clock), outline.
 *  set({ pos, ry, s, f,            f = frame: drives wag, pant, breath and blinks
 *    sit 0..1 (0 stands), wag 0..1, pant 0..1 (tongue out), tilt deg (head to its side), lookUp deg (nose up, 0..30: a low lens loses the eyes behind the muzzle above 20), turn deg (head left / right), look [x, y] -1..1 (eyes), brow 0..1 (begging),
 *    hop 0..1 (one jump played from 0 to 1, about 12 f), hopH 0.14, trot 0..1 (legs step), ears 0..1 (perked), blink 0..1 (default automatic), show })
 *  .head() = world point of the nose after the last set. */
export function puppy(K, { light = null, coat = ['#b07a4c', '#a87245', '#b88254', '#ac7648'], dark = ['#754a30', '#6b4229', '#7d5136'], cream = ['#f6e3c2', '#eed8b2', '#fbecd0'], seed = 2, outline = 0.008 } = {}) {
  const T = K.T, g = new T.Group(), root = new T.Group(); K.stage.add(g); g.add(root);
  const mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), inkAt = (d) => { const m = new T.MeshBasicMaterial({ color: '#1c100a', side: T.BackSide, fog: false });   // outline hull, pushed d metres away from the lens in depth only, so nearer parts of the dog hide its inner edges
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n vec4 farP = projectionMatrix * vec4(mvPosition.xyz * (1.0 + ${d.toFixed(3)} / length(mvPosition.xyz)), 1.0); gl_Position.z = farP.z / farP.w * gl_Position.w;`); }; m.customProgramCacheKey = () => 'ink' + d; return m; },
    INK = { near: inkAt(0.002), head: inkAt(0.02), limb: inkAt(0.06), body: inkAt(0.12) }; if (light) mat.color = light; else mat.color.set('#ffffff').multiplyScalar(0.8);
  const j = (x, y, z, k = 0) => hash(x * 7.3 + y * 13.7 + z * 3.1 + k), U = 0.022;
  const part = (par, list, skip = null, line = true, ink = INK.near) => { const m = new T.Mesh(boxGeo(T, list, { shaded: true, skip }), mat); m.castShadow = true; par.add(m); if (line && outline) par.add(new T.Mesh(boxGeo(T, list, { grow: outline, skip }), ink)); return m; };
  const vox = (par, n, o, fn, ink) => { const v = voxels(U, n, o, fn); return part(par, v.L, v.skip, true, ink); };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  const edge = (x, y, z, [a, b, c]) => (x === 0 || x === a - 1) + (y === 0 || y === b - 1) + (z === 0 || z === c - 1);
  // body: hips at the group's origin, chest toward +z; dark saddle on the back, cream chest and belly
  const body = grp(root), BN = [8, 6, 10]; vox(body, BN, [-0.088, -0.066, -0.06], (x, y, z) => (edge(x, y, z, BN) >= 2 ? null : y <= 1 || (z >= 8 && x > 1 && x < 6 && y < 5) ? pick(cream, j(x, y, z)) : y === 5 && z < 8 && x > 1 && x < 6 ? pick(dark, j(x, y, z)) : pick(coat, j(x, y, z))), INK.body);
  // tail: three blocks curling up, cream tip, hinged at the rump
  const tail = grp(body, 0, 0.045, -0.06), t2 = grp(tail, 0, 0.05, -0.03), t3 = grp(t2, 0, 0.05, -0.008); part(tail, [[0, -0.01, -0.012, 0.045, 0.065, 0.045, coat[0]]]); part(t2, [[0, -0.005, 0, 0.04, 0.058, 0.04, coat[1]]]); part(t3, [[0, -0.005, 0.004, 0.034, 0.05, 0.034, cream[0]]]);
  // legs: shafts of height 1 (scaled), paws, and the haunches of a sitting dog
  const leg = () => { const l = grp(root), sh = grp(l), pw = grp(l); part(sh, [[0, 0, 0, 0.046, 1, 0.046, coat[1]]], null, false); const hull = new T.Mesh(boxGeo(T, [[0, 0, 0, 0.046 + 2 * outline, 1, 0.046 + 2 * outline]]), INK.limb); sh.add(hull); part(pw, [[0, 0, 0.008, 0.056, 0.034, 0.066, cream[0]]]); part(pw, [-0.01, 0.01].map((x) => [x, 0.002, 0.0418, 0.004, 0.02, 0.003, '#a07a58']), null, false); return { l, sh, pw }; };
  const FL = [leg(), leg()], RL = [leg(), leg()], haunch = [-1, 1].map((s) => { const h = grp(root); vox(h, [2, 4, 5], [-0.022, -0.044, -0.055], (x, y, z) => ((y === 0 || y === 3) && (z === 0 || z === 4) ? null : pick(coat, j(x + s, y, z, 5))), INK.limb); return h; });
  // head: origin = neck joint. A big rounded block, cream blaze, boxy muzzle, jaw with tongue, big eyes with two highlights, brow spots, floppy ears
  const head = grp(root), HN = [11, 8, 8], HO = [-0.121, -0.03, -0.065], fz = HO[2] + 8 * U;
  vox(head, HN, HO, (x, y, z) => { const e = edge(x, y, z, HN); if (e >= 2) return null; if (z >= 6 && x === 5 && y > 2) return pick(cream, j(x, y, z)); if (y <= 1 && z >= 4) return pick(cream, j(x, y, z)); return y >= 6 && z < 5 ? pick(dark, j(x, y, z) * 0.9) : pick(coat, j(x, y, z)); }, INK.head);
  const snout = grp(head, 0, 0, fz); part(snout, [[0, 0.004, 0.022, 0.104, 0.046, 0.052, cream[0]], [0, 0.04, 0.016, 0.07, 0.014, 0.04, cream[2]]]); part(snout, [[0, 0.034, 0.05, 0.044, 0.028, 0.018, '#241512'], [-0.008, 0.052, 0.0595, 0.012, 0.005, 0.002, '#8a7470']], null, false); part(snout, [[0, 0.01, 0.0485, 0.006, 0.026, 0.002, '#5a3524'], [-0.02, 0.008, 0.0485, 0.036, 0.005, 0.002, '#5a3524'], [0.02, 0.008, 0.0485, 0.036, 0.005, 0.002, '#5a3524']], null, false);
  const jaw = grp(head, 0, 0.004, fz - 0.004), tongue = grp(jaw, 0, -0.002, 0.03); part(jaw, [[0, -0.02, 0.02, 0.078, 0.018, 0.042, cream[1]]]); const mouthIn = part(jaw, [[0, -0.003, 0.02, 0.07, 0.003, 0.04, '#6a2320']], null, false); part(tongue, [[0, -0.004, 0.012, 0.036, 0.009, 0.034, '#f07f86'], [0, -0.03, 0.03, 0.036, 0.034, 0.009, '#f07f86'], [0, -0.026, 0.0352, 0.005, 0.026, 0.002, '#cf5f6a']], null, false);
  const eyes = [-1, 1].map((s) => { const e = grp(head, s * 0.064, 0.079, fz); const b = grp(e); part(b, [[0, -0.026, 0.001, 0.04, 0.052, 0.01, '#1a0f0c'], [0, -0.0285, 0.0005, 0.032, 0.057, 0.009, '#1a0f0c']], null, false); part(b, [[-0.007, 0.004, 0.0065, 0.016, 0.016, 0.002, '#ffffff'], [0.009, -0.017, 0.0065, 0.008, 0.008, 0.002, '#e8dcd4']], null, false); const lid = grp(e); part(lid, [[0, -0.004, 0.003, 0.042, 0.007, 0.008, '#1a0f0c']], null, false); const br = grp(head, s * 0.064, 0.1105, fz); part(br, [[0, 0, 0.002, 0.034, 0.013, 0.006, '#f0d2a2']], null, false); return { s, e, b, lid, br }; });
  const ears = [-1, 1].map((s) => { const h = grp(head, s * 0.112, 0.122, 0.005); vox(h, [2, 7, 5], [-0.022 + s * 0.016, -0.14, -0.055], (x, y, z) => ((y === 0 && (z === 0 || z === 4)) || (y === 6 && z === 4) ? null : pick(dark, j(x + 3 * s, y, z, 9))), INK.head); return h; });
  const shade = contact(T, g, 0.46, 0.44, 0.75), nose = new T.Vector3();
  const blinkAt = (f) => { let t = 18 + 30 * hash(seed), i = 1; while (t <= f + 5) { const d = f - t; if (d >= -1 && d <= 5) return clamp(1 - Math.abs(d - 2) / 2.6); t += 50 + 60 * hash(seed + i * 3.7); i++; } return 0; };
  return { obj: g,
    head() { g.updateMatrixWorld(true); head.localToWorld(nose.set(0, 0.04, fz + 0.06)); K.stage.worldToLocal(nose); return nose.toArray(); },
    set(o = {}) {
      if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show })) return this;
      const { f = 0, sit = 0, wag = 0, pant = 0, tilt = 0, lookUp = 0, turn = 0, look = [0, 0], brow = 0, hop = 0, hopH = 0.14, trot = 0, ears: ear = 0 } = o, q = clamp(sit);
      // one hop: crouch (0-0.2), flight (0.2-0.8), landing squash (0.8-1)
      const h = clamp(hop), fly = h > 0.2 && h < 0.8 ? (h - 0.2) / 0.6 : 0, air = 4 * fly * (1 - fly), sq = h > 0 && h < 1 ? (h <= 0.2 ? -Math.sin(Math.PI * h / 0.4) * 0.16 : h < 0.8 ? lerp(-0.16, 0.12, ss(0.2, 0.34, h)) * (1 - ss(0.55, 0.8, h)) : -0.16 * Math.sin(Math.PI * (h - 0.8) / 0.2)) : 0;
      const breath = 1 + 0.012 * Math.sin(f * 0.17) + pant * 0.02 * Math.sin(f * 1.15), sy = (1 + sq) * 1; root.position.y = 0.022 + hopH * air; root.scale.set(1 / Math.sqrt(1 + sq), sy, 1 / Math.sqrt(1 + sq)); shade.material.opacity = 0.75 * (1 - 0.45 * air); shade.scale.setScalar(1 - 0.2 * air);
      const step = trot * Math.sin(f * 0.8), th = 0.82 * q - 0.1 * air, hy = lerp(0.15, 0.083, q) + 0.008 * trot * Math.abs(Math.sin(f * 0.8)), hz = lerp(-0.055, -0.05, q), w = wag * Math.sin(f * 0.95);
      body.position.set(0.006 * w, hy, hz); body.rotation.set(-th, 0.07 * w, 0.03 * w); body.scale.set(breath, breath, 1);
      tail.rotation.set(lerp(-0.35, 0.5, q), 0, 0.75 * w); t2.rotation.set(0.25, 0, 0.4 * wag * Math.sin(f * 0.95 - 0.7)); t3.rotation.set(0.35, 0, 0.45 * wag * Math.sin(f * 0.95 - 1.4));
      const wp = (x, y, z) => [x, hy + y * Math.cos(th) + z * Math.sin(th), hz + z * Math.cos(th) - y * Math.sin(th)];
      FL.forEach((l, i) => { const s = i ? 1 : -1, [x, y, z] = wp(s * 0.05, -0.05, 0.126), lf = Math.max(0, s * step) * 0.03 + 0.05 * air; l.l.position.set(x, lf, z + 0.02 * air); l.sh.scale.y = Math.max(0.02, y - lf); });
      RL.forEach((l, i) => { const s = i ? 1 : -1, lf = Math.max(0, -s * step) * 0.03; l.l.position.set(s * lerp(0.05, 0.082, q), lf + 0.03 * air, lerp(-0.075, 0.035, q) - 0.04 * air); l.sh.scale.y = lerp(Math.max(0.02, 0.12 - lf), 0.02, q); haunch[i].position.set(s * lerp(0.07, 0.09, q), lerp(0.13, 0.062, q) + 0.03 * air, lerp(-0.065, -0.03, q)); haunch[i].scale.setScalar(lerp(0.8, 1.12, q)); });
      const [, ny, nz] = wp(0, 0.062, 0.14); head.position.set(0.004 * w, ny + pant * 0.004 * Math.sin(f * 1.15), nz + 0.01 * q); head.rotation.set(-lookUp * 0.75 * D2R - 0.12 * air, turn * D2R, tilt * D2R, 'YXZ');
      const open = pant * (0.34 + 0.1 * Math.sin(f * 1.15)); jaw.rotation.x = open; tongue.visible = pant > 0.15; tongue.scale.set(1, 1, clamp(pant * 1.2, 0.3, 1.05) + 0.05 * Math.sin(f * 1.15)); mouthIn.visible = pant > 0.05;
      const bl = o.blink ?? blinkAt(f); for (const e of eyes) { const open2 = 1 - clamp(bl); e.b.visible = open2 > 0.15; e.b.scale.y = Math.max(0.12, open2); e.lid.visible = open2 <= 0.15; e.b.position.set(look[0] * 0.006, look[1] * 0.006, 0); e.br.position.y = 0.1105 + 0.005 * brow; e.br.rotation.z = e.s * -0.32 * brow; }
      ears.forEach((e, i) => { const s = i ? 1 : -1, flop = 0.06 * wag * Math.sin(f * 0.95 - 1 + i) + 0.55 * air + 0.03 * Math.sin(f * 0.11 + i * 2); e.rotation.set(0.12 + 0.1 * ear, 0, s * (0.13 + flop + 0.4 * ear) - tilt * D2R * 0.55); });
      return this;
    } };
}

// ---- the long table ----------------------------------------------------------------------------------------------------
/** sizes: len (x), dep (z), h = top of the cloth; clear = free height under the hem. crumbFrom(pos, x) = the lip of the cloth on the lens side, where a crumb starts. */
export const TABLE = { len: 2.3, dep: 0.56, h: 0.53, clear: 0.43 };
export const crumbFrom = (pos, x = 0.16) => [pos[0] + x, pos[1] + TABLE.h + 0.03, pos[2] + TABLE.dep / 2 + 0.05];
/** Long table laid for dinner: plank top on trestles, cream cloth with a wine and gold hem, loaves, plates, cups, jug, grapes, olives. The back of the cloth hangs low behind the dog, the middle 1 m under it is free: the puppy sits at
 *  [x, G, z + 0.1..0.2]. set({ pos, ry, k 0..1 }): rises out of the road (overshoot), then the dishes pop on one by one and dust settles; k = 1 is the finished table. */
export function longTable(K, { cloth = ['#f4ead4', '#ece0c6', '#faf2e0'], hem = ['#7a2f3e', '#8a3848'], gold = '#d9a94c', back = ['#c9b389', '#bfa87e', '#d1bc94'], wood = ['#7a5636', '#6b4a2e', '#86603c', '#5e4028'], E = 0.32 } = {}) {
  const T = K.T, g = new T.Group(), tb = new T.Group(); K.stage.add(g); g.add(tb); const mat = litMat(T, E), { len, dep, h } = TABLE;
  const add = (par, list) => { const m = new T.Mesh(boxGeo(T, list), mat); m.castShadow = m.receiveShadow = true; par.add(m); return m; }, L = [];
  for (let i = 0; i < 12; i++) L.push([-len / 2 + (i + 0.5) * len / 12, h - 0.06, 0, len / 12 - 0.004, 0.045, dep, pick(wood, hash(i))]);
  for (const x of [-0.56, 0.56]) { for (const z of [-0.18, 0.18]) { L.push([x, 0, z, 0.06, h - 0.06, 0.06, wood[3]]); L.push([x, 0, z, 0.1, 0.035, 0.1, wood[1]]); } L.push([x, 0.16, 0, 0.045, 0.05, 0.36, wood[1]], [x, h - 0.11, 0, 0.08, 0.05, dep - 0.06, wood[1]]); }
  const n = 46, w = len / n; for (let i = 0; i < n; i++) for (let k = 0; k < 10; k++) L.push([-len / 2 + (i + 0.5) * w, h - 0.015, -dep / 2 + (k + 0.5) * dep / 10, w, 0.015 + 0.002 * hash(i + k * 7), dep / 10, pick(cloth, hash(i * 3 + k * 5))]);   // cloth top
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const fold = 0.008 * Math.sin(i * 1.05) + 0.004 * Math.sin(i * 2.3), dr = (s < 0 ? 0.36 : 0.095) + 0.012 * Math.sin(i * 0.5 + s), z = s * (dep / 2 + 0.012 + fold), x = -len / 2 + (i + 0.5) * w; L.push([x, h - dr + 0.03, z, w, dr - 0.03, 0.022, pick(s < 0 ? back : cloth, hash(i + s * 3) * (Math.sin(i * 1.05) > 0 ? 1 : 0.6))], [x, h - dr + 0.018, z + s * 0.001, w, 0.012, 0.023, gold], [x, h - dr, z, w, 0.019, 0.023, pick(hem, hash(i * 2 + s))]); }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const z = -dep / 2 + (i + 0.5) * dep / 12, x = s * (len / 2 + 0.012 + 0.008 * Math.sin(i * 1.1)); L.push([x, h - 0.14, z, 0.022, 0.14, dep / 12, pick(cloth, hash(i + s * 9))], [x, h - 0.16, z, 0.023, 0.02, dep / 12, hem[i % 2]]); }
  add(tb, L);
  // dishes: [x, z, builder]; low enough to see faces over them
  const CL = ['#b0683e', '#bd7548', '#a45d36'], CR = ['#b06c2a', '#c4823a', '#d89a50', '#e8b870'], loaf = (x, z, s, y = 0) => [[0.075, 0.026, 0], [0.085, 0.026, 1], [0.074, 0.02, 2], [0.048, 0.012, 3]].reduce((a, [r, hh2, c]) => { a.out.push([x, a.y, z, r * 2 * s, hh2 * s, r * 1.15 * s, CR[c]], [x, a.y, z, r * 1.6 * s, hh2 * s - 0.0006, r * 1.6 * s, CR[c]], [x, a.y, z, r * 1.1 * s, hh2 * s - 0.0012, r * 1.95 * s, CR[c]]); a.y += hh2 * s; return a; }, { y, out: [[x, y + 0.083 * s, z, 0.012 * s, 0.004, 0.07 * s, '#f6e2b8'], [x, y + 0.0832 * s, z, 0.07 * s, 0.004, 0.012 * s, '#f6e2b8']] }).out;
  const plate = (r, col = CL) => [[0, 0, 0, r * 1.5, 0.012, r * 1.5, col[0]], [0, 0.006, 0, r * 2, 0.014, r * 1.3, col[1]], [0, 0.006, 0, r * 1.3, 0.0136, r * 2, col[1]], [0, 0.019, 0, r * 1.2, 0.003, r * 1.2, col[2]]];
  const jug = [[0.05, 0.02], [0.075, 0.04], [0.085, 0.05], [0.07, 0.04], [0.042, 0.04], [0.05, 0.018]].reduce((a, [r, hh2], i) => { a.out.push([0, a.y, 0, r * 2, hh2, r * 1.4, CL[i % 3]], [0, a.y, 0, r * 1.4, hh2, r * 2, CL[(i + 1) % 3]]); a.y += hh2; return a; }, { y: 0, out: [[0.09, 0.07, 0, 0.018, 0.09, 0.024, CL[2]], [0.075, 0.15, 0, 0.04, 0.016, 0.024, CL[2]]] }).out;
  const cup = [[0, 0, 0, 0.05, 0.05, 0.05, '#c98a5a'], [0, 0.045, 0, 0.058, 0.014, 0.058, '#d89c6c'], [0, 0.0592, 0, 0.04, 0.001, 0.04, '#5a1a2a']], grapes = []; for (let i = 0; i < 34; i++) { const a = i * 2.4, u = i / 34, r = 0.075 * Math.sqrt(1 - u); grapes.push([Math.sin(a) * r, 0.018 + u * 0.085, Math.cos(a) * r * 0.8, 0.028, 0.027, 0.028, pick(['#5c2a66', '#6e3478', '#4c2056', '#7c4488'], hash(i))]); } grapes.push([0, 0.1, 0, 0.012, 0.03, 0.012, '#6a7a3a'], [0.03, 0.105, 0, 0.05, 0.008, 0.035, '#7f9a48']);
  const olives = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.045 * Math.sqrt(i / 16); olives.push([Math.sin(a) * r, 0.022 + 0.01 * hash(i), Math.cos(a) * r, 0.022, 0.02, 0.022, pick(['#7a8a3a', '#5c6a34', '#4a3a3a'], hash(i * 3))]); }
  const torn = [...loaf(0, 0, 0.95), [0.085, 0.004, 0.02, 0.03, 0.05, 0.09, '#f3dcae'], [0.102, 0.004, 0.015, 0.02, 0.034, 0.06, '#f8e8c6']]; for (let i = 0; i < 9; i++) torn.push([0.1 + 0.1 * hash(i * 3), 0, -0.02 + 0.13 * hash(i * 5), 0.012, 0.01, 0.012, CR[2 + (i % 2)]]);   // broken loaf with crumbs by the lip
  const ITEMS = [[0.1, 0.12, torn], [-0.2, 0.05, [...plate(0.1), ...loaf(0, 0, 0.8, 0.02)]], [0.46, 0.06, [...plate(0.095), ...grapes]], [-0.52, 0.08, jug], [-0.38, 0.17, cup], [0.3, 0.18, cup], [0.76, 0.1, [...loaf(-0.04, 0.02, 0.9), ...loaf(0.08, -0.06, 0.85), ...loaf(0.02, -0.02, 0.75, 0.075)]], [-0.8, 0.1, [...plate(0.095), ...olives]], [-0.02, -0.14, [...plate(0.11), ...loaf(-0.04, 0, 0.75, 0.02), ...loaf(0.06, 0.02, 0.7, 0.02)]], [0.62, -0.13, cup], [-0.64, -0.14, cup], [1.0, -0.02, plate(0.09)], [-1.02, 0.02, loaf(0, 0, 0.9)]]
    .map(([x, z, l]) => { const o = new T.Group(); o.position.set(x, h + 0.002, z); tb.add(o); add(o, l); return o; });
  const sh = contact(T, g, 2.9, 1.1, 0.7), DN = 34, dm = new T.MeshBasicMaterial({ color: '#e2c99c', transparent: true, opacity: 0.8, fog: false }), dust = Array.from({ length: DN }, () => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), dm); g.add(m); return m; });
  return { obj: g, top: h, set(o = {}) {
    const k = clamp(o.k ?? 1); if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 })) return this;
    const up = outBack(clamp(k / 0.62), 1.2); tb.position.y = -(h + 0.28) * (1 - up); sh.material.opacity = 0.7 * ss(0.05, 0.5, k);
    ITEMS.forEach((it, i) => { const a = 0.4 + 0.36 * (i / ITEMS.length), p = k >= 1 ? 1 : outBack(clamp((k - a) / 0.22), 2.2); it.visible = p > 0.02; it.scale.setScalar(Math.max(0.01, p)); });
    dm.opacity = 0.75 * (1 - ss(0.55, 1, k)); dust.forEach((m, i) => { const a = hash(i * 3.1) * 6.283, u = clamp(k * 1.25 - 0.15 * hash(i)), r = 0.1 + 0.5 * u * (0.5 + hash(i * 7)), s = 0.05 * Math.sin(Math.PI * u) * (0.5 + hash(i * 5)); m.visible = u > 0.01 && u < 0.99; m.position.set((hash(i * 1.7) - 0.5) * len + Math.sin(a) * r, 0.03 + 0.2 * u * hash(i * 2.3), Math.cos(a) * r + (Math.cos(a) > 0 ? 0.25 : -0.25)); m.scale.setScalar(Math.max(0.001, s)); });
    return this;
  } };
}

// ---- the crumb ---------------------------------------------------------------------------------------------------------
/** One torn bit of bread (golden-brown crust on one side, soft cream inside) that falls from `from` to `to` (world points; to = its resting point: a palm from handPoint(), the road) and glows.
 *  set({ from, to, k 0..1 (0 on the cloth, 0.8 touches, 1 at rest after a small bounce), glow 0..1, f, s (1 = 0.042 m), show }). .at() = its centre after the last set. */
export function crumb(K, { crust = ['#a85f1e', '#96521a', '#b86f28'], soft = ['#f0cd8c', '#e8c07a', '#f5d89e', '#dcb068'] } = {}) {
  const T = K.T, g = new T.Group(), c = new T.Group(), P = [], U = 0.0046, N = [9, 7, 7]; K.stage.add(g); g.add(c);
  // a lump with a ragged torn side (right, toward the lens), small holes, and a thin curved crust over its left and top
  const inside = (x, y, z) => { const X = (x - 4) / 4.5, Y = (y - 2.8) / 3.5, Z = (z - 3) / 3.4; return X * X + Y * Y + Z * Z + 0.5 * (hash(Math.floor(x / 2) * 5.1 + Math.floor(y / 2) * 9.7 + Math.floor(z / 2) * 3.3) - 0.45) * (x > 3 ? 1.5 : 0.5) < 0.92; };
  const V = voxels(U, N, [-N[0] * U / 2, 0, -N[2] * U / 2], (x, y, z) => { if (!inside(x, y, z)) return null; const d = 0.75 * (x - 4) / 4.5 - 0.62 * (y - 3) / 3.5; return d < -0.34 ? pick(crust, hash(x * 3 + y * 7 + z * 5)) : d < -0.2 ? '#cf9040' : pick(soft, hash(x * 7.3 + y * 13.7 + z * 3.1)); });
  const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true }), add = (geo, mt, o) => { const q = new T.Mesh(geo, mt); q.renderOrder = o; c.add(q); };   // drawn after the glow, so the bread keeps its colour
  add(boxGeo(T, V.L, { skip: V.skip, grow: 0.0018 }), new T.MeshBasicMaterial({ color: '#4a2a12', side: T.BackSide, fog: false, transparent: true, depthWrite: false }), 9); add(boxGeo(T, V.L, { skip: V.skip, shaded: true }), m, 10);
  const tex = radialTex(T), spr = (col, o) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: o, fog: false })); s.renderOrder = 8; g.add(s); return s; }, halo = spr('#ffb544', 0.8), core = spr('#ffd88a', 0.5), rays = [0, 1].map(() => spr('#ffe2a0', 0.4)), trail = Array.from({ length: 7 }, () => spr('#ffd27a', 0.6));
  const path = (a, b, k) => { const u = clamp(k / 0.8), y = k <= 0.8 ? lerp(a[1], b[1], u * u) : b[1] + 0.035 * Math.sin(Math.PI * (k - 0.8) / 0.2) * (1 - (k - 0.8) / 0.4), e = u * (2 - u); return [lerp(a[0], b[0], e), y, lerp(a[2], b[2], e)]; };
  let A = [0, G + 0.5, 0], B = [0, G, 0];
  return { obj: g, at: () => P.slice(), set(o = {}) {
    g.visible = o.show ?? true; if (!g.visible) return this; if (o.from) A = o.from; if (o.to) B = o.to; const { k = 1, glow = 1, f = 0, s = 1 } = o, p = path(A, B, clamp(k)), spin = (1 - clamp(k)) * 7, pu = 1 + 0.1 * Math.sin(f * 0.16) + 0.04 * Math.sin(f * 0.41), q = [p[0], p[1] + 0.014 * s, p[2]]; P.splice(0, 3, ...q);
    c.position.set(...p); c.rotation.set(spin, spin * 0.7 - 0.25, spin * 0.4); c.scale.setScalar(s); m.color.setScalar(0.8 + 0.08 * glow);
    halo.position.set(...q); halo.scale.setScalar(0.4 * s * pu * (0.4 + 0.6 * glow)); halo.material.opacity = 0.7 * glow; core.position.set(...q); core.scale.setScalar(0.16 * s * pu); core.material.opacity = 0.35 * glow;
    rays.forEach((r, i) => { r.position.set(...q); r.material.rotation = i * Math.PI / 2 + 0.12 * Math.sin(f * 0.05); r.scale.set(0.62 * s * pu * glow + 0.001, 0.022 * s, 1); r.material.opacity = 0.35 * glow; });
    trail.forEach((t, i) => { const kk = k - 0.05 * (i + 1), on = k < 0.98 && kk > 0; t.visible = on; if (!on) return; const w = path(A, B, kk); t.position.set(w[0] + 0.01 * Math.sin(i * 2.1 + f), w[1] + 0.014, w[2]); t.scale.setScalar((0.09 - 0.009 * i) * s); t.material.opacity = 0.5 * glow * (1 - i / 7) * (1 - ss(0.8, 0.98, k)); });
    return this;
  } };
}

// ---- the word plate ----------------------------------------------------------------------------------------------------
/** Dark plate with the Greek word over its English meaning, cream text, gold rule. pos = plate centre. Give cam (the shot camera) and it turns square to the lens.
 *  set({ pos, cam, ry, s (0 hides), en 0..1 (the English line pops in; the Greek is always there, so the plate is never blank), show }) */
export function wordPlate(K, { greek = 'κυναρίοις', english = 'little dogs', w = 0.8, h = 0.42, bg = '#1d1524', ink = '#fbf0d6', edge = '#d9a94c' } = {}) {
  const T = K.T, g = new T.Group(), Wp = 1600, Hp = Math.round(Wp * h / w); K.stage.add(g);
  const tex = (draw, ww, hh2) => { const cv = document.createElement('canvas'); cv.width = ww; cv.height = hh2; draw(cv.getContext('2d'), ww, hh2); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const fit = (c, t, font, size, max) => { c.font = font(size); const m = c.measureText(t).width; if (m > max) c.font = font(size * max / m); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = ink; };
  const face = new T.MeshBasicMaterial({ fog: false, map: tex((c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = edge; c.lineWidth = 16; c.strokeRect(30, 30, W - 60, H - 60); c.fillStyle = edge; c.fillRect(W * 0.2, H * 0.6, W * 0.6, 7); fit(c, greek, (s) => `700 ${s}px "Palatino Linotype", "Segoe UI", Georgia, "Times New Roman", serif`, H * 0.4, W * 0.84); c.fillText(greek, W / 2, H * 0.47); }, Wp, Hp) }); face.color.setScalar(0.9);
  const side = new T.MeshBasicMaterial({ color: '#3a2c1c', fog: false }), slab = new T.Mesh(new T.BoxGeometry(w, h, 0.035), [side, side, side, side, face, side]); slab.castShadow = true; g.add(slab);
  const en = new T.Mesh(new T.PlaneGeometry(w * 0.9, h * 0.3), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: tex((c, W, H) => { fit(c, english, (s) => `800 ${s}px Outfit, Arial, sans-serif`, H * 0.82, W * 0.94); c.fillText(english, W / 2, H * 0.74); }, 1440, Math.round(1440 * (h * 0.3) / (w * 0.9))) })); en.material.color.setScalar(0.9); en.position.set(0, -h * 0.25, 0.0185); g.add(en);
  return { obj: g, set(o = {}) { const s = o.s ?? 1; if (!place(g, { ...o, show: (o.show ?? true) && s > 0.01 })) return this; if (o.cam) { const d = [0, 1, 2].map((i) => o.cam.pos[i] - o.cam.look[i]); g.rotation.set(-Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(d[0], d[2]), 0, 'YXZ'); } const e = clamp(o.en ?? 1); en.visible = e > 0.01; en.scale.setScalar(Math.max(0.01, outBack(e, 2))); return this; } };
}

// ---- the sick girl's blanket -------------------------------------------------------------------------------------------
/** Striped wool blanket for the bed of set-tyre.js TYRE_HOME (placed by itself). set({ up 0..1, f }): 0 = pulled to her chest (pose TYRE_HOME.lie), 1 = fallen to her lap (TYRE_HOME.sitUp); it breathes with f. */
export function blanket(K, { pos = [0, G, -0.84], top = 0.2, dep = 0.6, A = ['#3f7076', '#48797f', '#386469'], B = ['#c9583e', '#d26548'], C = '#f0dcae', E = 0.24 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); g.position.set(...pos); const mat = litMat(T, E), n = 21, w = 0.05, cols = [];
  for (let i = 0; i < n; i++) {
    const x = -0.575 + i * w, o = new T.Group(); o.position.set(x, top, 0); g.add(o); const t = (j) => (i === 13 || i === 14 ? C : i % 5 === 2 ? B[j % 2] : i % 5 === 4 ? C : pick(A, hash(i * 3 + j * 7))), L = [], N = 12;
    for (let j = 0; j < N; j++) { const u = (j + 0.5) / N, z = (u - 0.5) * dep, e = Math.sin(Math.PI * (0.1 + 0.8 * u)) ** 0.5; L.push([0, 0, z, w, e, dep / N, t(j)]); }
    const m = new T.Mesh(boxGeo(T, L), mat); m.castShadow = m.receiveShadow = true; o.add(m);
    const drop = new T.Mesh(boxGeo(T, [0, 1, 2].map((j) => [0, -0.04 - j * 0.04 - 0.012 * Math.sin(i * 1.3), dep / 2 + 0.006 + 0.005 * Math.sin(i * 1.7), w, 0.042 + 0.012 * Math.sin(i * 1.3) * (j === 2), 0.024, j === 2 ? C : t(j)])), mat); drop.castShadow = drop.receiveShadow = true; o.add(drop); cols.push({ m, o, drop, x });
  }
  return { obj: g, set(o = {}) {
    g.visible = o.show ?? true; const { up = 0, f = 0 } = o, k = ss(0, 1, clamp(up)), b = Math.sin(f * 0.075);
    cols.forEach(({ m, o: c, drop, x }, i) => { const lie = x < 0.16 ? 0.14 + 0.18 * ss(-0.35, -0.06, x) + 0.03 * Math.exp(-(((x + 0.5) / 0.06) ** 2)) + 0.012 * b * ss(-0.3, 0, x) : 0, sitH = x < 0.38 ? 0.09 + 0.04 * Math.exp(-(((x - 0.1) / 0.16) ** 2)) + 0.03 * Math.exp(-(((x + 0.45) / 0.07) ** 2)) : 0, h = lerp(lie, sitH, k) + 0.006 * Math.sin(i * 2.3); c.visible = h > 0.03; m.scale.y = Math.max(0.01, h); drop.visible = h > 0.05; });
    return this;
  } };
}

// ---- where a hand is ---------------------------------------------------------------------------------------------------
/** World point of the mother's hand (martha, martha_tyre; lineup rig) for her pose and the shot camera, so the crumb can land in it: handPoint(pose, cam(f), 'R').
 *  pose = what poses(f) returns for her (pos, yaw or heading, kneel, sit, lean, sq, size, y, arms). lift = metres above the hand's centre (default: on top of it), toward = metres toward the lens. */
export function handPoint(pose, cam, side = 'R', { lift = 0.022, toward = 0.03 } = {}) {
  const C = { top: -406.8, hem: -150.4, leg: 164, SH: 72.8, SY: -373.1, L: 98.5, out: 24 }, M = 1.45 / 1009, p = pose.pos ?? [0, G, 0], az = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), yaw = (pose.yaw ?? (pose.heading ?? az / D2R) - az / D2R) * D2R;
  const a = pose.arms?.[side] ?? { a: 6, b: 4 }, s = side === 'L' ? -1 : 1, aa = a.a + C.out * clamp((90 - a.a) / 70), a1 = aa * D2R, a2 = (aa + (a.b ?? 0)) * D2R, ph = (a.fwd ?? 0) * Math.PI / 2, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const X = s * (C.SH + C.L * (Math.sin(a1) + Math.sin(a2)) * Math.cos(ph)), Z = C.L * (Math.sin(a1) + Math.sin(a2)) * Math.sin(ph), drop = C.leg * (0.5 * clamp(pose.sit ?? 0) + 0.62 * clamp(pose.kneel ?? 0)) + (pose.crouch ?? 0) - (pose.rise ?? 0);
  let x = X * cy + Z * sy, y = C.SY + drop + C.L * (Math.cos(a1) + Math.cos(a2)); const le = (pose.lean ?? 0) * D2R, yy = y - C.hem, x2 = x * Math.cos(le) - yy * Math.sin(le); y = C.hem + x * Math.sin(le) + yy * Math.cos(le); x = x2;
  const sq = pose.sq ?? 1, k = M * (pose.size ?? 1), dx = x * k / Math.sqrt(sq), dy = -y * k * sq; return [p[0] + dx * Math.cos(az) + toward * Math.sin(az), p[1] + (pose.y ?? 0) + dy + lift, p[2] - dx * Math.sin(az) + toward * Math.cos(az)];
}

// ---- her shadow on the road --------------------------------------------------------------------------------------------
/** Soft dark shadow of the mother kneeling with empty hands, flat on the road and stretching from pos (her knees) toward the lens (+z; ry turns it: TYRE_ROAD_SHADOW.ry lays it slightly diagonally). Camera: TYRE_ROAD_SHADOW in set-tyre.js.
 *  set({ pos, ry, k 0..1 (grows out of her knees and darkens), len 1.85, w 0.95 (metres), a 0.7 (darkness), show }) */
export function longShadow(K, { color = '#2c1a10' } = {}) {
  const T = K.T, g = new T.Group(), W = 640, H = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); K.stage.add(g);
  c.filter = 'blur(7px)'; c.translate(0, H); c.scale(1, -1); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round';   // drawn upright (ground at y H), flipped: the canvas top is the far end
  const shape = (d) => c.fill(new Path2D(d));
  // in profile, because a front view flipped on the ground reads as a vase: veil falling down her back, lifted face, folded legs, two reaching empty hands
  shape('M 396 214 C 388 128 316 84 246 102 C 158 124 122 220 110 330 C 102 410 84 476 56 536 C 100 590 176 604 240 584 L 336 560 L 338 470 C 388 462 416 430 414 396 C 426 388 428 374 418 360 C 432 354 446 346 444 332 L 414 288 C 414 262 406 240 396 214 Z');
  shape('M 222 550 C 200 640 212 712 228 760 C 210 840 200 900 194 968 H 398 C 404 900 396 820 374 750 C 392 680 394 620 356 540 Z'); shape('M 214 918 L 92 936 C 76 900 42 900 38 934 L 34 1000 H 400 V 930 Z');
  for (const [ex, ey, hx, hy] of [[446, 690, 560, 590], [452, 600, 548, 478]]) { c.lineWidth = 42; c.beginPath(); c.moveTo(316, 610); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke(); c.lineWidth = 26; c.beginPath(); c.moveTo(hx - 6, hy - 44); c.quadraticCurveTo(hx - 4, hy, hx + 14, hy); c.quadraticCurveTo(hx + 44, hy - 6, hx + 54, hy - 46); c.stroke(); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalCompositeOperation = 'destination-in'; const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0.78)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const geo = new T.PlaneGeometry(1, 1, 4, 16).rotateX(-Math.PI / 2).translate(0, 0, 0.5), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (0.94 + 0.12 * p.getZ(i)));   // a little wider toward the lens
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), color, transparent: true, depthWrite: false, fog: false })); m.position.y = 0.036; m.renderOrder = 1; g.add(m);
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 1); if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 })) return this; const { len = 1.85, w = 0.95, a = 0.7 } = o, e = ss(0, 1, k); m.scale.set(w * lerp(0.8, 1, e), 1, Math.max(0.01, len * e)); m.material.opacity = a * ss(0, 0.5, k); return this; } };
}
