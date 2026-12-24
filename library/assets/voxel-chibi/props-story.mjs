// voxel-chibi story props (browser, engine3d): stone and paper pieces lifted from call-no-father (_court.mjs) and wasnt-plan-b (_plan.mjs).
// Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { slab, globe, plate } from '../../../library/assets/voxel-chibi/props-story.mjs';
//   export async function extras(S, W) { const K = kit(S, W), st = slab(K, { text: 'LOVE\nIS\nPATIENT' }); return (f) => { st.set({ pos: [0, -0.8, -0.4], rise: 1.15 }); }; }
// Contract: every builder is name(K, options) -> { obj, set({ pos, s, ry, show, ... }) }. Options = look (colours, sizes, text), set = placement and state.
// pos is the prop's base centre unless noted; set({}) keeps the last placement. Pure: call set() every frame. Sizes in chibi metres. README.md has the table.
const G = -0.8, D2R = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- stone (call-no-father) --------------------------------------------------------------------------------------------
const PALE = '#cfc8b8', JOINT = '#8c8577', DARK = '#2b2e36', CREAM = '#f7efd8';
const TONES = ['#cfc8b8', '#c6bfae', '#d6cfc0', '#cac2b2'];
function ctools(K) {
  const T = K.T, lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });
  const box = (par, w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const canvas = (W, H) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return { cx: cv.getContext('2d'), tex, W, H }; };
  const group = () => { const g = new T.Group(); K.stage.add(g); return g; };
  return { T, lam, box, canvas, group };
}
/** courses of ashlar, w x h x d, base at y0: dark core (joints) + pale blocks. tones = 4 stone colours */
function ashlar(t, par, w, h, d, y0, course = 0.2, seed = 0, tones = TONES, joint = JOINT) {
  const n = Math.max(1, Math.round(h / course)), ch = h / n, j = 0.012;
  const em = (c) => t.lam(c, { emissive: new t.T.Color(c), emissiveIntensity: 0.34 }), jm = em(joint);
  t.box(par, w - 2 * j, h - 0.004, d - 2 * j, 0, y0 + h / 2, 0, jm);
  for (let i = 0; i < n; i++) {
    const m = 2 + ((i + seed) % 2), y = y0 + (i + 0.5) * ch; let x = -w / 2;
    for (let k = 0; k < m; k++) { const bw = (m === 3 ? [0.28, 0.44, 0.28] : [0.52, 0.48])[k] * w; t.box(par, bw - j, ch - j, d, x + bw / 2, y, 0, em(tones[(i * 3 + k + seed) % 4])); x += bw; }
  }
}
/** standing ashlar stone w x h x d with a cream text plate on its face (text null = no plate).
 *  set({ pos (floor centre), rise 0..h (m out of the floor), ry, s, plate (show the plate), lit (stone glow 0..1), show }) */
