// @reel prize-third-place
// props-podium.mjs: podium, clay cylinder, history book, eraser, MADE UP plate, dig shovel, pith helmet (browser, engine3d). Proof: reels/_set_ptp_pprops_proof.
//
// HOW TO USE (perf file)
//   import { kit } from '../../../library/assets/voxel-chibi/props.js';
//   import { podium, clayCylinder, historyBook, eraser, madeUpPlate, digShovel, helmetOn } from '../../../library/assets/voxel-chibi/props-podium.mjs';
//   export function extras(S, W) { const K = kit(S, W), po = podium(K); return (f, ps, c) => { po.set({ pos: [0, -0.8, 0], chair: 1, note: 1 }); }; }
// Contract: name(K, opts) -> { obj, set() }. set() is pure: call it every frame with everything. Chibi metres, ground y -0.8. All self-lit.
//   podium        2.58 wide, 0.72 deep. 1 middle (step 0.55), 2 screen left (0.36), 3 screen right (0.22). pos = ground centre.
//     set({ pos, ry, s, show, chair 0..1 (gold throne pops in on 1, with the empty sandals), note 0..1 (BACK LATER on the throne),
//           flip: [a, b, c] 0..1 each (name signs 1 2 3: blank -> DAD / ME / FREE), or one number = sign 3 only (1 and 2 named),
//           lit3 0..1 (warm spotlight on step 3), hook (boolean: the gold stand on step 3, default true) })
//     .top(n)  world point a character stands on (step 1, 2 or 3).   .hook  world point the chain and medal hang from.
//     The three steps stand on a 0.27 plinth that carries the name signs, so the step tops are 0.82 / 0.63 / 0.49 above pos: always use .top(n).
//     All three fit the frame square on at about dist 7.2, h 1.7, lookH 0.35 (fov 40): signs then stay above y 1120.
//   clayCylinder({ len })  barrel of baked clay lying along x. set({ pos (bottom centre), ry, s, turn (revolutions about its axis), glow 0..1, name 0..1 (BELSHAZZAR plate), show })
//   historyBook   standing page 3.4 x 5. set({ pos (bottom centre of the page), ry, s, dashed 0..1 (dashed outline chibi in the empty frame), show })
//     .floor('nab' | 'empty') world point to stand a chibi on;  BOOK holds the local numbers. A chibi of pose size 1.0-1.15 fits either frame.
//   eraser        set({ pos (centre of the rubbing end), rz, ry, s, f, crumbs 0..1 (crumbs fly and pile), show })
//   madeUpPlate   set({ pos (bottom centre), k 0..1 (pop), rz, ry, s, show })
//   digShovel     wooden, 0.8 long. set({ pos (blade tip), rz (lean), ry, s, sand 0..1 (one throw of sand, give it 14-20 f linear), dir (+1 right, -1 left), show })
//   helmetOn      1850s pith helmet with neck cloth for rig `nate` (hides his modern sunglasses). set({ pose: ps.consul, cam: c, dy, show, scarf (default true: neckerchief over his modern headphones) })
const D2R = Math.PI / 180, G = -0.8;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const outBack = (k, o = 1.70158) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const canvasTex = (T, w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
/** self-lit material with a fixed soft key from the upper left of the lens */
function shade(T, o = {}) {
  const m = new T.MeshBasicMaterial({ fog: false, ...o });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHN;').replace('#include <begin_vertex>', `#include <begin_vertex>
 vec3 hn = normal;
 #ifdef USE_INSTANCING
 hn = mat3(instanceMatrix) * hn;
 #endif
 vHN = mat3(viewMatrix) * mat3(modelMatrix) * hn;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHN;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 0.52 + 0.56 * max(0., dot(normalize(vHN), vec3(-0.42, 0.6, 0.68)));');
  };
  m.customProgramCacheKey = () => 'ptpshade'; return m;
}
const INK = '#160b08';
const flat = (T, color, o = {}) => new T.MeshBasicMaterial({ color, fog: false, ...o });
/** mesh + a dark back-face shell as outline. geo is centred; t = outline thickness */
function inked(T, geo, mat, t = 0.009, ink = INK) {
  geo.computeBoundingBox(); const b = geo.boundingBox, c = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3());
  const g = new T.Group(), m = new T.Mesh(geo, mat), o = new T.Mesh(geo.clone().translate(-c.x, -c.y, -c.z), flat(T, ink, { side: T.BackSide }));
  o.position.copy(c); o.scale.set(1 + 2 * t / Math.max(d.x, 0.01), 1 + 2 * t / Math.max(d.y, 0.01), 1 + 2 * t / Math.max(d.z, 0.01)); m.castShadow = true; g.add(m, o); return g;
}
/** box with its base centre at (x, y, z) */
const boxAt = (T, par, w, h, d, x, y, z, color, t = 0.009) => { const g = inked(T, new T.BoxGeometry(w, h, d), shade(T, { color }), t); g.position.set(x, y + h / 2, z); par.add(g); return g; };
const glowTex = (T) => canvasTex(T, 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.25, 0.55], [0.6, 0.15], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const additive = (T, o) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, ...o });
/** solid plate with big text. Group origin = bottom centre, front face at +z */
function plate(T, { text, w, h, bg = '#fbf0d4', ink = INK, edge = '#e0a93a', font = '900', gain = 0.87, frame = true }) {
  const tex = canvasTex(T, 1024, Math.max(64, Math.round(1024 * h / w)), (c, a, b) => {
    c.fillStyle = bg; c.fillRect(0, 0, a, b); const lw = Math.max(8, b * 0.05);
    if (frame) { c.strokeStyle = ink; c.lineWidth = lw; c.strokeRect(lw * 1.2, lw * 1.2, a - 2.4 * lw, b - 2.4 * lw); }
    if (!text) return;
    const lines = text.split('\n'), lh = (b * 0.84) / lines.length; let fs = lh * 1.08; c.font = `${font} ${fs}px Arial`; const mw = Math.max(...lines.map((l) => c.measureText(l).width)); if (mw > a * 0.86) { fs *= a * 0.86 / mw; c.font = `${font} ${fs}px Arial`; }
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const cap = c.measureText('H').actualBoundingBoxAscent, step = Math.min(lh, cap * 1.3);
    lines.forEach((l, i) => c.fillText(l, a / 2, b / 2 + (i - (lines.length - 1) / 2) * step + cap / 2));
  });
  const g = new T.Group(), k = new T.Color(gain, gain, gain), side = flat(T, new T.Color(edge).multiply(k)), front = flat(T, k, { map: tex });
  const m = new T.Mesh(new T.BoxGeometry(w, h, 0.03), [side, side, side, side, front, side]); m.position.y = h / 2; m.castShadow = true; g.add(m);
  const rim = new T.Mesh(new T.BoxGeometry(w + 0.025, h + 0.025, 0.022), side); rim.position.set(0, h / 2, -0.007); g.add(rim);
  const out = new T.Mesh(new T.BoxGeometry(w + 0.045, h + 0.045, 0.018), flat(T, INK)); out.position.set(0, h / 2, -0.012); g.add(out);
  g.userData = { front, side }; return g;
}
const worldOf = (T, g, x, y, z) => { g.updateMatrix(); return new T.Vector3(x, y, z).applyMatrix4(g.matrix).toArray(); };
const place = (g, pos, ry, s, show) => { g.visible = show; if (pos) g.position.set(...pos); g.rotation.y = ry; g.scale.setScalar(s); g.updateMatrix(); };

