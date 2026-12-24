// @reel win-no-ending
// props-hezmuseum.mjs: props of the museum gallery and the fishing cabin (browser, engine3d). Sets and marks: set-hezmuseum.js. Proof: reels/_set_hezmuseum_proof.
//
// HOW TO USE (perf file)
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { openBible } from '../../../library/assets/voxel-chibi/props-bible.mjs';
//   import { prism, goldStack, plate30, fishingRod, fishingHat, kingHand, kingHead } from '../../../library/assets/voxel-chibi/props-hezmuseum.mjs';
//   export async function extras(S, W) { const K = kit(S, W), pr = prism(K), hat = fishingHat(K); return (f, ps, c) => { pr.set({ pos: H.prism, turn: f / 240, lit: 1 }); hat.set({ pose: ps.king, cam: c }); }; }
// Contract: name(K, options) -> { obj, set() }. set() is pure: call it every frame with everything. Chibi metres, ground y -0.8, pos = base centre unless noted. All are self-lit (no scene lights).
//   prism       six-sided fired clay on a brass disc, 0.5 high.   set({ pos, turn (whole revolutions), lit 0..1, s, show })   turn 0 = a written side to +z, 0.5 = the mostly bare side to +z; + turns the front toward screen right.
//               shadow: { x, y (world point the crown shadow is centred on), w (its width), a 0..1 }: the king's crown, hair and beard as a shadow that falls on the clay only. null = none.
//   goldStack   30 bars, 8-7-6-5-4, 0.51 wide, 0.27 high.         set({ pos, k 0..1 (bars rain in row by row, give it about 14-20 f, linear), f (glints), lit, show })   Both stacks are the same, always.
//   plate30     solid cream plate, 0.44 x 0.25, big 30.           set({ pos, k 0..1 (pop in, about 8 f), shine 0..1 (warm rim of light), show })   goldStack takes shine too: all its glints at once.
//   fishingRod  bamboo rod 1.0 m, cork grip, line and bobber (no hook).   set({ pose, cam, hand: 'L' | 'R', rz, f, bend, show }) follows the king's hand; or pass pos = the grip instead of pose.
//               rz in radians, 0 = straight up, + leans to screen left. Keep it in the hand that is not tapping, leaning away from his face.
//   fishingHat  drawn in the cast's outline style, squashed onto the top of the king's crown; the rosette band stays visible. set({ pose: ps.king, cam: c, rz (extra jaunty angle), dy (lift in metres), show })
//               Follows size, squash, lean, tilt, headDy, crouch, rise, jump and all eight views. Use the ps and c that extras gets (they carry the life layer).
//   footShadow  soft dark patch under a standing character (the sets draw none).   set({ pos, w, show })
//   kingHand(pose, cam, 'L' | 'R') -> world point of his hand; kingHead(pose, cam, [x, y]) -> world point of a head-sheet pixel. Both only for the sennacherib card, standing, not rolled.
import { BARE } from './set-hezmuseum.js';
const D2R = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const canvasTex = (T, w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
/** self-lit material with a fixed soft key from the upper left of the lens, so turned faces shade */
function shade(T, { cast = null, ...o } = {}) {   // cast = uniforms of a projected shadow (prism)
  const m = new T.MeshBasicMaterial({ fog: false, ...o });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHN;').replace('#include <begin_vertex>', `#include <begin_vertex>
 vec3 hn = normal;
 #ifdef USE_INSTANCING
 hn = mat3(instanceMatrix) * hn;
 #endif
 vHN = mat3(viewMatrix) * mat3(modelMatrix) * hn;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHN;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 0.5 + 0.56 * max(0., dot(normalize(vHN), vec3(-0.42, 0.5, 0.757)));');
    if (cast) { Object.assign(s.uniforms, cast); s.vertexShader = s.vertexShader.replace('varying vec3 vHN;', 'varying vec3 vHN; varying vec3 vHW;').replace('vHN = mat3(viewMatrix)', 'vHW = (modelMatrix * vec4(position, 1.)).xyz; vHN = mat3(viewMatrix)');
      s.fragmentShader = s.fragmentShader.replace('varying vec3 vHN;', 'varying vec3 vHN; varying vec3 vHW; uniform sampler2D uShT; uniform vec4 uSh; uniform float uShA;').replace('#include <color_fragment>', '#include <color_fragment>').replace('0.757)));', '0.757))); vec2 hq = (vHW.xy - uSh.xy) / uSh.zw + 0.5; if (uShA > 0. && hq.x > 0. && hq.x < 1. && hq.y > 0. && hq.y < 1.) diffuseColor.rgb *= mix(vec3(1.), vec3(0.2, 0.15, 0.2), uShA * texture2D(uShT, hq).a);'); }
  };
  m.customProgramCacheKey = () => (cast ? 'hezshadecast' : 'hezshade'); return m;
}
const roundTex = (T) => canvasTex(T, 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.15, 0.6], [0.45, 0.16], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });

