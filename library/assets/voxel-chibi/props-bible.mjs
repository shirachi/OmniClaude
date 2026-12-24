// voxel-chibi bible-story props (browser, engine3d): pieces lifted from bridge-not-fence (_road2.mjs), jesus-wept (_bethany2.mjs) and through-silvanus (_scribe2.mjs).
// Use inside a perf's extras(S, W), next to props.js:
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { gate, board, openBible } from '../../../library/assets/voxel-chibi/props-bible.mjs';
//   export async function extras(S, W) { const K = kit(S, W), gt = gate(K, { text: 'COME IN' }); return (f) => { gt.set({ pos: [0, -0.8, 0], open: 0.5 }); }; }
// Contract: every builder is name(K, options) -> { obj, set({ pos, s, rx, ry, rz, show, ... }) }. Options = look (colours, sizes, text), set = placement and state.
// pos is the prop's base centre unless noted; set({}) keeps the last position. Pure: call set() every frame. Sizes in chibi metres. README.md has the table.
const G = -0.8;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };

function tools(K) {
  const T = K.T, lam = (c, e = 0.3) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c), emissiveIntensity: e });
  const box = (par, w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const group = (par = K.stage) => { const g = new T.Group(); par.add(g); return g; };
  const canvas = (W, H) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = Math.round(H); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; return { cx: cv.getContext('2d'), tex, W, H: cv.height }; };
  return { T, lam, box, group, canvas };
}
/** shared placement: pos (kept when omitted), uniform scale s, rotation rx ry rz (YXZ), show */
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }
/** sign from props.js re-parented into par; its origin is the board's bottom centre */
function signIn(K, par, o) { const sg = K.sign({ pos: [0, 0, 0], post: 0, fit: true, res: 1024, thick: 0.02, font: '900 120px Arial', ...o }); par.add(sg.obj); return sg; }

// ---- road (bridge-not-fence) -------------------------------------------------------------------------------------------
/** n-picket gate hinged at pos, leaf runs along local +x (n * 0.09 m); a small word plate on a post (text null = none).
 *  set({ pos (hinge foot), ry, s, open 0..1 (1 = swung 80 deg), text, flip (plate turns 0..1 = one full spin), plate, show }) */
export function gate(K, { text = 'TEXT', n = 3, picket = '#f4f1e6', post = '#d8d2c2', bg = '#f7efd8', ink = '#7a1d1d' } = {}) {
  const t = tools(K), g = t.group(), leaf = t.group(g), m = t.lam(picket, 0.35), L = n * 0.09;
  for (let i = 0; i < n; i++) { t.box(leaf, 0.05, 0.27, 0.024, 0.045 + i * 0.09, 0.135, 0, m); t.box(leaf, 0.035, 0.035, 0.024, 0.045 + i * 0.09, 0.27, 0, m).rotation.z = Math.PI / 4; }
  for (const y of [0.07, 0.2]) t.box(leaf, L, 0.024, 0.018, L / 2, y, -0.018, m);
  let pl = null, sg = null, pst = null, cur = text;
  if (text != null) { pst = t.box(leaf, 0.02, 0.14, 0.02, L / 2, 0.33, -0.03, post); pl = t.group(leaf); pl.position.set(L / 2, 0.44, -0.01); sg = signIn(K, pl, { text, w: 0.3, h: 0.1, bg, ink, font: '900 150px Arial' }); sg.obj.position.y = -0.05; }
  return { obj: g, sign: sg, set(o = {}) { place(g, o); leaf.rotation.y = 1.4 * (o.open ?? 0);
    if (pl) { pl.visible = pst.visible = o.plate ?? true; pl.rotation.x = 2 * Math.PI * (o.flip ?? 0); if (o.text !== undefined) cur = o.text; sg.set(cur); } return this; } };
}
/** n gold coins standing side by side (faces to +z), pos = centre. set({ pos, s, ry, k 0..1 (drop-in pop), show }) */
export function coins(K, { n = 2, r = 0.028, color = '#e2b443', glow = 0.55 } = {}) {
  const t = tools(K), T = t.T, g = t.group(), inner = t.group(g), m = t.lam(color, glow);
  const cs = Array.from({ length: n }, (_, i) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, 0.008, 18), m); c.rotation.x = Math.PI / 2; c.position.set((i - (n - 1) / 2) * 0.05, i * 0.012, 0); c.castShadow = true; inner.add(c); return c; });
  return { obj: g, set(o = {}) { const k = o.k ?? 1; place(g, { ...o, show: (o.show ?? true) && k > 0.01 }); inner.position.y = 0.05 * (1 - clamp(k)); cs.forEach((c) => c.scale.setScalar(lerp(0.6, 1, outBack(k)))); return this; } };
}
/** flat X of two crossed bars (stamp it across a plate), pos = centre. set({ pos, s (0 hides), ry, show }) */
export function xMark(K, { len = 0.78, thick = 0.055, d = 0.02, angle = 0.2, color = '#6d6f76', glow = 0.45 } = {}) {
  const t = tools(K), g = t.group(), m = t.lam(color, glow);
  for (const s of [-1, 1]) t.box(g, len, thick, d, 0, 0, 0, m).rotation.z = s * angle;
  return { obj: g, set(o = {}) { place(g, { ...o, show: (o.show ?? true) && (o.s ?? 1) > 0.01 }); return this; } };
}
/** low roadside stone [w, h, d] with a paler top, lit a little from within so it never reads black. set({ pos, s, ry, show }) */
export function stone(K, { size = [0.3, 0.13, 0.2], color = '#e3cf9c', top = '#efdfb2', glow = 0.45 } = {}) {
  const t = tools(K), g = t.group(), [w, h, d] = size;
  t.box(g, w, h, d, 0, h / 2, 0, t.lam(color, glow)); t.box(g, w * 0.9, 0.012, d * 0.9, 0, h + 0.006, 0, t.lam(top, glow + 0.05));
  g.position.set(0, G, 0);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}
