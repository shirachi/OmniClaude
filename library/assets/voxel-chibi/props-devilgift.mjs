// @reel devils-favorite-gift
// voxel-chibi props for "The Devil's Favorite Gift" (browser, engine3d). Use inside a perf's extras(S, W):
//   import * as D from '../../../library/assets/voxel-chibi/props-devilgift.mjs';
//   export async function extras(S, W) { const K = kit(S, W), cb = D.clipboard(K); return (f) => { cb.set({ pos: [0, -0.8, 0.3], write: f / 40 }); }; }
// Contract as props-home / props-story: name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. set({}) keeps the last placement; state
// values that are left out fall back to their default, so pass them every frame. Pure per frame. Chibi metres (ground y -0.8, person 0.96 tall).
// pos = base centre, except: pen = nib tip, dustPuff = puff origin, wallClock / verseBoard = centre, confetti = centre of the falling area.
// Fronts face +z. Every solid carries a dark outline hull so it reads beside the outlined cast.
const INK = '#17131a', CREAM = '#f7efd8';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

function tools(K) {
  const T = K.T;
  const lam = (c, e = 0.22, o = {}) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: e, ...o });
  const basic = (c, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(c), ...o });
  const inkMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  const group = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); (par ?? K.stage).add(g); return g; };
  const mesh = (geo, m, par, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !o.material.isMeshBasicMaterial; par.add(o); return o; };
  const hull = (o, geo) => { const h = new T.Mesh(geo, inkMat); o.add(h); return o; };
  /** box with outline; t = outline thickness (0 = none) */
  const box = (par, w, h, d, x, y, z, m, t = 0.007) => { const o = mesh(new T.BoxGeometry(w, h, d), m, par, x, y, z); if (t) hull(o, new T.BoxGeometry(w + 2 * t, h + 2 * t, d + 2 * t)); return o; };
  const cyl = (par, r0, r1, h, x, y, z, m, t = 0.006, seg = 20) => { const o = mesh(new T.CylinderGeometry(r0, r1, h, seg), m, par, x, y, z); if (t) hull(o, new T.CylinderGeometry(r0 + t, r1 + t, h + 2 * t, seg)); return o; };
  const torus = (par, R, r, x, y, z, m, t = 0.006) => { const o = mesh(new T.TorusGeometry(R, r, 12, 36), m, par, x, y, z); if (t) hull(o, new T.TorusGeometry(R, r + t, 12, 36)); return o; };
  const canvas = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const cx = cv.getContext('2d'); draw?.(cx, w, h); return { cx, tex, w, h }; };
  /** flat textured face (unlit, so text keeps its contrast in any mood) */
  const face = (par, tex, w, h, x, y, z, o = {}) => { const m = new T.MeshBasicMaterial({ map: tex, ...o }); m.color.setScalar(0.93); return mesh(new T.PlaneGeometry(w, h), m, par, x, y, z); };
  const radial = (rgb) => canvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.45, `rgba(${rgb},.4)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }).tex;
  return { T, lam, basic, group, mesh, hull, box, cyl, torus, canvas, face, radial };
}

// ---- clipboard -------------------------------------------------------------------------------------------------------------
/** 0.62 x 0.8 board with a clip and a cream sheet. set({ write 0..1 (letters appear left to right, line by line), snap 0..1 (breaks across the middle), fall 0..1 (the lower half drops away) }) */
export function clipboard(K, { lines = ['RULE 1:', 'NO ROCK', 'BOTTOM'], wood = '#a8672f', paper = CREAM, ink = '#16121a', red = '#a3261b' } = {}) {
  const t = tools(K), { T } = t, g = t.group(), W = 0.62, H = 0.8, SW = 0.56, SH = 0.69, SY = 0.04, CW = 896, CH = Math.round(896 * SH / SW);
  const c = t.canvas(CW, CH), total = lines.join('').length;
  // line centres in board metres (from the bottom): the break runs in the gap under the second line
  const LY = [0.55, 0.395, 0.24], CRACK = 0.3175;
  let key = null;
  const draw = (n) => {
    if (n === key) return; key = n; const x = c.cx; x.fillStyle = paper; x.fillRect(0, 0, CW, CH); x.textBaseline = 'middle'; x.textAlign = 'left';
    let fs = 215; x.font = `900 ${fs}px "Arial Black", Arial`; const wide = Math.max(...lines.map((l) => x.measureText(l).width)); if (wide > CW * 0.9) fs *= CW * 0.9 / wide; x.font = `900 ${fs}px "Arial Black", Arial`;
    let left = n;
    lines.forEach((l, i) => { const k = Math.max(0, Math.min(l.length, left)); left -= l.length; if (!k) return; const py = (SY + SH - LY[i]) / SH * CH; x.fillStyle = i === 0 ? red : ink; x.fillText(l.slice(0, k), (CW - x.measureText(l).width) / 2, py); });
    c.tex.needsUpdate = true;
  };
  const jag = [-0.5, -0.36, -0.22, -0.1, 0.03, 0.17, 0.3, 0.41, 0.5].map((u, i, a) => [u, i === 0 || i === a.length - 1 ? 0 : (i % 2 ? 0.016 : -0.014)]);
  const sheetTex = new T.MeshBasicMaterial({ map: c.tex }); sheetTex.color.setScalar(0.93);
  const half = (top) => {
    const root = t.group(g, 0, CRACK, 0), inner = t.group(root, 0, -CRACK, 0);
    const poly = (w, y0, y1, grow) => { // outline of one half: straight outer edges, jagged break edge
      const pts = jag.map(([u, dy]) => [u * w, CRACK + dy + (top ? -grow : grow)]), s = new T.Shape();
      s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.lineTo(w / 2, top ? y1 : y0); s.lineTo(-w / 2, top ? y1 : y0); s.closePath(); return s;
    };
    const slab = (shape, depth, z, m) => { const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }); return t.mesh(geo, m, inner, 0, 0, z); };
    slab(poly(W + 0.026, -0.013, H + 0.013, 0.01), 0.012, -0.03, t.basic(INK)); slab(poly(W, 0, H, 0), 0.036, -0.018, t.lam(wood));
    const geo = new T.ShapeGeometry(poly(SW, SY, SY + SH, 0)), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / SW + 0.5, (p.getY(i) - SY) / SH);
    t.mesh(geo, sheetTex, inner, 0, 0, 0.022);
    return { root, inner };
  };
  const hi = half(true), lo = half(false);
  t.box(hi.inner, 0.25, 0.075, 0.035, 0, H - 0.04, 0.038, '#c4cad6'); t.box(hi.inner, 0.12, 0.05, 0.02, 0, H + 0.015, 0.034, '#8d94a3'); t.box(hi.inner, 0.19, 0.016, 0.012, 0, H - 0.062, 0.058, '#eef1f6', 0);
  return { obj: g, set(o = {}) {
    place(g, o); const { write = 1, snap = 0, fall = 0 } = o, k = clamp(snap), q = ss(0, 1, k); draw(Math.ceil(clamp(write) * total - 1e-6));
    hi.root.position.set(-0.025 * q, CRACK + 0.085 * q, 0.02 * q); hi.root.rotation.z = 0.17 * q; lo.root.position.set(0.035 * q + 0.05 * fall, CRACK - 0.075 * q - 1.3 * fall * fall, 0); lo.root.rotation.z = -0.13 * q - 0.9 * fall; lo.root.visible = fall < 1;
    return this;
  } };
}

// ---- pen -------------------------------------------------------------------------------------------------------------------
/** 0.3 pen, pos = nib tip, stands up along y (tilt with rz / rx). set({ pos, rx, ry, rz, s }) */
export function pen(K, { body = '#c4261d', trim = '#f0c24a' } = {}) {
  const t = tools(K), g = t.group();
  t.cyl(g, 0.018, 0.002, 0.045, 0, 0.0225, 0, '#e7eaf0', 0.005);
  t.cyl(g, 0.022, 0.018, 0.03, 0, 0.06, 0, trim, 0.005); t.cyl(g, 0.024, 0.022, 0.2, 0, 0.175, 0, body);
  t.cyl(g, 0.026, 0.026, 0.02, 0, 0.285, 0, trim); t.cyl(g, 0.014, 0.024, 0.022, 0, 0.306, 0, body, 0.005);
  t.box(g, 0.012, 0.11, 0.01, 0, 0.232, 0.03, trim, 0.004);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}

// ---- bible -----------------------------------------------------------------------------------------------------------------
/** closed thick book lying flat (0.24 wide x 0.34 deep x 0.09 high, spine at -x, cross on top).
 *  set({ pos (base), dust 0..1 (grey film), open 0..1 (opens to two clean pages, stays centred on pos), stand 0..1 (rises upright, cover to +z) }) */
export function bible(K, { cover = '#5a3220', gold = '#f3c74f', paper = '#fbf2da' } = {}) {
  const t = tools(K), { T } = t, g = t.group(), tip = t.group(g), book = t.group(tip), W = 0.24, D = 0.34, P = W / 2;
  const lines = (flip) => t.canvas(512, 720, (x, w, h) => {
    x.fillStyle = paper; x.fillRect(0, 0, w, h); const gr = x.createLinearGradient(flip ? w - 80 : 0, 0, flip ? w : 80, 0); gr.addColorStop(flip ? 0 : 1, 'rgba(120,95,60,0)'); gr.addColorStop(flip ? 1 : 0, 'rgba(120,95,60,.28)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#7b6a55'; for (let c = 0; c < 2; c++) for (let i = 0; i < 17; i++) x.fillRect(46 + c * 224, 64 + i * 36, i % 6 === 5 ? 130 : 196, 7);
  }).tex;
  const back = t.group(book);
  t.box(back, W, 0.012, D, 0, 0.006, 0, cover, 0.006); t.box(back, W - 0.016, 0.033, D - 0.016, 0.003, 0.0285, 0, paper, 0.0035);
  const pr = t.face(back, lines(false), W - 0.022, D - 0.022, 0.003, 0.0455, 0); pr.rotation.x = -Math.PI / 2;
  const flap = t.group(book, -P, 0.045, 0), up = t.group(flap, P, -0.045, 0);   // up: same coordinates as the closed book
  t.box(up, W, 0.012, D, 0, 0.084, 0, cover, 0.006); t.box(up, W - 0.016, 0.033, D - 0.016, 0.003, 0.0615, 0, paper, 0.0035);
  const pl = t.face(up, lines(true), W - 0.022, D - 0.022, 0.003, 0.0445, 0); pl.rotation.x = Math.PI / 2; pl.rotation.z = Math.PI;
  const gm = t.lam(gold, 0.55);
  t.box(up, 0.026, 0.006, 0.19, 0.008, 0.093, 0, gm, 0.003); t.box(up, 0.105, 0.0062, 0.026, 0.008, 0.0931, -0.038, gm, 0.003);
  for (const z of [-D / 2 + 0.018, D / 2 - 0.018]) t.box(up, W - 0.04, 0.003, 0.006, 0.008, 0.0912, z, gm, 0);
  // spine: a band that lies down as the book opens
  const spine = t.group(book, -P - 0.004, 0, 0), sp = t.box(spine, 0.014, 0.09, D + 0.002, 0, 0.045, 0, cover, 0.006);
  for (const z of [-0.09, 0, 0.09]) t.box(spine, 0.018, 0.092, 0.01, 0, 0.045, z, gm, 0);
  const film = t.canvas(256, 360, (x, w, h) => { x.fillStyle = 'rgba(178,176,170,.9)'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const q = hash(i + 5); x.fillStyle = q > 0.5 ? 'rgba(222,220,212,.9)' : 'rgba(128,124,116,.8)'; const r = 1 + 2.5 * hash(i + 77); x.fillRect(hash(i) * w, hash(i * 3 + 1) * h, r, r); } });
  const dm = new T.MeshBasicMaterial({ map: film.tex, transparent: true, depthWrite: false, opacity: 0 });
  const df = t.mesh(new T.PlaneGeometry(W - 0.004, D - 0.004), dm, up, 0, 0.0975, 0); df.rotation.x = -Math.PI / 2;
  const clumps = Array.from({ length: 14 }, (_, i) => { const m = t.mesh(new T.IcosahedronGeometry(0.007 + 0.006 * hash(i + 2), 0), '#c4c0b6', up, (hash(i * 5) - 0.5) * (W - 0.03), 0.098, (hash(i * 9 + 4) - 0.5) * (D - 0.03)); m.scale.y = 0.45; return m; });
  return { obj: g, set(o = {}) {
    place(g, o); const { dust = 0, open = 0, stand = 0 } = o, k = ss(0, 1, open), u = ss(0, 1, stand);
    flap.rotation.z = Math.PI * k; book.position.x = P * k; spine.scale.y = lerp(1, 0.12, ss(0, 0.5, k)); sp.visible = true;
    tip.rotation.x = u * Math.PI / 2; tip.position.y = u * D / 2; tip.position.z = -u * 0.045;
    const d = clamp(dust) * (1 - ss(0.02, 0.2, k)); df.visible = d > 0.01; dm.opacity = 0.82 * d; clumps.forEach((m, i) => { m.visible = d > (i + 1) / 16; });
    return this;
  } };
}

// ---- remote ------------------------------------------------------------------------------------------------------------------
/** TV remote 0.27 long x 0.1 x 0.03, lying flat, top end toward -z. set({ pos (base), stand 0..1 (upright, buttons to +z), press 0..1 (power button) }) */
export function remote(K, { body = '#2f3850', rim = '#aab3c4', key = '#f6f2e6', power = '#ff4b3e' } = {}) {
  const t = tools(K), g = t.group(), tip = t.group(g), L = 0.27, W = 0.1;
  t.box(tip, W, 0.026, L, 0, 0.015, 0, body, 0.007); t.box(tip, W + 0.004, 0.006, L + 0.004, 0, 0.012, 0, rim, 0);
  const pw = t.cyl(tip, 0.017, 0.017, 0.014, -0.022, 0.033, -0.1, t.lam(power, 0.45), 0.003);
  t.cyl(tip, 0.01, 0.01, 0.012, 0.026, 0.032, -0.102, key, 0.003);
  t.cyl(tip, 0.033, 0.033, 0.01, 0, 0.031, -0.048, key, 0.003); t.cyl(tip, 0.013, 0.013, 0.012, 0, 0.033, -0.048, body, 0);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) t.box(tip, 0.022, 0.012, 0.018, (c - 1) * 0.03, 0.031, 0.008 + r * 0.03, r === 0 ? t.lam(['#ffd03d', '#57d36b', '#4aa8ff'][c], 0.4) : key, 0.0025);
  return { obj: g, set(o = {}) {
    place(g, o); const { stand = 0, press = 0 } = o, u = ss(0, 1, stand); tip.rotation.x = u * Math.PI / 2; tip.position.y = u * L / 2; pw.position.y = 0.033 - 0.008 * clamp(press);
    return this;
  } };
}

// ---- dustPuff ----------------------------------------------------------------------------------------------------------------
/** cloud blown sideways. set({ pos (origin), k 0..1 (0 and 1 hidden), dir (+1 = toward local +x, -1 the other way) }) */
export function dustPuff(K, { n = 26, color = '#d8d0c0', shade = '#a89f8e', reach = 0.55, size = 0.055 } = {}) {
  const t = tools(K), { T } = t, g = t.group(), geo = new T.IcosahedronGeometry(1, 1);
  const ps = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: i % 3 ? color : shade, emissive: new T.Color(i % 3 ? color : shade), emissiveIntensity: 0.3, transparent: true, depthWrite: false, flatShading: true })); g.add(m); return m; });
  return { obj: g, set(o = {}) {
    place(g, o); const { k = 0, dir = 1 } = o; g.visible = g.visible && k > 0.001 && k < 0.999; const e = 1 - (1 - clamp(k)) ** 2.4;
    ps.forEach((m, i) => { const a = hash(i), b = hash(i + 40), c = hash(i + 80); m.position.set(dir * e * reach * (0.2 + 0.9 * a), e * (b - 0.25) * 0.26 + 0.05 * k, (c - 0.5) * 0.24 * (0.3 + e)); m.scale.setScalar(size * (0.35 + 0.9 * e) * (0.5 + 0.8 * b)); m.material.opacity = 0.95 * (1 - ss(0.45, 1, k)); });
    return this;
  } };
}

// ---- officeBox -----------------------------------------------------------------------------------------------------------------
/** open cardboard box (0.42 x 0.25 x 0.28, about 0.5 tall with its things): mug, plant, photo frame, file. set({ pos (base), tilt (rad, items rock) }) */
export function officeBox(K, { card = '#c58f54', dark = '#8a5c30' } = {}) {
  const t = tools(K), g = t.group(), W = 0.42, H = 0.25, D = 0.28, w = 0.018;
  t.box(g, W, 0.02, D, 0, 0.01, 0, dark, 0.006);
  t.box(g, W, H, w, 0, H / 2, D / 2 - w / 2, card); t.box(g, W, H, w, 0, H / 2, -D / 2 + w / 2, dark);
  for (const s of [-1, 1]) { t.box(g, w, H, D - 2 * w, s * (W / 2 - w / 2), H / 2, 0, card); const f = t.group(g, s * W / 2, H, 0); f.rotation.z = -s * 0.5; t.box(f, 0.11, 0.012, D - 0.02, s * 0.052, 0, 0, card, 0.005); }
  t.box(g, 0.1, 0.028, 0.004, 0, H * 0.62, D / 2 + 0.002, '#4a2f17', 0); t.box(g, 0.06, H, 0.004, 0.13, H / 2, D / 2 + 0.001, '#e0b97e', 0);
  const things = t.group(g);
  const mug = t.group(things, -0.12, 0.22, 0.03); t.cyl(mug, 0.052, 0.048, 0.12, 0, 0.06, 0, '#f4f5f8'); t.cyl(mug, 0.054, 0.053, 0.03, 0, 0.075, 0, '#e0453a', 0); t.torus(mug, 0.03, 0.01, -0.056, 0.062, 0, '#f4f5f8', 0.004); t.cyl(mug, 0.044, 0.044, 0.004, 0, 0.121, 0, '#3a2315', 0);
  const plant = t.group(things, 0.115, 0.2, -0.02); t.cyl(plant, 0.052, 0.038, 0.09, 0, 0.045, 0, '#d2622f');
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.016 + 0.035 * hash(i), l = t.box(plant, 0.03, 0.1 + 0.07 * hash(i + 6), 0.012, Math.cos(a) * r, 0.14 + 0.02 * hash(i + 3), Math.sin(a) * r * 0.6, i % 2 ? '#3fae4d' : '#62cc58', 0.004); l.rotation.z = -Math.cos(a) * 0.5; l.rotation.x = Math.sin(a) * 0.3; }
  const photo = t.group(things, 0.0, 0.205, 0.045); photo.rotation.z = 0.12; t.box(photo, 0.12, 0.15, 0.022, 0, 0.075, 0, '#3a2b22');
  t.face(photo, t.canvas(192, 240, (x) => { x.fillStyle = '#8fd0ff'; x.fillRect(0, 0, 192, 240); x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(142, 52, 28, 0, 7); x.fill(); x.fillStyle = '#57b552'; x.fillRect(0, 170, 192, 70); for (const [px, col] of [[68, '#e8603c'], [126, '#3f6fd0']]) { x.fillStyle = col; x.fillRect(px - 24, 126, 48, 66); x.fillStyle = '#f0b98d'; x.beginPath(); x.arc(px, 104, 25, 0, 7); x.fill(); } }).tex, 0.1, 0.128, 0, 0.075, 0.0125);
  const file = t.group(things, 0.02, 0.1, -0.075); file.rotation.z = -0.1; t.box(file, 0.2, 0.3, 0.018, 0, 0.15, 0, '#2f6fd6'); t.box(file, 0.08, 0.035, 0.018, -0.05, 0.315, 0, '#2f6fd6'); t.box(file, 0.17, 0.02, 0.006, 0, 0.3, 0.012, '#ffffff', 0);
  return { obj: g, set(o = {}) { place(g, o); things.rotation.z = o.tilt ?? 0; return this; } };
}

// ---- wallClock -----------------------------------------------------------------------------------------------------------------
/** 0.6 wide wall clock, pos = centre. set({ pos, hours (float, 3.5 = half past three; both hands), blur 0..1 (hands smear) }) */
export function wallClock(K, { rim = '#c8452f', face = '#fbf4de', ink = '#1b1720' } = {}) {
  const t = tools(K), { T } = t, g = t.group(), R = 0.27;
  const body = t.cyl(g, 0.29, 0.29, 0.05, 0, 0, 0, rim, 0.008, 40); body.rotation.x = Math.PI / 2;
  t.torus(g, R, 0.026, 0, 0, 0.028, rim, 0.006);
  const c = t.canvas(512, 512, (x) => { x.fillStyle = face; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill(); x.translate(256, 256); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 54px Arial';
    for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillRect(i % 5 ? -2 : -6, -236, i % 5 ? 4 : 12, i % 5 ? 14 : 30); x.restore(); }
    for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6; x.fillText(String(n), Math.sin(a) * 165, -Math.cos(a) * 165); } });
  const d = t.mesh(new T.CircleGeometry(R - 0.012, 48), t.basic('#ffffff', { map: c.tex }), g, 0, 0, 0.027); d.material.color.setScalar(0.93);
  const hand = (w, len, z, col, op) => { const p = t.group(g, 0, 0, z); const m = new T.Mesh(new T.PlaneGeometry(w, len), t.basic(col, op < 1 ? { transparent: true, opacity: op, depthWrite: false } : {})); m.position.y = len / 2 - 0.03; p.add(m); return { p, m, op }; };
  const hr = hand(0.03, 0.16, 0.038, ink, 1), mn = hand(0.018, 0.235, 0.042, ink, 1);
  const ghosts = [...Array.from({ length: 9 }, (_, i) => ({ ...hand(0.018 + 0.004 * i, 0.235, 0.0405 - i * 0.0002, ink, 0.42 - i * 0.04), base: 'm', lag: (i + 1) * 0.2 })), ...Array.from({ length: 4 }, (_, i) => ({ ...hand(0.03, 0.16, 0.0345 - i * 0.0002, ink, 0.32 - i * 0.07), base: 'h', lag: (i + 1) * 0.11 }))];
  t.cyl(g, 0.018, 0.018, 0.02, 0, 0, 0.048, '#e8b33c', 0.004).rotation.x = Math.PI / 2;
  return { obj: g, set(o = {}) {
    place(g, o); const { hours = 10.17, blur = 0 } = o, h = -((hours % 12) / 12) * Math.PI * 2, m = -(((hours % 1) + 1) % 1) * Math.PI * 2, k = clamp(blur);
    hr.p.rotation.z = h; mn.p.rotation.z = m;
    for (const q of ghosts) { q.p.visible = k > 0.01; q.p.rotation.z = (q.base === 'm' ? m : h) + q.lag * k; q.m.material.opacity = q.op * k; }
    return this;
  } };
}

// ---- confetti --------------------------------------------------------------------------------------------------------------------
/** bright falling pieces in a w x h x d volume, pos = its centre. set({ pos, f (frame), k 0..1 (share of pieces shown) }) */
export function confetti(K, { n = 480, w = 2.2, h = 2.4, d = 1.4, size = 0.048, colors = ['#ff2a50', '#ffc400', '#17b84f', '#1496f0', '#9a3cf0', '#ff6a00', '#ff4fb0'], seed = 0 } = {}) {
  const t = tools(K), { T } = t, g = t.group(), im = new T.InstancedMesh(new T.BoxGeometry(size, size * 0.62, size * 0.1), new T.MeshBasicMaterial({ color: '#ffffff' }), n), o3 = new T.Object3D(), col = new T.Color();
  for (let i = 0; i < n; i++) im.setColorAt(i, col.set(colors[i % colors.length]).multiplyScalar(0.85));
  im.frustumCulled = false; g.add(im);
  return { obj: g, set(o = {}) {
    place(g, o); const { f = 0, k = 1 } = o; g.visible = g.visible && k > 0; im.count = Math.round(n * clamp(k));
    for (let i = 0; i < n; i++) {
      const a = hash(i + seed), b = hash(i + seed + 0.37), c = hash(i + seed + 0.71), v = 0.008 + 0.012 * hash(i * 3 + 1), y = h / 2 - ((((b * h + f * v) % h) + h) % h);
      o3.position.set((a - 0.5) * w + 0.05 * Math.sin(f * 0.09 + c * 20), y, (c - 0.5) * d); o3.rotation.set(f * (0.08 + 0.2 * a) + b * 6, f * (0.05 + 0.12 * c), a * 6 + 0.04 * f); o3.scale.setScalar(0.7 + 0.6 * hash(i + 9)); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix);
    }
    im.instanceMatrix.needsUpdate = true; return this;
  } };
}

// ---- carBoot ----------------------------------------------------------------------------------------------------------------------
/** rear of a small bright car seen from behind (1.16 wide, roof 1.04, rear bumper at pos z, body runs toward -z), hatch open, spare tire in the boot.
 *  set({ pos (ground point under the rear bumper), f (frame: body bounce + turning wheels), bounce 0..1 (strength), drive 0..1 (wheel speed), sheet 0..1 (grey dust sheet slides over the tire) })
 *  Shoot from above the sill: lens about 1.3 to 1.7 above the ground, looking at about 0.6. */
export function carBoot(K, { paint = '#ffc51f', trim = '#2b2f3a', sheetColor = '#a7a49b', open = 1 } = {}) {
  const t = tools(K), { T } = t, g = t.group(), car = t.group(g), body = t.lam(paint, 0.3), lining = t.lam('#565d6c', 0.3);
  // lower body: sill and bumper, boot floor, two flanks, rear seat back
  t.box(car, 1.1, 0.2, 0.1, 0, 0.27, -0.05, body, 0.01); t.box(car, 0.84, 0.08, 0.11, 0, 0.19, -0.01, trim, 0.008);
  t.box(car, 0.82, 0.05, 0.64, 0, 0.345, -0.42, lining, 0);
  for (const s of [-1, 1]) {
    t.box(car, 0.15, 0.4, 0.78, s * 0.475, 0.37, -0.45, body, 0.01);
    t.box(car, 0.12, 0.16, 0.012, s * 0.475, 0.46, -0.054, t.lam('#ff2f2f', 0.7), 0.008); t.box(car, 0.08, 0.04, 0.008, s * 0.475, 0.405, -0.046, t.lam('#ffd9a0', 0.5), 0);
    t.box(car, 0.09, 0.42, 0.12, s * 0.47, 0.75, -0.72, body, 0.009);
  }
  t.box(car, 0.82, 0.26, 0.08, 0, 0.49, -0.74, '#444b5a', 0.008); for (const x of [-0.21, 0.21]) t.box(car, 0.2, 0.11, 0.07, x, 0.67, -0.74, '#596173', 0.006);
  const glass = t.box(car, 0.85, 0.3, 0.02, 0, 0.79, -0.79, t.lam('#9fd8f5', 0.45), 0.006); glass.material.transparent = false;
  t.box(car, 1.05, 0.08, 0.5, 0, 0.99, -0.97, body, 0.01);
  t.box(car, 0.28, 0.08, 0.008, 0, 0.27, 0.006, '#f4f4f0', 0.005); t.cyl(car, 0.035, 0.035, 0.07, 0.34, 0.11, -0.02, '#8d929d', 0.006).rotation.x = Math.PI / 2;
  // hatch hinged at the roof edge (0 closed, 1 up and out over the lens side)
  const lid = t.group(car, 0, 0.98, -0.72);
  t.box(lid, 0.98, 0.1, 0.05, 0, -0.05, 0, body, 0.01); t.box(lid, 0.98, 0.14, 0.05, 0, -0.43, 0, body, 0.01); for (const s of [-1, 1]) t.box(lid, 0.1, 0.28, 0.05, s * 0.44, -0.23, 0, body, 0.008);
  t.box(lid, 0.78, 0.28, 0.02, 0, -0.23, 0, t.lam('#bfe9ff', 0.5), 0.004); t.box(lid, 0.2, 0.025, 0.02, 0, -0.45, -0.032, trim, 0);
  // wheels: tread blocks and hub spokes turn
  const wheels = [];
  for (const [x, z] of [[-0.5, -0.2], [0.5, -0.2], [-0.5, -1.0], [0.5, -1.0]]) {
    const w = t.group(car, x, 0.165, z); t.cyl(w, 0.165, 0.165, 0.15, 0, 0, 0, '#22232a', 0.008, 24).rotation.z = Math.PI / 2;
    const s = Math.sign(x);
    t.cyl(w, 0.085, 0.085, 0.02, s * 0.08, 0, 0, '#dfe3ea', 0.004).rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) t.box(w, 0.012, 0.155, 0.022, s * 0.094, 0, 0, '#6b7180', 0).rotation.x = i * Math.PI / 3;
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, b = t.box(w, 0.13, 0.014, 0.036, 0, Math.cos(a) * 0.168, Math.sin(a) * 0.168, '#6a6e7a', 0); b.rotation.x = a; }
    wheels.push(w);
  }
  // spare tire, lying in the boot and leaning toward the lens
  const TY = 0.485, TZ = -0.37, TILT = 0.5, tire = t.group(car, 0, TY, TZ); tire.rotation.x = TILT;
  t.torus(tire, 0.19, 0.078, 0, 0, 0, t.lam('#23242b', 0.25), 0.012).rotation.x = Math.PI / 2;
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, b = t.box(tire, 0.018, 0.014, 0.05, Math.cos(a) * 0.19, 0.074, Math.sin(a) * 0.19, '#4b4e58', 0); b.rotation.y = -a + Math.PI / 2; }
  t.cyl(tire, 0.115, 0.115, 0.07, 0, -0.005, 0, t.lam('#e6e9ef', 0.35), 0.008); t.cyl(tire, 0.035, 0.035, 0.09, 0, 0.0, 0, '#7d8494', 0.004);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; t.cyl(tire, 0.015, 0.015, 0.008, Math.cos(a) * 0.072, 0.034, Math.sin(a) * 0.072, '#2b2f3a', 0, 10); }
  // dust sheet: a draped grid rebuilt for each value of `sheet`
  const NX = 26, NZ = 26, sg = new T.PlaneGeometry(1, 1, NX, NZ), sm = new T.MeshLambertMaterial({ color: sheetColor, emissive: new T.Color(sheetColor), emissiveIntensity: 0.18, side: T.DoubleSide, vertexColors: true }), sheetMesh = t.mesh(sg, sm, car);
  const cols = new Float32Array(sg.attributes.position.count * 3); sg.setAttribute('color', new T.BufferAttribute(cols, 3));
  const edge = new T.Mesh(new T.BoxGeometry(1, 1, 1), t.basic(INK)); car.add(edge);
  const edgeSegs = Array.from({ length: NX }, () => { const m = new T.Mesh(edge.geometry, edge.material); car.add(m); return m; }); edge.visible = false;
  const drape = (x, z) => { const dz = (z - TZ) / Math.cos(TILT), r = Math.hypot(x, dz), top = TY - dz * Math.sin(TILT) + 0.105, inside = 1 - ss(0.24, 0.36, r); return lerp(0.385, top - 0.028 * (1 - ss(0.05, 0.14, r)), inside) + 0.009 * Math.sin(x * 34 + z * 11) * Math.sin(z * 23); };
  return { obj: g, set(o = {}) {
    place(g, o); const { f = 0, bounce = 1, drive = 1, sheet = 0 } = o, k = clamp(sheet);
    car.position.y = 0.012 * bounce * Math.abs(Math.sin(f * 0.42)); tire.position.y = TY + 0.014 * bounce * Math.max(0, Math.sin(f * 0.42 + 2.4)) * (k < 0.5 ? 1 : 0);
    lid.rotation.x = -1.95 * open + 0.02 * bounce * Math.sin(f * 0.42 + 1);
    for (const w of wheels) w.rotation.x = -f * 0.33 * drive;
    const zb = -0.69, ze = lerp(zb, -0.07, k), p = sg.attributes.position;
    sheetMesh.visible = k > 0.01;
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const id = j * (NX + 1) + i, x = (i / NX - 0.5) * 0.78, z = lerp(zb, ze, j / NZ), y = drape(x, z) + 0.006 * (1 - k) * Math.sin(i * 1.3) * (j / NZ);
      p.setXYZ(id, x, y, z); const shade = 0.86 + 0.2 * Math.sin(x * 21 + z * 9) ** 2 - (j === NZ || i === 0 || i === NX ? 0.5 : 0); cols[id * 3] = cols[id * 3 + 1] = cols[id * 3 + 2] = shade;
    }
    p.needsUpdate = true; sg.attributes.color.needsUpdate = true; sg.computeVertexNormals(); sg.computeBoundingSphere();
    edgeSegs.forEach((m, i) => { m.visible = k > 0.01; const x0 = (i / NX - 0.5) * 0.78, x1 = ((i + 1) / NX - 0.5) * 0.78, y0 = drape(x0, ze), y1 = drape(x1, ze); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, ze); m.scale.set(Math.hypot(x1 - x0, y1 - y0) + 0.003, 0.012, 0.012); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); });
    return this;
  } };
}

// ---- verseBoard -----------------------------------------------------------------------------------------------------------------
/** solid cream board w x h with a dark border, pos = centre. set({ pos, lines ['..'], lit [0..1 per line] (warm highlight behind that line) }) */
export function verseBoard(K, { w = 1.5, h = 1.5, lines = ['LINE ONE', 'LINE TWO'], bg = CREAM, ink = '#1d1713', border = '#2a1c14', warm = '255,184,60', res = 1200, font = '900 %px Georgia, "Times New Roman", serif' } = {}) {
  const t = tools(K), g = t.group(), CW = res, CH = Math.round(res * h / w), c = t.canvas(CW, CH);
  let cur = lines, lit = [], key = null;
  const draw = () => {
    const k = JSON.stringify([cur, lit.map((v) => Math.round(clamp(v ?? 0) * 40))]); if (k === key) return; key = k; const x = c.cx;
    x.fillStyle = bg; x.fillRect(0, 0, CW, CH); x.strokeStyle = border; x.lineWidth = CW * 0.04; x.strokeRect(CW * 0.02, CW * 0.02, CW * 0.96, CH - CW * 0.04); x.lineWidth = CW * 0.006; x.strokeRect(CW * 0.058, CW * 0.058, CW * 0.884, CH - CW * 0.116);
    const lh = Math.min(CH * 0.82 / cur.length, CH * 0.2), set = (s) => { x.font = font.replace('%', s.toFixed(1)); };
    let fs = lh * 0.72; set(fs); const wide = Math.max(1, ...cur.map((l) => x.measureText(l).width)); if (wide > CW * 0.8) { fs *= CW * 0.8 / wide; set(fs); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    cur.forEach((l, i) => { const y = CH / 2 + (i - (cur.length - 1) / 2) * lh, a = clamp(lit[i] ?? 0); if (a > 0.005) { const bw = x.measureText(l).width + fs * 0.7; x.fillStyle = `rgba(${warm},${a})`; x.beginPath(); x.roundRect((CW - bw) / 2, y - lh * 0.46, bw, lh * 0.92, lh * 0.2); x.fill(); } x.fillStyle = ink; x.fillText(l, CW / 2, y + fs * 0.04); });
    c.tex.needsUpdate = true;
  };
  t.box(g, w, h, 0.05, 0, 0, -0.027, border, 0.008); t.face(g, c.tex, w - 0.012, h - 0.012, 0, 0, 0.002);
  draw();
  return { obj: g, set(o = {}) { place(g, o); if (o.lines) cur = o.lines; lit = o.lit ?? []; draw(); return this; } };
}

// ---- tv ---------------------------------------------------------------------------------------------------------------------------
/** big flat TV on a foot (w x h, screen centre 0.12 + h/2 above pos). Screen faces +z: ry = PI shows the back, ry = +-PI/2 the side.
 *  set({ pos (foot), glow 0..1 (screen light and halo), f (picture flicker) }) */
export function tv(K, { w = 1.15, h = 0.68, frame = '#191b22', shell = '#353a47', glowColor = '#7fc4ff', light = true, lightI = 0.5 } = {}) {
  const t = tools(K), { T } = t, g = t.group(), cy = 0.12 + h / 2, c = t.canvas(384, Math.round(384 * h / w));
  let key = null;
  const draw = (f, a) => {
    const k = `${f}|${Math.round(a * 30)}`; if (k === key) return; key = k; const x = c.cx, W = c.w, H = c.h;
    x.fillStyle = '#0a0d14'; x.fillRect(0, 0, W, H); if (a > 0.005) { x.globalAlpha = a; const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#dff3ff'); gr.addColorStop(1, glowColor); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) { x.fillStyle = ['#ff9a5c', '#ffffff', '#5fd19a', '#c58bff', '#ffd75c'][i]; const px = ((hash(i) * W + f * (1.5 + i)) % (W + 90)) - 45; x.beginPath(); x.arc(px, H * (0.3 + 0.5 * hash(i + 7)), H * (0.08 + 0.08 * hash(i + 3)), 0, 7); x.fill(); } x.globalAlpha = 1; }
    c.tex.needsUpdate = true;
  };
  t.box(g, w + 0.05, h + 0.05, 0.045, 0, cy, 0, frame, 0.009);
  t.face(g, c.tex, w - 0.01, h - 0.01, 0, cy, 0.0235).material.color.setScalar(0.74);
  t.box(g, w * 0.84, h * 0.72, 0.05, 0, cy - h * 0.06, -0.047, shell, 0.008); t.box(g, w * 0.5, h * 0.3, 0.03, 0, cy - h * 0.2, -0.084, shell, 0.006);
  for (let i = 0; i < 6; i++) t.box(g, w * 0.5, 0.014, 0.008, 0, cy + h * 0.22 - i * 0.035, -0.075, '#14161c', 0);
  for (const x of [-1, 1]) for (const y of [-1, 1]) t.cyl(g, 0.012, 0.012, 0.01, x * w * 0.17, cy + y * h * 0.14 - h * 0.06, -0.075, '#8b92a3', 0, 10).rotation.x = Math.PI / 2;
  t.box(g, 0.02, 0.36, 0.02, w * 0.2, cy - h * 0.5, -0.1, '#0e0f13', 0).rotation.z = 0.25;
  t.box(g, 0.09, 0.14, 0.05, 0, 0.09, -0.05, shell, 0.007); t.box(g, 0.46, 0.03, 0.24, 0, 0.015, -0.02, frame, 0.008);
  // a flat sheet inside the case, not a sprite: it only shows round the edges, from the front or the back
  const halo = new T.Mesh(new T.PlaneGeometry(w * 1.45, h * 1.7), new T.MeshBasicMaterial({ map: t.radial('140,200,255'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })); halo.position.set(0, cy, -0.01); g.add(halo);
  const lamp = light ? new T.PointLight(glowColor, 0, 1.8, 2) : null; if (lamp) { lamp.position.set(0, cy, 0.3); g.add(lamp); }
  return { obj: g, set(o = {}) {
    place(g, o); const { glow = 1, f = 0 } = o, a = clamp(glow), fl = 1 + 0.08 * Math.sin(f * 0.9) + 0.06 * Math.sin(f * 2.3); draw(f, a); halo.material.opacity = 0.5 * a * fl; halo.visible = a > 0.01; if (lamp) lamp.intensity = lightI * a * fl;
    return this;
  } };
}
