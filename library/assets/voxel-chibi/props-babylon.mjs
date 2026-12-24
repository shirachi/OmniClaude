// @reel prize-third-place
// props-babylon.mjs: props of Belshazzar's banquet (browser, engine3d; loads in node too). Proof: reels/_set_ptp_bprops_proof.
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { medal3, goldChain, robeStand, writingHand, wallWriting, goldCup, crownOn } from '../../../library/assets/voxel-chibi/props-babylon.mjs';
//   export async function extras(S, W) { const K = kit(S, W), md = medal3(K, { light: W.cardLight }); return (f, ps, c) => { md.set({ pos: [0, -0.1, 0.4], glint: 0.5 }); }; }
// Contract: name(K, options) -> { obj, set({...}) }. Every set() is pure: what you leave out goes back to its default, so call it each frame with everything.
// All: pos, rx, ry, rz (rad), s, show. Chibi metres, ground y -0.8. Pass { light: W.cardLight } so gold, cloth and cups take the characters' light (glows ignore it).
//
//   medal3       set({ pos = CENTRE of the disc, glint 0..1, rx, ry, rz, s, show })   0.42 wide, ribbon goes up to +0.40. Face looks +z.
//   goldChain    set({ pos = TOP of the loop (where a hand or peg holds it), drop 0..1 (default 1), rx, ry, rz, s, show })   0.36 wide, 0.5 long with the pendant. drop 0 = 0.45 m above, falls, swings, rests at 1.
//   robeStand    set({ pos = floor point, pop 0..1 (default 1), rx, ry, rz, s, show })   1.02 tall, 0.66 wide. pop 0 = hidden.
//   writingHand  set({ tip = world point the fingertip touches, rz (lean, + = finger points up-left; default 0.6), ry, f (drifting light), glow 0..1, s, show })   0.82 tall card.
//   wallWriting  set({ pos = CENTRE, k 0..1 written, fade 0..1 gone, ry, s, show })   2.1 x 0.95, faces +z. tipAt(k, { pos, s, ry }) = world point of the writing finger; give it the SAME pos, s, ry as set.
//                Pair: const ww = wallWriting(K), h = writingHand(K);  ww.set({ k });  h.set({ tip: ww.tipAt(k) });
//   goldCup      set({ pos = base point, tip 0..1 (tips toward +x and spills; dir -1 = toward -x), dir, roll (metres; any number = the cup lies on its side), axis (yaw of its axis, rad), s, show })   0.19 tall, standing height 0 = pos.
//                roll: rolls from pos along (cos axis, 0, -sin axis), spinning roll / 0.08 rad. Lying, pos.y is still the floor under it.
//   crownOn      set({ pose: ps.king, cam: c, slip 0..1, eye: 'R' | 'L' (screen side it slides over), rattle 0..1, f, dy, show })   rig `martin` only. Follows size, squash, lean, tilt, headDy, crouch, rise, sit, kneel and all views.
const G = -0.8, D2R = Math.PI / 180, TAU = Math.PI * 2, MPU = 1.45 / 1009;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const INK = '#1c0d06';

function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true }) { g.visible = show; g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }
const canvasTex = (T, w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); if (draw) draw(c, w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

/** shared tools of one prop: cel-toned vertex colour meshes in the characters' light + dark outline */
function tools(K, light) {
  const T = K.T, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false });
  if (light) mat.color = light; else mat.color.setScalar(0.86);
  const L = new T.Vector3(-0.42, 0.5, 0.757).normalize(), n = new T.Vector3();
  /** bakes three cel tones from the normals into the vertex colours */
  const tone = (geo, color, q = null) => {
    const c = new T.Color(color), N = geo.attributes.normal, C = new Float32Array(N.count * 3);
    for (let i = 0; i < N.count; i++) { n.fromBufferAttribute(N, i); if (q) n.applyQuaternion(q); const d = n.dot(L), k = d > 0.72 ? 1.14 : d > 0.25 ? 0.92 : 0.68; C.set([Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)], i * 3); }
    geo.setAttribute('color', new T.BufferAttribute(C, 3)); return geo;
  };
  const mesh = (par, geo, m = mat) => { const o = new T.Mesh(geo, m); o.castShadow = m === mat; par.add(o); return o; };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  /** list of [x, y0, z, w, h, d, '#colour', rz?] (x z centre, y0 bottom) */
  const boxes = (par, list, out = 0.008) => {
    for (const [x, y, z, w, h, d, col, rz = 0] of list) {
      const a = mesh(par, tone(new T.BoxGeometry(w, h, d), col)); a.position.set(x, y + h / 2, z); a.rotation.z = rz;
      if (out) { const b = mesh(par, new T.BoxGeometry(w + 2 * out, h + 2 * out, d + 2 * out), ink); b.position.copy(a.position); b.rotation.z = rz; }
    }
  };
  const radial = canvasTex(T, 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.3, 0.5], [0.65, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const glow = (par, color, w, h, pos, add = true) => { const s = new T.Sprite(new T.SpriteMaterial({ map: radial, color, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, fog: false, opacity: 0 })); s.scale.set(w, h, 1); s.position.set(...pos); s.renderOrder = 4; par.add(s); return s; };
  const starTex = canvasTex(T, 128, 128, (c) => { c.translate(64, 64); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : i % 4 ? 30 : 62; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); });
  const star = (par, color = '#fff6d0') => { const s = new T.Sprite(new T.SpriteMaterial({ map: starTex, color, transparent: true, depthWrite: false, fog: false, opacity: 0 })); s.renderOrder = 6; par.add(s); return s; };
  return { T, mat, ink, tone, mesh, grp, boxes, radial, glow, star };
}