/** measuring rod lying on the ground along local +x, brass tip at +x. set({ pos (centre on the floor), ry, rz (tilt while falling), s, show }) */
export function groundRod(K, { len = 0.62, r = 0.022, color = '#7a5232', tip = '#c9a24a' } = {}) {
  const t = tools(K), g = t.group();
  t.box(g, len, r, r, 0, r / 2, 0, t.lam(color, 0.3)); t.box(g, 0.05, r + 0.008, r + 0.008, len / 2, (r + 0.008) / 2, 0, t.lam(tip, 0.35));
  g.position.set(0, G, 0);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}

// ---- grief (jesus-wept) ------------------------------------------------------------------------------------------------
/** thin dark crack growing along a ground polyline pts [[x, z], ...] (local to pos), with seeded side twigs.
 *  set({ pos (default [0, G, 0]), ry, s, k 0..1 grown, show }); .total = path length (m) */
export function crack(K, { pts = [[0, 0], [0.08, -0.35], [-0.04, -0.7], [0.12, -1.05], [0.05, -1.4]], seed = 1, w = 0.016, seg = 0.05, jit = 0.025, twigs = 5, lift = 0.027, color = '#16110d' } = {}) {
  const T = K.T, mat = new T.MeshBasicMaterial({ color }), geo = new T.BoxGeometry(1, 1, 1), g = new T.Group(); K.stage.add(g); g.position.set(0, G, 0);
  const P = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, n = Math.max(1, Math.round(L / seg));
    for (let j = 0; j < n; j++) { const u = j / n, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, e = j === 0 && i === 0 ? 0 : jit * (hash(seed * 31 + P.length * 1.7) - 0.5) * 2; P.push([lerp(a[0], b[0], u) + nx * e, lerp(a[1], b[1], u) + nz * e]); } }
  P.push(pts[pts.length - 1]);
  const segs = []; let tot = 0;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a, b, L, s0: tot, wd: w * (0.7 + 0.6 * hash(seed + i * 3.3)) }); tot += L; }
  const nm = segs.length;
  for (let k = 0; k < twigs && nm > 0; k++) { const h = hash(seed * 7 + k * 5.1), i = nm > 4 ? 2 + Math.floor(h * (nm - 4)) : Math.floor(h * nm), s = segs[i], d = hash(seed + k * 9.7) < 0.5 ? 1 : -1, ang = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) + d * (0.6 + 0.5 * hash(k + seed)), L = 0.06 + 0.08 * hash(k * 2.2 + seed);
    segs.push({ a: s.b, b: [s.b[0] + Math.cos(ang) * L, s.b[1] + Math.sin(ang) * L], L, s0: s.s0 + s.L, wd: w * 0.55, twig: true }); }
  const ms = segs.map((s) => { const m = new T.Mesh(geo, mat); m.rotation.y = -Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]); g.add(m); return m; });
  return { obj: g, total: tot, set(o = {}) { const show = place(g, o), head = clamp(o.k ?? 1) * tot;
    segs.forEach((s, i) => { const m = ms[i], u = s.twig ? clamp((head - s.s0) / 0.12) : clamp((head - s.s0) / (s.L || 1e-6)); m.visible = show && u > 0.001; if (!m.visible) return;
      const L = s.L * u; m.position.set(s.a[0] + ((s.b[0] - s.a[0]) * u) / 2, lift, s.a[1] + ((s.b[1] - s.a[1]) * u) / 2); m.scale.set(L + s.wd * 0.6, 0.004, s.wd); }); return this; } };
}
/** lecture board on a small easel, optional painted clock face top-left (hands = [minute, hour] angles, rad).
 *  set({ pos (easel foot), ry, s, pop 0..1 (squash-stretch pop-in), tip 0..1 (falls flat backwards), text, show }); .top = board top height */