// ---- the clay prism ------------------------------------------------------------------------------------------------------
export function prism(K, { h = 0.5, r = 0.15, clay = '#c2703f', bare = BARE, mark = '#70371b' } = {}) {
  const T = K.T, g = new T.Group(), spin = new T.Group(), mats = [], ap = r * Math.cos(Math.PI / 6); K.stage.add(g); g.add(spin);
  const shT = canvasTex(T, 256, 400, () => {}), cast = { uShT: { value: shT }, uSh: { value: new T.Vector4(0, 0, 1, 1) }, uShA: { value: 0 } };
  { const im = new Image(); im.onload = () => { console.error('SHLOAD', im.width, im.height); const cv = shT.image, c = cv.getContext('2d'), k = Math.min(236 / im.width, 380 / im.height), w = im.width * k, hh = im.height * k; c.filter = 'blur(3px)'; c.drawImage(im, (256 - w) / 2, (400 - hh) / 2, w, hh); shT.needsUpdate = true; console.error('SHPIX', c.getImageData(128, 250, 1, 1).data.join()); }; im.src = '/library/assets/cast-layered/sennacherib/v3/views/head_front.png'; prism.ready = im.decode().catch(() => {}); }
  const mat = (o) => { const m = shade(T, { cast, ...o }); mats.push([m, m.color.clone()]); return m; };
  const face = (i) => canvasTex(T, 300, 1000, (c, w, hh) => {
    c.fillStyle = i === 3 ? bare : clay; c.fillRect(0, 0, w, hh);
    if (i !== 3) for (let k = 0; k < 70; k++) { c.fillStyle = k % 2 ? 'rgba(255,200,150,.10)' : 'rgba(90,35,10,.10)'; const q = 8 + 34 * hash(k * 3.1 + i); c.fillRect(hash(k * 7.7 + i * 5) * w, hash(k * 1.9 + i * 3) * hh, q, q * 0.6); }
    // abstract wedges: a triangle head and a short tail, in ruled rows; they spell nothing. Big enough to read as writing on a phone
    const rows = i === 3 ? 3 : 17; for (let y = 0; y < rows; y++) { const yy = 48 + y * 55; for (let x = 26, n = 0; x < w - 46; n++) { const q = hash(i * 31 + y * 7.1 + n * 3.3), st = 30 + 18 * hash(q * 91); if (q > 0.1 && !(i === 3 && y === 2 && x > 130)) for (const [o, col] of [[2.5, 'rgba(255,205,160,.55)'], [0, mark]]) { c.fillStyle = col; c.save(); c.translate(x + o, yy + o); c.rotate([0, Math.PI / 2, 0.75, 0][Math.floor(q * 4) % 4]); c.scale(1.6, 1.6); c.beginPath(); c.moveTo(0, -8); c.lineTo(11, 0); c.lineTo(24, 1.2); c.lineTo(11, 3); c.lineTo(0, 8); c.closePath(); c.fill(); c.restore(); } x += st + 6; } }
    if (i !== 3) { c.fillStyle = 'rgba(90,40,18,.35)'; for (const y of [14, hh - 24]) c.fillRect(10, y, w - 20, 5); }
    const e = c.createLinearGradient(0, 0, w, 0); for (const [p, col] of [[0, 'rgba(255,200,150,.30)'], [0.06, 'rgba(255,200,150,0)'], [0.94, 'rgba(70,25,8,0)'], [1, 'rgba(70,25,8,.35)']]) e.addColorStop(p, col); c.fillStyle = e; c.fillRect(0, 0, w, hh);
  });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, m = new T.Mesh(new T.PlaneGeometry(r, h), mat({ map: face(i) })); m.position.set(Math.sin(a) * ap, h / 2 + 0.02, Math.cos(a) * ap); m.rotation.y = a; m.castShadow = true; spin.add(m); }
  const cap = new T.Mesh(new T.CylinderGeometry(r, r, 0.004, 6), mat({ color: '#d08350' })); cap.position.y = h + 0.02; spin.add(cap); const hole = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.005, 10), mat({ color: '#5a2c16' })); hole.position.y = h + 0.0205; spin.add(hole);
  const disc = new T.Mesh(new T.CylinderGeometry(r * 1.12, r * 1.18, 0.02, 24), mat({ color: '#c99b45' })); disc.position.y = 0.01; g.add(disc);
  return { obj: g, set({ pos, turn = 0, lit = 1, s = 1, shadow = null, show = true } = {}) { g.visible = show; cast.uShA.value = shadow ? shadow.a : 0; console.error('SHSET', JSON.stringify(shadow)); if (shadow) cast.uSh.value.set(shadow.x, shadow.y, shadow.w, shadow.w * 400 / 256); if (pos) g.position.set(...pos); g.scale.setScalar(s); spin.rotation.y = turn * Math.PI * 2; for (const [m, c] of mats) m.color.copy(c).multiplyScalar(lerp(0.16, 1.0, clamp(lit))); return this; } };
}