// ---- the winners' podium ---------------------------------------------------------------------------------------------------
const STEP = { 1: { x: 0, h: 0.55 }, 2: { x: -0.835, h: 0.36 }, 3: { x: 0.835, h: 0.22 } }, BASE = 0.27;   // step heights are measured above the sign plinth
export function podium(K) {
  const T = K.T, root = new T.Group(), g = new T.Group(); K.stage.add(root); root.add(g); g.position.y = BASE; const W = 0.82, D = 0.6, CAP = 0.04;
  // the plinth all three steps stand on: its front carries the name signs
  boxAt(T, root, 2.54, BASE - 0.035, D + 0.08, 0, 0, 0, '#13286a', 0.012); boxAt(T, root, 2.58, 0.035, D + 0.12, 0, BASE - 0.035, 0, '#e6a92c', 0.007);
  // blue glazed bricks: instanced, tone jitter, a dark core shows in the joints
  const bricks = [], tones = ['#1f4fb4', '#245bc4', '#1a449e', '#2b66cc', '#1d4aa8'], gtones = ['#f2b83a', '#e6a92c', '#ffc94d'];
  for (const [n, { x, h }] of Object.entries(STEP)) {
    const core = new T.Mesh(new T.BoxGeometry(W - 0.02, h - 0.02, D - 0.04), flat(T, '#0b1636')); core.position.set(x, (h - 0.02) / 2, 0); g.add(core);
    const body = h - CAP, rows = Math.max(2, Math.round(body / 0.082)), rh = body / rows, bw = W / 5;
    for (let r = 0; r < rows; r++) for (let i = -0.5 * (r % 2); i < 5; i++) {
      const a = Math.max(0, i), b = Math.min(5, i + 1); if (b - a < 0.1) continue;
      bricks.push({ p: [x - W / 2 + (a + b) / 2 * bw, r * rh + rh / 2, D / 2 - 0.02 + 0.008 * (hash(bricks.length * 3.1) - 0.5)], s: [(b - a) * bw - 0.009, rh - 0.009, 0.04], c: r === 0 ? '#12307a' : tones[Math.floor(hash(bricks.length * 7.3 + +n) * tones.length)] });
      for (const sx of [-1, 1]) if (i === a && a < 3) bricks.push({ p: [x + sx * (W / 2 - 0.02), r * rh + rh / 2, -D / 2 + 0.06 + a * 0.17], s: [0.04, rh - 0.009, 0.16], c: tones[(r + i + 3) % 5 | 0] });
    }
    boxAt(T, g, W + 0.012, CAP, D + 0.02, x, h - CAP, 0, '#f0b636', 0.007);
    for (let i = 0; i < 12; i++) bricks.push({ p: [x - W / 2 + (i + 0.5) * W / 12, h - CAP / 2, D / 2 + 0.014], s: [W / 12 - 0.012, CAP * 0.55, 0.012], c: gtones[i % 3] });
  }
  const inst = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), shade(T), bricks.length), X = new T.Matrix4(), q = new T.Quaternion();
  bricks.forEach((b, i) => { X.compose(new T.Vector3(...b.p), q, new T.Vector3(...b.s)); inst.setMatrixAt(i, X); inst.setColorAt(i, new T.Color(b.c)); }); inst.frustumCulled = false; g.add(inst);
  // huge gold numbers, each on a dark enamel panel in a gold frame
  for (const [n, { x, h }] of Object.entries(STEP)) {
    const ph = n === '3' ? 0.31 : h - CAP - 0.012, pw = Math.min(0.5, Math.max(0.3, ph * 0.95));   // step 3 is low, so its 3 stands proud above the edge (nobody stands there)
    const tex = canvasTex(T, 512, Math.round(512 * ph / pw), (c, a, b) => {
      c.fillStyle = '#e8ab2c'; c.fillRect(0, 0, a, b); const e = b * 0.055; c.fillStyle = '#0a163c'; c.fillRect(e, e, a - 2 * e, b - 2 * e);
      let fs = b * 1.12; c.font = `900 ${fs}px Arial`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let m = c.measureText(n); fs *= (b * 0.78) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent); c.font = `900 ${fs}px Arial`; m = c.measureText(n);
      const y = b / 2 + m.actualBoundingBoxAscent / 2; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = b * 0.09; c.strokeText(n, a / 2, y); c.fillStyle = '#ffd352'; c.fillText(n, a / 2, y); c.save(); c.beginPath(); c.rect(0, 0, a, b * 0.45); c.clip(); c.fillStyle = '#ffe9a0'; c.fillText(n, a / 2, y); c.restore();
    });
    const m = new T.Mesh(new T.PlaneGeometry(pw, ph), flat(T, new T.Color(0.95, 0.95, 0.95), { map: tex })); m.position.set(x, ph / 2 + 0.006, D / 2 + (n === '3' ? 0.034 : 0.022)); g.add(m);
  }
  // name signs: solid boards on the plinth, straight under each number
  const SW = 0.7, SH = 0.215, signs = [['1', 'DAD'], ['2', 'ME'], ['3', 'FREE']].map(([n, name]) => {
    const hold = new T.Group(), flipper = new T.Group(), blank = plate(T, { text: '', w: SW, h: SH }), named = plate(T, { text: name, w: SW, h: SH });
    for (const p of [blank, named]) { p.position.y = -SH / 2; flipper.add(p); } hold.add(flipper); hold.position.set(STEP[n].x, (BASE - 0.01) / 2, D / 2 + 0.085);
    root.add(hold); return { hold, flipper, blank, named };
  });
  // the gold throne, the sandals and the note
  const throne = new T.Group(); throne.position.set(0, STEP[1].h, -0.13); g.add(throne); const au = '#efb234', au2 = '#c8861e', red = '#b8322c';
  for (const sx of [-0.23, 0.23]) { for (const z of [-0.09, 0.11]) boxAt(T, throne, 0.07, 0.17, 0.07, sx, 0, z, au2); boxAt(T, throne, 0.075, 0.07, 0.3, sx * 1.13, 0.31, 0, au); boxAt(T, throne, 0.06, 0.12, 0.06, sx * 1.13, 0.19, 0.11, au2); boxAt(T, throne, 0.085, 0.71, 0.085, sx * 1.1, 0.17, -0.12, au); boxAt(T, throne, 0.11, 0.09, 0.11, sx * 1.1, 0.88, -0.12, '#ffd45a'); }
  boxAt(T, throne, 0.52, 0.07, 0.3, 0, 0.15, 0.01, au); boxAt(T, throne, 0.42, 0.05, 0.25, 0, 0.22, 0.03, red); boxAt(T, throne, 0.43, 0.56, 0.045, 0, 0.22, -0.13, red); boxAt(T, throne, 0.54, 0.08, 0.07, 0, 0.77, -0.12, au); boxAt(T, throne, 0.3, 0.07, 0.06, 0, 0.85, -0.12, au); boxAt(T, throne, 0.12, 0.09, 0.055, 0, 0.92, -0.12, '#ffd45a');
  const note = plate(T, { text: 'BACK\nLATER', w: 0.54, h: 0.4, bg: '#fff4d2', edge: '#e8d29c' }); throne.add(note);
  { const pin = inked(T, new T.SphereGeometry(0.028, 12, 8), shade(T, { color: '#d8402f' }), 0.006); pin.position.set(0, 0.4, 0.03); note.add(pin); }
  const sandals = new T.Group(); sandals.position.set(0, STEP[1].h, 0.2); g.add(sandals);
  for (const sx of [-1, 1]) { const one = new T.Group(); one.position.x = sx * 0.1; one.scale.setScalar(1.25); one.rotation.y = sx * 0.16; sandals.add(one); boxAt(T, one, 0.11, 0.028, 0.18, 0, 0, 0, '#9a5528', 0.009); boxAt(T, one, 0.12, 0.045, 0.028, 0, 0.026, 0.035, '#451d0a', 0.006); boxAt(T, one, 0.026, 0.03, 0.08, 0, 0.028, -0.005, '#451d0a', 0.005); boxAt(T, one, 0.12, 0.05, 0.022, 0, 0.026, -0.065, '#451d0a', 0.006); }
  // step 3: gold hook stand, spotlight cone, pool of light
  const stand = new T.Group(); stand.position.set(STEP[3].x, STEP[3].h, -0.2); g.add(stand); const HY = 0.86;
  boxAt(T, stand, 0.2, 0.04, 0.14, 0, 0, 0, '#c8861e'); boxAt(T, stand, 0.05, HY, 0.05, 0, 0.04, 0, '#efb234'); boxAt(T, stand, 0.035, 0.035, 0.25, 0, HY + 0.01, 0.1, '#efb234'); boxAt(T, stand, 0.035, 0.075, 0.035, 0, HY + 0.02, 0.225, '#ffd45a'); boxAt(T, stand, 0.09, 0.09, 0.06, 0, HY + 0.06, 0, '#ffd45a');
  const coneTex = canvasTex(T, 128, 256, (c) => { for (let y = 0; y < 256; y++) { const v = y / 255; for (let x = 0; x < 128; x++) { const half = 16 + 48 * v, u = Math.abs(x - 63.5) / half; if (u > 1) continue; c.fillStyle = `rgba(255,255,255,${(1 - u * u) * (0.25 + 0.75 * v) * clamp(v * 5) * clamp((1 - v) * 4 + 0.35)})`; c.fillRect(x, y, 1, 1); } } });
  const cone = new T.Mesh(new T.PlaneGeometry(1.15, 2.4), additive(T, { map: coneTex, color: '#ffc766' })); cone.position.set(STEP[3].x, STEP[3].h + 1.2, -0.27); cone.renderOrder = 3; g.add(cone);
  const pool = new T.Mesh(new T.PlaneGeometry(0.95, 0.66).rotateX(-Math.PI / 2), additive(T, { map: glowTex(T), color: '#ffcf70' })); pool.position.set(STEP[3].x, STEP[3].h + 0.006, 0.02); pool.renderOrder = 3; g.add(pool);
  const rimLit = new T.Mesh(new T.BoxGeometry(W + 0.02, 0.012, 0.012), flat(T, '#fff0b0')); rimLit.position.set(STEP[3].x, STEP[3].h - 0.004, D / 2 + 0.024); g.add(rimLit);
  const o = { obj: root, hook: [0, 0, 0],
    top(n) { return worldOf(T, root, STEP[n].x, BASE + STEP[n].h, 0.2); },
    set({ pos, ry = 0, s = 1, show = true, chairS = 1, chair = 0, note: nk = 0, flip = [1, 1, 0], lit3 = 0, hook = true } = {}) {
      place(root, pos, ry, s, show);
      const c = outBack(chair); throne.visible = sandals.visible = chair > 0.01; throne.scale.setScalar(Math.max(0.001, c * chairS)); sandals.scale.setScalar(Math.max(0.001, c));
      note.visible = chair > 0.01 && nk > 0.01; const nb = Math.max(0.001, outBack(nk)); note.scale.set(nb, nb, 1); note.position.set(0, 0.5 - 0.2 * nb, -0.07); note.rotation.z = -0.05;
      const fl = Array.isArray(flip) ? flip : [1, 1, flip];
      signs.forEach((q, i) => { const k = clamp(fl[i] ?? 0); q.flipper.scale.y = Math.max(0.05, Math.abs(Math.cos(k * Math.PI))); q.blank.visible = k < 0.5; q.named.visible = k >= 0.5; q.hold.scale.setScalar(1 + 0.14 * Math.sin(k * Math.PI)); });
      const l = clamp(lit3); cone.visible = pool.visible = rimLit.visible = l > 0.01; cone.material.opacity = 0.42 * l; pool.material.opacity = 0.85 * l;
      stand.visible = hook; o.hook = worldOf(T, root, STEP[3].x, BASE + STEP[3].h + HY + 0.02, -0.2 + 0.235);
      return o; } };
  return o.set();
}