export function board(K, { w = 0.44, h = 0.3, legs = 0.34, text = 'TEXT', bg = '#f6efdc', ink = '#1a1614', wood = '#6a4a30', clock = true, face = '#fffaf0', rim = '#b8322a', hands = [0, -Math.PI * 5 / 6] } = {}) {
  const t = tools(K), T = t.T, g = t.group(), hinge = t.group(g), wm = t.lam(wood, 0.3);
  for (const s of [-1, 1]) { const l = new T.Mesh(new T.BoxGeometry(0.03, legs + h * 0.6, 0.03), wm); l.position.set(s * w * 0.36, (legs + h * 0.6) / 2, 0.01); l.castShadow = true; hinge.add(l); }
  const back = new T.Mesh(new T.BoxGeometry(0.03, legs + h * 0.4, 0.03), wm); back.position.set(0, (legs + h * 0.4) / 2 - 0.02, -0.12); back.rotation.x = 0.35; hinge.add(back);
  const sg = signIn(K, hinge, { text, w, h, bg, ink, thick: 0.025 }); sg.obj.position.set(0.035, legs, 0.03);
  if (clock) { const fc = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.012, 20), new T.MeshBasicMaterial({ color: face })); fc.rotation.x = Math.PI / 2; fc.position.set(-w / 2 + 0.03, legs + h - 0.01, 0.05); hinge.add(fc);
    const rr = new T.Mesh(new T.TorusGeometry(0.06, 0.01, 6, 20), new T.MeshBasicMaterial({ color: rim })); rr.position.copy(fc.position); rr.position.z += 0.004; hinge.add(rr);
    [0.04, 0.032].forEach((len, i) => { const hd = new T.Mesh(new T.BoxGeometry(0.008, len, 0.004), new T.MeshBasicMaterial({ color: ink })); hd.geometry.translate(0, len / 2, 0); hd.position.set(fc.position.x, fc.position.y, fc.position.z + 0.01); hd.rotation.z = hands[i] ?? 0; hinge.add(hd); }); }
  let cur = text;
  return { obj: g, sign: sg, top: legs + h, set(o = {}) { const pop = clamp(o.pop ?? 1); place(g, { ...o, show: (o.show ?? true) && pop > 0.01 });
    const s = Math.max(0.01, outBack(pop, 2.2)), sq = pop < 1 ? 1 + 0.12 * Math.sin(pop * Math.PI) : 1; hinge.scale.set(s / sq, s * sq, s);
    hinge.rotation.x = (Math.PI / 2 - 0.06) * (o.tip ?? 0); if (o.text !== undefined) cur = o.text; sg.set(cur); return this; } };
}
/** a drop landing: falls for 8 f before f = 0, then wet spot + ring + n droplets, closed form in f (frames from impact).
 *  set({ pos (impact point on the surface), f, s, ry, show }) */