// ---- thirty bars of gold ---------------------------------------------------------------------------------------------------
export function goldStack(K, { rows = [8, 7, 6, 5, 4], w = 0.06, h = 0.05, d = 0.15 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const trap = (bw, bh, bd, top) => { const b = new T.BoxGeometry(bw, bh, bd), p = b.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * top); p.setZ(i, p.getZ(i) * 0.94); } b.translate(0, bh / 2, 0); b.computeVertexNormals(); return b; };
  const bars = []; rows.forEach((n, r) => { for (let i = 0; i < n; i++) bars.push({ x: (i - (n - 1) / 2) * (w + 0.0045), y: r * (h + 0.002), i: bars.length, c: pick(['#f2bd3c', '#eab234', '#f7c64a', '#e2a62c'], hash(bars.length * 3.7)), ry: 0.05 * (hash(bars.length * 5.1) - 0.5), z: 0.008 * (hash(bars.length * 9.3) - 0.5) }); });
  const mk = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, bars.length); m.frustumCulled = false; m.castShadow = true; g.add(m); return m; }, M = shade(T), body = mk(trap(w, h, d, 0.76), M), ink = mk(trap(w + 0.008, h + 0.006, d - 0.006, 0.8), new T.MeshBasicMaterial({ color: '#5a3208', side: T.BackSide, fog: false })), seal = mk(new T.BoxGeometry(w * 0.46, h * 0.36, 0.004).translate(0, h * 0.46, d / 2 - 0.001), shade(T, { color: '#ffe08a' }));
  bars.forEach((b, i) => body.setColorAt(i, new T.Color(b.c)));
  const gt = roundTex(T), glints = [[-0.17, 0.05], [0.12, 0.11], [-0.03, 0.2], [0.2, 0.03]].map(([x, y], i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: gt, color: '#fff2c0', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.position.set(x, y, d / 2 + 0.02); s.renderOrder = 4; g.add(s); return { s, i }; });
  const X = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  return { obj: g, set({ pos, k = 1, f = 0, lit = 1, s = 1, shine = 0, show = true } = {}) {
    g.visible = show && k > 0; if (pos) g.position.set(...pos); g.scale.setScalar(s); M.color.setScalar(lerp(0.2, 1, clamp(lit)));
    for (const b of bars) { const t0 = 0.6 * b.i / bars.length, u = clamp((k - t0) / 0.4), fall = u < 0.68 ? 1 - (u / 0.68) ** 2 : 0, hop = u >= 0.68 ? 0.02 * Math.sin((u - 0.68) / 0.32 * Math.PI) : 0, on = k >= 1 || u > 0;   // falls, one small hop, rest
      p.set(b.x, b.y + (on ? 1.0 * fall + hop : -50), b.z); q.setFromEuler(e.set(0, b.ry, 0.5 * fall * (hash(b.i * 2.3) - 0.5))); X.compose(p, q, one); for (const m of [body, ink, seal]) m.setMatrixAt(b.i, X); }
    for (const m of [body, ink, seal]) m.instanceMatrix.needsUpdate = true;
    for (const { s: sp, i } of glints) { const v = Math.max(Math.max(0, Math.sin(f * 0.11 + i * 1.9)) ** 6, 0.6 * shine) * clamp((k - 0.9) * 10); sp.visible = v > 0.01; sp.scale.setScalar(0.04 + 0.1 * v); sp.material.opacity = 0.85 * v * clamp(lit); }
    return this; } };
}