export function slab(K, { w = 0.5, h = 1.15, d = 0.25, text = 'WRITE\nYOUR\nWORDS', bg = CREAM, ink = '#1c1712', tones = TONES } = {}) {
  const t = ctools(K), g = t.group(), body = new t.T.Group(); g.add(body);
  ashlar(t, body, w, h, d, 0, h / 3, 0, tones); t.box(body, w + 0.03, 0.05, d + 0.03, 0, h - 0.015, 0, t.lam(tones[2], { emissive: new t.T.Color(tones[2]), emissiveIntensity: 0.34 }));
  const sg = text == null ? null : K.sign({ text, w: w * 0.92, h: w * 0.74, post: 0, res: 1024, fit: true, bg, ink, font: '900 128px Arial', thick: 0.02 });
  if (sg) { body.add(sg.obj); sg.obj.position.set(0, h * 0.635, d / 2 + 0.01); }
  const mats = []; body.traverse((o) => { if (o.material?.emissive && o.material.emissiveIntensity !== undefined) mats.push(o.material); });
  return { obj: g, sign: sg, set(o = {}) { place(g, o); const { rise = h, plate = true, lit = 1 } = o; body.position.y = rise - h - 0.01; if (sg) sg.obj.visible = plate; for (const m of mats) m.emissiveIntensity = 0.34 * lit; if (o.text !== undefined && sg) sg.set(o.text); return this; } };
}
/** stone pedestal w x d x H with a cap, and a socket in the floor. set({ pos (floor), h (m above the floor, 0 = flush), ry, s, show }) */
export function pedestal(K, { w = 0.6, d = 0.6, H = 1.15, seed = 0, tones = TONES } = {}) {
  const t = ctools(K), g = t.group(), body = new t.T.Group(); g.add(body); ashlar(t, body, w, H, d, 0, 0.2, seed, tones); t.box(body, w + 0.05, 0.05, d + 0.05, 0, H - 0.025, 0, tones[2]);
  t.box(g, w + 0.14, 0.02, d + 0.14, 0, 0.004, 0, JOINT);
  return { obj: g, set(o = {}) { place(g, o); body.position.y = Math.max(0.022, o.h ?? H) - H; return this; } };
}
/** one loose ashlar block [w, h, d]. set({ pos (base), ry, s, show }) */
export function bareStone(K, { size: [w, h, d] = [0.55, 0.22, 0.45], tones = TONES } = {}) { const t = ctools(K), g = t.group(); ashlar(t, g, w, h, d, 0, 0.11, 0, tones); return { obj: g, set(o = {}) { place(g, o); return this; } }; }
/** dark stone name plaque w x h. set({ pos (bottom centre), s, ry, rx, text, show }) */
export function plaque(K, { w = 0.56, h = 0.23, text = 'NAME', bg = DARK, ink = '#fbf2dc', rim = '#1b1d23' } = {}) {
  const t = ctools(K), g = t.group(), inner = new t.T.Group(); g.add(inner); t.box(inner, w + 0.03, h + 0.03, 0.04, 0, h / 2, 0, rim);
  const sg = K.sign({ text, w, h, post: 0, res: 1024, fit: true, bg, ink, font: '900 170px Arial', thick: 0.02 }); inner.add(sg.obj); sg.obj.position.set(0, 0, 0.022);
  let cur = text;
  return { obj: g, set(o = {}) { place(g, o); if (o.text !== undefined) cur = o.text; sg.set(cur); return this; } };
}
/** round cream mug 0.27 tall with a C handle, a top word, an optional red middle word, and three letter cubes round its foot.
 *  set({ pos (base), ry, s, q (show the middle word), letters: [[x,y,z,rx,rz,ry] world | null = resting] x3, show }) */
