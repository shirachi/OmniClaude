// @reel no-innkeeper
// props-bethlehem.mjs: props of `no-innkeeper` (browser, engine3d). Use inside a perf's extras(S, W), next to props.js. Sets and marks: set-bethlehem.js. Proof: reels/_set_bethlehem_proof.
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { hangSign, trough, baby, donkey, ox, sleeper, woodChair, pop, holdAt, TROUGH } from '../../../library/assets/voxel-chibi/props-bethlehem.mjs';
//   export async function extras(S, W) { const K = kit(S, W), L = { light: W.cardLight }, sign = hangSign(K, L); return (f, ps, c) => { sign.set({ pos: BETH_DOOR.sign.pos, swing: 0 }); }; }
// Contract: name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. Pass { light: W.cardLight } so the prop takes the same light as the characters. set() is pure: call it every frame with everything.
// Sizes are chibi metres: ground y -0.8, a figure about 1.0 m. pos = base centre unless noted. ry in radians, 0 = facing the az 0 camera (+z), + turns toward screen right.
//
//   hangSign   board 0.62 x 0.42 on an iron bar; pos = middle of the bar (BETH_DOOR.sign.pos), board hangs 0.11..0.53 under it.   sign.set({ pos, swing: 0.12 * Math.sin(f / 5), flip: 0 })
//              The iron bar, stub and wall plate are part of this prop: show: false leaves a bare family house.
//              swing rad (about the bar, 0.2 is a big one); flip 0 = INN, 1 = GUEST ROOM, always turns about its long axis and ends upright. Give flip an eased 0..1 (about 14 f, overshoot to 1.06 is fine).
//   trough     0.62 x 0.3 x 0.3, long side to the lens; TROUGH.bed = where the baby lies (add the trough pos).                     tr.set({ pos: BETH_LOWER.trough, sweep: 1, glow: 1 })
//              sweep 0 = messy straw over the rim -> 1 = clean flat bed; glow 0..1 = soft warm light round it.
//   baby       drawn card 0.46 m long, turns to the lens. pos = its middle.                                                       b.set({ pos: inTrough(BETH_LOWER.trough), mode: 'lying', f, cam: c })
//              mode 'lying' (head at screen left) | 'held' (smaller, head up at screen right; flip: 1 puts the head left). In arms: b.set({ pos: holdAt(ps.mary, c), mode: 'held', f, cam: c })
//   donkey     0.78 m to the ears, nose toward +z.   ox  0.76 m to the horns, broader.                                              d.set({ pos, ry: -0.6, f, head: 18, ear: 0, snuffle: 0 })
//              head deg (nod, + = down, 0..35), turn deg (head left / right), ear 0..1 (swivel out), blink 0..1 (default automatic), breathe 0..1 (default 1), snuffle 0..1 (quick sniffing nods), look [x, y].
//   sleeper    blanket mound 1.0 m long with hair on a pillow; seed 0..3 picks colours and hair.                                   sleeper(K, { ...L, seed: 1 }).set({ pos, ry, f, head: 1 })
//              head 1 = head at screen right, -1 = left; hood false + pos = an actor lying in a sleep mark -> only the blanket, pulled over the actor.
//   woodChair  seat 0.26, back 0.58.                                                                                             ch.set({ pos, ry: 0.4 })
//   pop        puff of 8 cream blobs and 8 spark lines, about 0.9 m across, pos = its middle (chest height).                       p.set({ pos, k: (f - f0) / 12, cam: c })     k 0..1, hidden at 0 and 1
const G = -0.8, D2R = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel geometry (as props-tyre.mjs) ----------------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.88], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.88], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.1], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.6], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.8]];
/** merged boxes [x, y0, z, w, h, d, '#colour', [rx, ry, rz]?] (x z centre, y0 bottom), light baked per face; grow = metres added on every side */
function boxGeo(T, list, { grow = 0, skip = null } = {}) {
  const P = [], N = [], C = [], I = [], c = new T.Color(), q4 = new T.Quaternion(), e4 = new T.Euler(), p3 = new T.Vector3(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col, rot], bi) => { c.set(col ?? '#ffffff'); if (rot) q4.setFromEuler(e4.set(...rot)); FACES.forEach(([n, q, sh], fi) => { if (skip?.(bi, fi)) return;
    for (const [a, b, e] of q) { p3.set((a - 0.5) * (w + 2 * grow), (b - 0.5) * (h + 2 * grow), (e - 0.5) * (d + 2 * grow)); if (rot) p3.applyQuaternion(q4); P.push(x + p3.x, y + h / 2 + p3.y, z + p3.z); N.push(...n); C.push(Math.min(1, c.r * sh), Math.min(1, c.g * sh), Math.min(1, c.b * sh)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** voxel model: fn(ix, iy, iz) -> '#colour' | null over a [nx, ny, nz] grid of u metres, low corner at o */
function voxels(u, [nx, ny, nz], o, fn) {
  const at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? null : fn(x, y, z)), L = [], H = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) { const c = at(x, y, z); if (!c) continue; const h = FACES.map(([n]) => !!at(x + n[0], y + n[1], z + n[2])); if (h.every(Boolean)) continue; L.push([o[0] + (x + 0.5) * u, o[1] + y * u, o[2] + (z + 0.5) * u, u, u, u, c]); H.push(h); }
  return { L, skip: (b, f) => H[b][f] };
}
const INK = '#1c100a';
/** shared builder: part(parent, list) = lit boxes + the cast's dark outline */
function maker(K, light, outline = 0.008, tint = 1) {
  const T = K.T, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }); if (light && tint === 1) mat.color = light; else mat.color.set('#ffffff').multiplyScalar(0.8 * tint);
  const part = (par, list, { skip = null, line = true, hull = null } = {}) => { const m = new T.Mesh(boxGeo(T, list, { skip }), mat); m.castShadow = true; par.add(m); if (line && outline) par.add(new T.Mesh(boxGeo(T, hull ?? list, { grow: outline, skip }), ink)); return m; };   // hull = simpler boxes for the outline
  const vox = (par, u, n, o, fn, line) => { const v = voxels(u, n, o, fn); return part(par, v.L, { skip: v.skip, line }); };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  return { T, mat, ink, part, vox, grp };
}
const radialTex = (T, stops = [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); };
const contact = (T, par, w, d, a, color = '#1a0f08') => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: radialTex(T, [[0, 1], [0.45, 0.75], [0.75, 0.25], [1, 0]]), color, transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.y = 0.03; m.renderOrder = 2; par.add(m); return m; };
const canvasTex = (T, w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const toLens = (cam) => { const d = [0, 1, 2].map((i) => cam.pos[i] - cam.look[i]); return [-Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(d[0], d[2])]; };

// ---- the hanging sign ----------------------------------------------------------------------------------------------------
export function hangSign(K, { light = null, front = 'INN', back = ['GUEST', 'ROOM'], w = 0.62, h = 0.42, bg = '#3a2112', ink: cream = '#fff0cc' } = {}) {
  const { T, part, grp } = maker(K, light, 0.007), g = new T.Group(); K.stage.add(g); const IRON = ['#4c4650', '#433d46', '#57505a'], ax = -0.32, hx = w / 2 + 0.028;
  // bracket: bar along x, stub back to the wall, plate, curl
  part(g, [[0.02, -0.014, 0, w + 0.22, 0.028, 0.028, IRON[0]], [w / 2 + 0.115, -0.014, -0.15, 0.03, 0.028, 0.3, IRON[1]], [w / 2 + 0.115, -0.13, -0.29, 0.09, 0.26, 0.02, IRON[2]], [-w / 2 - 0.1, -0.01, 0, 0.035, 0.055, 0.035, IRON[2]]]);
  part(g, [0, 1, 2, 3, 4].map((i) => [w / 2 + 0.115, -0.04 - 0.022 * i, -0.06 - 0.045 * i, 0.022, 0.03, 0.05, IRON[i % 3]]));
  const sw = grp(g), chain = []; for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) chain.push([s * hx, -0.05 - i * 0.046, 0, i % 2 ? 0.012 : 0.03, 0.05, i % 2 ? 0.03 : 0.012, IRON[i % 3]]); chain.push([s * hx, ax - 0.022, 0, 0.034, 0.044, 0.044, IRON[2]]); } part(sw, chain);
  // board: planks on an axle at its middle height
  const bd = grp(sw, 0, ax, 0), WD = ['#7c4c28', '#8a5830', '#6e4222'], rim = []; for (const s of [-1, 1]) { rim.push([0, s > 0 ? h / 2 - 0.035 : -h / 2, 0, w, 0.035, 0.066, WD[0]], [s * (w / 2 - 0.0175), -h / 2, 0, 0.035, h, 0.066, WD[1]]); } part(bd, [[0, -h / 2 + 0.01, 0, w - 0.02, h - 0.02, 0.046, WD[2]]], { line: false }); part(bd, rim);
  const tex = (lines) => canvasTex(T, 1240, 840, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { c.fillStyle = ['#40261580', '#331c0f80'][i % 2]; c.fillRect(0, i * H / 4, W, H / 4); c.fillStyle = '#1e0f07'; c.fillRect(0, i * H / 4 - 3, W, 6); } for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(20,8,2,${0.14 + 0.2 * hash(i)})`; c.fillRect(hash(i * 3) * W, hash(i * 7) * H, 90 + 260 * hash(i * 5), 4); }
    const n = lines.length, m = n > 1 ? 0.88 : 0.84; let fs = n > 1 ? H * 0.5 : H * 0.98; const font = () => { c.font = `900 ${fs}px "Outfit", "Arial Black", Arial, sans-serif`; }; font(); const mw = Math.max(...lines.map((t) => c.measureText(t).width)); const sy = mw > W * m ? Math.min(1.55, mw / (W * m)) : 1; if (mw > W * m) { fs *= W * m / mw; font(); }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const cap = fs * 0.715 * sy, gap = fs * 0.2, tot = n * cap + (n - 1) * gap; lines.forEach((t, i) => { const y = (H - tot) / 2 + cap + i * (cap + gap); c.lineJoin = 'round'; c.strokeStyle = '#180a03'; c.lineWidth = 26; c.save(); c.translate(W / 2, y); c.scale(1, sy); c.strokeText(t, 0, 5); c.fillStyle = cream; c.fillText(t, 0, 0); c.restore(); }); });
  for (const [t, rx] of [[[].concat(front), 0], [[].concat(back), Math.PI]]) { const h2 = grp(bd), m = new T.Mesh(new T.PlaneGeometry(w - 0.066, h - 0.066), new T.MeshBasicMaterial({ map: tex(t), fog: false })); m.material.color.setRGB(0.84, 0.62, 0.33); m.position.z = 0.0245; h2.rotation.x = rx; h2.add(m); }
  return { obj: g, set(o = {}) { if (!place(g, o)) return this; const a = o.swing ?? 0, fl = o.flip ?? 0; sw.rotation.set(a, 0, a * 0.45); bd.rotation.x = -Math.PI * fl; return this; } };
}

// ---- the feeding trough --------------------------------------------------------------------------------------------------
export const TROUGH = { size: [0.62, 0.3, 0.3], bed: [0, 0.235, 0], rim: 0.25 };
/** middle of the lying baby card for a trough at pos */
export const inTrough = (pos) => [pos[0] + 0.0, pos[1] + TROUGH.bed[1] + 0.085, pos[2] + 0.01];
const STRAW = ['#f0cf74', '#e2b850', '#f8de92', '#d2a440', '#ebc662'];
export function trough(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, light, 0.008), g = new T.Group(); K.stage.add(g); const ST = ['#b3a48c', '#a5967e', '#c0b29a', '#988972'], WD = ['#8c5c34', '#9a683c', '#7c502c', '#a57244'];
  const stone = [], wood = []; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) stone.push([s * 0.2 + (j - 0.5) * 0.085, i * 0.055, 0, 0.084, 0.054, 0.22 + 0.02 * hash(i + j * 3 + s), pick(ST, hash(i * 3 + j * 5 + s))]);
  part(g, stone, { hull: [-1, 1].map((s) => [s * 0.2, 0, 0, 0.17, 0.11, 0.23]) }); for (const [z, top] of [[0.135, 0.25], [-0.135, 0.3]]) { const n = 3, hh = (top - 0.1) / n; for (let r = 0; r < n; r++) for (let i = 0, x = -0.3; i < 5; i++) { const w = [0.1, 0.16, 0.12, 0.13, 0.09][(i + r * 2) % 5]; wood.push([x + w / 2, 0.1 + r * hh, z, w - 0.002, hh - 0.003, 0.03 + 0.005 * hash(i * 3 + r * 7), WD[Math.floor(4 * hash(i * 5 + r * 3 + z * 9))]]); x += w; } } wood.push([0, 0.1, 0, 0.6, 0.02, 0.26, WD[2]]); part(g, wood, { hull: [[0, 0.1, 0.135, 0.6, 0.15, 0.032], [0, 0.1, -0.135, 0.6, 0.2, 0.032]] });
  const ends = []; for (const s of [-1, 1]) for (const [y, hh, d] of [[0.085, 0.08, 0.28], [0.165, 0.08, 0.31], [0.245, 0.065, 0.3]]) ends.push([s * 0.3, y, 0, 0.05, hh - 0.002, d, pick(ST, hash(y * 31 + s))]); part(g, ends, { hull: [-1, 1].map((s) => [s * 0.3, 0.085, 0, 0.05, 0.225, 0.3]) }); part(g, [-0.17, 0.17].map((x) => [x, 0.105, 0.153, 0.026, 0.14, 0.008, '#5a4a42']), { line: false });
  const stalk = (n, sd, fn) => { const L = []; for (let i = 0; i < n; i++) L.push(fn(i, (k) => hash(i * 3.17 + k * 7.1 + sd))); return L; };
  // clean bed: flat straw with a few neat ends over the rim; messy = three clumps sticking up and over, swept off one after another
  const bed = grp(g); part(bed, [[0, 0.12, 0, 0.55, 0.09, 0.235, STRAW[3]]], { line: false }); part(bed, stalk(170, 1, (i, h) => [(h(1) - 0.5) * 0.52, 0.2 + 0.022 * h(2), (h(3) - 0.5) * 0.22, 0.12 + 0.06 * h(4), 0.009, 0.011, pick(STRAW, h(5)), [0.1 * (h(6) - 0.5), 1.0 * (h(7) - 0.5), 0.16 * (h(8) - 0.5)]]), { line: false }); part(bed, stalk(26, 5, (i, h) => [(h(1) - 0.5) * 0.5, 0.222 + 0.012 * h(2), 0.12 + 0.02 * h(3), 0.008, 0.008, 0.07 + 0.04 * h(4), pick(STRAW, h(5)), [0.3 + 0.2 * h(6), 0.9 * (h(7) - 0.5), 0]]), { line: false });
  const mess = [-0.18, 0.02, 0.19].map((cx, k) => { const m = grp(g, cx, 0.235, 0); part(m, stalk(95, 20 + k * 9, (i, h) => { const over = h(1) < 0.42, z = over ? 0.14 + 0.05 * h(2) : (h(2) - 0.5) * 0.24; return [(h(3) - 0.5) * 0.24, over ? -0.05 + 0.05 * h(4) : 0.02 + 0.09 * h(4), z, 0.012, 0.012, 0.13 + 0.09 * h(5), pick(STRAW, h(6)), over ? [0.75 + 0.6 * h(7), 1.1 * (h(8) - 0.5), 0] : [1.6 * (h(7) - 0.5), 3.1 * h(8), 0]]; }), { line: false }); return m; });
  contact(T, g, 0.95, 0.62, 0.8); const hal = new T.Sprite(new T.SpriteMaterial({ map: radialTex(T), color: '#ffb452', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); hal.position.set(0, 0.3, -0.16); hal.scale.set(1.5, 1.1, 1); hal.renderOrder = 1; g.add(hal);
  return { obj: g, set(o = {}) { if (!place(g, o)) return this; const k = clamp(o.sweep ?? 1); bed.scale.y = lerp(0.93, 1, k); mess.forEach((m, i) => { const q = ss(0.08 + i * 0.26, 0.4 + i * 0.26, k); m.visible = q < 0.99; m.position.set(-0.18 + i * 0.185 + 0.34 * q, 0.235 - 0.3 * q * q + 0.07 * Math.sin(Math.PI * q), 0.16 * q); m.rotation.z = -0.9 * q; m.scale.setScalar(Math.max(0.01, 1 - 0.75 * ss(0.5, 1, q))); }); hal.material.opacity = 0.4 * (o.glow ?? 0.6); return this; } };
}

// ---- the newborn ---------------------------------------------------------------------------------------------------------
export function baby(K, { light = null, skin = '#fdd2aa', wrap = '#ead8b4', hair = '#4a2c1c' } = {}) {
  const T = K.T, g = new T.Group(), sp = new T.Group(); K.stage.add(g); g.add(sp);
  const tex = canvasTex(T, 640, 1000, (c) => {
    const line = (w, f) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.beginPath(); f(); c.stroke(); }, body = () => { c.moveTo(112, 470); c.bezierCurveTo(70, 640, 150, 900, 250, 950); c.bezierCurveTo(300, 975, 350, 975, 395, 948); c.bezierCurveTo(500, 890, 566, 650, 528, 470); c.closePath(); };
    c.lineJoin = 'round'; c.beginPath(); body(); c.fillStyle = wrap; c.fill(); c.save(); c.clip(); c.fillStyle = '#cdb588'; c.beginPath(); c.moveTo(420, 400); c.bezierCurveTo(500, 640, 440, 860, 330, 1000); c.lineTo(640, 1000); c.lineTo(640, 400); c.fill();
    c.fillStyle = '#f3e6c8'; c.beginPath(); c.moveTo(100, 470); c.bezierCurveTo(220, 620, 360, 640, 470, 560); c.lineTo(520, 640); c.bezierCurveTo(380, 740, 210, 700, 100, 560); c.fill(); c.restore();
    line(11, () => { c.moveTo(118, 560); c.bezierCurveTo(240, 690, 390, 700, 520, 610); }); line(9, () => { c.moveTo(134, 690); c.bezierCurveTo(250, 790, 380, 800, 494, 720); }); line(9, () => { c.moveTo(178, 810); c.bezierCurveTo(260, 876, 360, 884, 446, 822); }); line(18, body);
    // hood of the cloth, then the round face
    c.beginPath(); c.ellipse(320, 278, 262, 250, 0, 0, 7); c.fillStyle = wrap; c.fill(); line(18, () => c.ellipse(320, 278, 262, 250, 0, 0, 7)); c.save(); c.beginPath(); c.ellipse(320, 278, 252, 240, 0, 0, 7); c.clip(); c.fillStyle = '#cdb588'; c.beginPath(); c.ellipse(350, 310, 258, 250, 0, 0, 7); c.ellipse(306, 262, 244, 234, 0, 0, 7, true); c.fill('evenodd'); c.restore();
    c.beginPath(); c.ellipse(320, 306, 204, 192, 0, 0, 7); c.fillStyle = skin; c.fill(); c.save(); c.clip(); c.fillStyle = '#eab286'; c.beginPath(); c.ellipse(320, 306, 214, 202, 0, 0, 7); c.ellipse(308, 290, 206, 194, 0, 0, 7, true); c.fill('evenodd'); c.restore(); line(14, () => c.ellipse(320, 306, 204, 192, 0, 0, 7));
    // one small curl of hair at the top of the forehead
    const curl = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.beginPath(); c.moveTo(330, 124); c.bezierCurveTo(276, 150, 286, 214, 334, 208); c.bezierCurveTo(364, 202, 358, 166, 332, 174); c.stroke(); }; curl(31, INK); curl(15, hair);
    c.fillStyle = '#f08a78aa'; for (const x of [190, 450]) { c.beginPath(); c.ellipse(x, 388, 40, 27, 0, 0, 7); c.fill(); }
    for (const s of [-1, 1]) { const x = 320 + s * 88; line(17, () => { c.moveTo(x - 46, 324); c.quadraticCurveTo(x, 366, x + 46, 324); }); line(10, () => { c.moveTo(x + s * 40, 330); c.lineTo(x + s * 58, 344); }); }
    line(10, () => { c.moveTo(308, 376); c.quadraticCurveTo(320, 386, 332, 376); }); line(12, () => { c.moveTo(286, 420); c.quadraticCurveTo(320, 450, 354, 420); });
  });
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: T.DoubleSide, fog: false }); if (light) mat.color = light; else mat.color.setScalar(0.85); const m = new T.Mesh(new T.PlaneGeometry(0.32, 0.5), mat); m.renderOrder = 4; sp.add(m);
  return { obj: g, set(o = {}) { if (!place(g, { ...o, show: o.show ?? true })) return this; const held = o.mode === 'held', fl = o.flip ? -1 : 1, br = Math.sin((o.f ?? 0) * 0.09) * (o.breathe ?? 1); if (o.cam) { const [rx, ry] = toLens(o.cam); g.rotation.set(rx, ry, 0, 'YXZ'); }
    sp.rotation.z = ((held ? -48 * fl : 68) + (o.tilt ?? 0)) * D2R + 0.008 * br; m.scale.set((1 + 0.016 * br) * (held ? 0.76 : 0.92), (1 + 0.006 * br) * (held ? 0.76 : 0.92), 1); return this; } };
}
/** chest point in front of a figure for baby.set({ pos, mode: 'held' }): pose = the perf pose (pos, kneel, sit, y, size), cam = the shot camera */
export function holdAt(pose, cam, { up = 0.44, side = 0.0, toward = 0.07 } = {}) { const p = pose.pos ?? [0, G, 0], az = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), drop = 164 * (0.5 * clamp(pose.sit ?? 0) + 0.62 * clamp(pose.kneel ?? 0)) * 1.45 / 1009, s = pose.size ?? 1; return [p[0] + side * Math.cos(az) + toward * Math.sin(az), p[1] + (pose.y ?? 0) + (up - drop) * s, p[2] - side * Math.sin(az) + toward * Math.cos(az)]; }

// ---- the animals ---------------------------------------------------------------------------------------------------------
function beast(K, P, { light = null, seed = 1, outline = 0.009 } = {}) {
  const { T, part, vox, grp } = maker(K, light, outline), g = new T.Group(), root = new T.Group(); K.stage.add(g); g.add(root); const j = (x, y, z, k = 0) => hash(x * 7.3 + y * 13.7 + z * 3.1 + k + seed), edge = (x, y, z, [a, b, c]) => (x === 0 || x === a - 1) + (y === 0 || y === b - 1) + (z === 0 || z === c - 1);
  const U = P.U, BN = P.body, by = P.leg, [bw, bh, bl] = BN.map((n) => n * U), body = grp(root, 0, by, 0);
  vox(body, U, BN, [-bw / 2, 0, -bl / 2], (x, y, z) => (edge(x, y, z, BN) >= 2 ? null : P.tone(x, y, z, BN, j))); if (P.hump) vox(body, U, [5, 2, 5], [-2.5 * U, bh - 0.006, bl / 2 - 6 * U], (x, y, z) => (y && edge(x, 0, z, [5, 9, 5]) >= 1 ? null : pick(P.coat, j(x, y, z))));
  for (const s of [-1, 1]) for (const z of [-bl / 2 + 0.06, bl / 2 - 0.06]) { const x = s * (bw / 2 - 0.045); part(root, [[x, 0.05, z, 0.07, by, 0.075, P.coat[1]]]); part(root, [[x, 0, z + 0.004, 0.084, 0.055, 0.092, P.hoof]]); }
  const tail = grp(body, 0, bh - 0.04, -bl / 2); part(tail, [[0, -0.17, -0.015, 0.026, 0.18, 0.026, P.coat[0]]]); part(tail, [[0, -0.25, -0.015, 0.055, 0.1, 0.05, P.dark[0]]]);
  // neck and head: pivot at the withers; big friendly eyes on the front of a blocky head
  const HU = P.HU, HN = P.headN, [hw, hh, hd] = HN.map((n) => n * HU), neck = grp(body, 0, bh - 0.05, bl / 2 - 0.06); part(neck, [[0, -0.05, 0.03, P.neckW, 0.2, 0.14, P.coat[2 % P.coat.length]]]); const head = grp(neck, 0, 0.09, 0.07), fz = hd - 0.02; vox(head, HU, HN, [-hw / 2, -0.02, -0.02], (x, y, z) => (edge(x, y, z, HN) >= 2 ? null : P.face(x, y, z, HN, j)));
  const [mw, mh, ml] = P.muzzle, muz = grp(head, 0, -0.035, fz); part(muz, [[0, 0, ml / 2 - 0.01, mw, mh, ml, P.cream[0]], [0, mh - 0.004, ml / 2 - 0.015, mw * 0.78, 0.022, ml * 0.8, P.cream[2]]]); part(muz, [-1, 1].flatMap((s) => [[s * mw * 0.24, mh * 0.56, ml - 0.009, 0.026, 0.03, 0.003, '#5a3a34']]), { line: false }); part(muz, [[0, mh * 0.2, ml - 0.009, mw * 0.42, 0.007, 0.003, '#7a4e42'], [-mw * 0.23, mh * 0.2 + 0.006, ml - 0.009, 0.01, 0.01, 0.003, '#7a4e42'], [mw * 0.23, mh * 0.2 + 0.006, ml - 0.009, 0.01, 0.01, 0.003, '#7a4e42']], { line: false });
  const ey = P.eyeY, eyes = [-1, 1].map((s) => { const e = grp(head, s * P.eyeX, ey, fz), b = grp(e), pu = grp(b); part(b, [[0, -0.036, 0.001, 0.056, 0.072, 0.01, '#1a0f0c'], [0, -0.0395, 0.0005, 0.044, 0.079, 0.009, '#1a0f0c']], { line: false }); part(pu, [[-0.009, 0.006, 0.0068, 0.022, 0.022, 0.002, '#ffffff'], [0.012, -0.023, 0.0068, 0.011, 0.011, 0.002, '#efdcd0']], { line: false }); const lid = grp(e); part(lid, [[0, -0.012, 0.003, 0.06, 0.009, 0.008, '#1a0f0c'], [-0.028, -0.005, 0.003, 0.009, 0.012, 0.008, '#1a0f0c'], [0.028, -0.005, 0.003, 0.009, 0.012, 0.008, '#1a0f0c']], { line: false }); part(head, [[s * P.eyeX, ey + 0.05, fz + 0.002, 0.046, 0.014, 0.007, P.brow]], { line: false }); return { b, pu, lid }; });
  const ears = [-1, 1].map((s) => { const e = grp(head, s * P.ear.x * hw, P.ear.y * hh, 0.05); part(e, P.ear.boxes(s)); part(e, P.ear.inner(s), { line: false }); return e; }); P.extra?.({ part, grp, head, body, hw, hh, hd, bh, bl, U, fz });
  contact(T, g, bw * 2.1, bl * 1.55, 0.75); const blinkAt = (f) => { let t = 22 + 40 * hash(seed), i = 1; while (t <= f + 6) { const d = f - t; if (d >= -1 && d <= 7) return clamp(1.2 - Math.abs(d - 3) / 3); t += 62 + 70 * hash(seed + i * 3.7); i++; } return 0; };
  return { obj: g, set(o = {}) {
    if (!place(g, o)) return this; const { f = 0, head: nod = 0, turn = 0, ear = 0, breathe = 1, snuffle = 0, look = [0, 0], tilt = 0 } = o, w = f * 0.075 + seed * 2, sn = snuffle * Math.sin(f * 0.9); body.scale.set(1 + 0.014 * breathe * Math.sin(w), 1 + 0.01 * breathe * Math.sin(w), 1);
    const n = nod + 1.6 * breathe * Math.sin(w - 0.6) + 2.4 * sn; neck.rotation.set(n * 0.45 * D2R, turn * 0.4 * D2R, 0); head.rotation.set(n * 0.55 * D2R, turn * 0.6 * D2R, tilt * D2R, 'YXZ'); muz.position.y = -0.035 + 0.005 * sn; muz.scale.x = 1 + 0.03 * sn;
    ears.forEach((e, i) => { const s = i ? 1 : -1, tw = Math.max(0, Math.sin(f * 0.045 + i * 1.7 + seed)) ** 14; e.rotation.set(0.12 * tw, 0, -s * (P.ear.rest + 0.6 * ear + 0.35 * tw)); }); tail.rotation.set(-0.12, 0, 0.22 * Math.sin(f * 0.06 + seed));
    const bl2 = clamp(o.blink ?? blinkAt(f)); for (const e of eyes) { e.b.scale.y = Math.max(0.02, 1 - bl2); e.b.visible = bl2 < 0.85; e.lid.visible = bl2 >= 0.85; e.pu.position.set(0.009 * look[0], 0.011 * look[1], 0); } return this; } };
}
export function donkey(K, o = {}) {
  const coat = ['#a08d80', '#97846f', '#a89688', '#93816f'], dark = ['#5c4a40', '#524238', '#66544a'], cream = ['#f3e7d4', '#eadcc6', '#faf1e2'];
  return beast(K, { U: 0.03, body: [8, 7, 14], leg: 0.25, coat, dark, cream, hoof: '#43352e', neckW: 0.15, HU: 0.03, headN: [7, 7, 6], muzzle: [0.17, 0.11, 0.1], eyeX: 0.062, eyeY: 0.125, brow: '#efe0cc',
    tone: (x, y, z, N, j) => (y <= 1 ? pick(cream, j(x, y, z)) : y === N[1] - 1 && (x === 3 || x === 4) ? pick(dark, j(x, y, z)) : pick(coat, j(x, y, z))), face: (x, y, z, N, j) => (z === N[2] - 1 && y <= 1 ? pick(cream, j(x, y, z)) : pick(coat, j(x, y, z))),
    ear: { x: 0.3, y: 0.82, rest: 0.2, boxes: () => [[0, 0, 0, 0.066, 0.1, 0.045, coat[0]], [0, 0.1, 0, 0.056, 0.07, 0.04, coat[2]], [0, 0.17, 0, 0.038, 0.035, 0.034, dark[0]]], inner: () => [[0, 0.02, 0.0245, 0.034, 0.12, 0.004, '#e8b8a4']] },
    extra: ({ part, head, body, hh, hd, bh, bl }) => { part(head, [0, 1, 2].map((i) => [0.004 * (i - 1), hh - 0.03 + 0.008 * (i % 2), hd - 0.06 - i * 0.045, 0.06, 0.05, 0.042, dark[i]])); part(body, [0, 1, 2, 3].map((i) => [0, bh - 0.02 - 0.0 * i, bl / 2 - 0.09 - i * 0.05, 0.045, 0.045, 0.048, dark[i % 3]])); } }, { seed: 3, ...o });
}
export function ox(K, o = {}) {
  const coat = ['#a8653a', '#9c5c34', '#b27044', '#a36038'], dark = ['#6e3d22', '#62351d', '#7a4628'], cream = ['#f6dfc0', '#eed3b0', '#fcebd2'];
  return beast(K, { U: 0.032, body: [10, 8, 15], leg: 0.22, coat, dark, cream, hoof: '#3c2a22', neckW: 0.2, HU: 0.033, headN: [8, 7, 6], muzzle: [0.215, 0.115, 0.085], eyeX: 0.078, eyeY: 0.132, brow: '#e6b98c', hump: true,
    tone: (x, y, z, N, j) => (y <= 1 ? pick(cream, j(x, y, z)) : Math.sin(x * 0.9 + z * 0.55 + 1) + Math.sin(y * 1.1 + z * 0.4) > 1.25 ? pick(cream, j(x, y, z)) : pick(coat, j(x, y, z))), face: (x, y, z, N, j) => ((x === 3 || x === 4) && z === N[2] - 1 ? pick(cream, j(x, y, z)) : pick(coat, j(x, y, z))),
    ear: { x: 0.5, y: 0.66, rest: 0.18, boxes: (s) => [[s * 0.05, -0.02, 0, 0.1, 0.062, 0.04, coat[1]], [s * 0.108, -0.014, 0, 0.035, 0.046, 0.034, coat[0]]], inner: (s) => [[s * 0.055, -0.008, 0.0215, 0.07, 0.03, 0.004, '#e8ac94']] },
    extra: ({ part, head, hw, hh, hd }) => { for (const s of [-1, 1]) part(head, [[s * (hw / 2 - 0.035), hh - 0.035, 0.07, 0.05, 0.05, 0.05, '#efe0c0'], [s * (hw / 2 + 0.005), hh, 0.07, 0.044, 0.05, 0.044, '#f7ecd2'], [s * (hw / 2 + 0.012), hh + 0.045, 0.07, 0.03, 0.035, 0.03, '#d8c49c']]); part(head, [[-0.03, hh - 0.04, hd - 0.055, 0.06, 0.05, 0.06, dark[0]], [0.03, hh - 0.035, hd - 0.06, 0.06, 0.05, 0.06, dark[2]], [0, hh - 0.07, hd - 0.028, 0.06, 0.05, 0.02, dark[1]]]); } }, { seed: 7, ...o });
}

// ---- sleepers ------------------------------------------------------------------------------------------------------------
const BED = [[['#a8443a', '#b54e42'], '#f0dcae', '#3c2418'], [['#3f7680', '#48838c'], '#f2d48a', '#5c3a20'], [['#c8903e', '#d49c4a'], '#8a3e34', '#2a1c16'], [['#6f5c94', '#7b68a0'], '#efd9b6', '#7a6a5c']];
export function sleeper(K, { light = null, seed = 0, hood = true } = {}) {
  const { T, part, vox, grp, ink } = maker(K, light, 0.009, light ? 1 : 0.9); ink.polygonOffset = true; ink.polygonOffsetFactor = 40; ink.polygonOffsetUnits = 400; const g = new T.Group(); K.stage.add(g); const [A, B, HC] = BED[((seed % 4) + 4) % 4], fl = grp(g), m = grp(fl), n = 13, L = 0.72, x0 = -0.5, top = [], prof = (u) => 0.1 + 0.09 * Math.exp(-(((u - 0.8) / 0.2) ** 2)) + 0.055 * Math.exp(-(((u - 0.45) / 0.18) ** 2)) + 0.05 * Math.exp(-(((u - 0.05) / 0.08) ** 2)) + 0.008 * hash(seed + u * 40);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, h = prof(u), x = x0 + u * L, c = i % 4 === 1 ? B : A[i % 2], w = L / n + 0.0005; [[0, 0.45, 0.4], [0.45, 0.34, 0.34], [0.79, 0.21, 0.24]].forEach(([a, b, d], k) => top.push([x, h * a, 0.006 * Math.sin(i * 1.9 + k), w, h * b, d - 0.03 * (u < 0.12 ? 1 : 0), c])); } part(m, top); part(m, [[x0 + L - 0.005, 0.02, 0, 0.04, prof(0.95) * 0.92, 0.36, '#f3e6ca']]);
  if (hood) { part(fl, [[0.36, 0, 0, 0.27, 0.055, 0.34, '#e8d8b8'], [0.36, 0.05, 0, 0.22, 0.025, 0.28, '#f4e8ce']]); const HN = [6, 5, 6], hd = grp(fl, 0.35, 0.075, 0), tones = [HC, '#' + new T.Color(HC).multiplyScalar(1.25).getHexString(), '#' + new T.Color(HC).multiplyScalar(0.82).getHexString()]; vox(hd, 0.037, HN, [-0.111, -0.02, -0.111], (x, y, z) => { const e = (x === 0 || x === 5) + (y === 0 || y === 4) + (z === 0 || z === 5); return e >= 2 ? null : pick(tones, hash(x * 3 + y * 7 + z * 5 + seed)); }); part(hd, [[0.02, 0.145, 0.03, 0.08, 0.03, 0.07, tones[1], [0, 0.5, 0.2]], [-0.05, 0.14, -0.03, 0.07, 0.028, 0.06, tones[0], [0, -0.4, -0.2]]]); }
  contact(T, g, 1.25, 0.6, 0.6).position.y = 0.012; return { obj: g, set(o = {}) { if (!place(g, o)) return this; fl.rotation.y = (o.head ?? 1) < 0 ? Math.PI : 0; const b = (o.breathe ?? 1) * Math.sin((o.f ?? 0) * 0.07 + seed * 1.9); m.scale.set(1, 1 + 0.045 * b, 1 + 0.012 * b); return this; } };
}

// ---- the chair -----------------------------------------------------------------------------------------------------------
export function woodChair(K, { light = null } = {}) {
  const { T, part } = maker(K, light), g = new T.Group(); K.stage.add(g); const W = ['#8f5f36', '#9d6c40', '#7d512d'], P = []; for (const x of [-0.13, 0.13]) { P.push([x, 0, 0.12, 0.045, 0.23, 0.045, W[2]], [x, 0, -0.12, 0.045, 0.58, 0.045, W[0]]); P.push([x, 0.09, 0, 0.026, 0.03, 0.22, W[2]]); } part(g, P); part(g, [-1, 0, 1].map((i) => [i * 0.1, 0.228, 0.0, 0.098, 0.034, 0.3, W[(i + 1) % 3]])); part(g, [[0, 0.36, -0.12, 0.24, 0.06, 0.028, W[1]], [0, 0.48, -0.12, 0.24, 0.085, 0.03, W[0]], [0, 0.1, 0.12, 0.24, 0.03, 0.026, W[1]]]); contact(T, g, 0.55, 0.55, 0.7);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}

// ---- the puff ------------------------------------------------------------------------------------------------------------
export function pop(K, { light = null, r = 0.4, color = '#fff2d4' } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const geo = new T.SphereGeometry(1, 40, 28), pc = new T.Color(color), qc = new T.Color('#d9bd8c'), cc = new T.Color(), py = geo.attributes.position, col = []; for (let i = 0; i < py.count; i++) { cc.copy(qc).lerp(pc, ss(-0.75, -0.2, py.getY(i) * 0.9 - py.getX(i) * 0.3)); col.push(cc.r, cc.g, cc.b); } geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false, polygonOffset: true, polygonOffsetFactor: 40, polygonOffsetUnits: 400 }); mat.color.multiplyScalar(0.92);
  const B = Array.from({ length: 8 }, (_, i) => { const b = new T.Group(), a = i === 7 ? 0 : i / 7 * 6.283 + 0.3 * hash(i), f = new T.Mesh(geo, mat), k = new T.Mesh(geo, ink); k.scale.setScalar(1.09); b.add(f, k); g.add(b); return { b, a, q: i === 7 ? 0 : 1, s: i === 7 ? 0.52 : 0.36 + 0.16 * hash(i * 3) }; });
  const lines = Array.from({ length: 8 }, (_, i) => { const l = new T.Group(), a = i / 8 * 6.283 + 0.2, m = new T.Mesh(new T.BoxGeometry(0.03, 0.13, 0.012), new T.MeshBasicMaterial({ color: '#ffd876', fog: false })), o = new T.Mesh(new T.BoxGeometry(0.05, 0.15, 0.01), new T.MeshBasicMaterial({ color: INK, fog: false })); o.position.z = -0.008; l.add(m, o); l.rotation.z = -a; g.add(l); return { l, a }; });
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 0); if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 && k < 0.999 })) return this; if (o.cam) { const [rx, ry] = toLens(o.cam); g.rotation.set(rx, ry, 0, 'YXZ'); } const gr = outBack(Math.min(1, k / 0.35), 2.2), fade = 1 - ss(0.45, 1, k);
    B.forEach(({ b, a, q, s }, i) => { const d = r * q * (0.22 + 0.5 * gr + 0.42 * ss(0.4, 1, k)), z = s * r * 1.05 * gr * (i === 7 ? ss(0, 0.2, k) * (1 - ss(0.3, 0.8, k)) : fade ** 0.7); b.position.set(Math.sin(a) * d, Math.cos(a) * d * 0.92 + 0.1 * k, i === 7 ? -0.1 : 0.05 * hash(i)); b.scale.setScalar(Math.max(0.001, z)); b.visible = z > 0.004; });
    lines.forEach(({ l, a }) => { const u = ss(0.05, 0.7, k), d = r * (1.38 + 0.7 * u); l.position.set(Math.sin(a) * d, Math.cos(a) * d, 0.02); l.scale.set(1 - 0.6 * u, Math.max(0.001, Math.sin(Math.PI * clamp(k / 0.75))), 1); l.visible = k < 0.75; }); return this; } };
}