// ---- the number plate ------------------------------------------------------------------------------------------------------
export function plate30(K, { text = '30', w = 0.44, h = 0.25, bg = '#fbf0d4', ink = '#1c120c', edge = '#c99b45' } = {}) {
  const T = K.T, g = new T.Group(), inn = new T.Group(), gain = new T.Color(0.86, 0.86, 0.86); K.stage.add(g); g.add(inn);
  const tex = canvasTex(T, 880, Math.round(880 * h / w), (c, a, b) => { c.fillStyle = bg; c.fillRect(0, 0, a, b); c.strokeStyle = ink; c.lineWidth = 16; c.strokeRect(22, 22, a - 44, b - 44); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '900 470px Arial'; const m = c.measureText(text), cap = m.actualBoundingBoxAscent; c.fillText(text, a / 2, b / 2 + cap / 2); });
  const side = new T.MeshBasicMaterial({ color: new T.Color(edge).multiply(gain), fog: false }), front = new T.MeshBasicMaterial({ map: tex, color: gain, fog: false }), m = new T.Mesh(new T.BoxGeometry(w, h, 0.028), [side, side, side, side, front, side]); m.position.y = h / 2; m.castShadow = true; inn.add(m);
  const rim = new T.Mesh(new T.BoxGeometry(w + 0.022, h + 0.022, 0.02), side); rim.position.set(0, h / 2, -0.006); inn.add(rim);
  const halo = new T.Mesh(new T.PlaneGeometry(w * 1.75, h * 2.5), new T.MeshBasicMaterial({ map: roundTex(T), color: '#ffc860', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); halo.position.set(0, h / 2, -0.02); halo.renderOrder = 3; inn.add(halo); const edgeC = side.color.clone();
  return { obj: g, /* the face itself stays put: any brighter and the bloom washes the number out */ set({ pos, k = 1, ry = 0, rz = 0, s = 1, shine = 0, show = true } = {}) { g.visible = show && k > 0.01; halo.visible = shine > 0.01; halo.material.opacity = 0.3 * shine; side.color.copy(edgeC).multiplyScalar(1 + 0.25 * shine); if (pos) g.position.set(...pos); g.rotation.set(0, ry, rz, 'YXZ'); const b = Math.max(0.001, outBack(k)); inn.scale.set(b, b, 1); g.scale.setScalar(s); return this; } };
}

// ---- following the king: the same numbers rig_lineup.mjs draws him with (library/assets/cast-layered/sennacherib/v3) -------------
const KG = { mu: 1.45 / 1009, neckY: -454.5, top: -431.84, hemY: -152.6, L: 108.03, SH: 103.68, SY: -397.71, armOut: 24, H: 278,
  neck: { front: [197, 279], q: [195, 278], side: [156, 261], qb: [159, 272], back: [175, 272] },
  crown: { front: [192, 8, 0, 1], q: [147, 44, -16, 0.97], side: [127, 38, -16, 0.93], qb: [128, 40, -15, 0.93], back: [174, 8, 0, 1] } };   // crown top centre in head-sheet pixels, its slant in degrees, its width against the front view
const viewAt = (yaw) => { const a = ((yaw % 360) + 360) % 360, i = Math.round(a / 45) % 8; return { view: ['front', 'q', 'side', 'qb', 'back', 'qb', 'side', 'q'][i], mirrored: i > 4, d: (a - i * 45 + 540) % 360 - 180 }; };
function frameOf(p, cam) {
  const pos = p.pos ?? [0, -0.8, 0], b = Math.atan2(cam.pos[0] - pos[0], cam.pos[2] - pos[2]), yaw = p.yaw ?? (p.heading ?? b / D2R) - b / D2R, v = viewAt(yaw), k = KG.mu * (p.size ?? 1), sq = p.sq ?? 1, sx = 1 / Math.sqrt(sq), ln = (p.lean ?? 0) * D2R;
  const sit = clamp(p.sit ?? 0), kneel = clamp(p.kneel ?? 0), lift = (p.crouch ?? 0) - (p.rise ?? 0) - (KG.hemY - 0.05 * KG.H) * (0.5 * sit + 0.62 * kneel), c = Math.cos(ln), s = Math.sin(ln);
  /** rig units (x right, y down) -> card metres [x, y up] */
  const card = (x, y) => { const yy = y - KG.hemY; return [(x * c - yy * s) * sx * k, -(x * s + yy * c + KG.hemY) * sq * k]; };
  const world = ([x, y], z = 0) => [pos[0] + Math.cos(b) * x + Math.sin(b) * z, pos[1] + (p.y ?? 0) + y, pos[2] - Math.sin(b) * x + Math.cos(b) * z];
  const t = (p.tilt ?? 0) * D2R, nk = KG.neck[v.view], m = (v.mirrored ? -1 : 1) * (1 - 0.08 * Math.abs(v.d) / 22.5);
  const head = (hx, hy) => { const x = (hx - nk[0]) * m, y = hy - nk[1]; return card(x * Math.cos(t) - y * Math.sin(t), KG.neckY + lift + (p.headDy ?? 0) + x * Math.sin(t) + y * Math.cos(t)); };
  return { yaw, v, k, lift, card, world, head, b };
}
export function kingHead(p, cam, [x, y], z = 0.02) { const F = frameOf(p, cam); return F.world(F.head(x, y), z); }
export function kingHand(p, cam, which = 'R', z = 0.02) {
  const F = frameOf(p, cam), side = which === 'L' ? -1 : 1, sp = p.arms?.[which] ?? { a: 6, b: 4 }, aa = sp.a + KG.armOut * clamp((90 - sp.a) / 70), a1 = aa * D2R, a2 = (aa + (sp.b ?? 0)) * D2R, ph = (sp.fwd ?? 0) * Math.PI / 2, cy = Math.cos(F.yaw * D2R), sy = Math.sin(F.yaw * D2R);
  const x = side * (KG.SH + KG.L * (Math.sin(a1) + Math.sin(a2)) * Math.cos(ph)), y = KG.SY + F.lift + KG.L * (Math.cos(a1) + Math.cos(a2)), zz = KG.L * (Math.sin(a1) + Math.sin(a2)) * Math.sin(ph);
  return F.world(F.card(x * cy + zz * sy, y), z);
}

// ---- fishing hat: a drawn card in front of his card --------------------------------------------------------------------------
export function fishingHat(K, { cloth = '#7f9f6c', dark = '#5f7d51', lite = '#a3bd8a', band = '#7a4a2c' } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const PXW = 520, PXH = 330, R = 1.6, CX = 260, CY = 200;   // canvas in head-sheet pixels; (CX, CY) sits on the crown's top centre
  const tex = canvasTex(T, PXW * R, PXH * R, (c) => {
    c.scale(R, R); c.translate(CX, CY); c.lineJoin = c.lineCap = 'round'; const INK = '#2b1208', out = (w = 13) => { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); };
    const brim = () => { c.beginPath(); c.moveTo(-216, 26); c.bezierCurveTo(-232, 62, -150, 86, -70, 84); c.bezierCurveTo(0, 96, 90, 92, 140, 78); c.bezierCurveTo(200, 70, 236, 44, 212, 14); c.bezierCurveTo(180, -16, 60, -22, 0, -20); c.bezierCurveTo(-90, -20, -196, -10, -216, 26); c.closePath(); };
    brim(); out(26); c.fillStyle = dark; c.fill(); c.save(); brim(); c.clip(); c.strokeStyle = cloth; c.lineWidth = 34; c.beginPath(); c.moveTo(-230, 24); c.bezierCurveTo(-190, 70, 170, 84, 226, 12); c.stroke(); c.strokeStyle = 'rgba(43,18,8,.45)'; c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(-206, 44); c.bezierCurveTo(-130, 86, 130, 90, 212, 34); c.stroke(); c.setLineDash([]); c.restore();
    // squashed dome: pushed down on one side, a dent on top
    const dome = () => { c.beginPath(); c.moveTo(-152, 40); c.bezierCurveTo(-164, -20, -160, -96, -112, -120); c.bezierCurveTo(-66, -142, -38, -104, -2, -102); c.bezierCurveTo(44, -100, 70, -130, 112, -106); c.bezierCurveTo(156, -78, 160, -10, 150, 36); c.bezierCurveTo(80, 62, -80, 66, -152, 40); c.closePath(); };
    dome(); out(26); c.fillStyle = cloth; c.fill(); c.save(); dome(); c.clip(); c.fillStyle = lite; c.beginPath(); c.ellipse(-92, -92, 52, 30, -0.5, 0, 7); c.fill(); c.fillStyle = 'rgba(60,84,48,.45)'; c.beginPath(); c.ellipse(140, -20, 46, 100, 0.1, 0, 7); c.fill(); c.strokeStyle = 'rgba(43,18,8,.55)'; c.lineWidth = 6; for (const [a, b, d, e] of [[-34, -100, -14, -56], [34, -98, 20, -62], [-128, -56, -96, -40]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 10, (b + e) / 2, d, e); c.stroke(); }
    c.strokeStyle = band; c.lineWidth = 34; c.beginPath(); c.moveTo(-166, 12); c.bezierCurveTo(-90, 40, 90, 38, 166, 8); c.stroke(); c.strokeStyle = INK; c.lineWidth = 5; for (const o of [-18, 18]) { c.beginPath(); c.moveTo(-166, 12 + o); c.bezierCurveTo(-90, 40 + o, 90, 38 + o, 166, 8 + o); c.stroke(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 0;
    // two feathers and a red and white bobber tucked in the band
    const feather = (x, y, rot, a, b) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-22, -26, -16, -64, 2, -84); c.bezierCurveTo(20, -62, 20, -26, 0, 0); c.closePath(); out(11); c.fillStyle = a; c.fill(); c.strokeStyle = b; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -4); c.lineTo(2, -70); c.stroke(); c.restore(); };
    feather(84, 20, 0.2, '#e8743c', '#ffd9a0'); feather(104, 18, 0.62, '#3f8fb0', '#d8ecf6'); c.beginPath(); c.arc(72, 24, 19, 0, 7); out(11); c.fillStyle = '#fbf0d4'; c.fill(); c.beginPath(); c.arc(72, 24, 19, Math.PI, 0); c.closePath(); c.fillStyle = '#d2463a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  });
  const geo = new T.PlaneGeometry(PXW, PXH); geo.translate(PXW / 2 - CX, CY - PXH / 2, 0);
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, fog: false, color: new T.Color(0.84, 0.82, 0.77) })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = true; g.add(m);
  return { obj: g, mat: m.material, set({ pose, cam, rz = -0.07, dy = 0, z = 0.012, show = true } = {}) {
    g.visible = show && !!pose && !pose.hidden; if (!g.visible) return this;
    const F = frameOf(pose, cam), [hx, hy, sl, w0] = KG.crown[F.v.view], w = 0.86 * w0, vh = 0.72, a = sl * D2R + rz, ca = Math.cos(a), sa = Math.sin(a), y0 = hy - 14, O = F.head(hx, y0), U = F.head(hx + ca * w, y0 + sa * w), V = F.head(hx + sa * vh, y0 - ca * vh);   // hat axes in head pixels: U right, V up
    const o = F.world([O[0], O[1] + dy], z), dir = (q) => F.world([O[0] + (q[0] - O[0]), O[1] + dy + (q[1] - O[1])], z).map((v2, i) => v2 - o[i]), u = dir(U), v = dir(V), n = [Math.sin(F.b) * F.k, 0, Math.cos(F.b) * F.k];
    m.matrix.set(u[0], v[0], n[0], o[0], u[1], v[1], n[1], o[1], u[2], v[2], n[2], o[2], 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; return this; } };
}

/** soft contact shadow under a standing character. set({ pos (ground point), w, show }) */
export function footShadow(K, { color = '#1a0c06', a = 0.6 } = {}) {
  const T = K.T, m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: roundTex(T), color, transparent: true, opacity: a, depthWrite: false, fog: false })); m.renderOrder = 2; K.stage.add(m);
  return { obj: m, set({ pos, w = 0.75, show = true } = {}) { m.visible = show; if (pos) m.position.set(pos[0], -0.8 + 0.022, pos[2] + 0.02); m.scale.set(w, 1, w * 0.45); return this; } };
}