export function mug(K, { top = '#1', mid = '???', cubes: chars = ['A', 'B', 'C'], glazeRim = '#e0a53a', ink = '#1f2d4d', red = '#a03325' } = {}) {
  const t = ctools(K), T = t.T, g = t.group(), R = 0.125, h = 0.27, c = t.canvas(1536, 512), add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const glaze = (col, k = 0.45) => t.lam(col, { emissive: new T.Color(col), emissiveIntensity: k });
  const skin = new T.MeshLambertMaterial({ map: c.tex, emissive: new T.Color('#ffffff'), emissiveMap: c.tex, emissiveIntensity: 0.5 });
  add(new T.CylinderGeometry(R, R * 0.96, h, 40, 1, true), skin, 0, h / 2, 0).rotation.y = Math.PI;
  const ring = (r, tube, y, col) => { add(new T.TorusGeometry(r, tube, 10, 40), glaze(col), 0, y, 0).rotation.x = Math.PI / 2; };
  ring(R, 0.011, h, glazeRim); ring(R * 0.96, 0.01, 0.008, glazeRim);
  add(new T.CylinderGeometry(R - 0.008, R - 0.008, 0.004, 32), t.lam('#4a2f1d'), 0, h - 0.018, 0);
  add(new T.TorusGeometry(0.075, 0.021, 12, 28, Math.PI * 1.1), glaze('#e9d3a0', 0.35), R - 0.012, h * 0.52, 0).rotation.z = -Math.PI * 0.55;
  let key = null;
  const draw = (q) => { if (q === key) return; key = q; const x = c.cx, gr = x.createLinearGradient(384, 0, 1152, 0); gr.addColorStop(0, '#b09a6c'); gr.addColorStop(0.2, '#e6d6ae'); gr.addColorStop(0.45, '#fdf5df'); gr.addColorStop(0.65, '#fbf1d6'); gr.addColorStop(0.85, '#dcc998'); gr.addColorStop(1, '#a48d5f');
    x.fillStyle = '#b09a6c'; x.fillRect(0, 0, 1536, 512); x.fillStyle = gr; x.fillRect(384, 0, 768, 512); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 190px Arial'; if (top) x.fillText(top, 768, 112, 700);
    if (q && mid) { x.fillStyle = red; x.font = '900 190px Arial'; x.fillText(mid, 768, 285, 700); } c.tex.needsUpdate = true; };
  const cubes = chars.map((ch) => { const lc = t.canvas(128, 128), x = lc.cx; x.fillStyle = ink; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff6df'; x.font = '900 104px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 70); lc.tex.needsUpdate = true;
    const side = t.lam('#16213a'), fm = new T.MeshBasicMaterial({ map: lc.tex }), m = new T.Mesh(new T.BoxGeometry(0.084, 0.084, 0.04), [side, side, side, side, fm, side]); m.castShadow = true; K.stage.add(m); return m; });
  return { obj: g, cubes, set(o = {}) { const show = place(g, o), { q = false, letters = [] } = o, s = o.s ?? 1, p = g.position, ry = o.ry ?? 0; draw(q);
    cubes.forEach((m, i) => { const L = letters[i]; m.visible = show; m.scale.setScalar(s); if (L) { m.position.set(L[0], L[1], L[2]); m.rotation.set(L[3] ?? 0, L[5] ?? 0, L[4] ?? 0); return; }
      const an = (i - (cubes.length - 1) / 2) * 0.62 + ry; m.position.set(p.x + Math.sin(an) * (R + 0.02) * s, p.y + 0.075 * s, p.z + Math.cos(an) * (R + 0.02) * s); m.rotation.set(0, an, 0); }); return this; } };
}
/** open scroll 0.34 x 0.38, origin = its centre. set({ pos, s, ry, rx, show }) */
export function scroll(K, { paper = '#f3e6c4', roll = '#e2d0a2', rod = '#7b5232', ink = '#5a4636', lines = 5 } = {}) {
  const t = ctools(K), g = t.group(); t.box(g, 0.34, 0.24, 0.012, 0, 0, 0, paper);
  for (const s of [-1, 1]) { t.box(g, 0.045, 0.3, 0.045, s * 0.18, 0, 0, roll); t.box(g, 0.025, 0.38, 0.025, s * 0.18, 0, 0, rod); }
  for (let i = 0; i < lines; i++) t.box(g, 0.24 - 0.05 * (i % 2), 0.012, 0.004, 0, 0.08 - (i * 0.16) / Math.max(1, lines - 1), 0.008, ink);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** far sky sprite that always sits behind the camera's look, gradient stops top to bottom. set({ cam, k (opacity), dist }) */
export function goldSky(K, { stops = [[0, '#b4531a'], [0.3, '#d97c1e'], [0.52, '#f0a02e'], [0.7, '#ffc95e'], [0.82, '#ffe29a'], [1, '#ffd27a']] } = {}) {
  const t = ctools(K), T = t.T, c = t.canvas(64, 512), g = c.cx.createLinearGradient(0, 0, 0, 512);
  for (const [p, col] of stops) g.addColorStop(p, col); c.cx.fillStyle = g; c.cx.fillRect(0, 0, 64, 512);
  c.cx.globalCompositeOperation = 'destination-in'; const v = c.cx.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.86, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); c.cx.fillStyle = v; c.cx.fillRect(0, 0, 64, 512);
  const m = new T.Sprite(new T.SpriteMaterial({ map: c.tex, transparent: true, depthWrite: false, fog: false })); m.center.set(0.5, 0.16); m.renderOrder = -1; K.stage.add(m);
  return { obj: m, set({ cam, k = 1, dist = 34, show = true } = {}) { m.visible = show; if (!cam) return this; const dx = cam.look[0] - cam.pos[0], dz = cam.look[2] - cam.pos[2], n = Math.hypot(dx, dz) || 1; m.position.set(cam.pos[0] + dx / n * dist, cam.pos[1] - 0.6, cam.pos[2] + dz / n * dist); m.scale.set(dist * 2.2, dist * 1.15, 1); m.material.opacity = k; return this; } };
}

// ---- plan pieces (wasnt-plan-b) ----------------------------------------------------------------------------------------
function ptools(K) {
  const T = K.T, lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), basic = (c, k = 1, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), ...o });
  const mesh = (geo, mat, par, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial; par.add(m); return m; };
  const box = (par, w, h, d, x, y, z, m) => mesh(new T.BoxGeometry(w, h, d), typeof m === 'string' ? lam(m) : m, par, x, y, z);
  const group = (par) => { const g = new T.Group(); (par ?? K.stage).add(g); return g; };
  const canvas = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = Math.round(w); cv.height = Math.round(h); draw?.(cv.getContext('2d'), cv.width, cv.height); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; return tex; };
  const inst = (par, vox, mat) => {
    const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, vox.length), o = new T.Object3D(), c = new T.Color();
    vox.forEach(([x, y, z, s, col, k = 1], i) => { o.position.set(x, y, z); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(col).multiplyScalar(k)); });
    im.frustumCulled = false; par.add(im); return im;
  };
  const radial = (stops) => canvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([p, v]) => g.addColorStop(p, v)); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  return { T, lam, basic, mesh, box, group, canvas, inst, radial };
}
const LANDS = [[-165, 65, -125, 72, -82, 70, -60, 55, -66, 45, -80, 31, -83, 26, -97, 28, -97, 18, -86, 16, -77, 8, -86, 9, -106, 22, -117, 33, -124, 45, -135, 58, -160, 58], [-79, 10, -60, 11, -50, 3, -34, -6, -40, -22, -55, -35, -64, -56, -75, -52, -71, -20, -82, -5],
  [-18, 14, -11, 31, -5, 37, 10, 38, 32, 32, 44, 12, 52, 11, 40, -5, 40, -17, 28, -35, 17, -35, 11, -17, 8, 4, -9, 4], [-10, 36, -10, 45, 0, 50, 4, 60, 18, 71, 60, 73, 100, 77, 140, 73, 178, 67, 160, 58, 140, 52, 122, 40, 120, 28, 108, 20, 105, 8, 98, 10, 92, 22, 80, 8, 73, 20, 60, 25, 45, 13, 35, 30, 36, 37, 26, 38, 15, 41, 3, 42], [113, -22, 130, -11, 142, -10, 154, -27, 146, -40, 135, -33, 115, -36], [-56, 83, -20, 81, -42, 59]];