// ---- the clay cylinder -----------------------------------------------------------------------------------------------------
export function clayCylinder(K, { len = 0.34, clay = '#c97c46', mark = '#5e2a12', text = 'BELSHAZZAR' } = {}) {
  const T = K.T, g = new T.Group(), spin = new T.Group(), R = len * 0.25, N = 24; K.stage.add(g); spin.position.y = R; g.add(spin);
  const rad = (v) => R * (0.66 + 0.34 * Math.sin(Math.PI * (0.06 + 0.88 * v)) ** 0.8);   // barrel: fat middle
  const CW = 1536, CH = 1024;   // canvas x = around, y = along the axis
  const tex = canvasTex(T, CW, CH, (c) => {
    c.fillStyle = clay; c.fillRect(0, 0, CW, CH);
    for (let k = 0; k < 420; k++) { c.fillStyle = k % 2 ? 'rgba(255,205,155,.13)' : 'rgba(100,42,12,.11)'; const q = 10 + 56 * hash(k * 3.1); c.fillRect(hash(k * 7.7) * CW, hash(k * 1.9) * CH, q * 0.7, q); }
    // rows of wedges run from end to end (abstract: they spell nothing)
    const rows = 26, rw = CW / rows;
    for (let r = 0; r < rows; r++) { c.fillStyle = 'rgba(90,35,10,.4)'; c.fillRect(r * rw, 30, 4, CH - 60);
      for (let y = 50, n = 0; y < CH - 66; n++) { const q = hash(r * 7.1 + n * 3.3), st = 34 + 16 * hash(q * 91);
        if (q > 0.08) for (const [dx, col] of [[3.5, 'rgba(255,215,170,.6)'], [0, mark]]) { c.fillStyle = col; c.save(); c.translate(r * rw + rw / 2 + dx, y + 8 + dx); c.rotate([Math.PI / 2, 0, 0.8, Math.PI / 2][Math.floor(q * 4) % 4]); c.scale(1.35, 1.35); c.beginPath(); c.moveTo(-9, -10); c.lineTo(3, -1); c.lineTo(19, 0.5); c.lineTo(19, 3); c.lineTo(3, 4); c.lineTo(-9, 12); c.closePath(); c.fill(); c.restore(); }
        y += st; } }
    for (const y of [8, CH - 30]) { c.fillStyle = 'rgba(80,32,10,.55)'; c.fillRect(0, y, CW, 20); }
  });
  const pts = []; for (let i = 0; i <= N; i++) pts.push(new T.Vector2(rad(i / N), -len / 2 + len * i / N));
  const lay = (geo) => geo.rotateZ(-Math.PI / 2);   // lathe axis y -> x
  const body = new T.Mesh(lay(new T.LatheGeometry(pts, 48)), shade(T, { map: tex })); body.castShadow = true; spin.add(body);
  const t = len * 0.017, ink = flat(T, INK, { side: T.BackSide });
  spin.add(new T.Mesh(lay(new T.LatheGeometry(pts.map((p) => new T.Vector2(p.x + t, p.y * (1 + 2 * t / len))), 48)), ink));
  for (const e of [-1, 1]) { const cap = new T.Mesh(new T.CircleGeometry(rad(0), 48), shade(T, { color: '#dc935a' })); cap.rotation.y = e * Math.PI / 2; cap.position.x = e * len / 2; spin.add(cap);
    for (const [r, col] of [[0.55, '#9c552b'], [0.42, '#d08a52'], [0.14, '#4a2110']]) { const d = new T.Mesh(new T.CircleGeometry(rad(0) * r, 32), shade(T, { color: col })); d.rotation.y = e * Math.PI / 2; d.position.x = e * (len / 2 + len * 0.002 * (2 - r)); spin.add(d); }
    const lip = new T.Mesh(new T.RingGeometry(rad(0) * 0.94, rad(0) + t * 0.5, 48), flat(T, INK)); lip.rotation.y = e * Math.PI / 2; lip.position.x = e * (len / 2 + len * 0.003); spin.add(lip); }
  const gt = glowTex(T), halo = new T.Sprite(new T.SpriteMaterial({ map: gt, color: '#ffc256', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); halo.position.set(0, R, -R * 1.3); halo.renderOrder = 2; g.add(halo);
  const pl = plate(T, { text, w: len * 0.94, h: len * 0.19, bg: '#14100e', ink: '#ffd25a', edge: '#e0a93a', gain: 0.92 }); pl.position.set(0, R - len * 0.095, R + len * 0.05); g.add(pl);
  const shine = new T.Mesh(new T.PlaneGeometry(len * 1.35, len * 0.55), additive(T, { map: gt, color: '#ffb83c' })); shine.position.set(0, R, R + len * 0.028); shine.renderOrder = 3; g.add(shine);
  const o = { obj: g, r: R, set({ pos, ry = 0, s = 1, turn = 0, glow = 0, name = 0, show = true } = {}) {
    place(g, pos, ry, s, show); spin.rotation.x = turn * Math.PI * 2; const gl = clamp(glow), n = clamp(name);
    halo.visible = gl > 0.01; halo.material.opacity = 0.6 * gl; halo.scale.set(len * 1.9, len * 1.25, 1); body.material.color.setScalar(1 + 0.12 * gl);
    pl.visible = n > 0.01; const b = Math.max(0.001, outBack(n)); pl.scale.set(b, b, 1); pl.position.y = R - len * 0.095 * b; shine.visible = n > 0.01 && n < 0.999; shine.material.opacity = 0.55 * Math.sin(Math.PI * n);
    return o; } };
  return o.set();
}

// ---- the history book -------------------------------------------------------------------------------------------------------
export const BOOK = { w: 3.4, h: 5, frameW: 2.5, standZ: 0.14, empty: { y0: 0.08, y1: 1.52 }, nab: { y0: 1.66, y1: 3.22 }, heads: [3.54, 3.92, 4.28], title: 4.53 };
function crownedHead(c, x, y, r, i) {   // small drawn king, canvas pixels
  c.lineJoin = c.lineCap = 'round'; const ol = () => { c.strokeStyle = '#2a160c'; c.lineWidth = r * 0.14; c.stroke(); };
  c.beginPath(); c.arc(x, y, r, 0, 7); ol(); c.fillStyle = ['#e9b184', '#d99d70', '#f0bd90'][i]; c.fill();
  c.beginPath(); c.moveTo(x - r, y + r * 0.1); c.quadraticCurveTo(x - r * 1.1, y + r * 1.6, x, y + r * 1.7); c.quadraticCurveTo(x + r * 1.1, y + r * 1.6, x + r, y + r * 0.1); c.quadraticCurveTo(x, y + r * 0.75, x - r, y + r * 0.1); ol(); c.fillStyle = ['#5a3418', '#8f8a84', '#2e2019'][i]; c.fill();
  c.fillStyle = '#2a160c'; for (const sx of [-0.36, 0.36]) { c.beginPath(); c.arc(x + sx * r, y - r * 0.05, r * 0.11, 0, 7); c.fill(); }
  c.beginPath(); c.moveTo(x - r * 0.92, y - r * 0.55); c.lineTo(x - r * 1.0, y - r * 1.5); c.lineTo(x - r * 0.45, y - r * 1.08); c.lineTo(x, y - r * 1.68); c.lineTo(x + r * 0.45, y - r * 1.08); c.lineTo(x + r * 1.0, y - r * 1.5); c.lineTo(x + r * 0.92, y - r * 0.55); c.closePath(); ol(); c.fillStyle = '#e8b030'; c.fill();
}
export function historyBook(K) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const { w, h } = BOOK, PX = 300;
  // leather cover, page block with stepped edges, spine
  boxAt(T, g, w + 0.34, h + 0.3, 0.12, -0.05, -0.12, -0.24, '#6e2f22', 0.022);
  for (let i = 0; i < 4; i++) boxAt(T, g, w + 0.02 - i * 0.012, h - 0.01 * i, 0.028, 0.008 * (3 - i), 0, -0.16 + i * 0.036, i % 2 ? '#e7d4a6' : '#d5bd8a', 0.007);
  boxAt(T, g, 0.2, h + 0.34, 0.22, -w / 2 - 0.13, -0.14, -0.14, '#57221a', 0.018);
  for (const y of [0.5, 1.6, 3.3, 4.4]) boxAt(T, g, 0.23, 0.09, 0.25, -w / 2 - 0.13, y, -0.14, '#d9a23a', 0.008);
  for (const [sx, y] of [[1, -0.13], [1, h + 0.0], [-1, -0.13], [-1, h + 0.0]]) boxAt(T, g, 0.24, 0.18, 0.04, sx * (w / 2 + 0.04), y, -0.17, '#d9a23a', 0.008);
  const tex = canvasTex(T, w * PX, h * PX, (c, a, b) => {
    const X = (x) => (x + w / 2) * PX, Y = (y) => (h - y) * PX;
    c.fillStyle = '#efdfb4'; c.fillRect(0, 0, a, b);
    for (let k = 0; k < 2600; k++) { c.fillStyle = k % 2 ? 'rgba(255,250,225,.18)' : 'rgba(140,100,45,.07)'; const q = 3 + 26 * hash(k * 3.1) ** 3; c.fillRect(hash(k * 7.7) * a, hash(k * 1.9) * b, q, q * 0.5); }
    const e = c.createRadialGradient(a / 2, b / 2, a * 0.35, a / 2, b / 2, b * 0.64); e.addColorStop(0, 'rgba(120,80,30,0)'); e.addColorStop(1, 'rgba(120,80,30,.38)'); c.fillStyle = e; c.fillRect(0, 0, a, b);
    const sh = c.createLinearGradient(0, 0, a * 0.14, 0); sh.addColorStop(0, 'rgba(80,45,15,.5)'); sh.addColorStop(1, 'rgba(80,45,15,0)'); c.fillStyle = sh; c.fillRect(0, 0, a * 0.14, b);
    // the column of kings: head, a line of the list, a joining stroke
    BOOK.heads.slice().reverse().forEach((y, i) => { const r = 0.105 * PX, x = X(-0.72); crownedHead(c, x, Y(y), r, i);
      c.strokeStyle = 'rgba(70,40,18,.72)'; c.lineWidth = 15; for (let l = 0; l < 2; l++) { let px = X(-0.36); const py = Y(y) - 22 + l * 52, end = X(1.15 - 0.25 * hash(i * 5 + l)); for (let n = 0; px < end; n++) { const sw = 45 + 90 * hash(i * 11 + l * 3 + n); c.beginPath(); c.moveTo(px, py); c.lineTo(Math.min(end, px + sw), py); c.stroke(); px += sw + 26; } }
      c.strokeStyle = 'rgba(70,40,18,.6)'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, Y(y) + r * 1.75); c.lineTo(x, Y(y) + r * 1.75 + 18); c.stroke(); });
    // the two ruled frames
    for (const [k, fr] of [['nab', BOOK.nab], ['empty', BOOK.empty]]) { const x = X(-BOOK.frameW / 2), y = Y(fr.y1), fw = BOOK.frameW * PX, fh = (fr.y1 - fr.y0) * PX;
      c.fillStyle = k === 'nab' ? 'rgba(255,222,140,.55)' : 'rgba(255,252,235,.45)'; c.fillRect(x, y, fw, fh);
      c.strokeStyle = '#4a2a14'; c.lineWidth = 20; c.strokeRect(x, y, fw, fh); c.strokeStyle = '#a5762c'; c.lineWidth = 7; c.strokeRect(x + 26, y + 26, fw - 52, fh - 52); }
    for (let i = 0; i < 2; i++) { c.fillStyle = 'rgba(70,40,18,.35)'; c.fillRect(X(-1.5), Y(3.34) + i * 14, 3.0 * PX, 4); }
  });
  const page = new T.Mesh(new T.PlaneGeometry(w, h), flat(T, new T.Color(0.84, 0.83, 0.8), { map: tex })); page.position.set(0, h / 2, 0); g.add(page);
  const title = plate(T, { text: 'KINGS OF BABYLON', w: 2.7, h: 0.36, bg: '#5e1f18', ink: '#ffe49a', edge: '#e0a93a', gain: 0.95 }); title.position.set(0, BOOK.title, 0.04); g.add(title);
  const nab = plate(T, { text: 'NABONIDUS', w: 1.7, h: 0.28 }); nab.position.set(0, BOOK.nab.y1 - 0.2, 0.05); g.add(nab);
  for (const fr of [BOOK.nab, BOOK.empty]) boxAt(T, g, BOOK.frameW + 0.02, 0.06, 0.22, 0, fr.y0 - 0.06, 0.11, '#8a5526', 0.01);   // the ledge a chibi stands on
  // dashed outline of a king, what the eraser leaves
  const dtex = canvasTex(T, 480, 600, (c) => {
    c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#3a2416'; c.lineWidth = 11; c.setLineDash([26, 24]);
    const path = (f) => { c.beginPath(); f(); c.stroke(); };
    path(() => c.ellipse(240, 232, 118, 105, 0, 0, 7)); path(() => { c.moveTo(150, 165); c.lineTo(142, 55); c.lineTo(194, 108); c.lineTo(240, 32); c.lineTo(286, 108); c.lineTo(338, 55); c.lineTo(330, 165); });
    path(() => { c.moveTo(196, 340); c.lineTo(284, 340); c.lineTo(318, 470); c.lineTo(162, 470); c.closePath(); });
    for (const s of [-1, 1]) { path(() => { c.moveTo(240 + s * 52, 366); c.lineTo(240 + s * 120, 420); c.lineTo(240 + s * 150, 372); }); path(() => c.arc(240 + s * 156, 346, 30, 0, 7)); path(() => { c.moveTo(240 + s * 36, 478); c.lineTo(240 + s * 40, 578); c.lineTo(240 + s * 72, 578); }); }
  });
  const dash = new T.Mesh(new T.PlaneGeometry(0.96, 1.2), flat(T, '#ffffff', { map: dtex, transparent: true, depthWrite: false })); dash.position.set(0, BOOK.empty.y0 + 0.6, 0.1); dash.renderOrder = 2; g.add(dash);
  const o = { obj: g, floor(which = 'nab') { return worldOf(T, g, 0, BOOK[which].y0, BOOK.standZ); },
    set({ pos, ry = 0, s = 1, dashed = 0, show = true } = {}) { place(g, pos, ry, s, show); dash.visible = dashed > 0.01; dash.material.opacity = clamp(dashed); return o; } };
  return o.set();
}

