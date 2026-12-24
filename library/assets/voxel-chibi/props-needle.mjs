// @reel gate-never-there
// voxel-chibi needle props (browser, engine3d), 2026-12-22, gate-never-there. Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { giantNeedle, paintedGate } from '../../../library/assets/voxel-chibi/props-needle.mjs';
//   export async function extras(S, W) { const K = kit(S, W), n = giantNeedle(K, { light: W.cardLight }), g = paintedGate(K);
//     return (f) => { n.set({ pos: [0, -0.8, -1], glint: 0, open: 0, light: 0 }); g.set({ pos: [1.6, -0.8, -1], pop: 1, knock: 0, fall: 0 }); }; }
// Contract (as props-tyre.mjs): name(K, options) -> { obj, set({ pos, s, ry, show, ... }) }. pos = base centre on the ground. Every set() is a pure function of what you pass:
// call it every frame with everything you want (anything left out goes back to its default). Sizes are chibi metres. Loads in node too (no browser global at top level).
const D2R = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }
const INK = '#1c100a';
const radialTex = (T, stops) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); };
const contact = (T, par, w, d, a) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radialTex(T, [[0, 1], [0.45, 0.75], [0.75, 0.25], [1, 0]]), color: '#2a1a10', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.y = 0.014; m.renderOrder = 2; par.add(m); return m; };
/** geometry whose vertex count never changes: fill(pos[], nor[] | col[]) rewrites it */
function dyn(T, pos, extra, index, key = 'normal') {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute(key, new T.Float32BufferAttribute(extra, 3)); if (index) g.setIndex(index);
  g.userData.fill = (p, e) => { g.attributes.position.array.set(p); g.attributes.position.needsUpdate = true; g.attributes[key].array.set(e); g.attributes[key].needsUpdate = true; g.computeBoundingSphere(); }; return g;
}
const grid = (rows, cols, closedRows, flip = false) => { const I = []; for (let i = 0; i < (closedRows ? rows : rows - 1); i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = ((i + 1) % rows) * (cols + 1) + j; if (flip) I.push(a, a + 1, b, a + 1, b + 1, b); else I.push(a, b, a + 1, a + 1, b, b + 1); } return I; };