const GOLD = '#f0b42c', GOLD_L = '#ffd45a', GOLD_D = '#b9781c', PURPLE = '#7a2fb0', PURPLE_D = '#54207e', PURPLE_L = '#9444cc';

// ---- the medal -------------------------------------------------------------------------------------------------------------
export function medal3(K, { light = null, r = 0.21 } = {}) {
  const { T, tone, mesh, grp, mat, ink, star } = tools(K, light), g = new T.Group(); K.stage.add(g); const t = 0.06;
  const disc = (rad, th, col, z = 0) => { const geo = new T.CylinderGeometry(rad, rad, th, 40).rotateX(Math.PI / 2); mesh(g, tone(geo, col)).position.z = z; };
  const hull = (rad, th, z = 0) => { mesh(g, new T.CylinderGeometry(rad, rad, th, 40).rotateX(Math.PI / 2), ink).position.z = z; };
  disc(r, t, GOLD); hull(r + 0.013, t + 0.016);
  // raised rim, notched like a coin, then the cream face inside an ink line
  mesh(g, tone(new T.TorusGeometry(r - 0.02, 0.02, 10, 48), GOLD_L)).position.z = t / 2 + 0.002;
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, m = mesh(g, tone(new T.SphereGeometry(0.0065, 8, 6), '#ffe69a')); m.position.set(Math.cos(a) * (r - 0.02), Math.sin(a) * (r - 0.02), t / 2 + 0.022); }
  const tex = canvasTex(T, 512, 512, (c) => {
    c.fillStyle = '#fbefcf'; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 20; c.stroke(); c.strokeStyle = '#d9a93c'; c.lineWidth = 8; c.beginPath(); c.arc(256, 256, 233, 0, TAU); c.stroke();
    c.font = '900 490px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText('3'), y = 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    c.lineJoin = 'round'; c.fillStyle = '#e0a63c'; c.fillText('3', 267, y + 11); c.fillStyle = '#231004'; c.fillText('3', 256, y); c.strokeStyle = '#231004'; c.lineWidth = 10; c.strokeText('3', 256, y);
  });
  const fm = new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false }); if (light) fm.color = light; else fm.color.setScalar(0.86);
  mesh(g, new T.CircleGeometry(r - 0.038, 48), fm).position.z = t / 2 + 0.004;
  // loop and short ribbon
  mesh(g, new T.TorusGeometry(0.035, 0.022, 8, 20), ink).position.set(0, r + 0.024, 0); mesh(g, tone(new T.TorusGeometry(0.035, 0.013, 8, 20), GOLD_L)).position.set(0, r + 0.024, 0.004);
  const strap = (side) => {
    const q = grp(g, 0, r + 0.046, side < 0 ? -0.012 : -0.022); q.rotation.z = -side * 0.42;
    for (const [w, col, z, m] of [[0.096, null, -0.004, ink], [0.074, PURPLE, 0.002], [0.022, GOLD_L, 0.006]]) mesh(q, m ? new T.BoxGeometry(w, 0.162, 0.008) : tone(new T.BoxGeometry(w, 0.15, 0.008), col), m ?? mat).position.set(0, 0.072, z);
    for (const [w, h, col] of [[0.096, 0.042, null], [0.074, 0.022, PURPLE_D]]) mesh(q, col ? tone(new T.BoxGeometry(w, h, 0.012), col) : new T.BoxGeometry(w, h, 0.006), col ? mat : ink).position.set(0, 0.15, col ? 0.006 : 0);
  };
  strap(-1); strap(1);
  const s1 = star(g), s2 = star(g);
  return { obj: g, set(o = {}) {
    if (!place(g, { pos: [0, 0, 0], ...o })) return this; const k = clamp(o.glint ?? 0);
    const a = lerp(2.5, 0.5, k); s1.position.set(Math.cos(a) * (r - 0.02), Math.sin(a) * (r - 0.02), 0.08); const v = Math.sin(Math.PI * k) ** 0.6 || 0; s1.scale.setScalar(0.05 + 0.13 * v); s1.material.opacity = k > 0 && k < 1 ? v : 0;
    s2.position.set(r * 0.62, -r * 0.62, 0.08); const w = Math.sin(Math.PI * clamp(k * 1.7 - 0.7)); s2.scale.setScalar(0.04 + 0.08 * w); s2.material.opacity = Math.max(0, w);
    return this; } };
}