// ---- the eraser ---------------------------------------------------------------------------------------------------------------
export function eraser(K, { w = 0.34, h = 0.62, d = 0.2 } = {}) {
  const T = K.T, g = new T.Group(), crumbs = new T.Group(); K.stage.add(g); K.stage.add(crumbs);
  const block = (bw, bh, bd, r) => { const sh = new T.Shape(), x = bw / 2 - r; sh.moveTo(-x, 0); sh.lineTo(x, 0); sh.quadraticCurveTo(bw / 2, 0, bw / 2, r); sh.lineTo(bw / 2, bh - r); sh.quadraticCurveTo(bw / 2, bh, x, bh); sh.lineTo(-x, bh); sh.quadraticCurveTo(-bw / 2, bh, -bw / 2, bh - r); sh.lineTo(-bw / 2, r); sh.quadraticCurveTo(-bw / 2, 0, -x, 0);
    const e = new T.ExtrudeGeometry(sh, { depth: bd - r, bevelEnabled: true, bevelSize: r * 0.3, bevelThickness: r / 2, bevelSegments: 3, curveSegments: 8 }); e.translate(0, 0, -(bd - r) / 2); e.computeVertexNormals(); return e; };
  const rub = inked(T, block(w, h * 0.66, d, 0.06), shade(T, { color: '#e79a9c' }), 0.012); g.add(rub);
  const grey = inked(T, block(w, h * 0.34, d, 0.06), shade(T, { color: '#9ba0a6' }), 0.012); grey.position.y = h * 0.66; g.add(grey);
  // used edge and worn flecks
  boxAt(T, g, w * 0.78, 0.035, d + 0.012, 0, 0.004, 0, '#a86a70', 0.004);
  for (let i = 0; i < 16; i++) { const m = new T.Mesh(new T.CircleGeometry(0.004 + 0.008 * hash(i), 8), flat(T, i % 2 ? '#c27a80' : '#f4bcbc')); m.position.set((hash(i * 3) - 0.5) * w * 0.76, 0.06 + hash(i * 7) * h * 0.54, d / 2 + 0.022); g.add(m); }
  const N = 46, parts = [], geo = new T.BoxGeometry(1, 1, 1), mats = ['#e79a9c', '#c98a90', '#b9a8aa', '#f2b8b8'].map((c) => shade(T, { color: c }));
  for (let i = 0; i < N; i++) { const m = new T.Mesh(geo, mats[i % 4]); crumbs.add(m); parts.push(m); }
  const o = { obj: g, set({ pos, rz = 0.3, ry = 0, s = 1, f = 0, crumbs: ck = 0, show = true } = {}) {
    g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(0, ry, rz, 'YXZ'); g.scale.setScalar(s); crumbs.visible = show && ck > 0.01; crumbs.position.copy(g.position); crumbs.scale.setScalar(s);
    parts.forEach((m, i) => { const born = i / N * 0.8, age = clamp((ck - born) / 0.2); m.visible = ck > born; const side = hash(i * 5) - 0.5, x = side * (w + 0.5 * age), y = -0.3 * age * age * (0.4 + hash(i * 9)) + 0.12 * Math.sin(age * Math.PI) * hash(i * 2) + 0.01;
      m.position.set(x, y, d / 2 * (hash(i * 4) - 0.2) + 0.05); m.rotation.set(age * 5 * hash(i), age * 4, age * 7 * hash(i + 1) + f * 0.01); m.scale.set(0.018 + 0.028 * hash(i * 11), 0.012 + 0.012 * hash(i * 13), 0.016); });
    return o; } };
  return o.set();
}