const isLand = (lon, lat) => LANDS.some((p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > lat) !== (p[j + 1] > lat) && lon < ((p[j] - p[i]) * (lat - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; });
/** voxel Earth of radius r (Atlantic faces +z) in two halves with a warm glowing core; stand = brass desk stand (its foot standH below the centre).
 *  set({ pos (centre), ry, rz, rx, sep (m between the halves), tilt (rad each half rocks out), open (rad, cut faces turn to +z), s, stand, show }) */
export function globe(K, { r = 0.19, n = 18, standH = 0.305 } = {}) {
  const { T, lam, box, group, inst } = ptools(K), g = group(), ball = group(g), st = group(g), v = (2 * r) / n, halves = [group(ball), group(ball)], lists = [[], []], core = [[], []];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const x = (i + 0.5) * v - r, y = (j + 0.5) * v - r, z = (k + 0.5) * v - r, d = Math.hypot(x, y, z), half = x < 0 ? 0 : 1, cut = Math.abs(x) < v * 0.6;
    if (d > r) continue;
    const shell = d > r - v * 1.75; if (!shell && !cut) continue;
    const q = hash(i * 13.7 + j * 5.1 + k * 91.3), u = d / r, lat = Math.asin(y / d) / D2R, lon = ((Math.atan2(x, z) / D2R - 35 + 540) % 360) - 180, ice = Math.abs(lat) > 72, land = !ice && isLand(lon, lat), o = land ? 1.035 : 1;
    if (shell) lists[half].push([x * o, y * o, z * o, v * (land ? 1.04 : 0.99), ice ? '#f4f8fb' : land ? (q > 0.5 ? '#86e464' : '#74d654') : q > 0.5 ? '#55b0ff' : '#4aa5fa', 0.97 + 0.06 * hash(q * 99)]);
    else (u < 0.42 ? core : lists)[half].push([x, y, z, v * 0.985, u < 0.22 ? '#fff0b8' : u < 0.42 ? '#ffc445' : u < 0.62 ? '#e07b2c' : '#8a4a26', u < 0.42 ? 1.15 : 1]);
  }
  const mat = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#1a2836' }), br = lam('#f0b840', { emissive: '#4a3208' });
  halves.forEach((h, i) => { const a = inst(h, lists[i], mat); a.castShadow = a.receiveShadow = true; inst(h, core[i], new T.MeshBasicMaterial({ color: '#ffffff' })); });
  const ra = r * 1.14; for (let i = 0; i <= 26; i++) { const a = (70 - (i / 26) * 186) * D2R, b = box(st, 0.03, 0.028, 0.034, ra * Math.cos(a), ra * Math.sin(a), 0, br); b.rotation.z = a + Math.PI / 2; }
  for (const a of [66, 246]) box(st, 0.034, 0.034, 0.034, r * 1.06 * Math.cos(a * D2R), r * 1.06 * Math.sin(a * D2R), 0, br);
  box(st, 0.05, 0.05, 0.05, 0, -ra - 0.03, 0, br); box(st, 0.13, 0.025, 0.13, 0, -ra - 0.056, 0, br); for (const [w, d] of [[0.25, 0.13], [0.13, 0.25], [0.21, 0.21]]) box(st, w, 0.03, d, 0, -standH + 0.015, 0, br);
  return { obj: g, standH, set(o = {}) {
    const { rx = 0, ry = 0, rz = 0, sep = 0, tilt = 0, open = 0, stand = false } = o; place(g, o); g.rotation.set(rx, ry, rz); st.visible = stand; ball.rotation.z = stand ? -0.4 : 0;
    halves.forEach((h, i) => { const q = i ? 1 : -1; h.position.set(q * (sep / 2 + 0.11 * Math.sin(tilt)), 0, 0); h.rotation.set(0, q * open, -q * tilt, 'YXZ'); });
    return this;
  } };
}
/** voxel skyscraper h tall: n floors, two setbacks and a spire, hollow below; wire = blueprint wireframe.
 *  set({ pos (foot), lift, solid 0..1, wire 0..1, sway, s, ry, show }). floors[] = per-floor groups (stack / drop them yourself) */