// ---- the chain -------------------------------------------------------------------------------------------------------------
export function goldChain(K, { light = null, w = 0.36, h = 0.42 } = {}) {
  const { T, tone, mesh, grp, ink, star } = tools(K, light), g = new T.Group(); K.stage.add(g); const sw = grp(g), body = grp(sw);
  const P = (u) => { const a = u * TAU, d = (1 - Math.cos(a)) / 2; return [w / 2 * Math.sin(a) * (0.6 + 0.4 * d), -h * d ** 0.85]; };
  const M = 400, len = [0]; for (let i = 1; i <= M; i++) { const [x0, y0] = P((i - 1) / M), [x1, y1] = P(i / M); len.push(len[i - 1] + Math.hypot(x1 - x0, y1 - y0)); }
  const at = (d) => { let i = 1; while (i < M && len[i] < d) i++; const k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1); return P((i - 1 + clamp(k)) / M); };
  const n = Math.round(len[M] / 0.047);
  for (let i = 0; i < n; i++) {
    const d = i * len[M] / n, [x, y] = at(d), [x1, y1] = at(Math.min(len[M], d + 0.004)), [x0, y0] = at(Math.max(0, d - 0.004)), q = grp(body, x, y, i % 2 ? 0.006 : 0); q.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    const flat = i % 2 === 0, l = grp(q); if (!flat) l.rotation.x = Math.PI * 0.42;
    mesh(l, tone(new T.TorusGeometry(0.025, 0.0105, 6, 10), flat ? GOLD_L : GOLD)).scale.x = 1.35; mesh(l, new T.TorusGeometry(0.025, 0.0165, 6, 10), ink).scale.x = 1.35;
  }
  const pend = grp(body, 0, -h - 0.05, 0.012);
  const d = (rad, th, col, z) => mesh(pend, tone(new T.CylinderGeometry(rad, rad, th, 8).rotateX(Math.PI / 2), col)).position.z = z;
  d(0.056, 0.028, GOLD_L, 0); mesh(pend, new T.CylinderGeometry(0.067, 0.067, 0.022, 8).rotateX(Math.PI / 2), ink).position.z = -0.004; d(0.035, 0.016, GOLD_D, 0.016);
  const gem = mesh(pend, tone(new T.OctahedronGeometry(0.03), PURPLE_L)); gem.position.z = 0.03; gem.scale.z = 0.6;
  const s1 = star(body);
  return { obj: g, set(o = {}) {
    if (!place(g, { pos: [0, 0, 0], ...o })) return this; const d0 = clamp(o.drop ?? 1), fall = d0 < 0.3 ? 1 - (d0 / 0.3) ** 2 : 0, k = clamp((d0 - 0.3) / 0.7), e = (1 - k) ** 2 * (d0 > 0.3 ? 1 : 0);
    sw.position.y = 0.45 * fall; sw.rotation.z = 0.3 * e * Math.sin(k * 3 * TAU / 1.6); const st = 1 + 0.16 * e * Math.cos(k * 16); body.scale.set(1 / Math.sqrt(st), st, 1);
    const v = Math.max(0, Math.sin(Math.PI * clamp((d0 - 0.3) / 0.45))); s1.position.set(w * 0.34, -h * 0.55, 0.05); s1.scale.setScalar(0.03 + 0.13 * v); s1.material.opacity = d0 < 1 ? v : 0;
    return this; } };
}

// ---- the robe on its stand -------------------------------------------------------------------------------------------------
export function robeStand(K, { light = null } = {}) {
  const { T, mesh, tone, grp, boxes, ink, star, glow } = tools(K, light), g = new T.Group(); K.stage.add(g); const b = grp(g), WD = '#7a4526';
  boxes(b, [[0, 0, 0, 0.3, 0.045, 0.24, WD], [0, 0.04, -0.04, 0.055, 0.86, 0.055, WD], [0, 0.82, -0.04, 0.6, 0.04, 0.05, '#8d5430'], [0, 0.9, -0.04, 0.08, 0.06, 0.08, GOLD_L], [0, 0.96, -0.04, 0.045, 0.045, 0.045, GOLD]], 0.01);
  // skirt: eight folds, each a tapered strip from the shoulders to a flared hem
  const fold = (x0, x1, w0, w1, y0, y1, z, col, out = 0) => {
    const geo = new T.BoxGeometry(1, 1, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0, ex = Math.sign(p.getX(i)), ez = Math.sign(p.getZ(i)); p.setXYZ(i, (top ? x1 : x0) + ex * ((top ? w1 : w0) / 2 + out), top ? y1 + out : y0 - out, z + ez * (0.04 + out)); }
    geo.computeVertexNormals(); mesh(b, out ? geo : tone(geo, col), out ? ink : undefined);
  };
  const n = 6; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, z = i % 2 ? 0.02 : 0.004; fold(u * 0.52, u * 0.34, 0.52 / n + 0.004, 0.34 / n + 0.004, 0.13, 0.84, z, i % 2 ? PURPLE : PURPLE_D); }
  fold(0, 0, 0.53, 0.35, 0.13, 0.84, 0.0, PURPLE, 0.014);
  // gold: hem band, front opening, belt, shoulder line, collar, sleeves
  fold(0, 0, 0.53, 0.518, 0.13, 0.18, 0.03, GOLD); for (let i = 0; i < 9; i++) boxes(b, [[-0.225 + i * 0.056, 0.146, 0.068, 0.022, 0.022, 0.012, PURPLE_D]], 0);
  fold(-0.036, -0.03, 0.03, 0.028, 0.18, 0.8, 0.034, GOLD_L); fold(0.036, 0.03, 0.03, 0.028, 0.18, 0.8, 0.034, GOLD_L); fold(0, 0, 0.036, 0.028, 0.18, 0.78, 0.028, '#3c1660');
  boxes(b, [[0, 0.53, 0.066, 0.42, 0.055, 0.03, GOLD], [0, 0.82, 0.04, 0.37, 0.035, 0.07, GOLD_L]], 0.006);
  boxes(b, [[-0.062, 0.73, 0.085, 0.04, 0.13, 0.022, GOLD_L, 0.62], [0.062, 0.73, 0.085, 0.04, 0.13, 0.022, GOLD_L, -0.62]], 0.006);
  boxes(b, [[0, 0.52, 0.095, 0.085, 0.085, 0.026, GOLD_L], [0, 0.54, 0.112, 0.042, 0.044, 0.016, '#38d0c8']], 0.006);
  for (const sd of [-1, 1]) boxes(b, [[sd * 0.25, 0.46, 0.0, 0.11, 0.4, 0.1, PURPLE_L, sd * 0.16], [sd * 0.284, 0.435, 0.0, 0.128, 0.065, 0.114, GOLD, sd * 0.16]], 0.01);
  const halo = glow(g, '#c58cff', 1.2, 1.5, [0, 0.55, -0.2]), stars = Array.from({ length: 6 }, () => star(g));
  return { obj: g, set(o = {}) {
    const p = clamp(o.pop ?? 1); if (!place(g, { pos: [0, G, 0], ...o, show: (o.show ?? true) && p > 0 })) return this;
    const k = Math.max(0.001, outBack(clamp(p / 0.7), 2.4)), sq = 1 + 0.12 * Math.sin(Math.PI * clamp((p - 0.45) / 0.55)); b.scale.set(k / Math.sqrt(sq), k * sq, k / Math.sqrt(sq));
    const v = p < 1 ? Math.sin(Math.PI * p) : 0; halo.material.opacity = 0.35 * v;
    stars.forEach((s, i) => { const a = i / 6 * TAU + 0.4, rr = 0.25 + 0.3 * p; s.position.set(Math.cos(a) * rr * 0.95, 0.55 + Math.sin(a) * rr * 1.2, 0.16); s.scale.setScalar(0.04 + 0.11 * v); s.material.opacity = v; });
    return this; } };
}