// ---- fishing rod -----------------------------------------------------------------------------------------------------------
export function fishingRod(K, { len = 1.0, line = 0.42 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const n = 9, ink = new T.MeshBasicMaterial({ color: '#2b1208', side: T.BackSide, fog: false }), tones = ['#e2b25c', '#d6a24c'].map((c) => shade(T, { color: c }));
  const cyl = (par, r0, r1, h, m, o = 0.0055) => { const q = new T.Group(); q.add(new T.Mesh(new T.CylinderGeometry(r1, r0, h, 8).translate(0, h / 2, 0), m)); q.add(new T.Mesh(new T.CylinderGeometry(r1 + o, r0 + o, h + o, 8).translate(0, h / 2, 0), ink)); par.add(q); return q; };
  const R = (i) => lerp(0.0135, 0.005, i / n), L = len / n, segs = Array.from({ length: n }, (_, i) => { const s = cyl(g, R(i), R(i + 1), L, tones[i % 2]); const k = new T.Mesh(new T.CylinderGeometry(R(i) + 0.003, R(i) + 0.003, 0.012, 8), shade(T, { color: '#8a5a24' })); s.add(k); return s; });
  const grip = cyl(g, 0.02, 0.02, 0.2, shade(T, { color: '#b98350' })); grip.position.y = -0.1; const butt = cyl(g, 0.023, 0.023, 0.025, shade(T, { color: '#3a4048' })); butt.position.y = -0.115;
  const reel = new T.Group(); reel.position.set(0.034, 0.12, 0.014); g.add(reel); const rm = shade(T, { color: '#93a3ad' }); for (const [r, d, m] of [[0.036, 0.024, rm], [0.042, 0.02, ink], [0.016, 0.034, shade(T, { color: '#c2463a' })]]) { const c = new T.Mesh(new T.CylinderGeometry(r, r, d, 14), m); c.rotation.x = Math.PI / 2; reel.add(c); }
  const str = new T.Mesh(new T.BoxGeometry(0.0045, 1, 0.0045), new T.MeshBasicMaterial({ color: '#f4ecd8', fog: false })); K.stage.add(str); const bob = new T.Group(); K.stage.add(bob); const half = (c, a, b) => new T.Mesh(new T.SphereGeometry(0.026, 14, 10, 0, 7, a, b), shade(T, { color: c })); bob.add(half('#d2463a', 0, Math.PI / 2), half('#fbf0d4', Math.PI / 2, Math.PI / 2), new T.Mesh(new T.SphereGeometry(0.032, 14, 10), ink)); cyl(bob, 0.005, 0.005, 0.02, shade(T, { color: '#3a4048' })).position.y = 0.024;
  const V = new T.Vector3();
  return { obj: g, set({ pose = null, cam = null, hand = 'L', pos, rz = 0.2, f = 0, bend = 0.25, s = 1, show = true } = {}) {
    const on = show && !(pose && pose.hidden); g.visible = str.visible = bob.visible = on; if (!on) return this;
    const p = pose ? kingHand(pose, cam, hand, 0.03) : pos, b = cam ? Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]) : 0, sg = rz >= 0 ? 1 : -1, w = 0.012 * Math.sin(f * 0.13);
    g.position.set(...p); g.rotation.set(0, b, rz + w, 'YXZ'); g.scale.setScalar(s); let x = 0, y = 0, a = 0;   // each joint bends a little more toward the tip
    segs.forEach((q, i) => { a = sg * (bend + 0.03 * Math.sin(f * 0.13 - 0.8)) * ((i + 0.5) / n) ** 2; q.position.set(x, y, 0); q.rotation.z = a; x -= Math.sin(a) * L; y += Math.cos(a) * L; });
    g.updateMatrix(); V.set(x, y, 0).applyMatrix4(g.matrix); const sw = 0.1 * Math.sin(f * 0.1 + 0.6), bx = V.x + Math.cos(b) * Math.sin(sw) * line * s, by = V.y - Math.cos(sw) * line * s, bz = V.z - Math.sin(b) * Math.sin(sw) * line * s;   // the line hangs straight down and swings a little, a beat behind the rod
    str.position.set((V.x + bx) / 2, (V.y + by) / 2, (V.z + bz) / 2); str.rotation.set(0, b, sw, 'YXZ'); str.scale.set(1, line * s, 1); bob.position.set(bx, by, bz); bob.rotation.set(0, b, sw, 'YXZ'); bob.scale.setScalar(s); return this; } };
}