// ---- the giant needle --------------------------------------------------------------------------------------------------
/** closed (a slot door) and open (a doorway a camel walks through) eye, metres: inner half-width w, inner bottom y0 / top y1, corner radius rb, arch height rt, metal half-thickness r (in the plane) / d (depth). */
export const NEEDLE = { h: 3.4, shaft: 0.122, closed: { w: 0.045, y0: 0.05, y1: 1.0, rb: 0.045, rt: 0.085, r: 0.056, d: 0.088 }, open: { w: 0.55, y0: 0, y1: 1.45, rb: 0.03, rt: 0.52, r: 0.07, d: 0.095 } };
function eyeAt(open) {
  const k = ss(0, 1, open), a = NEEDLE.closed, b = NEEDLE.open, e = {}; for (const n in a) e[n] = lerp(a[n], b[n], k);
  e.k = k; e.bow = 0.11 * Math.sin(Math.PI * k); return e;   // mid-open the sides bend outward like sprung steel
}
/** inner outline of the eye, counter-clockwise from the bottom centre (constant point count), each with its outward normal */
function outline(e) {
  const R = [], rb = Math.min(e.rb, e.w * 0.8), rt = Math.min(e.rt, e.y1 - e.y0 - rb);
  for (let i = 0; i < 6; i++) R.push([(e.w - rb) * (i / 6), e.y0]);
  for (let i = 0; i < 8; i++) { const t = (-90 + 90 * (i / 8)) * D2R; R.push([e.w - rb + rb * Math.cos(t), e.y0 + rb + rb * Math.sin(t)]); }
  for (let i = 0; i < 30; i++) R.push([e.w, lerp(e.y0 + rb, e.y1 - rt, i / 30)]);
  for (let i = 0; i <= 24; i++) { const t = 90 * (i / 24) * D2R; R.push([e.w * Math.cos(t), e.y1 - rt + rt * Math.sin(t)]); }
  for (const q of R) q[0] += e.bow * Math.sin(Math.PI * clamp((q[1] - e.y0) / (e.y1 - e.y0))) * clamp(q[0] / e.w);
  const L = R.slice(1, -1).reverse().map(([x, y]) => [-x, y]), P = R.concat(L), n = P.length;
  return P.map(([x, y], i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [x, y, ty / l, -tx / l]; });
}
const M = 16;
/** the metal round the eye: an elliptical section swept along the outline, its inner face exactly on the hole */
function loopData(e, grow) {
  const P = [], N = [];
  for (const [x, y, nx, ny] of outline(e)) {
    const r = e.r + 0.016 * ss(e.y1 - e.rt * 0.6, e.y1, y), cx = x + nx * r, cy = y + ny * r;
    for (let j = 0; j <= M; j++) { const a = (j / M) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), u = c / r, v = s / e.d, l = Math.hypot(u, v); P.push(cx + nx * c * (r + grow), cy + ny * c * (r + grow), s * (e.d + grow)); N.push((nx * u) / l, (ny * u) / l, v / l); }
  }
  return [P, N];
}
/** the shaft above the eye up to the point at 3.4 m: a lathed profile */
function shaftData(e, grow) {
  const b = e.y1 + e.r, S = NEEDLE.shaft, H = NEEDLE.h, pr = [[b - 0.02, 0.001], [b, 0.075], [b + 0.07, 0.102], [b + 0.18, S], [b + 0.42, S * 0.96], [2.3, S * 0.93], [2.72, S * 0.79], [3.02, S * 0.55], [3.22, S * 0.32], [H - 0.06, S * 0.13], [H, 0.001]], P = [], N = [], n = 24;
  pr.forEach(([y, r], i) => { const [y0, r0] = pr[Math.max(0, i - 1)], [y1, r1] = pr[Math.min(pr.length - 1, i + 1)], sl = (r0 - r1) / Math.max(1e-4, y1 - y0), l = Math.hypot(1, sl);
    for (let j = 0; j <= n; j++) { const a = (j / n) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a), rr = r + grow; P.push(s * rr, i === pr.length - 1 ? y + grow * 2 : y, c * rr); N.push(s / l, sl / l, c / l); } });
  return [P, N, grid(pr.length, n, false, true)];
}
/** polished steel painted by view direction (reads the same at any ry): dark flanks, two hard white streaks, sky on top, warm road below; uG runs a glint up it */
function steelMat(T, tint) {
  const u = { uG: { value: -1 }, uW: { value: 0 }, uTint: { value: new T.Color(1, 1, 1) }, cDark: { value: new T.Color('#3a4556') }, cMid: { value: new T.Color('#8595aa') }, cLite: { value: new T.Color('#d5dfea') }, cHot: { value: new T.Color('#ffffff') }, cSky: { value: new T.Color('#9fc4ee') }, cGround: { value: new T.Color('#b08a62') }, cGold: { value: new T.Color('#ffc15a') } };
  if (tint) u.uTint.value = tint;
  return new T.ShaderMaterial({ uniforms: u,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main() { vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uG, uW; uniform vec3 uTint, cDark, cMid, cLite, cHot, cSky, cGround, cGold; varying vec3 vN; varying vec3 vP;
      float band(float x, float c, float w) { return smoothstep(w, w * 0.45, abs(x - c)); }
      void main() {
        vec3 n = normalize(vN); float x = n.x + 0.04 * sin(vP.y * 2.3);
        vec3 col = mix(cMid, cLite, smoothstep(0.25, -0.75, x));
        col = mix(col, cDark, band(x, 0.24, 0.24));
        col = mix(col, cDark, smoothstep(0.72, 1.0, abs(x)));
        col = mix(col, cLite, band(x, 0.68, 0.11));
        col = mix(col, cHot, band(x, -0.36, 0.13));
        col = mix(col, cHot, 0.7 * band(x, 0.57, 0.045));
        col = mix(col, cSky, 0.6 * smoothstep(0.2, 0.9, n.y));
        col = mix(col, cGround, 0.35 * smoothstep(-0.1, -0.85, n.y) + 0.22 * smoothstep(0.5, 0.0, vP.y));
        col *= uTint;
        col = mix(col, cGold * (0.55 + 0.6 * dot(col, vec3(0.33))), 0.55 * uW * (1.0 - smoothstep(1.3, 2.6, vP.y)));
        float g = exp(-pow((vP.y - uG) / 0.13, 2.0)) + 0.35 * exp(-pow((vP.y - uG + 0.3) / 0.05, 2.0));
        col += cHot * g * 0.95;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }` });
}

/** Polished steel sewing needle, 3.4 m, standing point up, the eye at its foot (local +z faces the lens at ry 0).
 *  set({ pos, s, ry, show, glint 0..1 (runs a sparkle up it; 0 and 1 = none), open 0..1 (the two sides bow apart from a 0.09 x 0.95 slot to a 1.1 x 1.45 doorway, base flush, thread falls aside;
 *        drive it over 30-45 f, linear is fine), light 0..1 (warm white-gold in the eye, soft shafts toward the lens, pool on the road) })
 *  .eye() = { w, y0, y1 } of the hole after the last set (full width, heights above pos). options: light = W.cardLight (tints the steel), outline, thread: false. */
export function giantNeedle(K, { light = null, outline: line = 0.012, thread = true } = {}) {
  const T = K.T, g = new T.Group(), body = new T.Group(); K.stage.add(g); g.add(body);
  const steel = steelMat(T, light), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false });
  const e0 = eyeAt(0), nLoop = outline(e0).length;
  const mesh = (data, idx, mat, cast) => { const m = new T.Mesh(dyn(T, data[0], data[1], idx), mat); m.castShadow = cast; m.frustumCulled = false; body.add(m); return m; };
  const loopI = grid(nLoop, M, true), loop = mesh(loopData(e0, 0), loopI, steel, true), loopInk = line ? mesh(loopData(e0, line), loopI, ink, false) : null;
  const sh0 = shaftData(e0, 0), shaft = mesh(sh0, sh0[2], steel, true), shaftInk = line ? mesh(shaftData(e0, line), sh0[2], ink, false) : null;
  const shade = contact(T, g, 0.8, 0.6, 0.7);
  // glint star
  const gmat = new T.SpriteMaterial({ map: radialTex(T, [[0, 1], [0.12, 0.8], [0.35, 0.2], [1, 0]]), color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false });
  const star = [0, 1, 2].map(() => { const s = new T.Sprite(gmat); s.renderOrder = 6; body.add(s); return s; });
  // red thread: control points closed (through the slot, from behind on the left, out the front and down to the road) and fallen (lying left of the doorway)
  const TH0 = [[-1.2, 0.028, -0.3], [-0.72, 0.03, -0.55], [-0.36, 0.3, -0.34], [-0.1, 0.56, -0.19], [0, 0.6, 0], [0.05, 0.57, 0.14], [0.16, 0.36, 0.22], [0.22, 0.08, 0.28], [0.44, 0.028, 0.47], [0.78, 0.028, 0.36], [1.12, 0.028, 0.58]];
  const TH1 = [[-1.9, 0.028, -0.3], [-1.6, 0.028, -0.4], [-1.3, 0.028, -0.28], [-1.08, 0.028, -0.12], [-0.98, 0.028, 0.06], [-1.05, 0.028, 0.24], [-0.93, 0.028, 0.42], [-1.08, 0.028, 0.57], [-1.32, 0.028, 0.6], [-1.55, 0.028, 0.46], [-1.82, 0.028, 0.62]];
  const TS = 150, TR = 8, red = ['#c8141d', '#a50d17'].map((c) => new T.Color(c));
  const tube = (k, grow) => { const c = new T.CatmullRomCurve3(TH0.map((p, i) => new T.Vector3(...p.map((v, a) => lerp(v, TH1[i][a], k)))), false, 'centripetal'), F = c.computeFrenetFrames(TS, false), P = [], C = [], v = new T.Vector3();
    for (let i = 0; i <= TS; i++) { c.getPointAt(i / TS, v); const r = (i === 0 || i === TS ? 0.008 : 0.023) + grow;
      for (let j = 0; j <= TR; j++) { const a = (j / TR) * 2 * Math.PI, nx = Math.cos(a) * F.normals[i].x + Math.sin(a) * F.binormals[i].x, ny = Math.cos(a) * F.normals[i].y + Math.sin(a) * F.binormals[i].y, nz = Math.cos(a) * F.normals[i].z + Math.sin(a) * F.binormals[i].z; P.push(v.x + nx * r, Math.max(0.004, v.y + ny * r), v.z + nz * r);
        const col = red[((i * 2 + j) % 8) < 4 ? 0 : 1], l = clamp(0.86 + 0.3 * ny); C.push(col.r * l, col.g * l, col.b * l); } } return [P, C]; };
  let thMesh = null, thInk = null;
  if (thread) { const I = grid(TS + 1, TR, false, true), t0 = tube(0, 0); thMesh = new T.Mesh(dyn(T, t0[0], t0[1], I, 'color'), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })); thMesh.castShadow = true;
    const t1 = tube(0, 0.007); thInk = new T.Mesh(dyn(T, t1[0], t1[1], I, 'color'), ink); for (const m of [thMesh, thInk]) { m.frustumCulled = false; body.add(m); } }
  // the light: a fill shaped like the eye, a halo round the steel, shafts toward the lens, a pool on the road
  const glowMat = (add) => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false, ...(add ? { blending: T.AdditiveBlending } : {}) });
  const lin = (c, k = 1) => { const q = new T.Color(c); return [q.r * k, q.g * k, q.b * k]; };
  const fillData = (e) => { const O = outline(e), cy = lerp(e.y0, e.y1, 0.42), P = [0, cy, -0.01], C = lin('#fff0c2'), n = O.length;
    for (const [s, col] of [[0.55, '#ffdf8c'], [1, '#ee9a2c']]) for (const [x, y] of O) { P.push(x * s, lerp(cy, y, s), -0.01); C.push(...lin(col)); } return [P, C]; };
  const fillI = []; for (let i = 0; i < nLoop; i++) { const j = (i + 1) % nLoop; fillI.push(0, 1 + i, 1 + j, 1 + i, 1 + nLoop + i, 1 + nLoop + j, 1 + i, 1 + nLoop + j, 1 + j); }
  const haloData = (e) => { const P = [], C = []; for (const [x, y, nx, ny] of outline(e)) { const a = e.r * 2, b = a + 0.2; P.push(x + nx * a, Math.max(0.01, y + ny * a), -0.04, x + nx * b, Math.max(0.01, y + ny * b), -0.04); C.push(...lin('#ffbf55', 0.45), 0, 0, 0); } return [P, C]; };
  const haloI = []; for (let i = 0; i < nLoop; i++) { const j = (i + 1) % nLoop; haloI.push(i * 2, i * 2 + 1, j * 2, j * 2, i * 2 + 1, j * 2 + 1); }
  const rays = new T.Group(); body.add(rays);
  const quad = (p, c, mat, order) => { const q = new T.Mesh(dyn(T, p.flat(), c.flat(), [0, 1, 2, 0, 2, 3], 'color'), mat); q.renderOrder = order; rays.add(q); return q; };
  const rayMat = glowMat(true), poolMat = glowMat(true), gold = (k) => lin('#ffc766', k);
  // [source x, y on the door, half width there, end x, end half width, end z]
  for (const [x, y, w, x1, w1, z] of [[-0.3, 1.0, 0.07, -1.25, 0.26, 2.5], [0.05, 1.22, 0.09, 0.15, 0.34, 3.0], [0.33, 0.85, 0.06, 1.2, 0.24, 2.3], [-0.05, 0.6, 0.1, -0.35, 0.3, 1.9]])
    quad([[x - w, y, 0.02], [x + w, y, 0.02], [x1 + w1, 0.03, z], [x1 - w1, 0.03, z]], [gold(0.17), gold(0.17), [0, 0, 0], [0, 0, 0]], rayMat, 5);
  for (const [a, b, z, k] of [[0.55, 1.35, 3.4, 0.42], [0.36, 0.7, 2.2, 0.36]]) quad([[-a, 0.022, 0], [a, 0.022, 0], [b, 0.022, z], [-b, 0.022, z]], [gold(k), gold(k), [0, 0, 0], [0, 0, 0]], poolMat, 3);
  const f0 = fillData(e0), fill = new T.Mesh(dyn(T, f0[0], f0[1], fillI, 'color'), glowMat(false)), h0 = haloData(e0), halo = new T.Mesh(dyn(T, h0[0], h0[1], haloI, 'color'), glowMat(true));
  fill.renderOrder = 4; halo.renderOrder = 4; for (const m of [fill, halo]) { m.frustumCulled = false; body.add(m); }
  // while the eye is still a slot the light has little room: a soft bloom spills out of it
  const slotMat = new T.SpriteMaterial({ map: radialTex(T, [[0, 1], [0.3, 0.55], [0.65, 0.16], [1, 0]]), color: '#ffb640', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false }), slot = new T.Sprite(slotMat); slot.renderOrder = 6; body.add(slot);
  let cur = 0, eye = e0;
  return { obj: g,
    eye: () => ({ w: eye.w * 2, y0: eye.y0, y1: eye.y1 }),
    set(o = {}) {
      if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: o.show })) return this;
      const open = clamp(o.open ?? 0), L = clamp(o.light ?? 0), gl = clamp(o.glint ?? 0);
      if (open !== cur) {
        cur = open; eye = eyeAt(open);
        loop.geometry.userData.fill(...loopData(eye, 0)); loopInk?.geometry.userData.fill(...loopData(eye, line));
        shaft.geometry.userData.fill(...shaftData(eye, 0)); shaftInk?.geometry.userData.fill(...shaftData(eye, line));
        fill.geometry.userData.fill(...fillData(eye)); halo.geometry.userData.fill(...haloData(eye));
        if (thread) { const k = ss(0, 0.45, open); thMesh.geometry.userData.fill(...tube(k, 0)); thInk.geometry.userData.fill(...tube(k, 0.007)); }
      }
      const on = gl > 0 && gl < 1, gy = lerp(-0.1, NEEDLE.h + 0.15, gl); steel.uniforms.uG.value = on ? gy : -9; steel.uniforms.uW.value = L;
      const k = on ? Math.sin(Math.PI * gl) : 0, sy = Math.min(gy, NEEDLE.h), sx = sy < eye.y1 ? -(eye.w + eye.r) : -0.03;
      [[0.3, 0.3], [0.9, 0.035], [0.035, 0.75]].forEach(([w, h], i) => { const s = star[i]; s.visible = on && k > 0.02; s.position.set(sx, sy, 0.16); s.scale.set(w * k, h * k, 1); });
      shade.scale.set(1 + 2.4 * eye.k, 1, 1); shade.material.opacity = 0.7 - 0.3 * eye.k;
      fill.visible = halo.visible = rays.visible = L > 0.001; const wide = ss(0.02, 0.7, eye.k);
      fill.material.opacity = lerp(Math.min(1, L * 2.2), L * (0.35 + 0.65 * L), wide); halo.material.opacity = L;
      slot.visible = L > 0.001 && wide < 0.999; slot.position.set(0, (eye.y0 + eye.y1) / 2, 0.14); slot.scale.set(0.55 + eye.w, (eye.y1 - eye.y0) * 1.45, 1); slotMat.opacity = Math.min(1, L * 1.5) * (1 - wide) * 0.8;
      rays.scale.set(lerp(0.2, 1, wide), lerp(0.75, 1, wide), 1); rayMat.opacity = L * lerp(0.3, 1, wide); poolMat.opacity = L * lerp(0.4, 1, wide);
      return this;
    } };
}

// ---- the painted gate --------------------------------------------------------------------------------------------------
/** board 1.5 x 1.35 x 0.04; arch opening 0.72 wide x 0.8 tall (straight sides to `spring`, then a half circle) */
export const GATE = { w: 1.5, h: 1.35, t: 0.04, arch: 0.72, archH: 0.8, spring: 0.44 };
const PPM = 512;
function gateShape() {
  const w = GATE.w / 2, a = GATE.arch / 2, P = [[-w, 0], [-a, 0]];
  for (let i = 0; i <= 24; i++) { const t = Math.PI - (Math.PI * i) / 24; P.push([a * Math.cos(t), GATE.spring + a * Math.sin(t)]); }
  P.push([a, 0], [w, 0]);
  const top = 1.22, mw = GATE.w / 9;
  P.push([w, GATE.h]); for (let i = 1; i < 9; i++) { const x = w - i * mw, up = i % 2 === 0; P.push([x, up ? top : GATE.h], [x, up ? GATE.h : top]); } P.push([-w, GATE.h]);
  return P;
}
function canvas(T, draw) {
  const cv = document.createElement('canvas'); cv.width = Math.round(GATE.w * PPM); cv.height = Math.round(GATE.h * PPM); const c = cv.getContext('2d');
  draw(c, (x) => (x + GATE.w / 2) * PPM, (y) => (GATE.h - y) * PPM);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1 / GATE.w, 1 / GATE.h); t.offset.set(0.5, 0); return t;
}
const trace = (c, X, Y, P) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.closePath(); };
const paintFront = (T, P) => canvas(T, (c, X, Y) => {
  const a = GATE.arch / 2, sp = GATE.spring, tones = ['#dcc69a', '#d3ba8b', '#e3cfa6', '#cdb385', '#d8c093'];
  c.fillStyle = '#8f7652'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  const stone = (path, col) => { c.save(); path(); c.fillStyle = col; c.fill(); c.clip(); c.lineJoin = 'round'; path(); c.save(); c.translate(5, 6); c.strokeStyle = 'rgba(255,246,218,0.85)'; c.lineWidth = 11; c.stroke(); c.restore(); c.save(); c.translate(-5, -6); c.strokeStyle = 'rgba(104,78,44,0.6)'; c.lineWidth = 11; c.stroke(); c.restore(); c.restore(); path(); c.strokeStyle = '#7c6342'; c.lineWidth = 3.5; c.stroke(); };
  const rect = (x0, y0, x1, y1) => () => { c.beginPath(); c.roundRect(X(x0) + 2, Y(y1) + 2, X(x1) - X(x0) - 4, Y(y0) - Y(y1) - 4, 7); };
  let k = 0;
  for (let row = 0; row < 8; row++) { const y0 = row * 0.14, y1 = Math.min(y0 + 0.14, 1.09); if (y0 >= 1.09) break; let x = -0.75 - 0.2 * hash(row + 3);
    while (x < 0.75) { const wd = 0.22 + 0.18 * hash(++k); stone(rect(x, y0, x + wd, y1), tones[Math.floor(hash(k + 40) * tones.length)]); x += wd; } }
  // cornice and merlons
  for (let i = 0; i < 5; i++) stone(rect(-0.75 + i * 0.3, 1.09, -0.45 + i * 0.3, 1.215), '#eadab5');
  c.fillStyle = 'rgba(70,48,24,0.35)'; c.fillRect(0, Y(1.09), c.canvas.width, 16);
  for (let i = 0; i < 5; i++) { const x = -0.75 + i * 2 * (GATE.w / 9); stone(rect(x, 1.215, x + GATE.w / 9, 1.352), '#dfcb9e'); }
  // jambs and voussoirs round the arch
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y0 = (i * sp) / 3, wd = i % 2 ? 0.13 : 0.18; stone(rect(s < 0 ? -a - wd : a, y0, s < 0 ? -a : a + wd, y0 + sp / 3), i % 2 ? '#ecdcb6' : '#e4d0a4'); }
  for (let i = 0; i < 9; i++) { const t0 = (Math.PI * i) / 9, t1 = (Math.PI * (i + 1)) / 9, R = a + (i === 4 ? 0.19 : 0.15);
    stone(() => { c.beginPath(); c.arc(X(0), Y(sp), a * PPM, -t0, -t1, true); c.arc(X(0), Y(sp), R * PPM, -t1, -t0, false); c.closePath(); }, i % 2 ? '#e4d0a4' : '#f0e2c0'); }
  // painted depth inside the arch, grime at the foot, speckle, small cracks
  const archPath = () => { c.beginPath(); c.moveTo(X(-a), Y(-0.1)); c.lineTo(X(-a), Y(sp)); c.arc(X(0), Y(sp), a * PPM, Math.PI, 2 * Math.PI, false); c.lineTo(X(a), Y(-0.1)); };
  archPath(); c.strokeStyle = 'rgba(74,50,26,0.75)'; c.lineWidth = 34; c.stroke(); archPath(); c.strokeStyle = 'rgba(255,240,205,0.9)'; c.lineWidth = 46; c.save(); c.globalCompositeOperation = 'soft-light'; c.stroke(); c.restore();
  const gr = c.createLinearGradient(0, Y(0.24), 0, Y(0)); gr.addColorStop(0, 'rgba(120,88,48,0)'); gr.addColorStop(1, 'rgba(120,88,48,0.5)'); c.fillStyle = gr; c.fillRect(0, Y(0.24), c.canvas.width, c.canvas.height - Y(0.24));
  for (let i = 0; i < 2600; i++) { c.fillStyle = hash(i * 3) > 0.5 ? 'rgba(255,248,226,0.35)' : 'rgba(92,68,38,0.3)'; const d = 2 + 4 * hash(i * 7); c.fillRect(hash(i) * c.canvas.width, hash(i + 9000) * c.canvas.height, d, d); }
  c.strokeStyle = 'rgba(92,66,36,0.75)'; c.lineWidth = 3; for (const [x, y] of [[-0.62, 0.86], [0.5, 0.33], [0.3, 1.0]]) { c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x + 0.04), Y(y - 0.05)); c.lineTo(X(x + 0.025), Y(y - 0.09)); c.lineTo(X(x + 0.07), Y(y - 0.13)); c.stroke(); }
  trace(c, X, Y, P); c.strokeStyle = INK; c.lineWidth = 17; c.lineJoin = 'round'; c.stroke();
});
const paintBack = (T, P) => canvas(T, (c, X, Y) => {
  c.fillStyle = '#c99a5e'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  for (let i = 0; i < 90; i++) { const x = hash(i + 5) * c.canvas.width, amp = 4 + 22 * hash(i + 11), ph = hash(i + 17) * 6; c.strokeStyle = hash(i + 23) > 0.6 ? 'rgba(240,208,156,0.55)' : 'rgba(128,84,40,0.4)'; c.lineWidth = 1.5 + 4 * hash(i + 29);
    c.beginPath(); for (let y = 0; y <= c.canvas.height; y += 24) c.lineTo(x + amp * Math.sin(y * 0.008 + ph), y); c.stroke(); }
  for (const [x, y] of [[-0.55, 0.5], [0.5, 0.95], [0.2, 1.1]]) for (let i = 3; i > 0; i--) { c.beginPath(); c.ellipse(X(x), Y(y), 8 * i, 15 * i, 0, 0, 7); c.strokeStyle = 'rgba(112,70,32,0.75)'; c.lineWidth = 4; c.stroke(); }
  trace(c, X, Y, P); c.strokeStyle = INK; c.lineWidth = 17; c.lineJoin = 'round'; c.stroke();
});

/** A neat little limestone gate that is really a painted plywood board on two props. Local +z = the painted face.
 *  set({ pos, s, ry, show, pop 0..1 (springs up out of the road; default 1), knock 0..1 (shudder; pass an envelope that decays 1 -> 0, e.g. over 12 f),
 *        fall 0..1 (tips toward +z on its front foot and lands flat at 0.8, one small bounce, dust; drive it LINEARLY over about 14-18 f, it accelerates by itself), dust 0..1 (default from fall) })
 *  The arch passes over whatever kneels in it if that stays inside |x| < 0.33 and sqrt(y^2 + z^2) < 0.76 of the board's foot line (z = 0).
 *  options: self (share of self light 0..1). */
export function paintedGate(K, { self = 0.34 } = {}) {
  const T = K.T, g = new T.Group(), rig = new T.Group(), hinge = new T.Group(), board = new T.Group(); K.stage.add(g); g.add(rig); rig.add(hinge); hinge.add(board);
  hinge.position.z = GATE.t / 2; board.position.z = -GATE.t / 2;
  const P = gateShape(), shape = new T.Shape(P.map(([x, y]) => new T.Vector2(x, y)));
  const lit = (o) => new T.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: self, fog: false, ...o });
  const fm = paintFront(T, P), bm = paintBack(T, P);
  const face = (map, z, side) => { const m = new T.Mesh(new T.ShapeGeometry(shape), lit({ map, emissiveMap: map, side })); m.position.z = z; m.castShadow = true; board.add(m); };
  face(fm, GATE.t / 2, T.FrontSide); face(bm, -GATE.t / 2, T.BackSide);
  // the cut edge: plywood layers
  const EP = [], EN = [], EC = [], EI = [], ply = ['#e3bd80', '#8c5e30', '#d8ab6c', '#8c5e30', '#e3bd80'].map((c) => new T.Color(c)); let v = 0;
  P.forEach(([x, y], i) => { const [x1, y1] = P[(i + 1) % P.length], dx = x1 - x, dy = y1 - y, l = Math.hypot(dx, dy) || 1; ply.forEach((c, j) => { const z0 = -GATE.t / 2 + (GATE.t * j) / 5, z1 = z0 + GATE.t / 5; EP.push(x, y, z0, x1, y1, z0, x1, y1, z1, x, y, z1); for (let q = 0; q < 4; q++) { EN.push(dy / l, -dx / l, 0); EC.push(c.r, c.g, c.b); } EI.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(EP, 3)); eg.setAttribute('normal', new T.Float32BufferAttribute(EN, 3)); eg.setAttribute('color', new T.Float32BufferAttribute(EC, 3)); eg.setIndex(EI);
  board.add(new T.Mesh(eg, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#6a4a28', emissiveIntensity: 0.45, fog: false })));
  // raw wood battens on the back and two props
  const wood = (c) => lit({ color: c, emissive: c }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false });
  const bar = (par, w, h, d, x, y, z, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wood(c)); m.position.set(x, y, z); m.castShadow = true; par.add(m); const o = new T.Mesh(new T.BoxGeometry(w + 0.014, h + 0.014, d + 0.014), ink); o.position.set(x, y, z); par.add(o); return m; };
  bar(board, 1.4, 0.08, 0.022, 0, 0.96, -GATE.t / 2 - 0.011, '#b9813f');
  for (const x of [-0.62, 0.62]) bar(board, 0.08, 0.86, 0.022, x, 0.47, -GATE.t / 2 - 0.011, '#b9813f');
  const FOOT = -0.52, TOP = [0.9, -0.05], LEN = Math.hypot(TOP[0], TOP[1] - FOOT), EL = Math.atan2(TOP[0], TOP[1] - FOOT);
  const props = [-0.62, 0.62].map((x) => { const p = new T.Group(); p.position.set(x, 0.03, FOOT); rig.add(p); bar(p, 0.07, 0.05, LEN, 0, 0, LEN / 2, '#a8712f'); bar(rig, 0.14, 0.05, 0.08, x, 0.025, FOOT - 0.02, '#8c5e30'); return p; });
  const shade = contact(T, g, 1.85, 0.5, 0.55);
  const tex = radialTex(T, [[0, 1], [0.4, 0.85], [0.7, 0.35], [1, 0]]), dusts = Array.from({ length: 22 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color: ['#a9845a', '#8f6c44', '#c4a273'][i % 3], transparent: true, depthWrite: false, fog: false })); s.renderOrder = 5; g.add(s); return s; });
  return { obj: g,
    set(o = {}) {
      const pop = clamp(o.pop ?? 1);
      if (!place(g, { pos: o.pos, s: o.s, ry: o.ry, show: (o.show ?? true) && pop > 0 })) return this;
      const fall = clamp(o.fall ?? 0), knock = clamp(o.knock ?? 0), dust = clamp(o.dust ?? (fall - 0.8) / 0.2);
      const k = Math.max(0.001, outBack(pop, 2.2)); rig.scale.set(lerp(1.25, 1, clamp(pop * 1.4)), k, 1);
      const th = (fall <= 0.8 ? Math.pow(fall / 0.8, 2.3) : 1 - 0.085 * Math.sin((Math.PI * (fall - 0.8)) / 0.2)) * (Math.PI / 2), sh = fall > 0 ? 0 : knock * Math.sin((1 - knock) * 38);
      hinge.rotation.x = th + 0.05 * sh; rig.position.x = 0.012 * sh;
      const el = lerp(EL, 1.2 * D2R, clamp(th / (Math.PI / 2))); for (const p of props) p.rotation.x = -el;
      shade.material.opacity = 0.55; shade.scale.set(1, 1, 1 + 1.9 * ss(0, 0.8, fall)); shade.position.z = 0.62 * ss(0, 0.8, fall);
      dusts.forEach((s, i) => { s.visible = dust > 0 && dust < 1; if (!s.visible) return;
        // a ring of puffs off the three free edges of the fallen board
        const u = (i + 0.5) / dusts.length, side = i % 3, x = side === 2 ? lerp(-0.8, 0.8, hash(i + 2)) : (side ? 1 : -1) * 0.78, z = side === 2 ? 1.34 : lerp(0.1, 1.35, hash(i + 4)), r = 1 - (1 - dust) ** 2, out = (0.28 + 0.3 * hash(i + 6)) * r;
        s.position.set(x + (side === 2 ? x * out * 0.4 : Math.sign(x) * out), 0.1 + (0.12 + 0.22 * hash(u * 31)) * r, z + (side === 2 ? out : 0.1 * r)); s.scale.setScalar((0.3 + 0.3 * hash(i + 8)) * (0.45 + 0.75 * r)); s.material.opacity = 0.95 * (1 - dust) ** 0.9 * ss(0, 0.08, dust); });
      return this;
    } };
}