// ---- the writing hand ------------------------------------------------------------------------------------------------------
const HW = 440, HH = 680, TIP = [150, 26];
function drawHand(c) {
  c.lineCap = c.lineJoin = 'round';
  const cap = (x0, y0, x1, y1, r0, r1) => (p) => { const a = Math.atan2(y1 - y0, x1 - x0), b = Math.acos(clamp((r0 - r1) / Math.hypot(x1 - x0, y1 - y0), -1, 1)); p.moveTo(x0 + Math.cos(a + b) * r0, y0 + Math.sin(a + b) * r0); p.arc(x0, y0, r0, a + b, a - b + TAU); p.arc(x1, y1, r1, a - b, a + b); p.closePath(); };
  const path = (f) => { const p = new Path2D(); f(p); return p; };
  const index = [path(cap(172, 340, 162, 190, 46, 38)), path(cap(162, 190, 150, 62, 37, 31))];
  const palm = path((p) => { p.moveTo(130, 330); p.bezierCurveTo(170, 286, 290, 300, 352, 362); p.bezierCurveTo(372, 430, 330, 500, 305, 545); p.lineTo(300, 660); p.lineTo(166, 660); p.lineTo(162, 548); p.bezierCurveTo(128, 500, 112, 420, 130, 330); p.closePath(); });
  const thumb = [path(cap(176, 500, 106, 424, 46, 36)), path(cap(104, 424, 100, 344, 36, 27))];
  const curled = [path(cap(236, 390, 232, 306, 42, 39)), path(cap(294, 410, 296, 338, 38, 35)), path(cap(336, 442, 348, 386, 31, 28))];
  const all = [palm, ...curled, ...thumb, ...index];
  c.shadowColor = '#3d86ff'; c.shadowBlur = 26; c.strokeStyle = '#2458c8'; c.lineWidth = 30; for (const p of all) c.stroke(p); c.shadowBlur = 0;
  c.strokeStyle = '#0a1a66'; c.lineWidth = 22; for (const p of all) c.stroke(p);
  const g = c.createLinearGradient(0, 30, 0, 650); g.addColorStop(0, '#dcf4ff'); g.addColorStop(0.4, '#7cc2ff'); g.addColorStop(1, '#2f78ff'); c.fillStyle = g; for (const p of [palm, ...thumb]) c.fill(p);
  for (let i = curled.length - 1; i >= 0; i--) { c.strokeStyle = '#2b5cc0'; c.lineWidth = 9; c.stroke(curled[i]); c.fill(curled[i]); }
  c.strokeStyle = '#2b5cc0'; c.lineWidth = 9; c.stroke(index[0]); for (const p of index) c.fill(p);
  const line = (pts, w = 7, col = 'rgba(40,88,190,.75)') => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke(); };
  line([134, 188, 163, 176, 190, 186]); line([136, 202, 164, 194, 188, 200], 5); line([138, 316, 170, 296, 204, 312], 8);
  line([208, 316, 234, 298, 258, 314]); line([270, 346, 296, 328, 322, 346]); line([326, 394, 348, 380, 368, 396], 6); line([128, 410, 110, 414, 92, 430], 6);
  line([180, 362, 196, 440, 212, 520], 6, 'rgba(60,120,220,.42)'); line([240, 414, 240, 470, 240, 525], 6, 'rgba(60,120,220,.42)'); line([296, 436, 284, 480, 268, 524], 6, 'rgba(60,120,220,.42)');
  c.fillStyle = '#ffffff'; c.strokeStyle = '#3f74d6'; c.lineWidth = 6; c.beginPath(); c.ellipse(151, 72, 17, 29, -0.09, 0, TAU); c.fill(); c.stroke();
  line([140, 130, 132, 220, 146, 290], 9, 'rgba(255,255,255,.85)'); line([214, 340, 226, 326, 244, 328], 8, 'rgba(255,255,255,.85)');
  // the wrist ends in light
  c.globalCompositeOperation = 'destination-out'; const fade = c.createLinearGradient(0, 510, 0, 655); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = fade; c.fillRect(0, 510, HW, 170); c.globalCompositeOperation = 'source-over';
}
export function writingHand(K, { h = 0.82 } = {}) {
  const { T, mesh, grp, glow, star } = tools(K, null), g = new T.Group(); K.stage.add(g); const m = h / HH, q = grp(g);
  const tex = canvasTex(T, HW, HH, drawHand), geo = new T.PlaneGeometry(HW * m, HH * m).translate((HW / 2 - TIP[0]) * m, -(HH / 2 - TIP[1]) * m, 0);
  const card = mesh(q, geo, new T.MeshBasicMaterial({ map: tex, color: new T.Color(0.84, 0.9, 1), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); card.renderOrder = 5;
  const px = (x, y, z = 0) => [(x - TIP[0]) * m, -(y - TIP[1]) * m, z];
  const back = glow(q, '#2f78ff', h * 1.05, h * 1.25, px(215, 370, -0.02)), end = glow(q, '#9fd0ff', h * 0.5, h * 0.36, px(233, 640, 0.01)), tipG = glow(q, '#cdeaff', 0.17, 0.17, [0, 0, 0.03]); back.renderOrder = 4; end.renderOrder = 6; tipG.renderOrder = 6;
  const motes = Array.from({ length: 12 }, () => star(q, '#d6eeff'));
  return { obj: g, set(o = {}) {
    const tip = o.tip ?? [0, 0, 0]; if (!place(g, { ...o, pos: [tip[0], tip[1], tip[2] + 0.035], rz: o.rz ?? 0.6 })) return this; const k = clamp(o.glow ?? 1), f = o.f ?? 0;
    back.material.opacity = 0.42 * k; end.material.opacity = 0.75 * k; tipG.material.opacity = (0.75 + 0.15 * Math.sin(f * 0.7)) * k;
    motes.forEach((s, i) => { const u = (f * (0.018 + 0.01 * hash(i)) + hash(i * 7.3)) % 1, p = px(165 + 140 * hash(i * 3.1) + 40 * (hash(i * 9.7) - 0.5) * u * 4, 570 + 170 * u, 0.02); s.position.set(...p); s.scale.setScalar(0.015 + 0.035 * hash(i * 5.9) * (1 - u)); s.material.opacity = k * Math.sin(Math.PI * u); });
    return this; } };
}

// ---- the writing on the wall -----------------------------------------------------------------------------------------------
const WW = 1050, WH = 475, WM = 0.002;   // px, metres per px: 2.1 x 0.95
/** plain brush strokes (cubic beziers in canvas px, max half width): no letters of any alphabet */
const STROKES = [
  [[80, 195], [95, 90], [150, 70], [190, 120], 22], [[235, 80], [262, 110], [245, 160], [222, 200], 20], [[290, 165], [330, 110], [360, 190], [420, 130], 19], [[468, 100], [520, 82], [575, 92], [600, 135], 23],
  [[640, 75], [650, 130], [650, 170], [700, 188], 21], [[745, 110], [790, 165], [820, 100], [860, 85], 20], [[905, 90], [985, 95], [975, 165], [925, 195], 22],
  [[112, 285], [150, 320], [160, 355], [150, 405], 22], [[205, 375], [215, 270], [300, 270], [310, 350], 20], [[362, 300], [415, 290], [440, 325], [482, 395], 21], [[525, 330], [570, 280], [590, 410], [660, 360], 19],
  [[708, 272], [730, 320], [720, 370], [690, 405], 23], [[755, 372], [800, 405], [860, 390], [880, 325], 20], [[915, 285], [960, 300], [990, 330], [985, 395], 21],
];
const NS = STROKES.length, SPAN = NS - 0.2;
const bez = ([a, b, c, d], t) => { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; };
function brush(c, st, upto, extra, fill, blur = 0, blurColor = '') {
  const N = Math.max(2, Math.ceil(upto * 40)), L = [], R = [], W = st[4], rad = (t) => W * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.12)) ** 0.7) * (1 - 0.45 * t * t) + Math.max(extra, -0.5 * W * (1 - 0.6 * t));
  for (let i = 0; i <= N; i++) { const t = upto * i / N, p = bez(st, t), a = bez(st, Math.max(0, t - 0.01)), b = bez(st, Math.min(1, t + 0.01)), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n, r = rad(t); L.push([p[0] + nx * r, p[1] + ny * r]); R.push([p[0] - nx * r, p[1] - ny * r]); }
  c.fillStyle = fill; c.shadowBlur = blur; c.shadowColor = blurColor; c.beginPath(); [...L, ...R.reverse()].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill();
  for (const t of [0, upto]) { const p = bez(st, t); c.beginPath(); c.arc(p[0], p[1], rad(t), 0, TAU); c.fill(); }
  c.shadowBlur = 0;
}
export function wallWriting(K) {
  const { T, mesh, radial, glow } = tools(K, null), g = new T.Group(); K.stage.add(g);
  const tex = canvasTex(T, WW, WH), cv = tex.image, c = cv.getContext('2d'); let cur = null;
  const card = mesh(g, new T.PlaneGeometry(WW * WM, WH * WM), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, color: new T.Color(0.86, 0.88, 0.95) })); card.renderOrder = 3;
  const halo = mesh(g, new T.PlaneGeometry(2.6, 1.5), new T.MeshBasicMaterial({ map: radial, color: '#1f5cff', transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, opacity: 0 })); halo.position.z = 0.004; halo.renderOrder = 2;
  const head = glow(g, '#bfe2ff', 0.24, 0.24, [0, 0, 0.02]);
  const prog = (k) => { const u = clamp(k) * SPAN, i = Math.min(NS - 1, Math.floor(u)); return { i, fr: u - i }; };
  const local = (k) => {
    const { i, fr } = prog(k), m = (p, z = 0) => [(p[0] - WW / 2) * WM, (WH / 2 - p[1]) * WM, z];
    if (fr <= 0.8 || i >= NS - 1) return m(bez(STROKES[i], clamp(fr / 0.8)));
    const v = ss(0, 1, (fr - 0.8) / 0.2), a = STROKES[i][3], b = STROKES[i + 1][0]; return m([lerp(a[0], b[0], v), lerp(a[1], b[1], v)], 0.06 * Math.sin(Math.PI * v));
  };
  const DEF = [0.75, G + 1.65, -3.14];
  return { obj: g,
    tipAt(k, { pos = DEF, s = 1, ry = 0 } = {}) { const [x, y, z] = local(k); return [pos[0] + s * (x * Math.cos(ry) + z * Math.sin(ry)), pos[1] + s * y, pos[2] + s * (z * Math.cos(ry) - x * Math.sin(ry))]; },
    set(o = {}) {
      if (!place(g, { pos: DEF, ...o })) return this; const k = clamp(o.k ?? 1), fade = clamp(o.fade ?? 0), key = `${k.toFixed(4)}|${fade.toFixed(4)}`, u = k * SPAN;
      const amt = (i) => clamp((u - i) / 0.8), alpha = (i) => clamp(1 - (fade * NS - i));
      if (key !== cur) {
        cur = key; c.clearRect(0, 0, WW, WH);
        for (const [extra, col, blur, bc] of [[10, 'rgba(24,60,220,.75)', 40, '#1d52ff'], [8, '#0a1a66', 0, ''], [0, '#1f6cff', 0, ''], [-8, '#55c8ff', 8, '#8fe0ff'], [-14, '#e8fbff', 4, '#ffffff']]) STROKES.forEach((st, i) => { const up = amt(i), a = alpha(i); if (up <= 0 || a <= 0) return; c.globalAlpha = a; brush(c, st, up, extra, col, blur, bc); });
        c.globalAlpha = 1; tex.needsUpdate = true;
      }
      let lit = 0; for (let i = 0; i < NS; i++) lit += amt(i) * alpha(i); halo.material.opacity = 0.2 * lit / NS;
      const writing = k > 0 && k < 1 && fade === 0; head.material.opacity = writing ? 0.8 : 0; if (writing) head.position.set(...local(k)).setZ(0.02);
      return this; } };
}