// ---- the MADE UP plate ----------------------------------------------------------------------------------------------------------
export function madeUpPlate(K, { text = 'MADE UP', w = 1.1, h = 0.36 } = {}) {
  const T = K.T, g = new T.Group(), inn = new T.Group(); K.stage.add(g); g.add(inn);
  const p = plate(T, { text, w, h, bg: '#fbf0d4', ink: '#a51f17', edge: '#a51f17' }); p.position.y = -h / 2; inn.add(p); inn.position.y = h / 2;
  const o = { obj: g, set({ pos, k = 1, rz = -0.07, ry = 0, s = 1, show = true } = {}) { g.visible = show && k > 0.01; if (pos) g.position.set(...pos); g.rotation.set(0, ry, rz, 'YXZ'); g.scale.setScalar(s); inn.scale.setScalar(Math.max(0.001, lerp(1.9, 1, clamp(k)) * (k < 1 ? clamp(k * 2.5) : 1))); return o; } };
  return o.set();
}

// ---- the digging shovel -----------------------------------------------------------------------------------------------------------
export function digShovel(K) {
  const T = K.T, g = new T.Group(), sandG = new T.Group(); K.stage.add(g); K.stage.add(sandG);
  const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.09, 0.03, 0.095, 0.1); sh.lineTo(0.085, 0.21); sh.lineTo(-0.085, 0.21); sh.lineTo(-0.095, 0.1); sh.quadraticCurveTo(-0.09, 0.03, 0, 0);
  const blade = inked(T, new T.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: false }).translate(0, 0, -0.011), shade(T, { color: '#b9793c' }), 0.01); g.add(blade);
  boxAt(T, g, 0.13, 0.016, 0.03, 0, 0.055, 0, '#9a6330', 0.003); boxAt(T, g, 0.075, 0.09, 0.045, 0, 0.19, 0, '#9a6330');
  boxAt(T, g, 0.038, 0.47, 0.038, 0, 0.27, 0, '#d09a5a');
  boxAt(T, g, 0.15, 0.038, 0.042, 0, 0.73, 0, '#b9793c');
  const N = 90, geo = new T.BoxGeometry(1, 1, 1), mats = ['#e8c583', '#d9b06c', '#f2d79b', '#c99c5c'].map((c) => shade(T, { color: c })), ps = [];
  for (let i = 0; i < N; i++) { const m = new T.Mesh(geo, mats[i % 4]); sandG.add(m); ps.push(m); }
  const o = { obj: g, set({ pos, rz = 0.35, ry = 0, s = 1, sand = 0, dir = 1, show = true } = {}) {
    g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(0, ry, rz, 'YXZ'); g.scale.setScalar(s); const k = clamp(sand); sandG.visible = show && k > 0.01 && k < 0.999; sandG.position.copy(g.position); sandG.rotation.y = ry; sandG.scale.setScalar(s);
    ps.forEach((m, i) => { const u = clamp((k - 0.25 * hash(i * 3)) / 0.75), vx = dir * (0.15 + 0.6 * hash(i * 5)), vy = 0.7 + 1.0 * hash(i * 7), t = u * 0.75; m.visible = u > 0 && u < 1;
      m.position.set(vx * t + 0.06 * (hash(i * 11) - 0.5), Math.max(0, 0.1 + vy * t - 2.4 * t * t), (hash(i * 13) - 0.5) * (0.08 + 0.45 * t)); m.rotation.set(u * 6 * hash(i), u * 5, u * 4); m.scale.setScalar((0.014 + 0.032 * hash(i * 17) ** 2) * (1 - 0.5 * u * u)); });
    return o; } };
  return o.set();
}