// ---- gold light in the polished floor: a long soft streak in front of a plinth ---------------------------------------------
/** set({ pos (ground point at its far edge), k 0..1, show }) */
export function floorSheen(K, { w = 0.62, len = 1.15, color = '#ffbe55', a = 0.5 } = {}) {
  const T = K.T, tex = canvasTex(T, 128, 256, (c) => { for (let x = 0; x < 128; x++) { const u = (x - 63.5) / 64, e = Math.max(0, 1 - u * u) ** 1.5 * (0.75 + 0.25 * hash(Math.floor(x / 9) * 3.7)), g = c.createLinearGradient(0, 0, 0, 256); for (const [p, q] of [[0, 0.95], [0.25, 0.55], [0.6, 0.2], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${e * q})`); c.fillStyle = g; c.fillRect(x, 0, 1, 256); } });
  const m = new T.Mesh(new T.PlaneGeometry(w, len).rotateX(-Math.PI / 2).translate(0, 0, len / 2), new T.MeshBasicMaterial({ map: tex, color, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })); m.renderOrder = 2; K.stage.add(m);
  return { obj: m, set({ pos, k = 1, show = true } = {}) { m.visible = show && k > 0.01; if (pos) m.position.set(pos[0], -0.8 + 0.016, pos[2]); m.material.opacity = a * clamp(k); return this; } };
}