// ---- the gold cup ----------------------------------------------------------------------------------------------------------
const CUP = [[0.001, 0], [0.054, 0], [0.058, 0.012], [0.024, 0.026], [0.017, 0.064], [0.03, 0.078], [0.06, 0.096], [0.074, 0.13], [0.078, 0.172], [0.084, 0.187], [0.07, 0.189], [0.064, 0.165], [0.05, 0.112], [0.001, 0.102]];
export function goldCup(K, { light = null, wine = '#7d2387' } = {}) {
  const { T, mat, ink, mesh, grp } = tools(K, light), g = new T.Group(); K.stage.add(g); const cup = grp(g), body = grp(cup), R = 0.08, LEN = 0.188;
  const geo = new T.LatheGeometry(CUP.map(([r, y]) => new T.Vector2(r, y)), 14), P = geo.attributes.position;
  { const C = new Float32Array(P.count * 3), c = new T.Color(), tones = [1.16, 1.0, 0.84, 0.66, 0.76, 0.92, 1.05];
    for (let i = 0; i < P.count; i++) { const col = Math.floor(i / CUP.length), j = i % CUP.length, a = col / 14 * TAU; const k = 0.9 + 0.3 * Math.cos(a + 0.8) * (j >= 10 ? -0.6 : 1); c.set(j === 8 || j === 9 || j === 1 || j === 2 || j === 5 ? GOLD_L : j >= 10 ? GOLD_D : GOLD).multiplyScalar(j >= 11 ? k * (j === 13 ? 0.42 : 0.66) : k); C.set([Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b)], i * 3); }
    geo.setAttribute('color', new T.BufferAttribute(C, 3)); }
  mesh(body, geo, mat);
  const hull = new T.LatheGeometry(CUP.slice(0, 11).map(([r, y], i) => new T.Vector2(i === 0 ? 0.001 : r + 0.009, i < 2 ? y - 0.008 : i > 8 ? y + 0.008 : y)), 14); mesh(body, hull, new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, q = grp(body, Math.sin(a) * 0.072, 0.135, Math.cos(a) * 0.072); q.rotation.y = a; for (const [s, col, z, m] of [[0.03, null, -0.002, ink], [0.02, i % 2 ? '#2fc6c0' : '#a94fd8', 0.004]]) { const b = mesh(q, new T.BoxGeometry(s, s, 0.008), m ?? new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(0.85), fog: false })); b.position.z = z; b.rotation.z = Math.PI / 4; } }
  const wm = new T.MeshBasicMaterial({ color: new T.Color(wine).multiplyScalar(0.9), fog: false }), surf = mesh(body, new T.CircleGeometry(0.065, 14).rotateX(-Math.PI / 2), wm); surf.position.y = 0.166;
  const drops = Array.from({ length: 26 }, () => mesh(g, new T.SphereGeometry(0.016, 8, 6), wm));
  const pud = grp(g); { const shp = new T.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = 1 + 0.28 * Math.sin(a * 3 + 1) + 0.16 * Math.sin(a * 5); shp[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.72); } const m = mesh(pud, new T.ShapeGeometry(shp).rotateX(-Math.PI / 2), wm); m.position.y = 0.004; const e = mesh(pud, new T.ShapeGeometry(shp).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#2c0a34', fog: false })); e.scale.set(1.1, 1, 1.12); e.position.y = 0.002; }
  return { obj: g, set(o = {}) {
    const rolling = o.roll != null; if (!place(g, { pos: [0, G, 0], ...o })) return this;
    cup.position.set(0, 0, 0); cup.rotation.set(0, 0, 0); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); surf.visible = !rolling; pud.visible = false; drops.forEach((d) => { d.visible = false; });
    if (rolling) {
      // cup: +z = its axis toward the mouth, pitched so rim and foot both touch the floor; body spins about that axis
      const ax = o.axis ?? 0.6, pitch = Math.atan2(0.084 - 0.058, LEN - 0.012), x = o.roll ?? 0;
      cup.rotation.set(-pitch, ax, 0, 'YXZ'); cup.position.set(Math.cos(ax) * x, 0.071, -Math.sin(ax) * x);
      body.rotation.set(Math.PI / 2, 0, 0); body.position.set(0, 0, -LEN / 2); body.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -x / R)); body.position.applyAxisAngle(new T.Vector3(0, 0, 1), -x / R);
      return this;
    }
    const t = clamp(o.tip ?? 0), dir = o.dir ?? 1, ang = 1.72 * ss(0, 0.6, t) + (t > 0.6 ? 0.1 * Math.sin((t - 0.6) * 22) * (1 - t) : 0), cs = Math.cos(ang), sn = Math.sin(ang), px = 0.058;
    const rot = (x, y) => [px + (x - px) * cs + y * sn, -(x - px) * sn + y * cs];   // about the foot's edge, toward +x
    let low = 0; for (const [r, y] of CUP) for (const x of [r, -r]) low = Math.min(low, rot(x, y)[1]);
    const [ox, oy] = rot(0, 0); cup.position.set(dir * ox, oy - low, 0); cup.rotation.z = -dir * ang; surf.scale.setScalar(1 - ss(0.45, 0.85, t)); surf.visible = t < 0.8;
    const [mx0, my0] = rot(px * 0.5, 0.18), mx = mx0 + 0.02, my = my0 - low;
    drops.forEach((d, i) => { const u = (t - 0.28 - i * 0.017) / 0.3; if (u <= 0 || u >= 1) return; d.visible = true; const reach = 0.08 + 0.2 * hash(i * 2.7); d.position.set(dir * (mx + reach * u), Math.max(0.012, my * (1 - u * u) + 0.08 * u * (1 - u)), 0.08 * (hash(i * 5.3) - 0.5) * u + 0.02); const s = 0.6 + 0.9 * hash(i * 1.9); d.scale.set(s * 1.25, s, s); });
    const pk = ss(0.45, 1, t); pud.visible = pk > 0.01; pud.position.set(dir * (mx + 0.14), 0, 0.03); pud.scale.set(0.02 + 0.13 * pk, 1, 0.02 + 0.13 * pk);
    return this; } };
}