export function tower(K, { h = 1.25, w = 0.58, n = 12, wallc = '#d6cec0', glassc = '#3f6f9e', lit = '#ffd68a', wirec = '#9fd0ff' } = {}) {
  const { T, lam, box, group } = ptools(K), g = group(), fh = h / (n + 1.6), floors = [], o = { transparent: true };
  const wall = lam(wallc, { emissive: '#57503f', ...o }), slab = lam('#8d8780', { emissive: '#2c2822', ...o }), glass = lam(glassc, { emissive: '#183048', ...o }), warm = new T.MeshBasicMaterial({ color: lit, ...o }), wm = new T.MeshBasicMaterial({ color: wirec, ...o });
  const fw = (i) => w * (i < n / 2 ? 1 : i < (n * 5) / 6 ? 0.78 : 0.54), solids = group(g), wires = group(g), t = 0.05;
  for (let i = 0; i < n; i++) {
    const W = fw(i), fg = group(solids), y = i * fh, nw = 4, ww = W / (nw + 0.3); fg.position.y = y; floors.push(fg);
    for (let q = 0; q < 4; q++) {
      const a = group(fg); a.rotation.y = (q * Math.PI) / 2;
      box(a, W, fh * 0.9, t * 0.6, 0, fh * 0.45, W / 2 - t * 0.7, wall); box(a, W, fh * 0.3, t, 0, fh * 0.15, W / 2 - t / 2, wall); box(a, W + 0.02, fh * 0.12, t + 0.02, 0, fh * 0.94, W / 2 - t / 2, slab);
      for (let j = 0; j < nw; j++) box(a, ww * 0.62, fh * 0.46, t, (j - (nw - 1) / 2) * ww, fh * 0.6, W / 2 - t * 0.48, hash(i * 7 + j * 3 + q * 5) > 0.72 ? warm : glass);
    }
    if (i > 0) box(fg, W - 0.02, 0.012, W - 0.02, 0, 0.004, 0, slab);
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) box(wires, 0.012, fh, 0.012, (sx * W) / 2, y + fh / 2, (sz * W) / 2, wm); box(wires, W, 0.012, 0.012, 0, y, (sx * W) / 2, wm); box(wires, 0.012, 0.012, W, (sx * W) / 2, y, 0, wm); }
  }
  let base = [0, G, 0]; const topY = n * fh; box(solids, w * 0.58, 0.03, w * 0.58, 0, topY + 0.015, 0, slab); box(solids, 0.12, fh * 0.7, 0.12, 0, topY + fh * 0.4, 0, wall); box(solids, 0.03, fh * 0.9, 0.03, 0, topY + fh * 1.1, 0, lam('#c9983f'));
  return { obj: g, floors, set(o = {}) { const { lift = 0, solid = 1, wire = 0, sway = 0 } = o; if (o.pos) base = o.pos; place(g, { ...o, pos: [base[0], base[1] + lift, base[2]] }); g.rotation.z = sway; solids.visible = solid > 0.02; for (const m of [wall, slab, glass, warm]) m.opacity = solid; wires.visible = wire > 0.02; wm.opacity = 0.9 * wire; return this; } };
}
/** blueprint drawing on a 2D canvas (u = w / 100). lit 0 = faded paper. tower / cross pick the drawn parts; big = one large cross */
export function drawPlan(c, w, h, { lit = 1, tower = true, cross = true, lw = 1, big = false, paper = '#174a9c', line = '#e2f2ff', gold = '#ffb62a' } = {}) {
  const u = w / 100, pick = (a, b) => (lit ? a : b), H = h / u;
  c.fillStyle = pick(paper, '#33507c'); c.fillRect(0, 0, w, h);
  c.strokeStyle = pick('rgba(150,200,255,.28)', 'rgba(150,180,220,.16)'); c.lineWidth = 0.35 * u;
  for (let x = 0; x <= 100; x += 10) { c.beginPath(); c.moveTo(x * u, 0); c.lineTo(x * u, h); c.stroke(); } for (let y = 0; y <= H; y += 10) { c.beginPath(); c.moveTo(0, y * u); c.lineTo(w, y * u); c.stroke(); }
  const P = (pts, cl) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * u, y * u)); if (cl) c.closePath(); c.stroke(); };
  c.strokeStyle = pick(line, '#8da2c4'); c.lineWidth = 1.2 * u * lw; P([[4, 4], [96, 4], [96, H - 4], [4, H - 4]], true);
  const y0 = H - 14, y1 = 14, cx = 50; c.lineWidth = 1.6 * u * lw;
  if (tower) {
    P([[22, y0], [22, y1 + 30], [30, y1 + 30], [30, y1 + 12], [42, y1 + 12], [42, y1 + 4], [58, y1 + 4], [58, y1 + 12], [70, y1 + 12], [70, y1 + 30], [78, y1 + 30], [78, y0]]); P([[14, y0], [86, y0]]);
    c.lineWidth = 0.7 * u * lw; for (let y = y1 + 38; y < y0 - 2; y += 9) { P([[22, y], [27, y]]); P([[73, y], [78, y]]); } P([[88, y1 + 4], [88, y0]]); P([[86, y1 + 4], [90, y1 + 4]]); P([[86, y0], [90, y0]]);
  }
  if (cross) {
    const ch = (y0 - y1) * (big ? 1.05 : 0.56), cy = big ? (y0 + y1) / 2 : y0 - ch * 0.56, t = big ? 6 : 7.5, aw = ch * (big ? 0.33 : 0.36), by = cy - ch * 0.14;
    c.fillStyle = pick(gold, '#7c7f84'); c.fillRect((cx - t / 2) * u, (cy - ch / 2) * u, t * u, ch * u); c.fillRect((cx - aw) * u, (by - t / 2) * u, 2 * aw * u, t * u);
  }
}
/** blueprint sheet w x h (thin slab, +z face) that lights up. draw options go to drawPlan. set({ pos (centre), rx, ry, rz, s, lit 0..1, show }) */
export function planSheet(K, { w = 0.55, h = 0.75, res = 640, lum = 1, ...draw } = {}) {
  const { T, canvas, lam, mesh, group, box } = ptools(K), g = group(), mk = (lit) => canvas(res, (res * h) / w, (c, a, b) => drawPlan(c, a, b, { ...draw, lit }));
  box(g, w + 0.012, h + 0.012, 0.008, 0, 0, -0.005, lam('#e9dfc4')); mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: mk(0) }), g, 0, 0, 0.001);
  const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: mk(1), transparent: true, color: new T.Color(lum, lum, lum) }), g, 0, 0, 0.003);
  return { obj: g, set(o = {}) { place(g, o); const lit = o.lit ?? 0; m.material.opacity = lit; m.visible = lit > 0.01; return this; } };
}
/** solid unlit text plate w x h, origin = centre. set({ pos, ry (or yaw), rx, rz, s, text, show }) */
export function plate(K, { text = 'TEXT', w = 0.3, h = 0.12, bg = '#12306e', ink = '#ffffff', edge = '#ffffff', lum = 0.9, res = 512 } = {}) {
  const { T, canvas, mesh, group, lam, box } = ptools(K), g = group(), cache = {};
  const mk = (t) => canvas(res, (res * h) / w, (c, a, b) => {
    c.fillStyle = bg; c.fillRect(0, 0, a, b); c.strokeStyle = edge; c.lineWidth = b * 0.06; c.strokeRect(b * 0.05, b * 0.05, a - b * 0.1, b * 0.9); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = b * 0.62; c.font = `900 ${fs}px Arial`; const tw = c.measureText(t).width; if (tw > a * 0.86) fs *= (a * 0.86) / tw; c.font = `900 ${fs}px Arial`; c.fillText(t, a / 2, b / 2 + fs * 0.04);
  }), tex = (t) => cache[t] ?? (cache[t] = mk(t));
  box(g, w, h, 0.012, 0, 0, -0.007, lam(bg)); const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex(text), color: new T.Color(lum, lum, lum) }), g);
  return { obj: g, set(o = {}) { place(g, { ...o, ry: o.ry ?? o.yaw ?? 0 }); if (o.text) m.material.map = tex(o.text); return this; } };
}