export function splash(K, { n = 9, seed = 0, spot = '#5f6b74', ring = '#d8f0ff', drop = '#cfeeff', droplet = '#bfe6ff', fall = 1.5 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const sp = new T.Mesh(new T.CylinderGeometry(1, 1, 0.002, 24), new T.MeshBasicMaterial({ color: spot, transparent: true, opacity: 0.7, depthWrite: false })); g.add(sp);
  const rg = new T.Mesh(new T.TorusGeometry(1, 0.08, 4, 28), new T.MeshBasicMaterial({ color: ring, transparent: true, depthWrite: false })); rg.rotation.x = Math.PI / 2; g.add(rg);
  const dm = new T.MeshBasicMaterial({ color: droplet }), ds = Array.from({ length: n }, () => { const m = new T.Mesh(new T.BoxGeometry(0.008, 0.008, 0.008), dm); g.add(m); return m; });
  const dr = new T.Mesh(new T.SphereGeometry(0.011, 10, 8), new T.MeshBasicMaterial({ color: drop })); dr.scale.set(1, 1.6, 1); g.add(dr);
  return { obj: g, set(o = {}) { place(g, o); const f = o.f ?? 0, t = f / 30;
    dr.visible = f < 0 && f > -8; dr.position.set(0, 0.02 + fall * t * t * 2.45, 0);
    const k = outBack(clamp(f / 5)); sp.visible = f >= 0; sp.position.y = 0.001; sp.scale.set(0.012 + 0.03 * k, 1, 0.012 + 0.026 * k);
    const rk = clamp(f / 14); rg.visible = f >= 0 && f < 14; rg.position.y = 0.003; rg.scale.setScalar(0.01 + 0.07 * (1 - (1 - rk) ** 2)); rg.material.opacity = 0.8 * (1 - rk);
    ds.forEach((m, i) => { const a = hash(i * 3.7 + seed * 17) * Math.PI * 2, v = 0.25 + 0.3 * hash(i * 1.3 + seed * 17), vy = 0.6 + 0.5 * hash(i * 5.1 + seed * 17), yy = vy * t - 4.9 * t * t;
      m.visible = f >= 0 && yy > 0; m.position.set(Math.cos(a) * v * t, yy, Math.sin(a) * v * t); }); return this; } };
}
/** solid word plate (a word and its gloss, dark on cream) that can turn square to the camera. pos = centre.
 *  set({ pos, cam (turns to cam.pos, overrides ry), ry, s (0 hides), text, show }) */
export function textPlate(K, { text = 'WORD\nmeaning', w = 0.5, h = 0.24, bg = '#f4ecd6', ink = '#1c1712', font = '900 120px Arial' } = {}) {
  const t = tools(K), g = t.group(), sg = signIn(K, g, { text, w, h, bg, ink, font, thick: 0.025 }); sg.obj.position.y = -h / 2; let cur = text;
  return { obj: g, sign: sg, set(o = {}) { place(g, { ...o, show: (o.show ?? true) && (o.s ?? 1) > 0.01 });
    if (o.cam) g.rotation.set(0, Math.atan2(o.cam.pos[0] - g.position.x, o.cam.pos[2] - g.position.z), 0); if (o.text !== undefined) cur = o.text; sg.set(cur); return this; } };
}

// ---- scriptorium (through-silvanus) ------------------------------------------------------------------------------------
/** open book lying flat: cover, two cream pages with seeded ink lines, an optional dark verse tag (null = none) with a warm additive glow under it.
 *  pos = the page surface at the spine centre (put it on a table top). set({ pos, ry, s, warm 0..1, show }); .line = tag spot (local) */
export function openBible(K, { w = 0.66, d = 0.46, cover = '#5a2a1a', paper = '#f1e2bd', ink = '#3a2a1c', lines = [11, 6], lit = 0.45, seed = 11,
  tag = 'TEXT', tagAt = [0.16, 0.06], tagW = 0.1, tagH = 0.045, tagBg = '#1d1a24', tagInk = '#fbf0d6', tagEdge = '#e0b860', warmColor = '#ffd27a' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), pw = (w - 0.06) / 2, pd = d - 0.04;
  t.box(g, w, 0.03, d, 0, -0.012, 0, t.lam(cover, 0.3));
  [-1, 1].forEach((side, p) => { const c = t.canvas(512, 662), x = c.cx, n = lines[p] ?? 6, y0 = p ? 110 : 150; x.fillStyle = paper; x.fillRect(0, 0, 512, 662); x.strokeStyle = 'rgba(150,110,60,.5)'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 652);
    x.strokeStyle = ink; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const y = y0 + i * 42, x1 = i === n - 1 ? 300 : 462 - 40 * hash(i + seed + p); x.beginPath(); for (let s = 0; s <= 40; s++) { const xx = lerp(50, x1, s / 40), yy = y + 6 * Math.sin(s * 0.75 + i); s ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
    c.tex.needsUpdate = true; const top = new T.MeshLambertMaterial({ map: c.tex, emissive: new T.Color('#ffffff'), emissiveMap: c.tex, emissiveIntensity: lit }), edge = t.lam('#e4d2a8', 0.2);
    const m = new T.Mesh(new T.BoxGeometry(pw, 0.006, pd), [edge, edge, top, edge, edge, edge]); m.position.set(side * (pw / 2 + 0.005), 0.006, 0); m.rotation.z = -side * 0.05; m.castShadow = m.receiveShadow = true; g.add(m); });
  const line = [tagAt[0], 0.02, tagAt[1]];
  if (tag != null) { const c = t.canvas(512, (512 * tagH) / tagW), x = c.cx, a = c.W, b = c.H; x.fillStyle = tagBg; x.fillRect(0, 0, a, b); x.strokeStyle = tagEdge; x.lineWidth = b * 0.06; x.strokeRect(b * 0.05, b * 0.05, a - b * 0.1, b * 0.9);
    let fs = b * 0.62; x.font = `900 ${fs}px Arial`; const tw = x.measureText(tag).width; if (tw > a * 0.86) { fs *= (a * 0.86) / tw; x.font = `900 ${fs}px Arial`; } x.fillStyle = tagInk; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tag, a / 2, b / 2 + fs * 0.04); c.tex.needsUpdate = true;
    const tg = t.group(g); tg.position.set(...line); tg.rotation.x = -Math.PI / 2; t.box(tg, tagW, tagH, 0.012, 0, 0, -0.007, new T.MeshBasicMaterial({ color: tagBg, toneMapped: false }));
    const pm = new T.Mesh(new T.PlaneGeometry(tagW, tagH), new T.MeshBasicMaterial({ map: c.tex, toneMapped: false })); tg.add(pm); }
  const gc = t.canvas(128, 128), gr = gc.cx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gc.cx.fillStyle = gr; gc.cx.fillRect(0, 0, 128, 128); gc.tex.needsUpdate = true;
  const halo = new T.Sprite(new T.SpriteMaterial({ map: gc.tex, color: warmColor, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); halo.renderOrder = 3; halo.position.set(line[0], 0.008, line[2]); g.add(halo);
  return { obj: g, line, set(o = {}) { place(g, o); const wk = clamp(o.warm ?? 1); halo.visible = tag != null && wk > 0.01; halo.scale.setScalar(2 * (0.12 + 0.03 * wk)); halo.material.opacity = 0.3 * wk; return this; } };
}
/** small billboard icons (glowing oil lamp, optionally over a speaker + writer pair) that pop in one by one: put them on a wall map.
 *  spots = [[x, y, z], ...] local to pos. set({ pos, ry, s, f, at: [pop frame per icon] (missing = hidden), show }); .pos = spots */
export function lampIcons(K, { spots = [[-0.3, 0, 0], [0, 0.06, 0], [0.3, 0, 0]], size = 0.15, figures = true, flame = '#ffc24a', bowl = '#7a3c14', base = '#1d1a24', edge = '#e0b860', figure = '#fbf0d6' } = {}) {
  const t = tools(K), T = t.T, g = t.group(), c = t.canvas(256, 256), x = c.cx;
  const r = x.createRadialGradient(128, 96, 0, 128, 96, 110); r.addColorStop(0, 'rgba(255,214,110,.95)'); r.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256);
  if (figures) { x.fillStyle = base; x.beginPath(); x.roundRect(40, 150, 176, 84, 18); x.fill(); x.strokeStyle = edge; x.lineWidth = 6; x.stroke(); }
  x.fillStyle = bowl; x.beginPath(); x.ellipse(128, 118, 44, 16, 0, 0, 7); x.fill(); x.fillStyle = flame; x.beginPath(); x.moveTo(128, 56); x.quadraticCurveTo(152, 98, 128, 108); x.quadraticCurveTo(104, 98, 128, 56); x.fill();
  if (figures) { x.strokeStyle = x.fillStyle = figure; x.lineWidth = 7; x.lineCap = 'round';
    x.beginPath(); x.arc(88, 172, 11, 0, 7); x.fill(); x.beginPath(); x.moveTo(88, 184); x.lineTo(88, 214); x.moveTo(88, 192); x.lineTo(108, 186); x.stroke();
    x.beginPath(); x.arc(160, 180, 11, 0, 7); x.fill(); x.beginPath(); x.moveTo(160, 192); x.lineTo(160, 214); x.lineTo(180, 214); x.moveTo(160, 200); x.lineTo(186, 196); x.lineTo(196, 186); x.stroke(); }
  c.tex.needsUpdate = true;
  const ms = spots.map(([sx, sy, sz]) => { const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: c.tex, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(sx, sy, sz + 0.004); m.renderOrder = 4; g.add(m); return m; });
  return { obj: g, pos: spots, set(o = {}) { const show = place(g, o), f = o.f ?? 0, at = o.at ?? [];
    ms.forEach((m, i) => { const k = at[i] == null || f < at[i] ? 0 : outBack((f - at[i]) / 7, 2.4); m.visible = show && k > 0.01; m.scale.setScalar(Math.max(0.01, k * (1 + 0.04 * Math.sin((f + i * 13) * 0.18)))); }); return this; } };
}