// ---- the crown on martin's head (the numbers rig_lineup.mjs draws him with: library/assets/cast-layered/martin/v3) ----------
const MG = { neckY: -356, hemY: -139.35, leg: 153.4, neck: { front: [186, 283], q: [191, 281], side: [162, 279], qb: [163, 283], back: [160, 283] },
  crown: { front: [181, 62, 1], q: [180, 60, 0.97], side: [172, 60, 0.9], qb: [188, 60, 0.95], back: [166, 62, 1] } };   // [x, y] of the band's lower middle in head-sheet px, width factor
const viewAt = (yaw) => { const a = ((yaw % 360) + 360) % 360, i = Math.round(a / 45) % 8; return { view: ['front', 'q', 'side', 'qb', 'back', 'qb', 'side', 'q'][i], mirrored: i > 4, d: (a - i * 45 + 540) % 360 - 180 }; };
function frameOf(p, cam) {
  const pos = p.pos ?? [0, G, 0], b = Math.atan2(cam.pos[0] - pos[0], cam.pos[2] - pos[2]), yaw = p.yaw ?? (p.heading == null ? 0 : p.heading - b / D2R), v = viewAt(yaw), k = MPU * (p.size ?? 1), sq = p.sq ?? 1, sx = 1 / Math.sqrt(sq), ln = (p.lean ?? 0) * D2R;
  const lift = (p.crouch ?? 0) - (p.rise ?? 0) + MG.leg * (0.5 * clamp(p.sit ?? 0) + 0.62 * clamp(p.kneel ?? 0)), c = Math.cos(ln), s = Math.sin(ln);
  const t = ((p.tilt ?? 0) - (p.roll ?? 0) * (p.headUp ?? 0)) * D2R, nk = MG.neck[v.view], m = (v.mirrored ? -1 : 1) * (1 - 0.08 * Math.abs(v.d) / 22.5);
  /** head-sheet px -> world point, z metres in front of his card */
  const head = (hx, hy, z) => {
    const x0 = (hx - nk[0]) * m, y0 = hy - nk[1], x1 = x0 * Math.cos(t) - y0 * Math.sin(t), y1 = MG.neckY + lift + (p.headDy ?? 0) + x0 * Math.sin(t) + y0 * Math.cos(t), yy = y1 - MG.hemY;
    let X = (x1 * c - yy * s) * sx * k, Y = -(x1 * s + yy * c + MG.hemY) * sq * k;
    if (p.roll) { const r = -p.roll * D2R, H = 637 * k, mid = 0.5 * H, hf = (p.rollHalf ?? 0.15) * H, q = Y - mid, x2 = X; X = x2 * Math.cos(r) - q * Math.sin(r); Y = x2 * Math.sin(r) + q * Math.cos(r) + mid - Math.abs(Math.sin(r)) * (mid - hf); }
    return [pos[0] + Math.cos(b) * X + Math.sin(b) * z, pos[1] + (p.y ?? 0) + Y, pos[2] - Math.sin(b) * X + Math.cos(b) * z];
  };
  return { v, head };
}
const CW = 300, CH = 210, CX = 150, CY = 175, R2 = 2;
function drawCrown(c, front) {
  c.scale(R2, R2); c.translate(CX, CY); c.lineJoin = c.lineCap = 'round';
  const body = () => { c.beginPath(); c.moveTo(-108, -6); c.quadraticCurveTo(0, 22, 108, -6); c.lineTo(122, -112); c.lineTo(84, -66); c.lineTo(58, -128); c.lineTo(30, -74); c.lineTo(0, -156); c.lineTo(-30, -74); c.lineTo(-58, -128); c.lineTo(-84, -66); c.lineTo(-122, -112); c.closePath(); };
  body(); c.strokeStyle = '#2b1208'; c.lineWidth = 17; c.stroke(); c.fillStyle = '#f4b929'; c.fill();
  c.save(); body(); c.clip();
  c.fillStyle = 'rgba(160,88,10,.45)'; c.beginPath(); c.moveTo(52, -170); c.lineTo(130, -170); c.lineTo(130, 30); c.lineTo(70, 30); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,240,160,.85)'; c.beginPath(); c.moveTo(-82, -140); c.lineTo(-62, -140); c.lineTo(-74, 30); c.lineTo(-92, 30); c.closePath(); c.fill();
  c.strokeStyle = '#2b1208'; c.lineWidth = 6; c.beginPath(); c.moveTo(-118, -48); c.quadraticCurveTo(0, -24, 118, -48); c.stroke();
  c.fillStyle = '#ffd95c'; c.beginPath(); c.moveTo(-118, -45); c.quadraticCurveTo(0, -21, 118, -45); c.lineTo(112, -8); c.quadraticCurveTo(0, 20, -112, -8); c.closePath(); c.fill();
  c.restore();
  for (const [x, y, r] of [[-122, -116, 12], [-58, -132, 12], [0, -160, 14], [58, -132, 12], [122, -116, 12]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = '#2b1208'; c.lineWidth = 9; c.stroke(); c.fillStyle = '#ffd95c'; c.fill(); c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, TAU); c.fillStyle = '#fff6c8'; c.fill(); }
  const gem = (x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.strokeStyle = '#2b1208'; c.lineWidth = 7; c.stroke(); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.25, ry * 0.2, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); };
  if (front) { gem(0, -13, 19, 16, '#8e34c8'); gem(-58, -17, 12, 11, '#22b4b0'); gem(58, -17, 12, 11, '#22b4b0'); gem(0, -76, 10, 17, '#22b4b0'); }
  else { gem(-42, -14, 11, 10, '#22b4b0'); gem(42, -14, 11, 10, '#22b4b0'); }
}
export function crownOn(K) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const geo = new T.PlaneGeometry(CW, CH).translate(CW / 2 - CX, CY - CH / 2, 0), mats = [true, false].map((front) => new T.MeshBasicMaterial({ map: canvasTex(T, CW * R2, CH * R2, (c) => drawCrown(c, front)), alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, fog: false, color: new T.Color(0.86, 0.84, 0.8) }));
  const m = new T.Mesh(geo, mats[0]); m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = true; g.add(m);
  return { obj: g, set({ pose = null, cam = null, slip = 0, eye = 'R', rattle = 0, f = 0, dy = 0, z = 0.014, show = true } = {}) {
    g.visible = show && !!pose && !!cam && !pose.hidden; if (!g.visible) return this;
    const F = frameOf(pose, cam), view = F.v.view, mir = F.v.mirrored ? -1 : 1, [hx, hy, w] = MG.crown[view], k = clamp(slip), dir = (eye === 'L' ? -1 : 1) * mir;   // dir in head-sheet x
    m.material = mats[view === 'front' || view === 'q' || view === 'side' ? 0 : 1];
    const j = rattle * Math.sin(f * 2.4), hop = rattle * 16 * Math.abs(Math.sin(f * 1.7));
    const a = dir * 0.36 * k + 0.13 * j, ax = hx + dir * 24 * k + 9 * j, ay = hy + 118 * k - hop, ca = Math.cos(a), sa = Math.sin(a), lift = (q) => [q[0], q[1] + dy, q[2]];
    const O = lift(F.head(ax, ay, z)), U = lift(F.head(ax + ca * w, ay + sa * w, z)), V = lift(F.head(ax + sa, ay - ca, z)), u = U.map((q, i) => q - O[i]), v = V.map((q, i) => q - O[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    m.matrix.set(u[0], v[0], n[0], O[0], u[1], v[1], n[1], O[1], u[2], v[2], n[2], O[2], 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; return this; } };
}