/** A sheet w x h metres, foot at pos (bottom centre), cols x rows panels hinged on their lower edge. cross = [x, y, height] on the sheet (metres from the foot).
 *  set({ f, open(c, r) -> 0..1, lines 0..1, stars 0..1, crossK 0..1, at, show }). paper: false = stars only. */
export function starSky(K, { pos = [0, G - 0.4, -3], w = 7.8, h = 9.7, cols = 3, rows = 4, cross = [0, 6.6, 2.6], lum = 1, seed = 1, drawing = true, paper = true } = {}) {
  const { T, canvas, group, inst, radial } = ptools(K), g = group(); g.position.set(...pos);
  const [cx, cy, ch] = cross, bar = cy + ch * 0.14, aw = ch * 0.35, S = [], tw = Math.min(1.75, w * 0.23), tb = 0.6;   // S: polylines in metres on the sheet
  if (drawing) {
    const lo = cy - ch * 0.62, hi = cy + ch * 0.62, tp = cy + ch * 0.82;
    S.push([[-tw, tb], [-tw, lo], [-tw * 0.82, lo], [-tw * 0.82, hi], [-tw * 0.35, hi], [-tw * 0.35, tp], [tw * 0.35, tp], [tw * 0.35, hi], [tw * 0.82, hi], [tw * 0.82, lo], [tw, lo], [tw, tb]]);
    for (let y = tb + 0.9; y < lo - 0.2; y += 0.75) S.push([[-tw, y], [tw, y]]); S.push([[0, tp], [0, tp + ch * 0.2]]);
    const ring = (x, y, r) => S.push(Array.from({ length: 33 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 16), y + r * Math.sin((i * Math.PI) / 16)]));
    ring(-w * 0.36, h * 0.78, 0.72); ring(-w * 0.36, h * 0.78, 0.4); ring(w * 0.36, h * 0.55, 0.62); ring(w * 0.36, h * 0.55, 0.12);
    for (const s of [-1, 1]) { S.push([[s * (tw + 0.55), tb], [s * (tw + 0.55), lo]]); for (const y of [tb, lo]) S.push([[s * (tw + 0.4), y], [s * (tw + 0.7), y]]); }
    S.push([[-w * 0.46, 2.2], [-w * 0.3, 4.6], [-w * 0.46, 4.6], [-w * 0.46, 2.2]], [[w * 0.3, 2.2], [w * 0.46, 2.2], [w * 0.46, 3.6], [w * 0.3, 3.6], [w * 0.3, 2.2]], [[w * 0.3, 2.2], [w * 0.46, 3.6]]);
  }
  const panels = [];
  if (paper) {
    const ppm = 170, W2 = Math.round(w * ppm), H2 = Math.round(h * ppm), X = (x) => (x + w / 2) * ppm, Y = (y) => H2 - y * ppm;
    const base = canvas(W2, H2, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#12397f'); gr.addColorStop(0.6, '#174c9f'); gr.addColorStop(1, '#2364b8'); c.fillStyle = gr; c.fillRect(0, 0, W2, H2);
      c.strokeStyle = 'rgba(160,205,255,.16)'; c.lineWidth = 2; for (let x = 0; x < w; x += 0.4) { c.beginPath(); c.moveTo(x * ppm, 0); c.lineTo(x * ppm, H2); c.stroke(); } for (let y = 0; y < h; y += 0.4) { c.beginPath(); c.moveTo(0, y * ppm); c.lineTo(W2, y * ppm); c.stroke(); }
      c.strokeStyle = 'rgba(225,240,255,.9)'; c.lineWidth = 8; c.strokeRect(22, 22, W2 - 44, H2 - 44);
      c.strokeStyle = 'rgba(190,220,255,.5)'; c.lineWidth = 4; for (let i = 1; i < cols; i++) { c.beginPath(); c.moveTo((W2 * i) / cols, 0); c.lineTo((W2 * i) / cols, H2); c.stroke(); } for (let i = 1; i < rows; i++) { c.beginPath(); c.moveTo(0, (H2 * i) / rows); c.lineTo(W2, (H2 * i) / rows); c.stroke(); }
    });
    const night = canvas(512, 640, (c, a, b) => {
      const gr = c.createLinearGradient(0, 0, 0, b); gr.addColorStop(0, '#071336'); gr.addColorStop(0.55, '#0d2352'); gr.addColorStop(1, '#1c4a8e'); c.fillStyle = gr; c.fillRect(0, 0, a, b); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) { const u = i / 46, x = a * (0.02 + 0.96 * u) + 40 * (hash(i * 3) - 0.5), y = b * (0.78 - 0.62 * u) + 70 * (hash(i * 7) - 0.5), r = 45 + 50 * hash(i * 5), gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, i % 3 ? 'rgba(90,120,220,.17)' : 'rgba(170,110,210,.14)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(0, 0, a, b); }
    });
    const lines = canvas(W2, H2, (c) => {
      c.strokeStyle = '#e6f3ff'; c.lineWidth = 7; c.lineJoin = 'round'; for (const p of S) { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.stroke(); }
      const t = ch * 0.1, b = bar - cy, q = ch / 2; c.strokeStyle = '#ffc93a'; c.fillStyle = 'rgba(255,190,60,.42)'; c.lineWidth = 9; c.beginPath();
      for (const [x, y] of [[-t / 2, -q], [t / 2, -q], [t / 2, b - t / 2], [aw, b - t / 2], [aw, b + t / 2], [t / 2, b + t / 2], [t / 2, q], [-t / 2, q], [-t / 2, b + t / 2], [-aw, b + t / 2], [-aw, b - t / 2], [-t / 2, b - t / 2]]) c.lineTo(X(cx + x), Y(cy + y)); c.closePath(); c.fill(); c.stroke();
    });
    const pw = w / cols, ph = h / rows;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const hinge = group(g), geo = new T.PlaneGeometry(pw, ph), uv = geo.attributes.uv, sh = (q + r) % 2 ? 1 : 0.74; hinge.position.set(-w / 2 + (q + 0.5) * pw, r * ph, 0); geo.translate(0, ph / 2, 0);
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (q + uv.getX(i)) / cols, (r + uv.getY(i)) / rows);
      const mk = (map, o) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map, color: new T.Color(lum * sh, lum * sh, lum * sh), side: T.DoubleSide, fog: false, transparent: true, depthWrite: o === 0 })); m.renderOrder = -10 + o; m.position.z = o * 0.006; hinge.add(m); return m.material; };
      panels.push({ hinge, q, r, base: mk(base, 0), night: mk(night, 1), lines: mk(lines, 2) });
    }
  }
  // stars: along the drawn lines, a scatter, and the cross of big gold stars
  const V = [];
  for (const p of S) for (let i = 0; i + 1 < p.length; i++) {
    const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), m = Math.max(1, Math.round(L / 0.3));
    for (let j = 0; j < m; j++) { const u = j / m, q = hash(i * 17 + j * 3.7 + p[0][0] * 9 + p[0][1] * 5); V.push([lerp(p[i][0], p[i + 1][0], u) + 0.03 * (q - 0.5), lerp(p[i][1], p[i + 1][1], u) + 0.03 * (hash(q * 51) - 0.5), 0.06, 0.028 + 0.04 * q * q, q > 0.5 ? '#fff6dc' : '#cfe4ff', 0.95]); }
  }
  for (let i = 0; i < 340; i++) V.push([(hash(i * 7.3 + seed) - 0.5) * w * 0.97, 0.3 + hash(i * 1.7 + seed * 3) * (h - 0.5), 0.06, 0.018 + 0.05 * hash(i * 3.1 + seed) ** 3, hash(i * 5) > 0.5 ? '#ffffff' : '#bcd8ff', 0.9]);
  const starM = new T.MeshBasicMaterial({ color: new T.Color(1.25, 1.25, 1.2), transparent: true, fog: false, depthWrite: false }), im = inst(g, V, starM); im.renderOrder = 0;
  const C = [], nV = 10, nH = 4; for (let i = 0; i <= nV; i++) C.push([cx, cy - ch / 2 + (ch * i) / nV]); for (let i = 1; i <= nH; i++) for (const s of [-1, 1]) C.push([cx + (s * aw * i) / nH, bar]);
  const gold = new T.MeshBasicMaterial({ color: new T.Color('#ffd25a').multiplyScalar(1.3), transparent: true, fog: false, depthWrite: false }), cg = group(g);
  const big = C.map(([x, y]) => { const m = group(cg), a = new T.Mesh(new T.BoxGeometry(1, 1, 1), gold); m.position.set(x, y, 0.1); a.rotation.z = Math.PI / 4; a.renderOrder = 1; m.add(a); return m; });
  const halo = new T.Sprite(new T.SpriteMaterial({ map: radial([[0, 'rgba(255,255,255,.8)'], [0.4, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']]), color: '#ffb84a', transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
  halo.position.set(cx, cy + 0.1, 0.05); halo.scale.set(ch * 1.5, ch * 1.5, 1); halo.renderOrder = -1; g.add(halo);
  return { obj: g, set({ f = 0, open = () => 1, lines: L = 1, stars = 0, crossK = stars, at, show = true }) {
    g.visible = show; if (at) g.position.set(...at);
    for (const p of panels) { const k = open(p.q, p.r); p.hinge.visible = k > 0.01; p.hinge.rotation.x = (1 - k) * 2.9; p.night.opacity = stars; p.lines.opacity = L; }
    starM.opacity = stars; im.visible = stars > 0.01; cg.visible = crossK > 0.01; gold.opacity = crossK; halo.material.opacity = 0.34 * crossK; big.forEach((m, i) => m.scale.setScalar((0.085 + 0.02 * Math.sin(f * 0.11 + i * 1.9)) * (ch / 2.2) * (0.4 + 0.6 * crossK))); return this;
  } };
}
