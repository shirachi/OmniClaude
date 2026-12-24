// @reel answer-that-ended-it
// voxel-chibi "good news" props (browser, engine3d), 2026-12-22. Use inside a perf's extras(S, W), next to props.js:
//   import * as G from '../../../library/assets/voxel-chibi/props-goodnews.mjs';
//   export async function extras(S, W) { const K = kit(S, W), box = G.newsBox(K); return (f) => box.set({ pos: [0, -0.62, 0.1], k: 1, glow: 1, f }); }
// Contract: name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. set() is a pure function of what you pass: call it every frame. pos = base centre unless noted.
// Sizes are chibi metres: ground y -0.8, a lineup figure about 0.96 m. Props are unlit (like the cast cards), so their colours are the same in every mood; glow is theirs.
// Loads in node too (no browser global at top level). Proof reels/_gn_props_proof.
const G0 = -0.8;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel geometry ----------------------------------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.8], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.8], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.14], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.55], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1.0], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.74]];
/** merged boxes [x, y0, z, w, h, d, '#colour' | grey 0..1] (x z centre, y0 bottom); shaded = a little light baked per face; grow = metres added on every side */
function boxGeo(T, list, { shaded = true, grow = 0 } = {}) {
  const P = [], C = [], I = [], c = new T.Color(); let v = 0;
  for (const [x, y, z, w, h, d, col] of list) { if (typeof col === 'number') c.setRGB(col, col, col); else c.set(col ?? '#ffffff'); for (const [, q, sh] of FACES) { const k = shaded ? sh : 1;
    for (const [a, b, e] of q) { P.push(x - w / 2 - grow + a * (w + 2 * grow), y - grow + b * (h + 2 * grow), z - d / 2 - grow + e * (d + 2 * grow)); C.push(Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** the surface of a w x h x d block as small voxel cells (outer faces only matter): colours are greys (tint them with the material), a bit darker toward the bottom */
function shell(x0, y0, z0, w, h, d, u, seed = 0, lo = 0.74) {
  const nx = Math.max(1, Math.round(w / u)), ny = Math.max(1, Math.round(h / u)), nz = Math.max(1, Math.round(d / u)), L = [], cw = w / nx, ch = h / ny, cd = d / nz;
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) { if (x && x < nx - 1 && y && y < ny - 1 && z && z < nz - 1) continue;
    const grey = clamp(lerp(lo, 0.9, ny > 1 ? y / (ny - 1) : 1) * (0.94 + 0.12 * hash(x * 7.3 + y * 13.7 + z * 3.1 + seed))); L.push([x0 - w / 2 + (x + 0.5) * cw, y0 + y * ch, z0 - d / 2 + (z + 0.5) * cd, cw, ch, cd, grey]); }
  return L;
}
const flat = (T, o = {}) => new T.MeshBasicMaterial({ vertexColors: true, fog: false, ...o });
/** the cast's dark outline: an inverted hull, pushed `push` metres away in depth only so nearer parts hide inner edges */
const ink = (T, push = 0.02) => { const m = new T.MeshBasicMaterial({ color: '#1c100a', side: T.BackSide, fog: false }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n vec4 farP = projectionMatrix * vec4(mvPosition.xyz * (1.0 + ${push.toFixed(4)} / length(mvPosition.xyz)), 1.0); gl_Position.z = farP.z / farP.w * gl_Position.w;`); }; m.customProgramCacheKey = () => 'gn-ink' + push; return m; };
const canvasTex = (T, w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const radial = (T, stops) => canvasTex(T, 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of stops) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const SOFT = [[0, 1], [0.25, 0.7], [0.55, 0.26], [0.8, 0.07], [1, 0]];
/** a ray: thin at the source (bottom), wider and fading toward the tip */
const rayTex = (T) => canvasTex(T, 64, 256, (c) => { for (let y = 0; y < 256; y++) { const u = 1 - y / 255, half = 4 + 26 * u, a = Math.pow(1 - u, 1.3) * Math.min(1, u * 12), g = c.createLinearGradient(32 - half, 0, 32 + half, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(32 - half, y, 2 * half, 1); } });
const additive = (T, par, map, color, order = 6) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); s.renderOrder = order; par.add(s); return s; };

/** a glow sprite over a floor: where the floor is nearer than the sprite, its depth is put just above the floor, so no hard line where they cross (the box and the cards still hide it) */
function overGround(m, under) { m.onBeforeCompile = (s) => { s.uniforms.uUnder = under;
  s.vertexShader = 'varying vec3 vView; varying vec3 vMid;\n' + s.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition; vView = mvPosition.xyz; vMid = mvPosition.xyz - vec3(rotatedPosition, 0.0);');
  s.fragmentShader = 'uniform float uUnder; uniform mat4 projectionMatrix; varying vec3 vView; varying vec3 vMid;\n' + s.fragmentShader.replace('void main() {', 'void main() { vec3 gN = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float along = dot(vView, gN), tG = along < 0.0 ? dot(vMid - gN * uUnder, gN) / along : 1.0; vec4 nearP = projectionMatrix * vec4(vView * clamp(tG * 0.996, 0.05, 1.0), 1.0); gl_FragDepth = 0.5 * nearP.z / nearP.w + 0.5;'); };
  m.customProgramCacheKey = () => 'gn-over2'; }

// ---- the gift box ------------------------------------------------------------------------------------------------------
/** box size at k 1: width, depth, body height, lid height (the bow adds about 0.09) */
export const BOX = { w: 0.34, d: 0.3, h: 0.24, lid: 0.075, top: 0.4 };
const GOLD = { on: ['#e3900c', '#b3142f'], hot: ['#f6a814', '#c61a38'], mid: ['#8e5c24', '#671f34'], dim: ['#515c78', '#272d4a'], halo: '#ff9d12' };
/** unlit whites stay under the night bloom threshold (0.6, linear) at this level */
const TONE = 0.5;
function giftBox(K, par, { pal = GOLD, u = 0.034, light = true, rays = true, haloK = 1, seed = 1 } = {}) {
  const T = K.T, g = new T.Group(), { w: W, d: D, h: H, lid: LH } = BOX; par.add(g);
  const paper = flat(T), ribbon = flat(T), inks = { body: ink(T, 0.02), trim: ink(T, 0.002) }, hulls = [];
  const part = (to, list, mat, line = 'body', shaded = true) => { to.add(new T.Mesh(boxGeo(T, list, { shaded }), mat)); if (!line) return;
    const base = line === 'body' ? 0.008 : 0.0042; [1, 1.45, 2.3].forEach((m, lv) => { const h = new T.Mesh(boxGeo(T, list, { grow: base * m }), inks[line]); h.userData.lv = lv; to.add(h); hulls.push(h); }); };
  const R = 0.072, P = 0.006, body = new T.Group(), lid = new T.Group(); g.add(body, lid);
  part(body, shell(0, 0, 0, W, H, D, u, seed), paper);
  part(body, [[0, 0.001, D / 2 + P / 2, R, H - 0.002, P, 0.95], [0, 0.001, -D / 2 - P / 2, R, H - 0.002, P, 0.9], [W / 2 + P / 2, 0.001, 0, P, H - 0.002, R, 0.95], [-W / 2 - P / 2, 0.001, 0, P, H - 0.002, R, 0.95]], ribbon, 'trim');
  // the inside, seen when the lid lifts: a sheet of light
  const inside = new T.MeshBasicMaterial({ color: '#ffe7a0', fog: false }), glowTop = new T.Mesh(new T.PlaneGeometry(W - 0.03, D - 0.03).rotateX(-Math.PI / 2), inside); glowTop.position.y = H + 0.002; body.add(glowTop);
  // lid: hinged at its back edge
  const LW = W + 0.026, LD = D + 0.026, hinge = new T.Group(), top = new T.Group(); hinge.position.set(0, H, -LD / 2); top.position.set(0, 0, LD / 2); lid.add(hinge); hinge.add(top);
  part(top, shell(0, 0, 0, LW, LH, LD, u, seed + 9, 0.96), paper);
  part(top, [[0, LH - 0.001, 0, R, P, LD + 2 * P, 0.97], [0, LH - 0.001, 0, LW + 2 * P, P - 0.0008, R, 0.97]], ribbon, null);
  part(top, [[0, 0, LD / 2 + P / 2, R, LH, P, 0.97], [0, 0, -LD / 2 - P / 2, R, LH, P, 0.9], [LW / 2 + P / 2, 0, 0, P, LH, R, 0.95], [-LW / 2 - P / 2, 0, 0, P, LH, R, 0.95]], ribbon, 'trim');
  // bow: two loops (hollow voxel rings), a knot and two tails over the front
  const bow = new T.Group(); bow.position.set(0, LH + P, 0.02); top.add(bow);
  const loops = [-1, 1].map((s) => { const l = new T.Group(); l.position.set(s * 0.02, 0.022, 0); bow.add(l); part(l, [[s * 0.055, -0.014, 0, 0.11, 0.024, 0.056, 0.86], [s * 0.066, 0.052, 0, 0.096, 0.026, 0.056, 1], [s * 0.114, -0.002, 0, 0.026, 0.066, 0.056, 0.92], [s * 0.022, 0.006, 0, 0.026, 0.05, 0.05, 0.8]], ribbon, 'trim'); return { s, l }; });
  part(bow, [[0, 0, 0.002, 0.052, 0.052, 0.064, 1]], ribbon, 'trim');
  const tails = [-1, 1].map((s) => { const t = new T.Group(); t.position.set(s * 0.018, 0.016, LD / 2 - 0.02 + 2 * P); bow.add(t); part(t, [[0, -0.09, 0.012, 0.038, 0.066, 0.012, 0.92], [s * 0.01, -0.12, 0.012, 0.038, 0.034, 0.012, 0.86]], ribbon, 'trim'); part(t, [[0, -0.03, -0.001, 0.036, 0.038, 0.022, 1]], ribbon, 'trim'); return { s, t }; });
  // light: floor pool, two halos, soft rays, beams out of the open box, twinkles
  const soft = radial(T, SOFT), rtex = rays ? rayTex(T) : null, cy = (H + LH) / 2;
  const pool = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: soft, color: pal.halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); pool.position.y = 0.006; pool.renderOrder = 4; g.add(pool);
  const shade = new T.Mesh(new T.PlaneGeometry(W * 1.55, D * 1.55).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: soft, color: '#10080c', transparent: true, depthWrite: false, opacity: 0.6, fog: false })); shade.position.y = 0.003; shade.renderOrder = 3; g.add(shade);
  const cy0 = (H + LH) / 2, under = { value: 0.27 }, halo = additive(T, g, soft, pal.halo), core = additive(T, g, soft, '#ffc24a'); halo.position.y = cy; core.position.y = cy;
  const RAY = rays ? Array.from({ length: 12 }, (_, i) => { const s = additive(T, g, rtex, '#ffb22e', 5); s.center.set(0.5, 0); s.position.y = cy; return s; }) : [];
  const BEAM = rays ? Array.from({ length: 7 }, (_, i) => { const s = additive(T, g, rtex, i % 2 ? '#ffc94f' : '#ffae2a', 7); s.center.set(0.5, 0); s.position.set((i - 3) * 0.03, H - 0.015, 0.02); return s; }) : [];
  const star = rays ? canvasTex(T, 64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 31, a = i * Math.PI / 4; c[i ? 'lineTo' : 'moveTo'](32 + r * Math.sin(a), 32 - r * Math.cos(a)); } c.fill(); }) : null;
  const TW = rays ? [[-0.27, 0.32], [0.26, 0.39], [-0.22, 0.04], [0.29, 0.12], [0.1, 0.49]].map(([x, y]) => { const s = additive(T, g, star, '#ffe39a', 8); s.position.set(x, y, 0.06); return s; }) : [];
  let lamp = null; if (light) { lamp = new T.PointLight('#ffb640', 0, 2.4, 2); lamp.position.set(0, 0.3, 0.26); g.add(lamp); }
  for (const s of [halo, core, ...RAY]) { overGround(s.material, under); s.onBeforeRender = () => { under.value = cy0 * g.getWorldScale(ws).y; }; }   // read at draw time: the set places (and scales) the stage after the props are set
  const cA = new T.Color(), cB = new T.Color(), ws = new T.Vector3();
  return { obj: g, set({ k = 1, glow = 1, open = 0, droop = 0, f = 0 } = {}) {
    const q = clamp(k, 0, 1.3), gl = clamp(glow, 0, 1.6), warm = Math.pow(clamp((gl - 0.08) / 0.85), 0.65), hot = clamp((gl - 1) / 0.6), lit = clamp((gl - 0.12) / 0.88), op = clamp(open), dr = clamp(droop);
    g.scale.setScalar(Math.max(0.001, q)); g.visible = q > 0.01; if (!g.visible) return this;
    const lv = q >= 0.7 ? 0 : q >= 0.4 ? 1 : 2; for (const h of hulls) h.visible = h.userData.lv === lv;
    const low = clamp((gl - 0.08) / 0.17), high = clamp((gl - 0.25) / 0.65);
    for (const [m, i] of [[paper, 0], [ribbon, 1]]) { m.color.set(pal.dim[i]); if (pal.mid) m.color.lerp(cA.set(pal.mid[i]), low).lerp(cA.set(pal.on[i]), high); else m.color.lerp(cA.set(pal.on[i]), warm); m.color.lerp(cB.set(pal.hot[i]), hot); }
    inside.color.set('#343a52').lerp(cA.set('#ffd774'), Math.max(warm, op)); glowTop.visible = op > 0.02;
    hinge.rotation.x = -1.75 * op; hinge.position.y = H + 0.03 * Math.sin(Math.PI * clamp(op * 1.4));
    for (const { s, l } of loops) { l.rotation.z = s * lerp(0.3, -0.62, dr); l.scale.set(1, lerp(1, 0.62, dr), 1); }
    for (const { s, t } of tails) { t.rotation.z = s * lerp(0.5, 0.1, dr); t.scale.y = lerp(1, 1.4, dr); }
    const pu = 1 + 0.05 * Math.sin(f * 0.14) + 0.02 * Math.sin(f * 0.43), hk = haloK * (0.9 + 0.25 * hot) * pu;
    halo.scale.setScalar(1.25 * hk); halo.material.opacity = 0.34 * lit + 0.14 * hot; core.scale.setScalar(0.72 * hk); core.material.opacity = 0.3 * lit + 0.1 * hot;
    pool.scale.setScalar(1.2 * hk); pool.material.opacity = 0.4 * lit + 0.12 * hot; shade.material.opacity = 0.65 * (1 - 0.6 * lit);
    RAY.forEach((s, i) => { const a = i * Math.PI / 6 + f * 0.006 + 0.15 * hash(i), len = (i % 2 ? 0.52 : 0.72) * (0.92 + 0.12 * Math.sin(f * 0.11 + i * 2.1)) * (1 + 0.25 * hot); s.material.rotation = a; s.scale.set(0.11, len * haloK, 1); s.material.opacity = (0.36 + 0.14 * hot) * clamp((gl - 0.35) / 0.65); });
    BEAM.forEach((s, i) => { s.visible = op > 0.03; s.material.rotation = -(i - 3) * 0.27 + 0.04 * Math.sin(f * 0.09 + i); s.scale.set(0.16, (0.95 - 0.07 * Math.abs(i - 3)) * op * (0.9 + 0.1 * Math.sin(f * 0.2 + i * 1.7)), 1); s.material.opacity = 0.5 * op * clamp(0.35 + gl * 0.5); });
    TW.forEach((s, i) => { const t = Math.pow(Math.max(0, Math.sin(f * 0.13 + i * 2.3)), 3); s.scale.setScalar(0.028 + 0.05 * t); s.material.opacity = clamp((gl - 0.6) / 0.4) * (0.35 + 0.65 * t) * (q > 0.4 ? 1 : 0); });
    if (lamp) { lamp.intensity = (0.55 * lit + 0.5 * hot + 0.8 * op) * q * q; lamp.distance = 1.2 + 1.6 * q; }
    return this;
  } };
}
/** The good-news box. set({ pos (base centre), k 0..1.3 (1 = 0.34 m wide, 0.4 tall with the bow; 0.22 = ring box), glow 0..1.6 (0.08 dim grey-blue, 1 rich gold with halo and rays, 1.6 lights up),
 *  open 0..1 (lid tips back, beams), droop 0..1 (bow sags), f (pulse, twinkles), s, ry, rz, show }). .centre() = its middle in stage metres after the last set.
 *  options: light (false = no point light: use for extra boxes), rays (false = halo only). */
export function newsBox(K, o = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const b = giftBox(K, g, o); let k = 1;
  return { obj: g, centre() { return [g.position.x, g.position.y + BOX.h * 0.6 * k * g.scale.y, g.position.z]; },
    set(p = {}) { if (!place(g, p)) return this; k = p.k ?? 1; b.set(p); return this; } };
}

// ---- the shelf of dim boxes --------------------------------------------------------------------------------------------
/** default places: treatment's wall shelf (x -1.45..-0.35, board tops 0.95 / 1.3 / 1.65 above ground), 5 a board, back wall z -2 */
export const SHELF_PTS = [0.95, 1.3, 1.65].flatMap((y, r) => Array.from({ length: 5 }, (_, i) => [-1.34 + i * 0.22 + (r === 1 ? 0.012 : -0.008), G0 + y, -1.84]));
const SOFT_PALS = [['#e8c57c', '#a8485c'], ['#eda487', '#7c4a78'], ['#a8d3b8', '#4a6f8c'], ['#c3b2e4', '#64508e'], ['#eeb1bd', '#8a3c5c'], ['#a9c6ea', '#3f5c96'], ['#e6d59a', '#5a7a4a']];
const DIM_PALS = [['#525c78', '#2a304c'], ['#46557a', '#323c64'], ['#5a5f76', '#31354c'], ['#41506a', '#253050'], ['#55546f', '#35314e']];
/** Up to 15 small gift boxes. options: points [[x, y, z]] base centres (default SHELF_PTS), seed. set({ n (how many stand there, fractions pop the next one in), wake 0..1 (they light up one by one, in a mixed order), f, pos (offset), s, ry, show }).
 *  Awake boxes are softer and paler than the gold one (the treatment's rule). */
export function boxShelf(K, { points = SHELF_PTS, seed = 3 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const pts = points.slice(0, 15), N = pts.length;
  const order = pts.map((_, i) => i).sort((a, b) => hash(a * 5.7 + seed) - hash(b * 5.7 + seed)), rank = []; order.forEach((i, r) => { rank[i] = r; });
  const boxes = pts.map((p, i) => { const h = new T.Group(); h.position.set(...p); h.rotation.y = (hash(i * 9.1 + seed) - 0.5) * 0.55; g.add(h); const soft = SOFT_PALS[(i * 3 + seed) % SOFT_PALS.length];
    const b = giftBox(K, h, { pal: { on: soft, hot: soft, dim: DIM_PALS[(i * 2 + seed) % DIM_PALS.length], halo: soft[0] }, u: 0.068, light: false, rays: false, haloK: 0.62, seed: i + seed });
    return { h, b, k: 0.34 + 0.14 * hash(i * 2.9 + seed), sy: 0.85 + 0.4 * hash(i * 4.3 + seed), dr: 0.25 + 0.5 * hash(i * 6.1) }; });
  return { obj: g, set({ n = N, wake = 0, f = 0, ...p } = {}) {
    if (!place(g, { pos: [0, 0, 0], ...p })) return this;
    boxes.forEach((q, i) => { const on = clamp(n - i), w = clamp(clamp(wake) * (N + 1.5) - rank[i] - 0.25, 0, 1.5) / 1.5, pop = on >= 1 ? 1 : outBack(on, 2), bump = 1 + 0.16 * Math.sin(Math.PI * w);
      q.h.visible = on > 0.02; q.h.scale.set(bump, q.sy * bump, bump); q.b.set({ k: q.k * pop, glow: lerp(0.08, 0.82, w), droop: q.dr * (1 - w), f: f + i * 17 }); });
    return this;
  } };
}

// ---- the TV wall -------------------------------------------------------------------------------------------------------
/** one big TV: outer w x h x d, bezel, floor of the first cubby above the ground */
export const TV = { w: 0.95, h: 0.74, d: 0.26, bez: 0.045, gap: 0.05, foot: 0.12, actorSize: 0.6, boxK: 0.38 };
/** cubby centres (x) and floors (y) of TVs 0..3: top left, top right, bottom left, bottom right */
export const TV_CELLS = [1, 0].flatMap((row) => [-1, 1].map((sx) => [sx * (TV.w + TV.gap) / 2, TV.foot + row * (TV.h + TV.gap) + TV.bez, 0]));
/** places relative to the wall's pos (floor centre) at s 1, ry 0: two actors (poses pos + size TV.actorSize) and the held-out box (newsBox pos, k TV.boxK) */
export const TV_MARKS = TV_CELLS.map(([x, y]) => ({ a: [x - 0.235, y, 0], b: [x + 0.235, y, 0], box: [x, y + 0.085, 0.1] }));
/** Four big voxel TVs (2 x 2, 1.95 x 1.62 m) as open-front cubbies, small screens round the rim (2.45 m wide with them), REC lamp on top.
 *  set({ pos (floor centre), s, ry, show, on: 0..1 or [4] (screen light), warm: 0..1 or [4] (1 amber, 0 cold blue), rec 0..1 (REC plate, the dot blinks with f), small 0..1 (rim screens, default = mean of on), f }).
 *  options: rim (false = no small screens). .marks(i) = TV_MARKS[i] moved by the wall's pos / s / ry. */
export function tvWall(K, { rim = true } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const frame = flat(T), outline = ink(T, 0.02);
  const solid = (list, hull = 0.009, par = g) => { par.add(new T.Mesh(boxGeo(T, list), frame)); if (hull) par.add(new T.Mesh(boxGeo(T, list, { grow: hull }), outline)); };
  const grad = (a, b) => canvasTex(T, 64, 64, (c) => { const r = c.createRadialGradient(32, 34, 2, 32, 34, 44); r.addColorStop(0, a); r.addColorStop(1, b); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  const warmT = grad('#e79a58', '#6e3428'), coldT = grad('#6a90cc', '#1e2c54'), W = TV.w, H = TV.h, D = TV.d, B = TV.bez;
  const screens = TV_CELLS.map(([x, fy]) => { const y0 = fy - B, L = [], grey = ['#3a3f52', '#333849', '#41475b'];
    for (let i = 0; i < 19; i++) { const cx = x - W / 2 + (i + 0.5) * W / 19; L.push([cx, y0, 0, W / 19, B, D, grey[i % 3]], [cx, y0 + H - B, 0, W / 19, B, D, grey[(i + 1) % 3]]); }
    for (let j = 0; j < 13; j++) { const yy = y0 + B + j * (H - 2 * B) / 13; L.push([x - W / 2 + B / 2, yy, 0, B, (H - 2 * B) / 13, D, grey[j % 3]], [x + W / 2 - B / 2, yy, 0, B, (H - 2 * B) / 13, D, grey[(j + 2) % 3]]); }
    solid(L); solid([[x, y0 + 0.012, D / 2 + 0.002, 0.02, 0.018, 0.006, '#e8e4d8']], 0);
    const back = new T.Mesh(new T.PlaneGeometry(W - 2 * B, H - 2 * B), new T.MeshBasicMaterial({ color: '#141822', fog: false })); back.position.set(x, fy + (H - 2 * B) / 2, -D / 2 + 0.012); g.add(back);
    const hot = [warmT, coldT].map((map, i) => { const m = new T.Mesh(back.geometry, new T.MeshBasicMaterial({ map, transparent: true, opacity: 0, fog: false, depthWrite: false })); m.position.copy(back.position); m.position.z += 0.002 + i * 0.001; g.add(m); return m; });
    const floor = new T.Mesh(new T.PlaneGeometry(W - 2 * B, D - 0.02).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#222634', fog: false })); floor.position.set(x, fy + 0.002, 0); g.add(floor);
    return { hot, floor }; });
  solid([-1, -0.35, 0.35, 1].map((x) => [x * 0.82, 0, 0, 0.12, TV.foot, D * 0.8, '#2a2d3a']).concat([[0, 0, 0, 2.05, 0.035, D * 0.9, '#2f3342']]));
  // small screens: little scenes of the same thing (two heads and a box), on a dark case
  const mini = (a, b, box, flip) => canvasTex(T, 96, 72, (c) => { c.fillStyle = a; c.fillRect(0, 0, 96, 72); c.fillStyle = b; c.fillRect(0, 52, 96, 20); for (const [x, hair, coat] of [[24, '#4a2c1c', '#3a5a8a'], [72, '#1c1418', '#8a3a5a']]) { c.fillStyle = coat; c.fillRect(x - 11, 44, 22, 28); c.fillStyle = hair; c.fillRect(x - 15, 16, 30, 30); c.fillStyle = '#e8b48c'; c.fillRect(x - 11, 26, 22, 18); c.fillStyle = '#241510'; c.fillRect(x - 6, 32, 4, 5); c.fillRect(x + 3, 32, 4, 5); }
    const bx = flip ? 37 : 39; c.fillStyle = box; c.fillRect(bx, 46, 18, 16); c.fillStyle = '#a8233a'; c.fillRect(bx + 7, 42, 4, 20); });
  const minis = [mini('#c98a5a', '#8a5236', '#f5b325', 0), mini('#5c7fb4', '#33456e', '#8a95ae', 1), mini('#a0769a', '#5e4266', '#f5b325', 1), mini('#6c9a8a', '#3a5e56', '#e0c070', 0)];
  const small = [];
  if (rim) { const SW = 0.21, SH = 0.19, spots = [], x1 = W + TV.gap / 2 + SW / 2 + 0.015, y1 = TV.foot + 2 * H + TV.gap + 0.02;
    for (let j = 0; j < 7; j++) for (const s of [-1, 1]) spots.push([s * x1, TV.foot + j * (y1 - TV.foot) / 7.05]);
    for (let i = 0; i < 9; i++) spots.push([(i - 4) * (SW + 0.04), y1]);
    spots.forEach(([x, y], i) => { solid([[x, y, -0.02, SW, SH, 0.09, i % 3 ? '#333849' : '#3f4558']], 0.007); const m = new T.Mesh(new T.PlaneGeometry(SW - 0.035, SH - 0.035), new T.MeshBasicMaterial({ map: minis[Math.floor(hash(i * 3.7) * 4)], color: '#222430', fog: false })); m.position.set(x, y + SH / 2, 0.027); g.add(m); small.push(m); }); }
  // REC plate
  const rec = new T.Group(); rec.position.set(0, TV.foot + 2 * H + TV.gap + (rim ? 0.22 : 0.02), 0.04); g.add(rec); solid([[0, 0, -0.02, 0.36, 0.14, 0.06, '#14131a']], 0.008, rec);
  const word = new T.Mesh(new T.PlaneGeometry(0.22, 0.11), new T.MeshBasicMaterial({ map: canvasTex(T, 256, 128, (c) => { c.fillStyle = '#14131a'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#fff6e6'; c.font = 'bold 96px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REC', 128, 70); }), fog: false })); word.position.set(0.05, 0.07, 0.012); rec.add(word);
  const dot = new T.Mesh(new T.CircleGeometry(0.032, 16), new T.MeshBasicMaterial({ color: '#ff2a2a', fog: false })); dot.position.set(-0.112, 0.07, 0.013); rec.add(dot);
  const dotHalo = additive(T, rec, radial(T, SOFT), '#ff3a2a'); dotHalo.position.set(-0.112, 0.07, 0.03);
  const at = (v, i) => clamp(Array.isArray(v) ? v[i] ?? 0 : v);
  return { obj: g, marks(i) { g.updateMatrix(); const m = TV_MARKS[i], to = (p) => new T.Vector3(...p).applyMatrix4(g.matrix).toArray(); return { a: to(m.a), b: to(m.b), box: to(m.box), size: TV.actorSize * g.scale.y, boxK: TV.boxK * g.scale.y }; },
    set(o = {}) {
      if (!place(g, o)) return this; const { on = 1, warm = 1, rec: r = 1, f = 0 } = o;
      screens.forEach((s, i) => { const k = at(on, i), w = at(warm, i); s.hot[0].material.opacity = k * w; s.hot[1].material.opacity = k * (1 - w); s.floor.material.color.set('#222634').lerp(new T.Color(w > 0.5 ? '#8a5a40' : '#3c5078'), k); });
      const mean = o.small ?? (at(on, 0) + at(on, 1) + at(on, 2) + at(on, 3)) / 4; small.forEach((m, i) => m.material.color.setScalar(0.03 + 0.55 * mean * (0.85 + 0.15 * Math.sin(f * 0.07 + i * 2.6))));
      rec.visible = r > 0.01; const blink = (f % 30) < 20 ? 1 : 0.25; dot.material.color.set('#3a1414').lerp(new T.Color('#ff2a2a'), blink * r); dotHalo.scale.setScalar(0.17); dotHalo.material.opacity = 0.55 * blink * r;
      return this;
    } };
}

// ---- flat boards with text ----------------------------------------------------------------------------------------------
/** a thick board with a painted front and the dark outline; origin = centre of the board */
function board(K, par, w, h, draw, { px = 1400, edge = '#d8cbb0', t = 0.022 } = {}) {
  const T = K.T, list = [[0, -h / 2, -t / 2, w, h, t, edge]]; par.add(new T.Mesh(boxGeo(T, list), flat(T, { color: new T.Color().setScalar(TONE) }))); par.add(new T.Mesh(boxGeo(T, list, { grow: 0.01 }), ink(T, 0.02)));
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTex(T, px, Math.round(px * h / w), draw), color: new T.Color().setScalar(TONE), fog: false })); m.position.z = 0.0015; par.add(m); return m;
}
const fitText = (c, text, x, y, size, maxW, color, font = 'Arial', weight = 'bold') => { c.font = `${weight} ${size}px ${font}`; const w = c.measureText(text).width; if (w > maxW) c.font = `${weight} ${Math.floor(size * maxW / w)}px ${font}`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); };
const faceCam = (g, cam) => { if (cam) g.rotation.y = Math.atan2(cam.pos[0] - g.position.x, cam.pos[2] - g.position.z); };
/** The letter, plate-sized (0.52 x 0.37): YOU GOT THE JOB! set({ pos (centre), s, ry, rz, show, pop 0..1 (default 1), cam (turns it to the lens) }). */
export function letter(K, { w = 0.52, h = 0.37 } = {}) {
  const T = K.T, g = new T.Group(), in_ = new T.Group(); K.stage.add(g); g.add(in_);
  board(K, in_, w, h, (c, W, H) => { c.fillStyle = '#fff6dc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a25a'; c.lineWidth = 22; c.strokeRect(34, 34, W - 68, H - 68);
    c.fillStyle = 'rgba(160,130,80,.25)'; c.fillRect(0, H * 0.355, W, 7); c.fillRect(0, H * 0.69, W, 7);
    fitText(c, 'YOU GOT', W / 2, H * 0.3, 300, W * 0.86, '#1c2447', 'Arial Black, Arial'); fitText(c, 'THE JOB!', W / 2, H * 0.68, 320, W * 0.86, '#1c2447', 'Arial Black, Arial'); });
  return { obj: g, set(o = {}) { if (!place(g, o)) return this; faceCam(g, o.cam); const p = clamp(o.pop ?? 1); in_.visible = p > 0.02; in_.scale.setScalar(Math.max(0.01, p >= 1 ? 1 : outBack(p, 2))); return this; } };
}
/** Yellow warning triangle with a ! and a solid dark plate WARNING SIGN under it (0.52 wide, 0.5 tall). set({ pos (centre of the whole), s, show, pop 0..1, f (slow throb), cam }). */
export function warnSign(K) {
  const T = K.T, g = new T.Group(), in_ = new T.Group(); K.stage.add(g); g.add(in_);
  const tri = new T.Group(); tri.position.y = 0.07; in_.add(tri);
  const rows = (n, w, y0, h, z, d, col) => Array.from({ length: n }, (_, i) => [0, y0 + i * h, z, w * (1 - (i + 0.35) / (n + 0.6)), h, d, typeof col === 'function' ? col(i) : col]);
  const back = rows(18, 0.46, -0.18, 0.02, -0.012, 0.03, '#2a1c12'); tri.add(new T.Mesh(boxGeo(T, back), flat(T))); tri.add(new T.Mesh(boxGeo(T, back, { grow: 0.011 }), ink(T, 0.02)));
  tri.add(new T.Mesh(boxGeo(T, rows(14, 0.355, -0.153, 0.0198, 0.006, 0.012, (i) => (i % 2 ? '#ffd21f' : '#fbca14')), { shaded: false }), flat(T)));
  tri.add(new T.Mesh(boxGeo(T, [[0, -0.077, 0.018, 0.034, 0.105, 0.012, '#201408'], [0, -0.128, 0.018, 0.036, 0.034, 0.012, '#201408']], { shaded: false }), flat(T)));
  const plate = new T.Group(); plate.position.set(0, -0.19, 0.02); in_.add(plate);
  board(K, plate, 0.52, 0.12, (c, W, H) => { c.fillStyle = '#191421'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffd21f'; c.lineWidth = 16; c.strokeRect(14, 14, W - 28, H - 28); fitText(c, 'WARNING SIGN', W / 2, H / 2 + 8, 220, W * 0.88, '#ffd21f', 'Arial Black, Arial'); }, { edge: '#191421' });
  return { obj: g, set(o = {}) { if (!place(g, o)) return this; faceCam(g, o.cam); const p = clamp(o.pop ?? 1); in_.visible = p > 0.02; in_.scale.setScalar(Math.max(0.01, (p >= 1 ? 1 : outBack(p, 2.4)) * (1 + 0.025 * Math.sin((o.f ?? 0) * 0.3)))); return this; } };
}
/** Solid cream verse plate (0.78 x 0.42): "REJOICE WITH THOSE WHO REJOICE" / ROMANS 12:15. set({ pos (centre), s, rx, ry, show, pop 0..1, cam (turns to the lens) }). options: w, h. */
export function versePlate(K, { w = 0.78, h = 0.42 } = {}) {
  const T = K.T, g = new T.Group(), in_ = new T.Group(); K.stage.add(g); g.add(in_);
  board(K, in_, w, h, (c, W, H) => { c.fillStyle = '#fbf2d8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a5a2a'; c.lineWidth = 20; c.strokeRect(28, 28, W - 56, H - 56);
    fitText(c, '"REJOICE WITH', W / 2, H * 0.24, 150, W * 0.9, '#2a1a10', 'Georgia'); fitText(c, 'THOSE WHO REJOICE"', W / 2, H * 0.51, 150, W * 0.9, '#2a1a10', 'Georgia');
    c.fillStyle = '#8a5a2a'; c.fillRect(W * 0.32, H * 0.66, W * 0.36, 8); fitText(c, 'ROMANS 12:15', W / 2, H * 0.805, 108, W * 0.8, '#8e1f33', 'Georgia'); }, { edge: '#c9a25a' });
  return { obj: g, set(o = {}) { if (!place(g, o)) return this; faceCam(g, o.cam); const p = clamp(o.pop ?? 1); in_.visible = p > 0.02; in_.scale.setScalar(Math.max(0.01, p >= 1 ? 1 : outBack(p, 1.6))); return this; } };
}

// ---- table things -------------------------------------------------------------------------------------------------------
/** Her phone lying on the table (0.1 x 0.19). set({ pos (on the table top), ry, s, show, flip 0..1 (turns over about x: 0 screen up, 1 face down, it lifts on the way), light 0..1 (screen), f }). */
export function tablePhone(K) {
  const T = K.T, g = new T.Group(), ph = new T.Group(); K.stage.add(g); g.add(ph); const W = 0.104, L = 0.19, H = 0.02;
  const body = [[0, -H / 2, 0, W, H, L - 0.024, '#32405e'], [0, -H / 2, 0, W - 0.024, H - 0.0006, L, '#32405e']]; ph.add(new T.Mesh(boxGeo(T, body), flat(T))); ph.add(new T.Mesh(boxGeo(T, body, { grow: 0.006 }), ink(T, 0.02)));
  ph.add(new T.Mesh(boxGeo(T, [[-0.022, -H / 2 - 0.004, -0.058, 0.038, 0.004, 0.044, '#1a2036'], [-0.022, -H / 2 - 0.006, -0.069, 0.018, 0.002, 0.018, '#8aa8d0'], [-0.022, -H / 2 - 0.006, -0.048, 0.018, 0.002, 0.018, '#8aa8d0'], [0, -H / 2 - 0.003, 0.02, 0.03, 0.002, 0.03, '#c8d0e0']]), flat(T)));
  const tex = canvasTex(T, 256, 480, (c) => { c.fillStyle = '#dceaff'; c.fillRect(0, 0, 256, 480); c.fillStyle = '#4a78d0'; c.fillRect(0, 0, 256, 54); const cols = ['#e88a6a', '#7ab890', '#b890d0']; for (let i = 0; i < 3; i++) { const y = 70 + i * 136; c.fillStyle = '#8a9ab8'; c.beginPath(); c.arc(30, y + 14, 14, 0, 7); c.fill(); c.fillRect(54, y + 6, 110, 14); c.fillStyle = cols[i]; c.fillRect(16, y + 36, 224, 86); } });
  const scr = new T.Mesh(new T.PlaneGeometry(W - 0.016, L - 0.026).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, fog: false })); scr.position.y = H / 2 + 0.001; ph.add(scr);
  const soft = radial(T, SOFT), spill = new T.Mesh(new T.PlaneGeometry(0.42, 0.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: soft, color: '#7aa8ff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); spill.position.y = 0.002; spill.renderOrder = 4; g.add(spill);
  const up = additive(T, g, soft, '#90b8ff'); up.position.y = 0.06;
  const lamp = new T.PointLight('#a8c8ff', 0, 1.0, 2); lamp.position.set(0, 0.14, 0); g.add(lamp);
  return { obj: g, set(o = {}) {
    if (!place(g, o)) return this; const fl = clamp(o.flip ?? 0), li = clamp(o.light ?? 1), up_ = li * (1 - clamp((fl - 0.2) / 0.55));
    ph.rotation.x = Math.PI * fl; ph.position.y = H / 2 + 0.11 * Math.sin(Math.PI * fl); scr.material.color.setScalar(0.03 + 0.47 * li);
    spill.material.opacity = 0.3 * li * (1 - 0.95 * clamp((fl - 0.6) / 0.4)); up.scale.setScalar(0.3); up.material.opacity = 0.22 * up_; lamp.intensity = 0.16 * up_; return this;
  } };
}
/** a voxel disc: two crossed slabs and a square core */
const disc = (x, y, z, r, h, col) => [[x, y, z, r * 2, h, r * 1.05, col], [x, y + 0.0002, z, r * 1.05, h, r * 2, col], [x, y + 0.0004, z, r * 1.6, h, r * 1.6, col]];
/** Dinner plate (0.25 m) with rice, chicken, carrots and peas. set({ pos (on the table top), ry, s, show }). */
export function dinnerPlate(K, { rim = '#5a7ab0', seed = 4 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const L = [...disc(0, 0, 0, 0.1, 0.012, '#cfc8ba'), ...disc(0, 0.008, 0, 0.125, 0.012, rim), ...disc(0, 0.012, 0, 0.11, 0.0105, '#efe9dc'), ...disc(0, 0.0165, 0, 0.09, 0.0072, '#e4ddce')];
  const china = flat(T, { color: new T.Color().setScalar(TONE) }); g.add(new T.Mesh(boxGeo(T, L), china)); g.add(new T.Mesh(boxGeo(T, [...disc(0, 0.008, 0, 0.125, 0.012, rim)], { grow: 0.005 }), ink(T, 0.03)));
  const food = [], y = 0.024;
  for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 0.048 * Math.sqrt(i / 70); food.push([-0.038 + r * Math.sin(a), y + 0.028 * (1 - i / 70) * (0.6 + 0.4 * hash(i + seed)), -0.012 + r * Math.cos(a) * 0.9, 0.015, 0.012, 0.015, i % 3 ? '#f4efe0' : '#e2dac4']); }
  for (const [x, z, w, d] of [[0.038, -0.028, 0.06, 0.042], [0.05, 0.016, 0.045, 0.036]]) food.push([x, y, z, w, 0.026, d, '#a8622a'], [x - 0.006, y + 0.024, z - 0.004, w * 0.7, 0.01, d * 0.7, '#c8863c'], [x + 0.012, y + 0.026, z + 0.006, w * 0.25, 0.01, d * 0.3, '#7a421c']);
  for (let i = 0; i < 6; i++) food.push([0.004 + 0.062 * (hash(i * 3 + seed) - 0.5), y, 0.056 + 0.03 * (hash(i * 7) - 0.5), 0.02, 0.018, 0.02, '#e8782a']);
  for (let i = 0; i < 12; i++) food.push([-0.035 + 0.075 * (hash(i * 5 + 2) - 0.5), y + 0.002 * hash(i), 0.058 + 0.032 * (hash(i * 9 + seed) - 0.5), 0.015, 0.014, 0.015, i % 2 ? '#6a9c38' : '#82b446']);
  g.add(new T.Mesh(boxGeo(T, food), china));
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** A fork lying along z, 0.18 long, tines toward -z. pos = the tine tips on the plate or table. set({ pos, ry, s, show, tap 0..1 (tines lift about the handle end; 1 -> 0 = the tap) }). */
export function fork(K) {
  const T = K.T, g = new T.Group(), piv = new T.Group(), body = new T.Group(); K.stage.add(g); g.add(piv); piv.add(body); const L = 0.18; piv.position.z = L; body.position.z = -L;
  const list = [...[-0.0165, -0.0055, 0.0055, 0.0165].map((x) => [x, 0.001, 0.026, 0.0064, 0.008, 0.052, '#e8ecf4']), [0, 0, 0.06, 0.0395, 0.01, 0.022, '#d4dae6'], [0, 0, 0.092, 0.013, 0.01, 0.046, '#c2c8d6'], [0, 0, 0.147, 0.022, 0.013, 0.066, '#dde2ec']];
  body.add(new T.Mesh(boxGeo(T, list), flat(T, { color: new T.Color().setScalar(0.4) }))); body.add(new T.Mesh(boxGeo(T, list, { grow: 0.0032 }), ink(T, 0.004)));
  return { obj: g, set(o = {}) { if (!place(g, o)) return this; piv.rotation.x = 0.4 * clamp(o.tap ?? 0); return this; } };
}