// ---- 1850s pith helmet for rig `nate`: a drawn card in his head-sheet pixels (numbers as rig_lineup.mjs draws him) --------------
const NT = { mu: 1.45 / 1009, H: 257, neckY: -387, hemY: -133.35, neck: { front: [149, 254], q: [145, 257], side: [112, 255], qb: [116, 255], back: [133, 255] } };
const HELM = {   // cx = dome centre, hw = dome half width, flap = neck cloth polygons (they hide the sunglasses' arms)
  front: { cx: 147, hw: 138, flap: [[[14, 84], [64, 80], [46, 150], [44, 188], [2, 172], [0, 122]], [[230, 80], [280, 84], [296, 122], [292, 170], [254, 184], [252, 140]]] },
  q: { cx: 142, hw: 142, flap: [[[8, 86], [108, 76], [94, 130], [100, 184], [44, 200], [4, 160]], [[244, 80], [278, 86], [282, 122], [258, 124]]] },
  side: { cx: 132, hw: 136, flap: [[[2, 84], [190, 80], [178, 140], [140, 192], [66, 206], [4, 158]]] },
  qb: { cx: 134, hw: 137, flap: [[[0, 84], [258, 82], [250, 130], [200, 188], [70, 204], [4, 164]]] },
  back: { cx: 138, hw: 140, flap: [[[2, 84], [274, 84], [272, 168], [196, 192], [80, 192], [6, 168]]] },
};
const viewAt = (yaw) => { const a = ((yaw % 360) + 360) % 360, i = Math.round(a / 45) % 8; return { view: ['front', 'q', 'side', 'qb', 'back', 'qb', 'side', 'q'][i], mirrored: i > 4, d: (a - i * 45 + 540) % 360 - 180 }; };
function nateHead(p, cam) {
  const pos = p.pos ?? [0, G, 0], b = Math.atan2(cam.pos[0] - pos[0], cam.pos[2] - pos[2]), yaw = p.yaw ?? (p.heading ?? b / D2R) - b / D2R, v = viewAt(yaw), k = NT.mu * (p.size ?? 1), sq = p.sq ?? 1, sx = 1 / Math.sqrt(sq), ln = (p.lean ?? 0) * D2R;
  const sit = clamp(p.sit ?? 0), kneel = clamp(p.kneel ?? 0), lift = (p.crouch ?? 0) - (p.rise ?? 0) - (NT.hemY - 0.05 * NT.H) * (0.5 * sit + 0.62 * kneel), c = Math.cos(ln), s = Math.sin(ln);
  const card = (x, y) => { const yy = y - NT.hemY; return [(x * c - yy * s) * sx * k, -(x * s + yy * c + NT.hemY) * sq * k]; };
  const world = ([x, y], z) => [pos[0] + Math.cos(b) * x + Math.sin(b) * z, pos[1] + (p.y ?? 0) + y, pos[2] - Math.sin(b) * x + Math.cos(b) * z];
  const t = (p.tilt ?? 0) * D2R, nk = NT.neck[v.view], m = (v.mirrored ? -1 : 1) * (1 - 0.08 * Math.abs(v.d) / 22.5);
  const head = (hx, hy) => { const x = (hx - nk[0]) * m, y = hy - nk[1]; return card(x * Math.cos(t) - y * Math.sin(t), NT.neckY + lift + (p.headDy ?? 0) + x * Math.sin(t) + y * Math.cos(t)); };
  return { v, world, head, b };
}
export function helmetOn(K, { cloth = '#e6d3a3', dark = '#bfa270', lite = '#f7ebc8', band = '#7a4a2c' } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const X0 = -60, Y0 = -90, PW = 420, PH = 300, R = 2;
  const texOf = {};
  for (const [view, V] of Object.entries(HELM)) texOf[view] = canvasTex(T, PW * R, PH * R, (c) => {
    c.scale(R, R); c.translate(-X0, -Y0); c.lineJoin = c.lineCap = 'round'; const out = (w = 12) => { c.strokeStyle = '#2b1208'; c.lineWidth = w; c.stroke(); };
    const { cx, hw } = V;
    for (const poly of V.flap) { const path = () => { c.beginPath(); poly.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); }; path(); out(14); c.fillStyle = dark; c.fill(); c.save(); path(); c.clip(); c.strokeStyle = 'rgba(247,235,200,.25)'; c.lineWidth = 10; for (let x = -20; x < 320; x += 42) { c.beginPath(); c.moveTo(x, 80); c.quadraticCurveTo(x + 10, 140, x - 6, 210); c.stroke(); } c.restore(); }
    const side = view === 'side', q = view === 'q', fr = side || q ? 1 : 0;   // brim reaches further forward in turned views
    const brim = () => { c.beginPath(); c.moveTo(cx - hw - 24, 100); c.bezierCurveTo(cx - hw + 4, 48, cx - 70, 42, cx, 42); c.bezierCurveTo(cx + 70, 42, cx + hw - 4, 48, cx + hw + 24 + 14 * fr, 98 + 8 * fr); c.bezierCurveTo(cx + hw - 20, 118, cx + 66, 88, cx, 88); c.bezierCurveTo(cx - 66, 88, cx - hw + 20, 120, cx - hw - 24, 100); c.closePath(); };
    const dome = () => { c.beginPath(); c.moveTo(cx - hw + 10, 76); c.bezierCurveTo(cx - hw + 8, -18, cx - 74, -52, cx, -52); c.bezierCurveTo(cx + 74, -52, cx + hw - 8, -18, cx + hw - 10, 76); c.bezierCurveTo(cx + 60, 56, cx - 60, 56, cx - hw + 10, 76); c.closePath(); };
    dome(); out(22); c.fillStyle = cloth; c.fill(); c.save(); dome(); c.clip();
    c.fillStyle = lite; c.beginPath(); c.ellipse(cx - 62, -14, 40, 26, -0.6, 0, 7); c.fill(); c.fillStyle = 'rgba(120,88,40,.28)'; c.beginPath(); c.ellipse(cx + hw - 16, 20, 40, 90, 0.2, 0, 7); c.fill();
    c.strokeStyle = 'rgba(90,60,25,.6)'; c.lineWidth = 5; for (const dx of [-58, 0, 58]) { c.beginPath(); c.moveTo(cx, -52); c.quadraticCurveTo(cx + dx * 1.15, -30, cx + dx * 1.4, 70); c.stroke(); }
    c.strokeStyle = band; c.lineWidth = 26; c.beginPath(); c.moveTo(cx - hw, 56); c.bezierCurveTo(cx - 60, 34, cx + 60, 34, cx + hw, 56); c.stroke(); c.restore();
    brim(); out(18); c.fillStyle = cloth; c.fill(); c.save(); brim(); c.clip(); c.fillStyle = dark; c.fillRect(cx - hw - 40, 90, 2 * hw + 90, 40); c.restore();
    c.beginPath(); c.ellipse(cx, -54, 20, 12, 0, 0, 7); out(10); c.fillStyle = dark; c.fill();
  });
  const geo = new T.PlaneGeometry(PW, PH); geo.translate(X0 + PW / 2, -(Y0 + PH / 2), 0);
  const mat = flat(T, new T.Color(0.84, 0.82, 0.78), { map: texOf.front, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide });
  const m = new T.Mesh(geo, mat); m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = true; g.add(m);
  // neckerchief: same pixel space but hung on the body (no head tilt), hides the headphones round his neck
  const kerch = { front: [[76, 250], [218, 250], [228, 304], [190, 328], [147, 356], [104, 328], [66, 304]], q: [[82, 252], [214, 252], [226, 300], [196, 328], [160, 352], [106, 330], [62, 306]],
    side: [[62, 254], [176, 254], [190, 300], [172, 340], [120, 336], [52, 312]], qb: [[50, 254], [188, 254], [200, 300], [150, 334], [60, 322], [38, 296]], back: [[58, 252], [212, 252], [224, 302], [135, 334], [46, 302]] };
  const kTex = {};
  for (const [view, poly] of Object.entries(kerch)) kTex[view] = canvasTex(T, PW * R, PH * 2 * R, (c) => {
    c.scale(R, R); c.translate(-X0, -Y0); c.lineJoin = 'round'; const path = () => { c.beginPath(); poly.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); };
    path(); c.strokeStyle = '#2b1208'; c.lineWidth = 13; c.stroke(); c.fillStyle = '#a8432f'; c.fill(); c.save(); path(); c.clip(); c.fillStyle = 'rgba(60,15,8,.35)'; c.fillRect(-60, 294, 420, 70); c.strokeStyle = '#d8765a'; c.lineWidth = 7; c.beginPath(); c.moveTo(70, 270); c.quadraticCurveTo(140, 292, 214, 268); c.stroke(); c.restore();
  });
  const kGeo = new T.PlaneGeometry(PW, PH * 2); kGeo.translate(X0 + PW / 2, -(Y0 + PH), 0);
  const km = new T.Mesh(kGeo, flat(T, new T.Color(0.84, 0.82, 0.78), { map: kTex.front, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide })); km.matrixAutoUpdate = false; km.frustumCulled = false; g.add(km);
  const o = { obj: g, mat, set({ pose, cam, dy = 0, z = 0.012, show = true, scarf = true } = {}) {
    g.visible = show && !!pose && !pose.hidden; if (!g.visible) return o;
    const F = nateHead(pose, cam); mat.map = texOf[F.v.view];
    const hang = (mesh, H, zz, up) => { const at = (hx, hy) => { const p = H.head(hx, hy); return H.world([p[0], p[1] + up], zz); }, O = at(0, 0), U = at(100, 0), V = at(0, -100), u = U.map((v, i) => (v - O[i]) / 100), v = V.map((q, i) => (q - O[i]) / 100), n = [Math.sin(H.b) * 0.0015, 0, Math.cos(H.b) * 0.0015];
      mesh.matrix.set(u[0], v[0], n[0], O[0], u[1], v[1], n[1], O[1], u[2], v[2], n[2], O[2], 0, 0, 0, 1); mesh.matrixWorldNeedsUpdate = true; };
    hang(m, F, z, dy); km.visible = scarf; km.material.map = kTex[F.v.view]; hang(km, nateHead({ ...pose, tilt: 0, headDy: 0 }, cam), 0.006, 0); return o; } };
  return o;
}
